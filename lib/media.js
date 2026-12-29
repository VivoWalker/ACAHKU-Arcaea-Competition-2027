import { randomUUID } from 'node:crypto';
import { renameSync } from 'node:fs';
import { mkdir, open, readdir, readFile, realpath, rename, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { isPaired } from './staff-access.js';

const types = new Map([
  ['mp4', 'video/mp4'], ['webm', 'video/webm'], ['mp3', 'audio/mpeg'],
  ['ogg', 'audio/ogg'], ['wav', 'audio/wav'], ['m4a', 'audio/mp4'],
]);
const videoScenes = new Map([['grand-final-video', 'final'], ['intermission', 'intermission']]);
const selectionScenes = new Set(['song-selection', 'grand-final-announcement']);
const perChart = new Set(['songs', 'reveals']);
const maxBytes = 512 * 1024 * 1024;
const upload = /^\/media\/([a-f0-9-]{36}\.[a-z0-9]+)$/;
const uploadFile = /^[a-f0-9-]{36}\.[a-z0-9]+$/;
const bundled = /^\/assets\/(?:intermission|finale|song-preview|bgm)\/(?:[\w-]+\/)*[\w-][\w.-]*\.([a-z0-9]+)$/;
const extension = (file) => (upload.exec(file) ? file.split('.').pop() : bundled.exec(file)?.[1]);

export function referencedMediaFiles(state) {
  const files = new Set();
  const add = (clip) => {
    const match = typeof clip?.path === 'string' && upload.exec(clip.path);
    if (match) files.add(match[1]);
  };
  const b = state?.broadcast;
  if (!b) return files;
  add(b.mediaCue);
  const media = b.media;
  if (!media || typeof media !== 'object') return files;
  for (const key of ['intermission', 'final', 'bgm']) add(media[key]);
  for (const key of perChart) {
    if (Array.isArray(media[key])) media[key].forEach(add);
  }
  return files;
}

function validateClip(key, clip) {
  const video = ['intermission', 'final', 'reveals'].includes(key);
  if (!video && !['songs', 'bgm'].includes(key)) throw new Error('Unknown media slot.');
  const type = typeof clip?.path === 'string' && clip.path.length <= 240 && types.get(extension(clip.path));
  if (!type || !type.startsWith(video ? 'video/' : 'audio/')) throw new Error('Choose a local media file of the correct type.');
  if (!Number.isFinite(clip.duration) || clip.duration <= 0 || clip.duration > 3600) {
    throw new Error('Media duration must be positive and no longer than one hour.');
  }
}

function checkVolume(volume) {
  if (!Number.isFinite(volume) || volume < 0 || volume > 1) throw new Error('Use a volume between 0 and 100%.');
}

export function validateMedia(state) {
  const { media, audioVolume, mediaCue } = state.broadcast;
  if (audioVolume !== undefined) checkVolume(audioVolume);
  if (state.broadcast.previewStartedAt !== undefined && !Number.isSafeInteger(state.broadcast.previewStartedAt)) throw new Error('Invalid preview time.');
  if (mediaCue) {
    if (selectionScenes.has(mediaCue.scene)) {
      if (!state.tournament.matches.some(m => m.id === mediaCue.matchId)) throw new Error('Invalid reveal match.');
      validateClip('reveals', mediaCue);
    } else validateClip(videoScenes.get(mediaCue.scene), mediaCue);
    if (mediaCue.centerAt != null || mediaCue.revealAt != null || mediaCue.returnAt != null) {
      if (mediaCue.scene !== 'song-selection' || ![mediaCue.centerAt, mediaCue.returnAt, mediaCue.revealAt].every(Number.isSafeInteger) ||
          mediaCue.startedAt !== mediaCue.centerAt + 1600 || mediaCue.returnAt < mediaCue.startedAt ||
          mediaCue.returnAt > mediaCue.startedAt + Math.ceil(mediaCue.duration * 1000) || mediaCue.revealAt !== mediaCue.returnAt + 700)
        throw Error('Invalid host reveal timeline.');
    }
    if (!Number.isSafeInteger(mediaCue.startedAt)) throw new Error('Invalid media cue.');
  }
  if (media === undefined) return;
  if (!media || typeof media !== 'object' || Array.isArray(media)) throw new Error('Invalid media settings.');
  for (const [key, value] of Object.entries(media)) {
    if (!perChart.has(key)) validateClip(key, value);
    else {
      if (!Array.isArray(value)) throw new Error('Invalid chart media list.');
      for (const clip of value) {
        if (!clip || typeof clip.songId !== 'string') throw new Error('Invalid chart media song.');
        validateClip(key, clip);
      }
    }
  }
}

function cueVideo(broadcast, scene, now, disabled = false) {
  const key = videoScenes.get(scene);
  const clip = key && broadcast.media?.[key];
  if (clip && !disabled) {
    validateClip(key, clip);
    // A settings edit must never replace footage already on air.
    broadcast.mediaCue = { scene, startedAt: now, path: clip.path, duration: clip.duration };
  } else {
    delete broadcast.mediaCue;
  }
}

// DE runs the lock entrance and the return fade on the same clock as the PV.
// Grand Final keeps its existing manual reveal and optional video.
export function startRevealVideo(state, matchId, selection, now) {
  const { broadcast, scene } = state;
  const final = matchId === 'GF';
  if (scene !== (final ? 'grand-final-announcement' : 'song-selection') ||
      state.tournament.currentMatchId !== matchId) return false;
  const clip = broadcast.media?.reveals?.find(c => c.songId === selection.hostPick) ||
    (!final && { path: '/assets/finale/host-choice-placeholder.webm', duration: 4 });
  if (!clip) return false;
  validateClip('reveals', clip);
  const startedAt = now + (final ? 0 : 1600);
  broadcast.mediaCue = { scene, matchId, startedAt, path: clip.path, duration: clip.duration };
  if (!final) {
    const returnAt = startedAt + Math.ceil(clip.duration * 1000);
    Object.assign(broadcast.mediaCue, { centerAt: now, returnAt, revealAt: returnAt + 700 });
  }
  selection.preview = null;
  return true;
}

function finishReveal(state, cue, now) {
  const match = state.tournament.matches.find(m => m.id === cue.matchId);
  if (match?.songs.every(Boolean) && match.songs[2] === match.songSelection.hostPick) {
    match.songSelection.hostRevealed = true;
    match.songSelection.revealedAt = now;
    if (!match.isGrandFinal) {
      match.songSelection.preview = { ids: [match.songs[2]], startedAt: now + 2400 };
    }
  }
  delete state.broadcast.mediaCue;
}

export function applyMediaAction(state, type, payload, now) {
  const b = state.broadcast;
  if (type === 'skip-reveal-video') {
    const cue = b.mediaCue;
    if (!selectionScenes.has(cue?.scene) || cue.matchId !== payload.matchId || cue.startedAt !== payload.startedAt) {
      throw new Error('The reveal video has changed.');
    }
    if (cue.centerAt != null) {
      if (now < cue.startedAt || now >= cue.returnAt) throw Error('The PV is not playing.');
      cue.returnAt = now;
      cue.revealAt = now + 700;
    } else finishReveal(state, cue, now);
    return true;
  }
  if (type === 'set-volume') {
    checkVolume(payload.volume);
    b.audioVolume = payload.volume;
    return true;
  }
  if (type === 'set-media') {
    const { key, songId, duration } = payload;
    const clip = payload.path === '' ? null : { path: payload.path, duration };
    if (clip) validateClip(key, clip);
    b.media ??= {};
    if (perChart.has(key)) {
      if (!state.library.some((song) => song.id === songId)) throw new Error('Unknown media song.');
      const tracks = (b.media[key] || []).filter((song) => song.songId !== songId);
      if (clip) tracks.push({ ...clip, songId });
      b.media[key] = tracks;
    } else if (clip) b.media[key] = clip;
    else if (['intermission', 'final', 'bgm'].includes(key)) delete b.media[key];
    else throw new Error('Unknown media slot.');
    return true;
  }
  if (type === 'set-scene') {
    const scene = String(payload.scene || '').trim();
    // Allow the shutter to uncover frame zero before the first sound.
    const leadIn = b.transition === 'cut' || scene === state.scene ? 0 : 670;
    cueVideo(b, scene, now + leadIn, payload.noMedia === true);
  }
  if (['set-scene', 'select-match', 'ban-pick-action', 'set-qualifier-group', 'set-qualifier-round'].includes(type)) {
    b.previewStartedAt = now;
  }
  if (type === 'delete-song') {
    for (const key of perChart) {
      if (b.media?.[key]) b.media[key] = b.media[key].filter(clip => clip.songId !== payload.id);
    }
  }
  if (selectionScenes.has(b.mediaCue?.scene)) {
    if (type === 'select-match' || (type === 'draw-match-pool' && b.mediaCue.matchId === (payload.matchId || state.tournament.currentMatchId))) {
      delete b.mediaCue;
    }
  }
  if (type === 'import-state') validateMedia(payload.state || payload);
  return false;
}

function matchesHeader(ext, bytes) {
  if (bytes.length < 12) return false;
  const tag = (start, text) => bytes.toString('ascii', start, start + text.length) === text;
  switch (ext) {
    case 'mp4': case 'm4a': return tag(4, 'ftyp');
    case 'webm': return bytes.readUInt32BE() === 0x1a45dfa3;
    case 'mp3': return tag(0, 'ID3') || (bytes.readUInt16BE() & 0xffe0) === 0xffe0;
    case 'ogg': return tag(0, 'OggS');
    case 'wav': return tag(0, 'RIFF') && tag(8, 'WAVE');
    default: return false;
  }
}

function reject(req, res, status, error) {
  req.resume();
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ error }));
}

