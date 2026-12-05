import { randomUUID } from 'node:crypto';
import { ScoreRules } from './load-umd.js';
import {
  SCENES,
  MATCH_DEFINITIONS,
  createDefaultArcaeaState,
  createRehearsalDemoState,
  createEmptyMatch,
  toArcaeaOverlayPayload,
  validateArcaeaState,
} from './arcaea-tournament-schema.js';

const VALID_SCENE_IDS = new Set(SCENES.map((s) => s.id));
const VALID_THEMES = new Set(['light', 'conflict', 'beyond']);
const VALID_TRANSITIONS = new Set(['shutter', 'crystal-beam', 'cut']);
const VALID_ROUNDS = new Set(['stage1', 'revival', 'groupA', 'groupB']);
const VALID_POOLS = new Set(['qualifier-s1', 'qualifier-s2', 'de-pool', 'gf-pool', 'tiebreak']);

function hashSeed(input) {
  const str = String(input ?? Date.now());
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed) {
  let state = hashSeed(seed) || 1;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithSeed(items, seed) {
  const arr = [...items];
  const rng = createRng(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function computeScoreEntry(input, totalNotes) {
  const data = input && typeof input === 'object' ? input : {};
  const notes = Number.isSafeInteger(Number(totalNotes)) && Number(totalNotes) > 0
    ? Number(totalNotes)
    : Number(data.totalNotes) || 0;

  const hasJudgements =
    data.pure !== undefined ||
    data.shinyPure !== undefined ||
    data.shiny !== undefined ||
    data.far !== undefined ||
    data.earlyFar !== undefined ||
    data.lateFar !== undefined ||
    data.lost !== undefined;

  const judgements = ScoreRules.normaliseJudgements(data);
  const opts = {
    hardMode: Boolean(data.hardMode),
    easyMode: Boolean(data.easyMode),
    gaugeFailed: Boolean(data.gaugeFailed),
  };

  let score;
  if (data.manualScore === true && data.score !== undefined && data.score !== null && data.score !== '') {
    score = Number(data.score);
  } else if (!hasJudgements && data.score !== undefined && data.score !== null && data.score !== '') {
    score = Number(data.score);
  } else {
    if (notes <= 0) {
      throw new Error('totalNotes must be a positive integer to compute score from judgements.');
    }
    score = ScoreRules.computeScoreFromJudgements(judgements, notes);
  }

  const maxPureCap = notes > 0 ? notes : undefined;
  if (!Number.isSafeInteger(score) || !ScoreRules.validScore(score, maxPureCap)) {
    throw new Error(`Invalid Arcaea score (${score}) for chart totalNotes=${notes || 'unknown'}.`);
  }

  const judgementSum = ScoreRules.sumJudgements(judgements);
  const noteCountWarning = hasJudgements && notes > 0 && judgementSum !== notes;
  const grade = ScoreRules.computeGrade(score);
  const clearType = ScoreRules.computeClearType(judgements, opts);

  return {
    score,
    judgements: {
      ...judgements,
      totalNotes: notes || null,
      score,
      ...opts,
    },
    grade,
    clearType,
    noteCountWarning,
    judgementSum,
  };
}

export function resolveQualifierPlan(qualifier) {
  const q = qualifier || {};
  if (q.plan === 'plan-a') return 'plan-a';
  if (q.plan === 'plan-b') return 'plan-b';
  const count = Array.isArray(q.players) ? q.players.length : 0;
  return count <= 20 ? 'plan-a' : 'plan-b';
}

function sumPlayerRound(player, round) {
  const arr = Array.isArray(player?.scores?.[round]) ? player.scores[round] : [null, null, null];
  let total = 0;
  let songsPlayed = 0;
  for (let i = 0; i < 3; i++) {
    const val = arr[i];
    if (val !== null && val !== undefined && Number.isFinite(Number(val))) {
      total += Number(val);
      songsPlayed += 1;
    }
  }
  return { total, songsPlayed, scores: [arr[0] ?? null, arr[1] ?? null, arr[2] ?? null] };
}

function getStage1Top4Ids(state) {
  const s1 = rankQualifierRound(state, 'stage1', { skipRevivalExclusion: true });
  return s1.rows
    .filter((r) => !r.dq && r.songsPlayed > 0)
    .slice(0, 4)
    .map((r) => r.playerId);
}

export function getQualifierLinkPlayGroups(state, roundOverride) {
  const q = state?.qualifier || {};
  const plan = resolveQualifierPlan(q);
  const round = VALID_ROUNDS.has(roundOverride) ? roundOverride : (q.activeRound || 'stage1');
  let players = [...(q.players || [])];

  if (plan === 'plan-a' && round === 'revival') {
    const stage1Adv = new Set(getStage1Top4Ids(state));
    players = players.filter((p) => !stage1Adv.has(p.id));
  } else if (plan === 'plan-b' && (round === 'groupA' || round === 'groupB')) {
    const targetGroup = round === 'groupA' ? 'A' : 'B';
    players = players.filter((p) => (p.group || 'A') === targetGroup);
  }

  players.sort((a, b) => (a.checkInNo ?? 9999) - (b.checkInNo ?? 9999) || String(a.id).localeCompare(String(b.id)));

  const groups = [];
  for (let i = 0; i < players.length; i += 4) {
    groups.push({
      groupIndex: groups.length,
      label: `Group ${groups.length + 1}`,
      players: players.slice(i, i + 4),
    });
  }
  return groups;
}

export function rankQualifierRound(state, round = 'stage1', opts = {}) {
  const q = state?.qualifier || {};
  const plan = resolveQualifierPlan(q);
  const activeRound = VALID_ROUNDS.has(round) ? round : 'stage1';
  let players = [...(q.players || [])];

  let excludedIds = new Set();
  if (!opts.skipRevivalExclusion && plan === 'plan-a' && activeRound === 'revival') {
    excludedIds = new Set(getStage1Top4Ids(state));
    players = players.filter((p) => !excludedIds.has(p.id));
  } else if (plan === 'plan-b' && (activeRound === 'groupA' || activeRound === 'groupB')) {
    const targetGroup = activeRound === 'groupA' ? 'A' : 'B';
    players = players.filter((p) => (p.group || 'A') === targetGroup);
  }

  const confirmedTbs = (q.tiebreaks || []).filter((tb) => tb && tb.round === activeRound && tb.confirmed);
  const tbScoresMap = new Map();
  for (const tb of confirmedTbs) {
    if (tb.scores && typeof tb.scores === 'object') {
      for (const [pid, sc] of Object.entries(tb.scores)) {
        if (sc !== null && sc !== undefined && Number.isFinite(Number(sc))) {
          tbScoresMap.set(pid, (tbScoresMap.get(pid) || 0) + Number(sc));
        }
      }
    }
  }

  const rows = players.map((p) => {
    const summary = sumPlayerRound(p, activeRound);
    const tbScore = tbScoresMap.has(p.id) ? tbScoresMap.get(p.id) : null;
    return {
      playerId: p.id,
      checkInNo: p.checkInNo ?? 9999,
      name: p.name,
      uid: p.uid || '',
      ptt: p.ptt ?? 12.0,
      partner: p.partner || 'Hikari',
      portrait: p.portrait || '/assets/placeholders/partner-light.svg',
      group: p.group || 'A',
      dq: Boolean(p.dq),
      scores: summary.scores,
      songsPlayed: summary.songsPlayed,
      total: summary.total,
      tiebreakScore: tbScore,
    };
  });

  rows.sort((a, b) => {
    if (a.dq !== b.dq) return a.dq ? 1 : -1;
    if (b.total !== a.total) return b.total - a.total;
    const tbA = a.tiebreakScore ?? -1;
    const tbB = b.tiebreakScore ?? -1;
    if (tbB !== tbA) return tbB - tbA;
    return a.checkInNo - b.checkInNo;
  });

  rows.forEach((r, idx) => {
    r.rank = idx + 1;
    r.advances = !r.dq && r.songsPlayed > 0 && idx < 4;
  });

  // Check cutoff tie at 4th vs 5th place
  let hasCutoffTie = false;
  let tiedPlayerIds = [];
  if (rows.length >= 5) {
    const r4 = rows[3];
    const r5 = rows[4];
    if (!r4.dq && !r5.dq && r4.songsPlayed > 0 && r4.total === r5.total) {
      const tb4 = r4.tiebreakScore;
      const tb5 = r5.tiebreakScore;
      if (tb4 === tb5) {
        hasCutoffTie = true;
        tiedPlayerIds = rows
          .filter((r) => !r.dq && r.songsPlayed > 0 && r.total === r4.total && r.tiebreakScore === tb4)
          .map((r) => r.playerId);
      }
    }
  }

  return {
    round: activeRound,
    plan,
    rows,
    cutoffIndex: 4,
    hasCutoffTie,
    tiedPlayerIds,
  };
}

export function computeQualifierTop8(state) {
  const plan = resolveQualifierPlan(state?.qualifier);
  const stage1Rank = rankQualifierRound(state, 'stage1', { skipRevivalExclusion: true });
  const revivalRank = rankQualifierRound(state, 'revival');
  const groupARank = rankQualifierRound(state, 'groupA');
  const groupBRank = rankQualifierRound(state, 'groupB');
  const warnings = [];
  let seededTop8 = [];

  if (plan === 'plan-a') {
    const top4S1 = stage1Rank.rows.filter((r) => !r.dq && r.songsPlayed > 0).slice(0, 4);
    const top4Rev = revivalRank.rows.filter((r) => !r.dq && r.songsPlayed > 0).slice(0, 4);
    if (stage1Rank.hasCutoffTie) warnings.push('Stage 1 4th-place cutoff tie requires tiebreaker.');
    if (revivalRank.hasCutoffTie) warnings.push('Revival 4th-place (8th overall) cutoff tie requires tiebreaker.');
    seededTop8 = [...top4S1, ...top4Rev].map((r, idx) => ({
      playerId: r.playerId,
      seed: idx + 1,
      sourceRound: idx < top4S1.length ? 'stage1' : 'revival',
      total: r.total,
    }));
  } else {
    const top4A = groupARank.rows.filter((r) => !r.dq && r.songsPlayed > 0).slice(0, 4);
    const top4B = groupBRank.rows.filter((r) => !r.dq && r.songsPlayed > 0).slice(0, 4);
    if (groupARank.hasCutoffTie) warnings.push('Group A 4th-place cutoff tie requires tiebreaker.');
    if (groupBRank.hasCutoffTie) warnings.push('Group B 4th-place cutoff tie requires tiebreaker.');
    const combined = [
      ...top4A.map((r, i) => ({ ...r, groupRank: i + 1, sourceRound: 'groupA' })),
      ...top4B.map((r, i) => ({ ...r, groupRank: i + 1, sourceRound: 'groupB' })),
    ].sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      if (a.groupRank !== b.groupRank) return a.groupRank - b.groupRank;
      return a.checkInNo - b.checkInNo;
    });
    seededTop8 = combined.map((r, idx) => ({
      playerId: r.playerId,
      seed: idx + 1,
      sourceRound: r.sourceRound,
      total: r.total,
    }));
  }

  return {
    plan,
    seededTop8,
    stage1Rank,
    revivalRank,
    groupARank,
    groupBRank,
    warnings,
  };
}

export function pairBySeed(entries) {
  const valid = entries
    .filter((e) => e && e.playerId)
    .sort((a, b) => (a.seed ?? 99) - (b.seed ?? 99));
  const pairs = [];
  let lo = 0;
  let hi = valid.length - 1;
  while (lo < hi) {
    pairs.push([valid[lo], valid[hi]]);
    lo += 1;
    hi -= 1;
  }
  if (lo === hi) {
    pairs.push([valid[lo], { playerId: null, seed: null }]);
  }
  return pairs;
}

export function evaluateMatchOutcome(match) {
  if (!match) {
    return { complete: false, winner: null, winnerId: null, loserId: null, p1Total: 0, p2Total: 0, reason: 'missing' };
  }
  const [p1Id, p2Id] = match.players || [null, null];
  const s1 = match.scores?.[0] || [null, null, null];
  const s2 = match.scores?.[1] || [null, null, null];
  const p1Total = s1.reduce((acc, v) => acc + (v !== null && v !== undefined ? Number(v) : 0), 0);
  const p2Total = s2.reduce((acc, v) => acc + (v !== null && v !== undefined ? Number(v) : 0), 0);

  if (match.forfeitWinner === 'p1' || match.forfeitWinner === 'p2') {
    const w = match.forfeitWinner;
    return {
      complete: true,
      winner: w,
      winnerId: w === 'p1' ? p1Id : p2Id,
      loserId: w === 'p1' ? p2Id : p1Id,
      p1Total,
      p2Total,
      tiebreakRequired: false,
      reason: match.forfeitReason || 'forfeit',
    };
  }

  if (!p1Id && !p2Id) {
    return { complete: false, winner: null, winnerId: null, loserId: null, p1Total, p2Total, tiebreakRequired: false, reason: 'unassigned' };
  }

  const slotsPlayed = [0, 1, 2].filter(
    (i) => s1[i] !== null && s1[i] !== undefined && s2[i] !== null && s2[i] !== undefined
  ).length;

  if (slotsPlayed < 3) {
    return {
      complete: false,
      winner: null,
      winnerId: null,
      loserId: null,
      p1Total,
      p2Total,
      slotsPlayed,
      tiebreakRequired: false,
      reason: 'incomplete',
    };
  }

  if (p1Total !== p2Total) {
    const w = p1Total > p2Total ? 'p1' : 'p2';
    return {
      complete: true,
      winner: w,
      winnerId: w === 'p1' ? p1Id : p2Id,
      loserId: w === 'p1' ? p2Id : p1Id,
      p1Total,
      p2Total,
      slotsPlayed,
      tiebreakRequired: false,
      reason: 'cumulative-score',
    };
  }

  for (const tb of match.tiebreaks || []) {
    if (!tb || !tb.confirmed || !Array.isArray(tb.scores)) continue;
    const ts1 = tb.scores[0];
    const ts2 = tb.scores[1];
    if (ts1 === null || ts1 === undefined || ts2 === null || ts2 === undefined) continue;
    if (Number(ts1) !== Number(ts2)) {
      const w = Number(ts1) > Number(ts2) ? 'p1' : 'p2';
      return {
        complete: true,
        winner: w,
        winnerId: w === 'p1' ? p1Id : p2Id,
        loserId: w === 'p1' ? p2Id : p1Id,
        p1Total,
        p2Total,
        slotsPlayed,
        tiebreakRequired: false,
        reason: 'tiebreak',
      };
    }
  }

  return {
    complete: false,
    winner: null,
    winnerId: null,
    loserId: null,
    p1Total,
    p2Total,
    slotsPlayed,
    tiebreakRequired: true,
    reason: 'tiebreak-required',
  };
}

function matchHasActivity(match) {
  if (!match) return false;
  if (match.status === 'completed' || match.status === 'in-progress') return true;
  const s1 = match.scores?.[0] || [];
  const s2 = match.scores?.[1] || [];
  return s1.some((v) => v !== null && v !== undefined) || s2.some((v) => v !== null && v !== undefined);
}

function assignPairToMatch(match, pair, seedMap) {
  if (!match || !pair || matchHasActivity(match)) return;
  const e1 = pair[0] || { playerId: null, seed: null };
  const e2 = pair[1] || { playerId: null, seed: null };
  match.players = [e1.playerId || null, e2.playerId || null];
  match.seeds = [
    e1.playerId ? (e1.seed ?? seedMap.get(e1.playerId) ?? null) : null,
    e2.playerId ? (e2.seed ?? seedMap.get(e2.playerId) ?? null) : null,
  ];
}

export function advanceDoubleEliminationBracket(state) {
  const matches = state?.tournament?.matches || [];
  const byId = new Map(matches.map((m) => [m.id, m]));
  const seedMap = new Map((state?.qualifier?.seededTop8 || []).map((e) => [e.playerId, e.seed]));

  const entryOfWinner = (m) => (m && m.winnerId ? { playerId: m.winnerId, seed: seedMap.get(m.winnerId) ?? m.seeds?.[m.winner === 'p1' ? 0 : 1] ?? 99 } : null);
  const entryOfLoser = (m) => (m && m.loserId ? { playerId: m.loserId, seed: seedMap.get(m.loserId) ?? m.seeds?.[m.winner === 'p1' ? 1 : 0] ?? 99 } : null);

  // R1 -> W-R2 & L-R1
  const r1Ids = ['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4'];
  const r1Matches = r1Ids.map((id) => byId.get(id));
  if (r1Matches.every((m) => m && m.status === 'completed' && m.winnerId)) {
    const wPairs = pairBySeed(r1Matches.map(entryOfWinner));
    assignPairToMatch(byId.get('W-R2-M1'), wPairs[0], seedMap);
    assignPairToMatch(byId.get('W-R2-M2'), wPairs[1], seedMap);

    const lPairs = pairBySeed(r1Matches.map(entryOfLoser).filter(Boolean));
    assignPairToMatch(byId.get('L-R1-M1'), lPairs[0], seedMap);
    assignPairToMatch(byId.get('L-R1-M2'), lPairs[1], seedMap);
  }

  // W-R2 -> W-F
  const wr2 = [byId.get('W-R2-M1'), byId.get('W-R2-M2')];
  if (wr2.every((m) => m && m.status === 'completed' && m.winnerId)) {
    const wfPairs = pairBySeed(wr2.map(entryOfWinner));
    assignPairToMatch(byId.get('W-F'), wfPairs[0], seedMap);
  }

  // L-R1 winners + W-R2 losers -> L-R2 (dynamic seed re-pairing of 4 competitors)
  const lr1 = [byId.get('L-R1-M1'), byId.get('L-R1-M2')];
  if (
    wr2.every((m) => m && m.status === 'completed' && m.winnerId) &&
    lr1.every((m) => m && m.status === 'completed' && m.winnerId)
  ) {
    const pool4 = [
      ...lr1.map(entryOfWinner),
      ...wr2.map(entryOfLoser),
    ].filter(Boolean);
    const lr2Pairs = pairBySeed(pool4);
    assignPairToMatch(byId.get('L-R2-M1'), lr2Pairs[0], seedMap);
    assignPairToMatch(byId.get('L-R2-M2'), lr2Pairs[1], seedMap);
  }

  // L-R2 -> L-R3
  const lr2 = [byId.get('L-R2-M1'), byId.get('L-R2-M2')];
  if (lr2.every((m) => m && m.status === 'completed' && m.winnerId)) {
    const lr3Pairs = pairBySeed(lr2.map(entryOfWinner));
    assignPairToMatch(byId.get('L-R3'), lr3Pairs[0], seedMap);
  }

  // L-R3 winner + W-F loser -> L-F
  const lr3 = byId.get('L-R3');
  const wf = byId.get('W-F');
  if (lr3?.status === 'completed' && lr3.winnerId && wf?.status === 'completed' && wf.loserId) {
    const lfPairs = pairBySeed([entryOfWinner(lr3), entryOfLoser(wf)]);
    assignPairToMatch(byId.get('L-F'), lfPairs[0], seedMap);
  }

  // W-F winner + L-F winner -> GF
  const lf = byId.get('L-F');
  if (wf?.status === 'completed' && wf.winnerId && lf?.status === 'completed' && lf.winnerId) {
    const gfPairs = pairBySeed([entryOfWinner(wf), entryOfWinner(lf)]);
    assignPairToMatch(byId.get('GF'), gfPairs[0], seedMap);
  }

  const gf = byId.get('GF');
  const finalStandings = [];
  if (gf?.status === 'completed' && gf.winnerId) {
    finalStandings.push({ place: '1st', label: 'Champion', playerId: gf.winnerId, prize: state?.event?.prizes?.[0]?.prize || '' });
    if (gf.loserId) finalStandings.push({ place: '2nd', label: '1st Runner-up', playerId: gf.loserId, prize: state?.event?.prizes?.[1]?.prize || '' });
  }
  if (lf?.status === 'completed' && lf.loserId) {
    finalStandings.push({ place: '3rd', label: '2nd Runner-up', playerId: lf.loserId, prize: state?.event?.prizes?.[2]?.prize || '' });
  }
  if (lr3?.status === 'completed' && lr3.loserId) {
    finalStandings.push({ place: '4th', label: '4th Place', playerId: lr3.loserId, prize: state?.event?.prizes?.[3]?.prize || '' });
  }
  for (const m of lr2) {
    if (m?.status === 'completed' && m.loserId) {
      finalStandings.push({ place: '5th–6th', label: '5th–6th Place', playerId: m.loserId, prize: state?.event?.prizes?.[3]?.prize || '' });
    }
  }
  for (const m of lr1) {
    if (m?.status === 'completed' && m.loserId) {
      finalStandings.push({ place: '7th–8th', label: '7th–8th Place', playerId: m.loserId, prize: state?.event?.prizes?.[3]?.prize || '' });
    }
  }

  return finalStandings;
}

export function drawMatchSongPool(state, matchId, seedInput) {
  const matches = state?.tournament?.matches || [];
  const match = matches.find((m) => m.id === matchId);
  if (!match) throw new Error(`Unknown match "${matchId}".`);

  const targetPool = match.isGrandFinal ? 'gf-pool' : 'de-pool';
  const eligible = (state.library || []).filter((s) => s.eligible !== false);
  let candidates = eligible.filter((s) => s.pool === targetPool);
  if (candidates.length < 8) {
    const seen = new Set(candidates.map((s) => s.id));
    const supplement = eligible.filter((s) => !seen.has(s.id) && (s.pool === 'de-pool' || s.pool === 'gf-pool' || s.pool === 'tiebreak'));
    candidates = [...candidates, ...supplement];
  }
  if (candidates.length < 8) {
    const seen = new Set(candidates.map((s) => s.id));
    candidates = [...candidates, ...eligible.filter((s) => !seen.has(s.id))];
  }
  if (candidates.length < 3) {
    throw new Error('At least 3 eligible songs are required in the library.');
  }

  const seed = seedInput ?? `${matchId}-${Date.now()}-${randomUUID().slice(0, 8)}`;
  const drawn = shuffleWithSeed(candidates, seed).slice(0, Math.min(8, candidates.length)).map((s) => s.id);

  match.songSelection = {
    ...match.songSelection,
    drawnPool: drawn,
    p1Ban: null,
    p2Ban: null,
    p1Pick: null,
    p2Pick: null,
    audiencePick1: null,
    audiencePick2: null,
  };
  match.songs = [null, null, match.songSelection.hostPick || null];
  return drawn;
}

export function applyBanPickAction(state, matchId, payload = {}) {
  const matches = state?.tournament?.matches || [];
  const match = matches.find((m) => m.id === matchId);
  if (!match) throw new Error(`Unknown match "${matchId}".`);

  const libIds = new Set((state.library || []).map((s) => s.id));
  const sel = match.songSelection || {};
  const drawnSet = new Set(sel.drawnPool || []);

  const checkDrawn = (sid, label) => {
    if (!sid) return null;
    if (!libIds.has(sid)) throw new Error(`${label} song "${sid}" does not exist in library.`);
    if (drawnSet.size > 0 && !drawnSet.has(sid)) {
      throw new Error(`${label} song "${sid}" is not in the drawn 8-song pool.`);
    }
    return sid;
  };

  const next = { ...sel };
  if (payload.p1Ban !== undefined) next.p1Ban = checkDrawn(payload.p1Ban, 'P1 Ban');
  if (payload.p2Ban !== undefined) next.p2Ban = checkDrawn(payload.p2Ban, 'P2 Ban');

  if (next.p1Ban && next.p2Ban && next.p1Ban === next.p2Ban) {
    throw new Error('P1 and P2 cannot ban the same song.');
  }

  if (match.isGrandFinal) {
    if (payload.audiencePick1 !== undefined) next.audiencePick1 = checkDrawn(payload.audiencePick1, 'Audience Pick 1');
    if (payload.audiencePick2 !== undefined) next.audiencePick2 = checkDrawn(payload.audiencePick2, 'Audience Pick 2');
    if (next.audiencePick1 && next.audiencePick2 && next.audiencePick1 === next.audiencePick2) {
      throw new Error('Audience Pick 1 and Audience Pick 2 must be different songs.');
    }
  } else {
    if (payload.p1Pick !== undefined) next.p1Pick = checkDrawn(payload.p1Pick, 'P1 Pick');
    if (payload.p2Pick !== undefined) next.p2Pick = checkDrawn(payload.p2Pick, 'P2 Pick');
    const banned = new Set([next.p1Ban, next.p2Ban].filter(Boolean));
    if (next.p1Pick && banned.has(next.p1Pick)) {
      throw new Error('Cannot pick a banned song (P1 Pick).');
    }
    if (next.p2Pick && banned.has(next.p2Pick)) {
      throw new Error('Cannot pick a banned song (P2 Pick).');
    }
    if (next.p1Pick && next.p2Pick && next.p1Pick === next.p2Pick) {
      throw new Error('P1 and P2 must pick different songs.');
    }
  }

  if (payload.hostPick !== undefined) {
    if (payload.hostPick && !libIds.has(payload.hostPick)) {
      throw new Error(`Host pick song "${payload.hostPick}" does not exist in library.`);
    }
    next.hostPick = payload.hostPick || null;
  }
  if (payload.revealHostPick !== undefined) {
    next.hostRevealed = Boolean(payload.revealHostPick);
  }

  match.songSelection = next;
  if (match.isGrandFinal) {
    match.songs = [next.audiencePick1 || null, next.audiencePick2 || null, next.hostPick || null];
  } else {
    match.songs = [next.p1Pick || null, next.p2Pick || null, next.hostPick || null];
  }

  return match;
}

export function computeDerivedSnapshot(state) {
  const top8 = computeQualifierTop8(state);
  const plan = top8.plan;
  const rawRound = state?.qualifier?.activeRound;
  let activeRound = VALID_ROUNDS.has(rawRound)
    ? rawRound
    : (plan === 'plan-a' ? 'stage1' : 'groupA');
  if (plan === 'plan-b' && (activeRound === 'stage1' || activeRound === 'revival')) {
    activeRound = 'groupA';
  } else if (plan === 'plan-a' && (activeRound === 'groupA' || activeRound === 'groupB')) {
    activeRound = 'stage1';
  }
  const linkPlayGroups = getQualifierLinkPlayGroups(state, activeRound);
  const matchEvaluations = {};
  for (const m of state?.tournament?.matches || []) {
    matchEvaluations[m.id] = evaluateMatchOutcome(m);
  }
  const cloneMatches = structuredClone(state?.tournament?.matches || []);
  const tempState = { ...state, tournament: { ...state.tournament, matches: cloneMatches } };
  const finalStandings = advanceDoubleEliminationBracket(tempState);

  return {
    plan,
    activeRound,
    qualifierRankings: {
      stage1: top8.stage1Rank,
      revival: top8.revivalRank,
      groupA: top8.groupARank,
      groupB: top8.groupBRank,
    },
    computedTop8: top8.seededTop8,
    qualifierWarnings: top8.warnings,
    linkPlayGroups,
    matchEvaluations,
    finalStandings,
  };
}

export function buildOperatorState(state) {
  const cloned = structuredClone(state);
  const derived = computeDerivedSnapshot(cloned);
  return {
    ...cloned,
    derived,
    overlayPayload: toArcaeaOverlayPayload(cloned),
    serverNow: Date.now(),
  };
}

export function buildPublicState(state) {
  const sanitized = structuredClone(state);
  for (const match of sanitized.tournament?.matches || []) {
    const sel = match.songSelection || {};
    const hasSecret = Boolean(sel.hostPick);
    const revealed = Boolean(sel.hostRevealed);
    match.hostPickStatus = !hasSecret ? 'unset' : (revealed ? 'revealed' : 'designated-hidden');
    if (!revealed) {
      if (match.songSelection) {
        match.songSelection.hostPick = null;
      }
      if (Array.isArray(match.songs) && match.songs.length >= 3) {
        match.songs[2] = null;
      }
    }
  }
  const derived = computeDerivedSnapshot(sanitized);
  return {
    ...sanitized,
    derived,
    overlayPayload: toArcaeaOverlayPayload(sanitized),
    serverNow: Date.now(),
  };
}

export function applyAction(state, action) {
  if (!action || typeof action !== 'object') {
    throw new Error('Action payload must be an object.');
  }
  const next = structuredClone(state);
  const type = String(action.type || '').trim();
  const payload = action.payload && typeof action.payload === 'object' ? action.payload : action;

  switch (type) {
    case 'set-scene': {
      const scene = String(payload.scene || '').trim();
      if (!VALID_SCENE_IDS.has(scene)) throw new Error(`Invalid scene "${scene}".`);
      next.scene = scene;
      if (payload.stage) next.stage = String(payload.stage);
      next.broadcast.cueSeq = (next.broadcast.cueSeq || 0) + 1;
      break;
    }

    case 'set-theme': {
      const theme = String(payload.theme || '').trim();
      if (!VALID_THEMES.has(theme)) throw new Error(`Invalid theme "${theme}".`);
      next.event.theme = theme;
      break;
    }

    case 'trigger-transition': {
      const transition = String(payload.transition || 'shutter').trim();
      if (!VALID_TRANSITIONS.has(transition)) throw new Error(`Invalid transition "${transition}".`);
      next.broadcast.transition = transition;
      next.broadcast.transitionSeq = (next.broadcast.transitionSeq || 0) + 1;
      break;
    }

    case 'trigger-countdown': {
      next.broadcast.countdown = {
        active: true,
        startedAt: Date.now(),
        durationMs: Math.max(1000, Number(payload.durationMs) || 3700),
        label: String(payload.label || 'MATCH STARTING'),
      };
      break;
    }

    case 'clear-countdown': {
      next.broadcast.countdown = {
        active: false,
        startedAt: null,
        durationMs: 3700,
        label: 'MATCH STARTING',
      };
      break;
    }

    case 'trigger-roulette': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      const poolIds = Array.isArray(payload.poolSongIds) && payload.poolSongIds.length
        ? payload.poolSongIds
        : (match?.songSelection?.drawnPool?.length ? match.songSelection.drawnPool : next.library.slice(0, 6).map((s) => s.id));
      const winnerId = payload.winnerSongId && poolIds.includes(payload.winnerSongId)
        ? payload.winnerSongId
        : poolIds[Math.floor(Math.random() * poolIds.length)];
      next.broadcast.roulette = {
        active: true,
        startedAt: Date.now(),
        seed: payload.seed || randomUUID().slice(0, 8),
        poolSongIds: poolIds,
        winnerSongId: winnerId,
        label: String(payload.label || 'RANDOM SONG POOL SELECTION'),
      };
      break;
    }

    case 'clear-roulette': {
      next.broadcast.roulette.active = false;
      break;
    }

    case 'set-broadcast-options': {
      if (payload.transition !== undefined) {
        if (!VALID_TRANSITIONS.has(payload.transition)) throw new Error(`Invalid transition "${payload.transition}".`);
        next.broadcast.transition = payload.transition;
      }
      if (payload.processingMessage !== undefined) next.broadcast.processingMessage = String(payload.processingMessage);
      if (payload.intermissionNote !== undefined) next.broadcast.intermissionNote = String(payload.intermissionNote);
      if (payload.showCaptureFrames !== undefined) next.broadcast.showCaptureFrames = Boolean(payload.showCaptureFrames);
      break;
    }

    case 'set-live-scores': {
      next.broadcast.liveScores = {
        ...(next.broadcast.liveScores || {}),
        ...(payload.liveScores || payload),
      };
      break;
    }

    case 'update-event': {
      const allowed = ['title', 'subtitle', 'date', 'time', 'venue', 'pic', 'theme'];
      for (const k of allowed) {
        if (payload[k] !== undefined) {
          if (k === 'theme' && !VALID_THEMES.has(payload[k])) throw new Error(`Invalid theme "${payload[k]}".`);
          next.event[k] = String(payload[k]);
        }
      }
      if (Array.isArray(payload.prizes)) next.event.prizes = payload.prizes;
      break;
    }

    case 'upsert-song': {
      const s = payload.song || payload;
      const id = String(s.id || '').trim() || `song-${randomUUID().slice(0, 8)}`;
      const difficulty = String(s.difficulty || 'FTR').toUpperCase();
      if (!ScoreRules.DIFFICULTIES.includes(difficulty)) {
        throw new Error(`Invalid difficulty "${difficulty}".`);
      }
      const totalNotes = Number(s.totalNotes);
      if (!Number.isSafeInteger(totalNotes) || totalNotes < 1) {
        throw new Error('Song totalNotes must be a positive integer.');
      }
      const pool = VALID_POOLS.has(s.pool) ? s.pool : 'de-pool';
      const songObj = {
        id,
        title: String(s.title || 'Untitled Track').trim(),
        artist: String(s.artist || 'Unknown Artist').trim(),
        bpm: String(s.bpm || '170').trim(),
        difficulty,
        level: String(s.level || '10').replace(/\+$/, ''),
        plus: Boolean(s.plus || String(s.level || '').endsWith('+')),
        constant: Number.isFinite(Number(s.constant)) ? Number(s.constant) : 10.0,
        totalNotes,
        pool,
        art: String(s.art || `/assets/placeholders/jacket-${difficulty === 'BYD' ? 'beyond' : (difficulty === 'ETR' ? 'eternal' : 'conflict')}.svg`).trim(),
        eligible: s.eligible !== false,
      };
      const idx = next.library.findIndex((item) => item.id === id);
      if (idx >= 0) next.library[idx] = songObj;
      else next.library.push(songObj);
      break;
    }

    case 'delete-song': {
      const id = String(payload.id || '').trim();
      next.library = next.library.filter((s) => s.id !== id);
      break;
    }

    case 'set-qualifier-plan': {
      const plan = String(payload.plan || 'auto');
      if (!['auto', 'plan-a', 'plan-b'].includes(plan)) throw new Error(`Invalid qualifier plan "${plan}".`);
      next.qualifier.plan = plan;
      const resolved = resolveQualifierPlan(next.qualifier);
      if (resolved === 'plan-b' && (next.qualifier.activeRound === 'stage1' || next.qualifier.activeRound === 'revival')) {
        next.qualifier.activeRound = 'groupA';
      } else if (resolved === 'plan-a' && (next.qualifier.activeRound === 'groupA' || next.qualifier.activeRound === 'groupB')) {
        next.qualifier.activeRound = 'stage1';
      }
      break;
    }

    case 'set-qualifier-round': {
      const round = String(payload.round || 'stage1');
      if (!VALID_ROUNDS.has(round)) throw new Error(`Invalid qualifier round "${round}".`);
      next.qualifier.activeRound = round;
      break;
    }

    case 'set-qualifier-group': {
      if (payload.groupIndex !== undefined) {
        next.qualifier.currentGroupIndex = Math.max(0, Number(payload.groupIndex) || 0);
      }
      if (payload.songSlot !== undefined) {
        next.qualifier.currentSongSlot = Math.max(0, Math.min(2, Number(payload.songSlot) || 0));
      }
      break;
    }

    case 'set-qualifier-songs': {
      if (Array.isArray(payload.stage1Songs)) next.qualifier.stage1Songs = payload.stage1Songs.slice(0, 3);
      if (Array.isArray(payload.stage2Songs)) next.qualifier.stage2Songs = payload.stage2Songs.slice(0, 3);
      break;
    }

    case 'upsert-player': {
      const p = payload.player || payload;
      const id = String(p.id || '').trim() || `p-${randomUUID().slice(0, 6)}`;
      const existingIdx = next.qualifier.players.findIndex((item) => item.id === id);
      const existing = existingIdx >= 0 ? next.qualifier.players[existingIdx] : null;
      const nextNo = Number.isFinite(Number(p.checkInNo))
        ? Number(p.checkInNo)
        : (existing?.checkInNo ?? (next.qualifier.players.length + 1));

      const playerObj = {
        id,
        checkInNo: nextNo,
        name: String(p.name || `Player ${nextNo}`).trim(),
        uid: String(p.uid || '000 000 000').trim(),
        ptt: Number.isFinite(Number(p.ptt)) ? Number(p.ptt) : 12.0,
        partner: String(p.partner || 'Hikari').trim(),
        portrait: String(p.portrait || (existing?.portrait || '/assets/placeholders/partner-light.svg')).trim(),
        group: p.group === 'B' ? 'B' : (existing?.group || ((nextNo % 2 === 1) ? 'A' : 'B')),
        dq: p.dq !== undefined ? Boolean(p.dq) : Boolean(existing?.dq),
        scores: existing?.scores || {
          stage1: [null, null, null],
          revival: [null, null, null],
          groupA: [null, null, null],
          groupB: [null, null, null],
        },
        judgements: existing?.judgements || {
          stage1: [null, null, null],
          revival: [null, null, null],
          groupA: [null, null, null],
          groupB: [null, null, null],
        },
      };

      if (existingIdx >= 0) next.qualifier.players[existingIdx] = playerObj;
      else next.qualifier.players.push(playerObj);
      break;
    }

    case 'delete-player': {
      const id = String(payload.id || '').trim();
      next.qualifier.players = next.qualifier.players.filter((p) => p.id !== id);
      break;
    }

    case 'set-player-dq': {
      const player = next.qualifier.players.find((p) => p.id === payload.playerId);
      if (!player) throw new Error(`Unknown player "${payload.playerId}".`);
      player.dq = Boolean(payload.dq);
      break;
    }

    case 'record-qualifier-score': {
      const player = next.qualifier.players.find((p) => p.id === payload.playerId);
      if (!player) throw new Error(`Unknown player "${payload.playerId}".`);
      const round = VALID_ROUNDS.has(payload.round) ? payload.round : next.qualifier.activeRound;
      const slot = Number(payload.slot);
      if (![0, 1, 2].includes(slot)) throw new Error('Qualifier song slot must be 0, 1, or 2.');

      const songList = (round === 'revival' || round === 'groupB')
        ? next.qualifier.stage2Songs
        : next.qualifier.stage1Songs;
      const songId = payload.songId || songList[slot];
      const song = next.library.find((s) => s.id === songId);
      const totalNotes = Number(payload.totalNotes) || song?.totalNotes || 1000;

      if (!player.scores[round]) player.scores[round] = [null, null, null];
      if (!player.judgements[round]) player.judgements[round] = [null, null, null];

      if (payload.clear === true) {
        player.scores[round][slot] = null;
        player.judgements[round][slot] = null;
      } else {
        const entry = computeScoreEntry(payload, totalNotes);
        player.scores[round][slot] = entry.score;
        player.judgements[round][slot] = entry.judgements;
      }
      break;
    }

    case 'add-qualifier-tiebreak': {
      const round = VALID_ROUNDS.has(payload.round) ? payload.round : next.qualifier.activeRound;
      const tbPool = next.library.filter((s) => s.pool === 'tiebreak' && s.eligible !== false);
      const fallbackPool = tbPool.length ? tbPool : next.library;
      const chosen = payload.songId
        ? next.library.find((s) => s.id === payload.songId)
        : shuffleWithSeed(fallbackPool, payload.seed || Date.now())[0];
      if (!chosen) throw new Error('No song available for qualifier tiebreak.');
      next.qualifier.tiebreaks.push({
        id: `qtb-${randomUUID().slice(0, 8)}`,
        round,
        songId: chosen.id,
        playerIds: Array.isArray(payload.playerIds) ? payload.playerIds : [],
        scores: {},
        confirmed: false,
      });
      break;
    }

    case 'record-qualifier-tiebreak-score': {
      const tb = next.qualifier.tiebreaks.find((t) => t.id === payload.tiebreakId);
      if (!tb) throw new Error(`Unknown qualifier tiebreak "${payload.tiebreakId}".`);
      const song = next.library.find((s) => s.id === tb.songId);
      const totalNotes = Number(payload.totalNotes) || song?.totalNotes || 1000;
      if (payload.scores && typeof payload.scores === 'object') {
        for (const [pid, raw] of Object.entries(payload.scores)) {
          if (typeof raw === 'number') tb.scores[pid] = raw;
          else tb.scores[pid] = computeScoreEntry(raw, totalNotes).score;
        }
      } else if (payload.playerId) {
        tb.scores[payload.playerId] = computeScoreEntry(payload, totalNotes).score;
      }
      if (payload.confirmed !== undefined) tb.confirmed = Boolean(payload.confirmed);
      break;
    }

    case 'lock-qualifier-top8': {
      let seeded;
      if (Array.isArray(payload.seededTop8) && payload.seededTop8.length) {
        seeded = payload.seededTop8.slice(0, 8).map((entry, idx) => ({
          playerId: entry.playerId,
          seed: entry.seed ?? (idx + 1),
          sourceRound: entry.sourceRound || 'manual',
        }));
      } else {
        seeded = computeQualifierTop8(next).seededTop8;
      }
      next.qualifier.seededTop8 = seeded;
      const bySeed = new Map(seeded.map((s) => [s.seed, s.playerId]));
      const r1SeedPairs = [
        ['W-R1-M1', 1, 8],
        ['W-R1-M2', 2, 7],
        ['W-R1-M3', 3, 6],
        ['W-R1-M4', 4, 5],
      ];
      for (const [mid, s1, s2] of r1SeedPairs) {
        const m = next.tournament.matches.find((item) => item.id === mid);
        if (m && !matchHasActivity(m)) {
          m.players = [bySeed.get(s1) || null, bySeed.get(s2) || null];
          m.seeds = [bySeed.has(s1) ? s1 : null, bySeed.has(s2) ? s2 : null];
        }
      }
      next.stage = 'double-elimination';
      break;
    }

    case 'select-match': {
      const matchId = String(payload.matchId || '');
      const m = next.tournament.matches.find((item) => item.id === matchId);
      if (!m) throw new Error(`Unknown match "${matchId}".`);
      next.tournament.currentMatchId = matchId;
      if (payload.songSlot !== undefined) {
        next.tournament.currentSongSlot = Math.max(0, Math.min(2, Number(payload.songSlot) || 0));
      }
      break;
    }

    case 'draw-match-pool': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      drawMatchSongPool(next, matchId, payload.seed);
      break;
    }

    case 'ban-pick-action': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      applyBanPickAction(next, matchId, payload);
      break;
    }

    case 'record-match-score': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      if (!match) throw new Error(`Unknown match "${matchId}".`);
      const slot = Number(payload.slot);
      if (![0, 1, 2].includes(slot)) throw new Error('Match song slot must be 0, 1, or 2.');
      const playerIndex = Number(payload.playerIndex);
      if (![0, 1].includes(playerIndex)) throw new Error('playerIndex must be 0 or 1.');

      const songId = payload.songId || match.songs[slot];
      const song = next.library.find((s) => s.id === songId);
      const totalNotes = Number(payload.totalNotes) || song?.totalNotes || 1000;

      if (payload.clear === true) {
        match.scores[playerIndex][slot] = null;
        match.judgements[playerIndex][slot] = null;
      } else {
        const entry = computeScoreEntry(payload, totalNotes);
        match.scores[playerIndex][slot] = entry.score;
        match.judgements[playerIndex][slot] = entry.judgements;
        if (match.status === 'pending') match.status = 'in-progress';
      }
      break;
    }

    case 'add-match-tiebreak': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      if (!match) throw new Error(`Unknown match "${matchId}".`);
      const tbPool = next.library.filter((s) => s.pool === 'tiebreak' && s.eligible !== false);
      const fallbackPool = tbPool.length ? tbPool : next.library;
      const chosen = payload.songId
        ? next.library.find((s) => s.id === payload.songId)
        : shuffleWithSeed(fallbackPool, payload.seed || Date.now())[0];
      if (!chosen) throw new Error('No song available for match tiebreak.');
      match.tiebreaks.push({
        id: `mtb-${randomUUID().slice(0, 8)}`,
        songId: chosen.id,
        scores: [null, null],
        judgements: [null, null],
        confirmed: false,
      });
      break;
    }

    case 'record-match-tiebreak-score': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      if (!match) throw new Error(`Unknown match "${matchId}".`);
      const tb = match.tiebreaks.find((t) => t.id === payload.tiebreakId) || match.tiebreaks[match.tiebreaks.length - 1];
      if (!tb) throw new Error('Match tiebreak round not found.');
      const song = next.library.find((s) => s.id === tb.songId);
      const totalNotes = Number(payload.totalNotes) || song?.totalNotes || 1000;

      if (Array.isArray(payload.entries)) {
        [0, 1].forEach((pi) => {
          if (payload.entries[pi]) {
            const res = computeScoreEntry(payload.entries[pi], totalNotes);
            tb.scores[pi] = res.score;
            tb.judgements[pi] = res.judgements;
          }
        });
      } else if (payload.playerIndex === 0 || payload.playerIndex === 1) {
        const res = computeScoreEntry(payload, totalNotes);
        tb.scores[payload.playerIndex] = res.score;
        tb.judgements[payload.playerIndex] = res.judgements;
      }
      if (payload.confirmed !== undefined) tb.confirmed = Boolean(payload.confirmed);
      break;
    }

    case 'set-match-forfeit': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      if (!match) throw new Error(`Unknown match "${matchId}".`);
      const fw = payload.forfeitWinner;
      if (fw !== null && fw !== 'p1' && fw !== 'p2') {
        throw new Error('forfeitWinner must be "p1", "p2", or null.');
      }
      match.forfeitWinner = fw;
      match.forfeitReason = String(payload.reason || 'forfeit');
      if (fw) {
        const outcome = evaluateMatchOutcome(match);
        match.winner = outcome.winner;
        match.winnerId = outcome.winnerId;
        match.loserId = outcome.loserId;
        match.status = 'completed';
        advanceDoubleEliminationBracket(next);
      } else {
        match.winner = null;
        match.winnerId = null;
        match.loserId = null;
        match.status = 'pending';
      }
      break;
    }

    case 'complete-match': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      if (!match) throw new Error(`Unknown match "${matchId}".`);
      const outcome = evaluateMatchOutcome(match);
      if (!outcome.complete) {
        if (outcome.tiebreakRequired) {
          throw new Error('Match is tied after 3 songs. Add and confirm a tiebreaker song before completing.');
        }
        throw new Error(`Match cannot be completed yet (${outcome.reason}).`);
      }
      match.winner = outcome.winner;
      match.winnerId = outcome.winnerId;
      match.loserId = outcome.loserId;
      match.status = 'completed';
      advanceDoubleEliminationBracket(next);
      break;
    }

    case 'load-demo-data': {
      const demo = createRehearsalDemoState();
      demo.eventId = next.eventId;
      return demo;
    }

    case 'reset-tournament': {
      const fresh = createDefaultArcaeaState({
        eventId: next.eventId,
        event: next.event,
        library: next.library,
        scene: 'start',
        stage: 'qualifier',
      });
      fresh.tournament.matches = MATCH_DEFINITIONS.map(createEmptyMatch);
      return fresh;
    }

    case 'import-state': {
      const imported = payload.state || payload;
      const check = validateArcaeaState(imported);
      if (!check.valid) throw new Error(`Invalid imported state: ${check.errors.join('; ')}`);
      return imported;
    }

    default:
      throw new Error(`Unknown action type "${type}".`);
  }

  return next;
}
