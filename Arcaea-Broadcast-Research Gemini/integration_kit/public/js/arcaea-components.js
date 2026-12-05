/* Arcaea Broadcast Kit — UMD HTML Component Builders (XSS-Safe)
 * Produces semantic HTML matching verified 1:1 CSS modules in public/assets/ui/.
 */
(function (root, factory) {
  const rules = typeof module === 'object' && module.exports
    ? require('./arcaea-score-rules')
    : root.ArcaeaScoreRules;
  const api = factory(rules);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ArcaeaComponents = api;
})(typeof globalThis === 'object' ? globalThis : this, function (Rules) {
  'use strict';

  function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }[ch]));
  }

  function safeUrl(value) {
    const str = String(value || '').trim();
    if (!str || /^javascript:/i.test(str) || /^data:text\/html/i.test(str)) return '';
    return escapeHtml(str);
  }

  function formatLevelInner(level, plus) {
    const raw = String(level === undefined || level === null ? '' : level).trim();
    const isPlus = plus === true || raw.endsWith('+');
    const base = isPlus && raw.endsWith('+') ? raw.slice(0, -1) : raw;
    return isPlus ? `${escapeHtml(base)}<sup>+</sup>` : escapeHtml(base);
  }

  function renderTopBar(opts) {
    const cfg = opts || {};
    const title = escapeHtml(cfg.title || 'Arcaea Broadcast');
    const status = escapeHtml(cfg.status || 'STANDBY');
    const pills = Array.isArray(cfg.pills) ? cfg.pills : [];
    const pillsHtml = pills.map((pill) => {
      const label = escapeHtml(pill.label || '');
      const value = escapeHtml(pill.value || '');
      const tone = ['cyan', 'magenta', 'plum'].includes(pill.tone) ? pill.tone : 'cyan';
      return `<div class="tb-pill-group"><span class="tb-pill-lbl">${label}</span><div class="tb-hex ${tone}">${value}</div></div>`;
    }).join('');

    return [
      '<div class="arc-topbar">',
      `  <div class="tb-left"><span class="tb-diamond"></span><span>${title}</span></div>`,
      `  <div class="tb-status">${status}</div>`,
      `  <div class="tb-pills">${pillsHtml}</div>`,
      '</div>',
    ].join('\n');
  }

  function renderDifficultySelector(opts) {
    const cfg = opts || {};
    const active = String(cfg.active || 'ftr').toLowerCase();
    const hasExtra = Boolean(cfg.hasByd || cfg.hasEtr || cfg.bydLevel !== undefined || cfg.etrLevel !== undefined || active === 'byd' || active === 'etr');
    const isEtr = Boolean(cfg.hasEtr || cfg.etrLevel !== undefined || active === 'etr');
    const levels = cfg.levels || {};
    const extraLvl = isEtr ? (levels.etr !== undefined ? levels.etr : cfg.etrLevel) : (levels.byd !== undefined ? levels.byd : cfg.bydLevel);
    const highScore = cfg.highScore !== undefined ? Rules.formatScore(cfg.highScore) : escapeHtml(cfg.highScoreText || "09'984'120");
    const grade = cfg.grade ? Rules.computeGrade(cfg.score || cfg.highScore || 9900000) : Rules.computeGrade(cfg.highScore || 9900000);

    const tabs = [
      { key: 'pst', cls: 'diff-pst', lvl: levels.pst !== undefined ? levels.pst : '6', label: 'PAST' },
      { key: 'prs', cls: 'diff-prs', lvl: levels.prs !== undefined ? levels.prs : '9', label: 'PRESENT' },
      { key: 'ftr', cls: 'diff-ftr', lvl: levels.ftr !== undefined ? levels.ftr : '11', label: 'FUTURE' },
      { key: isEtr ? 'etr' : 'byd', cls: isEtr ? 'diff-byd is-etr' : 'diff-byd', lvl: extraLvl !== undefined ? extraLvl : '11+', label: isEtr ? 'ETERNAL' : 'BEYOND' },
    ];

    const buttonsHtml = tabs.map((tab) => {
      const isActive = active === tab.key || (tab.key === 'etr' && active === 'etr') || (tab.key === 'byd' && active === 'byd');
      return `  <button type="button" class="diff-tab ${tab.cls}${isActive ? ' active' : ''}" data-diff="${escapeHtml(tab.key)}" aria-label="${tab.label} ${escapeHtml(tab.lvl)}"><span class="d-lvl">${formatLevelInner(tab.lvl)}</span></button>`;
    }).join('\n');

    return [
      `<div class="diff-selector-bar${hasExtra ? ' has-byd' : ''}">`,
      buttonsHtml,
      '  <div class="diff-hs-readout">',
      `    <span class="diff-hs-score arc-score-num">${highScore}</span>`,
      `    <div class="diff-hs-grade ${escapeHtml(grade.cls)}" aria-label="${escapeHtml(grade.code)}"></div>`,
      '  </div>',
      '</div>',
    ].join('\n');
  }

  function renderSongCell(song, opts) {
    const s = song || {};
    const cfg = opts || {};
    const assetBase = (cfg.assetBase || '../public/assets/arcaea').replace(/\/+$/, '');
    const diffRaw = String(s.diff || s.difficulty || 'ftr').toLowerCase();
    const diffCls = ['pst', 'prs', 'ftr', 'byd', 'etr'].includes(diffRaw) ? diffRaw : 'ftr';
    const selectedCls = s.selected ? ' selected' : '';
    const bannedCls = s.banned ? ' banned' : '';

    const numericScore = s.score !== undefined && typeof s.score === 'number' ? s.score : null;
    const gradeObj = numericScore !== null
      ? Rules.computeGrade(numericScore)
      : Rules.GRADE_THRESHOLDS.find((g) => g.code === String(s.grade || 'EX+').toUpperCase()) || Rules.GRADE_THRESHOLDS[0];
    const wideOrSquare = gradeObj.isWide ? 'grade-wide' : 'grade-ex';
    const clearKey = String(s.clear || s.clr || 'clr-full');
    const bpCls = String(s.bpClass || 'bp-pool');
    const bpText = escapeHtml(s.bpText || s.bp || 'IN POOL');
    const jacketSrc = safeUrl(s.jacket || '');
    const lockSrc = escapeHtml(`${assetBase}/song-select/song_cell_lock.png`);

    return [
      `<div class="song-cell diff-${diffCls}${selectedCls}${bannedCls}" data-song-id="${escapeHtml(s.id || '')}">`,
      '  <div class="song-cell-inner">',
      '    <div class="cell-selected-piece"></div>',
      '    <div class="cell-jacket">',
      jacketSrc ? `      <img src="${jacketSrc}" alt="${escapeHtml(s.title || 'Song Jacket')}">` : '',
      '      <div class="cell-start-wm">START</div>',
      '    </div>',
      '    <div class="cell-right-bg"></div>',
      `    <div class="corner"><span class="lvl">${formatLevelInner(s.lvl !== undefined ? s.lvl : (s.level || '10'), s.plus)}</span></div>`,
      '    <div class="side-corner"></div>',
      `    <div class="cell-title">${escapeHtml(s.title || 'Unknown Track')}</div>`,
      `    <div class="cell-grade-icon ${wideOrSquare} ${escapeHtml(gradeObj.cls)}" aria-label="${escapeHtml(gradeObj.code)}"></div>`,
      `    <div class="cell-clear-icon ${escapeHtml(clearKey)}"></div>`,
      `    <div class="status-col"><span class="bp-badge ${escapeHtml(bpCls)}">${bpText}</span></div>`,
      `    <div class="cell-lock-overlay"><img src="${lockSrc}" alt=""><span>${escapeHtml(s.lockLabel || 'BANNED')}</span></div>`,
      '  </div>',
      '</div>',
    ].join('\n');
  }

  function renderResultCard(playerResult) {
    const p = playerResult || {};
    const j = Rules.normaliseJudgements(p.judgements || p);
    const clear = Rules.computeClearType(j, { gaugeFailed: p.gaugeFailed, hardMode: p.hardMode, easyMode: p.easyMode });
    const scoreNum = Number.isFinite(Number(p.score)) ? Number(p.score) : 0;
    const grade = Rules.computeGrade(scoreNum);
    const tier = Rules.getRatingTier(p.ptt || p.potential || 12.5);
    const pttText = escapeHtml(p.ptt !== undefined ? Number(p.ptt).toFixed(2) : '12.50');
    const prevText = p.prevScore !== undefined ? Rules.formatScore(p.prevScore) : "00'000'000";
    const deltaText = p.delta !== undefined ? Rules.formatScoreDiff(p.delta) : "±00'000'000";
    const farSub = (p.lateFar !== undefined || p.earlyFar !== undefined)
      ? `L${escapeHtml(p.lateFar || 0)} &nbsp;E${escapeHtml(p.earlyFar || 0)}`
      : escapeHtml(p.farDetail || '');
    const portraitSrc = safeUrl(p.portrait || '');

    return [
      `<div class="res-card${p.winner ? ' winner' : ''}">`,
      '  <div class="res-head">',
      '    <div class="res-p-ident">',
      '      <div class="res-p-char">',
      portraitSrc ? `        <img src="${portraitSrc}" alt="${escapeHtml(p.name || 'Player')}">` : '',
      `        <div class="arc-ptt-badge rating-${tier}"><span>${pttText}</span></div>`,
      '      </div>',
      `      <div class="res-player">${escapeHtml(p.name || 'Player')}</div>`,
      '    </div>',
      `    <div class="res-win-pill"${p.winner ? '' : ' style="background:#51485C;color:#eee;"'}>${escapeHtml(p.pillText || (p.winner ? 'WINNER' : deltaText))}</div>`,
      '  </div>',
      `  <div class="res-clear-sprite ${clear.bannerClass}" aria-label="${escapeHtml(clear.label)}"></div>`,
      '  <div class="score-section-box">',
      `    <div class="big-score arc-score-num">${Rules.formatScore(scoreNum)}</div>`,
      `    <div class="hs-prev">${prevText}</div>`,
      `    <div class="hs-delta">${deltaText}</div>`,
      `    <div class="grade-sprite ${grade.isWide ? 'grade-wide' : 'grade-ex'} ${grade.cls}" aria-label="${escapeHtml(grade.code)}"></div>`,
      '  </div>',
      '  <div class="judge-list">',
      `    <div class="judge-row j-pure"><span class="j-lbl">PURE</span><span class="j-val">${j.pure}</span><span class="j-sub">+${j.shinyPure}</span></div>`,
      `    <div class="judge-row j-far"><span class="j-lbl">FAR</span><span class="j-val">${j.far}</span><span class="j-sub">${farSub}</span></div>`,
      `    <div class="judge-row j-lost"><span class="j-lbl">LOST</span><span class="j-val">${j.lost}</span><span class="j-sub"></span></div>`,
      '  </div>',
      '</div>',
    ].join('\n');
  }

  function renderPlayerScoreBar(player, opts) {
    const p = player || {};
    const cfg = opts || {};
    const side = cfg.side === 'p2' || p.side === 'p2' ? 'p2' : 'p1';
    const leadingCls = p.leading ? ' leading' : '';
    const tier = Rules.getRatingTier(p.ptt || p.potential || 12.5);
    const pttText = escapeHtml(p.ptt !== undefined ? Number(p.ptt).toFixed(2) : '12.50');
    const scoreText = Rules.formatScore(p.score !== undefined ? p.score : 0);
    const portraitSrc = safeUrl(p.portrait || '');

    return [
      `<div class="player-bar ${side}${leadingCls}">`,
      '  <div class="bar-sprite"></div>',
      '  <div class="p-top-row">',
      '    <div class="p-identity">',
      '      <div class="partner-emblem">',
      '        <div class="frame-bg"></div>',
      portraitSrc ? `        <img class="char-pic" src="${portraitSrc}" alt="${escapeHtml(p.name || 'Partner')}">` : '',
      `        <div class="arc-ptt-badge rating-${tier}"><span>${pttText}</span></div>`,
      '      </div>',
      `      <div class="p-name">${escapeHtml(p.name || 'Player')}</div>`,
      '    </div>',
      `    <div class="p-live-score arc-score-num">${scoreText}</div>`,
      '  </div>',
      '  <div class="p-bot-strip">',
      '    <span class="p-lead-tag" aria-label="LEAD"></span>',
      `    <span class="p-sets">${escapeHtml(p.subtitle || p.setsLabel || '')}</span>`,
      '  </div>',
      '</div>',
    ].join('\n');
  }

  function renderSideDialog(playerProfile) {
    const p = playerProfile || {};
    const tier = Rules.getRatingTier(p.ptt || p.potential || 12.5);
    const pttText = escapeHtml(p.ptt !== undefined ? Number(p.ptt).toFixed(2) : '12.50');
    const portraitSrc = safeUrl(p.portrait || '');
    const stats = Array.isArray(p.stats) ? p.stats : [];
    const statsHtml = stats.map((st) => [
      '      <div class="stat-cell">',
      `        <div class="stat-label">${escapeHtml(st.label || '')}</div>`,
      `        <div class="stat-val">${escapeHtml(st.value || '')}</div>`,
      '      </div>',
    ].join('\n')).join('\n');

    return [
      '<div class="drawer-wrap">',
      '  <div class="drawer-bottom"></div>',
      '  <div class="drawer-top">',
      '    <div>',
      `      <div class="p-tag">${escapeHtml(p.tag || 'PLAYER INTRODUCTION')}</div>`,
      '      <div class="avatar-row">',
      '        <div class="char-diamond-wrap">',
      portraitSrc ? `          <img class="portrait" src="${portraitSrc}" alt="${escapeHtml(p.name || 'Partner')}">` : '',
      `          <div class="ptt-seal arc-ptt-badge rating-${tier}"><span>${pttText}</span></div>`,
      '        </div>',
      '        <div>',
      `          <div class="p-alias">${escapeHtml(p.name || 'Player')}</div>`,
      `          <div class="p-uid">UID: ${escapeHtml(p.uid || '000 000 000')}</div>`,
      `          <div class="p-uid">PARTNER: ${escapeHtml(p.partnerName || 'Hikari')}</div>`,
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div class="stat-blocks">',
      statsHtml,
      '    </div>',
      `    <div class="timing-note">${escapeHtml(p.note || '')}</div>`,
      '  </div>',
      '</div>',
    ].join('\n');
  }

  function renderShutterOverlay(opts) {
    const cfg = opts || {};
    const idAttr = cfg.id ? ` id="${escapeHtml(cfg.id)}"` : '';
    return [
      `<div class="shutter-root"${idAttr} aria-hidden="true">`,
      '  <div class="shutter-panel shutter-r">',
      '    <div class="right-ext"></div>',
      '    <div class="right-sprite"></div>',
      '  </div>',
      '  <div class="shutter-panel shutter-l">',
      '    <div class="left-ext"></div>',
      '    <div class="left-sprite"></div>',
      '  </div>',
      '  <div class="shutter-seam">',
      '    <div class="seam-wreath"></div>',
      '    <div class="seam-diamond"><div class="shutter-emblem"></div></div>',
      '  </div>',
      '</div>',
    ].join('\n');
  }

  return {
    escapeHtml,
    renderTopBar,
    renderDifficultySelector,
    renderSongCell,
    renderResultCard,
    renderPlayerScoreBar,
    renderSideDialog,
    renderShutterOverlay,
  };
});
