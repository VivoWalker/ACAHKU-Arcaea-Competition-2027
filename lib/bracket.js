import { qualifierSeeds } from './qualifier.js';
import { decisionNote, getSong, isEligible, requireRule, scoreEntry, shuffle, songKey, songTotal } from './rules.js';

// Each field waits for all its sources before re-pairing by the original seeds.
// A plus selects a winner and a minus selects an eligible loser.
export const fields = [
  { id: 'R1-WB', label: 'R1 · Winners’ Bracket', matches: ['W1', 'W2', 'W3', 'W4'], sources: [] },
  { id: 'R2-WB', label: 'R2 · Winners’ Bracket', matches: ['W5', 'W6'], sources: ['+W1', '+W2', '+W3', '+W4'] },
  { id: 'R2-LB', label: 'R2 · Losers’ Bracket', matches: ['L1', 'L2'], sources: ['-W1', '-W2', '-W3', '-W4'] },
  { id: 'R3-WB', label: 'R3 · Winners’ Bracket Final', matches: ['WF'], sources: ['+W5', '+W6'] },
  { id: 'R3-LB', label: 'R3 · Losers’ Bracket', matches: ['L3', 'L4'], sources: ['-W5', '-W6', '+L1', '+L2'] },
  { id: 'R4-LB', label: 'R4 · Losers’ Bracket Round 3', matches: ['L5'], sources: ['+L3', '+L4'] },
  { id: 'R5-LB', label: 'R5 · Losers’ Bracket Final', matches: ['LF'], sources: ['+L5', '-WF'] },
  { id: 'R6-GF', label: 'R6 · Grand Final', matches: ['GF'], sources: ['+WF', '+LF'] }
];

function fieldMatches(bracket, field) {
  return field.matches.map((id) => bracket.matches[id]);
}

function fieldEntrants(bracket, field) {
  if (!field.sources.length) return bracket.seeds;
  const results = field.sources.map((source) => bracket.matches[source.slice(1)].result);
  if (results.some((result) => !result)) return null;
  return results.map((result, index) => field.sources[index][0] === '+' ? result.winnerId : result.loserId);
}

function seededEntrants(state, entrants) {
  return entrants.filter((id) => isEligible(state, id))
    .sort((a, b) => state.bracket.seeds.indexOf(a) - state.bracket.seeds.indexOf(b));
}

function pairEnds(ids) {
  return ids.slice(0, ids.length / 2).map((id, index) => [id, ids[ids.length - 1 - index]]);
}

function lockUnplayedResult(state, match) {
  const eligible = match.players.filter((id) => isEligible(state, id));
  if (eligible.length === 2) return;
  if (state.desk?.matchId === match.id) state.desk = null;
  // If both seats are absent, wait for the second deadline before awarding a walkover.
  if (eligible.length === 1 && Object.hasOwn(state.waits, eligible[0])) return;
  const kind = eligible.length === 0 ? 'void' : match.players.every(Boolean) ? 'forfeit' : 'bye';
  match.result = { kind, winnerId: eligible[0] ?? null, loserId: null };
}

export function progressBracket(state) {
  const { bracket } = state;
  if (!bracket) return;
  for (const field of fields) {
    const entrants = fieldEntrants(bracket, field);
    if (!entrants) continue;
    const matches = fieldMatches(bracket, field);
    const eligible = seededEntrants(state, entrants);
    let pairs;
    if (!field.sources.length) {
      pairs = pairEnds(entrants);
    } else if (matches.some((match) => match.called || match.result)) {
      pairs = matches.map((match) => match.players);
    } else if (field.sources.length === 4 && eligible.length > 0 && eligible.length < 4) {
      const draw = bracket.draws[field.id];
      if (!draw) {
        for (const match of matches) match.players = null;
        continue;
      }
      const remaining = eligible.filter((id) => !draw.byes.includes(id));
      pairs = [...draw.byes.map((id) => [id, null]), ...pairEnds(remaining)];
      while (pairs.length < 2) pairs.push([null, null]);
    } else {
      pairs = pairEnds([...eligible, ...Array(entrants.length - eligible.length).fill(null)]);
    }
    matches.forEach((match, index) => {
      if (match.result) return;
      match.players = pairs[index];
      lockUnplayedResult(state, match);
    });
  }
}

