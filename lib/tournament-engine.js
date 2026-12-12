import { randomUUID } from 'node:crypto';
import { ScoreRules } from './load-umd.js';
import {
  SCENES, MATCH_DEFINITIONS, createDefaultArcaeaState, createRehearsalDemoState,
  createEmptyMatch, toArcaeaOverlayPayload, validateArcaeaState,
} from './arcaea-tournament-schema.js';

const VALID_SCENE_IDS = new Set(SCENES.map((s) => s.id));
const VALID_THEMES = new Set(['light', 'conflict', 'beyond']);
const VALID_TRANSITIONS = new Set(['shutter', 'crystal-beam', 'cut']);
const VALID_ROUNDS = new Set(['stage1', 'revival', 'groupA', 'groupB']);
const VALID_POOLS = new Set(['qualifier-s1', 'qualifier-s2', 'de-pool', 'gf-pool', 'tiebreak']);
const BROADCAST_ONLY = new Set([
  'set-scene', 'set-theme', 'trigger-transition', 'trigger-countdown', 'clear-countdown',
  'trigger-roulette', 'clear-roulette', 'set-broadcast-options', 'set-live-scores',
]);
const ABSENCE_WAIT_MS = 600_000;
const OPENING_MATCHES = MATCH_DEFINITIONS.filter((m) => m.seedMatchup);
const MATCH_INDEX = new Map(MATCH_DEFINITIONS.map((m, i) => [m.id, i]));
const BRACKET_FIELDS = [
  ['W-R2', ['W-R2-M1', 'W-R2-M2'], OPENING_MATCHES.map(({ id }) => `+${id}`)],
  ['L-R1', ['L-R1-M1', 'L-R1-M2'], OPENING_MATCHES.map(({ id }) => `-${id}`)],
  ['W-F', ['W-F'], ['+W-R2-M1', '+W-R2-M2']],
  ['L-R2', ['L-R2-M1', 'L-R2-M2'], ['+L-R1-M1', '+L-R1-M2', '-W-R2-M1', '-W-R2-M2']],
  ['L-R3', ['L-R3'], ['+L-R2-M1', '+L-R2-M2']],
  ['L-F', ['L-F'], ['+L-R3', '-W-F']],
  ['GF', ['GF'], ['+W-F', '+L-F']],
].map(([id, matchIds, sources]) => ({
  id, matchIds, matchIndices: matchIds.map((mid) => MATCH_INDEX.get(mid)),
  sources: sources.map((s) => ({ win: s[0] === '+', id: s.slice(1), idx: MATCH_INDEX.get(s.slice(1)) })),
}));

const stateCache = new WeakMap();
const getCache = (st) => {
  if (!st || typeof st !== 'object') return null;
  let c = stateCache.get(st);
  if (!c) stateCache.set(st, c = { derived: null, publicByHost: new Map(), operator: null });
  return c;
};

const hashSeed = (input) => {
  const str = String(input ?? Date.now());
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
};

