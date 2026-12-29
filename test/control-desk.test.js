import { finishPV } from './media-clock.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createDefaultArcaeaState, createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildOperatorState } from '../lib/tournament-engine.js';
import { RulesBriefingData } from '../lib/load-umd.js';

const readRepo = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
const productionStep = vm.runInNewContext(
  readRepo('public/control/workflow.js') + '\nproductionStep',
  { RulesBriefingData },
);
const step = (s) => productionStep(buildOperatorState(s));

test('control desk and shared operator modules are strictly English (no CJK characters)', () => {
  const files = [
    'public/control/index.html',
    'public/control/workflow.js',
    'public/control/control.js',
    'public/js/capture.js',
    'public/js/recovery.js',
  ];
  for (const file of files) {
    const src = readRepo(file);
    assert.doesNotMatch(src, /[\p{Script=Han}]/u, `${file} must not contain CJK characters`);
  }
});

test('single-screen control desk HTML preserves persistent mounts and removes legacy tabs', () => {
  const html = readRepo('public/control/index.html');
  assert.doesNotMatch(html, /class="tab-bar"/);
  assert.doesNotMatch(html, /data-tab="trailer"/);
  for (const id of [
    'livePreviewFrame',
    'btnPrimaryNext',
    'btnAllScenes',
    'sceneQuickTools',
    'drawerObs',
    'drawerReferee',
    'drawerSetup',
    'modalScenes',
    'deckScores',
    'voteDesk',
    'selectionBoard',
    'globalVolume',
  ]) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id} in control index.html`);
  }
});

test('workflow productionStep returns clean English cues across Opening, Briefing, Qualifiers, DE and Grand Final', async () => {
  // Opening / Intermission
  let s = createDefaultArcaeaState();
  assert.equal(step(s).label, 'Set Up Roster & Draw');
  s = applyAction(s, { type: 'set-scene', scene: 'intermission' });
  assert.equal(step(s).label, 'Set Up Roster & Draw');
  const seededBreak = applyAction(createRehearsalDemoState(), { type: 'set-scene', scene: 'intermission' });
  assert.equal(step(seededBreak).label, 'Show Bracket');

  // Rules Briefing: O1 -> O2 (missing plan) -> Plan A -> F9 -> Go to Qualifiers
  s = applyAction(s, { type: 'take-cue', scene: 'rules-briefing', restartBriefing: true });
  assert.match(step(s).label, /^Next · O2:/);
  s = applyAction(s, { type: 'briefing-action', action: 'next', fromStepId: 'O1', expectedRevision: s.revision });
  assert.equal(step(s).label, 'Confirm Plan A or B');
  assert.equal(step(s).briefingMissingPlan, true);
  s = applyAction(s, { type: 'briefing-action', action: 'confirm-plan', plan: 'plan-a', fromStepId: 'O2', expectedRevision: s.revision });
  assert.match(step(s).label, /^Next · A1:/);

  let cur = s;
  while (cur.broadcast.briefing.stepId !== 'F9') {
    const next = step(cur);
    assert.equal(next.briefingAction, 'next');
    cur = applyAction(cur, { type: 'briefing-action', action: 'next', fromStepId: cur.broadcast.briefing.stepId, expectedRevision: cur.revision });
  }
  assert.equal(step(cur).label, 'Go to Qualifiers');

  // Qualifiers: pre-draw -> waiting -> match -> processing -> scores -> next track -> standings -> next batch
  let q = applyAction(createDefaultArcaeaState(), { type: 'update-event', stage: 'qualifier' });
  assert.equal(step(q).label, 'Set Up Roster & Draw');
  q = applyAction(q, { type: 'replace-roster', names: ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta'] });
  q = applyAction(q, { type: 'draw-qualifier-order', useNumbers: true });
  q = applyAction(q, { type: 'set-scene', scene: 'qualifier-waiting' });
  assert.equal(step(q).label, 'Start Match');
  q = applyAction(q, { type: 'set-scene', scene: 'qualifier-match' });
  assert.equal(step(q).label, 'Check Scores');
  q = applyAction(q, { type: 'set-scene', scene: 'qualifier-processing' });
  assert.equal(step(q).label, 'Enter Track Scores');
  assert.equal(step(q).scores, true);
  const groups = buildOperatorState(q).derived.linkPlayGroups;
  for (const slot of [0, 1, 2]) {
    if (slot > 0) {
      assert.equal(step(q).label, 'Prepare Track ' + (slot + 1));
      for (const scene of ['qualifier-waiting', 'qualifier-match', 'qualifier-processing']) {
        assert.equal(step(q).scene, scene);
        q = applyAction(q, { type: 'take-cue', ...step(q) });
      }
    }
    assert.equal(q.qualifier.currentSongSlot, slot);
    for (const p of groups[0].players) {
      assert.equal(step(q).scores, true);
      q = applyAction(q, { type: 'record-qualifier-score', playerId: p.id, slot, score: 9800000 });
    }
    assert.equal(step(q).label, 'Show Batch Track Result');
    assert.equal(step(q).scene, 'qualifier-result');
    q = applyAction(q, { type: 'take-cue', ...step(q) });
    assert.equal(q.qualifier.currentSongSlot, slot);
  }
  assert.equal(step(q).label, 'Reveal Batch Standings');
  q = applyAction(q, { type: 'take-cue', scene: 'qualifier-standings', standingsView: 'reveal' });
  assert.equal(step(q).label, 'Call Next Batch');

  // Double Elimination & Grand Final
  let de = createRehearsalDemoState();
  de = applyAction(de, { type: 'take-cue', matchId: 'W-R1-M2', scene: 'song-selection' });
  assert.equal(step(de).label, 'Run Draw & Ban/Pick');
  de = applyAction(de, { type: 'draw-match-pool', matchId: 'W-R1-M2' });
  const pool = de.tournament.matches[1].songSelection.drawnPool;
  de = applyAction(de, { type: 'set-media', key: 'reveals', songId: de.tournament.matches[1].songSelection.hostPick, path: '/assets/finale/de.webm', duration: 6 });
  de = applyAction(de, { type: 'ban-pick-action', matchId: 'W-R1-M2', p1Ban: null, p2Ban: null, p1Pick: pool[0], p2Pick: pool[1] }, { now: 1000 });
  assert.equal(step(de).label, 'Start Host Choice');
  de = applyAction(de, { type: 'ban-pick-action', matchId: 'W-R1-M2', revealHostPick: true }, { now: 100000 });
  assert.equal(step(de).label, 'Host Track Reveal Playing');
  de = applyAction(de, { type: 'skip-reveal-video', matchId: 'W-R1-M2', startedAt: 101600 }, { now: 102000 });
  de = await finishPV(de);
  assert.equal(step(de).label, 'Match Ready');

  // Final standings cue check
  let gf = createRehearsalDemoState();
  const gm = gf.tournament.matches.find((m) => m.id === 'GF');
  gm.players = [gf.qualifier.players[0].id, gf.qualifier.players[1].id];
  gf = applyAction(gf, { type: 'select-match', matchId: 'GF', songSlot: 0 });
  gf = applyAction(gf, { type: 'set-scene', scene: 'song-vote' });
  assert.equal(step(gf).label, 'Confirm Audience Tracks');
  const gfDone = gf.tournament.matches.find((m) => m.id === 'GF');
  gfDone.songs = ['de-1', 'de-2', 'reserve-1'];
  gfDone.songSelection.hostRevealed = true;
  gfDone.scores = [[9900000, 9900000, 9900000], [9800000, 9800000, 9800000]];
  gfDone.status = 'completed';
  assert.equal(step(gf).label, 'Show Final Standings');
});

test('roulette keeps the selection board usable but a replaced board cannot submit', () => {
  const source = readRepo('public/control/control.js');
  const pane = source.slice(source.indexOf('  function renderSelectionPane('), source.indexOf('  function updateScoreNote('));
  const matchId = 'W-R1-M2';
  let state = createRehearsalDemoState();
  const send = (type, payload) => {
    state = applyAction(state, { type, payload });
    state.revision++;
    ctx.state = buildOperatorState(state);
  };
  const elements = {
    selectionBar: { querySelector: () => null }, selectionBoard: { set innerHTML(value) { this.firstElementChild = {}; } }, deckSelection: {},
    voteDesk: { replaceChildren() {} },
  };
  let submit;
  const ctx = {
    $: id => elements[id], postAction: send, serverNow: Date.now,
    currentMatch: () => ctx.state.tournament.matches.find(m => m.id === matchId),
    playerById: id => ctx.state.qualifier.players.find(p => p.id === id),
    StudioSongSelection: {
      render: () => '',
      bind(board, match, post) { submit = post; },
    },
  };
  const render = vm.runInNewContext('let selectionSig, lastMatchIdForSelection;\n' + pane + '\nrenderSelectionPane', ctx);
  send('take-cue', { scene: 'song-selection', matchId });
  send('draw-match-pool', { matchId });
  render();
  const original = submit;
  for (const action of ['trigger-roulette', 'clear-roulette']) {
    send(action, {});
    render();
    assert.equal(submit, original);
  }
  const p1Ban = ctx.currentMatch().songSelection.drawnPool[0];
  original('ban-pick-action', { matchId, p1Ban });
  assert.equal(ctx.currentMatch().songSelection.p1Ban, p1Ban);
  render();
  assert.notEqual(submit, original);
  const revision = state.revision;
  original('ban-pick-action', { matchId, p2Ban: null });
  assert.equal(state.revision, revision);
});

test('desk progress reflects the current batch and confirmed decisions only', () => {
  const source = readRepo('public/control/control.js');
  const progress = vm.runInNewContext(source.slice(source.indexOf('  function progressItems('),
    source.indexOf('  function renderProgress(')) + '\nprogressItems');
  let q = applyAction(createDefaultArcaeaState(), { type: 'replace-roster', names: ['A','B','C','D','E','F'] });
  q = applyAction(q, { type: 'draw-qualifier-order', useNumbers: true });
  q = applyAction(q, { type: 'set-scene', scene: 'qualifier-processing' });
  const [a, b] = buildOperatorState(q).derived.linkPlayGroups[0].players;
  q = applyAction(q, { type: 'record-qualifier-score', playerId: a.id, slot: 0, score: 0 });
  q = applyAction(q, { type: 'set-player-dq', playerId: b.id, dq: true, reason: 'Test ruling' });
  const tracks = progress(buildOperatorState(q));
  assert.equal(tracks.length, 3);
  assert.equal(tracks[0].active, true);
  assert.equal(tracks[0].detail, '1/2 scored');
  assert.equal(tracks[1].detail, '0/2 scored');

  const matchId = 'W-R1-M2';
  let de = applyAction(createRehearsalDemoState(), { type: 'take-cue', scene: 'song-selection', matchId });
  de = applyAction(de, { type: 'draw-match-pool', matchId });
  const p2Ban = de.tournament.matches[1].songSelection.drawnPool[0];
  de = applyAction(de, { type: 'ban-pick-action', matchId, p1Ban: null, p2Ban });
  const decisions = progress(buildOperatorState(de));
  assert.equal(decisions.length, 4);
  assert.equal(decisions[0].detail, 'Pass');
  assert.equal(decisions[1].id, p2Ban);
  assert.equal(decisions.find(item => item.active).label, 'P1 Pick');
  assert.ok(decisions.every(item => !item.id || item.id === p2Ban));
  assert.equal(progress({ ...buildOperatorState(de), scene: 'bracket' }).length, 0);
});

test('Next Match holds the called pair until a second manual cue opens Song Selection', () => {
  const matchId = 'W-R1-M2';
  let s = applyAction(createRehearsalDemoState(), { type:'take-cue', scene:'bracket', matchId });
  assert.equal(step(s).label, 'Call Next Match');
  s = applyAction(s, { type:'take-cue', ...step(s) }, { now:1000 });
  assert.equal(s.scene, 'match-call');
  assert.deepEqual(s.broadcast.matchCall, {id:matchId, players:s.tournament.matches[1].players, startedAt:1000});
  assert.equal(step(s).label, 'Start Song Selection');
  const other = applyAction(s, {type:'select-match', matchId:'W-R1-M3'});
  assert.equal(other.broadcast.matchCall.id, matchId);
  assert.throws(() => applyAction(other, {type:'set-scene', scene:'song-selection'}), /Call the selected pair/);
  assert.throws(() => applyAction(s,{type:'take-cue',scene:'match-call',matchId:'GF'}), /playable/);
  const live = applyAction(s, { type:'take-cue', ...step(s) }, { now:500000 });
  assert.equal(live.scene, 'song-selection');
  assert.equal(live.broadcast.selectionEntryAt, 500000);
  assert.equal(live.broadcast.matchCall, undefined);
  assert.deepEqual(live.tournament.matches[1].songs, s.tournament.matches[1].songs);
});
