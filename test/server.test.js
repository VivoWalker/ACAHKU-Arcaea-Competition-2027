import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { WAIT_MS } from '../lib/tournament.js';
import { createApp } from '../server.js';
import { seededEvent, unchangedDraw } from './fixtures.js';

const codes = { control: 'unit-control', host: 'unit-host', scorekeeper: 'unit-scorekeeper' };

async function start(options) {
  const server = createApp({ codes, random: unchangedDraw, ...options });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  return {
    base,
    stop: () => new Promise((done) => server.close(done)),
    read: (role) => fetch(`${base}/api/staff/${role}`, { headers: { Authorization: `Bearer ${codes[role]}` } }).then((response) => response.json()),
    send: (role, revision, type, payload) => fetch(`${base}/api/staff/${role}`, { method: 'POST',
      headers: { Authorization: `Bearer ${codes[role]}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ revision, type, payload }) })
  };
}

async function seededFile(t) {
  const directory = await mkdtemp(join(tmpdir(), 'arcaea-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const file = join(directory, 'state.json');
  await writeFile(file, JSON.stringify(seededEvent()));
  return file;
}

test('a producer can open the standby screen from the home page', async (t) => {
  const { base, stop } = await start();
  t.after(stop);
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /href="\/overlay\/"/);
  const overlay = await fetch(base + '/overlay/');
  assert.equal(overlay.status, 200);
  assert.match(await overlay.text(), /<h1>Standby<\/h1>/);
  const css = await fetch(base + '/style.css');
  assert.match(css.headers.get('content-type'), /^text\/css/);
  assert.equal((await fetch(base + '/package.json')).status, 404);
  assert.equal((await fetch(base + '/overlay/live.html')).status, 200);
  assert.equal((await fetch(base + '/control/')).status, 200);
  assert.equal((await fetch(base + '/host/')).status, 200);
  assert.equal((await fetch(base + '/scorekeeper/')).status, 200);
});

test('paired HTTP roles follow the called match and sealed songs stay private until the appropriate cue', async (t) => {
  const file = await seededFile(t);
  const app = await start({ file });
  t.after(app.stop);
  const live = () => fetch(`${app.base}/api/live`).then((response) => response.json());
  let revision = 0;
  const send = async (role, type, payload, expected = 200) => {
    const response = await app.send(role, revision, type, payload);
    const body = await response.json();
    assert.equal(response.status, expected, JSON.stringify(body));
    if (response.ok) revision = body.revision;
    return body;
  };
  assert.equal((await fetch(`${app.base}/api/staff/control`)).status, 401);
  assert.equal((await fetch(`${app.base}/data/state.json`)).status, 404);
  assert.deepEqual(await live(), { scene: 'standby' });
  const matchId = 'W1';
  const { state } = await send('control', 'call-match', { matchId });
  const playerId = state.bracket.matches.W1.players[0];
  const songId = state.library.find(({ title }) => title === 'Sealed chart').id;
  await send('scorekeeper', 'host-song', { matchId, songId }, 403);
  await send('host', 'host-song', { matchId, songId });
  const { match, library } = await send('host', 'draw-candidates', { matchId });
  assert.equal(new Set(match.candidates).size, 8);
  assert.ok(!match.candidates.includes(songId));
  const banned = match.candidates[0];
  const outsider = library.filter((song) => song.pool).find((song) => !match.candidates.includes(song.id)).id;
  await send('host', 'pick', { matchId, side: 0, songId: banned }, 422);
  await send('host', 'ban', { matchId, side: 0, songId: banned });
  await send('host', 'ban', { matchId, side: 1, songId: outsider });
  await send('host', 'pick', { matchId, side: 0, songId: banned }, 422);
  const pick = match.candidates[1];
  await send('host', 'pick', { matchId, side: 0, songId: pick });
  await send('host', 'pick', { matchId, side: 1, songId: pick }, 422);
  await send('host', 'pick', { matchId, side: 1, songId: match.candidates[2] });
  const score = { type: 'match', matchId, playerId, songIndex: 2, entry: { displayed: 0 } };
  await send('scorekeeper', 'score', score, 422);
  await send('control', 'cue', { scene: 'selection', matchId });
  const selection = await live();
  assert.equal(selection.items.length, 8);
  assert.equal(selection.items[0].detail, 'Banned');
  assert.ok(!JSON.stringify(selection).includes('Sealed chart'));
  assert.ok(!JSON.stringify(await app.read('scorekeeper')).includes('Sealed chart'));
  await send('host', 'reveal-host', { matchId });
  assert.equal((await app.read('scorekeeper')).scoring.songs[2].id, songId);
  await send('scorekeeper', 'score', score);
  assert.deepEqual(await live(), selection);
  await send('control', 'confirm-match', { matchId }, 422);
  await send('control', 'cue', { scene: 'match', matchId, songIndex: 2 });
  assert.match((await live()).detail, /Sealed chart/);
  assert.equal((await app.send('control', revision - 1, 'cue', { scene: 'standby' })).status, 409);
});

test('concurrent writes are serialized and persisted no-show waits survive a restart', async (t) => {
  const file = await seededFile(t);
  let now = 1000;
  const app = await start({ file, now: () => now });
  t.after(app.stop);
  const open = await app.send('control', 0, 'call-match', { matchId: 'W1' });
  const { state: called } = await open.json();
  const [present, absent] = called.bracket.matches.W1.players;
  const writes = await Promise.all([
    app.send('control', called.revision, 'start-wait', { playerId: absent }),
    app.send('control', called.revision, 'cue', { scene: 'standby' })
  ]);
  assert.deepEqual(writes.map(({ status }) => status).sort(), [200, 409]);
  await Promise.all(writes.map((response) => response.json()));
  const current = await app.read('control');
  if (!current.state.waits[absent]) assert.equal((await app.send('control', current.revision, 'start-wait', { playerId: absent })).status, 200);
  const saved = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(saved.waits[absent], now + WAIT_MS);
  await app.stop();

  now += WAIT_MS;
  const resumed = await start({ file, now: () => now });
  t.after(resumed.stop);
  const restarted = await resumed.read('control');
  assert.equal(restarted.revision, saved.revision + 1);
  assert.equal(restarted.state.players.find(({ id }) => id === absent).disqualification.kind, 'absence');
  assert.equal(restarted.state.bracket.matches.W1.result.winnerId, present);
  assert.equal(restarted.state.bracket.matches.W1.result.loserId, null);
});
