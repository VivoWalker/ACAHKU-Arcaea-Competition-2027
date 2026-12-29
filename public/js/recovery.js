(function () {
  'use strict';

  const endpoint = '/api/recovery';
  const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const actions = {
    readiness: 'Readiness', incident: 'Record incident', replay: 'Authorise replay',
    'chart-wait': 'Start chart wait · 10 min', 'chart-ready': 'Resolve chart wait',
    'start-absence-wait': 'Start absence wait · 10 min', 'mark-player-present': 'Mark present',
    'set-player-dq': 'Disqualify', reopen: 'Reopen result', 'reset-match': 'Reset current match', restore: 'Restore backup',
  };
  const checks = { device: 'Device', globalVersion: 'Global version', headphones: 'Headphones', charts: 'Charts', streamConsent: 'Stream consent' };
  const checkbox = (name, label) => `<label><input type="checkbox" name="${name}"> ${label}</label>`;
  const reasonField = '<label class="field">Reason or ruling<input name="reason" required maxlength="500" autocomplete="off"></label>';
  const date = (at) => esc(new Date(at).toLocaleString());
  const bound = new WeakSet();

  function backups() {
    return `<h2>Backups</h2>
      <div class="btn-group"><a class="btn" href="${endpoint}?download=current" download>Export state backup</a>
        <button type="button" class="btn" data-load-list>Refresh backups</button></div>
      <p>Private backups include unrevealed picks. Keep local media files with the data directory.</p>
      <form class="inline-form" data-snapshot>
        <label class="field">Automatic backups<select name="backup" required></select></label>
        <a class="btn" data-download hidden download>Download</a>
        <button class="btn" disabled>Preview backup</button>
      </form>
      <form class="inline-form" data-import>
        <label class="field">Import JSON<input name="file" type="file" required accept=".json,application/json"></label>
        <button class="btn">Preview import</button>
      </form>`;
  }

  function referee(state) {
    const { qualifier: q, tournament: t, derived } = state;
    const match = t.matches.find((m) => m.id === t.currentMatchId);
    const confirmed = t.matches.filter((m) => m.status === 'completed');
    const active = q.seededTop8.length ? match.players : derived.linkPlayGroups[q.currentGroupIndex]?.players.map((p) => p.id) || [];
    const players = [...q.players].sort((a, b) => Number(active.includes(b.id)) - Number(active.includes(a.id)));
    const log = state.refereeLog || [];
    const tb = q.seededTop8.length ? match.tiebreaks.at(-1) : q.tiebreaks.findLast((t) => t.round === derived.activeRound);
    return `<h2>Referee tools</h2>
      ${players.length ? `<form data-referee-form>
        <div class="inline-form"><label class="field">Competitor<select name="playerId" required>
          ${players.map((p) => `<option value="${esc(p.id)}">#${esc(p.checkInNo)} · ${esc(p.name)}${p.dq ? ' · DQ' : ''}</option>`).join('')}
        </select></label>
        <label class="field">Decision<select name="action">${Object.entries(actions).slice(0, 8).map(([id, label]) =>
          `<option value="${id}">${label}</option>`).join('')}</select></label></div>
        <p data-wait-info></p>
        <div data-readiness class="btn-group">${Object.entries(checks).map(([id, text]) => checkbox(id, text)).join('')}</div>
        <div data-replay hidden>
          <p>${q.seededTop8.length ? `${esc(match.id)} · Both competitors` : esc(derived.activeRound)} · Replay clears the affected scores and invalidates dependent tiebreaks. One replay per chart.</p>
          <div class="inline-form"><label class="field">Track<select name="slot">
            <option value="0">Track 1</option><option value="1">Track 2</option><option value="2">Track 3</option>
            ${tb && !tb.confirmed ? '<option value="extra">Current tiebreak only</option>' : ''}
          </select></label>
          <label class="field">Incident<select name="issue"><option value="game-error">Game error</option><option value="lost-screen">Lost score screen</option></select></label></div>
          <div data-evidence class="btn-group" hidden>${checkbox('videoChecked', 'Video reviewed')}${checkbox('unintentional', 'Accidental exit')}${checkbox('agreed', 'All players agreed')}</div>
        </div>
        <div class="inline-form">${reasonField}<button class="btn primary">Save checks</button></div>
      </form>` : '<p>Register competitors in Qualifiers first.</p>'}
      <h3>Result correction</h3>
      <form class="inline-form" data-correction>
        <label class="field">Confirmed result<select name="matchId" ${!confirmed.length ? 'disabled' : ''}>
          ${confirmed.map((m) => `<option value="${esc(m.id)}">${esc(m.id)} · ${m.players.map((id) => esc(players.find((p) => p.id === id)?.name || '—')).join(' / ')}</option>`).join('') || '<option>No confirmed matches</option>'}
        </select></label>
        <button class="btn" value="reopen" ${!confirmed.length ? 'disabled' : ''}>Preview correction</button>
        <button class="btn" value="reset-match" ${match.status === 'completed' || !match.players.every(Boolean) ? 'disabled' : ''}>Preview reset · ${esc(match.id)}</button>
      </form>
      <details><summary>Private decision log (${log.length})</summary>
        ${log.slice().reverse().map((e) => `<p>${date(e.at)} · <strong>${esc(actions[e.action] || e.action)}</strong> · ${esc(e.context)} · ${esc(e.reason)}</p>`).join('')}
      </details>`;
  }

  function render(state, section) {
    return `<section class="studio-card" data-recovery="${section}" data-revision="${state.revision}">
      ${section === 'backups' ? backups() : referee(state)}
      <div data-review></div><p role="status" hidden></p>
    </section>`;
  }

  function chartWarning(charts, restoring = false) {
    if (!charts?.length) return '';
    const labels = { totalNotes:'Notes', hostMatchId:'Host match', plus:'Plus', constant:'Constant',
      level:'Level', difficulty:'Difficulty', title:'Title', pool:'Pool', eligible:'Eligible' };
    const cell = v => `<td>${v == null ? '—' : esc(v)}</td>`;
    return `<details class="badge-warn" ${restoring ? 'open' : ''}>
      <summary>Chart differences · ${charts.length} entries</summary>
      <p>${restoring ? 'Restoring keeps the backup charts and recorded scores.' : 'The live library differs from the event preset.'}
        Verify difficulties and note counts before scoring. A dash means missing data.</p>
      <div class="table-wrap" style="max-height:260px;overflow:auto"><table class="studio-table">
        <thead><tr><th>Chart</th><th>Field</th><th>Preset</th><th>Live</th>${restoring ? '<th>Backup</th>' : ''}</tr></thead>
        <tbody>${charts.map(c => c.fields.map(({field, values}) =>
          `<tr><td>${esc(c.id)} · ${esc(c.title)}</td><td>${esc(labels[field])}</td>${values.map(cell).join('')}</tr>`
        ).join('')).join('')}</tbody>
      </table></div>
    </details>`;
  }

  function comparison(review) {
    const scores = (s) => `${s.recorded} recorded · ${s.extra} tiebreak scores · ${s.confirmed} confirmed tiebreaks`;
    return `<div class="table-wrap"><table class="studio-table">
      <thead><tr><th>Version</th><th>Event</th><th>Players</th><th>Qualifiers</th><th>Bracket</th><th>Confirmed matches</th></tr></thead>
      <tbody>${[review.before, review.after].map((s, index) => `<tr><td>${index ? 'Proposed' : 'Current'}</td>
        <td>${esc(s.title)} · ${esc(s.scene)}</td><td>${s.players}</td>
        <td>${scores(s.qualifiers)}</td><td>${scores(s.bracket)}</td><td>${s.completed}</td></tr>`).join('')}</tbody>
    </table></div>`;
  }

  async function request(command) {
    const response = await fetch(endpoint, command ? {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(command),
    } : { cache: 'no-store' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    return result;
  }

  function bindSection(root, toast, state) {
    const getRevision = () => Number(root.dataset.revision);
    const reviewArea = root.querySelector('[data-review]');
    const status = root.querySelector('[role="status"]');
    function run(fn) {
      return async (event) => {
        event?.preventDefault();
        status.hidden = true;
        const button = event?.submitter;
        if (button) button.disabled = true;
        try {
          await fn(event);
        } catch (error) {
          status.textContent = error.message;
          status.hidden = false;
          toast(error.message, true);
        } finally {
          if (button) button.disabled = false;
        }
      };
    }
    async function preview(command) {
      reviewArea.replaceChildren();
      command.revision = getRevision();
      const review = await request(command);
      const { action } = command;
      const warning = {
        restore: 'This replaces the live tournament. Check the event and OBS sources before resuming.',
        reopen: 'Keep this match’s base songs and scores. Withdraw its decision and tiebreaks, and clear all dependent matches.',
        'reset-match': 'Clear all selections, scores and tiebreaks for this match only.',
      }[action];
      reviewArea.innerHTML = `<h3>${actions[action]} · ${esc(command.id || 'Local file')}</h3>
        <p>${warning}</p>${comparison(review)}${chartWarning(review.charts, true)}
        ${(review.impact || []).map((m) => `<p>${esc(m.id)} · ${esc(m.status)} · ${m.candidates} candidates · ${m.songs} songs · ${m.scores} scores · ${m.ties} tiebreaks</p>`).join('')}
        <form class="inline-form">${reasonField}<label><input type="checkbox" required> I reviewed these changes</label>
        ${review.charts?.length ? '<label><input type="checkbox" name="reviewedCharts" required> I checked the chart differences and will keep the backup charts</label>' : ''}
        <button class="btn danger">${actions[action]}</button><button type="button" class="btn">Cancel</button></form>`;
      reviewArea.querySelector('[type="button"]').onclick = () => reviewArea.replaceChildren();
      reviewArea.querySelector('form').onsubmit = run(async (event) => {
        await request({ ...command, digest: review.digest, confirm: true, reviewedCharts: event.target.elements.reviewedCharts?.checked, reason: event.target.elements.reason.value });
        reviewArea.replaceChildren();
        toast('Change saved. Verify the live preview.');
      });
      reviewArea.querySelector('input').focus();
    }
    const snapshot = root.querySelector('[data-snapshot]');
    if (snapshot) {
      const select = snapshot.elements.backup;
      const download = root.querySelector('[data-download]');
      select.onchange = () => {
        reviewArea.replaceChildren();
        download.hidden = !select.value;
        download.href = endpoint + '?download=' + encodeURIComponent(select.value);
        snapshot.querySelector('button').disabled = !select.value;
      };
      const load = run(async () => {
        const { backups } = await request();
        select.replaceChildren(...backups.map((item) => new Option(`#${item.revision} · ${new Date(item.at).toLocaleString()}`, item.id)));
        if (!backups.length) select.add(new Option('No automatic backups yet', ''));
        select.onchange();
      });
      root.querySelector('[data-load-list]').onclick = load;
      snapshot.onsubmit = run(() => preview({ action: 'restore', id: select.value }));
      const upload = root.querySelector('[data-import]');
      upload.onchange = () => reviewArea.replaceChildren();
      upload.onsubmit = run(async () => {
        const file = upload.elements.file.files[0];
        if (file.size > 1024 * 1024) throw new Error('Choose a JSON backup under 1 MB.');
        await preview({ action: 'restore', state: JSON.parse(await file.text()) });
      });
      load();
      return;
    }

    const correction = root.querySelector('[data-correction]');
    correction.onchange = () => reviewArea.replaceChildren();
    correction.onsubmit = run((event) => {
      const action = event.submitter.value;
      return preview({ action, id: action === 'reopen' ? correction.elements.matchId.value : state.tournament.currentMatchId });
    });
    const form = root.querySelector('[data-referee-form]');
    if (!form) return;
    const fields = form.elements;
    function showFields() {
      const action = fields.action.value;
      const ready = action === 'readiness';
      const evidence = action === 'replay' && fields.issue.value === 'lost-screen';
      form.querySelector('[data-readiness]').hidden = !ready;
      form.querySelector('[data-replay]').hidden = action !== 'replay';
      form.querySelector('[data-evidence]').hidden = !evidence;
      for (const input of form.querySelectorAll('[data-evidence] input')) input.required = evidence;
      fields.reason.closest('label').hidden = ready;
      fields.reason.required = !ready;
      form.querySelector('button').textContent = ready ? 'Save checks' : actions[action];
    }
    function playerChanged() {
      const id = fields.playerId.value;
      const log = (state.refereeLog || []).filter((entry) => entry.playerId === id);
      const ready = log.findLast((entry) => entry.action === 'readiness');
      for (const key of Object.keys(checks)) fields[key].checked = Boolean(ready?.checks.includes(key));
      const wait = log.findLast((entry) => ['chart-wait', 'chart-ready'].includes(entry.action));
      const player = state.qualifier.players.find((p) => p.id === id);
      form.querySelector('[data-wait-info]').textContent = [
        wait?.deadline && 'Chart review at ' + new Date(wait.deadline).toLocaleTimeString(),
        player?.absentUntil && 'Automatic DQ at ' + new Date(player.absentUntil).toLocaleTimeString(),
      ].filter(Boolean).join(' · ');
      fields.reason.value = '';
      for (const input of form.querySelectorAll('[data-evidence] input')) input.checked = false;
    }
    fields.playerId.onchange = playerChanged;
    fields.action.onchange = showFields;
    fields.issue.onchange = showFields;
    showFields();
    playerChanged();
    form.onsubmit = run(async () => {
      const command = Object.fromEntries(new FormData(form));
      for (const input of form.querySelectorAll('[type="checkbox"]')) command[input.name] = input.checked;
      if (command.slot !== 'extra') command.slot = Number(command.slot);
      const warning = {
        replay: 'Clear the affected scores and invalidate dependent tiebreaks?',
        'set-player-dq': 'Disqualify this competitor and advance any walkovers?',
        'start-absence-wait': 'Start the ten-minute wait? Absence at expiry causes automatic DQ.',
      }[command.action];
      if (warning && !window.confirm(warning)) return;
      await request({ ...command, revision: getRevision() });
      toast('Referee record saved.');
    });
  }

  function bind(pane, toast, state) {
    for (const root of pane.querySelectorAll('[data-recovery]')) {
      root.dataset.revision = String(state.revision);
      if (bound.has(root)) continue;
      bound.add(root);
      bindSection(root, toast, state);
    }
  }
  window.StudioRecovery = { render, bind, chartWarning };
})();
