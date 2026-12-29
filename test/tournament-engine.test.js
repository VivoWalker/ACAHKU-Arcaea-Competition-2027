import { finishPV } from './media-clock.js';
import test from 'node:test';
import { mayAct } from '../lib/staff-access.js';
import { ScoreRules } from '../lib/load-umd.js';
import assert from 'node:assert/strict';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import {
  applyAction,
  buildOperatorState,
  buildPublicState,
  computeQualifierTop8,
  computeScoreEntry,
  expireAbsences,
  getMatchDrawProfile,
  getQualifierLinkPlayGroups,
  rankQualifierRound,
  resolveQualifierPlan,
} from '../lib/tournament-engine.js';

function seedPlayers(state, count) {
  let s = state;
  for (let i = 1; i <= count; i++) {
    s = applyAction(s, {
      type: 'upsert-player',
      player: {
        id: `pl-${i}`,
        checkInNo: i,
        name: `Player_${String(i).padStart(2, '0')}`,
        group: i % 2 === 1 ? 'A' : 'B',
      },
    });
  }
  return s;
}

function seedBracket() {
  const state = seedPlayers(createDefaultArcaeaState(), 8);
  const seededTop8 = state.qualifier.players.map(({ id, checkInNo }) => ({ playerId: id, seed: checkInNo }));
  return applyAction(state, { type: 'lock-qualifier-top8', seededTop8, reason: 'Rehearsal seed order.' });
}

function prepareMatch(state, matchId) {
  const choose = (s, picks) => applyAction(s, { type: 'ban-pick-action', matchId, ...picks });
  const next = applyAction(state, { type: 'draw-match-pool', matchId, seed: 'test-pool' });
  const [first, second] = next.tournament.matches.find((m) => m.id === matchId).songSelection.drawnPool;
  return choose(next, matchId === 'GF' ? { audiencePick1: first, audiencePick2: second, audienceMethod: 'vote', hostPick: 'reserve-1' } :
    { p1Ban: null, p2Ban: null, p1Pick: first, p2Pick: second, revealHostPick: true });
}

test('computeScoreEntry implements exact Proposal formula and detects note sum mismatch', () => {
  const res = computeScoreEntry({ pure: 990, shinyPure: 980, far: 10, lost: 0 }, 1000);
  // floor(10,000,000 * (990 + 0.5*10) / 1000) + 980 = 9,950,000 + 980 = 9,950,980
  assert.equal(res.score, 9950980);
  assert.equal(res.grade.code, 'EX+');
  assert.equal(res.clearType.code, 'FR');
  assert.equal(res.noteCountWarning, false);

  const mismatch = computeScoreEntry({ pure: 900, shinyPure: 850, far: 10, lost: 0 }, 1000);
  assert.equal(mismatch.noteCountWarning, true);
});

test('Qualifier Plan A (<=20): Stage 1 Top 4 advance, Revival has zero carryover and fills Seeds #5-#8', () => {
  let state = seedPlayers(createDefaultArcaeaState(), 10);
  assert.equal(resolveQualifierPlan(state.qualifier), 'plan-a');

  // Verify LinkPlay groups (10 players -> 3, 3, 2, 2)
  const s1Groups = getQualifierLinkPlayGroups(state, 'stage1');
  assert.deepEqual(s1Groups.map((g) => g.players.length), [3, 3, 2, 2]);

  // Enter Stage 1 scores across 3 songs (pl-1..pl-10 descending scores)
  for (let i = 1; i <= 10; i++) {
    for (let slot = 0; slot < 3; slot++) {
      state = applyAction(state, {
        type: 'record-qualifier-score',
        playerId: `pl-${i}`,
        round: 'stage1',
        slot,
        manualScore: true,
        score: 9950000 - i * 10000,
      });
    }
  }

  const s1Rank = rankQualifierRound(state, 'stage1');
  assert.equal(s1Rank.rows.slice(0, 4).map((r) => r.playerId).join(','), 'pl-1,pl-2,pl-3,pl-4');
  assert.throws(() => applyAction(state, { type: 'set-qualifier-round', round: 'revival' }), /confirm stage 1/i);
  state = applyAction(state, { type: 'confirm-qualifier-stage1' });

  // Revival LinkPlay groups must automatically exclude Stage 1 Top 4 (6 remaining -> 3, 3)
  const revGroups = getQualifierLinkPlayGroups(state, 'revival');
  assert.equal(revGroups.length, 2);
  assert.deepEqual(revGroups.map((g) => g.players.length), [3, 3]);

  // Give pl-10 the highest scores in Revival (proving zero carryover from Stage 1!)
  for (let i = 5; i <= 10; i++) {
    const base = i === 10 ? 9990000 : (9900000 - i * 5000);
    for (let slot = 0; slot < 3; slot++) {
      state = applyAction(state, {
        type: 'record-qualifier-score',
        playerId: `pl-${i}`,
        round: 'revival',
        slot,
        manualScore: true,
        score: base,
      });
    }
  }

  const top8 = computeQualifierTop8(state);
  assert.equal(top8.seededTop8.length, 8);
  assert.deepEqual(top8.seededTop8.map((e) => e.playerId), [
    'pl-1', 'pl-2', 'pl-3', 'pl-4', 'pl-10', 'pl-5', 'pl-6', 'pl-7',
  ]);
  assert.equal(top8.seededTop8[4].seed, 5);
});

