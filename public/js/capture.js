(function () {
  'use strict';

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  // These are the inside edges of the OBS openings on the 1920 × 1080 canvas.
  function windows(scope, count) {
    if (scope !== 'qualifier') {
      return [48, 1024].map((x, i) => ({ i, x, y: 223, w: 848, h: 636 }));
    }
    const pair = count === 2;
    const w = pair ? 768 : 592;
    const h = w * 3 / 4;
    const n = pair ? 2 : 3;
    const gap = 28;
    const left = (1920 - n * w - (n - 1) * gap) / 2;
    return Array.from({ length: n }, (_, i) => ({
      i, x: left + (w + gap) * i, y: (pair ? 510 : 515) - h / 2, w, h,
    }));
  }

  function apertures(state, scope) {
    const group = state.derived?.linkPlayGroups?.[state.qualifier?.currentGroupIndex];
    const tie = state.derived?.tie;
    const areas = windows(scope, tie?.onAir ? tie.groups[tie.index].length : group?.players.length);
    const mask = areas.map(({ i, x, y, w, h }) =>
      `<rect data-aperture-window="capture-${i + 1}" x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>`).join('');
    const frames = state.broadcast?.showCaptureFrames === false ? '' : areas.map(({ i, x, y, w, h }) =>
      `<rect class="feed-rim feed-${i}" x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${h + 2}"/>
       <path class="feed-corners feed-${i}" d="M${x - 2} ${y + 24}v-26h48 M${x + w + 2} ${y + h - 24}v26h-48"/>`).join('');
    // Mask both background images as one layer to keep the OBS windows transparent.
    const backdrop = scope === 'qualifier' ? `
      <defs>
        <linearGradient id="lane-tint">
          <stop stop-color="#e6f8ff" stop-opacity=".55"/>
          <stop offset=".5" stop-color="#fbf6ff" stop-opacity=".5"/>
          <stop offset="1" stop-color="#ffedf7" stop-opacity=".55"/>
        </linearGradient>
      </defs>
      <image width="1920" height="1440" y="-252" href="/assets/arcaea/bg/bg_select_light.jpg"/>
      <rect width="1920" height="1080" fill="url(#lane-tint)"/>` : `
      <defs>
        <linearGradient id="side-blend" gradientUnits="userSpaceOnUse" x1="841" y1="489" x2="1079" y2="591">
          <stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/>
        </linearGradient>
        <mask id="dark-side"><rect width="1920" height="1080" fill="url(#side-blend)"/></mask>
      </defs>
      <image width="1920" height="1440" y="-252" href="/assets/arcaea/bg/bg_select_light.jpg"/>
      <image width="1920" height="1440" y="-252" href="/assets/arcaea/bg/bg_select_dark.jpg" mask="url(#dark-side)"/>`;
    return `<svg class="aperture-svg" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><mask id="capture-mask"><rect width="1920" height="1080" fill="white"/>${mask}</mask></defs>
      <g mask="url(#capture-mask)">
        <rect width="1920" height="1080" fill="var(--game-bg, #271d3d)"/>${backdrop}
      </g>${frames}
    </svg>`;
  }

  let draft;

  function render(state) {
    const status = state.captureStatus;
    if (!status) return '';
    const { signature, scope, slots, confirmedAt } = status;
    if (draft?.signature !== signature || slots.every((slot, i) =>
      slot.capture === draft.slots[i].capture.trim())) draft = null;
    const inputs = draft?.slots || slots;
    const qualifier = scope === 'qualifier';
    const areas = windows(scope, slots.length);
    const number = slot => slot.checkInNo == null ? '—' : '#' + esc(slot.checkInNo);
    const active = slots.filter((item) => item.playerId && !item.dq);
    const ready = active.length && active.every((item) => item.capture);
    const scene = qualifier ? 'qualifier-match' : 'double-elimination-match';
    const field = ({ i, x, y, w, h }) => {
      return `<label class="field">Webcam source name
        <input name="capture-${i}" value="${esc(inputs[i].capture)}" maxlength="80" placeholder="OBS source name">
        <small>X ${x} · Y ${y} · ${w} × ${h}</small></label>`;
    };
    return `<section class="studio-card capture-panel">
      <div class="capture-heading"><h2>OBS Source Verification</h2>
        <strong data-check-status="${!draft && confirmedAt != null}" role="status">${draft ? 'Unsaved changes' : confirmedAt == null ? 'Unverified' : 'Verified · ' + esc(new Date(confirmedAt).toLocaleTimeString('en-GB', { hour12: false }))}</strong>
      </div>
      <form id="source-form" data-signature="${signature}">
        <div class="capture-settings">
          <svg class="capture-map" viewBox="0 0 1920 1080" aria-label="OBS 1920 × 1080">
            ${areas.map(({ i, x, y, w, h }) => `
              <rect class="feed-${i}" x="${x}" y="${y}" width="${w}" height="${h}"/>
              <text x="${x + w / 2}" y="${y + h / 2}" font-size="106">${number(slots[i])}</text>`).join('')}
          </svg>
          <div>
            <strong>${qualifier ? 'Qualifiers' : 'Double Elimination'} · ${slots.length} players · 4:3 Webcam</strong>
            <p>${qualifier ? 'Switch to the matching OBS scene whenever the player count changes. ' : ''}Position each source manually on the 1920 × 1080 OBS canvas using the coordinates below and verify the live output.</p>
            <a href="/overlay/live.html?scene=${scene}&amp;bg=checker&amp;audio=0" target="_blank" rel="noopener">Preview alpha cutouts ↗</a>
          </div>
        </div>
        <div class="capture-slots">${slots.map((item, i) => `
          <fieldset><legend>${number(item)} · ${esc(item.playerName || 'Empty slot')}${item.dq ? ' (DQ)' : ''}</legend>
            ${field(areas[i])}
          </fieldset>`).join('')}
        </div>
        <div class="btn-group">
          <button class="btn" type="submit">Save source names</button>
          <button class="btn primary" type="button" data-confirm-sources${!ready || draft || confirmedAt != null ? ' disabled' : ''}>Verified in OBS · Confirm sources</button>
        </div>
      </form>
    </section>`;
  }

  function bind(root, postAction, showToast) {
    const form = root.querySelector('#source-form');
    if (!form) return;
    const { signature } = form.dataset;
    const confirm = form.querySelector('[data-confirm-sources]');
    const readSlots = () => [...form.querySelectorAll('fieldset')].map((_, i) => ({
      capture: form.elements['capture-' + i].value,
    }));

    form.addEventListener('input', () => {
      const slots = readSlots();
      draft = { signature, slots };
      confirm.disabled = true;
      const status = form.closest('.capture-panel').querySelector('[data-check-status]');
      status.dataset.checkStatus = 'false';
      status.textContent = 'Unsaved changes';
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const slots = readSlots();
      const saved = await postAction('save-sources', { signature, slots });
      if (saved) {
        draft = null;
        showToast('OBS sources saved.');
      }
    });
    confirm.addEventListener('click', async () => {
      if (await postAction('confirm-sources', { signature })) showToast('OBS verification recorded.');
    });
  }

  window.StudioCapture = { render, bind, apertures, windows };
})();
