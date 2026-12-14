import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScoreRules } from '../lib/load-umd.js';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildOperatorState, buildPublicState } from '../lib/tournament-engine.js';

function makeSnapshotRow(id, checkInNo, total, opts = {}) {
  const s0 = Math.floor(total / 3);
  const s1 = Math.floor(total / 3);
  const s2 = total - s0 - s1;
  return {
    playerId: id,
    checkInNo,
    name: opts.name || `Player ${checkInNo}`,
    scores: opts.scores || [s0, s1, s2],
    songsPlayed: 3,
    total,
    tiebreakScore: opts.tiebreakScore ?? null,
    dq: Boolean(opts.dq),
    rank: opts.rank || 1,
  };
}

test('ScoreRules.buildStandingsStages computes incremental ranks without leaking later batch members', () => {
  const previousRows = [
    makeSnapshotRow('A', 1, 30000000, { rank: 1 }),
    makeSnapshotRow('B', 2, 29900000, { rank: 2 }),
    makeSnapshotRow('C', 3, 29800000, { rank: 3 }),
    makeSnapshotRow('D', 4, 29700000, { rank: 4 }),
    makeSnapshotRow('E', 5, 29600000, { rank: 5 }),
    makeSnapshotRow('F', 6, 29500000, { rank: 6 }),
  ];
  const batchRows = [
    makeSnapshotRow('X', 7, 29650000, { rank: 7 }),
    makeSnapshotRow('Y', 8, 29850000, { rank: 4 }),
    makeSnapshotRow('Z', 9, 29950000, { rank: 2 }),
  ];
  const finalSorted = [...previousRows, ...batchRows]
    .sort((a, b) => b.total - a.total)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  const reveal = {
    round: 'stage1',
    ids: ['X', 'Y', 'Z'],
    previous: previousRows.map((r) => r.playerId).reverse(),
    snapshot: {
      rows: finalSorted,
      eligible: 9,
      adjudicated: [],
      confirmed: [],
    },
  };

  const { batchOrder, stages } = ScoreRules.buildStandingsStages(reveal);
  assert.deepEqual(batchOrder.map((r) => r.playerId), ['X', 'Y', 'Z']);
  assert.equal(stages.length, 4);

  // Stage 0: only previous board (6 players)
  assert.equal(stages[0].rows.length, 6);
  assert.equal(stages[0].rankByPlayerId.D, 4);

  // Stage 1: X inserts at 5th (even though final rank is 7th!)
  assert.equal(stages[1].rankByPlayerId.X, 5);
  assert.equal(stages[1].rankByPlayerId.D, 4);
  assert.equal(stages[1].fifthPlaceGap, 29700000 - 29650000);

  // Stage 2: Y inserts at 3rd, pushing D -> 5th and X -> 6th
  assert.equal(stages[2].rankByPlayerId.Y, 3);
  assert.equal(stages[2].rankByPlayerId.D, 5);
  assert.equal(stages[2].rankByPlayerId.X, 6);
  assert.deepEqual(stages[2].qualifiedPlayerIds, ['A', 'B', 'Y', 'C']);

  // Stage 3: Z inserts at 2nd, pushing Y -> 4th and X -> 7th
  assert.equal(stages[3].rankByPlayerId.Z, 2);
  assert.equal(stages[3].rankByPlayerId.Y, 4);
  assert.equal(stages[3].rankByPlayerId.X, 7);
  assert.deepEqual(stages[3].qualifiedPlayerIds, ['A', 'Z', 'B', 'Y']);
});