test('Plan A orders seed ties by display name and permits confirmation without a playoff', () => {
  let state = seedPlayers(createDefaultArcaeaState(), 10);
  const names = ['Zoe','alex','Adam','Ben','Dan','Charlie','Fox','Eve','Ivy','Hal'];
  state.qualifier.players.forEach((p,i) => {
    p.name = names[i];
    p.scores.stage1 = Array(3).fill(i < 4 ? 9800000 : 9500000);
    p.scores.revival = Array(3).fill(i < 8 ? 9900000 : 9200000);
  });
  const rank = rankQualifierRound(state, 'stage1');
  assert.deepEqual(rank.tiedPlayerIds, []);
  assert.deepEqual(rank.rows.slice(0,4).map(r=>r.name), ['Adam','alex','Ben','Zoe']);
  assert.throws(() => applyAction(state, {type:'add-qualifier-tiebreak',round:'stage1',
    songId:'tb-sacrosanct',playerIds:['pl-1','pl-2','pl-3','pl-4']}), /currently tied/);
  state = applyAction(state, {type:'confirm-qualifier-stage1'});
  assert.deepEqual(state.qualifier.stage1Qualified,['pl-3','pl-2','pl-4','pl-1']);
  assert.deepEqual(computeQualifierTop8(state).warnings,[]);
  state = applyAction(state, {type:'lock-qualifier-top8'});
  assert.deepEqual(state.qualifier.seededTop8.map(s=>s.playerId),
    ['pl-3','pl-2','pl-4','pl-1','pl-6','pl-5','pl-8','pl-7']);
});

test('only the full cutoff group plays off, even alongside another tie', () => {
  let state = seedPlayers(createDefaultArcaeaState(), 7);
  state.qualifier.players.forEach((p,i) => {
    p.scores.stage1 = Array(3).fill(i < 2 ? 9800000 : i < 6 ? 9600000 : 9100000);
  });
  const ids = ['pl-3','pl-4','pl-5','pl-6'];
  assert.deepEqual(rankQualifierRound(state,'stage1').tiedPlayerIds,ids);
  assert.throws(() => applyAction(state,{type:'confirm-qualifier-stage1'}),/tie affecting qualification/);
  state = applyAction(state,{type:'add-qualifier-tiebreak',round:'stage1',playerIds:ids,songId:'tb-sacrosanct'});
  state = applyAction(state,{type:'record-qualifier-tiebreak-score',tiebreakId:state.qualifier.tiebreaks[0].id,
    scores:{'pl-3':9900000,'pl-4':9500000,'pl-5':9500000,'pl-6':9200000},confirmed:true});
  const rank = rankQualifierRound(state,'stage1');
  assert.deepEqual(rank.tiedPlayerIds,['pl-4','pl-5']);
  const reveal = ScoreRules.buildStandingsStages({previous:rank.rows.map(r=>r.playerId),snapshot:rank});
  assert.deepEqual([...reveal.stages[0].tiedPlayerIds],rank.tiedPlayerIds);
});

test('Plan B alphabetizes within each group and keeps alternating seeds', () => {
  let state = seedPlayers(createDefaultArcaeaState(),22);
  state.qualifier.players.forEach((p,i) => {
    p.name = ['Zulu','Zed','Alice','Bob'][i] || p.name;
    p.scores[p.group === 'A' ? 'groupA' : 'groupB'] = Array(3).fill(i < 4 ? 9900000 : 9600000-i);
  });
  state = applyAction(state,{type:'lock-qualifier-top8'});
  assert.deepEqual(state.qualifier.seededTop8.map(s=>s.playerId),
    ['pl-3','pl-4','pl-1','pl-2','pl-5','pl-6','pl-7','pl-8']);
});

test('Qualifier cutoff tie detection and tiebreaker resolution', () => {
  let state = seedPlayers(createDefaultArcaeaState(), 6);
  // Make pl-4 and pl-5 tie at 4th place in Stage 1
  const scores = [9990000, 9980000, 9970000, 9950000, 9950000, 9900000];
  for (let i = 1; i <= 6; i++) {
    for (let slot = 0; slot < 3; slot++) {
      state = applyAction(state, {
        type: 'record-qualifier-score',
        playerId: `pl-${i}`,
        round: 'stage1',
        slot,
        manualScore: true,
        score: scores[i - 1],
      });
    }
  }

  const tiedRank = rankQualifierRound(state, 'stage1');
  assert.equal(tiedRank.hasCutoffTie, true);
  assert.deepEqual(tiedRank.tiedPlayerIds, ['pl-4', 'pl-5']);

  state = applyAction(state, { type: 'add-qualifier-tiebreak', round: 'stage1', songId: 'tb-sacrosanct', playerIds: ['pl-4', 'pl-5'] });
  const tbId = state.qualifier.tiebreaks[0].id;
  state = applyAction(state, {
    type: 'record-qualifier-tiebreak-score',
    tiebreakId: tbId,
    scores: { 'pl-4': 9910000, 'pl-5': 9960000 },
    confirmed: true,
  });

  const resolvedRank = rankQualifierRound(state, 'stage1');
  assert.equal(resolvedRank.hasCutoffTie, false);
  assert.equal(resolvedRank.rows[3].playerId, 'pl-5');
});

test('Qualifier Plan B (>20 players): splits Group A and Group B and advances top 4 from each', () => {
  let state = seedPlayers(createDefaultArcaeaState(), 22);
  assert.equal(resolveQualifierPlan(state.qualifier), 'plan-b');

  for (const p of state.qualifier.players) {
    const round = p.group === 'A' ? 'groupA' : 'groupB';
    const base = (p.group === 'A' ? 8890000 : 9980000) - p.checkInNo * 1000;
    for (let slot = 0; slot < 3; slot++) {
      state = applyAction(state, {
        type: 'record-qualifier-score',
        playerId: p.id,
        round,
        slot,
        manualScore: true,
        score: base,
      });
    }
  }

  const top8 = computeQualifierTop8(state);
  assert.equal(top8.plan, 'plan-b');
  assert.equal(top8.seededTop8.length, 8);
  assert.equal(top8.seededTop8.filter((x) => x.sourceRound === 'groupA').length, 4);
  assert.equal(top8.seededTop8.filter((x) => x.sourceRound === 'groupB').length, 4);
  assert.deepEqual(top8.seededTop8.map((e) => e.playerId), ['pl-1', 'pl-2', 'pl-3', 'pl-4', 'pl-5', 'pl-6', 'pl-7', 'pl-8']);

  // Auto-normalize activeRound in derived snapshot and on set-qualifier-plan
  assert.equal(buildOperatorState(state).derived.activeRound, 'groupA');
  state = applyAction(state, { type: 'set-qualifier-plan', plan: 'plan-a' });
  assert.equal(state.qualifier.activeRound, 'stage1');
  state = applyAction(state, { type: 'set-qualifier-plan', plan: 'plan-b' });
  assert.equal(state.qualifier.activeRound, 'groupA');
});

