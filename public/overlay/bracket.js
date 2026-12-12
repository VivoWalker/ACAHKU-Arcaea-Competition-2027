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

  function render(st, header) {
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
        return `<div class="bm-node bm-pool ${lower ? 'bm-purple' : ''}" style="left:${x}px;top:${(y+last)/2}px">
          <em>${label(group.id)} · Pairing</em>${pending.map(r => plate(st, r.id)).join('')}</div>`;
      }
      const rows = m.players.map((id, i) => {
        const winner = id && id === m.winnerId;
        const place = id && st.derived.finalStandings.find(row => row.playerId === id)?.place;
        const tag = place && (isFinal || (lower && id === m.loserId)) ? place : '';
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
      paths.push(`<path data-to="${esc(to.id)}" class="${from.id.startsWith('L') ? 'bm-purple' : ''}" d="${d}"/>`);
    }
    return `<div class="bm"><div class="bm-map">
      <div class="bm-heading">Winners Bracket</div><div class="bm-heading bm-lower">Losers Bracket</div>
      <svg width="1920" height="1080">${paths.join('')}</svg>${nodes.join('')}</div>${header}</div>`;
  }

  function play(viewport, st, matchId) {
    const root = viewport.querySelector('.bm');
    const m = st.tournament.matches.find(item => item.id === matchId);
    if (!root || !m?.winnerId || m.status !== 'completed' || !Object.hasOwn(positions, matchId)) return;
    const links = routes(st).filter(r => r.from === m);
    const ev = st.derived.matchEvaluations[m.id];
    const [x, y] = positions[m.id];
    root.style.setProperty('--origin', `${x+155}px ${y}px`);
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
      rows.push(plate(st, id, tone + (i && !route ? ' bm-fade' : ''), total));
      const d = curve(879, i ? 589 : 491, 1310, i ? 802 : 292);
      const number = st.qualifier.players.find(p => p.id === id)?.checkInNo;
      const title = route ? (route.to?.title || label(route.field.id) + ' · Pairing') :
        place === '1st' ? 'Champion' : place ? 'Eliminated' : 'Withdrawn';
      ends.push(`<div class="bm-route ${tone} ${i ? 'bm-second' : ''}">
        ${route || !i ? `<svg width="1920" height="1080"><path pathLength="1" d="${d}"/></svg>
          <b class="bm-flight" style="offset-path:path('${d}')">${esc(number)}</b>
          <div class="bm-arrival"><em>${esc(title)}</em>${plate(st,id,'bm-win')}</div>` :
          `<div class="bm-place">${esc(place || '')} <small>${place === '2nd' ? 'Overall' : esc(title)}</small></div>
           ${Array.from({length:12},(_, n) => `<i style="--dx:${40+n*14}px;--dy:${(n*67)%230-72}px;--spin:${n*47}deg"></i>`).join('')}`}
      </div>`);
    }
    root.insertAdjacentHTML('beforeend', `<div class="bm-detail ${m.id.startsWith('L') ? 'bm-night' : ''}">
      <div class="bm-source"><em>${esc(m.title)}</em>${rows.join('')}</div>${ends.join('')}</div>`);
    fit(root);
    root.classList.add('bm-running');
    // Return to the actual re-seeded lineup, with new pairs settling together.
    for (const { field, to } of links) {
      if (to?.id === 'GF') {
        for (const path of root.querySelectorAll('path[data-to="GF"]')) {
          const length = path.getTotalLength();
          path.animate([
            { strokeDasharray: length, strokeDashoffset: length },
            { strokeDasharray: length, strokeDashoffset: 0 },
          ], { delay: 5520, duration: 850, easing: 'ease-in-out' });
        }
      }
      if (!to) continue;
      for (const key of field.matches) {
        const node = root.querySelector('[data-match="' + key + '"]');
        if (!node) continue;
        const groupY = (positions[field.matches[0]][1] + positions[field.matches.at(-1)][1]) / 2;
        node.animate([
          { translate: '-24px ' + (groupY - positions[key][1]) * .55 + 'px', opacity: .25 },
          { translate: '0 0', opacity: 1 },
        ], { delay: 5570, duration: 950, easing: 'cubic-bezier(.2,.7,.25,1)' });
      }
    }
    const detail = root.lastElementChild;
    detail.onanimationend = e => {
      if (e.target !== detail) return;
      root.classList.remove('bm-running');
      detail.remove();
    };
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
    root.classList.remove('bm-running');
    root.querySelector('.bm-detail')?.remove();
  }

  window.BracketMap = { render, play, fit, stop };
})();
