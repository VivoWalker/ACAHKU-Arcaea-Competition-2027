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
  const total = typeof people === 'number' ? people : (people?.inPerson || 0);
  const denom = total || 1;
  const rows = ids.map(chartId => {
    const raw = counts.get(chartId);
    const inPerson = typeof raw === 'number' ? raw : (raw?.inPerson || 0);
    return { chartId, inPerson, score: 100 * inPerson / denom };
  }).sort((x, y) => y.inPerson - x.inPerson);
  let rank = 0, previous;
  for (const [i, row] of rows.entries()) {
    if (previous !== row.inPerson) rank = i + 1;
    previous = row.inPerson;
    row.rank = rank;
  }
  const slots = total === 0 ? [] : rows.slice(0, 2).map(r =>
    rows.filter(other => other.rank === r.rank).map(other => other.chartId));
  return { people: { inPerson: total }, rows, slots, tie: slots.find(group => group.length > 1) || [] };
}

// Only the polling worker keeps these normalized ballots in memory.
export function validBallots(round, responses) {
  const options = validateMapping(round.ids, round.mapping);
  const valid = new Map();
  for (const { responseId, choices, createTime, lastSubmittedTime } of responses) {
    const at = Date.parse(createTime ?? lastSubmittedTime);
    if (typeof responseId !== 'string' || !responseId || valid.has(responseId) ||
        !(at >= round.opensAt && at < round.closesAt)) continue;
    if (!Array.isArray(choices) || ![1, 2].includes(choices.length) ||
        new Set(choices).size !== choices.length || choices.some(c => !options.has(c))) continue;
    valid.set(responseId, { ids: choices.map(c => options.get(c)).sort(), at });
  }
  return valid;
}

export function tally(ids, ballots) {
  const counts = new Map(ids.map(id => [id, 0]));
  let inPerson = 0;
  for (const { ids: ballotIds } of ballots.values()) {
    inPerson++;
    for (const id of ballotIds) counts.set(id, counts.get(id) + 1);
  }
  return rankVotes(ids, counts, { inPerson });
}