test('14-Match Double Elimination: dynamic seed re-pairing on upsets, tiebreaks, and GF podium', () => {
  let state = seedPlayers(createDefaultArcaeaState(), 8);
  for (let i = 1; i <= 8; i++) {
    for (let slot = 0; slot < 3; slot++) {
      state = applyAction(state, {
        type: 'record-qualifier-score',
        playerId: `pl-${i}`,
        round: 'stage1',
        slot,
        manualScore: true,
        score: 9990000 - i * 5000,
      });
    }
  }
  state = applyAction(state, { type: 'confirm-qualifier-stage1' });
  for (let i = 5; i <= 8; i++) {
    for (let slot = 0; slot < 3; slot++) {
      state = applyAction(state, {
        type: 'record-qualifier-score',
        playerId: `pl-${i}`,
        round: 'revival',
        slot,
        manualScore: true,
        score: 9960000 - i * 5000,
      });
    }
  }
  state = applyAction(state, { type: 'lock-qualifier-top8' });

  // Helper to record 3 songs for a match and complete it (p1Wins=true -> p1 gets higher score)
  const playMatch = (matchId, winnerSide) => {
    state = prepareMatch(state, matchId);
    const s1 = winnerSide === 'p1' ? 9980000 : 9950000;
    const s2 = winnerSide === 'p2' ? 9980000 : 9950000;
    for (let slot = 0; slot < 3; slot++) {
      state = applyAction(state, { type: 'record-match-score', matchId, slot, playerIndex: 0, manualScore: true, score: s1 });
      state = applyAction(state, { type: 'record-match-score', matchId, slot, playerIndex: 1, manualScore: true, score: s2 });
    }
    state = applyAction(state, { type: 'complete-match', matchId });
  };

  // R1 upsets: Seed 8 beats Seed 1 in W-R1-M1! Seeds 2, 3, 4 win others.
  // Winners: #2 (pl-2), #3 (pl-3), #4 (pl-4), #8 (pl-8)
  // Losers:  #1 (pl-1), #5 (pl-5), #6 (pl-6), #7 (pl-7)
  playMatch('W-R1-M1', 'p2'); // #8 beats #1
  playMatch('W-R1-M2', 'p1'); // #2 beats #7
  playMatch('W-R1-M3', 'p1'); // #3 beats #6
  playMatch('W-R1-M4', 'p1'); // #4 beats #5

  const byId = () => new Map(state.tournament.matches.map((m) => [m.id, m]));
  // Dynamic re-seeding in W-R2: highest vs lowest -> #2 vs #8, #3 vs #4!
  assert.deepEqual(byId().get('W-R2-M1').seeds, [2, 8]);
  assert.deepEqual(byId().get('W-R2-M2').seeds, [3, 4]);
  // Dynamic re-seeding in L-R1: #1 vs #7, #5 vs #6!
  assert.deepEqual(byId().get('L-R1-M1').seeds, [1, 7]);
  assert.deepEqual(byId().get('L-R1-M2').seeds, [5, 6]);

  // Complete W-R2 & L-R1
  playMatch('W-R2-M1', 'p1'); // #2 wins, #8 drops to losers
  playMatch('W-R2-M2', 'p2'); // #4 wins, #3 drops to losers
  playMatch('L-R1-M1', 'p1'); // #1 wins, #7 out (7th-8th)
  playMatch('L-R1-M2', 'p1'); // #5 wins, #6 out (7th-8th)

  // Dynamic re-seeding in L-R2 (pool: #1, #3, #5, #8 -> #1 vs #8, #3 vs #5)
  assert.deepEqual(byId().get('L-R2-M1').seeds, [1, 8]);
  assert.deepEqual(byId().get('L-R2-M2').seeds, [3, 5]);
  assert.deepEqual(byId().get('W-F').seeds, [2, 4]);

  // Complete W-F & L-R2
  playMatch('W-F', 'p1'); // #2 to GF, #4 to L-F
  playMatch('L-R2-M1', 'p1'); // #1 wins
  playMatch('L-R2-M2', 'p1'); // #3 wins
  assert.deepEqual(byId().get('L-R3').seeds, [1, 3]);

  // L-R3 -> L-F -> GF
  playMatch('L-R3', 'p1'); // #1 wins
  assert.deepEqual(byId().get('L-F').seeds, [1, 4]);
  playMatch('L-F', 'p1'); // #1 wins, #4 takes 3rd!
  assert.deepEqual(byId().get('GF').seeds, [1, 2]);

  // Test exact tie in GF -> must reject complete-match until tiebreak confirmed
  state = prepareMatch(state, 'GF');
  for (let slot = 0; slot < 3; slot++) {
    if (slot === 2) {
      state = applyAction(state, { type: 'take-cue', matchId: 'GF', scene: 'grand-final-announcement', songSlot: 2 });
      state = applyAction(state, { type: 'ban-pick-action', matchId: 'GF', revealHostPick: true });
    }
    state = applyAction(state, { type: 'record-match-score', matchId: 'GF', slot, playerIndex: 0, manualScore: true, score: 9975000 });
    state = applyAction(state, { type: 'record-match-score', matchId: 'GF', slot, playerIndex: 1, manualScore: true, score: 9975000 });
  }
  assert.throws(() => applyAction(state, { type: 'complete-match', matchId: 'GF' }), /tiebreak/i);

  state = applyAction(state, { type: 'add-match-tiebreak', matchId: 'GF', songId: 'tb-sacrosanct' });
  state = applyAction(state, {
    type: 'record-match-tiebreak-score',
    matchId: 'GF',
    entries: [{ score: 9980000, manualScore: true }, { score: 9990000, manualScore: true }],
    confirmed: true,
  });
  state = applyAction(state, { type: 'complete-match', matchId: 'GF' });

  const standings = buildPublicState(state).derived.finalStandings;
  assert.equal(standings[0].place, '1st');
  assert.equal(standings[0].playerId, 'pl-2');
  assert.equal(standings[1].place, '2nd');
  assert.equal(standings[1].playerId, 'pl-1');
  assert.equal(standings[2].place, '3rd');
  assert.equal(standings[2].playerId, 'pl-4');
});

