import test from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import {
  advanceDoubleEliminationBracket,
  applyAction,
  buildOperatorState,
  buildPublicState,
  computeScoreEntry,
  expireAbsences,
  pairBySeed,
  rankQualifierRound,
  resolveQualifierPlan,
  resolveRouletteWindow,
} from '../lib/tournament-engine.js';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { ScoreRules, Motion, Components } from '../lib/load-umd.js';

function createPrng(seed = 0x2027CAFE) {
  let a = seed >>> 0;
  return {
    next() {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); },
    pick(arr) { return arr[Math.floor(this.next() * arr.length)]; },
    bool() { return this.next() >= 0.5; },
  };
}

function addPlayers(state, count, { pttBase = 11.5 } = {}) {
  let s = state;
  for (let i = 1; i <= count; i++) {
    s = applyAction(s, {
      type: 'upsert-player',
      player: { id: `p${i}`, checkInNo: i, name: `Player_${i}`, ptt: Number((pttBase + (i % 10) * 0.1).toFixed(2)), group: i % 2 === 1 ? 'A' : 'B' },
    });
  }
  return s;
}

function scoreRound(state, players, round, scoreFn) {
  let s = state;
  for (const p of players) {
    for (let slot = 0; slot < 3; slot++) {
      s = applyAction(s, { type: 'record-qualifier-score', playerId: p.id, round, slot, manualScore: true, score: scoreFn(p, slot) });
    }
  }
  return s;
}

function makeSeeded8(rng, count = 8) {
  let s = addPlayers(createDefaultArcaeaState(), count);
  s = applyAction(s, { type: 'draw-qualifier-order', seed: `seed-${rng.int(1, 99999)}` });
  s = scoreRound(s, s.qualifier.players, 'stage1', (p, slot) => 9_950_000 - p.checkInNo * 1000 - slot * 50);
  s = applyAction(s, { type: 'confirm-qualifier-stage1' });
  const rev = s.qualifier.players.filter((p) => !s.qualifier.stage1Qualified.includes(p.id));
  if (rev.length) {
    s = scoreRound(s, rev, 'revival', (p, slot) => 9_850_000 - p.checkInNo * 1000 - slot * 50);
  }
  if (count >= 8) {
    s = applyAction(s, { type: 'lock-qualifier-top8' });
  } else {
    const seededTop8 = s.qualifier.players.map((p, i) => ({ playerId: p.id, seed: i + 1, sourceRound: 'manual' }));
    s = applyAction(s, { type: 'lock-qualifier-top8', seededTop8, reason: 'Reduced field test' });
  }
  return s;
}

test('P1: Arcaea score algebra, bounds, monotonicity, and sum > totalNotes rejection', () => {
  const rng = createPrng(101);
  for (let i = 0; i < 150; i++) {
    const notes = rng.int(100, 2500);
    const lost = rng.int(0, Math.floor(notes / 4));
    const far = rng.int(0, Math.floor((notes - lost) / 2));
    const pure = notes - lost - far;
    const shiny = rng.int(0, pure);
    const res = computeScoreEntry({ pure, shinyPure: shiny, far, lost }, notes);
    assert.ok(res.score >= 0 && res.score <= 10_000_000 + notes);
    assert.equal(res.score, Math.floor((10_000_000 * (pure + 0.5 * far)) / notes) + shiny);
    assert.equal(res.judgementSum, pure + far + lost);
    assert.equal(res.noteCountWarning, false);
    if (shiny < pure) {
      const moreShiny = computeScoreEntry({ pure, shinyPure: shiny + 1, far, lost }, notes);
      assert.ok(moreShiny.score >= res.score);
    }
    if (far > 0) {
      const upgraded = computeScoreEntry({ pure: pure + 1, shinyPure: shiny, far: far - 1, lost }, notes);
      assert.ok(upgraded.score >= res.score);
    }
    assert.throws(() => computeScoreEntry({ pure: pure + 1, shinyPure: shiny, far, lost }, notes), /exceed/);
  }
});

