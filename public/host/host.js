(function () {
  'use strict';

  const matchLevel = window.ArcaeaMatchLevel;
  const R = window.ArcaeaScoreRules;
  const root = document.getElementById('hostRoot');
  const rounds = { stage1: 'Stage 1', revival: 'Revival', groupA: 'Group A', groupB: 'Group B' };
  let state;
  let screenKey;
  const songById = id => state.library.find(song => song.id === id);
  const playerById = id => state.qualifier.players.find(player => player.id === id);
  const scoreText = score => score == null ? '—' : R.formatScore(score);

  function jacket(song) {
    return song?.art ? `<img class="host-art" src="${esc(song.art)}" alt="">` : '';
  }

  function trackCard(id, label) {
    const song = songById(id);
    return song ? `<div class="host-feature">${jacket(song)}<div><small>${esc(label)}</small>
      <strong>${esc(song.title)}</strong><span>${matchLevel(song)} · ${esc(song.bpm)} BPM</span></div></div>` : '';
  }

  function fold(label, body, key) {
    return `<details class="host-fold" data-fold="${key}"><summary>${esc(label)}</summary>${body}</details>`;
  }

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

  let saving = false;
  async function post(type, payload) {
    if (saving) return null;
    saving = true;
    try {
      const next = await window.StudioStaff.post('host', type, { ...payload, expectedRevision: state.revision });
      receive(next);
      let message = 'Selection saved.';
      if (type === 'draw-match-pool') message = 'Eight songs drawn.';
      if (payload.revealHostPick || type === 'skip-reveal-video') {
        message = next.broadcast.mediaCue?.matchId === payload.matchId ? 'Reveal video playing.' : 'Host track revealed.';
      }
      if (root.querySelector('.picker-step')) notice('');
      else notice(message);
      return next;
    } catch (error) {
      notice(error.message, true);
      return null;
    } finally {
      saving = false;
    }
  }

  function playerLine(player, score) {
    return `<div class="host-player">
      <small>${player ? '#' + esc(player.checkInNo) : '—'}</small>
      <strong>${esc(player?.name || 'TBD')}</strong>
      <span>${score == null ? '' : R.formatScore(score)}</span>
    </div>`;
  }

  function matchSummary(match, call = false, drawing = false) {
    const players = (call ? state.broadcast.matchCall.players : match.players).map(playerById);
    const result = state.derived.matchEvaluations[match.id];
    const sel = match.songSelection;
    return `<section class="studio-card">
      <h2>${esc(match.title)}</h2>
      <div class="host-versus">
        ${playerLine(players[0], call || drawing ? null : result.p1Total)}
        <span>VS</span>
        ${playerLine(players[1], call || drawing ? null : result.p2Total)}
      </div>
      ${drawing ? '' : call ? '<p class="call-prompt">Please proceed to Song Selection</p>' : match.songs.map((id, slot) => {
        const chart = state.library.find((item) => item.id === id);
        const source = slot === 2 ? 'Host' : match.isGrandFinal ? 'Audience ' + (slot + 1) : '#' + (players[slot]?.checkInNo ?? '—');
        return `<div class="host-track${slot === state.tournament.currentSongSlot ? ' current' : ''}">
          ${jacket(chart)}<div><small>${slot + 1} · ${esc(source)}${slot === 2 && chart ? ` · <b>${sel.hostRevealed ? 'Revealed' : 'Private'}</b>` : ''}</small>
            <strong>${esc(chart?.title || 'Pending')}</strong>
            ${chart ? `<small>${matchLevel(chart)}${chart.constant == null ? '' : ' · CC ' + Number(chart.constant).toFixed(1)}
            · ${esc(chart.bpm)} BPM · ${esc(chart.totalNotes)} notes</small>` : ''}
          </div>
          <div class="host-score">${scoreText(match.scores[0][slot])}<br>${scoreText(match.scores[1][slot])}</div>
        </div>`;
      }).join('')}
    </section>`;
  }

  function batch(round, group, tie) {
    const q = state.qualifier;
    const slot = q.currentSongSlot;
    const songs = ['revival','groupB'].includes(round) ? q.stage2Songs : q.stage1Songs;
    const results = tie && ['qualifier-result','song-result'].includes(state.scene);
    const players = tie ? (results ? tie.ids : tie.groups[tie.index]).map(playerById) : group?.players || [];
    return `<section class="studio-card">
      ${trackCard(tie ? tie.songId : songs[slot], tie ? 'Tiebreak ' + tie.number : 'Track ' + (slot+1) + ' / 3')}
      <h2>${tie ? 'Tied players' : esc(group?.label || 'Players')}</h2>
      <div class="host-roster">${players.map(p => `<div><small>#${esc(p.checkInNo)}</small>
        <strong>${esc(p.name)}</strong><span>${p.dq ? 'DQ' : scoreText(tie ? tie.scores[tie.ids.indexOf(p.id)] : p.scores?.[round]?.[slot])}</span></div>`).join('') || 'Waiting for the roster.'}</div>
    </section>`;
  }

  function qualifierSummary(round) {
    const rank = state.derived.qualifierRankings[round];
    return `<section class="studio-card">
      <h2>Qualifiers · ${rounds[round]}</h2>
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
      ${activePlan ? `<progress max="${data.getStepSequence(activePlan).length}" value="${page}"></progress>` : ''}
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
    if (briefing) {
      screenKey = null;
      return renderBriefing();
    }
    const { qualifier: q, derived, tournament, event } = state;
    const match = tournament.matches.find((m) => m.id === tournament.currentMatchId) || tournament.matches[0];
    const round = derived.activeRound;
    const group = derived.linkPlayGroups[q.currentGroupIndex];
    const qualifier = state.stage === 'qualifier';
    const call = state.scene === 'match-call' && state.broadcast.matchCall;
    const announced = call && tournament.matches.find(m => m.id === call.id);
    const tie = derived.tie?.onAir ? derived.tie : null;
    const called = match.called && match.status !== 'completed' && !qualifier && !tie;
    const voting = called && match.isGrandFinal && state.vote && !['Manual','Confirmed'].includes(state.vote.phase);
    const selectNow = called && !call && (!voting || !match.songSelection.drawnPool.length) &&
      ['song-selection','grand-final-announcement','song-vote'].includes(state.scene);
    const drawing = selectNow && !match.isGrandFinal && !match.songSelection.drawnPool.length;
    const selection = called ? `<section id="hostSelection">
      ${window.StudioSongSelection.render(state, match)}</section>` : '';
    const cue = ({'match-call':'Next Match','song-result':'Track Result','double-elimination-waiting':'Match Ready',
      'qualifier-waiting':'Batch Ready','qualifier-result':'Track Result','grand-final-announcement':'Grand Final',
      'song-vote': state.vote?.phase === 'Manual' ? 'Audience Picks' : 'Song Vote'})[state.scene] ||
      state.scene.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
    const active = tie ? 'Tiebreak ' + tie.number : qualifier ? `Plan ${derived.plan === 'plan-b' ? 'B' : 'A'} · ${rounds[round]}` : (announced || match).title;
    const ranking = qualifierSummary(round);
    const contest = qualifier || tie ? batch(round, group, tie) : matchSummary(announced || match, !!announced);
    const standings = state.scene === 'qualifier-standings' && !tie;
    const prizes = `<section class="studio-card">${(event.prizes || []).map(prize =>
      `<div class="host-prize"><strong>${esc(prize.place)}</strong>
        <div><small>${esc(prize.label)}</small>${esc(prize.prize)}</div></div>`).join('')}</section>`;
    const key = JSON.stringify([state.eventId, state.scene, match.id, call?.id, state.vote?.phase, round, q.currentGroupIndex]);
    const main = selectNow ? (drawing ? matchSummary(match, false, true) : '') + selection : standings ? ranking : voting ? '' : contest;
    const references = [
      (selectNow && !drawing) || voting ? fold('Match details', contest, 'match') : '',
      called && !selectNow && !voting && (!call || call.id === match.id) ? fold('Song selection', selection, 'selection') : '',
      !standings ? fold('Qualifier standings', ranking, 'ranking') : '',
      fold('Prizes', prizes, 'prizes')
    ].join('');
    const signature = JSON.stringify([key, called, match.players.map(playerById).map(p => [p?.name,p?.checkInNo]), match.songSelection, match.scores, match.tiebreaks.length,
      state.library, derived.finalHostOptions, tournament.currentSongSlot, match.hasRevealVideo, state.broadcast.mediaCue?.startedAt, selectNow]);
    const old = root.querySelector('#hostSelection');
    const markup = `<div class="host-cue"${voting || (called && match.isGrandFinal && state.vote && selectNow) ? ' hidden' : ''}><strong>${esc(cue)}</strong><span>${esc(active)}</span></div>
      <div class="host-task">${main}</div><div class="host-reference">${references}</div>`;
    // Preserve open selectors, pending choices and preview timers on unrelated SSE updates.
    const keep = old && old.selectionSignature === signature;
    const open = key === screenKey ? [...root.querySelectorAll('details[open][data-fold]')].map(d => d.dataset.fold) : [];
    if (keep) {
      const template = document.createElement('template');
      template.innerHTML = markup;
      // Don't detach a live native selector when the main board is unchanged.
      if (selectNow) {
        root.querySelector('.host-reference').replaceWith(template.content.querySelector('.host-reference'));
      } else {
        template.content.querySelector('#hostSelection').replaceWith(old);
        root.replaceChildren(template.content);
      }
    } else {
      root.innerHTML = markup;
      const panel = root.querySelector('#hostSelection');
      if (called && panel) {
        panel.selectionSignature = signature;
        window.StudioSongSelection.bind(panel, match, post);
        if (selectNow && panel.querySelector('.selection-board')) window.HostPicker.mount(panel, match, state);
      }
    }
    for (const name of open) {
      const el = root.querySelector(`[data-fold="${name}"]`);
      if (el) el.open = true;
    }
    if (key !== screenKey) window.scrollTo(0,0);
    screenKey = key;
  }

  window.StudioStaff.connect('host', document.getElementById('hostConn'), 'Connected', receive);
})();