test('8-song draw, Ban/Pick validation, and Host Secret 3rd Song public redaction', async () => {
  let state = seedBracket();
  state = applyAction(state, { type: 'ban-pick-action', matchId: 'W-R1-M1', hostPick: null });
  assert.throws(() => applyAction(state, { type: 'draw-match-pool', matchId: 'W-R1-M1' }), /designate the host song/i);
  state = applyAction(state, { type: 'ban-pick-action', matchId: 'W-R1-M1', hostPick: 'de-12' });
  state = applyAction(state, { type: 'draw-match-pool', matchId: 'W-R1-M1', seed: 'test-seed-1' });

  const pool = state.tournament.matches.find((m) => m.id === 'W-R1-M1').songSelection.drawnPool;
  assert.equal(pool.length, 8);
  assert.ok(!pool.includes('de-12'));

  // Ban two songs, pick banned song must throw
  state = applyAction(state, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Ban: pool[0], p2Ban: pool[1] });
  assert.throws(
    () => applyAction(state, { type: 'ban-pick-action', matchId: 'W-R1-M1', p1Pick: pool[0] }),
    /banned/i
  );

  // After P1 Pick only, hostPick & songs[2] remain hidden on public state
  state = applyAction(state, {
    type: 'ban-pick-action',
    matchId: 'W-R1-M1',
    p1Pick: pool[2],
    hostPick: 'de-12',
  });
  const pubBefore = buildPublicState(state);
  const pubMatchBefore = pubBefore.tournament.matches.find((m) => m.id === 'W-R1-M1');
  assert.equal(pubMatchBefore.hostPickStatus, 'designated-hidden');
  assert.equal(pubMatchBefore.songSelection.hostPick, null);
  assert.equal(pubMatchBefore.songs[2], null);
  assert.equal(pubMatchBefore.songs[0], pool[2]);

  // Explicit revealHostPick: false blocks play and scoring on all 3 slots
  const hidden = applyAction(state, {
    type: 'ban-pick-action',
    matchId: 'W-R1-M1',
    p2Pick: pool[3],
    revealHostPick: false,
  });
  const pubHidden = buildPublicState(hidden).tournament.matches.find((m) => m.id === 'W-R1-M1');
  assert.equal(pubHidden.hostPickStatus, 'designated-hidden');
  assert.equal(pubHidden.songs[2], null);
  assert.throws(() => applyAction(hidden, { type: 'set-scene', scene: 'double-elimination-waiting' }), /Reveal the host track/);
  assert.throws(() => applyAction(hidden, { type: 'set-scene', scene: 'double-elimination-match' }), /Reveal the host track/);
  for (const slot of [0, 1, 2]) {
    assert.throws(() => applyAction(hidden, { type: 'record-match-score', matchId: 'W-R1-M1', slot, playerIndex: 0, manualScore: true, score: 9900000 }), /Reveal the host track/);
  }

  state = applyAction(state, { type: 'set-scene', scene: 'song-selection' });
  // Without an upload, the explicit click starts the placeholder.
  state = applyAction(state, {
    type: 'ban-pick-action',
    matchId: 'W-R1-M1',
    p2Pick: pool[3],
  });
  assert.equal(buildPublicState(state).tournament.matches[0].songs[2], null);
  const until = state.tournament.matches[0].songSelection.p2PreviewUntil;
  state = applyAction(state, {type:'ban-pick-action',matchId:'W-R1-M1',revealHostPick:true}, {now:until});
  assert.equal(state.broadcast.mediaCue.path, '/assets/finale/host-choice-placeholder.webm');
  state = await finishPV(state);
  const pubAfter = buildPublicState(state);
  const pubMatchAfter = pubAfter.tournament.matches.find((m) => m.id === 'W-R1-M1');
  assert.equal(pubMatchAfter.hostPickStatus, 'revealed');
  assert.equal(pubMatchAfter.songSelection.hostPick, 'de-12');
  assert.equal(pubMatchAfter.songs[2], 'de-12');
});

test('a recorded Grand Final slot cannot be replaced, reordered or redrawn', () => {
  let state = seedBracket();
  const matchId = 'GF';
  // Isolate selection from the bracket routing covered by the full bracket test.
  state.tournament.matches.find((m) => m.id === matchId).players = ['pl-1', 'pl-2'];
  state = applyAction(state, { type: 'draw-match-pool', matchId, seed: 'final-pool' });
  const [a, b, c] = state.tournament.matches.find((m) => m.id === matchId).songSelection.drawnPool;
  const pick = (s, one, two) => applyAction(s, { type: 'ban-pick-action', matchId, audiencePick1: one, audiencePick2: two, audienceMethod: 'mc' });
  state = pick(state, a, b);
  state = applyAction(state, { type: 'record-match-score', matchId, slot: 0, playerIndex: 0, songId: a, score: 0 });
  assert.throws(() => pick(state, c, b), /track 1 already has a result/i);
  assert.throws(() => pick(state, b, a), /track 1 already has a result/i);
  assert.throws(() => applyAction(state, { type: 'draw-match-pool', matchId }), /redrawn after scores/i);
  assert.throws(() => applyAction(state, { type: 'record-match-score', matchId, songId: c, slot: 0, playerIndex: 0, score: 1 }), /song changed/i);
  state = pick(state, a, c);
  const gf = state.tournament.matches.find((m) => m.id === matchId);
  assert.deepEqual(gf.songs, [a, c, null]);
  assert.equal(gf.scores[0][0], 0);
});

