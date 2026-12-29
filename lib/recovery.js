import { migrateCapture, validateCapture } from './capture.js';
import { validateMedia } from './media.js';
import { createHash } from 'node:crypto';
import { isPaired } from './staff-access.js';
import { DEFAULT_SONG_LIBRARY, stripPlayerRatings, MATCH_DEFINITIONS, createEmptyMatch, validateArcaeaState } from './arcaea-tournament-schema.js';
import { ScoreRules, RulesBriefingData } from './load-umd.js';
import * as engine from './tournament-engine.js';

const rounds = ['stage1', 'revival', 'groupA', 'groupB'];
const checks = ['device', 'globalVersion', 'headphones', 'charts', 'streamConsent'];
const array = (value, size) => Array.isArray(value) && (size == null || value.length === size);
const record = (value) => value && typeof value === 'object' && !Array.isArray(value);
const validScore = (score) => score === null || (Number.isSafeInteger(score) && ScoreRules.validScore(score));
const count = (scores) => scores.filter((score) => score != null).length;

function requireValid(condition, message) {
  if (!condition) throw new Error(message);
}

function checkKeys(data, depth = 0) {
  requireValid(depth < 30, 'Invalid backup nesting.');
  if (data && typeof data === 'object') {
    for (const [key, value] of Object.entries(data)) {
      requireValid(!['__proto__', 'constructor', 'prototype'].includes(key), 'Invalid backup property.');
      checkKeys(value, depth + 1);
    }
  }
}

// Both private on-disk snapshots and older exports from /api/state are accepted.
export class RetiredSceneError extends Error {}

