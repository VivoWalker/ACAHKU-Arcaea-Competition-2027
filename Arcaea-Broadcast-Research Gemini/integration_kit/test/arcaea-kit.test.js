'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ScoreRules = require('../public/js/arcaea-score-rules');
const Motion = require('../public/js/arcaea-motion');
const Components = require('../public/js/arcaea-components');
const Schema = require('../lib/arcaea-tournament-schema');

const KIT_ROOT = path.resolve(__dirname, '..');

test('ArcaeaScoreRules: official score formula supports +shinyPure above 10,000,000', () => {
  const j = { pure: 1279, shinyPure: 1271, far: 0, lost: 0 };
  assert.equal(ScoreRules.sumJudgements(j), 1279);
  const score = ScoreRules.computeScoreFromJudgements(j, 1279);
  assert.equal(score, 10001271);
  assert.equal(ScoreRules.validScore(score, 1279), true);
  assert.equal(ScoreRules.validScore(10001280, 1279), false);
  assert.equal(ScoreRules.validScore(-1), false);
  assert.equal(ScoreRules.validScore(9900000.5), false);
});

test('ArcaeaScoreRules: normaliseJudgements clamps invalid inputs and shinyPure <= pure', () => {
  const norm = ScoreRules.normaliseJudgements({ pure: 100, shinyPure: 150, far: -4, lost: 'NaN' });
  assert.deepEqual(norm, { pure: 100, shinyPure: 100, far: 0, lost: 0 });
});

test('ArcaeaScoreRules: formatScore and formatScoreDiff match Arcaea notation', () => {
  assert.equal(ScoreRules.formatScore(9984210), "09'984'210");
  assert.equal(ScoreRules.formatScore(10001271), "10'001'271");
  assert.equal(ScoreRules.formatScore(0), "00'000'000");
  assert.equal(ScoreRules.formatScore(null), '—');
  assert.equal(ScoreRules.formatScoreDiff(15790), "+00'015'790");
  assert.equal(ScoreRules.formatScoreDiff(-15790), "-00'015'790");
  assert.equal(ScoreRules.formatScoreDiff(0), "±00'000'000");
});

test('ArcaeaScoreRules: computeGrade handles all 7 thresholds and EX square flag', () => {
  const exPlus = ScoreRules.computeGrade(9900000);
  assert.equal(exPlus.code, 'EX+');
  assert.equal(exPlus.isWide, true);

  const ex = ScoreRules.computeGrade(9800000);
  assert.equal(ex.code, 'EX');
  assert.equal(ex.isWide, false);

  assert.equal(ScoreRules.computeGrade(9500000).code, 'AA');
  assert.equal(ScoreRules.computeGrade(9200000).code, 'A');
  assert.equal(ScoreRules.computeGrade(8900000).code, 'B');
  assert.equal(ScoreRules.computeGrade(8600000).code, 'C');
  assert.equal(ScoreRules.computeGrade(8599999).code, 'D');
});

test('ArcaeaScoreRules: computeClearType classifies PM, FR, HC, EC, NC, and TL', () => {
  assert.equal(ScoreRules.computeClearType({ pure: 500, shinyPure: 490, far: 0, lost: 0 }).code, 'PM');
  assert.equal(ScoreRules.computeClearType({ pure: 498, shinyPure: 450, far: 2, lost: 0 }).code, 'FR');
  assert.equal(ScoreRules.computeClearType({ pure: 490, far: 5, lost: 5 }, { hardMode: true }).code, 'HC');
  assert.equal(ScoreRules.computeClearType({ pure: 490, far: 5, lost: 5 }, { easyMode: true }).code, 'EC');
  assert.equal(ScoreRules.computeClearType({ pure: 490, far: 5, lost: 5 }).code, 'NC');
  assert.equal(ScoreRules.computeClearType({ pure: 500, far: 0, lost: 0 }, { gaugeFailed: true }).code, 'TL');
});

test('ArcaeaScoreRules: compare & matchDecision enforce score -> shinyPure -> far -> tiebreak', () => {
  assert.deepEqual(
    ScoreRules.compare({ score: 9980000 }, { score: 9970000 }),
    { winner: 'p1', diff: 10000, tiebreaker: 'score' }
  );
  assert.deepEqual(
    ScoreRules.compare(
      { score: 9980000, shinyPure: 1120, far: 4 },
      { score: 9980000, shinyPure: 1140, far: 4 }
    ),
    { winner: 'p2', diff: -20, tiebreaker: 'shinyPure' }
  );
  assert.deepEqual(
    ScoreRules.compare(
      { score: 9980000, shinyPure: 1120, far: 2 },
      { score: 9980000, shinyPure: 1120, far: 5 }
    ),
    { winner: 'p1', diff: 3, tiebreaker: 'far' }
  );

  const dec = ScoreRules.matchDecision({
    mode: 'best-of',
    scores: [
      [9991000, 9982000, 9970000],
      [9980000, 9980000, 9995000],
    ],
  });
  assert.equal(dec.winner, 'p1');
  assert.equal(dec.p1Wins, 2);
  assert.equal(dec.p2Wins, 1);
  assert.equal(dec.reason, 'sets');
});

