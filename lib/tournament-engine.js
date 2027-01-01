import { applyMediaAction, startRevealVideo } from './media.js';
import { applyCaptureAction, captureStatus, invalidateCaptureCheck } from './capture.js';
import { randomUUID, randomInt } from 'node:crypto';
import { ScoreRules, RulesBriefingData } from './load-umd.js';
import {
  stripPlayerRatings,
  SCENES,
  MATCH_DEFINITIONS,
  createDefaultArcaeaState,
  createRehearsalDemoState,
  toArcaeaOverlayPayload,
  validateArcaeaState,
} from './arcaea-tournament-schema.js';

const VALID_SCENE_IDS = new Set(SCENES.map((s) => s.id));
const VALID_THEMES = new Set(['light', 'conflict', 'beyond']);
const VALID_TRANSITIONS = new Set(['shutter', 'crystal-beam', 'cut']);
const VALID_ROUNDS = new Set(['stage1', 'revival', 'groupA', 'groupB']);
const VALID_POOLS = new Set(['qualifier-s1', 'qualifier-s2', 'de-pool', 'gf-pool', 'host', 'reserve', 'tiebreak']);
const STANDBY_TIMER_SCENES = new Set(['start', 'intermission']);
const MAX_STANDBY_TIMER_SECONDS = 12 * 3600;
const ABSENCE_WAIT_MS = 600_000;
const OPENING_MATCHES = MATCH_DEFINITIONS.filter((match) => match.seedMatchup);

function normaliseStandbyTimers(broadcast) {
  return {
    start: broadcast?.standbyTimers?.start ?? null,
    intermission: broadcast?.standbyTimers?.intermission ?? null,
  };
}

function resolveLockedBriefingPlan(state) {
  const q = state?.qualifier || {};
  if (q.plan === 'plan-a' || q.plan === 'plan-b') return q.plan;
  const count = Array.isArray(q.players) ? q.players.length : 0;
  const rosterCommitted = q.drawnAt != null || hasQualifierScores(q) || Boolean(q.stage1Qualified) || (q.seededTop8?.length || 0) > 0;
  if (rosterCommitted && count > 0) {
    return count <= 20 ? 'plan-a' : 'plan-b';
  }
  return null;
}

// A setup edit or roster lock can change the active route without a paging command.
export function syncBriefingPlan(state, now) {
  const b = state.broadcast?.briefing;
  if (state.scene !== 'rules-briefing' || !b) return;
  const locked = resolveLockedBriefingPlan(state);
  const plan = locked || b.plan;
  const updated = { ...b, plan, planLocked: Boolean(locked) };
  if (plan && !RulesBriefingData.isStepValidForPlan(b.stepId, plan)) {
    updated.stepId = plan === 'plan-a' ? 'A1' : 'B1';
    updated.seq += 1;
    updated.startedAt = now ?? b.startedAt;
    updated.settled = now == null;
  }
  state.broadcast = { ...state.broadcast, briefing: updated };
}

export const BRACKET_FIELDS = [
  { id: 'W-R2', matches: ['W-R2-M1', 'W-R2-M2'], sources: OPENING_MATCHES.map(({ id }) => `+${id}`) },
  { id: 'L-R1', matches: ['L-R1-M1', 'L-R1-M2'], sources: OPENING_MATCHES.map(({ id }) => `-${id}`) },
  { id: 'W-F', matches: ['W-F'], sources: ['+W-R2-M1', '+W-R2-M2'] },
  { id: 'L-R2', matches: ['L-R2-M1', 'L-R2-M2'], sources: ['+L-R1-M1', '+L-R1-M2', '-W-R2-M1', '-W-R2-M2'] },
  { id: 'L-R3', matches: ['L-R3'], sources: ['+L-R2-M1', '+L-R2-M2'] },
  { id: 'L-F', matches: ['L-F'], sources: ['+L-R3', '-W-F'] },
  { id: 'GF', matches: ['GF'], sources: ['+W-F', '+L-F'] },
];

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

  const hasDisplayedScore = data.score !== undefined && data.score !== null && data.score !== '';
  if (!hasJudgements && !hasDisplayedScore) throw new Error('Enter the game score or the chart judgements.');
  const manualScore = hasDisplayedScore && (data.manualScore === true || !hasJudgements);
  let score;
  if (manualScore) {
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
      manualScore,
      judgementsRecorded: hasJudgements,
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
  if (Array.isArray(state.qualifier.stage1Qualified)) return state.qualifier.stage1Qualified;
  const s1 = rankQualifierRound(state, 'stage1', { skipRevivalExclusion: true });
  return s1.rows
    .filter((r) => !r.dq && r.songsPlayed === 3)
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

  // After the draw the roster array is the call order, independent of check-in IDs.
  if (q.drawnAt == null) players.sort((a, b) => (a.checkInNo ?? 9999) - (b.checkInNo ?? 9999) || String(a.id).localeCompare(String(b.id)));

  const groups = [];
  for (let i = 0; i < players.length;) {
    // Split the last four into two pairs. With pairs preferred, leave a final trio.
    const left = players.length - i;
    const size = left === 3 || (left > 4 && q.batchSize !== 2) ? 3 : 2;
    groups.push({
      groupIndex: groups.length,
      label: `Group ${groups.length + 1}`,
      players: players.slice(i, i + size),
    });
    i += size;
  }
  return groups;
}

