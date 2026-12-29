(function () {
  'use strict';

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const drafts = new Map();
  const difficulty = (song) => `${song.difficulty} ${song.level}${song.plus ? '+' : ''}`;

  function render(state, match, role = 'host') {
    if (!match?.players.every(Boolean)) return '<p>Awaiting both competitors.</p>';
    const sel = match.songSelection;
    const charts = state.library.filter((song) => song.eligible !== false);
    const drawn = sel.drawnPool || [];
    const candidates = sel.requiresRedraw ? [] : drawn.map((id) => charts.find((song) => song.id === id)).filter(Boolean);
    const bans = [sel.p1Ban, sel.p2Ban];
    const decided = sel.banDecided || bans.map((id, i) => Boolean(id || sel.p1Pick || sel.p2Pick));
    const available = candidates.filter(song => !bans.includes(song.id));
    const scored = (slot) => match.scores.some((row) => row[slot] != null) || match.judgements?.some((row) => row[slot] != null);
    const locked = match.status === 'completed' || Boolean(match.tiebreaks?.length);
    const field = (label, name, list, disabled, empty = 'Choose a chart') => `<label class="field">${label}
      <select name="${name}"${disabled ? ' disabled' : ''}${name === 'hostPick' ? ' id="hostPickSelect" required' : ''}>
        <option value="">${empty}</option>
        ${list.map((s) => `<option value="${esc(s.id)}"${s.id === sel[name] ? ' selected' : ''}>${esc(s.title)} · ${esc(difficulty(s))}</option>`).join('')}
      </select></label>`;
    const final = match.isGrandFinal;
    const manual = final && state.vote?.phase === 'Manual';
    const finishedPair = match.scores.every(row => row[0] != null && row[1] != null);
    const numbers = match.players.map(id => state.qualifier.players.find(p => p.id === id)?.checkInNo ?? '—');
    const picks = final ? [sel.audiencePick1, sel.audiencePick2] : [sel.p1Pick, sel.p2Pick];
    const step = !decided[0] ? 0 : !decided[1] ? 1 : !picks[0] ? 2 : !picks[1] ? 3 : 4;
    const lockedBans = picks.some(Boolean) || locked;
    const lockedHost = locked || scored(2) || (final ? !picks.every(Boolean) : Boolean(sel.hostPick && candidates.length));
    const cue = state.broadcast.mediaCue;
    const playing = cue?.matchId === match.id;
    const video = match.hasRevealVideo ?? state.broadcast.media?.reveals?.some(c => c.songId === sel.hostPick);
    const onAir = state.scene === (final ? 'grand-final-announcement' : 'song-selection') && state.tournament.currentMatchId === match.id;
    const readyToReveal = onAir && finishedPair && state.tournament.currentSongSlot === 2;
    const wait = !final && onAir && !playing && !locked && !sel.requiresRedraw && !sel.hostRevealed && sel.hostPick && picks.every(Boolean) && sel.p2PreviewUntil > state.serverNow
      ? sel.p2PreviewUntil - state.serverNow : 0;
    const allowed = state.derived?.finalHostOptions;
    const hostCharts = final && allowed ? charts.filter(s => allowed.includes(s.id) || s.id === sel.hostPick) : charts;
    const hostField = `<form data-host-song class="selection-row">
        ${field('Host track', 'hostPick', hostCharts, lockedHost)}
        <button type="submit" class="btn${sel.hostPick ? '' : ' primary'}"${lockedHost ? ' disabled' : ''}>Save privately</button>
        <button type="button" class="btn warn" data-reveal-host data-preview-wait="${wait}"${wait || !onAir || sel.requiresRedraw || locked || !sel.hostPick || !picks.every(Boolean) || sel.hostRevealed || (final && !readyToReveal) ? ' disabled' : ''}>
          ${playing ? 'Skip video' : sel.hostRevealed ? 'Revealed' : wait ? 'Playing P2 preview' : !final && onAir ? 'Start Host Choice' : video && onAir ? 'Reveal with video' : 'Reveal on air'}</button>
      </form>`;
    const voteLock = final && ['Open','Verifying','Ready','Confirmed'].includes(state.vote?.phase);
    const canDraw = !voteLock && !locked && ![0, 1, 2].some(scored) && (final || sel.hostPick);
    const override = !final && Boolean(decided.some(Boolean) || bans.some(Boolean) || picks.some(Boolean));
    const drawProfile = !final ? window.ArcaeaScoreRules?.getMatchDrawProfile?.(match.id) : null;
    let tier = drawProfile?.label;
    if (drawProfile && candidates.length === 8) {
      const counts = {'10':0,'10+':0,'11':0};
      try {
        for (const song of candidates) counts[window.ArcaeaScoreRules.difficultyBucket(song)]++;
        const keys = ['10','10+','11'];
        if (keys.some(k=>counts[k] !== drawProfile.quotas[k]))
          tier = 'Tier ' + drawProfile.tier + ' · Actual (fallback) · ' + keys.map(k=>k+' ×'+counts[k]).join(' · ');
      } catch { tier = 'Check chart levels'; }
    }
    return `<div class="selection-board" ${manual?'data-manual':''} data-reveal-start="${playing ? cue.startedAt : ''}" data-event="${esc(state.eventId)}">
      ${final ? '' : hostField}
      <div class="selection-draw"><div class="selection-draw-title"><strong>${final ? 'Grand Final' : 'Double elimination'} pool</strong>${drawProfile ? `<small class="selection-tier">${esc(tier)}</small>` : ''}</div>
        <div class="actions"><button type="button" class="btn${candidates.length ? '' : ' primary'}" data-draw-pool${canDraw && (!override || role==='control') ? '' : ' disabled'}>${override ? (role==='control' ? 'Force redraw' : 'Draw locked') : drawn.length ? 'Redraw' : 'Draw eight songs'}</button>
        ${sel.drawStartedAt && sel.drawStartedAt + 3800 > state.serverNow ? `<button class="btn" type="button" data-skip-draw="${sel.drawStartedAt + 3800 - state.serverNow}">Skip animation</button>` : ''}</div>
      </div>
      ${sel.requiresRedraw ? '<p role="alert">Invalid draw. Ask Control to redraw before play.</p>' : ''}
      ${candidates.length ? `<div class="selection-pool">
        ${candidates.map((song) => {
          const index = picks.indexOf(song.id);
          const status = [sel.p1Ban, sel.p2Ban].includes(song.id) ? 'Banned' : (index < 0 ? '' : `Track ${index + 1}`);
          return `<div class="selection-song" data-chart-id="${esc(song.id)}" data-diff="${esc(song.difficulty)}" data-status="${status}">
            <img alt="" src="${esc(song.art)}" width="42" height="42">
            <div><strong>${esc(song.title)}</strong><small>${esc(difficulty(song))} · ${esc(song.bpm)} BPM${status ? ` · <b>${status}</b>` : ''}</small></div>
          </div>`;
        }).join('')}
      </div>
      <form data-ban-pick${final && state.vote && state.vote.phase !== 'Manual' ? ' hidden' : ''}>
        <div class="selection-fields">
          ${manual ? `${field('Track 1', 'audiencePick1', candidates, locked || scored(0))}
            ${field('Track 2', 'audiencePick2', candidates, locked || scored(1))}` :
          final ? `${field('Audience pick 1', 'audiencePick1', candidates, locked || scored(0))}
            ${field('Audience pick 2', 'audiencePick2', candidates, locked || scored(1))}
            <label class="field">Audience decision<select name="audienceMethod" required${locked ? ' disabled' : ''}>
              <option value="">Choose method</option><option value="vote" disabled${sel.audienceMethod === 'vote' ? ' selected' : ''}>Vote</option>
              <option value="mc"${sel.audienceMethod === 'mc' ? ' selected' : ''}>MC decision</option></select></label>` : `
            ${field(`P1 Ban · #${esc(numbers[0])}`, 'p1Ban', candidates.filter(s => s.id !== bans[1]), lockedBans, 'Pass')}
            ${field(`P2 Ban · #${esc(numbers[1])}`, 'p2Ban', candidates.filter(s => s.id !== bans[0]), lockedBans || step < 1, 'Pass')}
            ${field(`P1 Pick · #${esc(numbers[0])}`, 'p1Pick', available.filter(s => s.id !== picks[1]), locked || scored(0) || step < 2)}
            ${field(`P2 Pick · #${esc(numbers[1])}`, 'p2Pick', available.filter(s => s.id !== picks[0]), locked || scored(1) || step < 3)}`}
        </div>
        <button type="submit" class="btn primary"${locked || (manual && finishedPair) ? ' disabled' : ''}>${manual ? 'Announce Track 1 & 2' : final ? 'Save audience picks' : ['Confirm P1 Ban', 'Confirm P2 Ban', 'Confirm P1 Pick', 'Confirm P2 Pick', 'Save changes'][step]}</button>
      </form>` : ''}
      ${!final && sel.hostPick && !sel.hostRevealed ? (playing
        ? '<p>Host Choice in progress. Skipping the PV keeps the return transition.</p>'
        : !onAir && step >= 2
          ? '<p>P2 Pick saves privately. Put this match on Song Selection, then click Reveal.</p>'
        : !picks.every(Boolean) && step >= 2
          ? '<p>After the P2 preview, press Start Host Choice to begin the reveal.</p>'
          : picks.every(Boolean)
            ? `<p>After the P2 preview, press Start Host Choice. ${video ? 'Reveal video ready.' : 'Using the placeholder PV.'}</p>`
            : '') : ''}
      ${final && picks.every(Boolean) && !sel.hostRevealed ? `<p>${!finishedPair ? 'Track 3 stays hidden until both players finish Tracks 1 and 2.' :
        !readyToReveal ? 'Control: show the Track 3 announcement after the two-track totals.' : 'Confirm both players are back in the Spectator Room before revealing Track 3.'}</p>` : ''}
      ${final ? hostField : ''}
    </div>`;
  }

  function bind(root, match, post) {
    const board = root.querySelector('.selection-board');
    if (!board) return;
    const sel = match.songSelection;
    const manual = board.hasAttribute('data-manual');
    const key = JSON.stringify([board.dataset.event, match.id, match.players]);
    const baseline = JSON.stringify(sel);
    const draft = drafts.get(key);
    if (draft?.baseline !== baseline) drafts.delete(key);
    board.querySelector('[data-draw-pool]').addEventListener('click', () => {
      if (!match.isGrandFinal && (sel.banDecided?.some(Boolean) || sel.p1Ban || sel.p2Ban || sel.p1Pick || sel.p2Pick)) {
        const reason = window.prompt('Clear all bans and picks and redraw? Enter the referee’s reason for the audit log.');
        if (reason?.trim()) post('force-redraw-match-pool', {matchId:match.id, reason});
        return;
      }
      if (sel.drawnPool?.length && !window.confirm('Redraw eight songs and clear the existing bans and picks?')) return;
      post('draw-match-pool', { matchId: match.id });
    });
    const skip = board.querySelector('[data-skip-draw]');
    if (skip) {
      skip.onclick = () => post('skip-song-draw', { matchId: match.id });
      setTimeout(() => skip.remove(), Number(skip.dataset.skipDraw));
    }
    for (const form of board.querySelectorAll('form')) {
      const section = form.hasAttribute('data-ban-pick') ? 'choices' : 'host';
      for (const [name, value] of Object.entries(drafts.get(key)?.[section] || {})) {
        const field = form.elements[name];
        if (field && !field.disabled && [...field.options].some((opt) => opt.value === value)) field.value = value;
      }
      form.addEventListener('change', () => {
        drafts.set(key, { ...drafts.get(key), baseline, [section]: Object.fromEntries(new FormData(form)) });
      });
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const input = Object.fromEntries(Array.from(new FormData(form), ([name, value]) => [name, value || null]));
        if (manual && section === 'choices') {
          const tracks = ['audiencePick1','audiencePick2'].map(name => form.elements[name]);
          if (!tracks.every(el => el.value) || tracks[0].value === tracks[1].value) {
            const el = tracks.find(el => !el.disabled && !el.value) || tracks.find(el => !el.disabled);
            if (el) {
              el.setCustomValidity('Choose two different songs.');
              el.reportValidity();
              el.setCustomValidity('');
            }
            return;
          }
          const list = tracks.map((el,i) => `Track ${i+1} · ${el.selectedOptions[0].textContent}`).join('\n');
          if (!window.confirm('Announce these two tracks together?\n\n'+list)) return;
          input.audienceMethod = 'mc';
        }
        if (section === 'choices' && !match.isGrandFinal) {
          for (const [key, value] of Object.entries(input)) {
            if (key.endsWith('Pick') && !value) {
              const field = form.elements[key];
              field.required = true;
              field.reportValidity();
              return;
            }
            const decided = sel.banDecided?.[key === 'p1Ban' ? 0 : 1];
            if (value === sel[key] && (value || decided)) delete input[key];
          }
        }
        const current = drafts.get(key);
        if (await post('ban-pick-action', { ...input, matchId: match.id }) && current && drafts.get(key) === current) delete current[section];
      });
    }
    const reveal = board.querySelector('[data-reveal-host]');
    if (Number(reveal.dataset.previewWait) > 0) {
      setTimeout(() => {
        if (!reveal.isConnected) return;
        reveal.textContent = 'Start Host Choice';
        reveal.disabled = false;
      }, Number(reveal.dataset.previewWait));
    }
    reveal.addEventListener('click', () => {
      const cue = board.dataset.revealStart;
      if (cue) {
        post('skip-reveal-video', { matchId: match.id, startedAt: Number(cue) });
        return;
      }
      if (board.querySelector('#hostPickSelect').value !== sel.hostPick) {
        board.querySelector('#hostPickSelect').setCustomValidity('Save the host track before revealing it.');
        board.querySelector('#hostPickSelect').reportValidity();
        board.querySelector('#hostPickSelect').setCustomValidity('');
        return;
      }
      if (!match.isGrandFinal || window.confirm('Are both players back in the Spectator Room? Reveal Track 3 on air now?')) {
        post('ban-pick-action', { matchId: match.id, revealHostPick: true });
      }
    });
  }

  window.StudioSongSelection = { render, bind };
})();
