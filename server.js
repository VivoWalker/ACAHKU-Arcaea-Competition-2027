import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ActionError } from './lib/rules.js';
import { createStore } from './lib/store.js';
import { staffView } from './lib/tournament.js';

const roles = ['control', 'host', 'scorekeeper'];
const roleCodes = () => Object.fromEntries(roles.map((role) => [role, randomBytes(12).toString('base64url')]));

const pages = new Map([
  ['/', ['index.html', 'text/html']],
  ['/overlay/', ['overlay.html', 'text/html']],
  ['/overlay/live.html', ['overlay.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/overlay-live.css', ['overlay-live.css', 'text/css']],
  ['/overlay.js', ['overlay.js', 'text/javascript']],
  ['/staff.css', ['staff.css', 'text/css']],
  ['/staff.js', ['staff.js', 'text/javascript']],
  ['/staff-views.js', ['staff-views.js', 'text/javascript']],
  ...roles.map((role) => [`/${role}/`, ['staff.html', 'text/html']])
]);

function json(response, status, body, headers = {}) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] ?? '')) {
    request.resume();
    throw new ActionError('Send JSON command data.', 415);
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > 512_000) {
      request.resume();
      throw new ActionError('The command is too large.', 413);
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ActionError('Invalid JSON command data.', 400);
  }
}

function authorized(request, code) {
  if (typeof code !== 'string' || !code) return false;
  const supplied = Buffer.from(request.headers.authorization ?? '');
  const expected = Buffer.from(`Bearer ${code}`);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export function createApp({ file, codes = roleCodes(), now, random } = {}) {
  const store = createStore({ file, now, random });
  const server = createServer(async (request, response) => {
    try {
      const path = request.url.split('?')[0];
      if (path === '/api/live') {
        if (request.method !== 'GET') return json(response, 405, { error: 'Use GET.' }, { Allow: 'GET' });
        return json(response, 200, (await store.read()).live);
      }
      const staff = /^\/api\/staff\/(control|host|scorekeeper)$/.exec(path);
      if (staff) {
        const role = staff[1];
        if (!authorized(request, codes[role])) {
          request.resume();
          return json(response, 401, { error: 'Enter the pairing code for this role.' });
        }
        if (request.method === 'GET') return json(response, 200, staffView(await store.read(), role));
        if (request.method === 'POST') {
          const state = await store.dispatch(role, await readJson(request));
          return json(response, 200, staffView(state, role));
        }
        return json(response, 405, { error: 'Use GET or POST.' }, { Allow: 'GET, POST' });
      }
      if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      const page = pages.get(path);
      if (!page) return response.writeHead(404).end();
      const [file, type] = page;
      const content = await readFile(new URL('./public/' + file, import.meta.url));
      response.writeHead(200, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) {
      if (error instanceof ActionError) return json(response, error.status, { error: error.message });
      console.error('Tournament server request failed:', error.message);
      if (!response.headersSent) json(response, 500, { error: 'The server could not complete the request. Check the server terminal.' });
      else response.end();
    }
  });
  server.on('close', store.close);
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
  const codes = roleCodes();
  const file = resolve(process.env.DATA_DIR || 'data', 'state.json');
  const server = createApp({ file, codes });
  server.listen(port, host, () => {
    console.log('Broadcast server listening at http://' + host + ':' + server.address().port);
    for (const role of roles) console.log(`/${role}/ pairing code: ${codes[role]}`);
  });
}