test('random call order assigns balanced Plan B groups and locks the roster', () => {
  let state = seedPlayers(createDefaultArcaeaState(), 21);
  state = applyAction(state, { type: 'draw-qualifier-order', seed: 'registered field' });
  assert.equal(resolveQualifierPlan(state.qualifier), 'plan-b');
  assert.notEqual(state.qualifier.players[0].id, 'pl-1');
  assert.deepEqual(getQualifierLinkPlayGroups(state, 'groupA').map((group) => group.players.length), [3, 3, 3, 2]);
  assert.deepEqual(getQualifierLinkPlayGroups(state, 'groupB').map((group) => group.players.length), [3, 3, 2, 2]);
  const drawn = state.qualifier.players;
  assert.ok(drawn.every(p => p.id === 'pl-' + p.checkInNo));
  for (const [index, round] of ['groupA', 'groupB'].entries()) {
    const called = getQualifierLinkPlayGroups(state, round).flatMap(group => group.players);
    assert.deepEqual(called, drawn.filter((_, i) => i % 2 === index));
  }
  assert.throws(() => applyAction(state, { type: 'set-qualifier-group', groupIndex: 1 }), /earlier qualifier batches/i);
  assert.throws(() => applyAction(state, { type: 'draw-qualifier-order' }), /once/i);
});

test('staggered absence deadlines wait for the second competitor before awarding a walkover', () => {
  let state = seedBracket();
  const matchId = 'W-R1-M1';
  state = applyAction(state, { type: 'select-match', matchId });
  state = applyAction(state, { type: 'start-absence-wait', playerId: 'pl-1' }, { now: 1 });
  state = applyAction(state, { type: 'start-absence-wait', playerId: 'pl-8' }, { now: 100 });
  assert.equal(expireAbsences(state, 600000), false);
  assert.equal(expireAbsences(state, 600001), true);
  assert.equal(state.tournament.matches.find((m) => m.id === matchId).status, 'pending');
  const bothAbsent = structuredClone(state);
  assert.equal(expireAbsences(bothAbsent, 600100), true);
  assert.equal(bothAbsent.tournament.matches.find((m) => m.id === matchId).forfeitReason, 'vacant');
  state = applyAction(state, { type: 'mark-player-present', playerId: 'pl-8' }, { now: 600050 });
  const result = state.tournament.matches.find((m) => m.id === matchId);
  assert.equal(result.forfeitReason, 'walkover');
  assert.equal(result.winnerId, 'pl-8');
  assert.equal(result.loserId, null);
});

test('a four-person field with a withdrawal waits for an arbiter draw', () => {
  let state = seedBracket();
  for (let index = 1; index <= 4; index++) {
    state = applyAction(state, { type: 'set-match-forfeit', matchId: `W-R1-M${index}`, forfeitWinner: 'p1', reason: 'Rehearsal result.' });
  }
  state = applyAction(state, { type: 'set-player-dq', playerId: 'pl-1', dq: true, reason: 'Arbiter ruling.' });
  assert.deepEqual(state.tournament.vacancies.map(({ id }) => id), ['W-R2']);
  const [firstId, secondId] = ['W-R2-M1', 'W-R2-M2'];
  const match = (id) => state.tournament.matches.find((m) => m.id === id);
  assert.deepEqual(match(firstId).players, [null, null]);
  state = applyAction(state, { type: 'draw-vacancy-byes', fieldId: 'W-R2', seed: 'arbiter draw' });
  assert.equal(match(firstId).forfeitReason, 'bye');
  assert.ok(['pl-2', 'pl-3', 'pl-4'].includes(match(firstId).winnerId));
  assert.deepEqual([...match(secondId).players, match(firstId).winnerId].sort(), ['pl-2', 'pl-3', 'pl-4']);
  assert.ok(match(secondId).seeds[0] < match(secondId).seeds[1]);
});

test('match draft restricts bans to the draw and cues each confirmed chart once before reveal', () => {
  let state = applyAction(seedBracket(), { type: 'draw-match-pool', seed: 'draft' }, { now: 1000 });
  const selection = () => state.tournament.matches[0].songSelection;
  const choose = (payload, now) => applyAction(state, { type: 'ban-pick-action', payload }, { now });
  const [a, b, c, d] = selection().drawnPool;
  const outside = state.library.find(s => s.pool === 'de-pool' && !selection().drawnPool.includes(s.id));
  assert.equal(selection().drawStartedAt, 1000);
  assert.equal(selection().preview, null);
  state = applyAction(state, { type: 'skip-song-draw' });
  assert.equal(selection().drawStartedAt, undefined);
  assert.throws(() => choose({ p1Ban: outside.id }), /drawn/);
  assert.throws(() => choose({ p2Ban: b }), /P1 bans/);
  state = choose({ p1Ban: a }, 1200);
  assert.deepEqual(selection().preview, { ids: [a], startedAt: 1200 });
  assert.throws(() => choose({ p2Ban: a }), /already banned/);
  state = choose({ p2Ban: null }, 1300);
  assert.equal(selection().preview, null);
  assert.throws(() => choose({ p2Pick: d }), /P1 picks/);
  state = choose({ p1Pick: c }, 1400);
  assert.equal(buildPublicState(state).tournament.matches[0].songs[2], null);
  assert.throws(() => choose({ revealHostPick: true }), /all three/);
  state = applyAction(state, { type: 'set-scene', scene: 'song-selection' });
  state = choose({ p2Pick: d }, 1500);
  assert.ok(!selection().revealedAt);
  assert.deepEqual(selection().preview, { ids: [d], startedAt: 1500 });
  assert.equal(buildPublicState(state).tournament.matches[0].songs[2], null);
});

