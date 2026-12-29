import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createApp } from '../server.js';
import { createTournamentStore, renameSyncWithRetry } from '../lib/store.js';
import { createMediaServer, referencedMediaFiles } from '../lib/media.js';
import { createPoller } from '../lib/vote-poller.js';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { applyAction } from '../lib/tournament-engine.js';
import { fixture } from './vote-fixture.js';

const codes = { control: 'test-control', host: 'test-host', scorekeeper: 'test-scorekeeper' };

test('SSE sends named ping events and evicts slow clients exceeding backpressure limit', { timeout: 5000 }, async (t) => {
  const app = createApp({ dataDir: null, codes, heartbeatMs: 40, maxSseBufferBytes: 1024 });
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  t.after(() => new Promise((resolve) => app.close(resolve)));
  const port = app.address().port;
  const base = `http://127.0.0.1:${port}`;

  const abort = new AbortController();
  t.after(() => abort.abort());
  const sseRes = await fetch(base + '/api/events', { signal: abort.signal });
  assert.equal(sseRes.status, 200);
  const reader = sseRes.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let sawPing = null;
  while (!sawPing) {
    const { value, done } = await reader.read();
    assert.equal(done, false, 'SSE stream closed before ping');
    buffer += decoder.decode(value, { stream: true });
    for (const chunk of buffer.split('\n\n')) {
      if (chunk.startsWith('event: ping\n')) {
        const line = chunk.split('\n').find((l) => l.startsWith('data: '));
        sawPing = JSON.parse(line.slice(6));
      }
    }
  }
  assert.ok(Number.isFinite(sawPing.serverNow));

  // Keep both HTTP streams real. Only the queued byte count is synthetic:
  // stopping reads on the client doesn't deterministically fill the kernel buffer.
  let slow;
  app.prependListener('request', (req, res) => {
    if (req.url === '/api/events?slow') slow = res;
  });
  const second = await fetch(base + '/api/events?slow', { signal: abort.signal });
  assert.equal(second.status, 200);
  const clients = async () => (await (await fetch(base + '/api/health')).json()).clients;
  assert.equal(await clients(), 2);
  let queued = 1024;
  Object.defineProperty(slow, 'writableLength', { get: () => queued });
  app.store.mutate(s => { s.event.title = 'At limit'; });
  assert.equal(await clients(), 2);
  queued++;
  app.store.mutate(s => { s.event.title = 'Healthy stream still connected'; });
  assert.ok(slow.destroyed);
  assert.equal(await clients(), 1);
  while (!buffer.includes('Healthy stream still connected')) {
    const { value, done } = await reader.read();
    assert.equal(done, false, 'Healthy SSE client was evicted');
    buffer += decoder.decode(value, { stream: true });
  }
  abort.abort();
});

test('static assets support ETag/304, HTML stays no-store, requestTimeout supports large uploads', async (t) => {
  const app = createApp({ dataDir: null, codes });
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  t.after(() => new Promise((resolve) => app.close(resolve)));
  const base = `http://127.0.0.1:${app.address().port}`;

  assert.ok(app.requestTimeout >= 30 * 60 * 1000);

  const html = await fetch(base + '/overlay/live.html');
  assert.equal(html.status, 200);
  assert.equal(html.headers.get('cache-control'), 'no-store');
  assert.equal(html.headers.get('etag'), null);

  const asset = await fetch(base + '/assets/arcaea/topbar/top_bar_bg.png');
  assert.equal(asset.status, 200);
  const etag = asset.headers.get('etag');
  assert.ok(etag && etag.startsWith('W/'));
  assert.ok(asset.headers.get('last-modified'));
  assert.equal(asset.headers.get('cache-control'), 'public, max-age=3600');

  const notMod = await fetch(base + '/assets/arcaea/topbar/top_bar_bg.png', {
    headers: { 'If-None-Match': etag },
  });
  assert.equal(notMod.status, 304);
  assert.equal((await notMod.arrayBuffer()).byteLength, 0);
});

test('snapshot cache returns fresh serverNow and invalidates immediately on mutation', async (t) => {
  let clock = 50000;
  const app = createApp({ dataDir: null, codes, now: () => clock });
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  t.after(() => new Promise((resolve) => app.close(resolve)));
  const base = `http://127.0.0.1:${app.address().port}`;

  const first = await (await fetch(base + '/api/public-state')).json();
  assert.equal(first.serverNow, 50000);
  clock += 250;
  const second = await (await fetch(base + '/api/public-state')).json();
  assert.equal(second.serverNow, 50250);
  assert.equal(second.revision, first.revision);

  app.store.mutate((s) => { s.event.title = 'Cache invalidated'; });
  const third = await (await fetch(base + '/api/public-state')).json();
  assert.equal(third.event.title, 'Cache invalidated');
  assert.equal(third.revision, first.revision + 1);
});