export function validateImport(raw) {
  checkKeys(raw);
  requireValid(record(raw), 'Choose a tournament backup.');
  const { derived, captureStatus, serverNow, overlayPayload, matches, currentMatchId, ...state } = raw;
  // Snapshots from the retired draft and score cues resume at the preceding matchup.
  const briefing = state.broadcast?.briefing;
  if (record(briefing) && typeof briefing.stepId === 'string' && /^(D[2-8]|F[3-6])$/.test(briefing.stepId)) {
    state.broadcast = { ...state.broadcast, briefing: { ...briefing, stepId: briefing.stepId.startsWith('F') ? 'F2' : 'D1', settled: true } };
  }
  if (state.scene === 'arcaea-trailer' || state.broadcast?.mediaCue?.scene === 'arcaea-trailer' ||
      Object.hasOwn(state.broadcast?.media ?? {}, 'trailer')) {
    throw new RetiredSceneError('This snapshot uses the retired trailer. Start with a fresh DATA_DIR or use a current backup.');
  }
  const validation = validateArcaeaState(state);
  requireValid(validation.valid, validation.errors[0]);
  const { qualifier: q, tournament: t, broadcast: b, library, event } = state;
  requireValid(typeof state.eventId === 'string' && state.eventId.trim() &&
    Number.isSafeInteger(state.revision) && state.revision >= 0 && record(q) && record(t) && record(b) &&
    ['light', 'conflict', 'beyond'].includes(event.theme) && ['cut', 'shutter', 'crystal-beam'].includes(b.transition) &&
    ['auto', 'plan-a', 'plan-b'].includes(q.plan) && rounds.includes(q.activeRound) &&
    [q.currentSongSlot, t.currentSongSlot].every((n) => [0, 1, 2].includes(n)) &&
    (q.batchSize === undefined || [2, 3].includes(q.batchSize)) &&
    Number.isSafeInteger(q.currentGroupIndex) && q.currentGroupIndex >= 0, 'Invalid tournament configuration.');
  requireValid(array(q.players) && array(q.seededTop8) && array(q.tiebreaks) && array(t.matches, MATCH_DEFINITIONS.length) &&
    t.matches.some((m) => m.id === t.currentMatchId), 'Incomplete player list or bracket.');
  requireValid(array(event.prizes) && event.prizes.every(p => record(p) && typeof p.prize === 'string') &&
    (b.standbyTimers === undefined || (record(b.standbyTimers) &&
      Object.entries(b.standbyTimers).every(([sceneKey, timer]) => ['start', 'intermission'].includes(sceneKey) &&
        (timer === null || timer === undefined || (record(timer) && Number.isFinite(timer.targetAt) &&
          (timer.durationMs === undefined || (Number.isFinite(timer.durationMs) && timer.durationMs > 0)) &&
          (timer.startedAt === undefined || Number.isFinite(timer.startedAt))))))) &&
    (b.briefing === undefined || b.briefing === null || (record(b.briefing) &&
      (b.briefing.sessionId === undefined || typeof b.briefing.sessionId === 'string') &&
      typeof b.briefing.stepId === 'string' && Boolean(RulesBriefingData.getStep(b.briefing.stepId)) &&
      (b.briefing.plan === null || b.briefing.plan === undefined || RulesBriefingData.VALID_PLANS.has(b.briefing.plan)) &&
      RulesBriefingData.isStepValidForPlan(b.briefing.stepId, b.briefing.plan) &&
      (b.briefing.planLocked === undefined || typeof b.briefing.planLocked === 'boolean') &&
      Number.isSafeInteger(b.briefing.seq) && b.briefing.seq >= 1 &&
      Number.isFinite(b.briefing.startedAt) &&
      (b.briefing.settled === undefined || typeof b.briefing.settled === 'boolean'))) &&
    record(b.countdown) && record(b.roulette) && record(b.liveScores) &&
    (b.waitingStartedAt === undefined || Number.isSafeInteger(b.waitingStartedAt)) &&
    (!b.roulette.active || array(b.roulette.poolSongIds)) && ['qualifier','double-elimination'].includes(state.stage),
    'Invalid broadcast configuration.');
  const players = new Set(q.players.map((p) => p.id));
  const songs = new Set(library.map((s) => s.id));
  requireValid(songs.size === library.length && library.every((s) => typeof s.title === 'string' &&
    Number.isSafeInteger(s.totalNotes)), 'Invalid song library.');
  requireValid(players.size === q.players.length && q.players.every((p) => typeof p.id === 'string' &&
    p.id.trim() && typeof p.name === 'string' && ['A', 'B'].includes(p.group) && record(p.scores) && record(p.judgements)),
  'Invalid player roster.');
  for (const p of q.players) {
    for (const round of rounds) {
      requireValid(array(p.scores[round], 3) && p.scores[round].every(validScore) &&
        array(p.judgements[round], 3), 'Invalid qualifier scores.');
    }
  }
  requireValid([q.stage1Songs, q.stage2Songs].every((set) => array(set) && set.length <= 3 && set.every((id) => songs.has(id))) &&
    (q.retiredTies == null || (array(q.retiredTies) && q.retiredTies.every(t => songs.has(t?.songId)))) &&
    q.tiebreaks.every((tb) => rounds.includes(tb.round) && songs.has(tb.songId) && array(tb.playerIds) &&
      tb.playerIds.every((id) => players.has(id)) && record(tb.scores) &&
      (tb.judgements == null || (record(tb.judgements) && Object.entries(tb.judgements).every(([id, j]) =>
        tb.playerIds.includes(id) && record(j) && j.score === tb.scores[id] &&
        ['pure','shinyPure','far','lost'].every(key => Number.isSafeInteger(j[key]) && j[key] >= 0)))) &&
      Object.entries(tb.scores).every(([id, score]) => players.has(id) && validScore(score))), 'Invalid qualifier charts or tiebreaks.');
  requireValid(q.seededTop8.every((e) => players.has(e.playerId) && Number.isInteger(e.seed) && e.seed >= 1 && e.seed <= 8) &&
    new Set(q.seededTop8.map((e) => e.seed)).size === q.seededTop8.length &&
    new Set(q.seededTop8.map((e) => e.playerId)).size === q.seededTop8.length, 'Invalid bracket seeds.');
  for (const def of MATCH_DEFINITIONS) {
    const m = t.matches.find((item) => item.id === def.id);
    requireValid(m && ['pending', 'in-progress', 'completed'].includes(m.status) &&
      array(m.players, 2) && m.players.every((id) => id === null || players.has(id)) && array(m.seeds, 2) &&
      array(m.songs, 3) && m.songs.every((id) => id === null || songs.has(id)) &&
      array(m.songSelection?.drawnPool) && m.songSelection.drawnPool.every((id) => songs.has(id)) &&
      m.scores.every((row) => array(row, 3) && row.every(validScore)) &&
      array(m.judgements, 2) && m.judgements.every((row) => array(row, 3)) &&
      array(m.tiebreaks) && m.tiebreaks.every((tb) => songs.has(tb.songId) &&
        array(tb.scores, 2) && tb.scores.every(validScore) && array(tb.judgements, 2)), `Invalid match ${def.id}.`);
    if (m.status === 'completed' && m.forfeitReason !== 'vacant') {
      const expected = engine.evaluateMatchOutcome(m);
      requireValid(expected.complete && expected.winnerId === m.winnerId, `Inconsistent winner in ${m.id}.`);
    }
  }
  requireValid(!state.refereeLog || (array(state.refereeLog) && state.refereeLog.every((row) => record(row) &&
    typeof row.action === 'string' && Number.isFinite(row.at))), 'Invalid referee log.');
  // Display labels belong to the current tournament definition, not the saved results.
  const final = MATCH_DEFINITIONS.find(def => def.id === 'GF');
  state.tournament = { ...t, matches: t.matches.map(m => m.id === final.id
    ? { ...m, title: final.title, roundLabel: final.roundLabel } : m) };
  validateMedia(state);
  migrateCapture(state);
  validateCapture(state);
  const legacyRound = q.batchSize === undefined && state.stage === 'qualifier' &&
    (q.drawnAt != null || q.currentGroupIndex > 0 || q.currentSongSlot > 0 ||
      q.players.some(p => rounds.some(round => count(p.scores[round]) > 0)));
  if (q.batchSize === undefined) state.qualifier = { ...q, batchSize: legacyRound ? 2 : 3 };

  engine.syncBriefingPlan(state);
  const { activeRound, linkPlayGroups } = engine.computeDerivedSnapshot(state);
  if (legacyRound && linkPlayGroups.length) {
    // Split old fours into pairs, keeping the track and all scores. A trailing
    // solo player joins the last pair, so the old index can run past the end.
    const first = Math.min(q.currentGroupIndex * 2, linkPlayGroups.length - 1);
    const pending = linkPlayGroups.slice(first, first + 2).find(group =>
      group.players.some(p => !p.dq && count(p.scores[activeRound]) < 3));
    state.qualifier.currentGroupIndex = pending?.groupIndex ?? first;
  }
  return stripPlayerRatings(structuredClone(state));
}

