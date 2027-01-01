(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  const roundNames = { stage1: 'Stage 1', revival: 'Revival', groupA: 'Group A', groupB: 'Group B' };
  const judgements = { pure: 'PURE', shinyPure: 'Shiny PURE', far: 'FAR', lost: 'LOST' };
  const gauges = { normal: 'Normal', easy: 'Easy', hard: 'Hard', lost: 'Track Lost' };
  const desk = document.getElementById('skContent');
  const drafts = new Map();
  const saving = new Set();
  let localSlot;
  let lastContext;
  let lastEventId = null;

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function scoreInput(form) {
    const input = form.elements;
    const gauge = input.gauge.value;
    const counts = Object.fromEntries(Object.keys(judgements).filter((key) => input[key].value !== '')
      .map((key) => [key, Number(input[key].value)]));
    const displayed = input.manualScore.value;
    return { ...counts, hardMode: gauge === 'hard', easyMode: gauge === 'easy', gaugeFailed: gauge === 'lost',
      ...(displayed === '' ? {} : { manualScore: true, score: Number(displayed) }) };
  }

  // A draft belongs to one chart and competitor, independent of who is on air.
  function bindEntry(form, entry, song, post, toast) {
    const { key, player, saved, judgement, payload, type } = entry;
    const expectedEntry = [saved, judgement, song.totalNotes];
    const baseline = JSON.stringify(expectedEntry);
    const draft = drafts.get(key);
    if (draft && draft.baseline !== baseline) {
      drafts.delete(key);
      if (!saving.has(key)) toast(`${player.name}: score changed at another desk. Review the saved result.`, true);
    } else if (draft && !entry.locked) {
      for (const [name, value] of Object.entries(draft.values)) form.elements[name].value = value;
    }

    const submit = form.querySelector('[type="submit"]');
    const clear = form.querySelector('[data-clear-score]');
    function preview() {
      const input = scoreInput(form);
      const hasCounts = Object.keys(judgements).some((key) => key in input);
      const total = R.sumJudgements(input);
      const score = input.score ?? (hasCounts ? R.computeScoreFromJudgements(input, song.totalNotes) : null);
      const tooMany = (input.shinyPure || 0) > (input.pure || 0);
      const warning = tooMany ? 'Shiny PURE exceeds PURE.' :
        hasCounts && total !== song.totalNotes ? `${total} / ${song.totalNotes} notes` : '';
      form.elements.shinyPure.setCustomValidity(tooMany ? warning : '');
      form.querySelector('[data-note-warn]').textContent = warning;
      form.querySelector('[data-preview-score]').textContent = R.formatScore(score);
      form.querySelector('[data-preview-meta]').textContent = score == null ? '' :
        `${R.computeGrade(score).code} · ${R.computeClearType(input, input).code}`;
      form.querySelector('[data-source]').textContent = input.manualScore ? 'Game score' : 'Formula';
      form.querySelector('[data-draft]').hidden = !drafts.has(key) || entry.locked;
      form.querySelector('fieldset').disabled = entry.locked || saving.has(key);
      submit.disabled = entry.locked || saving.has(key) || score == null;
      if (clear) clear.disabled = entry.locked || saving.has(key) || saved == null;
    }

    async function send(clearScore) {
      if (entry.locked || saving.has(key)) return;
      const currentDraft = drafts.get(key);
      const data = clearScore ? { clear: true } : scoreInput(form);
      saving.add(key);
      preview();
      try {
        const result = await post(type, { ...payload, ...data, expectedEntry });
        if (!result) return;
        if (drafts.get(key) === currentDraft) drafts.delete(key);
        toast(`${player.name} · ${song.title} · ${clearScore ? 'Score cleared' : 'Score saved'}`);
      } finally {
        saving.delete(key);
        // SSE may have replaced this form while the request was in flight.
        const active = [...document.querySelectorAll('[data-entry-form]')].find((item) => item.dataset.entryForm === key);
        active?.dispatchEvent(new Event('score-settled'));
      }
    }

    form.querySelector('[data-discard]').onclick = () => {
      if (saving.has(key) || !window.confirm('Discard the unsaved entry for ' + player.name + '?')) return;
      drafts.delete(key);
      form.reset();
      preview();
    };
    form.addEventListener('score-settled', preview);
    form.addEventListener('input', () => {
      drafts.set(key, { baseline, values: Object.fromEntries(new FormData(form)) });
      preview();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      send(false);
    });
    clear?.addEventListener('click', () => {
      if (window.confirm(`Clear ${player.name}’s saved score for ${song.title}?`)) send(true);
    });
    preview();
  }

  function card(entry, song) {
    const { player, judgement, saved, key, locked, subtitle } = entry;
    const j = judgement || {};
    const gauge = j.gaugeFailed ? 'lost' : (j.hardMode ? 'hard' : (j.easyMode ? 'easy' : 'normal'));
    const manual = !judgement || j.manualScore;
    const reason = player.dq ? 'Disqualified' : player.absentUntil ? 'Absent' : locked ? 'Locked' : '';
    return `<form class="sk-player-card"${saved == null && !locked ? ' data-pending' : ''} data-entry-form="${esc(key)}" aria-label="${esc(player.name)}">
      <div class="sk-player-head">
        <div class="sk-name"><small>${esc(subtitle)}</small><strong>${esc(player.name)}</strong></div>
        <div class="sk-saved"><small>${reason || (saved == null ? 'Pending' : 'Saved')}</small>${R.formatScore(saved)}</div>
      </div>
      <fieldset class="sk-judge-grid"${locked ? ' disabled' : ''}>
        <label class="field">Game score<input name="manualScore" type="number" min="0" max="${10000000 + Number(song.totalNotes)}"
          inputmode="numeric" placeholder="Auto" value="${manual ? esc(saved) : ''}"></label>
        <label class="field">Gauge<select name="gauge">
          ${Object.entries(gauges).map(([key, label]) => `<option value="${key}"${key === gauge ? ' selected' : ''}>${label}</option>`).join('')}
        </select></label>
        ${Object.entries(judgements).map(([name, label]) => `<label class="field sk-${name}">${label}
          <input name="${name}" type="number" min="0" inputmode="numeric" value="${j.judgementsRecorded === false ? '' : esc(j[name])}">
        </label>`).join('')}
      </fieldset>
      <div class="sk-preview">
        <small><span data-source></span><span data-draft hidden> · <button type="button" data-discard>Discard draft</button></span></small>
        <div class="sk-metrics"><output data-preview-score></output><strong data-preview-meta></strong></div>
        <div class="sk-note-warn" data-note-warn role="status"></div>
      </div>
      ${!entry.payload.tiebreakId ? '<button type="button" class="btn danger" data-clear-score>Clear</button>' : ''}
      <button type="submit" class="btn primary">Save score</button>
    </form>`;
  }

  function sheet(state, mode) {
    const qualifier = mode === 'qualifier';
    const { qualifier: q, tournament, derived } = state;
    const round = derived.activeRound;
    const group = derived.linkPlayGroups[q.currentGroupIndex];
    const match = tournament.matches.find((item) => item.id === tournament.currentMatchId) || tournament.matches[0];
    const players = new Map(q.players.map((player) => [player.id, player]));
    const songs = new Map(state.library.map((song) => [song.id, song]));
    const ties = qualifier ? q.tiebreaks.filter((tb) => tb.round === round && !tb.voided) : match.tiebreaks;
    const regular = qualifier ? (['revival', 'groupB'].includes(round) ? q.stage2Songs : q.stage1Songs) : match.songs;
    const tracks = [0, 1, 2].map((i) => ({
      label: `Track ${i + 1}`,
      song: !qualifier && i === 2 && !match.songSelection.hostRevealed ? null : songs.get(regular[i]),
    }));
    ties.forEach((tb, index) => tracks.push({ label: `Tiebreak ${tb.number || index + 1}`, song: songs.get(tb.songId), tb }));
    const current = (qualifier ? q : tournament).currentSongSlot;
    const isTie = Boolean(ties.length && (!ties.at(-1).confirmed || state.derived?.tie?.onAir));
    const context = JSON.stringify([state.eventId, mode, qualifier ? [round, q.currentGroupIndex] : match.id, current, isTie, ties.at(-1)?.id]);
    if (context !== lastContext) localSlot = undefined;
    lastContext = context;
    const slot = isTie ? tracks.length - 1 : localSlot ?? current;
    const { song, tb } = tracks[slot];
    const lineup = qualifier ? (tb ? tb.playerIds.map((id) => players.get(id)) : group?.players || [])
      : match.players.map((id) => players.get(id));
    const title = qualifier ? `${roundNames[round]} · ${tb ? 'Tiebreak' : group?.label || 'LinkPlay'}` : match.title;
    const locked = Boolean(tb?.confirmed || (!tb && ties.length) || (qualifier ? q.seededTop8.length || (round === 'stage1' && q.stage1Qualified) : match.status === 'completed'));
    const type = `record-${qualifier ? 'qualifier' : 'match'}${tb ? '-tiebreak' : ''}-score`;
    const common = { ...(qualifier ? { round } : { matchId: match.id }), ...(tb ? { tiebreakId: tb.id } : { slot }) };
    const entries = !song || !lineup.every(Boolean) ? [] : lineup.map((player, index) => {
      const owner = qualifier ? player : match;
      const row = qualifier ? round : index;
      const tbIndex = qualifier ? player.id : index;
      const payload = { ...common, playerId: player.id, songId: song.id, ...(qualifier ? {} : { playerIndex: index }) };
      return {
        type, payload, player,
        key: JSON.stringify([state.eventId, payload]),
        locked: locked || Boolean(player.dq || player.absentUntil),
        subtitle: qualifier ? `#${player.checkInNo}` : `P${index + 1} · #${player.checkInNo}`,
        saved: tb ? tb.scores[tbIndex] : owner.scores?.[row]?.[slot],
        judgement: tb ? tb.judgements?.[tbIndex] : owner.judgements?.[row]?.[slot],
      };
    });
    return { title, slot, tracks, entries, locked, common, type, isTie };
  }

  function mount(root, state, post, toast, mode = state.stage === 'qualifier' ? 'qualifier' : 'de') {
    if (lastEventId !== null && lastEventId !== state.eventId) drafts.clear();
    lastEventId = state.eventId;
    root.scoreState = state;
    const model = sheet(state, mode);
    const signature = JSON.stringify(model);
    if (root.scoreSignature === signature && root.childElementCount) return;
    root.scoreSignature = signature;
    const { title, slot, tracks, entries, locked, common, type } = model;
    const { song, tb } = tracks[slot];
    const focus = root.contains(document.activeElement) ? document.activeElement : null;
    const activeKey = focus?.form?.dataset.entryForm;

    root.innerHTML = `<section class="sk-sheet">
      <div class="sk-track">
        ${song?.art ? `<img alt="" src="${esc(song.art)}">` : ''}
        <div class="sk-name"><small>${esc(title)}</small><strong>${esc(song?.title || 'Awaiting song selection')}</strong>
          ${song ? `<span>${esc(song.difficulty)} ${esc(song.level)}${song.plus ? '+' : ''} · ${esc(song.totalNotes)} notes</span>` : ''}
        </div>
        <label class="field">Scoring track<select id="${mode === 'qualifier' ? 'skQSlot' : 'skMatchSlot'}" data-track${model.isTie ? ' disabled' : ''}>
          ${tracks.map((item, i) => `<option value="${i}"${i === slot ? ' selected' : ''}>${item.label} · ${esc(item.song?.title || 'Pending')}</option>`).join('')}
        </select></label>
      </div>
      <div class="sk-cards">
        ${entries.map((entry) => card(entry, song)).join('') || `<p>${mode === 'qualifier' ? 'Waiting for a LinkPlay group and chart.' : 'Waiting for both competitors and a revealed chart.'}</p>`}
      </div>
      ${tb && !desk && !locked ? `<button type="button" class="btn success" data-confirm-tie${!entries.length || entries.some((entry) => entry.saved == null || entry.locked) ? ' disabled' : ''}>Confirm tiebreak scores</button>` : ''}
    </section>`;
    const selector = root.querySelector('[data-track]');
    selector.addEventListener('change', () => {
      if (entries.some(({ key, locked }) => !locked && (drafts.has(key) || saving.has(key)))) {
        selector.value = String(slot);
        return toast('Save or discard your entries before changing the scoring track.', true);
      }
      localSlot = Number(selector.value);
      mount(root, root.scoreState, post, toast, mode);
      root.querySelector('[data-track]').focus({ preventScroll: true });
    });
    root.querySelectorAll('[data-entry-form]').forEach((form, i) => {
      bindEntry(form, entries[i], song, post, toast);
      if (activeKey === entries[i].key && focus.name) form.elements[focus.name]?.focus({ preventScroll: true });
    });
    root.querySelector('[data-confirm-tie]')?.addEventListener('click', async () => {
      if (entries.some(({ key }) => drafts.has(key) || saving.has(key))) return toast('Save the tiebreak scores first.', true);
      if (window.confirm('Confirm and lock the saved tiebreak scores?') && await post(type, { ...common, confirmed: true, expectedRevision: root.scoreState.revision })) toast('Tiebreak confirmed.');
    });
  }

  window.StudioScores = { mount };
  if (!desk) return;

  let state;
  let mode;
  function showToast(msg, isError) {
    const el = document.getElementById('skToast');
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle('error', Boolean(isError));
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => { el.hidden = true; }, 4000);
  }

  function receive(next) {
    if (state && next.revision <= state.revision) return;
    if (!state || next.stage !== state.stage) mode = next.stage === 'qualifier' ? 'qualifier' : 'de';
    state = next;
    render();
  }

  async function post(type, payload) {
    try {
      const next = await window.StudioStaff.post('scorekeeper', type, payload);
      receive(next);
      return next;
    } catch (error) {
      showToast(error.message, true);
      return null;
    }
  }

  function render() {
    document.querySelectorAll('[data-skmode]').forEach((button) => {
      const active = button.dataset.skmode === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    mount(desk, state, post, showToast, mode);
  }

  document.querySelectorAll('[data-skmode]').forEach((button) => {
    button.addEventListener('click', () => {
      mode = button.dataset.skmode;
      localSlot = undefined;
      if (state) render();
    });
  });
  window.StudioStaff.connect('scorekeeper', document.getElementById('skConn'), 'Connected', receive);
})();
