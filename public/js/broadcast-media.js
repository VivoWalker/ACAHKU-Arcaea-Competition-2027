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
  const effectNames = ['story_transition', 'beyond_progress_display', 'course_complete', '2_mp_readyscreen', '3_mp_player_ready', 'song_confirm',
    'item_cancel', 'item_click', '8_mp_notification', 'menu_in_short', 'shutter_close', 'shutter_open', 'track_clear', 'track_pure',
    'track_fail', 'grade_appear', '6_mp_player_score', '6.2_winner_appear'];
  const playing = new Set();
  const failedSounds = new Map();
  let lastSoundRetryAt = 0;
  // Only the Program source owns the mix. A profile is [loop, entry cue].
  const profiles = {
    'rules-briefing': ['story', 'story_transition'],
    'intermission': ['story', 'menu_in_short'],
    'grand-final-video': ['title_core', 'story_transition'],
    'qualifier-processing': ['mainmenu_vs', '8_mp_notification'],
    'double-elimination-processing': ['mainmenu_vs', '8_mp_notification'],
    'qualifier-result': ['result_core', '6_mp_player_score'],
    'qualifier-standings': ['result_core', 'beyond_progress_display'],
    'match-call': ['course', 'item_click'],
    'bracket': ['course', 'beyond_progress_display'],
    'result': ['result_core', 'grade_appear'],
    'grand-final-totals': ['result_core', '6_mp_player_score'],
    'final-standings': ['course_success', 'course_complete'],
    'qualifier-waiting': ['mainmenu_vs', '2_mp_readyscreen'],
    'double-elimination-waiting': ['mainmenu_vs', '3_mp_player_ready'],
    'song-selection': ['mainmenu_vs', 'menu_in_short'],
    'grand-final-announcement': ['course', '2_mp_readyscreen'],
    'song-vote': ['course', '8_mp_notification'],
    'qualifier-tiebreak-announcement': ['course', 'song_confirm'],
    'double-elimination-tiebreak-announcement': ['course', 'song_confirm'],
    start: ['title_core', 'menu_in_short'],
    'song-result': ['result_vs'],
  };
  let context, master;
  const musicEnabled = !silent && query.get('bgm') !== '0';
  let blocked = true;
  const gameplay = id => id?.endsWith('-match');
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

  // Share in-flight decodes and retain only the three most recent music files.
  const musicCache = new Map();
  function musicFile(path) {
    let pending = musicCache.get(path);
    if (!pending) {
      pending = loadSound(path).then(buffer => {
        if (!buffer && musicCache.get(path) === pending) musicCache.delete(path);
        return buffer;
      });
    }
    musicCache.delete(path);
    musicCache.set(path,pending);
    if (musicCache.size > 3) musicCache.delete(musicCache.keys().next().value);
    return pending;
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
  }

  let generation = 0;
  let bed = null;
  const tails = new Set();
  let lastEffect = -Infinity;
  function stopBed(immediate) {
    const old = bed;
    bed = null;
    clearTimeout(old?.retryTimer);
    if (old?.bus) {
      const now = context.currentTime;
      const gain = old.bus.gain;
      if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now);
      else {
        const level = gain.value;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(level,now);
      }
      old.bus.gain.linearRampToValueAtTime(0, now + .32);
      for (const node of old.nodes) {
        tails.add(node);
        node.stop(now + .32);
      }
    }
    if (immediate) {
      for (const node of tails) node.stop();
      tails.clear();
    }
  }

  function stopCues() {
    generation++;
    for (const node of playing) node.stop();
    playing.clear();
    stopBed(true);
    lastEffect = -Infinity;
  }

  function warm(snapshot, target) {
    if (blocked || !context || !musicEnabled || !active() || snapshot.broadcast.audioVolume === 0 ||
        snapshot.broadcast.mediaCue?.scene === target || snapshot.broadcast.media?.bgm) return;
    const theme = profiles[target]?.[0];
    if (!theme || theme === bed?.theme) return;
    musicFile('bgm/' + theme + '_loop.ogg');
    if (theme === 'result_vs') musicFile('bgm/result_vs_full.ogg');
  }

  function guard(target, program) {
    blocked = target !== program || gameplay(target) || gameplay(program);
    if (!blocked) return;
    stopCues();
    release();
    signature = null;
    clearTimeout(nextClip);
    clearTimeout(retryTimer);
  }

  async function effect(name, level = .34) {
    if (blocked || player?.tagName === 'VIDEO' || !effects.has(name) || !active() || context.state !== 'running' || !master.gain.value) return;
    const token = generation;
    const start = context.currentTime;
    const buffer = await effects.get(name);
    const now = context.currentTime;
    const trackResult = scene === 'song-result' || scene === 'qualifier-result';
    const grade = name === 'grade_appear' && trackResult;
    // At high rehearsal speeds the gap can arrive before the opening tail ends.
    if (token === generation && trackResult && name === '6_mp_player_score') {
      for (const node of playing) {
        if (node.cueName !== 'shutter_open') continue;
        node.stop();
        playing.delete(node);
      }
    }
    if (!buffer || token !== generation || blocked || !active() || now-start > .15 ||
        now-lastEffect < .095 || playing.size >= (grade ? 3 : 2)) return;
    lastEffect = now;
    const node = context.createBufferSource();
    const gain = context.createGain();
    const accent = grade ? .15 : name === 'course_complete' ? .17 : name === 'song_confirm' ? .22 : .34;
    gain.gain.value = Math.min(accent,level);
    node.buffer = buffer;
    node.connect(gain).connect(master);
    node.cueName = name;
    playing.add(node);
    node.onended = () => playing.delete(node);
    // Let result and winner tails ring out. Shorten only repeatable UI cues.
    const shorten = buffer.duration > 3 && ['song_confirm','beyond_progress_display','2_mp_readyscreen'].includes(name);
    if (shorten) {
      gain.gain.setValueAtTime(gain.gain.value,now+2.3);
      gain.gain.linearRampToValueAtTime(0,now+2.9);
    }
    node.start();
    if (shorten) node.stop(now+2.9);
  }

  // Only the current theme may start after its decode completes.
  async function mix(theme, immediate) {
    if (!musicEnabled || !context) return;
    if (!theme || context.state !== 'running') {
      stopBed(immediate || context.state !== 'running');
      return;
    }
    const same = bed && bed.theme === theme;
    if (same && (!bed.retryAt || Date.now() < bed.retryAt)) return;
    const attempts = same ? bed.attempts + 1 : 1;
    stopBed(immediate);
    const next = bed = { theme, attempts, nodes: [] };
    const [loop, intro] = await Promise.all([
      musicFile('bgm/' + theme + '_loop.ogg'),
      theme === 'result_vs' ? musicFile('bgm/result_vs_full.ogg') : null,
    ]);
    if (bed !== next || blocked || !active()) return;
    if (!loop) {
      next.retryAt = attempts < 3 ? Date.now()+10000 : Infinity;
      if (attempts < 3) next.retryTimer = setTimeout(refresh,10010);
      return;
    }
    const start = context.currentTime + .02;
    const bus = next.bus = context.createGain();
    bus.connect(master);
    bus.gain.setValueAtTime(0,start);
    // Match the louder opening and the quieter score loop to the menu bed.
    const level = theme === 'title_core' ? .145 : theme === 'result_core' ? .22 :
      theme === 'story' ? .12 : .18;
    bus.gain.linearRampToValueAtTime(level,start+.42);
    function schedule(buffer, time, repeat) {
      const node = context.createBufferSource();
      node.buffer = buffer;
      node.loop = repeat;
      node.connect(bus);
      next.nodes.push(node);
      node.onended = () => {
        tails.delete(node);
        next.nodes = next.nodes.filter(n => n !== node);
      };
      node.start(time);
    }
    if (intro) schedule(intro,start,false);
    schedule(loop,start+(intro?.duration || 0),true);
  }

  function currentClip(now) {
    if (blocked || !state || !obsActive || document.hidden || scene !== state.scene || canvas.classList.contains('is-offline') || scene === 'rules-briefing') return;
    const { mediaCue, media, previewStartedAt } = state.broadcast;
    if (mediaCue?.scene === scene) {
      if (mediaCue.returnAt != null) {
        if (now >= mediaCue.returnAt) return { pending: true };
        nextClip = setTimeout(refresh, Math.ceil(mediaCue.returnAt - now) + 1);
      }
      const time = Math.max(0, (now - mediaCue.startedAt) / 1000);
      const loop = scene === 'intermission';
      if (loop || time < mediaCue.duration) {
        return { ...mediaCue, video: true, loop, offset: time % mediaCue.duration };
      }
      return;
    }
    if (scene.endsWith('-match')) return;
    if (scene === 'double-elimination-waiting') {
      const ready = state.broadcast.readyPreview;
      const match = state.tournament.matches.find(m => m.id === ready?.matchId);
      if (match && !match.isGrandFinal && !state.derived?.tie?.onAir &&
          match.id === state.tournament.currentMatchId && ready.slot === state.tournament.currentSongSlot &&
          match.songSelection.hostRevealed) {
        const track = media?.songs?.find(c => c.songId === match.songs[ready.slot]);
        if (track?.duration > 0) {
          const length = track.duration * 1000;
          const pass = Math.floor((now - ready.startedAt) / length);
          if (pass < 0) {
            nextClip = setTimeout(refresh, Math.ceil(ready.startedAt - now));
            return { pending: true };
          }
          if (pass < 2) {
            const startedAt = ready.startedAt + pass * length;
            nextClip = setTimeout(refresh, Math.ceil(startedAt + length - now) + 1);
            return { ...track, startedAt, offset: (now - startedAt) / 1000, loop: false };
          }
        }
      }
    }

    if (scene === 'song-selection' || scene === 'grand-final-announcement') {
      const id = scene === 'grand-final-announcement' ? 'GF' : state.tournament.currentMatchId;
      const cue = state.tournament.matches.find(m => m.id === id)?.songSelection.preview;
      let start = cue?.startedAt;
      if (Array.isArray(cue?.ids) && !state.broadcast.roulette.active) {
        for (const songId of cue.ids) {
          const clip = media?.songs?.find(c => c.songId === songId);
          if (!clip) continue;
          if (now < start) {
            nextClip = setTimeout(refresh, Math.ceil(start - now) + 1);
            return scene === 'song-selection' ? { pending: true } : undefined;
          }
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
      const id = state.derived.tie?.onAir ? state.derived.tie.songId : (second ? q.stage2Songs : q.stage1Songs)[q.currentSongSlot];
      const clip = id && media?.songs?.find(c => c.songId === id);
      if (clip) {
        const offset = Math.max(0, (now - (previewStartedAt || now)) / 1000) % clip.duration;
        return { ...clip, offset, loop: true, startedAt: previewStartedAt };
      }
    }
    if (scene === 'song-result' && context) return;
    if (media?.bgm && musicEnabled) return { ...media.bgm, loop: true, offset: 0 };
  }

  function release() {
    clearTimeout(playbackTimer);
    if (!player) return;
    player.onended = null;
    player.onerror = null;
    player.onloadedmetadata = null;
    player.ontimeupdate = null;
    player.pause();
    player.removeAttribute('src');
    player.load();
    player.remove();
    player = null;
  }

  function refresh() {
    clearTimeout(nextClip);
    clearTimeout(retryTimer);
    const clip = currentClip(Date.now() + clockOffset);
    if (master) {
      master.gain.value = state?.broadcast.audioVolume ?? .25;
      if (blocked || !active() || !master.gain.value || clip?.video) stopCues();
      else mix(clip ? null : profiles[scene]?.[0], Boolean(clip));
    }
    const song = clip?.songId ?? null;
    if (song !== currentSongId) {
      currentSongId = song;
      window.dispatchEvent(new CustomEvent('songpreview', { detail: { songId: song } }));
    }
    // A scheduled gap holds the BGM without mounting a media element.
    const key = clip && !clip.pending && localPath.test(clip.path) && (!silent || clip.video)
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
    if (clip.centerAt != null && clip.startedAt > Date.now() + clockOffset) el.style.visibility = 'hidden';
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
    if (clip.video && !clip.loop && clip.centerAt == null) el.onended = () => {
      if (player !== el) return;
      const remaining = clip.startedAt + clip.duration * 1000 - Date.now() - clockOffset;
      nextClip = setTimeout(refresh, Math.max(0, remaining) + 10);
    };
    function play() {
      if (player !== el) return;
      if (clip.centerAt != null) el.style.visibility = 'visible';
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

  function entrySound(snapshot, id) {
    if (id === 'result' || id === 'grand-final-totals') {
      const matchId = id === 'result' ? snapshot.tournament.currentMatchId : 'GF';
      if (snapshot.derived?.matchEvaluations?.[matchId]?.winner) return '6.2_winner_appear';
    }
    return profiles[id]?.[1];
  }

  function changeSound(before, after, id) {
    if (id === 'rules-briefing') {
      const step = after.broadcast.briefing?.stepId;
      if (step && (step !== before.broadcast.briefing?.stepId ||
          after.broadcast.briefing.seq !== before.broadcast.briefing?.seq)) {
        return ['A8','B6','D14','F8'].includes(step) ? 'grade_appear' : 'item_click';
      }
    }
    if ((id === 'bracket' || id === 'qualifier-standings') &&
        after.broadcast.cueSeq !== before.broadcast.cueSeq) return 'beyond_progress_display';
    if (id === 'song-vote' && before.vote?.phase !== after.vote?.phase) {
      return after.vote?.phase === 'Confirmed' ? 'song_confirm' : '8_mp_notification';
    }
    if (id === 'qualifier-waiting' || id === 'qualifier-result') {
      if (before.qualifier?.currentSongSlot !== after.qualifier?.currentSongSlot ||
          before.qualifier?.currentGroupIndex !== after.qualifier?.currentGroupIndex ||
          before.derived?.activeRound !== after.derived?.activeRound) {
        return id === 'qualifier-waiting' ? '3_mp_player_ready' : profiles[id][1];
      }
    }
    if (id === 'result' || id === 'grand-final-totals') {
      const key = id === 'result' ? after.tournament.currentMatchId : 'GF';
      const winner = s => s.derived?.matchEvaluations?.[key]?.winner;
      if (id === 'result' && before.tournament.currentMatchId !== key) return entrySound(after,id);
      if (winner(after) && !winner(before)) return '6.2_winner_appear';
      if (before.tournament.currentSongSlot !== after.tournament.currentSongSlot) return profiles[id][1];
    }
    if (['song-selection', 'grand-final-announcement', 'double-elimination-waiting'].includes(id)) {
      const match = s => s.tournament.matches.find(m =>
        m.id === (id === 'grand-final-announcement' ? 'GF' : s.tournament.currentMatchId));
      const prev = match(before), next = match(after);
      if (prev?.id !== next?.id) return profiles[id][1];
      if (!next) return;
      const a = prev.songSelection, b = next.songSelection;
      if ((!a.hostRevealed && b.hostRevealed) ||
          next.songs.slice(0,2).some((song,i) => song && song !== prev.songs[i])) return 'song_confirm';
      if (id === 'double-elimination-waiting' &&
          before.tournament.currentSongSlot !== after.tournament.currentSongSlot) return '3_mp_player_ready';
      if ((b.drawStartedAt && a.drawStartedAt !== b.drawStartedAt) ||
          (b.drawnPool?.length && b.drawnPool.some((song,i) => song !== a.drawnPool?.[i]))) return 'item_click';
      if (b.banDecided?.some((done,i) => done && !a.banDecided?.[i])) return 'item_cancel';
      if (after.broadcast.roulette?.active && !before.broadcast.roulette?.active) return 'item_click';
    }
  }

  function sync(snapshot, sceneId, reduced = false, opening = null) {
    const cue = !state || reduced || query.get('reduced') === '1' ? null :
      sceneId !== scene ? entrySound(snapshot,sceneId) : changeSound(state, snapshot, sceneId);
    guard(sceneId,snapshot.scene);
    if (sceneId !== scene) {
      generation++;
      for (const node of playing) {
        if (opening && node.cueName === 'shutter_close') continue;
        node.stop();
        playing.delete(node);
      }
      lastEffect = -Infinity;
    }
    state = snapshot;
    scene = sceneId;
    updateClockOffset(state.serverNow);
    retryMissingSounds();
    refresh();
    // A scene accent replaces the generic opening sound on the same frame.
    // Live qualifier results play the score accent at the gap reveal instead.
    const timed = sceneId === 'qualifier-result' && Number.isFinite(snapshot.broadcast.qualifierResultAt);
    const sound = timed ? opening : cue || opening;
    if (sound && player?.tagName !== 'VIDEO') effect(sound);
  }

  function beginCue(volume) {
    if (master) master.gain.value = volume ?? .25;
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
    render, bind, volume, guard, warm, sync, beginCue, effect,
    previewSongId: () => currentSongId,
    _computeLoopDrift: computeLoopDrift,
  };
})();
