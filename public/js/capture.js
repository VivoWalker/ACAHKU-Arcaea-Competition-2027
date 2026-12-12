(function () {
  'use strict';

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const modes = { wide: '單畫面 · 擷取卡 16:9', single: '單畫面 · Webcam 4:3', dual: '雙畫面 · 擷取卡及手元' };

  // Coordinates refer to the inside edge of the OBS opening. Both the scaling
  // diagram and the actual alpha mask use these exact rectangles.
  function windows(scope, mode) {
    const qualifier = scope === 'qualifier';
    const single = mode === 'single';
    const items = [];
    for (let i = 0; i < (qualifier ? 4 : 2); i++) {
      const right = i % 2;
      const row = Math.floor(i / 2);
      if (qualifier) {
        const y = 138 + 458 * row;
        items.push({ i, x: (single ? 304 : 220) + 808 * right, y, w: single ? 504 : 672, h: 378 });
        if (mode === 'dual') items.push({ i, cam: true, x: right ? 1716 : 12, y: y + 135, w: 192, h: 108 });
      } else {
        items.push(single
          ? { i, x: 48 + 976 * right, y: 223, w: 848, h: 636 }
          : { i, x: 64 + 920 * right, y: 210, w: 872, h: 491 });
        if (mode === 'dual') items.push({ i, cam: true, x: right ? 1600 : 64, y: 738, w: 256, h: 144 });
      }
    }
    return items;
  }

  function apertures(state, scope) {
    const mode = state.broadcast?.captureMode?.[scope] || (scope === 'qualifier' ? 'wide' : 'dual');
    const areas = windows(scope, mode);
    const mask = areas.map(({ i, cam, x, y, w, h }) =>
      `<rect data-aperture-window="${cam ? 'handcam' : 'capture'}-${i + 1}" x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>`).join('');
    const frames = state.broadcast?.showCaptureFrames === false ? '' : areas.map(({ i, x, y, w, h }) =>
      `<rect class="feed-rim feed-${i}" x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${h + 2}"/>
       <path class="feed-corners feed-${i}" d="M${x - 2} ${y + 24}v-26h48 M${x + w + 2} ${y + h - 24}v26h-48"/>`).join('');
    // Mask both background images as one layer to keep the OBS windows transparent.
    const backdrop = scope !== 'bracket' ? '' : `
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
    const { signature, scope, mode, slots, confirmedAt } = status;
    if (draft?.signature !== signature || slots.every((slot, i) =>
      slot.capture === draft.slots[i].capture.trim() && slot.handcam === draft.slots[i].handcam.trim())) draft = null;
    const inputs = draft?.slots || slots;
    const qualifier = scope === 'qualifier';
    const areas = windows(scope, mode);
    const active = slots.filter((item) => item.playerId && !item.dq);
    const ready = active.length && active.every((item) => item.capture && (mode !== 'dual' || item.handcam));
    const scene = qualifier ? 'qualifier-match' : 'double-elimination-match';
    const field = ({ i, cam, x, y, w, h }) => {
      const key = cam ? 'handcam' : 'capture';
      return `<label class="field">${cam ? '手元' : mode === 'single' ? 'Webcam' : '擷取卡'}來源名稱
        <input name="${key}-${i}" value="${esc(inputs[i][key])}" maxlength="80" placeholder="OBS 來源名稱">
        <small>X ${x} · Y ${y}　${w} × ${h}</small></label>`;
    };
    return `<section class="studio-card capture-panel">
      <div class="capture-heading"><h2>OBS 來源人工核對</h2>
        <strong data-check-status="${!draft && confirmedAt != null}" role="status">${draft ? '來源尚未保存' : confirmedAt == null ? '尚未核對' : '已核對 · ' + esc(new Date(confirmedAt).toLocaleTimeString('zh-HK'))}</strong>
      </div>
      <form id="source-form" data-signature="${signature}">
        <div class="capture-settings">
          <svg class="capture-map" viewBox="0 0 1920 1080" aria-label="OBS 1920 × 1080">
            ${areas.map(({ i, cam, x, y, w, h }) => `
              <rect class="feed-${i}" x="${x}" y="${y}" width="${w}" height="${h}"/>
              <text x="${x + w / 2}" y="${y + h / 2}" font-size="${cam ? 82 : 124}">${i + 1}</text>`).join('')}
          </svg>
          <div>
            <label class="field">${qualifier ? '預選賽' : '雙淘汰賽'}畫面顯示
              <select name="mode">${Object.entries(modes).filter(([key]) => qualifier || key !== 'wide').map(([key, label]) =>
                `<option value="${key}"${key === mode ? ' selected' : ''}>${label}</option>`).join('')}</select>
            </label>
            <p>切換模式即時生效。請在 OBS 的 1920 × 1080 畫布內，按下方座標手動放置來源並核對實際畫面。</p>
            <a href="/overlay/live.html?scene=${scene}&amp;bg=checker&amp;audio=0" target="_blank" rel="noopener">預覽透明視窗 ↗</a>
          </div>
        </div>
        <div class="capture-slots">${slots.map((item, i) => `
          <fieldset><legend>${i + 1} · ${esc(item.playerName || '空位')}${item.dq ? ' (DQ)' : ''}</legend>
            ${areas.filter((area) => area.i === i).map(field).join('')}
            ${mode === 'dual' ? '' : `<input type="hidden" name="handcam-${i}" value="${esc(inputs[i].handcam)}">`}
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
    const select = form.elements.mode;
    const readSlots = () => [...form.querySelectorAll('fieldset')].map((_, i) => ({
      capture: form.elements['capture-' + i].value,
      handcam: form.elements['handcam-' + i].value,
    }));

    form.addEventListener('input', (event) => {
      if (event.target === select) return;
      const slots = readSlots();
      draft = { signature, slots };
      confirm.disabled = true;
      select.disabled = true;
      const status = form.closest('.capture-panel').querySelector('[data-check-status]');
      status.dataset.checkStatus = 'false';
      status.textContent = '來源尚未保存';
    });
    select.disabled = Boolean(draft);
    select.addEventListener('change', async () => {
      select.disabled = true;
      const result = await postAction('set-capture-mode', { signature, mode: select.value });
      if (!result) {
        select.selectedIndex = Array.from(select.options).findIndex((option) => option.defaultSelected);
        select.disabled = false;
      }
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

  window.StudioCapture = { render, bind, apertures };
})();
