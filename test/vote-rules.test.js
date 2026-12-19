import test from 'node:test';
import assert from 'node:assert/strict';
import { validBallots, tally, rankVotes, validateMapping } from '../lib/vote-rules.js';

const ids = [...'abcdefgh'];
const mapping = ids.map(chartId => ({ chartId, option: chartId.toUpperCase() }));
const round = { ids, mapping, opensAt: 1000, closesAt: 2000, inPerson:'i', online:'o' };
const vote = (responseId, choices, code='i', at=1000) =>
  ({ responseId, choices:[...choices], code, createTime:new Date(at).toISOString() });
const count = (...votes) => tally(ids, validBallots(round, votes));
test('mapping rejects missing, repeated, obsolete ids and duplicate labels', () => {
  for (const m of [mapping.slice(1), ...[{chartId:'b'}, {chartId:'x'}, {option:'B'}].map(change =>
    [{...mapping[0], ...change}, ...mapping.slice(1)])]) assert.throws(() => validateMapping(ids,m));
});
test('one or two votes, response dedupe, invalid answers excluded from denominator', () => {
  const r = count(vote('1','AB'),vote('1','AB'),vote('2','A','o'),vote('3','A','x'),
    ...['','AA','ABC','AZ'].map(c => vote('x'+c,c)));
  assert.deepEqual(r.people,{inPerson:1,online:1});
  assert.deepEqual(r.rows.slice(0,2).map(r => r.score),[100,75]);
});
test('first submission [open,close) including fallback', () => {
  const votes = [999,1000,1999,2000,2001].map(t => vote(String(t),'A','i',t));
  const late = {...votes[2],lastSubmittedTime:votes[4].createTime};
  assert.equal(count(...votes,late,{...late,responseId:'x',createTime:null,lastSubmittedTime:votes[1].createTime}).people.inPerson,3);
  assert.equal(count(late).people.inPerson,1);
});
test('exact weights and fractional near ties', () => {
  function rank(a,b,people) {
    return rankVotes(ids,new Map(ids.map((id,i)=>[id,{inPerson:a[i]||0,online:b[i]||0}])),people);
  }
  const row = rank([12],[40],{inPerson:20,online:100}).rows[0];
  assert.deepEqual([row.gold,row.blue,row.score],[45,10,55]);
  const r = rank([1,1],[0,1],{inPerson:7,online:10000});
  assert.equal(r.rows[0].score.toFixed(1),r.rows[1].score.toFixed(1));
  assert.deepEqual(r.slots,[['b'],['a']]);
  assert.deepEqual(rank([1,0],[0,3],{inPerson:7,online:7}).tie,['a','b']);
});
test('ties at first, second, multi-way, and below cutoff', () => {
  assert.deepEqual(count(vote('1','AB')).tie,['a','b']);
  assert.deepEqual(count(vote('1','AB'),vote('2','AC')).slots,[['a'],['b','c']]);
  assert.deepEqual(count(vote('1','AB'),vote('2','C')).tie,['a','b','c']);
  assert.deepEqual(count(vote('1','AB'),vote('2','A')).tie,[]);
});
test('no votes or one group never redistributes weights', () => {
  assert.deepEqual(count().slots,[]);
  assert.deepEqual(count(vote('1','A')).missing,['online']);
  assert.equal(count(vote('1','A','o')).rows[0].score,25);
});
