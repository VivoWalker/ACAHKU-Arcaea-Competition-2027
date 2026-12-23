(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  let state = null;
  const $ = id => document.getElementById(id);
  const labels = Object.assign({}, ...Object.values(StudioScenes));
  let activeTab = 'broadcast';
  let editingSongId;
  let busy = false;
  let clockOffset = 0;
  let standingsTimer = 0;
  const serverNow = () => Date.now() + clockOffset;
  let briefingPreview = {
    active: false,
    plan: 'plan-a',
    stepId: 'O1',
    seq: 0,
    startedAt: 0,
    settled: false,
  };

  function syncBriefingPreviewFrame() {
    if (!briefingPreview.active) return;
    $('livePreviewFrame')?.contentWindow?.postMessage({
      type: 'briefing-preview',
      briefing: { sessionId: 'local-preview', ...briefingPreview },
      transition: state?.broadcast?.transition || 'shutter',
    }, location.origin);
  }

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function showToast(msg, isError) {
    const el = document.getElementById('toastBanner');
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle('error', Boolean(isError));
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 4200);
  }

  async function postAction(type, payload = {}) {
    try {
      const next = await window.StudioStaff.post('control', type, payload);
      receive(next);
      return state;
    } catch (err) {
      showToast(err.message || 'Network error', true);
      return null;
    }
  }

  function playerById(id) {
    return (state?.qualifier?.players || []).find((p) => p.id === id) || null;
  }

  function songById(id) {
    return (state?.library || []).find((s) => s.id === id) || null;
  }

  function attendanceButtons(player, mayWait) {
    if (!player || player.dq) return '';
    if (player.absentUntil) return `<span data-wait-until="${player.absentUntil}"></span>
      <button type="button" class="btn" data-present="${esc(player.id)}">Mark present</button>`;
    return mayWait ? `<button type="button" class="btn" data-wait="${esc(player.id)}">Start 10-minute wait</button>` : '';
  }

  function bindAttendance(pane) {
    pane.querySelectorAll('[data-wait]').forEach((button) => button.addEventListener('click', () =>
      postAction('start-absence-wait', { playerId: button.dataset.wait })));
    pane.querySelectorAll('[data-present]').forEach((button) => button.addEventListener('click', () =>
      postAction('mark-player-present', { playerId: button.dataset.present })));
    updateWaitLabels();
  }

  function formatClock(totalSeconds) {
    const secs = Math.max(0, totalSeconds);
    if (secs >= 3600) {
      const h = Math.floor(secs / 3600);
      const m = Math.floor((secs % 3600) / 60);
      const s = secs % 60;
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  }

  function updateWaitLabels() {
    for (const label of document.querySelectorAll('[data-wait-until]')) {
      const seconds = Math.max(0, Math.ceil((Number(label.dataset.waitUntil) - Date.now()) / 1000));
      label.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }
    for (const label of document.querySelectorAll('[data-standby-until]')) {
      const until = label.dataset.standbyUntil;
      if (!until) {
        label.textContent = '未設定';
        continue;
      }
      const seconds = Math.max(0, Math.ceil((Number(until) - serverNow()) / 1000));
      label.textContent = seconds > 0
        ? `倒數中 · ${formatClock(seconds)}`
        : `已到零 · ${label.dataset.standbyScene === 'start' ? 'Starting soon' : 'Resuming soon'}`;
    }
  }

  function standbyTimerForm(scene, heading, idSuffix = '') {
    const timer = state.broadcast?.standbyTimers?.[scene];
    const until = Number.isFinite(timer?.targetAt) ? String(timer.targetAt) : '';
    const defMin = scene === 'start' ? 10 : 15;
    return `<form id="standbyTimer-${scene}${idSuffix}" class="standby-timer inline-form" data-standby-form="${scene}">
      <div class="standby-timer-head">
        <strong>${esc(heading)}</strong>
        <span class="standby-timer-status" data-standby-until="${until}" data-standby-scene="${scene}"></span>
      </div>
      <div class="actions">
        <label class="field">分<input type="number" name="minutes" min="0" max="720" step="1" value="${defMin}" required></label>
        <label class="field">秒<input type="number" name="seconds" min="0" max="59" step="1" value="0" required></label>
        <button type="submit" class="btn primary">開始倒數</button>
        <button type="button" class="btn" data-clear-standby="${scene}"${until ? '' : ' disabled'}>取消倒數</button>
      </div>
    </form>`;
  }

  function bindStandbyTimerForms(root) {
    for (const form of root.querySelectorAll('[data-standby-form]')) {
      const scene = form.dataset.standbyForm;
      form.onsubmit = async (event) => {
        event.preventDefault();
        const fd = new FormData(form);
        if (await postAction('set-standby-timer', {
          scene,
          minutes: Number(fd.get('minutes')),
          seconds: Number(fd.get('seconds')),
        })) {
          showToast(scene === 'start' ? '已啟動開場倒數。' : '已啟動休息倒數。');
        }
      };
      const clearBtn = form.querySelector('[data-clear-standby]');
      if (clearBtn) {
        clearBtn.onclick = async () => {
          if (await postAction('clear-standby-timer', { scene })) {
            showToast(scene === 'start' ? '已取消開場倒數。' : '已取消休息倒數。');
          }
        };
      }
    }
    updateWaitLabels();
  }

  function tiebreakPicker(id, label) {
    const charts = state.library.filter(s => state.derived.nonReservedChartIds.includes(s.id));
    return `<form id="${id}" class="inline-form">
      <label class="field">Tiebreak chart<select required name="songId">
        <option value="">Choose a chart</option>
        ${charts.map(s => `<option value="${esc(s.id)}">${esc(s.title)} · ${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''} · ${esc(s.pool)}</option>`).join('')}
      </select></label>
      <button type="submit" class="btn warn">${label}</button>
    </form>`;
  }

  function editCheckInNumbers(focusId) {
    const players = [...state.qualifier.players].sort((a, b) => a.checkInNo - b.checkInNo);
    const expectedRevision = state.revision;
    // Keep the draft outside the pane, which is rebuilt on every operator update.
    const dialog = document.createElement('dialog');
    dialog.className = 'checkin-editor';
    dialog.setAttribute('aria-labelledby', 'checkinTitle');
    dialog.innerHTML = `<form>
      <h2 id="checkinTitle">Edit check-in numbers</h2>
      <p>Change all numbers before saving. You can swap numbers between players.</p>
      <div class="checkin-list">${players.map(p => `
        <label><span>#${p.checkInNo}</span><strong>${esc(p.name)}</strong>
          <input type="number" min="1" required value="${p.checkInNo}" aria-label="Number for ${esc(p.name)}">
        </label>`).join('')}</div>
      <p role="status"></p>
      <div class="btn-group"><button type="button" class="btn">Cancel</button>
        <button type="submit" class="btn primary">Save numbers</button></div>
    </form>`;
    const form = dialog.querySelector('form');
    const fields = [...form.querySelectorAll('input')];
    const message = form.querySelector('[role=status]');
    const save = form.querySelector('[type=submit]');
    const cancel = form.querySelector('[type=button]');
    function validate() {
      const values = fields.map(field => field.valueAsNumber);
      const conflicts = [];
      fields.forEach((field, i) => {
        const n = values[i];
        const invalid = !Number.isSafeInteger(n) || n < 1 || values.indexOf(n) !== values.lastIndexOf(n);
        field.setAttribute('aria-invalid', String(invalid));
        if (invalid) conflicts.push(players[i].name);
      });
      message.textContent = conflicts.length ? 'Use unique positive whole numbers for ' + conflicts.join(', ') : '';
      save.disabled = conflicts.length > 0 || values.every((n, i) => n === players[i].checkInNo);
    }
    form.oninput = validate;
    cancel.onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    form.onsubmit = async event => {
      event.preventDefault();
      if (save.disabled) return;
      const entries = players.map((p, i) => ({ playerId: p.id, checkInNo: fields[i].valueAsNumber }));
      save.disabled = cancel.disabled = true;
      fields.forEach(field => field.readOnly = true);
      try {
        receive(await StudioStaff.post('control', 'set-check-in-numbers', { entries, expectedRevision }));
        dialog.close();
        showToast('Check-in numbers saved.');
      } catch (error) {
        message.textContent = error.message + (state.revision !== expectedRevision ? ' Cancel and reopen to review the latest roster.' : '');
        cancel.disabled = false;
        save.disabled = state.revision !== expectedRevision;
        fields.forEach(field => field.readOnly = false);
      }
    };
    dialog.oncancel = event => { if (cancel.disabled) event.preventDefault(); };
    document.body.append(dialog);
    validate();
    dialog.showModal();
    const field = fields[players.findIndex(p => p.id === focusId)] || fields[0];
    field.focus();
    field.select();
  }

  function renderQualifierTab() {
    const pane = document.getElementById('tabQualifier');
    const q = state.qualifier;
    const d = state.derived || {};
    const round = d.activeRound || 'stage1';
    const rank = d.qualifierRankings?.[round] || { rows: [], hasCutoffTie: false };
    const groups = d.linkPlayGroups || [];
    const players = q.players || [];
    const called = new Set((groups[q.currentGroupIndex]?.players || []).map((p) => p.id));
    const rosterLocked = q.drawnAt != null || Boolean(q.stage1Qualified || q.seededTop8.length);
    const setSelects = (ids, set) => [0, 1, 2].map((slot) => `<div class="field"><label>Set ${set} · Track ${slot + 1}
      <select name="${set}${slot}" required><option value="">Choose a chart</option>${state.library.filter(song => d.nonReservedChartIds.includes(song.id)).map((song) =>
        `<option value="${esc(song.id)}"${ids[slot] === song.id ? ' selected' : ''}>${esc(song.title)} · ${esc(song.difficulty)}</option>`).join('')}</select>
      </label></div>`).join('');

    const roundButtons = d.plan === 'plan-b'
      ? [['groupA', 'Group A (3 Songs)'], ['groupB', 'Group B (3 Songs)']]
      : [['stage1', 'Stage 1 (All Players)'], ['revival', 'Revival (Remaining)']];

    pane.innerHTML = `
      <div class="monitor-head"><h2 class="ornament">Qualifiers</h2><button class="btn" data-jump="broadcast">Live production →</button></div>
      <div class="sub-grid">
        <div class="field">
          <label>Qualifier Plan (${players.length} Players Registered)</label>
          <select id="qPlanSelect"${rosterLocked ? ' disabled' : ''}>
            <option value="auto"${q.plan === 'auto' ? ' selected' : ''}>Auto (${players.length <= 20 ? 'Plan A ≤20' : 'Plan B >20'})</option>
            <option value="plan-a"${q.plan === 'plan-a' ? ' selected' : ''}>Force Plan A (Stage 1 + Revival)</option>
            <option value="plan-b"${q.plan === 'plan-b' ? ' selected' : ''}>Force Plan B (Group A &amp; Group B)</option>
          </select>
          <label for="batchSize">Webcams per batch</label>
          <select id="batchSize"${rosterLocked || players.some(p => Object.values(p.scores).some(row => row.some(Number.isFinite))) ? ' disabled' : ''}>
            <option value="3"${q.batchSize !== 2 ? ' selected' : ''}>Prefer 3 · last four split 2 + 2</option>
            <option value="2"${q.batchSize === 2 ? ' selected' : ''}>Prefer 2 · last three stay together</option>
          </select>
          ${!rosterLocked && players.length ? '<button type="button" class="btn primary" id="btnDrawQualifier">Randomize call order</button><button type="button" class="btn" id="keepNumbers">Use check-in order</button>' : ''}
        </div>
        <div class="field">
          <label>Active Round</label>
          <div class="btn-group">
            ${roundButtons.map(([id, lbl]) => `
              <button type="button" class="btn${round === id ? ' active' : ''}" data-qround="${id}"${id === 'revival' && !q.stage1Qualified ? ' disabled' : ''}>${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <label>Active LinkPlay Group (Max 3)</label>
          <select id="qGroupSelect">
            ${groups.map((g) => `<option value="${g.groupIndex}"${q.currentGroupIndex === g.groupIndex ? ' selected' : ''}>${esc(g.label)}: ${esc(g.players.map((p) => p.name).join(', '))}</option>`).join('') || '<option value="0">No Groups</option>'}
          </select>
        </div>
        <div class="field">
          <label>Active Track Slot</label>
          <select id="qSlotSelect">
            <option value="0"${q.currentSongSlot === 0 ? ' selected' : ''}>Track 1 of 3</option>
            <option value="1"${q.currentSongSlot === 1 ? ' selected' : ''}>Track 2 of 3</option>
            <option value="2"${q.currentSongSlot === 2 ? ' selected' : ''}>Track 3 of 3</option>
          </select>
        </div>
      </div>

      ${!rosterLocked ? `<div class="setup-grid">
        <form id="roster"><label class="field">完整參賽名單 · 每行一人
          <textarea rows="6" name="names" required>${esc(players.map(p => p.name).join('\n'))}</textarea></label>
          <button class="btn primary">保存完整名單</button></form>
        <form id="qualifierSongs">
          <h3>Qualifier sets</h3>
          <div class="chart-sets">${setSelects(q.stage1Songs, 'A')}${setSelects(q.stage2Songs, 'B')}</div>
          <button class="btn primary">Save qualifier sets</button>
        </form></div>` : ''}
      ${rank.tiedPlayerIds?.length ? `
        <div class="badge-warn">
          <strong>Tied competitors</strong> · ${rank.tiedPlayerIds.map((id) => { const p = playerById(id); return esc(`#${p.checkInNo} ${p.name}`); }).join(' · ')}
          ${q.tiebreaks.some(tb=>tb.round===round && !tb.confirmed) ? '' : tiebreakPicker('qualifierTie', 'Add Qualifier Tiebreaker')}
        </div>
      ` : ''}

      ${!rosterLocked ? `<details id="individual"><summary>Individual registration</summary>
      <form id="addPlayerForm" class="inline-form">
        <div class="field"><label>Check-In #</label><input name="checkInNo" type="number" min="1" value="${Math.max(0,...players.map(p => p.checkInNo)) + 1}" required></div>
        <div class="field"><label>Player Name</label><input name="name" placeholder="Arcaea_Player" required></div>
        <div class="field"><label>UID</label><input name="uid" placeholder="123 456 789"></div>
        <div class="field"><label>PTT</label><input name="ptt" type="number" step="0.01" min="0" max="13.5" value="12.20"></div>
        <button type="submit" class="btn primary">Add Player</button>
      </form></details>
      ` : ''}

      ${players.length && !q.seededTop8.length && !(round === 'stage1' && q.stage1Qualified) && (rank.tiedPlayerIds?.length || rank.rows.filter((r) => !r.dq).length < 4) ? `
        <form id="qualifierRuling" class="inline-form">
          ${rank.tiedPlayerIds?.length ? '<label class="field">Tied competitor numbers in ACA-approved order<input name="order" required placeholder="4, 7"></label>' : ''}
          <label class="field">ACA ruling<input name="reason" maxlength="500" required></label>
          <button class="btn">Record ruling</button>
        </form>` : ''}
      ${q.adjudications?.[round]?.reason ? `<p>ACA ruling · ${esc(q.adjudications[round].reason)}</p>` : ''}

      <div class="monitor-head">
        ${!rosterLocked && players.length ? '<button class="btn" type="button" id="editNumbers">Edit check-in numbers</button>' : ''}
        <h3 style="margin:0;">${esc(round.toUpperCase())} Standings (Top 4 Advance · Zero Carryover)</h3>
        ${players.length && !q.seededTop8.length && d.plan === 'plan-a' && !q.stage1Qualified ? '<button type="button" class="btn success" id="btnConfirmStage1">Confirm Stage 1 advancement</button>' : ''}
        ${players.length && !q.seededTop8.length && (q.stage1Qualified || d.plan === 'plan-b') ? '<button type="button" class="btn success" id="btnLockTop8">Lock Top 8 → Seed Double Elimination</button>' : ''}
      </div>

      <div class="table-wrap">
        <table class="studio-table">
          <thead><tr><th>Rank</th><th>Check-in #</th><th>Player</th><th>Group</th><th>Songs</th><th>Round Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${rank.rows.map((r) => `
              <tr>
                <td>${r.rank}</td>
                <td>${rosterLocked ? r.checkInNo : `<button type="button" class="btn number-field" data-number="${esc(r.playerId)}" aria-label="Edit number for ${esc(r.name)}">#${r.checkInNo}</button>`}</td>
                <td><strong>${esc(r.name)}</strong> <span style="color:var(--studio-muted);font-size:12px;">PTT ${Number(r.ptt).toFixed(2)}</span></td>
                <td>${esc(r.group)}</td>
                <td>${r.songsPlayed}/3</td>
                <td style="font-family:var(--studio-score);font-size:18px;">${R.formatScore(r.total)}</td>
                <td>${r.dq ? '<span style="color:var(--studio-rose);">DQ</span>' : (r.advances ? '<span style="color:var(--studio-emerald);">ADVANCES</span>' : 'ACTIVE')}</td>
                <td style="display:flex;gap:6px;">
                  ${attendanceButtons(playerById(r.playerId), !q.seededTop8.length && called.has(r.playerId))}
                  ${!r.dq || !q.seededTop8.length ? `<button type="button" class="btn" data-toggle-dq="${esc(r.playerId)}" data-dq="${r.dq ? '0' : '1'}">${r.dq ? 'Restore' : 'DQ'}</button>` : ''}
                  ${!rosterLocked ? `<button type="button" class="btn danger" data-del-player="${esc(r.playerId)}">Remove</button>` : ''}
                </td>
              </tr>
            `).join('') || '<tr><td colspan="8" style="color:var(--studio-muted);">No players in this round yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;

    pane.querySelector('#batchSize').addEventListener('change', e => postAction('set-qualifier-batch-size', { size: Number(e.target.value) }));
    pane.querySelector('#qPlanSelect').addEventListener('change', (e) => postAction('set-qualifier-plan', { plan: e.target.value }));
    pane.querySelectorAll('[data-qround]').forEach((b) => b.addEventListener('click', () => postAction('set-qualifier-round', { round: b.dataset.qround })));
    pane.querySelector('#qGroupSelect').addEventListener('change', (e) => postAction('set-qualifier-group', { groupIndex: Number(e.target.value), songSlot: 0 }));
    pane.querySelector('#qSlotSelect').addEventListener('change', (e) => postAction('set-qualifier-group', { songSlot: Number(e.target.value) }));
    const tie = pane.querySelector('#qualifierTie');
    if (tie) tie.onsubmit = saveForm('add-qualifier-tiebreak', { round, playerIds: rank.tiedPlayerIds });

    $('roster')?.addEventListener('submit', async event => {
      event.preventDefault();
      const names = event.target.elements.names.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
      if (players.some(p => !names.includes(p.name)) && !confirm('Replace the roster and remove players omitted from the list?')) return;
      if (await postAction('replace-roster', { names, expectedRevision: state.revision })) showToast('Roster saved.');
    });
    $('btnDrawQualifier')?.addEventListener('click', () => lockRoster(false));
    $('keepNumbers')?.addEventListener('click', () => lockRoster(true));
    function lockRoster(useNumbers) {
      if ($('roster').elements.names.value !== players.map(p => p.name).join('\n') ||
          [...$('qualifierSongs').querySelectorAll('select')].some((el, i) => el.value !== [...q.stage1Songs, ...q.stage2Songs][i])) {
        return showToast('Save the roster and chart sets before drawing the call order.', true);
      }
      if (confirm(useNumbers ? 'Lock the roster in check-in number order?' : 'Randomize call order and lock the roster and sets? Check-in numbers stay unchanged.')) {
        postAction('draw-qualifier-order', { expectedRevision: state.revision, useNumbers });
      }
    }
    pane.querySelector('#btnConfirmStage1')?.addEventListener('click', () => confirm('Confirm Stage 1 and lock its results?') && postAction('confirm-qualifier-stage1'));
    pane.querySelector('#qualifierSongs')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = new FormData(event.currentTarget);
      const songs = (set) => [0, 1, 2].map((slot) => input.get(`${set}${slot}`));
      postAction('set-qualifier-songs', { stage1Songs: songs('A'), stage2Songs: songs('B') });
    });
    pane.querySelector('#qualifierRuling')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = new FormData(event.currentTarget);
      const numbers = String(input.get('order') || '').trim().split(/[\s,]+/).filter(Boolean);
      const order = numbers.map((number) => players.find((p) => p.checkInNo === Number(number))?.id);
      postAction('adjudicate-qualifier', { round, order, reason: input.get('reason') });
    });

    pane.querySelector('#addPlayerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const result = await postAction('upsert-player', {
        checkInNo: Number(fd.get('checkInNo')),
        name: fd.get('name'),
        uid: fd.get('uid'),
        ptt: Number(fd.get('ptt')),
      });
      if (result) showToast('Player added to Qualifier roster.');
    });

    pane.querySelector('#btnLockTop8')?.addEventListener('click', async () => {
      if (!confirm('Lock qualifying results and seed the bracket?')) return;
      const res = await postAction('lock-qualifier-top8');
      if (res) showToast('Locked Qualifier Top 8 and seeded R1 Winners Bracket (1v8, 2v7, 3v6, 4v5).');
    });

    pane.querySelectorAll('[data-toggle-dq]').forEach((b) => {
      b.addEventListener('click', () => {
        const dq = b.dataset.dq === '1';
        const reason = dq ? window.prompt('Record the arbiter’s reason for disqualification.') : '';
        if (!dq || reason?.trim()) postAction('set-player-dq', { playerId: b.dataset.toggleDq, dq, reason });
      });
    });
    pane.querySelectorAll('[data-del-player]').forEach((b) => {
      b.addEventListener('click', () => postAction('delete-player', { id: b.dataset.delPlayer }));
    });
    pane.querySelector('#editNumbers')?.addEventListener('click', () => editCheckInNumbers());
    pane.querySelectorAll('[data-number]').forEach(el => el.onclick = () => editCheckInNumbers(el.dataset.number));
    bindAttendance(pane);
  }

  function renderBracketTab() {
    const pane = document.getElementById('tabBracket');
    if (!state) return;
    const matches = state.tournament?.matches || [];
    const curId = state.tournament?.currentMatchId || 'W-R1-M1';
    const m = matches.find((item) => item.id === curId) || matches[0];
    const ev = state.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0 };
    const p1 = playerById(m.players?.[0]);
    const p2 = playerById(m.players?.[1]);
    const vacancies = state.derived?.vacancies || [];

    pane.innerHTML = `
      <div class="monitor-head"><h2 class="ornament">Bracket</h2>
        <div class="actions"><button class="btn" data-jump="songs">Song selection</button>
        ${m.isGrandFinal && p1 && p2 && m.status !== 'completed' && !m.songs.some(Boolean)
          ? '<button class="btn warn" data-manual-count>Grand Final · Manual count →</button>' : ''}
        <button class="btn primary" data-live-match>Call match &amp; show selection →</button></div></div>
      <div class="match-grid-14">
        ${matches.map((item) => {
          const a = playerById(item.players?.[0]);
          const b = playerById(item.players?.[1]);
          return `
            <button type="button" class="match-tile${item.id === m.id ? ' active' : ''}${item.status === 'completed' ? ' done' : ''}" data-mid="${esc(item.id)}">
              <div class="mt-id">${esc(item.id)} · ${esc(item.status.toUpperCase())}</div>
              <div class="mt-vs">${esc(a?.name || 'TBD')} vs ${esc(b?.name || 'TBD')}</div>
            </button>
          `;
        }).join('')}
      </div>

      ${vacancies.map((field) => `<div class="badge-warn"><strong>${esc(field.id)} · Vacancy draw</strong>
        <span>${field.players.map((id) => esc(playerById(id)?.name)).join(' · ')}</span>
        <button type="button" class="btn" data-vacancy-draw="${esc(field.id)}">Draw byes</button></div>`).join('')}

      <div class="sub-grid">
        <div class="field">
          <label>Selected Match</label>
          <div style="font-size:16px;font-weight:600;color:#fff;">${esc(m.title)} (${esc(p1?.name || 'TBD')} vs ${esc(p2?.name || 'TBD')})</div>
          <div style="font-size:13px;color:var(--studio-muted);">3-Song Sum: ${R.formatScore(ev.p1Total)} vs ${R.formatScore(ev.p2Total)}</div>
          ${m.status !== 'completed' && p1 && p2 ? `<button type="button" class="btn" id="btnCallMatch"${m.called ? ' disabled' : ''}>${m.called ? 'Match called' : 'Call match'}</button>` : ''}
          ${attendanceButtons(p1, m.called && m.status !== 'completed')}${attendanceButtons(p2, m.called && m.status !== 'completed')}
        </div>
        <div class="field">
          <label>Active Track Slot</label>
          <select id="mSlotSelect">
            <option value="0"${state.tournament.currentSongSlot === 0 ? ' selected' : ''}>Track 1 (${esc(songById(m.songs?.[0])?.title || 'Unset')})</option>
            <option value="1"${state.tournament.currentSongSlot === 1 ? ' selected' : ''}>Track 2 (${esc(songById(m.songs?.[1])?.title || 'Unset')})</option>
            <option value="2"${state.tournament.currentSongSlot === 2 ? ' selected' : ''}>Track 3 (${esc(songById(m.songs?.[2])?.title || 'Host Track')})</option>
          </select>
        </div>
      </div>

      <div class="table-wrap"><table class="studio-table"><thead><tr><th>Track</th><th>${esc(p1?.name)}</th><th>${esc(p2?.name)}</th></tr></thead>
        <tbody>${m.songs.map((id,i) => `<tr><td>${i+1} · ${esc(songById(id)?.title || 'Pending')}</td>${m.scores.map(row => `<td>${row[i] == null ? '—' : R.formatScore(row[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>

      ${ev.tiebreakRequired && m.status !== 'completed' ? `<form class="inline-form" id="matchRuling">
        <label class="field">Advancing competitor<select name="winnerId" required><option value="">Choose a competitor</option>
          ${[p1, p2].filter(Boolean).map((player) => `<option value="${esc(player.id)}">${esc(player.name)}</option>`).join('')}</select></label>
        <label class="field">ACA ruling<input name="reason" required maxlength="500"></label>
        <button class="btn">Confirm tie ruling</button></form>` : ''}
      ${m.decisionReason ? `<p>ACA ruling · ${esc(m.decisionReason)}</p>` : ''}

      ${ev.tiebreakRequired && m.status !== 'completed' && !m.tiebreaks.some(tb=>!tb.confirmed) ? tiebreakPicker('matchTie', 'Add Match Tiebreaker') : ''}
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <button type="button" class="btn success" id="btnCompleteMatch"${m.status === 'completed' ? ' disabled' : ''}>Complete Match &amp; Advance Bracket</button>
        <button type="button" class="btn" id="btnForfeitP1"${p1 && m.status !== 'completed' ? '' : ' disabled'}>Advance #${esc(p1?.checkInNo ?? "—")} (Forfeit/BYE)</button>
        <button type="button" class="btn" id="btnForfeitP2"${p2 && m.status !== 'completed' ? '' : ' disabled'}>Advance #${esc(p2?.checkInNo ?? "—")} (Forfeit/BYE)</button>
      </div>
    `;

    pane.querySelectorAll('[data-mid]').forEach((b) => b.addEventListener('click', () => postAction('select-match', { matchId: b.dataset.mid, songSlot: 0 })));
    pane.querySelector('#btnCallMatch')?.addEventListener('click', () => postAction('select-match', { matchId: m.id }));
    pane.querySelector('#mSlotSelect').addEventListener('change', (e) => postAction('select-match', { matchId: m.id, songSlot: Number(e.target.value) }));
    bindAttendance(pane);
    pane.querySelector('[data-live-match]').onclick = () => callMatch(m.id);
    const manual = pane.querySelector('[data-manual-count]');
    if (manual) manual.onclick = async () => {
      if (!confirm('Switch to manual selection and show Counting in-person votes on Program? This ends any active system vote. Close Google Forms separately.')) return;
      if (await postAction('vote-manual-count',{expectedRevision:state.revision,roundId:state.vote?.roundId})) switchTab('songs');
    };
    pane.querySelector('[data-live-match]').disabled = !p1 || !p2 || m.status === 'completed';
    pane.querySelectorAll('[data-vacancy-draw]').forEach((button) => button.addEventListener('click', () =>
      postAction('draw-vacancy-byes', { fieldId: button.dataset.vacancyDraw })));
    pane.querySelector('#matchRuling')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const input = Object.fromEntries(new FormData(event.currentTarget));
      if (await postAction('complete-match', { matchId: m.id, ...input })) showToast('ACA ruling saved and bracket advanced.');
    });

    pane.querySelector('#btnCompleteMatch').addEventListener('click', async () => {
      if (!confirm('Confirm this result and advance the bracket?')) return;
      const res = await postAction('complete-match', { matchId: m.id, expectedRevision: state.revision });
      if (res) showToast(`${m.id} completed and Double Elimination bracket advanced.`);
    });

    const tie = pane.querySelector('#matchTie');
    if (tie) tie.onsubmit = saveForm('add-match-tiebreak', { matchId: m.id });

    pane.querySelector('#btnForfeitP1').addEventListener('click', () => confirm('Advance this player by forfeit and close the match?') && postAction('set-match-forfeit', { matchId: m.id, forfeitWinner: 'p1', reason: 'bye-or-forfeit' }));
    pane.querySelector('#btnForfeitP2').addEventListener('click', () => confirm('Advance this player by forfeit and close the match?') && postAction('set-match-forfeit', { matchId: m.id, forfeitWinner: 'p2', reason: 'bye-or-forfeit' }));
  }

  function field(label, name, value, attrs = '') {
    return `<label class="field">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
  }

  function options(values, selected) {
    return values.map(value => `<option${value === selected ? ' selected' : ''}>${esc(value)}</option>`).join('');
  }

  function renderLibraryTab() {
    const pane = $('tabLibrary');
    const ev = state.event;
    const song = songById(editingSongId);
    const level = song ? song.level + (song.plus ? '+' : '') : '10+';
    pane.innerHTML = `
      <div class="monitor-head"><h2 class="ornament">Event &amp; library</h2>
        <a class="btn" href="/api/recovery?download=current" download>Export state backup</a>
      </div>
      <div class="setup-grid">
        <form id="eventForm">
          <h3>Event information</h3>
          ${field('Event name','title',ev.title,'required maxlength="120"')}
          ${field('Organiser','subtitle',ev.subtitle,'maxlength="180"')}
          ${field('Organiser / 繁體中文','organiserZH',ev.organiserZH,'maxlength="180"')}
          <div class="inline-form">
            ${field('Date','date',ev.date,'type="date" required')}
            ${field('Time','time',ev.time)}
            ${field('Venue','venue',ev.venue)}
            ${field('Broadcast tagline','message',ev.message,'maxlength="100"')}
          </div>
          <label class="field">Current stage<select name="stage">${options(['qualifier','double-elimination'],state.stage)}</select></label>
          <button class="btn primary">Save event information</button>
        </form>
        <form id="addSongForm" data-id="${esc(song?.id)}">
          <h3>${song ? 'Edit' : 'Add'} chart</h3>
          ${field('Title','title',song?.title,'required')}
          ${field('Artist','artist',song?.artist)}
          <div class="inline-form">
            <label class="field">Difficulty<select name="difficulty">${options(R.DIFFICULTIES, song?.difficulty || 'FTR')}</select></label>
            ${field('Level','level',level,'required')}
            ${field('Constant','constant',song?.constant ?? '','type="number" min="0" step="0.1"')}
            ${field('BPM','bpm',song?.bpm ?? 180)}
            ${field('Total notes','totalNotes',song?.totalNotes,'type="number" min="1" required')}
            <label class="field">Pool<select name="pool">${options(['qualifier-s1','qualifier-s2','de-pool','gf-pool','host','reserve','tiebreak'],song?.pool || 'de-pool')}</select></label>
          </div>
          ${field('Jacket path','art',song?.art,'placeholder="/assets/…"')}
          <button class="btn primary">${song ? 'Save chart' : 'Add chart'}</button>
          ${song ? '<button class="btn" type="button" data-edit="">Cancel</button>' : ''}
        </form>
      </div>
      <div class="monitor-head"><h3>Song library · ${state.library.length}</h3>
        <button class="btn" id="preset">Apply event preset</button></div>
      <div class="table-wrap"><table class="studio-table">
        <thead><tr><th>Chart</th><th>Difficulty</th><th>Notes</th><th>Pool</th><th>Actions</th></tr></thead>
        <tbody>${state.library.map(s => `<tr><td>${esc(s.title)} <small>${esc(s.artist)}</small>
            ${/^\/assets\/song-preview\/event\/full\/[\w-]+\.ogg$/.test(s.full) ? `<a href="${esc(s.full)}" target="_blank" rel="noopener">Full audio</a>` : ''}</td>
          <td>${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''}${s.constant == null ? '' : ' (' + Number(s.constant).toFixed(1) + ')'}</td>
          <td>${esc(s.totalNotes)}</td><td>${esc(s.pool)}</td>
          <td><div class="actions"><button class="btn" data-edit="${esc(s.id)}">Edit</button>
          <button class="btn danger" data-delete="${esc(s.id)}">Delete</button></div></td></tr>`).join('')}</tbody>
      </table></div>
      ${StudioRecovery.render(state, 'backups')}
      <details id="reset"><summary>Rehearsal &amp; reset</summary>
        <div class="actions"><button class="btn" id="btnLoadDemo">Load 8-player rehearsal</button>
        <button class="btn danger" id="btnResetClean">Reset tournament</button></div>
      </details>`;
    StudioRecovery.bind(pane, showToast, state);
    $('eventForm').onsubmit = saveForm('update-event');
    $('addSongForm').onsubmit = saveForm('upsert-song', { id: song?.id, eligible: song?.eligible });
    pane.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => {
      editingSongId = b.dataset.edit;
      renderLibraryTab();
      $('addSongForm').elements.title.focus();
    });
    pane.querySelectorAll('[data-delete]').forEach(b => b.onclick = () => {
      const id = b.dataset.delete;
      if (confirm('Delete ' + songById(id).title + '?')) postAction('delete-song', { id });
    });
    $('preset').onclick = () => replaceEvent('apply-library-preset','Replace the library, song previews, qualifier sets and host assignments with the event preset?');
    $('btnLoadDemo').onclick = () => replaceEvent('load-demo-data','Replace the current tournament with rehearsal data?');
    $('btnResetClean').onclick = () => replaceEvent('reset-tournament','Clear the roster, scores and bracket? Export a backup first.');
  }

  function saveForm(type, extra = {}) {
    return async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = Object.fromEntries(new FormData(form));
      if (await postAction(type, { ...values, ...extra })) showToast('Saved.');
    };
  }

  async function replaceEvent(type, warning) {
    if (!confirm(warning)) return;
    editingSongId = null;
    if (await postAction(type, { expectedRevision:state.revision })) showToast('Saved.');
  }

  function currentMatch() {
    return state.tournament.matches.find(m => m.id === state.tournament.currentMatchId);
  }

  function matchSelect(m) {
    return `<label class="field">Current match<select data-live-match-select>${state.tournament.matches.map(item =>
      `<option value="${esc(item.id)}"${item.id === m.id ? ' selected' : ''}>${esc(item.id)} · ${esc(item.players.map(id => playerById(id)?.name || 'TBD').join(' vs '))}</option>`).join('')}</select></label>`;
  }

  function renderSongs() {
    const pane = $('tabSongs');
    const m = currentMatch();
    pane.innerHTML = `<div class="monitor-head"><h2 class="ornament">Song selection</h2>
      <button class="btn primary" id="showSelection">Show selection →</button></div>
      ${matchSelect(m)}<div id="voteDesk" hidden></div>${StudioSongSelection.render(state, m, 'control')}
      <div class="actions"><button class="btn" id="spin">Spin song roulette</button>
        <button class="btn" id="stopSpin">Stop roulette</button></div>
      ${StudioMedia.render(state, 'reveals')}${StudioMedia.render(state, 'songs')}${StudioMedia.render(state, 'final')}`;
    pane.querySelector('[data-live-match-select]').onchange = e => postAction('select-match', { matchId:e.target.value, songSlot:0 });
    $('showSelection').disabled = !m.players.every(Boolean) || m.status === 'completed';
    $('showSelection').onclick = () => callMatch(m.id);
    $('spin').disabled = !m.songSelection.drawnPool.length || state.scene !== 'song-selection';
    $('spin').onclick = () => postAction('trigger-roulette');
    $('stopSpin').onclick = () => postAction('clear-roulette');
    window.voteDesk($('voteDesk'),state,'control');
    const revision = state.revision;
    StudioSongSelection.bind(pane, m, (type,payload) =>
      postAction(type, { ...payload, expectedRevision:revision }));
    StudioMedia.bind(pane, postAction, showToast);
  }

  function callMatch(id) {
    const m = state.tournament.matches.find(item => item.id === id);
    if (!m.players.every(Boolean)) return showToast('Choose a match with both players.', true);
    if (m.isGrandFinal && m.scores.every(row => row[0] != null && row[1] != null))
      return take({ scene:'grand-final-announcement', matchId:id, songSlot:2 });
    const manual = m.isGrandFinal && state.vote?.phase === 'Manual';
    return take({ scene:manual ? 'song-vote' : m.isGrandFinal ? 'grand-final-announcement' : 'song-selection', matchId:id, songSlot:0 });
  }

  function switchTab(tab) {
    clearTimeout(standingsTimer);
    standingsTimer = 0;
    activeTab = tab;
    renderAll();
    window.scrollTo(0,0);
  }

  async function take(step) {
    if (busy) return;
    if (step.briefingMissingPlan) {
      return showToast('Confirm Plan A or Plan B before advancing past Overview.', true);
    }
    if (step.briefingAction) {
      busy = true;
      try {
        await postAction('briefing-action', {
          action: step.briefingAction,
          fromStepId: step.fromStepId,
          expectedRevision: state.revision,
        });
      } finally {
        busy = false;
      }
      return;
    }
    if (activeTab === 'broadcast' && !$('scores').hidden && !step.scores && document.querySelector('[data-scores] [data-draft]:not([hidden])')) {
      return showToast('Save your score entries before changing the cue.', true);
    }
    if (step.tab) return switchTab(step.tab);
    if (step.scores) return $('scores').scrollIntoView();
    if (step.reveal && !confirm('Reveal the secret third track on air?')) return;
    const stage = step.scene.startsWith('qualifier-') ? 'qualifier' :
      ['start', 'rules-briefing', 'intermission'].includes(step.scene) ? state.stage : 'double-elimination';
    busy = true;
    try {
      if (step.scene === 'rules-briefing' && briefingPreview.active) {
        briefingPreview.active = false;
        $('livePreviewFrame')?.contentWindow?.postMessage({ type: 'briefing-preview-exit' }, location.origin);
      }
      const next = await postAction('take-cue', { ...step, stage, expectedRevision: state.revision });
      if (next && activeTab !== 'broadcast') switchTab('broadcast');
    } finally {
      busy = false;
    }
  }

  function renderBriefingBox(container) {
    if (typeof RulesBriefingData === 'undefined') return;
    const isPreview = briefingPreview.active;
    const onBriefingScene = state.scene === 'rules-briefing';
    if (!onBriefingScene && state.scene !== 'start' && !isPreview) return;

    const box = document.createElement('div');
    const lockedPlan = state.derived?.briefingLockedPlan || null;

    if (!onBriefingScene && !isPreview) {
      box.className = 'briefing-panel';
      box.innerHTML = `<div class="briefing-mode-bar">
          <span class="briefing-badge">Rules Briefing</span>
          <span class="briefing-meta">Opening → Rules Briefing → Qualifiers</span>
        </div>
        <div class="actions">
          <button type="button" class="btn primary" id="btnStartBriefing">Start Rules Briefing</button>
          <button type="button" class="btn" id="btnOpenBriefingPreview">Local Preview Rehearsal</button>
        </div>`;
      container.append(box);
      box.querySelector('#btnStartBriefing').onclick = () => take({ scene: 'rules-briefing', restartBriefing: true });
      box.querySelector('#btnOpenBriefingPreview').onclick = () => {
        briefingPreview = {
          active: true,
          plan: lockedPlan || 'plan-a',
          stepId: 'O1',
          seq: (briefingPreview.seq || 0) + 1,
          startedAt: serverNow(),
          settled: false,
        };
        renderAll();
        syncBriefingPreviewFrame();
      };
      return;
    }

    const b = isPreview ? briefingPreview : (state.broadcast?.briefing || {});
    const plan = isPreview ? briefingPreview.plan : (lockedPlan || b.plan || null);
    const stepId = b.stepId || 'O1';
    const step = RulesBriefingData.getStep(stepId);
    const chapter = RulesBriefingData.getChapter(stepId);
    const sequence = RulesBriefingData.getStepSequence(plan);
    const stepIndex = RulesBriefingData.getStepIndex(stepId, plan);
    const prevId = RulesBriefingData.getPreviousStep(stepId, plan);
    const nextId = RulesBriefingData.getNextStep(stepId, plan);
    const nextStep = nextId ? RulesBriefingData.getStep(nextId) : null;
    const needsPlanConfirm = !isPreview && stepId === 'O2' && !plan;
    const isFinalStep = stepId === 'F9';

    box.className = `briefing-panel${isPreview ? ' is-preview' : ''}`;
    const planControls = isPreview
      ? `<div class="briefing-plan-bar">
          <span class="briefing-plan-note">Local Preview Plan (Rehearsal only · never modifies tournament setup or Program)</span>
          <button type="button" class="btn${plan === 'plan-a' ? ' primary' : ''}" data-briefing-plan="plan-a">Plan A (≤20)</button>
          <button type="button" class="btn${plan === 'plan-b' ? ' primary' : ''}" data-briefing-plan="plan-b">Plan B (>20)</button>
        </div>`
      : lockedPlan
        ? `<div class="briefing-plan-bar">
            <span class="briefing-plan-note">Confirmed Tournament Plan (Locked by setup · ${lockedPlan === 'plan-a' ? 'Plan A: ≤20 Players · Stage 1 + Revival' : 'Plan B: >20 Players · Group A & B'})</span>
          </div>`
        : `<div class="briefing-plan-bar">
            <span class="briefing-plan-note">Confirm Briefing Plan (Required before leaving Overview · Does not modify event qualifier settings)</span>
            <button type="button" class="btn${plan === 'plan-a' ? ' primary' : ''}" data-briefing-plan="plan-a">Plan A (≤20)</button>
            <button type="button" class="btn${plan === 'plan-b' ? ' primary' : ''}" data-briefing-plan="plan-b">Plan B (>20)</button>
          </div>`;

    const nextLabel = isPreview
      ? (isFinalStep ? 'End of Preview' : `Next · ${nextId}`)
      : (isFinalStep ? 'Go to Qualifiers →' : nextId ? `Next · ${nextId}` : 'Confirm Plan A or B');

    box.innerHTML = `<div class="briefing-mode-bar">
        <span class="briefing-badge${isPreview ? ' is-preview' : ''}">${isPreview ? 'PREVIEW · LOCAL REHEARSAL (NOT ON AIR)' : 'ON AIR · PROGRAM BRIEFING'}</span>
        <div class="actions">
          ${isPreview && !onBriefingScene ? '<button type="button" class="btn primary" id="btnStartProgramBriefing">Start On Air (O1)</button>' : ''}
          <button type="button" class="btn" id="btnToggleBriefingPreview">${isPreview ? 'Exit Preview (Show Program)' : 'Local Preview Rehearsal'}</button>
        </div>
      </div>
      <div class="briefing-meta">
        <span>Chapter: <strong>${esc(chapter.label)}</strong> · Step <strong>${esc(stepId)}</strong> (${stepIndex + 1}/${sequence.length})</span>
        <span>${nextStep ? `Next: <strong>${esc(nextId)} · ${esc(nextStep.prompt)}</strong>` : (isFinalStep ? 'Next: <strong>Go to Qualifiers</strong>' : 'Next: <strong>Confirm Plan</strong>')}</span>
      </div>
      ${needsPlanConfirm ? '<div class="badge-warn">Plan unconfirmed: select Plan A or Plan B before advancing past Overview.</div>' : ''}
      ${planControls}
      <div class="actions">
        <button type="button" class="btn" id="btnBriefingPrev"${!prevId ? ' disabled' : ''}>Previous</button>
        <button type="button" class="btn primary" id="btnBriefingNext"${(isPreview && isFinalStep) || needsPlanConfirm ? ' disabled' : ''}>${esc(nextLabel)}</button>
        <button type="button" class="btn" id="btnBriefingReplay">Replay</button>
        <button type="button" class="btn" id="btnBriefingSkip">${isPreview ? 'Exit Preview (Skip)' : 'Skip Briefing'}</button>
      </div>
      <div class="briefing-mc-box">
        <small>MC Cue (Off-stage only · Never broadcast)</small>
        <div><strong>On-screen label:</strong> ${esc(step?.prompt || stepId)}</div>
        <div><strong>MC line:</strong> ${esc(step?.mcCue || '')}</div>
      </div>`;

    container.append(box);

    box.querySelector('#btnStartProgramBriefing')?.addEventListener('click', () => {
      take({ scene: 'rules-briefing', restartBriefing: true });
    });

    box.querySelector('#btnToggleBriefingPreview').onclick = () => {
      if (isPreview) {
        briefingPreview.active = false;
        $('livePreviewFrame')?.contentWindow?.postMessage({ type: 'briefing-preview-exit' }, location.origin);
        renderAll();
      } else {
        briefingPreview = {
          active: true,
          plan: lockedPlan || plan || 'plan-a',
          stepId: 'O1',
          seq: (briefingPreview.seq || 0) + 1,
          startedAt: serverNow(),
          settled: false,
        };
        renderAll();
        syncBriefingPreviewFrame();
      }
    };

    box.querySelectorAll('[data-briefing-plan]').forEach((btn) => {
      btn.onclick = async () => {
        const targetPlan = btn.dataset.briefingPlan;
        if (isPreview) {
          briefingPreview.plan = targetPlan;
          if (!RulesBriefingData.isStepValidForPlan(briefingPreview.stepId, targetPlan)) {
            briefingPreview.stepId = targetPlan === 'plan-a' ? 'A1' : 'B1';
            briefingPreview.startedAt = serverNow();
            briefingPreview.settled = false;
          }
          briefingPreview.seq += 1;
          renderAll();
          syncBriefingPreviewFrame();
          return;
        }
        if (busy) return;
        busy = true;
        try {
          await postAction('briefing-action', {
            action: 'confirm-plan',
            plan: targetPlan,
            fromStepId: stepId,
            expectedRevision: state.revision,
          });
        } finally {
          busy = false;
        }
      };
    });

    box.querySelector('#btnBriefingPrev').onclick = async () => {
      if (!prevId) return;
      if (isPreview) {
        briefingPreview.stepId = prevId;
        briefingPreview.seq += 1;
        briefingPreview.startedAt = serverNow();
        briefingPreview.settled = true;
        renderAll();
        syncBriefingPreviewFrame();
        return;
      }
      if (busy) return;
      busy = true;
      try {
        await postAction('briefing-action', { action: 'prev', fromStepId: stepId, expectedRevision: state.revision });
      } finally {
        busy = false;
      }
    };

    box.querySelector('#btnBriefingNext').onclick = async () => {
      if (isPreview) {
        if (!nextId) return;
        const prevChap = RulesBriefingData.getChapter(stepId).id;
        const nextChap = RulesBriefingData.getChapter(nextId).id;
        const transition = state.broadcast?.transition || 'shutter';
        const leadIn = prevChap !== nextChap ? (transition === 'shutter' ? 920 : transition === 'crystal-beam' ? 620 : 0) : 0;
        briefingPreview.stepId = nextId;
        briefingPreview.seq += 1;
        briefingPreview.startedAt = serverNow() + leadIn;
        briefingPreview.settled = false;
        renderAll();
        syncBriefingPreviewFrame();
        return;
      }
      if (isFinalStep) {
        take({ scene: 'qualifier-waiting', stage: 'qualifier' });
        return;
      }
      if (needsPlanConfirm) {
        return showToast('Confirm Plan A or Plan B before advancing past Overview.', true);
      }
      if (busy) return;
      busy = true;
      try {
        await postAction('briefing-action', { action: 'next', fromStepId: stepId, expectedRevision: state.revision });
      } finally {
        busy = false;
      }
    };

    box.querySelector('#btnBriefingReplay').onclick = async () => {
      if (isPreview) {
        briefingPreview.seq += 1;
        briefingPreview.startedAt = serverNow();
        briefingPreview.settled = false;
        renderAll();
        syncBriefingPreviewFrame();
        return;
      }
      if (busy) return;
      busy = true;
      try {
        await postAction('briefing-action', { action: 'replay', fromStepId: stepId, expectedRevision: state.revision });
      } finally {
        busy = false;
      }
    };

    box.querySelector('#btnBriefingSkip').onclick = async () => {
      if (isPreview) {
        briefingPreview.active = false;
        $('livePreviewFrame')?.contentWindow?.postMessage({ type: 'briefing-preview-exit' }, location.origin);
        renderAll();
        return;
      }
      if (busy) return;
      busy = true;
      try {
        await postAction('briefing-action', { action: 'skip', expectedRevision: state.revision });
      } finally {
        busy = false;
      }
    };
  }

  function renderProgram() {
    clearTimeout(standingsTimer);
    standingsTimer = 0;
    const isLive = activeTab === 'broadcast';
    const q = state.qualifier, d = state.derived, m = currentMatch();
    const qualifier = state.stage === 'qualifier';
    const group = d.linkPlayGroups[q.currentGroupIndex];
    const step = productionStep(state);
    const ctx = $('context');
    $('workflow').innerHTML = `<div><small>ON AIR</small><strong>${esc(labels[state.scene])}</strong></div>
      ${isLive ? `<button class="btn primary" id="nextCue">${esc(step.label)} →</button>` :
        '<button class="btn" data-jump="broadcast">Live production →</button>'}`;
    $('advanced').hidden = $('countdown').hidden = !isLive;
    $('scores').hidden = !isLive || (qualifier ? !group : !m.players.every(Boolean));
    if (!isLive) {
      ctx.innerHTML = `<h2>播出控制</h2><div class="actions">
        <button class="btn" data-cue="intermission">顯示休息畫面</button>
        <button class="btn" data-cue="bracket">繼續雙淘汰賽 →</button>
        </div>${activeTab === 'intermission' ? standbyTimerForm('intermission', '休息倒數') : ''}
        ${StudioMedia.render(state,activeTab)}`;
      bindStandbyTimerForms(ctx);
      StudioMedia.bind(ctx, postAction, showToast);
      return;
    }
    $('nextCue').onclick = () => take(step);
    const slot = qualifier ? q.currentSongSlot : state.tournament.currentSongSlot;
    const songs = qualifier ? (['stage1','groupA'].includes(d.activeRound) ? q.stage1Songs : q.stage2Songs) : m.songs;
    const players = qualifier ? group?.players || [] : m.players.map(playerById).filter(Boolean);
    const round = {stage1:'Stage 1',revival:'Revival',groupA:'Group A',groupB:'Group B'}[d.activeRound];
    ctx.innerHTML = `<div class="monitor-head"><h2 class="ornament">${qualifier ? 'Qualifiers · '+round : 'Double elimination'}</h2>
      <select id="stage" aria-label="Current stage"><option value="qualifier">Qualifiers</option>
        <option value="double-elimination"${qualifier ? '' : ' selected'}>Bracket</option></select></div>
      ${qualifier ? `<label class="field">Link Play<select id="liveGroup"${group ? '' : ' disabled'}>
        ${d.linkPlayGroups.map(g => `<option value="${g.groupIndex}"${g === group ? ' selected' : ''}>${esc(g.label)} · ${esc(g.players.map(p => p.name).join(', '))}</option>`).join('') || '<option>No groups</option>'}
        </select></label>` : matchSelect(m)}
      <div class="players">${players.map(p => {
        const score = qualifier ? p.scores[d.activeRound][slot] : m.scores[m.players.indexOf(p.id)][slot];
        return `<div><span>#${p.checkInNo}</span><b>${esc(p.name)}</b><strong>${p.dq ? 'DQ' : score == null ? '—' : R.formatScore(score)}</strong></div>`;
      }).join('')}</div>
      <label class="field">Current track<select id="liveTrack">${songs.map((id,i) =>
        `<option value="${i}"${i === slot ? ' selected' : ''}>${i+1} · ${esc(songById(id)?.title || 'Pending')}</option>`).join('')}</select></label>
      <div class="actions"><button class="btn" data-jump="${qualifier ? 'qualifiers' : 'bracket'}">${qualifier ? 'Qualifiers' : 'Bracket'}</button>
      ${qualifier ? '' : '<button class="btn" data-jump="songs">Song selection</button>'}
      <button class="btn" data-cue="${qualifier ? 'qualifier-waiting' : 'double-elimination-waiting'}">準備畫面</button></div>`;
    if (state.scene === 'start' || state.scene === 'intermission') {
      const box = document.createElement('div');
      box.innerHTML = standbyTimerForm(state.scene, state.scene === 'start' ? '開場倒數' : '休息倒數');
      ctx.append(box);
      bindStandbyTimerForms(box);
    }
    renderBriefingBox(ctx);
    if (qualifier) {
      const controls = document.createElement('div');
      controls.className = 'actions';
      const playing = state.broadcast.standings?.startedAt != null;
      const board = state.broadcast.standings;
      const ready = players.some(p => !p.dq) && players.every(p => p.dq || p.scores[d.activeRound].every(Number.isFinite));
      const reveal = state.scene === 'qualifier-standings' ? board?.reveal : null;
      const sameGroupReveal = Boolean(reveal && reveal.groupIndex === q.currentGroupIndex && reveal.round === d.activeRound);
      const remaining = reveal && Number.isFinite(board?.startedAt) ? board.startedAt - serverNow() : 0;
      const revealActive = remaining > 0;
      const snapshotRows = revealActive && Array.isArray(reveal?.snapshot?.rows) ? reveal.snapshot.rows : null;
      const count = snapshotRows
        ? snapshotRows.length
        : d.qualifierRankings[d.activeRound].rows.filter(r => !board?.completedOnly || (!r.dq && r.songsPlayed === 3)).length;
      const buttons = [
        `<button class="btn" data-cue="qualifier-result"${players.length && players.every(p => p.dq || Number.isFinite(p.scores[d.activeRound][slot])) ? '' : ' disabled'}>本組單曲成績</button>`,
        '<button class="btn" data-cue="qualifier-standings">即時排名</button>',
        `<button class="btn" data-rank-view="reveal"${ready ? '' : ' disabled'}>${sameGroupReveal ? '重播本組' : '播放本組排名'}</button>`,
        reveal ? '<button class="btn" data-rank-view="skip">跳過動畫</button>' : '',
      ];
      if (state.scene === 'qualifier-standings' && count > 8) {
        buttons.push(
          '<button class="btn" data-page="previous">上移四名</button>',
          `<button class="btn" data-page="${playing ? 'pause' : 'play'}">${playing ? '暫停捲動' : '繼續捲動'}</button>`,
          '<button class="btn" data-page="next">下移四名</button>',
          '<button class="btn" data-page="restart">從頭播放</button>'
        );
      }
      controls.innerHTML = buttons.join('');
      controls.querySelectorAll('[data-page]').forEach(button => {
        button.onclick = async () => {
          if (busy) return;
          busy = true;
          try {
            await postAction('standings-page', { command: button.dataset.page, expectedRevision: state.revision });
          } finally {
            busy = false;
          }
        };
      });
      controls.querySelectorAll('[data-rank-view]').forEach(button => {
        button.onclick = () => take({ scene: 'qualifier-standings', standingsView: button.dataset.rankView });
      });
      if (reveal) {
        const skip = controls.querySelector('[data-rank-view="skip"]');
        const pages = controls.querySelectorAll('[data-page]');
        skip.hidden = !revealActive;
        if (revealActive) {
          pages.forEach(button => { button.disabled = true; });
          standingsTimer = setTimeout(() => {
            standingsTimer = 0;
            skip.hidden = true;
            pages.forEach(button => { button.disabled = false; });
          }, Math.min(remaining, 60000));
        }
      }
      ctx.append(controls);
    }
    if (!qualifier || state.scene === 'bracket') {
      const controls = document.createElement('div');
      controls.className = 'actions';
      const latest = state.tournament.matches.find(item => item.id === state.broadcast.bracketLatest && item.winnerId);
      controls.innerHTML = `<button class="btn" data-view="overview">對陣全景</button>
        <button class="btn" data-view="replay"${latest ? '' : ' disabled'}>重播晉級 ${esc(latest?.id || '')}</button>
        ${state.scene === 'bracket' ? '<button class="btn" data-view="skip">跳過動畫</button>' : ''}`;
      controls.querySelectorAll('button').forEach(button => {
        button.onclick = () => postAction('set-scene', {
          scene: 'bracket', stage: 'double-elimination', bracketView: button.dataset.view,
        });
      });
      ctx.append(controls);
    }
    $('stage').onchange = e => postAction('update-event',{stage:e.target.value});
    if (qualifier) $('liveGroup').onchange = e => postAction('set-qualifier-group',{groupIndex:Number(e.target.value),songSlot:0});
    else ctx.querySelector('[data-live-match-select]').onchange = e => postAction('select-match',{matchId:e.target.value,songSlot:0});
    $('liveTrack').onchange = e => postAction(qualifier ? 'set-qualifier-group' : 'select-match',{matchId:m.id,songSlot:Number(e.target.value)});
    $('sourceStatus').textContent = 'OBS · ' + state.captureStatus.slots.length + ' 人 · ' + (state.captureStatus.confirmedAt ? '已核對' : '尚未核對');
    if (!$('scores').hidden) StudioScores.mount(document.querySelector('[data-scores]'), state, postAction, showToast);
    if ($('advanced').open) renderAdvanced();
  }

  function renderAdvanced() {
    const b = state.broadcast;
    $('displayOptions').innerHTML = `<div class="sub-grid">
      <label class="field">Theme<select id="theme">${options(['light','conflict','beyond'],state.event.theme)}</select></label>
      <label class="field">Transition<select id="transition">${options(['shutter','crystal-beam','cut'],b.transition)}</select></label>
      <button class="btn" id="testTransition">Run transition</button>
      <button class="btn" id="frames">${b.showCaptureFrames ? 'Hide' : 'Show'} capture frames</button></div>
      ${standbyTimerForm('start', '開場倒數', '-adv')}
      <form id="processing" class="actions">${field('Processing message','processingMessage',b.processingMessage)}
        <button class="btn">Save message</button></form>`;
    $('theme').onchange = e => postAction('set-theme',{theme:e.target.value});
    $('transition').onchange = e => postAction('set-broadcast-options',{transition:e.target.value});
    $('testTransition').onclick = () => postAction('trigger-transition',{transition:b.transition});
    $('frames').onclick = () => postAction('set-broadcast-options',{showCaptureFrames:!b.showCaptureFrames});
    $('processing').onsubmit = saveForm('set-broadcast-options');
    bindStandbyTimerForms($('displayOptions'));
    $('sceneCueGroups').innerHTML = Object.entries(StudioScenes).map(([group, scenes]) =>
      `<div><h3>${group}</h3><div class="actions">${Object.entries(scenes).map(([id,label]) =>
        `<button class="btn${id === state.scene ? ' active' : ''}" data-cue="${id}">${label}</button>`).join('')}</div></div>`).join('');
    $('sources').innerHTML = StudioCapture.render(state);
    StudioCapture.bind($('sources'), postAction, showToast);
    $('referee').innerHTML = StudioRecovery.render(state,'referee');
    StudioRecovery.bind($('referee'),showToast,state);
  }

  const panes = {
    qualifiers: ['tabQualifier',renderQualifierTab],
    bracket: ['tabBracket',renderBracketTab],
    songs: ['tabSongs',renderSongs],
    event: ['tabLibrary',renderLibraryTab],
  };

  // Keep unsaved form values when another desk sends an unrelated state update.
  const drafts = new Map();
  function draftKey(form) {
    if (!form?.id || form.id === 'source-form') return;
    const context = form.id === 'matchRuling' ? currentMatch().id :
      form.id === 'qualifierRuling' ? state.derived.activeRound : form.dataset.id || '';
    return [form.id,context].join(':');
  }
  $('workspace').addEventListener('input', e => {
    const form = e.target.form;
    const key = draftKey(form);
    if (key) drafts.set(key,Object.fromEntries(new FormData(form)));
  });
  $('workspace').addEventListener('submit', e => drafts.delete(draftKey(e.target)),true);

  function renderAll() {
    const focus = document.activeElement;
    const formKey = draftKey(focus.form);
    const position = focus.selectionStart;
    const open = [...document.querySelectorAll('details[open][id]')].map(el => el.id);
    $('workspace').hidden = false;
    StudioMedia.volume($('globalVolume'),state,postAction);
    document.querySelectorAll('[data-tab]').forEach(button => {
      button.setAttribute('aria-selected',String(button.dataset.tab === activeTab));
    });
    for (const [tab,[id]] of Object.entries(panes)) $(id).hidden = activeTab !== tab;
    $('program').hidden = Boolean(panes[activeTab]);
    if (panes[activeTab]) panes[activeTab][1]();
    else renderProgram();
    for (const id of open) if ($(id)) $(id).open = true;
    for (const form of document.forms) {
      const key = draftKey(form);
      const draft = drafts.get(key);
      if (!draft) continue;
      for (const [name,value] of Object.entries(draft)) {
        const input = form.elements.namedItem(name);
        if (!input) continue;
        input.value = value;
        if (formKey === key && focus.name === name && !form.closest('[hidden]')) {
          input.focus({preventScroll:true});
          if (position != null) input.setSelectionRange(position,position);
        }
      }
    }
  }

  function receive(next) {
    if (state && next.revision === state.revision) {
      state.vote = next.vote;
      window.voteDesk($('voteDesk'),state,'control');
    }
    if (state && next.revision <= state.revision) return;
    const enteringProgramBriefing = state?.scene !== 'rules-briefing' && next.scene === 'rules-briefing';
    if (state && (state.eventId !== next.eventId || state.qualifier.drawnAt !== next.qualifier.drawnAt ||
        state.qualifier.seededTop8.length !== next.qualifier.seededTop8.length)) drafts.clear();
    clockOffset = (next.serverNow || Date.now()) - Date.now();
    state = next;
    if (enteringProgramBriefing && briefingPreview.active) {
      briefingPreview.active = false;
      $('livePreviewFrame')?.contentWindow?.postMessage({ type: 'briefing-preview-exit' }, location.origin);
    }
    renderAll();
    if (briefingPreview.active) {
      syncBriefingPreviewFrame();
    } else {
      $('livePreviewFrame').contentWindow.postMessage('refresh-program', location.origin);
    }
  }

  $('livePreviewFrame')?.addEventListener('load', () => {
    if (briefingPreview.active) syncBriefingPreviewFrame();
  });

  $('workspace').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const { tab, jump, cue } = button.dataset;
    if (tab || jump) switchTab(tab || jump);
    if (cue) take({ scene: cue });
  });
  $('advanced').ontoggle = () => { if ($('advanced').open && state) renderAdvanced(); };
  $('btnTriggerCountdown').onclick = () => postAction('trigger-countdown');
  $('btnClearCountdown').onclick = () => postAction('clear-countdown');
  window.addEventListener('message', event => {
    if (event.origin === location.origin && event.data?.type === 'media-error') showToast('Unable to play media. Check the file and codec.', true);
  });
  window.StudioStaff.connect('control', $('connStatus'), 'Connected', receive);
  setInterval(updateWaitLabels, 1000);
})();