test('ScoreRules.standingsTimeline merges consecutive Top 4 insertions and morphs 5th->cutoff cleanly within 20s', () => {
  const prev = [
    makeSnapshotRow('p1', 1, 29980000),
    makeSnapshotRow('p2', 2, 29940000),
    makeSnapshotRow('p3', 3, 29920000),
    makeSnapshotRow('p4', 4, 29900000),
    makeSnapshotRow('p5', 5, 29870000),
  ];
  const allTop4Batch = [
    makeSnapshotRow('b1', 6, 29930000),
    makeSnapshotRow('b2', 7, 29950000),
    makeSnapshotRow('b3', 8, 29990000),
  ];
  const sortedTop4 = [...prev, ...allTop4Batch]
    .sort((a, b) => b.total - a.total)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  const tlMerged = ScoreRules.standingsTimeline({
    ids: ['b2', 'b1', 'b3'],
    previous: prev.map((r) => r.playerId),
    snapshot: { rows: sortedTop4, adjudicated: [], confirmed: [] },
  });

  const enters = tlMerged.phases.filter((p) => p.type === 'focus-enter');
  const exits = tlMerged.phases.filter((p) => p.type === 'focus-exit');
  assert.equal(enters.length, 1);
  assert.equal(exits.length, 1);
  assert.ok(tlMerged.end < 20000, `Expected merged Top-4 timeline <20s, got ${tlMerged.end}ms`);

  // Mixed 5th followed by Top 4 triggers focus-morph instead of exit + enter
  const mixedBatch = [
    makeSnapshotRow('m1', 10, 29885000),
    makeSnapshotRow('m2', 11, 29960000),
  ];
  const sortedMixed = [...prev, ...mixedBatch]
    .sort((a, b) => b.total - a.total)
    .map((r, i) => ({ ...r, rank: i + 1 }));
  const tlMorph = ScoreRules.standingsTimeline({
    ids: ['m1', 'm2'],
    previous: prev.map((r) => r.playerId),
    snapshot: { rows: sortedMixed, adjudicated: [], confirmed: [] },
  });
  assert.ok(tlMorph.phases.some((p) => p.type === 'focus-morph'));
  assert.equal(tlMorph.phases.filter((p) => p.type === 'focus-enter').length, 1);
  assert.equal(tlMorph.phases.filter((p) => p.type === 'focus-exit').length, 1);
  assert.ok(tlMorph.end < 20000);
});

test('ScoreRules.standingsTimeline bounds deep-rank scrolling and ignores already-adjudicated ties', () => {
  const prev = Array.from({ length: 16 }, (_, i) =>
    makeSnapshotRow(`p${i}`, i + 1, 29900000 - i * 10000)
  );
  prev[3] = makeSnapshotRow('p3', 4, 29860000, { tiebreakScore: 9950000 });
  prev[4] = makeSnapshotRow('p4', 5, 29860000, { tiebreakScore: 9910000 });
  const deepBatch = [
    makeSnapshotRow('d1', 21, 29755000),
    makeSnapshotRow('d2', 22, 29765000),
  ];
  const sorted = [...prev, ...deepBatch]
    .sort((a, b) => b.total - a.total || (b.tiebreakScore || 0) - (a.tiebreakScore || 0))
    .map((r, i) => ({ ...r, rank: i + 1 }));

  const tl = ScoreRules.standingsTimeline({
    ids: ['d1', 'd2'],
    previous: prev.map((r) => r.playerId),
    snapshot: { rows: sorted, adjudicated: ['p3', 'p4'], confirmed: [] },
  });
  const inserts = tl.phases.filter((p) => p.type === 'insert-player');
  assert.equal(inserts.length, 2);
  assert.ok(inserts.every((p) => p.mode === 'normal'));
  assert.ok(inserts.every((p) => p.scrollDuration >= 0 && p.scrollDuration <= 1400));
  const settle = tl.phases.at(-1);
  assert.equal(settle.type, 'settle');
  assert.equal(settle.toOffset, 0);
  assert.equal(tl.stages.at(-1).hasCutoffTie, false);
});

