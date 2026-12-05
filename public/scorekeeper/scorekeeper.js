(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  let state = null;
  let mode = 'de'; // 'de' | 'qualifier'
  let localSlot;

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function showToast(msg, isError) {
    const el = document.getElementById('skToast');
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle('error', Boolean(isError));
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 4000);
  }

  async function postAction(type, payload) {
    try {
      const next = await window.StudioStaff.post('scorekeeper', type, payload);
      if (!state || next.revision >= state.revision) state = next;
      render();
      return state;
    } catch (error) {
      showToast(error.message || 'Failed to save score', true);
      return null;
    }
  }

  function songById(id) {
    return (state?.library || []).find((s) => s.id === id) || null;
  }

  function playerById(id) {
    return (state?.qualifier?.players || []).find((p) => p.id === id) || null;
  }

  function scoreInput(form) {
    const input = new FormData(form);
    const gauge = input.get('gauge');
    const counts = Object.fromEntries(['pure', 'shinyPure', 'far', 'lost'].filter((key) => input.get(key) !== '')
      .map((key) => [key, Number(input.get(key))]));
    const displayed = input.get('manualScore').trim();
    return { ...counts, hardMode: gauge === 'hard', easyMode: gauge === 'easy', gaugeFailed: gauge === 'lost',
      ...(displayed === '' ? {} : { manualScore: true, score: Number(displayed) }) };
  }

  function attachLiveCalc(cardEl, totalNotes) {
    const inputs = cardEl.querySelectorAll('input, select');
    const scoreEl = cardEl.querySelector('[data-preview-score]');
    const metaEl = cardEl.querySelector('[data-preview-meta]');
    const warnEl = cardEl.querySelector('[data-note-warn]');

    function update() {
      const pure = Number(cardEl.querySelector('[name="pure"]').value) || 0;
      const shinyPure = Number(cardEl.querySelector('[name="shinyPure"]').value) || 0;
      const far = Number(cardEl.querySelector('[name="far"]').value) || 0;
      const lost = Number(cardEl.querySelector('[name="lost"]').value) || 0;
      const gauge = cardEl.querySelector('[name="gauge"]').value;
      const manualRaw = cardEl.querySelector('[name="manualScore"]').value.trim();

      const j = R.normaliseJudgements({ pure, shinyPure, far, lost });
      const computed = manualRaw !== ''
        ? Number(manualRaw)
        : R.computeScoreFromJudgements(j, totalNotes);
      const grade = R.computeGrade(computed);
      const clear = R.computeClearType(j, {
        hardMode: gauge === 'hard',
        easyMode: gauge === 'easy',
        gaugeFailed: gauge === 'lost',
      });

      scoreEl.textContent = R.formatScore(computed);
      metaEl.textContent = `${grade.code} · ${clear.code}`;
      const sum = R.sumJudgements(j);
      if (totalNotes > 0 && sum !== totalNotes && manualRaw === '') {
        warnEl.textContent = `Note sum ${sum} ≠ chart totalNotes ${totalNotes}`;
      } else {
        warnEl.textContent = '';
      }
    }

    inputs.forEach((inp) => inp.addEventListener('input', update));
    update();
  }

  function buildJudgeCardHtml(opts) {
    const j = opts.judgement || {};
    const counts = j.judgementsRecorded === false ? {} : j;
    const gauge = j.gaugeFailed ? 'lost' : (j.hardMode ? 'hard' : (j.easyMode ? 'easy' : 'normal'));
    const savedText = opts.savedScore !== null && opts.savedScore !== undefined ? R.formatScore(opts.savedScore) : 'NOT SAVED';

    return `
      <form class="studio-card sk-player-card" data-entry-form>
        <div class="sk-player-head">
          <div>
            <div style="font-size:12px;color:var(--studio-cyan);font-family:var(--studio-display);">${esc(opts.subLabel)}</div>
            <div class="sk-player-name">${esc(opts.name)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:11px;color:var(--studio-muted);">SAVED</div>
            <div style="font-family:var(--studio-score);font-size:20px;">${savedText}</div>
          </div>
        </div>

        <div class="sk-judge-grid">
          <label class="field">PURE (Max ${opts.totalNotes})<input name="pure" type="number" min="0" value="${counts.pure ?? ''}"></label>
          <label class="field">Shiny PURE<input name="shinyPure" type="number" min="0" value="${counts.shinyPure ?? ''}"></label>
          <label class="field">FAR<input name="far" type="number" min="0" value="${counts.far ?? ''}"></label>
          <label class="field">LOST<input name="lost" type="number" min="0" value="${counts.lost ?? ''}"></label>
          <div class="field">
            <label>Gauge / Clear Mode</label>
            <select name="gauge">
              <option value="normal"${gauge === 'normal' ? ' selected' : ''}>Normal Clear</option>
              <option value="easy"${gauge === 'easy' ? ' selected' : ''}>Easy Clear</option>
              <option value="hard"${gauge === 'hard' ? ' selected' : ''}>Hard Clear</option>
              <option value="lost"${gauge === 'lost' ? ' selected' : ''}>Track Lost (Failed)</option>
            </select>
          </div>
          <label class="field">Game score<input name="manualScore" type="number" min="0" value="${j.manualScore ? (opts.savedScore ?? '') : ''}"></label>
        </div>

        <div class="sk-preview-box">
          <div>
            <div style="font-size:11px;color:var(--studio-muted);">FORMULA PREVIEW (${opts.totalNotes} NOTES)</div>
            <div class="sk-preview-score" data-preview-score>00'000'000</div>
            <div class="sk-note-warn" data-note-warn></div>
          </div>
          <div style="font-family:var(--studio-display);font-size:18px;font-weight:700;color:var(--studio-cyan);" data-preview-meta>EX+ · PM</div>
        </div>

        <div style="display:flex;gap:10px;">
          <button type="submit" class="btn primary" style="flex:1;">Save Score</button>
          <button type="button" class="btn danger" data-clear-score>Clear</button>
        </div>
      </form>
    `;
  }

  function renderDeMode(container) {
    const matches = state.tournament?.matches || [];
    const m = matches.find((item) => item.id === state.tournament?.currentMatchId) || matches[0];
    const slot = localSlot ?? state.tournament?.currentSongSlot ?? 0;
    const song = songById(m?.songs?.[slot]);
    const totalNotes = song?.totalNotes || 1000;
    const p1 = playerById(m?.players?.[0]);
    const p2 = playerById(m?.players?.[1]);

    document.getElementById('skMetaSummary').textContent = `${m?.title || 'Match'} · Track ${slot + 1}/3 · ${song?.title || 'Unselected Track'} (${totalNotes} notes)`;

    container.innerHTML = `
      <div class="studio-card sk-selector-bar">
        <div class="field">
          <label>Match</label>
          <select id="skMatchSelect" disabled>
            ${matches.map((item) => `<option value="${esc(item.id)}"${item.id === m.id ? ' selected' : ''}>${esc(item.id)} · ${esc(item.title)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Track Slot</label>
          <select id="skMatchSlot">
            ${[0, 1, 2].map((i) => `<option value="${i}"${i === slot ? ' selected' : ''}>Track ${i + 1}: ${esc(songById(m.songs?.[i])?.title || 'Pending')}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="sk-cards">
        ${song && p1 && p2 ? [0, 1].map((pi) => {
          const p = pi === 0 ? p1 : p2;
          return buildJudgeCardHtml({
            subLabel: `PLAYER ${pi + 1} · SEED #${m.seeds?.[pi] || '?'}`,
            name: p?.name || 'TBD',
            totalNotes,
            savedScore: m.scores?.[pi]?.[slot],
            judgement: m.judgements?.[pi]?.[slot],
          });
        }).join('') : '<div class="studio-card">Awaiting a called match and an available track.</div>'}
      </div>
    `;

    container.querySelector('#skMatchSlot').addEventListener('change', (e) => { localSlot = Number(e.target.value); render(); });

    container.querySelectorAll('[data-entry-form]').forEach((form, pi) => {
      const p = pi === 0 ? p1 : p2;
      if (m.status === 'completed' || p.dq || p.absentUntil) form.querySelectorAll('button').forEach((button) => { button.disabled = true; });
      attachLiveCalc(form, totalNotes);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = { ...scoreInput(form), matchId: m.id, slot, playerIndex: pi, playerId: m.players[pi], songId: song.id };
        const ok = await postAction('record-match-score', payload);
        if (ok) showToast(`Saved Player ${pi + 1} score for ${m.id} Track ${slot + 1}.`);
      });

      form.querySelector('[data-clear-score]').addEventListener('click', () => {
        postAction('record-match-score', { matchId: m.id, slot, playerIndex: pi, playerId: m.players[pi], songId: song.id, clear: true });
      });
    });
  }

  function renderQualifierMode(container) {
    const q = state.qualifier || {};
    const d = state.derived || {};
    const round = d.activeRound || 'stage1';
    const groups = d.linkPlayGroups || [];
    const activeGroup = groups[q.currentGroupIndex || 0] || groups[0] || { label: 'Group 1', players: [] };
    const slot = localSlot ?? q.currentSongSlot ?? 0;
    const songList = (round === 'revival' || round === 'groupB') ? (q.stage2Songs || []) : (q.stage1Songs || []);
    const song = songById(songList[slot]);
    const totalNotes = song?.totalNotes || 1000;

    document.getElementById('skMetaSummary').textContent = `${round.toUpperCase()} · ${activeGroup.label} · Track ${slot + 1}/3 · ${song?.title || 'Designated Chart'} (${totalNotes} notes)`;

    container.innerHTML = `
      <div class="studio-card sk-selector-bar">
        <div class="field">
          <label>Qualifier Round</label>
          <select id="skQRound" disabled>
            <option value="stage1"${round === 'stage1' ? ' selected' : ''}>Plan A · Stage 1</option>
            <option value="revival"${round === 'revival' ? ' selected' : ''}>Plan A · Revival</option>
            <option value="groupA"${round === 'groupA' ? ' selected' : ''}>Plan B · Group A</option>
            <option value="groupB"${round === 'groupB' ? ' selected' : ''}>Plan B · Group B</option>
          </select>
        </div>
        <div class="field">
          <label>LinkPlay Group (Max 4)</label>
          <select id="skQGroup" disabled>
            ${groups.map((g) => `<option value="${g.groupIndex}"${g.groupIndex === activeGroup.groupIndex ? ' selected' : ''}>${esc(g.label)}: ${esc(g.players.map((p) => p.name).join(', '))}</option>`).join('') || '<option value="0">No Groups</option>'}
          </select>
        </div>
        <div class="field">
          <label>Designated Song Slot</label>
          <select id="skQSlot">
            ${[0, 1, 2].map((i) => `<option value="${i}"${i === slot ? ' selected' : ''}>Track ${i + 1}: ${esc(songById(songList[i])?.title || 'Song')}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="sk-cards">
        ${activeGroup.players.map((p) => buildJudgeCardHtml({
          subLabel: `CHECK-IN #${p.checkInNo} · PTT ${Number(p.ptt || 12).toFixed(2)}`,
          name: p.name,
          totalNotes,
          savedScore: p.scores?.[round]?.[slot],
          judgement: p.judgements?.[round]?.[slot],
        })).join('') || '<div class="studio-card">No players in this LinkPlay group.</div>'}
      </div>
    `;

    container.querySelector('#skQSlot').addEventListener('change', (e) => { localSlot = Number(e.target.value); render(); });

    container.querySelectorAll('[data-entry-form]').forEach((form, idx) => {
      const player = activeGroup.players[idx];
      if (!player) return;
      if (!song || q.seededTop8.length || (round === 'stage1' && q.stage1Qualified) || player.dq || player.absentUntil) {
        form.querySelectorAll('button').forEach((button) => { button.disabled = true; });
      }
      attachLiveCalc(form, totalNotes);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = { ...scoreInput(form), playerId: player.id, round, slot, songId: song?.id };
        const ok = await postAction('record-qualifier-score', payload);
        if (ok) showToast(`Saved ${player.name} score for ${round} Track ${slot + 1}.`);
      });

      form.querySelector('[data-clear-score]').addEventListener('click', () => {
        postAction('record-qualifier-score', { playerId: player.id, round, slot, songId: song?.id, clear: true });
      });
    });
  }

  function getContextKey(st) {
    if (!st) return '';
    return [
      mode,
      st.tournament?.currentMatchId || '',
      st.tournament?.currentSongSlot ?? 0,
      st.derived?.activeRound || '',
      st.qualifier?.currentGroupIndex ?? 0,
      st.qualifier?.currentSongSlot ?? 0,
    ].join('|');
  }

  let lastContextKey = '';
  let pendingRender = false;

  function isEditingForm(container) {
    const active = document.activeElement;
    return Boolean(
      active &&
      container &&
      container.contains(active) &&
      ['INPUT', 'SELECT', 'TEXTAREA'].includes(active.tagName)
    );
  }

  function render() {
    if (!state) return;
    pendingRender = false;
    lastContextKey = getContextKey(state);
    document.querySelectorAll('[data-skmode]').forEach((b) => b.classList.toggle('active', b.dataset.skmode === mode));
    const container = document.getElementById('skContent');
    if (mode === 'de') renderDeMode(container);
    else renderQualifierMode(container);
  }

  const skContentEl = document.getElementById('skContent');
  skContentEl.addEventListener('focusout', () => {
    setTimeout(() => {
      if (pendingRender && !isEditingForm(skContentEl)) {
        render();
      }
    }, 0);
  });

  document.querySelectorAll('[data-skmode]').forEach((b) => {
    b.addEventListener('click', () => {
      mode = b.dataset.skmode;
      localSlot = undefined;
      render();
    });
  });

  window.StudioStaff.connect('scorekeeper', document.getElementById('skConn'), 'SSE ARBITER LIVE', (next) => {
    if (state && next.revision <= state.revision) return;
    if (!state || next.stage !== state.stage) mode = next.stage === 'qualifier' ? 'qualifier' : 'de';
    const nextKey = getContextKey(next);
    if (nextKey !== lastContextKey) localSlot = undefined;
    state = next;
    if (isEditingForm(skContentEl) && nextKey === lastContextKey) pendingRender = true;
    else render();
  });
})();

