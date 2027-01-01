(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  const $ = (id) => document.getElementById(id);
  const labels = Object.assign({}, ...Object.values(StudioScenes));
  const ROUND_LABELS = { stage1: 'Stage 1', revival: 'Revival', groupA: 'Group A', groupB: 'Group B' };
  const VIEW_LABELS = {
    opening: 'Opening',
    briefing: 'Briefing',
    standby: 'Standby',
    'qualifier-setup': 'Setup',
    'qualifier-live': 'Batch',
    scores: 'Scores',
    standings: 'Standings',
    bracket: 'Bracket',
    selection: 'Selection',
    'match-live': 'Match',
  };

  let state = null;
  let deckOverride = null;
  let openDrawer = null;
  let lastDrawerTrigger = null;
  let setupSubTab = 'event';
  let editingSongId = null;
  let busy = false;
  let lastPrimaryTake = -Infinity;
  const contextChanges = new Set(['set-qualifier-group', 'set-qualifier-round', 'select-match',
    'confirm-qualifier-stage1', 'lock-qualifier-top8', 'complete-match', 'set-match-forfeit']);
  const liveChanges = new Set(['set-scene', 'trigger-countdown', 'clear-countdown',
    'trigger-roulette', 'clear-roulette', 'set-player-dq', 'adjudicate-qualifier', 'draw-vacancy-byes']);
  let clockOffset = 0;
  let clockCalibrated = false;
  let standingsTimer = 0;
  let selectionSig = '';
  let drawerSig = '';
  let lastMatchIdForSelection = '';

  const serverNow = () => Date.now() + clockOffset;

  function updateClockOffset(nextServerNow) {
    if (!Number.isFinite(nextServerNow)) return;
    const sample = nextServerNow - Date.now();
    if (!clockCalibrated || Math.abs(sample - clockOffset) > 2000) {
      clockOffset = sample;
      clockCalibrated = true;
      return;
    }
    clockOffset += (sample - clockOffset) * (sample > clockOffset ? 0.5 : 0.1);
  }

  let briefingPreview = {
    active: false,
    plan: 'plan-a',
    stepId: 'O1',
    seq: 0,
    startedAt: 0,
    settled: false,
  };

  const drafts = new Map();

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function showToast(msg, isError) {
    const el = $('toastBanner');
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle('error', Boolean(isError));
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 4200);
  }

  function syncBriefingPreviewFrame() {
    if (!briefingPreview.active) return;
    $('livePreviewFrame')?.contentWindow?.postMessage({
      type: 'briefing-preview',
      briefing: { sessionId: 'local-preview', ...briefingPreview },
      transition: state?.broadcast?.transition || 'shutter',
    }, location.origin);
  }

  async function postAction(type, payload = {}) {
    const changesContext = contextChanges.has(type) || (type === 'update-event' && payload.stage);
    if (changesContext && hasUnsavedScoreDraft()) {
      setDeckOverride('scores');
      showToast('Save or discard your score entries before changing the lineup.', true);
      return null;
    }
    if (changesContext || liveChanges.has(type)) payload = { expectedRevision: state.revision, ...payload };
    try {
      const next = await window.StudioStaff.post('control', type, payload);
      receive(next);
      return state;
    } catch (err) {
      if (changesContext) renderDeck();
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

  function currentMatch() {
    return state?.tournament?.matches?.find((m) => m.id === state.tournament.currentMatchId) || state?.tournament?.matches?.[0] || null;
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
      const seconds = Math.max(0, Math.ceil((Number(label.dataset.waitUntil) - serverNow()) / 1000));
      label.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }
    for (const label of document.querySelectorAll('[data-standby-until]')) {
      const until = label.dataset.standbyUntil;
      if (!until) {
        label.textContent = 'Not set';
        continue;
      }
      const seconds = Math.max(0, Math.ceil((Number(until) - serverNow()) / 1000));
      label.textContent = seconds > 0
        ? `Counting down · ${formatClock(seconds)}`
        : `Reached zero · ${label.dataset.standbyScene === 'start' ? 'Starting soon' : 'Resuming soon'}`;
    }
  }

  function field(label, name, value, attrs = '') {
    return `<label class="field">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
  }

  function options(values, selected) {
    return values.map((value) => `<option${value === selected ? ' selected' : ''}>${esc(value)}</option>`).join('');
  }

  function attendanceButtons(player, mayWait) {
    if (!player || player.dq) return '';
    if (player.absentUntil) {
      return `<span class="score-chip" data-wait-until="${player.absentUntil}"></span>
        <button type="button" class="btn" data-present="${esc(player.id)}">Mark present</button>`;
    }
    return mayWait ? `<button type="button" class="btn" data-wait="${esc(player.id)}">Start 10m wait</button>` : '';
  }

  function bindAttendance(pane) {
    pane.querySelectorAll('[data-wait]').forEach((button) => button.addEventListener('click', () =>
      postAction('start-absence-wait', { playerId: button.dataset.wait })));
    pane.querySelectorAll('[data-present]').forEach((button) => button.addEventListener('click', () =>
      postAction('mark-player-present', { playerId: button.dataset.present })));
    updateWaitLabels();
  }

  function saveForm(type, extra = {}) {
    return async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = Object.fromEntries(new FormData(form));
      if (await postAction(type, { ...values, ...extra })) showToast('Saved.');
    };
  }

  async function replaceEvent(type, warning) {
    if (!confirm(warning)) return;
    editingSongId = null;
    if (await postAction(type, { expectedRevision: state.revision })) showToast('Saved.');
  }

  function standbyTimerForm(scene, heading, idSuffix = '') {
    const timer = state.broadcast?.standbyTimers?.[scene];
    const until = Number.isFinite(timer?.targetAt) ? String(timer.targetAt) : '';
    const defMin = scene === 'start' ? 10 : 15;
    return `<form id="standbyTimer-${scene}${idSuffix}" class="standby-timer" data-standby-form="${scene}">
      <div class="standby-timer-head">
        <strong>${esc(heading)}</strong>
        <span class="standby-timer-status" data-standby-until="${until}" data-standby-scene="${scene}"></span>
      </div>
      <div class="preset-row">
        <button type="button" class="btn" data-timer-preset="5">5 min</button>
        <button type="button" class="btn" data-timer-preset="10">10 min</button>
        <button type="button" class="btn" data-timer-preset="15">15 min</button>
        <button type="button" class="btn" data-timer-preset="30">30 min</button>
      </div>
      <div class="standby-timer-inputs">
        <label class="field">Min<input type="number" name="minutes" min="0" max="720" step="1" value="${defMin}" required></label>
        <label class="field">Sec<input type="number" name="seconds" min="0" max="59" step="1" value="0" required></label>
        <button type="submit" class="btn primary">Start countdown</button>
        <button type="button" class="btn" data-clear-standby="${scene}"${until ? '' : ' disabled'}>Cancel</button>
      </div>
    </form>`;
  }

  function bindStandbyTimerForms(root) {
    for (const form of root.querySelectorAll('[data-standby-form]')) {
      const scene = form.dataset.standbyForm;
      form.querySelectorAll('[data-timer-preset]').forEach((btn) => {
        btn.onclick = () => {
          form.elements.minutes.value = btn.dataset.timerPreset;
          form.elements.seconds.value = '0';
        };
      });
      form.onsubmit = async (event) => {
        event.preventDefault();
        const fd = new FormData(form);
        if (await postAction('set-standby-timer', {
          scene,
          minutes: Number(fd.get('minutes')),
          seconds: Number(fd.get('seconds')),
        })) {
          showToast(scene === 'start' ? 'Opening countdown started.' : 'Intermission countdown started.');
        }
      };
      const clearBtn = form.querySelector('[data-clear-standby]');
      if (clearBtn) {
        clearBtn.onclick = async () => {
          if (await postAction('clear-standby-timer', { scene })) {
            showToast(scene === 'start' ? 'Opening countdown cleared.' : 'Intermission countdown cleared.');
          }
        };
      }
    }
    updateWaitLabels();
  }

  function tiebreakPicker(id) {
    const d = state.derived;
    const song = songById(d.nextTieSong);
    return `<form id="${id}" class="inline-form">
      <strong>Tiebreak ${d.nextTieNumber} · ${song ? esc(song.title + ' · ' + song.difficulty + ' ' + song.constant) : 'Random unused DE song'}</strong>
      <button type="submit" class="btn warn">${song ? 'Select Tiebreaker' : 'Draw Tiebreaker'}</button>
    </form>`;
  }

  async function addTie(event) {
    event?.preventDefault();
    const { activeRound, qualifierRankings } = state.derived;
    const qualifier = state.stage === 'qualifier';
    const target = qualifier ? { round: activeRound, playerIds: qualifierRankings[activeRound].tiedPlayerIds }
      : { matchId: currentMatch().id };
    if (!confirm('Use the next global tiebreak song? Random draws cannot be rerolled.')) return;
    if (await postAction(qualifier ? 'add-qualifier-tiebreak' : 'add-match-tiebreak',
        { ...target, auto: true, expectedRevision: state.revision })) {
      deckOverride = null;
      renderAll();
    }
  }

  function autoDeckView(st) {
    if (briefingPreview.active || st.scene === 'rules-briefing') return 'briefing';
    if (st.scene === 'start') return 'opening';
    if (st.scene === 'intermission') return 'standby';
    if (st.stage === 'qualifier') {
      if (st.qualifier.drawnAt == null) return 'qualifier-setup';
      if (st.scene === 'qualifier-processing') return 'scores';
      if (['qualifier-standings', 'qualifier-tiebreak-announcement'].includes(st.scene)) return 'standings';
      return 'qualifier-live';
    }
    if (['song-selection', 'grand-final-announcement', 'song-vote'].includes(st.scene)) return 'selection';
    if (st.scene === 'double-elimination-processing') return 'scores';
    if (['bracket', 'match-call', 'result', 'double-elimination-tiebreak-announcement'].includes(st.scene)) return 'bracket';
    return 'match-live';
  }

  function activeDeckView(st) {
    if (briefingPreview.active) return 'briefing';
    return deckOverride || autoDeckView(st);
  }

  function hasUnsavedScoreDraft() {
    return Boolean(document.querySelector('#deckScores [data-draft]:not([hidden])'));
  }

  function setDeckOverride(view) {
    deckOverride = view;
    renderAll();
  }

  function callMatch(id) {
    const m = state.tournament.matches.find((item) => item.id === id);
    if (!m?.players.every(Boolean)) return showToast('Choose a match with both players.', true);
    if (m.isGrandFinal && m.scores.every((row) => row[0] != null && row[1] != null)) {
      return take({ scene: 'grand-final-announcement', matchId: id, songSlot: 2 });
    }
    if (!m.isGrandFinal && ['bracket', 'match-call'].includes(state.scene)) {
      const step = productionStep(state);
      if (step.matchId === id && ['match-call','song-selection'].includes(step.scene)) return take(step);
      return take({ scene: 'match-call', matchId: id, songSlot: 0, stage: 'double-elimination' });
    }
    const manual = m.isGrandFinal && state.vote?.phase === 'Manual';
    return take({
      scene: manual ? 'song-vote' : m.isGrandFinal ? 'grand-final-announcement' : 'song-selection',
      matchId: id,
      songSlot: 0,
    });
  }

  async function take(step) {
    if (busy || !step) return;
    if (briefingPreview.active && step.scene !== 'rules-briefing') {
      return showToast('Exit local preview before changing Program.', true);
    }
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
    if (step.startHostChoice) {
      if (serverNow() < step.waitUntil) return;
      setDeckOverride('selection');
      $('selectionBoard').querySelector('[data-reveal-host]')?.click();
      return;
    }
    if (step.completeTie) {
      setDeckOverride('bracket');
      $('btnCompleteMatch')?.click();
      return;
    }
    if (step.addTie) return addTie();
    if (step.confirmTie) {
      if (hasUnsavedScoreDraft()) return showToast('Save your score entries first.', true);
      setDeckOverride('scores');
      $('deckScores').querySelector('[data-confirm-tie]')?.click();
      return;
    }
    if (step.scores) {
      setDeckOverride('scores');
      const scores = $('deckScores');
      const selector = scores.querySelector('[data-track]');
      const slot = state.stage === 'qualifier' ? state.qualifier.currentSongSlot : state.tournament.currentSongSlot;
      if (selector && !selector.disabled && Number(selector.value) !== slot) {
        selector.value = String(slot);
        selector.dispatchEvent(new Event('change', { bubbles: true }));
        if (Number(selector.value) !== slot) return;
      }
      scores.querySelector('[data-pending] [name="manualScore"]:enabled')?.focus();
      return;
    }
    if (step.tab) {
      if (step.tab === 'qualifiers') {
        setDeckOverride(state.qualifier.drawnAt == null ? 'qualifier-setup' : 'standings');
      } else if (step.tab === 'bracket') {
        setDeckOverride('bracket');
      } else if (step.tab === 'songs') {
        setDeckOverride('selection');
        if (state.scene === 'song-vote') {
          const target = state.vote?.phase === 'Manual' ? $('selectionBoard') : $('voteDesk');
          target.scrollIntoView({ block: 'start' });
        }
      } else if (step.tab === 'event') {
        openDrawerPanel('setup', 'event');
      }
      return;
    }
    if (hasUnsavedScoreDraft()) {
      setDeckOverride('scores');
      return showToast('Save your score entries before changing the cue.', true);
    }
    if (step.reveal && !confirm('Reveal the secret third track on air?')) return;
    const stage = step.scene.startsWith('qualifier-')
      ? 'qualifier'
      : ['start', 'rules-briefing', 'intermission'].includes(step.scene)
        ? state.stage
        : 'double-elimination';
    busy = true;
    try {
      if (step.scene === 'rules-briefing' && briefingPreview.active) {
        briefingPreview.active = false;
        $('livePreviewFrame')?.contentWindow?.postMessage({ type: 'briefing-preview-exit' }, location.origin);
      }
      const next = await postAction('take-cue', { ...step, stage, expectedRevision: state.revision });
      if (next) {
        deckOverride = null;
        if ($('modalScenes').open) $('modalScenes').close();
        renderAll();
      }
    } finally {
      busy = false;
    }
  }

  function advanceBriefingPreviewNext() {
    if (typeof RulesBriefingData === 'undefined') return;
    const stepId = briefingPreview.stepId || 'O1';
    const nextId = RulesBriefingData.getNextStep(stepId, briefingPreview.plan);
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
  }

  function updateTopbar() {
    const status = state.captureStatus;
    const obsBtn = $('btnOpenObs');
    if (status) {
      const count = status.slots.length;
      const verified = status.confirmedAt != null;
      obsBtn.textContent = `OBS · ${count}P ${verified ? '✓' : '· Verify'}`;
      obsBtn.classList.toggle('is-alert', !verified);
    }
    for (const btn of document.querySelectorAll('[data-drawer]')) {
      btn.setAttribute('aria-expanded', String(openDrawer === btn.dataset.drawer));
    }
  }

  function computeStandingsMeta() {
    const q = state.qualifier;
    const d = state.derived || {};
    const group = d.linkPlayGroups?.[q.currentGroupIndex];
    const players = group?.players || [];
    const board = state.broadcast?.standings;
    const playing = board?.startedAt != null;
    const trackReady = players.length > 0 && players.every(p => p.dq || Number.isFinite(p.scores[d.activeRound][q.currentSongSlot]));
    const ready = players.some((p) => !p.dq) && players.every((p) => p.dq || p.scores[d.activeRound].every(Number.isFinite));
    const reveal = state.scene === 'qualifier-standings' ? board?.reveal : null;
    const sameGroupReveal = Boolean(reveal && reveal.groupIndex === q.currentGroupIndex && reveal.round === d.activeRound);
    const remaining = reveal && Number.isFinite(board?.startedAt) ? board.startedAt - serverNow() : 0;
    const revealActive = remaining > 0;
    const snapshotRows = revealActive && Array.isArray(reveal?.snapshot?.rows) ? reveal.snapshot.rows : null;
    const count = snapshotRows
      ? snapshotRows.length
      : (d.qualifierRankings?.[d.activeRound]?.rows || []).filter((r) => !board?.completedOnly || (!r.dq && r.songsPlayed === 3)).length;
    return { board, playing, trackReady, ready, reveal, sameGroupReveal, remaining, revealActive, count };
  }

  function bindStandingsControls(root, meta) {
    root.querySelectorAll('[data-page]').forEach((button) => {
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
    root.querySelectorAll('[data-rank-view]').forEach((button) => {
      button.onclick = () => take({ scene: 'qualifier-standings', standingsView: button.dataset.rankView });
    });
    if (meta.reveal) {
      const skips = root.querySelectorAll('[data-rank-view="skip"]');
      const pages = root.querySelectorAll('[data-page]');
      skips.forEach((el) => { el.hidden = !meta.revealActive; });
      if (meta.revealActive) {
        pages.forEach((btn) => { btn.disabled = true; });
        standingsTimer = setTimeout(() => {
          standingsTimer = 0;
          document.querySelectorAll('[data-rank-view="skip"]').forEach((el) => { el.hidden = true; });
          document.querySelectorAll('[data-page]').forEach((btn) => { btn.disabled = false; });
        }, Math.min(meta.remaining, 60000));
      }
    }
  }

  function progressItems(st) {
    const tie = st.derived?.tie;
    if (tie?.onAir) return [{ id: tie.songId, label: 'Tiebreak ' + tie.number, active: true,
      detail: tie.scores.filter(Number.isFinite).length + '/' + tie.ids.length + ' scored' }];
    const q = st.qualifier;
    if (st.stage === 'qualifier' && ['qualifier-waiting', 'qualifier-match', 'qualifier-processing', 'qualifier-result'].includes(st.scene)) {
      const round = st.derived.activeRound;
      const group = st.derived.linkPlayGroups[q.currentGroupIndex];
      if (q.drawnAt == null || !group) return [];
      const players = group.players.filter(p => !p.dq);
      const songs = ['stage1', 'groupA'].includes(round) ? q.stage1Songs : q.stage2Songs;
      return songs.map((id, i) => {
        const saved = players.filter(p => Number.isFinite(p.scores[round][i])).length;
        return { id, label: 'Track ' + (i + 1), active: i === q.currentSongSlot,
          detail: players.length ? saved + '/' + players.length + ' scored' : 'No active players' };
      });
    }
    const match = st.tournament.matches.find(m => m.id === st.tournament.currentMatchId);
    if (match && ['double-elimination-waiting', 'double-elimination-match', 'double-elimination-processing',
        'song-result', 'grand-final-totals', 'result'].includes(st.scene)) {
      return match.songs.map((id, i) => {
        const hidden = i === 2 && !match.songSelection.hostRevealed;
        const saved = match.scores.filter(row => Number.isFinite(row[i])).length;
        return { id: hidden ? null : id, label: 'Track ' + (i + 1), active: i === st.tournament.currentSongSlot,
          detail: hidden ? 'Secret Track' : id ? saved + '/2 scored' : 'Pending' };
      });
    }
    if (st.scene !== 'song-selection') return [];
    const sel = match?.songSelection;
    if (match?.isGrandFinal || !sel?.drawnPool?.length || sel.requiresRedraw) return [];
    // Only the four public decisions belong here. Never read the private host pick.
    const steps = ['p1Ban', 'p2Ban', 'p1Pick', 'p2Pick'];
    const done = steps.map((key, i) => Boolean(sel[key] || (i < 2 && sel.banDecided?.[i])));
    const next = done.indexOf(false);
    return steps.map((key, i) => ({
      id: sel[key], label: ['P1 Ban', 'P2 Ban', 'P1 Pick', 'P2 Pick'][i],
      active: i === next, detail: done[i] ? (sel[key] ? 'Confirmed' : 'Pass') : i === next ? 'Up next' : 'Pending',
    }));
  }

  function renderProgress() {
    const list = $('cueProgress');
    const items = briefingPreview.active ? [] : progressItems(state);
    list.hidden = !items.length;
    list.innerHTML = items.map(({ id, label, active, detail }) => {
      const title = id && songById(id)?.title;
      return `<li${active ? ' aria-current="step"' : ''}>
        <small>${esc(label)}</small>
        <strong title="${esc(title || detail)}">${esc(title || detail)}</strong>
        ${title ? '<span>' + esc(detail) + '</span>' : ''}
      </li>`;
    }).join('');
  }

  function renderProgramPane() {
    renderProgress();
    clearTimeout(standingsTimer);
    standingsTimer = 0;
    const isPreview = briefingPreview.active;
    const badge = $('onAirBadge');
    badge.textContent = isPreview ? 'LOCAL PREVIEW' : 'ON AIR';
    badge.classList.toggle('is-preview', isPreview);
    $('onAirScene').textContent = isPreview
      ? `Rules Briefing · ${briefingPreview.stepId}`
      : (labels[state.scene] || state.scene);
    $('stageChip').textContent = state.stage === 'qualifier' ? 'Qualifiers' : 'Double Elimination';

    const nextBtn = $('btnPrimaryNext');
    const kicker = $('primaryNextKicker');
    const label = $('primaryNextLabel');

    if (isPreview && typeof RulesBriefingData !== 'undefined') {
      const stepId = briefingPreview.stepId || 'O1';
      const nextId = RulesBriefingData.getNextStep(stepId, briefingPreview.plan);
      const nextStep = nextId ? RulesBriefingData.getStep(nextId) : null;
      kicker.textContent = 'Local Preview Only';
      label.textContent = nextId ? `Next · ${nextId}: ${nextStep?.prompt || nextId}` : 'End of Preview';
      nextBtn.disabled = !nextId;
      nextBtn.classList.add('is-preview-btn');
      nextBtn.onclick = advanceBriefingPreviewNext;
    } else {
      const step = productionStep(state);
      kicker.textContent = step.scene || step.briefingAction || step.startHostChoice
        ? 'Take to Program' : step.tab || step.scores || step.briefingMissingPlan ? 'Desk only' : 'Tournament action';
      if (['qualifier-match','double-elimination-match'].includes(step.scene) && state.captureStatus?.confirmedAt == null) {
        kicker.textContent = 'Take to Program · Check OBS sources';
      }
      if (step.scores && !state.derived.tie?.onAir) {
        const q = state.qualifier;
        const group = state.derived.linkPlayGroups[q.currentGroupIndex];
        const match = currentMatch();
        const missing = state.stage === 'qualifier'
          ? group?.players.filter(p => !p.dq && p.scores[state.derived.activeRound][q.currentSongSlot] == null)
          : match?.players.map(playerById).filter((p, i) => p && match.scores[i][state.tournament.currentSongSlot] == null);
        if (missing?.length) kicker.textContent = 'Desk only · Missing ' + missing.map(p => '#' + p.checkInNo).join(' / ');
      }
      label.textContent = step.label;
      nextBtn.disabled = false;
      if (step.startHostChoice && step.waitUntil > serverNow()) {
        nextBtn.disabled = true;
        label.textContent = 'Playing P2 Preview';
      }
      nextBtn.classList.remove('is-preview-btn');
      nextBtn.onclick = () => {
        // The SSE response can relabel this same button between two taps.
        const now = performance.now();
        if (busy || now - lastPrimaryTake < 600) return;
        if (step.scene || step.briefingAction || step.startHostChoice) lastPrimaryTake = now;
        take(step);
      };
    }

    const tools = $('sceneQuickTools');
    tools.innerHTML = '';
    $('btnAllScenes').disabled = isPreview;
    $('btnBreak').hidden = isPreview || ['start','intermission','final-standings','rules-briefing'].includes(state.scene);
    if (isPreview) return;
    if (state.scene === 'qualifier-match' || state.scene === 'double-elimination-match') {
      const cd = state.broadcast.countdown;
      const active = cd.active && serverNow() < cd.startedAt + cd.durationMs;
      tools.innerHTML = `<button type="button" class="btn" id="btnQuickCountdown"${active ? ' disabled' : ''}>3 · 2 · 1 Countdown</button>
        <button type="button" class="btn" id="btnQuickClearCountdown"${active ? '' : ' disabled'}>Cancel</button>`;
      tools.querySelector('#btnQuickCountdown').onclick = () => postAction('trigger-countdown');
      tools.querySelector('#btnQuickClearCountdown').onclick = () => postAction('clear-countdown');
    } else if (state.scene === 'double-elimination-waiting') {
      const ready = state.broadcast.readyPreview;
      if (ready && ready.matchId === currentMatch()?.id && ready.slot === state.tournament.currentSongSlot) {
        const replay = document.createElement('button');
        replay.type = 'button';
        replay.className = 'btn';
        replay.id = 'btnReplayPreview';
        replay.textContent = 'Replay Preview ×2';
        replay.onclick = () => postAction('set-scene', { scene:'double-elimination-waiting' });
        tools.append(replay);
      }
    } else if (state.scene === 'qualifier-standings') {
      const meta = computeStandingsMeta();
      const buttons = [
        `<button type="button" class="btn" data-rank-view="reveal"${meta.ready ? '' : ' disabled'}>${meta.sameGroupReveal ? 'Replay Batch' : 'Reveal Batch'}</button>`,
        meta.reveal ? '<button type="button" class="btn" data-rank-view="skip">Skip Reveal</button>' : '',
      ];
      if (meta.count > 8) {
        buttons.push(
          '<button type="button" class="btn" data-page="previous">−4</button>',
          `<button type="button" class="btn" data-page="${meta.playing ? 'pause' : 'play'}">${meta.playing ? 'Pause' : 'Resume'}</button>`,
          '<button type="button" class="btn" data-page="next">+4</button>',
          '<button type="button" class="btn" data-page="restart">Top</button>',
        );
      }
      tools.innerHTML = buttons.join('');
      bindStandingsControls(tools, meta);
    } else if (state.scene === 'bracket') {
      const latest = state.tournament.matches.find((item) => item.id === state.broadcast.bracketLatest && item.winnerId);
      tools.innerHTML = `<button type="button" class="btn" data-bview="overview">Overview</button>
        <button type="button" class="btn" data-bview="replay"${latest ? '' : ' disabled'}>Replay ${esc(latest?.id || '')}</button>
        <button type="button" class="btn" data-bview="skip">Skip Animation</button>`;
      tools.querySelectorAll('[data-bview]').forEach((btn) => {
        btn.onclick = () => postAction('set-scene', {
          scene: 'bracket', stage: 'double-elimination', bracketView: btn.dataset.bview,
        });
      });
    } else if (state.scene === 'song-selection') {
      const m = currentMatch();
      const hasPool = Boolean(m?.songSelection?.drawnPool?.length);
      const spinning = Boolean(state.broadcast?.roulette?.active);
      tools.innerHTML = `<button type="button" class="btn" id="btnQuickSpin"${hasPool ? '' : ' disabled'}>Spin Roulette</button>
        <button type="button" class="btn" id="btnQuickStopSpin"${spinning ? '' : ' disabled'}>Stop</button>`;
      tools.querySelector('#btnQuickSpin').onclick = () => postAction('trigger-roulette');
      tools.querySelector('#btnQuickStopSpin').onclick = () => postAction('clear-roulette');
    }
  }

  function renderDeckHeader(view) {
    const head = $('deckContextHeader');
    const q = state.qualifier;
    const d = state.derived || {};
    const m = currentMatch();
    const qualifier = state.stage === 'qualifier';

    const tie = d.tie;
    if (tie && (tie.onAir || !tie.confirmed)) {
      const song = songById(tie.songId);
      const players = tie.groups[tie.index].map(id => playerById(id));
      head.innerHTML = `<div class="deck-context-title"><h2>Tiebreak ${tie.number} · ${esc(song?.title)}</h2>
        ${tie.number <= 2 && !tie.confirmed && !tie.scores.some(Number.isFinite) ?
          '<button class="btn" id="cancelTie">Cancel Tiebreak</button>' : ''}</div>
        <div class="deck-note">${tie.groups.length > 1 ? 'Group ' + (tie.index + 1) + ' · ' : ''}
        ${players.map(p => esc('#' + p.checkInNo + ' ' + p.name)).join(' · ')} ·
        ${tie.confirmed ? 'Confirmed' : tie.scores.filter(Number.isFinite).length + ' / ' + tie.ids.length + ' saved'}</div>`;
      head.querySelector('#cancelTie')?.addEventListener('click', () => {
        if (confirm('Cancel this unscored tiebreak and restore its slot?'))
          postAction('cancel-tiebreak', { tieId: tie.id, expectedRevision: state.revision });
      });
      return;
    }
    if (['opening', 'briefing', 'standby'].includes(view)) {
      const title = view === 'opening' ? 'Opening Standby' : view === 'briefing' ? 'Rules Briefing' : 'Intermission';
      head.innerHTML = `<div class="deck-context-title"><h2>${title}</h2></div>
        <label class="field-inline" style="display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--studio-muted);">Stage
          <select id="stageSelect" aria-label="Tournament stage" style="width:auto;min-height:40px;padding:6px 10px;">
            <option value="qualifier"${qualifier ? ' selected' : ''}>Qualifiers</option>
            <option value="double-elimination"${qualifier ? '' : ' selected'}>Double Elimination</option>
          </select>
        </label>`;
      head.querySelector('#stageSelect').onchange = (e) => postAction('update-event', { stage: e.target.value });
      return;
    }

    if (qualifier && q.drawnAt != null) {
      const round = d.activeRound || 'stage1';
      const groups = d.linkPlayGroups || [];
      const group = groups[q.currentGroupIndex];
      const incomplete = groups.findIndex(g => g.players.some(p => !p.dq &&
        !p.scores[round].every(Number.isFinite)));
      const canCall = index => incomplete < 0 || index <= incomplete;
      const slot = q.currentSongSlot || 0;
      const songs = ['stage1', 'groupA'].includes(round) ? q.stage1Songs : q.stage2Songs;
      const activeSong = songById(songs[slot]);
      const rounds = d.plan === 'plan-b' ? ['groupA', 'groupB'] : ['stage1', 'revival'];
      head.innerHTML = `<div class="deck-context-title"><h2>Qualifiers · ${esc(ROUND_LABELS[round] || round)}</h2></div>
        <div class="btn-group">
          ${rounds.map((r) => `<button type="button" class="btn${round === r ? ' primary' : ''}" data-qround="${r}"${r === 'revival' && !q.stage1Qualified ? ' disabled' : ''}>${ROUND_LABELS[r]}</button>`).join('')}
        </div>
        <div class="deck-controls-row">
          <div class="stepper">
            <button type="button" class="btn" id="btnPrevGroup" aria-label="Previous batch"${q.currentGroupIndex <= 0 ? ' disabled' : ''}>◀</button>
            <select id="liveGroup" aria-label="Active LinkPlay batch"${groups.length ? '' : ' disabled'}>
              ${groups.map((g) => `<option value="${g.groupIndex}"${canCall(g.groupIndex) ? '' : ' disabled'}${g === group ? ' selected' : ''}>${esc(g.label)} · ${esc(g.players.map((p) => p.name).join(', '))}</option>`).join('') || '<option>No batches</option>'}
            </select>
            <button type="button" class="btn" id="btnNextGroup" aria-label="Next batch"${q.currentGroupIndex + 1 >= groups.length || !canCall(q.currentGroupIndex + 1) ? ' disabled' : ''}>▶</button>
          </div>
          <div class="track-pills" role="group" aria-label="On-air track">
            ${[0, 1, 2].map((i) => `<button type="button" class="track-pill${i === slot ? ' active' : ''}" data-onair-slot="${i}">T${i + 1}</button>`).join('')}
            <span class="track-active-label" title="${esc(activeSong?.title || 'Pending')}">On-air: ${esc(activeSong?.title || 'Pending')}</span>
          </div>
        </div>`;
      if (state.scene === 'qualifier-result') {
        head.querySelectorAll('button,select').forEach(el => { el.disabled = true; });
        return;
      }
      head.querySelectorAll('[data-qround]').forEach((b) => {
        b.onclick = () => postAction('set-qualifier-round', { round: b.dataset.qround });
      });
      head.querySelector('#liveGroup').onchange = (e) => postAction('set-qualifier-group', { groupIndex: Number(e.target.value), songSlot: 0 });
      head.querySelector('#btnPrevGroup').onclick = () => postAction('set-qualifier-group', { groupIndex: q.currentGroupIndex - 1, songSlot: 0 });
      head.querySelector('#btnNextGroup').onclick = () => postAction('set-qualifier-group', { groupIndex: q.currentGroupIndex + 1, songSlot: 0 });
      head.querySelectorAll('[data-onair-slot]').forEach((b) => {
        b.onclick = () => postAction('set-qualifier-group', { songSlot: Number(b.dataset.onairSlot) });
      });
      return;
    }

    if (!qualifier && m) {
      const slot = state.tournament.currentSongSlot || 0;
      const activeSong = songById(m.songs?.[slot]);
      head.innerHTML = `<div class="deck-context-title"><h2>${esc(m.title)}</h2></div>
        <div class="deck-controls-row">
          <select id="liveMatchSelect" aria-label="Current match">
            ${state.tournament.matches.map((item) => `<option value="${esc(item.id)}"${item.id === m.id ? ' selected' : ''}>${esc(item.id)} · ${esc(item.players.map((id) => playerById(id)?.name || 'TBD').join(' vs '))}</option>`).join('')}
          </select>
          <div class="track-pills" role="group" aria-label="On-air track">
            ${[0, 1, 2].map((i) => `<button type="button" class="track-pill${i === slot ? ' active' : ''}" data-onair-slot="${i}">T${i + 1}</button>`).join('')}
            <span class="track-active-label" title="${esc(slot === 2 && !m.songSelection.hostRevealed ? 'Secret Track' : (activeSong?.title || 'Pending'))}">On-air: ${esc(slot === 2 && !m.songSelection.hostRevealed ? 'Secret (Hidden)' : (activeSong?.title || 'Pending'))}</span>
          </div>
        </div>`;
      if (state.scene === 'song-result') {
        head.querySelectorAll('button,select').forEach(el => { el.disabled = true; });
        return;
      }
      if (m.isGrandFinal && !m.scores.every(row => row[0] != null && row[1] != null))
        head.querySelector('[data-onair-slot="2"]').disabled = true;
      head.querySelector('#liveMatchSelect').onchange = (e) => postAction('select-match', { matchId: e.target.value, songSlot: 0 });
      head.querySelectorAll('[data-onair-slot]').forEach((b) => {
        b.onclick = () => postAction('select-match', { matchId: m.id, songSlot: Number(b.dataset.onairSlot) });
      });
      return;
    }

    head.innerHTML = `<div class="deck-context-title"><h2>Qualifiers Setup</h2></div>`;
  }

  function renderViewBar(view) {
    const bar = $('deckViewBar');
    if (briefingPreview.active) {
      bar.innerHTML = '<button type="button" class="view-pill" aria-pressed="true" disabled>Local Briefing Preview</button>';
      return;
    }
    const autoView = autoDeckView(state);
    const items = [];
    items.push({ id: null, label: `Auto · ${VIEW_LABELS[autoView] || autoView}` });
    if (state.stage === 'qualifier') {
      if (state.qualifier.drawnAt == null) {
        items.push({ id: 'qualifier-setup', label: 'Setup' });
      } else {
        items.push({ id: 'qualifier-live', label: 'Batch' });
        items.push({ id: 'scores', label: 'Scores' });
        items.push({ id: 'standings', label: 'Standings' });
      }
      items.push({ id: 'standby', label: 'Standby' });
    } else {
      items.push({ id: 'bracket', label: 'Bracket' });
      items.push({ id: 'selection', label: 'Selection' });
      items.push({ id: 'scores', label: 'Scores' });
      items.push({ id: 'match-live', label: 'Match' });
      items.push({ id: 'standby', label: 'Standby' });
    }

    bar.innerHTML = items.filter((item) => item.id === null || item.id !== autoView).map((item) => {
      const pressed = item.id === null ? deckOverride === null : deckOverride === item.id;
      return `<button type="button" class="view-pill" data-view-pick="${item.id ?? ''}" aria-pressed="${pressed}">${esc(item.label)}</button>`;
    }).join('');
    bar.querySelectorAll('[data-view-pick]').forEach((btn) => {
      btn.onclick = () => {
        const target = btn.dataset.viewPick || null;
        if (target !== 'scores' && hasUnsavedScoreDraft()) {
          showToast('Reminder: unsaved score draft remains in Scores.', false);
        }
        setDeckOverride(target);
      };
    });
  }

  function renderOpeningView(container) {
    const lockedPlan = state.derived?.briefingLockedPlan || null;
    container.innerHTML = `<div class="deck-section">
      ${standbyTimerForm('start', 'Opening Countdown')}
      <div class="deck-card">
        <div class="deck-card-head">
          <h3>Rules Briefing</h3>
          <span class="stage-chip">${lockedPlan ? (lockedPlan === 'plan-a' ? 'Plan A Locked' : 'Plan B Locked') : 'Confirm Plan On Entry'}</span>
        </div>
        <p style="margin:0;font-size:13px;color:var(--studio-muted);">Walk through Opening → Rules Briefing → Qualifiers manually, or rehearse locally without affecting Program.</p>
        <div class="actions">
          <button type="button" class="btn primary" id="btnStartBriefing">Start Rules Briefing</button>
          <button type="button" class="btn" id="btnOpenBriefingPreview">Local Preview Rehearsal</button>
        </div>
      </div>
      <div class="deck-card">
        <div class="deck-card-head"><h3>Quick Preparation</h3></div>
        <div class="actions">
          <button type="button" class="btn" id="btnOpenSetupFromStart">Open Setup &amp; Library</button>
          <button type="button" class="btn" id="btnJumpQualFromStart">Prepare Qualifiers</button>
          <button type="button" class="btn" data-cue="intermission">Cue Intermission</button>
        </div>
      </div>
    </div>`;
    bindStandbyTimerForms(container);
    container.querySelector('#btnStartBriefing')?.addEventListener('click', () =>
      take({ scene: 'rules-briefing', restartBriefing: true }));
    container.querySelector('#btnOpenBriefingPreview')?.addEventListener('click', () => {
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
    });
    container.querySelector('#btnOpenSetupFromStart')?.addEventListener('click', () => openDrawerPanel('setup', 'event'));
    container.querySelector('#btnJumpQualFromStart')?.addEventListener('click', () => {
      setDeckOverride(state.qualifier.drawnAt == null ? 'qualifier-setup' : 'standings');
    });
  }

  function renderBriefingView(container) {
    if (typeof RulesBriefingData === 'undefined') {
      container.innerHTML = '<div class="deck-card"><p>Rules briefing data unavailable.</p></div>';
      return;
    }
    const isPreview = briefingPreview.active;
    const onBriefingScene = state.scene === 'rules-briefing';
    const lockedPlan = state.derived?.briefingLockedPlan || null;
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

    const planControls = isPreview
      ? `<div class="briefing-plan-bar">
          <span class="briefing-plan-note">Local preview plan (rehearsal only · never modifies tournament setup or Program).</span>
          <button type="button" class="btn${plan === 'plan-a' ? ' primary' : ''}" data-briefing-plan="plan-a">Plan A (≤20)</button>
          <button type="button" class="btn${plan === 'plan-b' ? ' primary' : ''}" data-briefing-plan="plan-b">Plan B (&gt;20)</button>
        </div>`
      : lockedPlan
        ? `<div class="briefing-plan-bar">
            <span class="briefing-plan-note">Confirmed tournament plan (locked by setup · ${lockedPlan === 'plan-a' ? 'Plan A: ≤20 Players · Stage 1 + Revival' : 'Plan B: >20 Players · Group A & B'}).</span>
          </div>`
        : `<div class="briefing-plan-bar">
            <span class="briefing-plan-note">Confirm briefing plan before leaving Overview (does not edit qualifier settings).</span>
            <button type="button" class="btn${plan === 'plan-a' ? ' primary' : ''}" data-briefing-plan="plan-a">Plan A (≤20)</button>
            <button type="button" class="btn${plan === 'plan-b' ? ' primary' : ''}" data-briefing-plan="plan-b">Plan B (&gt;20)</button>
          </div>`;

    const nextLabel = isPreview
      ? (isFinalStep ? 'End of Preview' : `Next · ${nextId}`)
      : (isFinalStep ? 'Go to Qualifiers →' : nextId ? `Next · ${nextId}` : 'Confirm Plan A or B');

    container.innerHTML = `<div class="briefing-panel${isPreview ? ' is-preview' : ''}">
      <div class="briefing-mode-bar">
        <span class="briefing-badge${isPreview ? ' is-preview' : ''}">${isPreview ? 'PREVIEW · LOCAL REHEARSAL (NOT ON AIR)' : 'ON AIR · PROGRAM BRIEFING'}</span>
        <div class="actions">
          ${isPreview && !onBriefingScene ? '<button type="button" class="btn primary" id="btnStartProgramBriefing">Start On Air (O1)</button>' : ''}
          <button type="button" class="btn" id="btnToggleBriefingPreview">${isPreview ? 'Exit Preview' : 'Local Preview Rehearsal'}</button>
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
        <div><strong>Animation</strong> ${esc(step?.prompt || stepId)} · ${(RulesBriefingData.stepDuration(stepId) / 1000).toFixed(1)} s</div>
        ${RulesBriefingData.CAPTIONS[stepId] ? `<div><strong>Closing caption</strong> ${esc(RulesBriefingData.CAPTIONS[stepId])}</div>` : ''}
        <div><strong>MC line:</strong> ${esc(step?.mcCue || '')}</div>
      </div>
    </div>`;

    container.querySelector('#btnStartProgramBriefing')?.addEventListener('click', () => {
      take({ scene: 'rules-briefing', restartBriefing: true });
    });

    container.querySelector('#btnToggleBriefingPreview').onclick = () => {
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

    container.querySelectorAll('[data-briefing-plan]').forEach((btn) => {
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

    container.querySelector('#btnBriefingPrev').onclick = async () => {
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

    container.querySelector('#btnBriefingNext').onclick = async () => {
      if (isPreview) {
        advanceBriefingPreviewNext();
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

    container.querySelector('#btnBriefingReplay').onclick = async () => {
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

    container.querySelector('#btnBriefingSkip').onclick = async () => {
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

  function renderStandbyView(container) {
    const onBreak = state.scene === 'intermission';
    const clip = state.broadcast?.media?.intermission;
    const playing = state.broadcast?.mediaCue?.scene === 'intermission' && onBreak;
    container.innerHTML = `<div class="deck-section">
      <div class="deck-card">
        <div class="deck-card-head">
          <h3>Intermission Control</h3>
          <div class="actions">
            ${onBreak ? '' : '<button type="button" class="btn primary" data-cue="intermission">Cue Intermission</button>'}
            <button type="button" class="btn" data-cue="bracket">Show Bracket →</button>
            <button type="button" class="btn" data-cue="qualifier-waiting">Qualifiers →</button>
          </div>
        </div>
        ${standbyTimerForm('intermission', 'Intermission Countdown')}
      </div>
      <div class="deck-card">
        <div class="deck-card-head">
          <h3>Intermission Loop Video</h3>
          <div class="actions">
            <button type="button" class="btn${playing ? '' : ' primary'}" id="btnPlayLoop"${clip ? '' : ' disabled'}>${playing ? 'Replay loop' : 'Play on air'}</button>
            ${playing ? '<button type="button" class="btn" id="btnStopLoop">Stop video</button>' : ''}
          </div>
        </div>
        <p style="margin:0;font-size:13px;color:var(--studio-muted);">${clip ? `Loaded: ${esc(clip.path)} (${Number(clip.duration).toFixed(1)} s)` : 'No loop video configured yet.'}</p>
        <details id="standbyLoopDetails">
          <summary>Change loop video</summary>
          ${StudioMedia.render(state, 'intermission')}
        </details>
      </div>
    </div>`;
    bindStandbyTimerForms(container);
    container.querySelector('#btnPlayLoop')?.addEventListener('click', () => postAction('set-scene', { scene: 'intermission' }));
    container.querySelector('#btnStopLoop')?.addEventListener('click', () => postAction('set-scene', { scene: 'intermission', noMedia: true }));
    StudioMedia.bind(container, postAction, showToast);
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
      <div class="actions"><button type="button" class="btn">Cancel</button>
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

  function renderQualifierSetupView(container) {
    const q = state.qualifier;
    const d = state.derived || {};
    const players = q.players || [];
    const rosterLocked = q.drawnAt != null || Boolean(q.stage1Qualified || q.seededTop8.length);
    const nonReserved = state.library.filter((song) => d.nonReservedChartIds.includes(song.id));
    const setSelects = (ids, set) => [0, 1, 2].map((slot) => `<div class="field"><label>Set ${set} · Track ${slot + 1}
      <select name="${set}${slot}" required><option value="">Choose a chart</option>${nonReserved.map((song) =>
        `<option value="${esc(song.id)}"${ids[slot] === song.id ? ' selected' : ''}>${esc(song.title)} · ${esc(song.difficulty)}</option>`).join('')}</select>
      </label></div>`).join('');

    container.innerHTML = `<div class="deck-section">
      <div class="deck-card">
        <div class="deck-card-head">
          <h3>Roster &amp; Draw (${players.length} Players)</h3>
          ${!rosterLocked && players.length ? `<div class="actions">
            <button type="button" class="btn" id="editNumbers">Edit check-in numbers</button>
            <button type="button" class="btn primary" id="btnDrawQualifier">Randomize call order</button>
            <button type="button" class="btn" id="keepNumbers">Use check-in order</button>
          </div>` : ''}
        </div>
        <div class="sub-grid">
          <label class="field">Qualifier plan
            <select id="qPlanSelect"${rosterLocked ? ' disabled' : ''}>
              <option value="auto"${q.plan === 'auto' ? ' selected' : ''}>Auto (${players.length <= 20 ? 'Plan A ≤20' : 'Plan B >20'})</option>
              <option value="plan-a"${q.plan === 'plan-a' ? ' selected' : ''}>Force Plan A (Stage 1 + Revival)</option>
              <option value="plan-b"${q.plan === 'plan-b' ? ' selected' : ''}>Force Plan B (Group A &amp; B)</option>
            </select>
          </label>
          <label class="field">Webcams per batch
            <select id="batchSize"${rosterLocked || players.some((p) => Object.values(p.scores).some((row) => row.some(Number.isFinite))) ? ' disabled' : ''}>
              <option value="3"${q.batchSize !== 2 ? ' selected' : ''}>Prefer 3 · last four split 2 + 2</option>
              <option value="2"${q.batchSize === 2 ? ' selected' : ''}>Prefer 2 · last three stay together</option>
            </select>
          </label>
        </div>
      </div>
      ${!rosterLocked ? `<div class="setup-grid">
        <form id="roster" class="deck-card">
          <h3>Full roster (one per line)</h3>
          <label class="field">Competitor names<textarea rows="7" name="names" required>${esc(players.map((p) => p.name).join('\n'))}</textarea></label>
          <button class="btn primary">Save roster</button>
        </form>
        <form id="qualifierSongs" class="deck-card">
          <h3>Qualifier chart sets</h3>
          <div class="chart-sets">${setSelects(q.stage1Songs, 'A')}${setSelects(q.stage2Songs, 'B')}</div>
          <button class="btn primary">Save qualifier sets</button>
        </form>
      </div>
      <details id="individual" class="deck-card"><summary>Individual registration</summary>
        <form id="addPlayerForm" class="inline-form">
          <label class="field">Check-In #<input name="checkInNo" type="number" min="1" value="${Math.max(0, ...players.map((p) => p.checkInNo)) + 1}" required></label>
          <label class="field">Player Name<input name="name" placeholder="Arcaea_Player" required></label>
          <label class="field">UID<input name="uid" placeholder="123 456 789"></label>
          <button type="submit" class="btn primary">Add player</button>
        </form>
      </details>` : ''}
      ${players.length ? `<div class="deck-card">
        <h3>Registered players</h3>
        <div class="table-wrap"><table class="studio-table">
          <thead><tr><th>#</th><th>Player</th><th>Actions</th></tr></thead>
          <tbody>${players.map((p) => `<tr>
            <td>${rosterLocked ? p.checkInNo : `<button type="button" class="btn number-field" data-number="${esc(p.id)}" aria-label="Edit number for ${esc(p.name)}">#${p.checkInNo}</button>`}</td>
            <td><strong>${esc(p.name)}</strong>${p.uid ? ` <small>${esc(p.uid)}</small>` : ''}</td>
            <td>${!rosterLocked ? `<button type="button" class="btn danger" data-del-player="${esc(p.id)}">Remove</button>` : '<span style="color:var(--studio-muted);">Locked</span>'}</td>
          </tr>`).join('')}</tbody>
        </table></div>
      </div>` : ''}
    </div>`;

    container.querySelector('#batchSize').addEventListener('change', (e) => postAction('set-qualifier-batch-size', { size: Number(e.target.value) }));
    container.querySelector('#qPlanSelect').addEventListener('change', (e) => postAction('set-qualifier-plan', { plan: e.target.value }));
    container.querySelector('#roster')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const names = event.target.elements.names.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      if (players.some((p) => !names.includes(p.name)) && !confirm('Replace the roster and remove players omitted from the list?')) return;
      if (await postAction('replace-roster', { names, expectedRevision: state.revision })) showToast('Roster saved.');
    });
    function lockRoster(useNumbers) {
      const rosterForm = container.querySelector('#roster');
      const setsForm = container.querySelector('#qualifierSongs');
      if (rosterForm.elements.names.value !== players.map((p) => p.name).join('\n') ||
          [...setsForm.querySelectorAll('select')].some((el, i) => el.value !== [...q.stage1Songs, ...q.stage2Songs][i])) {
        return showToast('Save the roster and chart sets before drawing the call order.', true);
      }
      if (confirm(useNumbers ? 'Lock the roster in check-in number order?' : 'Randomize call order and lock the roster and sets? Check-in numbers stay unchanged.')) {
        postAction('draw-qualifier-order', { expectedRevision: state.revision, useNumbers });
      }
    }
    container.querySelector('#btnDrawQualifier')?.addEventListener('click', () => lockRoster(false));
    container.querySelector('#keepNumbers')?.addEventListener('click', () => lockRoster(true));
    container.querySelector('#qualifierSongs')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = new FormData(event.currentTarget);
      const songs = (set) => [0, 1, 2].map((slot) => input.get(`${set}${slot}`));
      postAction('set-qualifier-songs', { stage1Songs: songs('A'), stage2Songs: songs('B') });
    });
    container.querySelector('#addPlayerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (await postAction('upsert-player', {
        checkInNo: Number(fd.get('checkInNo')),
        name: fd.get('name'),
        uid: fd.get('uid'),
      })) showToast('Player added to Qualifier roster.');
    });
    container.querySelectorAll('[data-del-player]').forEach((b) => {
      b.addEventListener('click', () => postAction('delete-player', { id: b.dataset.delPlayer }));
    });
    container.querySelector('#editNumbers')?.addEventListener('click', () => editCheckInNumbers());
    container.querySelectorAll('[data-number]').forEach(el => el.onclick = () => editCheckInNumbers(el.dataset.number));
  }

  function renderQualifierLiveView(container) {
    const q = state.qualifier;
    const d = state.derived || {};
    const round = d.activeRound || 'stage1';
    const group = d.linkPlayGroups?.[q.currentGroupIndex];
    const players = group?.players || [];
    const slot = q.currentSongSlot || 0;
    const songs = ['stage1', 'groupA'].includes(round) ? q.stage1Songs : q.stage2Songs;
    const song = songById(songs[slot]);

    container.innerHTML = `<div class="deck-section">
      <div class="track-banner">
        ${song?.art ? `<img alt="" src="${esc(song.art)}">` : ''}
        <div style="min-width:0;">
          <strong>${esc(song?.title || 'Pending chart')}</strong>
          <small>Track ${slot + 1} of 3${song ? ` · ${esc(song.difficulty)} ${esc(song.level)}${song.plus ? '+' : ''} · ${esc(song.totalNotes)} notes` : ''}</small>
        </div>
      </div>
      <div class="players-grid">
        ${players.map((p) => {
          const rowScores = p.scores?.[round] || [];
          return `<div class="player-row${p.dq ? ' is-dq' : ''}">
            <div class="player-num">#${p.checkInNo}</div>
            <div class="player-info">
              <strong>${esc(p.name)}</strong>
              ${p.dq ? '<small>Disqualified</small>' : ''}
            </div>
            <div class="player-scores">
              ${[0, 1, 2].map((i) => `<span class="score-chip${i === slot ? ' is-active' : ''}">T${i + 1}: ${rowScores[i] == null ? '—' : R.formatScore(rowScores[i])}</span>`).join('')}
            </div>
            <div class="player-actions-row">
              ${attendanceButtons(p, !q.seededTop8.length)}
              ${!p.dq || !q.seededTop8.length ? `<button type="button" class="btn" data-toggle-dq="${esc(p.id)}" data-dq="${p.dq ? '0' : '1'}">${p.dq ? 'Restore' : 'DQ'}</button>` : ''}
            </div>
          </div>`;
        }).join('') || '<div class="deck-card"><p style="margin:0;">No active LinkPlay batch.</p></div>'}
      </div>
    </div>`;
    bindAttendance(container);
    container.querySelectorAll('[data-toggle-dq]').forEach((b) => {
      b.addEventListener('click', () => {
        const dq = b.dataset.dq === '1';
        const reason = dq ? window.prompt('Record the arbiter’s reason for disqualification.') : '';
        if (!dq || reason?.trim()) postAction('set-player-dq', { playerId: b.dataset.toggleDq, dq, reason });
      });
    });
  }

  function renderStandingsView(container) {
    const q = state.qualifier;
    const d = state.derived || {};
    const round = d.activeRound || 'stage1';
    const rank = d.qualifierRankings?.[round] || { rows: [], hasCutoffTie: false };
    const players = q.players || [];
    const called = new Set((d.linkPlayGroups?.[q.currentGroupIndex]?.players || []).map((p) => p.id));
    const meta = computeStandingsMeta();
    const hasOpenTie = q.tiebreaks.some((tb) => tb.round === round && !tb.confirmed && !tb.voided);

    container.innerHTML = `<div class="deck-section">
      <div class="deck-card">
        <div class="deck-card-head">
          <h3>${esc(ROUND_LABELS[round] || round)} Standings · Top 4 Advance</h3>
          <div class="actions">
            ${players.length && !rank.tiedPlayerIds?.length && !q.seededTop8.length && d.plan === 'plan-a' && !q.stage1Qualified ? '<button type="button" class="btn success" id="btnConfirmStage1">Confirm Stage 1 Advancement</button>' : ''}
            ${players.length && !q.seededTop8.length && (d.canLockAfterRevival || d.groupAReady && d.groupBReady) ? '<button type="button" class="btn success" id="btnLockTop8">Lock Top 8 → Seed Bracket</button>' : ''}
          </div>
        </div>
        <div class="actions">
          <button type="button" class="btn" data-cue="qualifier-result"${meta.trackReady ? '' : ' disabled'}>Batch Track Result</button>
          <button type="button" class="btn" data-cue="qualifier-standings">Live Standings</button>
          <button type="button" class="btn primary" data-rank-view="reveal"${meta.ready ? '' : ' disabled'}>${meta.sameGroupReveal ? 'Replay Batch' : 'Reveal Batch'}</button>
          ${meta.reveal ? '<button type="button" class="btn" data-rank-view="skip">Skip Reveal</button>' : ''}
          ${state.scene === 'qualifier-standings' && meta.count > 8 ? `
            <button type="button" class="btn" data-page="previous">−4</button>
            <button type="button" class="btn" data-page="${meta.playing ? 'pause' : 'play'}">${meta.playing ? 'Pause' : 'Resume'}</button>
            <button type="button" class="btn" data-page="next">+4</button>
            <button type="button" class="btn" data-page="restart">Top</button>` : ''}
        </div>
      </div>

      ${rank.tiedPlayerIds?.length ? `<div class="badge-warn">
        <strong>Top 4 cutoff tie:</strong> ${rank.tiedPlayerIds.map((id) => { const p = playerById(id); return esc(`#${p.checkInNo} ${p.name}`); }).join(' · ')}
        ${hasOpenTie ? '<span>Tiebreak selected · Follow Next Recommended.</span>' : rank.rows.some(r => !r.dq && r.songsPlayed < 3) ? 'Finish all groups first.' : tiebreakPicker('qualifierTie')}
      </div>` : ''}

      ${players.length && !q.seededTop8.length && !(round === 'stage1' && q.stage1Qualified) && (rank.tiedPlayerIds?.length || rank.rows.filter((r) => !r.dq).length < 4) ? `
        <details><summary>Manual ACA ruling</summary><form id="qualifierRuling" class="deck-card inline-form" style="margin:0;">
          ${rank.tiedPlayerIds?.length ? '<label class="field">Tied check-in # in approved order<input name="order" required placeholder="4, 7"></label>' : ''}
          <label class="field">ACA ruling<input name="reason" maxlength="500" required></label>
          <button class="btn">Record ruling</button>
        </form></details>` : ''}
      ${q.adjudications?.[round]?.reason ? `<p class="deck-note" style="margin:0;">ACA ruling · ${esc(q.adjudications[round].reason)}</p>` : ''}

      <div class="table-wrap"><table class="studio-table">
        <thead><tr><th>Rank</th><th>#</th><th>Player</th><th>Grp</th><th>Played</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rank.rows.map((r) => `<tr>
          <td>${r.rank}</td>
          <td>#${r.checkInNo}</td>
          <td><strong>${esc(r.name)}</strong></td>
          <td>${esc(r.group)}</td>
          <td>${r.songsPlayed}/3</td>
          <td style="font-family:var(--studio-score);font-size:15px;">${R.formatScore(r.total)}</td>
          <td>${rank.tiedPlayerIds?.includes(r.playerId) ? 'TIEBREAK' : r.dq ? '<span style="color:var(--studio-rose);">DQ</span>' : (r.advances ? '<span style="color:var(--studio-emerald);">ADV</span>' : 'ACTIVE')}</td>
          <td style="display:flex;gap:6px;flex-wrap:wrap;">
            ${attendanceButtons(playerById(r.playerId), !q.seededTop8.length && called.has(r.playerId))}
            ${!r.dq || !q.seededTop8.length ? `<button type="button" class="btn" data-toggle-dq="${esc(r.playerId)}" data-dq="${r.dq ? '0' : '1'}">${r.dq ? 'Restore' : 'DQ'}</button>` : ''}
          </td>
        </tr>`).join('') || '<tr><td colspan="8" style="color:var(--studio-muted);">No players in this round yet.</td></tr>'}</tbody>
      </table></div>
    </div>`;

    bindStandingsControls(container, meta);
    bindAttendance(container);
    const tie = container.querySelector('#qualifierTie');
    if (tie) tie.onsubmit = addTie;
    container.querySelector('#btnConfirmStage1')?.addEventListener('click', () =>
      confirm('Confirm Stage 1 and lock its results?') && postAction('confirm-qualifier-stage1'));
    container.querySelector('#btnLockTop8')?.addEventListener('click', async () => {
      if (!confirm('Lock qualifying results and seed the bracket?')) return;
      if (await postAction('lock-qualifier-top8')) showToast('Locked Qualifier Top 8 and seeded Winners R1.');
    });
    container.querySelector('#qualifierRuling')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = new FormData(event.currentTarget);
      const numbers = String(input.get('order') || '').trim().split(/[\s,]+/).filter(Boolean);
      const order = numbers.map((number) => players.find((p) => p.checkInNo === Number(number))?.id);
      postAction('adjudicate-qualifier', { round, order, reason: input.get('reason') });
    });
    container.querySelectorAll('[data-toggle-dq]').forEach((b) => {
      b.addEventListener('click', () => {
        const dq = b.dataset.dq === '1';
        const reason = dq ? window.prompt('Record the arbiter’s reason for disqualification.') : '';
        if (!dq || reason?.trim()) postAction('set-player-dq', { playerId: b.dataset.toggleDq, dq, reason });
      });
    });
  }

  function renderBracketView(container) {
    const matches = state.tournament?.matches || [];
    const m = currentMatch();
    if (!m) return;
    const ev = state.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0 };
    const p1 = playerById(m.players?.[0]);
    const p2 = playerById(m.players?.[1]);
    const vacancies = state.derived?.vacancies || [];
    const hasOpenTie = m.tiebreaks.some((tb) => !tb.confirmed);

    const tile = (item) => {
      const a = playerById(item.players?.[0]);
      const b = playerById(item.players?.[1]);
      return `<button type="button" class="match-tile${item.id === m.id ? ' active' : ''}${item.status === 'completed' ? ' done' : ''}${item.isGrandFinal ? ' is-gf' : ''}" data-mid="${esc(item.id)}">
        <div class="mt-id">${esc(item.id)} · ${esc(item.status.toUpperCase())}</div>
        <div class="mt-vs">${esc(a?.name || 'TBD')} vs ${esc(b?.name || 'TBD')}</div>
      </button>`;
    };

    const winners = matches.filter((item) => item.id.startsWith('W-'));
    const losers = matches.filter((item) => item.id.startsWith('L-'));
    const finals = matches.filter((item) => item.isGrandFinal);

    const gridHtml = `<div class="bracket-groups">
      <div><div class="bracket-group-label">Winners Bracket</div><div class="match-grid-compact">${winners.map(tile).join('')}</div></div>
      <div><div class="bracket-group-label">Losers Bracket</div><div class="match-grid-compact">${losers.map(tile).join('')}</div></div>
      ${finals.length ? `<div><div class="bracket-group-label">Grand Final</div><div class="match-grid-compact">${finals.map(tile).join('')}</div></div>` : ''}
    </div>`;

    const actionCardHtml = `<div class="deck-card">
      <div class="deck-card-head">
        <div>
          <h3>${esc(m.title)} · ${esc(p1?.name || 'TBD')} vs ${esc(p2?.name || 'TBD')}</h3>
          <small style="color:var(--studio-muted);">3-Song Sum: ${R.formatScore(ev.p1Total)} vs ${R.formatScore(ev.p2Total)}</small>
        </div>
        <div class="actions">
          ${m.status !== 'completed' && p1 && p2 ? `<button type="button" class="btn" id="btnCallMatch"${m.called ? ' disabled' : ''}>${m.called ? 'Called' : 'Call match'}</button>` : ''}
          ${m.isGrandFinal && p1 && p2 && m.status !== 'completed' && !m.songs.some(Boolean) ? '<button type="button" class="btn warn" data-manual-count>Manual count →</button>' : ''}
          <button type="button" class="btn primary" data-live-match${m.tiebreaks.length || !p1 || !p2 || m.status === 'completed' ? ' disabled' : ''}>${!m.isGrandFinal && ['bracket','match-call'].includes(state.scene)
            ? (productionStep(state).scene === 'song-selection' ? 'Start Song Selection' : 'Call Next Match')
            : 'Call &amp; Show Selection'} →</button>
        </div>
      </div>
      <div class="actions">${attendanceButtons(p1, m.called && m.status !== 'completed')}${attendanceButtons(p2, m.called && m.status !== 'completed')}</div>
      <div class="table-wrap"><table class="studio-table">
        <thead><tr><th>Track</th><th>${esc(p1?.name || 'P1')}</th><th>${esc(p2?.name || 'P2')}</th></tr></thead>
        <tbody>${m.songs.map((id, i) => `<tr>
          <td>${i + 1} · ${esc(i === 2 && !m.songSelection.hostRevealed ? 'Secret (Hidden)' : (songById(id)?.title || 'Pending'))}</td>
          ${m.scores.map((row) => `<td style="font-family:var(--studio-score);">${row[i] == null ? '—' : R.formatScore(row[i])}</td>`).join('')}
        </tr>`).join('')}
        ${m.tiebreaks.map(tb => `<tr><td>Tiebreak ${tb.number || ''} · ${esc(songById(tb.songId)?.title)}</td>
          ${tb.scores.map(value => `<td>${value == null ? 'Pending' : R.formatScore(value)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
      ${ev.tiebreakRequired && m.status !== 'completed' ? `<details><summary>Manual ACA ruling</summary><form class="inline-form" id="matchRuling" style="margin:0;">
        <label class="field">Advancing competitor<select name="winnerId" required><option value="">Choose a competitor</option>
          ${[p1, p2].filter(Boolean).map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label>
        <label class="field">ACA ruling<input name="reason" required maxlength="500"></label>
        <button class="btn">Confirm tie ruling</button>
      </form></details>` : ''}
      ${m.decisionReason ? `<p class="deck-note" style="margin:0;">ACA ruling · ${esc(m.decisionReason)}</p>` : ''}
      ${ev.tiebreakRequired && m.status !== 'completed' && !hasOpenTie ? tiebreakPicker('matchTie') : ''}
      <div class="actions">
        <button type="button" class="btn success" id="btnCompleteMatch"${ev.tiebreakRequired || m.status === 'completed' ? ' disabled' : ''}>Complete Match &amp; Advance Bracket</button>
      </div>
      <details id="forfeitDetails">
        <summary>Walkover / Forfeit</summary>
        <div class="actions">
          <button type="button" class="btn" id="btnForfeitP1"${p1 && m.status !== 'completed' ? '' : ' disabled'}>Advance #${esc(p1?.checkInNo ?? '—')} (Forfeit/BYE)</button>
          <button type="button" class="btn" id="btnForfeitP2"${p2 && m.status !== 'completed' ? '' : ' disabled'}>Advance #${esc(p2?.checkInNo ?? '—')} (Forfeit/BYE)</button>
        </div>
      </details>
    </div>`;

    const latest = matches.find((item) => item.id === state.broadcast.bracketLatest && item.winnerId);
    const bracketAnimHtml = state.scene === 'bracket' ? '' : `<div class="actions">
      <button type="button" class="btn" data-bview="overview">Bracket Overview</button>
      <button type="button" class="btn" data-bview="replay"${latest ? '' : ' disabled'}>Replay ${esc(latest?.id || '')}</button>
    </div>`;

    const resultFirst = state.scene === 'result';
    container.innerHTML = `<div class="deck-section">
      ${vacancies.map((fieldItem) => `<div class="badge-warn">
        <strong>${esc(fieldItem.id)} · Vacancy draw</strong>
        <span>${fieldItem.players.map((id) => esc(playerById(id)?.name)).join(' · ')}</span>
        <button type="button" class="btn" data-vacancy-draw="${esc(fieldItem.id)}">Draw byes</button>
      </div>`).join('')}
      ${resultFirst ? actionCardHtml + gridHtml : gridHtml + actionCardHtml}
      ${bracketAnimHtml}
    </div>`;

    container.querySelectorAll('[data-mid]').forEach((b) => {
      if (state.scene === 'song-result') b.disabled = true;
      b.onclick = () => postAction('select-match', { matchId: b.dataset.mid, songSlot: 0 });
    });
    container.querySelector('#btnCallMatch')?.addEventListener('click', () => postAction('select-match', { matchId: m.id }));
    container.querySelector('[data-live-match]').onclick = () => callMatch(m.id);
    const manual = container.querySelector('[data-manual-count]');
    if (manual) {
      manual.onclick = async () => {
        if (!confirm('Switch to manual selection and show Counting in-person votes on Program? This ends any active system vote. Close Google Forms separately.')) return;
        if (await postAction('vote-manual-count', { expectedRevision: state.revision, roundId: state.vote?.roundId })) {
          setDeckOverride('selection');
        }
      };
    }
    container.querySelectorAll('[data-vacancy-draw]').forEach((btn) => {
      btn.onclick = () => postAction('draw-vacancy-byes', { fieldId: btn.dataset.vacancyDraw });
    });
    container.querySelector('#matchRuling')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const input = Object.fromEntries(new FormData(event.currentTarget));
      if (await postAction('complete-match', { matchId: m.id, ...input })) showToast('ACA ruling saved and bracket advanced.');
    });
    const tie = container.querySelector('#matchTie');
    if (tie) tie.onsubmit = addTie;
    container.querySelector('#btnCompleteMatch').onclick = async () => {
      if (!confirm('Confirm this result and advance the bracket?')) return;
      if (await postAction('complete-match', { matchId: m.id, expectedRevision: state.revision })) {
        showToast(`${m.id} completed and bracket advanced.`);
      }
    };
    container.querySelector('#btnForfeitP1').onclick = () =>
      confirm('Advance this player by forfeit and close the match?') && postAction('set-match-forfeit', { matchId: m.id, forfeitWinner: 'p1', reason: 'bye-or-forfeit' });
    container.querySelector('#btnForfeitP2').onclick = () =>
      confirm('Advance this player by forfeit and close the match?') && postAction('set-match-forfeit', { matchId: m.id, forfeitWinner: 'p2', reason: 'bye-or-forfeit' });
    container.querySelectorAll('[data-bview]').forEach((btn) => {
      btn.onclick = () => postAction('set-scene', {
        scene: 'bracket', stage: 'double-elimination', bracketView: btn.dataset.bview,
      });
    });
    bindAttendance(container);
  }

  function renderMatchLiveView(container) {
    const m = currentMatch();
    if (!m) return;
    const p1 = playerById(m.players?.[0]);
    const p2 = playerById(m.players?.[1]);
    const ev = state.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0 };
    const slot = state.tournament.currentSongSlot || 0;
    const standings = state.derived?.finalStandings || [];

    const finalCard = state.scene === 'final-standings'
      ? `<div class="deck-card">
          <div class="deck-card-head">
            <h3>Final Standings</h3>
            <a class="btn" href="/api/recovery?download=current" download>Export backup</a>
          </div>
          <div class="table-wrap"><table class="studio-table">
            <thead><tr><th>Place</th><th>Title</th><th>Player</th></tr></thead>
            <tbody>${standings.map((row) => {
              const p = playerById(row.playerId);
              return `<tr><td><strong>${esc(row.place)}</strong></td><td>${esc(row.label)}</td><td>${p ? `#${p.checkInNo} ${esc(p.name)}` : '—'}</td></tr>`;
            }).join('') || '<tr><td colspan="3" style="color:var(--studio-muted);">Complete the bracket to populate placements.</td></tr>'}</tbody>
          </table></div>
        </div>`
      : '';

    container.innerHTML = `<div class="deck-section">
      ${finalCard}
      <div class="players-grid">
        ${[[p1, ev.p1Total, 0], [p2, ev.p2Total, 1]].map(([p, total, idx]) => `<div class="player-row">
          <div class="player-num">${p ? `#${p.checkInNo}` : `P${idx + 1}`}</div>
          <div class="player-info"><strong>${esc(p?.name || 'TBD')}</strong><small>Player ${idx + 1}</small></div>
          <div class="player-scores"><span class="score-chip is-active">${R.formatScore(total)}</span></div>
          <div class="player-actions-row">${attendanceButtons(p, m.called && m.status !== 'completed')}</div>
        </div>`).join('')}
      </div>
      <div class="track-list">
        ${m.songs.map((id, i) => {
          const hiddenHost = i === 2 && !m.songSelection.hostRevealed;
          const song = hiddenHost ? null : songById(id);
          return `<div class="track-item${i === slot ? ' is-active' : ''}">
            ${song?.art ? `<img alt="" src="${esc(song.art)}">` : '<div style="width:44px;height:44px;background:#231a34;display:grid;place-items:center;font-weight:700;">?</div>'}
            <div style="min-width:0;">
              <strong style="display:block;font-family:var(--studio-display);">Track ${i + 1} · ${esc(hiddenHost ? 'Secret Track (Hidden)' : (song?.title || 'Pending'))}</strong>
              <small style="color:var(--studio-muted);">${song ? `${esc(song.difficulty)} ${esc(song.level)}${song.plus ? '+' : ''} · ${esc(song.totalNotes)} notes` : (i === 2 ? 'Host selection' : 'Awaiting selection')}</small>
            </div>
            <div class="track-item-scores">
              <div>${m.scores[0][i] == null ? '—' : R.formatScore(m.scores[0][i])}</div>
              <div>${m.scores[1][i] == null ? '—' : R.formatScore(m.scores[1][i])}</div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
    bindAttendance(container);
  }

  function renderSelectionPane() {
    const m = currentMatch();
    if (!m) return;
    const bar = $('selectionBar');
    const canShow = m.players.every(Boolean) && m.status !== 'completed';
    const targetScene = m.isGrandFinal ? (state.vote?.phase === 'Manual' ? 'song-vote' : 'grand-final-announcement') : 'song-selection';
    const alreadyOnAir = state.scene === targetScene && state.tournament.currentMatchId === m.id;
    bar.innerHTML = alreadyOnAir
      ? '<span class="stage-chip">Selection is live on Program</span>'
      : `<button type="button" class="btn primary" id="showSelection"${canShow ? '' : ' disabled'}>Show Selection On Air →</button>`;
    bar.querySelector('#showSelection')?.addEventListener('click', () => callMatch(m.id));

    const voteEl = $('voteDesk');
    if (m.isGrandFinal) {
      window.voteDesk(voteEl, state, 'control');
    } else {
      voteEl.hidden = true;
      voteEl.replaceChildren();
    }

    const board = $('selectionBoard');
    const sig = JSON.stringify([
      state.eventId, m.id, m.players, m.status, m.songSelection, m.scores, m.judgements,
      state.tournament.currentMatchId, state.tournament.currentSongSlot,
      m.players.map(id => playerById(id)?.checkInNo),
      m.tiebreaks.length, m.hasRevealVideo, state.scene, state.vote?.phase, state.derived.finalHostOptions,
      state.library.map((s) => [s.id, s.title, s.difficulty, s.level, s.plus, s.eligible]),
      state.broadcast.mediaCue?.matchId, state.broadcast.mediaCue?.startedAt, state.broadcast.mediaCue?.returnAt,
      state.broadcast.media?.reveals?.map((c) => c.songId),
    ]);
    if (sig !== selectionSig || m.id !== lastMatchIdForSelection || !board.firstElementChild) {
      selectionSig = sig;
      lastMatchIdForSelection = m.id;
      board.innerHTML = StudioSongSelection.render({ ...state, serverNow: serverNow() }, m, 'control');
      // Roulette updates advance the revision without replacing this board.
      const rendered = board.firstElementChild;
      StudioSongSelection.bind(board, m, (type, payload) => {
        if (board.firstElementChild !== rendered || $('deckSelection').hidden) return;
        return postAction(type, { ...payload, expectedRevision: state.revision });
      });
    }
  }

  function updateScoreNote() {
    const note = $('deckScoresNote');
    const onAirSlot = state.stage === 'qualifier' ? state.qualifier.currentSongSlot : state.tournament.currentSongSlot;
    const trackSelect = $('deckScores').querySelector('[data-track]');
    const localSlot = trackSelect ? Number(trackSelect.value) : onAirSlot;
    if (localSlot >= 3) {
      note.textContent = trackSelect.selectedOptions[0].textContent;
      return;
    }
    note.textContent = localSlot !== onAirSlot
      ? `Reviewing Track ${localSlot + 1} locally (On-air remains Track ${onAirSlot + 1}).`
      : '';
  }

  function renderDeck() {
    const view = activeDeckView(state);
    renderDeckHeader(view);
    renderViewBar(view);

    const dyn = $('deckDynamic');
    const scoresWrap = $('deckScoresWrap');
    const selWrap = $('deckSelection');

    dyn.hidden = view === 'scores' || view === 'selection';
    scoresWrap.hidden = view !== 'scores';
    selWrap.hidden = view !== 'selection';

    if (view === 'scores') {
      StudioScores.mount($('deckScores'), state, postAction, showToast);
      updateScoreNote();
      return;
    }

    if (view === 'selection') {
      renderSelectionPane();
      return;
    }

    const tie = state.derived.tie;
    if (tie?.onAir && ['qualifier-live', 'match-live', 'standings', 'bracket'].includes(view) && !deckOverride) {
      const song = songById(tie.songId);
      dyn.innerHTML = `<div class="deck-section"><div class="deck-card">
        <h3>${esc(song.title)} · ${esc(song.difficulty)} ${esc(song.constant)}</h3>
        <table class="studio-table"><thead><tr><th>Group</th><th>Player</th><th>Score</th></tr></thead>
        <tbody>${tie.ids.map((id, i) => {
          const p = playerById(id);
          const group = tie.groups.findIndex(ids => ids.includes(id));
          return `<tr><td>${group + 1}${group === tie.index ? ' · Current' : ''}</td>
            <td>#${esc(p.checkInNo)} ${esc(p.name)}</td>
            <td>${Number.isFinite(tie.scores[i]) ? R.formatScore(tie.scores[i]) : 'Pending'}</td></tr>`;
        }).join('')}</tbody></table>
      </div></div>`;
      return;
    }

    if (view === 'opening') renderOpeningView(dyn);
    else if (view === 'briefing') renderBriefingView(dyn);
    else if (view === 'standby') renderStandbyView(dyn);
    else if (view === 'qualifier-setup') renderQualifierSetupView(dyn);
    else if (view === 'qualifier-live') renderQualifierLiveView(dyn);
    else if (view === 'standings') renderStandingsView(dyn);
    else if (view === 'bracket') renderBracketView(dyn);
    else if (view === 'match-live') renderMatchLiveView(dyn);
  }

  // Keep per-source settings outside the SSE-rendered live controls.
  function bindSourceBuilder() {
    const builder = $('sourceBuilder');
    for (const [group, scenes] of Object.entries(StudioScenes)) {
      const options = document.createElement('optgroup');
      options.label = group;
      for (const [id, label] of Object.entries(scenes)) options.append(new Option(label, id));
      $('sourceScene').append(options);
    }
    const field = $('sourceURL');
    function updateURL() {
      const url = new URL('/overlay/live.html?obs=1', location.origin);
      if ($('sourceScene').value) url.searchParams.set('scene', $('sourceScene').value);
      if ($('sourceTheme').value) url.searchParams.set('theme', $('sourceTheme').value);
      if ($('sourceMotion').value) url.searchParams.set('reduced', '1');
      if ($('sourceAudio').value) url.searchParams.set($('sourceAudio').value, '0');
      field.value = url.href;
      url.searchParams.set('audio', '0');
      $('previewSource').href = url.href;
    }
    builder.onchange = updateURL;
    $('resetSource').onclick = () => {
      for (const select of builder.querySelectorAll('select')) select.selectedIndex = 0;
      updateURL();
    };
    $('copySource').onclick = async () => {
      try {
        await navigator.clipboard.writeText(field.value);
        showToast('Browser Source URL copied.');
      } catch {
        field.select();
        showToast('URL selected. Copy it to your OBS Browser Source.');
      }
    };
    updateURL();
  }

  function renderObsDrawer() {
    const b = state.broadcast;
    $('obsDisplayOptions').innerHTML = `<div class="deck-card">
      <h3>Display &amp; Transitions</h3>
      <div class="sub-grid">
        <label class="field">Theme<select id="theme">${options(['light', 'conflict', 'beyond'], state.event.theme)}</select></label>
        <label class="field">Transition<select id="transition">${options(['shutter', 'crystal-beam', 'cut'], b.transition)}</select></label>
        <button type="button" class="btn" id="testTransition">Run transition</button>
        <button type="button" class="btn" id="frames">${b.showCaptureFrames ? 'Hide' : 'Show'} capture frames</button>
      </div>
      <form id="processing" class="inline-form" style="margin:0;">
        ${field('Processing message', 'processingMessage', b.processingMessage)}
        <button type="submit" class="btn">Save message</button>
      </form>
    </div>`;
    $('theme').onchange = (e) => postAction('set-theme', { theme: e.target.value });
    $('transition').onchange = (e) => postAction('set-broadcast-options', { transition: e.target.value });
    $('testTransition').onclick = () => postAction('trigger-transition', { transition: b.transition });
    $('frames').onclick = () => postAction('set-broadcast-options', { showCaptureFrames: !b.showCaptureFrames });
    $('processing').onsubmit = saveForm('set-broadcast-options');

    $('obsSources').innerHTML = StudioCapture.render(state);
    StudioCapture.bind($('obsSources'), postAction, showToast);
  }

  function renderRefereeDrawer() {
    const mount = $('refereeMount');
    if (mount.querySelector('[data-review] form')) return;
    mount.innerHTML = StudioRecovery.render(state, 'referee');
    StudioRecovery.bind(mount, showToast, state);
  }

  function renderSetupDrawer() {
    document.querySelectorAll('[data-setup-tab]').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.setupTab === setupSubTab));
    });
    const body = $('setupBody');
    const ev = state.event;

    if (setupSubTab === 'event') {
      const q = state.qualifier;
      const inDeckSetup = activeDeckView(state) === 'qualifier-setup';
      body.innerHTML = `<form id="eventForm" class="deck-card">
          <h3>Event Information</h3>
          ${field('Event name', 'title', ev.title, 'required maxlength="120"')}
          ${field('Organiser', 'subtitle', ev.subtitle, 'maxlength="180"')}
          ${field('Organiser (Traditional Chinese)', 'organiserZH', ev.organiserZH, 'maxlength="180"')}
          <div class="sub-grid">
            ${field('Date', 'date', ev.date, 'type="date" required')}
            ${field('Time', 'time', ev.time)}
            ${field('Venue', 'venue', ev.venue)}
            ${field('Broadcast tagline', 'message', ev.message, 'maxlength="100"')}
          </div>
          <label class="field">Current stage<select name="stage">${options(['qualifier', 'double-elimination'], state.stage)}</select></label>
          <button type="submit" class="btn primary">Save event information</button>
        </form>
        <div class="deck-card">
          <div class="deck-card-head">
            <h3>Qualifier Roster (${q.players.length} Players)</h3>
            ${q.drawnAt == null && !inDeckSetup ? '<button type="button" class="btn primary" id="btnOpenQualSetup">Open Roster &amp; Draw</button>' : ''}
          </div>
          <p style="margin:0;font-size:13px;color:var(--studio-muted);">${q.drawnAt != null ? 'Roster and sets are locked after draw.' : (inDeckSetup ? 'Use the active Setup workspace behind this drawer to edit the roster and sets.' : 'Edit roster, check-in numbers, and six qualifier tracks before drawing.')}</p>
        </div>`;
      body.querySelector('#eventForm').onsubmit = saveForm('update-event');
      body.querySelector('#btnOpenQualSetup')?.addEventListener('click', () => {
        closeDrawer();
        setDeckOverride('qualifier-setup');
      });
      return;
    }

    if (setupSubTab === 'library') {
      const song = songById(editingSongId);
      const level = song ? song.level + (song.plus ? '+' : '') : '10+';
      body.innerHTML = `<form id="addSongForm" class="deck-card" data-id="${esc(song?.id)}">
          <h3>${song ? 'Edit' : 'Add'} Chart</h3>
          <div class="sub-grid">
            ${field('Title', 'title', song?.title, 'required')}
            ${field('Artist', 'artist', song?.artist)}
            <label class="field">Difficulty<select name="difficulty">${options(R.DIFFICULTIES, song?.difficulty || 'FTR')}</select></label>
            ${field('Level', 'level', level, 'required')}
            ${field('Constant', 'constant', song?.constant ?? '', 'type="number" min="0" step="0.1"')}
            ${field('BPM', 'bpm', song?.bpm ?? 180)}
            ${field('Total notes', 'totalNotes', song?.totalNotes, 'type="number" min="1" required')}
            <label class="field">Pool<select name="pool">${options(['qualifier-s1', 'qualifier-s2', 'de-pool', 'gf-pool', 'host', 'reserve', 'tiebreak'], song?.pool || 'de-pool')}</select></label>
          </div>
          ${field('Jacket path', 'art', song?.art, 'placeholder="/assets/…"')}
          <div class="actions">
            <button type="submit" class="btn primary">${song ? 'Save chart' : 'Add chart'}</button>
            ${song ? '<button type="button" class="btn" data-edit="">Cancel</button>' : ''}
          </div>
        </form>
        <div class="deck-card">
          <div class="deck-card-head">
            <h3>Song Library · ${state.library.length}</h3>
            <button type="button" class="btn" id="preset">Apply event preset</button>
          </div>
          <div class="table-wrap"><table class="studio-table">
            <thead><tr><th>Chart</th><th>Difficulty</th><th>Notes</th><th>Pool</th><th>Actions</th></tr></thead>
            <tbody>${state.library.map((s) => `<tr>
              <td>${esc(s.title)} <small>${esc(s.artist)}</small>
                ${/^\/assets\/song-preview\/event\/full\/[\w-]+\.ogg$/.test(s.full) ? ` <a href="${esc(s.full)}" target="_blank" rel="noopener">Full audio</a>` : ''}</td>
              <td>${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''}${s.constant == null ? '' : ` (${Number(s.constant).toFixed(1)})`}</td>
              <td>${esc(s.totalNotes)}</td><td>${esc(s.pool)}</td>
              <td><div class="actions"><button type="button" class="btn" data-edit="${esc(s.id)}">Edit</button>
                <button type="button" class="btn danger" data-delete="${esc(s.id)}">Delete</button></div></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>`;
      body.querySelector('#addSongForm').onsubmit = saveForm('upsert-song', { id: song?.id, eligible: song?.eligible });
      body.querySelectorAll('[data-edit]').forEach((b) => {
        b.onclick = () => {
          editingSongId = b.dataset.edit || null;
          renderSetupDrawer();
          body.querySelector('#addSongForm')?.elements?.title?.focus();
        };
      });
      body.querySelectorAll('[data-delete]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.delete;
          if (confirm(`Delete ${songById(id).title}?`)) postAction('delete-song', { id });
        };
      });
      body.querySelector('#preset').onclick = () => replaceEvent('apply-library-preset', 'Replace the library, song previews, qualifier sets and host assignments with the event preset?');
      return;
    }

    if (setupSubTab === 'media') {
      body.innerHTML = `<div class="media-grid">
        ${StudioMedia.render(state, 'intermission')}
        ${StudioMedia.render(state, 'reveals')}
        ${StudioMedia.render(state, 'songs')}
        ${StudioMedia.render(state, 'final')}
      </div>`;
      StudioMedia.bind(body, postAction, showToast);
      return;
    }

    if (setupSubTab === 'backups') {
      body.innerHTML = `${StudioRecovery.render(state, 'backups')}
        <details id="reset" class="deck-card"><summary>Rehearsal &amp; Reset</summary>
          <div class="actions">
            <button type="button" class="btn" id="btnLoadDemo">Load 8-player rehearsal</button>
            <button type="button" class="btn danger" id="btnResetClean">Reset tournament</button>
          </div>
        </details>`;
      StudioRecovery.bind(body, showToast, state);
      body.querySelector('#btnLoadDemo').onclick = () => replaceEvent('load-demo-data', 'Replace the current tournament with rehearsal data?');
      body.querySelector('#btnResetClean').onclick = () => replaceEvent('reset-tournament', 'Clear the roster, scores and bracket? Export a backup first.');
    }
  }

  function renderOpenDrawer() {
    $('drawerObs').hidden = openDrawer !== 'obs';
    $('drawerReferee').hidden = openDrawer !== 'referee';
    $('drawerSetup').hidden = openDrawer !== 'setup';
    $('drawerBackdrop').hidden = !openDrawer;
    if (!openDrawer) return;
    const stableBackups = openDrawer === 'setup' && setupSubTab === 'backups';
    const sig = stableBackups ? 'setup:backups' : `${openDrawer}:${setupSubTab}:${state.revision}:${editingSongId || ''}`;
    if (sig === drawerSig) {
      if (stableBackups) StudioRecovery.bind($('setupBody'), showToast, state);
      return;
    }
    drawerSig = sig;
    if (openDrawer === 'obs') renderObsDrawer();
    else if (openDrawer === 'referee') renderRefereeDrawer();
    else if (openDrawer === 'setup') renderSetupDrawer();
  }

  function openDrawerPanel(name, subTab) {
    lastDrawerTrigger = document.activeElement;
    openDrawer = name;
    if (subTab) setupSubTab = subTab;
    drawerSig = '';
    updateTopbar();
    renderOpenDrawer();
    const drawerEl = name === 'obs' ? $('drawerObs') : name === 'referee' ? $('drawerReferee') : $('drawerSetup');
    drawerEl.querySelector('[data-close-drawer]')?.focus();
  }

  function closeDrawer() {
    if (!openDrawer) return;
    openDrawer = null;
    drawerSig = '';
    updateTopbar();
    renderOpenDrawer();
    lastDrawerTrigger?.focus?.();
    lastDrawerTrigger = null;
  }

  function renderScenesModal() {
    $('sceneCueGroups').innerHTML = Object.entries(StudioScenes).map(([group, scenes]) =>
      `<div><h3>${esc(group)}</h3><div class="actions">${Object.entries(scenes).map(([id, label]) =>
        `<button type="button" class="btn${id === state.scene ? ' primary' : ''}" data-cue="${esc(id)}">${esc(label)}</button>`).join('')}</div></div>`).join('');
  }

  function draftKey(form) {
    if (!form?.id || form.id === 'source-form') return null;
    if (form.closest('#deckScoresWrap') || form.closest('#deckSelection')) return null;
    const context = form.id === 'matchRuling' ? currentMatch()?.id :
      form.id === 'qualifierRuling' ? state?.derived?.activeRound : form.dataset.id || '';
    return [form.id, context].join(':');
  }

  function captureDraftsOnEvent(root) {
    root.addEventListener('input', (e) => {
      const form = e.target.form;
      const key = draftKey(form);
      if (key) drafts.set(key, Object.fromEntries(new FormData(form)));
    });
    root.addEventListener('submit', (e) => {
      const key = draftKey(e.target);
      if (key) drafts.delete(key);
    }, true);
  }

  function restoreDrafts(focus, formKey, position) {
    for (const form of document.forms) {
      const key = draftKey(form);
      const draft = key ? drafts.get(key) : null;
      if (!draft) continue;
      for (const [name, value] of Object.entries(draft)) {
        const input = form.elements.namedItem(name);
        if (!input || input.type === 'file') continue;
        input.value = value;
        if (formKey === key && focus?.name === name && !form.closest('[hidden]')) {
          input.focus({ preventScroll: true });
          if (position != null && typeof input.setSelectionRange === 'function') {
            input.setSelectionRange(position, position);
          }
        }
      }
    }
  }

  function renderAll() {
    if (!state) return;
    const focus = document.activeElement;
    const formKey = draftKey(focus?.form);
    const position = focus && typeof focus.selectionStart === 'number' ? focus.selectionStart : null;
    const openDetails = [...document.querySelectorAll('details[open][id]')].map((el) => el.id);

    $('workspace').hidden = false;
    StudioMedia.volume($('globalVolume'), state, postAction);
    updateTopbar();
    const warning = $('chartWarning');
    const differences = state.derived?.chartDifferences;
    const key = JSON.stringify(differences);
    if (warning.dataset.key !== key) {
      warning.dataset.key = key;
      warning.hidden = !differences?.length;
      warning.innerHTML = StudioRecovery.chartWarning(differences);
    }
    renderProgramPane();
    renderDeck();
    renderOpenDrawer();
    if ($('modalScenes').open) renderScenesModal();

    for (const id of openDetails) {
      const el = $(id);
      if (el) el.open = true;
    }
    restoreDrafts(focus, formKey, position);
  }

  function receive(next) {
    if (state && next.revision === state.revision) {
      state.vote = next.vote;
      if (!$('deckSelection').hidden && currentMatch()?.isGrandFinal) window.voteDesk($('voteDesk'), state, 'control');
      if (!briefingPreview.active) {
        $('livePreviewFrame')?.contentWindow?.postMessage('refresh-program', location.origin);
      }
      return;
    }
    if (state && next.revision <= state.revision) return;
    const sceneChanged = Boolean(state && state.scene !== next.scene);
    const enteringProgramBriefing = state?.scene !== 'rules-briefing' && next.scene === 'rules-briefing';
    if (state && (state.eventId !== next.eventId || state.qualifier.drawnAt !== next.qualifier.drawnAt ||
        state.qualifier.seededTop8.length !== next.qualifier.seededTop8.length)) {
      drafts.clear();
      selectionSig = '';
    }
    updateClockOffset(next.serverNow);
    state = next;
    if (sceneChanged && !briefingPreview.active) deckOverride = null;
    if (enteringProgramBriefing && briefingPreview.active) {
      briefingPreview.active = false;
      $('livePreviewFrame')?.contentWindow?.postMessage({ type: 'briefing-preview-exit' }, location.origin);
    }
    renderAll();
    if (briefingPreview.active) {
      syncBriefingPreviewFrame();
    } else {
      $('livePreviewFrame')?.contentWindow?.postMessage('refresh-program', location.origin);
    }
  }

  function syncTopbarHeight() {
    const h = $('controlTopbar')?.getBoundingClientRect().height;
    if (h) document.documentElement.style.setProperty('--control-topbar-h', `${Math.ceil(h)}px`);
  }

  if (typeof ResizeObserver !== 'undefined' && $('controlTopbar')) {
    new ResizeObserver(syncTopbarHeight).observe($('controlTopbar'));
  }
  window.addEventListener('resize', syncTopbarHeight);
  syncTopbarHeight();

  document.querySelectorAll('[data-drawer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (openDrawer === btn.dataset.drawer) closeDrawer();
      else openDrawerPanel(btn.dataset.drawer);
    });
  });
  document.querySelectorAll('[data-close-drawer]').forEach((btn) => btn.addEventListener('click', closeDrawer));
  $('drawerBackdrop').addEventListener('click', closeDrawer);
  document.querySelectorAll('[data-setup-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setupSubTab = btn.dataset.setupTab;
      drawerSig = '';
      renderOpenDrawer();
    });
  });

  $('btnBreak').addEventListener('click', () => {
    if (confirm('Take Intermission to Program now? Active playback will stop.')) take({ scene:'intermission' });
  });

  $('btnAllScenes').addEventListener('click', () => {
    renderScenesModal();
    $('modalScenes').showModal();
  });
  $('btnCloseScenes').addEventListener('click', () => $('modalScenes').close());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openDrawer && !document.querySelector('dialog[open]')) {
      closeDrawer();
    }
  });

  const controlRoot = document.querySelector('.control-wrap');
  captureDraftsOnEvent(controlRoot);
  controlRoot.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.cue) take({ scene: button.dataset.cue });
  });

  $('livePreviewFrame')?.addEventListener('load', () => {
    if (briefingPreview.active) syncBriefingPreviewFrame();
  });

  window.addEventListener('message', (event) => {
    if (event.origin === location.origin && event.data?.type === 'media-error') {
      showToast('Unable to play media. Check the file and codec.', true);
    }
  });

  $('deckScores')?.addEventListener('change', (e) => {
    if (!state || !e.target.matches?.('[data-track]')) return;
    updateScoreNote();
  });

  bindSourceBuilder();
  const connection = $('connStatus');
  function syncConnection() {
    const offline = connection.classList.contains('offline');
    $('programPane').classList.toggle('is-disconnected', offline);
    $('connectionWarning').hidden = !offline;
    $('btnPrimaryNext').inert = offline;
  }
  new MutationObserver(syncConnection).observe(connection, { attributes:true, attributeFilter:['class'] });
  window.StudioStaff.connect('control', $('connStatus'), 'Connected', receive);
  setInterval(() => {
    updateWaitLabels();
    const cd = state?.broadcast.countdown;
    if (cd?.active && $('btnQuickCountdown')?.disabled && serverNow() >= cd.startedAt + cd.durationMs) {
      $('btnQuickCountdown').disabled = false;
      $('btnQuickClearCountdown').disabled = true;
    }
    if (state && $('primaryNextLabel').textContent === 'Playing P2 Preview' &&
        !(currentMatch()?.songSelection.p2PreviewUntil > serverNow())) renderProgramPane();
  }, 1000);
})();