test('secret videos are private, bound to the chosen chart and cancellable before reveal', async () => {
  const matchId = 'W-R1-M1';
  let state = applyAction(seedBracket(), { type: 'draw-match-pool', matchId });
  const { drawnPool, hostPick } = state.tournament.matches[0].songSelection;
  const clip = { type: 'set-media', key: 'reveals', songId: hostPick, path: '/assets/finale/01.webm', duration: 4 };
  assert.throws(() => applyAction(state, { ...clip, path: '/assets/bgm/song.ogg' }), /correct type/);
  state = applyAction(state, clip);
  state = applyAction(state, { ...clip, songId: drawnPool[0], path: '/assets/finale/02.mp4' });
  state = applyAction(state, { type: 'set-scene', scene: 'song-selection' });
  assert.equal(buildPublicState(state).broadcast.media.reveals, undefined);
  state = applyAction(state, { type: 'ban-pick-action', matchId, p1Ban: null, p2Ban: null, p1Pick: drawnPool[0], p2Pick: drawnPool[1] }, { now: 5000 });
  assert.equal(state.broadcast.mediaCue, undefined);
  state = applyAction(state, {type:'ban-pick-action',matchId,revealHostPick:true}, {now:100000});
  const live = buildPublicState(state);
  assert.equal(live.tournament.matches[0].songs[2], null);
  assert.equal(live.broadcast.mediaCue.path, clip.path);
  assert.equal(live.broadcast.mediaCue.songId, undefined);
  assert.equal(live.tournament.matches[0].songSelection.preview, null);
  assert.throws(() => applyAction(state, { type: 'set-scene', scene: 'double-elimination-waiting' }), /Reveal the host track/);
  const cut = applyAction(state, { type: 'set-scene', scene: 'bracket' });
  assert.equal(cut.broadcast.mediaCue, undefined);
  assert.equal(buildPublicState(cut).tournament.matches[0].songs[2], null);
  state = applyAction(state, { ...clip, path: '' });
  assert.equal(state.broadcast.mediaCue.path, clip.path);
  const skip = { type: 'skip-reveal-video', matchId, startedAt: 101600 };
  assert.throws(() => applyAction(state, { ...skip, startedAt: 4000 }), /changed/);
  state = await finishPV(applyAction(state, skip, { now: 102000 }));
  assert.equal(state.broadcast.mediaCue, undefined);
  assert.equal(state.tournament.matches[0].songSelection.revealedAt, 102700);
  assert.equal(buildPublicState(state).tournament.matches[0].songs[2], hostPick);
});

test('check-in order accepts gaps and keeps the original numbers after a roster edit', () => {
  let state = createDefaultArcaeaState();
  for (const [name, checkInNo] of [['A', 42], ['B', 17], ['C', 34]]) {
    state = applyAction(state, { type: 'upsert-player', name, checkInNo });
  }
  state = applyAction(state, { type: 'replace-roster', names: ['C', 'B', 'A', 'D'] });
  state = applyAction(state, { type: 'draw-qualifier-order', useNumbers: true });
  const lineup = getQualifierLinkPlayGroups(state).flatMap(g => g.players);
  assert.deepEqual(lineup.map(p => [p.name, p.checkInNo]), [['D', 1], ['B', 17], ['C', 34], ['A', 42]]);
});

test('qualifier batches preserve call order without leaving a solo competitor', () => {
  const state = createDefaultArcaeaState();
  state.qualifier.plan = 'plan-a';
  for (let n = 1; n <= 64; n++) {
    state.qualifier.players.push({ id: String(n), checkInNo: n, scores: {} });
    if (n < 2) continue;
    for (const size of [2, 3]) {
      const next = applyAction(state, { type: 'set-qualifier-batch-size', size });
      const groups = getQualifierLinkPlayGroups(next);
      assert.deepEqual(groups.flatMap(g => g.players), state.qualifier.players);
      assert.ok(groups.every(g => [2, 3].includes(g.players.length)));
      assert.equal(groups.length, size === 2 ? Math.floor(n / 2) : Math.ceil(n / 3));
    }
  }
  assert.throws(() => applyAction(state, { type: 'set-qualifier-batch-size', size: 4 }), /two or three/);
  state.qualifier.drawnAt = 100;
  assert.throws(() => applyAction(state, { type: 'set-qualifier-batch-size', size: 2 }), /before drawing/);
});

test('standings hold, accelerate and ease to a permanent stop at the last row', () => {
  const position = (elapsed, count = 13) => ScoreRules.standingsScroll({ startedAt: 0 }, count, elapsed).offset;
  assert.equal(position(5000), 0);
  assert.ok(position(6000) > 0);
  assert.ok(position(6000) < position(9000) - position(8000));
  assert.equal(position(9000), 2.5);
  assert.ok(position(13000) - position(12000) < position(10000) - position(9000));
  assert.equal(position(13000), 5);
  assert.equal(position(60000), 5);
  assert.equal(position(60000, 8), 0);
  assert.equal(position(60000, 9), 1);
});

test('standings pause and resume at the same offset, with bounded manual steps and replay', () => {
  let s = seedPlayers(createDefaultArcaeaState(), 13);
  const cue = (scene) => { s = applyAction(s, { type: 'set-scene', scene }, { now: 1000 }); };
  const page = (command, now) => { s = applyAction(s, { type: 'standings-page', command }, { now }); };
  const position = now => ScoreRules.standingsScroll(buildPublicState(s).broadcast.standings, 13, now).offset;
  cue('qualifier-standings');
  const before = structuredClone(s.qualifier);
  page('pause', 10000);
  assert.equal(position(44000), 2.5);
  page('play', 45000);
  assert.equal(position(45000), 2.5);
  assert.equal(position(49000), 5);
  page('next', 50000);
  assert.equal(position(51000), 5);
  page('previous', 52000);
  assert.ok(Math.abs(position(53000) - 1) < 1e-8);
  page('restart', 54000);
  assert.equal(position(58000), 0);
  assert.deepEqual(s.qualifier, before);
  assert.throws(() => page('invalid', 59000), /Unknown standings/);
  cue('qualifier-match');
  assert.equal(s.broadcast.standings, undefined);
  assert.throws(() => page('next', 60000), /Show qualifier standings/);
});