test('P2: manual score vs judgement separation and invalid manual score rejection', () => {
  const rng = createPrng(202);
  for (let i = 0; i < 120; i++) {
    const notes = rng.int(400, 1800);
    const displayed = rng.int(0, 10_000_000 + notes);
    const res = computeScoreEntry({ score: displayed, manualScore: true }, notes);
    assert.equal(res.score, displayed);
    assert.equal(res.judgements.judgementsRecorded, false);
    assert.equal(res.judgements.manualScore, true);
    assert.throws(() => computeScoreEntry({ score: -rng.int(1, 500), manualScore: true }, notes), /Invalid/);
    assert.throws(() => computeScoreEntry({ score: 10_000_000 + notes + rng.int(1, 50), manualScore: true }, notes), /Invalid/);
    assert.throws(() => computeScoreEntry({ score: 9_500_000.5, manualScore: true }, notes), /Invalid/);
    assert.throws(() => computeScoreEntry({ score: Number.NaN, manualScore: true }, notes), /Invalid/);
  }
});

test('P3: Qualifier Plan A vs Plan B resolution and Revival zero carryover non-interference', () => {
  const rng = createPrng(303);
  for (let i = 0; i < 100; i++) {
    const count = rng.bool() ? rng.int(8, 20) : rng.int(21, 32);
    let s = addPlayers(createDefaultArcaeaState(), count);
    assert.equal(resolveQualifierPlan(s.qualifier), count <= 20 ? 'plan-a' : 'plan-b');
    if (count <= 20) {
      s = scoreRound(s, s.qualifier.players, 'stage1', (p, slot) => 9_900_000 - p.checkInNo * 100 - slot);
      s = applyAction(s, { type: 'confirm-qualifier-stage1' });
      const rev = s.qualifier.players.filter((p) => !s.qualifier.stage1Qualified.includes(p.id));
      const revCopy = structuredClone(s);
      for (const p of revCopy.qualifier.players) {
        if (!revCopy.qualifier.stage1Qualified.includes(p.id)) p.scores.stage1 = [0, 0, 0];
      }
      const sA = scoreRound(s, rev, 'revival', (p, slot) => 9_700_000 - p.checkInNo * 100 - slot);
      const sB = scoreRound(revCopy, rev, 'revival', (p, slot) => 9_700_000 - p.checkInNo * 100 - slot);
      assert.deepEqual(
        rankQualifierRound(sA, 'revival').rows.map((r) => [r.playerId, r.total, r.rank]),
        rankQualifierRound(sB, 'revival').rows.map((r) => [r.playerId, r.total, r.rank]),
      );
    }
  }
});

test('P4: random call order bijection, balanced Plan B groups, and post-draw lock', () => {
  const rng = createPrng(404);
  for (let i = 0; i < 100; i++) {
    const n = rng.int(6, 32);
    const s0 = addPlayers(createDefaultArcaeaState(), n);
    const beforeIds = new Set(s0.qualifier.players.map((p) => p.id));
    const drawn = applyAction(s0, { type: 'draw-qualifier-order', seed: `s-${rng.int(1, 1_000_000)}` });
    const afterIds = drawn.qualifier.players.map((p) => p.id);
    assert.equal(afterIds.length, n);
    assert.deepEqual(new Set(afterIds), beforeIds);
    assert.deepEqual(drawn.qualifier.players.map((p) => p.checkInNo), Array.from({ length: n }, (_, k) => k + 1));
    const countA = drawn.qualifier.players.filter((p) => p.group === 'A').length;
    const countB = drawn.qualifier.players.filter((p) => p.group === 'B').length;
    assert.ok(Math.abs(countA - countB) <= 1);
    assert.throws(() => applyAction(drawn, { type: 'upsert-player', player: { name: 'Late' } }), /locked/i);
    assert.throws(() => applyAction(drawn, { type: 'delete-player', id: afterIds[0] }), /disqualification/i);
  }
});

test('P5: Qualifier 6-song NFKC distinctness and sequential batch guard', () => {
  const rng = createPrng(505);
  for (let i = 0; i < 100; i++) {
    let s = addPlayers(createDefaultArcaeaState(), rng.int(6, 10));
    s = applyAction(s, { type: 'upsert-song', song: { id: 'dup-s1', title: 'ａｘｉｕｍ　ｃｒｉｓｉｓ'.replace(/\u3000/g, ' '), difficulty: 'FTR', level: '10+', constant: 10.7, totalNotes: 1218, pool: 'qualifier-s1' } });
    assert.throws(() => applyAction(s, { type: 'set-qualifier-songs', stage1Songs: ['q-s1-1', 'q-s1-2', 'dup-s1'], stage2Songs: ['q-s2-1', 'q-s2-2', 'q-s2-3'] }), /six different songs/);
    s = applyAction(s, { type: 'draw-qualifier-order', seed: `batch-${i}` });
    assert.throws(() => applyAction(s, { type: 'set-qualifier-group', groupIndex: 1 }), /earlier qualifier batches/);
  }
});

