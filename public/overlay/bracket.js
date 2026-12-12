(function () {
  'use strict';

  const esc = window.ArcaeaComponents.escapeHtml;
  const score = window.ArcaeaScoreRules.formatScore;
  // Native 1920 × 1080 coordinates, measured at the centre of each two-row node.
  const positions = {
    'W-R1-M1': [56, 211], 'W-R1-M2': [56, 335], 'W-R1-M3': [56, 459], 'W-R1-M4': [56, 583],
    'W-R2-M1': [550, 273], 'W-R2-M2': [550, 521], 'W-F': [1060, 397],
    'L-R1-M1': [56, 806], 'L-R1-M2': [56, 966],
    'L-R2-M1': [445, 806], 'L-R2-M2': [445, 966], 'L-R3': [834, 886], 'L-F': [1223, 886],
    GF: [1555, 535],
  };
  const curve = (x, y, endX, endY) => {
    const mid = (x + endX) / 2;
    return `M${x} ${y} C${mid} ${y} ${mid} ${endY} ${endX} ${endY}`;
  };
  const label = id => id === 'GF' ? 'Grand Final' :
    (id.startsWith('W') ? 'Winners ' : 'Losers ') + (id.endsWith('-F') ? 'Final' : id.slice(2, 4));

  function plate(st, id, style = '', value = '') {
    const p = id && st.qualifier.players.find(item => item.id === id);
    return `<div class="bm-plate ${style}"><b>${esc(p?.checkInNo ?? '')}</b>
      <span>${esc(p?.name || '—')}</span>${value ? `<output>${esc(value)}</output>` : ''}</div>`;
  }

  // Re-seeding can change both the match and the side. Only draw a route to an
  // assigned player, and keep unpaired entrants separate until the draw resolves.
  function routes(st) {
    const matches = new Map(st.tournament.matches.map(m => [m.id, m]));
    const result = [];
    for (const field of st.derived.bracketFields) {
      for (const source of field.sources) {
        const from = matches.get(source.slice(1));
        if (from?.status !== 'completed') continue;
        const id = source[0] === '+' ? from.winnerId : from.loserId;
        if (!id) continue;
        const to = field.matches.map(key => matches.get(key)).find(m => m?.players.includes(id));
        if (!to && st.qualifier.players.find(p => p.id === id)?.dq) continue;
        result.push({ from, id, field, to });
      }
    }
    return result;
  }

  // A result may be confirmed while the map is already on air. Reconstruct
  // the waiting pools until the director actually takes the bracket cue.
  function beforeCue(st) {
    const { bracketPending, bracketLatest } = st.broadcast;
    if (!bracketPending || st.scene !== 'bracket') return st;
    const next = new Set(st.derived.bracketFields
      .filter(field => field.sources.some(s => s.slice(1) === bracketLatest))
      .flatMap(field => field.matches));
    const matches = st.tournament.matches.map(m => {
      if (m.id === bracketLatest || next.has(m.id)) {
        return { ...m, status: 'pending', winnerId: null, loserId: null,
          players: m.id === bracketLatest ? m.players : [null, null] };
      }
      return m;
    });
    return { ...st, tournament: { ...st.tournament, matches } };
  }

  function render(state, header) {
    const st = beforeCue(state);
    const paths = [];
    const links = routes(st);
    // Short guides keep future rounds legible without predicting a pairing.
    for (const [field, x, end, y] of [['W-R2',369,537,397],['W-F',863,1046,397],['GF',1373,1542,397],
      ['L-R2',369,433,886],['L-R3',758,822,886],['L-F',1147,1211,886]]) {
      if (links.some(link => link.field.id === field)) continue;
      paths.push(`<path class="bm-guide" d="M${x} ${y} H${end} m-10 -7 l10 7 -10 7"/>`);
    }
    const nodes = st.tournament.matches.map(m => {
      if (!Object.hasOwn(positions, m.id)) return '';
      const [x, y] = positions[m.id];
      const pending = links.filter(r => !r.to && r.field.matches.includes(m.id));
      const group = pending[0]?.field;
      const isFinal = m.id === 'GF';
      const lower = m.id.startsWith('L');
      const current = m.id === st.tournament.currentMatchId;
      const location = `left:${x}px;top:${y}px`;
      if (group) {
        if (m.id !== group.matches[0]) return '';
        const last = positions[group.matches.at(-1)][1];
        return `<div data-pool="${esc(group.id)}" class="bm-node bm-pool ${lower ? 'bm-purple' : ''}" style="left:${x}px;top:${(y+last)/2}px">
          <em>${label(group.id)} · Pairing</em>${pending.map(r => plate(st, r.id)).join('')}</div>`;
      }
      const rows = m.players.map((id, i) => {
        const winner = id && id === m.winnerId;
        const place = id && st.derived.finalStandings.find(row => row.playerId === id)?.place;
        const tag = m.status === 'completed' && place && (isFinal || (lower && id === m.loserId)) ? place : '';
        return plate(st, id, winner ? 'bm-win' : !id ? 'bm-empty' : m.winnerId ? 'bm-out' : '', tag);
      }).join('');
      return `<div class="bm-node ${lower ? 'bm-purple' : ''} ${current ? 'bm-active' : ''} ${isFinal ? 'bm-final' : ''}"
        data-match="${esc(m.id)}" style="${location}"><em>${esc(m.title)}</em>${rows}</div>`;
    });
    for (const { from, to, id } of links) {
      // Cross-bracket transfers are shown in close-up, avoiding long lines over other matches.
      if (!to || (from.bracket !== to.bracket && to.id !== 'GF')) continue;
      const [x, y] = positions[from.id];
      const [tx, ty] = positions[to.id];
      const sy = y + (from.players.indexOf(id) ? 24 : -24);
      const ey = ty + (to.players.indexOf(id) ? 24 : -24);
      const d = from.id === 'L-F' ? `M${x+300} ${sy} Q1535 ${sy} 1535 ${sy-55} V${ey+40} Q1535 ${ey} 1575 ${ey}` :
        curve(x + 300, sy, tx + 16, ey);
      paths.push(`<path pathLength="1" data-to="${esc(to.id)}" class="${from.id.startsWith('L') ? 'bm-purple' : ''}" d="${d}"/>`);
    }
    return `<div class="bm"><div class="bm-map">
      <div class="bm-heading">Winners Bracket</div><div class="bm-heading bm-lower">Losers Bracket</div>
      <svg width="1920" height="1080">${paths.join('')}</svg>${nodes.join('')}</div></div>${header}`;
  }

  function play(viewport, st, matchId, covered, onFinish) {
    const root = viewport.querySelector('.bm');
    const m = st.tournament.matches.find(item => item.id === matchId);
    if (!root || !m?.winnerId || m.status !== 'completed' || !Object.hasOwn(positions, matchId)) return;
    const allLinks = routes(st);
    const links = allLinks.filter(r => r.from === m);
    const ev = st.derived.matchEvaluations[m.id];
    const source = root.querySelector(`[data-match="${matchId}"]`);
    const destinations = [];
    if (!source) return;
    const rows = [];
    const ends = [];
    for (const [i, id] of [m.winnerId, m.loserId].entries()) {
      if (!id) continue;
      const route = links.find(r => r.id === id);
      const side = m.players.indexOf(id);
      const total = m.scores[side].some(Number.isFinite) ? score(side ? ev.p2Total : ev.p1Total) : '';
      const place = st.derived.finalStandings.find(r => r.playerId === id)?.place;
      const purple = m.id.startsWith('L') || route?.field.id.startsWith('L');
      const tone = purple ? 'bm-purple' : '';
      // Keep seating order even when the second player wins.
      rows[side] = plate(st, id, (m.id.startsWith('L') ? 'bm-purple ' : '') +
        (i && !route ? 'bm-fade' : ''), total);
      if (route) {
        const { to, field } = route;
        const pool = allLinks.filter(r => !r.to && r.field === field);
        const node = to ? root.querySelector(`[data-match="${to.id}"]`) : root.querySelector(`[data-pool="${field.id}"]`);
        const index = to ? to.players.indexOf(id) : pool.findIndex(r => r.id === id);
        destinations[i] = node?.querySelectorAll('.bm-plate')[index];
      }
      const startY = side ? 602 : 478;
      const d = curve(880, startY, 1334, i ? 802 : 292);
      const number = st.qualifier.players.find(p => p.id === id)?.checkInNo;
      const title = route ? (route.to?.title || label(route.field.id) + ' · Pairing') :
        place === '1st' ? 'Champion' : place ? 'Eliminated' : 'Withdrawn';
      ends.push(`<div style="--row:${startY}px" class="bm-route ${tone} ${i ? 'bm-second' : ''}">
        ${route || !i ? `<b class="bm-flight" style="offset-path:path('${d}')">${esc(number)}</b>
          <div class="bm-arrival${route ? '' : ' bm-champion'}"><em>${esc(title)}</em>${plate(st,id,'bm-win')}</div>` :
          `<div class="bm-place">${esc(place || '')} <small>${place === '2nd' ? 'Overall' : esc(title)}</small></div>
           ${Array.from({length:12},(_, n) => `<i style="--dx:${40+n*14}px;--dy:${(n*67)%230-72}px;--spin:${n*47}deg"></i>`).join('')}`}
      </div>`);
    }
    root.insertAdjacentHTML('beforeend', `<div class="bm-detail"><div class="bm-shade"></div>
      <div class="bm-source"><em>${esc(m.title)}</em>${[0, 1].map(side => rows[side] || plate(st, null, 'bm-empty')).join('')}</div>${ends.join('')}</div>`);
    const detail = root.lastElementChild;
    fit(detail);
    const focus = detail.querySelector('.bm-source');
    const arrivals = detail.querySelectorAll('.bm-arrival');
    const scale = root.getBoundingClientRect().width / root.offsetWidth;

    // Measure before starting any animations. Convert screen pixels back to OBS
    // coordinates so the scaled control preview follows the same trajectory.
    const pairs = [[source, focus]];
    destinations.forEach((el, i) => {
      if (el && arrivals[i]) pairs.push([el, arrivals[i]]);
    });
    const moves = pairs.map(([home, enlarged]) => {
      const a = home.getBoundingClientRect();
      const b = enlarged.getBoundingClientRect();
      const dx = (a.left - b.left) / scale;
      const dy = (a.top - b.top) / scale;
      const transform = `translate(${dx}px,${dy}px) scale(${a.width/b.width},${a.height/b.height})`;
      return { home, enlarged, transform };
    });

    root.classList.add('bm-running');
    const easing = 'cubic-bezier(.34,.06,.2,1)';
    const duration = 7200;
    const animate = (el, frames) => el.animate(frames, { duration, fill: 'both' });
    // The close-up itself moves from frame one. Never crossfade it with
    // a smaller copy containing the confirmed outcome.
    for (const { home, enlarged, transform } of moves) {
      const primary = home === source;
      const landing = enlarged === arrivals[0] ? .42 : .62;
      animate(enlarged, [
        { transform: primary ? transform : 'none', opacity: primary ? 1 : 0, easing },
        { offset: .21, transform: 'none', opacity: primary ? 1 : 0 },
        { offset: landing, opacity: primary ? 1 : 0 },
        { offset: landing + .05, opacity: 1 },
        { offset: .78, transform: 'none', opacity: 1, easing },
        { offset: .91, transform, opacity: 1 },
        { offset: .92, transform, opacity: 0 }, { transform, opacity: 0 },
      ]);
      animate(home, [
        { opacity: 0 }, { offset: .91, opacity: 0 },
        { offset: .92, opacity: 1 }, { opacity: 1 },
      ]);
    }
    // Only the static map contains connectors. Draw them after the return
    // and the overview fade, never underneath the outgoing focus plates.
    const map = root.querySelector('.bm-map');
    const homes = new Set(moves.map(move => move.home));
    const reveal = el => animate(el, [
      { opacity: 0 }, { offset: .92, opacity: 0, easing }, { offset: 1 },
    ]);
    for (const child of map.children) {
      if (homes.has(child) || child.tagName === 'svg') continue;
      if (Array.from(child.children).some(el => homes.has(el))) {
        for (const sibling of child.children) if (!homes.has(sibling)) reveal(sibling);
      } else reveal(child);
    }
    const lines = map.querySelector('svg');
    const finish = lines.animate([{ opacity: 0 }, { opacity: 1 }],
      { delay: duration, duration: 620, fill: 'both' });
    for (const path of lines.querySelectorAll('[data-to]')) {
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { delay: duration, duration: 620, easing, fill: 'both' });
    }
    animate(detail.querySelector('.bm-shade'), [
      { opacity: 0 }, { offset: .18, opacity: 1 },
      { offset: .79, opacity: 1 }, { offset: .91, opacity: 0 }, { opacity: 0 },
    ]);
    finish.onfinish = () => {
      if (!detail.isConnected) return;
      stop(viewport);
      onFinish();
    };
    if (covered) {
      root.classList.add('bm-paused');
      for (const animation of root.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = 0;
      }
    }
  }

  function resume(viewport) {
    const root = viewport.querySelector('.bm-paused');
    if (!root) return;
    root.classList.remove('bm-paused');
    for (const animation of root.getAnimations({ subtree: true })) animation.play();
  }

  function fit(viewport) {
    const labels = [...viewport.querySelectorAll('.bm-plate span,.bm-plate b,.bm-flight')];
    for (const el of labels) el.style.removeProperty('font-size');
    const range = document.createRange();
    const sizes = labels.map(el => {
      const width = el.clientWidth * (el.tagName === 'B' ? .60 : 1);
      range.selectNodeContents(el);
      const measured = range.getBoundingClientRect().width;
      const scale = el.getBoundingClientRect().width / el.offsetWidth;
      if (!measured || measured <= width * scale) return null;
      return Math.max(17, Math.floor(parseFloat(getComputedStyle(el).fontSize) * width * scale / measured));
    });
    labels.forEach((el, i) => {
      if (sizes[i]) el.style.fontSize = sizes[i] + 'px';
    });
  }

  function stop(viewport) {
    const root = viewport.querySelector('.bm-running');
    if (!root) return;
    root.getAnimations({ subtree: true }).forEach(a => a.cancel());
    root.classList.remove('bm-running', 'bm-paused');
    root.querySelector('.bm-detail')?.remove();
  }

  window.BracketMap = { render, play, resume, fit, stop };
})();
