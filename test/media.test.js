import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFile, readFile, mkdir, mkdtemp, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { once } from 'node:events';
import path from 'node:path';
import { createTournamentStore } from '../lib/store.js';
import { createApp } from '../server.js';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildPublicState } from '../lib/tournament-engine.js';
import { validateMedia } from '../lib/media.js';
import { validateImport } from '../lib/recovery.js';

const video = { key: 'intermission', path: '/assets/intermission/loop.webm', duration: 12 };

test('media paths stay local, settings persist independently of on-air playback and zero means mute', () => {
  const initial = createDefaultArcaeaState();
  const save = (clip) => applyAction(initial, { type: 'set-media', payload: clip });
  for (const file of ['//host/video.mp4', 'file:///private.webm', '/assets/../data/test.mp4', '/media/file.mp4',
    '/assets/intermission/%2e%2e/a.mp4', '/assets/intermission/bg.mp3', '/assets/intermission/x.js']) {
    assert.throws(() => save({ ...video, path: file }), /local media/);
  }
  assert.throws(() => save({ ...video, duration: Infinity }), /duration/);
  assert.throws(() => save({ ...video, key: '__proto__' }), /Unknown/);
  assert.throws(() => save({ ...video, key: 'trailer' }), /Unknown/);
  assert.throws(() => applyAction(initial, { type: 'set-scene', scene: 'arcaea-trailer' }), /Invalid scene/);
  assert.throws(() => save({ key: 'songs', songId: 'missing', path: '/assets/song-preview/x.mp3', duration: 2 }), /Unknown/);
  const withFinal = save({ ...video, key: 'final' });
  assert.equal(buildPublicState(withFinal).broadcast.media.final, undefined);
  const first = applyAction(save(video), { type: 'set-scene', scene: 'intermission' }, { now: 10 });
  const second = applyAction(first, { type: 'set-media', payload: { ...video, path: '/assets/intermission/other.mp4' } });
  assert.equal(second.broadcast.mediaCue.path, video.path);
  assert.equal(second.broadcast.mediaCue.startedAt, 680);
  const muted = applyAction(second, { type: 'set-volume', volume: 0 });
  assert.equal(muted.broadcast.audioVolume, 0);
  assert.deepEqual(muted.broadcast.mediaCue, first.broadcast.mediaCue);
  validateMedia(muted);
  assert.throws(() => applyAction(muted, { type: 'set-volume', volume: 101 }), /volume/);
  const stop = applyAction(muted, { type: 'set-scene', scene: 'start' });
  assert.equal(stop.broadcast.mediaCue, undefined);
  const previews = save({ key: 'songs', songId: 'de-1', path: '/assets/song-preview/x.mp3', duration: 2 });
  const cleared = applyAction(previews, { type: 'set-media', key: 'songs', songId: 'de-1', path: '' });
  assert.deepEqual(cleared.broadcast.media.songs, initial.broadcast.media.songs.filter(s => s.songId !== 'de-1'));
});

test('only main control can upload; HTTP media supports seeking, suffixes and partial responses', async (t) => {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'media-test-'));
  const server = createApp({ dataDir, codes: { control: 'temporary-control', host: 'temporary-host' } });
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(dataDir, { recursive: true, force: true });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  const pair = async (role) => {
    const res = await fetch(base + '/api/pair?role=' + role, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: 'temporary-' + role }),
    });
    return res.headers.get('set-cookie').split(';')[0];
  };
  const content = Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.alloc(200000, 17)]);
  const post = (Cookie, body = content) => fetch(base + '/api/media?ext=webm', {
    method: 'POST', headers: { Cookie, 'Content-Type': 'video/webm' }, body,
  });
  assert.equal((await post('')).status, 401);
  assert.equal((await post(await pair('host'))).status, 401);
  const control = await pair('control');
  assert.equal((await post(control, Buffer.alloc(40))).status, 415);
  const saved = await post(control);
  assert.equal(saved.status, 201);
  const url = base + (await saved.json()).path;
  assert.equal((await readdir(path.join(dataDir, 'media'))).length, 1);
  const head = await fetch(url, { method: 'HEAD' });
  assert.equal(head.headers.get('Content-Type'), 'video/webm');
  assert.equal(head.headers.get('Content-Length'), String(content.length));
  assert.equal(head.headers.get('Accept-Ranges'), 'bytes');
  assert.equal((await head.arrayBuffer()).byteLength, 0);
  const read = (Range) => fetch(url, { headers: { Range } });
  const response = await read('bytes=0-7');
  assert.equal(response.status, 206);
  assert.equal(response.headers.get('Content-Range'), 'bytes 0-7/' + content.length);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), content.subarray(0, 8));
  assert.equal((await (await read('bytes=-12')).arrayBuffer()).byteLength, 12);
  assert.equal((await (await read('bytes=200000-')).arrayBuffer()).byteLength, 4);
  assert.equal((await read('bytes=9-1')).status, 416);
  assert.equal((await read('bytes=250000-')).status, 416);
  assert.equal((await read('bytes=-0')).status, 416);
  assert.deepEqual(Buffer.from(await (await fetch(url)).arrayBuffer()), content);
  assert.equal((await fetch(base + '/media/tournament-state.json')).status, 404);
});