function summary(state) {
  const { qualifier: q, tournament: t } = state;
  const table = (base, ties) => ({
    recorded: count(base),
    extra: count(ties.flatMap((tb) => Object.values(tb.scores))),
    confirmed: ties.filter((tb) => tb.confirmed).length,
  });
  return {
    title: state.event.title, revision: state.revision, scene: state.scene, at: state.updatedAt,
    players: q.players.length, completed: t.matches.filter((m) => m.status === 'completed').length,
    qualifiers: table(q.players.flatMap((p) => Object.values(p.scores).flat()), q.tiebreaks),
    bracket: table(t.matches.flatMap((m) => m.scores.flat()), t.matches.flatMap((m) => m.tiebreaks)),
  };
}

function withdrawResult(state, matchId, reset) {
  const { tournament: t } = state;
  const match = t.matches.find((m) => m.id === matchId);
  requireValid(match && (reset ? match.id === t.currentMatchId && match.status !== 'completed' : match.status === 'completed'),
    'Choose a confirmed result to reopen or the unfinished current match to reset.');
  requireValid(match.players.every((id) => state.qualifier.players.some((p) => id === p.id && !p.dq)),
    'A bye or DQ cannot be reopened. Restore a backup before the ruling.');
  const affected = new Set([matchId]);
  if (!reset) {
    // Seed-based pairing means every match in a dependent field can change.
    for (const field of engine.BRACKET_FIELDS) {
      if (!field.sources.some((source) => affected.has(source.slice(1)))) continue;
      requireValid(!t.vacancyDraws?.[field.id], 'Restore a backup from before the vacancy draw.');
      for (const id of field.matches) affected.add(id);
    }
  }
  const changed = t.matches.filter((m) => affected.has(m.id) &&
    (m.id === matchId || m.players.some(Boolean) || m.status !== 'pending' || m.songSelection.drawnPool.length || m.songs.some(Boolean)));
  const impact = changed.map((m) => ({
    id: m.id, status: m.status, songs: count(m.songs), candidates: m.songSelection.drawnPool.length,
    scores: count(m.scores.flat()), ties: m.tiebreaks.length,
  }));
  t.matches = t.matches.map((m) => {
    if (!affected.has(m.id)) return m;
    const clean = createEmptyMatch(MATCH_DEFINITIONS.find((d) => d.id === m.id), state.library);
    if (m.id !== matchId) return clean;
    Object.assign(clean, { players: m.players, seeds: m.seeds, called: true });
    if (!reset) Object.assign(clean, { songs: m.songs, songSelection: m.songSelection,
      scores: m.scores, judgements: m.judgements, status: 'in-progress' });
    return clean;
  });
  if (affected.has('GF') && (reset || matchId !== 'GF')) delete state.vote;
  t.currentMatchId = matchId;
  t.currentSongSlot = 0;
  state.stage = 'double-elimination';
  state.scene = 'bracket';
  state.broadcast.liveScores = {};
  engine.advanceDoubleEliminationBracket(state);
  return impact;
}