test('P6: Qualifier cutoff tie detection, tiebreaker scoring, and locked immutability', () => {
  const rng = createPrng(606);
  for (let i = 0; i < 100; i++) {
    let s = addPlayers(createDefaultArcaeaState(), 8);
    s = applyAction(s, { type: 'draw-qualifier-order', seed: `tie-${i}` });
    s = scoreRound(s, s.qualifier.players, 'stage1', (p, slot) => (p.checkInNo === 4 || p.checkInNo === 5) ? 9_850_000 : (p.checkInNo < 4 ? (9_920_000 - p.checkInNo * 1000 - slot) : (9_800_000 - p.checkInNo * 1000 - slot)));
    const rank = rankQualifierRound(s, 'stage1');
    assert.equal(rank.hasCutoffTie, true);
    assert.equal(rank.tiedPlayerIds.length, 2);
    assert.throws(() => applyAction(s, { type: 'confirm-qualifier-stage1' }), /tie/);
    s = applyAction(s, { type: 'add-qualifier-tiebreak', round: 'stage1', songId: 'tb-1', playerIds: rank.tiedPlayerIds });
    const tbId = s.qualifier.tiebreaks[0].id;
    const tbA = rng.int(9_900_000, 9_999_000);
    const tbB = tbA - rng.int(100, 5000);
    s = applyAction(s, { type: 'record-qualifier-tiebreak-score', tiebreakId: tbId, scores: { [rank.tiedPlayerIds[1]]: tbA, [rank.tiedPlayerIds[0]]: tbB }, confirmed: true });
    s = applyAction(s, { type: 'confirm-qualifier-stage1' });
    assert.equal(s.qualifier.stage1Qualified.includes(rank.tiedPlayerIds[1]), true);
    assert.throws(() => applyAction(s, { type: 'add-qualifier-tiebreak', round: 'stage1', songId: 'tb-2' }), /locked/);
    assert.throws(() => applyAction(s, { type: 'record-qualifier-tiebreak-score', tiebreakId: tbId, confirmed: false }), /locked/);
  }
});

test('P7: Host secret 3rd song role non-interference', () => {
  const rng = createPrng(707);
  for (let i = 0; i < 100; i++) {
    let s1 = makeSeeded8(rng);
    let s2 = structuredClone(s1);
    const pool = s1.library.filter((x) => x.pool === 'de-pool');
    const hA = pool[0].id, hB = pool[1].id;
    s1 = applyAction(s1, { type: 'select-match', matchId: 'W-R1-M1' });
    s1 = applyAction(s1, { type: 'ban-pick-action', matchId: 'W-R1-M1', hostPick: hA });
    s2 = applyAction(s2, { type: 'select-match', matchId: 'W-R1-M1' });
    s2 = applyAction(s2, { type: 'ban-pick-action', matchId: 'W-R1-M1', hostPick: hB });

    const pub1 = buildPublicState(s1), pub2 = buildPublicState(s2);
    assert.equal(pub1.tournament.matches[0].songSelection.hostPick, null);
    assert.equal(pub1.tournament.matches[0].songs[2], null);
    assert.deepEqual({ ...pub1, serverNow: 0 }, { ...pub2, serverNow: 0 });
    const hostView = buildPublicState(s1, { hostMatchId: 'W-R1-M1' });
    assert.equal(hostView.tournament.matches[0].songSelection.hostPick, hA);
    assert.equal(buildOperatorState(s1).tournament.matches[0].songSelection.hostPick, hA);
  }
});

