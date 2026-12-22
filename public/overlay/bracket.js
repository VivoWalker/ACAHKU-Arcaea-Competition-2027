(function () {
  'use strict';

  const esc = window.ArcaeaComponents.escapeHtml;
  const score = window.ArcaeaScoreRules.formatScore;
  const checkIn = p => p?.checkInNo == null ? '' : '#' + p.checkInNo;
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
  function connectorPath(fromId, fromSide, toId, toSide) {
    const fromPos = positions[fromId];
    const toPos = positions[toId];
    if (!fromPos || !toPos) return '';
    const [x, y] = fromPos;
    const [tx, ty] = toPos;
    const sy = y + (fromSide ? 24 : -24);
    const ey = ty + (toSide ? 24 : -24);
    return fromId === 'L-F'
      ? `M${x + 300} ${sy} Q1535 ${sy} 1535 ${sy - 55} V${ey + 40} Q1535 ${ey} 1575 ${ey}`
      : curve(x + 300, sy, tx + 16, ey);
  }
  const label = id => id === 'GF' ? 'Grand Final' :
    (id.startsWith('W') ? 'Winners ' : 'Losers ') + (id.endsWith('-F') ? 'Final' : id.slice(2, 4));

  function plate(st, id, style = '', value = '') {
    const p = id && st.qualifier.players.find(item => item.id === id);
    return playerPlate(p, style, value);
  }

  // Only renderer-owned attributes are passed here. Player fields remain escaped.
  function playerPlate(p, style = '', value = '', attrs = '') {
    return `<div class="bm-plate ${style}"${attrs ? ' ' + attrs : ''}><b>${esc(checkIn(p))}</b>
      <span>${esc(p?.name || '—')}</span>${value || attrs ? `<output>${esc(value)}</output>` : ''}</div>`;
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
      paths.push(`<path class="bm-guide${field.startsWith('L') ? ' bm-purple' : ''}" d="M${x} ${y} H${end} m-10 -7 l10 7 -10 7"/>`);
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
      const d = connectorPath(from.id, from.players.indexOf(id), to.id, to.players.indexOf(id));
      paths.push(`<path pathLength="1" data-to="${esc(to.id)}" class="${from.id.startsWith('L') ? 'bm-purple' : ''}" d="${d}"/>`);
    }
    return `<div class="bm"><div class="bm-map">
      <div class="bm-heading">Winners Bracket</div><div class="bm-heading bm-lower">Losers Bracket</div>
      <svg width="1920" height="1080">${paths.join('')}</svg>${nodes.join('')}</div></div>${header}`;
  }

  function play(viewport, st, matchId, covered, onFinish, previousMap) {
    const root = viewport.querySelector('.bm');
    const m = st.tournament.matches.find(item => item.id === matchId);
    if (!root || !m?.winnerId || m.status !== 'completed' || !Object.hasOwn(positions, matchId)) return;
    const allLinks = routes(st);
    const links = allLinks.filter(r => r.from === m);
    const ev = st.derived.matchEvaluations[m.id];
    const source = root.querySelector(`[data-match="${matchId}"]`);
    const destinations = [];
    if (!source) return;
    const scores = [];
    const rowY = [478, 602];
    const ends = [];
    for (const [i, id] of [m.winnerId, m.loserId].entries()) {
      if (!id) continue;
      const route = links.find(r => r.id === id);
      const side = m.players.indexOf(id);
      const total = m.scores[side].some(Number.isFinite) ? score(side ? ev.p2Total : ev.p1Total) : '';
      const place = st.derived.finalStandings.find(r => r.playerId === id)?.place;
      const purple = m.id.startsWith('L') || route?.field.id.startsWith('L');
      const tone = purple ? 'bm-purple' : '';
      scores[side] = total;
      if (route) {
        const { to, field } = route;
        const pool = allLinks.filter(r => !r.to && r.field === field);
        const node = to ? root.querySelector(`[data-match="${to.id}"]`) : root.querySelector(`[data-pool="${field.id}"]`);
        const index = to ? to.players.indexOf(id) : pool.findIndex(r => r.id === id);
        destinations[i] = node?.querySelectorAll('.bm-plate')[index];
      }
      const startY = rowY[side];
      const d = curve(880, startY, 1334, i ? 802 : 292);
      const number = checkIn(st.qualifier.players.find(p => p.id === id));
      const title = route ? (route.to?.title || label(route.field.id) + ' · Pairing') :
        place === '1st' ? 'Champion' : place ? 'Eliminated' : 'Withdrawn';
      ends.push(`<div style="--row:${startY}px" class="bm-route ${tone} ${i ? 'bm-second' : ''}">
        ${route || !i ? `<svg class="bm-trail" width="1920" height="1080" aria-hidden="true">
            <path pathLength="1" d="${d}"/>
          </svg>
          <b class="bm-flight" style="offset-path:path('${d}')">${esc(number)}</b>
          <div class="bm-arrival${route ? '' : ' bm-champion'}"><em>${esc(title)}</em>${route ? '' : plate(st,id,'bm-win')}</div>` :
          `<div class="bm-place">${esc(place || '')} <small>${place === '2nd' ? 'Overall' : esc(title)}</small></div>
           ${Array.from({length:12},(_, n) => `<i style="--dx:${40+n*14}px;--dy:${(n*67)%230-72}px;--spin:${n*47}deg"></i>`).join('')}`}
      </div>`);
    }
    root.insertAdjacentHTML('beforeend', `<div class="bm-detail">
      <div class="bm-focus-text">
        <div class="bm-source"><em>${esc(m.title)}</em></div>
        ${scores.map((value, side) => value ? `<output class="bm-total" style="top:${rowY[side]}px">${esc(value)}</output>` : '').join('')}
      </div>${ends.join('')}</div>`);
    const detail = root.lastElementChild;
    fit(detail);
    const map = root.querySelector('.bm-map');
    // On replay the old map is still mounted. A normal cue has already
    // detached it, so we can reuse it without copying the updated results.
    const outgoing = previousMap === map ? map.cloneNode(true) : previousMap;
    const origin = root.getBoundingClientRect();
    const scale = origin.width / root.offsetWidth;
    const easing = 'cubic-bezier(.36,0,.18,1)';
    const duration = 7200;
    const animate = (el, frames) => el.animate(frames, { duration, fill: 'both' });

    // Keep the heading and totals on one stationary layer. Only reveal
    // them while the plates are at their final size and position.
    const settled = .22;
    const returning = .78;
    animate(detail.querySelector('.bm-focus-text'), [
      { opacity: 0 }, { offset: settled + .01, opacity: 0, easing: 'ease-in-out' },
      { offset: settled + .13, opacity: 1 },
      { offset: returning - .09, opacity: 1, easing: 'ease-in-out' },
      { offset: returning - .01, opacity: 0 }, { opacity: 0 },
    ]);

    // Keep each live plate in its original node. Its own identity transform is
    // the exact landing position, even in a scaled preview or a waiting pool.
    const moves = [];
    function plan(el, x, centerY, zoom, landing, value) {
      const box = el.getBoundingClientRect();
      const dx = x - (box.left - origin.left) / scale;
      const dy = centerY - (box.top - origin.top) / scale - el.offsetHeight * zoom / 2;
      const transform = `translate(${dx}px,${dy}px) scale(${zoom})`;
      const name = el.querySelector('span');
      const fontSize = parseFloat(getComputedStyle(name).fontSize);
      moves.push({ el, transform, landing, value, name, fontSize, nameWidth: name.getBoundingClientRect().width / scale, width: el.offsetWidth });
    }
    source.querySelectorAll('.bm-plate').forEach((el, side) => {
      plan(el, 90, rowY[side], 2, 0, scores[side]);
    });
    destinations.forEach((el, i) => {
      if (el) plan(el, 1290, i ? 802 : 292, 1.8, i ? .62 : .42);
    });

    root.classList.add('bm-running');
    // The map fades in only after the plates land. Release opacity back to
    // each row's own style (including empty slots) before drawing the links.
    const overview = { delay: duration * .92, duration: 1100, easing: 'ease-in-out', fill: 'backwards' };
    const reveal = (el, options = overview) => el.animate([{ opacity: 0 }, {}], options);
    for (const { el, transform, landing, value, name, fontSize, nameWidth, width } of moves) {
      el.classList.add('bm-moving');
      const normal = { transform: 'none', width: width + 'px' };
      const expanded = { transform, width: landing ? normal.width : '400px' };
      const enter = landing ? [
        { ...expanded, opacity: 0 },
        { ...expanded, opacity: 0, offset: landing },
        { ...expanded, opacity: 1, offset: landing + .05 },
      ] : [
        { ...normal, opacity: 0 },
        { ...normal, opacity: 1, offset: outgoing ? .04 : .025, easing },
        { ...expanded, opacity: 1, offset: settled },
      ];
      animate(el, [
        ...enter, { ...expanded, opacity: 1, offset: returning, easing },
        { ...normal, offset: .915 }, { ...normal, offset: 1 },
      ]);
      const place = el.querySelector('output');
      if (place) reveal(place);
      if (landing) {
        el.classList.add('bm-target');
        if (landing > .5) el.classList.add('bm-later');
      }
      if (value) {
        const home = { maxWidth: nameWidth + 'px', fontSize: fontSize + 'px' };
        const wide = { maxWidth: '177px', fontSize: Math.min(24, fontSize * 177 / nameWidth) + 'px' };
        animate(name, [
          home, { ...home, offset: outgoing ? .04 : .025, easing }, { ...wide, offset: settled },
          { ...wide, offset: returning, easing }, { ...home, offset: .915 }, home,
        ]);
      }
    }
    for (const child of map.children) {
      if (child.tagName === 'svg') continue;
      if (child.querySelector('.bm-moving')) {
        if (child.matches('.bm-final')) reveal(child, { ...overview, pseudoElement: '::before' });
        for (const sibling of child.children) if (!sibling.classList.contains('bm-moving')) reveal(sibling);
      } else reveal(child);
    }
    if (outgoing) {
      outgoing.className = 'bm-outgoing';
      outgoing.setAttribute('aria-hidden', 'true');
      root.append(outgoing);
      // The original rows stay still until their replacements are opaque.
      // Release them before motion starts, then let the surrounding map recede.
      const oldSource = outgoing.querySelector(`[data-match="${matchId}"]`);
      oldSource?.animate([{ opacity: 1 }, { opacity: 0 }],
        { delay: 180, duration: 108, fill: 'both' });
      const fade = outgoing.animate([{ opacity: 1 }, { opacity: 0 }],
        { duration: 540, easing: 'ease-in-out', fill: 'both' });
      fade.onfinish = () => outgoing.remove();
    }
    // Focus trails move with the jewels. Bracket connectors wait for the overview.
    const lines = map.querySelector('svg');
    const linksStart = overview.delay + overview.duration;
    const finish = lines.animate([{ opacity: 0 }, { opacity: 1 }],
      { delay: linksStart, duration: 620, easing: 'ease-in-out', fill: 'both' });
    for (const path of lines.querySelectorAll('[data-to]')) {
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { delay: linksStart, duration: 620, easing, fill: 'both' });
    }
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
      const min = el.tagName === 'B' ? 14 : 17;
      return Math.max(min, Math.floor(parseFloat(getComputedStyle(el).fontSize) * width * scale / measured));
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
    for (const el of root.querySelectorAll('.bm-moving')) {
      el.classList.remove('bm-moving', 'bm-target', 'bm-later');
    }
    root.querySelector('.bm-detail')?.remove();
    root.querySelector('.bm-outgoing')?.remove();
  }

  window.BracketMap = {
    positions,
    curve,
    label,
    plate,
    playerPlate,
    routes,
    connectorPath,
    render,
    play,
    resume,
    fit,
    stop,
  };
})();