function clearEffects(state) {
  const b = state.broadcast;
  delete b.mediaCue;
  delete b.bracketPlay;
  delete b.bracketLatest;
  delete b.bracketPending;
  if (b.countdown) b.countdown.active = false;
  if (b.roulette) b.roulette.active = false;
  for (const side of ['bracket', 'qualifier']) delete state.captureSources?.[side]?.check;
}

// Compare by stable ID so duplicate song titles, alternate charts and host
// assignments stay distinct. A restore must never silently re-score a match.
const preset = new Map(DEFAULT_SONG_LIBRARY.map(c => [c.id, c]));
const chartFields = ['title', 'difficulty', 'level', 'plus', 'constant', 'totalNotes', 'pool', 'eligible', 'hostMatchId'];

export function chartDifferences(live, backup) {
  const current = new Map(live.map(c => [c.id, c]));
  const incoming = backup && new Map(backup.map(c => [c.id, c]));
  const versions = incoming ? [preset, current, incoming] : [preset, current];
  const changes = [];
  for (const id of new Set(versions.flatMap(map => [...map.keys()]))) {
    const charts = versions.map(map => map.get(id));
    const fields = [];
    for (const field of chartFields) {
      const values = charts.map(c => c ? c[field] ?? null : null);
      if (values.some(v => v !== values[0])) fields.push({ field, values });
    }
    if (fields.length) changes.push({ id, title: charts.find(Boolean).title, fields });
  }
  return changes;
}

