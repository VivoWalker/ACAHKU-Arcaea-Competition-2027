import { randomInt } from 'node:crypto';
import {
  callMatch, confirmMatch, drawCandidates, drawVacancy, matchSongs, podium, progressBracket, recordMatchScore,
  revealHostSong, seedBracket, setAudiencePicks, setBan, setFinalCandidates, setHostSong, setPick, vacancyFields
} from './bracket.js';
import {
  callQualifier, confirmQualifier, createQualifier, cutoffTies, drawQualifiers, qualifierLabel, rankings,
  recordQualifierScore, saveQualifierSetup
} from './qualifier.js';
import { ActionError, decisionNote, getSong, isEligible, requireRule, saveLibrary, songKey, songTotal } from './rules.js';

export const WAIT_MS = 10 * 60 * 1000;

export function createState() {
  return { schema: 1, revision: 0, library: [], players: [], qualifier: createQualifier(), bracket: null,
    desk: null, waits: {}, live: { scene: 'standby' } };
}

function activeDesk(state) {
  if (!state.desk) return null;
  const desk = state.desk;
  if (desk.type === 'qualifier') {
    const round = state.qualifier.rounds[desk.group];
    return { ...desk, label: qualifierLabel(state, desk.group), players: round.batches[desk.batch].filter((id) => isEligible(state, id)),
      songs: round.songs, scores: round.scores };
  }
  const match = state.bracket.matches[desk.matchId];
  const songs = match.picks.every(Boolean) ? matchSongs(match) : [null, null, null];
  return { ...desk, label: `${match.label} · ${match.id}`, players: match.players, songs, scores: match.scores };
}

function briefPlayer(state, id) {
  const player = state.players.find((entry) => entry.id === id);
  return player && { id: player.id, name: player.name, number: player.number };
}

function scoringDesk(state) {
  const desk = activeDesk(state);
  if (!desk) return null;
  return { ...desk, players: desk.players.map((id) => briefPlayer(state, id)),
    songs: desk.songs.map((id) => id ? getSong(state, id) : null),
    scores: Object.fromEntries(desk.players.map((id) => [id, desk.scores[id] ?? [null, null, null]])) };
}

function startWait(state, { playerId }, { now }) {
  const desk = activeDesk(state);
  requireRule(desk?.players.includes(playerId) && !state.waits[playerId], 'Choose an eligible competitor currently called to play.');
  state.waits[playerId] = now + WAIT_MS;
}

function markPresent(state, { playerId }) {
  requireRule(Object.hasOwn(state.waits, playerId), 'This competitor has no active absence wait.');
  delete state.waits[playerId];
  progressBracket(state);
}

function removePlayer(state, id, reason, kind, at) {
  state.players.find((player) => player.id === id).disqualification = { reason, kind, at };
  delete state.waits[id];
}

function disqualify(state, { playerId, reason }, { now }) {
  requireRule(isEligible(state, playerId) && !state.bracket?.matches.GF.result, 'Choose an eligible competitor before the tournament finishes.');
  removePlayer(state, playerId, decisionNote(reason), 'arbiter', now);
  progressBracket(state);
}

export function expireWaits(state, now) {
  const expired = Object.entries(state.waits).filter(([, deadline]) => deadline <= now);
  for (const [id, deadline] of expired) removePlayer(state, id, 'Absent after the ten-minute wait.', 'absence', deadline);
  if (expired.length) progressBracket(state);
  return expired.length > 0;
}

function recordScore(state, payload) {
  requireRule(!Object.hasOwn(state.waits, payload.playerId), 'Mark this competitor present before recording a score.');
  if (payload.type === 'qualifier') recordQualifierScore(state, payload);
  else if (payload.type === 'match') recordMatchScore(state, payload);
  else throw new ActionError('Choose a qualifying batch or bracket match.');
}

const formatScore = (score) => score.toLocaleString('en');

