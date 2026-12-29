import { finishPV } from './media-clock.js';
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
  let s = applyAction(createDefaultArcaeaState(), { type:'upsert-player', name:'A', uid:'123 456 789', ptt:11.57 });
  const names = ['B','A','C','D','E','F','G','H'];
  s = applyAction(s, { type:'replace-roster', names });
  assert.equal(s.qualifier.players[1].uid, '123 456 789');
  assert.equal(Object.hasOwn(s.qualifier.players[1], 'ptt'), false);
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
  assert.throws(() => applyAction(s, {type:'set-scene',scene:'qualifier-result'}), /Enter all scores/);
  for (const p of buildOperatorState(s).derived.linkPlayGroups[0].players) {
    s = applyAction(s, { type:'record-qualifier-score', playerId:p.id, slot:0, score:0 });
  }
  assert.equal(s.scene, 'qualifier-processing');
  s = advance(s);
  assert.equal(s.scene, 'qualifier-result');
  assert.equal(s.qualifier.currentSongSlot, 0);
  s = advance(s);
  assert.equal(s.scene, 'qualifier-waiting');
  assert.equal(s.qualifier.currentSongSlot, 1);
});

test('a stale cue cannot expose a hidden track, DE waits after P2 pick, and GF waits until after Track 2', async () => {
  let s = createRehearsalDemoState();
  s = advance(advance(s));
  assert.equal(s.scene, 'song-result');
  assert.equal(buildPublicState(s).tournament.matches[0].songs[2], 'host-1');
  assert.throws(() => applyAction(s, { type:'take-cue', payload:{ ...step(s), expectedRevision:9 } }), /changed/);
  s = advance(s);
  assert.equal(s.scene,'double-elimination-waiting');
  assert.equal(s.tournament.currentSongSlot,2);
  assert.equal(buildPublicState(s).tournament.matches[0].songs[2], 'host-1');
  assert.throws(() => applyAction(s, { type:'upsert-song', song:s.library.find(song => song.id === 'host-1') }), /in use/);

  // Non-GF DE (W-R1-M2): P2 finishes before the operator starts the reveal.
  let de = createRehearsalDemoState();
  const m2 = de.tournament.matches[1];
  de = applyAction(de, { type: 'take-cue', scene: 'bracket', matchId: m2.id, songSlot: 0 });
  de = applyAction(de, { type: 'draw-match-pool', matchId: m2.id });
  const [p1, p2] = de.tournament.matches[1].songSelection.drawnPool;
  de = applyAction(de, { type: 'set-scene', scene: 'song-selection' });
  de = applyAction(de, { type: 'set-media', key: 'reveals', songId: m2.songSelection.hostPick, path: '/assets/finale/de.webm', duration: 10 });
  de = applyAction(de, { type: 'ban-pick-action', matchId: m2.id, p1Ban: null, p2Ban: null, p1Pick: p1, p2Pick: p2 }, { now: 3000 });
  assert.equal(step(de).label, 'Start Host Choice');
  assert.equal(de.broadcast.mediaCue, undefined);
  de = applyAction(de, { type: 'ban-pick-action', matchId: m2.id, revealHostPick: true }, { now: 100000 });
  assert.equal(step(de).label, 'Host Track Reveal Playing');
  assert.equal(buildPublicState(de).tournament.matches[1].songs[2], null);
  de = applyAction(de, { type: 'skip-reveal-video', matchId: m2.id, startedAt: 101600 }, { now: 102000 });
  assert.equal(buildPublicState(de).tournament.matches[1].songs[2], null);
  de = await finishPV(de);
  assert.equal(buildPublicState(de).tournament.matches[1].songs[2], m2.songSelection.hostPick);
  de = advance(de); // double-elimination-waiting slot 0
  assert.equal(de.scene, 'double-elimination-waiting');
  assert.equal(de.tournament.currentSongSlot, 0);
  for (const slot of [0, 1, 2]) {
    const ready = buildPublicState(de).broadcast.readyPreview;
    assert.equal(ready.matchId, m2.id);
    assert.equal(ready.slot, slot);
    assert.ok(Number.isFinite(ready.startedAt));
    de = advance(de); // match
    assert.equal(de.broadcast.readyPreview, undefined);
    assert.equal(de.scene, 'double-elimination-match');
    de = advance(de); // processing
    de = applyAction(de, { type: 'record-match-score', matchId: m2.id, slot, playerIndex: 0, manualScore: true, score: 9900000 });
    de = applyAction(de, { type: 'record-match-score', matchId: m2.id, slot, playerIndex: 1, manualScore: true, score: 9800000 });
    de = advance(de); // song-result
    assert.equal(de.scene, 'song-result');
    if (slot < 2) {
      assert.equal(step(de).label, 'Prepare Next Track');
      assert.equal(step(de).reveal, undefined);
      de = advance(de);
    } else {
      de = advance(de);
      assert.equal(de.scene, 'result');
    }
  }

  // Grand Final: Track 3 stays hidden until after Tracks 1 & 2 and grand-final-totals.
  let gf = createRehearsalDemoState();
  const gm = gf.tournament.matches.find((m) => m.id === 'GF');
  gm.players = [gf.qualifier.players[0].id, gf.qualifier.players[1].id];
  gf = applyAction(gf, { type: 'select-match', matchId: 'GF', songSlot: 0 });
  gf = applyAction(gf, { type: 'draw-match-pool', matchId: 'GF' });
  const gfPool = gf.tournament.matches.find((m) => m.id === 'GF').songSelection.drawnPool;
  gf = applyAction(gf, { type: 'ban-pick-action', matchId: 'GF', audiencePick1: gfPool[0], audiencePick2: gfPool[1], audienceMethod: 'mc' });
  gf = applyAction(gf, { type: 'ban-pick-action', matchId: 'GF', hostPick: 'reserve-1' });
  gf = applyAction(gf, { type: 'set-scene', scene: 'grand-final-announcement' });
  assert.equal(buildPublicState(gf).tournament.matches.find((m) => m.id === 'GF').songs[2], null);
  gf = advance(gf); // waiting slot 0
  for (const slot of [0, 1]) {
    gf = advance(gf); // match
    gf = advance(gf); // processing
    gf = applyAction(gf, { type: 'record-match-score', matchId: 'GF', slot, playerIndex: 0, manualScore: true, score: 9900000 });
    gf = applyAction(gf, { type: 'record-match-score', matchId: 'GF', slot, playerIndex: 1, manualScore: true, score: 9800000 });
    gf = advance(gf); // song-result
    gf = advance(gf); // waiting slot 1 or grand-final-totals
  }
  assert.equal(gf.scene, 'grand-final-totals');
  gf = advance(gf); // grand-final-announcement slot 2
  assert.equal(gf.scene, 'grand-final-announcement');
  assert.equal(gf.tournament.currentSongSlot, 2);
  assert.equal(step(gf).label, 'Wait for Host to Reveal Track 3');
  gf = applyAction(gf, { type: 'ban-pick-action', matchId: 'GF', revealHostPick: true });
  gf = advance(gf); // waiting slot 2
  gf = advance(gf); // match slot 2
  gf = advance(gf); // processing slot 2
  gf = applyAction(gf, { type: 'record-match-score', matchId: 'GF', slot: 2, playerIndex: 0, manualScore: true, score: 9900000 });
  gf = applyAction(gf, { type: 'record-match-score', matchId: 'GF', slot: 2, playerIndex: 1, manualScore: true, score: 9800000 });
  gf = advance(gf); // song-result slot 2
  gf = advance(gf); // result
  assert.equal(gf.scene, 'result');
});

