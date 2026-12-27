window.RulesBriefing = (function () {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const formatCi = (v) => (v == null || v === '' ? '' : '#' + v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const seg = (t, start, end) => (end <= start ? (t >= start ? 1 : 0) : smoothstep((t - start) / (end - start)));

  // Smooth acceleration, with a longer deceleration for the final approach.
  const glide = (t, start, end) => {
    const u = clamp((t - start) / (end - start), 0, 1);
    return u * u * (6 - 8 * u + 3 * u * u);
  };

  // Stretch only the reading interval. Everything is seekable from elapsed time.
  function briefingTime(step, t) {
    if (step === 'D10') {
      // Gather, focus, sort, read both pairs, land, reconnect.
      if (t < 0.16) return t * 0.185 / 0.16;
      if (t < 0.24) return lerp(0.185, 0.20, (t - 0.16) / 0.08);
      if (t < 0.40) return t - 0.04;
      if (t < 0.68) return lerp(0.36, 0.50, (t - 0.40) / 0.28);
      if (t < 0.86) return lerp(0.50, 0.65, (t - 0.68) / 0.18);
      return lerp(0.65, 1, (t - 0.86) / 0.14);
    }
    if (step === 'D11') {
      // Reserve the last 22% for the parallel winners once the focus has settled.
      if (t >= 0.78) return lerp(0.88, 1, (t - 0.78) / 0.22);
      const focusEnd = 0.73 + (0.88 - 0.72) * 0.27 / 0.28;
      t *= focusEnd / 0.78;
      if (t < 0.61) return t * 0.70 / 0.61;
      if (t < 0.73) return lerp(0.70, 0.72, (t - 0.61) / 0.12);
      return lerp(0.72, 1, (t - 0.73) / 0.27);
    }
    return ['D9', 'D12', 'D13', 'D14'].includes(step) ? t : smoothstep(t);
  }

  // The number grows from the leading dot. The plate and name stay masked until then.
  function unfold(el, progress) {
    if (!el) return;
    const badge = glide(progress, 0, 0.36);
    const scroll = glide(progress, 0.31, 1);
    el.style.setProperty('--badge-scale', String(badge));
    el.style.setProperty('--unroll', String(scroll));
  }

  function resultFlash(el, kind, progress) {
    if (!el) return;
    const strength = seg(progress, 0, 0.21) - seg(progress, 0.26, 1);
    el.style.setProperty('--desaturate', String(0.85 * (1 - strength)));
    el.style.setProperty('--result-fill', strength > 0
      ? `rgb(${kind === 'win' ? '15 198 121' : kind === 'out' ? '237 49 83' : '245 155 37'} / ${strength * 0.78})`
      : 'transparent');
  }

  let rafId = 0;
  let activeKey = null;
  let prevRenderChapter = null;
  let prepareToken = 0;

  const DE_BRACKET_ASSETS = Object.freeze([
    '/assets/arcaea/bg/bg_select_light.jpg',
    '/assets/arcaea/bg/bg_select_dark.jpg',
    '/assets/arcaea/player/rating_0.png',
    '/assets/arcaea/player/rating_2.png',
    '/assets/arcaea/player/roomplayer-basic.png',
    '/assets/arcaea/song-select/scorelist_header.png',
    '/assets/arcaea/song-select/song_cell_lock.png',
  ]);

  function preloadAssets(urls, token, onReady) {
    if (typeof Image !== 'function' || !urls?.length) return;
    let remaining = urls.length;
    const settle = () => {
      remaining -= 1;
      if (remaining === 0 && token === prepareToken && typeof onReady === 'function') {
        onReady();
      }
    };
    urls.forEach((src) => {
      const img = new Image();
      const done = () => settle();
      img.onload = () => {
        if (typeof img.decode === 'function') img.decode().catch(() => {}).finally(done);
        else done();
      };
      img.onerror = done;
      // Cached images also dispatch load. Count each image only after decode or error.
      img.src = src;
    });
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    activeKey = null;
    prepareToken += 1;
  }

  function resolvePlan(st, D) {
    const b = st?.broadcast?.briefing;
    return D.normalizePlan(st?.derived?.briefingLockedPlan || b?.plan || null);
  }

  // All cue positions are a function of the server clock, including reverse seeks.
  const phase = (clock, cue, from = 0, to = 1) => glide(clock, cue - 1 + from, cue - 1 + to);
  const clockAt = (id, t) => Number(id.slice(1)) - 1 + t;
  function show(el, p, y = 0) {
    el.style.opacity = String(p);
    el.style.visibility = p > 0 ? 'visible' : 'hidden';
    el.style.transform = `translateY(${y}px)`;
  }

  function boardRow(ctx, r, rank) {
    return ctx.board.renderRow({ ...r, playerId: r.id, rank, songsPlayed: 3 },
      { confirmed: new Set(), compactName: r.name.length > 12 }, ctx);
  }

  function buildOverviewDom(ctx, plan, recap = false) {
    const { top8, grandFinal: gf } = ctx.D.DE_FIXTURE;
    const rows = recap && plan === 'plan-b' ? ctx.D.PLAN_B_FIXTURE.groupARows : ctx.D.PLAN_A_FIXTURE.stage1Rows;
    const place = (key, label) => `<div class="rb-place">${label}<b>${recap ? ctx.esc(gf.podium[key].name) : '◇'}</b></div>`;
    const line = (n, d, color) => `<path data-ov-line="${n}" d="${d}" stroke="${color}" pathLength="1" stroke-dasharray="1"/>`;
    return `<div class="rb-route">
      <svg viewBox="0 0 1920 1080" fill="none" stroke-width="4">
        ${line(1,'M628 562H708','#47849d')}
        ${line(2,'M976 562H1016V370H1056 M1016 562V730H1056','#47849d')}
        ${line(3,'M1216 422V678','#be537b')}
        ${line(3,'M1376 370H1416V730H1376 M1416 562H1456','#47849d')}
        ${line(3,'M1216 782V916H1456','#915185')}
      </svg>
      <div data-ov-node="qualifiers"><h2 class="bm-heading">Qualifiers</h2>
        ${rows.slice(0,4).map((r,i) => boardRow(ctx,r,i+1)).join('')}
        ${ctx.board.cutoffLine()}${boardRow(ctx,rows[4],5)}
      </div>
      <div data-ov-node="top8"><h2 class="bm-heading">Top 8</h2>${top8.map(r => `<div class="rb-seed">S${r.seed}<b>${recap ? ctx.esc(r.name) : '—'}</b></div>`).join('')}</div>
      <div data-ov-node="de"><h2 class="bm-heading">Double Elimination</h2>
        <div>Winners Bracket</div><small>First loss</small><div>Losers Bracket</div><small>Second loss · Out</small>
      </div>
      <div data-ov-node="champion"><h2 class="bm-heading">Grand Final</h2>${place('first','Champion')}${place('second','Runner-up')}${place('third','3rd Place')}</div>
    </div>`;
  }

  function applyOverview(root, stepId, rawT) {
    const focus = stepId === 'O2' ? smoothstep(rawT) : 0;
    ['qualifiers','top8','de','champion'].forEach((key,i) => {
      const node = root.querySelector(`[data-ov-node="${key}"]`);
      const p = stepId === 'O1' ? glide(rawT, i * .14, .56 + i * .14) : 1;
      node.style.opacity = String(p * (i ? lerp(1,.22,focus) : 1));
      node.style.transform = `translateY(${20*(1-p)}px) scale(${i ? 1 : 1+.07*focus})`;
    });
    root.querySelectorAll('[data-ov-line]').forEach(el => {
      const start = Number(el.dataset.ovLine) * .15;
      el.style.strokeDashoffset = String(stepId === 'O1' ? 1-glide(rawT,start,start+.42) : 0);
      el.style.opacity = String(1-.78*focus);
    });
  }

  function charts(ctx, list) {
    return list.map(s => `<div>${ctx.art(s)}${ctx.title(s.title)}${ctx.matchLevel(s)}</div>`).join('');
  }

  function buildQualifiers(ctx, split) {
    const a = ctx.D.PLAN_A_FIXTURE, b = ctx.D.PLAN_B_FIXTURE;
    // Ten examples include both sides of the cutoff and all eight qualifiers.
    const rows = (split ? b.callOrderRows : a.stage1Rows).slice(0,10);
    return `<div class="rb-qual ${split ? 'rb-groups' : ''}">
      <div class="rb-tracks">${charts(ctx,split ? b.charts : a.stage1Charts)}</div>
      ${split ? '' : `<div class="rb-tracks">${charts(ctx,a.revivalCharts)}</div>`}
      <div class="rb-labels"><h2 class="bm-heading"></h2><h2 class="bm-heading"></h2></div>
      ${ctx.board.cutoffLine()}${split ? ctx.board.cutoffLine() : ''}
      ${rows.map((r,i) => boardRow(ctx,r,i+1)).join('')}
      <div class="rb-labels rb-top-eight"><h2 class="bm-heading">Top 8</h2></div>
      <div class="rb-seeds">${ctx.D.DE_FIXTURE.top8.map(r => `<i class="rb-transfer" style="top:${93*(r.seed-1)+41}px"></i>`).join('')}${split ? '' : `<div class="rb-seed-slots" aria-hidden="true">${ctx.D.DE_FIXTURE.top8.map(r => `<div class="rb-seed-slot">S${r.seed}<span>—</span></div>`).join('')}</div>`}${ctx.D.DE_FIXTURE.top8.map(r => `<div class="rb-seed">S${r.seed}<b>${ctx.esc(r.name)}</b><span class="rb-origin">${r.seed<=4 ? 'Stage 1' : 'Revival'} · ${['1st','2nd','3rd','4th'][(r.seed-1)%4]}</span></div>`).join('')}</div>
    </div>`;
  }

  // Each cue shares its endpoints with its neighbours. Derive all positions
  // from the broadcast clock so seeking never needs a previous DOM snapshot.
  function applyQualifiers(root, id, t, ctx) {
    const clock = clockAt(id,t), split = id[0] === 'B';
    const at = (cue, a = 0, b = 1) => phase(clock,cue,a,b);
    const enter = at(1,0,.46), forkProgress = at(2), fresh = at(5,.14,.76);
    const finish = split ? at(6,.08,.46) : at(8,.33,.92);
    const clear = split ? at(6,0,.32) : at(8,.22,.54);
    const rows = split ? ctx.D.PLAN_B_FIXTURE.callOrderRows : ctx.D.PLAN_A_FIXTURE.stage1Rows;
    const labels = root.querySelectorAll('.rb-labels h2');
    const group = forkProgress*(1-clear), seeds = at(3);
    const change = split ? forkProgress : fresh;
    write(labels[0], split ? (forkProgress < .5 ? 'Call Order' : 'Odd · Group A') : (fresh < .5 ? 'Stage 1' : 'Revival'));
    write(labels[1],split ? 'Even · Group B' : 'Top 8');
    show(labels[0],enter*Math.abs(1-2*change)*(1-clear));
    if (split) labels[0].style.transform = `translateX(${465*(1-forkProgress)}px)`;
    show(labels[1],split ? group : enter*lerp(.48,1,seeds));
    if (!split) {
      labels[1].style.transform = `translateX(${-715*finish}px)`;
      const panel = root.querySelector('.rb-seeds');
      panel.style.transform = `translateX(${-965*finish}px)`;
      panel.style.width = 350+500*finish+'px';
    }
    show(root.querySelector('.rb-top-eight'),split ? at(6,.48,.88) : 0);
    root.querySelectorAll('.rb-tracks').forEach((track,k) => {
      Array.from(track.children).forEach((card,j) => {
        const delay = j*.09;
        const on = at(split ? 3 : k ? 5 : 1,delay+(k ? .25 : 0),delay+(k ? .82 : .49));
        const off = !split && !k ? at(5,delay,delay+.32) : clear;
        show(card,on*(1-off),24*(1-on)-20*off);
      });
    });
    const cut = split ? at(4,0,.42) : at(2,.7,.98)*(1-at(4,0,.25))+at(6,.78,1);
    root.querySelectorAll('.qs-cut').forEach((el,i) => {
      show(el,cut*(1-clear));
      el.style.transform = `scaleX(${.55+.45*cut})`;
      el.style.left = (i ? 995 : 70)+'px';
    });

    root.querySelectorAll('.qs-row').forEach((el,i) => {
      const r = rows[i], side = i%2, direct = !split && i<4;
      const start = split ? Math.floor(i/2) : direct ? i : i-4;
      const end = direct ? i : (split ? r.groupRank : r.revivalRank)-1;
      const slot = 2*end+side;
      const arrival = at(1,.07+i*.047,.55+i*.047);
      const sort = direct ? 0 : at(split ? 3 : 6,.41+.017*end,.79+.017*end);
      const crossing = 4*sort*(1-sort);
      const rising = end<start;
      const exit = direct ? at(4,i*.045,.27+i*.045) : split && end<4 ? 0 : clear;
      let x = 70, y = i*76;
      let merge = 0;
      if (split) {
        // Separate the two lanes before closing vertical gaps. Reverse this
        // order for the interleave so no pair ever shares a landing slot.
        const fork = at(2,i*.021,.48+i*.021);
        const pack = at(2,.48+start*.026,.89+start*.026);
        const spread = end<4 ? at(6,.18,.54) : 0;
        merge = end<4 ? at(6,.43+.046*slot,.67+.046*slot) : 0;
        x = lerp(535+(side ? 460 : -465)*fork,535,merge);
        y = lerp(lerp(y,76*start,pack)+76*(end-start)*sort+(end>=4 ? 44*cut : 0),slot*90,spread);
      } else if (!direct) {
        y += 44*at(2,.67,.94) - 348*at(4,.32+start*.025,.84+start*.025);
        y += (end-start)*76*sort + (end>=4 ? 44*at(6,.76,.97) : 0);
      }
      x += crossing*(rising ? 22 : -12) - 36*exit;
      el.style.transform = `translate(${x}px,${y+26*(1-arrival)}px)`;
      el.style.zIndex = rising && crossing>0 ? '2' : '1';
      el.style.opacity = String(arrival*(1-exit)*(rising ? 1 : 1-.52*crossing));
      el.style.setProperty('--highlight',rising ? crossing : 0);

      const reset = !split && !direct && fresh>=.5;
      const rank = sort>=.5 ? end : split && forkProgress>=.5 ? start : i;
      const rankAlpha = split ? Math.abs(1-2*forkProgress) : Math.abs(1-2*fresh);
      el.style.setProperty('--rank-alpha',rankAlpha*Math.abs(1-2*sort)*Math.abs(1-2*merge));
      write(el.querySelector('.rank-old'),reset && sort<.5 ? '—'
        : merge>=.5 ? r.group+(end+1) : String(rank+1).padStart(2,'0'));

      // Reveal each track separately. The running total is always the sum
      // of the visible integers, including during a partial count.
      const scores = reset ? r.revivalScores : r.scores;
      const countCue = split ? 3 : reset ? 6 : 2;
      const alpha = split ? 1 : Math.abs(1-2*fresh);
      el.style.setProperty('--score-alpha',alpha);
      let sum = 0;
      el.querySelectorAll('.qs-score').forEach((cell,k) => {
        const delay = (split ? .08 : 0)+.009*start+k*(countCue===2 ? .18 : .09);
        const p = at(countCue,delay,delay+(countCue===2 ? .28 : .21));
        const value = Math.round(scores[k]*p);
        sum += value;
        write(cell,p ? ctx.score(value) : '—');
        cell.style.transform = `translateY(${8*4*p*(1-p)}px)`;
      });
      const output = el.querySelector('output');
      const origin = split && end<4 ? at(6,.12,.49) : 0;
      output.style.opacity = String(alpha*Math.abs(1-2*origin));
      output.style.fontFamily = origin>=.5 ? 'var(--arc-font-ui)' : '';
      write(output,origin>=.5 ? 'Group '+r.group+' · '+['1st','2nd','3rd','4th'][end] : sum ? ctx.score(sum) : '—');
      const pulse = at(countCue,countCue===2 ? .55 : .34,countCue===2 ? .96 : .74);
      el.style.setProperty('--total-glow',4*pulse*(1-pulse));

      const advance = end<4 ? at(split ? 4 : direct ? 3 : 7,.08*end,.36+.08*end) : 0;
      const out = end>=4 ? at(split ? 5 : 8,0,split ? .55 : .21) : 0;
      const second = !split && !direct ? at(4,.32,.86)*(1-fresh) : 0;
      write(el.querySelector('small'),out ? 'Out' : advance ? (merge>=.5 ? 'Seed '+(slot+1) : 'Advance') : second ? 'Revival' : '');
      el.style.setProperty('--badge-alpha',Math.max(out,advance,second)*Math.abs(1-2*merge));
      el.style.setProperty('--qualified',advance);
      el.style.setProperty('--tied',out);
    });
    const tokens = root.querySelectorAll('.rb-transfer');
    const seedSlots = root.querySelectorAll('.rb-seed-slot');
    root.querySelectorAll('.rb-seed').forEach((el,i) => {
      const delay = .1*(i%4);
      const p = split ? 0 : at(i<4 ? 3 : 7,.12+delay,.7+delay);
      const token = tokens[i];
      const slide = split ? 0 : at(i<4 ? 3 : 7,delay,.52+delay);
      show(token,4*slide*(1-slide));
      token.style.transform = `translate(${-26}px,${(76*(i%4)-93*i-10)*(1-slide)}px) rotate(45deg)`;
      show(el,p);
      el.style.transform = `translate(${-22*(1-p)}px,${(-18)*(1-p)}px)`;
      if (seedSlots[i]) seedSlots[i].style.opacity = String(split ? 0 : enter * (1 - p));
      show(el.querySelector('.rb-origin'),split ? 0 : at(8,.63+.025*i,.82+.025*i));
    });
  }

  // ===================== CHAPTER 3: DOUBLE ELIMINATION (D1-D14) =====================
  const OFFICIAL_POSITIONS = Object.freeze({
    'W-R1-M1': [56, 211], 'W-R1-M2': [56, 335], 'W-R1-M3': [56, 459], 'W-R1-M4': [56, 583],
    'W-R2-M1': [550, 273], 'W-R2-M2': [550, 521], 'W-F': [1060, 397],
    'L-R1-M1': [56, 806], 'L-R1-M2': [56, 966],
    'L-R2-M1': [445, 806], 'L-R2-M2': [445, 966], 'L-R3': [834, 886], 'L-F': [1223, 886],
    GF: [1555, 535],
  });

  const OFFICIAL_META = Object.freeze({
    'W-R1-M1': { bracket: 'winners', title: "Winners' R1 · Match 1" },
    'W-R1-M2': { bracket: 'winners', title: "Winners' R1 · Match 2" },
    'W-R1-M3': { bracket: 'winners', title: "Winners' R1 · Match 3" },
    'W-R1-M4': { bracket: 'winners', title: "Winners' R1 · Match 4" },
    'W-R2-M1': { bracket: 'winners', title: "Winners' R2 · Match 1" },
    'W-R2-M2': { bracket: 'winners', title: "Winners' R2 · Match 2" },
    'L-R1-M1': { bracket: 'losers', title: "Losers' Entry · Match 1" },
    'L-R1-M2': { bracket: 'losers', title: "Losers' Entry · Match 2" },
    'W-F':     { bracket: 'winners', title: "Winners' Bracket Final" },
    'L-R2-M1': { bracket: 'losers', title: "Losers' R2 · Match 1" },
    'L-R2-M2': { bracket: 'losers', title: "Losers' R2 · Match 2" },
    'L-R3':    { bracket: 'losers', title: "Losers' Bracket R3" },
    'L-F':     { bracket: 'losers', title: "Losers' Bracket Final" },
    GF:        { bracket: 'grand-final', title: 'Grand Final' },
  });

  const OFFICIAL_GUIDE_STUBS = Object.freeze([
    ['W-R2', 369, 537, 397],
    ['W-F',  863, 1046, 397],
    ['GF',  1373, 1542, 397],
    ['L-R2', 369, 433, 886],
    ['L-R3', 758, 822, 886],
    ['L-F', 1147, 1211, 886],
  ]);

  function fallbackCurve(x, y, endX, endY) {
    const mid = (x + endX) / 2;
    return `M${x} ${y} C${mid} ${y} ${mid} ${endY} ${endX} ${endY}`;
  }

  function fallbackConnector(pos, fromId, fromSide, toId, toSide) {
    const fromPos = pos[fromId];
    const toPos = pos[toId];
    if (!fromPos || !toPos) return '';
    const [x, y] = fromPos;
    const [tx, ty] = toPos;
    const sy = y + (fromSide ? 24 : -24);
    const ey = ty + (toSide ? 24 : -24);
    return fromId === 'L-F'
      ? `M${x + 300} ${sy} Q1535 ${sy} 1535 ${sy - 55} V${ey + 40} Q1535 ${ey} 1575 ${ey}`
      : fallbackCurve(x + 300, sy, tx + 16, ey);
  }

  function buildDoubleElimDom(ctx) {
    const D = ctx.D;
    const BM = ctx.BracketMap || {};
    const pos = BM.positions || OFFICIAL_POSITIONS;
    const mkCurve = typeof BM.curve === 'function' ? BM.curve : fallbackCurve;
    const mkConn = typeof BM.connectorPath === 'function'
      ? BM.connectorPath
      : (a, b, c, d) => fallbackConnector(pos, a, b, c, d);
    const fix = D.DE_FIXTURE;
    const pBySeed = Object.fromEntries(fix.top8.map((p) => [p.seed, p]));
    const matchById = Object.fromEntries(fix.matches.map((m) => [m.id, m]));

    const plateHtml = BM.playerPlate || ((playerObj, extraCls = '', outputVal = '', attrs = '') => `
      <div class="bm-plate ${extraCls}" ${attrs}>
        <b>${ctx.esc(formatCi(playerObj?.checkInNo))}</b>
        <span>${ctx.esc(playerObj?.name || '—')}</span>
        <output>${ctx.esc(outputVal)}</output>
      </div>`);

    const nodeHtml = (id) => {
      const m = matchById[id];
      const meta = OFFICIAL_META[id];
      const [x, y] = pos[id];
      const lower = meta.bracket === 'losers';
      const isFinal = id === 'GF';
      const p1 = pBySeed[m.p1Seed];
      const p2 = pBySeed[m.p2Seed];
      return `<div class="bm-node ${lower ? 'bm-purple' : ''} ${isFinal ? 'bm-final' : ''}" data-match="${ctx.esc(id)}" style="left:${x}px;top:${y}px">
        <em>${ctx.esc(meta.title)}</em>
        ${plateHtml(p1, '', '', `data-de-plate="${id}-0" data-seed="${p1.seed}" data-name="${ctx.esc(p1.name)}" data-ci="${p1.checkInNo}"`)}
        ${plateHtml(p2, '', '', `data-de-plate="${id}-1" data-seed="${p2.seed}" data-name="${ctx.esc(p2.name)}" data-ci="${p2.checkInNo}"`)}
      </div>`;
    };

    const connSpecs = [
      ['r1-wr2', 'W-R1-M1', 1, 'W-R2-M1', 1, false],
      ['r1-wr2', 'W-R1-M2', 0, 'W-R2-M1', 0, false],
      ['r1-wr2', 'W-R1-M3', 0, 'W-R2-M2', 0, false],
      ['r1-wr2', 'W-R1-M4', 0, 'W-R2-M2', 1, false],
      ['wr2-wf', 'W-R2-M1', 0, 'W-F', 0, false],
      ['wr2-wf', 'W-R2-M2', 1, 'W-F', 1, false],
      ['lr1-lr2', 'L-R1-M1', 0, 'L-R2-M1', 0, true],
      ['lr1-lr2', 'L-R1-M2', 1, 'L-R2-M2', 1, true],
      ['lr2-lr3', 'L-R2-M1', 0, 'L-R3', 0, true],
      ['lr2-lr3', 'L-R2-M2', 0, 'L-R3', 1, true],
      ['wf-gf', 'W-F', 0, 'GF', 0, false],
      ['lr3-lf', 'L-R3', 1, 'L-F', 0, true],
      ['lf-gf', 'L-F', 1, 'GF', 1, true],
    ];

    const stubPaths = OFFICIAL_GUIDE_STUBS.map(([field, x, end, y]) =>
      `<path class="bm-guide" data-guide-stub="${field}" d="M${x} ${y} H${end} m-10 -7 l10 7 -10 7"/>`
    ).join('');

    const d9GuideD = mkCurve(356, 435, 575, 397);
    const gathers = [[8,235,307], [2,311,367], [4,559,487]];
    const dot = (id, d) => `<i class="bm-cue-dot" data-dot="${id}" style="offset-path:path('${d}');opacity:0"></i>`;
    const poolPaths = gathers.map(([seed,y,end]) =>
      `<path pathLength="1" stroke-dasharray="1" data-gather="${seed}" d="${mkCurve(356,y,575,end)}" style="opacity:0"/>`).join('');
    // Leave the bottom edge of W-F so the drop never loops back toward the GF line.
    const [wx, wy] = pos['W-F'];
    const [lx, ly] = pos['L-F'];
    const drop = `M${wx + 220} ${wy + 44} C${wx + 220} ${wy + 190} ${lx - 62} ${ly - 248} ${lx - 62} ${ly - 94} Q${lx - 62} ${ly + 24} ${lx + 25} ${ly + 24}`;
    const dots = dot('pool', d9GuideD) + dot('drop', drop)
      + gathers.map(([seed,y,end]) => dot('seed' + seed, mkCurve(356,y,575,end))).join('')
      + connSpecs.filter(([group]) => ['wr2-wf','lr1-lr2','lr2-lr3','wf-gf','lr3-lf'].includes(group))
        .map(([,from,side,to,slot]) => dot(to + '-' + slot, mkConn(from,side,to,slot))).join('');
    const connPaths = connSpecs.map(([group, fromId, fromSide, toId, toSide, purple]) =>
      `<path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" data-de-conn="${group}" data-slot="${toId}-${toSide}" data-to="${ctx.esc(toId)}" class="${purple ? 'bm-purple' : ''}" d="${mkConn(fromId, fromSide, toId, toSide)}" style="opacity:0"/>`
    ).join('');

    const nodesHtml = fix.matches.map((m) => nodeHtml(m.id)).join('');
    const wr2MidY = (pos['W-R2-M1'][1] + pos['W-R2-M2'][1]) / 2;
    const poolHtml = `<div class="bm-node bm-pool" data-pool="W-R2" style="left:${pos['W-R2-M1'][0]}px;top:${wr2MidY}px;opacity:0;visibility:hidden" data-visible="0">
      <em>Winners R2 · Pairing</em>
      <div data-de-pool-spacer style="height:72px"></div>
    </div>`;

    const reseedPlatesHtml = [8, 2, 3, 4].map((seed) => {
      const p = pBySeed[seed];
      return plateHtml(p, '', `Seed ${seed}`, `data-reseed-seed="${seed}" style="opacity:0;visibility:hidden"`);
    }).join('');

    // Focus details (D11 W-R2-M2 and D14 L-F) using exact official BracketMap coordinates & trails
    const d11WinD = mkCurve(880, 602, 1334, 292);
    const d11LoseD = mkCurve(880, 478, 1334, 802);
    const d14WinD = mkCurve(880, 602, 1334, 292);

    return `<div class="rb-de-wrap">
      <div class="bm bm-scrub" data-de-bm>
        <div class="bm-map" data-de-map>
          <div class="bm-heading">Winners Bracket</div>
          <div class="bm-heading bm-lower">Losers Bracket</div>
          <svg data-de-svg width="1920" height="1080" aria-hidden="true">
            ${stubPaths}
            <path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" data-guide="d9" d="${d9GuideD}" style="opacity:0"/>
            ${connPaths}
            ${poolPaths}
            <path pathLength="1" stroke-dasharray="1" data-drop d="${drop}" style="opacity:0"/>
          </svg>
          ${dots}
          ${poolHtml}
          ${nodesHtml}
        </div>
        <div class="bm-scrub-shade" data-de-shade></div>

        <div class="bm-reseed-veil" data-reseed-veil aria-hidden="true"></div>
        <div class="bm-reseed-layer" data-de-reseed>
          ${reseedPlatesHtml}
          <svg class="bm-reseed-brackets" width="1920" height="1080" data-de-reseed-svg style="opacity:0" aria-hidden="true">
            <path pathLength="1" stroke-dasharray="1" d="M 868 307 H 966 Q 976 307 976 317 V 477 Q 976 487 966 487 H 868" />
            <path pathLength="1" stroke-dasharray="1" d="M 868 367 H 894 Q 902 367 902 375 V 419 Q 902 427 894 427 H 868" />
            <g transform="translate(976 337)"><polygon points="-6,0 0,-6 6,0 0,6"/><text x="10" y="7">2 vs 8</text></g>
            <g transform="translate(902 397)"><polygon points="-6,0 0,-6 6,0 0,6"/><text x="10" y="7">3 vs 4</text></g>
          </svg>
          <div class="bm-reseed-tag" data-de-reseed-tag style="opacity:0">High vs Low</div>
        </div>

        <!-- D11 Focus Detail (W-R2-M2: Nozomi #17 vs Hekiru #8) -->
        <div class="bm-detail" data-detail="d11" style="opacity:0">
          <div class="bm-focus-text" data-d11-text style="opacity:0">
            <div class="bm-source"><em>Winners' R2 · Match 2</em></div>
            <output class="bm-total" style="top:478px">${ctx.esc(ctx.R.formatScore(matchById['W-R2-M2'].p1Score))}</output>
            <output class="bm-total" style="top:602px">${ctx.esc(ctx.R.formatScore(matchById['W-R2-M2'].p2Score))}</output>
          </div>
          <div class="bm-route" data-d11-win style="--row:602px;opacity:0">
            <svg class="bm-trail" width="1920" height="1080" aria-hidden="true">
              <path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="${d11WinD}" data-d11-win-path/>
            </svg>
            <b class="bm-flight" style="offset-path:path('${d11WinD}');opacity:0" data-d11-win-jewel></b>
            <div class="bm-arrival" data-d11-win-arr style="opacity:0"><em>Winners' Bracket Final</em></div>
          </div>
          <div class="bm-route bm-purple bm-second" data-d11-lose style="--row:478px;opacity:0">
            <svg class="bm-trail" width="1920" height="1080" aria-hidden="true">
              <path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="${d11LoseD}" data-d11-lose-path/>
            </svg>
            <b class="bm-flight" style="offset-path:path('${d11LoseD}');opacity:0" data-d11-lose-jewel></b>
            <div class="bm-arrival" data-d11-lose-arr style="opacity:0"><em>Losers' R2 · Match 2</em></div>
          </div>
        </div>

        <!-- D14 Focus Detail (L-F: Nozomi #17 vs Hekiru #8) -->
        <div class="bm-detail" data-detail="d14" style="opacity:0">
          <div class="bm-focus-text" data-d14-text style="opacity:0">
            <div class="bm-source"><em>Losers' Bracket Final</em></div>
            <output class="bm-total" style="top:478px">${ctx.esc(ctx.R.formatScore(matchById['L-F'].p1Score))}</output>
            <output class="bm-total" style="top:602px">${ctx.esc(ctx.R.formatScore(matchById['L-F'].p2Score))}</output>
          </div>
          <div class="bm-route bm-purple" data-d14-win style="--row:602px;opacity:0">
            <svg class="bm-trail" width="1920" height="1080" aria-hidden="true">
              <path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="${d14WinD}" data-d14-win-path/>
            </svg>
            <b class="bm-flight" style="offset-path:path('${d14WinD}');opacity:0" data-d14-win-jewel></b>
            <div class="bm-arrival" data-d14-win-arr style="opacity:0"><em>Grand Final</em></div>
          </div>
          <div class="bm-route bm-purple bm-second" data-d14-lose style="--row:478px;opacity:0">
            <div class="bm-place" data-d14-place style="opacity:0">3rd <small>Eliminated</small></div>
            ${Array.from({ length: 12 }, (_, n) => `<i data-d14-shard="${n}" style="opacity:0;--dx:${40 + n * 14}px;--dy:${(n * 67) % 230 - 72}px;--spin:${n * 47}deg"></i>`).join('')}
          </div>
        </div>


      </div>

    </div>`;
  }

  function applyDoubleElim(root, stepId, rawT, ctx) {
    const BM = ctx.BracketMap || {};
    const pos = BM.positions || OFFICIAL_POSITIONS;
    // Map elapsed server time to the choreography shared by the plates and paths.
    const t = briefingTime(stepId, rawT);
    // Keep the original cue numbers after retiring D2 through D8.
    const rel = Number(stepId.slice(1)) - 1;

    const shadeEl = root.querySelector('[data-de-shade]');
    const setVis = (el, op) => {
      if (!el) return;
      el.style.opacity = String(op);
      el.style.visibility = op > 0.005 ? 'visible' : 'hidden';
      el.dataset.visible = op > 0.005 ? '1' : '0';
    };

    const setSvgStroke = (el, show, drawP = 1, op = 1) => {
      if (!el) return;
      const visibleOp = show ? op : 0;
      el.style.opacity = String(visibleOp);
      el.style.strokeDashoffset = String(1 - clamp(drawP, 0, 1));
      el.dataset.visible = visibleOp > 0.005 ? '1' : '0';
    };

    // Helper: deterministically update an official .bm-node & its two .bm-plate children
    const updatePlate = (id, side, { populated = true, mode = 'normal', tag = '', opacity = 1, transform = 'none', width = '', moving = false, target = false }) => {
      const el = root.querySelector(`[data-de-plate="${id}-${side}"]`);
      if (!el) return;
      const bEl = el.querySelector('b');
      const spanEl = el.querySelector('span');
      const outEl = el.querySelector('output');
      const ci = formatCi(el.dataset.ci);
      const name = el.dataset.name || '—';
      if (bEl && bEl.textContent !== (populated ? ci : '')) bEl.textContent = populated ? ci : '';
      if (spanEl && spanEl.textContent !== (populated ? name : '—')) {
        spanEl.textContent = populated ? name : '—';
      }
      if (outEl && outEl.textContent !== (populated ? tag : '')) outEl.textContent = populated ? tag : '';
      el.classList.toggle('bm-empty', !populated);
      el.classList.toggle('rb-follow', populated && el.dataset.seed === '3');
      el.classList.toggle('bm-win', populated && mode === 'win');
      el.classList.toggle('bm-out', populated && mode === 'out');
      el.classList.toggle('bm-moving', Boolean(moving));
      el.classList.toggle('bm-target', Boolean(target));
      el.style.opacity = String(opacity);
      el.style.transform = transform;
      if (width) el.style.width = width;
      else el.style.removeProperty('width');
      el.dataset.populated = populated ? '1' : '0';
    };

    const updateNode = (id, { visible = 1, active = false, p0 = null, p1 = null, chromeOpacity = null, zIndex = '' }) => {
      const el = root.querySelector(`[data-match="${id}"]`);
      if (!el) return;
      el.classList.toggle('bm-active', Boolean(active));
      setVis(el, visible);
      el.style.zIndex = zIndex;
      const emEl = el.querySelector('em');
      if (emEl) emEl.style.opacity = String(chromeOpacity ?? 1);
      if (id === 'GF') el.style.setProperty('--final-frame', String(chromeOpacity ?? 1));
      if (p0) updatePlate(id, 0, p0);
      if (p1) updatePlate(id, 1, p1);
    };

    // Default plate helpers
    const neutral = (extra = {}) => ({ populated: true, mode: 'normal', tag: '', opacity: 1, transform: 'none', ...extra });
    const emptyPlate = (extra = {}) => ({ populated: false, mode: 'normal', tag: '', opacity: 1, transform: 'none', ...extra });
    const winPlate = (tag = '', extra = {}) => ({ populated: true, mode: 'win', tag, opacity: 1, transform: 'none', ...extra });
    const outPlate = (tag = '', extra = {}) => ({ populated: true, mode: 'out', tag, opacity: 1, transform: 'none', ...extra });

    const lead = (id, draw, expand) => {
      const dot = root.querySelector(`[data-dot="${id}"]`);
      if (!dot) return;
      dot.style.offsetDistance = `${100 * draw}%`;
      dot.style.opacity = String(seg(draw, 0, 0.04) * (1 - seg(expand, 0, 0.16)));
    };
    // Reset on every seek, including Previous and a new session on the same DOM.
    root.querySelectorAll('[data-dot]').forEach(dot => { dot.style.opacity = '0'; });
    root.querySelectorAll('[data-de-plate]').forEach(el => {
      unfold(el, 1);
      resultFlash(el, 'win', 0);
    });
    const slotEl = id => root.querySelector(`[data-de-plate="${id}"]`);
    const outcome = (id, kind, start, duration) => resultFlash(slotEl(id), kind, (t - start) / duration);

    // Reseed phase thresholds (shared by D9/D10)
    const d11FocusOutP = rel === 10 ? seg(t, 0.72, 0.80) : 0;
    const d11ReturnP = rel === 10 ? glide(t, 0.74, 0.88) : 0;
    const d11ZoomInP = rel === 10 ? (t <= 0.74 ? glide(t, 0.08, 0.22) : 1 - d11ReturnP) : 0;
    const d11BgAlpha = rel === 10 ? 1 - seg(t, 0, 0.08) + seg(t, 0.76, 0.88) : 1;

    const d14ReturnP = rel === 13 ? seg(t, 0.74, 0.88) : 0;
    const d14ZoomInP = rel === 13 ? (t <= 0.74 ? glide(t, 0.045, 0.20) : 1 - d14ReturnP) : 0;
    const d14BgAlpha = rel === 13 ? 1 - seg(t, 0, 0.18) + seg(t, 0.76, 0.88) : 1;

    const focusBgAlpha = rel === 10 ? d11BgAlpha : (rel === 13 ? d14BgAlpha : 1);
    if (shadeEl) {
      let shOp = 0;
      if (rel === 10) shOp = t <= 0.72 ? seg(t, 0, 0.18) : lerp(1, 0, d11FocusOutP);
      else if (rel === 13) shOp = t <= 0.72 ? seg(t, 0, 0.18) : lerp(1, 0, seg(t, 0.72, 0.80));
      shadeEl.style.opacity = String(shOp);
    }

    // Keep the travelling plates in one coordinate system while pulling focus.
    const closeUp = rel === 9 ? glide(rawT, 0.16, 0.24) - seg(rawT, 0.805, 0.86) : 0;
    const movers = root.querySelector('[data-de-reseed]');
    if (movers) {
      const pan = 95;
      movers.style.transform = closeUp > 0
        ? `translate(${pan * closeUp}px, ${153 * closeUp}px) scale(${1 + closeUp * 0.87})`
        : 'none';
    }
    const veil = root.querySelector('[data-reseed-veil]');
    if (veil) veil.style.opacity = String(closeUp);
    root.querySelectorAll('.bm-heading').forEach(el => {
      el.style.opacity = String(focusBgAlpha);
    });

    // ---- Pool & Reseed layer state (D9..D10) ----
    const poolEl = root.querySelector('[data-pool="W-R2"]');
    const poolSpacer = root.querySelector('[data-de-pool-spacer]');
    if (poolEl) {
      let poolOp = 0;
      let spacerH = 72;
      if (rel === 8) {
        poolOp = seg(t, 0.65, 0.92);
        spacerH = 72;
      } else if (rel === 9) {
        // Pool fades cleanly out BEFORE W-R1 winners converge into match order and BEFORE W-R2-M1/M2 fade in
        poolOp = 1 - seg(t, 0, 0.07);
        spacerH = lerp(72, 90, seg(t, 0, 0.07));
      }
      setVis(poolEl, poolOp);
      if (poolSpacer) poolSpacer.style.height = `${spacerH.toFixed(1)}px`;
    }

    // Reseed moving plates (S8, S2, S3, S4) coordinates across D9 & D10
    // The raised Seed 8 is the only card allowed to pass over another row.
    // Its neighbours close the gap in sequence as its centre passes each slot.
    const sorting = t < 0.50;
    const u = sorting ? clamp((t - 0.20) / 0.16, 0, 1) : clamp((t - 0.50) / 0.105, 0, 1);
    const lift = rel === 9 ? glide(u, 0, 0.18) - seg(u, 0.83, 1) : 0;
    const poolDraw = glide(t, 0.24, 0.55);
    const poolExpand = clamp((t - 0.55) / 0.32, 0, 1);
    if (rel === 8) lead('pool', poolDraw, poolExpand);
    const matchOrderY = { 8: 283, 2: 343, 3: 403, 4: 463 };
    const seedOrderY  = { 2: 283, 3: 343, 4: 403, 8: 463 };
    const landingY = { 2: 225, 8: 273, 3: 473, 4: 521 };

    [8, 2, 3, 4].forEach((seed) => {
      const rp = root.querySelector(`[data-reseed-seed="${seed}"]`);
      if (!rp) return;
      const outEl = rp.querySelector('output');
      let op = 0;
      let y = 373;
      let outOp = 1;
      let expand = 1;
      const raised = seed === 8 ? lift : 0;
      const gather = root.querySelector(`[data-gather="${seed}"]`);
      if (gather) setSvgStroke(gather, false);
      if (rel === 8 && seed === 3) {
        expand = poolExpand;
        op = t >= 0.55 ? 1 : 0;
      } else if (rel === 9 && t < 0.65) {
        op = 1;
        if (t < 0.20) {
          if (seed === 3) {
            y = lerp(373, matchOrderY[3], glide(t, 0.015, 0.115));
          } else {
            const delay = {8: 0, 2: 0.009, 4: 0.018}[seed];
            const draw = glide(t, 0.026 + delay, 0.095 + delay);
            expand = clamp((t - 0.095 - delay) / 0.072, 0, 1);
            lead('seed' + seed, draw, expand);
            setSvgStroke(gather, true, draw, 1 - seg(t, 0.14, 0.185));
            y = matchOrderY[seed];
            op = expand > 0 ? 1 : 0;
          }
        } else {
          const delay = sorting ? {2: 0.16, 3: 0.32, 4: 0.48} : {2: 0.17, 3: 0.42, 4: 0.22};
          const move = seed === 8 ? seg(u, 0.14, 0.86) : glide(u, delay[seed], delay[seed] + 0.45);
          y = sorting ? lerp(matchOrderY[seed], seedOrderY[seed], move)
            : lerp(seedOrderY[seed], landingY[seed], move);
          y -= 11 * raised;
          outOp = 1 - seg(t, 0.52, 0.61);
        }
      }
      setVis(rp, op);
      unfold(rp, expand);
      rp.style.zIndex = raised > 0 ? '2' : '0';
      rp.style.filter = raised > 0 ? `drop-shadow(0 ${9 * raised}px ${8 * raised}px rgb(26 12 52 / ${0.65 * raised}))` : 'none';
      rp.style.transform = `translate3d(550px, ${y.toFixed(1)}px, 0) scale(${1 + 0.055 * raised})`;
      if (outEl) outEl.style.opacity = String(outOp * seg(expand, 0.65, 1));
      // Highlight the extremes first, then the two remaining seeds.
      const offset = seed === 2 || seed === 8 ? 0 : 0.031;
      const highlight = rel === 9 ? seg(t, 0.36 + offset, 0.38 + offset) - seg(t, 0.48, 0.50) : 0;
      rp.style.setProperty('--pair-light', String(highlight));
    });

    const brkSvg = root.querySelector('[data-de-reseed-svg]');
    const brkTag = root.querySelector('[data-de-reseed-tag]');
    const brkOp = rel === 9 ? seg(t, 0.36, 0.38) - seg(t, 0.48, 0.50) : 0;
    setVis(brkSvg, brkOp);
    if (brkSvg) {
      brkSvg.querySelectorAll('path').forEach((line, i) => {
        line.style.strokeDashoffset = String(1 - glide(t, 0.36 + i * 0.031, 0.395 + i * 0.031));
      });
      brkSvg.querySelectorAll('g').forEach((label, i) => {
        label.style.opacity = String(seg(t, 0.375 + i * 0.031, 0.395 + i * 0.031));
      });
    }
    const tagIn = glide(t, 0.115, 0.20);
    const tagOut = seg(t, 0.48, 0.50);
    setVis(brkTag, rel === 9 ? tagIn - tagOut : 0);
    if (brkTag) brkTag.style.transform = `translateX(${18 * (tagIn - 1 + tagOut)}px)`;

    // ---- W-R1 Nodes (M1, M2, M3, M4) ----
    const r1SettledAll = rel >= 10 || (rel === 9 && t >= 0.01);
    const m3Settled = rel >= 9 || (rel === 8 && t >= 0.25);

    updateNode('W-R1-M1', {
      visible: focusBgAlpha,
      p0: r1SettledAll ? outPlate() : neutral(),
      p1: r1SettledAll ? winPlate() : neutral(),
    });
    updateNode('W-R1-M2', {
      visible: focusBgAlpha,
      p0: r1SettledAll ? winPlate() : neutral(),
      p1: r1SettledAll ? outPlate() : neutral(),
    });
    updateNode('W-R1-M3', {
      visible: focusBgAlpha,
      active: rel < 8 || (rel === 8 && t < 0.25),
      p0: m3Settled ? winPlate() : neutral(),
      p1: m3Settled ? outPlate() : neutral(),
    });
    updateNode('W-R1-M4', {
      visible: focusBgAlpha,
      p0: r1SettledAll ? winPlate() : neutral(),
      p1: r1SettledAll ? outPlate() : neutral(),
    });

    // ---- W-R2 Nodes (strictly hidden while Pool/Reseed active in D9/D10 < 0.54) ----
    const wr2PlaceOp = rel < 8 ? 1 : (rel === 8 ? lerp(1, 0, seg(t, 0.05, 0.38)) : 0);
    const wr2PairedInP = rel === 9 ? seg(t, 0.60, 0.65) : (rel >= 10 ? 1 : 0);
    const wr2ShowPaired = rel >= 10 || (rel === 9 && t >= 0.54);
    const wr2Vis = wr2ShowPaired ? wr2PairedInP : wr2PlaceOp;
    const wr2PlatePop = wr2ShowPaired;
    const wr2NodePlatesReady = rel >= 10 || (rel === 9 && t >= 0.65);
    const wr2DoneAll = rel >= 11 || (rel === 10 && t >= 0.85);

    updateNode('W-R2-M1', {
      visible: (rel === 10 ? d11BgAlpha : focusBgAlpha) * wr2Vis,
      p0: !wr2PlatePop ? emptyPlate() : (wr2DoneAll ? winPlate('', { opacity: wr2NodePlatesReady ? 1 : 0 }) : neutral({ opacity: wr2NodePlatesReady ? 1 : 0 })),
      p1: !wr2PlatePop ? emptyPlate() : (wr2DoneAll ? outPlate('', { opacity: wr2NodePlatesReady ? 1 : 0 }) : neutral({ opacity: wr2NodePlatesReady ? 1 : 0 })),
    });

    // W-R2-M2: Zoomed focus actor during D11!
    const d11ValeWins = rel >= 11 || (rel === 10 && t >= 0.22);
    const d11MiraLost = rel >= 11 || (rel === 10 && t >= 0.46);
    const wr2m2Transform0 = d11ZoomInP > 0
      ? `translate(${-460 * d11ZoomInP}px, ${-43 * d11ZoomInP}px) scale(${lerp(1, 2, d11ZoomInP)})`
      : 'none';
    const wr2m2Transform1 = d11ZoomInP > 0
      ? `translate(${-460 * d11ZoomInP}px, ${33 * d11ZoomInP}px) scale(${lerp(1, 2, d11ZoomInP)})`
      : 'none';
    const wr2m2Width = d11ZoomInP > 0 ? `${lerp(310, 400, d11ZoomInP).toFixed(1)}px` : '';

    updateNode('W-R2-M2', {
      visible: rel === 10 ? wr2Vis : (focusBgAlpha * wr2Vis),
      zIndex: rel === 10 ? '3' : '',
      chromeOpacity: rel === 10 ? d11BgAlpha : 1,
      active: (rel === 9 && t >= 0.65) || (rel === 10 && t < 0.74),
      p0: !wr2PlatePop
        ? emptyPlate()
        : (d11MiraLost
            ? outPlate('', { opacity: wr2NodePlatesReady ? 1 : 0, transform: wr2m2Transform0, width: wr2m2Width, moving: rel === 10 })
            : neutral({ opacity: wr2NodePlatesReady ? 1 : 0, transform: wr2m2Transform0, width: wr2m2Width, moving: rel === 10 })),
      p1: !wr2PlatePop
        ? emptyPlate()
        : (d11ValeWins
            ? winPlate('', { opacity: wr2NodePlatesReady ? 1 : 0, transform: wr2m2Transform1, width: wr2m2Width, moving: rel === 10 })
            : neutral({ opacity: wr2NodePlatesReady ? 1 : 0, transform: wr2m2Transform1, width: wr2m2Width, moving: rel === 10 })),
    });

    // ---- L-R1-M1 & L-R1-M2 ----
    const lr1ShowPaired = rel >= 10 || (rel === 9 && t >= 0.54);
    const lr1Vis = rel === 9
      ? 1 - seg(t, 0.49, 0.54) + seg(t, 0.54, 0.65)
      : focusBgAlpha;
    const lr1Done = rel >= 11 || (rel === 10 && t >= 0.85);

    updateNode('L-R1-M1', {
      visible: lr1Vis,
      p0: !lr1ShowPaired ? emptyPlate() : (lr1Done ? winPlate() : neutral()),
      p1: !lr1ShowPaired ? emptyPlate() : (lr1Done ? outPlate('7th–8th') : neutral()),
    });
    updateNode('L-R1-M2', {
      visible: lr1Vis,
      p0: !lr1ShowPaired ? emptyPlate() : (lr1Done ? outPlate('7th–8th') : neutral()),
      p1: !lr1ShowPaired ? emptyPlate() : (lr1Done ? winPlate() : neutral()),
    });

    // ---- W-F ----
    const wfTopPop = rel >= 11 || (rel === 10 && t >= 0.93);
    const wfValeArrived = rel >= 11 || (rel === 10 && t >= 0.36);
    const wfDone = rel >= 13 || (rel === 12 && t >= 0.24);
    const wfTopAlpha = d11BgAlpha;
    const wfBotZoom = rel === 10 && wfValeArrived ? (t <= 0.74 ? 1 : 1 - d11ReturnP) : 0;
    const wfBotTransform = wfBotZoom > 0 ? `translate(${230 * wfBotZoom}px, ${-148 * wfBotZoom}px) scale(${lerp(1, 1.8, wfBotZoom)})` : 'none';

    updateNode('W-F', {
      visible: rel === 10 ? (wfValeArrived ? 1 : d11BgAlpha) : focusBgAlpha,
      zIndex: rel === 10 && wfValeArrived ? '3' : '',
      chromeOpacity: rel === 10 ? d11BgAlpha : 1,
      p0: !wfTopPop ? emptyPlate({ opacity: wfTopAlpha }) : (wfDone ? winPlate('', { opacity: wfTopAlpha }) : neutral({ opacity: wfTopAlpha })),
      p1: !wfValeArrived
        ? emptyPlate({ opacity: rel === 10 ? d11BgAlpha : 1 })
        : (wfDone
            ? outPlate()
            : neutral({ transform: wfBotTransform, moving: rel === 10, target: rel === 10 })),
    });

    // ---- L-R2-M1 & L-R2-M2 ----
    const lr2Pop = rel >= 11 || (rel === 10 && t >= 0.93);
    const lr2MiraArrived = rel >= 11 || (rel === 10 && t >= 0.62);
    const lr2Done = rel >= 12 || (rel === 11 && t >= 0.24);
    const lr2VisOther = focusBgAlpha;
    const lr2MiraZoom = rel === 10 && lr2MiraArrived ? (t <= 0.74 ? 1 : 1 - d11ReturnP) : 0;
    const lr2MiraTransform = lr2MiraZoom > 0 ? `translate(${845 * lr2MiraZoom}px, ${-159 * lr2MiraZoom}px) scale(${lerp(1, 1.8, lr2MiraZoom)})` : 'none';

    updateNode('L-R2-M1', {
      visible: lr2VisOther,
      p0: !lr2Pop ? emptyPlate() : (lr2Done ? winPlate() : neutral()),
      p1: !lr2Pop ? emptyPlate() : (lr2Done ? outPlate('5th–6th') : neutral()),
    });
    updateNode('L-R2-M2', {
      visible: rel === 10 ? (lr2MiraArrived ? 1 : d11BgAlpha) : focusBgAlpha,
      zIndex: rel === 10 && lr2MiraArrived ? '3' : '',
      chromeOpacity: rel === 10 ? lr2VisOther : 1,
      active: (rel === 10 && t >= 0.99) || (rel === 11 && t < 0.70),
      p0: !lr2MiraArrived
        ? emptyPlate({ opacity: lr2VisOther })
        : (lr2Done
            ? winPlate()
            : neutral({ transform: lr2MiraTransform, moving: rel === 10, target: rel === 10 })),
      p1: !lr2Pop ? emptyPlate({ opacity: lr2VisOther }) : (lr2Done ? outPlate('5th–6th', { opacity: lr2VisOther }) : neutral({ opacity: lr2VisOther })),
    });

    // ---- L-R3 ----
    const lr3Pop = rel >= 12 || (rel === 11 && t >= 0.58);
    const lr3PopAlpha = rel === 11 ? seg(t, 0.58, 0.70) : 1;
    const lr3Done = rel >= 13 || (rel === 12 && t >= 0.24);
    updateNode('L-R3', {
      visible: rel === 10 ? d11BgAlpha : focusBgAlpha,
      active: (rel === 11 && t >= 0.90) || (rel === 12 && t < 0.70),
      p0: !lr3Pop ? emptyPlate() : (lr3Done ? outPlate('4th') : neutral({ opacity: lr3PopAlpha })),
      p1: !lr3Pop || (rel === 11 && t < 0.61) ? emptyPlate() : (lr3Done ? winPlate() : neutral({ opacity: lr3PopAlpha })),
    });

    // ---- L-F ----
    const lfPop = rel >= 13 || (rel === 12 && t >= 0.58);
    const lfPopAlpha = rel === 12 ? seg(t, 0.58, 0.70) : 1;
    const d14ValeWins = rel === 13 && t >= 0.20;
    const d14MiraOut = rel === 13 && t >= 0.46;
    const d14MiraTag = rel === 13 && t >= 0.78 ? '3rd' : '';
    const lfTransform0 = d14ZoomInP > 0
      ? `translate(${(90 - pos['L-F'][0]) * d14ZoomInP}px, ${(430 - (pos['L-F'][1] - 48)) * d14ZoomInP}px) scale(${lerp(1, 2, d14ZoomInP)})`
      : 'none';
    const lfTransform1 = d14ZoomInP > 0
      ? `translate(${(90 - pos['L-F'][0]) * d14ZoomInP}px, ${(554 - pos['L-F'][1]) * d14ZoomInP}px) scale(${lerp(1, 2, d14ZoomInP)})`
      : 'none';
    const lfWidth = d14ZoomInP > 0 ? `${lerp(310, 400, d14ZoomInP).toFixed(1)}px` : '';

    updateNode('L-F', {
      visible: rel === 13 ? 1 : (rel === 10 ? d11BgAlpha : 1),
      zIndex: rel === 13 ? '3' : '',
      chromeOpacity: rel === 13 ? d14BgAlpha : 1,
      active: (rel === 12 && t >= 0.92) || (rel === 13 && t < 0.74),
      p0: !lfPop
        ? emptyPlate()
        : (d14MiraOut
            ? outPlate(d14MiraTag, { transform: lfTransform0, width: lfWidth, moving: rel === 13 })
            : neutral({ opacity: lfPopAlpha, transform: lfTransform0, width: lfWidth, moving: rel === 13 })),
      p1: !lfPop
        ? emptyPlate()
        : (d14ValeWins
            ? winPlate('', { transform: lfTransform1, width: lfWidth, moving: rel === 13 })
            : neutral({ opacity: lfPopAlpha, transform: lfTransform1, width: lfWidth, moving: rel === 13 })),
    });

    // ---- GF ----
    const gfTopPop = rel >= 13 || (rel === 12 && t >= 0.59);
    const gfTopAlpha = rel === 13 ? d14BgAlpha : 1;
    const gfValeArrived = rel === 13 && t >= 0.38;
    const gfBotAlpha = gfValeArrived ? 1 : 0;
    const gfBotZoom = gfValeArrived ? (t <= 0.74 ? 1 : 1 - d14ReturnP) : 0;
    const gfBotTransform = gfBotZoom > 0
      ? `translate(${(1290 - pos.GF[0]) * gfBotZoom}px, ${(292 - 48 * 1.8 / 2 - pos.GF[1]) * gfBotZoom}px) scale(${lerp(1, 1.8, gfBotZoom)})`
      : 'none';

    updateNode('GF', {
      visible: rel === 13 ? (gfValeArrived ? 1 : d14BgAlpha) : (rel === 10 ? d11BgAlpha : 1),
      zIndex: rel === 13 && gfValeArrived ? '3' : '',
      chromeOpacity: rel === 13 ? d14BgAlpha : 1,
      p0: !gfTopPop ? emptyPlate({ opacity: gfTopAlpha }) : neutral({ opacity: gfTopAlpha }),
      p1: !gfValeArrived
        ? emptyPlate({ opacity: rel === 13 ? d14BgAlpha : 1 })
        : neutral({ opacity: gfBotAlpha, transform: gfBotTransform, moving: rel === 13, target: rel === 13 }),
    });

    // Overview guides and persistent connections. Active arrivals below drive their own line.
    const showStub = (field, cond, fadeOp = 1) => {
      const el = root.querySelector(`[data-guide-stub="${field}"]`);
      if (el) el.style.opacity = cond ? String(fadeOp * 0.72 * focusBgAlpha) : '0';
    };
    showStub('W-R2', rel < 8 || (rel === 8 && t < 0.42), rel === 8 ? 1 - seg(t, 0.18, 0.42) : 1);
    showStub('W-F', rel < 10 || (rel === 10 && t < 0.74),
      rel === 9 ? 1 - seg(t, 0.16, 0.20) + seg(t, 0.65, 0.75) : 1);
    showStub('L-R2', rel < 10 || (rel === 10 && t < 0.74));
    showStub('L-R3', rel <= 11, rel === 11 ? 1 - seg(t, 0.20, 0.32) : 1);
    showStub('L-F', rel <= 12, rel === 12 ? 1 - seg(t, 0.20, 0.32) : 1);
    showStub('GF', rel <= 12, rel === 12 ? 1 - seg(t, 0.20, 0.32) : 1);

    const d9Guide = root.querySelector('[data-guide="d9"]');
    if (d9Guide) {
      if (rel === 8) {
        setSvgStroke(d9Guide, true, poolDraw, 1);
      } else if (rel === 9) {
        const ret = glide(t, 0.005, 0.16);
        setSvgStroke(d9Guide, ret < 1, 1 - ret, 1 - ret);
      } else {
        setSvgStroke(d9Guide, false, 0, 0);
      }
    }

    const updateConnGroup = (group, show, drawP = 1, op = 1) => {
      root.querySelectorAll(`[data-de-conn="${group}"]`).forEach((p) => {
        setSvgStroke(p, show, drawP, op);
      });
    };
    updateConnGroup('r1-wr2', rel > 9 || (rel === 9 && t >= 0.65), rel === 9 ? glide(t, 0.66, 1) : 1, focusBgAlpha);
    updateConnGroup('wr2-wf', rel > 10 || (rel === 10 && t >= 0.88), rel === 10 ? seg(t, 0.88, 1) : 1, d14BgAlpha);
    updateConnGroup('lr1-lr2', rel > 10 || (rel === 10 && t >= 0.88), rel === 10 ? seg(t, 0.88, 1) : 1, d14BgAlpha);
    updateConnGroup('lr2-lr3', rel > 11 || (rel === 11 && t >= 0.72), rel === 11 ? seg(t, 0.72, 1) : 1, d14BgAlpha);
    updateConnGroup('wf-gf', rel > 12 || (rel === 12 && t >= 0.72), rel === 12 ? seg(t, 0.72, 1) : 1, d14BgAlpha);
    updateConnGroup('lr3-lf', rel > 12 || (rel === 12 && t >= 0.72), rel === 12 ? seg(t, 0.72, 1) : 1, d14BgAlpha);
    updateConnGroup('lf-gf', rel === 13 && t >= 0.88, rel === 13 ? seg(t, 0.88, 1) : 0, 1);

    // Route the overview winners using the actual bracket paths, including lower rounds.
    const arrival = (id, start, end, finish, drop = false) => {
      const draw = glide(t, start, end);
      const expand = clamp((t - end) / (finish - end), 0, 1);
      const path = root.querySelector(drop ? '[data-drop]' : `[data-slot="${id}"]`);
      setSvgStroke(path, t >= start, draw, drop ? 1 - seg(t, finish, 1) : 1);
      lead(drop ? 'drop' : id, draw, expand);
      const target = slotEl(id);
      if (target && t >= start) {
        target.style.opacity = String(t >= end ? 1 : 1 - seg(t, start, end));
        unfold(target, t >= end ? expand : 1);
      }
    };
    setSvgStroke(root.querySelector('[data-drop]'), false);
    const result = (match, side, start, duration) => {
      outcome(match + '-' + side, 'win', start, duration);
      outcome(match + '-' + (1 - side), match.startsWith('L-') ? 'out' : 'drop', start, duration);
    };
    if (rel === 8) result('W-R1-M3', 0, 0.23, 0.18);
    if (rel === 9) {
      result('W-R1-M1', 1, 0.01, 0.065);
      result('W-R1-M2', 0, 0.01, 0.065);
      result('W-R1-M4', 0, 0.01, 0.065);
    }
    if (rel === 10) {
      outcome('W-R2-M2-1', 'win', 0.22, 0.10);
      outcome('W-R2-M2-0', 'drop', 0.46, 0.10);
      result('W-R2-M1', 0, 0.85, 0.065);
      result('L-R1-M1', 0, 0.85, 0.065);
      result('L-R1-M2', 1, 0.85, 0.065);
      arrival('W-F-0', 0.88, 0.93, 0.995);
      arrival('L-R2-M1-0', 0.88, 0.93, 0.995);
      arrival('L-R2-M2-1', 0.88, 0.93, 0.995);
      unfold(slotEl('W-F-1'), wfValeArrived ? (t - 0.36) / 0.10 : 1);
      unfold(slotEl('L-R2-M2-0'), lr2MiraArrived ? (t - 0.62) / 0.10 : 1);
    }
    if (rel === 11) {
      result('L-R2-M1', 0, 0.24, 0.18);
      result('L-R2-M2', 0, 0.24, 0.18);
      arrival('L-R3-0', 0.31, 0.58, 0.85);
      arrival('L-R3-1', 0.34, 0.61, 0.88);
    }
    if (rel === 12) {
      result('L-R3', 1, 0.24, 0.17);
      result('W-F', 0, 0.24, 0.17);
      arrival('L-F-0', 0.32, 0.58, 0.82);
      arrival('GF-0', 0.33, 0.59, 0.83);
      arrival('L-F-1', 0.29, 0.65, 0.89, true);
    }
    if (rel === 13) {
      outcome('L-F-1', 'win', 0.20, 0.12);
      outcome('L-F-0', 'out', 0.46, 0.15);
      unfold(slotEl('GF-1'), gfValeArrived ? (t - 0.38) / 0.12 : 1);
    }

    // ---- Focus Detail Overlays (D11 & D14) ----
    const d11Detail = root.querySelector('[data-detail="d11"]');
    if (d11Detail) {
      const show11 = rel === 10 && t < 0.84;
      setVis(d11Detail, show11 ? (t <= 0.72 ? 1 : 1 - d11FocusOutP) : 0);
      if (show11) {
        const d11Text = root.querySelector('[data-d11-text]');
        const winRoute = root.querySelector('[data-d11-win]');
        const winPath = root.querySelector('[data-d11-win-path]');
        const winJewel = root.querySelector('[data-d11-win-jewel]');
        const winArr = root.querySelector('[data-d11-win-arr]');
        const loseRoute = root.querySelector('[data-d11-lose]');
        const losePath = root.querySelector('[data-d11-lose-path]');
        const loseJewel = root.querySelector('[data-d11-lose-jewel]');
        const loseArr = root.querySelector('[data-d11-lose-arr]');

        const textOp = t <= 0.70 ? seg(t, 0.14, 0.24) : 1 - d11FocusOutP;
        if (d11Text) d11Text.style.opacity = String(textOp);

        // The same dot-to-badge handoff on both routes, mirrored in colour.
        const trail = (route, path, dot, label, start, end) => {
          const draw = glide(t, start, end);
          setVis(route, t >= start ? 1 - d11FocusOutP : 0);
          setSvgStroke(path, t >= start, draw, 1);
          if (dot) {
            dot.style.offsetDistance = `${(draw * 100).toFixed(1)}%`;
            dot.style.opacity = String(seg(draw, 0, 0.075) * (1 - seg(t, end, end + 0.018)));
          }
          if (label) label.style.opacity = String(seg(t, end, end + 0.08));
        };
        trail(winRoute, winPath, winJewel, winArr, 0.22, 0.36);
        trail(loseRoute, losePath, loseJewel, loseArr, 0.48, 0.62);
      }
    }

    const d14Detail = root.querySelector('[data-detail="d14"]');
    if (d14Detail) {
      const show14 = rel === 13 && t < 0.84;
      const d14OutP = rel === 13 ? seg(t, 0.72, 0.80) : 0;
      setVis(d14Detail, show14 ? (t <= 0.72 ? 1 : 1 - d14OutP) : 0);
      if (show14) {
        const d14Text = root.querySelector('[data-d14-text]');
        const wRoute = root.querySelector('[data-d14-win]');
        const wPath = root.querySelector('[data-d14-win-path]');
        const wJewel = root.querySelector('[data-d14-win-jewel]');
        const wArr = root.querySelector('[data-d14-win-arr]');
        const lRoute = root.querySelector('[data-d14-lose]');
        const lPlace = root.querySelector('[data-d14-place]');

        if (d14Text) d14Text.style.opacity = String(t <= 0.70 ? seg(t, 0.14, 0.24) : 1 - d14OutP);
        const pw = glide(t, 0.20, 0.38);
        setVis(wRoute, t >= 0.20 ? (t <= 0.72 ? 1 : 1 - d14OutP) : 0);
        setSvgStroke(wPath, t >= 0.20, pw, 1);
        if (wJewel) {
          wJewel.style.offsetDistance = `${(pw * 100).toFixed(1)}%`;
          wJewel.style.opacity = String(t >= 0.20 && t <= 0.46 ? Math.min(seg(t, 0.20, 0.24), 1 - seg(t, 0.38, 0.398)) : 0);
        }
        if (wArr) wArr.style.opacity = String(t >= 0.36 ? (t <= 0.72 ? seg(t, 0.36, 0.45) : 1 - d14OutP) : 0);

        setVis(lRoute, t >= 0.46 ? (t <= 0.72 ? 1 : 1 - d14OutP) : 0);
        const pp = seg(t, 0.46, 0.56);
        if (lPlace) {
          lPlace.style.opacity = String(t <= 0.70 ? pp : 1 - d14OutP);
          lPlace.style.transform = `translateX(${lerp(-36, 0, pp).toFixed(1)}px)`;
        }
        const ps = seg(t, 0.46, 0.74);
        root.querySelectorAll('[data-d14-shard]').forEach((sh) => {
          const opSh = t >= 0.46 && t <= 0.74 ? Math.min(seg(t, 0.46, 0.50), 1 - seg(t, 0.68, 0.74)) : 0;
          sh.style.opacity = String(opSh);
          const dx = parseFloat(sh.style.getPropertyValue('--dx') || '40');
          const dy = parseFloat(sh.style.getPropertyValue('--dy') || '0');
          const sp = parseFloat(sh.style.getPropertyValue('--spin') || '0');
          sh.style.transform = `translate(${(dx * ps).toFixed(1)}px, ${(dy * ps).toFixed(1)}px) rotate(${(sp * ps).toFixed(1)}deg)`;
        });
      }
    }
  }

  // ===================== CHAPTER 4: GRAND FINAL (F1-F9) =====================
  const finalistScale = 1.55;

  function buildGrandFinalDom(ctx, plan, eventTitle) {
    const { top8, grandFinal: gf } = ctx.D.DE_FIXTURE;
    const winners = [gf.podium.first,gf.podium.second,gf.podium.third];
    const places = { 'L-R3': '4th', 'L-R2': '5th\u20136th', 'L-R1': '7th\u20138th' };
    const eliminated = ctx.D.DE_FIXTURE.matches.filter(m => places[m.round]).map(m => ({
      place: places[m.round], playerId: top8.find(p => p.seed === m.loserSeed).id,
    }));
    const demo = {
      qualifier: { players: top8, seededTop8: top8.map(p => ({ playerId: p.id })) },
      event: { title: eventTitle, prizes: ['Champion','Runner-up','3rd Place'].map((label,i) => ({ label, prize: '#'+winners[i].checkInNo })) },
      derived: { finalStandings: winners.map((p,i) => ({ playerId:p.id, place:['1st','2nd','3rd'][i] })).concat(eliminated) },
    };
    return `<div class="rb-final">
      <div class="rb-duel bm-scrub" style="--finalist-scale:${finalistScale}">
        ${['Winners', 'Losers'].map((side,i) => `<div class="rb-side">
          <h3>${side} Bracket</h3>
          ${ctx.BracketMap.playerPlate({ name: 'TBD' },'','',`data-finalist="${i}"`)}
        </div>`).join('')}
        <div class="rb-third">3rd Place ${ctx.BracketMap.playerPlate(gf.podium.third)}</div>
      </div>
      <div class="rb-awards">${ctx.podium(demo)}</div>
      ${buildOverviewDom(ctx,plan,true)}
    </div>`;
  }

  function applyGrandFinal(root, rb, id, t, ctx) {
    const clock = clockAt(id,t);
    const gf = ctx.D.DE_FIXTURE.grandFinal;
    const award = phase(clock,8,0,.36);
    const recap = phase(clock,9,0,.34);
    rb.style.setProperty('--rb-light-weight', String(phase(clock,9,.18,.56)));
    show(root.querySelector('.rb-duel'),1-award,-32*award);
    const third = root.querySelector('.rb-third');
    const settleThird = phase(clock,2,0,.34);
    show(third,phase(clock,1,0,.45));
    third.style.transform = 'translateY(' + (-340*(1-settleThird)) + 'px) scale(' + lerp(1.85,1,settleThird) + ')';
    unfold(third.querySelector('.bm-plate'),(clock-.08)/.8);

    // Both finalists settle into their own lanes without crossing the stage.
    root.querySelectorAll('.rb-side').forEach((el,i) => {
      const local = (clock - 1.10 - i*.17) / .70;
      const arrive = glide(local,0,.92);
      const plate = el.querySelector('.bm-plate');
      // Swap identity while the source is folded. Reverse seeks restore the placeholder.
      const finalist = local > 0 ? (i ? gf.p2 : gf.p1) : null;
      plate.style.opacity = String(seg(local,0,.44));
      const badge = plate.querySelector('b');
      const name = plate.querySelector('span');
      const number = formatCi(finalist?.checkInNo);
      const label = finalist?.name || 'TBD';
      if (badge.textContent !== number) badge.textContent = number;
      if (name.textContent !== label) name.textContent = label;
      const dir = i ? 1 : -1;
      el.style.transform = 'translate(' + dir*92*(1-arrive) + 'px,' + dir*96 + 'px)';
      show(el.querySelector('h3'),seg(local,.12,.70),10*(1-arrive));
      unfold(plate,glide(local,0,.94));
      // G5 already counted the totals. Keep the digits stable through the handoff.
      const count = clock >= 6;
      write(plate.querySelector('output'), count ? ctx.R.formatScore(i ? gf.p2Total : gf.p1Total) : '');
      resultFlash(plate,i?'win':'out',(clock-6.69)/.38);
      plate.classList.toggle('bm-win',!!i && clock>=6.8);
    });
    const standings = phase(clock,8,.1,.42)*(1-recap);
    rb.style.setProperty('--standings-opacity',String(standings));
    show(root.querySelector('.rb-awards'),standings);
    // Use the same Light awards view as the on-air Final Standings scene.
    // Only its reveal timing belongs to the briefing.
    const champion = root.querySelector('.award-champion .award-person');
    const championLabel = root.querySelector('.award-champion .award-label');
    const winner = phase(clock,8,.54,.96);
    const crest = root.querySelector('.award-crest');
    if (crest) show(crest,phase(clock,8,.42,.70),12*(1-winner));
    show(championLabel,phase(clock,8,.46,.76));
    show(champion,winner,32*(1-winner));
    root.querySelectorAll('.award-places article').forEach((el,i) => {
      const start = .12 + .091*(4-i);
      const p = phase(clock,8,start,start+.27);
      show(el,p);
      el.style.transform = `translateX(${34*(1-p)}px)`;
    });
    const route = root.querySelector('.rb-route');
    show(route,phase(clock,9,.10,.39));
    applyOverview(route,'O1',clamp((clock-8.1)/.9,0,1));
  }

  // The same jacket travels from the draw to its assigned track, then into
  // the score sheet. All poses use the 1920px stage, never layout reads.
  function exampleMarkup(ctx, final) {
    const { D, esc, matchLevel } = ctx;
    const match = final ? D.DE_FIXTURE.grandFinal : D.DE_FIXTURE.featuredMatch;
    const example = final ? D.EXAMPLES.final : D.EXAMPLES.match;
    const pool = example.pool.map(id => D.DEMO_CHARTS[id]);
    const tracks = [...example.picks.map(i => pool[i]), D.DEMO_CHARTS[example.third]];
    const players = [match.p1, match.p2];
    const jacket = song => `<img class="jacket" alt="" src="${esc(song.art)}">`;
    const names = players.map((player, i) => `<div class="rb-contender">
      <div class="de-badge side-${i}">${formatCi(player.checkInNo)}</div>${esc(player.name)}
    </div>`).join('');
    return `<div class="rb-example${final ? ' rb-vote' : ''}" style="opacity:0;visibility:hidden">
      <div class="rb-versus">${names}<strong><span>${final ? 'Audience Selection' : 'Winners’ R1 · Match 3'}</span><small>Example Match</small></strong></div>
      <div class="rb-draw">
        ${pool.map((song, i) => `<div class="rb-option">
          ${jacket(song)}<strong>${esc(song.title)}</strong>${matchLevel(song)}
          <span class="rb-mark"></span>
        </div>`).join('')}
      </div>
      <div class="rb-slots">${tracks.map((song, i) => `<div>
        <small>Track 0${i + 1}</small>
        <strong>${i === 2 ? 'Secret Track' : esc(players[i].name)}</strong>
      </div>`).join('')}</div>
      ${tracks.map((song, i) => {
        const source = i === 2 ? 'Host' : final ? 'Audience' : players[i].name;
        return `<div class="rb-selection">
          <div class="rb-cover">${jacket(song)}</div>
          <div class="rb-song-name"><small>Track 0${i + 1} · ${esc(source)}</small>
            <strong>${esc(song.title)}</strong>${matchLevel(song)}</div>
          <div class="rb-score-row">
            <output></output><div><small>Track 0${i + 1} · ${esc(source)}</small>
            <strong>${esc(song.title)}</strong>${matchLevel(song)}</div><output></output>
          </div>
        </div>`;
      }).join('')}
      <div class="rb-seal"><i></i></div>
      <div class="rb-sum"><output></output><strong></strong><output></output></div>
    </div>`;
  }

  function place(el, x, y, scale, alpha) {
    el.style.opacity = String(alpha);
    el.style.visibility = alpha > 0 ? 'visible' : 'hidden';
    el.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
  }

  function write(el, text) {
    if (el.textContent !== text) el.textContent = text;
  }

  function playExample(root, ctx, final, clock) {
    const match = final ? ctx.D.DE_FIXTURE.grandFinal : ctx.D.DE_FIXTURE.featuredMatch;
    const example = final ? ctx.D.EXAMPLES.final : ctx.D.EXAMPLES.match;
    const players = [match.p1, match.p2];
    const sides = [match.p1TrackScores, match.p2TrackScores];
    const turn = (cue, a, b) => phase(clock, cue, a, b);
    const report = turn(final ? 3 : 5, 0, final ? .36 : .26);
    const lineup = final ? turn(2, .04, .75) : turn(4, 0, .46);
    const pick = example.picks.map((_, i) => final ? lineup : turn(3, .05 + .44*i, .43 + .44*i));
    const reveal = turn(4, .43, .80);
    const zoom = final ? turn(4, 0, .32) - turn(5, .18, .42) : 0;
    const poolOpacity = 1 - (final ? turn(2, .12, .58) : turn(4, .02, .29));
    if (final) {
      const heading = root.querySelector('.rb-versus strong');
      const title = heading.querySelector('span');
      const shift = seg(clock,2,2.30) + seg(clock,3,3.32) + seg(clock,4,4.32);
      const captions = ['Audience Selection','Audience Tracks','Host Selection','Final Score'];
      write(title,captions[Math.round(shift)]);
      show(title,Math.abs(2*(shift%1)-1));
      // Neither audience choice belongs to a player. Only frame the score
      // comparisons with the two finalists.
      root.querySelectorAll('.rb-contender').forEach(el => show(el, report*(1-zoom)));
    }
    const draw = root.querySelector('.rb-draw');
    draw.style.opacity = String(poolOpacity);
    const opts = poolOpacity > 0 ? draw.querySelectorAll('.rb-option') : [];
    opts.forEach((el, i) => {
      const enter = turn(1, .10 + .038*i, .46 + .038*i);
      const ban = example.bans?.indexOf(i) ?? -1;
      const selected = example.picks.indexOf(i);
      const banned = ban < 0 ? 0 : turn(2, .04 + ban*.47, .36 + ban*.47);
      const fly = selected < 0 ? 0 : pick[selected];
      const mark = el.querySelector('.rb-mark');
      const votes = final ? turn(1, .45, .87) : 0;
      const ink = Math.max(banned, fly, votes);
      const label = banned ? players[ban].name + ' · Ban'
        : final ? Math.round(example.votes[i] * votes) + ' votes'
        : fly ? players[selected].name + ' · Pick' : '';
      write(mark, label);
      el.classList.toggle('is-ban', banned > 0);
      if (ban >= 0) el.style.setProperty('--ban',String(banned));
      el.classList.toggle('is-pick', selected >= 0 && (final ? votes === 1 : fly > 0));
      show(el, enter, 35 * (1-enter));
      el.querySelector('.jacket').style.opacity = String((1-.82*banned)*(1-.85*seg(fly,0,.18)));
      show(mark, ink, 10*(1-ink));
    });
    const slots = root.querySelectorAll('.rb-slots > div');
    slots.forEach((slot, i) => {
      show(slot, final ? 0 : turn(1,.46,.79)*(1-(pick[i] ?? lineup)));
    });

    // Both tracks are announced together in the final. The third stays off
    // screen through the two-track subtotal and the Spectator Room break.
    const points = [0, 1, 2].map(i => {
      if (!final) return turn(5, .23+i*.20, .43+i*.20);
      return i === 2 ? turn(5,.36,.77) : turn(3,.31+i*.24,.56+i*.24);
    });
    const played = points.filter(v => v === 1).length;
    const fmt = ctx.R.formatScore;
    const rowY = i => final
      ? lerp(390 + i*212, 330 + i*190, turn(4, .02, .39))
      : 330 + i*190;
    root.querySelectorAll('.rb-selection').forEach((el,i) => {
      const endX = final ? 552 + i*816 : 400 + i*560;
      const moving = pick[i] ?? 1;
      const arrive = i === 2 ? reveal : moving;
      const slotX = 400 + i*560;
      const flightX = lerp(190 + 220*(example.picks[i] ?? 0), slotX, moving);
      const flightY = lerp(384, 738, moving) - Math.sin(moving*Math.PI)*48;
      const x = final ? lerp(190 + 220*(example.picks[i] ?? 0),endX,moving) : lerp(flightX, endX, lineup);
      const y = final ? lerp(495,497,moving) : lerp(flightY, 497, lineup);
      const size = final ? lerp(174,432,lineup) : lerp(lerp(174,224,moving),386,lineup);
      const host = final && i === 2;
      const sheet = host ? turn(5, 0, .35) : report;
      const alpha = host ? reveal : (i === 2 ? reveal : seg(arrive,0,.14)) * (1 - zoom);
      const cover = el.querySelector('.rb-cover');
      const label = el.querySelector('.rb-song-name');
      const scoreRow = el.querySelector('.rb-score-row');
      const open = i === 2 ? .78 + .22 * reveal : 1;
      // Shrink before the covers converge, and land vertically before
      // removing horizontal separation. Adjacent jackets never cross.
      const travelX = seg(sheet,.08,1);
      const travelY = seg(sheet,0,.80);
      const shrink = seg(sheet,0,.74);
      place(cover, lerp(host ? 960 : x, 784, travelX), lerp(host ? 497 : y, rowY(i), travelY),
        lerp(host ? 432 : size, 140, shrink) / 440 * open, alpha);
      const visible = host ? reveal : seg(arrive,.6,1) * (1-report) * (1-zoom);
      place(label, host ? 960 : x, host ? 748 : lerp(866, final ? 748 : 726, lineup),
        host ? 1 : lerp(.76,1,lineup), visible * (1-seg(sheet,0,.42)));
      show(label.querySelector('.match-level'), host ? 1 : lineup);
      const row = (host ? sheet : report*(1-zoom)) * seg(sheet,.80,1);
      show(scoreRow, row, 14*(1-sheet));
      scoreRow.style.top = rowY(i) - 90 + 'px';
      scoreRow.querySelectorAll('output').forEach((out, side) => {
        const value = Math.round(sides[side][i] * points[i]);
        write(out, points[i] ? fmt(value) : '');
        show(out, seg(points[i],0,.2), 12*(1-points[i]));
      });
    });
    const seal = root.querySelector('.rb-seal');
    const locked = (final ? turn(4,.16,.4) : lineup) * (1 - turn(4,.36,.59));
    place(seal, final ? 960 : 1520, 497, 1 + reveal*.5, locked);
    const sum = root.querySelector('.rb-sum');
    const totalShown = final ? turn(3,.68,.92) * (1-zoom) : turn(5,.34,.53);
    show(sum, totalShown, 14*(1-totalShown));
    write(sum.querySelector('strong'), final && !points[2] ? 'After two tracks' : 'Total Score');
    sum.querySelectorAll('output').forEach((el,i) => {
      const value = sides[i].reduce((total, n, k) => total + Math.round(n*points[k]), 0);
      write(el, totalShown ? fmt(value) : '');
      const wins = played === 3 && value > (i ? match.p1Total : match.p2Total);
      el.classList.toggle('rb-leading', wins);
      el.style.setProperty('--win', String(wins ? turn(5,.84,.98) : 0));
    });
  }

  function playMatchChapter(stage, rb, ctx, id, t, final) {
    const demo = stage.querySelector('.rb-example');
    const base = stage.querySelector(final ? '.rb-final' : '.rb-de-wrap');
    const example = id.startsWith(final ? 'G' : 'M');
    const returning = id === (final ? 'F7' : 'D9');
    const clock = example ? clockAt(id,t) : 5;
    const mix = example ? glide(clock,0,.36) : returning ? 1-seg(t,0,.17) : 0;
    // Keep a deterministic board behind the opening/closing crossfade. Don't
    // scrub a hidden bracket (or query its SVG geometry) on every score frame.
    base.style.opacity = String(1-mix);
    // Fade the full-size map in place. Scaling its masked SVG and all 28
    // plates forces a new raster pass on every frame in Chromium.
    demo.style.opacity = String(mix);
    demo.style.visibility = mix ? 'visible' : 'hidden';
    demo.style.transform = mix && mix < 1 ? 'translateY(' + 22*(1-mix) + 'px)' : 'none';
    if (mix && demo.dataset.pose !== String(clock)) {
      playExample(demo, ctx, final, clock);
      demo.dataset.pose = String(clock);
    }
    if (example) {
      rb.style.setProperty('--standings-opacity','0');
      rb.style.setProperty('--rb-light-weight','0');
      // Recreate the source once on a seek back into the opening crossfade.
      if (mix === 1 || base.dataset.pose === 'example') return;
      base.dataset.pose = 'example';
      if (final) applyGrandFinal(stage,rb,'F2',1,ctx);
      else applyDoubleElim(stage,'D1',1,ctx);
      return;
    }
    if (base.dataset.pose !== id) base.dataset.pose = id;
    if (final) applyGrandFinal(stage,rb,id,t,ctx);
    else applyDoubleElim(stage,id,t,ctx);
  }

  function caption(rb, ctx, stepId, plan, t) {
    const el = rb.querySelector('.rb-caption');
    const previous = ctx.D.getPreviousStep(stepId,plan);
    const sameChapter = previous && ctx.D.getChapter(previous).id === ctx.D.getChapter(stepId).id;
    const swap = seg(t,0,Math.min(.42, 460 / ctx.D.stepDuration(stepId)));
    // Name a loss only once the result has been shown.
    const early = {
      D11: ['Nozomi faces Hekiru in the second round.', .42],
      D14: ['Nozomi and Hekiru play for the last spot in the final.', .59],
      G3: ['Both finalists play the two audience picks.', .72],
    }[stepId];
    const reveal = early ? seg(t,early[1],early[1]+.09) : 1;
    const text = swap < .5 && sameChapter ? ctx.D.CAPTIONS[previous]
      : reveal < .5 ? early[0] : ctx.D.CAPTIONS[stepId];
    write(el, text || '');
    const alpha = (sameChapter ? Math.abs(2*swap-1) : swap) * Math.abs(2*reveal-1);
    show(el, text ? alpha : 0, 6*(1-alpha));
  }

  function applyStateToRoot(viewport, st, ctx) {
    const D = ctx.D;
    const rb = viewport.querySelector('.rb');
    if (!rb) return;
    const b = st?.broadcast?.briefing || {};
    const stepId = D.getStep(b.stepId) ? b.stepId : 'O1';
    const plan = resolvePlan(st, D);
    const chapter = D.getChapter(stepId);

    if (rb.dataset.step !== stepId) rb.dataset.step = stepId;
    if (rb.dataset.plan !== (plan || '')) rb.dataset.plan = plan || '';

    const duration = D.stepDuration(stepId, ctx.cfg.reducedMotion);
    let rawT = 1;
    if (!b.settled && !ctx.cfg.reducedMotion && duration > 0 && Number.isFinite(b.startedAt)) {
      const elapsed = Math.max(0, ctx.now() - b.startedAt);
      rawT = clamp(elapsed / duration, 0, 1);
    }

    const recapProgress = stepId === 'F9' ? seg(rawT,.11,.39) : 0;
    const recapTitle = recapProgress >= .5;
    const rightText = chapter.id === 'overview'
      ? (plan ? (plan === 'plan-a' ? 'Plan A' : 'Plan B') : '')
      : chapter.id === 'qualifiers'
        ? (plan === 'plan-b' ? 'Plan B' : 'Plan A')
        : chapter.id === 'double-elimination'
          ? 'Top 8'
          : (recapTitle ? (plan === 'plan-b' ? 'Plan B' : 'Plan A') : 'Finals');

    const topSpan = rb.querySelector('.rb-topbar-wrap .arc-topbar span');
    const topStrong = rb.querySelector('.rb-topbar-wrap .arc-topbar strong');
    if (topStrong) write(topStrong, recapTitle ? 'Tournament Rules' : chapter.label);
    if (topSpan) write(topSpan, rightText);
    caption(rb,ctx,stepId,plan,rawT);


    for (const label of [topSpan, topStrong]) {
      if (label) label.style.opacity = String(Math.abs(1 - 2*recapProgress));
    }

    const stage = rb.querySelector('.rb-stage');
    if (!stage) return;

    if (chapter.id === 'overview') {
      rb.style.setProperty('--rb-light-weight', '1');
      applyOverview(stage, stepId, rawT, plan);
    } else if (chapter.id === 'qualifiers') {
      rb.style.setProperty('--rb-light-weight', '1');
      applyQualifiers(stage, stepId, rawT, ctx);
    } else if (chapter.id === 'double-elimination') {
      rb.style.setProperty('--rb-light-weight', '0');
      playMatchChapter(stage,rb,ctx,stepId,rawT,false);
    } else if (chapter.id === 'grand-final') {
      playMatchChapter(stage,rb,ctx,stepId,rawT,true);
    }

    return rawT;
  }

  function startMotionLoop(viewport, st, ctx) {
    const b = st?.broadcast?.briefing || {};
    const stepId = ctx.D.getStep(b.stepId) ? b.stepId : 'O1';
    const plan = resolvePlan(st, ctx.D) || '';
    const key = `${b.sessionId || ''}:${plan}:${stepId}:${b.seq || 0}:${b.startedAt || 0}:${b.settled ? 1 : 0}:${ctx.cfg.reducedMotion ? 1 : 0}`;
    if (key === activeKey && rafId) return;

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    activeKey = key;

    const tick = () => {
      if (!viewport.querySelector('.rb')) {
        stop();
        return;
      }
      const rawT = applyStateToRoot(viewport, st, ctx);
      if (rawT != null && rawT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };
    tick();
  }

  function buildChapterInner(st, ctx, chapter, stepId, plan) {
    if (chapter.id === 'overview') return buildOverviewDom(ctx, plan);
    if (chapter.id === 'qualifiers') {
      return buildQualifiers(ctx, stepId.startsWith('B'));
    }
    if (chapter.id === 'double-elimination') return buildDoubleElimDom(ctx) + exampleMarkup(ctx,false);
    return buildGrandFinalDom(ctx, plan, st.event.title) + exampleMarkup(ctx,true);
  }

  function render(st, ctx) {
    const D = ctx.D;
    const b = st?.broadcast?.briefing || {};
    const stepId = D.getStep(b.stepId) ? b.stepId : 'O1';
    const plan = resolvePlan(st, D);
    const chapter = D.getChapter(stepId);

    const rightText = chapter.id === 'overview'
      ? (plan ? (plan === 'plan-a' ? 'Plan A' : 'Plan B') : '')
      : chapter.id === 'qualifiers'
        ? (plan === 'plan-b' ? 'Plan B' : 'Plan A')
        : chapter.id === 'double-elimination'
          ? 'Top 8'
          : (stepId === 'F9' ? (plan === 'plan-b' ? 'Plan B' : 'Plan A') : 'Finals');

    const inner = buildChapterInner(st, ctx, chapter, stepId, plan);
    prevRenderChapter = chapter.id;

    return `<div class="rb" data-chapter="${ctx.esc(chapter.id)}" data-plan="${ctx.esc(plan || '')}" data-step="${ctx.esc(stepId)}">
      <div class="rb-bg-layer rb-bg-light"></div>
      <div class="rb-bg-layer rb-bg-dark"></div>
      <div class="rb-topbar-wrap">${ctx.top(st, stepId === 'F9' ? 'Tournament Rules' : chapter.label, rightText)}</div>
      <div class="rb-stage" data-stage-chapter="${ctx.esc(chapter.id)}">${inner}</div>
      <div class="rb-caption" style="opacity:0"></div>
    </div>`;
  }

  function mount(viewport, st, ctx) {
    const token = ++prepareToken;
    const examples = Object.values(ctx.D.EXAMPLES).flatMap(ex => [...ex.pool,ex.third]);
    const urls = [...DE_BRACKET_ASSETS, ...examples.map(id => ctx.D.DEMO_CHARTS[id].art), ...ctx.D.PLAN_A_FIXTURE.stage1Charts.map(song => song.art), ...ctx.D.PLAN_A_FIXTURE.revivalCharts.map(song => song.art),
      '/assets/standby/framed-illustration.png'];
    preloadAssets(urls, token, () => {
      if (viewport.querySelector('.rb .bm')) ctx.BracketMap?.fit?.(viewport);
    });
    if (viewport.querySelector('.rb .bm')) ctx.BracketMap?.fit?.(viewport);
    if (viewport.querySelector('.rb-awards')) ctx.fitLabels?.();
    startMotionLoop(viewport, st, ctx);
  }

  function sync(viewport, st, ctx) {
    const rb = viewport.querySelector('.rb');
    const b = st?.broadcast?.briefing || {};
    const stepId = ctx.D.getStep(b.stepId) ? b.stepId : 'O1';
    const plan = resolvePlan(st, ctx.D) || '';
    const chapter = ctx.D.getChapter(stepId);
    const currentStagePlan = rb?.dataset.plan || '';
    const planChanged = currentStagePlan !== plan && ['qualifiers', 'grand-final'].includes(chapter.id);
    if (!rb || rb.dataset.chapter !== chapter.id || planChanged) {
      stop();
      const stageEl = rb?.querySelector('.rb-stage');
      if (rb && stageEl && typeof stageEl.innerHTML === 'string' && prevRenderChapter === rb.dataset.chapter) {
        // Reuse persistent background & header nodes smoothly across cut/reduced chapter transitions
        const inner = buildChapterInner(st, ctx, chapter, stepId, plan);
        rb.dataset.chapter = chapter.id;
        rb.dataset.plan = plan || '';
        stageEl.dataset.stageChapter = chapter.id;
        stageEl.innerHTML = inner;
        prevRenderChapter = chapter.id;
        mount(viewport, st, ctx);
        return;
      }
      viewport.innerHTML = render(st, ctx);
      mount(viewport, st, ctx);
      return;
    }
    startMotionLoop(viewport, st, ctx);
  }

  return Object.freeze({ render, mount, sync, stop });
})();
