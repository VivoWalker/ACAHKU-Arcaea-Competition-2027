/* Arcaea Broadcast Kit — UMD Motion Engine, Epoch Transition FSM & Crystal Beam WebGL
 * Compatible with Node unit testing (require) and browser overlays (window.ArcaeaMotion).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ArcaeaMotion = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const EASING = Object.freeze({
    sineOut: (t) => Math.sin((Math.max(0, Math.min(1, t)) * Math.PI) / 2),
    sineIn: (t) => 1 - Math.cos((Math.max(0, Math.min(1, t)) * Math.PI) / 2),
    sineInOut: (t) => -(Math.cos(Math.PI * Math.max(0, Math.min(1, t))) - 1) / 2,
    cubicOut: (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3),
    cubicIn: (t) => Math.pow(Math.max(0, Math.min(1, t)), 3),
    cubicInOut: (t) => {
      const p = Math.max(0, Math.min(1, t));
      return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    },
    outBack: (t) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      const p = Math.max(0, Math.min(1, t)) - 1;
      return 1 + c3 * p * p * p + c1 * p * p;
    },
  });

  function formatArcaeaScore(score) {
    if (score === null || score === undefined || !Number.isFinite(Number(score))) return '—';
    const clamped = Math.max(0, Math.round(Number(score)));
    const digits = String(clamped).padStart(8, '0');
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  }

  function formatScoreDiff(delta) {
    if (delta === null || delta === undefined || !Number.isFinite(Number(delta))) return '—';
    const d = Math.round(Number(delta));
    if (d === 0) return "±00'000'000";
    return `${d > 0 ? '+' : '-'}${formatArcaeaScore(Math.abs(d))}`;
  }

  function prefersReducedMotion() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getQueryConfig() {
    if (typeof window === 'undefined' || !window.location) {
      return { obs: false, bg: 'game', theme: 'conflict', speed: 1, reducedMotion: false };
    }
    const qp = new URLSearchParams(window.location.search);
    const speedRaw = parseFloat(qp.get('speed') || '1');
    return {
      obs: qp.get('obs') === '1',
      bg: qp.get('bg') || 'game',
      theme: qp.get('theme') || 'conflict',
      speed: Number.isFinite(speedRaw) ? Math.max(0.1, Math.min(5, speedRaw)) : 1,
      reducedMotion: qp.get('reduced') === '1' || prefersReducedMotion(),
    };
  }

  function mountStageFit(canvasEl, options) {
    if (!canvasEl || typeof window === 'undefined') return () => {};
    const cfg = options || {};
    const baseW = cfg.width || 1920;
    const baseH = cfg.height || 1080;
    function resize() {
      const vw = window.innerWidth || baseW;
      const vh = window.innerHeight || baseH;
      const scale = Math.min(vw / baseW, vh / baseH);
      canvasEl.style.transform = `scale(${scale})`;
    }
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }

  function applyEnvironmentFromQuery(canvasEl) {
    const cfg = getQueryConfig();
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.theme = cfg.theme;
      if (document.body) {
        document.body.classList.remove('obs-mode', 'bg-game', 'bg-dark', 'bg-checker', 'bg-light');
        if (cfg.obs) document.body.classList.add('obs-mode');
        else document.body.classList.add(`bg-${cfg.bg}`);
      }
    }
    if (canvasEl) mountStageFit(canvasEl);
    return cfg;
  }

  function createTimelineGroup(speedMultiplier) {
    let speed = Number.isFinite(speedMultiplier) && speedMultiplier > 0 ? speedMultiplier : 1;
    let epoch = 0;
    const rafs = new Set();
    const timers = new Set();

    function cancelAll() {
      epoch += 1;
      for (const id of rafs) {
        if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
      }
      rafs.clear();
      for (const id of timers) clearTimeout(id);
      timers.clear();
      return epoch;
    }

    function after(ms, fn) {
      const myEpoch = epoch;
      const wait = Math.max(0, ms / speed);
      const id = setTimeout(() => {
        timers.delete(id);
        if (myEpoch === epoch) fn();
      }, wait);
      timers.add(id);
      return id;
    }

    function animate(durationMs, easingFn, onFrame, onDone) {
      const myEpoch = epoch;
      const dur = Math.max(1, durationMs / speed);
      const ease = typeof easingFn === 'function' ? easingFn : EASING.cubicOut;
      const nowFn = typeof performance !== 'undefined' ? () => performance.now() : () => Date.now();
      const start = nowFn();
      function tick(ts) {
        if (myEpoch !== epoch) return;
        const raw = Math.min(1, (ts - start) / dur);
        onFrame(ease(raw), raw);
        if (raw < 1 && typeof requestAnimationFrame === 'function') {
          const rid = requestAnimationFrame(tick);
          rafs.add(rid);
        } else if (myEpoch === epoch && typeof onDone === 'function') {
          onDone();
        }
      }
      if (typeof requestAnimationFrame === 'function') {
        const rid = requestAnimationFrame(tick);
        rafs.add(rid);
      } else {
        onFrame(1, 1);
        if (typeof onDone === 'function') onDone();
      }
    }

    return {
      getEpoch: () => epoch,
      setSpeed: (s) => { speed = Math.max(0.1, Math.min(5, Number(s) || 1)); },
      cancelAll,
      after,
      animate,
    };
  }

  function createTransitionFSM(onStateChange) {
    let state = 'IDLE';
    let epoch = 0;
    const timers = new Set();
    const cb = typeof onStateChange === 'function' ? onStateChange : () => {};

    function setState(next, detail) {
      state = next;
      cb(next, epoch, detail || null);
    }

    function abort() {
      epoch += 1;
      for (const t of timers) clearTimeout(t);
      timers.clear();
      setState('IDLE', { aborted: true });
      return epoch;
    }

    function trigger(opts) {
      const cfg = opts || {};
      const myEpoch = ++epoch;
      for (const t of timers) clearTimeout(t);
      timers.clear();

      const closeMs = Number.isFinite(cfg.closeMs) ? cfg.closeMs : 360;
      const holdMs = Number.isFinite(cfg.holdMs) ? cfg.holdMs : 120;
      const openMs = Number.isFinite(cfg.openMs) ? cfg.openMs : 420;

      if (typeof cfg.onCloseStart === 'function') cfg.onCloseStart(myEpoch);
      setState('CLOSING');

      const t1 = setTimeout(() => {
        timers.delete(t1);
        if (myEpoch !== epoch) return;
        setState('COVERED');
        if (typeof cfg.onCovered === 'function') cfg.onCovered(myEpoch);

        const t2 = setTimeout(() => {
          timers.delete(t2);
          if (myEpoch !== epoch) return;
          setState('OPENING');
          if (typeof cfg.onOpenStart === 'function') cfg.onOpenStart(myEpoch);

          const t3 = setTimeout(() => {
            timers.delete(t3);
            if (myEpoch !== epoch) return;
            setState('IDLE');
            if (typeof cfg.onComplete === 'function') cfg.onComplete(myEpoch);
          }, openMs);
          timers.add(t3);
        }, holdMs);
        timers.add(t2);
      }, closeMs);
      timers.add(t1);

      return myEpoch;
    }

    return {
      getState: () => state,
      getEpoch: () => epoch,
      trigger,
      abort,
    };
  }

  function bindBroadcastSocket(socket, handlers) {
    if (!socket || typeof socket.on !== 'function') return () => {};
    const map = handlers || {};
    const offs = [];
    for (const [evt, fn] of Object.entries(map)) {
      if (typeof fn !== 'function') continue;
      socket.on(evt, fn);
      offs.push(() => socket.off && socket.off(evt, fn));
    }
    return () => offs.forEach((off) => off());
  }

  function mountCrystalBeamCanvas(canvasEl, options) {
    if (!canvasEl) {
      return { play() {}, setProgress() {}, destroy() {} };
    }
    const cfg = options || {};
    const w = cfg.width || 1920;
    const h = cfg.height || 1080;
    canvasEl.width = w;
    canvasEl.height = h;

    const gl = typeof canvasEl.getContext === 'function'
      ? canvasEl.getContext('webgl', { alpha: true, premultipliedAlpha: true })
      : null;
    let program = null;
    let vs = null;
    let fs = null;
    let buf = null;
    let uResLoc = null;
    let uProgLoc = null;
    let ctx2d = null;
    let rafId = null;
    const onContextLost = (event) => {
      event.preventDefault();
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      rafId = null;
    };

    if (gl) {
      const vsrc = 'attribute vec2 a_pos; varying vec2 v_uv; void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }';
      const fsrc = [
        'precision mediump float;',
        'varying vec2 v_uv;',
        'uniform vec2 u_resolution;',
        'uniform float u_progress;',
        'void main() {',
        '  vec2 screenPos = gl_FragCoord.xy / u_resolution;',
        '  float y = screenPos.y;',
        '  float ySin = 0.5 * (sin(y * 50.0) * 0.05 + sin(y * 70.0) * 0.05);',
        '  float targetX = u_progress + ySin + (y * 2.0 - 1.0);',
        '  float dist = distance(min(targetX, screenPos.x), targetX);',
        '  vec4 sceneColor = vec4(mix(vec3(0.24, 0.18, 0.34), vec3(0.19, 0.71, 0.87), v_uv.x * 0.5 + v_uv.y * 0.3), 0.94);',
        '  if (dist < 0.05) {',
        '    float withinDist = distance(dist, 0.025) / 0.025;',
        '    float barA = 1.0 - pow(withinDist, 0.65);',
        '    vec4 barResult = vec4(1.0) * barA;',
        '    gl_FragColor = dist < 0.025 ? sceneColor * (1.0 - barA) + barResult : barResult;',
        '  } else {',
        '    gl_FragColor = vec4(0.0);',
        '  }',
        '}',
      ].join('\n');

      function compile(type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
      }

      vs = compile(gl.VERTEX_SHADER, vsrc);
      fs = compile(gl.FRAGMENT_SHADER, fsrc);
      if (vs && fs) {
        program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.useProgram(program);
        buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(program, 'a_pos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        uResLoc = gl.getUniformLocation(program, 'u_resolution');
        uProgLoc = gl.getUniformLocation(program, 'u_progress');
        canvasEl.addEventListener?.('webglcontextlost', onContextLost);
      }
    } else if (typeof canvasEl.getContext === 'function') {
      ctx2d = canvasEl.getContext('2d');
    }

    function setProgress(u) {
      if (gl && program) {
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uResLoc, w, h);
        gl.uniform1f(uProgLoc, u);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, w, h);
        if (u > -1.05 && u < 2.15) {
          ctx2d.beginPath();
          for (let py = 0; py <= h; py += 6) {
            const y = 1 - py / h;
            const ySin = 0.025 * (Math.sin(y * 50) + Math.sin(y * 70));
            const x = (u + ySin + (2 * y - 1)) * w;
            if (py === 0) ctx2d.moveTo(0, 0);
            ctx2d.lineTo(x, py);
          }
          ctx2d.lineTo(0, h);
          ctx2d.closePath();
          ctx2d.fillStyle = 'rgba(62, 46, 86, 0.92)';
          ctx2d.fill();
          ctx2d.strokeStyle = 'rgba(255, 255, 255, 0.95)';
          ctx2d.lineWidth = 28;
          ctx2d.stroke();
        }
      }
    }

    function play(durationMs) {
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      const dur = Math.max(100, durationMs || 620);
      const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      function step(now) {
        const raw = Math.min(1, (now - t0) / dur);
        setProgress(-1.1 + 3.3 * EASING.cubicOut(raw));
        if (raw < 1 && typeof requestAnimationFrame === 'function') {
          rafId = requestAnimationFrame(step);
        } else {
          rafId = null;
          setProgress(-1.2);
        }
      }
      if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(step);
      else setProgress(-1.2);
    }

    function destroy() {
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      rafId = null;
      canvasEl.removeEventListener?.('webglcontextlost', onContextLost);
      if (gl) {
        if (!gl.isContextLost?.()) {
          setProgress(-1.2);
          if (buf) gl.deleteBuffer(buf);
          if (program) gl.deleteProgram(program);
          if (vs) gl.deleteShader(vs);
          if (fs) gl.deleteShader(fs);
        }
        buf = program = vs = fs = null;
      } else {
        setProgress(-1.2);
      }
    }

    return { play, setProgress, destroy, isWebGL: !!gl };
  }

  function runShutterTransition(shutterRootEl, onMidpoint, options) {
    const cfg = options || {};
    const shL = shutterRootEl ? shutterRootEl.querySelector('.shutter-l') : null;
    const shR = shutterRootEl ? shutterRootEl.querySelector('.shutter-r') : null;
    const seam = shutterRootEl ? shutterRootEl.querySelector('.shutter-seam') : null;
    const fsm = createTransitionFSM(cfg.onStateChange);

    fsm.trigger({
      closeMs: cfg.closeMs || 360,
      holdMs: cfg.holdMs || 140,
      openMs: cfg.openMs || 420,
      onCloseStart: () => {
        if (shL) {
          shL.style.transition = `transform ${cfg.closeMs || 360}ms cubic-bezier(0.22, 0.61, 0.36, 1)`;
          shL.style.transform = 'translate3d(0, 0, 0)';
        }
        if (shR) {
          shR.style.transition = `transform ${cfg.closeMs || 360}ms cubic-bezier(0.22, 0.61, 0.36, 1)`;
          shR.style.transform = 'translate3d(0, 0, 0)';
        }
      },
      onCovered: () => {
        if (seam) seam.style.opacity = '1';
        if (typeof onMidpoint === 'function') onMidpoint();
      },
      onOpenStart: () => {
        if (seam) seam.style.opacity = '0';
        if (shL) {
          shL.style.transition = `transform ${cfg.openMs || 420}ms cubic-bezier(0.22, 0.61, 0.36, 1)`;
          shL.style.transform = 'translate3d(-1440px, 0, 0)';
        }
        if (shR) {
          shR.style.transition = `transform ${cfg.openMs || 420}ms cubic-bezier(0.22, 0.61, 0.36, 1)`;
          shR.style.transform = 'translate3d(1120px, 0, 0)';
        }
      },
      onComplete: cfg.onComplete,
    });

    return fsm;
  }

  return {
    EASING,
    formatArcaeaScore,
    formatScoreDiff,
    prefersReducedMotion,
    getQueryConfig,
    mountStageFit,
    applyEnvironmentFromQuery,
    createTimelineGroup,
    createTransitionFSM,
    bindBroadcastSocket,
    mountCrystalBeamCanvas,
    runShutterTransition,
  };
});
