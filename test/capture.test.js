import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildOperatorState, buildPublicState } from '../lib/tournament-engine.js';
import { validateCapture } from '../lib/capture.js';

const status = (state) => buildOperatorState(state).captureStatus;
const act = (state, type, payload = {}) => applyAction(state, {
  type, payload: { signature: status(state).signature, ...payload },
}, { now: 12345 });

test('OBS checks are scoped to the active players and layout, and source names stay private', () => {
  let state = createRehearsalDemoState();
  const slots = [{ capture: 'Private left', handcam: 'Left' }, { capture: 'Right', handcam: 'Right hand' }];
  assert.equal(status(state).mode, 'dual');
  assert.throws(() => act(state, 'confirm-sources'), /source/);
  assert.throws(() => act(state, 'save-sources', { slots: [] }), /number/);
  assert.throws(() => act(state, 'set-capture-mode', { mode: 'wide' }), /layout/);
  state = act(state, 'save-sources', { slots });
  validateCapture(state);
  const { signature } = status(state);
  state = act(state, 'confirm-sources');
  assert.equal(status(state).confirmedAt, 12345);
  assert.doesNotMatch(JSON.stringify(buildPublicState(state)), /Private left/);
  state = act(state, 'select-match', { matchId: 'W-R1-M2' });
  assert.equal(status(state).confirmedAt, null);
  assert.throws(() => act(state, 'confirm-sources', { signature }), /changed/);
  state = act(state, 'select-match', { matchId: 'W-R1-M1' });
  assert.equal(status(state).confirmedAt, null);
  state = act(state, 'confirm-sources');
  state = act(state, 'set-capture-mode', { mode: 'single' });
  assert.equal(status(state).confirmedAt, null);
  assert.equal(buildPublicState(state).broadcast.captureMode.bracket, 'single');
  const invalid = structuredClone(state);
  invalid.captureSources.bracket.slots[0].capture = 'X'.repeat(81);
  assert.throws(() => validateCapture(invalid), /80/);
});

test('qualifier and bracket retain independent settings, and dual checks require handcams', () => {
  let state = act(createRehearsalDemoState(), 'set-scene', { scene: 'qualifier-match', stage: 'qualifier' });
  const slots = Array.from({ length: 4 }, (_, i) => ({ capture: 'Player ' + i }));
  assert.equal(status(state).mode, 'wide');
  state = act(state, 'save-sources', { slots });
  state = act(state, 'confirm-sources');
  state = act(state, 'set-capture-mode', { mode: 'dual' });
  assert.throws(() => act(state, 'confirm-sources'), /handcam/);
  state = act(state, 'set-scene', { scene: 'double-elimination-match', stage: 'double-elimination' });
  assert.equal(status(state).slots.length, 2);
  assert.equal(status(state).slots[0].capture, '');
  assert.equal(state.captureSources.qualifier.slots[3].capture, 'Player 3');
});

test('OBS alpha windows fit the canvas without overlap and remain when frame decorations are disabled', () => {
  const window = {};
  runInNewContext(readFileSync(new URL('../public/js/capture.js', import.meta.url), 'utf8'), { window });
  for (const [scope, mode, count] of [
    ['bracket', 'dual', 4], ['bracket', 'single', 2],
    ['qualifier', 'dual', 8], ['qualifier', 'single', 4], ['qualifier', 'wide', 4],
  ]) {
    const markup = window.StudioCapture.apertures({ broadcast: { captureMode: { [scope]: mode }, showCaptureFrames: false } }, scope);
    const windows = [...markup.matchAll(/data-aperture-window="[^"]+" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)];
    assert.equal(windows.length, count);
    assert.doesNotMatch(markup, /feed-rim/);
    const seen = [];
    for (const rect of windows) {
      const [x, y, w, h] = rect.slice(1).map(Number);
      assert.ok(x + w <= 1920 && y + h <= 1080);
      if (mode === 'single') assert.equal(w * 3, h * 4);
      for (const prev of seen) {
        assert.ok(prev.x + prev.w <= x || prev.y + prev.h <= y || x + w <= prev.x || y + h <= prev.y);
      }
      seen.push({ x, y, w, h });
    }
    if (scope === 'bracket') {
      assert.deepEqual(seen.map(({ x, y, w, h }) => [x, y, w, h]), mode === 'single'
        ? [[48, 223, 848, 636], [1024, 223, 848, 636]]
        : [[64, 210, 872, 491], [64, 738, 256, 144], [984, 210, 872, 491], [1600, 738, 256, 144]]);
    }
  }
});