test('grand-final video cue clears without a client and an interrupted cue cannot clear a later cue', async (t) => {
  const server = createApp({ dataDir: null });
  t.after(() => server.close());
  const command = (type, payload) => server.store.mutate((state) => applyAction(state, { type, payload }));
  command('set-broadcast-options', { transition: 'cut' });
  server.store.mutate((state) => {
    state.tournament.matches.find((m) => m.id === 'GF').songSelection.hostRevealed = true;
  });
  command('set-media', { ...video, key: 'final', duration: 0.04 });
  command('set-scene', { scene: 'grand-final-video' });
  assert.equal(server.store.getState().broadcast.mediaCue.scene, 'grand-final-video');
  await new Promise((resolve) => setTimeout(resolve, 80));
  assert.equal(server.store.getState().scene, 'grand-final-video');
  assert.equal(server.store.getState().broadcast.mediaCue, undefined);
  command('set-scene', { scene: 'grand-final-video' });
  command('set-scene', { scene: 'bracket' });
  await new Promise((resolve) => setTimeout(resolve, 80));
  assert.equal(server.store.getState().scene, 'bracket');
  assert.equal(server.store.getState().broadcast.mediaCue, undefined);
});

test('retired trailer snapshots cannot replace the primary state or trigger a rollback', async t => {
  const old = 'arcaea-trailer';
  const legacy = createDefaultArcaeaState({ scene: old });
  const clip = { path: '/assets/intermission/trailer.webm', duration: 12 };
  const current = createDefaultArcaeaState();
  for (const snapshot of [legacy,
    { ...current, broadcast: { ...current.broadcast, media: { trailer: clip } } },
    { ...current, broadcast: { ...current.broadcast, mediaCue: { ...clip, scene: old, startedAt: 1000 } } },
  ]) assert.throws(() => validateImport(snapshot), /retired trailer/);

  const dataDir = await mkdtemp(path.join(tmpdir(), 'retired-scene-'));
  t.after(() => rm(dataDir, { recursive: true, force: true }));
  const primary = path.join(dataDir, 'tournament-state.json');
  await writeFile(primary, JSON.stringify(legacy));
  await mkdir(path.join(dataDir, 'backups'));
  await writeFile(path.join(dataDir, 'backups', 'state-1-1.json'), JSON.stringify(current));
  assert.throws(() => createTournamentStore({ dataDir }), /retired trailer/);
  assert.equal(await readFile(primary, 'utf8'), JSON.stringify(legacy));
  assert.deepEqual((await readdir(dataDir)).sort(), ['backups', 'tournament-state.json']);
});

test('restored Grand Final uses current labels without modifying saved results', () => {
  const state = createDefaultArcaeaState();
  const gf = state.tournament.matches.find(m => m.id === 'GF');
  const expected = structuredClone(gf);
  gf.title = gf.roundLabel = 'Grand Finals';
  assert.deepEqual(validateImport(state).tournament.matches.find(m => m.id === 'GF'), expected);
  assert.equal(gf.title, 'Grand Finals');
});

test('program audio assets are served with browser-decodable media types', async (t) => {
  const server = createApp({ dataDir: null });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port + '/assets/';
  const effects = ['shutter_close', 'shutter_open', 'track_clear', 'track_fail',
    'track_pure', 'grade_appear', '6_mp_player_score', '6.2_winner_appear'];
  const paths = [...effects.map(name => 'sfx/' + name + '.wav'),
    'bgm/result_vs_full.ogg', 'bgm/result_vs_loop.ogg'];
  for (const dir of ['sfx','bgm']) {
    for (const file of await readdir(new URL('../public/assets/' + dir + '/', import.meta.url))) {
      if (/\.(wav|ogg)$/.test(file)) paths.push(dir + '/' + file);
    }
  }
  for (const path of new Set(paths)) {
    const response = await fetch(base + path);
    const wav = path.endsWith('.wav');
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-type'), wav ? 'audio/wav' : 'audio/ogg');
    assert.equal(Buffer.from(await response.arrayBuffer()).toString('ascii', 0, 4), wav ? 'RIFF' : 'OggS');
  }
});
