(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  const root = document.getElementById('hostRoot');
  const rounds = { stage1: 'Stage 1', revival: 'Revival', groupA: 'Group A', groupB: 'Group B' };
  let state;

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function notice(text, error = false) {
    const el = document.getElementById('hostNotice');
    el.textContent = text;
    el.classList.toggle('error', error);
    clearTimeout(notice.timer);
    notice.timer = setTimeout(() => { el.textContent = ''; }, 4500);
  }

  async function post(type, payload) {
    try {
      const next = await window.StudioStaff.post('host', type, { ...payload, expectedRevision: state.revision });
      receive(next);
      let message = 'Selection saved.';
      if (type === 'draw-match-pool') message = 'Eight songs drawn.';
      if (payload.revealHostPick || type === 'skip-reveal-video') {
        message = next.broadcast.mediaCue?.matchId === payload.matchId ? 'Reveal video playing.' : 'Host track revealed.';
      }
      notice(message);
      return next;
    } catch (error) {
      notice(error.message, true);
      return null;
    }
  }

  function playerLine(player, score) {
    return `<div class="host-player">
      <small>${player ? '#' + esc(player.checkInNo) : '—'}${player ? ` · PTT ${Number(player.ptt).toFixed(2)}` : ''}</small>
      <strong>${esc(player?.name || 'TBD')}</strong>
      <span>${player ? R.formatScore(score) : '—'}</span>
    </div>`;
  }

  function matchSummary(match) {
    const players = match.players.map((id) => state.qualifier.players.find((p) => p.id === id));
    const result = state.derived.matchEvaluations[match.id];
    const sel = match.songSelection;
    return `<section class="studio-card">
      <h2>${esc(match.title)}</h2>
      <div class="host-versus">
        ${playerLine(players[0], result.p1Total)}
        <span>VS</span>
        ${playerLine(players[1], result.p2Total)}
      </div>
      ${match.songs.map((id, slot) => {
        const chart = state.library.find((item) => item.id === id);
        const source = slot === 2 ? 'Host' : match.isGrandFinal ? 'Audience ' + (slot + 1) : '#' + (players[slot]?.checkInNo ?? '—');
        return `<div class="host-track${slot === state.tournament.currentSongSlot ? ' current' : ''}">
          <div><small>${slot + 1} · ${esc(source)}${slot === 2 && chart ? ` · <b>${sel.hostRevealed ? 'Revealed' : 'Private'}</b>` : ''}</small>
            <strong>${esc(chart?.title || 'Pending')}</strong>
            ${chart ? `<small>${esc(chart.difficulty)} ${esc(chart.level)}${chart.plus ? '+' : ''}${chart.constant == null ? '' : ' · CC ' + Number(chart.constant).toFixed(1)}
            · ${esc(chart.bpm)} BPM · ${esc(chart.totalNotes)} notes</small>` : ''}
          </div>
          <div class="host-score">${R.formatScore(match.scores[0][slot])}<br>${R.formatScore(match.scores[1][slot])}</div>
        </div>`;
      }).join('')}
    </section>`;
  }

  function qualifierSummary(round, group) {
    const rank = state.derived.qualifierRankings[round];
    return `<section class="studio-card">
      <h2>Qualifiers · ${rounds[round]}</h2>
      <div class="host-roster">${(group?.players || []).map((p) =>
        `<div><small>#${esc(p.checkInNo)}</small> <strong>${esc(p.name)}</strong></div>`).join('') || 'Waiting for the roster.'}</div>
      ${rank.rows.length ? `<div class="table-wrap">
        <table class="studio-table">
          <thead><tr><th>Rank</th><th>Player</th><th>Played</th><th>Total</th></tr></thead>
          <tbody>${rank.rows.slice(0, 8).map((row) => `
            <tr><td>${esc(row.rank)}</td><td>#${esc(row.checkInNo)} ${esc(row.name)}${row.dq ? ' · DQ' : ''}</td>
            <td>${esc(row.songsPlayed)}/3</td><td>${R.formatScore(row.total)}</td></tr>`).join('')}</tbody>
        </table>
      </div><p class="host-cutoff">${rank.hasCutoffTie ? 'Tie at the cutoff' : 'Top four advance'}</p>` : ''}
    </section>`;
  }

  let pending = false;

  function renderBriefing() {
    const data = window.RulesBriefingData;
    const { stepId, plan } = state.broadcast.briefing;
    const activePlan = state.derived.briefingLockedPlan || plan;
    const step = data.getStep(stepId);
    const page = data.getStepIndex(stepId, activePlan) + 1;
    const previous = data.getPreviousStep(stepId, activePlan);
    const next = data.getNextStep(stepId, activePlan);
    const hint = next ? '' : activePlan ? 'End of briefing. The director starts Qualifiers.'
      : 'Waiting for the director to confirm Plan A or B.';
    root.innerHTML = `<section class="host-briefing">
      <div class="host-page"><strong>${esc(data.getChapter(stepId).label)}</strong>
        <span>Page ${page}${activePlan ? ' / ' + data.getStepSequence(activePlan).length : ''}</span></div>
      <div aria-live="polite" aria-atomic="true">
        <h2>${esc(step.prompt)}</h2>
        <p>${esc(step.mcCue)}</p>
      </div>
      <div class="host-turn">
        ${hint ? `<small>${hint}</small>` : ''}
        <button type="button" data-turn="prev"${!previous || pending ? ' disabled' : ''}>← Previous</button>
        <button type="button" data-turn="next"${!next || pending ? ' disabled' : ''}>Next →</button>
      </div>
    </section>`;
  }

  root.addEventListener('click', async event => {
    const button = event.target.closest('button[data-turn]');
    if (!button || button.disabled || pending || state.scene !== 'rules-briefing') return;
    pending = true;
    root.querySelectorAll('[data-turn]').forEach(el => { el.disabled = true; });
    try {
      receive(await window.StudioStaff.post('host', 'briefing-action', {
        action: button.dataset.turn, fromStepId: state.broadcast.briefing.stepId, expectedRevision: state.revision,
      }));
    } catch (error) {
      notice(error.message, true);
    } finally {
      pending = false;
      if (state.scene === 'rules-briefing') renderBriefing();
    }
  });

  function receive(next) {
    if ((next.vote || state?.vote) && (!state || next.revision >= state.revision)) window.voteDesk(document.getElementById('voteDesk'),next,'host');
    if (state && state.revision >= next.revision) return;
    state = next;
    const briefing = state.scene === 'rules-briefing' && !!state.broadcast.briefing;
    document.body.classList.toggle('show-briefing', briefing);
    if (briefing) return renderBriefing();
    const { qualifier: q, derived, tournament, event } = state;
    const match = tournament.matches.find((m) => m.id === tournament.currentMatchId) || tournament.matches[0];
    const round = derived.activeRound;
    const group = derived.linkPlayGroups[q.currentGroupIndex];
    const qualifier = state.stage === 'qualifier';
    const selectionActive = match.called && match.status !== 'completed';
    const active = qualifier ? `Plan ${derived.plan === 'plan-b' ? 'B' : 'A'} · ${rounds[round]} · ${group?.label || 'LinkPlay'}` : match.title;
    const cue = state.scene.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    const selection = `<section class="studio-card" id="hostSelection">
      <h2>Song selection</h2>
      ${selectionActive ? window.StudioSongSelection.render(state, match) : '<p>Waiting for main control to call a match.</p>'}
    </section>`;
    const summary = qualifierSummary(round, group);
    const contest = matchSummary(match);
    const prizes = `<section class="studio-card">
      <h2>Prizes</h2>
      ${(event.prizes || []).map((prize) => `<div class="host-prize"><strong>${esc(prize.place)}</strong>
        <div><small>${esc(prize.label)}</small>${esc(prize.prize)}</div></div>`).join('')}
      <p>${esc(event.venue)}<br>${esc(event.pic)}</p>
    </section>`;

    // Keep open selectors intact during unrelated updates (volume, scores, etc.).
    const old = root.querySelector('#hostSelection');
    const signature = JSON.stringify([state.eventId, state.vote?.phase, match.id, match.players, selectionActive, match.songSelection,
      match.scores, match.tiebreaks.length, state.library, state.scene, tournament.currentSongSlot, match.hasRevealVideo,
      state.broadcast.mediaCue?.matchId, state.broadcast.mediaCue?.startedAt]);
    const preserve = old && old.selectionSignature === signature;
    const markup = `<div class="host-cue"><strong>${esc(cue)}</strong><span>${esc(active)}</span></div>
      <div class="host-col">${qualifier ? summary : selection}${qualifier ? selection : ''}</div>
      <div class="host-col">${qualifier && !selectionActive ? '' : contest}${qualifier ? '' : summary}${prizes}</div>`;
    if (preserve && old.parentElement.dataset.stage === state.stage) {
      const nextView = document.createElement('template');
      nextView.innerHTML = markup;
      root.querySelector('.host-cue').replaceWith(nextView.content.querySelector('.host-cue'));
      root.lastElementChild.replaceWith(nextView.content.lastElementChild);
      if (qualifier) old.previousElementSibling.replaceWith(nextView.content.querySelector('.studio-card'));
    } else {
      root.innerHTML = markup;
      const panel = root.querySelector('#hostSelection');
      panel.parentElement.dataset.stage = state.stage;
      panel.selectionSignature = signature;
      if (selectionActive) window.StudioSongSelection.bind(panel, match, post);
    }
  }

  window.StudioStaff.connect('host', document.getElementById('hostConn'), 'Connected', receive);
})();
