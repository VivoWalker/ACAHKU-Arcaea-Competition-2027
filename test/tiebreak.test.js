import { validateImport } from '../lib/recovery.js';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildOperatorState, buildPublicState, rankQualifierRound } from '../lib/tournament-engine.js';

function fixture(count = 10) {
  let s = applyAction(createDefaultArcaeaState(), {
    type: 'replace-roster', names: Array.from({ length: count }, (_, i) => 'Player ' + (i + 1)),
  });
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  s.stage = 'qualifier';
  s.scene = 'qualifier-standings';
  const round = count > 20 ? 'groupA' : 'stage1';
  s.qualifier.activeRound = round;
  const players = s.qualifier.players.filter(p => round === 'stage1' || p.group === 'A');
  players.forEach((p, i) => { p.scores[round] = Array(3).fill(i < 2 ? 9800000 : i < 5 ? 9700000 : 9500000); });
  return s;
}

function add(s) {
  const round = s.qualifier.activeRound;
  const playerIds = rankQualifierRound(s, round).tiedPlayerIds;
  return applyAction(s, { type: 'add-qualifier-tiebreak', auto: true, round, playerIds });
}

function finish(s, values) {
  const tb = s.qualifier.tiebreaks.at(-1);
  const scores = Object.fromEntries(tb.playerIds.map((id, i) => [id, values[i]]));
  return applyAction(s, { type: 'record-qualifier-tiebreak-score', tiebreakId: tb.id, scores, confirmed: true });
}

for (const count of [10, 24]) {
  test('only the remaining cutoff tie plays again, roster ' + count, () => {
    let s = add(fixture(count));
    const tb = s.qualifier.tiebreaks[0];
    const [a, b, c] = tb.playerIds;
    assert.equal(tb.songId, 'tb-sacrosanct');
    assert.throws(() => applyAction(s, { type: 'record-qualifier-score', round: tb.round, slot: 0, playerId: a, score: 10 }), /locked/);
    const stale = structuredClone(s);
    stale.qualifier.players.find(p => p.id === a).scores[tb.round][0]++;
    assert.throws(() => finish(stale, [1, 2, 3]), /tie changed/);
    s = add(finish(s, [9900000, 9500000, 9500000]));
    assert.deepEqual(s.qualifier.tiebreaks[1].playerIds, [b, c]);
    assert.equal(s.qualifier.tiebreaks[1].songId, 'de-68');
    const final = rankQualifierRound(finish(s, [9700000, 9600000]), tb.round);
    assert.deepEqual(final.rows.slice(2, 5).map(r => r.playerId), [a, b, c]);
    assert.deepEqual(final.rows.slice(2, 5).map(r => r.advances), [true, true, false]);
  });
}

test('global schedule crosses rounds, excludes reserved and played songs and removes random picks from DE draws', () => {
  let s = finish(add(fixture()), [9900000, 9800000, 9700000]);
  const m = s.tournament.matches[0];
  m.players = s.qualifier.players.slice(0, 2).map(p => p.id);
  m.scores = [[1, 2, 3], [3, 2, 1]];
  m.songs = ['de-1', 'de-2', m.songSelection.hostPick];
  const draw = { type: 'add-match-tiebreak', auto: true, matchId: m.id };
  s = applyAction(s, draw);
  const second = s.tournament.matches[0].tiebreaks[0];
  assert.equal(second.songId, 'de-68');
  s = applyAction(s, { type: 'record-match-tiebreak-score', matchId: m.id,
    tiebreakId: second.id, entries: [{ score: 100 }, { score: 100 }], confirmed: true });
  assert.throws(() => applyAction(s, { ...draw, songId: 'de-1' }), /scheduled/);
  const exhausted = structuredClone(s);
  exhausted.library.filter(x => x.pool === 'de-pool').forEach(x => { x.eligible = false; });
  assert.throws(() => applyAction(exhausted, draw), /No eligible/);
  s = applyAction(s, draw);
  const third = s.tournament.matches[0].tiebreaks[1];
  const song = s.library.find(x => x.id === third.songId);
  assert.equal(third.number, 3);
  assert.equal(song.pool, 'de-pool');
  assert.ok(!s.library.some(x => x.title === song.title &&
    (['gf-pool', 'host'].includes(x.pool) || m.songs.includes(x.id))));
  assert.throws(() => applyAction(s, { type: 'cancel-tiebreak', tieId: third.id }));
  for (let i = 0; i < 12; i++) {
    const next = applyAction(s, { type: 'draw-match-pool', matchId: s.tournament.matches[1].id, seed: String(i) });
    const ids = next.tournament.matches[1].songSelection.drawnPool;
    assert.ok(!ids.includes(third.songId) && !ids.includes('de-68'));
  }
});

test('tiebreak uses correct camera roster and rejects premature result cues', () => {
  let s = fixture();
  s.qualifier.players[5].scores.stage1.fill(9700000);
  s = add(s);
  const tb = s.qualifier.tiebreaks[0];
  const cue = (scene, tieGroup = 0) => applyAction(s, { type: 'take-cue', scene, tieId: tb.id, tieGroup });
  assert.throws(() => cue('qualifier-result'), /Confirm/);
  for (const i of [0, 1]) {
    const view = buildOperatorState(cue('qualifier-match', i));
    assert.deepEqual(view.captureStatus.slots.map(slot => slot.playerId), tb.playerIds.slice(i*2, i*2+2));
  }
  s = applyAction(s, { type: 'cancel-tiebreak', tieId: tb.id });
  assert.equal(add(s).qualifier.tiebreaks[0].songId, tb.songId);
});