test('ScoreRules.standingsReducedOffset reaches exact final distance for 13 and 22 competitors (P2)', () => {
  const board13 = { startedAt: 1000 };
  const cStart = ScoreRules.standingsScroll(board13, 13, 1000);
  const cHoldEnd = ScoreRules.standingsScroll(board13, 13, 6000);
  const cMid = ScoreRules.standingsScroll(board13, 13, 10000);
  const cDone = ScoreRules.standingsScroll(board13, 13, 14000);
  assert.equal(ScoreRules.standingsReducedOffset(cStart), 0);
  assert.equal(ScoreRules.standingsReducedOffset(cHoldEnd), 4);
  assert.equal(ScoreRules.standingsReducedOffset(cMid), 5);
  assert.equal(ScoreRules.standingsReducedOffset(cDone), 5);

  const board22 = { startedAt: 1000 };
  const d22End = ScoreRules.standingsScroll(board22, 22, 1000 + 5000 + 14 * 1600);
  assert.equal(ScoreRules.standingsReducedOffset(d22End), 14);
});

test('DQ players are never included in qualifiedPlayerIds during stage progression', () => {
  const rows = [
    makeSnapshotRow('p1', 1, 29900000, { rank: 1 }),
    makeSnapshotRow('p2', 2, 29800000, { rank: 2 }),
    makeSnapshotRow('p3', 3, 29700000, { rank: 3 }),
    makeSnapshotRow('p4', 4, 29600000, { rank: 4 }),
    makeSnapshotRow('dq1', 5, 29999999, { dq: true, rank: 5 }),
  ];
  const { stages } = ScoreRules.buildStandingsStages({
    ids: ['dq1'],
    previous: ['p1', 'p2', 'p3', 'p4'],
    snapshot: { rows, adjudicated: [], confirmed: [] },
  });
  const finalStage = stages.at(-1);
  assert.equal(finalStage.qualifiedPlayerIds.includes('dq1'), false);
});

test('Active reveal snapshot stays decoupled across group switch and mid-reveal score edit (P1)', () => {
  let s = applyAction(createDefaultArcaeaState(), {
    type: 'replace-roster',
    names: ['A', 'B', 'C', 'D', 'E', 'F'],
  });
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  const groups = buildOperatorState(s).derived.linkPlayGroups;
  for (const p of groups[0].players) {
    for (let slot = 0; slot < 3; slot++) {
      s = applyAction(s, {
        type: 'record-qualifier-score',
        playerId: p.id,
        slot,
        score: 9900000 + p.checkInNo * 1000,
      });
    }
  }
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-processing' });
  s = applyAction(s, { type: 'take-cue', scene: 'qualifier-standings', standingsView: 'reveal' }, { now: 2000 });
  const cueStart = buildPublicState(s).broadcast.standings.reveal.start;
  assert.equal(buildPublicState(s).broadcast.standings.reveal.groupIndex, 0);

  s = applyAction(s, { type: 'set-qualifier-group', groupIndex: 1, songSlot: 0 }, { now: 2600 });
  const pubAfter = buildPublicState(s);
  assert.equal(pubAfter.broadcast.standings.reveal.start, cueStart);
  assert.equal(pubAfter.broadcast.standings.reveal.groupIndex, 0);
  assert.equal(pubAfter.broadcast.standings.reveal.snapshot.rows.length, 3);
});

test('Cutoff ties use separate focus slots through seventh place, then the scrolling board', () => {
  for (const n of [6, 7, 8, 10]) {
    const rows = Array.from({ length: n }, (_, i) =>
      makeSnapshotRow('p' + i, i + 1, 30000000 - Math.min(i, 3) * 10000, { rank: i + 1 }));
    const timeline = ScoreRules.standingsTimeline({
      round: 'stage1',
      previous: rows.slice(0, -1).map(row => row.playerId),
      ids: [rows.at(-1).playerId],
      snapshot: { rows, adjudicated: [], confirmed: [] },
    });
    const insert = timeline.phases.find(ph => ph.type === 'insert-player');
    assert.equal(timeline.stages.at(-1).hasCutoffTie, true);
    assert.equal(insert.mode, n <= 7 ? 'fifth' : 'normal');
    if (n > 8) assert.ok(insert.scrollDuration > 0);
  }
});

