(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  const M = window.ArcaeaMotion;
  const esc = window.ArcaeaComponents.escapeHtml;
  const score = R.formatScore;
  const canvas = document.getElementById('canvas');
  const viewport = document.getElementById('sceneViewport');
  const countdown = document.getElementById('countdownLayer');
  const shutter = document.getElementById('shutterMount');
  const query = new URLSearchParams(location.search);
  const pinnedScene = query.get('scene') || canvas.dataset.pinnedScene || null;
  if (pinnedScene) canvas.dataset.scene = pinnedScene;
  const cfg = M.applyEnvironmentFromQuery(canvas);
  canvas.classList.toggle('reduced', cfg.reducedMotion);
  if (cfg.bg === 'checker') document.body.classList.add('bg-checker');

  const rounds = { stage1: 'Stage 1', revival: 'Revival', groupA: 'Group A', groupB: 'Group B' };
  const player = (st, id) => st.qualifier.players.find((p) => p.id === id);
  const chart = (st, id) => st.library.find((s) => s.id === id);
  const match = (st, id = st.tournament.currentMatchId) => st.tournament.matches.find((m) => m.id === id) || st.tournament.matches[0];
  const title = (text) => `<strong class="title">${esc(text)}</strong>`;
  const art = (s) => `<img class="jacket" alt="" src="${esc(s?.art || '/assets/placeholders/jacket-conflict.svg')}">`;
  const matchLevel = window.ArcaeaMatchLevel;
  const songAt = (st, m, i) => i === 2 && !m.songSelection.hostRevealed ? null : chart(st, m.songs[i]);
  const checkIn = p => p?.checkInNo == null ? '—' : '#' + p.checkInNo;
  function source(st, m, i) {
    if (i === 2) return 'Host';
    return m.isGrandFinal ? 'Audience ' + (i + 1) : checkIn(player(st, m.players[i]));
  }

  function top(st, section, detail = '', slot = null) {
    const status = slot === null ? esc(detail) : `Track <b>${esc(slot + 1)} / 3</b>`;
    return `<header class="arc-topbar"><div>${esc(st.event.title)}</div>
      <strong>${esc(section)}</strong><span>${status}</span></header>`;
  }

  function standby(st, pause = false) {
    return window.StandbyScene.render(pause);
  }

  const DEFAULT_PROCESSING_MESSAGES = new Set([
    '',
    'Verifying LinkPlay Results & Calculating Scores...',
    '统计中',
    '統計中',
    'Calculating Scores',
  ]);

  function scoreCheck(st, qualifier) {
    const section = qualifier ? 'Qualifiers' : st.derived?.tie?.onAir ? match(st).title : 'Double Elimination';
    const detail = st.derived?.tie?.onAir ? 'Tiebreak ' + st.derived?.tie.number : qualifier ? st.derived.linkPlayGroups[st.qualifier.currentGroupIndex]?.label : match(st).title;
    const message = st.broadcast.processingMessage?.trim() || '';
    const custom = !DEFAULT_PROCESSING_MESSAGES.has(message);
    return `<div class="score-check">
      ${top(st, section, detail)}
      <p>${custom ? esc(message) : 'Calculating Scores'}</p>
      <div class="check-pulse" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>`;
  }

  function tiebreak(st, qualifier) {
    const round = st.derived.activeRound;
    const m = match(st);
    const tb = qualifier ? st.qualifier.tiebreaks.filter(t => t.round === round).at(-1) : m.tiebreaks.at(-1);
    const song = chart(st, tb?.songId);
    const competitors = (qualifier ? tb?.playerIds || [] : m.players).map((id) => player(st, id)).filter(Boolean);
    const duel = !qualifier && competitors.length === 2;
    const section = qualifier ? 'Qualifiers · ' + rounds[round] : m.title;
    const detail = tb?.number ? 'Tiebreak ' + tb.number : 'Tiebreak';
    const playersHtml = competitors.map((p, i) => {
      const side = duel ? ' side-' + i : '';
      return `${duel && i === 1 ? '<span class="tb-vs">VS</span>' : ''}
        <div class="tb-player${side}">
          <div class="de-badge${side}"><span>${esc(checkIn(p))}</span></div>
          <div class="tb-info">${title(p.name)}</div>
        </div>`;
    }).join('');
    return `${top(st, section, detail)}
      <section class="feature tiebreak-feature" data-compact="${competitors.length >= 5}">
        ${song ? art(song) : '<div class="orb"><i></i></div>'}
        <div class="feature-copy">
          ${song ? matchLevel(song) : ''}
          ${title(song?.title || 'Tiebreak draw')}
          ${song?.artist ? `<p class="tb-artist">${esc(song.artist)}</p>` : ''}
          <div class="rule"></div>
        </div>
        ${playersHtml ? `<div class="tb-players${duel ? ' is-duel' : ''}">${playersHtml}</div>` : ''}
      </section>`;
  }

  function qualifierInfo(st) {
    const q = st.qualifier;
    const round = st.derived.activeRound;
    const tie = st.derived?.tie;
    if (tie?.onAir && st.scene === 'qualifier-match') {
      const players = tie.groups[tie.index].map(id => player(st, id));
      return { group: { label: 'Tiebreak ' + tie.number, players }, round, songs: [chart(st, tie.songId)], slot: 0 };
    }
    const group = st.derived.linkPlayGroups[q.currentGroupIndex] || { label: 'Link Play', players: [] };
    const ids = ['revival', 'groupB'].includes(round) ? q.stage2Songs : q.stage1Songs;
    return { group, round, songs: ids.map(id => chart(st, id)), slot: q.currentSongSlot };
  }

  function standingsContext(extra = {}) {
    return {
      R, M, esc, score,
      top, title, art, matchLevel, chart, player, checkIn, rounds,
      qualifierInfo,
      cfg,
      now,
      fitLabels: fitMatchLabels,
      getCurrentState: () => currentState,
      getRenderedScene: () => renderedScene,
      sceneHtml,
      setRenderedHtml: (html) => { renderedHtml = html; },
      repaint: () => paint(),
      ...extra,
    };
  }

  function stopStandingsMotion() {
    window.StandingsBoard?.stop();
  }

  function standings(st) {
    return window.StandingsBoard.render(st, standingsContext());
  }

  function animateStandings(replaced) {
    window.StandingsBoard.mount(viewport, standingsContext({ replaced }));
  }

  function waitingContext() {
    return {
      R, M, esc, score,
      top, title, art, matchLevel, chart, player, checkIn, rounds,
      qualifierInfo,
      cfg,
      now,
      fitLabels: fitMatchLabels,
      getCurrentState: () => currentState,
    };
  }

  function stopWaitingMotion() {
    window.QualifierWaiting?.stop();
  }

  function qualifierWaiting(st) {
    return window.QualifierWaiting.render(st, waitingContext());
  }

  function briefingContext() {
    return {
      R, M,
      D: window.RulesBriefingData,
      BracketMap: window.BracketMap,
      board: window.StandingsBoard, podium, fitLabels: fitMatchLabels,
      esc, score, top, title, art, matchLevel,
      cfg, now,
    };
  }

  function stopBriefingMotion() {
    window.RulesBriefing?.stop();
  }

  function rulesBriefing(st) {
    return window.RulesBriefing.render(st, briefingContext());
  }

  function resultDetails(value, j, caption, playoff = false) {
    const counts = playoff ? ['pure','shinyPure','far','lost'] : ['pure','far','lost'];
    const grade = R.computeGrade(value);
    const details = j && j.judgementsRecorded !== false;
    const clear = details || j?.gaugeFailed ? R.computeClearType(j, j) : null;
    return `<div class="clear" data-clear="${clear?.code || ''}">${clear && !['HC','EC'].includes(clear.code)
        ? `<img src="/assets/arcaea/results/${clear.bannerAsset}" alt="${clear.label}">`
        : clear?.label || ''}</div>
      <div class="qr-score">${score(value)}</div>
      <div class="qr-gap">${caption}</div>
      <div class="grade"><img class="${grade.cls}" src="/assets/arcaea/results/${grade.asset}" alt="${grade.code}"></div>
      <div class="qr-counts">${counts.map(key => `
        <div><small>${key === 'shinyPure' ? 'SHINY' : key.toUpperCase()}</small><b>${details && j[key] != null ? esc(j[key]) : '—'}</b></div>`).join('')}
      </div>`;
  }

  function qualifierResult(st) {
    const { group, round, songs, slot } = qualifierInfo(st);
    const song = songs[slot];
    const header = top(st, 'Qualifiers · ' + rounds[round] + ' · ' + group.label, 'Track ' + (slot + 1) + ' Result');
    // Pinned previews and later score corrections can have incomplete data.
    if (!group.players.length || group.players.some(p => !p.dq && !Number.isFinite(p.scores[round][slot]))) {
      return header + '<section class="score-check"><p>Waiting for scores</p></section>';
    }
    const scores = group.players.filter(p => !p.dq).map(p => p.scores[round][slot]);
    const best = Math.max(...scores);
    const shared = scores.filter(v => v === best).length > 1;
    return header + `<section class="q-result qr-track">
      <div class="qr-song">
        ${art(song)}
        <div>${matchLevel(song)}${title(song?.title || 'Pending track')}<p>${esc(song?.artist)}</p></div>
      </div>
      <div class="qr-lanes">${group.players.map((p, i) => {
        const value = p.scores[round][slot];
        const j = p.judgements?.[round]?.[slot];
        const gap = value === best ? (shared ? 'Tied Lead' : 'Group Lead') : R.formatScoreDiff(value - best);
        return `<article>
          <div class="qr-player">
            <div class="de-badge side-${i}"><span>${esc(checkIn(p))}</span></div>
            <div>${title(p.name)}</div>
          </div>
          ${p.dq ? '<div class="qr-score">DQ</div>' : resultDetails(value, j, scores.length > 1 ? gap : '')}
        </article>`;
      }).join('')}</div>
    </section>`;
  }

  function qualifierMatch(st) {
    const { group, round, songs, slot } = qualifierInfo(st);
    const frames = st.broadcast.showCaptureFrames !== false;
    const areas = window.StudioCapture.windows('qualifier', group.players.length);
    const players = areas.map(({ i, x, y, w, h }) => {
      const p = group.players[i];
      const total = R.previousTrackTotal(p?.scores?.[round] || [], slot, st.broadcast.liveScores?.[p?.id]);
      const value = p?.dq ? 'DQ' : score(total);
      const nameplate = `<div class="link-player">
        <b><small>${esc(checkIn(p))}</small></b><span>${esc(p?.name || 'TBD')}</span>
      </div>`;
      return `<div class="lane lane-${i}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">
        ${nameplate}
        ${slot ? `<div class="prior-total"><small>TOTAL</small><output>${value}</output></div>` : ''}
      </div>`;
    }).join('');
    return `<div class="link-match qualifier-lanes ${areas.length === 2 ? 'pair' : ''} ${slot ? 'scored' : ''} ${frames ? '' : 'frameless'}">
      ${window.StudioCapture.apertures(st, 'qualifier')}
      ${matchHeader(st, 'Qualifiers · ' + rounds[round] + ' · ' + group.label, slot)}
      ${players}
      ${matchTrack(songs[slot], slot)}
    </div>`;
  }

  const LOBBY_ROW_HEIGHT = 168;
  let lobbyState = null;

  function lobbySource(st, m, i) {
    return i === 2 || m.isGrandFinal ? source(st, m, i) : 'Pick · ' + source(st, m, i);
  }

  function lobbySongKey(song, i) {
    if (!song) return i === 2 ? 'locked:secret' : 'pending:' + i;
    return [
      'song',
      song.id ?? '',
      song.title ?? '',
      song.artist ?? '',
      song.art ?? '',
      song.difficulty ?? '',
      song.level ?? '',
      song.plus ? '1' : '0',
      song.bpm ?? '',
      song.totalNotes ?? '',
    ].join('|');
  }

  function lobbyModel(st) {
    const m = match(st);
    const slot = Math.max(0, Math.min(2, Number(st.tournament?.currentSongSlot) || 0));
    const players = [0, 1].map((i) => player(st, m.players?.[i]));
    const totals = [0, 1].map((i) =>
      R.previousTrackTotal(m.scores?.[i] || [], slot, st.broadcast?.liveScores?.[m.players?.[i]])
    );
    const showScores = slot > 0 && totals.every(Number.isFinite);
    const songs = [0, 1, 2].map((i) => songAt(st, m, i));
    const activeSong = songs[slot] || null;
    const rowKeys = songs.map((s, i) => lobbySongKey(s, i) + '|' + lobbySource(st, m, i));
    const stageKey = lobbySongKey(activeSong, slot);
    return { m, slot, players, totals, showScores, songs, activeSong, rowKeys, stageKey };
  }

  function lobbyStageHtml(song, slot) {
    if (!song) {
      const locked = slot === 2;
      const media = locked
        ? '<div class="de-jacket-locked" aria-hidden="true"><img src="/assets/arcaea/song-select/song_cell_lock.png" alt=""></div>'
        : '<div class="de-jacket-pending" aria-hidden="true">?</div>';
      return `<div class="de-jacket-frame">${media}</div>
        <strong class="title de-stage-title">${locked ? 'Secret Track' : 'Pending'}</strong>`;
    }
    const artist = song.artist ? `<p class="de-stage-artist">${esc(song.artist)}</p>` : '';
    const levelHtml = matchLevel(song);
    const level = levelHtml ? `<div class="de-stage-level">${levelHtml}</div>` : '';
    const bpmText = song.bpm != null ? String(song.bpm).trim() : '';
    const hasBpm = bpmText !== '' && bpmText !== '—';
    const hasNotes = song.totalNotes != null && Number.isFinite(Number(song.totalNotes)) && Number(song.totalNotes) > 0;
    const spec = hasBpm || hasNotes
      ? `<div class="de-stage-spec">${hasBpm ? `<span>BPM ${esc(bpmText)}</span>` : ''}${hasNotes ? `<span>${esc(song.totalNotes)} NOTES</span>` : ''}</div>`
      : '';
    const bar = level || spec ? `<div class="de-stage-bar">${level}${spec}</div>` : '';
    return `<div class="de-jacket-frame"><img class="de-jacket-img" alt="" src="${esc(song.art || '/assets/placeholders/jacket-conflict.svg')}"></div>
      <strong class="title de-stage-title">${esc(song.title)}</strong>${artist}${bar}`;
  }

  function lobbyRowInnerHtml(st, m, song, i) {
    let media;
    if (song) {
      media = `<img class="de-row-jacket" alt="" src="${esc(song.art || '/assets/placeholders/jacket-conflict.svg')}">`;
    } else if (i === 2) {
      media = '<div class="de-row-lock" aria-hidden="true"><img src="/assets/arcaea/song-select/song_cell_lock.png" alt=""></div>';
    } else {
      media = '<div class="de-row-pending" aria-hidden="true">?</div>';
    }
    const trackTitle = song?.title || (i === 2 ? 'Secret Track' : 'Pending');
    return `<i class="de-row-num">0${i + 1}</i>
      <div class="de-row-art">${media}</div>
      <div class="de-row-meta"><strong class="title de-row-title">${esc(trackTitle)}</strong><p class="de-row-source">${esc(lobbySource(st, m, i))}</p></div>
      <div class="de-row-level">${matchLevel(song)}</div>`;
  }

  function waiting(st) {
    const { m, slot, players, totals, showScores, songs, activeSong } = lobbyModel(st);
    const badge = (p, i) => `<div class="de-badge side-${i}"><span>${esc(checkIn(p))}</span></div>`;
    const info = (p, i) => {
      return `<div class="de-player side-${i}">
        <strong class="title de-player-name">${esc(p?.name || 'TBD')}</strong>
      </div>`;
    };
    const scoreBox = (i) => `<div class="de-score side-${i}" aria-hidden="${showScores ? 'false' : 'true'}">
      <span class="de-score-label">${showScores ? 'Total Score' : ''}</span>
      <output class="de-score-val">${showScores ? score(totals[i]) : ''}</output>
    </div>`;
    return `<div class="de-lobby ${showScores ? 'is-scored' : ''}" data-match-id="${esc(m.id)}" data-slot="${slot}">
      ${matchHeader(st, m.title, slot)}
      <div class="de-banner">
        ${badge(players[0], 0)}${info(players[0], 0)}${scoreBox(0)}
        <div class="de-vs-slot"><div class="link-vs">VS</div></div>
        ${scoreBox(1)}${info(players[1], 1)}${badge(players[1], 1)}
      </div>
      <div class="de-main">
        <div class="de-stage"><div class="de-stage-content">${lobbyStageHtml(activeSong, slot)}</div></div>
        <div class="de-tracklist">
          <div class="de-tracklist-head"><span>Track List</span><i></i></div>
          <div class="de-rows">
            <div class="de-row-highlight" aria-hidden="true" style="transform:translate3d(0,${slot * LOBBY_ROW_HEIGHT}px,0)"></div>
            ${[0, 1, 2].map((i) => `<div class="de-row${i === slot ? ' is-active' : ''}" data-track-slot="${i}">${lobbyRowInnerHtml(st, m, songs[i], i)}</div>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
  }

  function stopLobbyMotion() {
    if (!lobbyState) return;
    lobbyState.stageToken += 1;
    try { lobbyState.highlightAnim?.cancel(); } catch {}
    try { lobbyState.stageAnim?.cancel(); } catch {}
    for (const anim of lobbyState.scoreAnims) {
      try { anim.cancel(); } catch {}
    }
    lobbyState = null;
  }

  function initLobbyState(st) {
    stopLobbyMotion();
    if (!viewport.querySelector('.de-lobby')) return;
    const { m, slot, showScores, rowKeys, stageKey } = lobbyModel(st);
    lobbyState = {
      matchId: m.id,
      slot,
      showScores,
      rowKeys,
      stageKey,
      displayedSlot: slot,
      hostRevealed: m.songSelection.hostRevealed,
      clockOffset,
      stageToken: 0,
      highlightAnim: null,
      stageAnim: null,
      scoreAnims: [],
    };
  }

  function lobbyCurrentTranslateY(el, fallback) {
    const raw = (typeof getComputedStyle === 'function' && getComputedStyle(el)?.transform) || el?.style?.transform || '';
    if (!raw || raw === 'none') return fallback;
    if (typeof DOMMatrix === 'function') {
      try {
        const m = new DOMMatrix(raw);
        if (Number.isFinite(m.m42)) return m.m42;
      } catch {}
    }
    const m3d = /translate3d\([^,]+,\s*([-\d.]+)px/.exec(raw);
    if (m3d) return Number(m3d[1]) || 0;
    const mat = /matrix\(([^)]+)\)/.exec(raw);
    if (mat) {
      const y = Number(mat[1].split(',')[5]);
      if (Number.isFinite(y)) return y;
    }
    return fallback;
  }

  function lobbyCurrentOpacity(el, fallback = 1) {
    const raw = (typeof getComputedStyle === 'function' && getComputedStyle(el)?.opacity) ?? el?.style?.opacity;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  }

  function lobbyPreloadArt(src) {
    if (!src || typeof Image !== 'function') return Promise.resolve();
    return new Promise((resolve) => {
      const img = new Image();
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, 350);
      img.onload = () => {
        if (typeof img.decode === 'function') img.decode().catch(() => {}).finally(done);
        else done();
      };
      img.onerror = done;
      img.src = src;
      if (img.complete) done();
    });
  }

  function updateLobby(st) {
    const model = lobbyModel(st);
    const root = viewport.querySelector('.de-lobby');
    if (!root || !lobbyState || lobbyState.matchId !== model.m.id) {
      stopLobbyMotion();
      viewport.innerHTML = waiting(st);
      fitMatchLabels();
      initLobbyState(st);
      return;
    }

    let needsFit = false;
    const setText = (el, value) => {
      if (el && el.textContent !== value) {
        el.textContent = value;
        return true;
      }
      return false;
    };

    const topbar = root.querySelector('.arc-topbar');
    if (topbar) {
      if (setText(topbar.querySelector('div'), st.event?.title || '')) needsFit = true;
      if (setText(topbar.querySelector('strong'), model.m.title || '')) needsFit = true;
      setText(topbar.querySelector('span b'), `${model.slot + 1} / 3`);
    }

    root.dataset.slot = String(model.slot);
    const wasScored = root.classList.contains('is-scored');
    if (wasScored !== model.showScores) {
      root.classList.toggle('is-scored', model.showScores);
      needsFit = true;
    }

    [0, 1].forEach((i) => {
      const p = model.players[i];
      if (setText(root.querySelector(`.de-badge.side-${i} span`), checkIn(p))) needsFit = true;
      if (setText(root.querySelector(`.de-player.side-${i} .de-player-name`), p?.name || 'TBD')) needsFit = true;
    });

    if (model.showScores !== lobbyState.showScores) {
      for (const anim of lobbyState.scoreAnims) {
        try { anim.cancel(); } catch {}
      }
      lobbyState.scoreAnims = [];
    }
    [0, 1].forEach((i) => {
      const box = root.querySelector(`.de-score.side-${i}`);
      if (!box) return;
      const labelEl = box.querySelector('.de-score-label');
      const valEl = box.querySelector('.de-score-val');
      if (model.showScores) {
        setText(labelEl, 'Total Score');
        setText(valEl, score(model.totals[i]));
        box.setAttribute('aria-hidden', 'false');
        if (!lobbyState.showScores && !cfg.reducedMotion && typeof box.animate === 'function') {
          const anim = box.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 260,
            easing: 'cubic-bezier(0.22, 0.72, 0.2, 1)',
            fill: 'backwards',
          });
          lobbyState.scoreAnims.push(anim);
          anim.onfinish = () => {
            if (lobbyState) lobbyState.scoreAnims = lobbyState.scoreAnims.filter((a) => a !== anim);
          };
        }
      } else {
        box.setAttribute('aria-hidden', 'true');
        setText(labelEl, '');
        setText(valEl, '');
      }
    });
    lobbyState.showScores = model.showScores;

    const rows = [...root.querySelectorAll('.de-row')];
    rows.forEach((row, i) => {
      row.classList.toggle('is-active', i === model.slot);
      if (model.rowKeys[i] !== lobbyState.rowKeys[i]) {
        row.innerHTML = lobbyRowInnerHtml(st, model.m, model.songs[i], i);
        lobbyState.rowKeys[i] = model.rowKeys[i];
        needsFit = true;
      }
    });

    if (model.slot !== lobbyState.slot) {
      const highlight = root.querySelector('.de-row-highlight');
      const toY = model.slot * LOBBY_ROW_HEIGHT;
      if (highlight) {
        const fromY = lobbyCurrentTranslateY(highlight, lobbyState.slot * LOBBY_ROW_HEIGHT);
        if (lobbyState.highlightAnim) {
          highlight.style.transform = `translate3d(0,${fromY}px,0)`;
          try { lobbyState.highlightAnim.cancel(); } catch {}
          lobbyState.highlightAnim = null;
        }
        if (cfg.reducedMotion || typeof highlight.animate !== 'function') {
          highlight.style.transform = `translate3d(0,${toY}px,0)`;
        } else {
          const anim = highlight.animate(
            [
              { transform: `translate3d(0,${fromY}px,0)` },
              { transform: `translate3d(0,${toY}px,0)` },
            ],
            { duration: 360, easing: 'cubic-bezier(0.42, 0, 0.22, 1)', fill: 'forwards' }
          );
          lobbyState.highlightAnim = anim;
          anim.onfinish = () => {
            if (!lobbyState || lobbyState.highlightAnim !== anim) return;
            highlight.style.transform = `translate3d(0,${toY}px,0)`;
            lobbyState.highlightAnim = null;
            try { anim.cancel(); } catch {}
          };
        }
      }
      lobbyState.slot = model.slot;
    }

    // A delayed SSE sample must not rewind the clock of an already open lobby.
    lobbyState.clockOffset = Math.max(lobbyState.clockOffset, clockOffset);
    const { hostRevealed, revealedAt } = model.m.songSelection;
    const timedReveal = model.slot === 2 && !lobbyState.hostRevealed &&
      hostRevealed && model.activeSong && Number.isFinite(revealedAt);
    lobbyState.hostRevealed = hostRevealed;

    // A pending fade can still contain Track 3 after the operator changes slot.
    const hideHost = lobbyState.displayedSlot === 2 && !model.songs[2] &&
      root.querySelector('.de-stage-content .de-jacket-img');
    if (hideHost || model.stageKey !== lobbyState.stageKey) {
      const content = root.querySelector('.de-stage-content');
      const owner = lobbyState;
      const token = ++owner.stageToken;
      lobbyState.stageKey = model.stageKey;
      if (content) {
        const fromOpacity = lobbyCurrentOpacity(content, 1);
        if (lobbyState.stageAnim) {
          content.style.opacity = String(fromOpacity);
          try { lobbyState.stageAnim.cancel(); } catch {}
          lobbyState.stageAnim = null;
        }
        const outMs = 150;
        const inMs = 260;
        const elapsed = () => Math.max(0, Date.now() + owner.clockOffset - revealedAt);
        const age = timedReveal ? elapsed() : 0;
        const snap = hideHost || cfg.reducedMotion || typeof content.animate !== 'function';
        const swap = () => {
          if (lobbyState !== owner || owner.stageToken !== token || renderedScene !== 'double-elimination-waiting') return;
          owner.stageAnim?.cancel();
          owner.stageAnim = null;
          owner.displayedSlot = model.slot;
          content.innerHTML = lobbyStageHtml(model.activeSong, model.slot);
          content.style.opacity = '1';
          fitMatchLabels();
          const intoFade = timedReveal ? Math.max(0, elapsed() - outMs) : 0;
          if (snap || intoFade >= inMs) return;
          const fadeIn = content.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: inMs, delay: -intoFade, easing: 'cubic-bezier(0.22, 0.72, 0.2, 1)' }
          );
          owner.stageAnim = fadeIn;
          fadeIn.onfinish = () => {
            if (owner.stageAnim === fadeIn) owner.stageAnim = null;
          };
        };
        if (snap || age >= outMs) {
          swap();
          needsFit = false; // swap already measured the updated banner and rows
        } else {
          // The revealed row already requests the jacket. Decode time must not gate the cue.
          const artReady = !timedReveal && model.activeSong
            ? lobbyPreloadArt(model.activeSong.art || '/assets/placeholders/jacket-conflict.svg')
            : Promise.resolve();
          const fadeOut = content.animate(
            [{ opacity: fromOpacity }, { opacity: 0 }],
            { duration: outMs, delay: -age, easing: 'ease-out', fill: 'forwards' }
          );
          owner.stageAnim = fadeOut;
          Promise.all([fadeOut.finished.catch(() => {}), artReady]).then(swap);
        }
      }
    }

    if (needsFit) fitMatchLabels();
  }

  function matchHeader(st, label, slot) {
    if (st.derived?.tie?.onAir) return top(st, st.stage === 'qualifier' ? 'Qualifiers · ' + rounds[st.derived.activeRound] : label, 'Tiebreak ' + st.derived?.tie.number);
    return top(st, label, '', slot);
  }

  function matchTrack(s, slot) {
    if (!s) return `<footer class="match-track pending">${slot === 2 ? 'Secret Track' : 'Pending track'}</footer>`;
    return `<footer class="match-track">
      <div>${title(s.title)}<p>${esc(s.artist)}</p></div>
      ${art(s)}
      <aside>
        ${matchLevel(s)}
        <div>BPM<strong>${esc(s.bpm || '—')}</strong></div>
        <div>NOTES<strong>${esc(s.totalNotes || '—')}</strong></div>
      </aside>
    </footer>`;
  }

  // Measure at the native canvas size, also after OBS finishes loading the fonts.
  function fitMatchLabels(customSelector) {
    const selector = typeof customSelector === 'string' ? customSelector : null;
    if (!selector) {
      for (const el of viewport.querySelectorAll('.de-lobby .de-row-title')) el.classList.remove('is-wrap');
    }
    const labels = [...viewport.querySelectorAll(selector || (
      '.mc-player .title, .mc-player .de-badge span, .q-result :is(.title,p,.de-badge span), .awards .title, .arc-topbar > *, ' +
      '.score-check p, .qs .title, .qw-track-meta p, .link-player :is(span,small), .link-gap > *, ' +
      '.match-track :is(.title,p,strong), .totals :is(.title,p,.total-player b span), ' +
      '.results :is(.identity-badge span,.identity .title), ' +
      '.tiebreak-feature :is(.de-badge span,.tb-player .title,.feature-copy > .title,.tb-artist), ' +
      '.gf-reveal :is(.gf-copy > .title,.gf-artist), ' +
      '.selection :is(.title,p,.draw-player span,.draw-status b span,.draw-lock span,.draw-spec > span), ' +
      '.de-lobby .de-badge span, .de-lobby .de-player-name, .de-lobby .de-stage-title, .de-lobby .de-stage-artist, .de-lobby .de-row-title, .de-lobby .de-row-source'
    ))];
    // Measure names at their destination size, never halfway through the CSS transition.
    const probes = labels.map(el => {
      if (!el.matches('.de-player-name')) return el;
      const probe = el.cloneNode(true);
      probe.style.cssText = 'position:absolute;visibility:hidden;transition:none;width:' + el.clientWidth + 'px';
      el.parentNode.appendChild(probe);
      return probe;
    });
    for (const el of probes) el.style.removeProperty('font-size');
    const wrapEls = new Set();
    const sizes = probes.map(el => {
      // Wrapped footer titles can overflow vertically even when their width fits.
      if (el.matches('.draw-footer .draw-lock.has-jacket span')) {
        if (el.scrollHeight <= el.clientHeight) return null;
        let low = 10, high = parseInt(getComputedStyle(el).fontSize, 10);
        while (low < high) {
          const mid = Math.ceil((low + high) / 2);
          el.style.fontSize = mid + 'px';
          if (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth) low = mid;
          else high = mid - 1;
        }
        return low;
      }
      if (el.matches('.focus-chart .title')) return el.scrollHeight > el.clientHeight + 6 ? 40 : el.clientHeight > 100 ? 50 : null;
      if (el.matches('.de-lobby .de-stage-title')) return el.scrollHeight > el.clientHeight + 6 ? 32 : null;
      if (el.scrollWidth <= el.clientWidth) return null;
      const css = getComputedStyle(el);
      const padding = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
      const ratio = (el.clientWidth - padding - 2) / (el.scrollWidth - padding);
      if (el.matches('.de-lobby .de-row-title')) {
        const fitted = Math.floor(parseFloat(css.fontSize) * ratio);
        if (fitted >= 28) return fitted;
        wrapEls.add(el);
        return 28;
      }
      const min = el.closest('.link-gap') ? 14
        : el.matches('.draw-status b span, .identity-badge span, .tiebreak-feature .de-badge span') ? 14
        : el.matches('.total-player b span') ? 18
        : el.closest('.qw-upnext-row') ? 28
        : el.matches('.qw-track-meta p') ? 17
        : el.closest('.qw-track-meta') ? 20
        : el.closest('.draw-player') ? 18
        : el.matches('.results .identity .title') ? 24
        : el.matches('.tiebreak-feature .feature-copy > .title, .gf-reveal .gf-copy > .title') ? 42
        : el.matches('.tiebreak-feature .tb-player .title, .gf-reveal .gf-artist') ? 22
        : el.matches('.de-player-name') ? 32
        : el.matches('.de-badge span') ? 20
        : el.matches('.de-row-source') ? 18
        : 22;
      return Math.max(min, Math.floor(parseFloat(css.fontSize) * ratio));
    });
    labels.forEach((el, i) => {
      if (probes[i] !== el) {
        probes[i].remove();
        el.classList.toggle('is-fitted', Boolean(sizes[i]));
        if (!sizes[i]) el.style.removeProperty('font-size');
      }
      if (wrapEls.has(el)) el.classList.add('is-wrap');
      if (sizes[i]) el.style.fontSize = sizes[i] + 'px';
    });
  }
  document.fonts.addEventListener('loadingdone', fitMatchLabels);

  function gameplay(st) {
    const m = match(st);
    const tie = st.derived?.tie;
    const slot = tie?.onAir ? 0 : st.tournament.currentSongSlot;
    const players = m.players.map(id => player(st, id));
    const numbers = players.map(checkIn);
    const totals = m.scores.map((row, i) =>
      R.previousTrackTotal(row, slot, st.broadcast.liveScores?.[m.players[i]]));
    const ready = slot > 0 && totals.every(Number.isFinite);
    const diff = totals[0] - totals[1];
    const leader = diff > 0 ? '‹ ' + numbers[0] : numbers[1] + ' ›';
    const gap = Math.abs(diff).toLocaleString('en-US').replaceAll(',', "'");
    return `<div class="link-match webcam ${slot ? 'scored' : ''} ${st.broadcast.showCaptureFrames === false ? 'frameless' : ''}">
      ${window.StudioCapture.apertures(st, 'bracket')}
      ${matchHeader(st, m.title, slot)}
      ${players.map((p, i) => `<div class="link-player player-${i}">
        <b><small>${esc(numbers[i])}</small></b><span>${esc(p?.name || 'TBD')}</span>
        ${slot ? `<output>${score(totals[i])}</output>` : ''}
      </div>`).join('')}
      <div class="link-vs">VS</div>
      ${ready ? `<div class="link-gap ${diff < 0 ? 'right-lead' : ''}">
        <b>${diff ? esc(leader) : 'Tie'}</b><output>+${gap}</output></div>` : ''}
      ${matchTrack(tie?.onAir ? chart(st, tie.songId) : songAt(st, m, slot), slot)}
    </div>`;
  }

  let selectedSongId = null;

  const compactLevel = s => `<div class="draw-level">${matchLevel(s)}</div>`;
  function focusChart(song) {
    return `<div class="jacket-frame">${art(song)}</div>${title(song.title)}<p>${esc(song.artist)}</p>
      <div class="draw-spec">${compactLevel(song)}
      <span>BPM ${esc(song.bpm)}</span><span>${esc(song.totalNotes)} NOTES</span></div>`;
  }

  function selection(st, final = false) {
    const m = match(st, final ? 'GF' : undefined);
    const sel = m.songSelection;
    const spin = !final && st.broadcast.roulette?.active ? st.broadcast.roulette : null;
    const ids = spin?.poolSongIds || sel.drawnPool;
    const songs = ids.slice(0, 8).map(id => chart(st, id));
    const bans = [sel.p1Ban, sel.p2Ban];
    const picks = m.songs.slice(0, 2);
    const secret = songAt(st, m, 2);
    const playing = window.StudioMedia?.previewSongId?.();
    const preview = sel.preview?.ids;
    const latest = (preview?.includes(playing) ? playing : preview?.at(-1)) || picks[1] || picks[0] || bans[1] || bans[0];
    const active = songs.find(s => s && s.id === (selectedSongId || latest)) || songs[0];
    const card = (s, i) => {
      const ban = s ? bans.indexOf(s.id) : -1;
      const pick = s ? picks.indexOf(s.id) : -1;
      const side = ban >= 0 ? ban : pick;
      const status = ban >= 0 ? 'BAN' : pick >= 0 ? 'PICK' : '';
      const badge = m.isGrandFinal ? 'A' + (side + 1) : checkIn(player(st, m.players[side]));
      const focused = s && !spin && active === s;
      return `<button class="draw-card ${ban >= 0 ? 'banned' : ''} ${focused ? 'focused' : ''}"
        data-song-id="${esc(s?.id || '')}" ${spin || !s ? 'disabled' : ''}>
        <i>0${i + 1}</i>
        <div class="draw-art">${s ? art(s) : '◇'}</div>
        <div>${title(s?.title || '—')}<p>${esc(s?.artist || '')}</p></div>
        ${compactLevel(s)}
        ${status ? `<div class="draw-status side-${side}"><b><span>${esc(badge)}</span></b>${status}</div>` : '<div class="draw-blank"></div>'}
      </button>`;
    };
    const playerPanel = (id, i) => {
      const p = player(st, id);
      if (m.isGrandFinal) return `<div class="draw-player side-${i}">
        <b><span>${esc(checkIn(p))}</span></b><div>${title(p?.name || 'TBD')}</div>
      </div>`;
      const picked = chart(st, picks[i]);
      const ban = chart(st, bans[i])?.title || (sel.banDecided?.[i] ? 'Pass' : '—');
      return `<div class="draw-player side-${i}">
        <b><span>${esc(checkIn(p))}</span></b>
        <div>${title(p?.name || 'TBD')}
          <div><small>BAN</small><span>${esc(ban)}</span></div>
          <div><small>PICK</small><span>${esc(picked?.title || '—')}</span></div>
        </div>${picked ? art(picked) : '<div class="empty-pick">◇</div>'}
      </div>`;
    };
    const pv = !m.isGrandFinal && st.broadcast.mediaCue?.matchId === m.id ? st.broadcast.mediaCue : null;
    const heading = spin ? spin.label : m.isGrandFinal ? 'Audience Selection' : 'Song Selection';
    const lineup = (m.isGrandFinal || secret) && picks.every(Boolean) && !spin;
    const audienceOnly = m.isGrandFinal && lineup && !secret &&
      !(st.tournament.currentSongSlot === 2 && m.scores.every(row => row[0] != null && row[1] != null));
    const tracks = audienceOnly ? picks : m.songs;
    return `${top(st, heading, m.title)}
      <section class="selection" data-curtain="${pv?.centerAt != null}" data-draw="${sel.drawStartedAt || ''}" data-reveal="${sel.revealedAt || ''}">
        ${pv?.centerAt != null ? `<div class="pv-curtain" data-return="${pv.returnAt}"></div>` : ''}
        <div class="draw-main">${m.isGrandFinal && lineup ? '' : `
          <aside class="focus-chart">${active ? focusChart(active) : '<div class="draw-wait">Awaiting draw</div>'}</aside>
          <div id="poolGrid">${Array.from({ length: 8 }, (_, i) => card(songs[i], i)).join('')}</div>
        `}</div>
        ${audienceOnly ? '' : `<footer class="draw-footer">
          ${playerPanel(m.players[0], 0)}
          <div class="draw-lock${secret ? ' has-jacket' : ''}">${secret ? art(secret) : '<b></b>'}<span>${esc(secret?.title || 'Secret Track')}</span></div>
          ${playerPanel(m.players[1], 1)}
        </footer>`}
        ${lineup ? `<div class="draw-lineup${audienceOnly ? ' audience-pair' : m.isGrandFinal ? ' final-lineup' : ''}">${tracks.map((_, i) => {
          const s = songAt(st, m, i);
          if (i === 2 && !s) return `<div class="draw-secret"><small>Track 03 · Host</small>
            <div class="jacket draw-lock"><b></b></div>${title('Secret Track')}</div>`;
          return `<div><small>Track 0${i + 1} · ${m.isGrandFinal && i < 2 ? 'Audience Pick' : esc(source(st, m, i))}</small>${art(s)}
            ${title(s?.title || '—')}<p>${esc(s?.artist || '')}</p>${matchLevel(s)}</div>`;
        }).join('')}</div>` : ''}
      </section>`;
  }

  // Start at the server's elapsed time so reconnecting monitors don't replay a draw.
  function animateSelection() {
    const root = viewport.querySelector('.selection');
    if (!root) return;
    const m = match(currentState, renderedScene === 'song-selection' ? undefined : 'GF');
    const sel = m.songSelection;
    const cue = currentState.broadcast.mediaCue;
    if (cue?.centerAt != null && cue.matchId === m.id && renderedScene === 'song-selection') {
      const elapsed = now() - cue.centerAt;
      const motion = (element, frames, duration, delay = 0) => element?.animate(frames, {
        duration, delay: delay - elapsed, fill: 'both', easing: 'cubic-bezier(.4,0,.15,1)',
      });
      const lock = root.querySelector('.draw-footer .draw-lock');
      const dim = [{opacity:1}, {opacity:.14}];
      const lift = cfg.reducedMotion ? 1 : 880;
      motion(lock, [{transform:'none'}, {transform:'translateY(-432px) scale(2.3)'}], lift);
      for (const node of root.querySelectorAll('.draw-main,.draw-player')) motion(node, dim, lift);
      const enter = cue.startedAt - cue.centerAt;
      const back = cue.returnAt - cue.centerAt;
      const curtain = root.querySelector('.pv-curtain');
      const end = cue.revealAt - cue.centerAt;
      motion(curtain, [
        {opacity:0}, {opacity:0,offset:(enter-550)/end},
        {opacity:1,offset:enter/end}, {opacity:1,offset:back/end}, {opacity:0},
      ], end);
      return;
    }
    if (cfg.reducedMotion) return;
    const elapsed = now() - sel.drawStartedAt;
    const animate = (el, frames, duration, delay) => el.animate(frames,
      { duration, delay, easing: 'cubic-bezier(.32,0,.16,1)', fill: 'backwards' });
    const fade = [{ opacity: 0 }, { opacity: 1 }];
    const lineup = root.querySelector('.draw-lineup');
    if (lineup) {
      const t = now() - sel.revealedAt;
      if (!sel.revealedAt || t >= 2400) return;
      if (!m.isGrandFinal && sel.preview?.ids?.[0] === sel.hostPick) {
        // The lock is already centered when the PV ends. Reveal the jacket here, then settle all three picks.
        const emblem = document.createElement('div');
        emblem.className = 'draw-lock reveal-emblem';
        emblem.innerHTML = '<b></b>';
        if (t < 520) root.append(emblem);
        animate(emblem, [
          { transform: 'translateY(-432px) scale(2.3)', opacity: 1 },
          { transform: 'translateY(-432px) scale(2.8)', opacity: 0 },
        ], 520, -t).onfinish = () => emblem.remove();
        animate(root.querySelector('.draw-footer .draw-lock'), fade, 420, 1180 - t);
        [...lineup.children].forEach((el, i) => animate(el, i === 2 ? [
          { transform: 'translateX(-598px) scale(.65)', opacity: 0 },
          { transform: 'translateX(-598px)', opacity: 1, offset: .27 },
          { transform: 'translateX(-598px)', opacity: 1, offset: .68 },
          { transform: 'none', opacity: 1 },
        ] : [{ opacity: 0, transform: 'translateY(38px)' }, { opacity: 1, transform: 'none' }],
        i === 2 ? 2020 : 590, (i === 2 ? 240 : 1590) - t));
        return;
      }
      const emblem = document.createElement('div');
      emblem.className = 'draw-lock reveal-emblem';
      emblem.innerHTML = '<b></b>';
      if (t < 1150) root.append(emblem);
      animate(root.querySelector('.draw-lock'), fade, 450, 1250 - t);
      animate(lineup, fade, 740, -t);
      const lift = animate(emblem, [
        { transform: 'none' },
        { transform: 'translateY(-548px) scale(2.6)', opacity: 1, offset: .75 },
        { transform: 'translateY(-548px) scale(3)', opacity: 0 },
      ], 1150, -t);
      lift.onfinish = () => emblem.remove();
      [...lineup.children].forEach((el, i) => animate(el, i === 2 ? [
        { transform: 'translateX(-598px) scale(.45)', opacity: 0 },
        { transform: 'translateX(-598px)', opacity: 1, offset: .4 },
        { transform: 'translateX(-598px)', opacity: 1, offset: .7 },
        { transform: 'none', opacity: 1 },
      ] : [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }],
      i === 2 ? 1560 : 560, (i === 2 ? 820 : 1810) - t));
      return;
    }
    if (currentState.broadcast.roulette.active) return;
    const hero = root.querySelector('.focus-chart');
    if (sel.drawStartedAt && elapsed < 3800) {
      const pool = currentState.library.filter(s => s.eligible !== false && s.pool === (m.isGrandFinal ? 'gf-pool' : 'de-pool'));
      if (!pool.length) return;
      animate(hero, fade, 500, 3300 - elapsed);
      root.querySelectorAll('.draw-card').forEach((row, i) => {
        const duration = 850 + 350 * i;
        if (elapsed >= duration) return;
        const reel = document.createElement('div');
        reel.className = 'draw-reel';
        reel.setAttribute('aria-hidden', 'true');
        reel.innerHTML = Array.from({ length: 6 + i * 2 }, (_, j) => {
          const s = pool[(i * 7 + j) % pool.length];
          return `<div>${art(s)}${title(s.title)}</div>`;
        }).join('');
        row.append(reel);
        const roll = animate(reel, [{transform:'translateY(0)'}, {transform:`translateY(-${reel.children.length * 100}%)`}], duration, -elapsed);
        roll.onfinish = () => reel.remove();
      });
    } else if (sel.preview && now() - sel.preview.startedAt < 550) {
      const delay = sel.preview.startedAt - now();
      animate(hero, fade, 500, delay);
      const row = root.querySelector('.focused');
      if (row) animate(row, [{transform:'translateX(16px)'},{transform:'none'}], 500, delay);
    }
  }

  function trackResult(st) {
    const m = match(st);
    const slot = st.tournament.currentSongSlot;
    const s = songAt(st, m, slot);
    const scores = m.scores.map(row => row[slot]);
    const judgements = m.players.map((_, i) => m.judgements?.[i]?.[slot]);
    const count = (i, key) => {
      const j = judgements[i];
      if (!j || j.judgementsRecorded === false || j[key] == null) return '—';
      const shiny = key === 'pure' && j.shinyPure != null
        ? `<small aria-label="Shiny PURE">+${esc(j.shinyPure)}</small>` : '';
      return `<b>${esc(j[key])}</b>${shiny}`;
    };
    const track = s?.title || (slot === 2 ? 'Secret Track' : 'Pending');
    return `${top(st, 'Track ' + (slot + 1) + ' Result', m.title)}
      <section class="results">
        <div class="result-song">${title(track)}<p>${esc(s?.artist || '')}</p></div>
        <div class="result-art">
          <p>${matchLevel(s)}</p>
          ${s ? art(s) : slot === 2
            ? '<div class="secret is-locked" aria-hidden="true"><img src="/assets/arcaea/song-select/song_cell_lock.png" alt=""></div>'
            : '<div class="secret">?</div>'}
          <div class="judgements">
            ${['pure', 'far', 'lost'].map(key => `
              <div data-judgement="${key}"><div>${count(0, key)}</div><span>${key.toUpperCase()}</span><div>${count(1, key)}</div></div>
            `).join('')}
          </div>
        </div>
        <div class="result-grid">
          ${m.players.map((id, i) => {
            const p = player(st, id);
            const j = judgements[i];
            const details = j && j.judgementsRecorded !== false;
            const value = scores[i];
            const ready = scores.every(v => v != null);
            const diff = value - scores[1 - i];
            const status = ready ? (diff === 0 ? 'Tie' : diff > 0 ? 'Winner' : 'Behind') : 'Pending';
            const clear = details || j?.gaugeFailed ? R.computeClearType(j, j) : null;
            const grade = value == null ? null : R.computeGrade(value);
            // Easy and Hard share the normal banner, which omits the gauge type.
            const banner = clear && !['HC', 'EC'].includes(clear.code)
              ? `<img src="/assets/arcaea/results/${clear.bannerAsset}" alt="${clear.label}">`
              : clear?.label || '';
            return `<article class="result${ready && diff > 0 ? ' leading' : ''}">
              <div class="identity">
                ${p?.checkInNo != null ? `<b class="identity-badge"><span>#${esc(p.checkInNo)}</span></b>` : ''}
                ${title(p?.name || 'TBD')}
              </div>
              <div class="clear" data-clear="${clear?.code || ''}">${banner}</div>
              <div class="result-line">
                <div class="number">${score(value)}</div>
                <div class="result-gap"><b><span>${status}</span></b><span>${ready ? R.formatScoreDiff(diff) : '—'}</span></div>
                <div class="grade">${grade ? `<img class="${grade.cls}" src="/assets/arcaea/results/${grade.asset}" alt="${grade.code}">` : '—'}</div>
              </div>
            </article>`;
          }).join('')}
        </div>
      </section>`;
  }

  function totals(st, final = false) {
    const m = match(st, final ? 'GF' : undefined);
    const ev = st.derived.matchEvaluations[m.id];
    const status = ev.reason === 'aca-decision' ? 'ACA Decision' : m.forfeitWinner ? 'Walkover'
      : ev.tiebreakRequired ? 'Tiebreak' : ev.reason === 'tiebreak' ? 'Tiebreak Result'
      : final ? 'Grand Final Totals' : 'Match Result';
    const values = [ev.p1Total, ev.p2Total];
    const paired = m.scores[0].every((v, i) => (v == null) === (m.scores[1][i] == null));
    const played = m.scores[0].filter(Number.isFinite).length;
    const trackScore = value => {
      const grade = value == null ? null : R.computeGrade(value);
      return `<div class="track-score">
        <div class="grade">${grade ? `<img class="${grade.cls}" src="/assets/arcaea/results/${grade.asset}" alt="${grade.code}">` : ''}</div>
        <div class="number">${score(value)}</div>
      </div>`;
    };
    return `${top(st, status, m.title)}
      <section class="totals">
        <div class="total-grid">
          ${m.players.map((id, i) => {
            const p = player(st, id);
            const won = ev.winner === 'p' + (i + 1);
            const hasProvisionalDiff = !ev.winner && !m.forfeitWinner && !ev.tiebreakRequired && paired && played > 0;
            const delta = values[i] - values[1 - i];
            const provisionalLead = hasProvisionalDiff && delta > 0;
            const diff = paired && played && !m.forfeitWinner ? R.formatScoreDiff(delta) : '—';
            const label = won ? 'Winner'
              : m.forfeitWinner ? 'Forfeit'
              : ev.tiebreakRequired ? 'Tie'
              : ev.winner ? 'Defeat'
              : hasProvisionalDiff ? (delta === 0 ? 'Tie' : delta > 0 ? 'Leading' : 'Behind')
              : 'Pending';
            return `<article class="result${won ? ' leading' : provisionalLead ? ' provisional-leading' : ''}">
              <div class="total-player">
                <b><span>${esc(checkIn(p))}</span></b>
                <div>${title(p?.name || 'TBD')}</div>
              </div>
              <div class="result-line">
                <div class="number">${score(m.scores[i].some(Number.isFinite) ? values[i] : null)}</div>
                <div class="result-gap"><b>${label}</b>${diff}</div>
              </div>
            </article>`;
          }).join('')}
        </div>
        <div class="link-vs">VS</div>
        <div class="total-caption">Total Score</div>
        <div class="track-breakdown">
          ${m.songs.map((id, i) => {
            const s = songAt(st, m, i);
            return `<div>
              ${trackScore(m.scores[0][i])}
              <div class="track-info">
                ${s ? art(s) : i === 2
                  ? '<div class="secret is-locked" aria-hidden="true"><img src="/assets/arcaea/song-select/song_cell_lock.png" alt=""></div>'
                  : '<div class="secret">?</div>'}
                <div><div class="track-meta">Track ${i + 1}</div>
                  ${title(s?.title || (i === 2 ? 'Secret Track' : 'Pending'))}
                  <p>${esc(s?.artist || '')}</p>
                </div>
                ${matchLevel(s)}
              </div>
              ${trackScore(m.scores[1][i])}
            </div>`;
          }).join('')}
        </div>
      </section>`;
  }

  let bracketCue = null;
  document.fonts.addEventListener('loadingdone', () => {
    if (renderedScene === 'bracket' || renderedScene === 'rules-briefing') {
      window.BracketMap?.fit(viewport);
    }
  });

  function podium(st) {
    const standings = st.derived.finalStandings;
    const person = entry => {
      const p = entry && player(st, entry.playerId);
      return `<div class="award-person">${title(p?.name || 'TBD')}</div>`;
    };
    const group = (place, count) => {
      const rows = standings.filter(row => row.place === place);
      return `<article>
        <div class="award-place-label">${place}</div>
        <div>${Array.from({ length: count }, (_, i) => person(rows[i])).join('')}
        </div>
      </article>`;
    };
    return `${top(st, 'Final Standings', 'Double Elimination')}
      <section class="awards">
        <div class="award-champion">
          <div class="award-label">${title(st.event.prizes[0]?.label || 'Champion')}</div>
          ${person(standings.find(row => row.place === '1st'))}
        </div>
        <div class="award-places">
          ${group('2nd', 1)}${group('3rd', 1)}
          ${group('4th', 1)}${group('5th–6th', 2)}${group('7th–8th', 2)}
        </div>
      </section>`;
  }

  function grandFinalReveal(st) {
    const song = songAt(st, match(st, 'GF'), 2);
    const bpmText = song?.bpm != null ? String(song.bpm).trim() : '';
    const hasBpm = bpmText !== '' && bpmText !== '—';
    const hasNotes = song?.totalNotes != null && Number.isFinite(Number(song.totalNotes)) && Number(song.totalNotes) > 0;
    const spec = song && (hasBpm || hasNotes)
      ? `<div class="gf-spec">${hasBpm ? `<span>BPM ${esc(bpmText)}</span>` : ''}${hasNotes ? `<span>${esc(song.totalNotes)} NOTES</span>` : ''}</div>`
      : '';
    const media = song
      ? `<div class="gf-jacket-frame">${art(song)}</div>`
      : '<div class="gf-jacket-frame"><div class="gf-locked" aria-hidden="true"><img src="/assets/arcaea/song-select/song_cell_lock.png" alt=""></div></div>';
    return `${top(st, 'Grand Final', '', 2)}
      <section class="feature gf-reveal">
        <div class="gf-kicker">FINAL TRACK · HOST SELECTION</div>
        <div class="gf-jacket-stage">${media}</div>
        <div class="feature-copy gf-copy">
          ${song ? matchLevel(song) : ''}
          ${title(song?.title || 'Secret Track')}
          <p class="gf-artist">${esc(song?.artist || 'Host Selection')}</p>
          <div class="rule"></div>
          ${spec}
        </div>
      </section>`;
  }

  const tiePageMs = 8000;
  let tiePageTimer;
  function tieBoard(st, tie, qualifier, result) {
    const song = chart(st, tie.songId);
    const round = st.derived.activeRound;
    const rank = st.derived.qualifierRankings[round];
    // Keep at most two rows of detailed cards visible on the fixed OBS canvas.
    const pages = result ? Math.ceil(tie.ids.length / 4) : 1;
    const elapsed = resultElapsed();
    const page = Math.floor(elapsed / tiePageMs) % pages;
    const ids = result ? tie.ids.slice(page * 4, page * 4 + 4) : tie.groups[tie.index];
    if (pages > 1) tiePageTimer = setTimeout(paint, tiePageMs - elapsed % tiePageMs);
    const summary = st.scene === 'result' && !qualifier;
    const section = qualifier ? 'Qualifiers · ' + rounds[round] : match(st).title;
    const group = pages > 1 ? ' · ' + (page + 1) + '/' + pages :
      tie.groups.length > 1 && !result ? ' · Group ' + (tie.index + 1) : '';
    const header = top(st, section, 'Tiebreak ' + tie.number + ' · ' + (result ? 'Result' : 'Ready') + group);
    const best = Math.max(...tie.scores);
    const tied = tie.scores.every(n => n === best);
    const tb = qualifier ? st.qualifier.tiebreaks.find(t => t.id === tie.id) : match(st).tiebreaks.at(-1);
    const cards = ids.map((id, i) => {
      const p = player(st, id);
      const row = rank?.rows.find(r => r.playerId === id);
      const identity = `<div class="qr-player"><div class="de-badge side-${i % 3}"><span>${esc(checkIn(p))}</span></div>
        <div>${title(p?.name)}</div></div>`;
      const total = qualifier ? row?.total : match(st).scores[i].reduce((a,b) => a+b, 0);
      if (!result) return `<article>${identity}<small>Tracks 1–3</small><div class="tb-total">${score(total)}</div></article>`;
      const value = tie.scores[tie.ids.indexOf(id)];
      const again = qualifier ? rank.tiedPlayerIds.includes(id) : tied;
      const won = qualifier ? row?.advances : value === best;
      const lost = !qualifier ? 'Defeat' : round === 'stage1' ? 'Revival' : 'Eliminated';
      const label = again ? 'Tied · Play Again' : won ? (qualifier ? 'Qualified' : 'Winner') : lost;
      const gap = qualifier ? '' : ' · ' + R.formatScoreDiff(value - tie.scores[1-i]);
      const status = `<strong class="tb-status ${!again && won ? 'won' : ''}">${label}${gap}</strong>`;
      return `<article>${identity}${resultDetails(value, tb?.judgements?.[qualifier ? id : i], status, true)}
        ${summary ? `<p>Tracks 1–3 · ${score(total)}</p>` : ''}</article>`;
    }).join('');
    if (!result) {
      const spots = qualifier ? 4 - rank.rows.filter(r => r.advances).length : 1;
      const stakes = qualifier ? (spots === 1 ? 'One Spot' : spots + ' Spots') + ' in the Top 8'
        : match(st).isGrandFinal ? 'Championship Decider' : 'Match Decider';
      return header + `<section class="q-result tb-ready">
        <div class="tb-stakes">${stakes}</div>
        <div class="tb-lineup" data-size="${ids.length}">${cards}${art(song)}</div>
        <div class="tb-track">${matchLevel(song)}${title(song.title)}<p>${esc(song.artist)} · ${esc(song.totalNotes)} notes</p></div>
      </section>`;
    }
    return header + `<section class="q-result qr-track tb-board${summary ? ' tb-summary' : ''}"><div class="qr-song">
        ${art(song)}<div>${matchLevel(song)}${title(song.title)}<p>${esc(song.artist)}</p></div></div>
        <div class="qr-lanes${ids.length > 3 ? ' tb-many' : ''}">${cards}</div></section>`;
  }

  function sceneHtml(st, scene) {
    const tie = st.derived?.tie;
    if (tie?.onAir && scene === st.scene) {
      const qualifier = scene.startsWith('qualifier-');
      if (scene.endsWith('-waiting')) return tieBoard(st, tie, qualifier, false);
      if (scene === 'qualifier-result' || scene === 'song-result') return tieBoard(st, tie, qualifier, true);
      if (scene.endsWith('-processing')) return scoreCheck(st, qualifier);
    }
    if (scene === 'result') {
      const m = match(st);
      const tb = m.tiebreaks.at(-1);
      if (tb?.confirmed && st.derived.matchEvaluations[m.id].reason === 'tiebreak')
        return tieBoard(st, { ...tb, ids: m.players, groups: [m.players], number: tb.number || m.tiebreaks.length }, false, true);
    }
    switch (scene) {
      case 'rules-briefing': return rulesBriefing(st);
      case 'intermission': return standby(st, true);
      case 'qualifier-standings': return standings(st);
      case 'qualifier-waiting': return qualifierWaiting(st);
      case 'qualifier-result': return qualifierResult(st);
      case 'qualifier-match': return qualifierMatch(st);
      case 'double-elimination-waiting': return waiting(st);
      case 'double-elimination-match': return gameplay(st);
      case 'qualifier-processing':
      case 'double-elimination-processing': return scoreCheck(st, scene === 'qualifier-processing');
      case 'qualifier-tiebreak-announcement': return tiebreak(st, true);
      case 'double-elimination-tiebreak-announcement': return tiebreak(st, false);
      case 'song-selection': return selection(st);
      case 'song-result': return trackResult(st);
      case 'result': return totals(st);
      case 'match-call': {
        const call = st.broadcast.matchCall;
        const m = match(st, call?.id);
        return top(st, 'Double Elimination', 'Top 8') +
          window.MatchCall.render(m, (call?.players || m.players).map(id => player(st, id)), { esc, checkIn });
      }
      case 'bracket': return window.BracketMap.render(st, top(st, 'Double Elimination', 'Top 8'));
      case 'song-vote':
      case 'grand-final-announcement': return selection(st, true);
      case 'grand-final-totals': return totals(st, true);
      case 'grand-final-video': return grandFinalReveal(st);
      case 'final-standings': return podium(st);
      default: return standby(st);
    }
  }

  let currentState = null;
  let renderedScene = null;
  let renderedHtml = '';
  let targetScene = null;
  let previewBriefingOverride = null;
  let lastBriefingChapter = null;
  let clockOffset = 0;
  let clockCalibrated = false;
  let countdownTimer;
  let rouletteTimer;
  let previewTimer;
  let closeStream = () => {};
  let reconnectStream = () => {};
  const transition = M.createTransitionFSM();
  const now = () => Date.now() + clockOffset;

  function updateClockOffset(serverNow) {
    if (!Number.isFinite(serverNow)) return;
    const sample = serverNow - Date.now();
    if (!clockCalibrated || Math.abs(sample - clockOffset) > 2000) {
      clockOffset = sample;
      clockCalibrated = true;
      return;
    }
    clockOffset += (sample - clockOffset) * (sample > clockOffset ? 0.5 : 0.1);
  }

  function effectiveStateForRender(st) {
    if (!st || !previewBriefingOverride || query.get('preview') !== '1' || window.parent === window) return st;
    return {
      ...st,
      scene: 'rules-briefing',
      derived: { ...st.derived, briefingLockedPlan: null },
      broadcast: {
        ...st.broadcast,
        briefing: previewBriefingOverride.briefing,
        transition: previewBriefingOverride.transition || st.broadcast.transition,
      },
    };
  }

  // Keep the full-screen matte mounted across beats and SSE updates.
  function mountCountdown(cd, duration, elapsed, lead, beat, startDur) {
    countdown.innerHTML = `<div class="cd-stage">
      <div class="cd-matte">
        <div class="cd-ornaments" aria-hidden="true">
          <svg viewBox="-960 -540 1920 1080" width="1920" height="1080" fill="none">
            <defs>
              <g id="cd-rail">
                <path d="M335 0H965 M372 -12H583L595 0 583 12H372" stroke="currentColor" stroke-width="2"/>
                <path d="M380 0 515 -5 880 0 515 5Z M405 -33 438 0 405 33 415 0Z" fill="currentColor"/>
                <path d="M450 -11 461 0 450 11 439 0Z M600 -6 606 0 600 6 594 0Z" fill="white"/>
              </g>
            </defs>
            <use href="#cd-rail" transform="scale(-1 1)" color="#91dfff"/>
            <use href="#cd-rail" color="#f1baff"/>
            <g stroke="#e2d6fa">
              <path d="M0 -720 720 0 0 720 -720 0Z" opacity=".45"/>
              <path d="M0 -1030 1030 0 0 1030 -1030 0Z" stroke-width="2.5" opacity=".52"/>
              <path d="M0 -504 504 0 0 504 -504 0Z" fill="#160e26" fill-opacity=".52" stroke-width="2"/>
              <path d="M0 -449 449 0 0 449 -449 0Z" stroke-width="3"/>
              <path d="M-155 -294 0 -449 M-155 294 0 449" stroke="#91dfff" stroke-width="7"/>
              <path d="M155 -294 0 -449 M155 294 0 449" stroke="#efadff" stroke-width="7"/>
              <circle r="288" opacity=".55"/>
              <circle r="272" stroke-width="10" opacity=".17"/>
              <circle class="cd-sweep" stroke="#f2ebff" r="272" transform="rotate(-90)" pathLength="100" stroke-width="10"/>
            </g>
          </svg>
        </div>
        <div class="cd-beat"></div>
        <div class="cd-rim" aria-hidden="true"></div>
      </div>
    </div>`;
    const stage = countdown.firstElementChild;
    stage.dataset.start = cd.startedAt;
    stage.style.setProperty('--cue', duration + 'ms');
    stage.style.setProperty('--lead', lead + 'ms');
    stage.style.setProperty('--beat', beat + 'ms');
    stage.style.setProperty('--start', startDur + 'ms');
    stage.style.setProperty('--age', -elapsed + 'ms');
    return stage;
  }

  // Drive both the value and the animation phase from the server clock.
  function updateCountdown() {
    clearTimeout(countdownTimer);
    const cd = currentState.broadcast.countdown;
    const elapsed = Math.max(0, now() - cd?.startedAt);
    const duration = cd?.durationMs || 4500;
    if (!cd?.active || !cd.startedAt || elapsed >= duration || renderedScene !== currentState.scene ||
        (renderedScene !== 'qualifier-match' && renderedScene !== 'double-elimination-match')) {
      countdown.replaceChildren();
      return;
    }
    const lead = duration / 15;
    const beat = duration * 2 / 9;
    const startDur = duration - lead - beat * 3;
    let stepKey, stepStart, nextAt;
    if (elapsed < lead) {
      stepKey = 'intro';
      stepStart = 0;
      nextAt = lead;
    } else if (elapsed < lead + beat * 3) {
      const idx = Math.floor((elapsed - lead) / beat);
      stepKey = String(idx);
      stepStart = lead + idx * beat;
      nextAt = lead + (idx + 1) * beat;
    } else {
      stepKey = '3';
      stepStart = lead + beat * 3;
      nextAt = duration;
    }
    const stage = countdown.firstElementChild?.dataset.start === String(cd.startedAt)
      ? countdown.firstElementChild : mountCountdown(cd, duration, elapsed, lead, beat, startDur);
    if (stage.dataset.step !== stepKey) {
      stage.dataset.step = stepKey;
      stage.style.setProperty('--offset', (stepStart - elapsed) + 'ms');
      const face = stage.querySelector('.cd-beat');
      if (stepKey === 'intro') face.replaceChildren();
      else face.innerHTML = `<i aria-hidden="true"></i><strong>${stepKey === '3' ? 'START' : 3 - Number(stepKey)}</strong>`;
    }
    countdownTimer = setTimeout(updateCountdown, Math.max(1, Math.ceil(nextAt - elapsed)));
  }

  const spinTimes = [0, 70, 145, 225, 310, 405, 510, 625, 750, 890, 1045, 1220, 1415, 1635, 1885, 2165];

  function updateSpin() {
    clearTimeout(rouletteTimer);
    const spin = currentState.broadcast.roulette;
    if (!spin?.active || renderedScene !== 'song-selection') return;
    const cards = [...viewport.querySelectorAll('#poolGrid button')];
    const winner = cards.findIndex(card => card.dataset.songId === spin.winnerSongId);
    if (winner < 0) return;
    const elapsed = now() - spin.startedAt;
    const last = spinTimes.length - 1;
    let step = last;
    if (!cfg.reducedMotion) while (step > 0 && spinTimes[step] > elapsed) step--;
    const active = (winner + (step - last) % cards.length + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.classList.toggle('active', i === active);
      card.classList.toggle('winner', step === last && i === winner);
    });
    const hero = viewport.querySelector('.focus-chart');
    const song = chart(currentState, cards[active].dataset.songId);
    if (hero && song) {
      hero.innerHTML = focusChart(song);
      fitMatchLabels('.focus-chart :is(.title,p,.draw-spec > span)');
    }
    if (step !== last) rouletteTimer = setTimeout(updateSpin, spinTimes[step + 1] - elapsed);
  }

  const resultTiming = { clear: 500, gap: 1580, grade: 2500 };
  const isTrackResult = scene => scene === 'song-result' || scene === 'qualifier-result';
  function resultKey(st, scene) {
    return JSON.stringify(scene === 'qualifier-result'
      ? [scene, st.derived?.activeRound, st.qualifier.currentGroupIndex, st.qualifier.currentSongSlot, st.broadcast.tieId]
      : [scene, st.tournament.currentMatchId, st.tournament.currentSongSlot, st.broadcast.tieId]);
  }
  function resultElapsed() {
    const start = currentState.broadcast.qualifierResultAt;
    return isTrackResult(targetScene) && Number.isFinite(start) ? Math.max(0, now() - start) : 0;
  }
  const soundTimers = [];
  function beginAudio(opening = false) {
    for (const timer of soundTimers) clearTimeout(timer);
    soundTimers.length = 0;
    const live = targetScene === currentState.scene;
    const track = opening && live && isTrackResult(targetScene);
    window.StudioMedia.beginCue(currentState.broadcast.audioVolume);
    if (!opening || !live || cfg.reducedMotion) return;
    if (targetScene === 'match-call') {
      const delay = currentState.broadcast.matchCall?.startedAt + 1640 - now();
      if (delay > 0) soundTimers.push(setTimeout(() => window.StudioMedia.effect('3_mp_player_ready', .25), delay));
    }
    if (track) {
      // Read the current results at each cue so a correction never replays earlier sounds.
      function at(delay, play) {
        const remaining = delay / cfg.speed - resultElapsed();
        if (remaining >= 0) soundTimers.push(setTimeout(play, remaining));
      }
      at(resultTiming.clear, () => {
        const codes = [...viewport.querySelectorAll('[data-clear]')].map(el => el.dataset.clear);
        if (codes.includes('PM')) window.StudioMedia.effect('track_pure', 0.32);
        else if (codes.length && codes.every(code => code === 'TL')) window.StudioMedia.effect('track_fail', 0.22);
        else if (codes.some(code => code && code !== 'TL')) window.StudioMedia.effect('track_clear', 0.25);
      });
      at(resultTiming.gap, () => {
        if (viewport.querySelector('.qr-track .grade img, .tb-status') || viewport.querySelectorAll('.grade img').length === 2)
          window.StudioMedia.effect('6_mp_player_score');
      });
      at(resultTiming.grade, () => {
        if (viewport.querySelector('.grade img')) window.StudioMedia.effect('grade_appear');
      });
    }
  }

  // Start at shutter opening. Rebuilt markup after a score correction joins
  // the original timeline instead of hiding already revealed information.
  let resultCue = null;
  function revealResults() {

    if (renderedScene === 'bracket') window.BracketMap.resume(viewport);
    if (renderedScene === 'start' || renderedScene === 'intermission') {
      window.StandbyScene?.enter(viewport, cfg);
    }
    if (cfg.reducedMotion || !isTrackResult(renderedScene)) return;
    const key = resultKey(currentState, renderedScene);
    const time = document.timeline.currentTime ?? performance.now();
    if (resultCue?.key !== key) resultCue = { key, start: time - resultElapsed() };

    function reveal(selector, delay, duration, frames) {
      if ((time - resultCue.start) * cfg.speed >= delay + duration) return;
      for (const element of viewport.querySelectorAll(selector)) {
        const animation = element.animate(frames, {
          delay: delay / cfg.speed, duration: duration / cfg.speed,
          easing: 'ease-out', fill: 'backwards',
        });
        animation.startTime = resultCue.start;
      }
    }

    // Playoff identities settle before the shared clear and judgement cues.
    reveal('.tb-board:not(.tb-summary) .qr-song', 0, 450, [
      { opacity: 0, translate: '0 -16px' }, { opacity: 1, translate: '0 0' },
    ]);
    reveal('.tb-board .qr-player', 70, 390, [
      { opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' },
    ]);
    reveal('.tb-board .qr-score', 160, 420, [
      { opacity: 0, clipPath: 'inset(0 46%)' }, { opacity: 1, clipPath: 'inset(0 0)' },
    ]);
    reveal('.clear', resultTiming.clear, 620, [
      { opacity: 0, transform: 'scale(1.13)' },
      { opacity: 1, transform: 'scale(1)' },
    ]);
    // Keep the backing strip opaque over the sprite's baked-in HIGH SCORE text.
    reveal('.leading .result-gap b', resultTiming.gap, 360, [
      { backgroundColor: '#463650' }, { backgroundColor: '#863e71' },
    ]);
    reveal('.result-gap span, .qr-track:not(.tb-board) .qr-gap', resultTiming.gap, 360, [{ opacity: 0 }, { opacity: 1 }]);
    reveal('.tb-board .qr-gap', resultTiming.gap, 430, [
      { opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' },
    ]);
    reveal('.grade img', resultTiming.grade, 420, [
      { opacity: 0, scale: 1.42 },
      { opacity: 1, scale: 1 },
    ]);
    reveal('[data-judgement] > div, .qr-track:not(.tb-board) .qr-counts b', 3100, 380, [{ opacity: 0 }, { opacity: 1 }]);
    reveal('.tb-board .qr-counts b', 3100, 380, [
      { opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' },
    ]);
  }

  let snapVote = true;
  function paint() {
    clearTimeout(tiePageTimer);
    if (renderedScene === 'song-vote' && !(
      ['Manual', 'Confirmed'].includes(currentState.vote?.phase) &&
      match(currentState, 'GF').songs.slice(0, 2).every(Boolean)
    )) {
      renderedHtml = 'song-vote';
      window.SongVote.paint(viewport,currentState,{top,art,matchLevel,esc,chart,now,snap:snapVote||cfg.reducedMotion});
      snapVote = false;
      return;
    }
    snapVote = true;
    const effState = effectiveStateForRender(currentState);
    // Selecting the next match must not replace a running reveal with its final map.
    if (renderedScene === 'bracket' && viewport.querySelector('.bm-running')) {
      if (transition.getState() !== 'COVERED' && viewport.querySelector('.bm-paused')) {
        window.BracketMap.resume(viewport);
      }
      return;
    }
    if (renderedScene === 'qualifier-standings' &&
        window.StandingsBoard?.isRevealActive(viewport, currentState, cfg, now)) {
      return;
    }
    if (renderedScene === 'qualifier-waiting' && viewport.querySelector('.qw')) {
      window.QualifierWaiting.update(viewport, currentState, waitingContext());
      renderedHtml = sceneHtml(currentState, renderedScene);
      return;
    }
    if (renderedScene === 'double-elimination-waiting' && viewport.querySelector('.de-lobby')) {
      updateLobby(currentState);
      renderedHtml = sceneHtml(currentState, renderedScene);
      return;
    }
    if (renderedScene === 'rules-briefing' && viewport.querySelector('.rb')) {
      const chapId = window.RulesBriefingData?.getChapter(effState.broadcast?.briefing?.stepId || 'O1')?.id || 'overview';
      if (window.RulesBriefing?.sync) {
        window.RulesBriefing.sync(viewport, effState, briefingContext());
        lastBriefingChapter = chapId;
        renderedHtml = `rules-briefing:${chapId}:${effState.broadcast?.briefing?.plan || ''}`;
        return;
      }
    }

    const html = sceneHtml(effState, renderedScene);
    const replaced = html !== renderedHtml;
    // Capture only the already visible map, before rendering the confirmed draw.
    const previousMap = bracketCue && viewport.querySelector('.bm-map');
    if (replaced) {
      window.StandbyScene?.stop();
      window.SongVote?.stop?.(viewport);
      stopStandingsMotion();
      stopWaitingMotion();
      stopLobbyMotion();
      stopBriefingMotion();
      viewport.innerHTML = html;
      if (viewport.querySelector('.arc-topbar')) fitMatchLabels();
      if (renderedScene === 'bracket' || (renderedScene === 'rules-briefing' && viewport.querySelector('.bm'))) {
        window.BracketMap?.fit(viewport);
      }
      if (renderedScene !== 'rules-briefing') animateSelection();
      renderedHtml = html;
    }
    if (renderedScene === 'qualifier-waiting' && viewport.querySelector('.qw')) window.QualifierWaiting.mount(viewport, waitingContext());
    else stopWaitingMotion();
    if (renderedScene === 'double-elimination-waiting' && viewport.querySelector('.de-lobby')) {
      if (replaced) initLobbyState(currentState);
    } else {
      stopLobbyMotion();
    }
    if (renderedScene === 'qualifier-standings') animateStandings(replaced);
    else stopStandingsMotion();
    if (renderedScene === 'rules-briefing') {
      lastBriefingChapter = window.RulesBriefingData?.getChapter(effState.broadcast?.briefing?.stepId || 'O1')?.id || 'overview';
      window.RulesBriefing?.mount(viewport, effState, briefingContext());
    } else {
      lastBriefingChapter = null;
      stopBriefingMotion();
    }
    const covered = transition.getState() === 'COVERED';
    if (renderedScene === 'start' || renderedScene === 'intermission') {
      window.StandbyScene?.sync(viewport, currentState, renderedScene === 'intermission', {
        cfg, now, replaced, covered,
      });
    } else {
      window.StandbyScene?.stop();
    }
    if (renderedScene === 'bracket' && bracketCue) {
      // Measure and prepare the plates behind the shutter, before its first open frame.
      window.BracketMap.play(viewport, currentState, bracketCue, covered, paint, previousMap);
      bracketCue = null;
    }
    if (!covered && replaced) revealResults();
    updateSpin();
  }

  function renderLatest() {
    if (!isTrackResult(targetScene)) resultCue = null;
    renderedScene = targetScene;
    canvas.dataset.scene = renderedScene;
    paint();
    updateCountdown();
    // Server-timed video must load under cover (670 ms start vs 920 ms opening).
    // Defer only the Program mix, including on intervening SSE refreshes.
    const cue = currentState.broadcast.mediaCue;
    const video = cue?.scene === renderedScene &&
      (renderedScene === 'intermission' || now() < cue.startedAt + cue.duration * 1000);
    if (transition.getState() !== 'COVERED' || video) syncAudio();
  }

  function syncAudio(opening) {
    const effState = effectiveStateForRender(currentState);
    window.StudioMedia?.sync({ ...effState, serverNow: now() }, renderedScene, cfg.reducedMotion, opening);
  }

  function applyState(st) {
    if (!st) return;
    const previous = currentState;
    if (!previous) {
      // Keep the first cut to gameplay and standby from triggering another font swap.
      for (const face of [
        '300 58px ArcaeaGeosans',
        '400 28px ArcaeaL2',
        '400 24px ArcaeaNotoSC',
        '500 27px ArcaeaExo',
        '600 34px ArcaeaExo',
        '700 54px ArcaeaGeosans',
      ]) {
        document.fonts.load(face).catch(() => {});
      }
    }
    currentState = st;
    updateClockOffset(st.serverNow);
    renderSnapshot(st, previous);
  }

  // Local preview messages carry no new server timestamp.
  function renderSnapshot(st, previous) {
    const eff = effectiveStateForRender(st);
    const prevEff = previous ? effectiveStateForRender(previous) : null;
    const scene = pinnedScene || eff.scene || 'start';
    window.StudioMedia.guard?.(scene,eff.scene);
    const changed = scene !== targetScene;
    const nextBriefingChap = scene === 'rules-briefing'
      ? (window.RulesBriefingData?.getChapter(eff.broadcast?.briefing?.stepId || 'O1')?.id || 'overview')
      : null;
    const briefingChapterChanged = renderedScene === 'rules-briefing' && scene === 'rules-briefing' &&
      Boolean(lastBriefingChapter && nextBriefingChap && nextBriefingChap !== lastBriefingChapter);

    if (changed || prevEff?.broadcast.cueSeq !== eff.broadcast.cueSeq) {
      if (scene === 'bracket') window.BracketMap.stop(viewport);
      bracketCue = prevEff && scene === 'bracket' && eff.scene === scene && !cfg.reducedMotion &&
        !canvas.classList.contains('is-offline') ? eff.broadcast.bracketPlay : null;
    }
    const offline = canvas.classList.contains('is-offline');
    canvas.classList.remove('is-offline');
    const manual = prevEff && eff.broadcast.transitionSeq !== prevEff.broadcast.transitionSeq;
    const current = match(st);
    if (changed || previous?.tournament.currentMatchId !== current?.id ||
        (previous && match(previous)?.songSelection.preview?.startedAt !== current?.songSelection.preview?.startedAt)) selectedSongId = null;
    targetScene = scene;
    document.documentElement.dataset.theme = query.get('theme') || eff.event.theme || 'conflict';
    const type = eff.broadcast.transition;
    if (changed || briefingChapterChanged || manual || type === 'cut') {
      transition.abort();
      shutter.className = '';
      // Carry the two identities across these cuts instead of closing the shutter.
      if (changed && !pinnedScene && !cfg.reducedMotion && !offline && previous) {
        const enter = renderedScene === 'bracket' && scene === 'match-call';
        const leave = renderedScene === 'match-call' && scene === 'song-selection';
        if (enter || leave) {
          if (enter) window.BracketMap.stop(viewport);
          const call = (enter ? st : previous).broadcast.matchCall;
          const startedAt = enter ? call?.startedAt : st.broadcast.selectionEntryAt;
          const move = window.MatchCall.capture(viewport, call, enter);
          beginAudio(true);
          renderLatest();
          if (move && Number.isFinite(startedAt)) move(now() - startedAt);
          return;
        }
      }
      if (renderedScene && type !== 'cut' && !cfg.reducedMotion) {
        const beam = type === 'crystal-beam';
        const closeMs = beam ? 420 : 560;
        const openMs = beam ? 460 : 620;
        shutter.style.setProperty('--close-time', closeMs + 'ms');
        shutter.style.setProperty('--open-time', openMs + 'ms');
        const muteSfx = scene === 'rules-briefing' || renderedScene === 'rules-briefing';
        transition.trigger({
          // Allow the closed panels to paint before switching the underlying scene.
          closeMs: closeMs + 40, holdMs: beam ? 160 : 320, openMs,
          onCloseStart: () => {
            beginAudio();
            window.StudioMedia.warm?.(eff,scene);
            shutter.className = beam ? 'beam' : 'doors';
            if (!muteSfx && scene === eff.scene) window.StudioMedia.effect(beam ? 'item_click' : 'shutter_close');
          },
          onCovered: renderLatest,
          onOpenStart: () => {
            shutter.classList.add('open');
            beginAudio(true);
            syncAudio(muteSfx ? null : beam ? 'menu_in_short' : 'shutter_open');
            resultCue = null;
            revealResults();
          },
          onComplete: () => { shutter.className = ''; },
        });
        return;
      }
    }
    const newTrack = previous && isTrackResult(scene) && resultKey(previous, scene) !== resultKey(st, scene);
    if (changed || manual || (newTrack && !['CLOSING', 'COVERED'].includes(transition.getState()))) {
      beginAudio(Boolean(previous) || !isTrackResult(scene));
    }
    // A score/volume update mid-transition must never restart or supersede the cue.
    if (transition.getState() !== 'CLOSING') renderLatest();
  }

  viewport.addEventListener('click', (event) => {
    const card = event.target.closest('button[data-song-id]');
    if (card) {
      if (!cfg.reducedMotion && selectedSongId !== card.dataset.songId) window.StudioMedia.effect('item_click');
      selectedSongId = card.dataset.songId;
      paint();
    }
  });
  window.addEventListener('songpreview', () => {
    if (renderedScene === 'song-selection' || renderedScene === 'grand-final-announcement') paint();
  });
  window.addEventListener('pagehide', () => {
    clearTimeout(tiePageTimer);
    window.StandbyScene?.stop();
    window.SongVote?.stop?.(viewport);
    stopStandingsMotion();
    stopWaitingMotion();
    stopLobbyMotion();
    stopBriefingMotion();
    clearTimeout(countdownTimer);
    clearTimeout(rouletteTimer);
    clearTimeout(previewTimer);
    for (const timer of soundTimers) clearTimeout(timer);
    soundTimers.length = 0;
    transition.abort();
    shutter.className = '';
    closeStream();
    // A back/forward cache restore can receive the same revision. Treat it
    // as a fresh mount so stopped timers restart without replaying a shutter.
    currentState = renderedScene = targetScene = null;
    renderedHtml = '';
    bracketCue = resultCue = lastBriefingChapter = null;
    snapVote = true;
    clockCalibrated = false;
    viewport.replaceChildren();
  });
  window.addEventListener('pageshow', () => {
    reconnectStream();
  });

  // Embedded previews leave a free HTTP/1.1 connection for the operator's commands.
  if (query.get('preview') === '1' && window.parent !== window) {
    let inFlight = null;
    let requested = false;
    let stopped = false;
    function scheduleNext() {
      clearTimeout(previewTimer);
      if (stopped || document.hidden) return;
      const delay = requested ? 0
        : (canvas.classList.contains('is-offline') || pinnedScene === 'song-vote' || currentState?.scene === 'song-vote')
          ? 1000
          : 15000;
      previewTimer = setTimeout(refresh, delay);
    }
    async function refresh() {
      if (stopped || document.hidden) return;
      if (inFlight) { requested = true; return; }
      const request = new AbortController();
      inFlight = request;
      clearTimeout(previewTimer);
      try {
        const response = await fetch('/api/public-state', { signal: AbortSignal.any([request.signal, AbortSignal.timeout(4000)]) });
        if (!response.ok) throw new Error('State unavailable');
        const st = await response.json();
        if (inFlight !== request) return;
        if (canvas.classList.contains('is-offline')) snapVote = true;
        if (pinnedScene === 'song-vote' || st.scene === 'song-vote' || st.revision !== currentState?.revision || canvas.classList.contains('is-offline')) applyState(st);
      } catch {
        if (inFlight === request) canvas.classList.add('is-offline');
      } finally {
        if (inFlight === request) {
          inFlight = null;
          scheduleNext();
          requested = false;
        }
      }
    }
    closeStream = () => {
      stopped = true;
      inFlight?.abort();
      inFlight = null;
      requested = false;
      clearTimeout(previewTimer);
    };
    reconnectStream = () => {
      if (!stopped) return;
      stopped = false;
      refresh();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearTimeout(previewTimer);
      else refresh();
    });
    window.addEventListener('message', (event) => {
      if (event.source !== window.parent || event.origin !== location.origin) return;
      if (event.data === 'refresh-program') {
        refresh();
      } else if (event.data?.type === 'briefing-preview') {
        previewBriefingOverride = event.data;
        if (currentState) renderSnapshot(currentState, currentState);
        else refresh();
      } else if (event.data?.type === 'briefing-preview-exit') {
        previewBriefingOverride = null;
        if (currentState) renderSnapshot(currentState, currentState);
        refresh();
      }
    });
    refresh();
  } else {
    // The stream sends the complete snapshot immediately. Avoid racing it with a stale fetch.
    const WATCHDOG_MS = 40_000;
    let activeEs = null;
    let reconnectTimer = 0;
    let watchdogTimer = 0;
    let reconnectAttempt = 0;
    let pausedForPageHide = false;

    function clearStreamTimers() {
      clearTimeout(reconnectTimer);
      clearTimeout(watchdogTimer);
      reconnectTimer = 0;
      watchdogTimer = 0;
    }

    function teardownStream() {
      clearStreamTimers();
      if (activeEs) {
        activeEs.close?.();
        activeEs = null;
      }
    }

    function scheduleReconnect(delayMs) {
      if (pausedForPageHide) return;
      teardownStream();
      const delay = delayMs !== undefined
        ? delayMs
        : Math.min(10_000, 1000 * Math.pow(2, Math.min(reconnectAttempt++, 4)));
      reconnectTimer = setTimeout(connectStream, delay);
    }

    function resetWatchdog(es) {
      clearTimeout(watchdogTimer);
      watchdogTimer = setTimeout(() => {
        if (activeEs !== es || pausedForPageHide) return;
        snapVote = true;
        canvas.classList.add('is-offline');
        scheduleReconnect(0);
      }, WATCHDOG_MS);
      watchdogTimer?.unref?.();
    }

    function connectStream() {
      if (pausedForPageHide) return;
      teardownStream();
      const es = new EventSource('/api/events');
      activeEs = es;
      resetWatchdog(es);
      es.addEventListener('open', () => {
        if (activeEs !== es) return;
        reconnectAttempt = 0;
        resetWatchdog(es);
      });
      es.addEventListener('ping', (event) => {
        if (activeEs !== es) return;
        resetWatchdog(es);
        try {
          const data = JSON.parse(event.data);
          updateClockOffset(data?.serverNow);
        } catch { /* Ignore malformed heartbeat payload. */ }
      });
      es.addEventListener('state', (event) => {
        if (activeEs !== es) return;
        reconnectAttempt = 0;
        resetWatchdog(es);
        const next = JSON.parse(event.data);
        if (next.revision === currentState?.revision && renderedScene !== 'song-vote' &&
            !canvas.classList.contains('is-offline') && targetScene !== 'song-vote' && next.vote) return;
        applyState(next);
      });
      es.onerror = () => {
        if (activeEs !== es) return;
        snapVote = true;
        canvas.classList.add('is-offline');
        if (es.readyState === EventSource.CLOSED) scheduleReconnect();
      };
    }

    closeStream = () => {
      pausedForPageHide = true;
      teardownStream();
    };
    reconnectStream = () => {
      if (!pausedForPageHide) return;
      pausedForPageHide = false;
      reconnectAttempt = 0;
      connectStream();
    };
    window.addEventListener('online', () => {
      if (pausedForPageHide) return;
      if (!activeEs || activeEs.readyState === EventSource.CLOSED || canvas.classList.contains('is-offline')) {
        reconnectAttempt = 0;
        scheduleReconnect(0);
      }
    });
    connectStream();
  }

  window.ArcaeaOverlay = {
    getState: () => currentState,
    getRenderedScene: () => renderedScene,
  };
})();
