import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server.js';
import { createDefaultArcaeaState, createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction } from '../lib/tournament-engine.js';

const codes = { control: 'test-control', host: 'test-host', scorekeeper: 'test-scorekeeper' };

async function pair(base, role) {
  const response = await fetch(`${base}/api/pair?role=${role}`, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: codes[role] }) });
  assert.equal(response.status, 204);
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly; SameSite=Strict/);
  return { Cookie: cookie.split(';')[0] };
}

function post(base, cookie, type, payload, role = 'control') {
  return fetch(`${base}/api/actions?role=${role}`, { method: 'POST',
    headers: { ...cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ type, payload }) });
}

test('HTTP routes, static assets, security traversal, SSE live push, and disk persistence', async (t) => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arcaea-2027-test-'));
  t.after(() => fs.rmSync(tempDir, { recursive: true, force: true }));

  const app1 = createApp({ dataDir: tempDir, codes, initialState: createRehearsalDemoState() });
  app1.listen(0, '127.0.0.1');
  await once(app1, 'listening');
  const base = `http://127.0.0.1:${app1.address().port}`;
  const sseAbort = new AbortController();
  t.after(async () => { sseAbort.abort(); if (app1.listening) await new Promise((resolve) => app1.close(resolve)); });

  // 1. Check all core routes and static files
  for (const route of ['/', '/overlay/', '/overlay/live.html', '/control/', '/scorekeeper/', '/host/']) {
    const res = await fetch(base + route);
    assert.equal(res.status, 200, `Expected 200 on ${route}`);
    assert.match(res.headers.get('content-type'), /^text\/html/);
  }

  for (const asset of [
    '/overlay/arcaea-overlay.css',
    '/assets/ui/fonts.css',
    '/js/arcaea-components.js',
    '/assets/placeholders/emblem-arcaea-tourney.svg',
    '/assets/arcaea/topbar/top_bar_bg.png',
  ]) {
    const res = await fetch(base + asset);
    assert.equal(res.status, 200, `Expected 200 on ${asset}`);
  }

  // 2. Reject sensitive files & traversal
  assert.equal((await fetch(base + '/package.json')).status, 404);
  assert.equal((await fetch(base + '/.env')).status, 404);
  assert.equal((await fetch(base + '/../server.js')).status, 404);

  // 3. Verify secret host song is visible on /api/state (operator) and hidden on /api/public-state
  assert.equal((await fetch(base + '/api/state')).status, 401);
  assert.equal((await fetch(base + '/api/events?scope=operator')).status, 401);
  const control = await pair(base, 'control');
  const scorekeeper = await pair(base, 'scorekeeper');
  const host = await pair(base, 'host');
  assert.equal((await fetch(base + '/api/state', { headers: scorekeeper })).status, 401);
  assert.equal((await post(base, host, 'set-scene', { scene: 'bracket' }, 'host')).status, 403);
  assert.equal((await post(base, scorekeeper, 'set-scene', { scene: 'bracket' }, 'scorekeeper')).status, 403);
  const opInit = await (await fetch(base + '/api/state', { headers: control })).json();
  const pubInit = await (await fetch(base + '/api/public-state')).json();
  const scoring = await (await fetch(base + '/api/state?role=scorekeeper', { headers: scorekeeper })).json();
  const opM1 = opInit.tournament.matches.find((m) => m.id === 'W-R1-M1');
  const pubM1 = pubInit.tournament.matches.find((m) => m.id === 'W-R1-M1');
  const opM2 = opInit.tournament.matches.find((m) => m.id === 'W-R1-M2');
  const pubM2 = pubInit.tournament.matches.find((m) => m.id === 'W-R1-M2');
  assert.equal(opM1.songSelection.hostPick, 'host-1');
  assert.equal(pubM1.songs[2], 'host-1');
  assert.equal(opM2.songSelection.hostPick, 'host-2');
  assert.equal(pubM2.songSelection.hostPick, null);
  assert.equal(pubM2.hostPickStatus, 'designated-hidden');
  assert.equal(scoring.tournament.matches.find((m) => m.id === 'W-R1-M2').songs[2], null);

  // 4. Connect SSE client and verify real-time push on POST /api/actions
  const sseRes = await fetch(base + '/api/events', { signal: sseAbort.signal });
  assert.equal(sseRes.status, 200);
  const reader = sseRes.body.getReader();
  const decoder = new TextDecoder();

  let buffer = '';
  const readNextEvent = async () => {
    while (true) {
      const sep = buffer.indexOf('\n\n');
      if (sep !== -1) {
        const chunk = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        const dataLine = chunk.split('\n').find((l) => l.startsWith('data: '));
        if (dataLine) return JSON.parse(dataLine.slice(6));
      }
      const { value, done } = await reader.read();
      if (done) throw new Error('SSE stream ended prematurely');
      buffer += decoder.decode(value, { stream: true });
    }
  };

  const firstEvent = await readNextEvent();
  assert.equal(firstEvent.scene, 'double-elimination-match');
  assert.equal(firstEvent.tournament.matches.find((m) => m.id === 'W-R1-M1').songs[2], 'host-1');
  assert.equal(firstEvent.tournament.matches.find((m) => m.id === 'W-R1-M2').songs[2], null);

  const actRes = await post(base, control, 'set-scene', { scene: 'bracket' });
  assert.equal(actRes.status, 200);

  const pushedEvent = await readNextEvent();
  assert.equal(pushedEvent.scene, 'bracket');

  sseAbort.abort();
  await new Promise((resolve) => app1.close(resolve));

  // 5. Verify disk persistence by booting a second server instance on the same tempDir
  const app2 = createApp({ dataDir: tempDir, codes });
  app2.listen(0, '127.0.0.1');
  await once(app2, 'listening');
  t.after(() => new Promise((resolve) => app2.close(resolve)));

  const reloaded = await (await fetch(`http://127.0.0.1:${app2.address().port}/api/state`, { headers: control })).json();
  assert.equal(reloaded.scene, 'bracket');
  assert.ok(reloaded.revision >= 1);
});

