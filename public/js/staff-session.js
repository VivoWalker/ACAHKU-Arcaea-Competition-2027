(function () {
  'use strict';

  let connected = false;
  const requestTimeout = () => AbortSignal.timeout(12_000);

  function connect(role, status, label, receive) {
    const eventTitle = document.querySelector('[data-event-title]');
    let latest;
    let stream;
    let dialog;
    let reconnectTimer = 0;
    let watchdogTimer = 0;
    let generation = 0;
    let reconnectAttempt = 0;
    let pausedForPageHide = false;
    const WATCHDOG_MS = 40_000;
    const endpoint = `/api/state?role=${role}`;

    function offline() {
      connected = false;
      status.textContent = 'Reconnecting';
      status.classList.add('offline');
    }

    function clearTimers() {
      clearTimeout(reconnectTimer);
      clearTimeout(watchdogTimer);
      reconnectTimer = 0;
      watchdogTimer = 0;
    }

    function scheduleReconnect(delayMs) {
      if (pausedForPageHide) return;
      clearTimers();
      stream?.close?.();
      stream = null;
      generation += 1;
      const delay = delayMs !== undefined
        ? delayMs
        : Math.min(10_000, 1500 * Math.pow(1.5, Math.min(reconnectAttempt++, 5)));
      reconnectTimer = setTimeout(start, delay);
    }

    function resetWatchdog(gen) {
      clearTimeout(watchdogTimer);
      watchdogTimer = setTimeout(() => {
        if (gen !== generation || pausedForPageHide) return;
        offline();
        scheduleReconnect(0);
      }, WATCHDOG_MS);
      watchdogTimer?.unref?.();
    }

    function accept(state) {
      // Only ordered, authoritative snapshots arrive here. A rollback makes
      // the desks' revision filters and any local drafts unsafe to reuse.
      if (latest && (state.revision < latest.revision ||
          (state.revision === latest.revision && (state.eventId !== latest.eventId || state.updatedAt !== latest.updatedAt)))) {
        offline();
        clearTimers();
        generation++;
        stream?.close();
        window.location.reload();
        return false;
      }
      latest = state;
      if (eventTitle && eventTitle.textContent !== state.event.title) eventTitle.textContent = state.event.title;
      receive(state);
      return true;
    }

    function pair() {
      if (!dialog) {
        dialog = document.createElement('dialog');
        dialog.className = 'studio-card';
        dialog.innerHTML = `<form><h2>${({control:'Broadcast control',scorekeeper:'Scorekeeper',host:'Host desk'})[role]}</h2>
          <p>Use this desk’s pairing code from the server terminal.</p>
          <label>Pairing code <input type="password" name="code" inputmode="numeric" required autocomplete="off" autofocus></label>
          <button class="btn primary">Connect</button><p role="status"></p></form>`;
        dialog.setAttribute('aria-label', 'Staff pairing');
        dialog.addEventListener('cancel', event => event.preventDefault());
        document.body.append(dialog);
        dialog.querySelector('form').addEventListener('submit', async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const message = form.querySelector('[role="status"]');
          const button = form.querySelector('button');
          button.disabled = true;
          try {
            const response = await fetch(`/api/pair?role=${role}`, { method: 'POST', signal: requestTimeout(),
              headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: form.elements.code.value.trim() }) });
            if (!response.ok) { message.textContent = (await response.json()).error; return; }
            message.textContent = '';
            form.reset();
            dialog.close();
            reconnectAttempt = 0;
            start();
          } catch {
            message.textContent = 'The tournament server is unavailable.';
          } finally {
            button.disabled = false;
          }
        });
      }
      if (!dialog.open) dialog.showModal();
    }

    async function start() {
      if (pausedForPageHide) return;
      clearTimers();
      stream?.close?.();
      stream = null;
      const gen = ++generation;
      try {
        const response = await fetch(endpoint, { cache: 'no-store', signal: requestTimeout() });
        if (gen !== generation) return;
        if (response.status === 401) { pair(); return; }
        if (!response.ok) throw new Error('Staff state unavailable.');
        const initialState = await response.json();
        if (gen !== generation) return;
        if (!accept(initialState)) return;
        const es = new EventSource(`/api/events?scope=operator&role=${role}`);
        stream = es;
        resetWatchdog(gen);
        es.addEventListener('open', () => {
          if (gen !== generation) return;
          reconnectAttempt = 0;
          resetWatchdog(gen);
        });
        es.addEventListener('ping', () => {
          if (gen !== generation) return;
          resetWatchdog(gen);
        });
        es.addEventListener('state', (event) => {
          if (gen !== generation) return;
          reconnectAttempt = 0;
          resetWatchdog(gen);
          if (!accept(JSON.parse(event.data))) return;
          connected = true;
          status.textContent = label;
          status.classList.remove('offline');
        });
        es.onerror = () => {
          if (gen !== generation) return;
          offline();
          if (es.readyState === EventSource.CLOSED) scheduleReconnect();
        };
      } catch {
        if (gen !== generation) return;
        offline();
        scheduleReconnect();
      }
    }

    window.addEventListener('offline', offline);
    window.addEventListener('pagehide', () => {
      offline();
      pausedForPageHide = true;
      clearTimers();
      stream?.close?.();
      stream = null;
      generation += 1;
    });
    window.addEventListener('pageshow', () => {
      if (!pausedForPageHide) return;
      pausedForPageHide = false;
      reconnectAttempt = 0;
      start();
    });
    window.addEventListener('online', () => {
      if (pausedForPageHide) return;
      if (!stream || stream.readyState === EventSource.CLOSED || status.classList.contains('offline')) {
        reconnectAttempt = 0;
        scheduleReconnect(0);
      }
    });
    start();
  }

  async function post(role, type, payload) {
    if (!connected) throw new Error('Wait for the desk to reconnect before making changes.');
    let response, data;
    try {
      response = await fetch(`/api/actions?role=${role}`, { method: 'POST', signal: requestTimeout(),
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, payload }) });
      data = await response.json();
    } catch {
      // A lost response does not mean the server failed to commit. Never replay.
      throw new Error('Save unconfirmed. Check the latest state before retrying.');
    }
    if (!response.ok || !data.ok) throw new Error(data.error || 'The action could not be saved.');
    return data.state;
  }

  window.StudioStaff = { connect, post };
})();