async function saveUpload(req, res, dir, ext) {
  const size = Number(req.headers['content-length']);
  if (!dir) return reject(req, res, 503, 'Uploads require persistent storage.');
  if (!types.has(ext) || req.headers['content-type'] !== types.get(ext)) return reject(req, res, 415, 'Unsupported media type.');
  if (!Number.isSafeInteger(size) || size < 12 || size > maxBytes || req.headers['content-encoding']) {
    return reject(req, res, 413, 'Upload an uncompressed file up to 512 MiB.');
  }
  const id = randomUUID();
  const temp = path.join(dir, '.' + id);
  const file = id + '.' + ext;
  await mkdir(dir, { recursive: true });
  const handle = await open(temp, 'wx', 0o600);
  let closed = false;
  const closeHandle = async () => {
    if (!closed) {
      closed = true;
      await handle.close();
    }
  };
  try {
    let head = Buffer.alloc(0);
    let received = 0;
    for await (const chunk of req) {
      if (head.length < 12) head = Buffer.concat([head, chunk.subarray(0, 12 - head.length)]);
      received += chunk.length;
      await handle.writeFile(chunk);
    }
    if (received !== size || !matchesHeader(ext, head)) return reject(req, res, 415, 'File does not match the selected media format.');
    await closeHandle();
    await rename(temp, path.join(dir, file));
    res.writeHead(201, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ path: '/media/' + file }));
  } finally {
    await closeHandle();
    await unlink(temp).catch(() => {});
  }
}

function byteRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || !(match[1] || match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return start <= end ? { start, end } : null;
}

async function streamFile(req, res, urlPath, dir, publicDir) {
  const ext = extension(urlPath);
  const stored = upload.test(urlPath);
  if (!types.has(ext) || (stored && !dir)) return res.writeHead(404).end();
  const root = await realpath(stored ? dir : path.join(publicDir, 'assets'));
  const file = await realpath(path.join(root, stored ? path.basename(urlPath) : urlPath.slice('/assets/'.length)));
  if (!file.startsWith(root + path.sep)) return res.writeHead(404).end();
  const handle = await open(file);
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || !stat.size) return res.writeHead(404).end();
    const { size } = stat;
    const range = req.headers.range;
    const part = range ? byteRange(range, size) : { start: 0, end: size - 1 };
    if (!part) return res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end();
    const headers = {
      'Content-Type': types.get(ext), 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff',
      'Content-Length': part.end - part.start + 1,
      'Cache-Control': stored ? 'private, max-age=86400, immutable' : 'no-cache',
    };
    if (range) headers['Content-Range'] = 'bytes ' + part.start + '-' + part.end + '/' + size;
    res.writeHead(range ? 206 : 200, headers);
    if (req.method === 'HEAD') return res.end();
    await pipeline(handle.createReadStream(part), res);
  } finally {
    await handle.close();
  }
}

