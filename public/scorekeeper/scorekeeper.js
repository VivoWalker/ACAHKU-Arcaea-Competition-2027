(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  const S = window.StudioStaff;
  const { esc } = S;

  let state = null;
  let mode = 'de';
  let localSlot;
  const container = document.getElementById('skContent');
  const guard = S.bindFocusGuard(container, () => render());

  const songById = (id) => (state?.library || []).find((s) => s.id === id) || null;
  const playerById = (id) => (state?.qualifier?.players || []).find((p) => p.id === id) || null;
  const toast = (msg, err) => S.toast('skToast', msg, err);

  async function post(type, payload) {
    try {
      const next = await S.post('scorekeeper', type, payload);
      if (!state || next.revision >= state.revision) state = next;
      render();
      return state;
    } catch (err) { toast(err.message || 'Failed to save score', true); return null; }
  }

  function scoreInput(form) {
    const fd = new FormData(form);
    const gauge = fd.get('gauge');
    const counts = Object.fromEntries(['pure', 'shinyPure', 'far', 'lost'].filter((k) => fd.get(k) !== '').map((k) => [k, Number(fd.get(k))]));
    const manual = fd.get('manualScore').trim();
    return { ...counts, hardMode: gauge === 'hard', easyMode: gauge === 'easy', gaugeFailed: gauge === 'lost', ...(manual === '' ? {} : { manualScore: true, score: Number(manual) }) };
  }

  function attachLiveCalc(card, totalNotes) {
    const [scoreEl, metaEl, warnEl] = ['score', 'meta'].map((k) => card.querySelector(`[data-preview-${k}]`)).concat(card.querySelector('[data-note-warn]'));
    const update = () => {
      const val = (n) => Number(card.querySelector(`[name="${n}"]`).value) || 0;
      const gauge = card.querySelector('[name="gauge"]').value;
      const manual = card.querySelector('[name="manualScore"]').value.trim();
      const j = R.normaliseJudgements({ pure: val('pure'), shinyPure: val('shinyPure'), far: val('far'), lost: val('lost') });
      const computed = manual !== '' ? Number(manual) : R.computeScoreFromJudgements(j, totalNotes);
      const clear = R.computeClearType(j, { hardMode: gauge === 'hard', easyMode: gauge === 'easy', gaugeFailed: gauge === 'lost' });
      scoreEl.textContent = R.formatScore(computed);
      metaEl.textContent = `${R.computeGrade(computed).code} · ${clear.code}`;
      const sum = R.sumJudgements(j);
      warnEl.textContent = totalNotes > 0 && sum !== totalNotes && manual === '' ? `Note sum ${sum} ≠ chart totalNotes ${totalNotes}` : '';
    };
    card.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', update));
    update();
  }

  function buildJudgeCard(opts) {
    const j = opts.judgement || {};
    const c = j.judgementsRecorded === false ? {} : j;
    const gauge = j.gaugeFailed ? 'lost' : (j.hardMode ? 'hard' : (j.easyMode ? 'easy' : 'normal'));
    const savedText = opts.savedScore != null ? R.formatScore(opts.savedScore) : 'NOT SAVED';
    return `
      <form class="studio-card sk-player-card" ${opts.attrs || ''}>
        <div class="sk-player-head">
          <div><div style="font-size:12px;color:var(--studio-cyan);font-family:var(--studio-display);">${esc(opts.subLabel)}</div><div class="sk-player-name">${esc(opts.name)}</div></div>
          <div style="text-align:right;"><div style="font-size:11px;color:var(--studio-muted);">SAVED</div><div style="font-family:var(--studio-score);font-size:20px;">${savedText}</div></div>
        </div>
        <div class="sk-judge-grid">
          <label class="field">PURE (Max ${opts.totalNotes})<input name="pure" type="number" min="0" value="${c.pure ?? ''}"></label>
          <label class="field">Shiny PURE<input name="shinyPure" type="number" min="0" value="${c.shinyPure ?? ''}"></label>
          <label class="field">FAR<input name="far" type="number" min="0" value="${c.far ?? ''}"></label>
          <label class="field">LOST<input name="lost" type="number" min="0" value="${c.lost ?? ''}"></label>
          <div class="field"><label>Gauge / Clear Mode</label><select name="gauge">
            <option value="normal"${gauge === 'normal' ? ' selected' : ''}>Normal Clear</option>
            <option value="easy"${gauge === 'easy' ? ' selected' : ''}>Easy Clear</option>
            <option value="hard"${gauge === 'hard' ? ' selected' : ''}>Hard Clear</option>
            <option value="lost"${gauge === 'lost' ? ' selected' : ''}>Track Lost (Failed)</option>
          </select></div>
          <label class="field">Game score<input name="manualScore" type="number" min="0" value="${j.manualScore ? (opts.savedScore ?? '') : ''}"></label>
        </div>
        <div class="sk-preview-box">
          <div><div style="font-size:11px;color:var(--studio-muted);">FORMULA PREVIEW (${opts.totalNotes} NOTES)</div><div class="sk-preview-score" data-preview-score>00'000'000</div><div class="sk-note-warn" data-note-warn></div></div>
          <div style="font-family:var(--studio-display);font-size:18px;font-weight:700;color:var(--studio-cyan);" data-preview-meta>EX+ · PM</div>
        </div>
        <div style="display:flex;gap:10px;">
          <button type="submit" class="btn primary" style="flex:1;"${opts.locked ? ' disabled' : ''}>Save Score</button>
          ${opts.clearable ? `<button type="button" class="btn danger" data-clear-score${opts.locked ? ' disabled' : ''}>Clear</button>` : ''}
        </div>
      </form>
    `;
  }

  function renderTiebreaksSection(tbs, titleFn, cardsFn, confirmDisabledFn) {
    return tbs.map((tb, idx) => {
      const tbSong = songById(tb.songId);
      const tbNotes = tbSong?.totalNotes || 1000;
      const disabled = confirmDisabledFn(tb);
      return `
        <div class="studio-card" style="margin-top:18px;">
          <div class="sk-mode-row" style="margin-bottom:14px;">
            <h2 style="margin:0;">${esc(titleFn(tb, idx, tbSong, tbNotes))} · ${tb.confirmed ? 'CONFIRMED' : 'PENDING'}</h2>
            <button type="button" class="btn ${tb.confirmed ? 'warn' : 'success'}" data-tb-confirm="${esc(tb.id)}"${disabled ? ' disabled' : ''}>${tb.confirmed ? 'Reopen Tiebreak' : 'Confirm Tiebreak'}</button>
          </div>
          <div class="sk-cards">${cardsFn(tb, tbNotes)}</div>
        </div>`;
    }).join('');
  }

  function bindJudgeForms(selector, getNotes, buildPayload, toastLabel, clearPayload) {
    container.querySelectorAll(selector).forEach((form) => {
      attachLiveCalc(form, getNotes(form));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (await post(...buildPayload(form))) toast(toastLabel(form));
      });
      if (clearPayload) {
        form.querySelector('[data-clear-score]')?.addEventListener('click', () => post(...clearPayload(form)));
      }
    });
  }

  function renderDe() {
    const matches = state.tournament?.matches || [];
    const m = matches.find((item) => item.id === state.tournament?.currentMatchId) || matches[0];
    const slot = localSlot ?? state.tournament?.currentSongSlot ?? 0;
    const song = songById(m?.songs?.[slot]);
    const totalNotes = song?.totalNotes || 1000;
    const [p1, p2] = [playerById(m?.players?.[0]), playerById(m?.players?.[1])];
    const outcome = state.derived?.matchEvaluations?.[m?.id];
    const hostHidden = slot === 2 && m && !m.songSelection?.hostRevealed;
    const tbs = m?.tiebreaks || [];

    document.getElementById('skMetaSummary').textContent = `${m?.title || 'Match'} · Track ${slot + 1}/3 · ${song?.title || (hostHidden ? 'Host 3rd Song (Hidden)' : 'Unselected Track')} (${totalNotes} notes)`;

    container.innerHTML = `
      <div class="studio-card sk-selector-bar">
        <div class="field"><label>Match</label><select disabled>${matches.map((item) => `<option${item.id === m?.id ? ' selected' : ''}>${esc(item.id)} · ${esc(item.title)}</option>`).join('')}</select></div>
        <div class="field"><label>Track Slot</label><select id="skMatchSlot">${[0, 1, 2].map((i) => `<option value="${i}"${i === slot ? ' selected' : ''}>Track ${i + 1}: ${esc(songById(m?.songs?.[i])?.title || (i === 2 && m?.hostPickStatus === 'designated-hidden' ? 'Hidden Secret' : 'Pending'))}</option>`).join('')}</select></div>
      </div>
      ${outcome?.tiebreakRequired ? '<div class="badge-warn">Match tied after 3 songs — score &amp; confirm a Tiebreaker below.</div>' : ''}
      <div class="sk-cards">
        ${song && p1 && p2 && !hostHidden ? [0, 1].map((pi) => {
          const pl = pi === 0 ? p1 : p2;
          return buildJudgeCard({
            attrs: `data-de-form="${pi}"`, subLabel: `PLAYER ${pi + 1} · SEED #${m.seeds?.[pi] || '?'}`, name: pl.name, totalNotes,
            savedScore: m.scores?.[pi]?.[slot], judgement: m.judgements?.[pi]?.[slot], clearable: true,
            locked: m.status === 'completed' || pl.dq || Boolean(pl.absentUntil),
          });
        }).join('') : `<div class="studio-card">${hostHidden ? 'Host 3rd Song is hidden until reveal on Control / Host Desk.' : 'Awaiting a called match and an available track.'}</div>`}
      </div>
      ${renderTiebreaksSection(tbs, (tb, idx, s, n) => `Match Tiebreaker #${idx + 1} · ${s?.title || tb.songId} (${n}n)`, (tb, n) => p1 && p2 ? [0, 1].map((pi) => buildJudgeCard({
        attrs: `data-tb-form="${esc(tb.id)}" data-pi="${pi}"`, subLabel: `TIEBREAK P${pi + 1} · SEED #${m.seeds?.[pi] || '?'}`,
        name: (pi === 0 ? p1 : p2).name, totalNotes: n, savedScore: tb.scores?.[pi], judgement: tb.judgements?.[pi],
        clearable: false, locked: m.status === 'completed' || p1.dq || p2.dq || Boolean(p1.absentUntil || p2.absentUntil),
      })).join('') : '', (tb) => m.status === 'completed' || tb.scores?.[0] == null || tb.scores?.[1] == null || tb.scores[0] === tb.scores[1])}
    `;

    container.querySelector('#skMatchSlot').addEventListener('change', (e) => { localSlot = Number(e.target.value); render(); });
    bindJudgeForms('[data-de-form]', () => totalNotes, (f) => ['record-match-score', { ...scoreInput(f), matchId: m.id, slot, playerIndex: Number(f.dataset.deForm), playerId: m.players[Number(f.dataset.deForm)], songId: song.id }],
      (f) => `Saved Player ${Number(f.dataset.deForm) + 1} score for ${m.id} Track ${slot + 1}.`,
      (f) => ['record-match-score', { matchId: m.id, slot, playerIndex: Number(f.dataset.deForm), playerId: m.players[Number(f.dataset.deForm)], songId: song.id, clear: true }]);
    bindJudgeForms('[data-tb-form]', (f) => songById(tbs.find((t) => t.id === f.dataset.tbForm)?.songId)?.totalNotes || 1000,
      (f) => ['record-match-tiebreak-score', { matchId: m.id, tiebreakId: f.dataset.tbForm, playerIndex: Number(f.dataset.pi), ...scoreInput(f) }],
      (f) => `Saved Tiebreaker P${Number(f.dataset.pi) + 1} score.`);
    container.querySelectorAll('[data-tb-confirm]').forEach((btn) => btn.addEventListener('click', () => {
      const tb = tbs.find((t) => t.id === btn.dataset.tbConfirm);
      post('record-match-tiebreak-score', { matchId: m.id, tiebreakId: tb.id, confirmed: !tb.confirmed });
    }));
  }

  function renderQualifier() {
    const q = state.qualifier || {};
    const d = state.derived || {};
    const round = d.activeRound || 'stage1';
    const groups = d.linkPlayGroups || [];
    const activeGroup = groups[q.currentGroupIndex || 0] || groups[0] || { label: 'Group 1', players: [] };
    const slot = localSlot ?? q.currentSongSlot ?? 0;
    const songList = (round === 'revival' || round === 'groupB') ? (q.stage2Songs || []) : (q.stage1Songs || []);
    const song = songById(songList[slot]);
    const totalNotes = song?.totalNotes || 1000;
    const lockedRound = Boolean(q.seededTop8?.length || (round === 'stage1' && q.stage1Qualified));
    const roundTbs = (q.tiebreaks || []).filter((t) => t.round === round);

    document.getElementById('skMetaSummary').textContent = `${round.toUpperCase()} · ${activeGroup.label} · Track ${slot + 1}/3 · ${song?.title || 'Designated Chart'} (${totalNotes} notes)`;

    container.innerHTML = `
      <div class="studio-card sk-selector-bar">
        <div class="field"><label>Qualifier Round</label><select disabled>${[['stage1', 'Plan A · Stage 1'], ['revival', 'Plan A · Revival'], ['groupA', 'Plan B · Group A'], ['groupB', 'Plan B · Group B']].map(([k, l]) => `<option${k === round ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field"><label>LinkPlay Group (Max 4)</label><select disabled>${groups.map((g) => `<option${g.groupIndex === activeGroup.groupIndex ? ' selected' : ''}>${esc(g.label)}: ${esc(g.players.map((p) => p.name).join(', '))}</option>`).join('') || '<option>No Groups</option>'}</select></div>
        <div class="field"><label>Designated Song Slot</label><select id="skQSlot">${[0, 1, 2].map((i) => `<option value="${i}"${i === slot ? ' selected' : ''}>Track ${i + 1}: ${esc(songById(songList[i])?.title || 'Song')}</option>`).join('')}</select></div>
      </div>
      <div class="sk-cards">
        ${activeGroup.players.map((p, idx) => buildJudgeCard({
          attrs: `data-q-form="${idx}"`, subLabel: `CHECK-IN #${p.checkInNo} · PTT ${Number(p.ptt || 12).toFixed(2)}`, name: p.name, totalNotes,
          savedScore: p.scores?.[round]?.[slot], judgement: p.judgements?.[round]?.[slot], clearable: true,
          locked: !song || lockedRound || p.dq || Boolean(p.absentUntil),
        })).join('') || '<div class="studio-card">No players in this LinkPlay group.</div>'}
      </div>
      ${renderTiebreaksSection(roundTbs, (tb, idx, s, n) => `Qualifier Tiebreak #${idx + 1} (${round}) · ${s?.title || tb.songId} (${n}n)`, (tb, n) => {
        const players = (tb.playerIds?.length ? tb.playerIds.map(playerById) : activeGroup.players).filter((p) => p && !p.dq && !p.absentUntil);
        return players.map((p) => buildJudgeCard({
          attrs: `data-tb-form="${esc(tb.id)}" data-pid="${esc(p.id)}"`, subLabel: `CHECK-IN #${p.checkInNo} · TIEBREAK`,
          name: p.name, totalNotes: n, savedScore: tb.scores?.[p.id], judgement: null, clearable: false, locked: lockedRound,
        })).join('') || '<div>No tied players assigned.</div>';
      }, () => lockedRound)}
    `;

    container.querySelector('#skQSlot').addEventListener('change', (e) => { localSlot = Number(e.target.value); render(); });
    bindJudgeForms('[data-q-form]', () => totalNotes, (f) => { const p = activeGroup.players[Number(f.dataset.qForm)]; return ['record-qualifier-score', { ...scoreInput(f), playerId: p.id, round, slot, songId: song?.id }]; },
      (f) => `Saved ${activeGroup.players[Number(f.dataset.qForm)].name} score for ${round} Track ${slot + 1}.`,
      (f) => ['record-qualifier-score', { playerId: activeGroup.players[Number(f.dataset.qForm)].id, round, slot, songId: song?.id, clear: true }]);
    bindJudgeForms('[data-tb-form]', (f) => songById(roundTbs.find((t) => t.id === f.dataset.tbForm)?.songId)?.totalNotes || 1000,
      (f) => ['record-qualifier-tiebreak-score', { tiebreakId: f.dataset.tbForm, playerId: f.dataset.pid, ...scoreInput(f) }],
      () => 'Saved qualifier tiebreak score.');
    container.querySelectorAll('[data-tb-confirm]').forEach((btn) => btn.addEventListener('click', () => {
      const tb = roundTbs.find((t) => t.id === btn.dataset.tbConfirm);
      post('record-qualifier-tiebreak-score', { tiebreakId: tb.id, confirmed: !tb.confirmed });
    }));
  }

  const contextKey = (st) => !st ? '' : [
    mode, st.tournament?.currentMatchId || '', st.tournament?.currentSongSlot ?? 0,
    st.tournament?.matches?.find((m) => m.id === st.tournament?.currentMatchId)?.tiebreaks?.length ?? 0,
    st.derived?.activeRound || '', st.qualifier?.currentGroupIndex ?? 0, st.qualifier?.currentSongSlot ?? 0,
    st.qualifier?.tiebreaks?.length ?? 0,
  ].join('|');

  function render() {
    if (!state) return;
    guard.sync(contextKey(state));
    document.querySelectorAll('[data-skmode]').forEach((b) => b.classList.toggle('active', b.dataset.skmode === mode));
    if (mode === 'de') renderDe();
    else renderQualifier();
  }

  document.querySelectorAll('[data-skmode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.skmode; localSlot = undefined; render(); }));
  S.connect('scorekeeper', document.getElementById('skConn'), 'SSE ARBITER LIVE', (next) => {
    if (state && next.revision <= state.revision) return;
    if (!state || next.stage !== state.stage) mode = next.stage === 'qualifier' ? 'qualifier' : 'de';
    const key = contextKey(next);
    if (state && key !== contextKey(state)) localSlot = undefined;
    state = next;
    if (!guard.defer(key)) render();
  });
})();
