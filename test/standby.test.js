import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { once } from 'node:events';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server.js';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildPublicState } from '../lib/tournament-engine.js';
import { validateImport } from '../lib/recovery.js';
import { mayAct } from '../lib/staff-access.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const standbyModule = { exports: {} };
vm.runInNewContext(fs.readFileSync(path.join(REPO_ROOT, 'public', 'overlay', 'standby.js'), 'utf8'), {
  module: standbyModule,
  exports: standbyModule.exports,
  Date,
  setTimeout,
  clearTimeout,
});
const StandbyScene = standbyModule.exports;

test('StandbyScene formatters avoid timezone shifts and duplicate years', () => {
  assert.equal(StandbyScene.formatEventDate('2027-01-16'), '16 January 2027');
  assert.equal(StandbyScene.formatEventDate('2027-01-01'), '1 January 2027');
  assert.equal(StandbyScene.formatEventDate('TBD 2027'), 'TBD 2027');
  assert.equal(StandbyScene.formatEventDate(''), '');

  assert.deepEqual({ ...StandbyScene.parseEventTitle('ACAHKU Arcaea Competition 2027') }, {
    kicker: 'ACAHKU',
    wordmark: 'Arcaea',
    subtitle: 'Competition 2027',
    custom: false,
  });
  assert.deepEqual({ ...StandbyScene.parseEventTitle('ACAHKU Winter Cup') }, {
    kicker: 'ACAHKU',
    wordmark: 'Winter Cup',
    subtitle: '',
    custom: true,
  });
  assert.deepEqual({ ...StandbyScene.parseEventTitle('HKU Championship Finale') }, {
    kicker: '',
    wordmark: 'HKU Championship Finale',
    subtitle: '',
    custom: true,
  });

  assert.deepEqual({ ...StandbyScene.formatStandbyRemaining(601_000, 1_000) }, {
    remaining: 600,
    text: '10:00',
    hms: false,
  });
  assert.deepEqual({ ...StandbyScene.formatStandbyRemaining(601_000, 2_000) }, {
    remaining: 599,
    text: '09:59',
    hms: false,
  });
  assert.deepEqual({ ...StandbyScene.formatStandbyRemaining(61_000, 2_000) }, {
    remaining: 59,
    text: '00:59',
    hms: false,
  });
  assert.deepEqual({ ...StandbyScene.formatStandbyRemaining(3_600_000, 0) }, {
    remaining: 3600,
    text: '1:00:00',
    hms: true,
  });
  assert.deepEqual({ ...StandbyScene.formatStandbyRemaining(5_000, 8_000) }, {
    remaining: 0,
    text: '00:00',
    hms: false,
  });

  assert.equal(StandbyScene.computeWarmGlow({ targetAt: 100_000, durationMs: 120_000 }, 20_000), 0);
  assert.equal(StandbyScene.computeWarmGlow({ targetAt: 100_000, durationMs: 120_000 }, 70_000), 0.5);
  assert.equal(StandbyScene.computeWarmGlow({ targetAt: 100_000, durationMs: 20_000 }, 90_000), 0.5);
  assert.equal(StandbyScene.computeWarmGlow({ targetAt: 100_000, durationMs: 20_000 }, 105_000), 1);

  const openHtml = StandbyScene.render(false);
  const pauseHtml = StandbyScene.render(true);
  assert.match(openHtml, /data-standby="start"/);
  assert.match(pauseHtml, /data-standby="intermission"/);
  assert.doesNotMatch(pauseHtml, /sb-note|sb-message/);
  assert.match(pauseHtml, /Intermission/);
  assert.match(pauseHtml, /Resuming in/);
  assert.match(pauseHtml, /sb-timer-clock/);
  for (const html of [openHtml, pauseHtml]) {
    assert.doesNotMatch(html, /venue|sb-school|The University of Hong Kong/i);
    assert.match(html, /class="sb-frame"/);
    assert.match(html, /soc-logo\.png/);
    assert.match(html, /kirameki-logo\.png/);
    assert.match(html, /\/assets\/standby\/intermission-bg\.png/);
    assert.equal(html.match(/\/assets\/standby\/framed-illustration\.png/g)?.length, 1);
  }
});