test('reduced standings preserve the displayed page, step delay and partial last page', () => {
  let s = seedPlayers(createDefaultArcaeaState(), 13);
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-standings' }, { now: 1000 });
  const page = (command, now) => { s = applyAction(s, { type: 'standings-page', command }, { now }); };
  const position = now => ScoreRules.standingsReducedOffset(
    ScoreRules.standingsScroll(buildPublicState(s).broadcast.standings, 13, now));
  assert.equal(position(7000), 4);
  page('pause', 7000);
  assert.equal(position(20000), 4);
  page('play', 20000);
  assert.equal(position(22999), 4);
  assert.equal(position(23000), 5);
  page('previous', 23500);
  assert.equal(position(24000), 1);
  page('previous', 25000);
  assert.equal(position(26000), 0);
  page('next', 27000);
  assert.equal(position(28000), 4);
  // Boards saved before reducedPage was introduced only carry the smooth clock.
  const { elapsed } = s.broadcast.standings;
  const legacy = ScoreRules.standingsScroll({ elapsed, startedAt: null }, 13, 28000);
  assert.equal(ScoreRules.standingsReducedOffset(legacy), 4);
  page('play', 29000);
  assert.equal(position(32999), 4);
  assert.equal(position(33000), 5);
  page('restart', 34000);
  assert.equal(position(34000), 0);
  assert.equal(position(39000), 4);
});

test('standings-page rejects commands during active reveal and enforces expectedRevision', () => {
  let s = seedPlayers(createDefaultArcaeaState(), 12);
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  for (const grp of getQualifierLinkPlayGroups(s)) {
    s = applyAction(s, { type: 'set-qualifier-group', groupIndex: grp.groupIndex, songSlot: 2 });
    for (const p of grp.players) {
      for (let slot = 0; slot < 3; slot++) {
        s = applyAction(s, { type: 'record-qualifier-score', playerId: p.id, slot, score: 9900000 + p.checkInNo });
      }
    }
  }
  s = applyAction(s, { type: 'set-qualifier-group', groupIndex: 0, songSlot: 2 });
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-standings', standingsView: 'reveal' }, { now: 1000 });
  const board = buildPublicState(s).broadcast.standings;
  assert.ok(board.reveal);
  assert.ok(board.startedAt > 1000);
  assert.throws(
    () => applyAction(s, { type: 'standings-page', command: 'pause' }, { now: board.startedAt - 1 }),
    /batch reveal/
  );
  const pausedAfterReveal = applyAction(s, { type: 'standings-page', command: 'pause', expectedRevision: s.revision }, { now: board.startedAt });
  assert.equal(pausedAfterReveal.broadcast.standings.startedAt, null);
  pausedAfterReveal.revision = s.revision + 1;
  assert.throws(
    () => applyAction(pausedAfterReveal, { type: 'standings-page', command: 'play', expectedRevision: s.revision }),
    /changed/
  );
  const skipped = applyAction(s, { type: 'set-scene', scene: 'qualifier-standings', standingsView: 'skip' }, { now: 2000 });
  const nextPage = applyAction(skipped, { type: 'standings-page', command: 'next', expectedRevision: skipped.revision }, { now: 2100 });
  assert.equal(nextPage.broadcast.standings.startedAt, null);
  assert.ok(ScoreRules.standingsScroll(nextPage.broadcast.standings, 12, 2100).offset > 0);
});

test('double elimination 5-tier stratified draw enforces quotas, reserves Aegleseeker for L-R3 host, and preserves GF pool', () => {
  const base = seedBracket();
  // Simulate a legacy save where de-37 is still marked eligible: true
  base.library.find((s) => s.id === 'de-37').eligible = true;
  assert.equal(base.tournament.matches.find((m) => m.id === 'L-R3').songSelection.hostPick, 'host-11');

  const bucketCounts = (state, ids) => {
    const counts = { '10': 0, '10+': 0, '11': 0 };
    for (const id of ids) {
      counts[ScoreRules.difficultyBucket(state.library.find((s) => s.id === id))]++;
    }
    return counts;
  };

  const deMatches = base.tournament.matches.filter((m) => !m.isGrandFinal);
  assert.equal(deMatches.length, 13);
  const pentimentAppeared = new Set();
  const displayOrders = new Set();

  for (const seed of ['strat-a', 'strat-b', 'strat-c', 'strat-d', 'strat-e']) {
    for (const m of deMatches) {
      const drawn = applyAction(base, { type: 'draw-match-pool', matchId: m.id, seed });
      const ids = drawn.tournament.matches.find((row) => row.id === m.id).songSelection.drawnPool;
      assert.equal(new Set(ids).size, 8);
      assert.ok(!ids.includes('de-37'), `${m.id} drew de-37`);
      assert.ok(!ids.some((id) => {
        const song = drawn.library.find((s) => s.id === id);
        return song.title === 'Aegleseeker' && song.difficulty === 'FTR';
      }));
      assert.deepEqual(bucketCounts(drawn, ids), getMatchDrawProfile(m.id).quotas, `${m.id} (${seed})`);
      if (ids.includes('de-13')) pentimentAppeared.add(m.id);
      if (m.id === 'W-R1-M1') {
        displayOrders.add(ids.map((id) => ScoreRules.difficultyBucket(drawn.library.find((s) => s.id === id))).join(','));
      }
    }
  }
  assert.ok(pentimentAppeared.size > 0, 'Pentiment FTR 10 (de-13) should remain drawable in early tiers');
  assert.ok(displayOrders.size > 1 && [...displayOrders].some((sig) => !/^10,10,10,10,10,10\+,10\+,10\+$/.test(sig)),
    'drawn cards should stay in shuffled display order rather than sorted by bucket');

  // GF still draws all 8 gf-pool entries unchanged (including Aether Crest: Astral & Pentiment)
  const gfDrawn = applyAction(base, { type: 'draw-match-pool', matchId: 'GF', seed: 'gf-keep' });
  const gfIds = gfDrawn.tournament.matches.find((m) => m.id === 'GF').songSelection.drawnPool;
  assert.equal(gfIds.length, 8);
  assert.ok(gfIds.includes('gf-2') && gfIds.includes('gf-3'));
});