test('P8: 8-song draw uniqueness, Ban/Pick protocol, and GF scored-slot immutability', () => {
  const rng = createPrng(808);
  for (let i = 0; i < 100; i++) {
    let s = makeSeeded8(rng);
    s = applyAction(s, { type: 'select-match', matchId: 'W-R1-M1' });
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', hostPick: 'de-12' });
    s = applyAction(s, { type: 'draw-match-pool', matchId: 'W-R1-M1', seed: `pool-${i}` });
    const m = s.tournament.matches[0];
    assert.equal(m.songSelection.drawnPool.length, 8);
    assert.equal(m.songSelection.drawnPool.includes('de-12'), false);
    const [b1, b2, pk1, pk2] = m.songSelection.drawnPool;
    assert.throws(() => applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Pick: pk1 }), /Record both bans/);
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Ban: b1, p2Ban: b2 });
    assert.throws(() => applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Pick: b1 }), /banned song/);
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Pick: pk1, p2Pick: pk2 });
    assert.throws(() => applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Ban: b2 }), /locked once/);

    s = applyAction(s, { type: 'draw-match-pool', matchId: 'GF', seed: `gf-${i}` });
    const gfPool = s.tournament.matches.find((x) => x.id === 'GF').songSelection.drawnPool;
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'GF', audiencePick1: gfPool[0], audiencePick2: gfPool[1] });
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'GF', hostPick: 'de-11', revealHostPick: true });
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'GF', hostPick: 'de-12', revealHostPick: true });
    const gf = s.tournament.matches.find((x) => x.id === 'GF');
    const [u1, u2] = s.qualifier.players;
    gf.players = [u1.id, u2.id];
    s = applyAction(s, { type: 'record-match-score', matchId: 'GF', slot: 0, playerIndex: 0, score: 9_900_000, manualScore: true });
    assert.throws(() => applyAction(s, { type: 'ban-pick-action', matchId: 'GF', audiencePick1: gfPool[2] }), /already has a result/);
  }
});

test('P9: Match tiebreaker validation and completed-match immutability', () => {
  const rng = createPrng(909);
  for (let i = 0; i < 100; i++) {
    let s = makeSeeded8(rng);
    s = applyAction(s, { type: 'select-match', matchId: 'W-R1-M1' });
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', hostPick: 'de-12' });
    s = applyAction(s, { type: 'draw-match-pool', matchId: 'W-R1-M1', seed: `mtb-${i}` });
    const pool = s.tournament.matches[0].songSelection.drawnPool;
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Ban: pool[0], p2Ban: pool[1] });
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Pick: pool[2], p2Pick: pool[3], revealHostPick: true });
    for (let slot = 0; slot < 3; slot++) {
      const base = rng.int(9_700_000, 9_950_000);
      s = applyAction(s, { type: 'record-match-score', matchId: 'W-R1-M1', slot, playerIndex: 0, score: base, manualScore: true });
      s = applyAction(s, { type: 'record-match-score', matchId: 'W-R1-M1', slot, playerIndex: 1, score: base, manualScore: true });
    }
    assert.throws(() => applyAction(s, { type: 'complete-match', matchId: 'W-R1-M1' }), /tiebreaker/i);
    s = applyAction(s, { type: 'add-match-tiebreak', matchId: 'W-R1-M1', songId: 'tb-1' });
    const tbId = s.tournament.matches[0].tiebreaks[0].id;
    s = applyAction(s, { type: 'record-match-tiebreak-score', matchId: 'W-R1-M1', tiebreakId: tbId, entries: [{ score: 9_950_000, manualScore: true }, { score: 9_940_000, manualScore: true }], confirmed: true });
    s = applyAction(s, { type: 'complete-match', matchId: 'W-R1-M1' });
    assert.throws(() => applyAction(s, { type: 'record-match-score', matchId: 'W-R1-M1', slot: 0, playerIndex: 0, clear: true }), /locked/);
    assert.throws(() => applyAction(s, { type: 'add-match-tiebreak', matchId: 'W-R1-M1', songId: 'tb-2' }), /locked/);
    assert.throws(() => applyAction(s, { type: 'record-match-tiebreak-score', matchId: 'W-R1-M1', tiebreakId: tbId, confirmed: false }), /locked/);
    assert.throws(() => applyAction(s, { type: 'set-match-forfeit', matchId: 'W-R1-M1', forfeitWinner: 'p2' }), /locked/);
  }
});

