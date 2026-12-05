import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTournamentStore } from './lib/store.js';
import {
  applyAction,
  buildOperatorState,
  buildPublicState,
} from './lib/tournament-engine.js';
import { SCHEMA_VERSION } from './lib/arcaea-tournament-schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const MAX_BODY_BYTES = 1024 * 1024;

const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.mjs', 'application/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
  ['.ttf', 'font/ttf'],
  ['.otf', 'font/otf'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
]);

const ROUTE_ALIASES = new Map([
  ['/', 'index.html'],
  ['/overlay', 'overlay.html'],
  ['/overlay/', 'overlay.html'],
  ['/overlay/live', 'overlay/live.html'],
  ['/control', 'control/index.html'],
  ['/control/', 'control/index.html'],
  ['/scorekeeper', 'scorekeeper/index.html'],
  ['/scorekeeper/', 'scorekeeper/index.html'],
  ['/host', 'host/index.html'],
  ['/host/', 'host/index.html'],
]);

function sendJson(response, statusCode, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(body);
}

async function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    request.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error('Request body exceeds 1 MB limit.'));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8').trim();
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    request.on('error', reject);
  });
}

function resolvePublicFile(urlPathname) {
  if (ROUTE_ALIASES.has(urlPathname)) {
    return path.resolve(PUBLIC_DIR, ROUTE_ALIASES.get(urlPathname));
  }
  let decoded;
  try {
    decoded = decodeURIComponent(urlPathname);
  } catch {
    return null;
  }
  const clean = decoded.replace(/^\/+/, '');
  if (!clean) return path.resolve(PUBLIC_DIR, 'index.html');

  const segments = clean.split('/');
  if (segments.some((seg) => !seg || seg === '.' || seg === '..' || seg.startsWith('.'))) {
    return null;
  }

  const candidate = path.resolve(PUBLIC_DIR, clean);
  if (!candidate.startsWith(PUBLIC_DIR + path.sep)) {
    return null;
  }
  return candidate;
}

export function createApp(options = {}) {
  const dataDir = options.dataDir !== undefined
    ? options.dataDir
    : (process.env.DATA_DIR || path.resolve(__dirname, 'data'));

  const store = options.store || createTournamentStore({
    dataDir,
    initialState: options.initialState,
  });

  const sseClients = new Set();

  const unsubscribe = store.subscribe((nextState) => {
    if (sseClients.size === 0) return;
    let publicFrame = null;
    let operatorFrame = null;
    for (const client of sseClients) {
      try {
        if (client.scope === 'operator') {
          if (!operatorFrame) {
            operatorFrame = `event: state\ndata: ${JSON.stringify(buildOperatorState(nextState))}\n\n`;
          }
          client.res.write(operatorFrame);
        } else {
          if (!publicFrame) {
            publicFrame = `event: state\ndata: ${JSON.stringify(buildPublicState(nextState))}\n\n`;
          }
          client.res.write(publicFrame);
        }
      } catch {
        // Ignore write failures on closing sockets
      }
    }
  });

  const heartbeatTimer = setInterval(() => {
    for (const client of sseClients) {
      try {
        client.res.write(': ping\n\n');
      } catch {
        // Ignore
      }
    }
  }, 15000);
  if (typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref();

  const server = createServer(async (request, response) => {
    const urlObj = new URL(request.url, 'http://127.0.0.1');
    const pathname = urlObj.pathname;

    if (pathname === '/favicon.ico') {
      response.writeHead(204).end();
      return;
    }

    if (pathname === '/api/health') {
      if (!['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
      }
      sendJson(response, 200, {
        ok: true,
        schemaVersion: SCHEMA_VERSION,
        revision: store.getState().revision,
        clients: sseClients.size,
      });
      return;
    }

    if (pathname === '/api/state') {
      if (request.method !== 'GET') {
        response.writeHead(405, { Allow: 'GET' }).end();
        return;
      }
      sendJson(response, 200, buildOperatorState(store.getState()));
      return;
    }

    if (pathname === '/api/public-state') {
      if (request.method !== 'GET') {
        response.writeHead(405, { Allow: 'GET' }).end();
        return;
      }
      sendJson(response, 200, buildPublicState(store.getState()));
      return;
    }

    if (pathname === '/api/events') {
      if (request.method !== 'GET') {
        response.writeHead(405, { Allow: 'GET' }).end();
        return;
      }
      const scope = urlObj.searchParams.get('scope') === 'operator' ? 'operator' : 'public';
      response.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });

      const client = { res: response, scope };
      sseClients.add(client);

      const initialPayload = scope === 'operator'
        ? buildOperatorState(store.getState())
        : buildPublicState(store.getState());
      response.write(`event: state\ndata: ${JSON.stringify(initialPayload)}\n\n`);

      request.on('close', () => {
        sseClients.delete(client);
      });
      return;
    }

    if (pathname === '/api/actions') {
      if (request.method !== 'POST') {
        response.writeHead(405, { Allow: 'POST' }).end();
        return;
      }
      try {
        const body = await readJsonBody(request);
        const nextState = store.mutate((draft) => applyAction(draft, body));
        sendJson(response, 200, { ok: true, state: buildOperatorState(nextState) });
      } catch (err) {
        sendJson(response, 400, { ok: false, error: err?.message || 'Action failed.' });
      }
      return;
    }

    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    let filePath = resolvePublicFile(pathname);
    if (!filePath) {
      response.writeHead(404).end();
      return;
    }

    try {
      let fileStat = await stat(filePath);
      if (fileStat.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
        fileStat = await stat(filePath);
      }
      if (!fileStat.isFile()) {
        response.writeHead(404).end();
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES.get(ext) || 'application/octet-stream';
      const cacheControl = ext === '.html'
        ? 'no-store'
        : 'public, max-age=0, must-revalidate';
      const content = await readFile(filePath);
      response.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': cacheControl,
      });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch (err) {
      if (err && (err.code === 'ENOENT' || err.code === 'ENOTDIR')) {
        response.writeHead(404).end();
      } else {
        response.writeHead(500).end();
      }
    }
  });

  const origClose = server.close.bind(server);
  server.close = (cb) => {
    clearInterval(heartbeatTimer);
    unsubscribe();
    for (const client of sseClients) {
      try {
        client.res.end();
      } catch {
        // Ignore
      }
    }
    sseClients.clear();
    return origClose(cb);
  };

  server.store = store;
  return server;
}

if (import.meta.main) {
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT ?? 3000);
  const server = createApp();
  server.listen(port, host, () => {
    console.log('Broadcast server listening at http://' + host + ':' + server.address().port);
  });
}
