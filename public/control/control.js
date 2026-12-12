(function () {
  'use strict';

  const R = window.ArcaeaScoreRules, S = window.StudioStaff, { esc } = S;
  const SCENE_GROUPS = [
    ['Standby & Intro', [['start', 'Start / Title'], ['intermission', 'Intermission'], ['arcaea-trailer', 'Arcaea Trailer']]],
    ['Qualifier Stage', [['qualifier-waiting', 'Qualifier Waiting'], ['qualifier-match', 'Qualifier Match'], ['qualifier-processing', 'Qualifier Processing'], ['qualifier-tiebreak-announcement', 'Qualifier Tiebreak']]],
    ['Double Elimination', [['double-elimination-waiting', 'DE Waiting'], ['song-selection', 'Song Selection'], ['double-elimination-match', 'DE Match'], ['double-elimination-processing', 'DE Processing'], ['song-result', 'Song Result'], ['result', 'Match Result'], ['double-elimination-tiebreak-announcement', 'DE Tiebreak'], ['bracket', 'Bracket View']]],
    ['Grand Final & Podium', [['grand-final-announcement', 'GF Announcement'], ['grand-final-totals', 'GF Totals'], ['grand-final-video', 'GF Video'], ['final-standings', 'Final Standings']]],
  ];

  let state = null, activeTab = 'qualifier';
  const toast = (msg, err) => S.toast('toastBanner', msg, err);
  const byId = (list, id) => (list || []).find((x) => x.id === id) || null;
  const tabWrap = document.querySelector('.control-right');
  const guard = S.bindFocusGuard(tabWrap, () => render());
  const fld = (lbl, name, val = '', type = 'text', extra = '') =>
    `<div class="field"><label>${esc(lbl)}</label><input name="${esc(name)}" type="${type}" value="${esc(val)}" ${extra}></div>`;
  const selFld = (lbl, name, optsHtml, attrs = '') =>
    `<div class="field"><label>${esc(lbl)}</label><select ${name ? `name="${esc(name)}" ` : ''}${attrs}>${optsHtml}</select></div>`;
  const songOpts = (cur) => '<option value="">Choose chart...</option>' + (state.library || []).filter((s) => s.eligible !== false).map((s) =>
    `<option value="${esc(s.id)}"${s.id === cur ? ' selected' : ''}>${esc(s.title)} [${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''} · ${s.totalNotes}n]</option>`
  ).join('');

  async function post(type, payload = {}) {
    try {
      const next = await S.post('control', type, payload);
      if (!state || next.revision >= state.revision) state = next;
      render();
      return state;
    } catch (err) { toast(err.message || 'Action failed', true); return null; }
  }

  function renderMonitor() {
    document.querySelectorAll('#themeGroup [data-theme]').forEach((b) => b.classList.toggle('active', b.dataset.theme === state.event?.theme));
    document.querySelectorAll('#transitionGroup [data-transition]').forEach((b) => b.classList.toggle('active', b.dataset.transition === state.broadcast?.transition));
    document.getElementById('btnToggleFrames')?.classList.toggle('active', Boolean(state.broadcast?.showCaptureFrames));
    document.getElementById('sceneCueGroups').innerHTML = SCENE_GROUPS.map(([title, items]) =>
      `<div><div class="cue-group-title">${esc(title)}</div><div class="cue-grid">${items.map(([id, l]) => `<button type="button" class="btn${state.scene === id ? ' active' : ''}" data-cue="${esc(id)}">${esc(l)}</button>`).join('')}</div></div>`
    ).join('');
    document.querySelectorAll('[data-cue]').forEach((b) => b.addEventListener('click', () => post('set-scene', { scene: b.dataset.cue })));
  }

  function renderQualifierTab() {
    const el = document.getElementById('tabQualifier'), q = state.qualifier || {}, d = state.derived || {};
    const round = d.activeRound || 'stage1', plan = d.plan || 'plan-a', groups = d.linkPlayGroups || [];
    const locked = Boolean(q.drawnAt != null || q.seededTop8?.length || q.stage1Qualified);
    const rankInfo = d.qualifierRankings?.[round] || { rows: [], tiedPlayerIds: [] };
    const rankRows = rankInfo.rows || [], tiedSet = new Set(rankInfo.tiedPlayerIds || []);
    const tiedPlayers = rankRows.filter((r) => tiedSet.has(r.playerId)), roundTbs = (q.tiebreaks || []).filter((t) => t.round === round);

    el.innerHTML = `
      <div class="sub-grid">
        ${selFld('Plan Mode', '', [['auto', `Auto (${plan.toUpperCase()})`], ['plan-a', 'Plan A (≤20)'], ['plan-b', 'Plan B (>20)']].map(([k, l]) => `<option value="${k}"${q.plan === k ? ' selected' : ''}>${l}</option>`).join(''), `id="ctlPlanSel"${q.drawnAt != null ? ' disabled' : ''}`)}
        ${selFld('Active Round', '', (plan === 'plan-a' ? ['stage1', 'revival'] : ['groupA', 'groupB']).map((r) => `<option value="${r}"${r === round ? ' selected' : ''}>${r}</option>`).join(''), 'id="ctlRoundSel"')}
        ${selFld('LinkPlay Batch', '', groups.map((g) => `<option value="${g.groupIndex}"${g.groupIndex === q.currentGroupIndex ? ' selected' : ''}>${esc(g.label)}: ${esc(g.players.map((p) => p.name).join(', '))}</option>`).join('') || '<option value="0">None</option>', 'id="ctlGroupSel"')}
        ${selFld('Track Slot', '', [0, 1, 2].map((i) => `<option value="${i}"${i === (q.currentSongSlot || 0) ? ' selected' : ''}>Track ${i + 1}</option>`).join(''), 'id="ctlQSlotSel"')}
      </div>
      <div class="broadcast-actions" style="margin-bottom:16px;">
        <button type="button" class="btn primary" id="ctlDrawOrder"${locked || !q.players?.length ? ' disabled' : ''}>Draw Random Call Order</button>
        ${plan === 'plan-a' ? `<button type="button" class="btn success" id="ctlConfirmS1"${q.stage1Qualified || q.seededTop8?.length ? ' disabled' : ''}>Confirm Stage 1 Top 4</button>` : ''}
        <button type="button" class="btn warn" id="ctlLockTop8"${q.seededTop8?.length ? ' disabled' : ''}>Lock Top 8 &amp; Seed DE</button>
      </div>
      <form id="ctlQSongsForm" class="inline-form">
        ${[0, 1, 2].map((i) => selFld(`Stage 1 / Grp A #${i + 1}`, `s1_${i}`, songOpts(q.stage1Songs?.[i]), locked ? 'disabled' : '')).join('')}
        ${[0, 1, 2].map((i) => selFld(`Revival / Grp B #${i + 1}`, `s2_${i}`, songOpts(q.stage2Songs?.[i]), locked ? 'disabled' : '')).join('')}
        ${!locked ? '<button type="submit" class="btn primary">Save Qualifier Sets</button>' : ''}
      </form>
      ${(d.qualifierWarnings || []).map((w) => `<div class="badge-warn">${esc(w)}</div>`).join('')}
      <div style="margin-bottom:16px;padding:12px 14px;border:1px solid var(--studio-border);border-radius:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <strong style="font-size:13px;">Qualifier Tiebreaks (${esc(round)})</strong>
          <form id="ctlAddQtb" style="display:flex;gap:8px;flex-wrap:wrap;">
            <select name="songId" style="padding:6px 10px;background:#0d121c;border:1px solid var(--studio-border);border-radius:6px;">${songOpts('')}</select>
            <button type="submit" class="btn warn"${q.seededTop8?.length ? ' disabled' : ''}>Add Tiebreak (${tiedPlayers.length || 'All'} tied)</button>
          </form>
        </div>
        ${roundTbs.length ? `<table class="studio-table"><thead><tr><th>Song</th><th>Scores</th><th>Status</th><th>Action</th></tr></thead><tbody>${roundTbs.map((tb) => {
          const scoreSummary = Object.entries(tb.scores || {}).map(([pid, sc]) => `${byId(q.players, pid)?.name || pid}: ${R.formatScore(sc)}`).join(' · ') || 'No scores';
          return `<tr><td>${esc(byId(state.library, tb.songId)?.title || tb.songId)}</td><td>${esc(scoreSummary)}</td><td>${tb.confirmed ? 'CONFIRMED' : 'PENDING'}</td><td><button type="button" class="btn ${tb.confirmed ? 'warn' : 'success'}" data-qtb-toggle="${esc(tb.id)}">${tb.confirmed ? 'Reopen' : 'Confirm'}</button></td></tr>`;
        }).join('')}</tbody></table>` : '<div style="font-size:12px;color:var(--studio-muted);">No tiebreaks scheduled in this round.</div>'}
        ${tiedPlayers.length && !q.seededTop8?.length ? `<form id="ctlAdjQ" class="inline-form" style="margin-top:10px;margin-bottom:0;">
          <div class="field" style="grid-column:span 2;"><label>ACA Order (${esc(tiedPlayers.map((r) => `${r.playerId}=${r.name}`).join(', '))})</label><input name="order" value="${esc(tiedPlayers.map((r) => r.playerId).join(','))}"></div>
          ${fld('Reason', 'reason', '', 'text', 'required placeholder="ACA arbiter decision"')}
          <button type="submit" class="btn">Record ACA Order</button></form>` : ''}
      </div>
      ${!locked ? `<form id="ctlAddPlayer" class="inline-form">${fld('Name', 'name', '', 'text', 'required placeholder="Player Name"')}${fld('UID', 'uid', '', 'text', 'placeholder="000 000 000"')}${fld('No.', 'checkInNo', (q.players?.length || 0) + 1, 'number', 'min="1"')}${fld('PTT', 'ptt', '12.00', 'number', 'step="0.01" min="0" max="14"')}${fld('Partner', 'partner', 'Hikari')}<button type="submit" class="btn primary">Add Player</button></form>` : ''}
      <div class="table-wrap"><table class="studio-table">
        <thead><tr><th>#</th><th>Player</th><th>PTT</th><th>Round (${esc(round)})</th><th>Presence</th><th>Actions</th></tr></thead>
        <tbody>${(q.players || []).map((p) => {
          const row = rankRows.find((r) => r.playerId === p.id);
          return `<tr><td>${p.checkInNo} (${esc(p.group || '-')})</td><td><strong>${esc(p.name)}</strong><div style="font-size:11px;color:var(--studio-muted);">${esc(p.id)} · ${esc(p.uid)}</div></td><td>${Number(p.ptt || 0).toFixed(2)}</td>
            <td>${row ? `#${row.rank} · ${R.formatScore(row.total)} (${row.songsPlayed}/3)${row.advances ? ' ★' : ''}` : '—'}</td>
            <td style="color:${p.dq ? 'var(--studio-rose)' : 'var(--studio-amber)'};">${esc(S.waitText(p, state.serverNow) || 'Active')}</td>
            <td style="display:flex;gap:6px;flex-wrap:wrap;">${!p.dq && !p.absentUntil ? `<button type="button" class="btn warn" data-abs-wait="${esc(p.id)}">10m Wait</button>` : ''}${p.absentUntil ? `<button type="button" class="btn success" data-abs-back="${esc(p.id)}">Present</button>` : ''}<button type="button" class="btn ${p.dq ? 'success' : 'danger'}" data-dq="${esc(p.id)}" data-dq-next="${!p.dq}">${p.dq ? 'Reinstate' : 'DQ'}</button>${!locked ? `<button type="button" class="btn" data-del-player="${esc(p.id)}">Del</button>` : ''}</td></tr>`;
        }).join('') || '<tr><td colspan="6">No registered players yet.</td></tr>'}</tbody>
      </table></div>`;

    el.querySelector('#ctlPlanSel')?.addEventListener('change', (e) => post('set-qualifier-plan', { plan: e.target.value }));
    el.querySelector('#ctlRoundSel')?.addEventListener('change', (e) => post('set-qualifier-round', { round: e.target.value }));
    el.querySelector('#ctlGroupSel')?.addEventListener('change', (e) => post('set-qualifier-group', { groupIndex: Number(e.target.value) }));
    el.querySelector('#ctlQSlotSel')?.addEventListener('change', (e) => post('set-qualifier-group', { songSlot: Number(e.target.value) }));
    el.querySelector('#ctlDrawOrder')?.addEventListener('click', () => post('draw-qualifier-order'));
    el.querySelector('#ctlConfirmS1')?.addEventListener('click', () => post('confirm-qualifier-stage1'));
    el.querySelector('#ctlLockTop8')?.addEventListener('click', () => post('lock-qualifier-top8'));
    el.querySelector('#ctlQSongsForm')?.addEventListener('submit', (e) => { e.preventDefault(); const fd = new FormData(e.target); post('set-qualifier-songs', { stage1Songs: [0, 1, 2].map((i) => fd.get(`s1_${i}`)), stage2Songs: [0, 1, 2].map((i) => fd.get(`s2_${i}`)) }); });
    el.querySelector('#ctlAddQtb')?.addEventListener('submit', (e) => { e.preventDefault(); post('add-qualifier-tiebreak', { round, songId: new FormData(e.target).get('songId') || undefined, playerIds: tiedPlayers.map((r) => r.playerId) }); });
    el.querySelectorAll('[data-qtb-toggle]').forEach((b) => b.addEventListener('click', () => { const tb = roundTbs.find((t) => t.id === b.dataset.qtbToggle); post('record-qualifier-tiebreak-score', { tiebreakId: tb.id, confirmed: !tb.confirmed }); }));
    el.querySelector('#ctlAdjQ')?.addEventListener('submit', (e) => { e.preventDefault(); const fd = new FormData(e.target); post('adjudicate-qualifier', { round, order: String(fd.get('order')).split(',').map((s) => s.trim()).filter(Boolean), reason: fd.get('reason') }); });
    el.querySelector('#ctlAddPlayer')?.addEventListener('submit', (e) => { e.preventDefault(); const fd = new FormData(e.target); post('upsert-player', { name: fd.get('name'), uid: fd.get('uid'), checkInNo: Number(fd.get('checkInNo')), ptt: Number(fd.get('ptt')), partner: fd.get('partner') }); });
    el.querySelectorAll('[data-abs-wait]').forEach((b) => b.addEventListener('click', () => post('start-absence-wait', { playerId: b.dataset.absWait })));
    el.querySelectorAll('[data-abs-back]').forEach((b) => b.addEventListener('click', () => post('mark-player-present', { playerId: b.dataset.absBack })));
    el.querySelectorAll('[data-dq]').forEach((b) => b.addEventListener('click', () => post('set-player-dq', { playerId: b.dataset.dq, dq: b.dataset.dqNext === 'true', reason: 'Arbiter ruling' })));
    el.querySelectorAll('[data-del-player]').forEach((b) => b.addEventListener('click', () => post('delete-player', { id: b.dataset.delPlayer })));
  }

  function renderBracketTab() {
    const el = document.getElementById('tabBracket'), t = state.tournament || {}, d = state.derived || {}, matches = t.matches || [];
    const m = byId(matches, t.currentMatchId) || matches[0], outcome = d.matchEvaluations?.[m?.id];
    const [p1, p2] = [byId(state.qualifier?.players, m?.players?.[0]), byId(state.qualifier?.players, m?.players?.[1])];

    el.innerHTML = `
      ${(d.vacancies || []).map((v) => `<div class="badge-warn" style="display:flex;justify-content:space-between;align-items:center;gap:10px;"><span>4-person bracket vacancy draw needed (${esc(v.id)} · ${v.players?.length || 0} entrants).</span><button type="button" class="btn primary" data-vac-draw="${esc(v.id)}">Draw Bye Slots</button></div>`).join('')}
      <div class="match-grid-14">${matches.map((item) => {
        const [a, b] = [byId(state.qualifier?.players, item.players?.[0]), byId(state.qualifier?.players, item.players?.[1])];
        return `<button type="button" class="match-tile${item.id === m?.id ? ' active' : ''}${item.status === 'completed' ? ' done' : ''}" data-sel-match="${esc(item.id)}"><div class="mt-id">${esc(item.id)} · ${esc(item.status)}</div><div class="mt-vs">${esc(a?.name || 'TBD')} vs ${esc(b?.name || 'TBD')}</div></button>`;
      }).join('')}</div>
      ${m ? `<div class="studio-card" style="background:rgba(10,14,22,0.55);margin-bottom:14px;">
        <div class="monitor-head"><h2>${esc(m.id)} · ${esc(m.title)} (${R.formatScore(outcome?.p1Total || 0)} — ${R.formatScore(outcome?.p2Total || 0)})</h2>
          <select id="ctlMatchSlot" style="padding:6px 10px;background:#0d121c;border:1px solid var(--studio-border);border-radius:6px;">${[0, 1, 2].map((i) => `<option value="${i}"${i === (t.currentSongSlot || 0) ? ' selected' : ''}>Active Track ${i + 1}</option>`).join('')}</select></div>
        <div class="sub-grid">${[p1, p2].map((pl, idx) => `<div style="padding:10px;border:1px solid var(--studio-border);border-radius:7px;">
          <strong>P${idx + 1}: ${esc(pl?.name || 'TBD')} (#${m.seeds?.[idx] || '?'})</strong>
          <div style="font-size:12px;color:var(--studio-amber);margin:4px 0;">${esc(S.waitText(pl, state.serverNow) || 'Ready')}</div>
          ${pl ? `<div style="display:flex;gap:6px;flex-wrap:wrap;">${!pl.dq && !pl.absentUntil ? `<button type="button" class="btn warn" data-m-abs="${esc(pl.id)}">10m Wait</button>` : ''}${pl.absentUntil ? `<button type="button" class="btn success" data-m-back="${esc(pl.id)}">Present</button>` : ''}<button type="button" class="btn" data-m-forfeit="${idx === 0 ? 'p1' : 'p2'}">Forfeit Win P${idx + 1}</button></div>` : ''}
        </div>`).join('')}</div>
        <div id="ctlSongSelMount">${window.StudioSongSelection.render(state, m)}</div>
        <div class="broadcast-actions" style="margin:12px 0;"><button type="button" class="btn success" id="ctlCompleteMatch"${m.status === 'completed' ? ' disabled' : ''}>Complete &amp; Advance Match</button>${m.forfeitWinner && m.status !== 'completed' ? '<button type="button" class="btn" id="ctlClearForfeit">Clear Forfeit</button>' : ''}</div>
        ${outcome?.tiebreakRequired && m.status !== 'completed' ? `<form id="ctlAcaMatchTie" class="inline-form">${selFld('ACA Ruling Winner', 'winnerId', `<option value="">Choose winner...</option>${[p1, p2].filter(Boolean).map((pl) => `<option value="${esc(pl.id)}">${esc(pl.name)}</option>`).join('')}`)}${fld('Reason', 'reason', '', 'text', 'required placeholder="ACA decision"')}<button type="submit" class="btn">Complete by Ruling</button></form>` : ''}
        <div style="padding-top:10px;border-top:1px solid var(--studio-border);">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><strong style="font-size:13px;">Match Tiebreakers</strong>
            <form id="ctlAddMtb" style="display:flex;gap:8px;"><select name="songId" style="padding:6px 10px;background:#0d121c;border:1px solid var(--studio-border);border-radius:6px;">${songOpts('')}</select><button type="submit" class="btn warn"${m.status === 'completed' ? ' disabled' : ''}>Add Tiebreak Song</button></form></div>
          ${(m.tiebreaks || []).map((tb, i) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;font-size:13px;"><span>#${i + 1} ${esc(byId(state.library, tb.songId)?.title || tb.songId)}: ${tb.scores?.[0] != null ? R.formatScore(tb.scores[0]) : '—'} vs ${tb.scores?.[1] != null ? R.formatScore(tb.scores[1]) : '—'} · <strong>${tb.confirmed ? 'CONFIRMED' : 'PENDING'}</strong></span><button type="button" class="btn ${tb.confirmed ? 'warn' : 'success'}" data-mtb-confirm="${esc(tb.id)}"${m.status === 'completed' ? ' disabled' : ''}>${tb.confirmed ? 'Reopen' : 'Confirm'}</button></div>`).join('') || '<div style="font-size:12px;color:var(--studio-muted);">No match tiebreaks added.</div>'}
        </div></div>` : ''}
      <div class="table-wrap"><table class="studio-table"><thead><tr><th>Place</th><th>Player</th><th>Seed</th></tr></thead>
        <tbody>${(d.finalStandings || []).map((s) => {
          const pl = byId(state.qualifier?.players, s.playerId), seed = state.qualifier?.seededTop8?.find((e) => e.playerId === s.playerId)?.seed;
          return `<tr><td>${esc(s.place)} (${esc(s.label)})</td><td>${esc(pl?.name || s.playerId)}</td><td>#${seed || '—'}</td></tr>`;
        }).join('') || '<tr><td colspan="3">Standings appear as matches complete.</td></tr>'}</tbody></table></div>`;

    el.querySelectorAll('[data-vac-draw]').forEach((b) => b.addEventListener('click', () => post('draw-vacancy-byes', { fieldId: b.dataset.vacDraw })));
    el.querySelectorAll('[data-sel-match]').forEach((b) => b.addEventListener('click', () => post('select-match', { matchId: b.dataset.selMatch })));
    el.querySelector('#ctlMatchSlot')?.addEventListener('change', (e) => post('select-match', { matchId: m.id, songSlot: Number(e.target.value) }));
    el.querySelectorAll('[data-m-abs]').forEach((b) => b.addEventListener('click', () => post('start-absence-wait', { playerId: b.dataset.mAbs })));
    el.querySelectorAll('[data-m-back]').forEach((b) => b.addEventListener('click', () => post('mark-player-present', { playerId: b.dataset.mBack })));
    el.querySelectorAll('[data-m-forfeit]').forEach((b) => b.addEventListener('click', () => post('set-match-forfeit', { matchId: m.id, forfeitWinner: b.dataset.mForfeit, reason: 'Forfeit' })));
    el.querySelector('#ctlClearForfeit')?.addEventListener('click', () => post('set-match-forfeit', { matchId: m.id, forfeitWinner: null }));
    el.querySelector('#ctlCompleteMatch')?.addEventListener('click', () => post('complete-match', { matchId: m.id }));
    el.querySelector('#ctlAcaMatchTie')?.addEventListener('submit', (e) => { e.preventDefault(); const fd = new FormData(e.target); post('complete-match', { matchId: m.id, winnerId: fd.get('winnerId'), reason: fd.get('reason') }); });
    el.querySelector('#ctlAddMtb')?.addEventListener('submit', (e) => { e.preventDefault(); post('add-match-tiebreak', { matchId: m.id, songId: new FormData(e.target).get('songId') || undefined }); });
    el.querySelectorAll('[data-mtb-confirm]').forEach((b) => b.addEventListener('click', () => { const tb = (m.tiebreaks || []).find((x) => x.id === b.dataset.mtbConfirm); post('record-match-tiebreak-score', { matchId: m.id, tiebreakId: tb.id, confirmed: !tb.confirmed }); }));
    window.StudioSongSelection.bind(el.querySelector('#ctlSongSelMount'), m, post);
  }

  function renderLibraryTab() {
    const el = document.getElementById('tabLibrary'), ev = state.event || {}, br = state.broadcast || {};
    el.innerHTML = `
      <form id="ctlEventForm" class="inline-form">
        ${fld('Title', 'title', ev.title || '')}${fld('Subtitle', 'subtitle', ev.subtitle || '')}${fld('Date', 'date', ev.date || '')}${fld('Time', 'time', ev.time || '')}${fld('Venue', 'venue', ev.venue || '')}
        ${fld('Processing Msg', 'processingMessage', br.processingMessage || '')}${fld('Intermission Note', 'intermissionNote', br.intermissionNote || '')}
        <button type="submit" class="btn primary">Save Event &amp; Text</button>
      </form>
      <div class="broadcast-actions" style="margin-bottom:16px;">
        <button type="button" class="btn warn" id="ctlLoadDemo">Load Demo State</button>
        <button type="button" class="btn danger" id="ctlResetAll">Reset Tournament</button>
        <button type="button" class="btn" id="ctlExportJson">Export JSON</button>
        <label class="btn" style="cursor:pointer;">Import JSON<input type="file" id="ctlImportFile" accept=".json,application/json" hidden></label>
      </div>
      <form id="ctlAddSong" class="inline-form">
        ${fld('ID', 'id', '', 'text', 'placeholder="auto"')}${fld('Title', 'title', '', 'text', 'required')}${fld('Artist', 'artist', '', 'text', 'required')}${fld('BPM', 'bpm', '180')}
        ${selFld('Diff', 'difficulty', '<option>FTR</option><option>ETR</option><option>BYD</option><option>PRS</option><option>PST</option>')}${fld('Level', 'level', '10')}${fld('Constant', 'constant', '10.4', 'number', 'step="0.1"')}${fld('Notes', 'totalNotes', '1200', 'number', 'min="1"')}
        ${selFld('Pool', 'pool', '<option value="de-pool">de-pool</option><option value="gf-pool">gf-pool</option><option value="qualifier-s1">qualifier-s1</option><option value="qualifier-s2">qualifier-s2</option><option value="tiebreak">tiebreak</option>')}
        <button type="submit" class="btn primary">Save Song</button>
      </form>
      <div class="table-wrap"><table class="studio-table">
        <thead><tr><th>ID</th><th>Title</th><th>Diff / CC</th><th>Notes</th><th>Pool</th><th></th></tr></thead>
        <tbody>${(state.library || []).map((s) => `<tr><td><code>${esc(s.id)}</code></td><td>${esc(s.title)}</td><td>${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''} (${Number(s.constant).toFixed(1)})</td><td>${s.totalNotes}</td><td>${esc(s.pool)}</td><td><button type="button" class="btn danger" data-del-song="${esc(s.id)}">Del</button></td></tr>`).join('')}</tbody>
      </table></div>`;

    el.querySelector('#ctlEventForm')?.addEventListener('submit', async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      await post('update-event', { title: fd.get('title'), subtitle: fd.get('subtitle'), date: fd.get('date'), time: fd.get('time'), venue: fd.get('venue') });
      await post('set-broadcast-options', { processingMessage: fd.get('processingMessage'), intermissionNote: fd.get('intermissionNote') });
      toast('Saved event metadata.');
    });
    el.querySelector('#ctlLoadDemo')?.addEventListener('click', () => post('load-demo-data'));
    el.querySelector('#ctlResetAll')?.addEventListener('click', () => post('reset-tournament'));
    el.querySelector('#ctlExportJson')?.addEventListener('click', () => Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })), download: `arcaea-state-${Date.now()}.json` }).click());
    el.querySelector('#ctlImportFile')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try { await post('import-state', { state: JSON.parse(await f.text()) }); toast('Imported state.'); } catch (err) { toast(err.message || 'Invalid JSON state', true); }
    });
    el.querySelector('#ctlAddSong')?.addEventListener('submit', (e) => { e.preventDefault(); post('upsert-song', Object.fromEntries(new FormData(e.target).entries())); });
    el.querySelectorAll('[data-del-song]').forEach((b) => b.addEventListener('click', () => post('delete-song', { id: b.dataset.delSong })));
  }

  function render() {
    if (!state) return;
    guard.sync(activeTab); renderMonitor();
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === activeTab));
    document.getElementById('tabQualifier').hidden = activeTab !== 'qualifier';
    document.getElementById('tabBracket').hidden = activeTab !== 'bracket';
    document.getElementById('tabLibrary').hidden = activeTab !== 'library';
    if (activeTab === 'qualifier') renderQualifierTab(); else if (activeTab === 'bracket') renderBracketTab(); else renderLibraryTab();
  }

  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { activeTab = b.dataset.tab; render(); }));
  document.querySelectorAll('#themeGroup [data-theme]').forEach((b) => b.addEventListener('click', () => post('set-theme', { theme: b.dataset.theme })));
  document.querySelectorAll('#transitionGroup [data-transition]').forEach((b) => b.addEventListener('click', () => post('trigger-transition', { transition: b.dataset.transition })));
  document.getElementById('btnTriggerCountdown').addEventListener('click', () => post('trigger-countdown'));
  document.getElementById('btnClearCountdown').addEventListener('click', () => post('clear-countdown'));
  document.getElementById('btnTriggerRoulette').addEventListener('click', () => post('trigger-roulette'));
  document.getElementById('btnClearRoulette').addEventListener('click', () => post('clear-roulette'));
  document.getElementById('btnToggleFrames').addEventListener('click', () => post('set-broadcast-options', { showCaptureFrames: !state?.broadcast?.showCaptureFrames }));
  S.connect('control', document.getElementById('connStatus'), 'SSE OPERATOR LIVE', (next) => { if (state && next.revision <= state.revision) return; state = next; if (!guard.defer(activeTab)) render(); });
})();
