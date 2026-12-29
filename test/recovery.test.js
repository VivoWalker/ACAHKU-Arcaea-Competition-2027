import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createApp } from '../server.js';
import { createTournamentStore } from '../lib/store.js';
import { createDefaultArcaeaState, createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildOperatorState, buildPublicState } from '../lib/tournament-engine.js';
import { validateImport } from '../lib/recovery.js';

function temporaryDirectory(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arc-recovery-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

async function start(t, initialState = createRehearsalDemoState()) {
  const dataDir = temporaryDirectory(t);
  const codes = { control: 'private-control', host: 'private-host', scorekeeper: 'private-scorekeeper' };
  const app = createApp({ dataDir, codes, initialState });
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  t.after(() => new Promise((resolve) => app.close(resolve)));
  const base = 'http://127.0.0.1:' + app.address().port;
  async function request(method, body, path = '', role = 'control', expected = 200) {
    const headers = { Cookie: `arcaea_${role}=${codes[role]}`, 'Content-Type': 'application/json' };
    const response = await fetch(base + '/api/recovery' + path, { method, headers, body: JSON.stringify(body) });
    const result = await response.json();
    assert.equal(response.status, expected, result.error);
    return result;
  }
  const get = (...args) => request('GET', undefined, ...args);
  const post = (input, expected = 200) => request('POST', { revision: app.store.getState().revision, ...input }, '', 'control', expected);
  return { store: app.store, get, post, dataDir, base, codes };
}

test('backup preview is private, read-only and tied to the exact file and live revision', async (t) => {
  const { get, post, store, dataDir } = await start(t);
  await get('', 'scorekeeper', 401);
  await get('?download=current', 'host', 401);
  await get('?download=..%2Ftournament-state.json', 'control', 400);
  const original = await get('?download=current');
  assert.equal(original.tournament.matches[0].songSelection.hostPick, 'host-1');
  store.mutate((s) => { s.event.title = 'New show'; });
  const { backups } = await get();
  const id = backups.find((b) => b.revision === 0).id;
  const request = { action: 'restore', id };
  const review = await post(request);
  assert.equal(review.after.bracket.recorded, 4);
  assert.equal(store.getState().revision, 1);
  const confirmation = { ...request, revision: 1, digest: review.digest, confirm: true, reason: 'Wrong show' };
  await post({ ...confirmation, reason: ' ' }, 400);
  const file = path.join(dataDir, 'backups', id);
  fs.writeFileSync(file, JSON.stringify({ ...original, scene: 'intermission' }));
  await post(confirmation, 400);
  store.mutate((s) => { s.event.title = 'Newer show'; });
  await post(confirmation, 409);
  const latest = await post(request);
  await post({ ...confirmation, digest: latest.digest, revision: 2 });
  const restored = store.getState();
  assert.equal(restored.revision, 3);
  assert.equal(restored.scene, 'intermission');
  assert.equal(restored.refereeLog.at(-1).reason, 'Wrong show');
  assert.equal(buildPublicState(restored).refereeLog, undefined);
  assert.equal(createTournamentStore({ dataDir }).getState().revision, 3);
  assert.ok(store.listBackups().some((b) => b.revision === 2));
});

test('JSON import validates event structure, private data and settings before writing', async (t) => {
  const { store, post } = await start(t);
  const state = buildOperatorState(store.getState());
  for (const invalid of [
    { ...state, broadcast: { ...state.broadcast, media: { final: { path: 'https://example.org/video.mp4', duration: 30 } } } },
    { ...state, captureSources: { qualifier: { slots: [] } } },
    { ...state, tournament: { matches: [] } },
    { ...state, qualifier: { ...state.qualifier, players: [] } },
    { ...state, refereeLog: [{ invalid: true }] },
  ]) {
    await post({ action: 'restore', state: invalid }, 400);
  }
  assert.equal(store.getState().revision, 0);
  state.captureSources = { bracket: { slots: [{ capture: 'A' }, { capture: 'B' }], check: { signature: 'old' } } };
  state.broadcast.audioVolume = 0.4;
  state.broadcast.countdown.active = true;
  const request = { action: 'restore', state };
  const { digest } = await post(request);
  await post({ ...request, digest, confirm: true, reason: 'Use exported fixture' });
  const saved = store.getState();
  assert.equal(saved.derived, undefined);
  assert.equal(saved.captureStatus, undefined);
  assert.equal(saved.captureSources.bracket.check, undefined);
  assert.equal(saved.captureSources.bracket.slots[0].capture, 'A');
  assert.equal(saved.broadcast.audioVolume, 0.4);
  assert.equal(saved.broadcast.countdown.active, false);
});

test('reviewed reopening clears only dependent reseeded fields and keeps base scores', async (t) => {
  let state = createRehearsalDemoState();
  for (const match of state.tournament.matches) {
    state = applyAction(state, { type: 'set-match-forfeit', matchId: match.id, forfeitWinner: 'p1' });
  }
  const { store, post } = await start(t, state);
  const request = { action: 'reopen', id: 'W-R1-M1' };
  const { digest, impact } = await post(request);
  assert.ok(impact.some((row) => row.id === 'GF'));
  assert.equal(impact.filter((row) => row.id.startsWith('W-R2')).length, 2);
  assert.equal(impact.filter((row) => row.id.startsWith('L-R1')).length, 2);
  assert.equal(impact.filter((row) => row.id.startsWith('W-R1')).length, 1);
  await post({ ...request, digest, reason: 'Wrong forfeit', confirm: true });
  const current = store.getState();
  assert.equal(current.broadcast.bracketLatest, undefined);
  assert.equal(current.broadcast.bracketPending, undefined);
  assert.equal(current.broadcast.bracketPlay, undefined);
  assert.equal(current.tournament.currentMatchId, 'W-R1-M1');
  assert.deepEqual(current.tournament.matches[0].scores, state.tournament.matches[0].scores);
  assert.deepEqual(current.tournament.matches[1], state.tournament.matches[1]);
  assert.equal(current.tournament.matches[0].status, 'in-progress');
  assert.equal(current.tournament.matches[0].forfeitWinner, null);
  assert.ok(current.tournament.matches.slice(4).every((m) => m.status === 'pending' && !m.players.some(Boolean)));
  assert.equal(current.scene, 'bracket');
  validateImport(current);
});

test('referee readiness, evidence and per-chart replay limits survive refresh', async (t) => {
  const { store, post, dataDir } = await start(t);
  await post({ action: 'readiness', playerId: 'p1', device: true, streamConsent: true });
  assert.deepEqual(store.getState().refereeLog[0].checks, ['device', 'streamConsent']);
  await post({ action: 'chart-wait', playerId: 'p1', reason: 'Unlock chart' });
  const wait = store.getState().refereeLog.at(-1);
  assert.equal(wait.deadline - wait.at, 600_000);
  await post({ action: 'chart-ready', playerId: 'p1', reason: 'Unlocked' });
  const request = { action: 'replay', issue: 'lost-screen', slot: 0, reason: 'Score unavailable' };
  await post(request, 400);
  await post({ ...request, videoChecked: true, unintentional: true, agreed: true });
  const state = store.getState();
  for (const row of state.tournament.matches[0].scores) {
    assert.equal(row[0], null);
    assert.ok(row[1] > 0);
  }
  await post({ ...request, issue: 'game-error' }, 400);
  assert.equal(createTournamentStore({ dataDir }).getState().refereeLog.at(-1).issue, 'lost-screen');
});

test('a damaged primary file preserves its bytes and recovers the last verified snapshot', (t) => {
  const dataDir = temporaryDirectory(t);
  const file = path.join(dataDir, 'tournament-state.json');
  const store = createTournamentStore({ dataDir });
  store.mutate((state) => { state.event.title = 'Verified'; });
  fs.writeFileSync(file, 'invalid');
  const recovered = createTournamentStore({ dataDir });
  assert.equal(recovered.getState().event.title, 'Verified');
  assert.equal(recovered.getState().refereeLog.at(-1).action, 'Automatic recovery');
  assert.ok(fs.readdirSync(dataDir).some((name) => name.startsWith('corrupt-')));
  const dir = temporaryDirectory(t);
  fs.writeFileSync(path.join(dir, 'tournament-state.json'), 'damaged');
  assert.throws(() => createTournamentStore({ dataDir: dir }), /No valid tournament backup/);
});

test('legacy mid-qualifier disk saves resume the same track in the first unfinished pair', (t) => {
  const state = createRehearsalDemoState();
  state.stage = 'qualifier';
  state.tournament = createDefaultArcaeaState().tournament;
  const q = state.qualifier;
  delete q.batchSize;
  Object.assign(q, { drawnAt: 123, seededTop8: [], currentGroupIndex: 1, currentSongSlot: 1 });
  for (const p of q.players.slice(4)) p.scores.stage1.fill(null, 1);
  const dataDir = temporaryDirectory(t);
  fs.writeFileSync(path.join(dataDir, 'tournament-state.json'), JSON.stringify(state));
  const restored = createTournamentStore({ dataDir }).getState();
  for (const view of [buildOperatorState(restored), buildPublicState(restored)]) {
    const { currentGroupIndex, currentSongSlot } = view.qualifier;
    const groups = view.derived.linkPlayGroups;
    assert.deepEqual(groups.slice(currentGroupIndex).map(g => g.players.map(p => p.id)), [['p5', 'p6'], ['p7', 'p8']]);
    assert.equal(currentSongSlot, 1);
  }
  assert.deepEqual(restored.qualifier.players, q.players);
  assert.deepEqual(validateImport(structuredClone(restored)).qualifier, restored.qualifier);

  for (const p of q.players.slice(4, 6)) p.scores.stage1.fill(9800000, 1);
  assert.equal(validateImport(state).qualifier.currentGroupIndex, 3);
});

test('legacy qualifier migration keeps the final trio together and defaults fresh events to three', () => {
  const state = createRehearsalDemoState();
  state.stage = 'qualifier';
  state.tournament = createDefaultArcaeaState().tournament;
  const q = state.qualifier;
  delete q.batchSize;
  Object.assign(q, { seededTop8: [], currentGroupIndex: 1, currentSongSlot: 2 });
  q.players.pop();
  const restored = validateImport(structuredClone(state));
  const groups = buildOperatorState(restored).derived.linkPlayGroups;
  assert.deepEqual(groups[restored.qualifier.currentGroupIndex].players.map(p => p.id), ['p5', 'p6', 'p7']);
  assert.equal(restored.qualifier.currentSongSlot, 2);

  Object.assign(q, { currentGroupIndex: 0, currentSongSlot: 0, players: [] });
  assert.equal(validateImport(state).qualifier.batchSize, 3);
});

test('legacy ratings disappear from imports, role snapshots and subsequent saves', t => {
  const dataDir = temporaryDirectory(t);
  const file = path.join(dataDir, 'tournament-state.json');
  const legacy = createRehearsalDemoState();
  const clean = structuredClone(legacy.qualifier.players);
  const check = snapshot => assert.doesNotMatch(JSON.stringify(snapshot), /"(ptt|potential)":/i);
  check(legacy);
  Object.assign(legacy.qualifier.players[0], {ptt:12.34, PTT:12.34, potential:12.34});
  check(buildOperatorState(legacy));
  check(buildPublicState(legacy));
  check(buildPublicState(legacy, {hostMatchId:'GF'}));
  check(validateImport(legacy));
  assert.equal(legacy.qualifier.players[0].ptt,12.34);
  fs.writeFileSync(file, JSON.stringify(legacy));
  const store = createTournamentStore({dataDir});
  assert.deepEqual(store.getState().qualifier.players,clean);
  store.mutate(state => {state.qualifier.players[0].ptt = 12.34;}, {checkpoint:true});
  check(JSON.parse(fs.readFileSync(file,'utf8')));
  for (const {id} of store.listBackups()) {
    check(JSON.parse(fs.readFileSync(path.join(dataDir,'backups',id),'utf8')));
  }
});

test('restoring a different chart requires an explicit review and keeps historical scores intact', async t => {
  const { post, get, store, base, codes } = await start(t);
  const state = await get('?download=current');
  const before = structuredClone(state.tournament.matches[0].scores);
  const host = state.library.find(c => c.id === 'host-6');
  Object.assign(host, { difficulty:'FTR', level:'9', totalNotes:1138 });
  delete state.library.find(c => c.id === 'de-59').constant;
  const request = { action:'restore', state };
  const review = await post(request);
  assert.deepEqual(review.charts.map(c => c.id), ['de-59','host-6']);
  assert.deepEqual(review.charts[0].fields, [{field:'constant',values:[10.5,10.5,null]}]);
  assert.deepEqual(review.charts[1].fields.find(f => f.field === 'totalNotes').values, [1441,1441,1138]);
  const confirm = { ...request, digest:review.digest, confirm:true, reason:'Historical snapshot' };
  assert.match((await post(confirm,400)).error, /chart differences/);
  assert.equal(store.getState().revision, 0);
  await post({...confirm, reviewedCharts:true});
  const saved = store.getState();
  assert.equal(saved.library.find(c => c.id === 'host-6').totalNotes,1138);
  assert.deepEqual(saved.refereeLog.at(-1).reviewedCharts, ['de-59','host-6']);
  assert.deepEqual(saved.tournament.matches[0].scores,before);
  for (const role of ['control','host','scorekeeper']) {
    const response = await fetch(base + '/api/state?role=' + role, {headers:{Cookie:'arcaea_'+role+'='+codes[role]}});
    assert.equal(response.status,200);
    const snapshot = await response.json();
    if (role === 'control') assert.equal(snapshot.derived.chartDifferences.length,2);
    else assert.equal(snapshot.derived.chartDifferences,undefined);
  }
  assert.equal(buildPublicState(saved).derived.chartDifferences,undefined);
});

test('disk restore flags missing and extra chart IDs but ignores library order', async t => {
  const { store, post, get, dataDir } = await start(t);
  store.mutate(s => { s.event.title = 'Live'; });
  const { backups } = await get();
  const id = backups.find(b => b.revision === 0).id;
  const file = path.join(dataDir,'backups',id);
  const state = JSON.parse(fs.readFileSync(file));
  state.library.reverse();
  fs.writeFileSync(file, JSON.stringify(state));
  assert.deepEqual((await post({action:'restore',id})).charts,[]);
  state.library.find(c => c.id === 'reserve-1').id = 'custom-chart';
  fs.writeFileSync(file, JSON.stringify(state));
  const review = await post({action:'restore',id});
  assert.deepEqual(review.charts.map(c => c.id), ['reserve-1','custom-chart']);
  assert.equal(store.getState().revision,1);
});
