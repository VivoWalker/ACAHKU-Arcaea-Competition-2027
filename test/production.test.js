import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createDefaultArcaeaState, createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildOperatorState, buildPublicState } from '../lib/tournament-engine.js';
import { loadStaffAccess, mayAct } from '../lib/staff-access.js';
import { ScoreRules } from '../lib/load-umd.js';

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
  const tied = createRehearsalDemoState();
  tied.tournament.matches[0].scores = [[1,2,3],[3,2,1]];
  let s = applyAction(tied, { type:'add-match-tiebreak', songId:'de-2' });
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
    addEventListener() {},
    querySelector: selector => selector === '#hostSelection' ? panel : sibling,
    lastElementChild: sibling,
  };
  const context = {
    document: { body: { classList: { toggle() {} } }, getElementById: () => root, createElement: () => ({ content: root }) },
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

test('qualifier production cues a complete batch before calling the next group', () => {
  let s = applyAction(createDefaultArcaeaState(), { type: 'replace-roster', names: ['A','B','C','D','E','F','G','H'] });
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-processing' });
  const reveal = { type: 'take-cue', scene: 'qualifier-standings', standingsView: 'reveal' };
  assert.throws(() => applyAction(s, reveal), /all three tracks/);
  const groups = buildOperatorState(s).derived.linkPlayGroups;
  for (const group of groups) {
    s = applyAction(s, { type: 'set-qualifier-group', groupIndex: group.groupIndex, songSlot: 2 });
    s = applyAction(s, { type: 'set-scene', scene: 'qualifier-processing' });
    for (const p of group.players) {
      for (let slot = 0; slot < 3; slot++) {
        s = applyAction(s, { type: 'record-qualifier-score', playerId: p.id, slot, score: 9900000 + p.checkInNo });
      }
    }
    assert.equal(step(s).standingsView, 'reveal');
    s = advance(s);
    const board = buildPublicState(s).broadcast.standings;
    assert.deepEqual(board.reveal.ids, group.players.map(p => p.id));
    assert.deepEqual(board.reveal.previous, groups.slice(0, group.groupIndex).flatMap(g => g.players.map(p => p.id)).reverse());
    const expectedDur = ScoreRules.standingsTimeline(board.reveal).end;
    assert.equal(board.startedAt - board.reveal.start, expectedDur);
    assert.ok(expectedDur > 0 && expectedDur < 20000);
    assert.equal(step(s).standingsView, undefined);
    const skip = applyAction(s, { ...reveal, standingsView: 'skip' }, { now: 20000 });
    assert.equal(skip.broadcast.standings.reveal, undefined);
    assert.equal(skip.broadcast.standings.startedAt, 20000);
    const replay = applyAction(skip, reveal, { now: 30000 });
    assert.deepEqual(replay.broadcast.standings.reveal, { ...board.reveal, start: 30000 });
    assert.deepEqual(replay.qualifier, s.qualifier);
  }
});

test('standings reveal freezes a sanitized public snapshot across later edits and refreshes on replay', () => {
  let s = applyAction(createDefaultArcaeaState(), { type: 'replace-roster', names: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] });
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  const groups = buildOperatorState(s).derived.linkPlayGroups;
  for (const p of groups[0].players) {
    for (let slot = 0; slot < 3; slot++) {
      s = applyAction(s, { type: 'record-qualifier-score', playerId: p.id, slot, score: 9900000 + p.checkInNo });
    }
  }
  s = applyAction(s, { type: 'set-qualifier-group', groupIndex: 1, songSlot: 2 });
  for (const p of groups[1].players) {
    for (let slot = 0; slot < 3; slot++) {
      s = applyAction(s, { type: 'record-qualifier-score', playerId: p.id, slot, score: 9800000 + p.checkInNo });
    }
  }
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-processing' });
  s = applyAction(s, { type: 'take-cue', scene: 'qualifier-standings', standingsView: 'reveal' }, { now: 10000 });
  const frozen = structuredClone(buildPublicState(s).broadcast.standings.reveal.snapshot);
  assert.equal(frozen.rows.length, 6);
  assert.equal(frozen.eligible, 8);
  for (const row of frozen.rows) {
    assert.equal(row.uid, undefined);
    assert.equal(row.dqReason, undefined);
    assert.equal(row.judgements, undefined);
    assert.equal(row.absentUntil, undefined);
  }
  const firstPlayer = groups[0].players[0];
  let edited = applyAction(s, { type: 'record-qualifier-score', playerId: firstPlayer.id, slot: 0, score: 10000500 }, { now: 11000 });
  for (const p of groups[2].players) {
    for (let slot = 0; slot < 3; slot++) {
      edited = applyAction(edited, { type: 'record-qualifier-score', playerId: p.id, slot, score: 9950000 + p.checkInNo }, { now: 11500 });
    }
  }
  edited = applyAction(edited, { type: 'set-player-dq', playerId: groups[0].players[1].id, dq: true, reason: 'Late arrival ruling' }, { now: 12000 });
  assert.deepEqual(buildPublicState(edited).broadcast.standings.reveal.snapshot, frozen);
  const replayed = applyAction(edited, { type: 'take-cue', scene: 'qualifier-standings', standingsView: 'reveal' }, { now: 20000 });
  const freshSnap = buildPublicState(replayed).broadcast.standings.reveal.snapshot;
  assert.notDeepEqual(freshSnap, frozen);
  assert.equal(freshSnap.eligible, 7);
  assert.equal(freshSnap.rows.find(r => r.playerId === firstPlayer.id).scores[0], 10000500);
});

