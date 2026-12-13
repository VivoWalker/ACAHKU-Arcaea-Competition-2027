import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildPublicState } from '../lib/tournament-engine.js';
import { ScoreRules, Components } from '../lib/load-umd.js';

const window = { ArcaeaComponents: Components, ArcaeaScoreRules: ScoreRules };
runInNewContext(readFileSync(new URL('../public/overlay/bracket.js', import.meta.url), 'utf8'), { window });
const render = state => window.BracketMap.render(buildPublicState(state), '');
const cue = (state, bracketView) => applyAction(state, { type: 'take-cue', scene: 'bracket', bracketView });
const finish = (state, matchId) => applyAction(state, { type: 'set-match-forfeit', matchId, forfeitWinner: 'p1' });

test('bracket cue plays the latest confirmed match once and supports replay and skip', () => {
  let state = createRehearsalDemoState();
  state.tournament.matches[0].scores = [[9950000, 9960000, 9940000], [9900000, 9920000, 9910000]];
  state = applyAction(state, { type: 'complete-match', matchId: 'W-R1-M1' });
  state = cue(state);
  assert.equal(state.broadcast.bracketPlay, 'W-R1-M1');
  state = cue(state);
  assert.equal(state.broadcast.bracketPlay, undefined);
  state = cue(finish(state, 'W-R1-M2'), 'overview');
  assert.equal(state.broadcast.bracketPlay, undefined);
  state = cue(state, 'replay');
  assert.equal(state.broadcast.bracketPlay, 'W-R1-M2');
  assert.equal(cue(state, 'skip').broadcast.bracketPlay, undefined);
});

test('map separates pools before re-seeding, traces both finalists and uses actual tied places', () => {
  let state = createRehearsalDemoState();
  assert.equal(render(state).match(/data-match=/g).length, 14);
  state = finish(state, 'W-R1-M1');
  assert.match(render(state), /Winners R2 · Pairing/);
  assert.match(render(state), /Losers R1 · Pairing/);
  assert.doesNotMatch(render(state), /data-to=/);
  for (const m of state.tournament.matches.slice(1)) state = finish(state, m.id);
  const html = render(state);
  assert.doesNotMatch(html, /Pairing/);
  assert.equal(html.match(/data-to="GF"/g).length, 2);
  assert.equal(html.match(/7th–8th/g).length, 2);
  assert.match(html, /1st/);
});

test('confirming the last opening match on air keeps both pools unpaired until the cue', () => {
  let state = cue(createRehearsalDemoState(), 'overview');
  for (let i = 1; i <= 3; i++) state = cue(finish(state, 'W-R1-M' + i), 'overview');
  const previous = render(state);
  state = finish(state, 'W-R1-M4');
  assert.equal(render(state), previous);
  assert.match(render(cue(state)), /data-to="W-R2-M1"/);
  assert.match(render(cue(state, 'overview')), /data-to="W-R2-M2"/);
});

test('an on-air final does not reveal placements until the bracket cue', () => {
  let state = cue(createRehearsalDemoState(), 'overview');
  for (const m of state.tournament.matches) state = finish(state, m.id);
  assert.doesNotMatch(render(state), /1st|2nd/);
  assert.match(render(cue(state)), /1st/);
});
