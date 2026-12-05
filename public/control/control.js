(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  let state = null;
  let activeTab = 'qualifier';

  const SCENE_GROUPS = [
    {
      label: 'General & Breaks',
      scenes: ['start', 'intermission', 'arcaea-trailer'],
    },
    {
      label: 'Qualifier Stage (4-Player LinkPlay)',
      scenes: ['qualifier-waiting', 'qualifier-match', 'qualifier-processing', 'qualifier-tiebreak-announcement'],
    },
    {
      label: 'Double Elimination (14 Matches)',
      scenes: [
        'bracket', 'double-elimination-waiting', 'song-selection',
        'double-elimination-match', 'double-elimination-processing',
        'song-result', 'result', 'double-elimination-tiebreak-announcement',
      ],
    },
    {
      label: 'Grand Finals & Podium',
      scenes: ['grand-final-announcement', 'grand-final-totals', 'grand-final-video', 'final-standings'],
    },
  ];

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
      if (!state || next.revision >= state.revision) state = next;
      renderAll();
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

  function updateWaitLabels() {
    for (const label of document.querySelectorAll('[data-wait-until]')) {
      const seconds = Math.max(0, Math.ceil((Number(label.dataset.waitUntil) - Date.now()) / 1000));
      label.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }
  }

  function renderBroadcastControls() {
    if (!state) return;
    const theme = state.event?.theme || 'conflict';
    document.querySelectorAll('#themeGroup button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });
    const trans = state.broadcast?.transition || 'shutter';
    document.querySelectorAll('#transitionGroup button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.transition === trans);
    });

    const container = document.getElementById('sceneCueGroups');
    container.innerHTML = SCENE_GROUPS.map((grp) => `
      <div>
        <div class="cue-group-title">${esc(grp.label)}</div>
        <div class="cue-grid">
          ${grp.scenes.map((sc) => `
            <button type="button" class="btn${state.scene === sc ? ' active' : ''}" data-cue="${esc(sc)}">${esc(sc)}</button>
          `).join('')}
        </div>
      </div>
    `).join('');

    container.querySelectorAll('[data-cue]').forEach((btn) => {
      btn.addEventListener('click', () => postAction('set-scene', { scene: btn.dataset.cue }));
    });
  }

  function renderQualifierTab() {
    const pane = document.getElementById('tabQualifier');
    if (!state) return;
    const q = state.qualifier || {};
    const d = state.derived || {};
    const round = d.activeRound || 'stage1';
    const rank = d.qualifierRankings?.[round] || { rows: [], hasCutoffTie: false };
    const groups = d.linkPlayGroups || [];
    const players = q.players || [];
    const called = new Set((groups[q.currentGroupIndex]?.players || []).map((p) => p.id));
    const rosterLocked = q.drawnAt != null || Boolean(q.stage1Qualified || q.seededTop8.length);
    const setSelects = (ids, set) => [0, 1, 2].map((slot) => `<div class="field"><label>Set ${set} · Track ${slot + 1}
      <select name="${set}${slot}" required><option value="">Choose a chart</option>${state.library.map((song) =>
        `<option value="${esc(song.id)}"${ids[slot] === song.id ? ' selected' : ''}>${esc(song.title)} · ${esc(song.difficulty)}</option>`).join('')}</select>
      </label></div>`).join('');

    const roundButtons = d.plan === 'plan-b'
      ? [['groupA', 'Group A (3 Songs)'], ['groupB', 'Group B (3 Songs)']]
      : [['stage1', 'Stage 1 (All Players)'], ['revival', 'Revival (Remaining)']];

    pane.innerHTML = `
      <div class="sub-grid">
        <div class="field">
          <label>Qualifier Plan (${players.length} Players Registered)</label>
          <select id="qPlanSelect"${q.drawnAt != null ? ' disabled' : ''}>
            <option value="auto"${q.plan === 'auto' ? ' selected' : ''}>Auto (${players.length <= 20 ? 'Plan A ≤20' : 'Plan B >20'})</option>
            <option value="plan-a"${q.plan === 'plan-a' ? ' selected' : ''}>Force Plan A (Stage 1 + Revival)</option>
            <option value="plan-b"${q.plan === 'plan-b' ? ' selected' : ''}>Force Plan B (Group A &amp; Group B)</option>
          </select>
          ${!rosterLocked && players.length ? '<button type="button" class="btn primary" id="btnDrawQualifier">Draw competitor numbers</button>' : ''}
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
          <label>Active LinkPlay Group (Max 4)</label>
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

      ${rank.tiedPlayerIds?.length ? `
        <div class="badge-warn">
          <strong>Tied competitors</strong> · ${rank.tiedPlayerIds.map((id) => { const p = playerById(id); return esc(`#${p.checkInNo} ${p.name}`); }).join(' · ')}
          <button type="button" class="btn warn" id="btnAddQTiebreak" style="margin-left:10px;">Draw Qualifier Tiebreaker</button>
        </div>
      ` : ''}

      ${!rosterLocked ? `<details><summary>Designated qualifier sets</summary><form id="qualifierSongs" class="inline-form">
        ${setSelects(q.stage1Songs, 'A')}${setSelects(q.stage2Songs, 'B')}<button class="btn primary">Save qualifier sets</button>
      </form></details>
      <form id="addPlayerForm" class="inline-form">
        <div class="field"><label>Check-In #</label><input name="checkInNo" type="number" min="1" value="${players.length + 1}" required></div>
        <div class="field"><label>Player Name</label><input name="name" placeholder="Arcaea_Player" required></div>
        <div class="field"><label>UID</label><input name="uid" placeholder="123 456 789"></div>
        <div class="field"><label>PTT</label><input name="ptt" type="number" step="0.01" min="0" max="13.5" value="12.20"></div>
        <div class="field"><label>Group (Plan B)</label><select name="group"><option value="A">Group A</option><option value="B">Group B</option></select></div>
        <button type="submit" class="btn primary">Add Player</button>
      </form>
      ` : ''}

      ${!q.seededTop8.length && !(round === 'stage1' && q.stage1Qualified) && (rank.tiedPlayerIds?.length || rank.rows.filter((r) => !r.dq).length < 4) ? `
        <form id="qualifierRuling" class="inline-form">
          ${rank.tiedPlayerIds?.length ? '<label class="field">Tied competitor numbers in ACA-approved order<input name="order" required placeholder="4, 7"></label>' : ''}
          <label class="field">ACA ruling<input name="reason" maxlength="500" required></label>
          <button class="btn">Record ruling</button>
        </form>` : ''}
      ${q.adjudications?.[round]?.reason ? `<p>ACA ruling · ${esc(q.adjudications[round].reason)}</p>` : ''}

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;">${esc(round.toUpperCase())} Standings (Top 4 Advance · Zero Carryover)</h3>
        ${d.plan === 'plan-a' && !q.stage1Qualified ? '<button type="button" class="btn success" id="btnConfirmStage1">Confirm Stage 1 advancement</button>' : ''}
        ${!q.seededTop8.length ? '<button type="button" class="btn success" id="btnLockTop8">Lock Top 8 → Seed Double Elimination</button>' : ''}
      </div>

      <div class="table-wrap">
        <table class="studio-table">
          <thead><tr><th>Rank</th><th>#</th><th>Player</th><th>Group</th><th>Songs</th><th>Round Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${rank.rows.map((r) => `
              <tr>
                <td>#${r.rank}</td>
                <td>${r.checkInNo}</td>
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

    pane.querySelector('#qPlanSelect').addEventListener('change', (e) => postAction('set-qualifier-plan', { plan: e.target.value }));
    pane.querySelectorAll('[data-qround]').forEach((b) => b.addEventListener('click', () => postAction('set-qualifier-round', { round: b.dataset.qround })));
    pane.querySelector('#qGroupSelect').addEventListener('change', (e) => postAction('set-qualifier-group', { groupIndex: Number(e.target.value) }));
    pane.querySelector('#qSlotSelect').addEventListener('change', (e) => postAction('set-qualifier-group', { songSlot: Number(e.target.value) }));
    const tbBtn = pane.querySelector('#btnAddQTiebreak');
    if (tbBtn) tbBtn.addEventListener('click', () => postAction('add-qualifier-tiebreak', { round, playerIds: rank.tiedPlayerIds }));

    pane.querySelector('#btnDrawQualifier')?.addEventListener('click', () => postAction('draw-qualifier-order'));
    pane.querySelector('#btnConfirmStage1')?.addEventListener('click', () => postAction('confirm-qualifier-stage1'));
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
        group: fd.get('group'),
      });
      if (result) showToast('Player added to Qualifier roster.');
    });

    pane.querySelector('#btnLockTop8')?.addEventListener('click', async () => {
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

      ${window.StudioSongSelection.render(state, m)}

      ${ev.tiebreakRequired && m.status !== 'completed' ? `<form class="inline-form" id="matchRuling">
        <label class="field">Advancing competitor<select name="winnerId" required><option value="">Choose a competitor</option>
          ${[p1, p2].filter(Boolean).map((player) => `<option value="${esc(player.id)}">${esc(player.name)}</option>`).join('')}</select></label>
        <label class="field">ACA ruling<input name="reason" required maxlength="500"></label>
        <button class="btn">Confirm tie ruling</button></form>` : ''}
      ${m.decisionReason ? `<p>ACA ruling · ${esc(m.decisionReason)}</p>` : ''}

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <button type="button" class="btn success" id="btnCompleteMatch"${m.status === 'completed' ? ' disabled' : ''}>Complete Match &amp; Advance Bracket</button>
        <button type="button" class="btn warn" id="btnAddMatchTiebreak"${ev.tiebreakRequired && m.status !== 'completed' ? '' : ' disabled'}>Draw Match Tiebreaker</button>
        <button type="button" class="btn" id="btnForfeitP1"${p1 && m.status !== 'completed' ? '' : ' disabled'}>Advance P1 (Forfeit/BYE)</button>
        <button type="button" class="btn" id="btnForfeitP2"${p2 && m.status !== 'completed' ? '' : ' disabled'}>Advance P2 (Forfeit/BYE)</button>
      </div>
    `;

    pane.querySelectorAll('[data-mid]').forEach((b) => b.addEventListener('click', () => postAction('select-match', { matchId: b.dataset.mid })));
    pane.querySelector('#btnCallMatch')?.addEventListener('click', () => postAction('select-match', { matchId: m.id }));
    pane.querySelector('#mSlotSelect').addEventListener('change', (e) => postAction('select-match', { matchId: m.id, songSlot: Number(e.target.value) }));
    bindAttendance(pane);
    window.StudioSongSelection.bind(pane, m, async (type, payload) => {
      if (await postAction(type, payload)) showToast('Song selection saved.');
    });
    pane.querySelectorAll('[data-vacancy-draw]').forEach((button) => button.addEventListener('click', () =>
      postAction('draw-vacancy-byes', { fieldId: button.dataset.vacancyDraw })));
    pane.querySelector('#matchRuling')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const input = Object.fromEntries(new FormData(event.currentTarget));
      if (await postAction('complete-match', { matchId: m.id, ...input })) showToast('ACA ruling saved and bracket advanced.');
    });

    pane.querySelector('#btnCompleteMatch').addEventListener('click', async () => {
      const res = await postAction('complete-match', { matchId: m.id });
      if (res) showToast(`${m.id} completed and Double Elimination bracket advanced.`);
    });

    pane.querySelector('#btnAddMatchTiebreak').addEventListener('click', async () => {
      const res = await postAction('add-match-tiebreak', { matchId: m.id });
      if (res) showToast(`Added tiebreaker track to ${m.id}.`);
    });

    pane.querySelector('#btnForfeitP1').addEventListener('click', () => postAction('set-match-forfeit', { matchId: m.id, forfeitWinner: 'p1', reason: 'bye-or-forfeit' }));
    pane.querySelector('#btnForfeitP2').addEventListener('click', () => postAction('set-match-forfeit', { matchId: m.id, forfeitWinner: 'p2', reason: 'bye-or-forfeit' }));
  }

  function renderLibraryTab() {
    const pane = document.getElementById('tabLibrary');
    if (!state) return;
    const ev = state.event || {};
    const songs = state.library || [];

    pane.innerHTML = `
      <form id="eventForm" class="inline-form">
        <div class="field"><label>Event Title</label><input name="title" value="${esc(ev.title || '')}" required></div>
        <div class="field"><label>Date</label><input name="date" value="${esc(ev.date || '')}"></div>
        <div class="field"><label>Time</label><input name="time" value="${esc(ev.time || '')}"></div>
        <div class="field"><label>Venue</label><input name="venue" value="${esc(ev.venue || '')}"></div>
        <button type="submit" class="btn primary">Save Event Info</button>
      </form>

      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
        <button type="button" class="btn" id="btnLoadDemo">Load 8-Player Rehearsal Demo</button>
        <button type="button" class="btn danger" id="btnResetClean">Reset Clean Tournament</button>
        <a class="btn" href="/api/state" download="arcaea-2027-state.json">Export State JSON</a>
      </div>

      <form id="addSongForm" class="inline-form">
        <div class="field"><label>Title</label><input name="title" required placeholder="Song Title"></div>
        <div class="field"><label>Artist</label><input name="artist" placeholder="Artist"></div>
        <div class="field"><label>BPM</label><input name="bpm" value="180"></div>
        <div class="field"><label>Difficulty</label><select name="difficulty"><option>PST</option><option>PRS</option><option selected>FTR</option><option>BYD</option><option>ETR</option></select></div>
        <div class="field"><label>Level</label><input name="level" value="10+"></div>
        <div class="field"><label>Total Notes</label><input name="totalNotes" type="number" min="1" value="1200" required></div>
        <div class="field"><label>Pool</label><select name="pool"><option value="qualifier-s1">qualifier-s1</option><option value="qualifier-s2">qualifier-s2</option><option value="de-pool" selected>de-pool</option><option value="gf-pool">gf-pool</option><option value="tiebreak">tiebreak</option></select></div>
        <button type="submit" class="btn primary">Add Song</button>
      </form>

      <div class="table-wrap">
        <table class="studio-table">
          <thead><tr><th>ID</th><th>Title</th><th>Diff</th><th>Notes</th><th>Pool</th><th>Action</th></tr></thead>
          <tbody>
            ${songs.map((s) => `
              <tr>
                <td><code>${esc(s.id)}</code></td>
                <td><strong>${esc(s.title)}</strong> <span style="color:var(--studio-muted);font-size:12px;">${esc(s.artist)}</span></td>
                <td>${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''} (${Number(s.constant || 0).toFixed(1)})</td>
                <td>${s.totalNotes}</td>
                <td><code>${esc(s.pool)}</code></td>
                <td><button type="button" class="btn danger" data-del-song="${esc(s.id)}">Delete</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    pane.querySelector('#eventForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await postAction('update-event', Object.fromEntries(fd.entries()));
      showToast('Event metadata saved.');
    });

    pane.querySelector('#addSongForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await postAction('upsert-song', {
        title: fd.get('title'),
        artist: fd.get('artist'),
        bpm: fd.get('bpm'),
        difficulty: fd.get('difficulty'),
        level: fd.get('level'),
        totalNotes: Number(fd.get('totalNotes')),
        pool: fd.get('pool'),
      });
      showToast('Song added to library.');
    });

    pane.querySelectorAll('[data-del-song]').forEach((b) => {
      b.addEventListener('click', () => postAction('delete-song', { id: b.dataset.delSong }));
    });
    pane.querySelector('#btnLoadDemo').addEventListener('click', () => postAction('load-demo-data'));
    pane.querySelector('#btnResetClean').addEventListener('click', () => postAction('reset-tournament'));
  }

  const pendingPaneRenders = new Map();

  function isEditingTextInPane(pane) {
    const active = document.activeElement;
    return Boolean(
      active &&
      pane &&
      pane.contains(active) &&
      ['INPUT', 'TEXTAREA'].includes(active.tagName)
    );
  }

  function renderPaneSafe(id, renderFn, force) {
    const pane = document.getElementById(id);
    if (!force && isEditingTextInPane(pane)) {
      pendingPaneRenders.set(id, renderFn);
      return;
    }
    pendingPaneRenders.delete(id);
    renderFn();
  }

  function renderAll(force = false) {
    renderBroadcastControls();
    renderPaneSafe('tabQualifier', renderQualifierTab, force);
    renderPaneSafe('tabBracket', renderBracketTab, force);
    renderPaneSafe('tabLibrary', renderLibraryTab, force);
  }

  ['tabQualifier', 'tabBracket', 'tabLibrary'].forEach((id) => {
    const pane = document.getElementById(id);
    pane.addEventListener('focusout', () => {
      setTimeout(() => {
        if (pendingPaneRenders.has(id) && !isEditingTextInPane(pane)) {
          const fn = pendingPaneRenders.get(id);
          pendingPaneRenders.delete(id);
          if (state && fn) fn();
        }
      }, 0);
    });
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === activeTab));
      document.getElementById('tabQualifier').hidden = activeTab !== 'qualifier';
      document.getElementById('tabBracket').hidden = activeTab !== 'bracket';
      document.getElementById('tabLibrary').hidden = activeTab !== 'library';
    });
  });

  document.querySelectorAll('#themeGroup button').forEach((btn) => {
    btn.addEventListener('click', () => postAction('set-theme', { theme: btn.dataset.theme }));
  });
  document.querySelectorAll('#transitionGroup button').forEach((btn) => {
    btn.addEventListener('click', () => postAction('trigger-transition', { transition: btn.dataset.transition }));
  });
  document.getElementById('btnTriggerCountdown').addEventListener('click', () => postAction('trigger-countdown'));
  document.getElementById('btnClearCountdown').addEventListener('click', () => postAction('clear-countdown'));
  document.getElementById('btnTriggerRoulette').addEventListener('click', () => postAction('trigger-roulette'));
  document.getElementById('btnClearRoulette').addEventListener('click', () => postAction('clear-roulette'));
  document.getElementById('btnToggleFrames').addEventListener('click', () => {
    const nextVal = !(state?.broadcast?.showCaptureFrames !== false);
    postAction('set-broadcast-options', { showCaptureFrames: nextVal });
  });

  window.StudioStaff.connect('control', document.getElementById('connStatus'), 'SSE OPERATOR LIVE', (next) => {
    if (state && next.revision <= state.revision) return;
    state = next;
    renderAll(false);
  });
  setInterval(updateWaitLabels, 1000);
})();