function preview(store, command, simulation) {
  const live = store.getState();
  const { action, id } = command;
  let state;
  let impact;
  if (action === 'restore') {
    const data = id ? store.readBackup(id) : command.state;
    requireValid(record(data), 'Choose a snapshot to restore.');
    clearEffects(data);
    state = validateImport(data);
    if (state.vote) {
      requireValid((state.vote.mode === 'simulation') === simulation, 'Voting mode mismatch. Keep rehearsal backups isolated.');
      requireValid(!['Open','Verifying','Ready'].includes(state.vote.phase),
        'Restore a pre-voting or confirmed checkpoint. In-progress rounds must resume from their original DATA_DIR.');
    }
  } else {
    requireValid(action === 'reopen' || action === 'reset-match', 'Unknown recovery operation.');
    state = structuredClone(live);
    impact = withdrawResult(state, id, action === 'reset-match');
    clearEffects(state);
  }
  // Rebuild and compare the proposed change on confirmation, including the file contents.
  const charts = action === 'restore' ? chartDifferences(live.library, state.library) : [];
  const digest = createHash('sha256').update(JSON.stringify([live.eventId, live.revision, action, id, state, charts])).digest('hex');
  return { state, review: { digest, before: summary(live), after: summary(state), impact, charts } };
}

function replay(state, command, row) {
  const q = state.qualifier;
  const qualifying = !q.seededTop8.length;
  const { slot, playerId, issue } = command;
  const match = state.tournament.matches.find((m) => m.id === state.tournament.currentMatchId);
  const player = q.players.find((p) => p.id === playerId);
  const { activeRound: round, linkPlayGroups } = engine.computeDerivedSnapshot(state);
  requireValid(issue === 'game-error' || (issue === 'lost-screen' && command.videoChecked === true &&
    command.unintentional === true && command.agreed === true), 'Review the video, accidental departure and unanimous consent first.');
  const extra = slot === 'extra';
  requireValid(extra || [0, 1, 2].includes(slot), 'Choose the affected chart.');
  const tb = qualifying ? q.tiebreaks.findLast((t) => t.round === round) : match.tiebreaks.at(-1);
  requireValid(!extra || (tb && !tb.confirmed), 'Only the latest unconfirmed tiebreak can be replayed.');
  if (qualifying) {
    requireValid(!(round === 'stage1' && q.stage1Qualified) && player && !player.dq && !player.absentUntil &&
      (extra ? tb.playerIds.includes(playerId) : linkPlayGroups[q.currentGroupIndex]?.players.some((p) => p.id === playerId)),
    'Choose an eligible player in this open qualifying batch.');
    row.context = `${round} · ${player.name}`;
    if (extra) {
      delete tb.scores[playerId];
      delete tb.judgements?.[playerId];
    } else {
      player.scores[round][slot] = null;
      player.judgements[round][slot] = null;
      // A replay invalidates the result, but must not recycle the global draw.
      for (const t of q.tiebreaks.filter(t => t.round === round))
        (q.retiredTies ??= []).push({ songId: t.songId });
      q.tiebreaks = q.tiebreaks.filter((t) => t.round !== round);
      delete q.adjudications?.[round];
    }
  } else {
    requireValid(match.status !== 'completed' && match.players.every((id) =>
      q.players.some((p) => p.id === id && !p.dq && !p.absentUntil)) &&
      (extra || (match.songs[slot] && (slot !== 2 || match.songSelection.hostRevealed))),
    'Choose an open match and a revealed chart.');
    row.context = match.id;
    if (extra) {
      tb.scores = [null, null];
      tb.judgements = [null, null];
    } else {
      for (const side of [0, 1]) {
        match.scores[side][slot] = null;
        match.judgements[side][slot] = null;
      }
      for (const t of match.tiebreaks) (q.retiredTies ??= []).push({ songId: t.songId });
      match.tiebreaks = [];
    }
  }
  const key = JSON.stringify([qualifying ? [round, playerId] : match.id, extra ? tb.id : slot]);
  requireValid(!state.refereeLog?.some((entry) => entry.replayKey === key), 'This chart has already used its replay.');
  Object.assign(row, { replayKey: key, issue, context: `${row.context} · ${extra ? 'Tiebreak' : 'Track ' + (slot + 1)}` });
  if (issue === 'lost-screen') Object.assign(row, { videoChecked: true, unintentional: true, agreed: true });
}

