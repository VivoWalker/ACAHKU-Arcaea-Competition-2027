import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDoubleEliminationBracket,
  applyAction,
  buildPublicState,
  computeDerivedSnapshot,
  pairBySeed,
} from '../lib/tournament-engine.js';
import { createDefaultArcaeaState, MATCH_DEFINITIONS, createEmptyMatch, validateArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { ScoreRules } from '../lib/load-umd.js';

function createPrng(seed = 0x5EED1234) {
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

function makeCleanSeeded8State() {
  const s = createDefaultArcaeaState({ scene: 'double-elimination-match', stage: 'double-elimination' });
  s.qualifier.players = Array.from({ length: 8 }, (_, i) => ({
    id: `p${i + 1}`, checkInNo: i + 1, name: `Seed_${i + 1}`, uid: `100 000 00${i + 1}`,
    ptt: 12.0 + i * 0.05, partner: 'Hikari', portrait: '/assets/placeholders/partner-light.svg',
    group: i % 2 === 0 ? 'A' : 'B', dq: false,
    scores: { stage1: [null, null, null], revival: [null, null, null], groupA: [null, null, null], groupB: [null, null, null] },
    judgements: { stage1: [null, null, null], revival: [null, null, null], groupA: [null, null, null], groupB: [null, null, null] },
  }));
  s.qualifier.drawnAt = 1000;
  s.qualifier.stage1Qualified = ['p1', 'p2', 'p3', 'p4'];
  s.qualifier.seededTop8 = s.qualifier.players.map((p, i) => ({ playerId: p.id, seed: i + 1, sourceRound: i < 4 ? 'stage1' : 'revival' }));
  s.tournament.matches = MATCH_DEFINITIONS.map(createEmptyMatch);
  [['W-R1-M1', 0, 7], ['W-R1-M2', 1, 6], ['W-R1-M3', 2, 5], ['W-R1-M4', 3, 4]].forEach(([id, i1, i2]) => {
    const m = s.tournament.matches.find((x) => x.id === id);
    m.players = [`p${i1 + 1}`, `p${i2 + 1}`];
    m.seeds = [i1 + 1, i2 + 1];
  });
  return s;
}

test('Invariant 1: Exhaustive 2^14 = 16,384 DE bracket model check', () => {
  const base = makeCleanSeeded8State();
  const baseMatches = base.tournament.matches;
  const playersMap = new Map(base.qualifier.players.map((p) => [p.id, p]));
  let gfWfWins = 0;
  let gfLfWins = 0;

  for (let mask = 0; mask < 16384; mask++) {
    const matches = baseMatches.map((m) => ({
      ...m,
      players: [...m.players],
      seeds: [...m.seeds],
    }));
    const simState = { ...base, tournament: { ...base.tournament, matches, vacancies: [] } };
    for (let k = 0; k < 14; k++) {
      const m = matches[k];
      assert.ok(m.players[0] && m.players[1], `mask=${mask} match=${m.id} missing entrants`);
      assert.notEqual(m.players[0], m.players[1], `mask=${mask} self-match in ${m.id}`);
      const fw = ((mask >> k) & 1) === 0 ? 'p1' : 'p2';
      Object.assign(m, {
        forfeitWinner: fw,
        forfeitReason: 'model-check',
        winner: fw,
        winnerId: fw === 'p1' ? m.players[0] : m.players[1],
        loserId: fw === 'p1' ? m.players[1] : m.players[0],
        status: 'completed',
      });
      advanceDoubleEliminationBracket(simState, { playersMap });
    }

    // Re-seeding check on W-R2, L-R1, L-R2
    for (const [id1, id2] of [['W-R2-M1', 'W-R2-M2'], ['L-R1-M1', 'L-R1-M2'], ['L-R2-M1', 'L-R2-M2']]) {
      const m1 = matches.find((x) => x.id === id1);
      const m2 = matches.find((x) => x.id === id2);
      const seeds = [...m1.seeds, ...m2.seeds].sort((a, b) => a - b);
      const expected = pairBySeed(seeds.map((seed) => ({ playerId: `s${seed}`, seed }))).map((p) => p.map((e) => e.seed));
      assert.deepEqual([m1.seeds, m2.seeds], expected);
    }

    const standings = advanceDoubleEliminationBracket(simState, { playersMap });
    assert.equal(standings.length, 8);
    assert.equal(new Set(standings.map((s) => s.playerId)).size, 8);

    const losses = Object.fromEntries(base.qualifier.players.map((p) => [p.id, 0]));
    for (const m of matches) {
      assert.equal(m.status, 'completed');
      if (m.loserId) losses[m.loserId] += 1;
    }
    const lossVector = standings.map((s) => losses[s.playerId]);
    const wf = matches[8];
    const gf = matches[13];
    if (gf.winnerId === wf.winnerId) {
      gfWfWins += 1;
      assert.deepEqual(lossVector, [0, 2, 2, 2, 2, 2, 2, 2]);
    } else {
      gfLfWins += 1;
      assert.deepEqual(lossVector, [1, 1, 2, 2, 2, 2, 2, 2]);
    }
  }
  assert.equal(gfWfWins + gfLfWins, 16384);
  assert.equal(gfWfWins, 8192);
  assert.equal(gfLfWins, 8192);
});

test('Invariant 2: Exhaustive 2^8 = 256 DQ/vacancy model check & bracket advancement idempotency', () => {
  for (let mask = 0; mask < 256; mask++) {
    let s = makeCleanSeeded8State();
    const dqSet = new Set();
    for (let b = 0; b < 8; b++) {
      if ((mask >> b) & 1) {
        const pid = `p${b + 1}`;
        s.qualifier.players[b].dq = true;
        dqSet.add(pid);
      }
    }
    advanceDoubleEliminationBracket(s);

    // Resolve any pending playable matches & vacancy draws to termination
    let steps = 0;
    while (steps++ < 40) {
      if (s.tournament.vacancies.length) {
        s = applyAction(s, { type: 'draw-vacancy-byes', fieldId: s.tournament.vacancies[0].id, seed: `dq-${mask}-${steps}` });
        continue;
      }
      const nextOpen = s.tournament.matches.find((m) => m.status !== 'completed' && m.players[0] && m.players[1]);
      if (!nextOpen) break;
      assert.notEqual(nextOpen.players[0], nextOpen.players[1]);
      assert.equal(dqSet.has(nextOpen.players[0]), false);
      assert.equal(dqSet.has(nextOpen.players[1]), false);
      s = applyAction(s, { type: 'set-match-forfeit', matchId: nextOpen.id, forfeitWinner: (steps % 2 === 0 ? 'p1' : 'p2'), reason: 'dq-check' });
    }
    assert.ok(steps < 40, `DQ mask ${mask} failed to terminate`);

    for (const m of s.tournament.matches) {
      if (m.winnerId) assert.equal(dqSet.has(m.winnerId), false, `DQ player won ${m.id} in mask=${mask}`);
      if (m.loserId) assert.equal(dqSet.has(m.loserId), false, `DQ player listed as loser in ${m.id}`);
    }

    const st1 = advanceDoubleEliminationBracket(s);
    const snapBefore = JSON.stringify({ matches: s.tournament.matches, vacancies: s.tournament.vacancies, st1 });
    const st2 = advanceDoubleEliminationBracket(s);
    const snapAfter = JSON.stringify({ matches: s.tournament.matches, vacancies: s.tournament.vacancies, st1: st2 });
    assert.equal(snapBefore, snapAfter);
    assert.equal(new Set(st1.map((x) => x.playerId)).size, st1.length);
  }
});

test('Invariant 3: Scoring grade partition & clear-type totality proof', () => {
  const rank = { D: 0, C: 1, B: 2, A: 3, AA: 4, EX: 5, 'EX+': 6 };
  const exactCases = [
    [0, 'D'], [8599999, 'D'], [8600000, 'C'], [8899999, 'C'],
    [8900000, 'B'], [9199999, 'B'], [9200000, 'A'], [9499999, 'A'],
    [9500000, 'AA'], [9799999, 'AA'], [9800000, 'EX'], [9899999, 'EX'],
    [9900000, 'EX+'], [10000000, 'EX+'], [10010000, 'EX+'],
  ];
  for (const [score, expected] of exactCases) {
    assert.equal(ScoreRules.computeGrade(score).code, expected);
  }
  const rng = createPrng(3030);
  for (let i = 0; i < 500; i++) {
    const sA = rng.int(0, 10_010_000);
    const sB = rng.int(sA, 10_010_000);
    const gA = ScoreRules.computeGrade(sA).code;
    const gB = ScoreRules.computeGrade(sB).code;
    assert.ok(gA in rank && gB in rank);
    assert.ok(rank[gB] >= rank[gA]);

    const c = ScoreRules.computeClearType(
      { pure: rng.int(1, 500), shinyPure: 0, far: rng.pick([0, 3]), lost: rng.pick([0, 2]) },
      { hardMode: rng.bool(), easyMode: rng.bool(), gaugeFailed: rng.bool() },
    );
    assert.ok(['PM', 'FR', 'HC', 'EC', 'NC', 'TL'].includes(c.code));
  }
});

test('Invariant 4: Role secrecy non-interference across 200 random states', () => {
  const rng = createPrng(4040);
  const deSongs = createDefaultArcaeaState().library.filter((s) => s.pool === 'de-pool');
  for (let i = 0; i < 200; i++) {
    const sA = makeCleanSeeded8State();
    const sB = structuredClone(sA);
    const active = rng.pick(sA.tournament.matches.slice(0, 4)).id;
    sA.tournament.currentMatchId = active;
    sB.tournament.currentMatchId = active;
    for (let k = 0; k < 4; k++) {
      const mA = sA.tournament.matches[k];
      const mB = sB.tournament.matches[k];
      const pA = rng.pick(deSongs).id;
      const pB = rng.pick(deSongs).id;
      mA.songSelection.hostPick = pA;
      mB.songSelection.hostPick = pB;
      mA.songs[2] = pA;
      mB.songs[2] = pB;
      if (mA.id === active) {
        // Keep active match identical in both worlds to test hostView invariance to OTHER matches
        mB.songSelection.hostPick = pA;
        mB.songs[2] = pA;
      }
    }
    const pubA = buildPublicState(sA);
    const pubB = buildPublicState(sB);
    assert.deepEqual({ ...pubA, serverNow: 0 }, { ...pubB, serverNow: 0 });
    const hostA = buildPublicState(sA, { hostMatchId: active });
    const hostB = buildPublicState(sB, { hostMatchId: active });
    assert.deepEqual({ ...hostA, serverNow: 0 }, { ...hostB, serverNow: 0 });
    assert.equal(hostA.tournament.matches.find((m) => m.id === active).songSelection.hostPick, sA.tournament.matches.find((m) => m.id === active).songSelection.hostPick);
  }
});

test('Invariant 5: 500-step stateful fuzzing + rollback isolation + cache coherence proof', () => {
  const rng = createPrng(5050);
  let state = makeCleanSeeded8State();
  const completedWinners = new Map();

  for (let step = 0; step < 500; step++) {
    const openMatches = state.tournament.matches.filter((m) => m.status !== 'completed' && m.players[0] && m.players[1]);
    const allMatches = state.tournament.matches;
    const pIds = state.qualifier.players.map((p) => p.id);
    const songIds = state.library.map((s) => s.id);
    const curId = openMatches.length ? rng.pick(openMatches).id : rng.pick(allMatches).id;

    const candidates = [
      { type: 'set-scene', scene: rng.pick(['start', 'bracket', 'song-selection', 'double-elimination-match', 'bad-scene']) },
      { type: 'set-theme', theme: rng.pick(['light', 'conflict', 'beyond', 'invalid-theme']) },
      { type: 'trigger-countdown', durationMs: rng.int(500, 5000) },
      { type: 'trigger-roulette', poolSongIds: songIds.slice(0, 8), winnerSongId: songIds[rng.int(0, 7)] },
      { type: 'select-match', matchId: curId, songSlot: rng.int(0, 2) },
      { type: 'draw-match-pool', matchId: curId, seed: `fuzz-${step}` },
      { type: 'ban-pick-action', matchId: curId, hostPick: rng.pick(songIds) },
      { type: 'record-match-score', matchId: curId, slot: rng.int(0, 2), playerIndex: rng.int(0, 1), score: rng.pick([9_900_000, -5, 10_005_000]), manualScore: true },
      { type: 'add-match-tiebreak', matchId: curId, songId: 'tb-1' },
      { type: 'set-match-forfeit', matchId: curId, forfeitWinner: rng.pick(['p1', 'p2', null, 'bogus']), reason: 'fuzz' },
      { type: 'complete-match', matchId: curId },
      { type: 'upsert-song', song: { id: `fz-${step}`, title: `Fuzz ${step}`, artist: 'AI', totalNotes: rng.pick([800, 0, -1]), pool: 'de-pool' } },
      { type: 'delete-song', id: rng.pick(songIds) },
      { type: 'set-player-dq', playerId: rng.pick(pIds), dq: rng.bool(), reason: 'fuzz-dq' },
      { type: 'upsert-player', player: { name: 'Bad', checkInNo: rng.pick([1, -1]) } },
    ];
    if (state.tournament.vacancies?.length) {
      candidates.push({ type: 'draw-vacancy-byes', fieldId: state.tournament.vacancies[0].id, seed: `v-${step}` });
    }
    const action = rng.pick(candidates);
    const snapshotBefore = JSON.stringify(state);

    let failed = false;
    let next;
    try {
      next = applyAction(state, action, { now: 10_000 + step * 100 });
    } catch {
      failed = true;
    }

    // Immutability / rollback guarantee on non-in-place applyAction
    assert.equal(JSON.stringify(state), snapshotBefore);
    if (failed) continue;
    state = next;

    // Structural state validity
    assert.equal(validateArcaeaState(state).valid, true);

    // Unique positive integer checkInNo and PTT in [0, 14]
    const nos = state.qualifier.players.map((p) => p.checkInNo);
    assert.equal(new Set(nos).size, nos.length);
    for (const p of state.qualifier.players) {
      assert.ok(Number.isInteger(p.checkInNo) && p.checkInNo >= 1);
      assert.ok(p.ptt >= 0 && p.ptt <= 14);
    }

    // Completed-match monotonicity
    for (const m of state.tournament.matches) {
      if (completedWinners.has(m.id)) {
        assert.equal(m.status, 'completed');
        assert.equal(m.winnerId, completedWinners.get(m.id));
      } else if (m.status === 'completed') {
        completedWinners.set(m.id, m.winnerId);
      }
    }

    // Cache coherence proof: cached derived snapshot must equal fresh uncached snapshot
    const cachedDerived = computeDerivedSnapshot(state);
    const freshDerived = computeDerivedSnapshot(structuredClone(state));
    assert.deepEqual(cachedDerived, freshDerived);
    assert.equal(new Set(cachedDerived.finalStandings.map((x) => x.playerId)).size, cachedDerived.finalStandings.length);
  }
});
