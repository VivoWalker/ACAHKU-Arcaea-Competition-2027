import { applyAction, createState } from '../lib/tournament.js';

export const unchangedDraw = (max) => max - 1;
export function act(state, type, payload, role = 'control', now = 0) {
  applyAction(state, role, { type, payload }, { random: unchangedDraw, now });
}

export function qualifierEvent(count) {
  const state = createState();
  const qualify = Array.from({ length: 6 }, (_, index) => `Qualifier ${index + 1} | FTR 9 | 1000`);
  const pool = Array.from({ length: 10 }, (_, index) => `Pool ${index + 1} | FTR 10 | 1000 | DE`);
  act(state, 'library', { lines: [...qualify, ...pool, 'Sealed chart | BYD 11 | 1000', 'Final exclusive | ETR 10 | 1000'].join('\n') });
  const names = Array.from({ length: count }, (_, index) => `Player ${index + 1}`).join('\n');
  act(state, 'qualifier-setup', { names, songs: state.library.slice(0, 6).map(({ id }) => id) });
  act(state, 'draw-qualifiers');
  return state;
}

export function qualifyGroup(state, group, scoreFor = (player, songIndex) => 9_000_000 - player.number * 1000 - songIndex) {
  const round = state.qualifier.rounds[group];
  for (const [batch, ids] of round.batches.entries()) {
    act(state, 'call-qualifier', { group, batch });
    for (const id of ids) {
      const player = state.players.find((entry) => entry.id === id);
      if (player.disqualification) continue;
      for (let songIndex = 0; songIndex < 3; songIndex++) {
        act(state, 'score', { type: 'qualifier', group, batch, playerId: id, songIndex,
          entry: { displayed: scoreFor(player, songIndex) } }, 'scorekeeper');
      }
    }
  }
}

export function seededEvent(count = 8) {
  const state = qualifierEvent(count);
  qualifyGroup(state, 'A');
  act(state, 'confirm-qualifier', { group: 'A' });
  qualifyGroup(state, 'B');
  act(state, 'confirm-qualifier', { group: 'B' });
  act(state, 'seed');
  return state;
}

export function regularSelection(state, matchId) {
  act(state, 'call-match', { matchId });
  const hostSong = state.library.find((entry) => entry.title === 'Sealed chart').id;
  act(state, 'host-song', { matchId, songId: hostSong }, 'host');
  act(state, 'draw-candidates', { matchId }, 'host');
  const match = state.bracket.matches[matchId];
  act(state, 'ban', { matchId, side: 0, songId: match.candidates[0] }, 'host');
  act(state, 'ban', { matchId, side: 1, songId: '' }, 'host');
  act(state, 'pick', { matchId, side: 0, songId: match.candidates[1] }, 'host');
  act(state, 'pick', { matchId, side: 1, songId: match.candidates[2] }, 'host');
  act(state, 'reveal-host', { matchId }, 'host');
}

export function scoreMatch(state, matchId, playerNumber) {
  for (const playerId of state.bracket.matches[matchId].players) {
    const player = state.players.find(({ id }) => id === playerId);
    for (let songIndex = 0; songIndex < 3; songIndex++) {
      act(state, 'score', { type: 'match', matchId, playerId, songIndex,
        entry: { displayed: player.number === playerNumber ? 10_000_000 : 9_000_000 } }, 'scorekeeper');
    }
  }
}

export function finishRegular(state, matchId, winnerNumber) {
  regularSelection(state, matchId);
  scoreMatch(state, matchId, winnerNumber);
  act(state, 'confirm-match', { matchId });
}