export function vacancyFields(state) {
  if (!state.bracket) return [];
  return fields.filter((field) => {
    if (field.sources.length !== 4 || state.bracket.draws[field.id]) return false;
    const entrants = fieldEntrants(state.bracket, field);
    return entrants && fieldMatches(state.bracket, field).every((match) => !match.players && !match.result);
  }).map((field) => ({ id: field.id, label: field.label, entrants: seededEntrants(state, fieldEntrants(state.bracket, field)) }));
}

export function seedBracket(state) {
  requireRule(!state.bracket, 'The tournament is already seeded.');
  const seeds = qualifierSeeds(state);
  requireRule(seeds.some(Boolean), 'At least one eligible competitor is required to seed the bracket.');
  const matches = {};
  for (const field of fields) {
    for (const id of field.matches) {
      matches[id] = { id, label: field.label, players: null, called: false, candidates: [], bans: [null, null],
        picks: [null, null], hostSong: null, hostRevealed: false, audienceMethod: null, scores: {}, result: null };
    }
  }
  state.bracket = { seeds, draws: {}, matches };
  state.desk = null;
  progressBracket(state);
}

export function drawVacancy(state, { fieldId }, { now, random }) {
  const field = vacancyFields(state).find(({ id }) => id === fieldId);
  requireRule(field, 'Choose a four-person field awaiting a vacancy draw.');
  const byes = shuffle(field.entrants, random).slice(0, Math.min(4 - field.entrants.length, field.entrants.length));
  state.bracket.draws[fieldId] = { entrants: field.entrants, byes, at: now };
  progressBracket(state);
}

export function callMatch(state, { matchId }) {
  const match = state.bracket && Object.values(state.bracket.matches).find(({ id }) => id === matchId);
  requireRule(match?.players?.every((id) => isEligible(state, id)) && !match.result, 'Choose a ready match.');
  match.called = true;
  state.desk = { type: 'match', matchId };
}

function currentMatch(state, matchId) {
  requireRule(state.desk?.type === 'match' && state.desk.matchId === matchId, 'Call this match in main control first.');
  const match = state.bracket.matches[matchId];
  requireRule(match?.players?.every(Boolean) && !match.result, 'This match is closed.');
  return match;
}

export function matchSongs(match) {
  return [...match.picks, match.hostRevealed ? match.hostSong : null];
}

export function setHostSong(state, { matchId, songId }) {
  const match = currentMatch(state, matchId);
  const song = getSong(state, songId);
  requireRule(!match.hostRevealed && (match.id === 'GF' ? match.picks.every(Boolean) : !match.candidates.length),
    match.id === 'GF' ? 'Record both audience picks before choosing the host song.' : 'Designate the host song before drawing the eight candidates.');
  requireRule(match.picks.every((id) => !id || songKey(getSong(state, id)) !== songKey(song)), 'The host song must differ from both picks.');
  match.hostSong = songId;
}

export function drawCandidates(state, { matchId }, { random }) {
  const match = currentMatch(state, matchId);
  requireRule(match.id !== 'GF' && match.hostSong && !match.candidates.length, 'Designate the host song before the regular match draw.');
  const reserved = songKey(getSong(state, match.hostSong));
  const byTitle = new Map();
  for (const song of state.library) {
    const key = songKey(song);
    if (!song.pool || key === reserved) continue;
    if (!byTitle.has(key)) byTitle.set(key, []);
    byTitle.get(key).push(song.id);
  }
  requireRule(byTitle.size >= 8, 'The announced pool needs eight distinct songs besides the host song.');
  match.candidates = shuffle([...byTitle.values()], random).slice(0, 8).map((ids) => ids.length === 1 ? ids[0] : ids[random(ids.length)]);
}