function shuffleWithSeed(items, seed) {
  const arr = [...items];
  let s = hashSeed(seed) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const j = Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const songIdentity = (s) => s.title.trim().normalize('NFKC').toLowerCase();
const scoredSlot = (m, s) => m.scores?.[0]?.[s] != null || m.scores?.[1]?.[s] != null || m.judgements?.[0]?.[s] != null || m.judgements?.[1]?.[s] != null;
const matchHasScores = (m) => scoredSlot(m, 0) || scoredSlot(m, 1) || scoredSlot(m, 2) || Boolean(m.tiebreaks?.length);
const matchHasActivity = (m) => Boolean(m && (m.called || m.status === 'completed' || m.status === 'in-progress' || matchHasScores(m)));

function decisionReason(text) {
  const r = String(text || '').trim();
  if (!r || r.length > 500) throw new Error('Record an ACA decision reason of up to 500 characters.');
  return r;
}

export function resolveRouletteWindow(poolSongIds, winnerSongId, maxVisible = 8) {
  const pool = Array.isArray(poolSongIds) ? poolSongIds.filter(Boolean) : [];
  if (!pool.length) return { items: [], winnerIndex: -1 };
  const cap = Math.max(1, Number(maxVisible) || pool.length);
  if (pool.length <= cap) return { items: [...pool], winnerIndex: winnerSongId ? pool.indexOf(winnerSongId) : -1 };
  const idx = pool.indexOf(winnerSongId);
  return idx < cap ? { items: pool.slice(0, cap), winnerIndex: idx } : { items: pool.slice(idx - cap + 1, idx + 1), winnerIndex: cap - 1 };
}

export function computeScoreEntry(input, totalNotes) {
  const data = input && typeof input === 'object' ? input : {};
  const notes = Number.isSafeInteger(Number(totalNotes)) && Number(totalNotes) > 0 ? Number(totalNotes) : Number(data.totalNotes) || 0;
  const hasJudgements = ['pure', 'shinyPure', 'shiny', 'far', 'earlyFar', 'lateFar', 'lost'].some((k) => data[k] !== undefined);
  const judgements = ScoreRules.normaliseJudgements(data);
  const opts = { hardMode: Boolean(data.hardMode), easyMode: Boolean(data.easyMode), gaugeFailed: Boolean(data.gaugeFailed) };
  const hasDisplayed = data.score !== undefined && data.score !== null && data.score !== '';
  if (!hasJudgements && !hasDisplayed) throw new Error('Enter the game score or the chart judgements.');
  const judgementSum = ScoreRules.sumJudgements(judgements);
  if (hasJudgements && notes > 0 && judgementSum > notes) throw new Error(`Total judgements (${judgementSum}) cannot exceed chart totalNotes (${notes}).`);
  const manualScore = hasDisplayed && (data.manualScore === true || !hasJudgements);
  if (!manualScore && notes <= 0) throw new Error('totalNotes must be a positive integer to compute score from judgements.');
  const score = manualScore ? Number(data.score) : ScoreRules.computeScoreFromJudgements(judgements, notes);
  if (!Number.isSafeInteger(score) || !ScoreRules.validScore(score, notes > 0 ? notes : undefined)) {
    throw new Error(`Invalid Arcaea score (${score}) for chart totalNotes=${notes || 'unknown'}.`);
  }
  return {
    score,
    judgements: { ...judgements, totalNotes: notes || null, score, manualScore, judgementsRecorded: hasJudgements, ...opts },
    grade: ScoreRules.computeGrade(score), clearType: ScoreRules.computeClearType(judgements, opts),
    noteCountWarning: hasJudgements && notes > 0 && judgementSum !== notes, judgementSum,
  };
}

export function resolveQualifierPlan(qualifier) {
  const q = qualifier || {};
  return q.plan === 'plan-a' || q.plan === 'plan-b' ? q.plan : ((q.players?.length || 0) <= 20 ? 'plan-a' : 'plan-b');
}

function sumPlayerRound(player, round) {
  const arr = Array.isArray(player?.scores?.[round]) ? player.scores[round] : [null, null, null];
  let total = 0, songsPlayed = 0;
  for (let i = 0; i < 3; i++) if (arr[i] != null && Number.isFinite(Number(arr[i]))) { total += Number(arr[i]); songsPlayed++; }
  return { total, songsPlayed, scores: [arr[0] ?? null, arr[1] ?? null, arr[2] ?? null] };
}

function getStage1Top4Ids(state) {
  if (Array.isArray(state.qualifier.stage1Qualified)) return state.qualifier.stage1Qualified;
  return rankQualifierRound(state, 'stage1', { skipRevivalExclusion: true }).rows.filter((r) => !r.dq && r.songsPlayed === 3).slice(0, 4).map((r) => r.playerId);
}

function filterRoundPlayers(state, round, opts = {}) {
  const q = state?.qualifier || {}, plan = resolveQualifierPlan(q);
  let players = [...(q.players || [])];
  if (!opts.skipRevivalExclusion && plan === 'plan-a' && round === 'revival') {
    const excluded = new Set(opts.stage1Top4Ids || getStage1Top4Ids(state));
    players = players.filter((p) => !excluded.has(p.id));
  } else if (plan === 'plan-b' && (round === 'groupA' || round === 'groupB')) {
    const g = round === 'groupA' ? 'A' : 'B';
    players = players.filter((p) => (p.group || 'A') === g);
  }
  return { q, plan, players };
}

export function getQualifierLinkPlayGroups(state, roundOverride, cachedStage1Ids) {
  const round = VALID_ROUNDS.has(roundOverride) ? roundOverride : (state?.qualifier?.activeRound || 'stage1');
  const { players } = filterRoundPlayers(state, round, { stage1Top4Ids: cachedStage1Ids });
  players.sort((a, b) => (a.checkInNo ?? 9999) - (b.checkInNo ?? 9999) || String(a.id).localeCompare(String(b.id)));
  const groups = [];
  for (let i = 0; i < players.length; i += 4) groups.push({ groupIndex: groups.length, label: `Group ${groups.length + 1}`, players: players.slice(i, i + 4) });
  return groups;
}

export function rankQualifierRound(state, round = 'stage1', opts = {}) {
  const activeRound = VALID_ROUNDS.has(round) ? round : 'stage1';
  const { q, plan, players } = filterRoundPlayers(state, activeRound, opts);
  const tbScoresMap = new Map();
  for (const tb of q.tiebreaks || []) {
    if (!tb || tb.round !== activeRound || !tb.confirmed || !tb.scores) continue;
    for (const [pid, sc] of Object.entries(tb.scores)) if (sc != null && Number.isFinite(Number(sc))) tbScoresMap.set(pid, (tbScoresMap.get(pid) || 0) + Number(sc));
  }
  const orderIdx = new Map((q.adjudications?.[activeRound]?.order || []).map((id, i) => [id, i]));
  const rows = players.map((p) => {
    const s = sumPlayerRound(p, activeRound);
    return {
      playerId: p.id, checkInNo: p.checkInNo ?? 9999, name: p.name, uid: p.uid || '', ptt: p.ptt ?? 12.0,
      partner: p.partner || 'Hikari', portrait: p.portrait || '/assets/placeholders/partner-light.svg',
      group: p.group || 'A', dq: Boolean(p.dq), scores: s.scores, songsPlayed: s.songsPlayed,
      total: s.total, tiebreakScore: tbScoresMap.has(p.id) ? tbScoresMap.get(p.id) : null,
    };
  }).sort((a, b) => {
    if (a.dq !== b.dq) return a.dq ? 1 : -1;
    if (b.total !== a.total) return b.total - a.total;
    const tbDiff = (b.tiebreakScore ?? -1) - (a.tiebreakScore ?? -1);
    if (tbDiff !== 0) return tbDiff;
    const i = orderIdx.get(a.playerId) ?? -1, j = orderIdx.get(b.playerId) ?? -1;
    return i >= 0 && j >= 0 && i !== j ? i - j : a.checkInNo - b.checkInNo;
  });

  rows.forEach((r, idx) => { r.rank = idx + 1; r.advances = !r.dq && r.songsPlayed === 3 && idx < 4; });
  const tied = new Set();
  let hasCutoffTie = false;
  const qual = rows.filter((r) => !r.dq && r.songsPlayed === 3);
  for (let i = 0; i < Math.min(4, qual.length); i++) {
    const row = qual[i], next = qual[i + 1];
    if (next && row.total === next.total && row.tiebreakScore === next.tiebreakScore && !(orderIdx.has(row.playerId) && orderIdx.has(next.playerId))) {
      tied.add(row.playerId); tied.add(next.playerId);
      for (const o of qual.slice(i + 2)) { if (o.total !== row.total || o.tiebreakScore !== row.tiebreakScore) break; tied.add(o.playerId); }
      if (i === 3) hasCutoffTie = true;
    }
  }
  return { round: activeRound, plan, rows, cutoffIndex: 4, hasCutoffTie, tiedPlayerIds: [...tied] };
}

export function computeQualifierTop8(state) {
  const plan = resolveQualifierPlan(state?.qualifier);
  const stage1Rank = rankQualifierRound(state, 'stage1', { skipRevivalExclusion: true });
  const top4 = (r) => r.rows.filter((x) => !x.dq && x.songsPlayed === 3).slice(0, 4);
  const stage1Top4Ids = Array.isArray(state?.qualifier?.stage1Qualified) ? state.qualifier.stage1Qualified : top4(stage1Rank).map((r) => r.playerId);
  const revivalRank = rankQualifierRound(state, 'revival', { stage1Top4Ids });
  const groupARank = rankQualifierRound(state, 'groupA'), groupBRank = rankQualifierRound(state, 'groupB');
  const seed = (row, number, sourceRound) => ({ playerId: row.playerId, seed: number, sourceRound, total: row.total });
  const seededTop8 = [];
  if (plan === 'plan-a') {
    const byId = new Map(stage1Rank.rows.map((r) => [r.playerId, r]));
    (state.qualifier.stage1Qualified || top4(stage1Rank).map((r) => r.playerId)).map((id) => byId.get(id)).forEach((r, i) => { if (r && !r.dq) seededTop8.push(seed(r, i + 1, 'stage1')); });
    top4(revivalRank).forEach((r, i) => seededTop8.push(seed(r, i + 5, 'revival')));
  } else {
    top4(groupARank).forEach((r, i) => seededTop8.push(seed(r, 2 * i + 1, 'groupA')));
    top4(groupBRank).forEach((r, i) => seededTop8.push(seed(r, 2 * i + 2, 'groupB')));
    seededTop8.sort((a, b) => a.seed - b.seed);
  }
  const warnings = (plan === 'plan-a' ? [stage1Rank, revivalRank] : [groupARank, groupBRank])
    .filter((r) => r.tiedPlayerIds.length).map((r) => `${r.round}: ACA resolution needed for tied qualifying or seed positions.`);
  return { plan, seededTop8, stage1Rank, revivalRank, groupARank, groupBRank, warnings, stage1Top4Ids };
}

export function pairBySeed(entries) {
  const valid = entries.filter((e) => e && e.playerId).sort((a, b) => (a.seed ?? 99) - (b.seed ?? 99));
  const pairs = [];
  for (let lo = 0, hi = valid.length - 1; lo <= hi; lo++, hi--) pairs.push(lo === hi ? [valid[lo], { playerId: null, seed: null }] : [valid[lo], valid[hi]]);
  return pairs;
}

export function evaluateMatchOutcome(match) {
  if (!match) return { complete: false, winner: null, winnerId: null, loserId: null, p1Total: 0, p2Total: 0, reason: 'missing' };
  const [p1Id, p2Id] = match.players || [null, null], s1 = match.scores?.[0] || [], s2 = match.scores?.[1] || [];
  let p1Total = 0, p2Total = 0, slotsPlayed = 0;
  for (let i = 0; i < 3; i++) {
    if (s1[i] != null) p1Total += Number(s1[i]);
    if (s2[i] != null) p2Total += Number(s2[i]);
    if (s1[i] != null && s2[i] != null) slotsPlayed++;
  }
  const done = (w, reason) => ({ complete: true, winner: w, winnerId: w === 'p1' ? p1Id : p2Id, loserId: w === 'p1' ? p2Id : p1Id, p1Total, p2Total, slotsPlayed, tiebreakRequired: false, reason });
  if (match.forfeitWinner === 'p1' || match.forfeitWinner === 'p2') return done(match.forfeitWinner, match.forfeitReason || 'forfeit');
  if (!p1Id && !p2Id) return { complete: false, winner: null, winnerId: null, loserId: null, p1Total, p2Total, tiebreakRequired: false, reason: 'unassigned' };
  if (slotsPlayed < 3) return { complete: false, winner: null, winnerId: null, loserId: null, p1Total, p2Total, slotsPlayed, tiebreakRequired: false, reason: 'incomplete' };
  if (p1Total !== p2Total) return done(p1Total > p2Total ? 'p1' : 'p2', 'cumulative-score');
  if (match.decisionWinnerId && match.players.includes(match.decisionWinnerId)) return done(match.decisionWinnerId === p1Id ? 'p1' : 'p2', 'aca-decision');
  for (const tb of match.tiebreaks || []) {
    if (!tb?.confirmed || !Array.isArray(tb.scores)) continue;
    const [ts1, ts2] = tb.scores;
    if (ts1 != null && ts2 != null && Number(ts1) !== Number(ts2)) return done(Number(ts1) > Number(ts2) ? 'p1' : 'p2', 'tiebreak');
  }
  return { complete: false, winner: null, winnerId: null, loserId: null, p1Total, p2Total, slotsPlayed, tiebreakRequired: true, reason: 'tiebreak-required' };
}

function assignPairToMatch(match, pair, seedMap) {
  if (!match || !pair || matchHasActivity(match)) return;
  const [e1 = {}, e2 = {}] = pair;
  match.players = [e1.playerId || null, e2.playerId || null];
  match.seeds = [e1.playerId ? (e1.seed ?? seedMap.get(e1.playerId) ?? null) : null, e2.playerId ? (e2.seed ?? seedMap.get(e2.playerId) ?? null) : null];
}

function finishVacantMatch(match, players) {
  if (!match || match.status === 'completed') return;
  const p0 = players.get(match.players[0]), p1 = players.get(match.players[1]);
  const ok0 = Boolean(p0 && !p0.dq), ok1 = Boolean(p1 && !p1.dq);
  if ((ok0 && ok1) || (ok0 && p0.absentUntil) || (ok1 && p1.absentUntil)) return;
  const winner = ok0 ? 'p1' : (ok1 ? 'p2' : null);
  Object.assign(match, { winner, winnerId: winner ? (ok0 ? p0.id : p1.id) : null, loserId: null, forfeitWinner: winner, forfeitReason: winner ? (match.players[0] && match.players[1] ? 'walkover' : 'bye') : 'vacant', status: 'completed' });
}

export function advanceDoubleEliminationBracket(state, { playersMap } = {}) {
  stateCache.delete(state);
  const matches = state?.tournament?.matches || [], canonical = matches.length === MATCH_DEFINITIONS.length;
  let fallback = null;
  const lookup = (id, idx) => {
    if (canonical && idx !== undefined && matches[idx]?.id === id) return matches[idx];
    if (!fallback) { fallback = Object.create(null); for (let i = 0; i < matches.length; i++) fallback[matches[i].id] = matches[i]; }
    return fallback[id];
  };
  const seedMap = new Map((state?.qualifier?.seededTop8 || []).map((e) => [e.playerId, e.seed]));
  const players = playersMap || new Map((state.qualifier?.players || []).map((p) => [p.id, p]));
  const vacancies = [];

  if (seedMap.size) {
    for (let i = 0; i < OPENING_MATCHES.length; i++) finishVacantMatch(lookup(OPENING_MATCHES[i].id, i), players);
    for (const f of BRACKET_FIELDS) {
      if (!f.sources.every((s) => lookup(s.id, s.idx)?.status === 'completed')) continue;
      const targets = f.matchIds.map((id, i) => lookup(id, f.matchIndices[i]));
      if (targets.some(matchHasActivity)) { targets.forEach((m) => finishVacantMatch(m, players)); continue; }
      const entrants = [];
      for (const s of f.sources) {
        const m = lookup(s.id, s.idx), pid = s.win ? m.winnerId : m.loserId, p = pid ? players.get(pid) : null;
        if (p && !p.dq) entrants.push({ playerId: pid, seed: seedMap.get(pid) });
      }
      const draw = state.tournament.vacancyDraws?.[f.id];
      if (f.sources.length === 4 && entrants.length > 0 && entrants.length < 4 && !draw) {
        vacancies.push({ id: f.id, players: entrants.map((e) => e.playerId) });
        targets.forEach((m) => assignPairToMatch(m, [], seedMap));
        continue;
      }
      const byeSet = draw?.byes?.length ? new Set(draw.byes) : null;
      const byes = byeSet ? entrants.filter((e) => byeSet.has(e.playerId)).map((e) => [e]) : [];
      const pairs = [...byes, ...pairBySeed(byeSet ? entrants.filter((e) => !byeSet.has(e.playerId)) : entrants)];
      targets.forEach((m, i) => { assignPairToMatch(m, pairs[i] || [], seedMap); finishVacantMatch(m, players); });
    }
  }
  if (state?.tournament) state.tournament.vacancies = vacancies;

  const prizes = state?.event?.prizes || [], standings = [], seen = new Set();
  const push = (place, label, playerId, pi) => { if (playerId && !seen.has(playerId)) { seen.add(playerId); standings.push({ place, label, playerId, prize: prizes[pi]?.prize || '' }); } };
  const gf = lookup('GF', 13), lf = lookup('L-F', 12), lr3 = lookup('L-R3', 11);
  if (gf?.status === 'completed' && gf.winnerId) { push('1st', 'Champion', gf.winnerId, 0); push('2nd', '1st Runner-up', gf.loserId, 1); }
  if (lf?.status === 'completed') push('3rd', '2nd Runner-up', lf.loserId, 2);
  if (lr3?.status === 'completed') push('4th', '4th Place', lr3.loserId, 3);
  for (const [id, idx] of [['L-R2-M1', 9], ['L-R2-M2', 10]]) push('5th–6th', '5th–6th Place', lookup(id, idx)?.status === 'completed' ? lookup(id, idx).loserId : null, 3);
  for (const [id, idx] of [['L-R1-M1', 6], ['L-R1-M2', 7]]) push('7th–8th', '7th–8th Place', lookup(id, idx)?.status === 'completed' ? lookup(id, idx).loserId : null, 3);
  return standings;
}

export function expireAbsences(state, at = Date.now()) {
  const expired = state.qualifier.players.filter((p) => Number.isFinite(p.absentUntil) && p.absentUntil <= at);
  if (!expired.length) return false;
  stateCache.delete(state);
  for (const p of expired) { p.dq = true; p.dqReason = 'Absent after the ten-minute wait.'; p.disqualifiedAt = p.absentUntil; delete p.absentUntil; }
  if (state.qualifier.seededTop8.length) advanceDoubleEliminationBracket(state);
  return true;
}

export function drawMatchSongPool(state, matchId, seedInput) {
  stateCache.delete(state);
  const match = state?.tournament?.matches?.find((m) => m.id === matchId);
  if (!match) throw new Error(`Unknown match "${matchId}".`);
  if (match.status === 'completed') throw new Error('This match is complete.');
  if (matchHasScores(match)) throw new Error('The pool cannot be redrawn after scores have been recorded.');
  const hostPick = match.songSelection.hostPick, hostSong = state.library.find((s) => s.id === hostPick);
  if (!match.isGrandFinal && !hostSong) throw new Error('Designate the host song privately before drawing candidates.');
  const candidates = new Map();
  for (const s of shuffleWithSeed(state.library.filter((x) => x.eligible !== false && x.pool === (match.isGrandFinal ? 'gf-pool' : 'de-pool')), seedInput ?? `${matchId}-${Date.now()}-${randomUUID().slice(0, 8)}`)) {
    const key = songIdentity(s);
    if (!candidates.has(key) && (!hostSong || key !== songIdentity(hostSong))) candidates.set(key, s.id);
  }
  if (candidates.size < 8) throw new Error('The configured pool needs eight different eligible songs besides the host song.');
  match.songSelection = { ...match.songSelection, drawnPool: [...candidates.values()].slice(0, 8), p1Ban: null, p2Ban: null, banDecided: [false, false], p1Pick: null, p2Pick: null, audiencePick1: null, audiencePick2: null, audienceMethod: null, hostRevealed: false };
  match.songs = [null, null, hostPick || null];
  return match.songSelection.drawnPool;
}

export function applyBanPickAction(state, matchId, payload = {}) {
  stateCache.delete(state);
  const match = state?.tournament?.matches?.find((m) => m.id === matchId);
  if (!match) throw new Error(`Unknown match "${matchId}".`);
  if (match.status === 'completed') throw new Error('This match is complete.');
  const lib = new Map(state.library.map((s) => [s.id, s])), sel = match.songSelection || {}, drawnSet = new Set(sel.drawnPool || []);
  const keyOf = (id) => (id && lib.has(id) ? songIdentity(lib.get(id)) : id);
  const checkLib = (sid, lbl) => { if (!sid) return null; if (!lib.has(sid)) throw new Error(`${lbl} song "${sid}" does not exist in library.`); return sid; };
  const checkDrawn = (sid, lbl) => { if (sid && !drawnSet.has(sid)) throw new Error(`${lbl} song "${sid}" is not in the drawn 8-song pool.`); return checkLib(sid, lbl); };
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
    for (const [side, field] of [[0, 'p1Ban'], [1, 'p2Ban']]) {
      if (payload[field] === undefined) continue;
      const id = checkLib(payload[field], `Player ${side + 1} ban`);
      if (id && lib.get(id).pool !== 'de-pool' && !drawnSet.has(id)) throw new Error('Ban a song from the announced DE pool.');
      if (id !== sel[field] && (sel.p1Pick || sel.p2Pick)) throw new Error('Bans are locked once a competitor picks.');
      next[field] = id; next.banDecided[side] = true;
    }
    if (payload.p1Pick !== undefined) next.p1Pick = checkDrawn(payload.p1Pick, 'P1 Pick');
    if (payload.p2Pick !== undefined) next.p2Pick = checkDrawn(payload.p2Pick, 'P2 Pick');
    if ((next.p1Pick || next.p2Pick) && !next.banDecided.every(Boolean)) throw new Error('Record both bans or passes before picking.');
    const banned = new Set([next.p1Ban, next.p2Ban].filter(Boolean).map(keyOf));
    if (next.p1Pick && banned.has(keyOf(next.p1Pick))) throw new Error('Cannot pick a banned song (P1 Pick).');
    if (next.p2Pick && banned.has(keyOf(next.p2Pick))) throw new Error('Cannot pick a banned song (P2 Pick).');
  }
  const picks = match.isGrandFinal ? [next.audiencePick1, next.audiencePick2] : [next.p1Pick, next.p2Pick];
  if (payload.hostPick !== undefined) {
    next.hostPick = checkLib(payload.hostPick, 'Host pick');
    if (next.hostPick !== sel.hostPick) {
      if (match.isGrandFinal && !picks.every(Boolean)) throw new Error('Record both audience choices before choosing the host song.');
      if (!match.isGrandFinal && drawnSet.size && (sel.hostPick || [...drawnSet].some((id) => keyOf(id) === keyOf(next.hostPick)))) throw new Error('The host song is designated separately before the regular draw.');
      next.hostRevealed = false;
    }
  }
  if (payload.revealHostPick !== undefined) next.hostRevealed = Boolean(payload.revealHostPick);
  const nextSongs = [...picks, next.hostPick].map((id) => id || null);
  const selected = nextSongs.filter(Boolean).map(keyOf);
  if (new Set(selected).size !== selected.length) throw new Error('Each selected slot must use a different song.');
  if (next.hostRevealed && !nextSongs.every(Boolean)) throw new Error('Record all three picks before revealing the host song.');
  for (const [slot, id] of nextSongs.entries()) if (id !== (match.songs?.[slot] ?? null) && (scoredSlot(match, slot) || match.tiebreaks?.length)) throw new Error(`Track ${slot + 1} already has a result. Clear its scores before changing the song.`);
  match.songSelection = next; match.songs = nextSongs;
  return match;
}

