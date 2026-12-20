/* Arcaea Broadcast Kit — UMD Score, Judgement, Grade & Match Decision Rules
 * Mirrors ACAHKU public/js/score-rules.js conventions adapted to Arcaea scoring:
 *   baseScore = floor(10,000,000 * (pure + 0.5 * far) / totalNotes) + shinyPure
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ArcaeaScoreRules = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const MAX_BASE_SCORE = 10000000;
  const DEFAULT_SHINY_CAP = 10000;
  const DIFFICULTIES = Object.freeze(['PST', 'PRS', 'FTR', 'BYD', 'ETR', 'INS']);

  const DIFFICULTY_META = Object.freeze({
    PST: { index: 0, label: 'PAST', cornerAsset: 'song_cell_corner_0.png', maxRecallAsset: 'max-recall-pst.png' },
    PRS: { index: 1, label: 'PRESENT', cornerAsset: 'song_cell_corner_1.png', maxRecallAsset: 'max-recall-prs.png' },
    FTR: { index: 2, label: 'FUTURE', cornerAsset: 'song_cell_corner_2.png', maxRecallAsset: 'max-recall-ftr.png' },
    BYD: { index: 3, label: 'BEYOND', cornerAsset: 'song_cell_corner_3.png', maxRecallAsset: 'max-recall-byd.png' },
    INS: { index: 5, label: 'INSCRIBED' },
    ETR: { index: 4, label: 'ETERNAL', cornerAsset: 'song_cell_corner_4.png', maxRecallAsset: 'max-recall-etr.png' },
  });

  const GRADE_THRESHOLDS = Object.freeze([
    { minScore: 9900000, code: 'EX+', cls: 'grade-explus', asset: 'grade_explus.png', isWide: true },
    { minScore: 9800000, code: 'EX', cls: 'grade-ex', asset: 'grade_ex.png', isWide: false },
    { minScore: 9500000, code: 'AA', cls: 'grade-aa', asset: 'grade_aa.png', isWide: true },
    { minScore: 9200000, code: 'A', cls: 'grade-a', asset: 'grade_a.png', isWide: true },
    { minScore: 8900000, code: 'B', cls: 'grade-b', asset: 'grade_b.png', isWide: true },
    { minScore: 8600000, code: 'C', cls: 'grade-c', asset: 'grade_c.png', isWide: true },
    { minScore: 0, code: 'D', cls: 'grade-d', asset: 'grade_d.png', isWide: true },
  ]);

  const CLEAR_TYPES = Object.freeze({
    PM: { code: 'PM', label: 'PURE MEMORY', iconAsset: 'track_full.png', iconClass: 'clr-pure', bannerAsset: 'clear_pure.png', bannerClass: 'clear-pm-img' },
    FR: { code: 'FR', label: 'FULL RECALL', iconAsset: 'track_full.png', iconClass: 'clr-full', bannerAsset: 'clear_full.png', bannerClass: 'clear-fr-img' },
    HC: { code: 'HC', label: 'HARD CLEAR', iconAsset: 'track_normal.png', iconClass: 'clr-normal', bannerAsset: 'clear_normal.png', bannerClass: 'clear-nc-img' },
    NC: { code: 'NC', label: 'TRACK COMPLETE', iconAsset: 'track_normal.png', iconClass: 'clr-normal', bannerAsset: 'clear_normal.png', bannerClass: 'clear-nc-img' },
    EC: { code: 'EC', label: 'EASY CLEAR', iconAsset: 'track_normal.png', iconClass: 'clr-normal', bannerAsset: 'clear_normal.png', bannerClass: 'clear-nc-img' },
    TL: { code: 'TL', label: 'TRACK LOST', iconAsset: 'track_fail.png', iconClass: 'clr-fail', bannerAsset: 'clear_fail.png', bannerClass: 'clear-fail-img' },
  });

  function nonNegInt(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.floor(num);
  }

  function validScore(score, maxPureCount) {
    if (!Number.isSafeInteger(score) || score < 0) return false;
    const cap = maxPureCount === undefined
      ? MAX_BASE_SCORE + DEFAULT_SHINY_CAP
      : MAX_BASE_SCORE + nonNegInt(maxPureCount);
    return score <= cap;
  }

  function normaliseJudgements(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { pure: 0, shinyPure: 0, far: 0, lost: 0 };
    }
    const pure = nonNegInt(input.pure);
    const shinyPure = Math.min(pure, nonNegInt(input.shinyPure !== undefined ? input.shinyPure : input.shiny));
    const far = input.far !== undefined
      ? nonNegInt(input.far)
      : nonNegInt(input.earlyFar) + nonNegInt(input.lateFar);
    const lost = nonNegInt(input.lost);
    return { pure, shinyPure, far, lost };
  }

  function sumJudgements(j) {
    const n = normaliseJudgements(j);
    return n.pure + n.far + n.lost;
  }

  function computeScoreFromJudgements(j, totalNotes) {
    const notes = nonNegInt(totalNotes);
    if (notes <= 0) return 0;
    const n = normaliseJudgements(j);
    return Math.floor((MAX_BASE_SCORE * (n.pure + 0.5 * n.far)) / notes) + n.shinyPure;
  }

  // Match overlay only. Judges may have entered the current song before the reveal.
  function previousTrackTotal(scores, slot, override) {
    if (!slot) return null;
    if (Number.isSafeInteger(override) && override >= 0 && override < 100000000) return override;
    const prior = scores.slice(0, slot);
    if (prior.length !== slot || !prior.every(Number.isFinite)) return null;
    return prior.reduce((sum, value) => sum + value, 0);
  }

  function buildStandingsStages(reveal) {
    const ids = Array.isArray(reveal?.ids) ? reveal.ids : [];
    const previousIds = Array.isArray(reveal?.previous) ? reveal.previous : [];
    const snap = reveal?.snapshot;
    const allRows = Array.isArray(snap?.rows) ? snap.rows : [];
    const idSet = new Set(ids);
    const prevSet = new Set(previousIds);
    const adjudicated = new Set(Array.isArray(snap?.adjudicated) ? snap.adjudicated : []);
    const confirmedSet = new Set(Array.isArray(snap?.confirmed) ? snap.confirmed : []);
    const batchOrder = allRows.filter((r) => idSet.has(r.playerId)).reverse();

    function computeStage(list) {
      const rows = list.map((r, idx) => ({ ...r, rank: idx + 1 }));
      const rankByPlayerId = {};
      for (const r of rows) rankByPlayerId[r.playerId] = r.rank;
      const r4 = rows[3] || null;
      const r5 = rows[4] || null;
      const cutoffScore = r4 ? r4.total : null;
      const tied = new Set();
      let hasCutoffTie = false;
      for (let idx = 0; idx < Math.min(4, rows.length); idx++) {
        const row = rows[idx];
        const next = rows[idx + 1];
        if (next && row.total === next.total && (row.tiebreakScore ?? null) === (next.tiebreakScore ?? null) &&
            !(adjudicated.has(row.playerId) && adjudicated.has(next.playerId))) {
          tied.add(row.playerId);
          tied.add(next.playerId);
          for (let k = idx + 2; k < rows.length; k++) {
            const other = rows[k];
            if (other.total !== row.total || (other.tiebreakScore ?? null) !== (row.tiebreakScore ?? null)) break;
            tied.add(other.playerId);
          }
          if (idx === 3) hasCutoffTie = true;
        }
      }
      const tiedPlayerIds = hasCutoffTie
        ? [...tied].filter((pid) => rows.find((r) => r.playerId === pid)?.total === cutoffScore)
        : [];
      const fifthPlaceGap = r4 && r5 && !hasCutoffTie && r4.total > r5.total ? r4.total - r5.total : 0;
      return {
        rows,
        rankByPlayerId,
        cutoffScore,
        qualifiedPlayerIds: rows.slice(0, 4).map((r) => r.playerId),
        confirmedPlayerIds: rows.filter((r) => confirmedSet.has(r.playerId)).map((r) => r.playerId),
        fifthPlaceGap,
        tiedPlayerIds,
        hasCutoffTie,
      };
    }

    const stages = [computeStage(allRows.filter((r) => prevSet.has(r.playerId)))];
    const included = new Set(previousIds);
    for (const playerRow of batchOrder) {
      included.add(playerRow.playerId);
      stages.push(computeStage(allRows.filter((r) => included.has(r.playerId))));
    }
    return { batchOrder, stages };
  }

  function standingsTimeline(spec, legacySize) {
    const isObj = spec && typeof spec === 'object';
    const first = isObj ? !(spec.previous && spec.previous.length) : Boolean(spec);
    const rawSize = isObj ? (Array.isArray(spec.ids) ? spec.ids.length : 0) : Math.max(1, Number(legacySize) || 1);
    const { batchOrder, stages } = isObj && Array.isArray(spec.snapshot?.rows)
      ? buildStandingsStages(spec)
      : { batchOrder: [], stages: [] };
    const size = batchOrder.length || rawSize;
    const phases = [];
    let cursor = 0;
    const push = (type, duration, extra = {}) => {
      const phase = { type, start: cursor, duration, ...extra };
      phases.push(phase);
      cursor += duration;
      return phase;
    };

    if (first) {
      push('group-focus', size <= 2 ? 900 : 1000);
      push('score-reveal', 3050);
      push('first-place', size <= 2 ? 1150 : 1300, { stageIndex: stages.length ? stages.length - 1 : 1 });
      push('settle', 450, { stageIndex: stages.length ? stages.length - 1 : 1, fromOffset: 0, toOffset: 0 });
    } else {
      push('previous-board', 1700, { stageIndex: 0 });
      push('group-focus', size <= 2 ? 1000 : 1150, { stageIndex: 0 });
      push('score-reveal', 3050, { stageIndex: 0 });

      const insertionModes = [];
      for (let j = 1; j <= batchOrder.length; j++) {
        const pid = batchOrder[j - 1].playerId;
        const prev = stages[j - 1];
        const next = stages[j];
        const targetIdx = (next.rankByPlayerId[pid] || 1) - 1;
        const tieChanged = next.hasCutoffTie !== prev.hasCutoffTie ||
          next.tiedPlayerIds.join(',') !== prev.tiedPlayerIds.join(',');
        let mode = 'normal';
        // The focus area accommodates ranks 4–7 above the waiting rail.
        // Longer ties use the scrolling board to keep the challenger visible.
        if (prev.rows.length >= 4 && (targetIdx <= 4 || (tieChanged && targetIdx <= 6))) {
          mode = targetIdx < 4 ? 'cutoff' : 'fifth';
        }
        insertionModes.push({ pid, mode, targetIdx });
      }

      let boardOffset = 0;
      let inFocus = false;
      let focusKind = null;
      for (let idx = 0; idx < insertionModes.length; idx++) {
        const j = idx + 1;
        const { pid, mode, targetIdx } = insertionModes[idx];
        const remainingCount = insertionModes.length - j;
        if (mode !== 'normal') {
          if (!inFocus) {
            const enterDur = 560 + (boardOffset > 0 ? Math.min(440, boardOffset * 50) : 0);
            push('focus-enter', enterDur, {
              mode,
              stageIndex: j - 1,
              remainingCount: insertionModes.length - idx,
              fromOffset: boardOffset,
              toOffset: 0,
            });
            boardOffset = 0;
            inFocus = true;
            focusKind = mode;
          } else if (focusKind === 'fifth' && mode === 'cutoff') {
            push('focus-morph', 320, { stageIndex: j - 1, remainingCount: insertionModes.length - idx });
            focusKind = 'cutoff';
          }
          const insertDur = mode === 'cutoff' ? 2050 : 1850;
          push('insert-player', insertDur, {
            playerId: pid,
            mode,
            focusKind,
            stageIndex: j,
            remainingCount,
            fromOffset: 0,
            toOffset: 0,
            scrollDuration: 0,
          });
          const nextMode = insertionModes[idx + 1]?.mode;
          if (!nextMode || nextMode === 'normal') {
            push('focus-exit', 750, { focusKind, stageIndex: j, remainingCount });
            inFocus = false;
            focusKind = null;
          }
        } else {
          const totalRows = stages[j]?.rows.length || 0;
          const visibleLower = remainingCount > 0 ? 3 : 4;
          const maxOffset = Math.max(0, totalRows - (4 + visibleLower));
          const targetOffset = targetIdx < 4 + visibleLower
            ? 0
            : Math.max(0, Math.min(maxOffset, targetIdx - (4 + Math.min(2, visibleLower - 1))));
          const scrollDuration = targetOffset !== boardOffset
            ? Math.min(1400, 450 + Math.abs(targetOffset - boardOffset) * 75)
            : 0;
          push('insert-player', scrollDuration + 1750, {
            playerId: pid,
            mode: 'normal',
            stageIndex: j,
            remainingCount,
            fromOffset: boardOffset,
            toOffset: targetOffset,
            scrollDuration,
          });
          boardOffset = targetOffset;
        }
      }

      if (!batchOrder.length) {
        for (let k = 0; k < size; k++) {
          push('insert-player', 1750, { playerId: null, mode: 'normal', stageIndex: k + 1, remainingCount: size - k - 1, fromOffset: 0, toOffset: 0, scrollDuration: 0 });
        }
      }

      const settleDur = boardOffset > 0 ? Math.min(1200, 500 + boardOffset * 70) : 550;
      push('settle', settleDur, { stageIndex: stages.length ? stages.length - 1 : size, fromOffset: boardOffset, toOffset: 0 });
    }

    function getPhase(elapsed) {
      if (!phases.length) return null;
      if (elapsed <= 0) return phases[0];
      for (const phase of phases) {
        if (elapsed < phase.start + phase.duration) return phase;
      }
      return phases[phases.length - 1];
    }

    return { first, size, batchOrder, stages, phases, end: cursor, getPhase };
  }

  // Static clients sample settled frames. A sample must never disclose a
  // score or position before the same information lands on the live timeline.
  function standingsReducedFrames(timeline) {
    const frames = [];
    for (const ph of timeline.phases) {
      const end = ph.start + ph.duration - 1;
      if (ph.type === 'previous-board') frames.push({ at: ph.start, evalAt: ph.start });
      if (ph.type === 'group-focus') {
        // Only neutral nameplates and placeholders at this point.
        frames.push({ at: ph.start, evalAt: end });
      } else if (ph.type === 'score-reveal') {
        for (const delay of [550, 1050, 1550, 2750]) {
          frames.push({ at: ph.start + delay, evalAt: ph.start + delay });
        }
      } else if (ph.type === 'insert-player' || ph.type === 'first-place') {
        const landed = ph.type === 'first-place' ? ph.duration * .8 :
          ph.mode === 'normal' ? ph.scrollDuration + (ph.scrollDuration ? 1280 : 1380) : 1420;
        frames.push({ at: ph.start + landed, evalAt: ph.start + landed });
      }
      frames.push({ at: end, evalAt: end });
    }
    return frames;
  }

  // Time is shared across OBS and the desk. Smoothstep starts and ends at rest.
  function standingsScroll(board, count, now) {
    const distance = Math.max(0, count - 8);
    const duration = Math.max(6000, distance * 1600);
    const hold = 5000;
    const saved = Number.isFinite(board?.elapsed) ? board.elapsed : 0;
    const running = Number.isFinite(board?.startedAt);
    const elapsed = Math.min(hold + duration, Math.max(0, saved + (running ? now - board.startedAt : 0)));
    const t = Math.max(0, (elapsed - hold) / duration);
    const offset = distance * t * t * (3 - 2 * t);
    // A stepped page and a smooth scroll can show different rows at the same
    // instant. Keep the visible page and time to its next step across controls.
    const stepMs = duration / Math.max(1, Math.ceil(distance / 4));
    const page = board?.reducedPage;
    const savedPage = Number.isFinite(page?.offset) && Number.isFinite(page?.delay);
    const legacyPause = !running && !savedPage;
    const base = savedPage ? page.offset : legacyPause ? Math.round(offset) : 0;
    const delay = savedPage ? page.delay : hold;
    const age = savedPage ? (running ? Math.max(0, now - board.startedAt) : 0) : legacyPause ? 0 : elapsed;
    const steps = age < delay ? 0 : 1 + Math.floor((age - delay) / stepMs);
    const reducedPage = {
      offset: Math.min(distance, Math.max(0, base + steps * 4)),
      delay: delay + steps * stepMs - age,
    };
    return { elapsed, hold, duration, distance, offset, reducedPage, stepMs };
  }

  function standingsReducedOffset(clock) {
    return clock?.reducedPage?.offset ?? 0;
  }

  function waitingStandingsScroll(startedAt, count, now) {
    const smooth = (v) => {
      const x = Math.max(0, Math.min(1, v));
      return x * x * (3 - 2 * x);
    };
    const holdStart = 5000;
    const holdEnd = 3000;
    const fadeOut = 450;
    const reset = 80;
    const fadeIn = 450;
    const distance = Math.max(0, (Number(count) || 0) - 8);
    if (distance <= 0) {
      return {
        active: false,
        phase: 'static',
        cycle: 0,
        cycleElapsed: 0,
        cycleDuration: 0,
        holdStart,
        scrollDuration: 0,
        holdEnd,
        fadeOut,
        reset,
        fadeIn,
        distance: 0,
        offset: 0,
        opacity: 1,
        maskFade: 0,
        reducedOffset: 0,
        reducedPages: [0],
        reducedCycleDuration: 0,
        nextChangeIn: null,
        reducedNextChangeIn: null,
      };
    }

    const scrollDuration = Math.max(6000, distance * 1600);
    const cycleDuration = holdStart + scrollDuration + holdEnd + fadeOut + reset + fadeIn;
    const elapsed = Math.max(0, Number.isFinite(startedAt) ? now - startedAt : 0);
    const cycle = Math.floor(elapsed / cycleDuration);
    const t = elapsed - cycle * cycleDuration;

    const scrollEnd = holdStart + scrollDuration;
    const holdEndEnd = scrollEnd + holdEnd;
    const fadeOutEnd = holdEndEnd + fadeOut;
    const resetEnd = fadeOutEnd + reset;

    let phase = 'fade-in';
    let offset = 0;
    let opacity = 1;
    let maskFade = 0;
    let nextChangeIn = 0;

    if (t < holdStart) {
      phase = 'hold-start';
      nextChangeIn = holdStart - t;
    } else if (t < scrollEnd) {
      phase = 'scroll';
      const u = (t - holdStart) / scrollDuration;
      offset = distance * u * u * (3 - 2 * u);
      maskFade = Math.max(0, Math.min(1, offset * 2, (distance - offset) * 2));
    } else if (t < holdEndEnd) {
      phase = 'hold-end';
      offset = distance;
      nextChangeIn = holdEndEnd - t;
    } else if (t < fadeOutEnd) {
      phase = 'fade-out';
      offset = distance;
      opacity = 1 - smooth((t - holdEndEnd) / fadeOut);
    } else if (t < resetEnd) {
      phase = 'reset';
      offset = 0;
      opacity = 0;
    } else {
      phase = 'fade-in';
      offset = 0;
      opacity = smooth((t - resetEnd) / fadeIn);
    }

    const reducedPages = [0];
    for (let off = 4; off < distance; off += 4) reducedPages.push(off);
    reducedPages.push(distance);
    const pageStep = Math.max(3500, Math.round(scrollDuration / Math.max(1, reducedPages.length - 1)));
    const reducedCycleDuration = holdStart + pageStep * (reducedPages.length - 1);
    const rt = elapsed - Math.floor(elapsed / reducedCycleDuration) * reducedCycleDuration;
    let reducedOffset = 0;
    let reducedNextChangeIn = holdStart - rt;
    if (rt >= holdStart) {
      const idx = Math.min(reducedPages.length - 1, 1 + Math.floor((rt - holdStart) / pageStep));
      reducedOffset = reducedPages[idx];
      reducedNextChangeIn = holdStart + idx * pageStep - rt;
    }

    return {
      active: true,
      phase,
      cycle,
      cycleElapsed: t,
      cycleDuration,
      holdStart,
      scrollDuration,
      holdEnd,
      fadeOut,
      reset,
      fadeIn,
      distance,
      offset,
      opacity,
      maskFade,
      reducedOffset,
      reducedPages,
      reducedCycleDuration,
      nextChangeIn,
      reducedNextChangeIn,
    };
  }

  function waitingOnDeckPage(startedAt, pageCount, now, reduced = false) {
    const count = Math.max(0, Math.floor(Number(pageCount) || 0));
    if (count <= 1) {
      return { active: false, pageIndex: 0, phase: 'static', opacity: 1, nextChangeIn: null };
    }
    const smooth = (v) => {
      const x = Math.max(0, Math.min(1, v));
      return x * x * (3 - 2 * x);
    };
    const hold = 6000;
    const fadeOut = 450;
    const reset = 80;
    const fadeIn = 450;
    const slotMs = hold + fadeOut + reset + fadeIn;
    const elapsed = Math.max(0, Number.isFinite(startedAt) ? now - startedAt : 0);
    const totalCycle = count * slotMs;
    const t = elapsed - Math.floor(elapsed / totalCycle) * totalCycle;
    const slot = Math.floor(t / slotMs);
    const local = t - slot * slotMs;

    if (reduced) {
      return { active: true, pageIndex: slot, phase: 'hold', opacity: 1, nextChangeIn: slotMs - local };
    }

    if (local < fadeIn) {
      const initial = elapsed < fadeIn;
      return {
        active: true,
        pageIndex: slot,
        phase: initial ? 'hold' : 'fade-in',
        opacity: initial ? 1 : smooth(local / fadeIn),
        nextChangeIn: initial ? hold + fadeIn - local : 0,
      };
    }
    if (local < fadeIn + hold) {
      return {
        active: true,
        pageIndex: slot,
        phase: 'hold',
        opacity: 1,
        nextChangeIn: fadeIn + hold - local,
      };
    }
    if (local < fadeIn + hold + fadeOut) {
      return {
        active: true,
        pageIndex: slot,
        phase: 'fade-out',
        opacity: 1 - smooth((local - fadeIn - hold) / fadeOut),
        nextChangeIn: 0,
      };
    }
    return {
      active: true,
      pageIndex: (slot + 1) % count,
      phase: 'reset',
      opacity: 0,
      nextChangeIn: 0,
    };
  }

  function formatScore(n) {
    if (n === null || n === undefined || !Number.isFinite(Number(n))) return '—';
    const clamped = Math.max(0, Math.round(Number(n)));
    const digits = String(clamped).padStart(8, '0');
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  }

  function formatScoreDiff(delta) {
    if (delta === null || delta === undefined || !Number.isFinite(Number(delta))) return '—';
    const d = Math.round(Number(delta));
    if (d === 0) return "±00'000'000";
    const sign = d > 0 ? '+' : '-';
    return `${sign}${formatScore(Math.abs(d))}`;
  }

  function computeGrade(score) {
    const val = Math.max(0, Number(score) || 0);
    for (const tier of GRADE_THRESHOLDS) {
      if (val >= tier.minScore) {
        return { code: tier.code, cls: tier.cls, asset: tier.asset, isWide: tier.isWide };
      }
    }
    const fallback = GRADE_THRESHOLDS[GRADE_THRESHOLDS.length - 1];
    return { code: fallback.code, cls: fallback.cls, asset: fallback.asset, isWide: fallback.isWide };
  }

  function computeClearType(j, opts) {
    const cfg = opts && typeof opts === 'object' ? opts : {};
    if (cfg.gaugeFailed) return { ...CLEAR_TYPES.TL };
    const n = normaliseJudgements(j);
    if (n.far === 0 && n.lost === 0 && n.pure > 0) return { ...CLEAR_TYPES.PM };
    if (n.lost === 0 && (n.pure + n.far) > 0) return { ...CLEAR_TYPES.FR };
    if (cfg.hardMode) return { ...CLEAR_TYPES.HC };
    if (cfg.easyMode) return { ...CLEAR_TYPES.EC };
    return { ...CLEAR_TYPES.NC };
  }

  function getRatingTier(ptt) {
    const val = Number(ptt) || 0;
    if (val >= 13.0) return 6;
    if (val >= 12.5) return 6;
    if (val >= 12.0) return 5;
    if (val >= 11.0) return 4;
    if (val >= 10.0) return 3;
    if (val >= 7.0) return 2;
    if (val >= 3.5) return 1;
    return 0;
  }

  function total(scores) {
    if (!Array.isArray(scores)) throw new TypeError('scores must be an array');
    let sum = 0;
    for (const s of scores) {
      if (s === null || s === undefined) continue;
      if (!validScore(s)) throw new RangeError(`Invalid Arcaea score: ${s}`);
      sum += s;
    }
    return sum;
  }

  function extractResultMetrics(entry) {
    if (!entry || typeof entry !== 'object') return { score: null, shinyPure: null, far: null };
    const score = Number.isFinite(Number(entry.score)) ? Number(entry.score) : null;
    const j = entry.judgements ? normaliseJudgements(entry.judgements) : (
      entry.pure !== undefined || entry.shinyPure !== undefined || entry.far !== undefined
        ? normaliseJudgements(entry)
        : null
    );
    return {
      score,
      shinyPure: entry.shinyPure !== undefined ? nonNegInt(entry.shinyPure) : (j ? j.shinyPure : null),
      far: entry.far !== undefined ? nonNegInt(entry.far) : (j ? j.far : null),
    };
  }

  function compare(a, b) {
    const ma = extractResultMetrics(a);
    const mb = extractResultMetrics(b);
    if (ma.score === null || mb.score === null) {
      return { winner: 'tie', diff: 0, tiebreaker: 'none' };
    }
    if (ma.score !== mb.score) {
      return {
        winner: ma.score > mb.score ? 'p1' : 'p2',
        diff: ma.score - mb.score,
        tiebreaker: 'score',
      };
    }
    if (ma.shinyPure !== null && mb.shinyPure !== null && ma.shinyPure !== mb.shinyPure) {
      return {
        winner: ma.shinyPure > mb.shinyPure ? 'p1' : 'p2',
        diff: ma.shinyPure - mb.shinyPure,
        tiebreaker: 'shinyPure',
      };
    }
    if (ma.far !== null && mb.far !== null && ma.far !== mb.far) {
      return {
        winner: ma.far < mb.far ? 'p1' : 'p2',
        diff: mb.far - ma.far,
        tiebreaker: 'far',
      };
    }
    return { winner: 'tie', diff: 0, tiebreaker: 'none' };
  }

  function matchDecision(match) {
    if (!match || !Array.isArray(match.scores) || match.scores.length < 2) {
      return { winner: 'tie', winnerIndex: null, p1Total: 0, p2Total: 0, p1Wins: 0, p2Wins: 0, reason: 'tie' };
    }
    const rowsA = match.scores[0] || [];
    const rowsB = match.scores[1] || [];
    const jA = Array.isArray(match.judgements?.[0]) ? match.judgements[0] : [];
    const jB = Array.isArray(match.judgements?.[1]) ? match.judgements[1] : [];
    const mode = match.mode === 'best-of' ? 'best-of' : 'cumulative';
    const slots = Math.min(rowsA.length, rowsB.length);

    let p1Wins = 0;
    let p2Wins = 0;
    let shinyA = 0;
    let shinyB = 0;
    let farA = 0;
    let farB = 0;
    let hasShiny = true;
    let hasFar = true;

    for (let i = 0; i < slots; i++) {
      const resA = rowsA[i] === null ? null : { score: rowsA[i], judgements: jA[i] };
      const resB = rowsB[i] === null ? null : { score: rowsB[i], judgements: jB[i] };
      if (resA && resB) {
        const c = compare(resA, resB);
        if (c.winner === 'p1') p1Wins += 1;
        else if (c.winner === 'p2') p2Wins += 1;
      }
      if (jA[i] && jB[i]) {
        const na = normaliseJudgements(jA[i]);
        const nb = normaliseJudgements(jB[i]);
        shinyA += na.shinyPure;
        shinyB += nb.shinyPure;
        farA += na.far;
        farB += nb.far;
      } else {
        hasShiny = false;
        hasFar = false;
      }
    }

    const p1Total = total(rowsA);
    const p2Total = total(rowsB);
    const incomplete = slots === 0 || rowsA.slice(0, slots).includes(null) || rowsB.slice(0, slots).includes(null);

    if (mode === 'best-of') {
      const target = Math.floor(slots / 2) + 1;
      if (p1Wins >= target && p1Wins > p2Wins) {
        return { winner: 'p1', winnerIndex: 0, p1Total, p2Total, p1Wins, p2Wins, reason: 'sets' };
      }
      if (p2Wins >= target && p2Wins > p1Wins) {
        return { winner: 'p2', winnerIndex: 1, p1Total, p2Total, p1Wins, p2Wins, reason: 'sets' };
      }
    }

    if (incomplete) {
      return { winner: 'tie', winnerIndex: null, p1Total, p2Total, p1Wins, p2Wins, reason: 'incomplete' };
    }

    if (p1Total !== p2Total) {
      const w = p1Total > p2Total ? 'p1' : 'p2';
      return { winner: w, winnerIndex: w === 'p1' ? 0 : 1, p1Total, p2Total, p1Wins, p2Wins, reason: 'score' };
    }

    if (hasShiny && shinyA !== shinyB) {
      const w = shinyA > shinyB ? 'p1' : 'p2';
      return { winner: w, winnerIndex: w === 'p1' ? 0 : 1, p1Total, p2Total, p1Wins, p2Wins, reason: 'shinyPure' };
    }

    if (hasFar && farA !== farB) {
      const w = farA < farB ? 'p1' : 'p2';
      return { winner: w, winnerIndex: w === 'p1' ? 0 : 1, p1Total, p2Total, p1Wins, p2Wins, reason: 'far' };
    }

    for (const round of match.tiebreaks || []) {
      if (!round || !round.confirmed || !Array.isArray(round.scores)) continue;
      const tc = compare(
        { score: round.scores[0], judgements: round.judgements?.[0] },
        { score: round.scores[1], judgements: round.judgements?.[1] }
      );
      if (tc.winner !== 'tie') {
        return {
          winner: tc.winner,
          winnerIndex: tc.winner === 'p1' ? 0 : 1,
          p1Total,
          p2Total,
          p1Wins,
          p2Wins,
          reason: `tiebreak-${tc.tiebreaker}`,
        };
      }
    }

    return { winner: 'tie', winnerIndex: null, p1Total, p2Total, p1Wins, p2Wins, reason: 'tie' };
  }

  function freezeDrawProfile(tier, label, quotas, fallbackOrder) {
    return Object.freeze({
      tier,
      label,
      quotas: Object.freeze({ ...quotas }),
      fallbackOrder: Object.freeze([...fallbackOrder]),
    });
  }

  const TIER_1_DRAW = freezeDrawProfile(1, 'Tier 1 · 10 ×5 · 10+ ×3', { '10': 5, '10+': 3, '11': 0 }, ['10+', '10', '11']);
  const TIER_2_DRAW = freezeDrawProfile(2, 'Tier 2 · 10 ×4 · 10+ ×4', { '10': 4, '10+': 4, '11': 0 }, ['10+', '10', '11']);
  const TIER_3_DRAW = freezeDrawProfile(3, 'Tier 3 · 10 ×2 · 10+ ×5 · 11 ×1', { '10': 2, '10+': 5, '11': 1 }, ['10+', '10', '11']);
  const TIER_4_DRAW = freezeDrawProfile(4, 'Tier 4 · 10+ ×5 · 11 ×3', { '10': 0, '10+': 5, '11': 3 }, ['10+', '11', '10']);
  const TIER_5_DRAW = freezeDrawProfile(5, 'Tier 5 · 10+ ×3 · 11 ×5', { '10': 0, '10+': 3, '11': 5 }, ['11', '10+', '10']);

  const MATCH_DRAW_PROFILES = Object.freeze({
    'W-R1-M1': TIER_1_DRAW,
    'W-R1-M2': TIER_1_DRAW,
    'W-R1-M3': TIER_1_DRAW,
    'W-R1-M4': TIER_1_DRAW,
    'L-R1-M1': TIER_2_DRAW,
    'L-R1-M2': TIER_2_DRAW,
    'W-R2-M1': TIER_3_DRAW,
    'W-R2-M2': TIER_3_DRAW,
    'L-R2-M1': TIER_3_DRAW,
    'L-R2-M2': TIER_3_DRAW,
    'L-R3': TIER_4_DRAW,
    'W-F': TIER_5_DRAW,
    'L-F': TIER_5_DRAW,
  });

  function getMatchDrawProfile(matchId) {
    return MATCH_DRAW_PROFILES[matchId] || null;
  }

  function difficultyBucket(song) {
    const level = String(song?.level ?? '').trim();
    if (level === '10+' || (level === '10' && song.plus === true)) return '10+';
    if ((level === '10' || level === '11') && !song.plus) return level;
    throw new Error('DE level must be 10, 10+ or 11.');
  }

  return {
    MAX_BASE_SCORE,
    DEFAULT_SHINY_CAP,
    DIFFICULTIES,
    DIFFICULTY_META,
    GRADE_THRESHOLDS,
    CLEAR_TYPES,
    MATCH_DRAW_PROFILES,
    getMatchDrawProfile,
    difficultyBucket,
    validScore,
    normaliseJudgements,
    sumJudgements,
    computeScoreFromJudgements,
    previousTrackTotal,
    buildStandingsStages,
    standingsTimeline,
    standingsReducedFrames,
    standingsScroll,
    standingsReducedOffset,
    waitingStandingsScroll,
    waitingOnDeckPage,
    formatScore,
    formatScoreDiff,
    computeGrade,
    computeClearType,
    getRatingTier,
    total,
    compare,
    matchDecision,
  };
});