test('stratified draw avoids previously played charts across matches and falls back gracefully on reduced pools', () => {
  let state = seedBracket();
  // Mark 10 of the 15 eligible 11s as already played in W-R1-M1..M4 and L-R1-M1
  const elevens = state.library.filter((s) => s.pool === 'de-pool' && s.eligible !== false && ScoreRules.difficultyBucket(s) === '11');
  assert.equal(elevens.length, 15);
  const playedElevens = new Set(elevens.slice(0, 10).map((s) => s.id));
  const freshElevens = new Set(elevens.slice(10).map((s) => s.id));
  let idx = 0;
  for (const id of ['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'L-R1-M1']) {
    const m = state.tournament.matches.find((row) => row.id === id);
    m.songs = [elevens[idx].id, elevens[idx + 1].id, m.songs[2]];
    idx += 2;
  }

  // W-F needs 5 level-11 charts and exactly 5 remain unplayed -> must pick all 5 fresh ones!
  const wfDrawn = applyAction(state, { type: 'draw-match-pool', matchId: 'W-F', seed: 'avoid-played' });
  const wfIds = wfDrawn.tournament.matches.find((row) => row.id === 'W-F').songSelection.drawnPool;
  const wfElevens = wfIds.filter((id) => ScoreRules.difficultyBucket(wfDrawn.library.find((s) => s.id === id)) === '11');
  assert.equal(wfElevens.length, 5);
  assert.ok(wfElevens.every((id) => freshElevens.has(id)), 'W-F should prioritize the 5 unplayed level-11 charts');

  // Consume one more fresh 11 in L-R2-M1 so only 4 remain -> W-F must smoothly reuse 1 played 11
  state.tournament.matches.find((row) => row.id === 'L-R2-M1').songs[0] = elevens[10].id;
  const wfReuse = applyAction(state, { type: 'draw-match-pool', matchId: 'W-F', seed: 'reuse-played' });
  const wfReuseIds = wfReuse.tournament.matches.find((row) => row.id === 'W-F').songSelection.drawnPool;
  const wfReuseElevens = wfReuseIds.filter((id) => ScoreRules.difficultyBucket(wfReuse.library.find((s) => s.id === id)) === '11');
  assert.equal(wfReuseElevens.length, 5);
  assert.equal(wfReuseElevens.filter((id) => playedElevens.has(id) || id === elevens[10].id).length, 1);

  // Graceful fallback on reduced 8-song all-10 pool for Tier 5 (W-F)
  const smallState = seedBracket();
  const tens = smallState.library.filter((s) => s.pool === 'de-pool' && s.eligible !== false && ScoreRules.difficultyBucket(s) === '10');
  const keepIds = new Set(tens.slice(0, 8).map((s) => s.id));
  for (const song of smallState.library) {
    if (song.pool === 'de-pool') song.eligible = keepIds.has(song.id);
  }
  const fallbackDrawn = applyAction(smallState, { type: 'draw-match-pool', matchId: 'W-F', seed: 'fallback-8' });
  const fbIds = fallbackDrawn.tournament.matches.find((row) => row.id === 'W-F').songSelection.drawnPool;
  assert.equal(new Set(fbIds).size, 8);
  assert.ok(fbIds.every((id) => keepIds.has(id)));

  // Only 7 eligible songs left -> still throws
  smallState.library.find((s) => s.id === tens[0].id).eligible = false;
  assert.throws(() => applyAction(smallState, { type: 'draw-match-pool', matchId: 'W-F', seed: 'fallback-7' }), /eight different/);
});

test('control can swap or rotate check-in numbers without moving player data', () => {
  const state = seedPlayers(createDefaultArcaeaState(), 3);
  const players = state.qualifier.players;
  const assign = numbers => ({
    type: 'set-check-in-numbers', expectedRevision: state.revision,
    entries: numbers.map((checkInNo, i) => ({ playerId: players[i].id, checkInNo })).reverse(),
  });
  for (const numbers of [[2, 1, 3], [2, 3, 1], [8, 2, 105]]) {
    const action = assign(numbers);
    assert.ok(mayAct(state, 'control', action));
    for (const role of ['host', 'scorekeeper']) assert.equal(mayAct(state, role, action), false);
    const next = applyAction(state, action);
    assert.deepEqual(next.qualifier.players, players.map((p, i) => ({ ...p, checkInNo: numbers[i] })));
  }
  for (const invalid of [1, 0, -1, 1.5, '4', null, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => applyAction(state, assign([1, 2, invalid])), /positive whole/);
  }
  const action = assign([2, 1, 3]);
  assert.throws(() => applyAction(state, assign([2, 1])), /full roster/);
  for (const id of ['unknown', players[0].id]) {
    const bad = structuredClone(action);
    bad.entries[0].playerId = id;
    assert.throws(() => applyAction(state, bad), /player list/);
  }
  assert.throws(() => applyAction(state, { ...action, expectedRevision: undefined }), /full roster/);
  assert.throws(() => applyAction(state, { ...action, expectedRevision: state.revision + 1 }), /changed/);
  assert.deepEqual(players.map(p => p.checkInNo), [1, 2, 3]);
  state.qualifier.drawnAt = 1;
  assert.throws(() => applyAction(state, action), /locked/);
});
