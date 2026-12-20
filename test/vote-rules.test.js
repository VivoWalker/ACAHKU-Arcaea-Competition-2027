import test from 'node:test';
import assert from 'node:assert/strict';
import { validBallots, tally, rankVotes, validateMapping } from '../lib/vote-rules.js';

const ids = [...'abcdefgh'];
const mapping = ids.map(chartId => ({ chartId, option: chartId.toUpperCase() }));
const round = { ids, mapping, opensAt: 1000, closesAt: 2000 };
const vote = (responseId, choices, at=1000, extra={}) =>
  ({ responseId, choices:[...choices], createTime:new Date(at).toISOString(), ...extra });
const count = (...votes) => tally(ids, validBallots(round, votes));
test('mapping rejects missing, repeated, obsolete ids and duplicate labels', () => {
  for (const m of [mapping.slice(1), ...[{chartId:'b'}, {chartId:'x'}, {option:'B'}].map(change =>
    [{...mapping[0], ...change}, ...mapping.slice(1)])]) assert.throws(() => validateMapping(ids,m));
});
test('100% in-person: one or two votes, no code check, dedupe and invalid answers excluded', () => {
  const r = count(
    vote('1','AB'),
    vote('1','AB'),
    vote('2','A',1000,{code:'ignored-code'}),
    ...['','AA','ABC','AZ'].map(c => vote('x'+c,c)),
  );
  assert.deepEqual(r.people,{inPerson:2});
  assert.deepEqual(r.rows.slice(0,2).map(row => ({chartId:row.chartId,inPerson:row.inPerson,score:row.score,rank:row.rank})),[
    {chartId:'a',inPerson:2,score:100,rank:1},
    {chartId:'b',inPerson:1,score:50,rank:2},
  ]);
  assert.equal('missing' in r,false);
  assert.equal('online' in r.rows[0],false);
});
test('first submission [open,close) including fallback', () => {
  const votes = [999,1000,1999,2000,2001].map(t => vote(String(t),'A',t));
  const late = {...votes[2],lastSubmittedTime:votes[4].createTime};
  assert.equal(count(...votes,late,{...late,responseId:'x',createTime:null,lastSubmittedTime:votes[1].createTime}).people.inPerson,3);
  assert.equal(count(late).people.inPerson,1);
});
test('exact integer ordering when rounded support percentages match', () => {
  const counts = new Map(ids.map((id,i)=>[id,i===0?1:i===1?2:0]));
  const r = rankVotes(ids,counts,{inPerson:20000});
  assert.equal(r.rows[0].score.toFixed(1),r.rows[1].score.toFixed(1));
  assert.deepEqual(r.slots,[['b'],['a']]);
  assert.deepEqual(r.tie,[]);
});
test('ties at first, second, multi-way, and below cutoff', () => {
  assert.deepEqual(count(vote('1','AB')).tie,['a','b']);
  assert.deepEqual(count(vote('1','AB'),vote('2','AC')).slots,[['a'],['b','c']]);
  assert.deepEqual(count(vote('1','AB'),vote('2','C')).tie,['a','b','c']);
  assert.deepEqual(count(vote('1','AB'),vote('2','A')).tie,[]);
});
test('zero ballots produce empty slots; single valid ballot scores 100%', () => {
  assert.deepEqual(count().slots,[]);
  assert.deepEqual(count().people,{inPerson:0});
  const single = count(vote('1','A'));
  assert.deepEqual(single.people,{inPerson:1});
  assert.equal(single.rows[0].score,100);
  assert.deepEqual(single.slots,[['a'],['b','c','d','e','f','g','h']]);
});