export function createMediaServer({ store, codes, now, publicDir, orphanGraceMs = 10 * 60 * 1000 }) {
  const dir = store.dataDir && path.join(store.dataDir, 'media');
  let timer;
  let pruning = false;

  // Explicit offline maintenance only. No startup or live mutation should move media.
  async function pruneUnusedMedia() {
    if (!dir || pruning) return;
    pruning = true;
    try {
      const snapshot = store.getState();
      const referenced = referencedMediaFiles(snapshot);
      // Fail closed: even one unreadable backup could reference a candidate.
      for (const backup of store.listBackups()) {
        const text = await readFile(path.join(store.dataDir, 'backups', backup.id), 'utf8');
        for (const file of referencedMediaFiles(JSON.parse(text))) referenced.add(file);
        if (store.getState() !== snapshot) return;
      }
      const cutoff = now() - orphanGraceMs;
      const candidates = [];
      for (const entry of await readdir(dir, { withFileTypes: true })) {
        if (!entry.isFile() || !uploadFile.test(entry.name) || referenced.has(entry.name)) continue;
        const info = await stat(path.join(dir, entry.name));
        if (info.mtimeMs <= cutoff) candidates.push(entry.name);
      }
      if (!candidates.length || store.getState() !== snapshot) return;
      const quarantine = path.join(store.dataDir, 'media-quarantine', randomUUID());
      await mkdir(quarantine, { recursive: true, mode: 0o700 });
      // Store mutations replace the state object. No await between this guard
      // and the moves: a rebind or restore cannot interleave with them.
      if (store.getState() !== snapshot) return;
      for (const name of candidates) {
        renameSync(path.join(dir, name), path.join(quarantine, name));
      }
      return quarantine;
    } finally {
      pruning = false;
    }
  }

  // Expiry belongs to the server, even when all OBS sources are hidden or disconnected.
  function schedule(state) {
    clearTimeout(timer);
    const cue = state.broadcast?.mediaCue;
    if (!cue || state.scene !== cue.scene || cue.scene === 'intermission') return;
    const end = cue.revealAt ?? (cue.startedAt + Math.ceil(cue.duration * 1000));
    if (!Number.isFinite(end)) return;
    timer = setTimeout(() => {
      try {
        if (now() < end) return schedule(store.getState());
        const current = store.getState().broadcast?.mediaCue;
        if (!current || current.scene !== cue.scene || current.startedAt !== cue.startedAt || current.matchId !== cue.matchId) {
          return;
        }
        store.mutate((draft) => {
          const liveCue = draft.broadcast?.mediaCue;
          if (!liveCue || liveCue.scene !== cue.scene || liveCue.startedAt !== cue.startedAt || liveCue.matchId !== cue.matchId) {
            return;
          }
          if (selectionScenes.has(cue.scene)) {
            finishReveal(draft, cue, now());
          } else delete draft.broadcast.mediaCue;
        });
      } catch (err) {
        console.error('Unable to finish media cue:', err.message);
      }
    }, Math.max(0, Math.min(end - now(), 2_147_483_647))).unref();
  }
  schedule(store.getState());
  const unsubscribe = store.subscribe(schedule);
  return {
    handles: (pathname) => pathname === '/api/media' || pathname.startsWith('/media/') || (bundled.test(pathname) && types.has(extension(pathname))),
    async serve(req, res, url) {
      try {
        if (url.pathname === '/api/media') {
          if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();
          if (!isPaired(req, codes, 'control')) return reject(req, res, 401, 'Connect main control before uploading.');
          return await saveUpload(req, res, dir, url.searchParams.get('ext'));
        }
        if (!['HEAD', 'GET'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
        await streamFile(req, res, url.pathname, dir, publicDir);
      } catch (err) {
        if (res.headersSent || res.destroyed) return;
        if (err.code === 'ENOENT' || err.code === 'ENOTDIR') return res.writeHead(404).end();
        reject(req, res, 500, 'Media storage unavailable.');
      }
    },
    pruneUnusedMedia,
    close() { clearTimeout(timer); unsubscribe(); },
  };
}