export function computeDerivedSnapshot(state, prebuilt) {
  const cache = getCache(state);
  if (cache?.derived) return cache.derived;
  const top8 = computeQualifierTop8(state), plan = top8.plan;
  let activeRound = VALID_ROUNDS.has(state?.qualifier?.activeRound) ? state.qualifier.activeRound : (plan === 'plan-a' ? 'stage1' : 'groupA');
  if (plan === 'plan-b' && (activeRound === 'stage1' || activeRound === 'revival')) activeRound = 'groupA';
  else if (plan === 'plan-a' && (activeRound === 'groupA' || activeRound === 'groupB')) activeRound = 'stage1';
  const matches = state?.tournament?.matches || [], matchEvaluations = {};
  for (const m of matches) matchEvaluations[m.id] = evaluateMatchOutcome(m);
  const playersMap = prebuilt?.playerMap || new Map((state?.qualifier?.players || []).map((p) => [p.id, p]));
  const tempState = { ...state, tournament: { ...state.tournament, matches: matches.map((m) => ({ ...m, players: [...m.players], seeds: [...m.seeds] })), vacancies: [] } };
  const finalStandings = advanceDoubleEliminationBracket(tempState, { playersMap });
  const snap = {
    plan, activeRound, qualifierRankings: { stage1: top8.stage1Rank, revival: top8.revivalRank, groupA: top8.groupARank, groupB: top8.groupBRank },
    computedTop8: top8.seededTop8, qualifierWarnings: top8.warnings, linkPlayGroups: getQualifierLinkPlayGroups(state, activeRound, top8.stage1Top4Ids),
    matchEvaluations, finalStandings, vacancies: tempState.tournament.vacancies,
  };
  if (cache) cache.derived = snap;
  return snap;
}