test('renameSyncWithRetry retries transient Windows file lock errors', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arcaea-rename-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const src = path.join(dir, 'tmp.json');
  const dest = path.join(dir, 'target.json');
  fs.writeFileSync(src, '{"ok":true}');

  const origRename = fs.renameSync;
  let calls = 0;
  fs.renameSync = (from, to) => {
    calls += 1;
    if (calls < 3) {
      const err = new Error('busy');
      err.code = calls === 1 ? 'EPERM' : 'EBUSY';
      throw err;
    }
    return origRename(from, to);
  };
  t.after(() => { fs.renameSync = origRename; });

  renameSyncWithRetry(src, dest, { attempts: 4, baseDelayMs: 1 });
  assert.equal(calls, 3);
  assert.equal(fs.readFileSync(dest, 'utf8'), '{"ok":true}');
});

test('store prunes backups past MAX_BACKUPS without scanning per mutate', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arcaea-backups-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const backupDir = path.join(dir, 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  for (let i = 1; i <= 502; i++) {
    const file = path.join(backupDir, `state-${String(i).padStart(6, '0')}-${1000 + i}.json`);
    fs.writeFileSync(file, JSON.stringify(createDefaultArcaeaState()));
  }
  const store = createTournamentStore({ dataDir: dir });
  const origReaddir = fs.readdirSync;
  let readdirCalls = 0;
  fs.readdirSync = (...args) => {
    readdirCalls += 1;
    return origReaddir(...args);
  };
  try {
    store.mutate((s) => { s.event.title = 'After 502'; });
    assert.equal(readdirCalls, 0);
  } finally {
    fs.readdirSync = origReaddir;
  }
  assert.equal(store.listBackups().length, 500);
});

test('vote-poller tolerates cache write failure during Open, enforces it during Verifying, and guards busy', async (t) => {
  const f = fixture(t);
  let time = 100000;
  const row = (v, id = 'r1') => ({
    responseId: id,
    createTime: new Date(v.opensAt + 100).toISOString(),
    choices: [v.ids[0]],
  });
  const source = {
    checkForm: async () => {},
    list: async (v) => [row(v)],
  };
  const store = createTournamentStore(f);
  // Make .vote-snapshot a directory so atomicWriteJsonSync fails on rename.
  fs.mkdirSync(path.join(f.dataDir, '.vote-snapshot'));
  const origErr = console.error;
  console.error = () => {};
  t.after(() => { console.error = origErr; });

  const worker = createPoller(store, () => {}, { now: () => time, source, stableMs: 100, verifyMs: 5000 });
  const act = (name, p = {}) => worker.action('control', 'vote-' + name, {
    expectedRevision: store.getState().revision,
    roundId: store.getState().vote?.roundId,
    ...p,
  });
  await act('configure', { ...f.config, mode: 'google', formId: 'f', choiceId: 'c', checked: true, link: 'https://docs.google.com/forms/d/e/x/viewform' });
  await act('open');
  time += 500;
  await worker.tick();
  const openView = worker.snapshot(store.getState(), 'host');
  assert.equal(openView.people.inPerson, 1);
  assert.equal(openView.status, 'ok');

  await act('close');
  time += 500;
  await worker.tick();
  assert.equal(worker.snapshot(store.getState(), 'host').status, 'storage_error');

  // Verify aborted old poll cannot clear a newer poll's busy flag.
  let resolveFirst;
  let call = 0;
  source.list = (v) => new Promise((resolve) => {
    call += 1;
    if (call === 1) resolveFirst = () => resolve([row(v, 'old')]);
    else resolve([row(v, 'new')]);
  });
  const f2 = fixture(t);
  let time2 = 200000;
  const s2 = createTournamentStore(f2);
  const w2 = createPoller(s2, () => {}, { now: () => time2, source, stableMs: 100, verifyMs: 5000 });
  await w2.action('control', 'vote-configure', { ...f2.config, mode: 'google', formId: 'f', choiceId: 'c', checked: true, link: 'https://docs.google.com/forms/d/e/x/viewform', expectedRevision: s2.getState().revision });
  await w2.action('control', 'vote-open', { expectedRevision: s2.getState().revision });
  const p1 = w2.tick();
  await w2.action('control', 'vote-cancel', { expectedRevision: s2.getState().revision, roundId: s2.getState().vote.roundId });
  await w2.action('control', 'vote-open', { expectedRevision: s2.getState().revision });
  resolveFirst?.();
  await p1;
  await w2.tick();
  assert.equal(w2.snapshot(s2.getState(), 'host').people.inPerson, 1);
});

