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

  function standingsTimeline(first, size) {
    const cards = first ? 0 : 1900;
    const insert = cards + 4000 - (3 - size) * 300;
    const step = 1450;
    return { cards, insert, step, end: insert + (first ? 0 : step * size) + 900 };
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
    return { elapsed, hold, duration, distance, offset: distance * t * t * (3 - 2 * t) };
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

  return {
    MAX_BASE_SCORE,
    DEFAULT_SHINY_CAP,
    DIFFICULTIES,
    DIFFICULTY_META,
    GRADE_THRESHOLDS,
    CLEAR_TYPES,
    validScore,
    normaliseJudgements,
    sumJudgements,
    computeScoreFromJudgements,
    previousTrackTotal,
    standingsTimeline,
    standingsScroll,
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