test('Standby countdown actions validate bounds, stay isolated across scenes, and clear expired targets on return', () => {
  let s = createDefaultArcaeaState({ scene: 'start' });
  assert.deepEqual(s.broadcast.standbyTimers, { start: null, intermission: null });

  assert.throws(() => applyAction(s, { type: 'set-standby-timer', scene: 'bracket', minutes: 5, seconds: 0 }), /start or intermission/);
  assert.throws(() => applyAction(s, { type: 'set-standby-timer', scene: 'start', minutes: 0, seconds: 0 }), /1 second and 12 hours/);
  assert.throws(() => applyAction(s, { type: 'set-standby-timer', scene: 'start', minutes: 1, seconds: 60 }), /valid minutes/);
  assert.throws(() => applyAction(s, { type: 'set-standby-timer', scene: 'start', minutes: 721, seconds: 0 }), /valid minutes/);
  assert.throws(() => applyAction(s, { type: 'set-standby-timer', scene: 'start', durationSeconds: true }), /1 second and 12 hours/);

  s = applyAction(s, { type: 'set-standby-timer', scene: 'start', minutes: 10, seconds: 0 }, { now: 1_000 });
  assert.deepEqual(s.broadcast.standbyTimers.start, { startedAt: 1_000, targetAt: 601_000, durationMs: 600_000 });
  assert.equal(s.broadcast.standbyTimers.intermission, null);
  assert.equal(s.broadcast.countdown.active, false);
  assert.equal(s.broadcast.countdown.durationMs, 3700);

  s = applyAction(s, { type: 'set-standby-timer', scene: 'intermission', minutes: 15, seconds: 30 }, { now: 2_000 });
  assert.deepEqual(s.broadcast.standbyTimers.intermission, { startedAt: 2_000, targetAt: 932_000, durationMs: 930_000 });
  assert.equal(s.broadcast.standbyTimers.start.targetAt, 601_000);

  // Brief switch to trailer while intermission timer is still active preserves the remaining target
  s = applyAction(s, { type: 'set-scene', scene: 'arcaea-trailer' }, { now: 50_000 });
  s = applyAction(s, { type: 'set-scene', scene: 'intermission' }, { now: 100_000 });
  assert.equal(s.broadcast.standbyTimers.intermission.targetAt, 932_000);

  // Re-entering a standby scene after its timer already expired clears the stale target instead of resurfacing "soon"
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-waiting' }, { now: 700_000 });
  assert.equal(s.broadcast.standbyTimers.start.targetAt, 601_000);
  s = applyAction(s, { type: 'set-scene', scene: 'start' }, { now: 700_100 });
  assert.equal(s.broadcast.standbyTimers.start, null);
  assert.equal(s.broadcast.standbyTimers.intermission.targetAt, 932_000);

  // Explicit clear & reset-tournament
  s = applyAction(s, { type: 'clear-standby-timer', scene: 'intermission' }, { now: 700_200 });
  assert.equal(s.broadcast.standbyTimers.intermission, null);
  s = applyAction(s, { type: 'set-standby-timer', scene: 'start', minutes: 5, seconds: 0 }, { now: 700_300 });
  const reset = applyAction(s, { type: 'reset-tournament' }, { now: 700_400 });
  assert.deepEqual(reset.broadcast.standbyTimers, { start: null, intermission: null });
  assert.equal(buildPublicState(s).broadcast.standbyTimers.start.targetAt, 1_000_300);

  // Permissions: only control may configure standby timers
  assert.equal(mayAct(s, 'control', { type: 'set-standby-timer', scene: 'start', minutes: 1, seconds: 0 }), true);
  assert.equal(mayAct(s, 'host', { type: 'set-standby-timer', scene: 'start', minutes: 1, seconds: 0 }), false);
  assert.equal(mayAct(s, 'scorekeeper', { type: 'clear-standby-timer', scene: 'intermission' }), false);
});

test('validateImport accepts legacy snapshots without standbyTimers and rejects malformed timer entries', () => {
  const legacy = createDefaultArcaeaState();
  delete legacy.broadcast.standbyTimers;
  const okLegacy = validateImport(structuredClone(legacy));
  assert.equal(okLegacy.schemaVersion, legacy.schemaVersion);

  const validTimers = createDefaultArcaeaState();
  validTimers.broadcast.standbyTimers = {
    start: { startedAt: 1000, targetAt: 61000, durationMs: 60000 },
    intermission: null,
  };
  assert.equal(validateImport(validTimers).broadcast.standbyTimers.start.targetAt, 61000);

  const badScene = createDefaultArcaeaState();
  badScene.broadcast.standbyTimers = { bracket: { targetAt: 1000 } };
  assert.throws(() => validateImport(badScene), /Invalid broadcast configuration/);

  const badTarget = createDefaultArcaeaState();
  badTarget.broadcast.standbyTimers = { start: { targetAt: 'soon', durationMs: -5 } };
  assert.throws(() => validateImport(badTarget), /Invalid broadcast configuration/);
});

test('Overlay standby routes and derived runtime assets are served without concept mockups', async (t) => {
  const server = createApp({ dataDir: null });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;

  for (const route of ['/overlay/start.html', '/overlay/start', '/overlay/intermission.html', '/overlay/intermission', '/overlay/standby.js']) {
    const res = await fetch(base + route);
    assert.equal(res.status, 200, route);
  }
  const startHtml = await (await fetch(base + '/overlay/start.html')).text();
  assert.match(startHtml, /data-pinned-scene="start"/);
  const pauseHtml = await (await fetch(base + '/overlay/intermission.html')).text();
  assert.match(pauseHtml, /data-pinned-scene="intermission"/);

  for (const file of ['intermission-bg.png', 'framed-illustration.png', 'soc-logo.png', 'kirameki-logo.png']) {
    const res = await fetch(base + '/assets/standby/' + file);
    assert.equal(res.status, 200, file);
  }

  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'public', 'assets', 'IMG_2277.png')), false);
  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'public', 'assets', 'IMG_2278.png')), false);
  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'public', 'assets', 'standby', 'IMG_2277.png')), false);
  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'public', 'assets', 'standby', 'IMG_2278.png')), false);
});