const lookupMaps = (st) => ({ playerMap: new Map((st?.qualifier?.players || []).map((p) => [p.id, p])), libMap: new Map((st?.library || []).map((s) => [s.id, s])) });

export function buildOperatorState(state) {
  const cache = getCache(state);
  if (cache?.operator) return { ...cache.operator, serverNow: Date.now() };
  const maps = lookupMaps(state);
  const base = { ...state, derived: computeDerivedSnapshot(state, maps), overlayPayload: toArcaeaOverlayPayload(state, maps) };
  if (cache) cache.operator = base;
  return { ...base, serverNow: Date.now() };
}

export function buildPublicState(state, { hostMatchId } = {}) {
  const hostKey = hostMatchId || '', cache = getCache(state), hit = cache?.publicByHost.get(hostKey);
  if (hit) return { ...hit, serverNow: Date.now() };
  const maps = lookupMaps(state), derived = computeDerivedSnapshot(state, maps);
  const redact = (list) => list.map((m) => {
    const sel = m.songSelection || {}, hostPickStatus = !sel.hostPick ? 'unset' : (sel.hostRevealed ? 'revealed' : 'designated-hidden');
    if (sel.hostRevealed || m.id === hostMatchId) return { ...m, hostPickStatus };
    const songs = Array.isArray(m.songs) ? (m.songs.length >= 3 ? [m.songs[0], m.songs[1], null] : [...m.songs]) : [null, null, null];
    return { ...m, hostPickStatus, songs, songSelection: m.songSelection ? { ...m.songSelection, hostPick: null } : m.songSelection };
  });
  const sanitized = { ...state, ...(state.tournament ? { tournament: { ...state.tournament, matches: redact(state.tournament.matches || []) } } : {}), ...(Array.isArray(state.matches) ? { matches: redact(state.matches) } : {}) };
  const base = { ...sanitized, derived, overlayPayload: toArcaeaOverlayPayload(sanitized, maps) };
  cache?.publicByHost.set(hostKey, base);
  return { ...base, serverNow: Date.now() };
}

