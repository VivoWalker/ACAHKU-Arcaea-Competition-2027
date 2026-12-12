import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTournamentStore } from './lib/store.js';
import { applyAction, buildOperatorState, buildPublicState, expireAbsences } from './lib/tournament-engine.js';
import { SCHEMA_VERSION } from './lib/arcaea-tournament-schema.js';
import { codeMatches, createPairingCodes, isPaired, mayAct, staffCookie } from './lib/staff-access.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const MAX_BODY_BYTES = 1024 * 1024;
const SSE_HEAD = Buffer.from('event: state\ndata: ');
const SSE_TAIL = Buffer.from('\n\n');
const ACT_HEAD = Buffer.from('{"ok":true,"state":');
const ACT_TAIL = Buffer.from('}');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2',
};
const ALIASES = new Map([
  ['/', 'index.html'], ['/overlay', 'overlay.html'], ['/overlay/', 'overlay.html'], ['/overlay/live', 'overlay/live.html'],
  ['/control', 'control/index.html'], ['/control/', 'control/index.html'],
  ['/scorekeeper', 'scorekeeper/index.html'], ['/scorekeeper/', 'scorekeeper/index.html'],
  ['/host', 'host/index.html'], ['/host/', 'host/index.html'],
]);

const sendJson = (res, status, data) => {
  const body = Buffer.from(typeof data === 'string' ? data : JSON.stringify(data));
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': body.length });
  res.end(body);
};

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    req.on('data', (c) => {
      bytes += c.length;
      if (bytes > MAX_BODY_BYTES) { req.destroy(); return reject(new Error('Request body exceeds 1 MB limit.')); }
      chunks.push(c);
    });
    req.on('end', () => {
      try { const text = Buffer.concat(chunks).toString('utf8').trim(); resolve(text ? JSON.parse(text) : {}); }
      catch { reject(new Error('Invalid JSON request body.')); }
    });
    req.on('error', reject);
  });
}

function resolvePublicFile(urlPath) {
  if (ALIASES.has(urlPath)) return path.resolve(PUBLIC_DIR, ALIASES.get(urlPath));
  let decoded;
  try { decoded = decodeURIComponent(urlPath); } catch { return null; }
  const clean = decoded.replace(/^\/+/, '');
  if (!clean) return path.resolve(PUBLIC_DIR, 'index.html');
  const segs = clean.split('/');
  if (segs.some((s) => !s || s === '.' || s === '..' || s.startsWith('.'))) return null;
  const candidate = path.resolve(PUBLIC_DIR, clean);
  return candidate.startsWith(PUBLIC_DIR + path.sep) ? candidate : null;
}