test('P10: Dynamic seed re-pairing & 14-match DE integrity over 100 random upset tournaments', () => {
  const rng = createPrng(1010);
  const ORDER = ['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2', 'W-F', 'L-R2-M1', 'L-R2-M2', 'L-R3', 'L-F', 'GF'];
  for (let i = 0; i < 100; i++) {
    let s = makeSeeded8(rng);
    for (const mid of ORDER) {
      const m = s.tournament.matches.find((x) => x.id === mid);
      assert.ok(m.players[0] && m.players[1], `${mid} must have 2 competitors`);
      assert.notEqual(m.players[0], m.players[1]);
      if (['W-R2-M1', 'L-R1-M1', 'L-R2-M1'].includes(mid)) {
        const nextId = mid.replace('M1', 'M2');
        const m2 = s.tournament.matches.find((x) => x.id === nextId);
        const allSeeds = [...m.seeds, ...m2.seeds].sort((a, b) => a - b);
        const expected = pairBySeed(allSeeds.map((seed) => ({ playerId: `s${seed}`, seed }))).map((p) => p.map((e) => e.seed));
        assert.deepEqual([m.seeds, m2.seeds], expected);
      }
      s = applyAction(s, { type: 'set-match-forfeit', matchId: mid, forfeitWinner: rng.bool() ? 'p1' : 'p2', reason: 'random outcome' });
    }
    const standings = buildPublicState(s).derived.finalStandings;
    assert.equal(standings.length, 8);
    assert.equal(new Set(standings.map((x) => x.playerId)).size, 8);
  }
});

test('P11: Staggered absence waits, expiry walkovers, and present cancellation', () => {
  const rng = createPrng(1111);
  for (let i = 0; i < 100; i++) {
    let s = makeSeeded8(rng);
    s = applyAction(s, { type: 'select-match', matchId: 'W-R1-M1' });
    const [p1, p2] = s.tournament.matches[0].players;
    const t0 = 1_000_000 + i * 1000;
    s = applyAction(s, { type: 'start-absence-wait', playerId: p1 }, { now: t0 });
    s = applyAction(s, { type: 'start-absence-wait', playerId: p2 }, { now: t0 + 120_000 });
    if (rng.bool()) {
      s = applyAction(s, { type: 'mark-player-present', playerId: p2 }, { now: t0 + 180_000 });
      assert.equal(expireAbsences(s, t0 + 600_000), true);
      assert.equal(s.tournament.matches[0].winnerId, p2);
    } else {
      assert.equal(expireAbsences(s, t0 + 600_000), true);
      assert.equal(s.tournament.matches[0].status, 'pending');
      assert.equal(expireAbsences(s, t0 + 720_000), true);
      assert.equal(s.tournament.matches[0].status, 'completed');
      assert.equal(s.tournament.matches[0].winnerId, null);
    }
  }
});

test('P12: 4-person field vacancy draw for 1/2/3 entrants', () => {
  const rng = createPrng(1212);
  for (let i = 0; i < 100; i++) {
    const entrantCount = rng.int(1, 3);
    let s = makeSeeded8(rng);
    // Mark first (4 - entrantCount) losers of W-R1 (or players 8,7,6...) DQ after W-R1 completes
    for (const id of ['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4']) {
      s = applyAction(s, { type: 'set-match-forfeit', matchId: id, forfeitWinner: 'p1', reason: 'win' });
    }
    // Wait: once all 4 finish cleanly without DQs, L-R1 is populated. To trigger L-R1 vacancy draw, DQ losers before 4th W-R1 finishes:
    let s2 = makeSeeded8(rng);
    for (const id of ['W-R1-M1', 'W-R1-M2', 'W-R1-M3']) s2 = applyAction(s2, { type: 'set-match-forfeit', matchId: id, forfeitWinner: 'p1', reason: 'win' });
    const losers = ['W-R1-M1', 'W-R1-M2', 'W-R1-M3'].map((id) => s2.tournament.matches.find((m) => m.id === id).loserId);
    for (const dqPid of losers.slice(0, 4 - entrantCount)) {
      s2 = applyAction(s2, { type: 'set-player-dq', playerId: dqPid, dq: true, reason: 'Withdrew' });
    }
    if (entrantCount === 4) continue;
    s2 = applyAction(s2, { type: 'set-match-forfeit', matchId: 'W-R1-M4', forfeitWinner: 'p1', reason: 'win' });
    // Note: if losers had 4 minus entrantCount DQs out of 4 losers (4-entrantCount <= 3) -> remaining = entrantCount
    const vac = s2.tournament.vacancies.find((v) => v.id === 'L-R1');
    assert.ok(vac);
    assert.equal(vac.players.length, entrantCount);
    s2 = applyAction(s2, { type: 'draw-vacancy-byes', fieldId: 'L-R1', seed: `vac-${i}` });
    assert.equal(s2.tournament.vacancyDraws['L-R1'].byes.length, Math.min(entrantCount, 4 - entrantCount));
    assert.equal(s2.tournament.vacancies.some((v) => v.id === 'L-R1'), false);
  }
});

