(function () {
  'use strict';

  function connect(role, status, label, receive) {
    const eventTitle = document.querySelector('[data-event-title]');
    let latestRevision = -1;
    let stream;
    let dialog;
    const endpoint = `/api/state?role=${role}`;

    function accept(state) {
      if (state.revision < latestRevision) return;
      latestRevision = state.revision;
      if (eventTitle && eventTitle.textContent !== state.event.title) eventTitle.textContent = state.event.title;
      receive(state);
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
            const response = await fetch(`/api/pair?role=${role}`, { method: 'POST',
              headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: form.elements.code.value.trim() }) });
            if (!response.ok) { message.textContent = (await response.json()).error; return; }
            message.textContent = '';
            form.reset();
            dialog.close();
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
      stream?.close();
      try {
        const response = await fetch(endpoint, { cache: 'no-store' });
        if (response.status === 401) { pair(); return; }
        if (!response.ok) throw new Error('Staff state unavailable.');
        latestRevision = -1;
        accept(await response.json());
        stream = new EventSource(`/api/events?scope=operator&role=${role}`);
        stream.addEventListener('state', (event) => {
          status.textContent = label;
          status.classList.remove('offline');
          accept(JSON.parse(event.data));
        });
        stream.onerror = () => {
          status.textContent = 'Reconnecting';
          status.classList.add('offline');
          if (stream.readyState === EventSource.CLOSED) setTimeout(start, 1500);
        };
      } catch {
        status.textContent = 'Reconnecting';
        status.classList.add('offline');
        setTimeout(start, 1500);
      }
    }
    start();
  }

  async function post(role, type, payload) {
    const response = await fetch(`/api/actions?role=${role}`, { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, payload }) });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || 'The action could not be saved.');
    return data.state;
  }

  window.StudioStaff = { connect, post };
})();
