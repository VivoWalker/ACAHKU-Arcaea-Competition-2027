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
    const areas = windows(scope, group?.players.length);
    const mask = areas.map(({ i, x, y, w, h }) =>
      `<rect data-aperture-window="capture-${i + 1}" x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>`).join('');
    const frames = state.broadcast?.showCaptureFrames === false ? '' : areas.map(({ i, x, y, w, h }) =>
      `<rect class="feed-rim feed-${i}" x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${h + 2}"/>
       <path class="feed-corners feed-${i}" d="M${x - 2} ${y + 24}v-26h48 M${x + w + 2} ${y + h - 24}v26h-48"/>`).join('');
    // Mask both background images as one layer to keep the OBS windows transparent.
    const backdrop = scope === 'qualifier' ? `
      <defs>
        <linearGradient id="lane-tint">
          <stop stop-color="#426793" stop-opacity=".19"/>
          <stop offset=".5" stop-color="#674987" stop-opacity=".27"/>
          <stop offset="1" stop-color="#7d3256" stop-opacity=".17"/>
        </linearGradient>
        <linearGradient id="lower-shade" x2="0" y2="1">
          <stop offset=".58" stop-color="#261333" stop-opacity="0"/>
          <stop offset="1" stop-color="#261333" stop-opacity=".4"/>
        </linearGradient>
      </defs>
      <image width="1920" height="1440" y="-252" href="/assets/arcaea/bg/bg_select_dark.jpg"/>
      <rect width="1920" height="1080" fill="url(#lower-shade)"/>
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
      return `<label class="field">Webcam 來源名稱
        <input name="capture-${i}" value="${esc(inputs[i].capture)}" maxlength="80" placeholder="OBS 來源名稱">
        <small>X ${x} · Y ${y}　${w} × ${h}</small></label>`;
    };
    return `<section class="studio-card capture-panel">
      <div class="capture-heading"><h2>OBS 來源人工核對</h2>
        <strong data-check-status="${!draft && confirmedAt != null}" role="status">${draft ? '來源尚未保存' : confirmedAt == null ? '尚未核對' : '已核對 · ' + esc(new Date(confirmedAt).toLocaleTimeString('zh-HK'))}</strong>
      </div>
      <form id="source-form" data-signature="${signature}">
        <div class="capture-settings">
          <svg class="capture-map" viewBox="0 0 1920 1080" aria-label="OBS 1920 × 1080">
            ${areas.map(({ i, x, y, w, h }) => `
              <rect class="feed-${i}" x="${x}" y="${y}" width="${w}" height="${h}"/>
              <text x="${x + w / 2}" y="${y + h / 2}" font-size="106">${number(slots[i])}</text>`).join('')}
          </svg>
          <div>
            <strong>${qualifier ? '預選賽' : '雙淘汰賽'} · ${slots.length} 人 · Webcam 4:3</strong>
            <p>${qualifier ? '人數變更時請切換對應的 OBS 場景。' : ''}請在 OBS 的 1920 × 1080 畫布內，按下方座標手動放置來源並核對實際畫面。</p>
            <a href="/overlay/live.html?scene=${scene}&amp;bg=checker&amp;audio=0" target="_blank" rel="noopener">預覽透明視窗 ↗</a>
          </div>
        </div>
        <div class="capture-slots">${slots.map((item, i) => `
          <fieldset><legend>${number(item)} · ${esc(item.playerName || '空位')}${item.dq ? ' (DQ)' : ''}</legend>
            ${field(areas[i])}
          </fieldset>`).join('')}
        </div>
        <div class="btn-group">
          <button class="btn" type="submit">保存來源名稱</button>
          <button class="btn primary" type="button" data-confirm-sources${!ready || draft || confirmedAt != null ? ' disabled' : ''}>已查看 OBS 畫面，確認來源</button>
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
      status.textContent = '來源尚未保存';
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const slots = readSlots();
      const saved = await postAction('save-sources', { signature, slots });
      if (saved) {
        draft = null;
        showToast('OBS 來源已保存。');
      }
    });
    confirm.addEventListener('click', async () => {
      if (await postAction('confirm-sources', { signature })) showToast('已記錄來源核對。');
    });
  }

  window.StudioCapture = { render, bind, apertures, windows };
})();
