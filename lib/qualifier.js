import { randomUUID } from 'node:crypto';
import { decisionNote, getSong, isEligible, requireRule, scoreEntry, shuffle, songKey, songTotal } from './rules.js';

const roundState = () => ({ songs: [], batches: [], scores: {}, qualified: null });

export function createQualifier() {
  return { plan: null, rounds: { A: roundState(), B: roundState() } };
}

export function qualifierLabel(state, group) {
  if (state.qualifier.plan === 'B') return `Qualifier · Group ${group}`;
  return group === 'A' ? 'Qualifier · First round' : 'Qualifier · Revival round';
}

export function rankings(state, group) {
  const round = state.qualifier.rounds[group];
  const eligible = new Set(state.players.filter((player) => !player.disqualification).map(({ id }) => id));
  const rows = round.batches.flat().filter((id) => eligible.has(id))
    .map((id) => ({ id, total: songTotal(round.scores[id]) }));
  rows.sort((a, b) => (b.total ?? -1) - (a.total ?? -1));
  let previous;
  return rows.map((row, index) => {
    const rank = row.total === null ? null : row.total === previous?.total ? previous.rank : index + 1;
    previous = { ...row, rank };
    return previous;
  });
}

export function cutoffTies(rows) {
  return rows.filter((row, index) => row.rank !== null && row.rank <= 4 &&
    (row.total === rows[index - 1]?.total || row.total === rows[index + 1]?.total)).map(({ id }) => id);
}

function batches(ids) {
  const groups = [];
  for (let index = 0; index < ids.length; index += 4) groups.push(ids.slice(index, index + 4));
  return groups;
}

function firstIncomplete(state, round) {
  return round.batches.findIndex((batch) => batch.some((id) => isEligible(state, id) && songTotal(round.scores[id]) === null));
}

function openRound(state, group) {
  requireRule(state.qualifier.plan && !state.bracket && ['A', 'B'].includes(group), 'Choose a qualifying round.');
  if (state.qualifier.plan === 'A' && group === 'B') {
    requireRule(state.qualifier.rounds.A.qualified, 'Confirm the first round before opening the revival round.');
  }
  const round = state.qualifier.rounds[group];
  requireRule(!round.qualified, 'This qualifying round has been confirmed.');
  return round;
}

export function saveQualifierSetup(state, { names, songs }) {
  requireRule(!state.qualifier.plan, 'The roster and qualifying sets are locked after the draw.');
  requireRule(typeof names === 'string' && names.length <= 40_000, 'Enter one nickname per line.');
  const namesList = names.split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
  requireRule(namesList.length > 0 && namesList.every((name) => name.length <= 80), 'Enter at least one nickname, up to 80 characters per nickname.');
  requireRule(Array.isArray(songs) && songs.length === 6, 'Choose two qualifying sets of three songs.');
  const keys = songs.map((id) => songKey(getSong(state, id)));
  requireRule(new Set(keys).size === 6, 'The qualifying sets must contain six different songs.');
  state.players = namesList.map((name) => ({ id: randomUUID(), name }));
  state.qualifier.rounds.A.songs = songs.slice(0, 3);
  state.qualifier.rounds.B.songs = songs.slice(3);
}

export function drawQualifiers(state, _payload, { random }) {
  requireRule(!state.qualifier.plan && state.players.length && state.qualifier.rounds.B.songs.length === 3,
    'Save the roster and both song sets before drawing competitor numbers.');
  const plan = state.players.length > 20 ? 'B' : 'A';
  const players = shuffle(state.players, random);
  players.forEach((player, index) => {
    player.number = index + 1;
    if (plan === 'B') player.group = index % 2 === 0 ? 'A' : 'B';
  });
  state.players = players;
  state.qualifier.plan = plan;
  state.qualifier.rounds.A.batches = batches(players.filter((player) => plan === 'A' || player.group === 'A').map(({ id }) => id));
  if (plan === 'B') state.qualifier.rounds.B.batches = batches(players.filter((player) => player.group === 'B').map(({ id }) => id));
}

export function callQualifier(state, { group, batch }) {
  const round = openRound(state, group);
  requireRule(Number.isInteger(batch) && round.batches[batch], 'Choose a qualifier batch.');
  const next = firstIncomplete(state, round);
  requireRule(next === -1 || batch <= next, 'Finish earlier batches in this round or group first.');
  state.desk = { type: 'qualifier', group, batch };
}

export function recordQualifierScore(state, { group, batch, playerId, songIndex, entry }) {
  const round = openRound(state, group);
  requireRule(state.desk?.type === 'qualifier' && state.desk.group === group && state.desk.batch === batch &&
    round.batches[batch]?.includes(playerId) && isEligible(state, playerId), 'Call this eligible competitor’s batch before scoring.');
  requireRule(Number.isInteger(songIndex) && songIndex >= 0 && songIndex < 3, 'Choose one of the three qualifying songs.');
  const record = entry === null ? null : scoreEntry(getSong(state, round.songs[songIndex]), entry);
  (round.scores[playerId] ??= [null, null, null])[songIndex] = record;
}

export function confirmQualifier(state, { group, order = [], reason }, { now }) {
  const round = openRound(state, group);
  const rows = rankings(state, group);
  requireRule(rows.every((row) => row.total !== null), 'Record all three scores for every eligible competitor first.');
  const ties = cutoffTies(rows);
  requireRule(Array.isArray(order) && order.length === ties.length && new Set(order).size === order.length &&
    order.every((id) => ties.includes(id)), 'List every tied competitor affecting advancement or seed order in the ACA-approved order.');
  const note = ties.length || rows.length < 4 ? decisionNote(reason) : null;
  const pending = round.batches.flat().some((id) => state.waits[id]);
  requireRule(!pending, 'Resolve active no-show waits before confirming this round.');
  rows.sort((a, b) => b.total - a.total || order.indexOf(a.id) - order.indexOf(b.id));
  round.qualified = rows.slice(0, 4).map(({ id }) => id);
  while (round.qualified.length < 4) round.qualified.push(null);
  round.confirmation = { at: now, order, note };
  if (state.desk?.type === 'qualifier' && state.desk.group === group) state.desk = null;
  if (state.qualifier.plan === 'A' && group === 'A') {
    const revival = state.players.map(({ id }) => id).filter((id) => isEligible(state, id) && !round.qualified.includes(id));
    state.qualifier.rounds.B.batches = batches(revival);
  }
}

export function qualifierSeeds(state) {
  const { plan, rounds } = state.qualifier;
  requireRule(rounds.A.qualified && rounds.B.qualified, 'Confirm both qualifying rounds or groups before seeding.');
  const seeds = plan === 'A' ? [...rounds.A.qualified, ...rounds.B.qualified] :
    rounds.A.qualified.flatMap((id, index) => [id, rounds.B.qualified[index]]);
  return seeds.map((id) => isEligible(state, id) ? id : null);
}
