(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  const S = window.StudioStaff;
  const { esc } = S;

  let state = null;
  const root = document.getElementById('hostRoot');
  const guard = S.bindFocusGuard(root, () => render());

  const byId = (list, id) => (list || []).find((x) => x.id === id) || null;
  const ctxKey = (st) => !st ? '' : [st.stage, st.tournament?.currentMatchId, st.derived?.activeRound, JSON.stringify(byId(st.tournament?.matches, st.tournament?.currentMatchId)?.songSelection)].join('|');

  async function post(type, payload) {
    try {
      const next = await S.post('host', type, payload);
      if (!state || next.revision >= state.revision) state = next;
      render();
    } catch (err) {
      root.querySelector('[data-host-err]')?.replaceChildren(document.createTextNode(err.message));
    }
  }

  function render() {
    if (!state) return;
    guard.sync(ctxKey(state));
    const matches = state.tournament?.matches || [];
    const m = byId(matches, state.tournament?.currentMatchId) || matches[0];
    const [p1, p2] = [byId(state.qualifier?.players, m?.players?.[0]), byId(state.qualifier?.players, m?.players?.[1])];
    const outcome = state.derived?.matchEvaluations?.[m?.id];
    const sel = m?.songSelection || {};
    const hostSong = byId(state.library, sel.hostPick);
    const activeRound = state.derived?.activeRound || 'stage1';
    const qRows = state.derived?.qualifierRankings?.[activeRound]?.rows || [];
    const top8 = state.derived?.computedTop8 || [];
    const unlocked = Boolean(m?.called && m?.status !== 'completed');

    root.innerHTML = `
      <div class="host-col">
        <div class="studio-card">
          <h2>Active Match Cue · ${esc(m?.id || '—')} · ${esc(m?.title || 'Double Elimination')}</h2>
          <div data-host-err style="font-size:13px;color:var(--studio-rose);margin-bottom:8px;"></div>
          <div class="host-vs-row" style="margin-bottom:14px;">
            <div>
              <div style="font-size:12px;color:var(--studio-cyan);">SEED #${m?.seeds?.[0] || '?'}</div>
              <strong style="font-size:18px;">${esc(p1?.name || 'TBD')}</strong>
              <div style="font-size:12px;color:var(--studio-amber);">${esc(S.waitText(p1, state.serverNow))}</div>
            </div>
            <div style="text-align:center;">
              <div style="font-family:var(--studio-score);font-size:20px;">${R.formatScore(outcome?.p1Total || 0)} — ${R.formatScore(outcome?.p2Total || 0)}</div>
              <div style="font-size:11px;color:var(--studio-muted);">${esc(m?.called ? (m.status || 'called').toUpperCase() : 'UN-CALLED')}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:12px;color:var(--studio-cyan);">SEED #${m?.seeds?.[1] || '?'}</div>
              <strong style="font-size:18px;">${esc(p2?.name || 'TBD')}</strong>
              <div style="font-size:12px;color:var(--studio-amber);">${esc(S.waitText(p2, state.serverNow))}</div>
            </div>
          </div>

          <div class="host-secret-card ${sel.hostRevealed ? 'revealed' : ''}" style="margin-bottom:14px;">
            <div style="font-size:11px;letter-spacing:0.08em;color:var(--studio-amber);font-family:var(--studio-display);">HOST SECRET 3RD SONG (${sel.hostRevealed ? 'REVEALED ON STREAM' : 'PRIVATE HOST PREVIEW'})</div>
            <div style="font-size:18px;font-weight:600;margin-top:4px;">${hostSong ? `${esc(hostSong.title)} · ${esc(hostSong.difficulty)} ${esc(hostSong.level)}${hostSong.plus ? '+' : ''} (cc ${Number(hostSong.constant).toFixed(1)}, ${hostSong.totalNotes}n)` : 'No host song designated yet.'}</div>
          </div>

          <div data-host-bp>${window.StudioSongSelection.render(state, m)}</div>
          ${!unlocked ? '<div style="font-size:12px;color:var(--studio-muted);">Wait for Director Control to call this match before mutating picks.</div>' : ''}
          ${m?.tiebreaks?.length ? `<div class="badge-warn" style="margin-top:12px;">Match Tiebreaks: ${m.tiebreaks.map((tb, i) => `#${i + 1} ${esc(byId(state.library, tb.songId)?.title || tb.songId)} [${tb.confirmed ? 'Confirmed' : 'Pending'}]`).join(', ')}</div>` : ''}
        </div>
      </div>

      <div class="host-col">
        <div class="studio-card">
          <h2>Qualifier Standing (${esc(activeRound.toUpperCase())}) &amp; Top 8 Seeds</h2>
          <div class="table-wrap">
            <table class="studio-table">
              <thead><tr><th>#</th><th>Player</th><th>PTT</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                ${(top8.length ? top8 : qRows.slice(0, 8)).map((row, idx) => {
                  const pl = byId(state.qualifier?.players, row.playerId);
                  return `<tr><td>${row.seed || row.rank || (idx + 1)}</td><td>${esc(pl?.name || row.name || row.playerId)}</td><td>${Number(pl?.ptt ?? row.ptt ?? 12).toFixed(2)}</td><td>${row.total != null ? R.formatScore(row.total) : 'Seeded'}</td><td>${esc(row.sourceRound || (idx < 4 ? 'Top 4 Cutline' : 'Chasing'))}</td></tr>`;
                }).join('') || '<tr><td colspan="5">No qualifier players yet.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="studio-card">
          <h2>Chart Reference &amp; Official Prizes</h2>
          <div style="font-size:13px;color:var(--studio-muted);margin-bottom:10px;">
            ${(state.event?.prizes || []).map((pr) => `<div><strong>${esc(pr.place)} · ${esc(pr.label)}:</strong> ${esc(pr.prize)}</div>`).join('')}
          </div>
          <div class="table-wrap">
            <table class="studio-table">
              <thead><tr><th>Title</th><th>Diff</th><th>Const</th><th>BPM</th><th>Notes</th></tr></thead>
              <tbody>${(state.library || []).slice(0, 14).map((s) => `<tr><td>${esc(s.title)}</td><td>${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''}</td><td>${Number(s.constant).toFixed(1)}</td><td>${esc(s.bpm)}</td><td>${s.totalNotes}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const bpRoot = root.querySelector('[data-host-bp]');
    if (unlocked) window.StudioSongSelection.bind(bpRoot, m, post);
    else bpRoot?.querySelectorAll('button, select').forEach((el) => { el.disabled = true; });
  }

  S.connect('host', document.getElementById('hostConn'), 'SSE HOST LIVE', (next) => {
    if (state && next.revision <= state.revision) return;
    state = next;
    if (!guard.defer(ctxKey(next))) render();
  });
})();