function setCue(state, { scene, group, batch, matchId, songIndex }) {
  const playerName = (id) => briefPlayer(state, id)?.name ?? 'Vacant';
  const songName = (id) => { const song = getSong(state, id); return `${song.title} · ${song.chart}`; };
  const desk = activeDesk(state);
  const matches = state.bracket ? Object.values(state.bracket.matches) : [];
  const match = matches.find(({ id }) => id === matchId);
  let live = { scene };
  switch (scene) {
    case 'standby':
      break;
    case 'qualifier':
    case 'match': {
      requireRule((scene === 'qualifier' && desk?.type === 'qualifier' && desk.group === group && desk.batch === batch) ||
        (scene === 'match' && desk?.type === 'match' && desk.matchId === matchId), 'Call the batch or match first.');
      requireRule(Number.isInteger(songIndex) && songIndex >= 0 && songIndex < 3 && desk.songs[songIndex] && desk.players.length,
        'Choose an available song and at least one competitor.');
      requireRule(scene !== 'match' || match.picks.every(Boolean), 'Record both picks before cueing the match.');
      live = { scene, title: desk.label, detail: songName(desk.songs[songIndex]),
        items: desk.players.map((id) => ({ title: playerName(id) })) };
      break;
    }
    case 'qualifier-results': {
      const round = ['A', 'B'].includes(group) && state.qualifier.rounds[group];
      requireRule(round?.qualified, 'Confirm qualification before putting the round results on air.');
      live = { scene, title: qualifierLabel(state, group), detail: 'Advanced to Double Elimination',
        items: round.qualified.filter((id) => isEligible(state, id)).map((id) => ({ title: playerName(id), detail: formatScore(songTotal(round.scores[id])) })) };
      break;
    }
    case 'selection': {
      requireRule(desk?.matchId === matchId && match?.candidates.length, 'Prepare the called match’s eight candidates first.');
      const bans = new Set(match.bans.filter(Boolean).map((id) => songKey(getSong(state, id))));
      live = { scene, title: 'Song selection', detail: desk.label, items: match.candidates.map((id) => ({ title: songName(id),
        detail: bans.has(songKey(getSong(state, id))) ? 'Banned' : match.picks.includes(id) ? 'Picked' : undefined })) };
      break;
    }
    case 'match-result': {
      requireRule(match?.result, 'Confirm this match before putting its result on air.');
      const winner = match.result.winnerId;
      const outcome = { bye: 'advances with a bye', forfeit: 'advances by walkover' }[match.result.kind] ?? 'wins';
      live = { scene, title: 'Match result', detail: winner ? `${playerName(winner)} ${outcome}` : 'Match vacant',
        items: match.players.filter(Boolean).map((id) => {
          const total = match.result.totals?.[match.players.indexOf(id)];
          return { title: playerName(id), detail: total === undefined ? undefined : formatScore(total) };
        }) };
      break;
    }
    case 'bracket': {
      requireRule(state.bracket, 'Seed the bracket first.');
      const ready = matches.filter((entry) => entry.players?.every((id) => isEligible(state, id)) && !entry.result).slice(0, 4);
      live = { scene, title: 'Double Elimination', detail: `${matches.filter((entry) => entry.result).length} of 14 matches resolved`,
        items: ready.map((entry) => ({ title: entry.players.map(playerName).join(' vs '), detail: entry.id })) };
      break;
    }
    case 'podium': {
      const places = podium(state);
      requireRule(places, 'Resolve the Grand Final before cueing the podium.');
      live = { scene, title: 'Final standings', items: places.map((id, index) => ({ title: playerName(id),
        detail: ['Champion', 'First Runner-up', 'Third place'][index] })) };
      break;
    }
    default: throw new ActionError('Choose a broadcast scene.');
  }
  state.live = live;
}

const hostActions = {
  'host-song': setHostSong, 'draw-candidates': drawCandidates, ban: setBan, pick: setPick,
  'final-candidates': setFinalCandidates, 'audience-picks': setAudiencePicks, 'reveal-host': revealHostSong
};
const scoreActions = { score: recordScore };
const controlActions = {
  ...hostActions, ...scoreActions, library: saveLibrary, 'qualifier-setup': saveQualifierSetup, 'draw-qualifiers': drawQualifiers,
  'call-qualifier': callQualifier, 'confirm-qualifier': confirmQualifier, seed: seedBracket, 'call-match': callMatch,
  'draw-vacancy': drawVacancy, 'confirm-match': confirmMatch, 'start-wait': startWait, 'mark-present': markPresent, disqualify, cue: setCue
};
const actions = { control: controlActions, host: hostActions, scorekeeper: scoreActions };

export function applyAction(state, role, action, { now = Date.now(), random = randomInt } = {}) {
  requireRule(action && typeof action.type === 'string', 'Choose a valid command.');
  const payload = action.payload ?? {};
  requireRule(typeof payload === 'object' && !Array.isArray(payload), 'Invalid command data.');
  if (!Object.hasOwn(actions, role) || !Object.hasOwn(actions[role], action.type)) {
    throw new ActionError('That command is unavailable for this role.', 403);
  }
  actions[role][action.type](state, payload, { now, random });
}

export function staffView(state, role) {
  if (role === 'scorekeeper') return { revision: state.revision, scoring: scoringDesk(state) };
  if (role === 'host') {
    const desk = state.desk;
    const selected = desk?.type === 'match' && state.bracket.matches[desk.matchId];
    let match = null;
    if (selected) {
      const { id, label, players, candidates, bans, picks, hostSong, hostRevealed, audienceMethod } = selected;
      match = { id, label, players: players.map((playerId) => briefPlayer(state, playerId)), candidates, bans, picks,
        hostSong, hostRevealed, audienceMethod };
    }
    return { revision: state.revision, library: state.library, match };
  }
  const qualifier = Object.fromEntries(['A', 'B'].map((group) => {
    const rows = rankings(state, group);
    return [group, { label: qualifierLabel(state, group), rows, ties: cutoffTies(rows) }];
  }));
  return { revision: state.revision, state, qualifier, scoring: scoringDesk(state), vacancies: vacancyFields(state), podium: podium(state) };
}