export function setBan(state, { matchId, side, songId }) {
  const match = currentMatch(state, matchId);
  requireRule(match.id !== 'GF' && match.candidates.length && !match.picks.some(Boolean) && [0, 1].includes(side),
    'Record one ban or pass per competitor after the draw and before picking.');
  requireRule(songId === '' || match.candidates.includes(songId) || getSong(state, songId).pool,
    'Choose a ban from the announced double-elimination list.');
  match.bans[side] = songId;
}

export function setPick(state, { matchId, side, songId }) {
  const match = currentMatch(state, matchId);
  requireRule(match.id !== 'GF' && match.bans.every((id) => id !== null) && [0, 1].includes(side) && !match.picks[side],
    'Record both ban decisions and then one pick per competitor.');
  requireRule(match.candidates.includes(songId), 'Choose one of the eight candidates.');
  const key = songKey(getSong(state, songId));
  requireRule(!match.bans.some((id) => id && songKey(getSong(state, id)) === key) && !match.picks.includes(songId),
    'Choose a candidate that is available and has not been picked.');
  match.picks[side] = songId;
}

export function setFinalCandidates(state, { matchId, songs }) {
  const match = currentMatch(state, matchId);
  requireRule(match.id === 'GF' && !match.picks.some(Boolean) && Array.isArray(songs) && songs.length === 8,
    'Choose eight Grand Final candidates before the audience picks.');
  requireRule(new Set(songs.map((id) => songKey(getSong(state, id)))).size === 8, 'Choose eight different songs.');
  match.candidates = [...songs];
}

export function setAudiencePicks(state, { matchId, songs, method }) {
  const match = currentMatch(state, matchId);
  requireRule(match.id === 'GF' && match.candidates.length === 8 && !match.hostSong && ['vote', 'mc'].includes(method),
    'Record the Grand Final selections by audience vote or MC decision.');
  requireRule(Array.isArray(songs) && songs.length === 2 && new Set(songs).size === 2 &&
    songs.every((id) => match.candidates.includes(id)), 'Choose two different Grand Final candidates.');
  match.picks = [...songs];
  match.audienceMethod = method;
}

export function revealHostSong(state, { matchId }) {
  const match = currentMatch(state, matchId);
  requireRule(match.hostSong && !match.hostRevealed && match.picks.every(Boolean), 'Record both picks and the host song before revealing it.');
  match.hostRevealed = true;
}

export function recordMatchScore(state, { matchId, playerId, songIndex, entry }) {
  const match = currentMatch(state, matchId);
  requireRule(match.players.includes(playerId), 'Choose a competitor in the called match.');
  const songs = matchSongs(match);
  requireRule(Number.isInteger(songIndex) && songIndex >= 0 && songIndex < 3 && songs[songIndex] && match.picks.every(Boolean),
    'Record both picks and reveal the host song before scoring its slot.');
  const record = entry === null ? null : scoreEntry(getSong(state, songs[songIndex]), entry);
  (match.scores[playerId] ??= [null, null, null])[songIndex] = record;
}

export function confirmMatch(state, { matchId, winnerId, reason }, { now }) {
  const match = currentMatch(state, matchId);
  requireRule(!match.players.some((id) => state.waits[id]), 'Resolve active no-show waits before confirming the match.');
  const totals = match.players.map((id) => songTotal(match.scores[id]));
  requireRule(totals.every((total) => total !== null), 'Record all three scores for both competitors first.');
  const tie = totals[0] === totals[1];
  if (tie) requireRule(match.players.includes(winnerId), 'A tied total needs an ACA decision before either competitor can advance.');
  const winner = tie ? winnerId : match.players[totals[0] > totals[1] ? 0 : 1];
  match.result = { kind: tie ? 'decision' : 'score', winnerId: winner,
    loserId: match.players.find((id) => id !== winner), totals, at: now, note: tie ? decisionNote(reason) : null };
  state.desk = null;
  progressBracket(state);
}

export function podium(state) {
  const matches = state.bracket?.matches;
  if (!matches?.GF.result) return null;
  return [matches.GF.result.winnerId, matches.GF.result.loserId, matches.LF.result.loserId];
}
