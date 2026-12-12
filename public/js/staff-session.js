(function () {
  'use strict';

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

  function toast(target, msg, isError = false) {
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    if (!el) return;
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle('error', Boolean(isError));
    clearTimeout(el._toastTimer);
    el._toastTimer = setTimeout(() => { el.hidden = true; }, 4000);
  }

  function waitText(player, serverNow) {
    if (!player) return '';
    if (player.dq) return player.dqReason ? `DQ (${player.dqReason})` : 'DQ';
    if (!Number.isFinite(player.absentUntil)) return '';
    const rem = Math.max(0, Math.ceil((player.absentUntil - (serverNow || Date.now())) / 1000));
    return rem > 0 ? `Absent ${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}` : 'Wait expired';
  }

  function bindFocusGuard(container, onFlush) {
    let pending = false;
    let lastKey = '';
    const editing = () => {
      const a = document.activeElement;
      return Boolean(a && container?.contains(a) && ['INPUT', 'SELECT', 'TEXTAREA'].includes(a.tagName));
    };
    container?.addEventListener('focusout', () => {
      setTimeout(() => { if (pending && !editing()) { pending = false; onFlush(); } }, 0);
    });
    return {
      sync(key) { pending = false; lastKey = key; },
      defer(nextKey) {
        const same = nextKey === lastKey;
        lastKey = nextKey;
        if (same && editing()) { pending = true; return true; }
        pending = false;
        return false;
      },
    };
  }

  async function post(role, type, payload = {}) {
    const res = await fetch(`/api/actions?role=${encodeURIComponent(role)}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new Error(data.error || `Request failed (${res.status})`);
    return data.state;
  }

  function renderPairBar(role, onPaired) {
    const wrap = document.querySelector('.studio-wrap') || document.body;
    let bar = document.getElementById('staffPairBar');
    if (!bar) {
      bar = document.createElement('form');
      bar.id = 'staffPairBar';
      bar.className = 'pair-bar';
      bar.innerHTML = `
        <div class="field"><label>Staff Pairing Code (${esc(role.toUpperCase())})</label><input name="code" type="password" autocomplete="off" placeholder="Enter pairing code printed on server stdout"></div>
        <button type="submit" class="btn primary">Pair Desk</button>
        <span data-pair-err style="font-size:13px;color:var(--studio-rose);"></span>
      `;
      const topbar = wrap.querySelector('.studio-topbar');
      if (topbar) topbar.insertAdjacentElement('afterend', bar);
      else wrap.prepend(bar);
      bar.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = bar.querySelector('[data-pair-err]');
        const code = bar.code.value.trim();
        errEl.textContent = '';
        const res = await fetch(`/api/pair?role=${encodeURIComponent(role)}`, {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          errEl.textContent = j.error || 'Invalid pairing code.';
          return;
        }
        bar.remove();
        onPaired();
      });
    }
    return bar;
  }

  function connect(role, statusEl, liveLabel, onState) {
    let es = null;
    const setStatus = (text, offline) => {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.classList.toggle('offline', Boolean(offline));
    };

    const startSse = () => {
      es?.close();
      es = new EventSource(`/api/events?scope=operator&role=${encodeURIComponent(role)}`, { withCredentials: true });
      es.addEventListener('state', (evt) => {
        setStatus(liveLabel || 'SSE LIVE', false);
        try { onState(JSON.parse(evt.data)); } catch {}
      });
      es.onerror = () => setStatus('SSE RECONNECTING', true);
    };

    async function bootstrap() {
      const codeParam = new URLSearchParams(location.search).get('code');
      if (codeParam) {
        await fetch(`/api/pair?role=${encodeURIComponent(role)}`, {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: codeParam }),
        }).catch(() => {});
      }
      const res = await fetch(`/api/state?role=${encodeURIComponent(role)}`, { credentials: 'same-origin' });
      if (res.status === 401) {
        setStatus('PAIRING REQUIRED', true);
        renderPairBar(role, bootstrap);
        return;
      }
      if (res.ok) {
        setStatus(liveLabel || 'SSE LIVE', false);
        onState(await res.json());
      }
      startSse();
    }

    bootstrap().catch(() => setStatus('OFFLINE', true));
    return () => es?.close();
  }

  window.StudioStaff = window.StudioUI = { connect, post, esc, toast, bindFocusGuard, waitText };
})();
