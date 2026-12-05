import { randomInt, randomUUID } from 'node:crypto';

export class ActionError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.status = status;
  }
}

export function requireRule(condition, message) {
  if (!condition) throw new ActionError(message);
}

export function shuffle(values, random = randomInt) {
  const drawn = [...values];
  for (let index = drawn.length - 1; index > 0; index--) {
    const other = random(index + 1);
    [drawn[index], drawn[other]] = [drawn[other], drawn[index]];
  }
  return drawn;
}

export const songKey = (song) => song.title.normalize('NFKC').toLowerCase();
const chartKey = (song) => JSON.stringify([songKey(song), song.chart.normalize('NFKC').toLowerCase()]);

export function getSong(state, id) {
  const song = state.library.find((entry) => entry.id === id);
  requireRule(song, 'Choose a song from the library.');
  return song;
}

export function isEligible(state, id) {
  return Boolean(id && state.players.some((player) => player.id === id && !player.disqualification));
}

export function decisionNote(value) {
  requireRule(typeof value === 'string' && value.trim() && value.length <= 500, 'Record the ACA decision or arbiter reason (up to 500 characters).');
  return value.trim();
}

const isCount = (number) => Number.isSafeInteger(number) && number >= 0;

export function scoreEntry(song, input) {
  requireRule(input && typeof input === 'object' && !Array.isArray(input), 'Enter a displayed score or all three judgement counts.');
  const { displayed, pure, far, shiny } = input;
  requireRule(displayed === undefined || (isCount(displayed) && displayed <= 10_000_000 + (song.notes ?? 1_000_000)),
    'Enter a valid whole-number game score.');
  const hasJudgements = [pure, far, shiny].some((count) => count !== undefined);
  const result = {};
  if (hasJudgements) {
    requireRule(song.notes && [pure, far, shiny].every(isCount) && pure + far <= song.notes && shiny <= pure,
      'Judgements require the chart note count, PURE, FAR and shiny PURE. Shiny PURE is included in PURE.');
    const calculated = Number((2n * BigInt(pure) + BigInt(far)) * 5_000_000n / BigInt(song.notes)) + shiny;
    Object.assign(result, { pure, far, shiny, calculated });
  }
  requireRule(displayed !== undefined || hasJudgements, 'Enter a displayed score or all three judgement counts.');
  if (displayed !== undefined) result.displayed = displayed;
  result.score = displayed ?? result.calculated;
  return result;
}

export function songTotal(entries) {
  if (!entries || entries.length !== 3 || entries.some((entry) => !entry)) return null;
  return entries.reduce((sum, entry) => sum + entry.score, 0);
}

export function saveLibrary(state, { lines }) {
  requireRule(typeof lines === 'string' && lines.length <= 150_000, 'Enter the song library as one chart per line.');
  const existing = new Map(state.library.map((song) => [chartKey(song), song]));
  const seen = new Set();
  const library = [];
  for (const [index, line] of lines.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const [title, chart, count = '', pool = '', ...extra] = line.split('|').map((part) => part.trim());
    const notes = count ? Number(count) : null;
    requireRule(title && title.length <= 120 && chart && chart.length <= 32 && !extra.length &&
      (!count || (/^\d+$/.test(count) && isCount(notes) && notes > 0 && notes <= 1_000_000)) && ['', 'DE'].includes(pool),
    `Check library line ${index + 1}. Use Title | Chart | Notes | DE, with Notes and DE optional.`);
    const song = { title, chart, notes, pool: pool === 'DE' };
    const key = chartKey(song);
    requireRule(!seen.has(key), `Library line ${index + 1} repeats a chart.`);
    seen.add(key);
    library.push({ id: existing.get(key)?.id ?? randomUUID(), ...song });
  }
  const usedIds = new Set(Object.values(state.qualifier.rounds).flatMap((round) => round.songs));
  const matches = Object.values(state.bracket?.matches ?? {});
  for (const match of matches) {
    for (const id of [...match.candidates, ...match.bans, ...match.picks, match.hostSong]) {
      if (id) usedIds.add(id);
    }
  }
  const byId = new Map(library.map((song) => [song.id, song]));
  const scoredIds = new Set();
  for (const round of Object.values(state.qualifier.rounds)) {
    for (const scores of Object.values(round.scores)) {
      scores.forEach((score, index) => { if (score) scoredIds.add(round.songs[index]); });
    }
  }
  for (const match of matches) {
    for (const scores of Object.values(match.scores)) {
      scores.forEach((score, index) => { if (score) scoredIds.add((index === 2 ? match.hostSong : match.picks[index])); });
    }
  }
  for (const id of usedIds) {
    const oldSong = getSong(state, id);
    const newSong = byId.get(id);
    requireRule(newSong && (!scoredIds.has(id) || oldSong.notes === newSong.notes),
      `Keep the configured chart ${oldSong.title} (${oldSong.chart}) and its note count once scored.`);
  }
  state.library = library;
}
