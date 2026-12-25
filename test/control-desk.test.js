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

test('workflow productionStep returns clean English cues across Opening, Briefing, Qualifiers, DE and Grand Final', () => {
  // Opening / Intermission
  let s = createDefaultArcaeaState();
  assert.equal(step(s).label, 'Set Up Roster & Draw');
  s = applyAction(s, { type: 'set-scene', scene: 'intermission' });
  assert.equal(step(s).label, 'Show Bracket');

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
  for (const p of groups[0].players) {
    q = applyAction(q, { type: 'record-qualifier-score', playerId: p.id, slot: 0, score: 9800000 });
  }
  assert.equal(step(q).label, 'Prepare Track 2');
  for (const slot of [1, 2]) {
    q = applyAction(q, { type: 'set-qualifier-group', songSlot: slot });
    for (const p of groups[0].players) {
      q = applyAction(q, { type: 'record-qualifier-score', playerId: p.id, slot, score: 9800000 });
    }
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
  assert.equal(step(de).label, 'Host Track Reveal Playing');
  de = applyAction(de, { type: 'skip-reveal-video', matchId: 'W-R1-M2', startedAt: 1000 });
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