export function createApp(options = {}) {
  const dataDir = options.dataDir !== undefined ? options.dataDir : (process.env.DATA_DIR || path.resolve(__dirname, 'data'));
  const store = options.store || createTournamentStore({ dataDir, initialState: options.initialState });
  const codes = options.codes ?? createPairingCodes();
  const now = options.now ?? Date.now;
  const sseClients = new Set();
  const staticCache = new Map();
  const frameCache = new WeakMap();
  let absenceTimer;

  function getParts(state, role) {
    let roleMap = frameCache.get(state);
    if (!roleMap) { roleMap = new Map(); frameCache.set(state, roleMap); }
    let parts = roleMap.get(role);
    if (!parts) {
      const snap = role === 'control'
        ? buildOperatorState(state)
        : buildPublicState(state, { hostMatchId: role === 'host' ? state.tournament.currentMatchId : undefined });
      const json = JSON.stringify({ ...snap, serverNow: '__SN__' });
      const idx = json.indexOf('"__SN__"');
      parts = { prefix: Buffer.from(json.slice(0, idx)), suffix: Buffer.from(json.slice(idx + 8)) };
      roleMap.set(role, parts);
    }
    return parts;
  }

  function sendParts(res, state, role, head, tail) {
    const parts = getParts(state, role);
    const nowBuf = Buffer.from(String(now()));
    const len = parts.prefix.length + nowBuf.length + parts.suffix.length + (head?.length || 0) + (tail?.length || 0);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': len });
    if (typeof res.cork === 'function') res.cork();
    if (head) res.write(head);
    res.write(parts.prefix);
    res.write(nowBuf);
    res.write(parts.suffix);
    if (tail) res.end(tail); else res.end();
    if (typeof res.uncork === 'function') res.uncork();
  }

  function writeSseFrame(res, parts, nowBuf) {
    if (typeof res.cork === 'function') res.cork();
    res.write(SSE_HEAD);
    res.write(parts.prefix);
    res.write(nowBuf);
    res.write(parts.suffix);
    res.write(SSE_TAIL);
    if (typeof res.uncork === 'function') res.uncork();
  }

  const refreshAbsences = (at) => {
    if (store.getState().qualifier.players.some((p) => Number.isFinite(p.absentUntil) && p.absentUntil <= at)) {
      store.mutate((state) => { expireAbsences(state, at); });
    }
  };

  function scheduleAbsences(state, retryDelay = 0) {
    clearTimeout(absenceTimer);
    const deadlines = state.qualifier.players.filter((p) => Number.isFinite(p.absentUntil)).map((p) => p.absentUntil);
    if (!deadlines.length) return;
    absenceTimer = setTimeout(() => {
      try { refreshAbsences(now()); scheduleAbsences(store.getState()); }
      catch (err) { console.error('Unable to save an expired absence wait:', err.message); scheduleAbsences(store.getState(), 1000); }
    }, Math.min(2_147_483_647, Math.max(retryDelay, Math.min(...deadlines) - now()))).unref();
  }

  const unsubscribe = store.subscribe((nextState) => {
    scheduleAbsences(nextState);
    if (!sseClients.size) return;
    const nowBuf = Buffer.from(String(now()));
    for (const c of sseClients) { try { writeSseFrame(c.res, getParts(nextState, c.role), nowBuf); } catch {} }
  });
  scheduleAbsences(store.getState());

  const heartbeatTimer = setInterval(() => { for (const c of sseClients) { try { c.res.write(': ping\n\n'); } catch {} } }, 15000);
  if (typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref();

  const server = createServer(async (req, res) => {
    const urlObj = new URL(req.url, 'http://127.0.0.1');
    const pathname = urlObj.pathname;
    const role = urlObj.searchParams.get('role') ?? 'control';

    if (pathname === '/favicon.ico') return res.writeHead(204).end();
    if (pathname === '/api/health') {
      if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return sendJson(res, 200, { ok: true, schemaVersion: SCHEMA_VERSION, revision: store.getState().revision, clients: sseClients.size });
    }
    if (pathname === '/api/pair') {
      if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();
      try {
        const body = await readJsonBody(req);
        if (!codeMatches(codes, role, body?.code)) return sendJson(res, 401, { error: 'Enter the pairing code for this role.' });
        return res.writeHead(204, { 'Set-Cookie': staffCookie(role, codes[role]), 'Cache-Control': 'no-store' }).end();
      } catch (err) { return sendJson(res, 400, { error: err.message }); }
    }
    if (pathname === '/api/state') {
      if (req.method !== 'GET') return res.writeHead(405, { Allow: 'GET' }).end();
      return isPaired(req, codes, role) ? sendParts(res, store.getState(), role) : sendJson(res, 401, { error: 'Pair this staff role first.' });
    }
    if (pathname === '/api/public-state') {
      if (req.method !== 'GET') return res.writeHead(405, { Allow: 'GET' }).end();
      return sendParts(res, store.getState(), 'public');
    }
    if (pathname === '/api/events') {
      if (req.method !== 'GET') return res.writeHead(405, { Allow: 'GET' }).end();
      const staff = urlObj.searchParams.get('scope') === 'operator';
      if (staff && !isPaired(req, codes, role)) return sendJson(res, 401, { error: 'Pair this staff role first.' });
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      const client = { res, role: staff ? role : 'public' };
      sseClients.add(client);
      writeSseFrame(res, getParts(store.getState(), client.role), Buffer.from(String(now())));
      req.on('close', () => sseClients.delete(client));
      return;
    }
    if (pathname === '/api/actions') {
      if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();
      if (!isPaired(req, codes, role)) { req.resume(); return sendJson(res, 401, { error: 'Pair this staff role first.' }); }
      try {
        const body = await readJsonBody(req);
        if (!body || typeof body.type !== 'string') return sendJson(res, 400, { error: 'Choose a tournament action.' });
        const at = now();
        refreshAbsences(at);
        if (!mayAct(store.getState(), role, body)) return sendJson(res, 403, { error: 'That action is unavailable for this role.' });
        const nextState = store.mutate((draft) => applyAction(draft, body, { now: at, mutateInPlace: true }));
        return sendParts(res, nextState, role, ACT_HEAD, ACT_TAIL);
      } catch (err) { return sendJson(res, 400, { ok: false, error: err?.message || 'Action failed.' }); }
    }

    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    const filePath = resolvePublicFile(pathname);
    if (!filePath) return res.writeHead(404).end();
    let entry = staticCache.get(filePath);
    if (!entry) {
      try {
        let target = filePath, st = await stat(target);
        if (st.isDirectory()) { target = path.join(target, 'index.html'); st = await stat(target); }
        if (!st.isFile()) return res.writeHead(404).end();
        const ext = path.extname(target).toLowerCase(), content = await readFile(target);
        entry = { content, contentType: MIME[ext] || 'application/octet-stream', cacheControl: ext === '.html' ? 'no-store' : 'public, max-age=0, must-revalidate', etag: `"${st.size}-${Math.trunc(st.mtimeMs)}"` };
        staticCache.set(filePath, entry);
      } catch (err) { return res.writeHead(err && (err.code === 'ENOENT' || err.code === 'ENOTDIR') ? 404 : 500).end(); }
    }
    if (req.headers['if-none-match'] === entry.etag) return res.writeHead(304, { ETag: entry.etag }).end();
    res.writeHead(200, { 'Content-Type': entry.contentType, 'Cache-Control': entry.cacheControl, ETag: entry.etag, 'Content-Length': entry.content.length });
    res.end(req.method === 'HEAD' ? undefined : entry.content);
  });

  const origClose = server.close.bind(server);
  server.close = (cb) => {
    clearInterval(heartbeatTimer); clearTimeout(absenceTimer); unsubscribe();
    for (const c of sseClients) { try { c.res.end(); } catch {} }
    sseClients.clear();
    Promise.resolve(store.flush?.()).finally(() => origClose(cb));
    return server;
  };
  server.store = store;
  return server;
}

if (import.meta.main) {
  const host = process.env.HOST || '127.0.0.1', port = Number(process.env.PORT ?? 3000), codes = createPairingCodes();
  createApp({ codes }).listen(port, host, function () {
    console.log('Broadcast server listening at http://' + host + ':' + this.address().port);
    for (const [role, code] of Object.entries(codes)) console.log(`/${role}/ pairing code: ${code}`);
  });
}