const seedNames = new Intl.Collator('en', { sensitivity: 'accent' });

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
          tbScoresMap.set(pid, [...(tbScoresMap.get(pid) || []), Number(sc)]);
        }
      }
    }
  }

  const rows = players.map((p) => {
    const summary = sumPlayerRound(p, activeRound);
    const tiePath = tbScoresMap.get(p.id) || [];
    return {
      playerId: p.id,
      checkInNo: p.checkInNo ?? 9999,
      name: p.name,
      uid: p.uid || '',
      partner: p.partner || 'Hikari',
      portrait: p.portrait || '/assets/placeholders/partner-light.svg',
      group: p.group || 'A',
      dq: Boolean(p.dq),
      scores: summary.scores,
      songsPlayed: summary.songsPlayed,
      total: summary.total,
      tiePath,
      tiebreakScore: tiePath.at(-1) ?? null,
    };
  });

  const order = q.adjudications?.[activeRound]?.order || [];
  rows.sort((a, b) => {
    if (a.dq !== b.dq) return a.dq ? 1 : -1;
    if (b.total !== a.total) return b.total - a.total;
    // A later playoff only splits the players still tied in the preceding one.
    for (let k = 0; k < Math.max(a.tiePath.length, b.tiePath.length); k++) {
      const diff = (b.tiePath[k] ?? -1) - (a.tiePath[k] ?? -1);
      if (diff) return diff;
    }
    const i = order.indexOf(a.playerId);
    const j = order.indexOf(b.playerId);
    if (i >= 0 && j >= 0 && i !== j) return i - j;
    return a.checkInNo - b.checkInNo;
  });

  const eligible = rows.filter(row => !row.dq && row.songsPlayed === 3);
  const tiedPlayerIds = [...ScoreRules.cutoffTieIds(eligible, new Set(order))];
  // Sort only complete, advancing ties. Never choose a qualifier by name or
  // reshuffle an ACA ruling, incomplete scorecards or non-qualifying places.
  const seeds = eligible.slice(0, 4);
  for (let start = 0; start < seeds.length;) {
    const first = seeds[start];
    let end = start + 1;
    while (end < seeds.length && seeds[end].total === first.total &&
           JSON.stringify(seeds[end].tiePath) === JSON.stringify(first.tiePath)) end++;
    if (end - start > 1 && !tiedPlayerIds.includes(first.playerId) && !order.includes(first.playerId)) {
      const group = seeds.slice(start, end);
      const positions = group.map(row => rows.indexOf(row));
      group.sort((a, b) => seedNames.compare(a.name, b.name) || a.checkInNo - b.checkInNo);
      positions.forEach((pos, i) => { rows[pos] = group[i]; });
    }
    start = end;
  }
  rows.forEach((r, idx) => {
    r.rank = idx + 1;
    r.advances = !tiedPlayerIds.includes(r.playerId) && !r.dq && r.songsPlayed === 3 && idx < 4;
  });

  return {
    round: activeRound,
    plan,
    rows,
    cutoffIndex: 4,
    hasCutoffTie: tiedPlayerIds.length > 0,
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
  const topFour = (rank) => rank.rows.filter((r) => !r.dq && r.songsPlayed === 3).slice(0, 4)
    .filter(r => !rank.tiedPlayerIds.includes(r.playerId));
  const seed = (row, number, sourceRound) => ({ playerId: row.playerId, seed: number, sourceRound, total: row.total });

  if (plan === 'plan-a') {
    const direct = (state.qualifier.stage1Qualified || topFour(stage1Rank).map((row) => row.playerId))
      .map((id) => stage1Rank.rows.find((row) => row.playerId === id));
    direct.forEach((row, index) => {
      if (row && !row.dq) seededTop8.push(seed(row, index + 1, 'stage1'));
    });
    topFour(revivalRank).forEach((row, index) => seededTop8.push(seed(row, index + 5, 'revival')));
  } else {
    topFour(groupARank).forEach((row, index) => seededTop8.push(seed(row, 2 * index + 1, 'groupA')));
    topFour(groupBRank).forEach((row, index) => seededTop8.push(seed(row, 2 * index + 2, 'groupB')));
    seededTop8.sort((a, b) => a.seed - b.seed);
  }
  for (const rank of plan === 'plan-a' ? [stage1Rank, revivalRank] : [groupARank, groupBRank]) {
    if (rank.tiedPlayerIds.length) warnings.push(`${rank.round}: ACA resolution needed for a tie across the Top 4 cutoff.`);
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

function decisionReason(reason) {
  if (typeof reason !== 'string' || !reason.trim()) throw new Error('Record the ACA decision or arbiter reason.');
  return reason.trim().slice(0, 500);
}

function validateQualifierSets(state, first, second) {
  if (!Array.isArray(first) || first.length !== 3 || !Array.isArray(second) || second.length !== 3) {
    throw new Error('Select two sets of three qualifying songs.');
  }
  const songs = [...first, ...second].map((id) => state.library.find((song) => song.id === id));
  if (songs.some((song) => !song) || new Set(songs.map(songIdentity)).size !== 6) {
    throw new Error('The two sets must use six different songs from the library.');
  }
  const reserved = hostCharts(state);
  const unavailable = tieTitles(state);
  if (songs.some(song => song.eligible === false || unavailable.has(songIdentity(song)) || reserved.has(chartIdentity(song))))
    throw Error('Choose eligible non-reserved qualifier charts.');
}

function canStartRevival(q) {
  return resolveQualifierPlan(q) === 'plan-a' && q.activeRound === 'stage1' &&
    Boolean(q.stage1Qualified) && !q.seededTop8.length &&
    q.players.some(p => !p.dq && !q.stage1Qualified.includes(p.id)) &&
    !q.players.some(p => sumPlayerRound(p, 'revival').songsPlayed);
}

function qualifierBlocker(state, round, rank) {
  const eligible = rank.rows.filter((r) => !r.dq);
  if (eligible.some((r) => state.qualifier.players.find((p) => p.id === r.playerId)?.absentUntil)) {
    return 'Resolve the active absence waits before advancing this qualifying round.';
  }
  if (eligible.some((r) => r.songsPlayed !== 3)) return `Record all three scores for each eligible competitor in ${round}.`;
  if (rank.tiedPlayerIds.length) return `Resolve the tie affecting qualification in ${round}.`;
  if (eligible.length < 4 && !state.qualifier.adjudications?.[round]?.reason) {
    return `Record ACA's decision on vacant seed slots in ${round}.`;
  }
  return null;
}

function qualifierReady(state, round) {
  const rank = rankQualifierRound(state, round);
  const blocker = qualifierBlocker(state, round, rank);
  if (blocker) throw new Error(blocker);
  return rank.rows.filter(row => !row.dq);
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

  if (match.decisionWinnerId && match.players.includes(match.decisionWinnerId)) {
    const winner = match.decisionWinnerId === p1Id ? 'p1' : 'p2';
    return { complete: true, winner, winnerId: match.decisionWinnerId, loserId: winner === 'p1' ? p2Id : p1Id,
      p1Total, p2Total, slotsPlayed, tiebreakRequired: false, reason: 'aca-decision' };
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
  return match && (match.called || match.status === 'completed' || match.status === 'in-progress' || matchHasScores(match));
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

function finishVacantMatch(match, players) {
  if (!match || match.status === 'completed') return;
  const sides = match.players.map((id) => players.get(id));
  const present = sides.filter((player) => player && !player.dq);
  if (present.length === 2 || present[0]?.absentUntil) return;
  const winner = present.length ? (sides[0] === present[0] ? 'p1' : 'p2') : null;
  match.winner = winner;
  match.winnerId = present[0]?.id ?? null;
  match.loserId = null;
  match.forfeitWinner = winner;
  match.forfeitReason = winner ? (match.players.every(Boolean) ? 'walkover' : 'bye') : 'vacant';
  match.status = 'completed';
}

export function advanceDoubleEliminationBracket(state) {
  const matches = state?.tournament?.matches || [];
  const byId = new Map(matches.map((m) => [m.id, m]));
  const seedMap = new Map((state?.qualifier?.seededTop8 || []).map((e) => [e.playerId, e.seed]));
  const players = new Map((state.qualifier?.players || []).map((p) => [p.id, p]));
  const vacancies = [];
  if (seedMap.size) {
    for (const { id } of OPENING_MATCHES) finishVacantMatch(byId.get(id), players);
    for (const field of BRACKET_FIELDS) {
      const sources = field.sources.map((source) => byId.get(source.slice(1)));
      if (!sources.every((match) => match?.status === 'completed')) continue;
      const targets = field.matches.map((id) => byId.get(id));
      if (targets.some(matchHasActivity)) {
        for (const match of targets) finishVacantMatch(match, players);
        continue;
      }
      const entrants = sources.map((m, i) => field.sources[i][0] === '+' ? m.winnerId : m.loserId)
        .filter((id) => players.has(id) && !players.get(id).dq)
        .map((playerId) => ({ playerId, seed: seedMap.get(playerId) }));
      const draw = state.tournament.vacancyDraws?.[field.id];
      const requiresDraw = field.sources.length === 4 && entrants.length > 0 && entrants.length < 4;
      if (requiresDraw && !draw) {
        vacancies.push({ id: field.id, players: entrants.map(({ playerId }) => playerId) });
        for (const match of targets) assignPairToMatch(match, [], seedMap);
        continue;
      }
      const byes = draw ? draw.byes.map((id) => entrants.find(({ playerId }) => playerId === id)).filter(Boolean) : [];
      const pairs = [...byes.map((entry) => [entry]), ...pairBySeed(entrants.filter((entry) => !byes.includes(entry)))];
      targets.forEach((match, index) => {
        assignPairToMatch(match, pairs[index] || [], seedMap);
        finishVacantMatch(match, players);
      });
    }
  }
  state.tournament.vacancies = vacancies;

  const lr2 = [byId.get('L-R2-M1'), byId.get('L-R2-M2')];
  const lr1 = [byId.get('L-R1-M1'), byId.get('L-R1-M2')];
  const lr3 = byId.get('L-R3');
  const lf = byId.get('L-F');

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

export function expireAbsences(state, at = Date.now()) {
  const expired = state.qualifier.players.filter((p) => Number.isFinite(p.absentUntil) && p.absentUntil <= at);
  for (const player of expired) {
    player.dq = true;
    player.dqReason = 'Absent after the ten-minute wait.';
    player.disqualifiedAt = player.absentUntil;
    delete player.absentUntil;
  }
  if (expired.length && state.qualifier.seededTop8.length) advanceDoubleEliminationBracket(state);
  return expired.length > 0;
}

export const getMatchDrawProfile = ScoreRules.getMatchDrawProfile;

function chartIdentity(song) {
  return `${songIdentity(song)}::${String(song.difficulty || '').trim().toUpperCase()}`;
}

const fixedTies = ['tb-sacrosanct', 'de-68'];

function allTies(state) {
  return [...(state.qualifier.retiredTies || []), ...state.qualifier.tiebreaks,
    ...state.tournament.matches.flatMap(m => m.tiebreaks)];
}

function tieTitles(state) {
  const ids = new Set([...fixedTies, ...allTies(state).map(t => t.songId)]);
  return new Set(state.library.filter(s => ids.has(s.id)).map(songIdentity));
}

function allocateTie(state, payload) {
  const ties = allTies(state);
  const number = ties.length + 1;
  const fixed = fixedTies[number - 1];
  const q = state.qualifier;
  const used = new Set([...q.stage1Songs, ...q.stage2Songs, ...ties.map(t => t.songId)]);
  for (const m of state.tournament.matches) {
    for (const id of [...m.songs, m.songSelection.hostPick, ...(m.status === 'completed' ? [] : m.songSelection.drawnPool)]) used.add(id);
  }
  const excluded = new Set(state.library.filter(s => used.has(s.id) ||
    ['host', 'gf-pool'].includes(s.pool)).map(songIdentity));
  const pool = state.library.filter(s => s.eligible !== false && !excluded.has(songIdentity(s)) &&
    (fixed ? s.id === fixed : s.pool === 'de-pool' && !fixedTies.includes(s.id)));
  if (!pool.length) throw Error('No eligible tiebreak chart. Check the library or request an ACA ruling.');
  const chosen = pool[randomInt(pool.length)];
  if (payload.songId && (!fixed || payload.songId !== chosen.id)) throw Error('Use the eligible scheduled tiebreak chart.');
  return { number, songId: chosen.id };
}

function tieContext(state, round) {
  const qualifier = state.stage === 'qualifier';
  const m = state.tournament.matches.find(m => m.id === state.tournament.currentMatchId);
  const tb = qualifier ? state.qualifier.tiebreaks.findLast(t => t.round === round) : m?.tiebreaks.at(-1);
  if (qualifier && (state.qualifier.seededTop8.length ||
      (round === 'stage1' && state.qualifier.stage1Qualified) ||
      state.qualifier.adjudications?.[round]?.order?.length)) return null;
  if (!tb || tb.voided || (m?.status === 'completed' && !qualifier)) return null;
  const ids = qualifier ? tb.playerIds : m.players;
  const groups = [];
  for (let i = 0; i < ids.length;) {
    const size = ids.length - i === 4 ? 2 : 3;
    groups.push(ids.slice(i, i + size));
    i += size;
  }
  const onAir = state.broadcast.tieId === tb.id;
  const index = onAir ? state.broadcast.tieGroup || 0 : 0;
  const scores = ids.map((id, i) => tb.scores[qualifier ? id : i]);
  return { id: tb.id, number: tb.number || allTies(state).length, songId: tb.songId,
    confirmed: tb.confirmed, ids, scores, onAir, index, groups };
}

function hostCharts(state) {
  const hosts = new Set(state.tournament.matches.map(m => m.songSelection.hostPick));
  return new Set(state.library.filter(s => s.pool === 'host' || hosts.has(s.id)).map(chartIdentity));
}

function hostBlocker(state, match, song, reserved = tieTitles(state)) {
  if (!song || song.eligible === false) return 'Choose an eligible host chart.';
  if (reserved.has(songIdentity(song))) return 'Reserved for a tiebreak.';
  const key = chartIdentity(song);
  const same = new Set(state.library.filter(s => chartIdentity(s) === key).map(s => s.id));
  if (state.library.some(s => same.has(s.id) && s.pool === 'host' && s.hostMatchId && s.hostMatchId !== match.id))
    return 'This chart is reserved for a different host slot.';
  for (const other of state.tournament.matches) {
    if (other !== match && same.has(other.songSelection.hostPick)) return 'Another host slot already uses this chart.';
    if (other !== match && !other.isGrandFinal) {
      // An old pool can contain a now-reserved chart. Once the draw is
      // immutable, only the tracks actually selected can conflict.
      if (other.songs.slice(0,2).some(id => same.has(id)))
        return 'This chart is already a player pick.';
      if (other.status !== 'completed' && !matchHasScores(other) && other.songSelection.drawnPool.some(id => same.has(id)))
        return 'This chart is already in an active drawn pool.';
    }
    if (other.tiebreaks.some(tb => same.has(tb.songId))) return 'This chart was used for a tiebreak.';
  }
  if ([...state.qualifier.stage1Songs,...state.qualifier.stage2Songs].some(id=>same.has(id)))
    return 'This chart is already in a qualifier set.';
  if (state.qualifier.tiebreaks.some(tb => same.has(tb.songId))) return 'This chart was used for a tiebreak.';
}

function checkHost(state, match, song) {
  const reason = hostBlocker(state, match, song);
  if (reason) throw Error(reason);
}

// The same private eligibility check drives the dropdown and the save action.
function finalHostOptions(state) {
  const gf = state.tournament.matches.find(m => m.isGrandFinal);
  if (!gf || !gf.songs[0] || !gf.songs[1]) return [];
  const audience = new Set(state.library.filter(s => gf.songs.slice(0, 2).includes(s.id)).map(songIdentity));
  const reserved = tieTitles(state);
  return state.library.filter(song => !audience.has(songIdentity(song)) &&
    !hostBlocker(state, gf, song, reserved)).map(song => song.id);
}

function invalidDraw(state, match, reserved = hostCharts(state)) {
  const ids = match.songSelection.drawnPool;
  if (match.isGrandFinal || matchHasScores(match) || match.status === 'completed') return false;
  if (!ids.length) return Boolean(drawLocked(match.songSelection) || match.songs.slice(0,2).some(Boolean));
  const songs = ids.map(id => state.library.find(s => s.id === id));
  const unavailable = tieTitles(state);
  const host = state.library.find(s => s.id === match.songSelection.hostPick);
  if (!host || songs.length !== 8 || songs.some(s => !s || unavailable.has(songIdentity(s)) || s.pool !== 'de-pool' || s.eligible === false ||
      reserved.has(chartIdentity(s)) || songIdentity(s) === songIdentity(host)) ||
      new Set(songs.map(songIdentity)).size !== 8) return true;
  if ([...match.songs.slice(0,2),match.songSelection.p1Pick,match.songSelection.p2Pick].some(id=>id && !ids.includes(id))) return true;
  const profile = getMatchDrawProfile(match.id);
  try {
    const counts = {'10':0,'10+':0,'11':0};
    for (const song of songs) counts[ScoreRules.difficultyBucket(song)]++;
    if (Object.keys(counts).every(k => counts[k] === profile.quotas[k])) return false;
    // Older pools have no record that a quota shortfall was intentional.
    return !match.songSelection.drawFallback;
  } catch { return true; }
}

function nonReservedChartIds(state) {
  const reserved = hostCharts(state);
  return state.library.filter(s => s.eligible !== false && !reserved.has(chartIdentity(s))).map(s => s.id);
}

function drawLocked(sel) {
  return sel.banDecided?.some(Boolean) || sel.p1Ban || sel.p2Ban || sel.p1Pick || sel.p2Pick;
}

// Process a whole title at once. For each reachable distribution keep the
// fewest replays. Distance counts moves across the 10/10+ and 10+/11 boundaries.
function bestDraw(candidates, profile, played, seed) {
  const {quotas, fallbackOrder} = profile;
  const shuffled = shuffleWithSeed(candidates, seed);
  // Give each chart its own lottery position, even when two charts share a title.
  const priority = new Map(shuffled.map((song,i) => [song, i]));
  const groups = Map.groupBy(shuffled, songIdentity);
  const states = new Map([[0, {ids:[], low:0, high:0, repeats:0, order:0}]]);
  for (const group of groups.values()) {
    const previous = [...states.values()];
    for (const song of group) {
      const bucket = ScoreRules.difficultyBucket(song);
      const replay = Number(played.has(chartIdentity(song)));
      for (const prev of previous) {
        const size = prev.ids.length + 1;
        if (size > 8) continue;
        const low = prev.low + Number(bucket === '10');
        const high = prev.high + Number(bucket === '11');
        const key = 100 * size + 10 * low + high;
        const repeats = prev.repeats + replay;
        const order = prev.order + priority.get(song);
        const saved = states.get(key);
        if (saved && (saved.repeats < repeats || (saved.repeats === repeats && saved.order <= order))) continue;
        states.set(key, {ids:[...prev.ids, song.id], low, high, repeats, order});
      }
    }
  }
  const distance = row => Math.abs(row.low - quotas['10']) + Math.abs(row.high - quotas['11']);
  const borrowing = row => {
    const counts = {'10': row.low, '10+': 8 - row.low - row.high, '11': row.high};
    return fallbackOrder.reduce((cost,k,i) => cost + i * Math.max(0, counts[k] - quotas[k]), 0);
  };
  return [...states.values()].filter(row => row.ids.length === 8)
    .sort((a,b) => distance(a) - distance(b) || borrowing(a) - borrowing(b) ||
      a.repeats - b.repeats || a.order - b.order)[0]?.ids || [];
}

export function drawMatchSongPool(state, matchId, seedInput, now = Date.now(), overrideReason = '') {
  const matches = state?.tournament?.matches || [];
  const match = matches.find((m) => m.id === matchId);
  if (!match) throw new Error(`Unknown match "${matchId}".`);
  if (match.status === 'completed') throw new Error('This match is complete.');

  if (match.isGrandFinal && ['Open','Verifying','Ready','Confirmed'].includes(state.vote?.phase))
    throw Error('The voting pool is locked.');
  if (matchHasScores(match)) throw new Error('The pool cannot be redrawn after scores have been recorded.');
  const targetPool = match.isGrandFinal ? 'gf-pool' : 'de-pool';
  const hostPick = match.songSelection.hostPick;
  const libraryById = new Map(state.library.map((song) => [song.id, song]));
  const hostSong = libraryById.get(hostPick);
  if (!match.isGrandFinal && !hostSong) throw new Error('Designate the host song privately before drawing candidates.');
  const seed = seedInput ?? `${matchId}-${Date.now()}-${randomUUID().slice(0, 8)}`;
  const pool = state.library.filter((song) => song.eligible !== false && song.pool === targetPool);
  let drawn;
  if (match.isGrandFinal) {
    const candidates = new Map();
    for (const song of shuffleWithSeed(pool, seed)) {
      const key = songIdentity(song);
      if (!candidates.has(key) && (!hostSong || key !== songIdentity(hostSong))) candidates.set(key, song.id);
    }
    if (candidates.size < 8) throw new Error('The configured pool needs eight different eligible songs besides the host song.');
    drawn = [...candidates.values()].slice(0, 8);
  } else {
    if (drawLocked(match.songSelection) && !overrideReason) throw Error('Draw locked after a ban, pass or pick. Ask Control to review.');
    checkHost(state, match, hostSong);
    const reservedHostCharts = hostCharts(state);
    const hostTitleKey = songIdentity(hostSong);
    const unavailable = tieTitles(state);
    const eligibleCandidates = pool.filter((song) => !unavailable.has(songIdentity(song)) &&
      songIdentity(song) !== hostTitleKey && !reservedHostCharts.has(chartIdentity(song)));

    const playedChartKeys = new Set();
    for (const other of matches) {
      if (other.id === matchId) continue;
      const usedIds = [other.songs?.[0], other.songs?.[1]];
      if (other.status === 'completed' || other.songSelection?.hostRevealed) usedIds.push(other.songs?.[2]);
      for (const tb of other.tiebreaks || []) usedIds.push(tb?.songId);
      for (const id of usedIds) {
        const song = libraryById.get(id);
        if (song) playedChartKeys.add(chartIdentity(song));
      }
    }

    const profile = getMatchDrawProfile(matchId);
    if (!profile) throw Error('Unknown draw tier.');
    drawn = bestDraw(eligibleCandidates, profile, playedChartKeys, seed);
    if (drawn.length < 8) throw new Error('The configured pool needs eight different eligible songs besides the host song.');
    drawn = shuffleWithSeed(drawn, `${seed}:order`);
  }
  if (match.isGrandFinal && state.vote?.phase === 'Draft') delete state.vote;
  if (overrideReason) {
    (state.refereeLog ??= []).push({action:'force-redraw-match-pool', role:'control', at:now, context:matchId,
      reason:overrideReason, previous:structuredClone(match.songSelection), candidates:drawn});
  }
  match.songSelection = {
    ...match.songSelection,
    drawnPool: drawn,
    drawFallback: !match.isGrandFinal && Object.entries(getMatchDrawProfile(matchId).quotas).some(([k,n]) =>
      drawn.filter(id => ScoreRules.difficultyBucket(libraryById.get(id)) === k).length !== n),
    drawStartedAt: now,
    preview: null,
    revealedAt: null,
    p1Ban: null,
    p2Ban: null,
    banDecided: [false, false],
    p1Pick: null,
    p2Pick: null,
    audiencePick1: null,
    audiencePick2: null,
    audienceMethod: match.isGrandFinal && state.vote?.phase === 'Manual' ? 'mc' : null,
    hostRevealed: false,
  };
  match.songs = [null, null, hostPick || null];
  return drawn;
}

function songIdentity(song) {
  return song.title.trim().normalize('NFKC').toLowerCase();
}

function scoredSlot(match, slot) {
  return [0, 1].some((side) => match.scores?.[side]?.[slot] != null || match.judgements?.[side]?.[slot] != null);
}

function matchHasScores(match) {
  return [0, 1, 2].some((slot) => scoredSlot(match, slot)) || Boolean(match.tiebreaks?.length);
}

export function applyBanPickAction(state, matchId, payload = {}, now = Date.now()) {
  const matches = state?.tournament?.matches || [];
  const match = matches.find((m) => m.id === matchId);
  if (!match) throw new Error(`Unknown match "${matchId}".`);
  if (match.status === 'completed') throw new Error('This match is complete.');

  const library = new Map(state.library.map((song) => [song.id, song]));
  const sel = match.songSelection || {};
  if (invalidDraw(state, match)) throw Error('This legacy pool conflicts with current rules. Redraw before selection.');
  const drawnSet = new Set(sel.drawnPool || []);
  const keyOf = (id) => id && library.has(id) ? songIdentity(library.get(id)) : id;

  const checkLibrary = (sid, label) => {
    if (!sid) return null;
    if (!library.has(sid)) throw new Error(`${label} song "${sid}" does not exist in library.`);
    return sid;
  };
  const checkDrawn = (sid, label) => {
    if (sid && !drawnSet.has(sid)) {
      throw new Error(`${label} song "${sid}" is not in the drawn 8-song pool.`);
    }
    const id = checkLibrary(sid, label);
    if (id && !match.isGrandFinal && (library.get(id).eligible === false || hostCharts(state).has(chartIdentity(library.get(id)))))
      throw Error('Cannot select a reserved or disabled chart.');
    return id;
  };

  const next = { ...sel };
  if (match.isGrandFinal) {
    if (payload.audiencePick1 !== undefined) next.audiencePick1 = checkDrawn(payload.audiencePick1, 'Audience Pick 1');
    if (payload.audiencePick2 !== undefined) next.audiencePick2 = checkDrawn(payload.audiencePick2, 'Audience Pick 2');
    if (payload.audienceMethod !== undefined) {
      if (!['vote', 'mc'].includes(payload.audienceMethod)) throw new Error('Choose audience vote or MC decision.');
      next.audienceMethod = payload.audienceMethod;
    }
  } else {
    next.banDecided = [...(sel.banDecided || [Boolean(sel.p1Ban || sel.p1Pick), Boolean(sel.p2Ban || sel.p2Pick)])];
    for (const [side, field] of ['p1Ban', 'p2Ban'].entries()) {
      if (payload[field] === undefined) continue;
      if (drawnSet.size !== 8) throw new Error('Draw eight candidates before banning.');
      if (side && !next.banDecided[0]) throw new Error('P1 bans before P2.');
      const id = checkDrawn(payload[field], `Player ${side + 1} ban`);
      if (id && id === next[side ? 'p1Ban' : 'p2Ban']) throw new Error('This song is already banned.');
      if (id !== sel[field] && (sel.p1Pick || sel.p2Pick)) throw new Error('Bans are locked once a competitor picks.');
      next[field] = id;
      next.banDecided[side] = true;
    }
    if (payload.p1Pick !== undefined) next.p1Pick = checkDrawn(payload.p1Pick, 'P1 Pick');
    if (payload.p2Pick !== undefined) next.p2Pick = checkDrawn(payload.p2Pick, 'P2 Pick');
    if ((next.p1Pick || next.p2Pick) && !next.banDecided.every(Boolean)) throw new Error('Record both bans or passes before picking.');
    if (next.p2Pick && !next.p1Pick) throw new Error('P1 picks before P2.');
    const banned = new Set([next.p1Ban, next.p2Ban].filter(Boolean).map(keyOf));
    if (next.p1Pick && banned.has(keyOf(next.p1Pick))) {
      throw new Error('Cannot pick a banned song (P1 Pick).');
    }
    if (next.p2Pick && banned.has(keyOf(next.p2Pick))) {
      throw new Error('Cannot pick a banned song (P2 Pick).');
    }
  }

  const picks = match.isGrandFinal ? [next.audiencePick1, next.audiencePick2] : [next.p1Pick, next.p2Pick];
  if (match.isGrandFinal) {
    if (picks.some(Boolean) && !picks.every(Boolean)) throw Error('Announce both audience tracks together.');
    if (payload.revealHostPick && !sel.hostRevealed) {
      if (!match.scores.every(row => row[0] != null && row[1] != null))
        throw Error('Finish both audience tracks before revealing Track 3.');
      if (state.tournament.currentMatchId !== 'GF' || state.tournament.currentSongSlot !== 2 ||
          state.scene !== 'grand-final-announcement')
        throw Error('Show the Track 3 announcement before revealing the host song.');
    }
  }
  if (payload.hostPick !== undefined) {
    next.hostPick = checkLibrary(payload.hostPick, 'Host pick');
    if (next.hostPick !== sel.hostPick) {
      if (next.hostPick) checkHost(state, match, library.get(next.hostPick));
      if (match.isGrandFinal && !picks.every(Boolean)) throw new Error('Record both audience choices before choosing the host song.');
      if (!match.isGrandFinal && drawnSet.size && (sel.hostPick || [...drawnSet].some((id) => keyOf(id) === keyOf(next.hostPick)))) {
        throw new Error('The host song is designated separately before the regular draw.');
      }
      next.hostRevealed = false;
    }
  }
  const liveDE = !match.isGrandFinal && state.scene === 'song-selection' && state.tournament.currentMatchId === matchId;
  if (payload.revealHostPick !== undefined) {
    const wantReveal = Boolean(payload.revealHostPick);
    if (liveDE && wantReveal && !sel.hostRevealed && (next.p2Pick !== sel.p2Pick || now < sel.p2PreviewUntil))
      throw Error('Wait for the P2 preview to finish before starting Host Choice.');
    if (wantReveal && next.hostPick && !sel.hostRevealed)
      checkHost(state, match, library.get(next.hostPick));
    next.hostRevealed = wantReveal;
  }
  const nextSongs = [...picks, next.hostPick].map((id) => id || null);
  const selected = nextSongs.filter(Boolean).map(keyOf);
  if (new Set(selected).size !== selected.length) throw new Error('Each selected slot must use a different song.');
  if (next.hostRevealed && !nextSongs.every(Boolean)) throw new Error('Record all three picks before revealing the host song.');
  for (const [slot, id] of nextSongs.entries()) {
    if (id !== (match.songs?.[slot] ?? null) && (scoredSlot(match, slot) || match.tiebreaks?.length)) {
      throw new Error(`Track ${slot + 1} already has a result. Clear its scores before changing the song.`);
    }
  }
  const fields = match.isGrandFinal ? ['audiencePick1', 'audiencePick2'] : ['p1Ban', 'p2Ban', 'p1Pick', 'p2Pick'];
  const changes = fields.filter(key => next[key] !== sel[key]);
  if (changes.length || next.banDecided?.some((v, i) => v && !sel.banDecided?.[i])) {
    delete next.drawStartedAt;
    const p2 = liveDE && changes.includes('p2Pick') && next.p2Pick;
    const ids = p2 ? [p2] : changes.map(key => next[key]).filter(Boolean);
    if (!match.isGrandFinal) {
      delete next.p2PreviewUntil;
      const clip = p2 && state.broadcast.media?.songs?.find(c => c.songId === p2);
      if (clip) next.p2PreviewUntil = now + Math.ceil(clip.duration * 1000);
    }
    next.preview = ids.length ? { ids, startedAt: now } : null;
  }
  const cue = state.broadcast.mediaCue;
  if (cue?.matchId === matchId) {
    if (payload.revealHostPick) throw new Error('Reveal video already playing.');
    if (changes.length || next.hostPick !== sel.hostPick || payload.revealHostPick === false) delete state.broadcast.mediaCue;
  }
  if (next.hostRevealed && !sel.hostRevealed && (liveDE || !payload.noMedia) &&
      startRevealVideo(state, matchId, next, now)) {
    next.hostRevealed = false;
  }
  if (!next.hostRevealed && sel.hostRevealed && next.preview?.ids.includes(sel.hostPick)) next.preview = null;
  if (next.hostRevealed !== sel.hostRevealed) next.revealedAt = next.hostRevealed ? now : null;
  match.songSelection = next;
  match.songs = nextSongs;

  return match;
}

// The previous board excludes the entire current batch, even if the scorekeeper
// entered its scores one at a time. Freeze public standings data, never private competitor records.
function startStandingsReveal(state, now) {
  const { activeRound, linkPlayGroups, qualifierRankings } = computeDerivedSnapshot(state);
  const groupIndex = state.qualifier.currentGroupIndex;
  const players = linkPlayGroups[groupIndex]?.players.filter(p => !p.dq) || [];
  if (!players.length || players.some(p => sumPlayerRound(p, activeRound).songsPlayed !== 3)) {
    throw new Error('Finish all three tracks for the current batch first.');
  }
  const ids = players.map(p => p.id);
  const ranking = qualifierRankings[activeRound];
  const completed = ranking.rows.filter(r => !r.dq && r.songsPlayed === 3);
  const previous = completed.filter(r => !ids.includes(r.playerId)).map(r => r.playerId);
  const confirmed = activeRound === 'stage1'
    ? [...(state.qualifier.stage1Qualified || [])]
    : state.qualifier.seededTop8.map(e => e.playerId);
  const adjudicated = [...(state.qualifier.adjudications?.[activeRound]?.order || [])];
  const snapshot = {
    eligible: ranking.rows.filter(r => !r.dq).length,
    hasCutoffTie: ranking.hasCutoffTie,
    tiedPlayerIds: [...ranking.tiedPlayerIds],
    confirmed,
    adjudicated,
    rows: completed.map((r, index) => ({
      playerId: r.playerId,
      checkInNo: r.checkInNo,
      name: r.name,
      scores: [...r.scores],
      songsPlayed: r.songsPlayed,
      total: r.total,
      tiePath: r.tiePath,
      tiebreakScore: r.tiebreakScore,
      rank: index + 1,
    })),
  };
  const timeline = ScoreRules.standingsTimeline({ ids, previous, snapshot });
  const transition = state.scene === 'qualifier-standings' ? 'cut' : state.broadcast.transition;
  const start = now + (transition === 'shutter' ? 920 : transition === 'crystal-beam' ? 620 : 0);
  return { elapsed: 0, startedAt: start + timeline.end,
    reveal: { round: activeRound, groupIndex, ids, previous, start, snapshot } };
}

function resolveActiveQualifierRound(state, plan = resolveQualifierPlan(state?.qualifier)) {
  const rawRound = state?.qualifier?.activeRound;
  let activeRound = VALID_ROUNDS.has(rawRound)
    ? rawRound
    : (plan === 'plan-a' ? 'stage1' : 'groupA');
  if (plan === 'plan-b' && (activeRound === 'stage1' || activeRound === 'revival')) {
    activeRound = 'groupA';
  } else if (plan === 'plan-a' && (activeRound === 'groupA' || activeRound === 'groupB')) {
    activeRound = 'stage1';
  }
  return activeRound;
}

function waitingStandingsSignature(state) {
  const plan = resolveQualifierPlan(state?.qualifier);
  const activeRound = resolveActiveQualifierRound(state, plan);
  const rank = rankQualifierRound(state, activeRound);
  const completed = rank.rows.filter((r) => !r.dq && r.songsPlayed === 3);
  const confirmed = activeRound === 'stage1'
    ? (state.qualifier?.stage1Qualified || [])
    : (state.qualifier?.seededTop8 || []).map((e) => e.playerId);
  const upcoming = completed.length
    ? []
    : getQualifierLinkPlayGroups(state, activeRound)
      .filter((g) => g.groupIndex > (state.qualifier?.currentGroupIndex || 0))
      .map((g) => [g.groupIndex, g.label, g.players.map((p) => [p.id, p.checkInNo ?? null, p.name])]);
  return JSON.stringify([
    activeRound,
    state.qualifier?.currentGroupIndex || 0,
    completed.length,
    rank.hasCutoffTie,
    rank.tiedPlayerIds,
    confirmed,
    completed.map((r) => [r.playerId, r.checkInNo ?? null, r.name, r.total]),
    upcoming,
  ]);
}

export function computeDerivedSnapshot(state) {
  const top8 = computeQualifierTop8(state);
  const plan = top8.plan;
  const activeRound = resolveActiveQualifierRound(state, plan);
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
    tie: tieContext(state, activeRound),
    qualifierRankings: {
      stage1: top8.stage1Rank,
      revival: top8.revivalRank,
      groupA: top8.groupARank,
      groupB: top8.groupBRank,
    },
    canStartRevival: canStartRevival(state.qualifier),
    groupAReady: plan === 'plan-b' && !qualifierBlocker(state, 'groupA', top8.groupARank),
    groupBReady: plan === 'plan-b' && !qualifierBlocker(state, 'groupB', top8.groupBRank),
    canLockAfterRevival: plan === 'plan-a' && Boolean(state.qualifier.stage1Qualified) &&
      !qualifierBlocker(state, 'revival', top8.revivalRank),
    computedTop8: top8.seededTop8,
    qualifierWarnings: top8.warnings,
    linkPlayGroups,
    matchEvaluations,
    finalStandings,
    bracketFields: BRACKET_FIELDS,
    vacancies: tempState.tournament.vacancies,
    briefingLockedPlan: resolveLockedBriefingPlan(state),
  };
}

export function buildOperatorState(state) {
  const cloned = stripPlayerRatings(structuredClone(state));
  const derived = computeDerivedSnapshot(cloned);
  derived.finalHostOptions = finalHostOptions(state);
  derived.nextTieNumber = allTies(state).length + 1;
  derived.nextTieSong = fixedTies[derived.nextTieNumber - 1];
  derived.nonReservedChartIds = nonReservedChartIds(state);
  const reserved = hostCharts(state);
  for (const match of cloned.tournament.matches) {
    if (invalidDraw(state, match, reserved)) match.songSelection.requiresRedraw = true;
  }
  return {
    ...cloned,
    captureStatus: captureStatus(cloned, derived),
    derived,
    overlayPayload: toArcaeaOverlayPayload(cloned),
    serverNow: Date.now(),
  };
}

export function buildPublicState(state, { hostMatchId } = {}) {
  const sanitized = stripPlayerRatings(structuredClone(state));
  delete sanitized.vote;
  delete sanitized.captureSources;
  delete sanitized.refereeLog;
  for (const player of sanitized.qualifier.players) delete player.dqReason;
  delete sanitized.broadcast?.media?.final;
  delete sanitized.broadcast?.media?.reveals;
  const reserved = hostCharts(state);
  for (const m of sanitized.tournament.matches) {
    if (!invalidDraw(state, m, reserved)) continue;
    Object.assign(m.songSelection, {requiresRedraw:true, drawnPool:[], p1Ban:null,p2Ban:null,
      p1Pick:null,p2Pick:null,preview:null,hostRevealed:false,drawStartedAt:null});
    m.songs[0] = m.songs[1] = null;
    if (sanitized.tournament.currentMatchId === m.id) sanitized.broadcast.roulette = {active:false};
  }
  for (const match of [...(sanitized.tournament?.matches || []), ...(sanitized.matches || [])]) {
    const sel = match.songSelection || {};
    const hasSecret = Boolean(sel.hostPick);
    const revealed = Boolean(sel.hostRevealed);
    match.hostPickStatus = !hasSecret ? 'unset' : (revealed ? 'revealed' : 'designated-hidden');
    if (hostMatchId && match.id === hostMatchId) {
      match.hasRevealVideo = Boolean(state.broadcast.media?.reveals?.some(clip => clip.songId === sel.hostPick));
    }
    if (!revealed && match.id !== hostMatchId) {
      if (match.songSelection) {
        match.songSelection.hostPick = null;
      }
      if (Array.isArray(match.songs) && match.songs.length >= 3) {
        match.songs[2] = null;
      }
    }
  }
  // Host entries are ordered by match. Do not leak that list through the
  // public chart catalogue or the preview playlist before the reveal.
  const visible = new Set([
    ...sanitized.qualifier.stage1Songs, ...sanitized.qualifier.stage2Songs,
    ...sanitized.qualifier.tiebreaks.map(t => t.songId),
    ...sanitized.tournament.matches.flatMap(m => [...m.songs, ...m.songSelection.drawnPool, ...m.tiebreaks.map(t => t.songId)]),
  ]);
  if (hostMatchId !== 'GF') sanitized.library = sanitized.library.filter(s => visible.has(s.id) || (s.eligible !== false &&
    !['host', 'gf-pool', 'reserve'].includes(s.pool) && !(s.pool === 'de-pool' && reserved.has(chartIdentity(s)))));
  const media = sanitized.broadcast.media;
  if (media?.songs) {
    const ids = new Set(sanitized.library.map(s => s.id));
    media.songs = media.songs.filter(c => ids.has(c.songId));
  }
  const derived = computeDerivedSnapshot(sanitized);
  if (hostMatchId === 'GF') derived.finalHostOptions = finalHostOptions(state);
  return {
    ...sanitized,
    derived,
    overlayPayload: toArcaeaOverlayPayload(sanitized),
    serverNow: Date.now(),
  };
}

function hasQualifierScores(q) {
  return q.players.some((p) => Object.values(p.scores).some((row) => row.some((score) => score != null)));
}

function chartLocked(state, id) {
  const q = state.qualifier;
  return fixedTies.includes(id) || q.retiredTies?.some(t => t.songId === id) ||
    ((q.drawnAt != null || hasQualifierScores(q)) && [...q.stage1Songs, ...q.stage2Songs].includes(id)) ||
    q.tiebreaks.some((tb) => tb.songId === id) || state.tournament.matches.some((m) =>
      m.songs.includes(id) || m.songSelection.drawnPool.includes(id) || m.tiebreaks.some((tb) => tb.songId === id));
}

function makePlayer(input, previous, number) {
  const p = { ...previous, ...input };
  const blank = () => Object.fromEntries([...VALID_ROUNDS].map((round) => [round, [null, null, null]]));
  return {
    ...previous,
    id: p.id || `p-${randomUUID().slice(0, 8)}`,
    checkInNo: number,
    name: String(p.name || `Player ${number}`).trim(),
    uid: String(p.uid || '000 000 000').trim(),
    partner: String(p.partner || 'Hikari').trim(),
    portrait: String(p.portrait || '/assets/placeholders/partner-light.svg').trim(),
    group: ['A', 'B'].includes(input.group) ? input.group : (number % 2 ? 'A' : 'B'),
    dq: Boolean(p.dq),
    scores: previous?.scores || blank(),
    judgements: previous?.judgements || blank(),
  };
}

function requireRevealedLineup(match, scene) {
  if (scene !== 'double-elimination-waiting' && scene !== 'double-elimination-match') return;
  if (match && !match.isGrandFinal && match.status !== 'completed' && !match.songSelection.hostRevealed) {
    throw Error('Reveal the host track before starting the match.');
  }
}

// Unrelated cues and other competitors may change while a score is being typed.
function checkScorecard(payload, saved, judgement, notes) {
  if (payload.expectedEntry !== undefined &&
      JSON.stringify(payload.expectedEntry) !== JSON.stringify([saved, judgement, notes])) {
    throw Error('Scorecard changed at another desk. Review the saved entry before editing.');
  }
}

export function applyAction(state, action, { now = Date.now(), cueScene } = {}) {
  if (!action || typeof action !== 'object') {
    throw new Error('Action payload must be an object.');
  }
  const next = stripPlayerRatings(structuredClone(state));
  const type = String(action.type || '').trim();
  const payload = action.payload && typeof action.payload === 'object' ? action.payload : action;

  if (payload.expectedRevision !== undefined && payload.expectedRevision !== state.revision) {
    throw new Error('The event has changed. Review the current cue before continuing.');
  }

  if (applyMediaAction(next, type, payload, now)) return next;
  if (applyCaptureAction(next, type, payload, now, computeDerivedSnapshot)) return next;

  switch (type) {
    case 'take-cue': {
      // Commit the new slot, stage and on-air scene together, with one SSE frame.
      let prepared = next;
      if (payload.startGroupB) {
        const q = next.qualifier;
        if (payload.scene !== 'qualifier-waiting' || payload.matchId || payload.groupIndex !== undefined ||
            payload.songSlot !== undefined || resolveQualifierPlan(q) !== 'plan-b' || q.activeRound !== 'groupA' ||
            q.seededTop8.length || q.players.some(p => sumPlayerRound(p, 'groupB').songsPlayed))
          throw Error('Start Group B once after Group A.');
        qualifierReady(next, 'groupA');
        prepared = applyAction(next, { type: 'set-qualifier-round', round: 'groupB' }, { now, cueScene: payload.scene });
        if (!getQualifierLinkPlayGroups(prepared).length) throw Error('No Group B batch to call.');
      } else if (payload.startRevival) {
        const q = next.qualifier;
        if (payload.scene !== 'qualifier-waiting' || payload.matchId || payload.groupIndex !== undefined ||
            payload.songSlot !== undefined || !canStartRevival(q)) {
          throw new Error('Revival can only start once after Stage 1 confirmation.');
        }
        prepared = applyAction(next, { type: 'set-qualifier-round', round: 'revival' }, { now, cueScene: payload.scene });
        if (!getQualifierLinkPlayGroups(prepared).length) throw new Error('No Revival batch to call.');
      } else if (payload.matchId) {
        prepared = applyAction(prepared, { type: 'select-match', matchId: payload.matchId, songSlot: payload.songSlot }, { now, cueScene: payload.scene });
      } else if (payload.groupIndex !== undefined || payload.songSlot !== undefined) {
        prepared = applyAction(prepared, { type: 'set-qualifier-group', groupIndex: payload.groupIndex, songSlot: payload.songSlot }, { now, cueScene: payload.scene });
      }
      if (payload.reveal) {
        if ((payload.matchId || prepared.tournament.currentMatchId) === 'GF')
          throw Error('Reveal Track 3 manually from Song selection.');
        prepared = applyAction(prepared, { type: 'ban-pick-action', matchId: payload.matchId, revealHostPick: true, noMedia: true }, { now });
      }
      return applyAction(prepared, { type: 'set-scene', payload }, { now });
    }
    case 'replace-roster': {
      const q = next.qualifier;
      if (q.drawnAt != null || q.seededTop8.length || q.stage1Qualified || hasQualifierScores(q)) {
        throw new Error('The roster is locked after the draw or scoring.');
      }
      if (!Array.isArray(payload.names) || !payload.names.length || payload.names.length > 64 ||
          payload.names.some((name) => typeof name !== 'string' || !name.trim() || name.trim().length > 64)) {
        throw new Error('Enter one name per line, up to 64 players and 64 characters per name.');
      }
      const names = payload.names.map((name) => name.trim());
      if (new Set(names).size !== names.length) throw new Error('Use distinct competitor names.');
      const previous = new Map(q.players.map((p) => [p.name, p]));
      const used = new Set(q.players.map(p => p.checkInNo));
      let nextNumber = 1;
      q.players = names.map(name => {
        const existing = previous.get(name);
        if (existing) return existing;
        while (used.has(nextNumber)) nextNumber++;
        return makePlayer({ name }, null, nextNumber++);
      });
      q.currentGroupIndex = q.currentSongSlot = 0;
      q.activeRound = resolveQualifierPlan(q) === 'plan-b' ? 'groupA' : 'stage1';
      break;
    }
    case 'apply-library-preset': {
      const q = next.qualifier;
      if (q.drawnAt != null || q.seededTop8.length || hasQualifierScores(q) || q.tiebreaks.length ||
          next.tournament.matches.some(m => matchHasActivity(m) || m.songSelection.drawnPool.length || m.songs.slice(0, 2).some(Boolean))) throw new Error('The preset is only available before the draw or scoring.');
      const preset = createDefaultArcaeaState();
      next.library = preset.library;
      next.broadcast.media = { ...next.broadcast.media, songs: preset.broadcast.media.songs };
      for (const match of next.tournament.matches) {
        const fresh = preset.tournament.matches.find(m => m.id === match.id);
        match.songs = fresh.songs;
        match.songSelection = fresh.songSelection;
      }
      q.stage1Songs = preset.qualifier.stage1Songs;
      q.stage2Songs = preset.qualifier.stage2Songs;
      break;
    }
    case 'standings-page': {
      if (next.scene !== 'qualifier-standings') throw new Error('Show qualifier standings first.');
      const board = next.broadcast.standings;
      if (board?.reveal && Number.isFinite(board.startedAt) && now < board.startedAt) {
        throw new Error('Wait for the batch reveal to finish or skip it first.');
      }
      const { qualifierRankings, activeRound } = computeDerivedSnapshot(next);
      const count = board?.completedOnly
        ? qualifierRankings[activeRound].rows.filter(r => !r.dq && r.songsPlayed === 3).length
        : qualifierRankings[activeRound].rows.length;
      const { elapsed, hold, duration, distance, offset, reducedPage, stepMs } = ScoreRules.standingsScroll(board, count, now);
      const command = payload.command;
      if (!['next', 'previous', 'pause', 'play', 'restart'].includes(command)) throw new Error('Unknown standings command.');
      let position = elapsed;
      const restart = command === 'restart' || (command === 'play' && elapsed >= hold + duration);
      if (restart) position = 0;
      if (distance && (command === 'next' || command === 'previous')) {
        const delta = command === 'next' ? 4 : -4;
        reducedPage.offset = Math.max(0, Math.min(distance, reducedPage.offset + delta));
        reducedPage.delay = stepMs;
        const fraction = Math.max(0, Math.min(1, (offset + delta) / distance));
        // Invert smoothstep so manual steps still cover exactly four rows.
        position = hold + duration * (0.5 - Math.sin(Math.asin(1 - 2 * fraction) / 3));
      }
      next.broadcast.standings = { completedOnly: !!board?.completedOnly, elapsed: position, startedAt: ['play', 'restart'].includes(command) ? now : null };
      if (!restart && distance) next.broadcast.standings.reducedPage = reducedPage;
      break;
    }

    case 'set-scene': {
      const scene = String(payload.scene || '').trim();
      if (scene === 'grand-final-video' &&
          !next.tournament.matches.find(m => m.id === 'GF')?.songSelection.hostRevealed)
        throw Error('Reveal Track 3 manually before playing the Grand Final video.');
      requireRevealedLineup(next.tournament.matches.find(m => m.id === next.tournament.currentMatchId), scene);
      if (!VALID_SCENE_IDS.has(scene)) throw new Error(`Invalid scene "${scene}".`);
      if (next.scene !== scene) {
        next.broadcast.countdown.active = false;
        next.broadcast.roulette.active = false;
      }
      const b = next.broadcast;
      const current = next.tournament.matches.find(m => m.id === next.tournament.currentMatchId);
      if (scene === 'match-call') {
        if (!current || current.isGrandFinal || current.status === 'completed' || current.tiebreaks.length ||
            !current.players.every(id => id && next.qualifier.players.some(p => p.id === id && !p.dq)))
          throw Error('Choose a playable double elimination pair before calling players.');
        current.called = true;
        b.matchCall = { id: current.id, players: [...current.players], startedAt: now };
      } else {
        if (scene === 'song-selection' && next.scene === 'match-call' &&
            (b.matchCall?.id !== current?.id || !current?.players.every((id,i) => id === b.matchCall?.players?.[i])))
          throw Error('Call the selected pair before entering Song Selection.');
        delete b.matchCall;
      }
      if (scene === 'song-selection' && next.scene === 'match-call') b.selectionEntryAt = now;
      else delete b.selectionEntryAt;
      if (scene === 'intermission') {
        if (next.scene.startsWith('qualifier-')) {
          b.resumeQualifier = { scene:next.scene, round:next.qualifier.activeRound, group:next.qualifier.currentGroupIndex,
            slot:next.qualifier.currentSongSlot, tieId:b.tieId, tieGroup:b.tieGroup };
        }
      } else delete b.resumeQualifier;
      const qualifying = scene.startsWith('qualifier-');
      const round = resolveActiveQualifierRound(next, resolveQualifierPlan(next.qualifier));
      const tie = tieContext({ ...next, stage: payload.stage || next.stage }, round);
      const announcement = scene.endsWith('-tiebreak-announcement');
      const tieResult = scene === 'qualifier-result' || scene === 'song-result';
      const tieScene = announcement || tieResult || /^(qualifier|double-elimination)-(waiting|match|processing)$/.test(scene);
      const useTie = tieScene && tie && qualifying === ((payload.stage || next.stage) === 'qualifier') &&
        (announcement || payload.tieId || !tie.confirmed || tie.onAir);
      if (payload.tieId && (!useTie || payload.tieId !== tie.id)) throw Error('Review the current tiebreak.');
      if (useTie) {
        const index = payload.tieGroup ?? tie.index;
        if (!Number.isInteger(index) || !tie.groups[index]) throw Error('Invalid tiebreak group.');
        if (tieResult && !tie.confirmed) throw Error('Confirm the tiebreak scores first.');
        b.tieId = tie.id;
        b.tieGroup = index;
      } else {
        delete b.tieId;
        delete b.tieGroup;
      }
      if (scene === 'qualifier-result' && !useTie) {
        const activeRound = resolveActiveQualifierRound(next, resolveQualifierPlan(next.qualifier));
        const group = getQualifierLinkPlayGroups(next, activeRound)[next.qualifier.currentGroupIndex];
        if (!group?.players.length || group.players.some(p =>
          !p.dq && !Number.isFinite(p.scores[activeRound][next.qualifier.currentSongSlot]))) {
          throw Error('Enter all scores for the current group and track before showing results.');
        }
      }
      if (scene === 'qualifier-standings') {
        b.standings = payload.standingsView === 'reveal'
          ? { ...startStandingsReveal(next, now), completedOnly: true }
          : { elapsed: 0, startedAt: now, completedOnly: payload.standingsView === 'skip' };
      } else delete b.standings;
      if (scene === 'qualifier-waiting') {
        if (next.scene !== 'qualifier-waiting' || !Number.isSafeInteger(b.waitingStartedAt)) {
          const transition = next.scene === 'qualifier-waiting' ? 'cut' : b.transition;
          const leadIn = transition === 'shutter' ? 920 : transition === 'crystal-beam' ? 620 : 0;
          b.waitingStartedAt = now + leadIn;
        }
      } else delete b.waitingStartedAt;
      delete b.bracketPlay;
      if (scene === 'bracket') {
        if (payload.bracketView === 'replay' || (!payload.bracketView && b.bracketPending)) {
          b.bracketPlay = b.bracketLatest;
        }
        delete b.bracketPending;
      }
      if (scene === 'rules-briefing') {
        const lockedPlan = resolveLockedBriefingPlan(next);
        if (next.scene !== 'rules-briefing' || payload.restartBriefing || !b.briefing) {
          const transition = next.scene === 'rules-briefing' ? 'cut' : b.transition;
          const leadIn = transition === 'shutter' ? 920 : transition === 'crystal-beam' ? 620 : 0;
          b.briefing = {
            sessionId: `brf-${randomUUID().slice(0, 8)}`,
            plan: lockedPlan || RulesBriefingData.normalizePlan(payload.briefingPlan) || null,
            planLocked: Boolean(lockedPlan),
            stepId: 'O1',
            seq: 1,
            startedAt: now + leadIn,
            settled: false,
          };
        } else if (lockedPlan) {
          b.briefing = {
            ...b.briefing,
            plan: lockedPlan,
            planLocked: true,
          };
        }
      } else delete b.briefing;
      if (STANDBY_TIMER_SCENES.has(scene) && next.scene !== scene) {
        const timer = b.standbyTimers?.[scene];
        if (timer && Number.isFinite(timer.targetAt) && timer.targetAt <= now) {
          b.standbyTimers = normaliseStandbyTimers(b);
          b.standbyTimers[scene] = null;
        }
      }
      if (scene === 'double-elimination-waiting') {
        const m = next.tournament.matches.find(item => item.id === next.tournament.currentMatchId);
        const slot = next.tournament.currentSongSlot;
        if (m && !m.isGrandFinal && !useTie && m.songs[slot] && m.songSelection.hostRevealed) {
          const lead = next.scene === scene || b.transition === 'cut' ? 0 : b.transition === 'shutter' ? 920 : 620;
          b.readyPreview = { matchId: m.id, slot, startedAt: now + lead };
        } else delete b.readyPreview;
      } else delete b.readyPreview;
      next.scene = scene;
      if (payload.stage) {
        if (!['qualifier','double-elimination'].includes(payload.stage)) throw new Error('Invalid competition stage.');
        next.stage = payload.stage;
      }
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
      if (next.scene !== 'qualifier-match' && next.scene !== 'double-elimination-match') {
        throw new Error('Switch to gameplay before starting the countdown.');
      }
      const cd = next.broadcast.countdown;
      if (cd.active && now < cd.startedAt + cd.durationMs) throw new Error('Countdown already running.');
      next.broadcast.countdown = {
        active: true,
        startedAt: now,
        durationMs: Math.max(1000, Number(payload.durationMs) || 4500),
        label: String(payload.label || 'MATCH STARTING'),
      };
      break;
    }

    case 'clear-countdown': {
      next.broadcast.countdown = {
        active: false,
        startedAt: null,
        durationMs: 4500,
        label: 'MATCH STARTING',
      };
      break;
    }

    case 'set-standby-timer': {
      const scene = String(payload.scene || '').trim();
      if (!STANDBY_TIMER_SCENES.has(scene)) {
        throw new Error('Choose start or intermission for standby countdown.');
      }
      next.broadcast.standbyTimers = normaliseStandbyTimers(next.broadcast);
      if (payload.clear === true) {
        next.broadcast.standbyTimers[scene] = null;
        break;
      }
      let totalSeconds;
      if (payload.durationSeconds !== undefined) {
        if (typeof payload.durationSeconds === 'boolean' || String(payload.durationSeconds).trim() === '') {
          throw new Error('Enter a countdown between 1 second and 12 hours.');
        }
        totalSeconds = Number(payload.durationSeconds);
        if (!Number.isSafeInteger(totalSeconds)) {
          throw new Error('Enter a countdown between 1 second and 12 hours.');
        }
      } else {
        if (typeof payload.minutes === 'boolean' || typeof payload.seconds === 'boolean') {
          throw new Error('Enter a countdown between 1 second and 12 hours.');
        }
        const rawMin = payload.minutes === undefined || String(payload.minutes).trim() === '' ? 0 : Number(payload.minutes);
        const rawSec = payload.seconds === undefined || String(payload.seconds).trim() === '' ? 0 : Number(payload.seconds);
        if (!Number.isSafeInteger(rawMin) || !Number.isSafeInteger(rawSec) ||
            rawMin < 0 || rawMin > 720 || rawSec < 0 || rawSec > 59) {
          throw new Error('Enter valid minutes (0–720) and seconds (0–59).');
        }
        totalSeconds = rawMin * 60 + rawSec;
      }
      if (!Number.isSafeInteger(totalSeconds) || totalSeconds < 1 || totalSeconds > MAX_STANDBY_TIMER_SECONDS) {
        throw new Error('Enter a countdown between 1 second and 12 hours.');
      }
      const durationMs = totalSeconds * 1000;
      next.broadcast.standbyTimers[scene] = {
        startedAt: now,
        targetAt: now + durationMs,
        durationMs,
      };
      break;
    }

    case 'clear-standby-timer': {
      const scene = String(payload.scene || '').trim();
      if (!STANDBY_TIMER_SCENES.has(scene)) {
        throw new Error('Choose start or intermission for standby countdown.');
      }
      next.broadcast.standbyTimers = normaliseStandbyTimers(next.broadcast);
      next.broadcast.standbyTimers[scene] = null;
      break;
    }

    case 'briefing-action': {
      if (next.scene !== 'rules-briefing' || !next.broadcast.briefing) {
        throw new Error('Start Rules Briefing first.');
      }
      const b = next.broadcast.briefing;
      if (payload.fromStepId !== undefined && payload.fromStepId !== b.stepId) {
        throw new Error('Briefing step has changed.');
      }
      const lockedPlan = resolveLockedBriefingPlan(next);
      const effectivePlan = lockedPlan || RulesBriefingData.normalizePlan(b.plan);
      const actionType = String(payload.action || '').trim();

      if (actionType === 'confirm-plan') {
        if (lockedPlan) {
          throw new Error('Tournament qualifier plan is locked.');
        }
        const plan = RulesBriefingData.normalizePlan(payload.plan);
        if (!plan) throw new Error('Choose Plan A or Plan B.');
        if (plan === b.plan) break;
        const currentChap = RulesBriefingData.getChapter(b.stepId).id;
        let nextStepId = b.stepId;
        if (currentChap === 'qualifiers' && plan !== b.plan) {
          nextStepId = plan === 'plan-a' ? 'A1' : 'B1';
        }
        next.broadcast.briefing = {
          ...b,
          plan,
          planLocked: false,
          stepId: nextStepId,
          ...(nextStepId !== b.stepId ? { seq: b.seq + 1, startedAt: now, settled: false } : {}),
        };
        break;
      }

      if (actionType === 'next') {
        if (!effectivePlan && b.stepId === 'O2') {
          throw new Error('Confirm Plan A or Plan B before advancing past Overview.');
        }
        const nextStepId = RulesBriefingData.getNextStep(b.stepId, effectivePlan);
        if (!nextStepId) {
          throw new Error('Briefing is complete. Select Go to Qualifiers to proceed.');
        }
        const prevChap = RulesBriefingData.getChapter(b.stepId).id;
        const nextChap = RulesBriefingData.getChapter(nextStepId).id;
        const transition = next.broadcast.transition;
        const leadIn = prevChap !== nextChap
          ? (transition === 'shutter' ? 920 : transition === 'crystal-beam' ? 620 : 0)
          : 0;
        next.broadcast.briefing = {
          ...b,
          plan: effectivePlan,
          planLocked: Boolean(lockedPlan),
          stepId: nextStepId,
          seq: b.seq + 1,
          startedAt: now + leadIn,
          settled: false,
        };
        break;
      }

      if (actionType === 'prev') {
        const prevStepId = RulesBriefingData.getPreviousStep(b.stepId, effectivePlan);
        if (!prevStepId) {
          throw new Error('Already at the first briefing step.');
        }
        next.broadcast.briefing = {
          ...b,
          plan: effectivePlan,
          planLocked: Boolean(lockedPlan),
          stepId: prevStepId,
          seq: b.seq + 1,
          startedAt: now,
          settled: true,
        };
        break;
      }

      if (actionType === 'replay') {
        next.broadcast.briefing = {
          ...b,
          plan: effectivePlan,
          planLocked: Boolean(lockedPlan),
          seq: b.seq + 1,
          startedAt: now,
          settled: false,
        };
        break;
      }

      if (actionType === 'skip') {
        return applyAction(next, { type: 'set-scene', payload: { scene: 'qualifier-waiting', stage: 'qualifier' } }, { now });
      }

      throw new Error(`Unknown briefing action "${actionType}".`);
    }

    case 'trigger-roulette': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      const poolIds = Array.isArray(payload.poolSongIds) && payload.poolSongIds.length
        ? payload.poolSongIds
        : (match?.songSelection?.drawnPool?.length ? match.songSelection.drawnPool : next.library.slice(0, 8).map((s) => s.id));
      const winnerId = payload.winnerSongId && poolIds.includes(payload.winnerSongId)
        ? payload.winnerSongId
        : poolIds[Math.floor(Math.random() * poolIds.length)];
      next.broadcast.roulette = {
        active: true,
        startedAt: now,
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
      if (payload.stage !== undefined) {
        if (!['qualifier', 'double-elimination'].includes(payload.stage)) throw new Error('Invalid competition stage.');
        next.stage = payload.stage;
      }
      const allowed = ['title', 'subtitle', 'organiser', 'organiserZH', 'message', 'date', 'time', 'venue', 'pic', 'theme'];
      for (const k of allowed) {
        if (payload[k] !== undefined) {
          if (k === 'theme' && !VALID_THEMES.has(payload[k])) throw new Error(`Invalid theme "${payload[k]}".`);
          next.event[k] = String(payload[k]);
        }
      }
      if (payload.prizes !== undefined) {
        if (!Array.isArray(payload.prizes) || payload.prizes.some(prize => !prize || typeof prize.prize !== 'string')) throw new Error('Invalid prize list.');
        next.event.prizes = payload.prizes;
      }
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
      if (pool === 'de-pool') ScoreRules.difficultyBucket(s);
      const songObj = {
        id,
        title: String(s.title || 'Untitled Track').trim(),
        artist: String(s.artist || 'Unknown Artist').trim(),
        bpm: String(s.bpm || '170').trim(),
        difficulty,
        level: String(s.level || '10').replace(/\+$/, ''),
        plus: Boolean(s.plus || String(s.level || '').endsWith('+')),
        constant: s.constant != null && s.constant !== '' && Number.isFinite(Number(s.constant)) ? Number(s.constant) : null,
        totalNotes,
        pool,
        art: String(s.art || `/assets/placeholders/jacket-${difficulty === 'BYD' ? 'beyond' : (difficulty === 'ETR' ? 'eternal' : 'conflict')}.svg`).trim(),
        eligible: s.eligible !== false,
      };
      const idx = next.library.findIndex((item) => item.id === id);
      if (idx >= 0 && chartLocked(next, id)) throw new Error('This chart is in use by a draw or result.');
      if (idx >= 0) next.library[idx] = { ...next.library[idx], ...songObj };
      else next.library.push(songObj);
      break;
    }

    case 'delete-song': {
      const id = String(payload.id || '').trim();
      if (chartLocked(next, id) || [...next.qualifier.stage1Songs, ...next.qualifier.stage2Songs].includes(id)) {
        throw new Error('Remove this chart from the tournament sets before deleting it.');
      }
      next.library = next.library.filter((s) => s.id !== id);
      break;
    }

    case 'set-qualifier-batch-size': {
      const q = next.qualifier;
      if (q.drawnAt != null || q.seededTop8.length || q.stage1Qualified || hasQualifierScores(q)) {
        throw new Error('Choose the batch size before drawing or scoring.');
      }
      if (![2, 3].includes(payload.size)) throw new Error('Choose two or three webcams.');
      q.batchSize = payload.size;
      q.currentGroupIndex = q.currentSongSlot = 0;
      break;
    }

    case 'set-qualifier-plan': {
      const plan = String(payload.plan || 'auto');
      if (!['auto', 'plan-a', 'plan-b'].includes(plan)) throw new Error(`Invalid qualifier plan "${plan}".`);
      if (next.qualifier.drawnAt != null || next.qualifier.seededTop8.length || next.qualifier.stage1Qualified) {
        throw new Error('The registered field determines the plan after the draw.');
      }
      next.qualifier.plan = plan;
      next.qualifier.currentGroupIndex = 0;
      const resolved = resolveQualifierPlan(next.qualifier);
      if (resolved === 'plan-b' && (next.qualifier.activeRound === 'stage1' || next.qualifier.activeRound === 'revival')) {
        next.qualifier.activeRound = 'groupA';
      } else if (resolved === 'plan-a' && (next.qualifier.activeRound === 'groupA' || next.qualifier.activeRound === 'groupB')) {
        next.qualifier.activeRound = 'stage1';
      }
      break;
    }

    case 'set-qualifier-round': {
      if (!cueScene && next.scene === 'qualifier-result') throw Error('Leave the track result before changing round.');
      const round = String(payload.round || 'stage1');
      if (!VALID_ROUNDS.has(round)) throw new Error(`Invalid qualifier round "${round}".`);
      if (round === 'revival' && !next.qualifier.stage1Qualified) throw new Error('Confirm Stage 1 before calling Revival.');
      next.qualifier.activeRound = round;
      next.qualifier.currentGroupIndex = 0;
      next.qualifier.currentSongSlot = 0;
      break;
    }

    case 'set-qualifier-group': {
      if (payload.groupIndex !== undefined) {
        const groupIndex = Number(payload.groupIndex);
        const groups = getQualifierLinkPlayGroups(next);
        if (!Number.isInteger(groupIndex) || !groups[groupIndex]) throw new Error('Choose a qualifier batch.');
        if (next.qualifier.drawnAt != null) {
          const round = next.qualifier.activeRound;
          const firstIncomplete = groups.findIndex((group) => group.players.some((p) => !p.dq && sumPlayerRound(p, round).songsPlayed !== 3));
          if (firstIncomplete >= 0 && groupIndex > firstIncomplete) throw new Error('Finish the earlier qualifier batches first.');
        }
        next.qualifier.currentGroupIndex = groupIndex;
      }
      if (payload.songSlot !== undefined) {
        if (![0,1,2].includes(Number(payload.songSlot))) throw new Error('Invalid qualifier slot.');
        next.qualifier.currentSongSlot = Number(payload.songSlot);
      }
      if (!cueScene && next.scene === 'qualifier-result') {
        const round = resolveActiveQualifierRound(next, resolveQualifierPlan(next.qualifier));
        const group = getQualifierLinkPlayGroups(next, round)[next.qualifier.currentGroupIndex];
        if (next.broadcast.tieId || !group || group.players.some(p => !p.dq && !Number.isFinite(p.scores[round][next.qualifier.currentSongSlot])))
          throw Error('Leave the track result before switching to an unscored track.');
      }
      break;
    }

    case 'set-qualifier-songs': {
      const q = next.qualifier;
      if (q.drawnAt != null || q.seededTop8.length || hasQualifierScores(q)) {
        throw new Error('The qualifier sets are locked after the draw or scoring.');
      }
      const first = payload.stage1Songs ?? q.stage1Songs;
      const second = payload.stage2Songs ?? q.stage2Songs;
      validateQualifierSets(next, first, second);
      q.stage1Songs = [...first];
      q.stage2Songs = [...second];
      break;
    }

    case 'draw-qualifier-order': {
      const q = next.qualifier;
      if (q.drawnAt != null || !q.players.length || q.seededTop8.length || q.stage1Qualified || hasQualifierScores(q)) {
        throw new Error('Draw the registered roster once, before scoring.');
      }
      validateQualifierSets(next, q.stage1Songs, q.stage2Songs);
      if (payload.useNumbers) {
        q.players.sort((a,b) => a.checkInNo - b.checkInNo);
        const numbers = q.players.map(p => p.checkInNo);
        if (numbers.some(n => !Number.isSafeInteger(n) || n < 1) || new Set(numbers).size !== numbers.length) {
          throw new Error('Use a unique positive check-in number for each player.');
        }
      } else {
        q.players = shuffleWithSeed(q.players, payload.seed ?? randomUUID());
      }
      q.players.forEach((player, index) => {
        player.group = index % 2 === 0 ? 'A' : 'B';
      });
      q.drawnAt = now;
      q.activeRound = resolveQualifierPlan(q) === 'plan-b' ? 'groupA' : 'stage1';
      q.currentGroupIndex = 0;
      q.currentSongSlot = 0;
      break;
    }

    case 'adjudicate-qualifier': {
      const { round, order = [] } = payload;
      if (!VALID_ROUNDS.has(round) || next.qualifier.seededTop8.length || (round === 'stage1' && next.qualifier.stage1Qualified)) {
        throw new Error('Choose a qualifying round that is still open.');
      }
      const tied = rankQualifierRound(next, round).tiedPlayerIds;
      if (!Array.isArray(order) || order.length !== tied.length || new Set(order).size !== order.length || !order.every((id) => tied.includes(id))) {
        throw new Error('List all tied competitors at the Top 4 cutoff in ACA-approved order.');
      }
      for (const tb of next.qualifier.tiebreaks) {
        if (tb.round === round && !tb.confirmed) tb.voided = true;
      }
      (next.qualifier.adjudications ??= {})[round] = { order, reason: decisionReason(payload.reason), at: now };
      break;
    }

    case 'confirm-qualifier-stage1': {
      if (resolveQualifierPlan(next.qualifier) !== 'plan-a' || next.qualifier.stage1Qualified || next.qualifier.seededTop8.length) {
        throw new Error('Stage 1 is already confirmed or unavailable in this plan.');
      }
      next.qualifier.stage1Qualified = qualifierReady(next, 'stage1').slice(0, 4).map((row) => row.playerId);
      break;
    }

    case 'set-check-in-numbers': {
      const q = next.qualifier;
      if (q.drawnAt != null || q.seededTop8.length || q.stage1Qualified) {
        throw new Error('The roster is locked after the draw or confirmation.');
      }
      const { entries, expectedRevision } = payload;
      if (!Number.isSafeInteger(expectedRevision) || !Array.isArray(entries) ||
          !entries.length || entries.length !== q.players.length) {
        throw new Error('Review the full roster before saving check-in numbers.');
      }
      // Check the final assignment, so swaps and longer cycles never need a temporary number.
      const numbers = new Map(entries.map(row => [row?.playerId, row?.checkInNo]));
      if (numbers.size !== entries.length || q.players.some(p => !numbers.has(p.id))) {
        throw new Error('The player list has changed. Reopen the number editor.');
      }
      if (new Set(numbers.values()).size !== entries.length ||
          entries.some(row => !Number.isSafeInteger(row.checkInNo) || row.checkInNo < 1)) {
        throw new Error('Use a different positive whole number for each player.');
      }
      for (const p of q.players) p.checkInNo = numbers.get(p.id);
      break;
    }

    case 'upsert-player': {
      const p = payload.player || payload;
      const id = String(p.id || '').trim() || `p-${randomUUID().slice(0, 6)}`;
      const existingIdx = next.qualifier.players.findIndex((item) => item.id === id);
      const existing = existingIdx >= 0 ? next.qualifier.players[existingIdx] : null;
      if (next.qualifier.drawnAt != null || next.qualifier.seededTop8.length || next.qualifier.stage1Qualified) {
        throw new Error('The roster is locked after the draw or confirmation.');
      }
      const nextNo = Number.isFinite(Number(p.checkInNo))
        ? Number(p.checkInNo)
        : (existing?.checkInNo ?? (Math.max(0, ...next.qualifier.players.map(player => player.checkInNo)) + 1));

      if (!Number.isSafeInteger(nextNo) || nextNo < 1 || next.qualifier.players.some((other) => other.id !== id && other.checkInNo === nextNo)) {
        throw new Error('Choose an unused positive player number.');
      }
      const playerObj = makePlayer({ ...p, id }, existing, nextNo);
      if (existingIdx >= 0) next.qualifier.players[existingIdx] = playerObj;
      else next.qualifier.players.push(playerObj);
      break;
    }

    case 'delete-player': {
      if (next.qualifier.drawnAt != null || next.qualifier.seededTop8.length || next.qualifier.stage1Qualified) {
        throw new Error('Use the arbiter disqualification ruling after the draw.');
      }
      const id = String(payload.id || '').trim();
      next.qualifier.players = next.qualifier.players.filter((p) => p.id !== id);
      break;
    }

    case 'set-player-dq': {
      const player = next.qualifier.players.find((p) => p.id === payload.playerId);
      if (!player) throw new Error(`Unknown player "${payload.playerId}".`);
      if (next.tournament.matches.find((m) => m.id === 'GF')?.status === 'completed' || (!payload.dq && next.qualifier.seededTop8.length)) {
        throw new Error('A settled bracket ruling cannot be changed here.');
      }
      if (payload.dq) {
        player.dqReason = decisionReason(payload.reason);
        player.disqualifiedAt = now;
      } else {
        delete player.dqReason;
        delete player.disqualifiedAt;
      }
      player.dq = Boolean(payload.dq);
      delete player.absentUntil;
      if (next.qualifier.seededTop8.length) advanceDoubleEliminationBracket(next);
      break;
    }

    case 'start-absence-wait': {
      const player = next.qualifier.players.find((p) => p.id === payload.playerId);
      const match = next.tournament.matches.find((m) => m.id === next.tournament.currentMatchId);
      const group = getQualifierLinkPlayGroups(next)[next.qualifier.currentGroupIndex];
      const called = next.qualifier.seededTop8.length
        ? match?.called && match.status !== 'completed' && match.players.includes(player?.id)
        : group?.players.some((p) => p.id === player?.id);
      if (!player || !called || player.dq || player.absentUntil) throw new Error('Choose an eligible competitor in the called batch or match.');
      player.absentUntil = now + ABSENCE_WAIT_MS;
      break;
    }

    case 'mark-player-present': {
      const player = next.qualifier.players.find((p) => p.id === payload.playerId);
      if (!player?.absentUntil || player.absentUntil <= now) throw new Error('This competitor has no active absence wait.');
      delete player.absentUntil;
      if (next.qualifier.seededTop8.length) advanceDoubleEliminationBracket(next);
      break;
    }

    case 'record-qualifier-score': {
      if (next.qualifier.tiebreaks.some(t => t.round === (payload.round || next.qualifier.activeRound))) throw Error('Regular scores are locked after a tiebreak. Use recovery for corrections.');
      const player = next.qualifier.players.find((p) => p.id === payload.playerId);
      if (!player) throw new Error(`Unknown player "${payload.playerId}".`);
      const round = VALID_ROUNDS.has(payload.round) ? payload.round : next.qualifier.activeRound;
      const q = next.qualifier;
      if (q.seededTop8.length || (round === 'stage1' && q.stage1Qualified)) throw new Error('This qualifying result is locked.');
      if (player.dq || player.absentUntil) throw new Error('Choose a present and eligible competitor.');
      if (round === 'revival' && (!q.stage1Qualified || q.stage1Qualified.includes(player.id))) {
        throw new Error('Revival is for eligible competitors remaining after Stage 1 is confirmed.');
      }
      const plan = resolveQualifierPlan(q);
      if (plan === 'plan-b' ? round !== `group${player.group}` : (round !== 'stage1' && round !== 'revival')) {
        throw new Error('This competitor is not assigned to that qualifying round or group.');
      }
      const slot = Number(payload.slot);
      if (![0, 1, 2].includes(slot)) throw new Error('Qualifier song slot must be 0, 1, or 2.');

      const songList = (round === 'revival' || round === 'groupB')
        ? next.qualifier.stage2Songs
        : next.qualifier.stage1Songs;
      const songId = songList[slot];
      if (payload.songId !== undefined && payload.songId !== songId) throw new Error('The qualifying song changed. Review the scorecard.');
      const song = next.library.find((s) => s.id === songId);
      if (!song) throw new Error('Select a qualifying chart for this slot.');
      const totalNotes = song.totalNotes;

      if (!player.scores[round]) player.scores[round] = [null, null, null];
      if (!player.judgements[round]) player.judgements[round] = [null, null, null];
      checkScorecard(payload, player.scores[round][slot], player.judgements[round][slot], totalNotes);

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

    case 'cancel-tiebreak': {
      const owner = next.stage === 'qualifier' ? next.qualifier :
        next.tournament.matches.find(m => m.id === next.tournament.currentMatchId);
      const tb = owner?.tiebreaks.at(-1);
      if (!tb || tb.voided || tb.id !== payload.tieId || tb.confirmed || owner.status === 'completed' ||
          tb.number !== allTies(next).length || Object.values(tb.scores).some(Number.isFinite))
        throw Error('Only the latest unscored tiebreak can be cancelled.');
      // Never allow repeated cancellation to reroll a random song.
      if (tb.number > fixedTies.length) throw Error('Random draws are locked. Use recovery.');
      owner.tiebreaks.pop();
      return applyAction(next, { type: 'set-scene', scene: next.stage === 'qualifier' ? 'qualifier-standings' : 'result' }, { now });
    }
    case 'add-qualifier-tiebreak': {
      const round = VALID_ROUNDS.has(payload.round) ? payload.round : next.qualifier.activeRound;
      if (next.qualifier.seededTop8.length || (round === 'stage1' && next.qualifier.stage1Qualified)) throw new Error('This qualifying result is locked.');
      if (!payload.auto && !nonReservedChartIds(next).includes(payload.songId))
        throw new Error('Choose an eligible non-reserved tiebreak chart.');
      const tied = rankQualifierRound(next, round).tiedPlayerIds;
      if (!tied.length || !Array.isArray(payload.playerIds) || payload.playerIds.length !== tied.length ||
          !tied.every(id=>payload.playerIds.includes(id))) throw Error('Choose the currently tied qualifiers.');
      if (next.qualifier.tiebreaks.some(tb=>tb.round===round && !tb.confirmed && !tb.voided)) throw Error('Confirm the pending tiebreak first.');
      if (rankQualifierRound(next, round).rows.some(r => !r.dq && r.songsPlayed !== 3) ||
          next.qualifier.players.some(p => tied.includes(p.id) && p.absentUntil))
        throw Error('Finish the qualifying round before starting a tiebreak.');
      next.qualifier.tiebreaks.push({
        id: `qtb-${randomUUID().slice(0, 8)}`,
        round,
        ...allocateTie(next, payload),
        playerIds: payload.playerIds,
        scores: {},
        judgements: {},
        confirmed: false,
      });
      break;
    }

    case 'record-qualifier-tiebreak-score': {
      const tb = next.qualifier.tiebreaks.find((t) => t.id === payload.tiebreakId);
      if (!tb) throw new Error(`Unknown qualifier tiebreak "${payload.tiebreakId}".`);
      if (next.qualifier.seededTop8.length || (tb.round === 'stage1' && next.qualifier.stage1Qualified)) throw new Error('This qualifying result is locked.');
      if (tb.voided || tb.confirmed) throw new Error('This tiebreak is already confirmed or superseded.');
      if (payload.songId && payload.songId !== tb.songId) throw Error('The tiebreak chart changed.');
      const tied = rankQualifierRound(next, tb.round).tiedPlayerIds;
      if (tied.length !== tb.playerIds.length || tied.some(id => !tb.playerIds.includes(id)) ||
          next.qualifier.players.some(p => tied.includes(p.id) && p.absentUntil))
        throw Error('The qualifying tie changed. Review the standings.');
      const song = next.library.find((s) => s.id === tb.songId);
      const totalNotes = song?.totalNotes;
      const save = (id, input) => {
        if (!tb.playerIds.includes(id)) throw new Error('Choose a tiebreak competitor.');
        checkScorecard(payload, tb.scores[id], tb.judgements?.[id], totalNotes);
        const entry = computeScoreEntry(typeof input === 'number' ? { score: input } : input, totalNotes);
        tb.scores[id] = entry.score;
        (tb.judgements ??= {})[id] = entry.judgements;
      };
      if (payload.scores && typeof payload.scores === 'object') {
        for (const [id, input] of Object.entries(payload.scores)) save(id, input);
      } else if (payload.playerId) {
        save(payload.playerId, payload);
      }
      if (payload.confirmed && tb.playerIds.some((id) => tb.scores[id] == null)) throw new Error('Enter all tiebreak scores.');
      if (payload.confirmed !== undefined) tb.confirmed = Boolean(payload.confirmed);
      break;
    }

    case 'lock-qualifier-top8': {
      if (next.qualifier.seededTop8.length) throw new Error('The bracket has already been seeded.');
      let seeded;
      if (Array.isArray(payload.seededTop8) && payload.seededTop8.length) {
        const reason = decisionReason(payload.reason);
        seeded = payload.seededTop8.slice(0, 8).map((entry, idx) => ({
          playerId: entry.playerId,
          seed: entry.seed ?? (idx + 1),
          sourceRound: entry.sourceRound || 'manual',
        }));
        if (new Set(seeded.map((entry) => entry.playerId)).size !== seeded.length ||
            new Set(seeded.map((entry) => entry.seed)).size !== seeded.length ||
            seeded.some(({ playerId, seed }) => !Number.isInteger(seed) || seed < 1 || seed > 8 ||
              !next.qualifier.players.some((player) => player.id === playerId && !player.dq && !player.absentUntil))) {
          throw new Error('Use distinct seeds and eligible competitors for an ACA seeding ruling.');
        }
        next.qualifier.seedingDecision = { reason, at: now };
      } else {
        if (resolveQualifierPlan(next.qualifier) === 'plan-a') {
          if (!next.qualifier.stage1Qualified) throw new Error('Confirm Stage 1 before seeding.');
          qualifierReady(next, 'revival');
        } else {
          qualifierReady(next, 'groupA');
          qualifierReady(next, 'groupB');
        }
        seeded = computeQualifierTop8(next).seededTop8;
      }
      if (!seeded.length) throw new Error('At least one eligible player is required to seed the bracket.');
      next.qualifier.seededTop8 = seeded;
      const bySeed = new Map(seeded.map((s) => [s.seed, s.playerId]));
      for (const { id, seedMatchup: [s1, s2] } of OPENING_MATCHES) {
        const m = next.tournament.matches.find((item) => item.id === id);
        if (m && !matchHasActivity(m)) {
          m.players = [bySeed.get(s1) || null, bySeed.get(s2) || null];
          m.seeds = [bySeed.has(s1) ? s1 : null, bySeed.has(s2) ? s2 : null];
        }
      }
      next.stage = 'double-elimination';
      advanceDoubleEliminationBracket(next);
      break;
    }

    case 'draw-vacancy-byes': {
      advanceDoubleEliminationBracket(next);
      const field = next.tournament.vacancies.find((entry) => entry.id === payload.fieldId);
      if (!field) throw new Error('Choose a four-person field awaiting a vacancy draw.');
      const byes = shuffleWithSeed(field.players, payload.seed ?? randomUUID()).slice(0, 4 - field.players.length);
      (next.tournament.vacancyDraws ??= {})[field.id] = { byes, entrants: field.players, at: now };
      advanceDoubleEliminationBracket(next);
      break;
    }

    case 'select-match': {
      const matchId = String(payload.matchId || '');
      const m = next.tournament.matches.find((item) => item.id === matchId);
      if (!m) throw new Error(`Unknown match "${matchId}".`);
      // Atomic cues leave the previous scene in the same revision as the match switch.
      requireRevealedLineup(m, cueScene ?? next.scene);
      const slot = Number(payload.songSlot ?? (matchId === next.tournament.currentMatchId ? next.tournament.currentSongSlot : 0));
      if (![0,1,2].includes(slot)) throw new Error('Invalid match slot.');
      const changing = matchId !== next.tournament.currentMatchId || slot !== next.tournament.currentSongSlot;
      if (!cueScene && changing && next.scene === 'song-result')
        throw Error('Leave the track result before changing match or track.');
      if (m.isGrandFinal && slot === 2 && !m.scores.every(row => row[0] != null && row[1] != null))
        throw Error('Finish both audience tracks before manually selecting Track 3.');
      if (!cueScene && changing && next.scene === 'double-elimination-waiting') {
        if (!m.isGrandFinal && !next.broadcast.tieId && m.songs[slot] && m.songSelection.hostRevealed)
          next.broadcast.readyPreview = { matchId, slot, startedAt: now };
        else delete next.broadcast.readyPreview;
      }
      next.tournament.currentMatchId = matchId;
      if (m.status !== 'completed' && m.players.every((id) => next.qualifier.players.some((p) => p.id === id && !p.dq))) m.called = true;
      next.tournament.currentSongSlot = slot;
      break;
    }

    case 'force-redraw-match-pool':
    case 'draw-match-pool': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      let reason = '';
      if (type === 'force-redraw-match-pool') {
        reason = typeof payload.reason === 'string' ? payload.reason.trim() : '';
        if (!reason || reason.length > 500) throw Error('Give a redraw reason (1–500 characters).');
        if (!Number.isInteger(payload.expectedRevision)) throw Error('Review the current revision before redrawing.');
        const match = next.tournament.matches.find(m=>m.id===matchId);
        if (!match || match.isGrandFinal || (!match.songSelection.drawnPool.length && !drawLocked(match.songSelection))) throw Error('Select an existing DE draw.');
        if (next.broadcast.mediaCue?.matchId === matchId) delete next.broadcast.mediaCue;
      }
      drawMatchSongPool(next, matchId, payload.seed, now, reason);
      next.broadcast.roulette.active = false;
      break;
    }

    case 'skip-song-draw': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find(m => m.id === matchId);
      if (match) delete match.songSelection.drawStartedAt;
      break;
    }

    case 'ban-pick-action': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      if (matchId === 'GF' && next.vote && ['audiencePick1','audiencePick2','audienceMethod'].some(k => payload[k] !== undefined)) {
        if (next.vote.phase !== 'Manual' || (payload.audienceMethod && payload.audienceMethod !== 'mc'))
          throw Error('Use vote confirmation or switch to MC decision.');
      }
      applyBanPickAction(next, matchId, payload, now);
      next.broadcast.roulette.active = false;
      break;
    }

    case 'record-match-score': {
      if (next.tournament.matches.find(m => m.id === (payload.matchId || next.tournament.currentMatchId))?.tiebreaks.length) throw Error('Regular scores are locked after a tiebreak. Use recovery for corrections.');
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      if (!match) throw new Error(`Unknown match "${matchId}".`);
      if (match.status === 'completed') throw new Error('This match result is locked.');
      const slot = Number(payload.slot);
      if (![0, 1, 2].includes(slot)) throw new Error('Match song slot must be 0, 1, or 2.');
      const playerIndex = Number(payload.playerIndex);
      if (![0, 1].includes(playerIndex)) throw new Error('playerIndex must be 0 or 1.');

      const songId = match.songs[slot];
      if (payload.songId !== undefined && payload.songId !== songId) throw new Error('The match song changed. Review the scorecard.');
      if (payload.playerId !== undefined && payload.playerId !== match.players[playerIndex]) throw new Error('The match competitors changed. Review the scorecard.');
      const song = next.library.find((s) => s.id === songId);
      const totalNotes = song?.totalNotes;
      checkScorecard(payload, match.scores[playerIndex][slot], match.judgements[playerIndex][slot], totalNotes);

      if (payload.clear === true) {
        match.scores[playerIndex][slot] = null;
        match.judgements[playerIndex][slot] = null;
      } else {
        if (invalidDraw(next,match)) throw Error('Redraw the invalid candidate pool before scoring.');
        const player = next.qualifier.players.find((p) => p.id === match.players[playerIndex]);
        if (!player || player.dq || player.absentUntil) throw new Error('Choose a present and eligible competitor.');
        if (!match.players.every((id) => next.qualifier.players.some((p) => p.id === id && !p.dq))) {
          throw new Error('This match needs two eligible competitors before play.');
        }
        if (!song || (!match.isGrandFinal && !match.songSelection.hostRevealed) || (slot === 2 && !match.songSelection.hostRevealed)) throw new Error('Reveal the host track before scoring this match.');
        if (!match.isGrandFinal && slot < 2 && !scoredSlot(match,slot) &&
            (song.eligible === false || hostCharts(next).has(chartIdentity(song))))
          throw Error('Cannot start a reserved or disabled player track.');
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
      if (match.status === 'completed') throw new Error('This match result is locked.');
      if (!payload.auto && !nonReservedChartIds(next).includes(payload.songId))
        throw new Error('Choose an eligible non-reserved tiebreak chart.');
      if (!evaluateMatchOutcome(match).tiebreakRequired) throw Error('A completed three-track tie is required.');
      if (match.tiebreaks.some(tb=>!tb.confirmed)) throw Error('Confirm the pending tiebreak first.');
      match.tiebreaks.push({
        id: `mtb-${randomUUID().slice(0, 8)}`,
        ...allocateTie(next, payload),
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
      if (match.status === 'completed') throw new Error('This match result is locked.');
      const tb = payload.tiebreakId ? match.tiebreaks.find((t) => t.id === payload.tiebreakId) : match.tiebreaks.at(-1);
      if (!tb) throw new Error('Match tiebreak round not found.');
      if (tb.voided || tb.confirmed) throw new Error('This tiebreak is already confirmed or superseded.');
      if (payload.songId && payload.songId !== tb.songId) throw Error('The tiebreak chart changed.');
      const song = next.library.find((s) => s.id === tb.songId);
      if (!evaluateMatchOutcome(match).tiebreakRequired || !nonReservedChartIds(next).includes(tb.songId))
        throw Error('Check the current tie and tiebreak chart before scoring.');
      const totalNotes = song?.totalNotes;

      if (payload.playerId && payload.playerId !== match.players[payload.playerIndex])
        throw Error('Review the current tiebreak competitors.');
      if (Array.isArray(payload.entries)) {
        [0, 1].forEach((pi) => {
          if (payload.entries[pi]) {
            const res = computeScoreEntry(payload.entries[pi], totalNotes);
            tb.scores[pi] = res.score;
            tb.judgements[pi] = res.judgements;
          }
        });
      } else if (payload.playerIndex === 0 || payload.playerIndex === 1) {
        checkScorecard(payload, tb.scores[payload.playerIndex], tb.judgements[payload.playerIndex], totalNotes);
        const res = computeScoreEntry(payload, totalNotes);
        tb.scores[payload.playerIndex] = res.score;
        tb.judgements[payload.playerIndex] = res.judgements;
      }
      if (payload.confirmed && tb.scores.some((score) => score == null)) throw new Error('Enter both tiebreak scores.');
      if (payload.confirmed !== undefined) tb.confirmed = Boolean(payload.confirmed);
      break;
    }

    case 'set-match-forfeit': {
      const matchId = payload.matchId || next.tournament.currentMatchId;
      const match = next.tournament.matches.find((m) => m.id === matchId);
      if (!match) throw new Error(`Unknown match "${matchId}".`);
      if (match.status === 'completed') throw new Error('This match result is locked.');
      const fw = payload.forfeitWinner;
      if (fw !== null && fw !== 'p1' && fw !== 'p2') {
        throw new Error('forfeitWinner must be "p1", "p2", or null.');
      }
      if (fw && !next.qualifier.players.some((p) => p.id === match.players[fw === 'p1' ? 0 : 1] && !p.dq && !p.absentUntil)) {
        throw new Error('The advancing competitor must be present and eligible.');
      }
      match.forfeitWinner = fw;
      match.forfeitReason = String(payload.reason || 'forfeit');
      if (fw) {
        const outcome = evaluateMatchOutcome(match);
        match.winner = outcome.winner;
        match.winnerId = outcome.winnerId;
        match.loserId = outcome.loserId;
        match.status = 'completed';
        next.broadcast.bracketLatest = match.id;
        next.broadcast.bracketPending = true;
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
      if (match.status === 'completed') throw new Error('This match result is locked.');
      if (next.qualifier.players.some((p) => match.players.includes(p.id) && p.absentUntil)) {
        throw new Error('Resolve absence waits before confirming the match.');
      }
      let outcome = evaluateMatchOutcome(match);
      if (outcome.tiebreakRequired && payload.winnerId !== undefined) {
        if (!payload.winnerId || !match.players.includes(payload.winnerId)) throw new Error('Choose one of the two tied competitors.');
        match.decisionReason = decisionReason(payload.reason);
        match.decisionWinnerId = payload.winnerId;
        outcome = evaluateMatchOutcome(match);
      }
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
      next.broadcast.bracketLatest = match.id;
      next.broadcast.bracketPending = true;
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
      const { media, audioVolume, captureMode, transition, processingMessage, intermissionNote, showCaptureFrames } = next.broadcast;
      Object.assign(fresh.broadcast, { media, audioVolume, captureMode, transition, processingMessage, intermissionNote, showCaptureFrames });
      fresh.captureSources = next.captureSources;
      for (const entry of Object.values(fresh.captureSources || {})) delete entry.check;
      fresh.qualifier.stage1Songs = next.qualifier.stage1Songs;
      fresh.qualifier.stage2Songs = next.qualifier.stage2Songs;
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

  // Keep corrections on the original reveal clock, including across SSE reconnects.
  if (next.scene === 'qualifier-result' || next.scene === 'song-result') {
    const entered = state.scene !== next.scene;
    const changedTrack = next.scene === 'song-result'
      ? state.tournament.currentMatchId !== next.tournament.currentMatchId ||
        state.tournament.currentSongSlot !== next.tournament.currentSongSlot
      : state.qualifier.currentGroupIndex !== next.qualifier.currentGroupIndex ||
        state.qualifier.currentSongSlot !== next.qualifier.currentSongSlot ||
        state.qualifier.activeRound !== next.qualifier.activeRound;
    if (entered || changedTrack || state.broadcast.tieId !== next.broadcast.tieId) {
      const transition = entered ? next.broadcast.transition : 'cut';
      next.broadcast.qualifierResultAt = now + (transition === 'shutter' ? 920 : transition === 'crystal-beam' ? 620 : 0);
    }
  } else delete next.broadcast.qualifierResultAt;

  if (state.scene === 'qualifier-waiting' && next.scene === 'qualifier-waiting') {
    if (!Number.isSafeInteger(next.broadcast.waitingStartedAt) ||
        waitingStandingsSignature(state) !== waitingStandingsSignature(next)) {
      next.broadcast.waitingStartedAt = now;
    }
  }
  syncBriefingPlan(next, now);
  invalidateCaptureCheck(next, computeDerivedSnapshot);
  return next;
}
