import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createDefaultArcaeaState, createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildOperatorState, buildPublicState } from '../lib/tournament-engine.js';
import { loadStaffAccess, mayAct } from '../lib/staff-access.js';

const productionStep = vm.runInNewContext(readFileSync(new URL('../public/control/workflow.js', import.meta.url), 'utf8') + '\nproductionStep');
const step = s => productionStep(buildOperatorState(s));
const advance = s => applyAction(s, { type: 'take-cue', payload: { ...step(s), expectedRevision: s.revision } });

test('role PINs survive restarts and changing a PIN rotates only that session', t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'arc-staff-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const first = loadStaffAccess(dir, {});
  assert.equal(new Set(Object.values(first.pins)).size, 3);
  assert.match(first.pins.control, /^\d{6}$/);
  assert.notEqual(first.pins.control, first.codes.control);
  assert.deepEqual(loadStaffAccess(dir, {}), first);
  const changed = loadStaffAccess(dir, { CONTROL_PIN: ['111111','222222','333333','444444'].find(pin => !Object.values(first.pins).includes(pin)) });
  assert.notEqual(first.codes.control, changed.codes.control);
  assert.equal(first.codes.host, changed.codes.host);
  assert.throws(() => loadStaffAccess(dir, { HOST_PIN:first.pins.control }), /distinct/);
});

test('a roster paste retains player metadata, locks manual order and respects Plan B', () => {
  let s = applyAction(createDefaultArcaeaState(), { type:'upsert-player', name:'A', ptt:11.57 });
  const names = ['B','A','C','D','E','F','G','H'];
  s = applyAction(s, { type:'replace-roster', names });
  assert.equal(s.qualifier.players[1].ptt, 11.57);
  assert.equal(s.qualifier.players[1].checkInNo, 1);
  assert.equal(s.qualifier.players[0].checkInNo, 2);
  assert.throws(() => applyAction(s, { type:'replace-roster', names:['A','A'] }), /distinct/);
  s = applyAction(s, { type:'set-qualifier-plan', plan:'plan-b' });
  s = applyAction(s, { type:'draw-qualifier-order', useNumbers:true });
  assert.equal(s.qualifier.activeRound, 'groupA');
  assert.deepEqual(buildOperatorState(s).derived.linkPlayGroups.map(g => g.players.map(p => p.name)), [['A','C'],['E','G']]);
  assert.throws(() => applyAction(s, { type:'replace-roster', names }), /locked/);
  assert.throws(() => applyAction(s, { type:'delete-song', id:s.qualifier.stage1Songs[0] }), /sets/);
  s = advance(advance(advance(s)));
  assert.equal(s.scene, 'qualifier-processing');
  assert.equal(step(s).scores, true);
  for (const p of buildOperatorState(s).derived.linkPlayGroups[0].players) {
    s = applyAction(s, { type:'record-qualifier-score', playerId:p.id, slot:0, score:0 });
  }
  assert.equal(s.scene, 'qualifier-processing');
  s = advance(s);
  assert.equal(s.scene, 'qualifier-waiting');
  assert.equal(s.qualifier.currentSongSlot, 1);
});

test('a stale cue cannot expose the third song and the intended cue changes slot and reveals together', () => {
  let s = createRehearsalDemoState();
  s = advance(advance(s));
  assert.equal(s.scene, 'song-result');
  assert.equal(buildPublicState(s).tournament.matches[0].songs[2], null);
  assert.throws(() => applyAction(s, { type:'take-cue', payload:{ ...step(s), expectedRevision:9 } }), /changed/);
  s = advance(s);
  assert.equal(s.scene,'double-elimination-waiting');
  assert.equal(s.tournament.currentSongSlot,2);
  assert.equal(buildPublicState(s).tournament.matches[0].songs[2], 'host-1');
  assert.throws(() => applyAction(s, { type:'upsert-song', song:s.library.find(song => song.id === 'host-1') }), /in use/);
});

test('only control may confirm tiebreak scores and both results are required', () => {
  let s = applyAction(createRehearsalDemoState(), { type:'add-match-tiebreak', songId:'de-2' });
  const tb = s.tournament.matches[0].tiebreaks[0];
  const action = { type:'record-match-tiebreak-score', tiebreakId:tb.id, confirmed:true };
  assert.equal(mayAct(s,'scorekeeper',action),false);
  assert.throws(() => applyAction(s, action), /both/);
  s = applyAction(s, {...action, entries:[{score:0},{score:1}]});
  assert.throws(() => applyAction(s, action), /already confirmed/);
});

test('host desk refreshes the reveal button when a video starts, is cancelled and retries', () => {
  let receive;
  const panel = { parentElement: { dataset: {} }, querySelector: () => null };
  const sibling = { replaceWith() {} };
  const root = {
    querySelector: selector => selector === '#hostSelection' ? panel : sibling,
    lastElementChild: sibling,
  };
  const context = {
    document: { getElementById: () => root, createElement: () => ({ content: root }) },
    window: {
      ArcaeaScoreRules: { formatScore: String },
      StudioStaff: { connect(role, el, label, callback) { receive = callback; } },
    },
  };
  for (const file of ['js/song-selection', 'host/host']) {
    vm.runInNewContext(readFileSync(new URL('../public/' + file + '.js', import.meta.url), 'utf8'), context);
  }
  let state = createRehearsalDemoState();
  const match = state.tournament.matches[0];
  match.called = true;
  match.scores = [[null, null, null], [null, null, null]];
  match.judgements = structuredClone(match.scores);
  const matchId = match.id;
  let revision = 0;
  function send(action) {
    state = applyAction(state, action, { now: 1000 + ++revision });
    const snapshot = buildPublicState(state, { hostMatchId: matchId });
    assert.equal(snapshot.broadcast.media.reveals, undefined);
    receive({ ...snapshot, revision });
  }
  send({ type: 'set-scene', scene: 'song-selection' });
  send({ type: 'set-media', key: 'reveals', songId: match.songSelection.hostPick, path: '/assets/finale/test.webm', duration: 20 });
  assert.match(root.innerHTML, /Reveal with video/);
  const play = { type: 'ban-pick-action', matchId, revealHostPick: true };
  send(play);
  assert.match(root.innerHTML, /data-reveal-start="1003"/);
  assert.match(root.innerHTML, /Skip video/);
  send({ type: 'set-scene', scene: 'bracket' });
  assert.match(root.innerHTML, /data-reveal-start=""/);
  assert.match(root.innerHTML, /Reveal on air/);
  send({ type: 'set-scene', scene: 'song-selection' });
  assert.match(root.innerHTML, /Reveal with video/);
  send(play);
  assert.match(root.innerHTML, /data-reveal-start="1006"/);
});