test('Reduced standings reveal each score, total and placement only at its live cue', () => {
  const rows = Array.from({ length: 11 }, (_, i) =>
    makeSnapshotRow('p' + i, i + 1, 30000000 - i * 10000, { rank: i + 1 }));
  const ids = ['p1', 'p5', 'p10'];
  for (const first of [true, false]) {
    const timeline = ScoreRules.standingsTimeline({
      round: 'stage1', ids,
      previous: first ? [] : rows.map(r => r.playerId).filter(id => !ids.includes(id)),
      snapshot: { rows: first ? rows.filter(r => ids.includes(r.playerId)) : rows, adjudicated: [], confirmed: [] },
    });
    const frames = ScoreRules.standingsReducedFrames(timeline);
    const delays = ph => frames.filter(f => f.at >= ph.start && f.at < ph.start + ph.duration)
      .map(f => f.at - ph.start);
    const scores = timeline.phases.find(ph => ph.type === 'score-reveal');
    assert.deepEqual(delays(scores).slice(0, 4), [550, 1050, 1550, 2750]);
    assert.ok(frames.every((f, i) => (!i || f.at > frames[i - 1].at) &&
      (f.at < scores.start || f.evalAt <= f.at)));
    const placements = timeline.phases.filter(ph => ph.type === (first ? 'first-place' : 'insert-player'));
    assert.ok(placements.length);
    for (const ph of placements) {
      const expected = first ? ph.duration * .8 : ph.mode !== 'normal' ? 1420 :
        ph.scrollDuration ? ph.scrollDuration + 1280 : 1380;
      assert.equal(delays(ph)[0], expected);
    }
  }
});

test('standings preserve the cutoff and tied rows at the reveal handoff', () => {
  const window = {};
  runInNewContext(readFileSync(new URL('../public/overlay/standings.js', import.meta.url), 'utf8'), { window });
  for (const tied of [true, false]) {
    const rows = Array.from({ length: 6 }, (_, i) => makeSnapshotRow('p' + i, i + 1,
      30000000 - (tied && i === 4 ? 3 : i) * 10000, { rank: i + 1 }));
    const snapshot = { rows, eligible: 6, confirmed: [], adjudicated: [],
      hasCutoffTie: tied, tiedPlayerIds: tied ? ['p3', 'p4'] : [] };
    const reveal = { round: 'stage1', start: 100, ids: ['p4', 'p5'],
      previous: ['p0', 'p1', 'p2', 'p3'], snapshot };
    const st = {
      qualifier: { stage1Songs: [] },
      derived: { qualifierRankings: { stage1: snapshot } },
      broadcast: { standings: { reveal, completedOnly: true } },
    };
    const renderAt = time => window.StandingsBoard.render(st, {
      R: ScoreRules, now: () => time, esc: String, score: String, title: String,
      qualifierInfo: () => ({ round: 'stage1', songs: [] }),
      top: () => '', matchLevel: () => '', rounds: { stage1: 'Stage 1' },
    });
    const end = reveal.start + ScoreRules.standingsTimeline(reveal).end;
    const before = renderAt(end - 1);
    const after = renderAt(end);
    assert.match(before, /class="qs-arena"/);
    assert.doesNotMatch(after, /class="qs-arena"/);
    const finalRows = html => html.split(/<div class="qs-final"[^>]*>/)[1];
    assert.equal(finalRows(before), finalRows(after));
    assert.equal(after.includes('class="qs-cut tie"'), tied);
    assert.equal(after.match(/<small>Tiebreak<\/small>/g)?.length ?? 0, tied ? 2 : 0);
    if (!tied) assert.match(after, /<small>−10'000<\/small>/);
  }
});
