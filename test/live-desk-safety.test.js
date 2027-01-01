import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { applyAction } from '../lib/tournament-engine.js';
import { createDefaultArcaeaState, createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';

test('score edits and clears check the original entry without blocking independent competitors', () => {
  const roster = applyAction(createDefaultArcaeaState(), { type:'replace-roster', names:['One','Two','Three'] });
  const state = applyAction(roster, { type:'draw-qualifier-order', useNumbers:true });
  const [a,b] = state.qualifier.players;
  const score = { type:'record-qualifier-score', playerId:a.id, slot:0, score:0,
    expectedEntry:[null,null,state.library.find(s => s.id === state.qualifier.stage1Songs[0]).totalNotes] };
  const saved = applyAction(state, score);
  const other = applyAction(saved, {...score, playerId:b.id, score:9999999});
  assert.throws(() => applyAction(other, {...score,score:2}), /scorecard changed/i);
  assert.throws(() => applyAction(other, {...score,clear:true}), /scorecard changed/i);
  const current = other.qualifier.players[0];
  const expectedEntry = [0, current.judgements.stage1[0], score.expectedEntry[2]];
  assert.equal(applyAction(other,{...score,clear:true,expectedEntry}).qualifier.players[0].scores.stage1[0], null);
});

test('a stale match or tiebreak form cannot overwrite another desk', () => {
  const state = createRehearsalDemoState();
  const match = state.tournament.matches[0];
  match.scores = [[1,2,3],[3,2,1]];
  const stale = {slot:0, playerIndex:0, score:8, expectedEntry:[null,null,1]};
  assert.throws(() => applyAction(state, {type:'record-match-score', ...stale}), /scorecard changed/i);
  const tie = applyAction(state, {type:'add-match-tiebreak', songId:'tb-sacrosanct'});
  assert.throws(() => applyAction(tie, {type:'record-match-tiebreak-score', ...stale}), /scorecard changed/i);
});

test('staff desks freeze commands while offline and detect server rollback on reconnect', async () => {
  let es, reloads = 0;
  class EventSource {
    constructor() { this.readyState = 0; es = this; }
    addEventListener(type, cb) { this[type] = cb; }
    close() {}
  }
  const window = { addEventListener() {}, location:{reload() {reloads++;}} };
  const status = {classList:{add(){}, remove(){}}};
  const snapshot = revision => ({revision,event:{title:'Test'}});
  const fetch = async () => ({ok:true,json:async () => snapshot(10)});
  vm.runInNewContext(readFileSync(new URL('../public/js/staff-session.js', import.meta.url), 'utf8'), {
    window, document:{querySelector:()=>null}, EventSource, fetch, AbortSignal, setTimeout, clearTimeout
  });
  window.StudioStaff.connect('control',status,'Connected',()=>{});
  await new Promise(resolve => setImmediate(resolve));
  es.state({data:JSON.stringify(snapshot(10))});
  assert.equal(status.textContent,'Connected');
  es.onerror();
  await assert.rejects(window.StudioStaff.post('control','take-cue',{}), /reconnect/i);
  es.open();
  es.state({data:JSON.stringify(snapshot(6))});
  assert.equal(reloads,1);
  assert.notEqual(status.textContent,'Connected');
});

test('OBS 30.2 browser source does not need relational selectors to fit overlay labels', () => {
  const overlay = readFileSync(new URL('../public/overlay/overlay-app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../public/overlay/overlay-scenes.css', import.meta.url), 'utf8');
  assert.doesNotMatch(overlay, /:has\(/);
  assert.doesNotMatch(css, /:has\(/);
  assert.match(overlay, /draw-lock\.has-jacket span/);
  assert.match(css, /draw-lock\.has-jacket span/);
});

test('DE score progress follows the live slot and hides the unrevealed track', () => {
  const source = readFileSync(new URL('../public/control/control.js', import.meta.url), 'utf8');
  const progress = vm.runInNewContext(source.slice(source.indexOf('  function progressItems('),
    source.indexOf('  function renderProgress(')) + '\nprogressItems');
  const state = createRehearsalDemoState();
  const match = state.tournament.matches[0];
  match.scores = [[0,null,null],[123,null,null]];
  match.songSelection.hostRevealed = false;
  state.tournament.currentSongSlot = 1;
  const items = progress(state);
  assert.equal(items[0].detail,'2/2 scored');
  assert.equal(items[1].active,true);
  assert.equal(items[2].id,null);
  assert.equal(items[2].detail,'Secret Track');
  match.songSelection.hostRevealed = true;
  assert.equal(progress(state)[2].id,match.songs[2]);
});

test('Grand Final directs operators to the current voting task before taking the two confirmed tracks', () => {
  const step = vm.runInNewContext(readFileSync(new URL('../public/control/workflow.js', import.meta.url), 'utf8') + '\nproductionStep');
  const state = createRehearsalDemoState();
  state.scene = 'song-vote';
  state.tournament.currentMatchId = 'GF';
  const match = state.tournament.matches.find(m => m.id === 'GF');
  match.players = state.qualifier.players.slice(0,2).map(p => p.id);
  for (const [phase, prompt] of Object.entries({
    Draft:'Set Up Voting', Open:'Monitor Live Voting', Verifying:'Check Vote Verification',
    Ready:'Confirm Audience Tracks', Manual:'Select Audience Tracks'
  })) {
    state.vote = { phase };
    assert.equal(step(state).tab, 'songs');
    assert.equal(step(state).label, prompt);
  }
  state.vote = {phase:'Ready',tie:['a','b']};
  assert.equal(step(state).label, 'Review MC Ruling');
  state.vote.picks = ['a','b'];
  assert.equal(step(state).label, 'Confirm Audience Tracks');
  match.songs = ['a','b',null];
  assert.equal(step(state).scene,'double-elimination-waiting');
});
