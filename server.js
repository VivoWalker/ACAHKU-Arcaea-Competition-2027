import { createPoller } from './lib/vote-poller.js';
import { createMediaServer } from './lib/media.js';
import { chartDifferences, handleRecovery } from './lib/recovery.js';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTournamentStore } from './lib/store.js';
import { codeMatches, createPairingCodes, isPaired, loadStaffAccess, mayAct, staffCookie } from './lib/staff-access.js';
import {
  applyAction,
  buildOperatorState,
  buildPublicState,
  expireAbsences,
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
  ['.wav', 'audio/wav'],
  ['.ttf', 'font/ttf'],
  ['.otf', 'font/otf'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
]);

const IMMUTABLE_ASSET_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.woff', '.woff2', '.ttf', '.otf',
]);

const ROUTE_ALIASES = new Map([
  ['/', 'index.html'],
  ['/overlay', 'overlay.html'],
  ['/overlay/', 'overlay.html'],
  ['/overlay/live', 'overlay/live.html'],
  ['/overlay/start', 'overlay/start.html'],
  ['/overlay/intermission', 'overlay/intermission.html'],
  ['/control', 'control/index.html'],
  ['/control/', 'control/index.html'],
  ['/scorekeeper', 'scorekeeper/index.html'],
  ['/scorekeeper/', 'scorekeeper/index.html'],
  ['/vote/', 'vote/index.html'],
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
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] || '')) {
    request.resume();
    throw new Error('Send the command as JSON.');
  }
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
  const codes = options.codes ?? createPairingCodes();
  const pins = options.pins ?? codes;
  const attempts = new Map();
  const now = options.now ?? Date.now;
  const heartbeatMs = options.heartbeatMs ?? 15_000;
  const maxSseBufferBytes = options.maxSseBufferBytes ?? 1024 * 1024;

  const voting = createPoller(store, publish, { now, simulation:process.env.VOTE_SIMULATION === '1', ...options.voting });
  let voteTimer = null;
  function syncVoteTicker(s = store.getState()) {
    const active = ['Open', 'Verifying'].includes(s?.vote?.phase);
    if (active && !voteTimer) {
      voteTimer = setInterval(() => {
        voting.tick().catch(() => console.error('Unable to save voting deadline.'));
      }, 200);
      voteTimer.unref?.();
    } else if (!active && voteTimer) {
      clearInterval(voteTimer);
      voteTimer = null;
    }
  }
  syncVoteTicker();
  const media = createMediaServer({ store, codes, now, publicDir: PUBLIC_DIR, ...options.media });
  const sseClients = new Set();
  const baseSnapshotCache = new Map();
  let absenceTimer;

  function snapshot(state, role) {
    const hostMatchId = role === 'host' ? state.tournament.currentMatchId : undefined;
    const cached = baseSnapshotCache.get(role);
    let base;
    if (cached && cached.state === state && cached.revision === state.revision && cached.hostMatchId === hostMatchId) {
      base = cached.base;
    } else {
      base = role === 'control' ? buildOperatorState(state) : buildPublicState(state, { hostMatchId });
      if (role === 'control') base.derived.chartDifferences = chartDifferences(state.library);
      baseSnapshotCache.set(role, { state, revision: state.revision, hostMatchId, base });
    }
    return { ...base, vote: voting.snapshot(state, role), serverNow: now() };
  }

  function refreshAbsences(at) {
    if (store.getState().qualifier.players.some((p) => Number.isFinite(p.absentUntil) && p.absentUntil <= at)) {
      store.mutate((state) => { expireAbsences(state, at); });
    }
  }

  function scheduleAbsences(state, retryDelay = 0) {
    clearTimeout(absenceTimer);
    const deadlines = state.qualifier.players.filter((p) => Number.isFinite(p.absentUntil)).map((p) => p.absentUntil);
    if (!deadlines.length) return;
    const earliest = Math.min(...deadlines);
    absenceTimer = setTimeout(() => {
      try {
        refreshAbsences(now());
        scheduleAbsences(store.getState());
      } catch (error) {
        console.error('Unable to save an expired absence wait:', error.message);
        scheduleAbsences(store.getState(), 1000);
      }
    }, Math.min(2_147_483_647, Math.max(retryDelay, earliest - now()))).unref();
  }

  function dropClient(client) {
    if (!sseClients.delete(client)) return;
    try {
      if (!client.res.destroyed && !client.res.writableEnded) client.res.destroy();
    } catch {
      // Ignore socket close errors
    }
  }

  function writeSse(client, chunk) {
    if (client.res.destroyed || client.res.writableEnded || client.res.socket?.destroyed ||
        client.res.writableLength > maxSseBufferBytes) {
      dropClient(client);
      return false;
    }
    try {
      client.res.write(chunk);
      return true;
    } catch {
      dropClient(client);
      return false;
    }
  }

  function publish(nextState) {
    if (sseClients.size === 0) return;
    const frames = new Map();
    for (const client of sseClients) {
      if (!frames.has(client.role)) {
        frames.set(client.role, `event: state\ndata: ${JSON.stringify(snapshot(nextState, client.role))}\n\n`);
      }
      writeSse(client, frames.get(client.role));
    }
  }
  const unsubscribe = store.subscribe(nextState => {
    baseSnapshotCache.clear();
    syncVoteTicker(nextState);
    scheduleAbsences(nextState);
    publish(nextState);
  });
  scheduleAbsences(store.getState());

  const heartbeatTimer = setInterval(() => {
    if (sseClients.size === 0) return;
    const ping = `event: ping\ndata: ${JSON.stringify({ serverNow: now() })}\n\n`;
    for (const client of sseClients) {
      writeSse(client, ping);
    }
  }, heartbeatMs);
  if (typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref();

  const server = createServer(async (request, response) => {
    const urlObj = new URL(request.url, 'http://127.0.0.1');
    const pathname = urlObj.pathname;
    const role = urlObj.searchParams.get('role') ?? 'control';

    if (media.handles(pathname)) return media.serve(request, response, urlObj);
    if (pathname === '/api/recovery') {
      return handleRecovery({ request, response, urlObj, store, codes, readJsonBody, sendJson, now, simulation:voting.simulation });
    }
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

    if (pathname === '/api/pair') {
      if (request.method !== 'POST') return response.writeHead(405, { Allow: 'POST' }).end();
      try {
        const body = await readJsonBody(request);
        const address = request.socket.remoteAddress;
        const currentAt = now();
        if (attempts.size > 64) {
          for (const [ip, list] of attempts) {
            const active = list.filter(at => currentAt - at < 60_000);
            if (active.length) attempts.set(ip, active);
            else attempts.delete(ip);
          }
        }
        const failures = (attempts.get(address) || []).filter(at => currentAt - at < 60_000);
        if (failures.length >= 10) return sendJson(response, 429, { error: 'Too many attempts. Try again in one minute.' });
        if (!codeMatches(pins, role, body?.code)) {
          attempts.set(address, [...failures, currentAt]);
          return sendJson(response, 401, { error: 'Enter the pairing code for this role.' });
        }
        attempts.delete(address);
        response.writeHead(204, { 'Set-Cookie': staffCookie(role, codes[role]), 'Cache-Control': 'no-store' }).end();
      } catch (error) {
        sendJson(response, 400, { error: error.message });
      }
      return;
    }

    if (pathname === '/api/state') {
      if (request.method !== 'GET') {
        response.writeHead(405, { Allow: 'GET' }).end();
        return;
      }
      if (!isPaired(request, codes, role)) return sendJson(response, 401, { error: 'Pair this staff role first.' });
      sendJson(response, 200, snapshot(store.getState(), role));
      return;
    }

    if (pathname === '/api/rehearsal-ballot' && voting.simulation) {
      if (request.method === 'GET') {
        const v = store.getState().vote;
        return sendJson(response,200,v?.phase === 'Open' ? { roundId:v.roundId, options:v.mapping } : {});
      }
      if (request.method !== 'POST') return response.writeHead(405).end();
      try {
        if (voting.submit(await readJsonBody(request))) return sendJson(response,200,{ok:true});
      } catch { /* Never echo ballot content. */ }
      return sendJson(response,400,{ok:false});
    }
    if (pathname === '/api/public-state') {
      if (request.method !== 'GET') {
        response.writeHead(405, { Allow: 'GET' }).end();
        return;
      }
      sendJson(response, 200, snapshot(store.getState(),'public'));
      return;
    }

    if (pathname === '/api/events') {
      if (request.method !== 'GET') {
        response.writeHead(405, { Allow: 'GET' }).end();
        return;
      }
      const staff = urlObj.searchParams.get('scope') === 'operator';
      if (staff && !isPaired(request, codes, role)) return sendJson(response, 401, { error: 'Pair this staff role first.' });
      response.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });

      const client = { res: response, role: staff ? role : 'public' };
      sseClients.add(client);

      const cleanup = () => {
        sseClients.delete(client);
      };
      request.on('close', cleanup);
      response.on('close', cleanup);
      response.on('error', cleanup);

      const initialPayload = snapshot(store.getState(), client.role);
      writeSse(client, `event: state\ndata: ${JSON.stringify(initialPayload)}\n\n`);
      return;
    }

    if (pathname === '/api/actions') {
      if (request.method !== 'POST') {
        response.writeHead(405, { Allow: 'POST' }).end();
        return;
      }
      if (!isPaired(request, codes, role)) {
        request.resume();
        return sendJson(response, 401, { error: 'Pair this staff role first.' });
      }
      try {
        const body = await readJsonBody(request);
        if (!body || typeof body.type !== 'string') return sendJson(response, 400, { error: 'Choose a tournament action.' });
        const at = now();
        refreshAbsences(at);
        if (!mayAct(store.getState(), role, body)) return sendJson(response, 403, { error: 'That action is unavailable for this role.' });
        if (body.type.trim() === 'import-state') return sendJson(response, 400, { error: 'Preview the backup in Event & library before restoring.' });
        const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
        if (['draw-match-pool','force-redraw-match-pool'].includes(body.type.trim()) && payload.seed !== undefined)
          return sendJson(response,400,{error:'The server chooses the draw seed.'});
        // A stale desk must not combine taking a scene with revealing a private track.
        if (body.type.trim() === 'take-cue' && payload.reveal)
          return sendJson(response, 400, { error: 'Start the host reveal separately from Song Selection.' });
        if (body.type.trim() === 'ban-pick-action' && payload.revealHostPick) {
          const live = store.getState();
          const id = payload.matchId || live.tournament.currentMatchId;
          const scene = id === 'GF' ? 'grand-final-announcement' : 'song-selection';
          if (payload.noMedia || live.scene !== scene || live.tournament.currentMatchId !== id)
            return sendJson(response, 400, { error: 'Start the host reveal on the selected match’s live announcement screen.' });
        }
        if (body.type.trim() === 'ban-pick-action' && payload.audienceMethod === 'vote' &&
            (payload.matchId || store.getState().tournament.currentMatchId) === 'GF')
          return sendJson(response,400,{error:'Use verified vote confirmation.'});
        const nextState = body.type.startsWith('vote-')
          ? await voting.action(role,body.type,payload)
          : store.mutate((draft) => applyAction(draft, body, { now: at }));
        syncVoteTicker(nextState);
        sendJson(response, 200, { ok: true, state: snapshot(nextState, role) });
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
      const isHtml = ext === '.html';
      const cacheControl = isHtml
        ? 'no-store'
        : IMMUTABLE_ASSET_EXTS.has(ext)
          ? 'public, max-age=3600'
          : 'public, max-age=0, must-revalidate';
      if (!isHtml) {
        const etag = `W/"${fileStat.size.toString(16)}-${Math.trunc(fileStat.mtimeMs).toString(16)}"`;
        const lastModified = fileStat.mtime.toUTCString();
        if (request.headers['if-none-match'] === etag) {
          response.writeHead(304, {
            'Cache-Control': cacheControl,
            ETag: etag,
            'Last-Modified': lastModified,
          }).end();
          return;
        }
        const content = await readFile(filePath);
        response.writeHead(200, {
          'Content-Type': contentType,
          'Cache-Control': cacheControl,
          ETag: etag,
          'Last-Modified': lastModified,
        });
        response.end(request.method === 'HEAD' ? undefined : content);
        return;
      }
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

  server.requestTimeout = 30 * 60 * 1000;
  server.headersTimeout = 60 * 1000;

  const origClose = server.close.bind(server);
  server.close = (cb) => {
    voting.close();
    clearInterval(voteTimer);
    voteTimer = null;
    media.close();
    clearInterval(heartbeatTimer);
    clearTimeout(absenceTimer);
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
  const dataDir = process.env.DATA_DIR || path.resolve(__dirname, 'data');
  const access = loadStaffAccess(dataDir);
  const server = createApp({ dataDir, ...access });
  server.listen(port, host, () => {
    console.log('Broadcast server listening at http://' + host + ':' + server.address().port);
    for (const [role, code] of Object.entries(access.pins)) console.log(`/${role}/ pairing code: ${code}`);
  });
  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}, shutting down broadcast server...`);
    const force = setTimeout(() => process.exit(0), 5000);
    force.unref?.();
    server.close(() => {
      clearTimeout(force);
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