test('only control may confirm tiebreak scores and both results are required', () => {
  const tied = createRehearsalDemoState();
  tied.tournament.matches[0].scores = [[1,2,3],[3,2,1]];
  let s = applyAction(tied, { type:'add-match-tiebreak', songId:'tb-sacrosanct' });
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
    querySelectorAll: () => [],
    querySelector: selector => selector === '#hostSelection' ? panel : sibling,
    lastElementChild: sibling,
  };
  const context = {
    document: { body: { classList: { toggle() {} } }, getElementById: () => root, createElement: () => ({ content: root }) },
    window: {
      scrollTo() {},
      ArcaeaScoreRules: { formatScore: String },
      StudioStaff: { connect(role, el, label, callback) { receive = callback; } },
    },
  };
  for (const file of ['js/match-level', 'js/song-selection', 'host/host']) {
    vm.runInNewContext(readFileSync(new URL('../public/' + file + '.js', import.meta.url), 'utf8'), context);
  }
  let state = createRehearsalDemoState();
  const match = state.tournament.matches[1];
  match.called = true;
  const matchId = match.id;
  let revision = 0;
  function send(action) {
    state = applyAction(state, action, { now: 1000 + ++revision });
    const snapshot = buildPublicState(state, { hostMatchId: matchId });
    assert.equal(snapshot.broadcast.media.reveals, undefined);
    receive({ ...snapshot, revision });
  }
  send({ type: 'take-cue', scene: 'bracket', matchId, songSlot: 0 });
  assert.match(root.innerHTML, /class="match-level" data-difficulty="/);
  send({ type: 'draw-match-pool', matchId });
  const [p1, p2] = state.tournament.matches[1].songSelection.drawnPool;
  send({ type: 'set-scene', scene: 'song-selection' });
  send({ type: 'set-media', key: 'reveals', songId: match.songSelection.hostPick, path: '/assets/finale/test.webm', duration: 20 });
  assert.match(root.innerHTML, /Start Host Choice/);
  const play = { type: 'ban-pick-action', matchId, p1Ban: null, p2Ban: null, p1Pick: p1, p2Pick: p2 };
  send(play);
  assert.match(root.innerHTML, /data-reveal-start=""/);
  revision = 100000;
  send({ type: 'ban-pick-action', matchId, revealHostPick: true });
  assert.match(root.innerHTML, /data-reveal-start="102601"/);
  assert.match(root.innerHTML, /Skip video/);
  send({ type: 'set-scene', scene: 'bracket' });
  assert.match(root.innerHTML, /data-reveal-start=""/);
  assert.match(root.innerHTML, /Reveal on air/);
  send({ type: 'set-scene', scene: 'song-selection' });
  assert.match(root.innerHTML, /Start Host Choice/);
  send({ type: 'ban-pick-action', matchId, revealHostPick: true });
  assert.match(root.innerHTML, /data-reveal-start="102604"/);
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
    s = advance(s);
    assert.equal(s.scene, 'qualifier-result');
    assert.equal(s.qualifier.currentSongSlot, 2);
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

function prepareDE() {
  const matchId = 'W-R1-M2';
  let state = applyAction(createRehearsalDemoState(), { type: 'take-cue', matchId, scene: 'bracket' });
  state = applyAction(state, { type: 'draw-match-pool', matchId });
  const { drawnPool: [p1Pick, p2Pick], hostPick } = state.tournament.matches[1].songSelection;
  state = applyAction(state, { type: 'set-media', key: 'reveals', songId: hostPick, path: '/assets/finale/de.webm', duration: 4 });
  state = applyAction(state, { type: 'ban-pick-action', matchId, p1Ban: null, p2Ban: null, p1Pick });
  return { state, matchId, pick: { type: 'ban-pick-action', matchId, p2Pick } };
}

test('backstage P2 picks stay private until the operator reveals on the correct selection scene', () => {
  const { state, matchId, pick } = prepareDE();
  for (const backstage of [state, applyAction(state, { type: 'take-cue', matchId: 'W-R1-M1', scene: 'song-selection' })]) {
    const saved = applyAction(backstage, pick);
    assert.equal(buildPublicState(saved).tournament.matches[1].songs[2], null);
    assert.equal(saved.broadcast.mediaCue, undefined);
    const live = applyAction(saved, { type: 'take-cue', matchId, scene: 'song-selection' });
    assert.equal(buildPublicState(live).tournament.matches[1].songs[2], null);
    const playing = applyAction(live, { type: 'ban-pick-action', matchId, revealHostPick: true });
    assert.equal(playing.broadcast.mediaCue.matchId, matchId);
  }
});

test('DE play guard checks empty and partial lineups on direct switches and atomic cues', () => {
  const { state, matchId } = prepareDE();
  for (const scene of ['double-elimination-waiting', 'double-elimination-match']) {
    const live = applyAction(state, { type: 'take-cue', matchId: 'W-R1-M1', scene });
    for (const id of [matchId, 'W-R1-M3']) {
      assert.throws(() => applyAction(live, { type: 'select-match', matchId: id }), /Reveal the host track/);
      assert.throws(() => applyAction(state, { type: 'take-cue', matchId: id, scene }), /Reveal the host track/);
      const setup = applyAction(live, { type: 'take-cue', matchId: id, scene: 'song-selection' });
      assert.equal(setup.tournament.currentMatchId, id);
      assert.throws(() => applyAction(setup, { type: 'set-scene', scene }), /Reveal the host track/);
    }
  }
});

test('P2 plays before the click and the host preview follows the return fade, including skips', async () => {
  const { state, matchId, pick } = prepareDE();
  const live = applyAction(state, { type: 'set-scene', scene: 'song-selection' });
  const saved = applyAction(live, pick, { now: 1000 });
  const selection = s => buildPublicState(s).tournament.matches[1].songSelection;
  const start = selection(saved).p2PreviewUntil;
  assert.ok(start > 1000);
  assert.deepEqual(selection(saved).preview, { ids: [pick.p2Pick], startedAt: 1000 });
  assert.equal(saved.broadcast.mediaCue, undefined);
  const action = { type:'ban-pick-action', matchId, revealHostPick:true };
  assert.throws(() => applyAction(saved, action, { now: start - 1 }), /P2 preview/);
  const playing = applyAction(saved, action, { now: start });
  const cue = playing.broadcast.mediaCue;
  assert.equal(cue.startedAt, start + 1600);
  assert.equal(cue.revealAt, start + 6300);
  assert.equal(selection(playing).hostPick, null);
  assert.equal(selection(playing).preview, null);
  const cancelled = applyAction(playing, { type: 'set-scene', scene: 'bracket' });
  assert.equal(selection(cancelled).preview, null);
  assert.equal(selection(cancelled).hostPick, null);
  const skip = { type: 'skip-reveal-video', matchId, startedAt: cue.startedAt };
  const skipped = applyAction(playing, skip, { now: start + 2000 });
  assert.equal(selection(skipped).hostPick, null);
  assert.equal(skipped.broadcast.mediaCue.revealAt, start + 2700);
  assert.throws(() => applyAction(skipped, skip, { now: start + 2100 }), /not playing/);
  for (const timeline of [playing, skipped]) {
    const finished = await finishPV(timeline);
    const end = timeline.broadcast.mediaCue.revealAt;
    const host = state.tournament.matches[1].songSelection.hostPick;
    assert.equal(selection(finished).hostPick, host);
    assert.deepEqual(selection(finished).preview, { ids: [host], startedAt: end + 2400 });
    const hidden = applyAction(finished, { ...action, revealHostPick:false });
    assert.equal(selection(hidden).preview, null);
    assert.throws(() => applyAction(finished, skip), /changed/);
  }
});

test('Plan A goes straight from confirmed Stage 1 to Revival batch 1 and gates seeding', () => {
  let state = applyAction(createDefaultArcaeaState(), {
    type:'replace-roster', names:Array.from({length:15}, (_,i) => 'Player '+(i+1)),
  });
  state = applyAction(state, {type:'draw-qualifier-order',useNumbers:true});
  state.stage = 'qualifier';
  state.scene = 'qualifier-standings';
  state.qualifier.currentGroupIndex = 4;
  state.qualifier.currentSongSlot = 2;
  state.qualifier.players.forEach((p,i) => { p.scores.stage1 = Array(3).fill(9700000-i); });
  assert.equal(step(state).label,'Review Standings & Advance');
  assert.throws(() => applyAction(state,{type:'take-cue',scene:'qualifier-waiting',startRevival:true}),/confirmation/);

  // Advancement can be confirmed while the final batch result is still live.
  const result = applyAction(state, {type:'take-cue',scene:'qualifier-result'});
  const confirmed = applyAction(result, {type:'confirm-qualifier-stage1'});
  assert.throws(() => applyAction(confirmed, {type:'set-qualifier-round',round:'revival'}), /Leave the track result/);
  assert.equal(step(confirmed).startRevival, true);
  const resumed = advance(confirmed);
  assert.equal(resumed.scene, 'qualifier-waiting');
  assert.equal(resumed.qualifier.activeRound, 'revival');
  assert.equal(resumed.qualifier.currentGroupIndex, 0);
  assert.equal(resumed.qualifier.currentSongSlot, 0);

  state = applyAction(state,{type:'confirm-qualifier-stage1'});
  const start = step(state);
  assert.equal(start.label,'Start Revival Round');
  const ready = () => buildOperatorState(state).derived.canLockAfterRevival;
  assert.equal(ready(),false);
  state = advance(state);
  assert.equal(state.scene,'qualifier-waiting');
  assert.equal(state.qualifier.activeRound,'revival');
  assert.equal(state.qualifier.currentGroupIndex,0);
  assert.equal(state.qualifier.currentSongSlot,0);
  assert.equal(step(state).label,'Start Match');
  assert.throws(() => applyAction(state,{type:'take-cue',payload:start}),/only start once/);
  const {linkPlayGroups} = buildOperatorState(state).derived;
  const players = linkPlayGroups.flatMap(group => group.players);
  assert.equal(players.length,11);
  assert.ok(players.every(p => !state.qualifier.stage1Qualified.includes(p.id)));
  const remaining = state.qualifier.players.filter(p=>!state.qualifier.stage1Qualified.includes(p.id));
  remaining.forEach((p,i) => { p.scores.revival = Array(3).fill(9700000-i); });
  remaining[4].scores.revival = [...remaining[3].scores.revival];
  assert.equal(ready(),false);
  remaining[4].scores.revival[0]--;
  assert.equal(ready(),true);
  remaining[4].scores.revival[0] = null;
  assert.equal(ready(),false);
});

test('qualifier result clock starts at opening and survives a correction', () => {
  let s = applyAction(createDefaultArcaeaState(), { type: 'replace-roster', names: ['A','B','C','D','E','F','G','H'] });
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  s.scene = 'qualifier-processing';
  s.broadcast.transition = 'shutter';
  const group = buildOperatorState(s).derived.linkPlayGroups[0];
  for (const p of group.players) {
    s = applyAction(s, { type: 'record-qualifier-score', playerId: p.id, slot: 0, score: 9800000 });
  }
  s = applyAction(s, { type: 'take-cue', scene: 'qualifier-result' }, { now: 1000 });
  assert.equal(s.broadcast.qualifierResultAt, 1920);
  s = applyAction(s, { type: 'record-qualifier-score', playerId: group.players[0].id, slot: 0, score: 9900000 }, { now: 3000 });
  assert.equal(s.broadcast.qualifierResultAt, 1920);
  assert.throws(() => applyAction(s, { type: 'set-qualifier-group', songSlot: 1 }), /unscored track/);
  for (const p of group.players) {
    s = applyAction(s, { type: 'record-qualifier-score', playerId: p.id, slot: 1, score: 9800000 });
  }
  s = applyAction(s, { type: 'set-qualifier-group', groupIndex: 0, songSlot: 1 }, { now: 4000 });
  assert.equal(s.broadcast.qualifierResultAt, 4000);
  s = applyAction(s, { type: 'take-cue', scene: 'qualifier-match' });
  assert.equal(s.broadcast.qualifierResultAt, undefined);
});

test('seeding the final qualifier standings recommends intermission before the bracket', () => {
  let s = applyAction(createDefaultArcaeaState(), { type: 'replace-roster', names: ['A','B','C','D','E','F','G','H'] });
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  s.stage = 'qualifier';
  s.scene = 'qualifier-standings';
  s.qualifier.players.forEach((p,i) => { p.scores.stage1.fill(9800000 - i); });
  s = applyAction(s, { type: 'confirm-qualifier-stage1' });
  assert.equal(step(s).label, 'Start Revival Round');
  s = applyAction(s, { type: 'set-qualifier-round', round: 'revival' });
  s.qualifier.players.slice(4).forEach((p,i) => { p.scores.revival.fill(9700000 - i); });
  s = applyAction(s, { type: 'lock-qualifier-top8' });
  assert.equal(s.scene, 'qualifier-standings');
  assert.equal(step(s).scene, 'intermission');
  s = applyAction(s, { type: 'take-cue', ...step(s) });
  assert.equal(step(s).scene, 'bracket');
});

test('Group B can only be cued after A, and both groups must finish before seeding', () => {
  let s = applyAction(createDefaultArcaeaState(), {
    type:'replace-roster', names:Array.from({length:24}, (_, i) => 'Entry ' + i),
  });
  s = applyAction(s, {type:'draw-qualifier-order', useNumbers:true});
  s = applyAction(s, {type:'set-scene', scene:'qualifier-standings', stage:'qualifier'});
  const cue = {type:'take-cue', scene:'qualifier-waiting', startGroupB:true};
  assert.throws(() => applyAction(s, cue), /groupA/);
  for (const p of s.qualifier.players.filter(p => p.group === 'A')) p.scores.groupA.fill(9800000 - p.checkInNo);
  assert.equal(step(s).startGroupB, true);
  const result = applyAction(s, {type:'take-cue',scene:'qualifier-result'});
  assert.throws(() => applyAction(result, {type:'set-qualifier-round',round:'groupB'}), /Leave the track result/);
  const resumed = applyAction(result, cue);
  assert.equal(resumed.scene, 'qualifier-waiting');
  assert.equal(resumed.qualifier.activeRound, 'groupB');
  assert.equal(buildOperatorState(s).derived.groupBReady, false);
  assert.throws(() => applyAction(s, {type:'lock-qualifier-top8'}), /groupB/);
  s = advance(s);
  assert.equal(s.qualifier.activeRound, 'groupB');
  assert.throws(() => applyAction(s, cue), /once/);
});

test('Ready switches the preview with the track and DE results retain their server clock', () => {
  const matchId = 'W-R1-M1';
  let s = applyAction(createRehearsalDemoState(), {type:'take-cue', scene:'double-elimination-waiting', matchId, songSlot:0});
  const change = {type:'select-match', matchId, songSlot:1};
  s = applyAction(s, change, {now:2000});
  assert.deepEqual(s.broadcast.readyPreview,{matchId,slot:1,startedAt:2000});
  s = applyAction(s, change, {now:3000});
  assert.equal(s.broadcast.readyPreview.startedAt,2000);
  s.broadcast.transition = 'cut';
  s = applyAction(s, {type:'set-scene',scene:'song-result'}, {now:4000});
  assert.equal(s.broadcast.readyPreview,undefined);
  assert.throws(() => applyAction(s,{...change,songSlot:0}), /Leave the track result/);
  s = applyAction(s, {type:'record-match-score',matchId,playerIndex:0,slot:1,score:9900000}, {now:5000});
  assert.equal(buildPublicState(s).broadcast.qualifierResultAt,4000);
  assert.equal(advance(s).tournament.currentSongSlot,2);
});

test('GF private chart options agree with the engine and Track 3 stays locked', () => {
  let s = createRehearsalDemoState();
  s.tournament.matches.at(-1).players = ['p1','p2'];
  s = applyAction(s,{type:'take-cue',matchId:'GF',scene:'grand-final-announcement',songSlot:0});
  s = applyAction(s,{type:'draw-match-pool',matchId:'GF',seed:'gf'});
  const [audiencePick1,audiencePick2] = s.tournament.matches.at(-1).songSelection.drawnPool;
  s = applyAction(s,{type:'ban-pick-action',audiencePick1,audiencePick2,audienceMethod:'mc'});
  assert.throws(() => applyAction(s,{type:'select-match',matchId:'GF',songSlot:2}), /Finish both/);
  const ids = buildOperatorState(s).derived.finalHostOptions;
  assert.deepEqual(buildPublicState(s,{hostMatchId:'GF'}).derived.finalHostOptions,ids);
  assert.equal(buildPublicState(s).derived.finalHostOptions,undefined);
  assert.ok(ids.includes('reserve-1'));
  for (const song of s.library) {
    const save = () => applyAction(s,{type:'ban-pick-action',hostPick:song.id});
    if (ids.includes(song.id)) assert.doesNotThrow(save);
    else assert.throws(save);
  }
});
