export function validateMapping(ids, mapping) {
  if (ids.length !== 8 || new Set(ids).size !== 8 || ids.some(id => typeof id !== 'string' || !id))
    throw Error('Draw eight distinct Grand Final charts first.');
  if (!Array.isArray(mapping) || mapping.length !== 8 ||
      mapping.some(m => typeof m?.option !== 'string' || !m.option.trim() || !ids.includes(m.chartId)) ||
      new Set(mapping.map(m => m.chartId)).size !== 8 ||
      new Set(mapping.map(m => m.option.trim())).size !== 8)
    throw Error('Map eight unique options exactly once to the current drawn pool.');
  return new Map(mapping.map(m => [m.option, m.chartId]));
}

export function rankVotes(ids, counts, people) {
  const a = BigInt(people.inPerson || 1), b = BigInt(people.online || 1);
  const rows = ids.map(chartId => {
    const { inPerson, online } = counts.get(chartId);
    const gold = 75 * inPerson / Number(a), blue = 25 * online / Number(b);
    return { chartId, inPerson, online, gold, blue, score: gold + blue,
      numerator: 75n * BigInt(inPerson) * b + 25n * BigInt(online) * a };
  }).sort((x,y) => x.numerator === y.numerator ? 0 : x.numerator > y.numerator ? -1 : 1);
  let rank = 0, previous;
  for (const [i,row] of rows.entries()) {
    if (previous !== row.numerator) rank = i + 1;
    previous = row.numerator;
    delete row.numerator;
    row.rank = rank;
  }
  const missing = ['inPerson','online'].filter(key => !people[key]);
  const slots = missing.length === 2 ? [] : rows.slice(0,2).map(r =>
    rows.filter(other => other.rank === r.rank).map(other => other.chartId));
  return { people, rows, missing, slots, tie: slots.find(group => group.length > 1) || [] };
}

// Only the polling worker keeps these normalized ballots in memory.
export function validBallots(round, responses) {
  const options = validateMapping(round.ids, round.mapping);
  const valid = new Map();
  for (const { responseId, code, choices, createTime, lastSubmittedTime } of responses) {
    const at = Date.parse(createTime ?? lastSubmittedTime);
    if (typeof responseId !== 'string' || !responseId || valid.has(responseId) ||
        !(at >= round.opensAt && at < round.closesAt)) continue;
    const group = code === round.inPerson ? 'inPerson' : code === round.online ? 'online' : null;
    if (!code || !group || !Array.isArray(choices) || ![1,2].includes(choices.length) ||
        new Set(choices).size !== choices.length || choices.some(c => !options.has(c))) continue;
    valid.set(responseId, { group, ids: choices.map(c => options.get(c)).sort(), at });
  }
  return valid;
}

export function tally(ids, ballots) {
  const counts = new Map(ids.map(id => [id, { inPerson: 0, online: 0 }]));
  const people = { inPerson: 0, online: 0 };
  for (const { group, ids } of ballots.values()) {
    people[group]++;
    for (const id of ids) counts.get(id)[group]++;
  }
  return rankVotes(ids, counts, people);
}
