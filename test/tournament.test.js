import assert from 'node:assert/strict';
import test from 'node:test';
import { podium, vacancyFields } from '../lib/bracket.js';
import { rankings } from '../lib/qualifier.js';
import { scoreEntry } from '../lib/rules.js';
import { expireWaits, WAIT_MS } from '../lib/tournament.js';
import { act, finishRegular, qualifierEvent, qualifyGroup, regularSelection, scoreMatch, seededEvent } from './fixtures.js';

test('score uses the Arcaea formula, validates judgements, and keeps the displayed result authoritative', () => {
  const song = { notes: 1003 };
  assert.deepEqual(scoreEntry(song, { pure: 997, far: 3, shiny: 987 }),
    { pure: 997, far: 3, shiny: 987, calculated: 9_956_121, score: 9_956_121 });
  assert.equal(scoreEntry(song, { displayed: 675, pure: 500, far: 1, shiny: 400 }).score, 675);
  assert.equal(scoreEntry(song, { displayed: 0 }).score, 0);
  assert.equal(scoreEntry(song, { pure: 1003, far: 0, shiny: 1003 }).score, 10_001_003);
  assert.throws(() => scoreEntry(song, { pure: 1020, far: 0, shiny: 10 }), /Judgements/);
  assert.throws(() => scoreEntry(song, { displayed: 5.5 }), /whole-number/);
  assert.throws(() => scoreEntry(song, {}), /displayed score/);
});

test('Plan A advances four per independent round in drawn batches of up to four', () => {
  const state = qualifierEvent(20);
  const { A, B } = state.qualifier.rounds;
  assert.equal(state.qualifier.plan, 'A');
  assert.deepEqual(A.batches.map((batch) => batch.length), [4, 4, 4, 4, 4]);
  assert.throws(() => act(state, 'call-qualifier', { group: 'A', batch: 1 }), /Finish earlier batches/);
  assert.throws(() => act(state, 'call-qualifier', { group: 'B', batch: 0 }), /Confirm the first round/);
  assert.throws(() => act(state, 'confirm-qualifier', { group: 'A' }), /all three scores/);
  qualifyGroup(state, 'A');
  act(state, 'confirm-qualifier', { group: 'A' });
  assert.deepEqual(A.qualified, state.players.slice(0, 4).map(({ id }) => id));
  assert.deepEqual(B.batches.flat(), state.players.slice(4).map(({ id }) => id));
  assert.deepEqual(B.scores, {});
  qualifyGroup(state, 'B', (player) => player.number * 100);
  act(state, 'confirm-qualifier', { group: 'B' });
  act(state, 'seed');
  assert.deepEqual(state.bracket.seeds, [1, 2, 3, 4, 20, 19, 18, 17].map((n) => state.players[n - 1].id));
});

