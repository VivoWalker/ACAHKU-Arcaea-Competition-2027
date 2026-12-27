(function () {
  'use strict';

  const clamp01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => {
    const x = clamp01(t);
    return x * x * (3 - 2 * x);
  };
  const easeOutCubic = (t) => {
    const x = clamp01(t);
    return 1 - Math.pow(1 - x, 3);
  };

  function makeCubicBezier(x1, y1, x2, y2) {
    const sampleX = (u) => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u * u * 0 + (3 * x1) * u * (1 - u) * (1 - u);
    const calcX = (u) => {
      const inv = 1 - u;
      return 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
    };
    const calcY = (u) => {
      const inv = 1 - u;
      return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
    };
    const calcSlopeX = (u) => {
      const inv = 1 - u;
      return 3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);
    };
    void sampleX;
    return (t) => {
      const x = clamp01(t);
      if (x === 0 || x === 1) return x;
      let u = x;
      for (let i = 0; i < 6; i++) {
        const err = calcX(u) - x;
        if (Math.abs(err) < 1e-5) break;
        const slope = calcSlopeX(u);
        if (Math.abs(slope) < 1e-5) break;
        u = clamp01(u - err / slope);
      }
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 8; i++) {
        const cur = calcX(u);
        if (Math.abs(cur - x) < 1e-5) break;
        if (cur < x) lo = u;
        else hi = u;
        u = (lo + hi) * 0.5;
      }
      return calcY(u);
    };
  }

  const easeFocusEntry = makeCubicBezier(0.22, 0.75, 0.18, 1);
  const easeFlight = makeCubicBezier(0.32, 0.02, 0.18, 1);

  const ROW_H_FALLBACK = 96;
  const CUT_H_FALLBACK = 44;
  const ARENA_H = 818;
  const ARENA_W_FALLBACK = 1780;
  const RAIL_W = 560;
  const RAIL_GAP = 48;
  const RAIL_Y = 736;
  const CUTLINE_TRANSITION_RANGE = 46;

  let revealFrame = 0;
  let scrollFrame = 0;
  let revealTimer = 0;
  let scrollTimer = 0;
  let lastBoard = null;

  function stop() {
    cancelAnimationFrame(revealFrame);
    cancelAnimationFrame(scrollFrame);
    clearTimeout(revealTimer);
    clearTimeout(scrollTimer);
    revealFrame = 0;
    scrollFrame = 0;
    revealTimer = 0;
    scrollTimer = 0;
  }

  function snapshotSignature({ eligible, finished, hasCutoffTie, tiedPlayerIds, confirmed, rows }) {
    return JSON.stringify([
      eligible,
      finished,
      Boolean(hasCutoffTie),
      tiedPlayerIds || [],
      confirmed || [],
      (rows || []).map((r) => [r.playerId, r.checkInNo ?? null, r.name, r.scores, r.songsPlayed, r.total, Boolean(r.dq), r.rank]),
    ]);
  }

  function boardSignature(st, round, completedOnly) {
    const q = st.qualifier;
    const rank = st.derived.qualifierRankings[round];
    const all = rank.rows;
    const completed = all.filter((r) => !r.dq && r.songsPlayed === 3).map((r, i) => ({ ...r, rank: i + 1 }));
    const rows = completedOnly ? completed : all;
    const confirmed = round === 'stage1' ? (q.stage1Qualified || []) : q.seededTop8.map((e) => e.playerId);
    const eligible = all.filter((r) => !r.dq).length;
    return snapshotSignature({
      eligible,
      finished: completed.length,
      hasCutoffTie: rank.hasCutoffTie,
      tiedPlayerIds: rank.tiedPlayerIds,
      confirmed,
      rows,
    });
  }

  function formatGap(delta) {
    if (!Number.isFinite(delta) || delta <= 0) return '';
    return '−' + Math.round(delta).toLocaleString('en-US').replaceAll(',', "'");
  }

  function resolveSnapshot(st, cue, displayRound) {
    if (Array.isArray(cue?.snapshot?.rows)) return cue.snapshot;
    const liveRanking = st.derived.qualifierRankings[displayRound];
    if (!liveRanking) return null;
    const allowed = new Set([...(cue?.previous || []), ...(cue?.ids || [])]);
    const rows = liveRanking.rows
      .filter((r) => allowed.has(r.playerId) && !r.dq)
      .map((r, i) => ({ ...r, rank: i + 1 }));
    return {
      rows,
      eligible: liveRanking.rows.filter((r) => !r.dq).length,
      adjudicated: st.qualifier.adjudications?.[displayRound]?.order || [],
      confirmed: displayRound === 'stage1'
        ? (st.qualifier.stage1Qualified || [])
        : st.qualifier.seededTop8.map((e) => e.playerId),
      hasCutoffTie: liveRanking.hasCutoffTie,
      tiedPlayerIds: liveRanking.tiedPlayerIds || [],
    };
  }

  function resolveTimeline(st, cue, R) {
    if (!Array.isArray(cue?.ids) || !Array.isArray(cue?.previous)) return null;
    const displayRound = cue.round;
    const snapshot = resolveSnapshot(st, cue, displayRound);
    const spec = snapshot && !cue.snapshot?.rows ? { ...cue, snapshot } : cue;
    return R.standingsTimeline(spec, cue.ids.length);
  }

  function isBatchValid(cue, snap) {
    if (!cue || !snap || !Array.isArray(snap.rows)) return false;
    const rows = snap.rows;
    const batchRows = rows.filter((r) => Array.isArray(cue.ids) && cue.ids.includes(r.playerId));
    return (
      batchRows.length > 0 &&
      batchRows.length <= 3 &&
      batchRows.length === cue.ids.length &&
      rows.length === cue.previous.length + batchRows.length &&
      rows.every((r) => batchRows.includes(r) || cue.previous.includes(r.playerId))
    );
  }

  function isRevealActive(viewport, st, cfg, now) {
    const board = viewport.querySelector('.qs');
    const arena = board?.querySelector('.qs-arena');
    if (!board || !arena || !board.dataset.cue) return false;
    const cue = st?.broadcast?.standings?.reveal;
    if (!cue || cue.round !== board.dataset.round || String(cue.start) !== board.dataset.cue) return false;
    const timeline = resolveTimeline(st, cue, window.ArcaeaScoreRules);
    if (!timeline) return false;
    void cfg;
    return now() < cue.start + timeline.end;
  }

  function rankFlight(index, p, flyP, startY, endY, reorder) {
    const swapAt = index === 0 ? 0.22 : 0.38;
    const sorted = reorder && p >= swapAt;
    const y = sorted ? endY + 42 * (1 - flyP) : lerp(startY, endY, flyP);
    let opacity = 1;
    if (reorder) {
      const delay = Math.max(0, index - 1) * 0.08;
      opacity = sorted ? smoothstep((p - swapAt - delay) / 0.28)
        : 1 - smoothstep((p - 0.02) / (swapAt - 0.02));
    }
    return { y, opacity, sorted };
  }

  function cutoffLine(tie = false) {
    return `<div class="qs-cut${tie ? ' tie' : ''}"><b>Top 4</b></div>`;
  }

  function renderRow(r, opts, ctx, animated = false) {
    const { hasCutoffTie, tiedPlayerIds, cutoff, confirmed, canQualify } = opts;
    const { esc, title, score, player, checkIn, st } = ctx;
    const tie = hasCutoffTie && tiedPlayerIds.includes(r.playerId) && r.total === cutoff?.total;
    const gap = r.rank === 5 && cutoff?.songsPlayed === 3 && r.songsPlayed === 3 && cutoff.total > r.total;
    const status = r.dq
      ? 'DQ'
      : confirmed.has(r.playerId)
        ? 'Qualified'
        : tie
          ? 'Tiebreak'
          : gap
            ? formatGap(cutoff.total - r.total)
            : r.songsPlayed < 3
              ? r.songsPlayed + ' / 3'
              : '';
    const checkText = r.checkInNo != null ? '#' + r.checkInNo : checkIn(player(st, r.playerId));
    const totalAttr = r.songsPlayed && !r.dq ? r.total : '';
    const totalText = animated ? '' : totalAttr === '' ? '—' : score(r.total);
    const state = r.dq ? 'dq' : tie ? 'tie' : canQualify && r.rank <= 4 && r.songsPlayed ? 'above' : '';
    const rank = r.dq || !r.songsPlayed ? '–' : String(r.rank).padStart(2, '0');
    // Keep identical grid cells across the handoff. Only the arena needs a
    // second rank and sweep, and it must not expose the final values early.
    return `<div class="qs-row qs-grid ${animated ? 'qs-plate' : state}"
        data-id="${esc(r.playerId)}" ${animated ? '' : `data-rank="${r.rank}"`}
        data-tb="${r.tiebreakScore ?? ''}" data-confirmed="${confirmed.has(r.playerId) ? '1' : ''}">
      <div class="qs-rank"><span class="rank-old">${animated ? '' : rank}</span>${animated ? '<span class="rank-new"></span>' : ''}</div>
      <div class="qs-player${opts.compactName ? ' qs-compact' : ''}"><b>${esc(checkText)}</b>${title(r.name)}</div>
      ${r.scores.map((value, i) => `<div class="qs-score" data-track="${i}">${animated ? '' : score(value)}</div>`).join('')}
      <output data-total="${totalAttr}">${totalText}</output>
      <small>${animated ? '' : status}</small>
      ${animated ? '<div class="qs-sweep"></div>' : ''}
    </div>`;
  }

  function render(st, ctx) {
    const { qualifierInfo, chart, top, title, art, matchLevel, rounds } = ctx;
    const { round, songs } = qualifierInfo(st);
    const q = st.qualifier;
    const board = st.broadcast.standings;
    const cue = board?.reveal;
    const revealRoundValid = Boolean(cue?.round && st.derived.qualifierRankings[cue.round]);
    const revealTimeline = revealRoundValid ? resolveTimeline(st, cue, ctx.R) : null;
    const inRevealWindow = Boolean(
      revealRoundValid &&
      Number.isFinite(cue?.start) &&
      revealTimeline &&
      ctx.now() < cue.start + revealTimeline.end
    );
    const displayRound = inRevealWindow ? cue.round : round;
    const displaySongs = inRevealWindow
      ? (['revival', 'groupB'].includes(displayRound) ? q.stage2Songs : q.stage1Songs).map((id) => chart(st, id))
      : songs;
    const liveRanking = st.derived.qualifierRankings[displayRound];
    const all = liveRanking.rows;
    const snap = inRevealWindow ? resolveSnapshot(st, cue, displayRound) : null;
    const liveCompleted = all.filter((r) => !r.dq && r.songsPlayed === 3).map((r, i) => ({ ...r, rank: i + 1 }));
    const liveRows = board?.completedOnly ? liveCompleted : all;
    const rows = snap ? snap.rows : liveRows;
    const eligibleCount = snap ? snap.eligible : all.filter((r) => !r.dq).length;
    const finished = snap ? snap.rows.length : liveCompleted.length;
    const hasCutoffTie = snap ? snap.hasCutoffTie : liveRanking.hasCutoffTie;
    const tiedPlayerIds = snap ? (snap.tiedPlayerIds || []) : liveRanking.tiedPlayerIds;
    const confirmedList = snap
      ? (snap.confirmed || [])
      : (displayRound === 'stage1' ? (q.stage1Qualified || []) : q.seededTop8.map((e) => e.playerId));
    const confirmed = new Set(confirmedList);
    const cutoff = rows[3];
    const rowOpts = { hasCutoffTie, tiedPlayerIds, cutoff, confirmed, canQualify: finished >= 4 };
    const active = Boolean(inRevealWindow && isBatchValid(cue, snap || { rows }));
    const sig = snapshotSignature({
      eligible: eligibleCount,
      finished,
      hasCutoffTie,
      tiedPlayerIds,
      confirmed: confirmedList,
      rows,
    });
    const cut = cutoffLine(hasCutoffTie);
    const arenaCut = '<div class="qs-cut qs-arena-cut"><b>Top 4</b></div>';
    const arena = active
      ? `<div class="qs-arena">
          <div class="qs-mist"></div>
          ${arenaCut}
          ${rows.map((r) => renderRow(r, rowOpts, { ...ctx, st }, true)).join('')}
        </div>`
      : '';
    const finalStyle = active ? ' style="opacity:0;pointer-events:none"' : '';
    const initCounter = active ? (cue.previous.length + ' / ' + eligibleCount + ' Completed') : (finished + ' / ' + eligibleCount + ' Completed');
    const initHead = active && !cue.previous.length ? 'Group ' + ((cue.groupIndex || 0) + 1) : 'Live Standings';

    return `<div class="link-match qs" data-round="${displayRound}" data-cue="${active ? cue.start : ''}" data-board-sig="${ctx.esc(sig)}">
      ${top(st, 'Qualifiers · ' + rounds[displayRound], initCounter)}
      <div class="qs-body">
        <div class="qs-head qs-grid">
          <h1>${initHead}</h1>
          ${[0, 1, 2].map((i) => `<div class="qs-track" data-track-col="${i}">${displaySongs[i] ? art(displaySongs[i]) : ''}
            <div>${title(displaySongs[i]?.title || 'Track 0' + (i + 1))}${matchLevel(displaySongs[i])}</div></div>`).join('')}
          <strong>Total</strong><div></div>
        </div>
        ${arena}
        <div class="qs-final"${finalStyle}>
          ${rows.slice(0, 4).map((r) => renderRow(r, rowOpts, { ...ctx, st })).join('')}
          ${finished >= 4 ? cut : ''}
          <div class="qs-window"><div class="qs-roll">${rows.slice(4).map((r) => renderRow(r, rowOpts, { ...ctx, st })).join('')}</div></div>
          ${!rows.length ? '<p>Awaiting players</p>' : ''}
        </div>
      </div>
    </div>`;
  }

  function stageStatus(stage, row, confirmedSet) {
    if (!stage || !row) return '';
    if (row.dq) return 'DQ';
    if (confirmedSet.has(row.playerId)) return 'Qualified';
    if (stage.hasCutoffTie && stage.tiedPlayerIds.includes(row.playerId)) return 'Tiebreak';
    if (stage.rankByPlayerId[row.playerId] === 5 && Number.isFinite(stage.fifthPlaceGap) && stage.fifthPlaceGap > 0) {
      return formatGap(stage.fifthPlaceGap);
    }
    return '';
  }

  function computeStageMap(stage, confirmedSet) {
    const map = new Map();
    if (!stage) return map;
    const canQualify = stage.rows.length >= 4;
    const qSet = new Set(canQualify ? stage.qualifiedPlayerIds : []);
    const tSet = new Set(stage.hasCutoffTie ? stage.tiedPlayerIds : []);
    for (let i = 0; i < stage.rows.length; i++) {
      const r = stage.rows[i];
      const rank = stage.rankByPlayerId[r.playerId] || (i + 1);
      map.set(r.playerId, {
        row: r,
        index: i,
        rank,
        qualified: !r.dq && qSet.has(r.playerId) ? 1 : 0,
        tied: !r.dq && tSet.has(r.playerId) ? 1 : 0,
        status: stageStatus(stage, r, confirmedSet),
      });
    }
    return map;
  }

  function computeContiguousFocusMetadata(phases, stages) {
    const phaseMeta = new Map();
    let i = 0;
    while (i < phases.length) {
      const ph = phases[i];
      if (ph.type !== 'focus-enter') {
        i++;
        continue;
      }
      let endIdx = i;
      while (endIdx + 1 < phases.length && phases[endIdx].type !== 'focus-exit') {
        endIdx++;
      }
      let hasRank1Cutoff = false;
      let lastTieIndex = 4;
      for (let k = i; k <= endIdx; k++) {
        const p = phases[k];
        if (p.type === 'insert-player' && p.mode === 'fifth') {
          const stage = stages[p.stageIndex];
          const target = stage.rankByPlayerId[p.playerId] - 1;
          lastTieIndex = Math.max(lastTieIndex, target);
          for (const id of stage.tiedPlayerIds) {
            lastTieIndex = Math.max(lastTieIndex, Math.min(6, stage.rankByPlayerId[id] - 1));
          }
        }
        if (p.type === 'insert-player' && p.mode === 'cutoff') {
          const st = stages[p.stageIndex];
          const rk = st?.rankByPlayerId[p.playerId];
          if (rk === 1) hasRank1Cutoff = true;
        }
      }
      const cutoffStart = hasRank1Cutoff ? 0 : 1;
      for (let k = i; k <= endIdx; k++) {
        phaseMeta.set(phases[k], {
          cutoffStart, lastTieIndex,
          directEnter: k > i && phases[k].type === 'insert-player' &&
            (phases[k - 1].type === 'focus-enter' || phases[k - 1].type === 'focus-morph'),
        });
      }
      i = endIdx + 1;
    }
    return phaseMeta;
  }

  function getFocusGeometry(mode, cutoffStart, cutH, lastTieIndex = 4) {
    if (mode === 'fifth') {
      if (lastTieIndex > 4) {
        const indices = Array.from({ length: lastTieIndex - 2 }, (_, i) => i + 3);
        const slotY = { 3: 184 };
        for (let i = 4; i <= lastTieIndex; i++) slotY[i] = 344 + (i - 4) * 112;
        return { mode, indices, scale: 1.04, chalY: 42, chalHeight: 104, slotY,
          cutY: 290, cutScale: 1.04, cutoffCenterY: 290 + cutH / 2, exitY: slotY[lastTieIndex] + 112 };
      }
      const slotY = { 3: 276, 4: 452 };
      const cutY = 390;
      return {
        mode: 'fifth',
        indices: [3, 4],
        scale: 1.06,
        chalY: 128,
        chalHeight: 104,
        slotY,
        cutY,
        cutScale: 1.06,
        cutoffCenterY: cutY + cutH * 0.5,
        exitY: 566,
      };
    }
    if (cutoffStart === 0) {
      const slotY = { 0: 136, 1: 238, 2: 340, 3: 442, 4: 590 };
      const cutY = 542;
      return {
        mode: 'cutoff',
        indices: [0, 1, 2, 3, 4],
        scale: 1.04,
        chalY: 12,
        chalHeight: 100,
        slotY,
        cutY,
        cutScale: 1.04,
        cutoffCenterY: cutY + cutH * 0.5,
        exitY: 692,
      };
    }
    const slotY = { 1: 178, 2: 286, 3: 394, 4: 548 };
    const cutY = 498;
    return {
      mode: 'cutoff',
      indices: [1, 2, 3, 4],
      scale: 1.05,
      chalY: 38,
      chalHeight: 104,
      slotY,
      cutY,
      cutScale: 1.05,
      cutoffCenterY: cutY + cutH * 0.5,
      exitY: 656,
    };
  }

  function getFocusStackGeometry(count) {
    if (count === 1) {
      return { focusH: 132, ys: [(ARENA_H - 132) * 0.5] };
    }
    if (count === 2) {
      const focusH = 132;
      const gap = 34;
      const startY = (ARENA_H - (2 * focusH + gap)) * 0.5;
      return { focusH, ys: [startY, startY + focusH + gap] };
    }
    const focusH = 128;
    const gap = 30;
    const startY = (ARENA_H - (3 * focusH + 2 * gap)) * 0.5;
    return { focusH, ys: [startY, startY + focusH + gap, startY + 2 * (focusH + gap)] };
  }

  function getRailCoords(waitingIds, id, arenaW) {
    const idx = waitingIds.indexOf(id);
    if (idx < 0) return null;
    if (waitingIds.length === 1) {
      return { x: (arenaW - RAIL_W) * 0.5, y: RAIL_Y };
    }
    const total = waitingIds.length * RAIL_W + (waitingIds.length - 1) * RAIL_GAP;
    const startX = (arenaW - total) * 0.5;
    return { x: startX + idx * (RAIL_W + RAIL_GAP), y: RAIL_Y };
  }

  function computeNormalReadyY({ fromScoreReveal, targetIdx, hasTop4, drawY, finalDestY, lowerTop }) {
    if (targetIdx >= 4) {
      const lowerMinY = hasTop4 ? lowerTop + 16 : 350;
      const lowerStageY = Math.max(lowerMinY, Math.min(580, finalDestY - 116));
      if (!fromScoreReveal) return lowerStageY;
      if (drawY <= finalDestY) {
        return Math.min(finalDestY, Math.max(drawY, lowerStageY));
      }
      return lerp(drawY, finalDestY, 0.35);
    }
    if (fromScoreReveal) {
      return lerp(drawY, finalDestY, 0.35);
    }
    return Math.min(360, finalDestY + 80);
  }

  function playBatch(board, cue, timeline, st, ctx, onDone) {
    const { R, score, cfg, now } = ctx;
    const arena = board.querySelector('.qs-arena');
    const final = board.querySelector('.qs-final');
    const mist = arena.querySelector('.qs-mist');
    const arenaCut = arena.querySelector('.qs-arena-cut');
    const heading = board.querySelector('h1');
    const counter = board.querySelector('.arc-topbar span');
    const trackEls = [0, 1, 2].map((col) => board.querySelector(`.qs-track[data-track-col="${col}"]`));
    const plateEls = [...arena.querySelectorAll('.qs-plate')];

    const platesById = new Map();
    for (const el of plateEls) {
      platesById.set(el.dataset.id, {
        el,
        rankWrap: el.querySelector('.qs-rank'),
        rankOld: el.querySelector('.rank-old'),
        rankNew: el.querySelector('.rank-new'),
        scoreEls: [0, 1, 2].map((i) => el.querySelector(`.qs-score[data-track="${i}"]`)),
        totalEl: el.querySelector('output'),
        badgeEl: el.querySelector('small'),
        sweepEl: el.querySelector('.qs-sweep'),
        cache: {},
      });
    }

    const body = board.querySelector('.qs-body');
    const finalFirstRow = final.querySelector('.qs-row');
    const ROW_H = finalFirstRow?.offsetHeight || ROW_H_FALLBACK;
    const finalTop = final.offsetTop;
    const cutEl = final.querySelector('.qs-cut');
    const winEl = final.querySelector('.qs-window');
    const CUT_TOP = cutEl ? cutEl.offsetTop - finalTop : 4 * ROW_H;
    const CUT_H = cutEl?.offsetHeight || CUT_H_FALLBACK;
    const LOWER_TOP = winEl ? winEl.offsetTop - finalTop : CUT_TOP + CUT_H;
    const ARENA_W = body.clientWidth || ARENA_W_FALLBACK;

    const snap = resolveSnapshot(st, cue, cue.round);
    const snapRows = snap?.rows || [];
    const rowById = new Map(snapRows.map((r) => [r.playerId, r]));
    const confirmedSet = new Set(snap?.confirmed || []);
    const stages = timeline.stages?.length
      ? timeline.stages
      : R.buildStandingsStages({ ...cue, snapshot: snap }).stages;
    const stageMaps = stages.map((sg) => computeStageMap(sg, confirmedSet));
    const batchOrderIds = timeline.batchOrder?.length
      ? timeline.batchOrder.map((r) => r.playerId)
      : [...cue.ids];
    const drawIds = [...cue.ids];
    const focusMeta = computeContiguousFocusMetadata(timeline.phases, stages);
    const eligibleCount = snap?.eligible ?? snapRows.filter((r) => !r.dq).length;
    const prevCount = cue.previous.length;
    const groupTitle = 'Group ' + ((cue.groupIndex || 0) + 1);
    const focusStack = getFocusStackGeometry(drawIds.length);
    const batchSet = new Set(drawIds);

    function applyPlateBoardSlot(ps, idx, offset, visibleLower, dimBgWeight) {
      const y = idx < 4 ? idx * ROW_H : LOWER_TOP + (idx - 4 - offset) * ROW_H;
      const winTop = LOWER_TOP;
      const winBot = LOWER_TOP + visibleLower * ROW_H;
      if (idx >= 4) {
        if (y + ROW_H <= winTop || y >= winBot) {
          ps.opacity = 0;
          ps.visible = false;
          ps.y = y;
          return;
        }
        const topClip = Math.max(0, winTop - y);
        const botClip = Math.max(0, y + ROW_H - winBot);
        const topVis = clamp01((y + ROW_H - winTop) / 42);
        const botVis = clamp01((winBot - y) / 42);
        ps.clipTop = topClip;
        ps.clipBottom = botClip;
        ps.opacity = Math.min(topVis, botVis);
      } else {
        ps.clipTop = 0;
        ps.clipBottom = 0;
        ps.opacity = 1;
      }
      if (dimBgWeight > 0) {
        ps.scale = lerp(1, 0.97, dimBgWeight);
        ps.opacity *= lerp(1, 0.14, dimBgWeight);
        ps.zIndex = 10;
      } else {
        ps.scale = 1;
        ps.zIndex = 14;
      }
      ps.x = 0;
      ps.y = y;
      ps.tall = 0;
      ps.rail = 0;
      ps.visible = ps.opacity > 0.005;
    }

    function createEmptyStates() {
      const map = new Map();
      for (const id of platesById.keys()) {
        const r = rowById.get(id);
        map.set(id, {
          visible: false,
          x: 0,
          y: 0,
          scale: 1,
          opacity: 0,
          tall: 0,
          rail: 0,
          focus: 0,
          highlight: 0,
          qualified: 0,
          tied: 0,
          totalGlow: 0,
          rankAlpha: 1,
          badgeAlpha: 1,
          scoreCellAlphas: [1, 1, 1],
          scoreCellY: [0, 0, 0],
          scoreCellScale: [1, 1, 1],
          scorePlaceholders: [false, false, false],
          totalPlaceholder: false,
          totalValue: r?.dq ? null : (r?.total ?? null),
          totalAlpha: 1,
          oldRank: '',
          newRank: '',
          rankCross: 0,
          badgeText: '',
          clipTop: 0,
          clipBottom: 0,
          zIndex: 10,
          sweepAlpha: 0,
          sweepP: -0.4,
          isRail: false,
          isFocused: false,
        });
      }
      return map;
    }

    function assignBoardStage(states, stageIdx, offset, visibleLower, dimBgWeight) {
      const sMap = stageMaps[stageIdx];
      if (!sMap) return;
      for (const [id, info] of sMap.entries()) {
        const ps = states.get(id);
        if (!ps) continue;
        applyPlateBoardSlot(ps, info.index, offset, visibleLower, dimBgWeight);
        ps.oldRank = info.row.dq ? '–' : String(info.rank).padStart(2, '0');
        ps.newRank = ps.oldRank;
        ps.rankCross = 0;
        ps.qualified = info.qualified;
        ps.tied = info.tied;
        ps.badgeText = info.status;
        ps.badgeAlpha = 1;
        ps.scoreCellAlphas = [1, 1, 1];
        ps.totalPlaceholder = false;
        ps.totalAlpha = 1;
        ps.totalValue = info.row.dq ? null : info.row.total;
      }
    }

    function assignFocusBatchCards(states, ids, focusProg, revealPhaseElapsed, isPlaceholderScores, stageIdxForBoard) {
      void stageIdxForBoard;
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const ps = states.get(id);
        const r = rowById.get(id);
        if (!ps || !r) continue;
        const entryP = focusProg === null ? 1 : easeFocusEntry((focusProg - i * 140) / 600);
        const y = focusStack.ys[i];
        ps.visible = entryP > 0.005;
        ps.x = (1 - entryP) * 140;
        ps.y = y;
        ps.scale = lerp(0.96, 1, entryP);
        ps.opacity = entryP;
        ps.tall = 1;
        ps.rail = 0;
        ps.focus = 1;
        ps.highlight = 0.7;
        ps.qualified = 0;
        ps.tied = 0;
        ps.rankAlpha = 0;
        ps.badgeText = '';
        ps.badgeAlpha = 0;
        ps.clipTop = 0;
        ps.clipBottom = 0;
        ps.zIndex = 32;
        ps.isFocused = true;
        if (isPlaceholderScores) {
          ps.scorePlaceholders = [true, true, true];
          ps.scoreCellAlphas = [0.55, 0.55, 0.55];
          ps.totalPlaceholder = true;
          ps.totalAlpha = 0.55;
        } else {
          const t = revealPhaseElapsed;
          const starts = [250, 750, 1250];
          for (let col = 0; col < 3; col++) {
            if (t < starts[col]) {
              ps.scorePlaceholders[col] = true;
              ps.scoreCellAlphas[col] = 0.55 * smoothstep((starts[col] - t) / 120);
              ps.scoreCellY[col] = 0;
              ps.scoreCellScale[col] = 1;
            } else {
              const p = easeOutCubic((t - starts[col]) / 300);
              ps.scorePlaceholders[col] = false;
              ps.scoreCellAlphas[col] = p;
              ps.scoreCellY[col] = 8 * (1 - p);
              ps.scoreCellScale[col] = 0.98 + 0.02 * p;
            }
          }
          if (t < 1650) {
            ps.totalPlaceholder = true;
            ps.totalAlpha = 0.55 * smoothstep((1650 - t) / 120);
            ps.totalValue = null;
          } else if (r.dq) {
            ps.totalPlaceholder = false;
            ps.totalValue = null;
            ps.totalAlpha = easeOutCubic((t - 1650) / 280);
          } else {
            const p = clamp01((t - 1650) / 1100);
            const eased = easeOutCubic(p);
            ps.totalPlaceholder = false;
            ps.totalAlpha = smoothstep((t - 1650) / 120);
            ps.totalValue = p >= 1 ? r.total : Math.round(r.total * eased);
            ps.totalGlow = Math.sin(Math.PI * clamp01((t - 2550) / 480)) * 0.65;
          }
        }
      }
    }

    function positionRailCards(states, waitingIds, settleP, fromWaitingIds, shrinkFromDraw) {
      for (let k = 0; k < waitingIds.length; k++) {
        const id = waitingIds[k];
        const ps = states.get(id);
        if (!ps) continue;
        const dst = getRailCoords(waitingIds, id, ARENA_W);
        if (!dst) continue;
        let railW = 1;
        let tallW = 0;
        let scoreA = 0;
        let alpha = 0.78;
        if (shrinkFromDraw) {
          // Fade at the original Y before docking. Never slide a full-width
          // waiting plate through the active player's text.
          const docked = settleP >= 0.5;
          const fade = smoothstep(Math.abs(2 * settleP - 1));
          railW = docked ? 1 : 0;
          tallW = 1 - railW;
          scoreA = tallW;
          alpha = (docked ? 0.78 : 1) * fade;
          ps.x = docked ? dst.x : 0;
          ps.y = docked ? dst.y + 20 * (1 - fade) : focusStack.ys[drawIds.indexOf(id)];
        } else if (fromWaitingIds && fromWaitingIds.length !== waitingIds.length) {
          const prev = getRailCoords(fromWaitingIds, id, ARENA_W);
          const p = smoothstep((settleP - .45) / .55);
          ps.x = prev ? lerp(prev.x, dst.x, p) : dst.x;
          ps.y = prev ? lerp(prev.y, dst.y, p) : dst.y;
        } else {
          ps.x = dst.x;
          ps.y = dst.y;
        }
        ps.visible = true;
        ps.scale = 1;
        ps.opacity = alpha;
        ps.tall = tallW;
        ps.rail = railW;
        ps.focus = 0.25;
        ps.rankAlpha = 0;
        ps.badgeAlpha = 0;
        ps.scoreCellAlphas = [scoreA, scoreA, scoreA];
        ps.totalPlaceholder = false;
        ps.totalAlpha = 1;
        ps.clipTop = 0;
        ps.clipBottom = 0;
        ps.zIndex = 42;
        ps.isRail = railW > 0.5;
        ps.isFocused = false;
      }
    }

    function positionFocusLayoutRows(states, stageIdx, geom, cutoffBiasOverride, rowShiftMap) {
      const sMap = stageMaps[stageIdx];
      const stage = stages[stageIdx];
      if (!sMap || !stage) return;
      for (const [id, info] of sMap.entries()) {
        const ps = states.get(id);
        if (!ps) continue;
        const idx = info.index;
        const shifted = rowShiftMap?.get(id);
        const slotY = shifted ? shifted.y : geom.slotY[idx];
        const inFocusSlice = idx >= geom.indices[0] && idx <= geom.indices[geom.indices.length - 1];
        if (!inFocusSlice && !shifted) {
          applyPlateBoardSlot(ps, idx, 0, 4, 0);
          ps.scale = 0.97;
          ps.opacity *= 0.08;
          ps.visible = ps.opacity > 0.005;
          ps.zIndex = 10;
          ps.oldRank = info.row.dq ? '–' : String(info.rank).padStart(2, '0');
          ps.newRank = ps.oldRank;
          ps.qualified = info.qualified;
          ps.tied = info.tied;
          ps.badgeText = info.status;
          continue;
        }
        ps.visible = true;
        ps.x = 0;
        ps.y = slotY;
        ps.scale = geom.scale;
        ps.opacity = shifted ? shifted.opacity : 1;
        ps.tall = 0;
        ps.rail = 0;
        ps.focus = 0.9 * (shifted ? shifted.opacity : 1);
        ps.clipTop = 0;
        ps.clipBottom = 0;
        ps.zIndex = 31;
        ps.isFocused = true;
        ps.scorePlaceholders = [false, false, false];
        ps.scoreCellAlphas = [1, 1, 1];
        ps.totalPlaceholder = false;
        ps.totalAlpha = 1;
        ps.totalValue = info.row.dq ? null : info.row.total;
        if (shifted && shifted.rankCross > 0) {
          ps.oldRank = shifted.oldRank;
          ps.newRank = shifted.newRank;
          ps.rankCross = shifted.rankCross;
        } else {
          ps.oldRank = info.row.dq ? '–' : String(info.rank).padStart(2, '0');
          ps.newRank = ps.oldRank;
          ps.rankCross = 0;
        }
        ps.qualified = shifted && shifted.qualified !== undefined
          ? shifted.qualified
          : (cutoffBiasOverride ? info.qualified : info.qualified);
        ps.tied = shifted && shifted.tied !== undefined ? shifted.tied : info.tied;
        ps.badgeText = shifted && shifted.badgeText !== undefined ? shifted.badgeText : info.status;
        ps.badgeAlpha = shifted && shifted.badgeAlpha !== undefined ? shifted.badgeAlpha : 1;
        ps.totalGlow = shifted?.totalGlow ?? 0;
      }
    }

    function computeRevealState(elapsed) {
      const clampedT = Math.max(0, Math.min(timeline.end, elapsed));
      const phase = timeline.getPhase(clampedT);
      const states = createEmptyStates();
      const trackLit = [0, 0, 0];
      const cut = {
        visible: false,
        y: CUT_TOP,
        opacity: 0,
        scale: 1,
        scaleX: 1,
        glow: 0,
        tie: 0,
        diamondScale: 1,
        zIndex: 18,
      };
      let mistOpacity = 0;
      let headText = 'Live Standings';
      let headOpacity = 1;
      let counterCount = prevCount;
      let counterOpacity = 1;

      if (!phase) return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };

      const phIdx = timeline.phases.indexOf(phase);
      const prevPh = phIdx > 0 ? timeline.phases[phIdx - 1] : null;
      const localT = clampedT - phase.start;
      const p = phase.duration > 0 ? clamp01(localT / phase.duration) : 1;

      if (phase.type === 'previous-board') {
        const s0 = stages[0];
        assignBoardStage(states, 0, 0, 4, 0);
        if (s0 && s0.rows.length >= 4) {
          cut.visible = true;
          cut.opacity = 1;
          cut.tie = s0.hasCutoffTie ? 1 : 0;
        }
        headText = 'Live Standings';
        counterCount = prevCount;
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      if (phase.type === 'group-focus') {
        const s0 = stages[0];
        const dimP = !timeline.first ? smoothstep(localT / 280) : 0;
        if (!timeline.first) {
          assignBoardStage(states, 0, 0, 4, dimP);
          if (s0 && s0.rows.length >= 4) {
            cut.visible = true;
            cut.opacity = lerp(1, 0.14, dimP);
            cut.scale = lerp(1, 0.97, dimP);
            cut.tie = s0.hasCutoffTie ? 1 : 0;
          }
          mistOpacity = lerp(0, 0.72, dimP);
          if (p < 0.45) {
            headText = 'Live Standings';
            headOpacity = 1 - smoothstep(p / 0.45);
          } else {
            headText = groupTitle;
            headOpacity = smoothstep((p - 0.45) / 0.40);
          }
        } else {
          headText = groupTitle;
          headOpacity = smoothstep(p / 0.35);
        }
        const entryProg = !timeline.first ? Math.max(0, localT - 160) : localT;
        assignFocusBatchCards(states, drawIds, entryProg, 0, true, 0);
        counterCount = prevCount;
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      if (phase.type === 'score-reveal') {
        const s0 = stages[0];
        if (!timeline.first) {
          assignBoardStage(states, 0, 0, 4, 1);
          if (s0 && s0.rows.length >= 4) {
            cut.visible = true;
            cut.opacity = 0.14;
            cut.scale = 0.97;
            cut.tie = s0.hasCutoffTie ? 1 : 0;
          }
          mistOpacity = 0.72;
        }
        headText = groupTitle;
        counterCount = prevCount;
        const litStarts = [250, 750, 1250];
        for (let col = 0; col < 3; col++) {
          const age = localT - litStarts[col];
          if (age >= 0 && age <= 450) trackLit[col] = Math.sin(Math.PI * clamp01(age / 450));
        }
        assignFocusBatchCards(states, drawIds, null, localT, false, 0);
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      if (phase.type === 'first-place') {
        const finalStageIdx = phase.stageIndex;
        const sMap = stageMaps[finalStageIdx];
        const sFinal = stages[finalStageIdx];
        if (p < 0.35) {
          headText = groupTitle;
          headOpacity = 1 - smoothstep(p / 0.35);
        } else {
          headText = 'Live Standings';
          headOpacity = smoothstep((p - 0.35) / 0.35);
        }
        // Full-width rows cannot pass one another. When the order changes,
        // swap while hidden, then reveal in rank order with a shared vertical offset.
        const reorder = drawIds.some((id, i) => sMap.get(id)?.index !== i);
        const flyP = reorder ? smoothstep((p - 0.38) / 0.42) : easeFlight((p - 0.12) / 0.68);
        const rankP = smoothstep((flyP - 0.35) / 0.50);
        const sweepP = clamp01((p - 0.78) / 0.22);
        for (let i = 0; i < drawIds.length; i++) {
          const id = drawIds[i];
          const ps = states.get(id);
          const info = sMap?.get(id);
          if (!ps || !info) continue;
          const startY = focusStack.ys[i];
          const endY = info.index * ROW_H;
          const arcX = -16 * Math.sin(Math.PI * flyP);
          ps.visible = true;
          ps.x = arcX;
          // The first slot is above all source cards, so it can arrive
          // while the other names are still fading without crossing them.
          const { y, opacity, sorted } = rankFlight(info.index, p, flyP, startY, endY, reorder);
          ps.y = y;
          ps.scale = 1;
          ps.opacity = opacity;
          ps.tall = sorted ? 0 : 1 - flyP;
          ps.rail = 0;
          ps.focus = 1 - flyP;
          ps.scorePlaceholders = [false, false, false];
          ps.scoreCellAlphas = [1, 1, 1];
          ps.totalPlaceholder = false;
          ps.totalAlpha = 1;
          ps.totalValue = info.row.dq ? null : info.row.total;
          ps.oldRank = '';
          ps.newRank = info.row.dq ? '–' : String(info.rank).padStart(2, '0');
          ps.rankAlpha = rankP > 0 ? 1 : 0;
          ps.rankCross = rankP;
          ps.qualified = 0;
          ps.tied = 0;
          ps.badgeText = p >= 0.72 ? info.status : '';
          ps.badgeAlpha = smoothstep((p - 0.72) / 0.22);
          ps.zIndex = 35;
          if (sweepP > 0 && sweepP < 1) {
            ps.sweepAlpha = Math.sin(Math.PI * sweepP);
            ps.sweepP = sweepP;
          }
        }
        counterCount = p >= 0.80 ? sFinal.rows.length : 0;
        if (sFinal.rows.length >= 4 && p > 0.7) {
          cut.visible = true;
          cut.opacity = smoothstep((p - 0.7) / 0.3);
        }
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      if (phase.type === 'focus-enter') {
        const prevStageIdx = phase.stageIndex;
        const sPrev = stages[prevStageIdx];
        const meta = focusMeta.get(phase) || { cutoffStart: phase.mode === 'cutoff' ? 1 : 3 };
        const geom = getFocusGeometry(phase.mode, meta.cutoffStart, CUT_H, meta.lastTieIndex);
        const batchIdx = batchOrderIds.length - phase.remainingCount;
        const activeId = batchOrderIds[batchIdx];
        const waitingIds = batchOrderIds.slice(batchIdx + 1);
        const fromScoreReveal = prevPh?.type === 'score-reveal';
        const scrollP = phase.fromOffset > 0 ? smoothstep(localT / 380) : 1;
        const curOffset = lerp(phase.fromOffset || 0, 0, scrollP);
        const fastDimP = smoothstep(localT / 240);
        const enterP = easeFocusEntry(clamp01((localT - (phase.fromOffset > 0 ? 140 : 0)) / Math.max(360, phase.duration - 140)));

        if (fromScoreReveal && p < 0.45) {
          headText = groupTitle;
          headOpacity = 1 - smoothstep(p / 0.45);
        } else if (fromScoreReveal) {
          headText = 'Live Standings';
          headOpacity = smoothstep((p - 0.45) / 0.35);
        } else {
          headText = 'Live Standings';
        }
        counterCount = prevCount + batchIdx;
        mistOpacity = fromScoreReveal ? lerp(0.72, 0.80, fastDimP) : lerp(0, 0.80, fastDimP);

        const sMap = stageMaps[prevStageIdx];
        const baseLower = waitingIds.length > 0 && !fromScoreReveal ? 3 : 4;
        for (const [id, info] of sMap.entries()) {
          const ps = states.get(id);
          if (!ps) continue;
          const boardState = { ...ps };
          applyPlateBoardSlot(boardState, info.index, curOffset, baseLower, 0);
          const inSlice = geom.indices.includes(info.index);
          if (inSlice) {
            const targetY = geom.slotY[info.index];
            ps.visible = true;
            ps.x = 0;
            ps.y = lerp(boardState.y, targetY, enterP);
            ps.scale = lerp(fromScoreReveal ? 0.97 : 1, geom.scale, enterP);
            ps.opacity = fromScoreReveal
              ? lerp(0.14, 1, enterP)
              : lerp(boardState.opacity, 1, enterP);
            // Keep returning rows below the cutoff as the lower board rewinds.
            if (info.index >= 4 && phase.fromOffset > 0) {
              const top = lerp(LOWER_TOP, geom.slotY[4], enterP);
              ps.clipTop = Math.max(0, (top - ps.y) / ps.scale);
              ps.opacity *= smoothstep(1 - ps.clipTop / ROW_H);
            }
            ps.focus = enterP * 0.9;
            ps.zIndex = 31;
            ps.isFocused = true;
          } else {
            const dimEndOpacity = boardState.opacity * 0.08;
            const dimEndScale = 0.97;
            ps.x = 0;
            ps.y = boardState.y;
            ps.scale = fromScoreReveal ? lerp(0.97, dimEndScale, fastDimP) : lerp(1, dimEndScale, fastDimP);
            ps.opacity = fromScoreReveal
              ? lerp(boardState.opacity * 0.14, dimEndOpacity, fastDimP)
              : lerp(boardState.opacity, dimEndOpacity, fastDimP);
            ps.visible = ps.opacity > 0.005;
            ps.zIndex = 10;
            ps.clipTop = boardState.clipTop;
            ps.clipBottom = boardState.clipBottom;
          }
          ps.oldRank = info.row.dq ? '–' : String(info.rank).padStart(2, '0');
          ps.newRank = ps.oldRank;
          ps.qualified = info.qualified;
          ps.tied = info.tied;
          ps.badgeText = info.status;
          ps.totalValue = info.row.dq ? null : info.row.total;
        }

        if (sPrev && sPrev.rows.length >= 4) {
          cut.visible = true;
          cut.y = lerp(CUT_TOP, geom.cutY, enterP);
          cut.scale = lerp(1, geom.cutScale, enterP);
          cut.opacity = fromScoreReveal ? lerp(0.14, 1, enterP) : 1;
          cut.tie = sPrev.hasCutoffTie ? 1 : 0;
          cut.zIndex = 29;
        }

        const lift = fromScoreReveal ? smoothstep((localT - 190) / (phase.duration - 190))
          : smoothstep((localT - (phase.fromOffset > 0 ? 140 : 0)) / (phase.duration - 140));
        const activePs = states.get(activeId);
        if (activePs) {
          let srcX = 0;
          let srcY = geom.chalY;
          let srcTall = 1;
          let srcRail = 0;
          if (fromScoreReveal) {
            srcY = focusStack.ys[drawIds.indexOf(activeId)] ?? ARENA_H * 0.4;
            srcTall = 1;
          } else {
            const prevWaitingIds = batchOrderIds.slice(batchIdx);
            const rc = getRailCoords(prevWaitingIds, activeId, ARENA_W);
            srcX = rc ? rc.x : (ARENA_W - RAIL_W) * 0.5;
            srcY = rc ? rc.y : RAIL_Y;
            srcTall = 0;
            srcRail = 1;
          }
          const railOutP = fromScoreReveal ? 1 : smoothstep((lift - .42) / .58);
          activePs.visible = true;
          activePs.x = lerp(srcX, 0, railOutP);
          activePs.y = lerp(srcY, geom.chalY, lift);
          activePs.tall = lerp(srcTall, 0.25, lift);
          activePs.rail = lerp(srcRail, 0, railOutP);
          activePs.scale = lerp(1, geom.scale, lift);
          activePs.opacity = lerp(srcRail ? 0.78 : 1, 1, enterP);
          activePs.focus = 1;
          activePs.highlight = 1;
          activePs.rankAlpha = 0;
          activePs.badgeAlpha = 0;
          activePs.scoreCellAlphas = [railOutP, railOutP, railOutP];
          activePs.zIndex = 50;
          activePs.isFocused = true;
        }

        const prevWait = fromScoreReveal ? [] : batchOrderIds.slice(batchIdx);
        positionRailCards(states, waitingIds, fromScoreReveal ? clamp01(localT / 380) : lift, fromScoreReveal ? null : prevWait, fromScoreReveal);
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      if (phase.type === 'focus-morph') {
        const sMap = stageMaps[phase.stageIndex];
        const stage = stages[phase.stageIndex];
        const meta = focusMeta.get(phase) || { cutoffStart: 1 };
        const fifthGeom = getFocusGeometry('fifth', 3, CUT_H, meta.lastTieIndex);
        const cutGeom = getFocusGeometry('cutoff', meta.cutoffStart, CUT_H, meta.lastTieIndex);
        const batchIdx = batchOrderIds.length - phase.remainingCount;
        const activeId = batchOrderIds[batchIdx];
        const waitingIds = batchOrderIds.slice(batchIdx + 1);
        const morphP = smoothstep(p);

        headText = 'Live Standings';
        counterCount = prevCount + batchIdx;
        mistOpacity = 0.80;

        for (const [id, info] of sMap.entries()) {
          const ps = states.get(id);
          if (!ps) continue;
          const idx = info.index;
          const inFifth = fifthGeom.indices.includes(idx);
          const inCutoff = cutGeom.indices.includes(idx);
          if (inFifth) {
            ps.visible = true;
            ps.x = 0;
            ps.y = lerp(fifthGeom.slotY[idx], cutGeom.slotY[idx] ?? cutGeom.exitY, morphP);
            ps.scale = lerp(fifthGeom.scale, cutGeom.scale, morphP);
            ps.opacity = inCutoff ? 1 : 1 - morphP;
            ps.focus = 0.9;
            ps.zIndex = 31;
            ps.isFocused = true;
          } else if (inCutoff) {
            ps.visible = true;
            ps.x = 0;
            ps.y = cutGeom.slotY[idx];
            ps.scale = lerp(0.96, cutGeom.scale, morphP);
            ps.opacity = lerp(0.08, 1, morphP);
            ps.focus = morphP * 0.9;
            ps.zIndex = 31;
            ps.isFocused = true;
          } else {
            applyPlateBoardSlot(ps, idx, 0, 4, 0);
            ps.scale = 0.97;
            ps.opacity *= 0.08;
            ps.visible = ps.opacity > 0.005;
          }
          ps.oldRank = info.row.dq ? '–' : String(info.rank).padStart(2, '0');
          ps.newRank = ps.oldRank;
          ps.qualified = info.qualified;
          ps.tied = info.tied;
          ps.badgeText = info.status;
          ps.totalValue = info.row.dq ? null : info.row.total;
        }

        if (stage && stage.rows.length >= 4) {
          cut.visible = true;
          cut.y = lerp(fifthGeom.cutY, cutGeom.cutY, morphP);
          cut.scale = lerp(fifthGeom.cutScale, cutGeom.cutScale, morphP);
          cut.opacity = 1;
          cut.tie = stage.hasCutoffTie ? 1 : 0;
          cut.zIndex = 29;
        }

        const activePs = states.get(activeId);
        if (activePs) {
          const prevWait = batchOrderIds.slice(batchIdx);
          const rc = getRailCoords(prevWait, activeId, ARENA_W);
          const srcX = rc ? rc.x : (ARENA_W - RAIL_W) * 0.5;
          const srcY = rc ? rc.y : RAIL_Y;
          const railOutP = smoothstep((morphP - .42) / .58);
          activePs.visible = true;
          activePs.x = lerp(srcX, 0, railOutP);
          activePs.y = lerp(srcY, cutGeom.chalY, morphP);
          activePs.tall = lerp(0, 0.25, morphP);
          activePs.rail = 1 - railOutP;
          activePs.scale = lerp(1, cutGeom.scale, morphP);
          activePs.opacity = lerp(0.78, 1, morphP);
          activePs.focus = 1;
          activePs.highlight = 1;
          activePs.rankAlpha = 0;
          activePs.badgeAlpha = 0;
          activePs.scoreCellAlphas = [railOutP, railOutP, railOutP];
          activePs.zIndex = 50;
          activePs.isFocused = true;
        }

        positionRailCards(states, waitingIds, morphP, batchOrderIds.slice(batchIdx), false);
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      if (phase.type === 'insert-player' && (phase.mode === 'cutoff' || phase.mode === 'fifth')) {
        const j = phase.stageIndex;
        const prevStage = stages[j - 1];
        const nextStage = stages[j];
        const prevMap = stageMaps[j - 1];
        const nextMap = stageMaps[j];
        const activeId = phase.playerId;
        const activeNextInfo = nextMap.get(activeId);
        const targetIdx = activeNextInfo ? activeNextInfo.index : 3;
        const batchIdx = batchOrderIds.indexOf(activeId);
        const waitingIds = batchOrderIds.slice(batchIdx + 1);
        const meta = focusMeta.get(phase) || { cutoffStart: phase.focusKind === 'cutoff' ? 1 : 3, directEnter: true };
        const geom = getFocusGeometry(phase.focusKind || phase.mode, meta.cutoffStart, CUT_H, meta.lastTieIndex);

        const needRailLift = !meta.directEnter;
        const liftDur = needRailLift ? 420 : 0;
        const liftP = needRailLift ? smoothstep(localT / liftDur) : 1;
        const gapStart = needRailLift ? 400 : 340;
        const gapEnd = gapStart + 560;
        const gapP = smoothstep((localT - gapStart) / (gapEnd - gapStart));
        const flyStart = needRailLift ? 720 : 660;
        const flyEnd = Math.min(phase.duration - 280, flyStart + 700);
        const flyP = easeFlight((localT - flyStart) / (flyEnd - flyStart));
        const landEnd = Math.min(phase.duration, flyEnd + 360);
        const sweepP = clamp01((localT - flyEnd) / 360);
        const impactP = smoothstep((localT - (flyEnd - 80)) / 380);
        const tailFade = 1 - smoothstep((localT - (flyEnd + 180)) / Math.max(180, phase.duration - flyEnd - 180));
        void landEnd;

        headText = 'Live Standings';
        counterCount = prevCount + batchIdx + (localT >= flyEnd - 40 ? 1 : 0);
        mistOpacity = 0.80;

        const prevTied = Boolean(prevStage?.hasCutoffTie);
        const nextTied = Boolean(nextStage?.hasCutoffTie);
        const tieBlend = prevTied === nextTied
          ? (nextTied ? 1 : 0)
          : lerp(prevTied ? 1 : 0, nextTied ? 1 : 0, impactP);

        const rowShiftMap = new Map();
        const maxFocusIdx = geom.indices[geom.indices.length - 1];
        let maxCrossGlow = 0;

        for (const [id, pInfo] of prevMap.entries()) {
          const oldIdx = pInfo.index;
          if (!geom.indices.includes(oldIdx)) continue;
          const nInfo = nextMap.get(id);
          const newIdx = nInfo ? nInfo.index : oldIdx + 1;
          const startY = geom.slotY[oldIdx];
          let endY = geom.slotY[newIdx];
          let outOpacity = 1;
          if (newIdx > maxFocusIdx) {
            endY = geom.exitY;
            outOpacity = 1 - gapP;
          }
          const curY = lerp(startY, endY, gapP);
          const rowCenterY = curY + ROW_H * 0.5;
          const distToCut = rowCenterY - geom.cutoffCenterY;
          const crossSpotGlow = Math.exp(-Math.pow(distToCut / 38, 2)) * (oldIdx === 3 && newIdx === 4 ? Math.sin(Math.PI * gapP) : 0);
          if (crossSpotGlow > maxCrossGlow) maxCrossGlow = crossSpotGlow;

          let qualifiedWeight = pInfo.qualified;
          if (oldIdx === 3 && newIdx === 4) {
            const tCut = smoothstep((distToCut + CUTLINE_TRANSITION_RANGE) / (CUTLINE_TRANSITION_RANGE * 2));
            qualifiedWeight = 1 - tCut;
          } else if (nInfo) {
            qualifiedWeight = lerp(pInfo.qualified, nInfo.qualified, gapP);
          }

          const rankCross = newIdx !== oldIdx ? smoothstep((gapP - 0.35) / 0.50) : 0;
          const prevBadge = pInfo.status;
          const nextBadge = nInfo ? nInfo.status : '';
          // The tie label should appear in sync with the tint, not while
          // the challenger is still waiting above the cutoff.
          const badgeP = nInfo?.tied ? impactP : smoothstep((gapP - 0.2) / 0.6);
          let badgeText = badgeP < 0.5 ? prevBadge : nextBadge;
          let badgeAlpha = prevBadge !== nextBadge ? Math.abs(1 - 2 * badgeP) : 1;
          if (newIdx === 4 && oldIdx !== 4 && !nextTied && nInfo && Number.isFinite(nextStage?.fifthPlaceGap) && nextStage.fifthPlaceGap > 0) {
            const gapCountP = clamp01((localT - (flyEnd - 80)) / 420);
            // Do not flash the final deficit before its count-up starts.
            if (gapP >= 0.5) {
              badgeText = gapCountP < 1 ? formatGap(Math.round(nextStage.fifthPlaceGap * easeOutCubic(gapCountP))) : nextBadge;
              badgeAlpha = smoothstep(gapCountP * 2);
            }
          }

          let tiedWeight = 0;
          if (nInfo && nextTied && nInfo.tied) tiedWeight = lerp(pInfo.tied, 1, impactP);
          else if (pInfo.tied) tiedWeight = lerp(pInfo.tied, nInfo?.tied || 0, impactP);

          const isCutPair = nextTied ? nInfo?.tied : (oldIdx === 3 || newIdx === 3) && phase.mode === 'fifth';
          const totalGlow = isCutPair ? impactP * 0.75 * tailFade : 0;

          rowShiftMap.set(id, {
            y: curY,
            opacity: outOpacity,
            oldRank: pInfo.row.dq ? '–' : String(pInfo.rank).padStart(2, '0'),
            newRank: pInfo.row.dq ? '–' : String(nInfo?.rank || newIdx + 1).padStart(2, '0'),
            rankCross,
            qualified: qualifiedWeight,
            tied: tiedWeight,
            badgeText,
            badgeAlpha,
            totalGlow,
          });
        }

        positionFocusLayoutRows(states, j - 1, geom, false, rowShiftMap);

        // Ensure challenger lands at slotY[targetIdx] continuously
        const activePs = states.get(activeId);
        if (activePs && activeNextInfo) {
          const dstY = geom.slotY[targetIdx];
          let srcX = 0;
          let srcY = geom.chalY;
          let railVal = 0;
          let scaleVal = geom.scale;
          let alphaVal = 1;
          let tallVal = 0.25;
          let scoreA = 1;
          if (needRailLift && localT < liftDur) {
            const prevWait = batchOrderIds.slice(batchIdx);
            const rc = getRailCoords(prevWait, activeId, ARENA_W);
            const railOut = smoothstep((liftP - .42) / .58);
            srcX = lerp(rc ? rc.x : (ARENA_W - RAIL_W) * 0.5, 0, railOut);
            srcY = lerp(rc ? rc.y : RAIL_Y, geom.chalY, liftP);
            railVal = 1 - railOut;
            scaleVal = lerp(1, geom.scale, liftP);
            alphaVal = lerp(0.78, 1, liftP);
            tallVal = lerp(0, 0.25, liftP);
            scoreA = railOut;
          }
          const landedY = lerp(srcY, dstY, flyP);
          const activeCenterY = landedY + ROW_H * 0.5;
          let chalQualified = activeNextInfo.qualified;
          if (targetIdx < 4) {
            const targetDist = activeCenterY - geom.cutoffCenterY;
            const tCutChal = smoothstep((targetDist + CUTLINE_TRANSITION_RANGE) / (CUTLINE_TRANSITION_RANGE * 2));
            const posQ = (1 - tCutChal) * flyP;
            chalQualified = activeNextInfo.qualified ? Math.max(posQ, smoothstep((flyP - 0.25) / 0.65)) : 0;
          } else {
            chalQualified = 0;
          }

          let chalTied = nextTied && activeNextInfo.tied ? impactP : 0;
          let chalBadge = '';
          let chalBadgeA = 0;
          if (localT >= flyEnd - 120) {
            if (targetIdx === 4 && !nextTied && Number.isFinite(nextStage?.fifthPlaceGap) && nextStage.fifthPlaceGap > 0) {
              const gP = clamp01((localT - (flyEnd - 120)) / 420);
              chalBadge = gP < 1
                ? formatGap(Math.round(nextStage.fifthPlaceGap * easeOutCubic(gP)))
                : activeNextInfo.status;
              chalBadgeA = smoothstep(gP * 2);
            } else {
              chalBadge = activeNextInfo.status;
              chalBadgeA = smoothstep((localT - (flyEnd - 120)) / 260);
            }
          }

          const pulse = sweepP > 0 && sweepP < 1 ? 0.008 * Math.sin(Math.PI * sweepP) : 0;
          activePs.visible = true;
          activePs.x = flyP > 0 ? srcX * (1 - flyP) - 14 * Math.sin(Math.PI * flyP) : srcX;
          activePs.y = landedY;
          activePs.scale = scaleVal + pulse;
          activePs.opacity = alphaVal;
          activePs.tall = lerp(tallVal, 0, flyP);
          activePs.rail = railVal;
          activePs.focus = lerp(1, 0.9, sweepP);
          activePs.highlight = (1 - sweepP) * 0.9;
          activePs.qualified = chalQualified;
          activePs.tied = chalTied;
          activePs.totalGlow = activeNextInfo.tied ? impactP * 0.75 * tailFade : (targetIdx < 4 ? impactP * 0.5 * tailFade : 0);
          activePs.scoreCellAlphas = [scoreA, scoreA, scoreA];
          activePs.totalValue = activeNextInfo.row.dq ? null : activeNextInfo.row.total;
          activePs.totalAlpha = 1;
          activePs.oldRank = '';
          activePs.newRank = activeNextInfo.row.dq ? '–' : String(activeNextInfo.rank).padStart(2, '0');
          activePs.rankAlpha = flyP > 0.35 ? 1 : 0;
          activePs.rankCross = smoothstep((flyP - 0.35) / 0.50);
          activePs.badgeText = chalBadge;
          activePs.badgeAlpha = activeNextInfo.tied ? Math.max(0, 2 * impactP - 1) : chalBadgeA;
          activePs.zIndex = 50;
          activePs.isFocused = true;
          if (sweepP > 0 && sweepP < 1) {
            activePs.sweepAlpha = Math.sin(Math.PI * sweepP);
            activePs.sweepP = sweepP;
          }
        }

        cut.visible = true;
        cut.y = geom.cutY;
        cut.scale = geom.cutScale;
        cut.opacity = 1;
        cut.glow = maxCrossGlow;
        cut.diamondScale = 1 + maxCrossGlow * 0.25;
        cut.tie = tieBlend;
        cut.zIndex = 29;

        const prevWait = batchOrderIds.slice(batchIdx);
        positionRailCards(states, waitingIds, needRailLift ? liftP : 1, needRailLift ? prevWait : waitingIds, false);
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      if (phase.type === 'insert-player' && phase.mode === 'normal') {
        const j = phase.stageIndex;
        const prevStage = stages[j - 1];
        const nextStage = stages[j];
        const prevMap = stageMaps[j - 1];
        const nextMap = stageMaps[j];
        const activeId = phase.playerId;
        const activeNextInfo = nextMap.get(activeId);
        const targetIdx = activeNextInfo ? activeNextInfo.index : prevStage.rows.length;
        const batchIdx = batchOrderIds.indexOf(activeId);
        const waitingIds = batchOrderIds.slice(batchIdx + 1);
        const fromScoreReveal = prevPh?.type === 'score-reveal';
        const scrollDur = phase.scrollDuration || 0;
        const scrollP = scrollDur > 0 ? smoothstep(localT / scrollDur) : 1;
        const curOffset = lerp(phase.fromOffset || 0, phase.toOffset || 0, scrollP);
        const insT = Math.max(0, localT - scrollDur);
        const insDur = Math.max(1, phase.duration - scrollDur);

        const gapStart = scrollDur > 0 ? 180 : 280;
        const gapP = smoothstep((insT - gapStart) / 480);
        const flyStart = scrollDur > 0 ? 520 : 620;
        const flyP = easeFlight((insT - flyStart) / 760);
        const landEnd = flyStart + 760;
        const sweepP = clamp01((insT - landEnd) / 370);
        const restoreP = fromScoreReveal ? smoothstep(localT / 380) : 1;
        const railSettleP = fromScoreReveal || needRailShift(batchIdx) ? smoothstep(localT / 380) : 1;
        function needRailShift(bi) { return bi >= 0 && waitingIds.length > 0; }

        const expandWindowP = waitingIds.length === 0 ? smoothstep((insT - (landEnd + 60)) / 300) : 0;
        const visibleLower = waitingIds.length > 0 ? 3 : lerp(3, 4, fromScoreReveal ? 1 : expandWindowP);

        if (fromScoreReveal && localT < 220) {
          headText = groupTitle;
          headOpacity = 1 - smoothstep(localT / 220);
        } else if (fromScoreReveal && localT < 440) {
          headText = 'Live Standings';
          headOpacity = smoothstep((localT - 220) / 220);
        } else {
          headText = 'Live Standings';
        }
        counterCount = prevCount + batchIdx + (insT >= landEnd ? 1 : 0);
        mistOpacity = fromScoreReveal
          ? (scrollDur > 0 ? lerp(0.72, 0.40, scrollP) * (1 - smoothstep((insT - gapStart) / 320)) : lerp(0.72, 0, restoreP))
          : 0;

        for (const [id, pInfo] of prevMap.entries()) {
          const ps = states.get(id);
          if (!ps) continue;
          const nInfo = nextMap.get(id);
          const oldIdx = pInfo.index;
          const newIdx = nInfo ? nInfo.index : oldIdx;
          const shift = oldIdx >= targetIdx ? gapP : 0;
          const effIdx = oldIdx + shift;
          applyPlateBoardSlot(ps, effIdx, curOffset, visibleLower, fromScoreReveal ? (mistOpacity / 0.72) : 0);
          ps.oldRank = pInfo.row.dq ? '–' : String(pInfo.rank).padStart(2, '0');
          ps.newRank = pInfo.row.dq ? '–' : String(nInfo?.rank || newIdx + 1).padStart(2, '0');
          ps.rankCross = newIdx !== oldIdx ? smoothstep((gapP - 0.35) / 0.50) : 0;
          ps.qualified = lerp(pInfo.qualified, nInfo?.qualified ?? pInfo.qualified, gapP);
          ps.tied = lerp(pInfo.tied, nInfo?.tied ?? pInfo.tied, gapP);
          const prevBadge = pInfo.status;
          const nextBadge = nInfo?.status ?? '';
          ps.badgeText = gapP < 0.5 ? prevBadge : nextBadge;
          ps.badgeAlpha = prevBadge !== nextBadge ? Math.abs(1 - 2 * smoothstep((gapP - 0.2) / 0.6)) : 1;
          ps.totalValue = pInfo.row.dq ? null : pInfo.row.total;
        }

        if (nextStage && nextStage.rows.length >= 4) {
          cut.visible = true;
          cut.opacity = prevStage && prevStage.rows.length < 4
            ? smoothstep(flyP)
            : (fromScoreReveal ? lerp(0.14, 1, 1 - mistOpacity / 0.72) : 1);
          cut.scale = fromScoreReveal ? lerp(0.97, 1, 1 - mistOpacity / 0.72) : 1;
          cut.y = CUT_TOP;
          cut.tie = lerp(prevStage?.hasCutoffTie ? 1 : 0, nextStage.hasCutoffTie ? 1 : 0, smoothstep(insT / insDur));
        }

        const activePs = states.get(activeId);
        if (activePs && activeNextInfo) {
          const destY = targetIdx < 4 ? targetIdx * ROW_H : LOWER_TOP + (targetIdx - 4 - curOffset) * ROW_H;
          const finalDestY = targetIdx < 4
            ? targetIdx * ROW_H
            : LOWER_TOP + (targetIdx - 4 - (phase.toOffset || 0)) * ROW_H;
          const drawY = fromScoreReveal
            ? (focusStack.ys[drawIds.indexOf(activeId)] ?? ARENA_H * 0.4)
            : RAIL_Y;
          const readyY = computeNormalReadyY({
            fromScoreReveal,
            targetIdx,
            hasTop4: Boolean(prevStage && prevStage.rows.length >= 4),
            drawY,
            finalDestY,
            lowerTop: LOWER_TOP,
          });
          let srcX = 0;
          let srcY = readyY;
          let srcTall = 0.25;
          let srcRail = 0;
          if (fromScoreReveal) {
            const liftReady = smoothstep((localT - 190) / 340);
            srcX = 0;
            srcY = lerp(drawY, readyY, liftReady);
            srcTall = lerp(1, 0.25, liftReady);
          } else {
            const prevWait = batchOrderIds.slice(batchIdx);
            const rc = getRailCoords(prevWait, activeId, ARENA_W);
            const liftDur = scrollDur > 0 ? Math.min(380, scrollDur) : 380;
            const liftP = smoothstep(localT / liftDur);
            const railOut = smoothstep((liftP - .42) / .58);
            srcX = lerp(rc ? rc.x : (ARENA_W - RAIL_W) * 0.5, 0, railOut);
            srcY = lerp(rc ? rc.y : RAIL_Y, readyY, liftP);
            srcTall = lerp(0, 0.25, liftP);
            srcRail = 1 - railOut;
          }
          const pulse = sweepP > 0 && sweepP < 1 ? 0.008 * Math.sin(Math.PI * sweepP) : 0;
          const readyScale = flyP > 0 ? lerp(1.03, 1, flyP) : lerp(1, 1.03, smoothstep(localT / 280));
          activePs.visible = true;
          const arcAmp = Math.min(16, Math.abs(destY - srcY) * 0.2);
          activePs.x = flyP > 0 ? srcX * (1 - flyP) - arcAmp * Math.sin(Math.PI * flyP) : srcX;
          activePs.y = lerp(srcY, destY, flyP);
          activePs.scale = readyScale + pulse;
          activePs.opacity = 1;
          activePs.tall = lerp(srcTall, 0, flyP);
          activePs.rail = flyP > 0 ? srcRail * (1 - flyP) : srcRail;
          activePs.focus = (1 - flyP) * 0.9;
          activePs.highlight = (1 - flyP) * 0.9;
          activePs.scoreCellAlphas = [1 - srcRail, 1 - srcRail, 1 - srcRail];
          activePs.totalValue = activeNextInfo.row.dq ? null : activeNextInfo.row.total;
          activePs.totalAlpha = 1;
          activePs.oldRank = '';
          activePs.newRank = activeNextInfo.row.dq ? '–' : String(activeNextInfo.rank).padStart(2, '0');
          activePs.rankAlpha = flyP > 0.35 ? 1 : 0;
          activePs.rankCross = smoothstep((flyP - 0.35) / 0.50);
          activePs.badgeText = insT >= landEnd - 80 ? activeNextInfo.status : '';
          activePs.badgeAlpha = smoothstep((insT - (landEnd - 80)) / 240);
          activePs.zIndex = 50;
          activePs.isFocused = flyP < 0.7;
          if (sweepP > 0 && sweepP < 1) {
            activePs.sweepAlpha = Math.sin(Math.PI * sweepP);
            activePs.sweepP = sweepP;
          }
        }

        const prevWait = fromScoreReveal ? null : batchOrderIds.slice(batchIdx);
        positionRailCards(states, waitingIds, railSettleP, prevWait, fromScoreReveal);
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      if (phase.type === 'focus-exit') {
        const sIdx = phase.stageIndex;
        const sMap = stageMaps[sIdx];
        const stage = stages[sIdx];
        const prevKind = phase.focusKind || 'cutoff';
        const meta = focusMeta.get(phase) || { cutoffStart: prevKind === 'cutoff' ? 1 : 3 };
        const geom = getFocusGeometry(prevKind, meta.cutoffStart, CUT_H, meta.lastTieIndex);
        const waitingIds = phase.remainingCount > 0 ? batchOrderIds.slice(batchOrderIds.length - phase.remainingCount) : [];
        const exitP = easeFocusEntry(p);
        const visibleLower = waitingIds.length > 0 ? 3 : 4;

        headText = 'Live Standings';
        counterCount = prevCount + (batchOrderIds.length - phase.remainingCount);
        mistOpacity = lerp(0.80, 0, exitP);

        for (const [id, info] of sMap.entries()) {
          const ps = states.get(id);
          if (!ps) continue;
          const endState = { ...ps };
          applyPlateBoardSlot(endState, info.index, 0, visibleLower, 0);
          const inSlice = geom.indices.includes(info.index);
          if (inSlice) {
            ps.visible = true;
            ps.x = 0;
            ps.y = lerp(geom.slotY[info.index], endState.y, exitP);
            ps.scale = lerp(geom.scale, 1, exitP);
            ps.opacity = lerp(1, endState.opacity, exitP);
            ps.focus = (1 - exitP) * 0.9;
            ps.zIndex = 31;
            ps.isFocused = exitP < 0.8;
            ps.clipTop = lerp(0, endState.clipTop, exitP);
            ps.clipBottom = lerp(0, endState.clipBottom, exitP);
          } else {
            ps.x = 0;
            ps.y = endState.y;
            ps.scale = lerp(0.97, 1, exitP);
            ps.opacity = endState.opacity * lerp(0.08, 1, smoothstep((exitP - 0.65) / 0.35));
            ps.visible = ps.opacity > 0.005;
            ps.zIndex = 12;
            ps.clipTop = endState.clipTop;
            ps.clipBottom = endState.clipBottom;
          }
          ps.oldRank = info.row.dq ? '–' : String(info.rank).padStart(2, '0');
          ps.newRank = ps.oldRank;
          ps.qualified = info.qualified;
          ps.tied = info.tied;
          ps.badgeText = info.status;
          ps.totalValue = info.row.dq ? null : info.row.total;
        }

        if (stage && stage.rows.length >= 4) {
          cut.visible = true;
          cut.y = lerp(geom.cutY, CUT_TOP, exitP);
          cut.scale = lerp(geom.cutScale, 1, exitP);
          cut.tie = stage.hasCutoffTie ? 1 : 0;
          cut.opacity = 1;
          cut.zIndex = 24;
        }

        positionRailCards(states, waitingIds, 1, waitingIds, false);
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }

      // settle (return offset to 0, park 1:1 with .qs-final)
      {
        const sIdx = phase.stageIndex ?? (stages.length - 1);
        const stage = stages[sIdx];
        const settleP = smoothstep(p);
        const curOffset = lerp(phase.fromOffset || 0, phase.toOffset || 0, settleP);
        assignBoardStage(states, sIdx, curOffset, 4, 0);
        if (stage && stage.rows.length >= 4) {
          cut.visible = true;
          cut.opacity = 1;
          cut.tie = stage.hasCutoffTie ? 1 : 0;
        }
        headText = 'Live Standings';
        counterCount = snapRows.length;
        return { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity };
      }
    }

    function applyStateToDom(frameState) {
      const { states, trackLit, cut, mistOpacity, headText, headOpacity, counterCount, counterOpacity } = frameState;
      if (heading.textContent !== headText) heading.textContent = headText;
      if (heading._lastOpacity !== headOpacity) {
        heading._lastOpacity = headOpacity;
        heading.style.opacity = headOpacity;
      }
      const nextCounter = counterCount + ' / ' + eligibleCount + ' Completed';
      if (counter.textContent !== nextCounter) counter.textContent = nextCounter;
      if (counter._lastOpacity !== counterOpacity) {
        counter._lastOpacity = counterOpacity;
        counter.style.opacity = counterOpacity;
      }
      for (let i = 0; i < 3; i++) {
        if (trackEls[i] && trackEls[i]._lastLit !== trackLit[i]) {
          trackEls[i]._lastLit = trackLit[i];
          trackEls[i].style.setProperty('--track-lit', trackLit[i].toFixed(3));
        }
      }
      if (mist._lastOpacity !== mistOpacity) {
        mist._lastOpacity = mistOpacity;
        mist.style.opacity = mistOpacity.toFixed(3);
        mist.style.visibility = mistOpacity > 0.005 ? 'visible' : 'hidden';
      }
      arenaCut.style.opacity = cut.visible ? cut.opacity.toFixed(3) : '0';
      arenaCut.style.transform = `translate3d(0,${cut.y.toFixed(2)}px,0) scale(${cut.scale.toFixed(4)})`;
      arenaCut.style.zIndex = cut.zIndex;
      arenaCut.style.setProperty('--cut-glow', cut.glow.toFixed(3));
      arenaCut.style.setProperty('--cut-tie', cut.tie.toFixed(3));
      arenaCut.style.setProperty('--diamond-scale', cut.diamondScale.toFixed(3));

      const setStyle = (node, prop, cacheKey, val, cache) => {
        if (cache[cacheKey] !== val) {
          cache[cacheKey] = val;
          node.style[prop] = val;
        }
      };
      const setVar = (node, name, cacheKey, val, cache) => {
        if (cache[cacheKey] !== val) {
          cache[cacheKey] = val;
          node.style.setProperty(name, val);
        }
      };

      for (const [id, ps] of states.entries()) {
        const ref = platesById.get(id);
        if (!ref) continue;
        const { el, rankWrap, rankOld, rankNew, scoreEls, totalEl, badgeEl, sweepEl, cache } = ref;
        if (!ps.visible || ps.opacity <= 0.005) {
          if (cache.vis !== false) {
            cache.vis = false;
            cache.opacity = '0';
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          }
          continue;
        }
        if (cache.vis !== true) {
          cache.vis = true;
          el.style.visibility = 'visible';
        }
        setStyle(el, 'opacity', 'opacity', ps.opacity.toFixed(3), cache);
        setStyle(el, 'transform', 'transform', `translate3d(${ps.x.toFixed(2)}px,${ps.y.toFixed(2)}px,0) scale(${ps.scale.toFixed(4)})`, cache);
        const zVal = String(ps.zIndex);
        setStyle(el, 'zIndex', 'zIndex', zVal, cache);
        const clipVal = ps.clipTop > 0.5 || ps.clipBottom > 0.5
          ? `inset(${ps.clipTop.toFixed(1)}px 0 ${ps.clipBottom.toFixed(1)}px 0)`
          : '';
        setStyle(el, 'clipPath', 'clipPath', clipVal, cache);
        if (cache.isRail !== ps.isRail) {
          cache.isRail = ps.isRail;
          el.classList.toggle('is-rail', ps.isRail);
        }
        if (cache.isFocused !== ps.isFocused) {
          cache.isFocused = ps.isFocused;
          el.classList.toggle('is-focused', ps.isFocused);
        }
        setVar(el, '--rail', 'rail', ps.rail.toFixed(4), cache);
        setVar(el, '--tall', 'tall', ps.tall.toFixed(4), cache);
        setVar(el, '--focus', 'focus', ps.focus.toFixed(3), cache);
        setVar(el, '--highlight', 'highlight', ps.highlight.toFixed(3), cache);
        setVar(el, '--qualified', 'qualified', ps.qualified.toFixed(3), cache);
        setVar(el, '--tied', 'tied', ps.tied.toFixed(3), cache);
        setVar(el, '--total-glow', 'totalGlow', ps.totalGlow.toFixed(3), cache);
        setVar(el, '--rank-alpha', 'rankAlpha', ps.rankAlpha.toFixed(3), cache);
        setVar(el, '--badge-alpha', 'badgeAlpha', ps.badgeAlpha.toFixed(3), cache);

        setStyle(rankWrap, 'opacity', 'rankWrapOp', ps.rankAlpha.toFixed(3), cache);
        if (cache.oldRank !== ps.oldRank) {
          cache.oldRank = ps.oldRank;
          rankOld.textContent = ps.oldRank;
        }
        if (cache.newRank !== ps.newRank) {
          cache.newRank = ps.newRank;
          rankNew.textContent = ps.newRank;
        }
        const rc = ps.rankCross;
        setStyle(rankOld, 'opacity', 'rankOldOp', (1 - smoothstep(rc / 0.55)).toFixed(3), cache);
        setStyle(rankOld, 'transform', 'rankOldTf', `translateY(${(-8 * rc).toFixed(2)}px)`, cache);
        setStyle(rankNew, 'opacity', 'rankNewOp', (ps.oldRank ? smoothstep((rc - 0.45) / 0.55) : rc).toFixed(3), cache);
        setStyle(rankNew, 'transform', 'rankNewTf', `translateY(${(8 * (1 - rc)).toFixed(2)}px)`, cache);

        const row = rowById.get(id);
        for (let col = 0; col < 3; col++) {
          const cel = scoreEls[col];
          const txt = ps.scorePlaceholders[col]
            ? '—'
            : (row?.dq && row.scores[col] == null ? '—' : score(row?.scores[col]));
          if (cache['sc' + col] !== txt) {
            cache['sc' + col] = txt;
            cel.textContent = txt;
          }
          setStyle(cel, 'opacity', 'scoreOp' + col, (ps.scoreCellAlphas[col] * Math.max(0, 1 - ps.rail * 2.5)).toFixed(3), cache);
          const scTf = ps.scoreCellY[col] === 0 && ps.scoreCellScale[col] === 1
            ? ''
            : `translateY(${ps.scoreCellY[col].toFixed(2)}px) scale(${ps.scoreCellScale[col].toFixed(4)})`;
          setStyle(cel, 'transform', 'scoreTf' + col, scTf, cache);
        }

        const totalTxt = ps.totalPlaceholder ? '—' : (row?.dq ? 'DQ' : ps.totalValue == null ? '—' : score(ps.totalValue));
        if (cache.total !== totalTxt) {
          cache.total = totalTxt;
          totalEl.textContent = totalTxt;
        }
        setStyle(totalEl, 'opacity', 'totalOp', ps.totalAlpha.toFixed(3), cache);

        if (cache.badge !== ps.badgeText) {
          cache.badge = ps.badgeText;
          badgeEl.textContent = ps.badgeText;
        }
        setStyle(badgeEl, 'opacity', 'badgeOp', (ps.badgeAlpha * Math.max(0, 1 - ps.rail * 3)).toFixed(3), cache);

        if (sweepEl) {
          setVar(sweepEl, '--sweep-alpha', 'sweepAlpha', ps.sweepAlpha.toFixed(3), cache);
          setVar(sweepEl, '--sweep-p', 'sweepP', ps.sweepP.toFixed(3), cache);
        }
      }
    }

    function finishReveal() {
      revealFrame = 0;
      clearTimeout(revealTimer);
      revealTimer = 0;
      arena.remove();
      final.style.removeProperty('opacity');
      final.style.removeProperty('pointer-events');
      heading.textContent = 'Live Standings';
      heading.style.removeProperty('opacity');
      counter.textContent = snapRows.length + ' / ' + eligibleCount + ' Completed';
      counter.style.removeProperty('opacity');
      board.dataset.cue = '';
      onDone?.();
    }

    if (cfg.reducedMotion) {
      const kps = R.standingsReducedFrames(timeline);
      const stepReduced = () => {
        revealTimer = 0;
        if (!board.isConnected) return;
        const elapsed = now() - cue.start;
        if (elapsed >= timeline.end) {
          finishReveal();
          return;
        }
        let chosen = kps[0];
        let nextAt = timeline.end;
        for (let i = 0; i < kps.length; i++) {
          if (elapsed >= kps[i].at) {
            chosen = kps[i];
          } else {
            nextAt = kps[i].at;
            break;
          }
        }
        applyStateToDom(computeRevealState(chosen ? chosen.evalAt : elapsed));
        const waitMs = Math.max(16, Math.ceil(nextAt - elapsed));
        revealTimer = setTimeout(stepReduced, waitMs);
      };
      stepReduced();
      return;
    }

    function frame() {
      if (!board.isConnected) return;
      const elapsed = now() - cue.start;
      if (elapsed >= timeline.end) {
        finishReveal();
        return;
      }
      applyStateToDom(computeRevealState(elapsed));
      revealFrame = requestAnimationFrame(frame);
    }

    // Paint initial frame synchronously before first browser paint so Frame 0 never leaks final standings.
    frame();
  }

  function mount(viewport, ctx) {
    const board = viewport.querySelector('.qs');
    if (!board) return;
    const { R, score, cfg, now, getCurrentState, getRenderedScene, sceneHtml, setRenderedHtml, repaint } = ctx;
    const st = getCurrentState();
    const scroll = st.broadcast.standings;
    clearTimeout(scrollTimer);
    scrollTimer = 0;

    const roll = board.querySelector('.qs-roll');
    const items = [...board.querySelectorAll('.qs-final > .qs-row, .qs-roll > .qs-row')];
    const key = JSON.stringify([st.eventId, st.qualifier.drawnAt, board.dataset.round]);
    const before = lastBoard?.key === key ? lastBoard : null;
    let replaced = !before || ctx.replaced;
    const rowHeight = items[0]?.offsetHeight || ROW_H_FALLBACK;
    const start = performance.now();
    const from = before?.offset ?? 0;
    const initial = R.standingsScroll(scroll, items.length, now());
    const seek = !cfg.reducedMotion && !replaced && Math.abs(initial.offset - from) > 0.08;
    const moving = replaced ? [] : before.moving;
    const motionStart = replaced ? start : before.motionStart;
    const body = board.querySelector('.qs-body');
    const edge = roll.parentElement.offsetTop;
    const bottom = edge + rowHeight * 4;
    const visibility = (top) => Math.max(0, Math.min(1, (top + rowHeight - edge) / rowHeight, (bottom - top) / rowHeight));
    const hasArena = Boolean(board.querySelector('.qs-arena'));

    if (replaced) {
      const rows = new Map();
      for (const el of items) {
        const rank = +el.dataset.rank;
        const y = rank <= 4 ? el.offsetTop : edge + (rank - 5) * rowHeight;
        rows.set(el.dataset.id, { rank, y, template: el.cloneNode(true) });
      }
      lastBoard = { key, rows, offset: 0, moving, motionStart };
      for (const el of cfg.reducedMotion || scroll?.completedOnly || hasArena ? [] : items) {
        const old = before?.rows.get(el.dataset.id);
        const current = rows.get(el.dataset.id);
        if (!old) {
          el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480 });
          continue;
        }
        if (old.template.isEqualNode(current.template)) continue;
        const y = old.y - (old.rank > 4 ? from * rowHeight : 0);
        const end = current.y - (current.rank > 4 ? initial.offset * rowHeight : 0);
        if (Math.min(y, end) >= bottom) continue;
        const layer = document.createElement('div');
        layer.className = 'qs-flight';
        const prior = old.template;
        const next = current.template.cloneNode(true);
        const output = next.querySelector('output');
        const prevOutput = prior.querySelector('output');
        const climbing = current.rank < old.rank;
        layer.style.zIndex = climbing ? 3 : 2;
        layer.append(prior, next);
        body.append(layer);
        el.style.visibility = 'hidden';
        moving.push({
          el, layer, prior, next, output, prevOutput, current, y, climbing,
          changedRank: old.rank !== current.rank, oldRank: old.rank,
        });
      }
    }

    if (hasArena) {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      roll.style.transform = 'translate3d(0,0px,0)';
      roll.parentElement.style.setProperty('--fade', '0px');
      if (replaced || (!revealFrame && !revealTimer)) {
        cancelAnimationFrame(revealFrame);
        clearTimeout(revealTimer);
        revealFrame = 0;
        revealTimer = 0;
        const cue = scroll.reveal;
        const tl = resolveTimeline(st, cue, R);
        playBatch(board, cue, tl, st, ctx, () => {
          const cur = getCurrentState();
          const liveRound = cur.derived.activeRound;
          const liveSig = boardSignature(cur, liveRound, Boolean(cur.broadcast.standings?.completedOnly));
          if (board.dataset.round === liveRound && liveSig === board.dataset.boardSig) {
            setRenderedHtml(sceneHtml(cur, getRenderedScene()));
            mount(viewport, { ...ctx, replaced: false });
          } else {
            repaint();
          }
        });
      }
      return;
    }

    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    let lastRollTransform = '';
    let lastScrolling = null;
    let lastFadePx = null;
    function frame(time) {
      scrollFrame = 0;
      clearTimeout(scrollTimer);
      scrollTimer = 0;
      if (!board.isConnected) return;
      const curState = getCurrentState();
      const curScroll = curState.broadcast.standings;
      const age = Math.max(0, time - motionStart);
      const seekAge = Math.max(0, time - start);
      const clock = R.standingsScroll(curScroll, items.length, now());
      let offset = cfg.reducedMotion ? R.standingsReducedOffset(clock) : clock.offset;
      if (seek) offset = from + (offset - from) * smoothstep(Math.min(1, seekAge / 650));
      lastBoard.offset = offset;
      const rollTransform = 'translate3d(0,' + (-offset * rowHeight).toFixed(2) + 'px,0)';
      if (rollTransform !== lastRollTransform) {
        lastRollTransform = rollTransform;
        roll.style.transform = rollTransform;
      }
      const fade = Math.max(0, Math.min(1, offset * 2, (clock.distance - offset) * 2));
      const isScrolling = fade > 0;
      if (isScrolling !== lastScrolling) {
        lastScrolling = isScrolling;
        roll.parentElement.classList.toggle('is-scrolling', isScrolling);
      }
      const fadePx = Math.round(fade * rowHeight * 0.85 * 2) / 2;
      if (fadePx !== lastFadePx) {
        lastFadePx = fadePx;
        roll.parentElement.style.setProperty('--fade', fadePx + 'px');
      }
      for (const item of moving) {
        const { el, layer, prior, next, output, prevOutput, current, y, climbing, changedRank, oldRank } = item;
        const progress = smoothstep(Math.min(1, Math.max(0, (age - 1150) / 1450)));
        const mix = smoothstep(Math.min(1, Math.max(0, (age - (changedRank ? 1380 : 0)) / 900)));
        const dest = current.y - (current.rank > 4 ? offset * rowHeight : 0);
        const source = oldRank > 4 ? Math.min(bottom, Math.max(edge - rowHeight, y)) : y;
        const pos = source + (dest - source) * progress;
        layer.style.transform = 'translateY(' + pos + 'px)';
        const dim = changedRank && !climbing ? 1 - 0.72 * Math.sin(Math.PI * progress) : 1;
        const enter = oldRank > 4 ? visibility(y) : 1;
        const exit = current.rank > 4 ? visibility(dest) : 1;
        layer.style.opacity = dim * (enter + (exit - enter) * progress);
        layer.style.backgroundColor = 'rgba(250,247,255,' + Math.sin(Math.PI * progress) + ')';
        prior.style.opacity = 1 - mix;
        next.style.opacity = mix;
        if (output.dataset.total && output.dataset.total !== prevOutput.dataset.total) {
          const a = +prevOutput.dataset.total;
          const b = +output.dataset.total;
          const value = score(a + (b - a) * smoothstep(Math.min(1, age / 1150)));
          if (output.textContent !== value || prevOutput.textContent !== value) output.textContent = prevOutput.textContent = value;
        }
        if (age >= 2600) {
          el.style.visibility = '';
          layer.remove();
        }
      }
      if (age >= 2600) moving.length = 0;
      const playing = curScroll?.startedAt != null && offset < clock.distance;
      if (moving.length || (seek && seekAge < 650)) {
        scrollFrame = requestAnimationFrame(frame);
      } else if (playing) {
        if (cfg.reducedMotion) {
          scrollTimer = setTimeout(() => {
            scrollTimer = 0;
            if (board.isConnected) scrollFrame = requestAnimationFrame(frame);
          }, Math.max(16, Math.ceil(clock.reducedPage.delay / Math.max(0.1, cfg.speed))));
        } else if (clock.elapsed < clock.hold) {
          scrollTimer = setTimeout(() => {
            scrollTimer = 0;
            if (board.isConnected) scrollFrame = requestAnimationFrame(frame);
          }, Math.max(1, Math.ceil((clock.hold - clock.elapsed) / Math.max(0.1, cfg.speed))));
        } else {
          scrollFrame = requestAnimationFrame(frame);
        }
      }
    }
    frame(start);
  }

  window.StandingsBoard = {
    renderRow, cutoffLine, rankFlight,
    render,
    mount,
    isRevealActive,
    boardSignature,
    stop,
  };
})();
