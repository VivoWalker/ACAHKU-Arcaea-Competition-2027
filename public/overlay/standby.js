/* Opening B & Intermission A — Static skeleton + surgical SSE/timer sync.
 * Compatible with Node tests (require) and browser overlays (window.StandbyScene).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.StandbyScene = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const MONTHS = Object.freeze([
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]);
  const SCHOOL_NAME = 'The University of Hong Kong';

  let tickTimer = null;
  let activeRoot = null;
  let activeAnims = [];

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function formatEventDate(iso) {
    const text = String(iso ?? '').trim();
    if (!text) return '';
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
    if (!match) return text;
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return text;
    return `${day} ${MONTHS[month - 1]} ${match[1]}`;
  }

  function parseEventTitle(rawTitle) {
    const clean = String(rawTitle ?? '').replace(/\s+/g, ' ').trim();
    if (!clean || /^ACAHKU\s+Arcaea\s+Competition\s+2027$/i.test(clean)) {
      return { kicker: 'ACAHKU', wordmark: 'Arcaea', subtitle: 'Competition 2027', custom: false };
    }
    let match = /^ACAHKU\s+Arcaea\s+(.+)$/i.exec(clean);
    if (match) {
      return { kicker: 'ACAHKU', wordmark: 'Arcaea', subtitle: match[1].trim(), custom: false };
    }
    if (/^ACAHKU\s+Arcaea$/i.test(clean)) {
      return { kicker: 'ACAHKU', wordmark: 'Arcaea', subtitle: '', custom: false };
    }
    match = /^ACAHKU\s+(.+)$/i.exec(clean);
    if (match) {
      return { kicker: 'ACAHKU', wordmark: match[1].trim(), subtitle: '', custom: true };
    }
    match = /^Arcaea\s+(.+)$/i.exec(clean);
    if (match) {
      return { kicker: '', wordmark: 'Arcaea', subtitle: match[1].trim(), custom: false };
    }
    return { kicker: '', wordmark: clean, subtitle: '', custom: true };
  }

  function formatStandbyRemaining(targetAt, nowMs) {
    if (!Number.isFinite(targetAt)) {
      return { remaining: 0, text: '00:00', hms: false };
    }
    const diffMs = Math.max(0, targetAt - nowMs);
    const remaining = Math.max(0, Math.ceil(diffMs / 1000));
    if (remaining >= 3600) {
      const h = Math.floor(remaining / 3600);
      const m = Math.floor((remaining % 3600) / 60);
      const s = remaining % 60;
      return { remaining, text: `${h}:${pad2(m)}:${pad2(s)}`, hms: true };
    }
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    return { remaining, text: `${pad2(m)}:${pad2(s)}`, hms: false };
  }

  function nonDuplicatingVenue(venue, note) {
    const parts = String(venue ?? '').split('/').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return '';
    const lowerNote = String(note ?? '').trim().toLowerCase();
    if (!lowerNote) return parts.join(' / ');
    const filtered = parts.filter((part) => {
      const lowerPart = part.toLowerCase();
      if (lowerNote.includes(lowerPart)) return false;
      const room = /\b(UG\d+|room\s+\w+)\b/i.exec(part)?.[1]?.toLowerCase();
      return !(room && lowerNote.includes(room));
    });
    return filtered.join(' / ');
  }

  function computeWarmGlow(timer, nowMs) {
    if (!timer || !Number.isFinite(timer.targetAt)) return 0;
    const windowMs = Math.min(60000, Math.max(1000, Number(timer.durationMs) || 60000));
    const remainingMs = Math.max(0, timer.targetAt - nowMs);
    return remainingMs >= windowMs ? 0 : Math.min(1, 1 - remainingMs / windowMs);
  }

  function dividerSvg(color, width, gradId, opacityLine, opacityOuter, opacityInner) {
    const cx = width / 2;
    return `<svg viewBox="0 0 ${width} 24" width="${width}" height="24" fill="none">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="${width}" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${color}" stop-opacity="0"/>
          <stop offset="22%" stop-color="${color}" stop-opacity="${opacityLine}"/>
          <stop offset="46.4%" stop-color="${color}" stop-opacity="${opacityLine}"/>
          <stop offset="47.2%" stop-color="${color}" stop-opacity="0"/>
          <stop offset="52.8%" stop-color="${color}" stop-opacity="0"/>
          <stop offset="53.6%" stop-color="${color}" stop-opacity="${opacityLine}"/>
          <stop offset="78%" stop-color="${color}" stop-opacity="${opacityLine}"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <line x1="0" y1="12" x2="${width}" y2="12" stroke="url(#${gradId})" stroke-width="1.35"/>
      <polygon points="${cx},1 ${cx + 11},12 ${cx},23 ${cx - 11},12" stroke="${color}" stroke-opacity="${opacityOuter}" stroke-width="1.35" fill="none"/>
      <polygon points="${cx},5.5 ${cx + 6.5},12 ${cx},18.5 ${cx - 6.5},12" stroke="${color}" stroke-opacity="${opacityInner}" stroke-width="1.15" fill="none"/>
    </svg>`;
  }

  function ambientMarkup(pause) {
    if (pause) {
      return `<div class="sb-layer sb-ambient" aria-hidden="true">
        <svg class="sb-drift sb-drift-a" viewBox="0 0 1920 1080" fill="none">
          <g fill="#dfd7ff">
            <path d="M220 96l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" opacity="0.45"/>
            <path d="M845 142l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5z" opacity="0.32"/>
            <path d="M138 712l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5z" opacity="0.34"/>
            <circle cx="515" cy="92" r="2.2" opacity="0.36"/>
            <circle cx="1018" cy="210" r="2.0" opacity="0.28"/>
            <circle cx="942" cy="872" r="2.4" opacity="0.35"/>
          </g>
        </svg>
        <svg class="sb-drift sb-drift-b" viewBox="0 0 1920 1080" fill="none">
          <g fill="#f5d9ff">
            <path d="M684 118l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" opacity="0.30"/>
            <path d="M982 945l3 6.5 6.5 3-6.5 3-3 6.5-3-6.5-6.5-3 6.5-3z" opacity="0.38"/>
            <circle cx="176" cy="498" r="1.9" opacity="0.26"/>
            <circle cx="888" cy="368" r="2.1" opacity="0.32"/>
          </g>
        </svg>
      </div>`;
    }
    return `<div class="sb-layer sb-ambient" aria-hidden="true">
      <svg class="sb-drift sb-drift-a" viewBox="0 0 1920 1080" fill="none">
        <g fill="#fff8ff">
          <path d="M510 112l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" opacity="0.48"/>
          <path d="M1412 134l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" opacity="0.42"/>
          <ellipse cx="485" cy="798" rx="6" ry="3" transform="rotate(-24 485 798)" fill="#f3c6f2" opacity="0.42"/>
          <circle cx="1364" cy="942" r="2.3" opacity="0.45"/>
        </g>
      </svg>
      <svg class="sb-drift sb-drift-b" viewBox="0 0 1920 1080" fill="none">
        <g fill="#f7ebff">
          <path d="M748 88l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" opacity="0.34"/>
          <path d="M1186 96l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" opacity="0.36"/>
          <ellipse cx="1442" cy="765" rx="5.5" ry="2.8" transform="rotate(28 1442 765)" fill="#d6c8ff" opacity="0.38"/>
          <circle cx="524" cy="948" r="2.2" opacity="0.40"/>
        </g>
      </svg>
    </div>`;
  }

  function render(pause = false) {
    if (pause) {
      return `<section class="standby-scene is-intermission is-notimer" data-standby="intermission">
        <img class="sb-layer sb-bg" src="/assets/standby/intermission-bg.png" decoding="async" fetchpriority="high" alt="">
        ${ambientMarkup(true)}
        <img class="sb-layer sb-char sb-char-all" src="/assets/standby/intermission-chars.png" decoding="async" fetchpriority="high" alt="">
        <div class="sb-copy" data-sb="copy">
          <div class="sb-row sb-kicker" data-sb="kicker"></div>
          <div class="sb-row sb-wordmark" data-sb="wordmark"></div>
          <div class="sb-row sb-subtitle" data-sb="subtitle"></div>
          <div class="sb-row sb-divider" aria-hidden="true">${dividerSvg('#ffffff', 560, 'sbDivA', '0.62', '0.72', '0.58')}</div>
          <div class="sb-row sb-break-title" data-sb="break-title">Intermission</div>
          <div class="sb-timer-run" data-sb="timer-run">
            <div class="sb-row sb-timer-label">Resuming in</div>
            <div class="sb-row sb-timer-clock" data-sb="timer-clock"></div>
          </div>
          <div class="sb-row sb-timer-soon" data-sb="timer-soon">Resuming soon</div>
          <div class="sb-row sb-message" data-sb="message">
            <div class="sb-note" data-sb="note"></div>
            <div class="sb-venue" data-sb="venue"></div>
          </div>
        </div>
      </section>`;
    }
    return `<section class="standby-scene is-opening is-notimer" data-standby="start">
      <img class="sb-layer sb-bg" src="/assets/standby/opening-bg.png" decoding="async" fetchpriority="high" alt="">
      <div class="sb-layer sb-dawn-warm" data-sb="dawn-warm" aria-hidden="true"></div>
      ${ambientMarkup(false)}
      <img class="sb-layer sb-char sb-char-l" src="/assets/standby/opening-left-char.png" decoding="async" fetchpriority="high" alt="">
      <img class="sb-layer sb-char sb-char-r" src="/assets/standby/opening-right-char.png" decoding="async" fetchpriority="high" alt="">
      <div class="sb-copy" data-sb="copy">
        <div class="sb-row sb-kicker" data-sb="kicker"></div>
        <div class="sb-row sb-wordmark" data-sb="wordmark"></div>
        <div class="sb-row sb-subtitle" data-sb="subtitle"></div>
        <div class="sb-row sb-divider" aria-hidden="true">${dividerSvg('#4b2a68', 590, 'sbDivB', '0.72', '0.78', '0.64')}</div>
        <div class="sb-row sb-date" data-sb="date"></div>
        <div class="sb-row sb-school" data-sb="school">${SCHOOL_NAME}</div>
        <div class="sb-timer-run" data-sb="timer-run">
          <div class="sb-row sb-timer-label">Starting in</div>
          <div class="sb-row sb-timer-clock" data-sb="timer-clock"></div>
        </div>
        <div class="sb-row sb-timer-soon" data-sb="timer-soon">Starting soon</div>
        <div class="sb-row sb-notimer" data-sb="notimer">
          <div class="sb-notimer-hours" data-sb="notimer-hours"></div>
          <div class="sb-notimer-venue" data-sb="notimer-venue"></div>
          <div class="sb-event-msg" data-sb="notimer-msg"></div>
        </div>
        <div class="sb-row sb-footer" data-sb="footer">
          <div class="sb-footer-venue" data-sb="footer-venue"></div>
          <div class="sb-event-msg" data-sb="footer-msg"></div>
        </div>
      </div>
    </section>`;
  }

  function setText(el, value) {
    if (!el) return '';
    const text = String(value ?? '').trim();
    if (el.textContent !== text) el.textContent = text;
    el.hidden = !text;
    return text;
  }

  function renderClockDigits(el, text) {
    if (!el) return;
    const str = String(text ?? '');
    let sameShape = el.children.length === str.length;
    if (sameShape) {
      for (let i = 0; i < str.length; i++) {
        const expectColon = str[i] === ':';
        if (el.children[i].classList.contains('sb-colon') !== expectColon) {
          sameShape = false;
          break;
        }
      }
    }
    if (sameShape) {
      for (let i = 0; i < str.length; i++) {
        const span = el.children[i];
        if (span.textContent !== str[i]) span.textContent = str[i];
      }
      return;
    }
    const frag = el.ownerDocument.createDocumentFragment();
    for (const ch of str) {
      const span = el.ownerDocument.createElement('span');
      span.className = ch === ':' ? 'sb-colon' : 'sb-digit';
      span.textContent = ch;
      frag.appendChild(span);
    }
    el.replaceChildren(frag);
  }

  function clearTimerTick() {
    if (tickTimer !== null) {
      clearTimeout(tickTimer);
      tickTimer = null;
    }
  }

  function stopAnimations() {
    for (const anim of activeAnims) {
      try { anim.cancel(); } catch { /* ignore */ }
    }
    activeAnims = [];
  }

  function stop() {
    clearTimerTick();
    stopAnimations();
    activeRoot = null;
  }

  function enter(viewport, cfg = {}) {
    const rootEl = viewport?.querySelector?.('[data-standby]');
    if (!rootEl) return;
    const copy = rootEl.querySelector('[data-sb="copy"]');
    if (!copy) return;
    stopAnimations();
    if (cfg.reducedMotion || typeof copy.animate !== 'function') {
      copy.style.removeProperty('opacity');
      copy.style.removeProperty('transform');
      return;
    }
    const anim = copy.animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 720, easing: 'cubic-bezier(0.22, 0.72, 0.2, 1)', fill: 'both' }
    );
    activeAnims.push(anim);
    anim.onfinish = anim.oncancel = () => {
      if (copy.isConnected) {
        copy.style.removeProperty('opacity');
        copy.style.removeProperty('transform');
      }
      activeAnims = activeAnims.filter((item) => item !== anim);
    };
  }

  function sync(viewport, st, pause = false, opts = {}) {
    const rootEl = viewport?.querySelector?.('[data-standby]');
    if (!rootEl) return;
    const sceneKey = pause ? 'intermission' : 'start';
    const { cfg = {}, now = Date.now, replaced = false, covered = false } = opts;

    activeRoot = rootEl;
    if (replaced) {
      for (const img of rootEl.querySelectorAll('img')) {
        img.decode?.().catch(() => {});
      }
      const copy = rootEl.querySelector('[data-sb="copy"]');
      if (copy) {
        if (covered && !cfg.reducedMotion) {
          copy.style.opacity = '0';
          copy.style.transform = 'translateY(8px)';
        } else if (cfg.reducedMotion) {
          copy.style.removeProperty('opacity');
          copy.style.removeProperty('transform');
        }
      }
    }

    const q = (sel) => rootEl.querySelector(`[data-sb="${sel}"]`);
    const ev = st?.event || {};
    const parsed = parseEventTitle(ev.title);
    const hasKicker = Boolean(setText(q('kicker'), parsed.kicker));
    setText(q('wordmark'), parsed.wordmark);
    const hasSub = Boolean(setText(q('subtitle'), parsed.subtitle));

    rootEl.classList.toggle('is-custom-title', parsed.custom);
    rootEl.classList.toggle('is-long-title', parsed.wordmark.length > 26);
    rootEl.classList.toggle('is-xl-title', parsed.wordmark.length > 42);
    rootEl.classList.toggle('has-no-kicker', !hasKicker);
    rootEl.classList.toggle('has-no-subtitle', !hasSub);

    const venue = String(ev.venue ?? '').trim();
    if (pause) {
      const noteText = String(st?.broadcast?.intermissionNote ?? '').trim();
      const noteEl = q('note');
      setText(noteEl, noteText);
      const cjkCount = (noteText.match(/[\u3000-\u9fff\uf900-\ufaff]/g) || []).length;
      if (noteEl) {
        noteEl.classList.toggle('is-long', noteText.length > 52 || cjkCount > 24);
        noteEl.classList.toggle('is-xl', noteText.length > 96 || cjkCount > 48);
      }
      const dedupedVenue = nonDuplicatingVenue(venue, noteText);
      const hasVenue = Boolean(setText(q('venue'), dedupedVenue));
      const msgEl = q('message');
      if (msgEl) msgEl.hidden = !noteText && !hasVenue;
    } else {
      const dateStr = formatEventDate(ev.date);
      const hasDate = Boolean(setText(q('date'), dateStr));
      rootEl.classList.toggle('has-no-date', !hasDate);
      const hours = String(ev.time ?? '').trim();
      const msg = String(ev.message ?? '').trim();
      setText(q('notimer-hours'), hours);
      setText(q('notimer-venue'), venue);
      setText(q('notimer-msg'), msg);
      setText(q('footer-venue'), venue);
      setText(q('footer-msg'), msg);
      const notimerEl = q('notimer');
      if (notimerEl) notimerEl.hidden = !hours && !venue && !msg;
      const footerEl = q('footer');
      if (footerEl) footerEl.hidden = !venue && !msg;
    }

    const timer = st?.broadcast?.standbyTimers?.[sceneKey] ?? null;
    const hasTimer = Boolean(timer && Number.isFinite(timer.targetAt));
    const clockEl = q('timer-clock');
    const warmEl = pause ? null : q('dawn-warm');

    function updateTimer() {
      clearTimerTick();
      if (!rootEl.isConnected || rootEl !== activeRoot) return;
      if (!hasTimer) {
        rootEl.classList.add('is-notimer');
        rootEl.classList.remove('is-running', 'is-soon');
        clockEl?.classList.remove('is-hms');
        if (warmEl) warmEl.style.opacity = '0';
        return;
      }
      const nowMs = now();
      const { remaining, text, hms } = formatStandbyRemaining(timer.targetAt, nowMs);
      rootEl.classList.remove('is-notimer');
      rootEl.classList.toggle('is-running', remaining > 0);
      rootEl.classList.toggle('is-soon', remaining === 0);
      clockEl?.classList.toggle('is-hms', hms);
      if (remaining > 0) renderClockDigits(clockEl, text);
      if (warmEl) {
        warmEl.style.opacity = cfg.reducedMotion ? '0' : (computeWarmGlow(timer, nowMs) * 0.22).toFixed(3);
      }
      if (remaining > 0) {
        const remMs = Math.max(0, timer.targetAt - nowMs);
        const delay = Math.max(25, (remMs % 1000) || 1000);
        tickTimer = setTimeout(updateTimer, delay);
      }
    }

    updateTimer();
  }

  return {
    render,
    sync,
    enter,
    stop,
    formatEventDate,
    parseEventTitle,
    formatStandbyRemaining,
    nonDuplicatingVenue,
    computeWarmGlow,
  };
});
