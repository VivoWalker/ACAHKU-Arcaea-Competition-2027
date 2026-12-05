(function () {
  'use strict';

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function render(state, match) {
    if (!match?.players.every(Boolean)) return '<p>Awaiting both competitors.</p>';
    const sel = match.songSelection;
    const charts = state.library.filter((song) => song.eligible !== false);
    const drawn = sel.drawnPool || [];
    const candidates = drawn.map((id) => charts.find((song) => song.id === id)).filter(Boolean);
    const banPool = charts.filter((song) => song.pool === 'de-pool' || drawn.includes(song.id));
    const scored = (slot) => match.scores.some((row) => row[slot] != null) || match.judgements?.some((row) => row[slot] != null);
    const locked = match.status === 'completed';
    const options = (list, selected, empty = 'Choose a chart') => [
      `<option value="">${empty}</option>`,
      ...list.map((s) => `<option value="${esc(s.id)}"${s.id === selected ? ' selected' : ''}>[${esc(s.difficulty)} ${esc(s.level)}${s.plus ? '+' : ''}] ${esc(s.title)}</option>`),
    ].join('');
    const field = (label, name, list, disabled, empty) => `<label class="field">${label}
      <select name="${name}"${disabled ? ' disabled' : ''}>${options(list, sel[name], empty)}</select></label>`;
    const picks = match.isGrandFinal ? [sel.audiencePick1, sel.audiencePick2] : [sel.p1Pick, sel.p2Pick];
    const lockedBans = Boolean(sel.p1Pick || sel.p2Pick) || locked;
    const hasScores = [0, 1, 2].some(scored) || match.tiebreaks?.length;
    const lockedHost = locked || scored(2) || (match.isGrandFinal ? !picks.every(Boolean) : Boolean(sel.hostPick && candidates.length));

    return `<div class="field"><span>${match.isGrandFinal ? 'Grand Final' : 'Double Elimination'} pool</span>
      <button type="button" class="btn primary" data-draw-pool${locked || hasScores || (!match.isGrandFinal && !sel.hostPick) ? ' disabled' : ''}>Draw eight songs</button></div>
      ${candidates.length ? `<form class="inline-form" data-ban-pick>
        ${match.isGrandFinal ? `${field('Audience Pick 1', 'audiencePick1', candidates, locked || scored(0))}
          ${field('Audience Pick 2', 'audiencePick2', candidates, locked || scored(1))}
          <label class="field">Audience decision<select name="audienceMethod" required${locked ? ' disabled' : ''}>
            <option value="">Choose method</option><option value="vote"${sel.audienceMethod === 'vote' ? ' selected' : ''}>Vote</option>
            <option value="mc"${sel.audienceMethod === 'mc' ? ' selected' : ''}>MC decision</option></select></label>` : `
          ${field('Player 1 ban', 'p1Ban', banPool, lockedBans, 'Pass')}${field('Player 2 ban', 'p2Ban', banPool, lockedBans, 'Pass')}
          ${field('Player 1 pick', 'p1Pick', candidates, locked || scored(0))}${field('Player 2 pick', 'p2Pick', candidates, locked || scored(1))}`}
        <button class="btn primary"${locked ? ' disabled' : ''}>Save ${match.isGrandFinal ? 'audience picks' : 'picks and bans'}</button>
      </form>` : ''}
      <div class="secret-box"><form class="inline-form" data-host-song>
        <label class="field">Host third song<select id="hostPickSelect" name="hostPick" required${lockedHost ? ' disabled' : ''}>
          ${options(charts, sel.hostPick)}</select></label>
        <button class="btn"${lockedHost ? ' disabled' : ''}>Save host song privately</button>
        <button type="button" class="btn" data-reveal-host${locked || !sel.hostPick || !picks.every(Boolean) || sel.hostRevealed ? ' disabled' : ''}>
          ${sel.hostRevealed ? 'Host song revealed' : 'Reveal host song'}</button>
      </form></div>`;
  }

  function bind(root, match, post) {
    root.querySelector('[data-draw-pool]')?.addEventListener('click', () => post('draw-match-pool', { matchId: match.id }));
    for (const form of root.querySelectorAll('[data-ban-pick], [data-host-song]')) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, value || null]));
        post('ban-pick-action', { ...input, matchId: match.id });
      });
    }
    root.querySelector('[data-reveal-host]')?.addEventListener('click', () =>
      post('ban-pick-action', { matchId: match.id, revealHostPick: true }));
  }

  window.StudioSongSelection = { render, bind };
})();
