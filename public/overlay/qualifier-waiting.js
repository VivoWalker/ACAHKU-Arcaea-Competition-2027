(function (root) {
  'use strict';

  const DECK_MAX_HEIGHT = 834;
  const DECK_GROUP_HEADER_H = 48;
  const DECK_PLAYER_ROW_H = 68;
  const DECK_GROUP_GAP = 16;
  const STANDINGS_ROW_H_FALLBACK = 98;

  let scrollTimer = 0;
  let scrollFrame = 0;
  let swapAnim = null;
  let fallbackStartedAt = null;
  let activeSignature = '';
  let lastOffset = 0;
  let activeRightKey = '';
  let activeUpNextKey = '';
  let activeTracksKey = '';
  let mountedStartedAt = null;

  function stopSwap() {
    if (swapAnim) {
      try { swapAnim.cancel(); } catch {}
      swapAnim = null;
    }
  }

  function stop() {
    clearTimeout(scrollTimer);
    cancelAnimationFrame(scrollFrame);
    scrollTimer = 0;
    scrollFrame = 0;
    stopSwap();
  }

  function resolveCheckInNo(st, entry) {
    const id = entry?.playerId || entry?.id;
    const found = id ? st?.qualifier?.players?.find((p) => p.id === id) : null;
    const raw = found ? found.checkInNo : entry?.checkInNo;
    return Number.isInteger(raw) && raw > 0 && raw < 9999 ? raw : null;
  }

  function formatBadge(no) {
    return no == null ? '—' : '#' + no;
  }

  function paginateOnDeckGroups(groups, maxHeight = DECK_MAX_HEIGHT) {
    const list = (Array.isArray(groups) ? groups : []).filter((g) => Array.isArray(g?.players) && g.players.length > 0);
    if (!list.length) return [];
    const pages = [];
    let current = [];
    let height = 0;
    for (const group of list) {
      const groupHeight = DECK_GROUP_HEADER_H + group.players.length * DECK_PLAYER_ROW_H;
      const needed = current.length ? height + DECK_GROUP_GAP + groupHeight : groupHeight;
      if (current.length && needed > maxHeight) {
        pages.push(current);
        current = [group];
        height = groupHeight;
      } else {
        current.push(group);
        height = needed;
      }
    }
    if (current.length) pages.push(current);
    return pages;
  }

  function computeModel(st, ctx) {
    const { group, round, songs } = ctx.qualifierInfo(st);
    const q = st.qualifier || {};
    const rank = st.derived?.qualifierRankings?.[round];
    const allRows = rank?.rows || [];
    const completedRows = allRows
      .filter((r) => !r.dq && r.songsPlayed === 3)
      .map((r, i) => ({ ...r, rank: i + 1 }));
    const confirmedList = round === 'stage1'
      ? (q.stage1Qualified || [])
      : (q.seededTop8 || []).map((e) => e.playerId);
    const confirmed = new Set(confirmedList);
    const canQualify = completedRows.length >= 4;
    const cutoff = completedRows[3] || null;
    const hasCutoffTie = Boolean(canQualify && rank?.hasCutoffTie);
    const tiedIds = new Set(hasCutoffTie ? (rank?.tiedPlayerIds || []) : []);

    const enrichedRows = completedRows.map((r) => {
      const checkInNo = resolveCheckInNo(st, r);
      const isTie = Boolean(hasCutoffTie && tiedIds.has(r.playerId) && cutoff && r.total === cutoff.total);
      const isConfirmed = confirmed.has(r.playerId);
      const rowState = isTie ? 'tie' : (canQualify && r.rank <= 4 ? 'above' : '');
      const status = isConfirmed ? 'Qualified' : isTie ? 'Tiebreak' : '';
      return { ...r, checkInNo, rowState, status };
    });

    const currentGroupIndex = q.currentGroupIndex || 0;
    const upNextPlayers = (group?.players || []).map((p) => ({
      ...p,
      checkInNo: resolveCheckInNo(st, p),
    }));
    const upcomingGroups = (st.derived?.linkPlayGroups || [])
      .filter((g) => g.groupIndex > currentGroupIndex && Array.isArray(g.players) && g.players.length > 0)
      .map((g) => ({
        ...g,
        players: g.players.map((p) => ({ ...p, checkInNo: resolveCheckInNo(st, p) })),
      }));
    const onDeckPages = paginateOnDeckGroups(upcomingGroups);
    const mode = enrichedRows.length > 0 ? 'standings' : 'on-deck';

    const upNextKey = JSON.stringify([
      round,
      group?.groupIndex ?? currentGroupIndex,
      group?.label || '',
      upNextPlayers.map((p) => [p.id, p.checkInNo, p.name]),
    ]);
    const tracksKey = JSON.stringify(
      [0, 1, 2].map((i) => {
        const s = songs[i];
        return s ? [s.id, s.title, s.artist, s.art, s.difficulty, s.level, Boolean(s.plus)] : null;
      })
    );
    const rightKey = mode === 'standings'
      ? JSON.stringify([
          'standings',
          round,
          hasCutoffTie,
          enrichedRows.map((r) => [r.playerId, r.checkInNo, r.name, r.total, r.rank, r.rowState, r.status]),
        ])
      : JSON.stringify([
          'on-deck',
          round,
          currentGroupIndex,
          upcomingGroups.map((g) => [g.groupIndex, g.label, g.players.map((p) => [p.id, p.checkInNo, p.name])]),
        ]);

    return {
      round,
      group,
      songs,
      slot: q.currentSongSlot,
      upNextPlayers,
      rows: enrichedRows,
      canQualify,
      hasCutoffTie,
      upcomingGroups,
      onDeckPages,
      mode,
      upNextKey,
      tracksKey,
      rightKey,
      topSection: 'Qualifiers · ' + (ctx.rounds[round] || round),
      topDetail: group?.label || 'Link Play',
    };
  }

  function renderUpNextItems(model, ctx) {
    const { esc, title } = ctx;
    if (!model.upNextPlayers.length) {
      return '<div class="qw-empty">Awaiting players</div>';
    }
    return model.upNextPlayers.map((p, i) => {
      const badge = formatBadge(p.checkInNo);
      return `<div class="qw-upnext-row qw-slot-${i}" data-id="${esc(p.id)}">
        <b class="qw-upnext-badge${badge.length >= 4 ? ' is-long' : ''}">${esc(badge)}</b>
        ${title(p.name)}
      </div>`;
    }).join('');
  }

  function renderTrackItems(model, ctx) {
    const { esc, title, art, matchLevel } = ctx;
    return [0, 1, 2].map((i) => {
      const s = model.songs[i];
      return `<div class="qw-track-row" data-slot="${i}" aria-current="${i === model.slot ? 'step' : 'false'}">
        <div class="qw-track-art">${s ? art(s) : '<div class="qw-track-missing">?</div>'}</div>
        <div class="qw-track-meta">
          ${title(s?.title || ('Track 0' + (i + 1)))}
          <p>${esc(s ? (s.artist || 'Unknown artist') : 'Pending')}</p>
        </div>
        <div class="qw-track-level">${s ? matchLevel(s) : ''}</div>
      </div>`;
    }).join('');
  }

  function renderStandingsRow(r, ctx) {
    const { esc, title, score } = ctx;
    const badge = formatBadge(r.checkInNo);
    return `<div class="qs-row qw-row ${r.rowState}" data-id="${esc(r.playerId)}" data-rank="${r.rank}">
      <div class="qs-rank"><span>${String(r.rank).padStart(2, '0')}</span></div>
      <div class="qs-player">
        <b${badge.length >= 4 ? ' class="is-long"' : ''}>${esc(badge)}</b>
        ${title(r.name)}
        ${r.status ? `<small class="qw-status">${esc(r.status)}</small>` : ''}
      </div>
      <output>${score(r.total)}</output>
    </div>`;
  }

  function renderOnDeckPage(groups, ctx) {
    const { esc, title } = ctx;
    return (groups || []).map((g) => `<div class="qw-deck-group" data-group="${esc(g.groupIndex)}">
      <div class="qw-deck-group-head"><span>${esc(g.label)}</span></div>
      ${g.players.map((p) => {
        const badge = formatBadge(p.checkInNo);
        return `<div class="qw-deck-player" data-id="${esc(p.id)}">
        <b${badge.length >= 4 ? ' class="is-long"' : ''}>${esc(badge)}</b>
        ${title(p.name)}
      </div>`;
      }).join('')}
    </div>`).join('');
  }

  function renderRightHeader(model) {
    return model.mode === 'standings'
      ? '<h1>Live Standings</h1><strong>Total</strong>'
      : '<h1>On Deck</h1>';
  }

  function renderRightBody(model, ctx) {
    if (model.mode === 'on-deck') {
      if (!model.onDeckPages.length) {
        return '<div class="qw-empty qw-deck-empty">Awaiting results</div>';
      }
      return `<div class="qw-deck-stage" data-pages="${model.onDeckPages.length}" data-page="0">${renderOnDeckPage(model.onDeckPages[0], ctx)}</div>`;
    }
    const topRows = model.rows.slice(0, 4).map((r) => renderStandingsRow(r, ctx)).join('');
    const lowerRows = model.rows.slice(4).map((r) => renderStandingsRow(r, ctx)).join('');
    const cut = model.canQualify
      ? `<div class="qs-cut${model.hasCutoffTie ? ' tie' : ''}"><b>Top 4</b></div>`
      : '';
    const scrollWin = model.rows.length > 4
      ? `<div class="qs-window qw-window"><div class="qs-roll qw-roll">${lowerRows}</div></div>`
      : '';
    return `<div class="qw-top4">${topRows}</div>${cut}${scrollWin}`;
  }

  function render(st, ctx) {
    const model = computeModel(st, ctx);
    return `<div class="link-match qs qw"
        data-round="${ctx.esc(model.round)}"
        data-mode="${ctx.esc(model.mode)}"
        data-upnext-key="${ctx.esc(model.upNextKey)}"
        data-tracks-key="${ctx.esc(model.tracksKey)}"
        data-right-key="${ctx.esc(model.rightKey)}">
      ${ctx.top(st, model.topSection, model.topDetail)}
      <div class="qw-body">
        <div class="qw-left">
          <div class="qw-head qw-upnext-head"><h1>Up Next</h1></div>
          <div class="qw-upnext-list" data-count="${model.upNextPlayers.length}">
            ${renderUpNextItems(model, ctx)}
          </div>
          <div class="qw-tracks-head"><h3>Track List</h3><strong>Next · Track ${model.slot + 1}</strong></div>
          <div class="qw-track-list">
            ${renderTrackItems(model, ctx)}
          </div>
        </div>
        <div class="qw-divider" aria-hidden="true"></div>
        <div class="qw-right">
          <div class="qw-head qw-right-head">
            ${renderRightHeader(model)}
          </div>
          <div class="qw-right-body">
            ${renderRightBody(model, ctx)}
          </div>
        </div>
      </div>
    </div>`;
  }

  function resolveStartedAt(st, signature, nowFn) {
    const serverTs = st?.broadcast?.waitingStartedAt;
    if (Number.isSafeInteger(serverTs)) {
      fallbackStartedAt = serverTs;
      activeSignature = signature;
      return serverTs;
    }
    if (!Number.isFinite(fallbackStartedAt) || activeSignature !== signature) {
      fallbackStartedAt = nowFn();
      activeSignature = signature;
    }
    return fallbackStartedAt;
  }

  function mount(viewport, ctx) {
    stop();
    const rootEl = viewport.querySelector('.qw');
    if (!rootEl) return;
    const st = ctx.getCurrentState();
    const model = computeModel(st, ctx);
    activeRightKey = model.rightKey;
    activeUpNextKey = model.upNextKey;
    activeTracksKey = model.tracksKey;

    const sig = model.rightKey + '|' + (model.group?.groupIndex ?? 0);
    const startedAt = resolveStartedAt(st, sig, ctx.now);
    mountedStartedAt = st?.broadcast?.waitingStartedAt ?? null;
    const { R, cfg } = ctx;
    const speed = Math.max(0.1, Number(cfg?.speed) || 1);
    const reduced = Boolean(cfg?.reducedMotion);

    if (model.mode === 'standings') {
      const roll = rootEl.querySelector('.qw-roll');
      const win = rootEl.querySelector('.qw-window');
      if (!roll || !win) {
        lastOffset = 0;
        return;
      }
      if (model.rows.length <= 8) {
        lastOffset = 0;
        roll.style.transform = 'translate3d(0,0px,0)';
        roll.style.opacity = '1';
        win.classList.remove('is-scrolling');
        win.style.setProperty('--fade', '0px');
        return;
      }

      const rowHeight = roll.firstElementChild?.offsetHeight || STANDINGS_ROW_H_FALLBACK;
      let lastTransform = '';
      let lastOpacity = '';
      let lastScrolling = null;
      let lastFadePx = null;
      const tick = () => {
        scrollFrame = 0;
        scrollTimer = 0;
        if (!rootEl.isConnected) return;
        const clock = R.waitingStandingsScroll(startedAt, model.rows.length, ctx.now());
        if (reduced) {
          lastOffset = clock.reducedOffset;
          const tf = `translate3d(0,${(-clock.reducedOffset * rowHeight).toFixed(2)}px,0)`;
          if (tf !== lastTransform) {
            lastTransform = tf;
            roll.style.transform = tf;
          }
          if (lastOpacity !== '1') {
            lastOpacity = '1';
            roll.style.opacity = '1';
          }
          if (lastScrolling !== false) {
            lastScrolling = false;
            win.classList.remove('is-scrolling');
          }
          if (lastFadePx !== 0) {
            lastFadePx = 0;
            win.style.setProperty('--fade', '0px');
          }
          const waitMs = Math.max(16, Math.ceil((clock.reducedNextChangeIn ?? 3500) / speed));
          scrollTimer = setTimeout(() => { scrollFrame = requestAnimationFrame(tick); }, waitMs);
          return;
        }

        lastOffset = clock.offset;
        const tf = `translate3d(0,${(-clock.offset * rowHeight).toFixed(2)}px,0)`;
        if (tf !== lastTransform) {
          lastTransform = tf;
          roll.style.transform = tf;
        }
        const op = clock.opacity.toFixed(4);
        if (op !== lastOpacity) {
          lastOpacity = op;
          roll.style.opacity = op;
        }
        const fadePx = Math.round(clock.maskFade * rowHeight * 0.85 * 2) / 2;
        const isScrolling = fadePx > 0.25;
        if (isScrolling !== lastScrolling) {
          lastScrolling = isScrolling;
          win.classList.toggle('is-scrolling', isScrolling);
        }
        if (fadePx !== lastFadePx) {
          lastFadePx = fadePx;
          win.style.setProperty('--fade', fadePx + 'px');
        }

        if ((clock.phase === 'hold-start' || clock.phase === 'hold-end') && clock.nextChangeIn > 48) {
          const delay = Math.max(16, Math.floor((clock.nextChangeIn - 32) / speed));
          scrollTimer = setTimeout(() => { scrollFrame = requestAnimationFrame(tick); }, delay);
        } else {
          scrollFrame = requestAnimationFrame(tick);
        }
      };
      tick();
      return;
    }

    lastOffset = 0;
    const deckStage = rootEl.querySelector('.qw-deck-stage');
    if (!deckStage || model.onDeckPages.length <= 1) return;
    let shownPage = Number(deckStage.dataset.page || 0);
    const deckTick = () => {
      scrollFrame = 0;
      scrollTimer = 0;
      if (!rootEl.isConnected) return;
      const state = R.waitingOnDeckPage(startedAt, model.onDeckPages.length, ctx.now(), reduced);
      // Mount and throttled frames can skip the entire transparent reset.
      if (state.pageIndex !== shownPage) {
        shownPage = state.pageIndex;
        deckStage.dataset.page = String(shownPage);
        deckStage.innerHTML = renderOnDeckPage(model.onDeckPages[shownPage], ctx);
        ctx.fitLabels?.();
      }
      deckStage.style.opacity = state.opacity.toFixed(4);
      if (reduced || (state.phase === 'hold' && state.nextChangeIn > 48)) {
        const delay = reduced
          ? Math.max(16, Math.ceil((state.nextChangeIn ?? 6000) / speed))
          : Math.max(16, Math.floor((state.nextChangeIn - 32) / speed));
        scrollTimer = setTimeout(() => { scrollFrame = requestAnimationFrame(deckTick); }, delay);
      } else {
        scrollFrame = requestAnimationFrame(deckTick);
      }
    };
    deckTick();
  }

  function updateTopbar(rootEl, st, model) {
    const header = rootEl.querySelector('.arc-topbar');
    if (!header) return;
    const div = header.querySelector('div');
    const strong = header.querySelector('strong');
    const span = header.querySelector('span');
    if (div && div.textContent !== st.event.title) div.textContent = st.event.title;
    if (strong && strong.textContent !== model.topSection) strong.textContent = model.topSection;
    if (span && span.textContent !== model.topDetail) span.textContent = model.topDetail;
  }

  function update(viewport, st, ctx) {
    const rootEl = viewport.querySelector('.qw');
    if (!rootEl) return false;
    const model = computeModel(st, ctx);
    updateTopbar(rootEl, st, model);
    rootEl.dataset.round = model.round;
    rootEl.dataset.mode = model.mode;

    const upNextChanged = model.upNextKey !== (activeUpNextKey || rootEl.dataset.upnextKey);
    const tracksChanged = model.tracksKey !== (activeTracksKey || rootEl.dataset.tracksKey);
    const rightChanged = model.rightKey !== (activeRightKey || rootEl.dataset.rightKey);
    const needsRightReset = rightChanged || (upNextChanged && lastOffset > 0.01);

    if (upNextChanged) {
      const list = rootEl.querySelector('.qw-upnext-list');
      if (list) {
        list.dataset.count = String(model.upNextPlayers.length);
        list.innerHTML = renderUpNextItems(model, ctx);
        if (!ctx.cfg?.reducedMotion && list.animate) {
          list.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
        }
      }
      activeUpNextKey = model.upNextKey;
      rootEl.dataset.upnextKey = model.upNextKey;
    }

    if (tracksChanged) {
      const list = rootEl.querySelector('.qw-track-list');
      if (list) {
        list.innerHTML = renderTrackItems(model, ctx);
      }
      activeTracksKey = model.tracksKey;
      rootEl.dataset.tracksKey = model.tracksKey;
    }

    // A director can change the selected track without changing the pool or batch.
    const current = rootEl.querySelector('.qw-track-row[aria-current="step"]');
    if (current?.dataset.slot !== String(model.slot)) {
      current?.setAttribute('aria-current', 'false');
      rootEl.querySelector(`.qw-track-row[data-slot="${model.slot}"]`)?.setAttribute('aria-current', 'step');
    }
    const nextLabel = rootEl.querySelector('.qw-tracks-head strong');
    const text = 'Next · Track ' + (model.slot + 1);
    if (nextLabel && nextLabel.textContent !== text) nextLabel.textContent = text;
    if (upNextChanged || tracksChanged) ctx.fitLabels?.();

    if (!needsRightReset) {
      // Unrelated SSE updates (e.g. volume or songSlot) must never interrupt the active loop.
      const serverTs = st?.broadcast?.waitingStartedAt ?? null;
      if (!swapAnim && (serverTs !== mountedStartedAt || (!scrollFrame && !scrollTimer))) mount(viewport, ctx);
      return true;
    }

    activeRightKey = model.rightKey;
    rootEl.dataset.rightKey = model.rightKey;
    stop();

    const rightHead = rootEl.querySelector('.qw-right-head');
    const rightBody = rootEl.querySelector('.qw-right-body');
    const applyRight = () => {
      if (!rootEl.isConnected) return;
      if (rightHead) rightHead.innerHTML = renderRightHeader(model);
      if (rightBody) rightBody.innerHTML = renderRightBody(model, ctx);
      ctx.fitLabels?.();
      mount(viewport, ctx);
    };

    if (ctx.cfg?.reducedMotion || !rightBody || !rightBody.animate) {
      applyRight();
      return true;
    }

    const fadeOut = rightBody.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 200,
      easing: 'ease-out',
      fill: 'forwards',
    });
    swapAnim = fadeOut;
    fadeOut.onfinish = () => {
      if (swapAnim !== fadeOut || !rootEl.isConnected) return;
      rightBody.style.opacity = '0';
      fadeOut.cancel();
      applyRight();
      const fadeIn = rightBody.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 240,
        easing: 'ease-out',
      });
      rightBody.style.opacity = '';
      swapAnim = fadeIn;
      fadeIn.onfinish = () => {
        if (swapAnim === fadeIn) swapAnim = null;
      };
    };
    return true;
  }

  root.QualifierWaiting = {
    render,
    mount,
    update,
    stop,
    paginateOnDeckGroups,
    resolveCheckInNo,
    computeModel,
  };
})(typeof window !== 'undefined' ? window : globalThis);