test('ArcaeaMotion: UMD exports and createTransitionFSM epoch preemption', () => {
  assert.equal(typeof Motion.EASING.cubicOut, 'function');
  assert.equal(Motion.formatArcaeaScore(10000000), "10'000'000");

  const states = [];
  const fsm = Motion.createTransitionFSM((st, ep) => states.push([st, ep]));
  assert.equal(fsm.getState(), 'IDLE');

  const ep1 = fsm.trigger({ closeMs: 50, holdMs: 50, openMs: 50 });
  assert.equal(ep1, 1);
  assert.equal(fsm.getState(), 'CLOSING');

  const ep2 = fsm.abort();
  assert.equal(ep2, 2);
  assert.equal(fsm.getState(), 'IDLE');
  assert.deepEqual(states[states.length - 1], ['IDLE', 2]);
});

test('ArcaeaComponents: renders UI markup cleanly and escapes XSS payloads', () => {
  const tb = Components.renderTopBar({
    title: '<script>alert(1)</script>',
    status: 'LIVE & READY',
    pills: [{ label: 'Pool', value: '5', tone: 'magenta' }],
  });
  assert.match(tb, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(tb, /<script>/);
  assert.match(tb, /tb-hex magenta/);

  const ds3 = Components.renderDifficultySelector({ active: 'ftr', hasByd: false });
  assert.doesNotMatch(ds3, /has-byd/);
  const ds4 = Components.renderDifficultySelector({ active: 'byd', hasByd: true, bydLevel: '11+' });
  assert.match(ds4, /has-byd/);
  assert.match(ds4, /11<sup>\+<\/sup>/);

  const cellEx = Components.renderSongCell({
    id: 's1',
    title: '<b>Fracture Ray</b>',
    diff: 'ftr',
    lvl: '11',
    score: 9850000,
    selected: true,
    bpText: 'PICK P1',
    bpClass: 'pick-p1',
  });
  assert.match(cellEx, /class="song-cell diff-ftr selected"/);
  assert.match(cellEx, /cell-grade-icon grade-ex grade-ex/);
  assert.match(cellEx, /&lt;b&gt;Fracture Ray&lt;\/b&gt;/);

  const cellBanned = Components.renderSongCell({
    id: 's2',
    title: 'Tempestissimo',
    diff: 'byd',
    lvl: '11',
    score: 9950000,
    banned: true,
    jacket: 'javascript:alert(1)',
  });
  assert.match(cellBanned, /song-cell diff-byd banned/);
  assert.match(cellBanned, /cell-grade-icon grade-wide grade-explus/);
  assert.doesNotMatch(cellBanned, /javascript:/);

  const resHtml = Components.renderResultCard({
    name: 'Hikari_Ace',
    ptt: 12.74,
    score: 10001271,
    prevScore: 9975711,
    delta: 25560,
    winner: true,
    judgements: { pure: 1279, shinyPure: 1271, far: 0, lost: 0 },
  });
  assert.match(resHtml, /class="res-card winner"/);
  assert.match(resHtml, /10&#39;001&#39;271|10'001'271/);

  const barHtml = Components.renderPlayerScoreBar({ name: 'Tairitsu_K', side: 'p2', score: 9948210, ptt: 12.69, leading: true });
  assert.match(barHtml, /player-bar p2 leading/);

  const dialogHtml = Components.renderSideDialog({ name: 'Seed #1', uid: '108 442 910', stats: [{ label: 'AVG', value: '9.96M' }] });
  assert.match(dialogHtml, /drawer-wrap/);

  const shutterHtml = Components.renderShutterOverlay({ id: 'shutterMain' });
  assert.match(shutterHtml, /id="shutterMain"/);
});

test('Tournament Schema & ASSET_MAP integrity check', () => {
  const def = Schema.createDefaultArcaeaState({ scene: 'song-selection' });
  const check = Schema.validateArcaeaState(def);
  assert.equal(check.valid, true, check.errors.join('; '));

  const bad = Schema.createDefaultArcaeaState({ scene: 'nonexistent-scene' });
  bad.matches = [{ scores: [[10005000, 99999999], [9900000, 9800000]] }];
  const badCheck = Schema.validateArcaeaState(bad);
  assert.equal(badCheck.valid, false);
  assert.ok(badCheck.errors.length >= 2);

  const payload = Schema.toArcaeaOverlayPayload({
    scene: 'double-elimination-match',
    stage: 'double-elimination',
    event: { title: 'ACAHKU Arcaea Cup', theme: 'conflict' },
    library: [{ id: 's-1', title: 'Testify', difficulty: 'BYD', level: '11' }],
    qualifier: { players: [{ id: 'p1', name: 'Alice', ptt: 12.6 }, { id: 'p2', name: 'Bob', ptt: 12.4 }] },
    tournament: {
      currentMatchId: 'M1',
      matches: [{ id: 'M1', players: ['p1', 'p2'], songs: ['s-1'], scores: [[9981234], [9970000]] }],
    },
  });
  assert.equal(payload.schemaVersion, Schema.SCHEMA_VERSION);
  assert.equal(payload.scoreboard.p1.name, 'Alice');
  assert.equal(payload.scoreboard.diffFormatted, "+00'011'234");

  const mapPath = path.join(KIT_ROOT, 'public', 'assets', 'arcaea', 'ASSET_MAP.json');
  const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  assert.equal(map.texture_count, 95);
  assert.equal(map.font_count, 11);
  for (const tex of map.textures) {
    assert.equal(fs.existsSync(path.join(KIT_ROOT, tex.public_path)), true, `Missing ${tex.public_path}`);
  }
  for (const font of map.fonts) {
    assert.equal(fs.existsSync(path.join(KIT_ROOT, font.public_path)), true, `Missing ${font.public_path}`);
  }
});