test('media expiry guard ignores stale cue and pruneUnusedMedia preserves referenced/recent files', async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arcaea-media-gc-'));
  t.after(() => fs.rmSync(dataDir, { recursive: true, force: true }));
  const mediaDir = path.join(dataDir, 'media');
  fs.mkdirSync(mediaDir, { recursive: true });

  const idLive = '11111111-1111-1111-1111-111111111111.webm';
  const idBackup = '22222222-2222-2222-2222-222222222222.webm';
  const idFresh = '33333333-3333-3333-3333-333333333333.webm';
  const idOrphan = '44444444-4444-4444-4444-444444444444.webm';
  for (const name of [idLive, idBackup, idFresh, idOrphan]) {
    fs.writeFileSync(path.join(mediaDir, name), Buffer.from('stub'));
  }
  const oldTime = new Date(Date.now() - 60 * 60 * 1000);
  for (const name of [idLive, idBackup, idOrphan]) {
    fs.utimesSync(path.join(mediaDir, name), oldTime, oldTime);
  }

  const store = createTournamentStore({ dataDir });
  store.mutate((s) => applyAction(s, { type: 'set-media', key: 'intermission', path: '/media/' + idBackup, duration: 5 }));
  store.mutate((s) => applyAction(s, { type: 'set-media', key: 'intermission', path: '/media/' + idLive, duration: 5 }));

  const refs = referencedMediaFiles(store.getState());
  assert.deepEqual([...refs], [idLive]);

  const media = createMediaServer({
    store,
    codes,
    now: () => Date.now(),
    publicDir: path.resolve('public'),
    orphanGraceMs: 10 * 60 * 1000,
  });
  t.after(() => media.close());
  for (let i = 0; i < 22; i++) store.mutate(s => { s.event.title = 'Round ' + i; });
  assert.ok(store.listBackups().findIndex(b => b.revision === 1) >= 20);
  const quarantine = await media.pruneUnusedMedia();
  const remaining = fs.readdirSync(mediaDir).sort();
  assert.deepEqual(remaining, [idLive, idBackup, idFresh]);

  assert.equal(fs.readFileSync(path.join(quarantine, idOrphan), 'utf8'), 'stub');

  // Rebinding a previously unused clip during the asynchronous scan cancels the move.
  const rebound = '55555555-5555-5555-5555-555555555555.webm';
  const file = path.join(mediaDir, rebound);
  fs.writeFileSync(file, 'rebound');
  fs.utimesSync(file, oldTime, oldTime);
  const scan = media.pruneUnusedMedia();
  store.mutate(s => applyAction(s, { type: 'set-media', key: 'intermission', path: '/media/' + rebound, duration: 5 }));
  await scan;
  assert.equal(fs.readFileSync(file, 'utf8'), 'rebound');

  const unreadable = path.join(dataDir, 'backups', 'state-000000-1.json');
  fs.writeFileSync(unreadable, '{');
  fs.utimesSync(path.join(mediaDir, idFresh), oldTime, oldTime);
  await assert.rejects(media.pruneUnusedMedia(), SyntaxError);
  assert.ok(fs.existsSync(path.join(mediaDir, idFresh)));

  // Verify stale cue expiry timer cannot delete a replaced cue.
  const cueStore = createTournamentStore({ dataDir: null });
  const cueMedia = createMediaServer({ store: cueStore, codes, now: () => Date.now(), publicDir: path.resolve('public') });
  t.after(() => cueMedia.close());
  cueStore.mutate((s) => {
    s.scene = 'grand-final-video';
    s.broadcast.mediaCue = { scene: 'grand-final-video', path: '/assets/intermission/loop.webm', duration: 0.04, startedAt: Date.now() };
  });
  const replacementAt = Date.now() + 5000;
  cueStore.mutate((s) => {
    s.broadcast.mediaCue = { scene: 'grand-final-video', path: '/assets/intermission/loop.webm', duration: 10, startedAt: replacementAt };
  });
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(cueStore.getState().broadcast.mediaCue?.startedAt, replacementAt);
});

