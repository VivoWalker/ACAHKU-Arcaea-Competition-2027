(function () {
  'use strict';

  const R = window.ArcaeaScoreRules;
  const M = window.ArcaeaMotion;
  const C = window.ArcaeaComponents;
  const esc = C.escapeHtml;

  const canvas = document.getElementById('canvas');
  const viewport = document.getElementById('sceneViewport');
  const countdownLayer = document.getElementById('countdownLayer');
  const shutterMount = document.getElementById('shutterMount');
  const bgEl = document.getElementById('sceneBg');
  shutterMount.innerHTML = C.renderShutterOverlay({ id: 'shutterMain' });
  const shutterEl = document.getElementById('shutterMain');
  const beamCtrl = M.mountCrystalBeamCanvas(document.getElementById('crystalBeamCanvas'));

  const qp = new URLSearchParams(window.location.search);
  const pinnedScene = qp.get('scene') || '';
  const pinnedTheme = qp.get('theme') || '';
  const queryCfg = M.applyEnvironmentFromQuery(canvas);

  let currentState = null;
  let renderedScene = null;
  let lastTransitionSeq = -1;
  let lastCountdownStartedAt = null;
  let lastRouletteStartedAt = null;
  let rouletteEpoch = 0;
  let rouletteTimer = null;
  let countdownTimer = null;
  let activeShutterFsm = null;
  let songSelectionPage = Number(qp.get('poolPage') || 0);
  let selectedSongIdOverride = null;

  const playerById = (st, id) => (id && (st?.qualifier?.players || []).find((p) => p.id === id)) || null;
  const songById = (st, id) => (id && (st?.library || []).find((s) => s.id === id)) || null;
  const activeMatchOf = (st) => {
    const matches = st?.tournament?.matches || [];
    return matches.find((m) => m.id === st?.tournament?.currentMatchId) || matches[0] || null;
  };
  const diffTag = (s) => s ? `${String(s.difficulty || 'FTR').toUpperCase()} ${s.level || '10'}${s.plus ? '+' : ''}` : 'FTR 10';
  const topBarFor = (st, status, pills) => C.renderTopBar({
    title: st?.event?.title || 'ACAHKU Arcaea Competition 2027',
    status,
    pills: pills || [
      { label: 'STAGE', value: String(st?.stage || 'QUAL').toUpperCase().slice(0, 8), tone: 'plum' },
      { label: 'THEME', value: String(document.documentElement.dataset.theme || 'conflict').toUpperCase(), tone: 'cyan' },
    ],
  });

  function resolveRouletteWindow(poolSongIds, winnerSongId, maxVisible = 8) {
    const pool = Array.isArray(poolSongIds) ? poolSongIds.filter(Boolean) : [];
    if (!pool.length) return { items: [], winnerIndex: -1 };
    const cap = Math.max(1, Number(maxVisible) || pool.length);
    if (pool.length <= cap) return { items: [...pool], winnerIndex: winnerSongId ? pool.indexOf(winnerSongId) : -1 };
    const idx = pool.indexOf(winnerSongId);
    if (idx === -1 || idx < cap) return { items: pool.slice(0, cap), winnerIndex: idx };
    return { items: pool.slice(idx - cap + 1, idx + 1), winnerIndex: cap - 1 };
  }

  const apertureSvg = (rects) => `
    <svg class="aperture-svg" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
      <defs><mask id="capture-mask">
        <rect x="0" y="0" width="1920" height="1080" fill="#ffffff"/>
        ${rects.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000000"/>`).join('')}
      </mask></defs>
      <rect x="0" y="0" width="1920" height="1080" fill="rgba(22, 17, 30, 0.84)" mask="url(#capture-mask)"/>
    </svg>`;

  const renderDrawCard = (s, subText, extraCls = '') => `
    <div class="draw-card diff-${esc(String(s.difficulty || 'FTR').toLowerCase())}${extraCls}" data-draw-id="${esc(s.id)}">
      <div class="draw-plate"></div>
      <div class="draw-jacket-wrap"><img src="${esc(s.art || '/assets/placeholders/jacket-conflict.svg')}" alt="${esc(s.title)}"></div>
      <div class="draw-corner">${esc(s.level || '10')}${s.plus ? '+' : ''}</div>
      <div class="draw-side-corner"></div>
      <div class="draw-info">
        <div class="c-diff">${esc(diffTag(s))} · ${esc(s.artist || '')}</div>
        <div class="c-title">${esc(s.title)}</div>
        <div class="c-bpm">${esc(subText)}</div>
      </div>
      <div class="flash"></div>
    </div>`;

  function renderStart(st) {
    const ev = st.event || {}, prizes = ev.prizes || [], m = activeMatchOf(st);
    const p1 = playerById(st, m?.players?.[0]), p2 = playerById(st, m?.players?.[1]);
    return `${topBarFor(st, 'BROADCAST STANDBY // ARCAEA 2027')}
      <div class="hero-stage">
        <section class="hero-card arc-glass-panel">
          <div class="hero-brand-row">
            <img class="hero-emblem" src="/assets/placeholders/emblem-arcaea-tourney.svg" alt="ACAHKU Arcaea Emblem">
            <div><div class="hero-eyebrow">${esc(ev.subtitle || 'The Animation and Comics Association, HKU')}</div><h1 class="hero-title">${esc(ev.title || 'ACAHKU Arcaea Competition 2027')}</h1></div>
          </div>
          <div class="hero-meta-grid">
            <div class="hero-meta-cell"><div class="hero-meta-lbl">Date &amp; Time</div><div class="hero-meta-val">${esc(ev.date || '2027-01-16')} · ${esc(ev.time || '13:00 - 19:30')}</div></div>
            <div class="hero-meta-cell"><div class="hero-meta-lbl">Rooms</div><div class="hero-meta-val">${esc(ev.venue || 'UG103 / UG104')}</div></div>
            <div class="hero-meta-cell"><div class="hero-meta-lbl">Qualifier Format</div><div class="hero-meta-val">${st.derived?.plan === 'plan-b' ? 'Plan B (&gt;20 · Group A &amp; B)' : 'Plan A (≤20 · Stage 1 + Revival)'}</div></div>
            <div class="hero-meta-cell"><div class="hero-meta-lbl">Next / Active Match</div><div class="hero-meta-val">${p1 && p2 ? `${esc(p1.name)} vs ${esc(p2.name)}` : 'LinkPlay 4-Player Groups'}</div></div>
          </div>
        </section>
        <aside class="rundown-panel arc-glass-panel">
          <div class="panel-heading">Tournament Rundown &amp; Prizes</div>
          <div class="rundown-row"><span>Qualifier Round 1 &amp; 2</span><span class="rundown-time">13:45 – 15:55</span></div>
          <div class="rundown-row"><span>Double Elimination (14 Matches)</span><span class="rundown-time">16:00 – 18:30</span></div>
          <div class="rundown-row"><span>Prize Ceremony &amp; Closing</span><span class="rundown-time">19:00 – 19:30</span></div>
          <div class="panel-heading" style="margin-top:8px;">Official Prizes</div>
          ${prizes.map((pr) => `<div class="rundown-row"><span>${esc(pr.place)} · ${esc(pr.label)}</span><span class="rundown-time">${esc(pr.prize)}</span></div>`).join('')}
        </aside>
      </div>`;
  }

  function renderIntermission(st) {
    const ev = st.event || {};
    return `${topBarFor(st, 'INTERMISSION // SPECTATOR ROOM UG104')}
      <div class="intermission-stage"><section class="intermission-card arc-glass-panel">
        <div class="hero-eyebrow">${esc(ev.title || 'ACAHKU Arcaea Competition 2027')}</div>
        <h1>INTERMISSION</h1>
        <div class="intermission-note">${esc(st.broadcast?.intermissionNote || 'Matches will resume shortly.')}</div>
        <div class="prize-strip">${(ev.prizes || []).map((pr) => `<div class="prize-chip"><div class="place">${esc(pr.place)} · ${esc(pr.label)}</div><div class="item">${esc(pr.prize)}</div></div>`).join('')}</div>
      </section></div>`;
  }

  const renderProcessing = (st, label) => `${topBarFor(st, label)}
    <div class="processing-stage"><section class="processing-card arc-glass-panel">
      <div class="spinner-diamond spin-loop"></div>
      <div class="processing-title">${esc(label)}</div>
      <div class="processing-sub">${esc(st.broadcast?.processingMessage || 'Verifying LinkPlay Results...')}</div>
      <div class="cd-strip" style="margin-top:12px;"></div>
    </section></div>`;

  const renderTrailer = (st) => `${topBarFor(st, 'ARCAEA PROMO TRAILER')}
    <div class="processing-stage"><section class="processing-card arc-glass-panel" style="width:1280px;height:720px;justify-content:center;">
      <img src="/assets/placeholders/emblem-arcaea-tourney.svg" width="140" height="140" alt="Arcaea">
      <div class="processing-title">${esc(st.event?.title || 'ACAHKU Arcaea Competition 2027')}</div>
      <div class="processing-sub">Broadcast Trailer &amp; Stage Presentation</div>
    </section></div>`;

  function renderQualifierWaiting(st) {
    const q = st.qualifier || {}, round = st.derived?.activeRound || q.activeRound || 'stage1';
    const groups = st.derived?.linkPlayGroups || [], group = groups[q.currentGroupIndex || 0] || groups[0] || { label: 'Group 1', players: [] };
    const rankRows = st.derived?.qualifierRankings?.[round]?.rows || [];
    const songs = ((round === 'revival' || round === 'groupB') ? (q.stage2Songs || []) : (q.stage1Songs || [])).map((id) => songById(st, id)).filter(Boolean);
    return `${topBarFor(st, `QUALIFIER LOBBY // ${round.toUpperCase()}`, [{ label: 'FORMAT', value: st.derived?.plan === 'plan-b' ? 'PLAN B (>20)' : 'PLAN A (≤20)', tone: 'plum' }, { label: 'GROUP', value: group.label.toUpperCase(), tone: 'cyan' }])}
      <div class="qwait-stage">
        <section class="qwait-panel arc-glass-panel">
          <div class="panel-heading">Up Next — LinkPlay ${esc(group.label)} (${group.players.length} Players)</div>
          <div class="qwait-group-grid">${group.players.map((p) => `<div class="qwait-player-card"><img src="${esc(p.portrait || '/assets/placeholders/partner-light.svg')}" alt="${esc(p.name)}"><div><div style="font-family:var(--arc-font-display);font-size:13px;color:#ffd97d;">NO. #${esc(p.checkInNo)} · PTT ${Number(p.ptt || 12).toFixed(2)}</div><div style="font-family:var(--arc-font-score);font-size:26px;font-weight:700;color:#fff;">${esc(p.name)}</div></div></div>`).join('') || '<div style="color:#c4b7d2;">No players assigned to this group yet.</div>'}</div>
          <div class="panel-heading" style="margin-top:8px;">3 Designated Songs (Zero Carryover Between Rounds)</div>
          <div class="qwait-song-strip">${songs.map((s, idx) => `<div class="qwait-song-mini"><img src="${esc(s.art || '/assets/placeholders/jacket-conflict.svg')}" alt="${esc(s.title)}"><div><div style="font-family:var(--arc-font-display);font-size:12px;color:#9de8ff;">TRACK ${idx + 1} · ${esc(diffTag(s))}</div><div style="font-size:16px;font-weight:600;color:#fff;">${esc(s.title)}</div></div></div>`).join('')}</div>
        </section>
        <section class="qwait-panel arc-glass-panel">
          <div class="panel-heading">Live Standings — ${esc(round.toUpperCase())} (Top 4 Advance)</div>
          <div class="qwait-standings-table">${rankRows.slice(0, 10).map((r, i) => `<div class="qwait-row${r.advances ? ' advances' : ''}${i === 3 ? ' cutline-after' : ''}"><span style="font-family:var(--arc-font-score);font-weight:700;color:#ffd97d;">#${r.rank}</span><span style="font-weight:600;color:#fff;">${esc(r.name)}${r.dq ? ' (DQ)' : ''}</span><span style="font-family:var(--arc-font-display);font-size:15px;color:#c4b7d2;">${r.songsPlayed}/3 SONGS</span><span class="arc-score-num" style="font-size:24px;font-weight:700;text-align:right;">${R.formatScore(r.total)}</span><span style="text-align:right;font-family:var(--arc-font-display);font-size:14px;color:${r.advances ? '#7ee3ff' : '#9b8eae'};">${r.advances ? 'ADVANCES' : (r.dq ? 'DQ' : 'ACTIVE')}</span></div>`).join('') || '<div style="color:#c4b7d2;">No qualifier players registered yet.</div>'}</div>
        </section>
      </div>`;
  }

  function renderQualifierMatch(st) {
    const q = st.qualifier || {}, round = st.derived?.activeRound || q.activeRound || 'stage1';
    const groups = st.derived?.linkPlayGroups || [], group = groups[q.currentGroupIndex || 0] || groups[0] || { label: 'Group 1', players: [] };
    const slot = Math.max(0, Math.min(2, q.currentSongSlot || 0));
    const song = songById(st, ((round === 'revival' || round === 'groupB') ? q.stage2Songs : q.stage1Songs)?.[slot]) || {};
    const showFrames = st.broadcast?.showCaptureFrames !== false;
    const slots = [0, 1, 2, 3].map((idx) => {
      const p = group.players[idx];
      const sc = p ? (st.broadcast?.liveScores?.[p.id] ?? p.scores?.[round]?.[slot] ?? (p.scores?.[round] || []).reduce((a, b) => a + (b || 0), 0)) : 0;
      return `<div class="qslot-bar slot-${idx}"><div class="qslot-left"><span class="qslot-no">${p ? `#${esc(p.checkInNo)}` : `SLOT ${idx + 1}`}</span><span class="qslot-name">${esc(p ? p.name : 'OPEN SLOT')}</span></div><div class="qslot-score arc-score-num">${p ? R.formatScore(sc) : "00'000'000"}</div></div>${showFrames ? `<div class="qslot-frame slot-${idx}"></div>` : ''}`;
    }).join('');
    return `${apertureSvg([[220, 138, 672, 378], [1028, 138, 672, 378], [220, 596, 672, 378], [1028, 596, 672, 378]])}
      ${topBarFor(st, `QUALIFIER LINKPLAY // ${group.label.toUpperCase()}`, [{ label: 'ROUND', value: round.toUpperCase(), tone: 'plum' }, { label: 'TRACK', value: `${slot + 1} / 3`, tone: 'cyan' }])}
      <div class="qmatch-hud">${slots}
        <div class="qmatch-bottom-strip">
          <div style="font-family:var(--arc-font-display);font-size:17px;color:#9de8ff;font-weight:600;">${esc(round.toUpperCase())} · ${esc(group.label.toUpperCase())} · TRACK ${slot + 1}/3</div>
          <div style="font-family:var(--arc-font-score);font-size:28px;font-weight:700;color:#fff;">${esc(song.title || 'Designated Chart')}</div>
          <div style="font-family:var(--arc-font-display);font-size:16px;color:#e2a4e8;font-weight:600;">${esc(diffTag(song))} · ${song.totalNotes || 1000} NOTES</div>
        </div>
      </div>`;
  }

  function renderDoubleEliminationWaiting(st) {
    const m = activeMatchOf(st) || {}, p1 = playerById(st, m.players?.[0]), p2 = playerById(st, m.players?.[1]);
    const ev = st.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0 };
    const sideDlg = (i, pl, partner, portrait, total, note) => C.renderSideDialog({
      tag: `SEED #${m.seeds?.[i] || '?'} // PLAYER ${i + 1}`, name: pl?.name || 'TBD', uid: pl?.uid || '000 000 000', ptt: pl?.ptt || 12.5,
      partnerName: pl?.partner || partner, portrait: pl?.portrait || portrait,
      stats: [{ label: 'QUALIFIER SEED', value: `#${m.seeds?.[i] || '—'}` }, { label: 'MATCH TOTAL', value: R.formatScore(total) }], note,
    });
    const rows = [0, 1, 2].map((slot) => {
      const song = songById(st, m.songs?.[slot]), hidden = slot === 2 && m.songSelection?.hostRevealed !== true;
      const src = m.isGrandFinal ? (slot < 2 ? `AUDIENCE PICK ${slot + 1}` : 'HOST 3RD TRACK') : (slot === 0 ? 'P1 PICK' : (slot === 1 ? 'P2 PICK' : 'HOST 3RD TRACK'));
      return `<div class="de-wait-song"><div><div style="font-family:var(--arc-font-display);font-size:13px;color:#9de8ff;">TRACK ${slot + 1} · ${src}</div><div style="font-family:var(--arc-font-score);font-size:24px;font-weight:700;color:#fff;">${hidden ? 'HOST SECRET TRACK (HIDDEN)' : esc(song?.title || 'PENDING SELECTION')}</div></div><div style="font-family:var(--arc-font-display);font-size:15px;color:#e2a4e8;">${hidden ? 'SECRET' : (song ? esc(diffTag(song)) : '—')}</div></div>`;
    }).join('');
    return `${topBarFor(st, String(m.title || 'MATCH LOBBY').toUpperCase())}
      <div class="de-wait-stage">
        ${sideDlg(0, p1, 'Hikari', '/assets/placeholders/partner-light.svg', ev.p1Total, `${esc(m.title || 'Double Elimination Match')} · 3-Song Cumulative Score`)}
        <section class="de-wait-center arc-glass-panel"><div class="hero-eyebrow">${esc(m.roundLabel || 'DOUBLE ELIMINATION')}</div><div style="font-family:var(--arc-font-score);font-size:48px;font-weight:700;color:#fff;">${esc(p1?.name || 'TBD')} <span style="color:#ffd97d;">VS</span> ${esc(p2?.name || 'TBD')}</div>${rows}</section>
        ${sideDlg(1, p2, 'Tairitsu', '/assets/placeholders/partner-conflict.svg', ev.p2Total, m.isGrandFinal ? 'Grand Finals · Audience 2 Picks + Host Secret Track' : '1v1 Ban/Pick + Host Secret 3rd Track').replace('<div class="drawer-wrap">', '<div class="drawer-wrap right-side">')}
      </div>`;
  }

  function renderSongSelection(st) {
    const r = st.broadcast?.roulette || {};
    if (r.active) {
      const win = resolveRouletteWindow(r.poolSongIds || [], r.winnerSongId, 8);
      const cards = win.items.map((sid, idx) => renderDrawCard(songById(st, sid) || { id: sid, title: sid, difficulty: 'FTR', level: '10', artist: '' }, `POOL SLOT #0${idx + 1} · BPM ${songById(st, sid)?.bpm || '170'}`)).join('');
      return `${topBarFor(st, 'SONG DRAW ROULETTE')}<div class="draw-stage"><div class="draw-header">${esc(r.label || 'RANDOM SONG POOL SELECTION')}</div><div class="pool-grid${win.items.length > 6 ? ' pool-8' : ''}" id="poolGrid">${cards}</div></div>`;
    }
    const m = activeMatchOf(st) || {}, sel = m.songSelection || {};
    const drawnIds = sel.drawnPool?.length ? sel.drawnPool : (st.library || []).filter((s) => s.pool === (m.isGrandFinal ? 'gf-pool' : 'de-pool')).slice(0, 8).map((s) => s.id);
    const totalPages = Math.max(1, Math.ceil(drawnIds.length / 4)), pageIdx = Math.max(0, Math.min(totalPages - 1, songSelectionPage)), pageIds = drawnIds.slice(pageIdx * 4, pageIdx * 4 + 4);
    const activeSong = songById(st, selectedSongIdOverride) || songById(st, sel.p1Pick || sel.audiencePick1 || pageIds[0]) || songById(st, drawnIds[0]) || (st.library || [])[0] || {};
    const [p1, p2] = [playerById(st, m.players?.[0]), playerById(st, m.players?.[1])];
    const diffBarHtml = C.renderDifficultySelector({
      active: String(activeSong.difficulty || 'FTR').toLowerCase(), hasByd: activeSong.difficulty === 'BYD' || activeSong.difficulty === 'ETR', hasEtr: activeSong.difficulty === 'ETR',
      levels: { pst: '6', prs: '9', ftr: activeSong.difficulty === 'FTR' ? `${activeSong.level}${activeSong.plus ? '+' : ''}` : '10+', byd: activeSong.difficulty === 'BYD' ? `${activeSong.level}${activeSong.plus ? '+' : ''}` : '11+', etr: activeSong.difficulty === 'ETR' ? `${activeSong.level}${activeSong.plus ? '+' : ''}` : undefined },
      highScore: 10000000 + (activeSong.totalNotes || 1200),
    });
    const cellsHtml = pageIds.map((sid) => {
      const s = songById(st, sid); if (!s) return '';
      const isBan = sel.p1Ban === s.id || sel.p2Ban === s.id, isPick = sel.p1Pick === s.id || sel.p2Pick === s.id || sel.audiencePick1 === s.id || sel.audiencePick2 === s.id;
      const [bpText, bpClass] = sel.p1Ban === s.id ? ['BAN P1', 'bp-ban'] : sel.p2Ban === s.id ? ['BAN P2', 'bp-ban'] : sel.p1Pick === s.id ? ['PICK P1', 'bp-pick'] : sel.p2Pick === s.id ? ['PICK P2', 'pick-p2'] : (sel.audiencePick1 === s.id || sel.audiencePick2 === s.id) ? ['AUDIENCE', 'bp-pick'] : ['IN POOL', 'bp-pool'];
      return C.renderSongCell({
        id: s.id, title: s.title, diff: String(s.difficulty || 'FTR').toLowerCase(), lvl: s.level, plus: s.plus, score: 10000000 + (s.totalNotes || 1000),
        selected: s.id === activeSong.id, banned: isBan, lockLabel: sel.p1Ban === s.id ? 'BANNED BY P1' : 'BANNED BY P2',
        clear: isPick ? 'clr-pure' : 'clr-full', bpText, bpClass, jacket: s.art || '/assets/placeholders/jacket-conflict.svg',
      }, { assetBase: '/assets/arcaea' });
    }).join('\n');
    const hostLbl = sel.hostRevealed && sel.hostPick ? `Host 3rd Track: ${esc(songById(st, sel.hostPick)?.title || sel.hostPick)}` : (m.hostPickStatus === 'designated-hidden' ? 'Host 3rd Track: SECRET (DESIGNATED)' : 'Host 3rd Track: PENDING');
    return `${topBarFor(st, `${esc(m.title || 'BAN / PICK')} // 8-SONG POOL`, [{ label: 'POOL', value: `${drawnIds.length} SONGS`, tone: 'magenta' }, { label: 'PAGE', value: `${pageIdx + 1} / ${totalPages}`, tone: 'cyan' }])}
      <div class="song-stage">${diffBarHtml}
        <div class="pack-header-card"><div class="pack-cap">ACAHKU TOURNAMENT POOL</div><div class="pack-name">${esc(m.isGrandFinal ? 'GRAND FINALS' : 'DOUBLE ELIM')}</div><div class="pack-stat-f">${drawnIds.length}</div><div class="pack-stat-c">3</div></div>
        <div class="song-meta-col"><h1 class="song-title-lg">${esc(activeSong.title || 'Select Track')}</h1><div class="song-artist">${esc(activeSong.artist || '')}</div><div class="song-bpm">BPM: ${esc(activeSong.bpm || '170')} · ${activeSong.totalNotes || 1000} NOTES · CC ${Number(activeSong.constant || 10).toFixed(1)}</div>
          <div class="selection-status-box"><div><strong>${esc(p1?.name || 'P1')}</strong> vs <strong>${esc(p2?.name || 'P2')}</strong></div><div>P1 Ban: ${esc(songById(st, sel.p1Ban)?.title || '—')}</div><div>P2 Ban: ${esc(songById(st, sel.p2Ban)?.title || '—')}</div><div>Pick 1: ${esc(songById(st, m.isGrandFinal ? sel.audiencePick1 : sel.p1Pick)?.title || '—')}</div><div>Pick 2: ${esc(songById(st, m.isGrandFinal ? sel.audiencePick2 : sel.p2Pick)?.title || '—')}</div><div style="color:#ffd97d;">${hostLbl}</div></div>
        </div>
        <div class="jacket-stage"><div class="jacket-aura"></div><div class="jacket-back"></div><div class="jacket-card"><img src="${esc(activeSong.art || '/assets/placeholders/jacket-conflict.svg')}" alt="${esc(activeSong.title || '')}"></div></div>
        <div class="cell-list" id="cellList">${cellsHtml}</div>
        ${totalPages > 1 ? `<div class="pool-page-banner"><span>DRAWN POOL PAGE ${pageIdx + 1} / ${totalPages} (1:1 CELL SCALE)</span><button type="button" class="pool-page-btn" id="btnNextPoolPage">NEXT 4 TRACKS →</button></div>` : ''}
      </div>`;
  }

  function renderDoubleEliminationMatch(st) {
    const m = activeMatchOf(st) || {};
    const p1 = playerById(st, m.players?.[0]) || { id: 'p1', name: 'Player 1', ptt: 12.5 };
    const p2 = playerById(st, m.players?.[1]) || { id: 'p2', name: 'Player 2', ptt: 12.5 };
    const slot = Math.max(0, Math.min(2, st.tournament?.currentSongSlot || 0));
    const song = songById(st, m.songs?.[slot]), hidden = slot === 2 && m.songSelection?.hostRevealed !== true;
    const ev = st.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0 };
    const sc1 = st.broadcast?.liveScores?.[p1.id] ?? ev.p1Total ?? 0, sc2 = st.broadcast?.liveScores?.[p2.id] ?? ev.p2Total ?? 0;
    const srcLbl = m.isGrandFinal ? (slot < 2 ? `AUDIENCE PICK ${slot + 1}` : 'HOST 3RD TRACK') : (slot === 0 ? 'PICK P1' : (slot === 1 ? 'PICK P2' : 'HOST 3RD TRACK'));
    return `${apertureSvg([[64, 210, 872, 491], [984, 210, 872, 491], [64, 738, 256, 144], [1600, 738, 256, 144]])}
      ${st.broadcast?.showCaptureFrames !== false ? '<div class="aperture-frame frame-main-p1"></div><div class="aperture-frame frame-main-p2"></div><div class="aperture-frame frame-cam-p1"></div><div class="aperture-frame frame-cam-p2"></div>' : ''}
      ${topBarFor(st, `LIVE MATCH — ${String(m.title || '').toUpperCase()}`, [{ label: 'TRACK', value: `${slot + 1} OF 3`, tone: 'cyan' }])}
      <div class="sb-header">
        ${C.renderPlayerScoreBar({ side: 'p1', name: p1.name, ptt: p1.ptt || 12.5, score: sc1, leading: sc1 >= sc2, portrait: p1.portrait || '/assets/placeholders/partner-light.svg', subtitle: `SEED #${m.seeds?.[0] || '?'} // ${p1.partner || 'LIGHT'}` })}
        <div class="vs-center-box"><div class="vs-ind-l"></div><div class="vs-ind-r"></div><div class="vs-sets-big">TRK ${slot + 1}/3</div><div class="vs-diff-chip">${esc(R.formatScoreDiff(sc1 - sc2))}</div></div>
        ${C.renderPlayerScoreBar({ side: 'p2', name: p2.name, ptt: p2.ptt || 12.5, score: sc2, leading: sc2 > sc1, portrait: p2.portrait || '/assets/placeholders/partner-conflict.svg', subtitle: `SEED #${m.seeds?.[1] || '?'} // ${p2.partner || 'CONFLICT'}` })}
      </div>
      <div class="lower-song-pill">
        <div class="jacket-mini"><img src="${esc(hidden ? '/assets/placeholders/jacket-beyond.svg' : (song?.art || '/assets/placeholders/jacket-conflict.svg'))}" alt="Track"><div class="corner-mini diff-${hidden ? 'byd' : esc(String(song?.difficulty || 'ftr').toLowerCase())}">${hidden ? '?' : `${esc(song?.level || '11')}${song?.plus ? '+' : ''}`}</div></div>
        <div><div class="meta-title">${hidden ? 'HOST SECRET TRACK' : esc(song?.title || 'Pending Track')}</div><div class="meta-diff">${hidden ? 'SECRET // REVEAL ON STAGE' : `${esc(diffTag(song))} // ${esc(song?.artist || '')} // BPM ${esc(song?.bpm || '170')} // ${srcLbl}`}</div></div>
      </div>`;
  }

  function renderSongResult(st) {
    const m = activeMatchOf(st) || {}, p1 = playerById(st, m.players?.[0]) || { name: 'Player 1', ptt: 12.5 }, p2 = playerById(st, m.players?.[1]) || { name: 'Player 2', ptt: 12.5 };
    const slot = Math.max(0, Math.min(2, st.tournament?.currentSongSlot || 0)), song = songById(st, m.songs?.[slot]) || { title: 'Track', difficulty: 'FTR', level: '11', totalNotes: 1200 };
    const [s1, s2] = [m.scores?.[0]?.[slot] ?? 0, m.scores?.[1]?.[slot] ?? 0], [j1, j2] = [m.judgements?.[0]?.[slot] || {}, m.judgements?.[1]?.[slot] || {}];
    const card = (pl, sc, other, j, art) => C.renderResultCard({ name: pl.name, ptt: pl.ptt || 12.5, score: sc, prevScore: 0, delta: sc - other, winner: sc > other || (sc === other && sc > 0 && pl === p1), pillText: sc > other ? 'TRACK WIN' : (sc === other ? 'TIED' : R.formatScoreDiff(sc - other)), portrait: pl.portrait || art, judgements: j, gaugeFailed: j.gaugeFailed, hardMode: j.hardMode, easyMode: j.easyMode });
    return `${topBarFor(st, `TRACK ${slot + 1} RESULT // ${String(m.title || '').toUpperCase()}`)}
      <div class="res-stage">
        <div class="res-song-banner">
          <div class="res-banner-left"><div class="res-jacket-wrap"><img src="${esc(song.art || '/assets/placeholders/jacket-conflict.svg')}" alt="${esc(song.title)}"></div>
            <div class="res-maxrecall-plate diff-${String(song.difficulty || 'FTR').toLowerCase()}"><div class="mr-lvl">${esc(song.level)}${song.plus ? '+' : ''}</div><div class="mr-diff">${esc(song.difficulty)}</div><div class="mr-val">NOTES ${esc(song.totalNotes)}</div></div>
          </div>
          <div class="res-song-center"><div class="res-song-title">${esc(song.title)}</div><div class="res-song-sub">${esc(song.artist || '')} · TRACK ${slot + 1} OF 3</div></div>
        </div>
        <div class="res-grid">${card(p1, s1, s2, j1, '/assets/placeholders/partner-light.svg')}${card(p2, s2, s1, j2, '/assets/placeholders/partner-conflict.svg')}</div>
      </div>`;
  }

  function renderMatchResult(st) {
    const m = activeMatchOf(st) || {}, p1 = playerById(st, m.players?.[0]) || { name: 'Player 1', ptt: 12.5 }, p2 = playerById(st, m.players?.[1]) || { name: 'Player 2', ptt: 12.5 };
    const ev = st.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0, winner: null, tiebreakRequired: false };
    const sumJ = (idx) => (m.judgements?.[idx] || []).reduce((a, j) => (!j ? a : { pure: a.pure + (j.pure || 0), shinyPure: a.shinyPure + (j.shinyPure || 0), far: a.far + (j.far || 0), lost: a.lost + (j.lost || 0) }), { pure: 0, shinyPure: 0, far: 0, lost: 0 });
    const head = ev.tiebreakRequired ? 'TIED AFTER 3 SONGS — TIEBREAKER REQUIRED' : (ev.winner === 'p1' ? `MATCH WINNER: ${p1.name}` : (ev.winner === 'p2' ? `MATCH WINNER: ${p2.name}` : `${m.title || 'MATCH'} RESULT`));
    const card = (pl, sc, other, won, j, art) => C.renderResultCard({ name: pl.name, ptt: pl.ptt || 12.5, score: sc, prevScore: other, delta: sc - other, winner: won, pillText: won ? 'ADVANCES' : (ev.tiebreakRequired ? 'TIED' : 'DROPS / OUT'), portrait: pl.portrait || art, judgements: j });
    return `${topBarFor(st, `MATCH RESULT // ${String(m.title || '').toUpperCase()}`)}
      <div class="res-stage">
        <div class="match-winner-banner"><h2>${esc(head)}</h2><p>${esc(m.roundLabel || '')} · 3-SONG CUMULATIVE TOTAL (${R.formatScoreDiff(ev.p1Total - ev.p2Total)})</p></div>
        <div class="res-grid">${card(p1, ev.p1Total, ev.p2Total, ev.winner === 'p1', sumJ(0), '/assets/placeholders/partner-light.svg')}${card(p2, ev.p2Total, ev.p1Total, ev.winner === 'p2', sumJ(1), '/assets/placeholders/partner-conflict.svg')}</div>
      </div>`;
  }

  function renderTiebreakAnnouncement(st, isQ) {
    const m = activeMatchOf(st) || {}, q = st.qualifier || {}, tb = isQ ? (q.tiebreaks || []).slice(-1)[0] : (m.tiebreaks || []).slice(-1)[0];
    const song = songById(st, tb?.songId) || (st.library || []).find((s) => s.pool === 'tiebreak') || (st.library || [])[0];
    const head = isQ ? `QUALIFIER TIEBREAKER // ${(tb?.round || q.activeRound || 'STAGE1').toUpperCase()}` : `MATCH TIEBREAKER // ${String(m.title || '').toUpperCase()}`;
    const cands = (st.library || []).filter((s) => s.pool === 'tiebreak' || s.id === song?.id);
    const win = resolveRouletteWindow(cands.map((s) => s.id), song?.id, 8);
    return `${topBarFor(st, head)}<div class="draw-stage"><div class="draw-header">${esc(head)} — RANDOM ARCAEA TRACK</div><div class="pool-grid${win.items.length > 6 ? ' pool-8' : ''}">${win.items.map((sid) => {
      const s = songById(st, sid); if (!s) return '';
      const isWin = song && s.id === song.id;
      return renderDrawCard(s, isWin ? 'SELECTED TIEBREAKER' : 'TIEBREAK POOL', isWin ? ' winner' : '');
    }).join('')}</div></div>`;
  }

  function renderBracketNode(st, match) {
    if (!match) return '';
    const p1 = playerById(st, match.players?.[0]), p2 = playerById(st, match.players?.[1]);
    const ev = st.derived?.matchEvaluations?.[match.id] || { p1Total: 0, p2Total: 0 };
    return `<div class="bnode${st.tournament?.currentMatchId === match.id ? ' is-active' : ''}">
      <div class="bnode-head"><span>${esc(match.id)}</span><span>${esc(match.status.toUpperCase())}</span></div>
      ${[[0, p1, 'p1', ev.p1Total], [1, p2, 'p2', ev.p2Total]].map(([i, p, k, tot]) => `<div class="bnode-player${match.winner === k ? ' is-winner' : ''}"><span>${match.seeds?.[i] ? `#${match.seeds[i]} ` : ''}${esc(p?.name || 'TBD')}</span><span class="arc-score-num">${tot ? R.formatScore(tot) : '—'}</span></div>`).join('')}
    </div>`;
  }

  function renderBracket(st) {
    const byId = new Map((st.tournament?.matches || []).map((m) => [m.id, m]));
    const col = (ids) => `<div class="bracket-col">${ids.map((id) => renderBracketNode(st, byId.get(id))).join('')}</div>`;
    return `${topBarFor(st, 'DOUBLE ELIMINATION BRACKET (14 MATCHES · DYNAMIC RE-SEEDING)')}
      <div class="bracket-stage">
        <div class="bracket-columns">
          <section class="bracket-section arc-glass-panel"><div class="bracket-section-title">Winners' Bracket (Highest Seed vs Lowest Seed Every Round)</div><div class="bracket-row-grid">${col(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4'])}${col(['W-R2-M1', 'W-R2-M2'])}${col(['W-F'])}</div></section>
          <section class="bracket-section arc-glass-panel"><div class="bracket-section-title">Losers' Bracket (Single Elimination Drop-Down · Re-Seeded)</div><div class="bracket-row-grid losers-grid">${col(['L-R1-M1', 'L-R1-M2'])}${col(['L-R2-M1', 'L-R2-M2'])}${col(['L-R3'])}${col(['L-F'])}</div></section>
        </div>
        <aside class="bracket-gf-col"><div class="gf-spotlight arc-glass-panel">
          <div class="bracket-section-title" style="color:#ffd97d;">R6 · Grand Finals</div>${renderBracketNode(st, byId.get('GF'))}
          <div style="font-size:14px;color:#d6cceb;line-height:1.5;">8-song pool · 2 Audience Picks + 1 Host Secret Track. Higher summed score across 3 tracks wins Champion.</div>
          <div class="bracket-section-title" style="margin-top:8px;">Confirmed Placements</div>
          ${(st.derived?.finalStandings || []).map((row) => `<div class="rundown-row" style="font-size:15px;"><span>${esc(row.place)}</span><span>${esc(playerById(st, row.playerId)?.name || 'TBD')}</span></div>`).join('') || '<div style="font-size:14px;color:#9b8eae;">Bracket in progress</div>'}
        </div></aside>
      </div>`;
  }

  function renderGrandFinalAnnouncement(st) {
    const gf = (st.tournament?.matches || []).find((m) => m.id === 'GF') || {}, sel = gf.songSelection || {};
    const poolIds = sel.drawnPool?.length ? sel.drawnPool : (st.library || []).filter((s) => s.pool === 'gf-pool').slice(0, 8).map((s) => s.id);
    return `${topBarFor(st, 'GRAND FINALS // 8-SONG POOL & AUDIENCE PICKS', [{ label: 'STAGE', value: 'GRAND FINAL', tone: 'magenta' }])}
      <div class="gf-stage"><section class="arc-glass-panel" style="padding:32px 38px;border-top:3px solid #e95757;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div><div class="hero-eyebrow" style="color:#ff8e9e;">R6 GRAND FINALS · 2 AUDIENCE PICKS + 1 HOST SECRET TRACK</div><h1 style="font-family:var(--arc-font-score);font-size:52px;margin:4px 0 0;color:#fff;">GRAND FINAL SONG POOL</h1></div>
          <div style="font-family:var(--arc-font-display);font-size:18px;color:#ffd97d;">HOST 3RD TRACK: ${sel.hostRevealed && sel.hostPick ? esc(songById(st, sel.hostPick)?.title || '') : 'HIDDEN UNTIL REVEAL'}</div>
        </div>
        <div class="gf-pool-grid">${poolIds.map((sid) => {
          const s = songById(st, sid); if (!s) return '';
          const tag = sel.audiencePick1 === s.id ? 'AUDIENCE PICK 1' : (sel.audiencePick2 === s.id ? 'AUDIENCE PICK 2' : 'IN POOL');
          return `<div class="gf-track-tile${tag !== 'IN POOL' ? ' is-picked' : ''}"><img src="${esc(s.art || '/assets/placeholders/jacket-beyond.svg')}" alt="${esc(s.title)}"><div style="font-family:var(--arc-font-display);font-size:13px;color:${tag !== 'IN POOL' ? '#7ee3ff' : '#d8cceb'};">${tag} · ${esc(diffTag(s))}</div><div style="font-family:var(--arc-font-score);font-size:24px;font-weight:700;color:#fff;">${esc(s.title)}</div></div>`;
        }).join('')}</div>
      </section></div>`;
  }

  function renderGrandFinalTotals(st) {
    const gf = (st.tournament?.matches || []).find((m) => m.id === 'GF') || activeMatchOf(st) || {};
    const p1 = playerById(st, gf.players?.[0]) || { name: 'Winners Champion' }, p2 = playerById(st, gf.players?.[1]) || { name: 'Losers Champion' };
    const ev = st.derived?.matchEvaluations?.[gf.id] || { p1Total: 0, p2Total: 0 };
    const box = (name, sc, other, border) => `<div class="arc-glass-panel" style="padding:36px;border-top:4px solid ${border};text-align:center;"><div style="font-family:var(--arc-font-score);font-size:44px;font-weight:700;color:#fff;margin-bottom:20px;">${esc(name)}</div><div class="score-section-box" style="margin:0 auto;"><div class="big-score arc-score-num">${R.formatScore(sc)}</div><div class="hs-prev">${R.formatScore(other)}</div><div class="hs-delta">${esc(R.formatScoreDiff(sc - other))}</div><div class="grade-sprite grade-wide grade-explus"></div></div></div>`;
    return `${topBarFor(st, 'GRAND FINALS // CUMULATIVE TOTALS')}<div class="gf-totals-stage">${box(p1.name, ev.p1Total, ev.p2Total, '#7ee3ff')}${box(p2.name, ev.p2Total, ev.p1Total, '#c86dd7')}</div>`;
  }

  function renderGrandFinalVideo(st) {
    const gf = (st.tournament?.matches || []).find((m) => m.id === 'GF') || activeMatchOf(st) || {}, sel = gf.songSelection || {};
    const hostSong = sel.hostRevealed && sel.hostPick ? songById(st, sel.hostPick) : null;
    return `${topBarFor(st, 'GRAND FINALS // HOST DECIDER TRACK REVEAL')}
      <div class="processing-stage"><section class="processing-card arc-glass-panel" style="width:940px;border-top-color:#e95757;">
        <div class="hero-eyebrow" style="color:#ff8e9e;">FINAL DECIDER TRACK</div>
        <div class="processing-title" style="font-size:62px;">${hostSong ? esc(hostSong.title) : 'SECRET HOST TRACK'}</div>
        <div class="processing-sub">${hostSong ? `${esc(hostSong.artist)} · ${esc(diffTag(hostSong))} · ${hostSong.totalNotes} NOTES` : 'Awaiting MC &amp; Director On-Stage Reveal'}</div>
      </section></div>`;
  }

  function renderFinalStandings(st) {
    const standings = st.derived?.finalStandings || [], top8 = st.qualifier?.seededTop8 || [], prizes = st.event?.prizes || [];
    return `${topBarFor(st, 'FINAL STANDINGS & PRIZE CEREMONY')}
      <div class="podium-stage">
        <div class="podium-cards">${[0, 1, 2].map((idx) => {
          const p = standings[idx] ? playerById(st, standings[idx].playerId) : null, pr = prizes[idx] || { label: '', prize: '' };
          return `<div class="podium-card place-${idx + 1}"><div class="podium-rank">#${idx + 1}</div><img src="${esc(p?.portrait || '/assets/placeholders/partner-light.svg')}" alt=""><div><div style="font-family:var(--arc-font-display);font-size:15px;color:#7ee3ff;letter-spacing:0.1em;">${esc(pr.label)}</div><div style="font-family:var(--arc-font-score);font-size:40px;font-weight:700;color:#fff;">${esc(p?.name || 'TBD')}</div><div style="font-size:18px;color:#ffd97d;margin-top:4px;">PRIZE: ${esc(pr.prize)}</div></div></div>`;
        }).join('')}</div>
        <aside class="arc-glass-panel" style="padding:32px 34px;display:flex;flex-direction:column;gap:12px;">
          <div class="panel-heading">Top 8 Double Elimination Qualifiers</div>
          <div style="font-size:15px;color:#9de8ff;">Souvenir: ${esc(prizes[3]?.prize || 'Custom ACA Acrylic Quicksand Block')}</div>
          <div class="seed-rows">${top8.map((e) => { const p = playerById(st, e.playerId); return `<div class="seed-row"><div class="seed-row-l"><span class="seed-rank">${e.seed}</span><div class="seed-ava"><img src="${esc(p?.portrait || '/assets/placeholders/partner-light.svg')}" alt=""></div><div><div class="seed-nm">${esc(p?.name || e.playerId)}</div><div class="seed-sc">PTT ${Number(p?.ptt || 12).toFixed(2)}</div></div></div><span class="seed-tag">SEED #${e.seed}</span></div>`; }).join('') || '<div style="color:#c4b7d2;">No Top 8 locked yet.</div>'}</div>
        </aside>
      </div>`;
  }

  const SCENE_RENDERERS = {
    start: renderStart, intermission: renderIntermission, 'arcaea-trailer': renderTrailer,
    'qualifier-waiting': renderQualifierWaiting, 'double-elimination-waiting': renderDoubleEliminationWaiting,
    'qualifier-match': renderQualifierMatch, 'double-elimination-match': renderDoubleEliminationMatch,
    'qualifier-processing': (st) => renderProcessing(st, 'CALCULATING QUALIFIER RANKINGS'),
    'double-elimination-processing': (st) => renderProcessing(st, 'VERIFYING MATCH SCORES'),
    'song-result': renderSongResult, result: renderMatchResult,
    'qualifier-tiebreak-announcement': (st) => renderTiebreakAnnouncement(st, true),
    'double-elimination-tiebreak-announcement': (st) => renderTiebreakAnnouncement(st, false),
    bracket: renderBracket, 'song-selection': renderSongSelection,
    'grand-final-announcement': renderGrandFinalAnnouncement, 'grand-final-totals': renderGrandFinalTotals,
    'grand-final-video': renderGrandFinalVideo, 'final-standings': renderFinalStandings,
  };

  function renderImmediate(st, sceneId) {
    canvas.dataset.scene = sceneId;
    renderedScene = sceneId;
    if (bgEl) bgEl.classList.toggle('res-bg', ['song-result', 'result', 'grand-final-totals'].includes(sceneId));
    viewport.innerHTML = (SCENE_RENDERERS[sceneId] || renderStart)(st);
    document.getElementById('btnNextPoolPage')?.addEventListener('click', () => { songSelectionPage = (songSelectionPage + 1) % 2; if (currentState) renderImmediate(currentState, renderedScene); });
    document.querySelectorAll('#cellList .song-cell').forEach((c) => c.addEventListener('click', () => { selectedSongIdOverride = c.dataset.songId || null; if (currentState) renderImmediate(currentState, renderedScene); }));
  }

  function syncCountdown(st) {
    const cd = st.broadcast?.countdown;
    if (!cd || !cd.active || !cd.startedAt) {
      clearInterval(countdownTimer); countdownTimer = null; lastCountdownStartedAt = null; countdownLayer.innerHTML = '';
      return;
    }
    if (lastCountdownStartedAt === cd.startedAt) return;
    lastCountdownStartedAt = cd.startedAt;
    const offset = (st.serverNow || Date.now()) - Date.now();
    const tick = () => {
      const elapsed = (Date.now() + offset) - cd.startedAt;
      if (elapsed >= (cd.durationMs || 3700) + 650) { clearInterval(countdownTimer); countdownTimer = null; countdownLayer.innerHTML = ''; return; }
      const txt = elapsed >= 2700 ? 'START' : elapsed >= 1800 ? '1' : elapsed >= 900 ? '2' : '3';
      countdownLayer.innerHTML = `<div class="cd-core" style="opacity:1;"><div class="cd-wreath"></div><div class="cd-burst"></div><div class="cd-diamond"><div class="cd-diamond-bg"><div class="cd-num" style="font-size:${txt === 'START' ? '44px' : '108px'};">${txt}</div></div></div><div class="cd-sub">${esc(cd.label || 'MATCH STARTING')}</div><div class="cd-strip"></div></div>`;
    };
    clearInterval(countdownTimer); tick(); countdownTimer = setInterval(tick, 100);
  }

  function syncRoulette(st) {
    const r = st.broadcast?.roulette;
    if (!r || !r.active || !r.startedAt || renderedScene !== 'song-selection') {
      clearTimeout(rouletteTimer); rouletteTimer = null; return;
    }
    if (lastRouletteStartedAt === r.startedAt) return;
    lastRouletteStartedAt = r.startedAt;
    rouletteEpoch += 1;
    const myEpoch = rouletteEpoch;
    const steps = [70, 75, 80, 85, 95, 105, 115, 125, 140, 155, 175, 195, 220, 250, 280, 320];
    const pool = resolveRouletteWindow(r.poolSongIds || [], r.winnerSongId, 8).items;
    if (!pool.length) return;
    const winIdx = Math.max(0, pool.indexOf(r.winnerSongId));
    const startOffset = ((winIdx - (steps.length - 1)) % pool.length + pool.length) % pool.length;
    let step = 0;
    const tick = () => {
      if (myEpoch !== rouletteEpoch) return;
      const curIdx = (startOffset + step) % pool.length, isLast = step === steps.length - 1;
      document.querySelectorAll('#poolGrid .draw-card').forEach((card, i) => { card.classList.toggle('active', i === curIdx); card.classList.toggle('winner', isLast && i === curIdx); });
      if (isLast) return;
      rouletteTimer = setTimeout(tick, steps[step++]);
    };
    tick();
  }

  function applyState(st) {
    if (!st) return;
    currentState = st;
    if (!pinnedTheme && st.event?.theme) document.documentElement.dataset.theme = st.event.theme;
    const nextScene = pinnedScene || st.scene || 'start';
    const transSeq = st.broadcast?.transitionSeq ?? 0, trans = st.broadcast?.transition || 'shutter';
    const animate = ((renderedScene !== null && renderedScene !== nextScene) || (lastTransitionSeq !== -1 && transSeq !== lastTransitionSeq)) && trans !== 'cut' && !queryCfg.reducedMotion;
    if (!animate) renderImmediate(st, nextScene);
    else if (trans === 'crystal-beam') { beamCtrl.play(620); setTimeout(() => renderImmediate(st, nextScene), 240); }
    else { activeShutterFsm?.abort(); activeShutterFsm = M.runShutterTransition(shutterEl, () => renderImmediate(st, nextScene), { closeMs: 280, holdMs: 90, openMs: 320 }); }
    lastTransitionSeq = transSeq;
    syncCountdown(st);
    syncRoulette(st);
  }

  async function loadPublicState() {
    const res = await fetch('/api/public-state', { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error('Public state unavailable.');
    applyState(await res.json());
  }

  if (qp.get('preview') === '1' && window.parent !== window) {
    (async function poll() {
      try { await loadPublicState(); canvas.classList.remove('is-offline'); }
      catch { canvas.classList.add('is-offline'); }
      finally { setTimeout(poll, 1000); }
    })();
  } else {
    loadPublicState().catch(() => {});
    const es = new EventSource('/api/events');
    es.addEventListener('state', (e) => { canvas.classList.remove('is-offline'); try { applyState(JSON.parse(e.data)); } catch {} });
    es.onerror = () => canvas.classList.add('is-offline');
  }

  window.ArcaeaOverlay = { getState: () => currentState, getRenderedScene: () => renderedScene };
})();