function refereeAction(state, command, row) {
  if (command.action === 'replay') return replay(state, command, row);
  const player = state.qualifier.players.find((p) => p.id === command.playerId);
  requireValid(player, 'Choose a competitor.');
  row.playerId = player.id;
  row.context = `#${player.checkInNo} ${player.name}`;
  if (command.action === 'readiness') {
    row.checks = checks.filter((key) => command[key] === true);
    row.reason = row.checks.join(', ') || 'No checks completed';
  } else if (command.action === 'chart-wait' || command.action === 'chart-ready') {
    const last = state.refereeLog?.findLast((e) => e.playerId === player.id && ['chart-wait', 'chart-ready'].includes(e.action));
    const waiting = last?.action === 'chart-wait';
    requireValid(!player.dq && waiting === (command.action === 'chart-ready'), 'Review the chart wait status.');
    if (!waiting) row.deadline = row.at + 600_000;
  } else if (['start-absence-wait', 'mark-player-present', 'set-player-dq'].includes(command.action)) {
    Object.assign(state, engine.applyAction(state, { type: command.action, payload: {
      playerId: player.id, dq: true, reason: row.reason,
    } }, { now: row.at }));
  } else requireValid(command.action === 'incident', 'Unknown referee action.');
}

export async function handleRecovery({ request, response, urlObj, store, codes, readJsonBody, sendJson, now, simulation = false }) {
  if (!isPaired(request, codes, 'control')) {
    request.resume();
    return sendJson(response, 401, { error: 'Pair main control first.' });
  }
  try {
    if (request.method === 'GET') {
      const id = urlObj.searchParams.get('download');
      if (!id) return sendJson(response, 200, { backups: store.listBackups() });
      const snapshot = id === 'current' ? store.getState() : validateImport(store.readBackup(id));
      response.setHeader('Content-Disposition', `attachment; filename="arcaea-${Number(snapshot.revision)}.json"`);
      return sendJson(response, 200, snapshot);
    }
    if (request.method !== 'POST') return response.writeHead(405, { Allow: 'GET, POST' }).end();
    const command = await readJsonBody(request);
    const { action, revision, digest } = command;
    const live = store.getState();
    if (live.revision !== revision) return sendJson(response, 409, { error: 'Live state changed. Review the latest revision.' });
    const destructive = ['restore', 'reopen', 'reset-match'].includes(action);
    const proposal = destructive ? preview(store, command, simulation) : null;
    if (proposal && !digest) return sendJson(response, 200, proposal.review);
    requireValid(!proposal || (digest === proposal.review.digest && command.confirm === true), 'The preview changed. Review it again.');
    if (proposal?.review.charts.length) {
      requireValid(command.reviewedCharts === true, 'Review the chart differences before restoring.');
    }
    const reason = typeof command.reason === 'string' ? command.reason.trim() : '';
    requireValid(action === 'readiness' || (reason && reason.length <= 500), 'Record a reason in 1–500 characters.');
    const row = { at: now(), action, reason, fromRevision: revision };
    const next = store.mutate((draft) => {
      const state = proposal?.state ?? draft;
      if (proposal) {
        row.context = command.id || `Imported revision ${state.revision}`;
        if (proposal.review.charts.length) row.reviewedCharts = proposal.review.charts.map(c => c.id);
        if (proposal.review.impact) row.impact = proposal.review.impact;
        state.broadcast.cueSeq = (live.broadcast.cueSeq || 0) + 1;
      } else refereeAction(state, command, row);
      (state.refereeLog ??= []).push(row);
      return state;
    }, { checkpoint: destructive || action === 'replay' });
    return sendJson(response, 200, { ok: true, revision: next.revision });
  } catch (error) {
    return sendJson(response, 400, { error: error.code ? 'Backup file unavailable.' : error.message });
  }
}