test('Plan B uses a random order for balanced groups and interleaves the separately ranked qualifiers', () => {
  const state = qualifierEvent(21);
  assert.equal(state.qualifier.plan, 'B');
  const numbering = new Map(state.players.map(({ id, number }) => [id, number]));
  const { A, B } = state.qualifier.rounds;
  assert.deepEqual(A.batches.map((batch) => batch.length), [4, 4, 3]);
  assert.deepEqual(B.batches.map((batch) => batch.length), [4, 4, 2]);
  assert.ok(A.batches.flat().every((id) => numbering.get(id) % 2 === 1));
  assert.ok(B.batches.flat().every((id) => numbering.get(id) % 2 === 0));
  qualifyGroup(state, 'A', (player) => 100 - player.number);
  qualifyGroup(state, 'B', (player) => 10_000_000 - player.number);
  act(state, 'confirm-qualifier', { group: 'B' });
  act(state, 'confirm-qualifier', { group: 'A' });
  act(state, 'seed');
  assert.deepEqual(state.bracket.seeds.map((id) => numbering.get(id)), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(['W1', 'W2', 'W3', 'W4'].map((id) => state.bracket.matches[id].players.map((p) => numbering.get(p))),
    [[1, 8], [2, 7], [3, 6], [4, 5]]);
});

test('a qualifier tie affecting a seed slot requires an ACA decision and blank scores cannot qualify', () => {
  const state = qualifierEvent(5);
  qualifyGroup(state, 'A', (player) => player.number >= 4 ? 0 : 2000 - player.number);
  assert.deepEqual(rankings(state, 'A').map(({ rank }) => rank), [1, 2, 3, 4, 4]);
  assert.throws(() => act(state, 'confirm-qualifier', { group: 'A' }), /ACA-approved order/);
  const order = state.players.slice(3).map(({ id }) => id).reverse();
  assert.throws(() => act(state, 'confirm-qualifier', { group: 'A', order }), /Record the ACA decision/);
  act(state, 'confirm-qualifier', { group: 'A', order, reason: 'ACA resolved the tied fourth place.' });
  assert.equal(state.qualifier.rounds.A.qualified[3], order[0]);
  qualifyGroup(state, 'B');
  assert.throws(() => act(state, 'confirm-qualifier', { group: 'B' }), /Record the ACA decision/);
  act(state, 'confirm-qualifier', { group: 'B', reason: 'ACA approved three vacant slots.' });
  assert.deepEqual(state.qualifier.rounds.B.qualified, [order[1], null, null, null]);
});

test('all fourteen matches route winners, losers and upsets into a single decisive Grand Final', () => {
  const state = seededEvent();
  const matches = state.bracket.matches;
  const pair = (id) => matches[id].players?.map((player) => state.bracket.seeds.indexOf(player) + 1);
  assert.equal(Object.keys(matches).length, 14);
  finishRegular(state, 'W1', 8);
  finishRegular(state, 'W2', 2);
  finishRegular(state, 'W3', 6);
  assert.equal(matches.W5.players, null);
  finishRegular(state, 'W4', 5);
  assert.deepEqual(['W5', 'W6', 'L1', 'L2'].map(pair), [[2, 8], [5, 6], [1, 7], [3, 4]]);
  finishRegular(state, 'W5', 8);
  finishRegular(state, 'W6', 5);
  finishRegular(state, 'L1', 1);
  finishRegular(state, 'L2', 4);
  assert.deepEqual(['WF', 'L3', 'L4'].map(pair), [[5, 8], [1, 6], [2, 4]]);
  finishRegular(state, 'WF', 5);
  finishRegular(state, 'L3', 6);
  finishRegular(state, 'L4', 4);
  assert.deepEqual(pair('L5'), [4, 6]);
  finishRegular(state, 'L5', 4);
  assert.deepEqual(pair('LF'), [4, 8]);
  finishRegular(state, 'LF', 8);
  assert.deepEqual(pair('GF'), [5, 8]);
  const matchId = 'GF';
  const songs = state.library.slice(-8).map(({ id }) => id);
  act(state, 'call-match', { matchId });
  assert.throws(() => act(state, 'draw-candidates', { matchId }, 'host'), /regular match draw/);
  act(state, 'final-candidates', { matchId, songs }, 'host');
  act(state, 'audience-picks', { matchId, songs: songs.slice(-2), method: 'mc' }, 'host');
  act(state, 'host-song', { matchId, songId: songs[0] }, 'host');
  act(state, 'reveal-host', { matchId }, 'host');
  scoreMatch(state, matchId, 8);
  act(state, 'confirm-match', { matchId });
  assert.deepEqual(podium(state), [8, 5, 4].map((seed) => state.bracket.seeds[seed - 1]));
  assert.equal(Object.values(matches).filter((match) => match.result).length, 14);
  assert.equal(Object.values(matches).filter((match) => match.result.loserId === state.bracket.seeds[4]).length, 1);
  assert.throws(() => act(state, 'call-match', { matchId }), /ready match/);
});

test('no-show expiry removes a competitor, advances their opponent and leaves a four-person vacancy to a draw', () => {
  const state = seededEvent();
  const [seed1, seed2, seed3, seed4, , , , seed8] = state.bracket.seeds;
  act(state, 'call-match', { matchId: 'W1' });
  act(state, 'start-wait', { playerId: seed8 });
  assert.equal(expireWaits(state, WAIT_MS - 1), false);
  assert.equal(expireWaits(state, WAIT_MS), true);
  assert.deepEqual(state.bracket.matches.W1.result, { kind: 'forfeit', winnerId: seed1, loserId: null });
  finishRegular(state, 'W2', 2);
  finishRegular(state, 'W3', 3);
  finishRegular(state, 'W4', 4);
  assert.deepEqual(vacancyFields(state).map(({ id }) => id), ['R2-LB']);
  act(state, 'disqualify', { playerId: seed2, reason: 'Arbiter ruling' });
  assert.deepEqual(vacancyFields(state).map(({ id }) => id), ['R2-WB', 'R2-LB']);
  act(state, 'draw-vacancy', { fieldId: 'R2-WB' });
  assert.deepEqual(state.bracket.draws['R2-WB'].byes, [seed1]);
  assert.equal(state.bracket.matches.W5.result.winnerId, seed1);
  assert.deepEqual(state.bracket.matches.W6.players, [seed3, seed4]);
  act(state, 'call-match', { matchId: 'W6' });
  act(state, 'disqualify', { playerId: seed3, reason: 'Arbiter ruling' });
  assert.equal(state.bracket.matches.W6.result.winnerId, seed4);
  assert.equal(state.bracket.matches.W6.result.loserId, null);
  assert.deepEqual(vacancyFields(state).map(({ id }) => id), ['R2-LB']);
});

test('an equal three-song match total stays unresolved until ACA records its decision', () => {
  const state = seededEvent();
  const matchId = 'W1';
  const match = state.bracket.matches[matchId];
  regularSelection(state, matchId);
  scoreMatch(state, matchId, 0);
  assert.throws(() => act(state, 'confirm-match', { matchId }), /tied total/);
  const [loserId, winnerId] = match.players;
  assert.throws(() => act(state, 'confirm-match', { matchId, winnerId }), /Record the ACA decision/);
  assert.equal(match.result, null);
  act(state, 'confirm-match', { matchId, winnerId, reason: 'ACA decided the tied result.' });
  assert.equal(match.result.kind, 'decision');
  assert.equal(match.result.loserId, loserId);
  assert.equal(match.result.winnerId, winnerId);
  assert.deepEqual(match.result.totals, [27_000_000, 27_000_000]);
});

test('a qualifier no-show is excluded without invented scores and a timely arrival cancels expiry', () => {
  const state = qualifierEvent(8);
  const [absent, arrived] = state.players;
  act(state, 'call-qualifier', { group: 'A', batch: 0 });
  act(state, 'start-wait', { playerId: absent.id });
  act(state, 'start-wait', { playerId: arrived.id });
  act(state, 'mark-present', { playerId: arrived.id }, 'control', WAIT_MS - 1);
  expireWaits(state, WAIT_MS);
  assert.equal(absent.disqualification.kind, 'absence');
  assert.equal(arrived.disqualification, undefined);
  qualifyGroup(state, 'A');
  act(state, 'confirm-qualifier', { group: 'A' });
  assert.equal(state.qualifier.rounds.A.scores[absent.id], undefined);
  assert.ok(!state.qualifier.rounds.A.qualified.includes(absent.id));
  assert.ok(!state.qualifier.rounds.B.batches.flat().includes(absent.id));
});

test('staggered absences do not award a walkover while the opponent is still within their wait', () => {
  const state = seededEvent();
  const matchId = 'W1';
  const match = state.bracket.matches[matchId];
  const [first, second] = match.players;
  act(state, 'call-match', { matchId });
  act(state, 'start-wait', { playerId: first });
  act(state, 'start-wait', { playerId: second }, 'control', 100);
  expireWaits(state, WAIT_MS);
  assert.equal(match.result, null);
  assert.throws(() => act(state, 'call-match', { matchId }), /ready match/);
  const bothAbsent = structuredClone(state);
  expireWaits(bothAbsent, WAIT_MS + 100);
  assert.deepEqual(bothAbsent.bracket.matches.W1.result, { kind: 'void', winnerId: null, loserId: null });
  act(state, 'mark-present', { playerId: second }, 'control', WAIT_MS + 50);
  assert.deepEqual(match.result, { kind: 'forfeit', winnerId: second, loserId: null });
});