function validateQualifierSets(state, first, second) {
  const lib = new Map(state.library.map((s) => [s.id, s]));
  const keys = [first, second].flatMap((ids, i) => {
    const lbl = i === 0 ? 'Stage 1 / Group A' : 'Revival / Group B';
    if (!Array.isArray(ids) || ids.length !== 3) throw new Error(`Choose three charts for ${lbl}.`);
    const songs = ids.map((id) => lib.get(id));
    if (songs.some((s) => !s || s.eligible === false)) throw new Error(`Choose eligible charts for ${lbl}.`);
    if (new Set(songs.map(songIdentity)).size !== 3) throw new Error(`Each chart in ${lbl} must be a different song.`);
    return songs.map(songIdentity);
  });
  if (new Set(keys).size !== 6) throw new Error('Stage 1 / Group A and Revival / Group B must use six different songs.');
}

function qualifierReady(state, round) {
  const rank = rankQualifierRound(state, round), eligible = rank.rows.filter((r) => !r.dq);
  if (eligible.some((r) => state.qualifier.players.find((p) => p.id === r.playerId)?.absentUntil)) throw new Error('Resolve the active absence waits before advancing this qualifying round.');
  if (eligible.some((r) => r.songsPlayed !== 3)) throw new Error(`Record all three scores for each eligible competitor in ${round}.`);
  if (rank.tiedPlayerIds.length) throw new Error(`Resolve the tie affecting qualification or seeds in ${round}.`);
  if (eligible.length < 4 && !state.qualifier.adjudications?.[round]?.reason) throw new Error(`Record ACA's decision on vacant seed slots in ${round}.`);
  return eligible;
}

const getMatch = (st, p) => { const m = st.tournament.matches.find((x) => x.id === (p.matchId || st.tournament.currentMatchId)); if (!m) throw new Error(`Unknown match "${p.matchId || st.tournament.currentMatchId}".`); return m; };
const mutableMatch = (st, p) => { const m = getMatch(st, p); if (m.status === 'completed') throw new Error('This match result is locked.'); return m; };
const findPlayer = (st, id) => { const p = st.qualifier.players.find((pl) => pl.id === id); if (!p) throw new Error(`Unknown player "${id}".`); return p; };
const rosterLocked = (q) => q.drawnAt != null || q.seededTop8.length || q.stage1Qualified;
const roundLocked = (q, r) => q.seededTop8.length || (r === 'stage1' && q.stage1Qualified);
const pickTbSong = (st, p) => {
  const tb = st.library.filter((s) => s.pool === 'tiebreak' && s.eligible !== false);
  const chosen = p.songId ? st.library.find((s) => s.id === p.songId) : shuffleWithSeed(tb.length ? tb : st.library, p.seed || Date.now())[0];
  if (!chosen) throw new Error('No song available for tiebreak.');
  return chosen;
};
const isSongReferenced = (st, sid) => {
  const q = st.qualifier || {};
  return (q.stage1Songs || []).includes(sid) || (q.stage2Songs || []).includes(sid) || (q.tiebreaks || []).some((tb) => tb.songId === sid) ||
    (st.tournament?.matches || []).some((m) => {
      const sel = m.songSelection || {};
      return (m.songs || []).includes(sid) || (sel.drawnPool || []).includes(sid) || (m.tiebreaks || []).some((tb) => tb.songId === sid) ||
        [sel.p1Ban, sel.p2Ban, sel.p1Pick, sel.p2Pick, sel.audiencePick1, sel.audiencePick2, sel.hostPick].includes(sid);
    });
};