test('broadcast-media computes circular loop drift and clears signature on failure', () => {
  const src = fs.readFileSync(new URL('../public/js/broadcast-media.js', import.meta.url), 'utf8');
  const windowStub = {
    parent: null,
    addEventListener() {},
    dispatchEvent() {},
    AudioContext: null,
  };
  windowStub.parent = windowStub;
  const ctx = {
    window: windowStub,
    document: { hidden: false, getElementById: () => null, addEventListener() {} },
    location: { search: '', origin: 'http://127.0.0.1' },
    URLSearchParams,
    CustomEvent: class CustomEvent {},
    MutationObserver: class MutationObserver { observe() {} },
    console,
    Date, Math, Number, JSON, Set, Map, Promise, RegExp, Object, Array, setTimeout, clearTimeout,
  };
  vm.runInNewContext(src, ctx);
  const drift = ctx.window.StudioMedia._computeLoopDrift;
  assert.ok(drift(59.95, 0.05, 60, true) < 0.11);
  assert.ok(drift(0.05, 59.95, 60, true) < 0.11);
  assert.ok(Math.abs(drift(59.95, 0.05, 60, false) - 59.9) < 0.01);

  assert.match(src, /const fail = \(\) => \{\s*if \(player !== el\) return;\s*release\(\);\s*signature = null;/);
});

test('standby recovers copy opacity if a transition aborts before open', () => {
  const src = fs.readFileSync(new URL('../public/overlay/standby.js', import.meta.url), 'utf8');
  const copyStyle = new Map([['opacity', '0'], ['transform', 'translateY(8px)']]);
  const copy = {
    isConnected: true,
    style: {
      get opacity() { return copyStyle.get('opacity') || ''; },
      set opacity(v) { copyStyle.set('opacity', v); },
      get transform() { return copyStyle.get('transform') || ''; },
      set transform(v) { copyStyle.set('transform', v); },
      removeProperty(k) { copyStyle.delete(k); },
    },
    animate() {
      const anim = { cancel() {}, onfinish: null, oncancel: null };
      return anim;
    },
  };
  const classSet = new Set();
  const root = {
    isConnected: true,
    classList: { toggle(k, v) { if (v) classSet.add(k); else classSet.delete(k); }, add(k) { classSet.add(k); }, remove(k) { classSet.delete(k); } },
    querySelector(sel) {
      if (sel === '[data-standby]') return root;
      if (sel === '[data-sb="copy"]') return copy;
      return null;
    },
    querySelectorAll() { return []; },
  };
  const ctx = {
    window: {},
    document: { createElement: () => ({}) },
    Date, Math, Number, String, Boolean, Set, Array, setTimeout, clearTimeout,
  };
  vm.runInNewContext(src, ctx);
  ctx.StandbyScene.sync(root, { event: { title: 'Test' }, broadcast: {} }, false, { cfg: { reducedMotion: true }, replaced: false, covered: false });
  assert.equal(copyStyle.has('opacity'), false);
  assert.equal(copyStyle.has('transform'), false);
});

test('restoring the embedded overlay clears a closing shutter and ignores the old preview request', async () => {
  const src = fs.readFileSync(new URL('../public/overlay/overlay-app.js', import.meta.url), 'utf8');
  const events = {};
  const pending = [];
  const rendered = [];
  const noop = () => {};
  const ctx = {
    window: { parent: {}, addEventListener(name, fn) { events[name] = fn; } },
    document: { hidden: false, addEventListener: noop },
    query: new URLSearchParams('preview=1'), AbortController, AbortSignal,
    fetch: (_, { signal }) => new Promise(resolve => pending.push({ signal, resolve })),
    setTimeout: noop, clearTimeout: noop, previewTimer: null, countdownTimer: null, rouletteTimer: null, tiePageTimer: null,
    soundTimers: [], stopStandingsMotion: noop, stopWaitingMotion: noop, stopLobbyMotion: noop, stopBriefingMotion: noop,
    shutter: { className: 'doors' }, transition: { abort: noop },
    viewport: { replaceChildren: noop }, canvas: { classList: { contains: () => false } },
    currentState: { revision: 7 }, renderedScene: 'start', targetScene: 'intermission',
    renderedHtml: 'old', pinnedScene: null, snapVote: false, clockCalibrated: true,
    bracketCue: null, resultCue: null, lastBriefingChapter: null,
    applyState(st) { rendered.push(st.scene); },
  };
  const start = src.indexOf("  window.addEventListener('pagehide'");
  const end = src.indexOf('    const WATCHDOG_MS', start);
  vm.runInNewContext(src.slice(start, end) + '}', ctx);
  events.pagehide();
  assert.equal(ctx.shutter.className, '');
  assert.ok(pending[0].signal.aborted);
  events.pageshow();
  assert.equal(pending.length, 2);
  for (const [index, scene] of [[1, 'intermission'], [0, 'start']]) {
    pending[index].resolve({ ok: true, json: async () => ({ revision: 7, scene }) });
    await new Promise(resolve => setImmediate(resolve));
  }
  assert.deepEqual(rendered, ['intermission']);
});
