/**
 * Arcaea Motion & Broadcast Runtime Engine (WP-08)
 * Pure ES6/UMD zero-dependency runtime aligned with ANIMATION_CATALOG.json & 07-Scene-Transitions.md.
 * Supports:
 *  - Deterministic apostrophe score formatting (09'123'456 / +00'123'456)
 *  - Verified Cocos2d-x TweenType -> CSS cubic-bezier easing table
 *  - 6-State Broadcast Transition FSM (IDLE -> EXITING -> COVERED_SWAP -> ENTERING -> COMPLETE + RECOVERING)
 *  - Epoch preemption on rapid re-triggers, animation interruption cleanup, Pause/Resume & Speed scaling
 *  - ACAHKU Reference Broadcast Socket.IO event adapter
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ArcaeaMotion = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const EASING = {
    Linear: 'linear',
    Sine_EaseIn: 'cubic-bezier(0.470, 0.000, 0.745, 0.715)',
    Sine_EaseOut: 'cubic-bezier(0.390, 0.575, 0.565, 1.000)',
    Sine_EaseInOut: 'cubic-bezier(0.445, 0.050, 0.550, 0.950)',
    Quad_EaseIn: 'cubic-bezier(0.550, 0.085, 0.680, 0.530)',
    Quad_EaseOut: 'cubic-bezier(0.250, 0.460, 0.450, 0.940)',
    Cubic_EaseIn: 'cubic-bezier(0.550, 0.055, 0.675, 0.190)',
    Cubic_EaseOut: 'cubic-bezier(0.215, 0.610, 0.355, 1.000)',
    Cubic_EaseInOut: 'cubic-bezier(0.645, 0.045, 0.355, 1.000)',
    Quart_EaseOut: 'cubic-bezier(0.165, 0.840, 0.440, 1.000)',
    Quint_EaseOut: 'cubic-bezier(0.230, 1.000, 0.320, 1.000)',
    Expo_EaseOut: 'cubic-bezier(0.190, 1.000, 0.220, 1.000)'
  };

  /** Formats 8+ digit integer scores using Arcaea apostrophe notation: 09'984'120 */
  function formatArcaeaScore(score, padDigits = 8) {
    const n = Math.max(0, Math.round(Number(score) || 0));
    const padded = String(n).padStart(padDigits, '0');
    return padded.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  }

  /** Formats signed differential with leading +/- and apostrophes: +00'124'500 */
  function formatScoreDiff(diff) {
    const n = Math.round(Number(diff) || 0);
    const sign = n >= 0 ? '+' : '-';
    return sign + formatArcaeaScore(Math.abs(n), 8);
  }

  function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Scale 1920x1080 logical canvas into arbitrary host container */
  function mountStageFit(canvasEl) {
    if (!canvasEl || typeof window === 'undefined') return function () {};
    function fit() {
      const w = window.innerWidth || 1920;
      const h = window.innerHeight || 1080;
      const scale = Math.min(w / 1920, h / 1080);
      canvasEl.style.transform = 'scale(' + scale.toFixed(6) + ')';
    }
    fit();
    window.addEventListener('resize', fit);
    return function () { window.removeEventListener('resize', fit); };
  }

  /** Inspect query flags cleanly: ?obs=1&theme=conflict&bg=checker&speed=1 */
  function getQueryConfig() {
    if (typeof window === 'undefined') {
      return { obs: false, theme: 'conflict', bg: 'checker', speed: 1 };
    }
    const p = new URLSearchParams(window.location.search);
    const obs = p.get('obs') === '1';
    const theme = ['light', 'conflict', 'beyond'].includes(p.get('theme')) ? p.get('theme') : 'conflict';
    const defaultBg = (typeof document !== 'undefined' && document.body && document.body.dataset.defaultBg) || 'game';
    const bg = obs ? 'transparent' : (p.get('bg') || defaultBg);
    const sp = parseFloat(p.get('speed'));
    const speed = Number.isFinite(sp) && sp > 0 && sp <= 5 ? sp : 1;
    return { obs, theme, bg, speed };
  }

  function applyEnvironmentFromQuery(canvasEl) {
    if (typeof document === 'undefined') return getQueryConfig();
    const cfg = getQueryConfig();
    document.documentElement.setAttribute('data-theme', cfg.theme);
    document.body.classList.remove('obs-mode', 'bg-game', 'bg-checker', 'bg-dark', 'bg-light');
    if (cfg.obs) {
      document.body.classList.add('obs-mode');
    } else {
      document.body.classList.add('bg-' + (cfg.bg === 'transparent' ? 'game' : cfg.bg));
    }
    if (canvasEl) mountStageFit(canvasEl);
    return cfg;
  }

  /** Managed Animation Group supporting speed, pause, resume, seekProgress & clean cancellation */
  function createTimelineGroup(initialSpeed = 1) {
    let anims = [];
    let speed = initialSpeed;
    let paused = false;

    function track(anim) {
      if (!anim) return null;
      anim.playbackRate = speed;
      if (paused) anim.pause();
      anims.push(anim);
      return anim;
    }

    function cancelAll() {
      for (const a of anims) {
        try { a.cancel(); } catch (_) {}
      }
      anims = [];
    }

    function pause() {
      paused = true;
      for (const a of anims) {
        try { a.pause(); } catch (_) {}
      }
    }

    function resume() {
      paused = false;
      for (const a of anims) {
        try { a.play(); } catch (_) {}
      }
    }

    function setSpeed(next) {
      speed = Math.max(0.1, Math.min(5, Number(next) || 1));
      for (const a of anims) {
        try { a.playbackRate = speed; } catch (_) {}
      }
    }

    function seekFraction(frac) {
      const f = Math.max(0, Math.min(1, Number(frac) || 0));
      for (const a of anims) {
        try {
          const eff = a.effect;
          if (!eff) continue;
          const t = eff.getComputedTiming();
          const total = (Number(t.delay) || 0) + (Number(t.duration) || 0) * (Number(t.iterations) || 1);
          if (Number.isFinite(total) && total > 0) {
            a.currentTime = f * total;
          }
        } catch (_) {}
      }
    }

    return {
      track,
      cancelAll,
      pause,
      resume,
      setSpeed,
      seekFraction,
      getSpeed: () => speed,
      isPaused: () => paused,
      count: () => anims.length
    };
  }

  /**
   * Engineered 6-State Broadcast Transition FSM (07-Scene-Transitions.md)
   * States: IDLE | EXITING | COVERED_SWAP | ENTERING | COMPLETE | RECOVERING
   */
  function createTransitionFSM(opts) {
    const config = Object.assign({
      closeMs: 420,
      holdMs: 120,
      openMs: 420,
      swapTimeoutMs: 180,
      onStateChange: function () {}
    }, opts || {});

    let state = 'IDLE';
    let epoch = 0;
    let lastRev = -1;
    let currentScene = null;
    let pendingPayload = null;
    let speed = 1;
    let paused = false;
    let activeTimers = new Set();
    let group = createTimelineGroup(1);

    function setState(next) {
      state = next;
      config.onStateChange(state, { epoch, lastRev, currentScene });
    }

    function schedule(fn, ms) {
      return new Promise((resolve) => {
        const scaled = Math.max(0, Math.round(ms / speed));
        const id = setTimeout(() => {
          activeTimers.delete(id);
          resolve(fn());
        }, scaled);
        activeTimers.add(id);
      });
    }

    function clearTimers() {
      for (const id of activeTimers) clearTimeout(id);
      activeTimers.clear();
    }

    async function runShutterTransition(payload) {
      const rev = Number(payload && payload.rev);
      if (Number.isFinite(rev) && rev <= lastRev && payload.scene === currentScene) {
        return { skipped: true, reason: 'idempotent_same_rev' };
      }
      if (Number.isFinite(rev)) lastRev = rev;

      // Rapid interrupt / preemption: if already in EXITING or COVERED_SWAP, seamlessly swap target without restarting close
      if (state === 'EXITING' || state === 'COVERED_SWAP') {
        pendingPayload = payload;
        return { queuedInEpoch: epoch };
      }

      epoch += 1;
      const myEpoch = epoch;
      pendingPayload = payload;
      clearTimers();
      group.cancelAll();

      if (prefersReducedMotion() || (payload && payload.instant)) {
        setState('COVERED_SWAP');
        if (config.onSwap) await Promise.resolve(config.onSwap(pendingPayload, myEpoch));
        currentScene = pendingPayload.scene;
        setState('COMPLETE');
        setState('IDLE');
        return { instant: true, epoch: myEpoch };
      }

      setState('EXITING');
      if (config.onClose) {
        await Promise.resolve(config.onClose(group, config.closeMs, EASING.Cubic_EaseOut, myEpoch));
      }
      if (epoch !== myEpoch) return { preempted: true };

      setState('COVERED_SWAP');
      const swapPromise = config.onSwap ? Promise.resolve(config.onSwap(pendingPayload, myEpoch)) : Promise.resolve();
      const timeoutGuard = new Promise((res) => schedule(res, config.swapTimeoutMs));
      await Promise.race([swapPromise, timeoutGuard]);
      await schedule(() => {}, config.holdMs);
      if (epoch !== myEpoch) return { preempted: true };

      currentScene = pendingPayload ? pendingPayload.scene : currentScene;
      setState('ENTERING');
      if (config.onOpen) {
        await Promise.resolve(config.onOpen(group, config.openMs, EASING.Cubic_EaseInOut, myEpoch));
      }
      if (epoch !== myEpoch) return { preempted: true };

      setState('COMPLETE');
      setState('IDLE');
      return { completed: true, epoch: myEpoch };
    }

    function resetImmediate() {
      epoch += 1;
      clearTimers();
      group.cancelAll();
      if (config.onReset) config.onReset();
      setState('IDLE');
    }

    function recoverSnapshot(snapshot) {
      setState('RECOVERING');
      resetImmediate();
      if (snapshot && snapshot.scene) currentScene = snapshot.scene;
      if (snapshot && Number.isFinite(Number(snapshot.rev))) lastRev = Number(snapshot.rev);
      if (config.onSwap) config.onSwap(snapshot, epoch);
      setState('IDLE');
    }

    return {
      trigger: runShutterTransition,
      reset: resetImmediate,
      recoverSnapshot,
      setSpeed: (s) => { speed = Math.max(0.1, Math.min(5, Number(s) || 1)); group.setSpeed(speed); },
      pause: () => { paused = true; group.pause(); },
      resume: () => { paused = false; group.resume(); },
      getState: () => ({ state, epoch, lastRev, currentScene, speed, paused }),
      timelineGroup: group
    };
  }

  /** Socket.IO Adapter compatible with ACAHKU /overlay namespace */
  function bindBroadcastSocket(socket, handlers) {
    if (!socket || typeof socket.on !== 'function') return function () {};
    let lastRev = -1;
    function onState(payload) {
      if (!payload || typeof payload !== 'object') return;
      if (typeof payload.rev === 'number' && payload.rev <= lastRev) return;
      if (typeof payload.rev === 'number') lastRev = payload.rev;
      if (handlers && handlers.onState) handlers.onState(payload);
    }
    function onCue(cue) {
      if (handlers && handlers.onCue) handlers.onCue(cue);
    }
    socket.on('state', onState);
    socket.on('broadcast-cue', onCue);
    return function () {
      if (typeof socket.off === 'function') {
        socket.off('state', onState);
        socket.off('broadcast-cue', onCue);
      }
    };
  }

  return {
    EASING,
    formatArcaeaScore,
    formatScoreDiff,
    prefersReducedMotion,
    mountStageFit,
    getQueryConfig,
    applyEnvironmentFromQuery,
    createTimelineGroup,
    createTransitionFSM,
    bindBroadcastSocket
  };
}));