const ACTIONS = {
  'set-scene': (next, p) => { const s = String(p.scene || '').trim(); if (!VALID_SCENE_IDS.has(s)) throw new Error(`Invalid scene "${s}".`); next.scene = s; if (p.stage) next.stage = String(p.stage); next.broadcast.cueSeq = (next.broadcast.cueSeq || 0) + 1; },
  'set-theme': (next, p) => { const t = String(p.theme || '').trim(); if (!VALID_THEMES.has(t)) throw new Error(`Invalid theme "${t}".`); next.event.theme = t; },
  'trigger-transition': (next, p) => { const t = String(p.transition || 'shutter').trim(); if (!VALID_TRANSITIONS.has(t)) throw new Error(`Invalid transition "${t}".`); next.broadcast.transition = t; next.broadcast.transitionSeq = (next.broadcast.transitionSeq || 0) + 1; },
  'trigger-countdown': (next, p, now) => { next.broadcast.countdown = { active: true, startedAt: now, durationMs: Math.max(1000, Number(p.durationMs) || 3700), label: String(p.label || 'MATCH STARTING') }; },
  'clear-countdown': (next) => { next.broadcast.countdown = { active: false, startedAt: null, durationMs: 3700, label: 'MATCH STARTING' }; },
  'trigger-roulette': (next, p, now) => {
    const m = next.tournament.matches.find((x) => x.id === (p.matchId || next.tournament.currentMatchId));
    const pool = p.poolSongIds?.length ? p.poolSongIds : (m?.songSelection?.drawnPool?.length ? m.songSelection.drawnPool : next.library.slice(0, 8).map((s) => s.id));
    next.broadcast.roulette = { active: true, startedAt: now, seed: p.seed || randomUUID().slice(0, 8), poolSongIds: pool, winnerSongId: p.winnerSongId && pool.includes(p.winnerSongId) ? p.winnerSongId : pool[Math.floor(Math.random() * pool.length)], label: String(p.label || 'RANDOM SONG POOL SELECTION') };
  },
  'clear-roulette': (next) => { next.broadcast.roulette.active = false; },
  'set-broadcast-options': (next, p) => {
    if (p.transition !== undefined) { if (!VALID_TRANSITIONS.has(p.transition)) throw new Error(`Invalid transition "${p.transition}".`); next.broadcast.transition = p.transition; }
    if (p.processingMessage !== undefined) next.broadcast.processingMessage = String(p.processingMessage);
    if (p.intermissionNote !== undefined) next.broadcast.intermissionNote = String(p.intermissionNote);
    if (p.showCaptureFrames !== undefined) next.broadcast.showCaptureFrames = Boolean(p.showCaptureFrames);
  },
  'set-live-scores': (next, p) => { next.broadcast.liveScores = { ...(next.broadcast.liveScores || {}), ...(p.liveScores || p) }; },
  'update-event': (next, p) => {
    for (const k of ['title', 'subtitle', 'date', 'time', 'venue', 'pic', 'theme']) if (p[k] !== undefined) { if (k === 'theme' && !VALID_THEMES.has(p[k])) throw new Error(`Invalid theme "${p[k]}".`); next.event[k] = String(p[k]); }
    if (Array.isArray(p.prizes)) next.event.prizes = p.prizes;
  },
  'upsert-song': (next, p) => {
    const s = p.song || p, id = String(s.id || '').trim() || `song-${randomUUID().slice(0, 8)}`, diff = String(s.difficulty || 'FTR').toUpperCase(), totalNotes = Number(s.totalNotes);
    if (!ScoreRules.DIFFICULTIES.includes(diff)) throw new Error(`Invalid difficulty "${diff}".`);
    if (!Number.isSafeInteger(totalNotes) || totalNotes < 1) throw new Error('Song totalNotes must be a positive integer.');
    const obj = { id, title: String(s.title || 'Untitled Track').trim(), artist: String(s.artist || 'Unknown Artist').trim(), bpm: String(s.bpm || '170').trim(), difficulty: diff, level: String(s.level || '10').replace(/\+$/, ''), plus: Boolean(s.plus || String(s.level || '').endsWith('+')), constant: Number.isFinite(Number(s.constant)) ? Number(s.constant) : 10.0, totalNotes, pool: VALID_POOLS.has(s.pool) ? s.pool : 'de-pool', art: String(s.art || `/assets/placeholders/jacket-${diff === 'BYD' ? 'beyond' : (diff === 'ETR' ? 'eternal' : 'conflict')}.svg`).trim(), eligible: s.eligible !== false };
    const idx = next.library.findIndex((x) => x.id === id);
    if (idx >= 0) next.library[idx] = obj; else next.library.push(obj);
  },
  'delete-song': (next, p) => { const id = String(p.id || '').trim(); if (isSongReferenced(next, id)) throw new Error(`Cannot delete referenced song "${id}".`); next.library = next.library.filter((s) => s.id !== id); },
  'set-qualifier-plan': (next, p) => {
    const plan = String(p.plan || 'auto');
    if (!['auto', 'plan-a', 'plan-b'].includes(plan)) throw new Error(`Invalid qualifier plan "${plan}".`);
    if (next.qualifier.drawnAt != null) throw new Error('The registered field determines the plan after the draw.');
    next.qualifier.plan = plan;
    const resolved = resolveQualifierPlan(next.qualifier);
    if (resolved === 'plan-b' && (next.qualifier.activeRound === 'stage1' || next.qualifier.activeRound === 'revival')) next.qualifier.activeRound = 'groupA';
    else if (resolved === 'plan-a' && (next.qualifier.activeRound === 'groupA' || next.qualifier.activeRound === 'groupB')) next.qualifier.activeRound = 'stage1';
  },
  'set-qualifier-round': (next, p) => {
    const r = String(p.round || 'stage1');
    if (!VALID_ROUNDS.has(r)) throw new Error(`Invalid qualifier round "${r}".`);
    if (r === 'revival' && !next.qualifier.stage1Qualified) throw new Error('Confirm Stage 1 before calling Revival.');
    Object.assign(next.qualifier, { activeRound: r, currentGroupIndex: 0, currentSongSlot: 0 });
  },
  'set-qualifier-group': (next, p) => {
    if (p.groupIndex !== undefined) {
      const gi = Number(p.groupIndex), groups = getQualifierLinkPlayGroups(next);
      if (!Number.isInteger(gi) || !groups[gi]) throw new Error('Choose a qualifier batch.');
      if (next.qualifier.drawnAt != null) {
        const firstInc = groups.findIndex((g) => g.players.some((pl) => !pl.dq && sumPlayerRound(pl, next.qualifier.activeRound).songsPlayed !== 3));
        if (firstInc >= 0 && gi > firstInc) throw new Error('Finish the earlier qualifier batches first.');
      }
      next.qualifier.currentGroupIndex = gi;
    }
    if (p.songSlot !== undefined) next.qualifier.currentSongSlot = Math.max(0, Math.min(2, Number(p.songSlot) || 0));
  },
  'set-qualifier-songs': (next, p) => {
    const q = next.qualifier;
    if (q.drawnAt != null || q.players.some((pl) => Object.values(pl.scores).some((r) => r.some((sc) => sc != null)))) throw new Error('The qualifier sets are locked after the draw or scoring.');
    const first = p.stage1Songs ?? q.stage1Songs, second = p.stage2Songs ?? q.stage2Songs;
    validateQualifierSets(next, first, second); q.stage1Songs = [...first]; q.stage2Songs = [...second];
  },
  'draw-qualifier-order': (next, p, now) => {
    const q = next.qualifier;
    if (q.drawnAt != null || !q.players.length || q.players.some((pl) => Object.values(pl.scores).some((r) => r.some((sc) => sc != null)))) throw new Error('Draw the registered roster once, before scoring.');
    validateQualifierSets(next, q.stage1Songs, q.stage2Songs);
    q.players = shuffleWithSeed(q.players, p.seed ?? randomUUID());
    q.players.forEach((pl, i) => { pl.checkInNo = i + 1; pl.group = i % 2 === 0 ? 'A' : 'B'; });
    Object.assign(q, { plan: 'auto', drawnAt: now, activeRound: resolveQualifierPlan(q) === 'plan-b' ? 'groupA' : 'stage1', currentGroupIndex: 0, currentSongSlot: 0 });
  },
  'adjudicate-qualifier': (next, p, now) => {
    const { round, order = [] } = p;
    if (!VALID_ROUNDS.has(round) || roundLocked(next.qualifier, round)) throw new Error('Choose a qualifying round that is still open.');
    const tied = rankQualifierRound(next, round).tiedPlayerIds;
    if (!Array.isArray(order) || order.length !== tied.length || new Set(order).size !== order.length || !order.every((id) => tied.includes(id))) throw new Error('List all tied competitors affecting seeds in ACA-approved order.');
    (next.qualifier.adjudications ??= {})[round] = { order, reason: decisionReason(p.reason), at: now };
  },
  'confirm-qualifier-stage1': (next) => {
    if (resolveQualifierPlan(next.qualifier) !== 'plan-a' || next.qualifier.stage1Qualified || next.qualifier.seededTop8.length) throw new Error('Stage 1 is already confirmed or unavailable in this plan.');
    next.qualifier.stage1Qualified = qualifierReady(next, 'stage1').slice(0, 4).map((r) => r.playerId);
  },
  'upsert-player': (next, p) => {
    const src = p.player || p, id = String(src.id || '').trim() || `p-${randomUUID().slice(0, 6)}`, idx = next.qualifier.players.findIndex((x) => x.id === id), ex = idx >= 0 ? next.qualifier.players[idx] : null;
    if (rosterLocked(next.qualifier)) throw new Error('The roster is locked after the draw or confirmation.');
    const nextNo = src.checkInNo !== undefined ? Number(src.checkInNo) : (ex?.checkInNo ?? (next.qualifier.players.length + 1));
    if (!Number.isInteger(nextNo) || nextNo < 1) throw new Error('checkInNo must be a positive integer.');
    if (next.qualifier.players.some((pl) => pl.id !== id && pl.checkInNo === nextNo)) throw new Error(`Duplicate checkInNo #${nextNo}.`);
    const ptt = src.ptt !== undefined ? Number(src.ptt) : (ex?.ptt ?? 12.0);
    if (!Number.isFinite(ptt) || ptt < 0 || ptt > 14) throw new Error('Player PTT must be between 0.00 and 14.00.');
    const empty = () => ({ stage1: [null, null, null], revival: [null, null, null], groupA: [null, null, null], groupB: [null, null, null] });
    const obj = { id, checkInNo: nextNo, name: String(src.name || `Player ${nextNo}`).trim(), uid: String(src.uid || '000 000 000').trim(), ptt, partner: String(src.partner || 'Hikari').trim(), portrait: String(src.portrait || ex?.portrait || '/assets/placeholders/partner-light.svg').trim(), group: ['A', 'B'].includes(src.group) ? src.group : (ex?.group || (nextNo % 2 === 1 ? 'A' : 'B')), dq: src.dq !== undefined ? Boolean(src.dq) : Boolean(ex?.dq), scores: ex?.scores || empty(), judgements: ex?.judgements || empty() };
    if (idx >= 0) next.qualifier.players[idx] = obj; else next.qualifier.players.push(obj);
  },
  'delete-player': (next, p) => { if (rosterLocked(next.qualifier)) throw new Error('Use the arbiter disqualification ruling after the draw.'); next.qualifier.players = next.qualifier.players.filter((pl) => pl.id !== String(p.id || '').trim()); },
  'set-player-dq': (next, p, now) => {
    const pl = findPlayer(next, p.playerId);
    if (next.tournament.matches.find((m) => m.id === 'GF')?.status === 'completed' || (!p.dq && next.qualifier.seededTop8.length)) throw new Error('A settled bracket ruling cannot be changed here.');
    if (p.dq) { pl.dqReason = decisionReason(p.reason); pl.disqualifiedAt = now; } else { delete pl.dqReason; delete pl.disqualifiedAt; }
    pl.dq = Boolean(p.dq); delete pl.absentUntil;
    if (next.qualifier.seededTop8.length) advanceDoubleEliminationBracket(next);
  },
  'start-absence-wait': (next, p, now) => {
    const pl = next.qualifier.players.find((x) => x.id === p.playerId), m = next.tournament.matches.find((x) => x.id === next.tournament.currentMatchId), g = getQualifierLinkPlayGroups(next)[next.qualifier.currentGroupIndex];
    const called = next.qualifier.seededTop8.length ? (m?.called && m.status !== 'completed' && m.players.includes(pl?.id)) : g?.players.some((x) => x.id === pl?.id);
    if (!pl || !called || pl.dq || pl.absentUntil) throw new Error('Choose an eligible competitor in the called batch or match.');
    pl.absentUntil = now + ABSENCE_WAIT_MS;
  },
  'mark-player-present': (next, p, now) => {
    const pl = next.qualifier.players.find((x) => x.id === p.playerId);
    if (!pl?.absentUntil || pl.absentUntil <= now) throw new Error('This competitor has no active absence wait.');
    delete pl.absentUntil; if (next.qualifier.seededTop8.length) advanceDoubleEliminationBracket(next);
  },
  'record-qualifier-score': (next, p) => {
    const pl = findPlayer(next, p.playerId), q = next.qualifier, round = VALID_ROUNDS.has(p.round) ? p.round : q.activeRound, slot = Number(p.slot);
    if (roundLocked(q, round)) throw new Error('This qualifying result is locked.');
    if (pl.dq || pl.absentUntil) throw new Error('Choose a present and eligible competitor.');
    if (round === 'revival' && (!q.stage1Qualified || q.stage1Qualified.includes(pl.id))) throw new Error('Revival is for eligible competitors remaining after Stage 1 is confirmed.');
    if (resolveQualifierPlan(q) === 'plan-b' ? round !== `group${pl.group}` : (round !== 'stage1' && round !== 'revival')) throw new Error('This competitor is not assigned to that qualifying round or group.');
    if (![0, 1, 2].includes(slot)) throw new Error('Qualifier song slot must be 0, 1, or 2.');
    const songId = ((round === 'revival' || round === 'groupB') ? q.stage2Songs : q.stage1Songs)[slot];
    if (p.songId !== undefined && p.songId !== songId) throw new Error('The qualifying song changed. Review the scorecard.');
    const song = next.library.find((s) => s.id === songId);
    if (!song) throw new Error('Select a qualifying chart for this slot.');
    pl.scores[round] ||= [null, null, null]; pl.judgements[round] ||= [null, null, null];
    if (p.clear === true) { pl.scores[round][slot] = null; pl.judgements[round][slot] = null; }
    else { const e = computeScoreEntry(p, song.totalNotes); pl.scores[round][slot] = e.score; pl.judgements[round][slot] = e.judgements; }
  },
  'add-qualifier-tiebreak': (next, p) => {
    const q = next.qualifier, round = VALID_ROUNDS.has(p.round) ? p.round : q.activeRound;
    if (roundLocked(q, round)) throw new Error('This qualifying round is locked.');
    q.tiebreaks.push({ id: `qtb-${randomUUID().slice(0, 8)}`, round, songId: pickTbSong(next, p).id, playerIds: Array.isArray(p.playerIds) ? p.playerIds : [], scores: {}, confirmed: false });
  },
  'record-qualifier-tiebreak-score': (next, p) => {
    const q = next.qualifier, tb = q.tiebreaks.find((t) => t.id === p.tiebreakId);
    if (!tb) throw new Error(`Unknown qualifier tiebreak "${p.tiebreakId}".`);
    if (roundLocked(q, tb.round)) throw new Error('This qualifying round is locked.');
    const song = next.library.find((s) => s.id === tb.songId);
    if (!song) throw new Error('Tiebreak chart missing from library.');
    const setTb = (pid, raw) => { const pl = q.players.find((x) => x.id === pid); if (!pl || pl.dq || pl.absentUntil) throw new Error(`Tiebreak competitor "${pid}" is ineligible.`); tb.scores[pid] = computeScoreEntry(typeof raw === 'number' ? { score: raw, manualScore: true } : raw, song.totalNotes).score; };
    if (p.scores && typeof p.scores === 'object') for (const [pid, raw] of Object.entries(p.scores)) setTb(pid, raw);
    else if (p.playerId) setTb(p.playerId, p);
    if (p.confirmed !== undefined) tb.confirmed = Boolean(p.confirmed);
  },
  'lock-qualifier-top8': (next, p, now) => {
    if (next.qualifier.seededTop8.length) throw new Error('The bracket has already been seeded.');
    let seeded;
    if (Array.isArray(p.seededTop8) && p.seededTop8.length) {
      const reason = decisionReason(p.reason);
      seeded = p.seededTop8.slice(0, 8).map((e, i) => ({ playerId: e.playerId, seed: e.seed ?? (i + 1), sourceRound: e.sourceRound || 'manual' }));
      if (new Set(seeded.map((e) => e.playerId)).size !== seeded.length || new Set(seeded.map((e) => e.seed)).size !== seeded.length ||
          seeded.some(({ playerId, seed }) => !Number.isInteger(seed) || seed < 1 || seed > 8 || !next.qualifier.players.some((pl) => pl.id === playerId && !pl.dq && !pl.absentUntil))) {
        throw new Error('Use distinct seeds and eligible competitors for an ACA seeding ruling.');
      }
      next.qualifier.seedingDecision = { reason, at: now };
    } else {
      if (resolveQualifierPlan(next.qualifier) === 'plan-a') { if (!next.qualifier.stage1Qualified) throw new Error('Confirm Stage 1 before seeding.'); qualifierReady(next, 'revival'); }
      else { qualifierReady(next, 'groupA'); qualifierReady(next, 'groupB'); }
      seeded = computeQualifierTop8(next).seededTop8;
    }
    if (!seeded.length) throw new Error('At least one eligible player is required to seed the bracket.');
    next.qualifier.seededTop8 = seeded;
    const bySeed = new Map(seeded.map((s) => [s.seed, s.playerId]));
    for (const { id, seedMatchup: [s1, s2] } of OPENING_MATCHES) {
      const m = next.tournament.matches.find((item) => item.id === id);
      if (m && !matchHasActivity(m)) { m.players = [bySeed.get(s1) || null, bySeed.get(s2) || null]; m.seeds = [bySeed.has(s1) ? s1 : null, bySeed.has(s2) ? s2 : null]; }
    }
    next.stage = 'double-elimination'; advanceDoubleEliminationBracket(next);
  },
  'draw-vacancy-byes': (next, p, now) => {
    advanceDoubleEliminationBracket(next);
    const field = next.tournament.vacancies.find((e) => e.id === p.fieldId);
    if (!field) throw new Error('Choose a four-person field awaiting a vacancy draw.');
    (next.tournament.vacancyDraws ??= {})[field.id] = { byes: shuffleWithSeed(field.players, p.seed ?? randomUUID()).slice(0, 4 - field.players.length), entrants: field.players, at: now };
    advanceDoubleEliminationBracket(next);
  },
  'select-match': (next, p) => {
    const m = getMatch(next, p); next.tournament.currentMatchId = m.id;
    if (m.status !== 'completed' && m.players.every((id) => next.qualifier.players.some((pl) => pl.id === id && !pl.dq))) m.called = true;
    if (p.songSlot !== undefined) next.tournament.currentSongSlot = Math.max(0, Math.min(2, Number(p.songSlot) || 0));
  },
  'draw-match-pool': (next, p) => { drawMatchSongPool(next, p.matchId || next.tournament.currentMatchId, p.seed); },
  'ban-pick-action': (next, p) => { applyBanPickAction(next, p.matchId || next.tournament.currentMatchId, p); },
  'record-match-score': (next, p) => {
    const m = mutableMatch(next, p), slot = Number(p.slot), pi = Number(p.playerIndex);
    if (![0, 1, 2].includes(slot)) throw new Error('Match song slot must be 0, 1, or 2.');
    if (![0, 1].includes(pi)) throw new Error('playerIndex must be 0 or 1.');
    const songId = m.songs[slot];
    if (p.songId !== undefined && p.songId !== songId) throw new Error('The match song changed. Review the scorecard.');
    if (p.playerId !== undefined && p.playerId !== m.players[pi]) throw new Error('The match competitors changed. Review the scorecard.');
    if (p.clear === true) { m.scores[pi][slot] = null; m.judgements[pi][slot] = null; return; }
    const pl = next.qualifier.players.find((x) => x.id === m.players[pi]);
    if (!pl || pl.dq || pl.absentUntil) throw new Error('Choose a present and eligible competitor.');
    if (!m.players.every((id) => next.qualifier.players.some((x) => x.id === id && !x.dq))) throw new Error('This match needs two eligible competitors before play.');
    const song = next.library.find((s) => s.id === songId);
    if (!song || (slot === 2 && !m.songSelection.hostRevealed)) throw new Error('Select the song and reveal the host slot before scoring it.');
    const e = computeScoreEntry(p, song.totalNotes);
    m.scores[pi][slot] = e.score; m.judgements[pi][slot] = e.judgements;
    if (m.status === 'pending') m.status = 'in-progress';
  },
  'add-match-tiebreak': (next, p) => { mutableMatch(next, p).tiebreaks.push({ id: `mtb-${randomUUID().slice(0, 8)}`, songId: pickTbSong(next, p).id, scores: [null, null], judgements: [null, null], confirmed: false }); },
  'record-match-tiebreak-score': (next, p) => {
    const m = mutableMatch(next, p), tb = m.tiebreaks.find((t) => t.id === p.tiebreakId) || m.tiebreaks[m.tiebreaks.length - 1];
    if (!tb) throw new Error('Match tiebreak round not found.');
    if (!m.players.every((id) => next.qualifier.players.some((pl) => pl.id === id && !pl.dq && !pl.absentUntil))) throw new Error('Both match competitors must be present and eligible to score a tiebreaker.');
    const notes = next.library.find((s) => s.id === tb.songId)?.totalNotes ?? Number(p.totalNotes);
    const setSide = (pi, raw) => { const r = computeScoreEntry(raw, notes); tb.scores[pi] = r.score; tb.judgements[pi] = r.judgements; };
    if (Array.isArray(p.entries)) [0, 1].forEach((pi) => { if (p.entries[pi]) setSide(pi, p.entries[pi]); });
    else if (p.playerIndex === 0 || p.playerIndex === 1) setSide(p.playerIndex, p);
    if (p.confirmed !== undefined) tb.confirmed = Boolean(p.confirmed);
  },
  'set-match-forfeit': (next, p) => {
    const m = mutableMatch(next, p), fw = p.forfeitWinner;
    if (fw !== null && fw !== 'p1' && fw !== 'p2') throw new Error('forfeitWinner must be "p1", "p2", or null.');
    if (fw && !next.qualifier.players.some((pl) => pl.id === m.players[fw === 'p1' ? 0 : 1] && !pl.dq && !pl.absentUntil)) throw new Error('The advancing competitor must be present and eligible.');
    m.forfeitWinner = fw; m.forfeitReason = String(p.reason || 'forfeit');
    if (fw) { const o = evaluateMatchOutcome(m); Object.assign(m, { winner: o.winner, winnerId: o.winnerId, loserId: o.loserId, status: 'completed' }); advanceDoubleEliminationBracket(next); }
    else Object.assign(m, { winner: null, winnerId: null, loserId: null, status: 'pending' });
  },
  'complete-match': (next, p) => {
    const m = mutableMatch(next, p);
    if (next.qualifier.players.some((pl) => m.players.includes(pl.id) && pl.absentUntil)) throw new Error('Resolve absence waits before confirming the match.');
    let o = evaluateMatchOutcome(m);
    if (o.tiebreakRequired && p.winnerId !== undefined) {
      if (!p.winnerId || !m.players.includes(p.winnerId)) throw new Error('Choose one of the two tied competitors.');
      m.decisionReason = decisionReason(p.reason); m.decisionWinnerId = p.winnerId; o = evaluateMatchOutcome(m);
    }
    if (!o.complete) throw new Error(o.tiebreakRequired ? 'Match is tied after 3 songs. Add and confirm a tiebreaker song before completing.' : `Match cannot be completed yet (${o.reason}).`);
    Object.assign(m, { winner: o.winner, winnerId: o.winnerId, loserId: o.loserId, status: 'completed' });
    advanceDoubleEliminationBracket(next);
  },
  'load-demo-data': (next) => { const d = createRehearsalDemoState(); d.eventId = next.eventId; return d; },
  'reset-tournament': (next) => { const f = createDefaultArcaeaState({ eventId: next.eventId, event: next.event, library: next.library, scene: 'start', stage: 'qualifier' }); f.tournament.matches = MATCH_DEFINITIONS.map(createEmptyMatch); return f; },
  'import-state': (_next, p) => { const imp = p.state || p, check = validateArcaeaState(imp); if (!check.valid) throw new Error(`Invalid imported state: ${check.errors.join('; ')}`); return imp; },
};

export function applyAction(state, action, { now = Date.now(), mutateInPlace = false } = {}) {
  if (!action || typeof action !== 'object') throw new Error('Action payload must be an object.');
  const type = String(action.type || '').trim(), handler = ACTIONS[type];
  if (!handler) throw new Error(`Unknown action type "${type}".`);
  const prevDerived = BROADCAST_ONLY.has(type) ? stateCache.get(state)?.derived : null;
  const next = mutateInPlace ? state : structuredClone(state);
  stateCache.delete(next);
  const result = handler(next, action.payload && typeof action.payload === 'object' ? action.payload : action, now) || next;
  if (prevDerived && result === next) stateCache.set(result, { derived: prevDerived, publicByHost: new Map(), operator: null });
  return result;
}
