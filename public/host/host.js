(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  let state = null;
  let selectionNotice = '';
  let refreshSelection = false;

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function playerById(id) {
    return (state?.qualifier?.players || []).find((p) => p.id === id) || null;
  }

  function songById(id) {
    return (state?.library || []).find((s) => s.id === id) || null;
  }

  function render() {
    if (!state) return;
    const root = document.getElementById('hostRoot');
    const matches = state.tournament?.matches || [];
    const m = matches.find((item) => item.id === state.tournament?.currentMatchId) || matches[0];
    const ev = state.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0 };
    const p1 = playerById(m?.players?.[0]);
    const p2 = playerById(m?.players?.[1]);
    const sel = m?.songSelection || {};
    const hostSong = songById(sel.hostPick);
    const activeRound = state.derived?.activeRound || 'stage1';
    const qRank = state.derived?.qualifierRankings?.[activeRound] || { rows: [] };
    const groups = state.derived?.linkPlayGroups || [];
    const activeGroup = groups[state.qualifier?.currentGroupIndex || 0] || { label: 'Group 1', players: [] };
    const prizes = state.event?.prizes || [];

    root.innerHTML = `
      <div class="host-col">
        <section class="studio-card">
          <h2>Active Broadcast Cue &amp; Match</h2>
          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <span class="nav-pill active">SCENE: ${esc(state.scene)}</span>
            <span class="nav-pill">STAGE: ${esc(state.stage)}</span>
            <span class="nav-pill">FORMAT: ${state.derived?.plan === 'plan-b' ? 'Plan B (>20)' : 'Plan A (≤20)'}</span>
          </div>
          <div class="host-vs-row">
            <div>
              <div style="font-size:12px;color:var(--studio-cyan);">SEED #${m.seeds?.[0] || '?'} · PTT ${Number(p1?.ptt || 12).toFixed(2)}</div>
              <div style="font-size:24px;font-weight:700;">${esc(p1?.name || 'TBD')}</div>
              <div style="font-family:var(--studio-score);font-size:26px;">${R.formatScore(ev.p1Total)}</div>
            </div>
            <div style="font-family:var(--studio-display);font-size:20px;font-weight:700;color:var(--studio-amber);">VS</div>
            <div style="text-align:right;">
              <div style="font-size:12px;color:var(--studio-cyan);">SEED #${m.seeds?.[1] || '?'} · PTT ${Number(p2?.ptt || 12).toFixed(2)}</div>
              <div style="font-size:24px;font-weight:700;">${esc(p2?.name || 'TBD')}</div>
              <div style="font-family:var(--studio-score);font-size:26px;">${R.formatScore(ev.p2Total)}</div>
            </div>
          </div>

          <div class="host-secret-card${sel.hostRevealed ? ' revealed' : ''}" style="margin-top:14px;">
            <div style="font-family:var(--studio-display);font-size:12px;letter-spacing:0.08em;color:${sel.hostRevealed ? 'var(--studio-emerald)' : 'var(--studio-amber)'};">
              HOST SECRET 3RD SONG · ${sel.hostRevealed ? 'REVEALED ON STREAM' : 'HIDDEN FROM PUBLIC OVERLAYS'}
            </div>
            <div style="font-size:20px;font-weight:700;margin-top:4px;">
              ${hostSong ? `${esc(hostSong.title)} — ${esc(hostSong.difficulty)} ${esc(hostSong.level)}${hostSong.plus ? '+' : ''} (CC ${Number(hostSong.constant || 0).toFixed(1)}, BPM ${esc(hostSong.bpm)}, ${hostSong.totalNotes} notes)` : 'Not designated yet'}
            </div>
          </div>
        </section>

        <section class="studio-card" id="hostSelection">
          <h2>Song Selection</h2>
          ${m.called && m.status !== 'completed' ? window.StudioSongSelection.render(state, m) : '<p>Awaiting a called match.</p>'}
          <p role="status">${esc(selectionNotice)}</p>
        </section>

        <section class="studio-card">
          <h2>Match Track List (${esc(m.title)})</h2>
          <div class="table-wrap">
            <table class="studio-table">
              <thead><tr><th>Slot</th><th>Chart</th><th>Diff / CC</th><th>Notes / BPM</th><th>P1 / P2 Score</th></tr></thead>
              <tbody>
                ${[0, 1, 2].map((i) => {
                  const s = songById(m.songs?.[i]);
                  const src = m.isGrandFinal ? (i < 2 ? `Audience ${i + 1}` : 'Host') : (i === 0 ? 'P1 Pick' : (i === 1 ? 'P2 Pick' : 'Host'));
                  return `
                    <tr>
                      <td>Track ${i + 1} (${src})</td>
                      <td><strong>${esc(s?.title || 'Pending')}</strong></td>
                      <td>${s ? `${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''} (${Number(s.constant || 0).toFixed(1)})` : '—'}</td>
                      <td>${s ? `${s.totalNotes} / BPM ${esc(s.bpm)}` : '—'}</td>
                      <td>${R.formatScore(m.scores?.[0]?.[i])} / ${R.formatScore(m.scores?.[1]?.[i])}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div class="host-col">
        <section class="studio-card">
          <h2>Qualifier Live Cutoff — ${esc(activeRound.toUpperCase())} (${esc(activeGroup.label)})</h2>
          <p style="margin:0 0 10px;font-size:13px;color:var(--studio-muted);">
            Active LinkPlay Group: <strong>${esc(activeGroup.players.map((p) => p.name).join(', ') || 'None')}</strong>
          </p>
          <div class="table-wrap">
            <table class="studio-table">
              <thead><tr><th>Rank</th><th>Player</th><th>Played</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                ${qRank.rows.slice(0, 8).map((r) => `
                  <tr>
                    <td>#${r.rank}</td>
                    <td><strong>${esc(r.name)}</strong></td>
                    <td>${r.songsPlayed}/3</td>
                    <td>${R.formatScore(r.total)}</td>
                    <td style="color:${r.advances ? 'var(--studio-emerald)' : 'var(--studio-muted)'};">${r.dq ? 'DQ' : (r.advances ? 'TOP 4 ADV' : 'ACTIVE')}</td>
                  </tr>
                `).join('') || '<tr><td colspan="5">No players yet</td></tr>'}
              </tbody>
            </table>
          </div>
        </section>

        <section class="studio-card">
          <h2>Official 2026–2027 Prizes &amp; Venue</h2>
          <div style="display:flex;flex-direction:column;gap:8px;font-size:14px;">
            ${prizes.map((pr) => `<div><strong>${esc(pr.place)} (${esc(pr.label)}):</strong> ${esc(pr.prize)}</div>`).join('')}
            <div style="margin-top:6px;color:var(--studio-muted);">Venue: ${esc(state.event?.venue || 'UG103 / UG104')} · PIC: ${esc(state.event?.pic || '')}</div>
          </div>
        </section>
      </div>
    `;
    const selection = root.querySelector('#hostSelection');
    window.StudioSongSelection.bind(selection, m, async (type, payload) => {
      try {
        const next = await window.StudioStaff.post('host', type, payload);
        if (next.revision >= state.revision) state = next;
        selectionNotice = 'Song selection saved.';
        render();
      } catch (error) {
        selection.querySelector('[role="status"]').textContent = error.message;
      }
    });
    refreshSelection = false;
  }

  document.getElementById('hostRoot').addEventListener('focusout', () => {
    setTimeout(() => {
      if (refreshSelection && !document.activeElement?.closest('#hostSelection')) render();
    }, 0);
  });
  window.StudioStaff.connect('host', document.getElementById('hostConn'), 'SSE HOST LIVE', (next) => {
    if (state && next.revision <= state.revision) return;
    const sameMatch = next.tournament.currentMatchId === state?.tournament.currentMatchId;
    state = next;
    if (sameMatch && document.activeElement?.closest('#hostSelection')) refreshSelection = true;
    else render();
  });
})();
