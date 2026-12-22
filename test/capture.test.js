import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildOperatorState, buildPublicState } from '../lib/tournament-engine.js';
import { validateImport } from '../lib/recovery.js';
import { validateCapture } from '../lib/capture.js';

const status = (state) => buildOperatorState(state).captureStatus;
const act = (state, type, payload = {}) => applyAction(state, {
  type, payload: { signature: status(state).signature, ...payload },
}, { now: 12345 });

test('OBS checks are scoped to the active players and layout, and source names stay private', () => {
  let state = createRehearsalDemoState();
  const slots = [{ capture: 'Private left' }, { capture: 'Right' }];
  assert.equal(status(state).mode, 'single');
  assert.throws(() => act(state, 'confirm-sources'), /source/);
  assert.throws(() => act(state, 'save-sources', { slots: [] }), /number/);
  assert.throws(() => act(state, 'set-capture-mode', { mode: 'wide' }), /layout/);
  state = act(state, 'save-sources', { slots });
  validateCapture(state);
  const { signature } = status(state);
  state = act(state, 'confirm-sources');
  assert.equal(status(state).confirmedAt, 12345);
  assert.doesNotMatch(JSON.stringify(buildPublicState(state)), /Private left/);
  assert.throws(() => act(state, 'select-match', { matchId: 'W-R1-M2' }), /Reveal the host track/);
  state = act(state, 'set-scene', { scene: 'bracket' });
  assert.equal(status(state).confirmedAt, 12345);
  state = act(state, 'select-match', { matchId: 'W-R1-M2' });
  assert.equal(status(state).confirmedAt, null);
  assert.throws(() => act(state, 'confirm-sources', { signature }), /changed/);
  state = act(state, 'select-match', { matchId: 'W-R1-M1' });
  assert.equal(status(state).confirmedAt, null);
  state = act(state, 'confirm-sources');
  assert.throws(() => act(state, 'set-capture-mode', { mode: 'dual' }), /layout/);
  const invalid = structuredClone(state);
  invalid.captureSources.bracket.slots[0].capture = 'X'.repeat(81);
  assert.throws(() => validateCapture(invalid), /80/);
});

test('qualifier and bracket retain independent settings, and changes invalidate checks', () => {
  let state = act(createRehearsalDemoState(), 'set-scene', { scene: 'qualifier-match', stage: 'qualifier' });
  const slots = Array.from({ length: 3 }, (_, i) => ({ capture: 'Player ' + i }));
  assert.equal(status(state).mode, 'single');
  assert.throws(() => act(state, 'set-capture-mode', { mode: 'wide' }), /layout/);
  state = act(state, 'save-sources', { slots });
  state = act(state, 'confirm-sources');
  assert.throws(() => act(state, 'set-capture-mode', { mode: 'dual' }), /layout/);
  const { signature } = status(state);
  state = act(state, 'set-qualifier-group', { groupIndex: 2 });
  assert.equal(status(state).slots.length, 2);
  assert.throws(() => act(state, 'confirm-sources', { signature }), /changed/);
  state = act(state, 'save-sources', { slots: slots.slice(0, 2) });
  validateCapture(state);
  assert.equal(status(state).confirmedAt, null);
  state = act(state, 'set-scene', { scene: 'double-elimination-match', stage: 'double-elimination' });
  assert.equal(status(state).slots.length, 2);
  assert.equal(status(state).slots[0].capture, '');
  assert.equal(state.captureSources.qualifier.slots[2].capture, 'Player 2');
});

test('OBS alpha windows fit the canvas without overlap and remain when frame decorations are disabled', () => {
  const window = {};
  runInNewContext(readFileSync(new URL('../public/js/capture.js', import.meta.url), 'utf8'), { window });
  for (const [scope, mode, count] of [
    ['bracket', 'single', 2],
    ['qualifier', 'single', 3], ['qualifier', 'single', 2],
  ]) {
    const markup = window.StudioCapture.apertures({ qualifier: { currentGroupIndex: 0 }, derived: { linkPlayGroups: [{ players: Array(count) }] }, broadcast: { captureMode: { [scope]: mode }, showCaptureFrames: false } }, scope);
    const windows = [...markup.matchAll(/data-aperture-window="[^"]+" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)];
    assert.equal(markup.includes('id="lane-tint"'), scope === 'qualifier');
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
    if (count === 3) {
      assert.deepEqual(seen.map(({ x, y, w, h }) => [x, y, w, h]), [[44, 293, 592, 444], [664, 293, 592, 444], [1284, 293, 592, 444]]);
    } else if (scope === 'qualifier') {
      assert.deepEqual(seen.map(({ x, y, w, h }) => [x, y, w, h]), [[178, 222, 768, 576], [974, 222, 768, 576]]);
    } else {
      assert.deepEqual(seen.map(({ x, y, w, h }) => [x, y, w, h]), [[48, 223, 848, 636], [1024, 223, 848, 636]]);
    }
  }
});

test('old backups retain main source names and migrate to supported single feeds', () => {
  const state = createRehearsalDemoState();
  state.broadcast.captureMode = { bracket: 'dual', qualifier: 'dual' };
  state.captureSources = { bracket: { slots: [{ capture: 'A', handcam: 'B' }, { capture: 'C', handcam: 'D' }] } };
  state.captureSources.qualifier = { slots: ['one', 'two', 'three', 'four'].map(capture => ({ capture })) };
  const migrated = validateImport(state);
  assert.deepEqual(migrated.captureSources.qualifier.slots.map(slot => slot.capture), ['one', 'two', 'three']);
  assert.deepEqual(migrated.broadcast.captureMode, { bracket: 'single', qualifier: 'single' });
  assert.deepEqual(migrated.captureSources.bracket.slots, [{ capture: 'A' }, { capture: 'C' }]);
  assert.equal(status(migrated).confirmedAt, null);
});
