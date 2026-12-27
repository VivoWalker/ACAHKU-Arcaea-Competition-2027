(function () {
  'use strict';

  const slots = {
    intermission: ['Intermission loop', 'intermission', 'assets/intermission/loop.webm'],
    final: ['Grand Final reveal', 'grand-final-video', 'assets/finale/reveal.mp4'],
    reveals: ['Secret Track video', null, 'assets/finale/secret-01.webm'],
    songs: ['Song preview', null, 'assets/song-preview/clip.ogg'],
    bgm: ['Background music', null, 'assets/bgm/theme.ogg'],
  };
  const formats = { mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4' };
  const localPath = /^\/(?:media\/[a-f0-9-]{36}|assets\/(?:intermission|finale|song-preview|bgm)\/(?:[\w-]+\/)*[\w-][\w.-]*)\.(mp4|webm|mp3|wav|ogg|m4a)$/;
  const escape = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const drafts = new Map();
  const selectedSongs = {};

  function render(state, key) {
    const [title, scene, placeholder] = slots[key];
    const { media = {}, mediaCue } = state.broadcast;
    const songs = key === 'songs' || key === 'reveals' ? state.library : [];
    const host = key === 'reveals' && state.tournament.matches.find(m => m.id === state.tournament.currentMatchId)?.songSelection.hostPick;
    const selectionKey = key === 'reveals' ? key + ':' + state.tournament.currentMatchId + ':' + host : key;
    const song = songs.find(s => s.id === (selectedSongs[selectionKey] || host)) || songs[0];
    const clip = song ? media[key]?.find((c) => c.songId === song.id) : media[key];
    const onAir = scene && mediaCue?.scene === scene && state.scene === scene;
    const draft = drafts.get(song ? key + ':' + song.id : key);
    const options = songs.map((s) => {
      const saved = media[key]?.find((c) => c.songId === s.id);
      return `<option value="${escape(s.id)}" data-path="${escape(saved?.path)}"${song === s ? ' selected' : ''}>${escape(s.title)} · ${escape(s.difficulty)}${saved ? ' ✓' : ''}</option>`;
    }).join('');
    return `<form class="media-editor" data-media="${key}" data-selection-key="${escape(selectionKey)}">
      <h3>${title}${clip && !song ? ' · ' + Number(clip.duration).toFixed(1) + ' s' : ''}</h3>
      ${song ? `<label class="field">Chart<select name="songId">${options}</select></label>` : ''}
      <label class="field">Local path<input name="path" maxlength="240" spellcheck="false" placeholder="${placeholder}" value="${escape(draft ?? clip?.path)}"></label>
      <div class="media-actions">
        <button class="btn" type="submit">Save path</button>
        <button type="button" class="btn" data-upload>Upload &amp; save</button>
        <input hidden type="file" name="file" accept="${scene || key === 'reveals' ? '.mp4,.webm' : '.mp3,.wav,.ogg,.m4a'}">
        ${scene ? `<button type="button" class="btn primary" data-media-play="${scene}"${clip ? '' : ' disabled'}>${onAir ? 'Replay' : 'Play on air'}</button>` : ''}
        ${onAir ? `<button type="button" class="btn" data-media-stop>Stop video</button>` : ''}
      </div>
      <output role="status"></output>
    </form>` + (key === 'songs' ? render(state, 'bgm') : '');
  }

  // Probe in the operator's actual browser before putting an unsupported codec on air.
  function inspect(src, video) {
    return new Promise((resolve, reject) => {
      const element = document.createElement(video ? 'video' : 'audio');
      const timeout = setTimeout(() => finish(false), 15000);
      function finish(ok) {
        const duration = element.duration;
        clearTimeout(timeout);
        element.onloadedmetadata = element.onerror = null;
        element.removeAttribute('src');
        element.load();
        if (!ok || !Number.isFinite(duration) || duration <= 0 || duration > 3600) {
          reject(new Error('Check the local path, codec and duration (up to 1 hour).'));
        } else resolve(duration);
      }
      element.preload = 'metadata';
      element.onloadedmetadata = () => finish(!video || element.videoWidth > 0);
      element.onerror = () => finish(false);
      element.src = src;
    });
  }

  async function upload(file, video) {
    if (file.size > 512 * 1024 * 1024) throw new Error('Choose a file up to 512 MiB.');
    const ext = file.name.split('.').pop().toLowerCase();
    const mime = Object.hasOwn(formats, ext) && formats[ext];
    if (!mime || !mime.startsWith(video ? 'video/' : 'audio/')) throw new Error('Unsupported media type.');
    const src = URL.createObjectURL(file);
    let duration;
    try { duration = await inspect(src, video); } finally { URL.revokeObjectURL(src); }
    const response = await fetch('/api/media?ext=' + ext, { method: 'POST', headers: { 'Content-Type': mime }, body: file });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Upload failed.');
    return { path: result.path, duration };
  }

  function bind(root, post, toast) {
    for (const form of root.querySelectorAll('form[data-media]')) {
      const key = form.dataset.media;
      const video = key === 'reveals' || Boolean(slots[key][1]);
      const { path, file, songId } = form.elements;

      if (songId) songId.onchange = () => {
        selectedSongs[form.dataset.selectionKey] = songId.value;
        const option = songId.selectedOptions[0];
        const current = option.dataset.path || '';
        // The form can be recreated on any server push. Keep an unsaved path per chart.
        path.value = drafts.get(key + ':' + songId.value) ?? current;
      };
      path.oninput = () => drafts.set(songId ? key + ':' + songId.value : key, path.value);
      async function save(uploaded) {
        const selected = songId?.value;
        const draft = selected ? key + ':' + selected : key;
        const output = form.querySelector('output');
        output.textContent = uploaded ? 'Uploading…' : 'Checking media…';
        const enabled = [...form.elements].filter((field) => !field.disabled);
        for (const field of enabled) field.disabled = true;
        try {
          const src = path.value.trim().replace(/^\/?/, '/');
          if (!uploaded && src !== '/' && !localPath.test(src)) throw new Error('Use a local assets path or upload a file.');
          const clip = uploaded ? await upload(uploaded, video)
            : src === '/' ? { path: '' } : { path: src, duration: await inspect(src, video) };
          drafts.delete(draft);
          if (await post('set-media', { key, songId: selected, ...clip })) {
            toast(clip.path ? 'Media saved.' : 'Media removed.');
          }
        } catch (error) {
          toast(error.message, true);
        } finally {
          output.textContent = '';
          file.value = '';
          for (const field of enabled) field.disabled = false;
        }
      }
      form.querySelector('[data-upload]').onclick = () => file.click();
      file.onchange = () => { if (file.files[0]) save(file.files[0]); };
      form.onsubmit = (event) => { event.preventDefault(); save(); };
      const play = form.querySelector('[data-media-play]');
      if (play) play.onclick = () => post('set-scene', { scene: play.dataset.mediaPlay });
      const stop = form.querySelector('[data-media-stop]');
      if (stop) stop.onclick = () => post('set-scene', { scene: slots[key][1], noMedia: true });
    }
  }

  function volume(root, state, post) {
    if (!root.hasChildNodes()) {
      root.innerHTML = '<label class="media-volume">Volume <input type="range" min="0" max="100" step="1"><output></output></label>';
      const slider = root.querySelector('input');
      slider.oninput = () => { root.querySelector('output').value = slider.value + '%'; };
      slider.onchange = async () => {
        const previous = slider.defaultValue;
        if (!await post('set-volume', { volume: Number(slider.value) / 100 })) {
          slider.value = previous;
          slider.oninput();
        }
      };
    }
    const slider = root.querySelector('input');
    slider.defaultValue = String(Math.round((state.broadcast.audioVolume ?? 0.25) * 100));
    if (!slider.matches(':active')) {
      slider.value = slider.defaultValue;
      slider.oninput();
    }
  }

  const query = new URLSearchParams(location.search);
  const silent = query.get('audio') === '0' || query.get('preview') === '1' || window.parent !== window;
  const canvas = document.getElementById('canvas');
  let player, signature, currentSongId = null, nextClip, playbackTimer, retryTimer, obsActive = true;
  let state, scene, clockOffset = 0, clockCalibrated = false;
  let failedKey = null, failedCount = 0;

  function updateClockOffset(serverNow) {
    if (!Number.isFinite(serverNow)) return;
    const sample = serverNow - Date.now();
    if (!clockCalibrated || Math.abs(sample - clockOffset) > 2000) {
      clockOffset = sample;
      clockCalibrated = true;
      return;
    }
    clockOffset += (sample - clockOffset) * (sample > clockOffset ? 0.5 : 0.1);
  }

  function computeLoopDrift(currentTime, desired, duration, loop) {
    const raw = Math.abs(currentTime - desired);
    return loop ? Math.min(raw, Math.max(0, duration - raw)) : raw;
  }

  // The program source owns one mix. Embedded monitors never fetch or play cues.
  const effects = new Map();
  const effectStatus = new Map();
  const effectNames = ['shutter_close', 'shutter_open', 'track_clear', 'track_pure',
    'track_fail', 'grade_appear', '6_mp_player_score', '6.2_winner_appear'];
  const playing = new Set();
  const failedSounds = new Map();
  let lastSoundRetryAt = 0;
  let musicParts = [null, null];
  let musicLoading = false;
  let context, master, music;
  const musicEnabled = query.get('bgm') !== '0';
  const soundEnabled = !silent && query.get('sfx') !== '0';
  const active = () => obsActive && !document.hidden && !canvas.classList.contains('is-offline');

  function loadSound(path) {
    return fetch('/assets/' + path)
      .then(response => {
        if (!response.ok) throw new Error(response.status);
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .catch(error => {
        console.warn('Unavailable broadcast sound', path, error);
        return null;
      });
  }

  function loadEffect(name) {
    const p = loadSound('sfx/' + name + '.wav').then((buffer) => {
      effectStatus.set(name, Boolean(buffer));
      if (!buffer) failedSounds.set('sfx:' + name, (failedSounds.get('sfx:' + name) || 0) + 1);
      else failedSounds.delete('sfx:' + name);
      return buffer;
    });
    effects.set(name, p);
    return p;
  }

  function loadMusic() {
    if (!musicEnabled || musicLoading) return music;
    musicLoading = true;
    const parts = ['full', 'loop'].map((part, i) => {
      if (musicParts[i]) return Promise.resolve(musicParts[i]);
      return loadSound('bgm/result_vs_' + part + '.ogg').then((buffer) => {
        musicParts[i] = buffer;
        if (!buffer) failedSounds.set('bgm:' + part, (failedSounds.get('bgm:' + part) || 0) + 1);
        else failedSounds.delete('bgm:' + part);
        return buffer;
      });
    });
    music = Promise.all(parts).finally(() => { musicLoading = false; });
    return music;
  }

  function retryMissingSounds() {
    if (!context || !active()) return;
    const nowMs = Date.now();
    if (nowMs - lastSoundRetryAt < 10_000) return;
    let retried = false;
    if (soundEnabled) {
      for (const name of effectNames) {
        if (effectStatus.get(name) === false && (failedSounds.get('sfx:' + name) || 0) < 3) {
          loadEffect(name);
          retried = true;
        }
      }
    }
    if (musicEnabled && !musicLoading && musicParts.some((p, i) => !p && (failedSounds.get('bgm:' + (i ? 'loop' : 'full')) || 0) < 3)) {
      loadMusic();
      retried = true;
    }
    if (retried) lastSoundRetryAt = nowMs;
  }

  function prepareAudio() {
    if (silent || !window.AudioContext || (!musicEnabled && !soundEnabled)) return;
    try {
      context = new AudioContext();
      master = context.createGain();
      master.connect(context.destination);
      context.onstatechange = () => {
        if (context.state === 'running') refresh();
      };
    } catch (error) {
      console.warn('Broadcast audio unavailable', error);
      return;
    }
    if (soundEnabled) {
      for (const name of effectNames) loadEffect(name);
    }
    if (musicEnabled) {
      loadMusic();
    }
  }

  function source(buffer, level, loop = false) {
    const node = context.createBufferSource();
    const gain = context.createGain();
    node.buffer = buffer;
    node.loop = loop;
    gain.gain.value = level;
    node.connect(gain).connect(master);
    playing.add(node);
    node.onended = () => playing.delete(node);
    return node;
  }

  let generation = 0;
  let resultMusic = false;
  function stopCues() {
    generation++;
    for (const node of playing) node.stop();
    playing.clear();
    resultMusic = false;
  }

  async function effect(name, level = 0.65) {
    if (!effects.has(name) || !active() || context.state !== 'running') return;
    const token = generation;
    const start = context.currentTime;
    const buffer = await effects.get(name);
    if (!buffer || token !== generation || context.currentTime - start > 0.15) return;
    source(buffer, level).start();
  }

  async function startMusic() {
    if (!music || resultMusic || context.state !== 'running') return;
    resultMusic = true;
    const token = generation;
    const [full, loop] = await music;
    if (token !== generation || !loop) return;
    // Schedule on the audio clock so the intro never repeats or waits for an ended event.
    const start = context.currentTime + 0.02;
    if (full) source(full, 0.23).start(start);
    source(loop, 0.23, true).start(start + (full?.duration || 0));
  }

  function currentClip(now) {
    if (!state || !obsActive || document.hidden || scene !== state.scene || canvas.classList.contains('is-offline') || scene === 'rules-briefing') return;
    const { mediaCue, media, previewStartedAt } = state.broadcast;
    if (mediaCue?.scene === scene) {
      const time = Math.max(0, (now - mediaCue.startedAt) / 1000);
      const loop = scene === 'intermission';
      if (loop || time < mediaCue.duration) {
        return { ...mediaCue, video: true, loop, offset: time % mediaCue.duration };
      }
      return;
    }
    if (scene.endsWith('-match')) return;
    if (scene === 'song-selection' || scene === 'grand-final-announcement') {
      const id = scene === 'grand-final-announcement' ? 'GF' : state.tournament.currentMatchId;
      const cue = state.tournament.matches.find(m => m.id === id)?.songSelection.preview;
      let start = cue?.startedAt;
      if (Array.isArray(cue?.ids) && !state.broadcast.roulette.active) {
        for (const songId of cue.ids) {
          const clip = media?.songs?.find(c => c.songId === songId);
          if (!clip) continue;
          const end = start + clip.duration * 1000;
          if (now < end) {
            nextClip = setTimeout(refresh, Math.ceil(end - now) + 1);
            return { ...clip, offset: Math.max(0, now - start) / 1000, startedAt: start, loop: false };
          }
          start = end;
        }
      }
    }
    if (scene === 'qualifier-waiting') {
      const q = state.qualifier;
      const second = ['revival', 'groupB'].includes(state.derived.activeRound);
      const id = (second ? q.stage2Songs : q.stage1Songs)[q.currentSongSlot];
      const clip = id && media?.songs?.find(c => c.songId === id);
      if (clip) {
        const offset = Math.max(0, (now - (previewStartedAt || now)) / 1000) % clip.duration;
        return { ...clip, offset, loop: true, startedAt: previewStartedAt };
      }
    }
    if (scene === 'song-result' && music) return;
    if (media?.bgm && musicEnabled) return { ...media.bgm, loop: true, offset: 0 };
  }

  function release() {
    clearTimeout(playbackTimer);
    if (!player) return;
    player.onerror = null;
    player.onloadedmetadata = null;
    player.ontimeupdate = null;
    player.pause();
    player.removeAttribute('src');
    player.load();
    player.remove();
    player = null;
  }

  let musicWanted = false;
  function refresh() {
    clearTimeout(nextClip);
    clearTimeout(retryTimer);
    if (master) {
      master.gain.value = state?.broadcast.audioVolume ?? 0.25;
      if (!active()) stopCues();
      else if (musicWanted) startMusic();
    }
    const clip = currentClip(Date.now() + clockOffset);
    const song = clip?.songId ?? null;
    if (song !== currentSongId) {
      currentSongId = song;
      window.dispatchEvent(new CustomEvent('songpreview', { detail: { songId: song } }));
    }
    const key = clip && localPath.test(clip.path) && (!silent || clip.video)
      ? JSON.stringify([clip.path, clip.startedAt, clip.songId, clip.loop]) : null;
    const level = silent ? 0 : state?.broadcast.audioVolume ?? 0.25;
    if (key !== failedKey) {
      failedKey = null;
      failedCount = 0;
    }
    if (signature === key) {
      if (player) player.volume = level;
      return;
    }
    if (key && failedKey === key && failedCount >= 3) return;
    release();
    signature = key;
    if (!key) return;
    const el = document.createElement(clip.video ? 'video' : 'audio');
    player = el;
    el.className = 'broadcast-media';
    el.playsInline = true;
    el.loop = clip.loop;
    el.muted = silent;
    el.volume = level;
    const loadAt = Date.now();
    const fail = () => {
      if (player !== el) return;
      release();
      signature = null;
      if (silent && window.parent !== window) {
        window.parent.postMessage({ type: 'media-error', scene }, location.origin);
      }
      if (failedKey !== key) {
        failedKey = key;
        failedCount = 1;
      } else {
        failedCount += 1;
      }
      if (failedCount < 3) {
        retryTimer = setTimeout(refresh, Math.min(8000, 1500 * failedCount));
      }
    };
    el.onerror = fail;
    function play() {
      if (player !== el) return;
      const elapsed = clip.video ? (Date.now() + clockOffset - clip.startedAt) / 1000
        : clip.offset + (Date.now() - loadAt) / 1000;
      if (elapsed > 0.08 && Number.isFinite(el.duration) && el.duration > 0) {
        el.currentTime = el.loop ? elapsed % el.duration : Math.min(el.duration, elapsed);
      }
      el.play().then(() => {
        if (player === el && failedKey === key) {
          failedKey = null;
          failedCount = 0;
        }
      }).catch((error) => {
        if (error.name === 'NotAllowedError' && player === el && !el.muted) {
          // A regular browser may block autoplay. Keep video visible and retry on user input.
          el.muted = true;
          el.play().then(() => {
            if (player === el && failedKey === key) {
              failedKey = null;
              failedCount = 0;
            }
          }).catch(fail);
        } else fail();
      });
    }
    el.onloadedmetadata = () => {
      if (player !== el) return;
      const delay = clip.video ? clip.startedAt - Date.now() - clockOffset : 0;
      if (delay > 0) playbackTimer = setTimeout(play, delay);
      else play();
    };
    // Recover synchronization after a buffering stall without seeking on every state change.
    if (clip.video) el.ontimeupdate = () => {
      if (player !== el || el.seeking || el.paused || el.readyState < 3) return;
      if (!Number.isFinite(el.duration) || el.duration <= 0) return;
      const elapsed = Math.max(0, (Date.now() + clockOffset - clip.startedAt) / 1000);
      const desired = el.loop ? elapsed % el.duration : Math.min(el.duration, elapsed);
      if (computeLoopDrift(el.currentTime, desired, el.duration, el.loop) > 0.4) el.currentTime = desired;
    };
    canvas.append(el);
    el.src = clip.path;
  }

  function sync(snapshot, sceneId) {
    state = snapshot;
    scene = sceneId;
    updateClockOffset(state.serverNow);
    retryMissingSounds();
    refresh();
  }

  function beginCue(volume, result = false) {
    musicWanted = result;
    stopCues();
    if (master) master.gain.value = volume ?? 0.25;
    if (result && active()) startMusic();
  }

  if (canvas) {
    prepareAudio();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('obsSourceActiveChanged', (event) => { obsActive = event.detail.active; refresh(); });
    window.addEventListener('pagehide', () => { clearTimeout(nextClip); clearTimeout(retryTimer); stopCues(); release(); signature = null; });
    window.addEventListener('pageshow', () => { failedKey = null; failedCount = 0; refresh(); });
    window.addEventListener('pointerdown', () => {
      if (player && !silent) player.muted = false;
      if (context?.state === 'suspended') context.resume().catch(() => {});
    });
    let wasOffline = canvas.classList.contains('is-offline');
    new MutationObserver(() => {
      const offline = canvas.classList.contains('is-offline');
      if (wasOffline && !offline) {
        failedKey = null;
        failedCount = 0;
        retryMissingSounds();
      }
      wasOffline = offline;
      refresh();
    }).observe(canvas, { attributes: true, attributeFilter: ['class'] });
  }
  window.StudioMedia = {
    render, bind, volume, sync, beginCue, effect,
    previewSongId: () => currentSongId,
    _computeLoopDrift: computeLoopDrift,
  };
})();