test('a persisted absence deadline expires when main control is disconnected', { timeout: 4000 }, async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arcaea-absence-'));
  const initialState = applyAction(createDefaultArcaeaState(), { type: 'upsert-player', id: 'late-player', name: 'Late Player' });
  let time = 1000;
  let app = createApp({ dataDir, initialState, codes, now: () => time });
  t.after(async () => {
    if (app.listening) await new Promise((resolve) => app.close(resolve));
    fs.rmSync(dataDir, { recursive: true, force: true });
  });
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  const base = `http://127.0.0.1:${app.address().port}`;
  const control = await pair(base, 'control');
  assert.equal((await post(base, control, 'start-absence-wait', { playerId: 'late-player' })).status, 200);
  await new Promise((resolve) => app.close(resolve));

  time += 600000;
  app = createApp({ dataDir, codes, now: () => time });
  const expired = new Promise((resolve) => app.store.subscribe(resolve));
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  const state = await expired;
  assert.equal(state.qualifier.players[0].dq, true);
  assert.equal(state.qualifier.players[0].disqualifiedAt, time);
  assert.equal(state.qualifier.players[0].absentUntil, undefined);
});

test('only a separate on-air selection action can start the host reveal', async t => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arc-reveal-'));
  t.after(() => fs.rmSync(dataDir, { recursive:true, force:true }));
  const matchId = 'W-R1-M2';
  let s = applyAction(createRehearsalDemoState(), { type:'take-cue', matchId, scene:'bracket' });
  s = applyAction(s, { type:'draw-match-pool', matchId });
  const [p1Pick,p2Pick] = s.tournament.matches[1].songSelection.drawnPool;
  s = applyAction(s, { type:'ban-pick-action', matchId, p1Ban:null, p2Ban:null, p1Pick, p2Pick });
  const app = createApp({ dataDir, codes, initialState:s });
  app.listen(0,'127.0.0.1');
  await once(app,'listening');
  t.after(() => new Promise(resolve => app.close(resolve)));
  const base = 'http://127.0.0.1:' + app.address().port;
  const control = await pair(base,'control'), host = await pair(base,'host');
  const reveal = { matchId, revealHostPick:true };
  const cue = { matchId, scene:'song-selection' };
  const revision = app.store.getState().revision;
  for (const [role,cookie] of [['control',control],['host',host]]) {
    assert.equal((await post(base,cookie,'ban-pick-action',reveal,role)).status,400);
  }
  assert.equal((await post(base,control,'take-cue',{...cue,reveal:true})).status,400);
  assert.equal(app.store.getState().revision,revision);
  assert.equal((await post(base,control,'take-cue',cue)).status,200);
  assert.equal((await post(base,host,'ban-pick-action',reveal,'host')).status,200);
  assert.equal(app.store.getState().broadcast.mediaCue.matchId,matchId);
  const publicState = await (await fetch(base + '/api/public-state')).json();
  assert.equal(publicState.tournament.matches[1].songs[2],null);
});
