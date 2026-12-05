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