test('Next follows the playoff until explicit result cue, including after reload and another exact tie', () => {
  const step = vm.runInNewContext(readFileSync(new URL('../public/control/workflow.js', import.meta.url), 'utf8') + '\nproductionStep');
  let s = fixture();
  const next = () => step(buildOperatorState(s));
  const advance = scene => {
    const cue = next();
    assert.equal(cue.scene, scene);
    s = applyAction(s, { type: 'take-cue', ...cue });
  };
  assert.ok(next().addTie);
  s = add(s);
  advance('qualifier-tiebreak-announcement');
  advance('qualifier-waiting');
  advance('qualifier-match');
  s = JSON.parse(JSON.stringify(s));
  advance('qualifier-processing');
  assert.ok(next().scores);
  const tb = s.qualifier.tiebreaks[0];
  const scores = Object.fromEntries(tb.playerIds.map(id => [id, 9700000]));
  const submit = { type: 'record-qualifier-tiebreak-score', tiebreakId: tb.id };
  s = applyAction(s, { ...submit, scores });
  assert.ok(next().confirmTie);
  assert.throws(() => applyAction(s, { type: 'cancel-tiebreak', tieId: tb.id }), /unscored/);
  s = applyAction(s, { ...submit, confirmed: true });
  assert.equal(s.scene, 'qualifier-processing');
  assert.throws(() => applyAction(s, { ...submit, confirmed: true }), /already/);
  advance('qualifier-result');
  advance('qualifier-standings');
  assert.ok(next().addTie);
  s = add(s);
  assert.equal(s.qualifier.tiebreaks.at(-1).songId, 'de-68');
  advance('qualifier-tiebreak-announcement');
});

test('qualifier playoff retains individual and bulk judgements through save, correction and import', () => {
  let s = add(fixture());
  const tb = s.qualifier.tiebreaks[0];
  const [a,b,c] = tb.playerIds;
  const action = { type: 'record-qualifier-tiebreak-score', tiebreakId: tb.id };
  const details = { pure: 1860, shinyPure: 1500, far: 20, lost: 8 };
  s = applyAction(s, { ...action, playerId: a, ...details });
  s = applyAction(s, { ...action, scores: { [b]: details, [c]: 9200000 } });
  s = validateImport(JSON.parse(JSON.stringify(s)));
  const saved = buildPublicState(s).qualifier.tiebreaks[0];
  for (const id of [a,b]) {
    assert.equal(saved.judgements[id].score, saved.scores[id]);
    for (const [key,value] of Object.entries(details)) assert.equal(saved.judgements[id][key], value);
  }
  assert.equal(saved.judgements[c].judgementsRecorded, false);
  s = applyAction(s, { ...action, playerId: b, score: 9400000 });
  assert.equal(s.qualifier.tiebreaks[0].judgements[b].judgementsRecorded, false);
  delete s.qualifier.tiebreaks[0].judgements;
  const old = validateImport(s);
  assert.equal(old.qualifier.tiebreaks[0].scores[c], 9200000);
  assert.equal(old.qualifier.tiebreaks[0].judgements, undefined);
});

test('10-player playoff shows the full roster on Host and server-timed pages on Program', () => {
  let s = fixture(12);
  for (const p of s.qualifier.players.slice(2)) p.scores.stage1.fill(9700000);
  s = add(s);
  const tb = s.qualifier.tiebreaks[0];
  const scores = tb.playerIds.map((_,i) => 9600000 - i);
  s = finish(s, scores);
  s = applyAction(s, { type:'take-cue', scene:'qualifier-result', tieId:tb.id, tieGroup:3 });
  const state = buildPublicState(s);
  const tie = state.derived.tie;
  const read = file => readFileSync(new URL('../public/' + file, import.meta.url),'utf8');
  const host = read('host/host.js');
  const playerById = id => state.qualifier.players.find(p => p.id === id);
  const batch = vm.runInNewContext(host.slice(host.indexOf('function batch('), host.indexOf('function qualifierSummary(')) + 'batch', {
    state, playerById, trackCard:()=>'', esc:String, scoreText:String,
  });
  const html = batch('stage1', null, tie);
  for (const score of scores) assert.ok(html.includes(String(score)));

  const overlay = read('overlay/overlay-app.js');
  let elapsed = 0;
  const board = vm.runInNewContext(overlay.slice(overlay.indexOf('const tiePageMs'), overlay.indexOf('function sceneHtml(')) + 'tieBoard', {
    resultElapsed:()=>elapsed, setTimeout:()=>{}, paint:()=>{}, player:(_,id)=>playerById(id),
    rounds:{stage1:'Stage 1'}, chart:()=>({}), art:()=>'', matchLevel:()=>'', top:(_,section,detail)=>detail,
    title:String, esc:String, checkIn:p=>p.checkInNo, resultDetails:n=>'score=' + n,
  });
  for (const page of [0,1,2,3]) {
    elapsed = page * 8000;
    const display = board(state, tie, true, true);
    const start = page % 3 * 4;
    assert.ok(display.includes((page % 3 + 1) + '/3'));
    assert.deepEqual([...display.matchAll(/score=(\d+)/g)].map(m => Number(m[1])), scores.slice(start, start + 4));
  }
});