test('P13: Song deletion referential integrity and upsert-player checkInNo/ptt invariants', () => {
  const rng = createPrng(1313);
  for (let i = 0; i < 100; i++) {
    let s = addPlayers(createDefaultArcaeaState(), 4);
    assert.throws(() => applyAction(s, { type: 'delete-song', id: 'q-s1-1' }), /referenced/);
    assert.throws(() => applyAction(s, { type: 'delete-song', id: 'q-s2-3' }), /referenced/);
    s = applyAction(s, { type: 'ban-pick-action', matchId: 'W-R1-M1', hostPick: 'de-12' });
    assert.throws(() => applyAction(s, { type: 'delete-song', id: 'de-12' }), /referenced/);
    s = applyAction(s, { type: 'upsert-song', song: { id: 'temp-free', title: 'Unused Song', artist: 'X', totalNotes: 500, pool: 'de-pool' } });
    s = applyAction(s, { type: 'delete-song', id: 'temp-free' });
    assert.equal(s.library.some((x) => x.id === 'temp-free'), false);

    assert.throws(() => applyAction(s, { type: 'upsert-player', player: { id: 'bad1', checkInNo: 1 } }), /Duplicate/);
    assert.throws(() => applyAction(s, { type: 'upsert-player', player: { id: 'bad2', checkInNo: rng.int(-5, 0) } }), /positive/);
    assert.throws(() => applyAction(s, { type: 'upsert-player', player: { id: 'bad3', checkInNo: 99, ptt: 14.01 } }), /PTT/);
    assert.throws(() => applyAction(s, { type: 'upsert-player', player: { id: 'bad4', checkInNo: 99, ptt: -0.01 } }), /PTT/);
  }
});

test('P14: resolveRouletteWindow covers all indices across pool sizes 1..16 (including indices 6 & 7)', () => {
  const rng = createPrng(1414);
  for (let len = 1; len <= 16; len++) {
    const pool = Array.from({ length: len }, (_, k) => `song-${k}`);
    for (let wIdx = 0; wIdx < len; wIdx++) {
      const cap = rng.pick([6, 8]);
      const win = resolveRouletteWindow(pool, pool[wIdx], cap);
      assert.equal(win.items.length, Math.min(len, cap));
      assert.equal(win.items[win.winnerIndex], pool[wIdx]);
    }
    const win8 = resolveRouletteWindow(pool, pool[Math.min(7, len - 1)], 8);
    assert.equal(win8.items[win8.winnerIndex], pool[Math.min(7, len - 1)]);
  }
});

test('P15: ArcaeaComponents XSS escaping & ArcaeaMotion transition FSM epoch preemption', async () => {
  const rng = createPrng(1515);
  for (let i = 0; i < 100; i++) {
    const payload = `<img src=x onerror="alert(${rng.int(1, 999)})">'&`;
    const html = [
      Components.renderTopBar({ title: payload, status: payload, pills: [{ label: payload, value: payload, tone: 'cyan' }] }),
      Components.renderPlayerScoreBar({ side: 'p1', name: payload, subtitle: payload, score: 9_900_000 }),
      Components.renderSongCell({ id: payload, title: payload, diff: 'ftr', lvl: '10', bpText: payload }),
      Components.renderResultCard({ name: payload, pillText: payload, score: 9_900_000, delta: 1000 }),
    ].join('\n');
    assert.equal(html.includes('<img src=x'), false);
    assert.equal(html.includes('onerror="'), false);
    assert.ok(html.includes('&lt;img'));
  }

  let staleCovered = 0;
  let finalCovered = 0;
  const fsm = Motion.createTransitionFSM();
  fsm.trigger({ closeMs: 30, holdMs: 20, openMs: 20, onCovered: () => { staleCovered++; } });
  await delay(5);
  fsm.trigger({ closeMs: 25, holdMs: 15, openMs: 15, onCovered: () => { finalCovered++; } });
  await delay(100);
  assert.equal(staleCovered, 0);
  assert.equal(finalCovered, 1);
});
