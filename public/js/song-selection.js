(function () {
  'use strict';

  const esc = (v) => (window.StudioStaff?.esc ? window.StudioStaff.esc(v) : String(v ?? ''));

  function render(state, match) {
    if (!match) return '<div class="field"><label>No match selected</label></div>';
    const lib = state.library || [];
    const byId = new Map(lib.map((s) => [s.id, s]));
    const sel = match.songSelection || {};
    const drawn = (sel.drawnPool || []).map((id) => byId.get(id)).filter(Boolean);
    const pool = lib.filter((s) => s.eligible !== false && s.pool === (match.isGrandFinal ? 'gf-pool' : 'de-pool'));
    const banOpts = drawn.length ? drawn : pool;
    const pickOpts = drawn.filter((s) => s.id !== sel.p1Ban && s.id !== sel.p2Ban);
    const optHtml = (list, current, emptyLabel) =>
      `<option value="">${esc(emptyLabel)}</option>` +
      list.map((s) => `<option value="${esc(s.id)}"${s.id === current ? ' selected' : ''}>${esc(s.title)} [${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''} · ${s.totalNotes}n]</option>`).join('');
    const hostSong = byId.get(sel.hostPick);
    const hostLabel = hostSong ? `${hostSong.title} (${hostSong.difficulty} ${hostSong.level}${hostSong.plus ? '+' : ''})` : (match.hostPickStatus === 'designated-hidden' ? 'Hidden Secret Designated' : 'Not Selected');

    return `
      <div class="sub-grid" data-bp-root="${esc(match.id)}">
        <div class="field" style="grid-column:1 / -1;">
          <label>Host 3rd Song (${sel.hostRevealed ? 'REVEALED' : 'SECRET'}) · ${esc(hostLabel)}</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <select data-bp="hostPick" style="flex:1;min-width:220px;">${optHtml(lib.filter((s) => s.eligible !== false), sel.hostPick, 'Select Host 3rd Song...')}</select>
            <button type="button" class="btn ${sel.hostRevealed ? 'success' : 'warn'}" data-bp-reveal>${sel.hostRevealed ? 'Hide Host Song' : 'Reveal Host 3rd Song'}</button>
            <button type="button" class="btn primary" data-bp-draw>Draw 8-Song Pool (${drawn.length}/8)</button>
          </div>
        </div>
        ${match.isGrandFinal ? `
          <div class="field"><label>Audience Selection Method</label><select data-bp="audienceMethod"><option value="">Choose method...</option><option value="vote"${sel.audienceMethod === 'vote' ? ' selected' : ''}>Audience Vote</option><option value="mc"${sel.audienceMethod === 'mc' ? ' selected' : ''}>MC Decision</option></select></div>
          <div class="field"><label>Track 1 (Audience / MC 1)</label><select data-bp="audiencePick1">${optHtml(drawn, sel.audiencePick1, 'Choose Track 1...')}</select></div>
          <div class="field"><label>Track 2 (Audience / MC 2)</label><select data-bp="audiencePick2">${optHtml(drawn, sel.audiencePick2, 'Choose Track 2...')}</select></div>
        ` : `
          <div class="field"><label>Player 1 Ban</label><select data-bp="p1Ban">${optHtml(banOpts, sel.p1Ban, sel.banDecided?.[0] ? 'Pass (No Ban)' : 'Choose P1 Ban / Pass...')}</select></div>
          <div class="field"><label>Player 2 Ban</label><select data-bp="p2Ban">${optHtml(banOpts, sel.p2Ban, sel.banDecided?.[1] ? 'Pass (No Ban)' : 'Choose P2 Ban / Pass...')}</select></div>
          <div class="field"><label>Player 1 Pick (Track 1)</label><select data-bp="p1Pick">${optHtml(pickOpts, sel.p1Pick, 'Choose P1 Pick...')}</select></div>
          <div class="field"><label>Player 2 Pick (Track 2)</label><select data-bp="p2Pick">${optHtml(pickOpts, sel.p2Pick, 'Choose P2 Pick...')}</select></div>
        `}
      </div>
    `;
  }

  function bind(container, match, post) {
    const root = container?.querySelector('[data-bp-root]');
    if (!root || !match) return;
    root.querySelector('[data-bp-draw]')?.addEventListener('click', () => post('draw-match-pool', { matchId: match.id }));
    root.querySelector('[data-bp-reveal]')?.addEventListener('click', () => post('ban-pick-action', { matchId: match.id, revealHostPick: !match.songSelection?.hostRevealed }));
    root.querySelectorAll('select[data-bp]').forEach((el) => {
      el.addEventListener('change', () => post('ban-pick-action', { matchId: match.id, [el.dataset.bp]: el.value || null }));
    });
  }

  window.StudioSongSelection = { render, bind };
})();