test('pre-selecting the next qualifier batch mid-reveal preserves the on-air reveal and blocks paging until finished or skipped', () => {
  let s = applyAction(createDefaultArcaeaState(), { type: 'replace-roster', names: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] });
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  const groups = buildOperatorState(s).derived.linkPlayGroups;
  for (let gi = 0; gi < 3; gi++) {
    s = applyAction(s, { type: 'set-qualifier-group', groupIndex: gi, songSlot: 2 });
    for (const p of groups[gi].players) {
      for (let slot = 0; slot < 3; slot++) {
        s = applyAction(s, { type: 'record-qualifier-score', playerId: p.id, slot, score: 9900000 + p.checkInNo });
      }
    }
  }
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-processing' });
  s = applyAction(s, { type: 'take-cue', scene: 'qualifier-standings', standingsView: 'reveal' }, { now: 10000 });
  const revealBefore = structuredClone(buildPublicState(s).broadcast.standings.reveal);
  assert.equal(revealBefore.groupIndex, 2);

  // Director pre-selects Group 4 while Group 3 reveal is still playing (~3s in).
  s = applyAction(s, { type: 'set-qualifier-group', groupIndex: 3, songSlot: 0 }, { now: 13000 });
  assert.equal(s.qualifier.currentGroupIndex, 3);
  const pubAfter = buildPublicState(s);
  assert.deepEqual(pubAfter.broadcast.standings.reveal, revealBefore);
  assert.throws(() => applyAction(s, { type: 'standings-page', command: 'next' }, { now: 13500 }), /batch reveal/);

  const afterFinish = applyAction(s, { type: 'standings-page', command: 'pause' }, { now: pubAfter.broadcast.standings.startedAt });
  assert.equal(afterFinish.broadcast.standings.startedAt, null);

  const skipped = applyAction(s, { type: 'take-cue', scene: 'qualifier-standings', standingsView: 'skip' }, { now: 14000 });
  assert.equal(skipped.broadcast.standings.reveal, undefined);
  const paged = applyAction(skipped, { type: 'standings-page', command: 'next' }, { now: 14100 });
  assert.equal(paged.broadcast.standings.startedAt, null);
});
