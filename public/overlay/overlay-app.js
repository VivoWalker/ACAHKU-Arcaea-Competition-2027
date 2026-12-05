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
  const beamCanvas = document.getElementById('crystalBeamCanvas');
  const bgEl = document.getElementById('sceneBg');

  shutterMount.innerHTML = C.renderShutterOverlay({ id: 'shutterMain' });
  const shutterEl = document.getElementById('shutterMain');
  const beamCtrl = M.mountCrystalBeamCanvas(beamCanvas);

  const qp = new URLSearchParams(window.location.search);
  const pinnedScene = qp.get('scene') || '';
  const pinnedTheme = qp.get('theme') || '';
  const queryCfg = M.applyEnvironmentFromQuery(canvas);

  let currentState = null;
  let renderedScene = null;
  let lastCueSeq = -1;
  let lastTransitionSeq = -1;
  let lastCountdownStartedAt = null;
  let lastRouletteStartedAt = null;
  let rouletteEpoch = 0;
  let rouletteTimer = null;
  let countdownTimer = null;
  let activeShutterFsm = null;
  let songSelectionPage = Number(qp.get('poolPage') || 0);
  let selectedSongIdOverride = null;

  function playerById(st, id) {
    if (!id) return null;
    return (st?.qualifier?.players || []).find((p) => p.id === id) || null;
  }

  function songById(st, id) {
    if (!id) return null;
    return (st?.library || []).find((s) => s.id === id) || null;
  }

  function activeMatchOf(st) {
    const matches = st?.tournament?.matches || [];
    const mid = st?.tournament?.currentMatchId;
    return matches.find((m) => m.id === mid) || matches[0] || null;
  }

  function formatDiffTag(song) {
    if (!song) return 'FTR 10';
    return `${String(song.difficulty || 'FTR').toUpperCase()} ${song.level || '10'}${song.plus ? '+' : ''}`;
  }

  function topBarFor(st, statusText, pills) {
    return C.renderTopBar({
      title: st?.event?.title || 'ACAHKU Arcaea Competition 2027',
      status: statusText,
      pills: pills || [
        { label: 'STAGE', value: String(st?.stage || 'QUAL').toUpperCase().slice(0, 8), tone: 'plum' },
        { label: 'THEME', value: String(document.documentElement.dataset.theme || 'conflict').toUpperCase(), tone: 'cyan' },
      ],
    });
  }

  function renderStart(st) {
    const ev = st.event || {};
    const prizes = ev.prizes || [];
    const m = activeMatchOf(st);
    const p1 = playerById(st, m?.players?.[0]);
    const p2 = playerById(st, m?.players?.[1]);

    return `
      ${topBarFor(st, 'BROADCAST STANDBY // ARCAEA 2027')}
      <div class="hero-stage">
        <section class="hero-card arc-glass-panel">
          <div class="hero-brand-row">
            <img class="hero-emblem" src="/assets/placeholders/emblem-arcaea-tourney.svg" alt="ACAHKU Arcaea Emblem">
            <div>
              <div class="hero-eyebrow">${esc(ev.subtitle || 'The Animation and Comics Association, HKU')}</div>
              <h1 class="hero-title">${esc(ev.title || 'ACAHKU Arcaea Competition 2027')}</h1>
            </div>
          </div>
          <div class="hero-meta-grid">
            <div class="hero-meta-cell">
              <div class="hero-meta-lbl">Date &amp; Time</div>
              <div class="hero-meta-val">${esc(ev.date || '2027-01-16')} · ${esc(ev.time || '13:00 - 19:30')}</div>
            </div>
            <div class="hero-meta-cell">
              <div class="hero-meta-lbl">Rooms</div>
              <div class="hero-meta-val">${esc(ev.venue || 'UG103 / UG104')}</div>
            </div>
            <div class="hero-meta-cell">
              <div class="hero-meta-lbl">Qualifier Format</div>
              <div class="hero-meta-val">${st.derived?.plan === 'plan-b' ? 'Plan B (>20 · Group A &amp; B)' : 'Plan A (≤20 · Stage 1 + Revival)'}</div>
            </div>
            <div class="hero-meta-cell">
              <div class="hero-meta-lbl">Next / Active Match</div>
              <div class="hero-meta-val">${p1 && p2 ? `${esc(p1.name)} vs ${esc(p2.name)}` : 'LinkPlay 4-Player Groups'}</div>
            </div>
          </div>
        </section>
        <aside class="rundown-panel arc-glass-panel">
          <div class="panel-heading">Tournament Rundown &amp; Prizes</div>
          <div class="rundown-row"><span>Qualifier Round 1 &amp; 2</span><span class="rundown-time">13:45 – 15:55</span></div>
          <div class="rundown-row"><span>Double Elimination (14 Matches)</span><span class="rundown-time">16:00 – 18:30</span></div>
          <div class="rundown-row"><span>Prize Ceremony &amp; Closing</span><span class="rundown-time">19:00 – 19:30</span></div>
          <div class="panel-heading" style="margin-top: 8px;">Official Prizes</div>
          ${prizes.map((pr) => `<div class="rundown-row"><span>${esc(pr.place)} · ${esc(pr.label)}</span><span class="rundown-time">${esc(pr.prize)}</span></div>`).join('')}
        </aside>
      </div>
    `;
  }

  function renderIntermission(st) {
    const ev = st.event || {};
    const prizes = ev.prizes || [];
    return `
      ${topBarFor(st, 'INTERMISSION // SPECTATOR ROOM UG104')}
      <div class="intermission-stage">
        <section class="intermission-card arc-glass-panel">
          <div class="hero-eyebrow">${esc(ev.title || 'ACAHKU Arcaea Competition 2027')}</div>
          <h1>INTERMISSION</h1>
          <div class="intermission-note">${esc(st.broadcast?.intermissionNote || 'Matches will resume shortly.')}</div>
          <div class="prize-strip">
            ${prizes.map((pr) => `
              <div class="prize-chip">
                <div class="place">${esc(pr.place)} · ${esc(pr.label)}</div>
                <div class="item">${esc(pr.prize)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  }

  function renderProcessing(st, label) {
    return `
      ${topBarFor(st, label)}
      <div class="processing-stage">
        <section class="processing-card arc-glass-panel">
          <div class="spinner-diamond spin-loop"></div>
          <div class="processing-title">${esc(label)}</div>
          <div class="processing-sub">${esc(st.broadcast?.processingMessage || 'Verifying LinkPlay Results...')}</div>
          <div class="cd-strip" style="margin-top: 12px;"></div>
        </section>
      </div>
    `;
  }

  function renderQualifierWaiting(st) {
    const q = st.qualifier || {};
    const round = st.derived?.activeRound || q.activeRound || 'stage1';
    const groups = st.derived?.linkPlayGroups || [];
    const activeGroup = groups[q.currentGroupIndex || 0] || groups[0] || { label: 'Group 1', players: [] };
    const rankInfo = st.derived?.qualifierRankings?.[round] || { rows: [] };
    const songIds = (round === 'revival' || round === 'groupB') ? (q.stage2Songs || []) : (q.stage1Songs || []);
    const songs = songIds.map((id) => songById(st, id)).filter(Boolean);
    const planLabel = st.derived?.plan === 'plan-b' ? 'PLAN B (>20)' : 'PLAN A (≤20)';

    return `
      ${topBarFor(st, `QUALIFIER LOBBY // ${round.toUpperCase()}`, [
        { label: 'FORMAT', value: planLabel, tone: 'plum' },
        { label: 'GROUP', value: activeGroup.label.toUpperCase(), tone: 'cyan' },
      ])}
      <div class="qwait-stage">
        <section class="qwait-panel arc-glass-panel">
          <div class="panel-heading">Up Next — LinkPlay ${esc(activeGroup.label)} (${activeGroup.players.length} Players)</div>
          <div class="qwait-group-grid">
            ${activeGroup.players.map((p) => `
              <div class="qwait-player-card">
                <img src="${esc(p.portrait || '/assets/placeholders/partner-light.svg')}" alt="${esc(p.name)}">
                <div>
                  <div style="font-family:var(--arc-font-display);font-size:13px;color:#ffd97d;">NO. #${esc(p.checkInNo)} · PTT ${Number(p.ptt || 12).toFixed(2)}</div>
                  <div style="font-family:var(--arc-font-score);font-size:26px;font-weight:700;color:#fff;">${esc(p.name)}</div>
                </div>
              </div>
            `).join('') || '<div style="color:#c4b7d2;">No players assigned to this group yet.</div>'}
          </div>
          <div class="panel-heading" style="margin-top:8px;">3 Designated Songs (Zero Carryover Between Rounds)</div>
          <div class="qwait-song-strip">
            ${songs.map((s, idx) => `
              <div class="qwait-song-mini">
                <img src="${esc(s.art || '/assets/placeholders/jacket-conflict.svg')}" alt="${esc(s.title)}">
                <div>
                  <div style="font-family:var(--arc-font-display);font-size:12px;color:#9de8ff;">TRACK ${idx + 1} · ${esc(formatDiffTag(s))}</div>
                  <div style="font-size:16px;font-weight:600;color:#fff;">${esc(s.title)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="qwait-panel arc-glass-panel">
          <div class="panel-heading">Live Standings — ${esc(round.toUpperCase())} (Top 4 Advance)</div>
          <div class="qwait-standings-table">
            ${rankInfo.rows.slice(0, 10).map((r, i) => `
              <div class="qwait-row${r.advances ? ' advances' : ''}${i === 3 ? ' cutline-after' : ''}">
                <span style="font-family:var(--arc-font-score);font-weight:700;color:#ffd97d;">#${r.rank}</span>
                <span style="font-weight:600;color:#fff;">${esc(r.name)}${r.dq ? ' (DQ)' : ''}</span>
                <span style="font-family:var(--arc-font-display);font-size:15px;color:#c4b7d2;">${r.songsPlayed}/3 SONGS</span>
                <span class="arc-score-num" style="font-size:24px;font-weight:700;text-align:right;">${R.formatScore(r.total)}</span>
                <span style="text-align:right;font-family:var(--arc-font-display);font-size:14px;color:${r.advances ? '#7ee3ff' : '#9b8eae'};">${r.advances ? 'ADVANCES' : (r.dq ? 'DQ' : 'ACTIVE')}</span>
              </div>
            `).join('') || '<div style="color:#c4b7d2;">No qualifier players registered yet.</div>'}
          </div>
        </section>
      </div>
    `;
  }

  function renderQualifierMatch(st) {
    const q = st.qualifier || {};
    const round = st.derived?.activeRound || q.activeRound || 'stage1';
    const groups = st.derived?.linkPlayGroups || [];
    const activeGroup = groups[q.currentGroupIndex || 0] || groups[0] || { label: 'Group 1', players: [] };
    const songSlot = Math.max(0, Math.min(2, q.currentSongSlot || 0));
    const songIds = (round === 'revival' || round === 'groupB') ? (q.stage2Songs || []) : (q.stage1Songs || []);
    const song = songById(st, songIds[songSlot]) || {};
    const showFrames = st.broadcast?.showCaptureFrames !== false;

    const slotsHtml = [0, 1, 2, 3].map((idx) => {
      const p = activeGroup.players[idx];
      const liveVal = p ? st.broadcast?.liveScores?.[p.id] : null;
      const roundScore = p ? ((p.scores?.[round] || [])[songSlot]) : null;
      const totalRound = p ? (p.scores?.[round] || []).reduce((a, b) => a + (b || 0), 0) : 0;
      const displayScore = liveVal ?? roundScore ?? totalRound;
      return `
        <div class="qslot-bar slot-${idx}">
          <div class="qslot-left">
            <span class="qslot-no">${p ? `#${esc(p.checkInNo)}` : `SLOT ${idx + 1}`}</span>
            <span class="qslot-name">${esc(p ? p.name : 'OPEN SLOT')}</span>
          </div>
          <div class="qslot-score arc-score-num">${p ? R.formatScore(displayScore) : "00'000'000"}</div>
        </div>
        ${showFrames ? `<div class="qslot-frame slot-${idx}"></div>` : ''}
      `;
    }).join('');

    return `
      <svg class="aperture-svg" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <mask id="capture-mask">
            <rect x="0" y="0" width="1920" height="1080" fill="#ffffff"/>
            <rect x="220" y="138" width="672" height="378" fill="#000000"/>
            <rect x="1028" y="138" width="672" height="378" fill="#000000"/>
            <rect x="220" y="596" width="672" height="378" fill="#000000"/>
            <rect x="1028" y="596" width="672" height="378" fill="#000000"/>
          </mask>
        </defs>
        <rect x="0" y="0" width="1920" height="1080" fill="rgba(22, 17, 30, 0.84)" mask="url(#capture-mask)"/>
      </svg>
      ${topBarFor(st, `QUALIFIER LINKPLAY // ${activeGroup.label.toUpperCase()}`, [
        { label: 'ROUND', value: round.toUpperCase(), tone: 'plum' },
        { label: 'TRACK', value: `${songSlot + 1} / 3`, tone: 'cyan' },
      ])}
      <div class="qmatch-hud">
        ${slotsHtml}
        <div class="qmatch-bottom-strip">
          <div style="font-family:var(--arc-font-display);font-size:17px;color:#9de8ff;font-weight:600;">
            ${esc(round.toUpperCase())} · ${esc(activeGroup.label.toUpperCase())} · TRACK ${songSlot + 1}/3
          </div>
          <div style="font-family:var(--arc-font-score);font-size:28px;font-weight:700;color:#fff;">
            ${esc(song.title || 'Designated Chart')}
          </div>
          <div style="font-family:var(--arc-font-display);font-size:16px;color:#e2a4e8;font-weight:600;">
            ${esc(formatDiffTag(song))} · ${song.totalNotes || 1000} NOTES
          </div>
        </div>
      </div>
    `;
  }

  function renderDoubleEliminationWaiting(st) {
    const m = activeMatchOf(st) || {};
    const p1 = playerById(st, m.players?.[0]);
    const p2 = playerById(st, m.players?.[1]);
    const ev = st.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0 };

    const p1Html = C.renderSideDialog({
      tag: `SEED #${m.seeds?.[0] || '?'} // PLAYER 1`,
      name: p1?.name || 'TBD',
      uid: p1?.uid || '000 000 000',
      ptt: p1?.ptt || 12.5,
      partnerName: p1?.partner || 'Hikari',
      portrait: p1?.portrait || '/assets/placeholders/partner-light.svg',
      stats: [
        { label: 'QUALIFIER SEED', value: `#${m.seeds?.[0] || '—'}` },
        { label: 'MATCH TOTAL', value: R.formatScore(ev.p1Total) },
      ],
      note: `${esc(m.title || 'Double Elimination Match')} · 3-Song Cumulative Score`,
    });

    const p2Html = C.renderSideDialog({
      tag: `SEED #${m.seeds?.[1] || '?'} // PLAYER 2`,
      name: p2?.name || 'TBD',
      uid: p2?.uid || '000 000 000',
      ptt: p2?.ptt || 12.5,
      partnerName: p2?.partner || 'Tairitsu',
      portrait: p2?.portrait || '/assets/placeholders/partner-conflict.svg',
      stats: [
        { label: 'QUALIFIER SEED', value: `#${m.seeds?.[1] || '—'}` },
        { label: 'MATCH TOTAL', value: R.formatScore(ev.p2Total) },
      ],
      note: m.isGrandFinal ? 'Grand Finals · Audience 2 Picks + Host Secret Track' : '1v1 Ban/Pick + Host Secret 3rd Track',
    }).replace('<div class="drawer-wrap">', '<div class="drawer-wrap right-side">');

    const songRows = [0, 1, 2].map((slot) => {
      const sid = m.songs?.[slot];
      const song = songById(st, sid);
      const isHostSlot = slot === 2;
      const isHidden = isHostSlot && m.songSelection?.hostRevealed !== true;
      const sourceLbl = m.isGrandFinal
        ? (slot < 2 ? `AUDIENCE PICK ${slot + 1}` : 'HOST 3RD TRACK')
        : (slot === 0 ? 'P1 PICK' : (slot === 1 ? 'P2 PICK' : 'HOST 3RD TRACK'));
      return `
        <div class="de-wait-song">
          <div>
            <div style="font-family:var(--arc-font-display);font-size:13px;color:#9de8ff;">TRACK ${slot + 1} · ${sourceLbl}</div>
            <div style="font-family:var(--arc-font-score);font-size:24px;font-weight:700;color:#fff;">
              ${isHidden ? 'HOST SECRET TRACK (HIDDEN)' : esc(song ? song.title : 'PENDING SELECTION')}
            </div>
          </div>
          <div style="font-family:var(--arc-font-display);font-size:15px;color:#e2a4e8;">
            ${isHidden ? 'SECRET' : (song ? esc(formatDiffTag(song)) : '—')}
          </div>
        </div>
      `;
    }).join('');

    return `
      ${topBarFor(st, `${String(m.title || 'MATCH LOBBY').toUpperCase()}`)}
      <div class="de-wait-stage">
        ${p1Html}
        <section class="de-wait-center arc-glass-panel">
          <div class="hero-eyebrow">${esc(m.roundLabel || 'DOUBLE ELIMINATION')}</div>
          <div style="font-family:var(--arc-font-score);font-size:48px;font-weight:700;color:#fff;">
            ${esc(p1?.name || 'TBD')} <span style="color:#ffd97d;">VS</span> ${esc(p2?.name || 'TBD')}
          </div>
          ${songRows}
        </section>
        ${p2Html}
      </div>
    `;
  }

  function renderSongSelection(st) {
    const r = st.broadcast?.roulette || {};
    if (r.active) {
      const cards = (r.poolSongIds || []).slice(0, 6).map((sid, idx) => {
        const s = songById(st, sid) || { id: sid, title: sid, difficulty: 'FTR', level: '10', artist: '' };
        const diff = String(s.difficulty || 'FTR').toLowerCase();
        return `
          <div class="draw-card diff-${esc(diff)}" data-draw-id="${esc(s.id)}">
            <div class="draw-plate"></div>
            <div class="draw-jacket-wrap"><img src="${esc(s.art || '/assets/placeholders/jacket-conflict.svg')}" alt="${esc(s.title)}"></div>
            <div class="draw-corner">${esc(s.level || '10')}${s.plus ? '+' : ''}</div>
            <div class="draw-side-corner"></div>
            <div class="draw-info">
              <div class="c-diff">${esc(formatDiffTag(s))} · ${esc(s.artist || '')}</div>
              <div class="c-title">${esc(s.title)}</div>
              <div class="c-bpm">POOL SLOT #0${idx + 1} · BPM ${esc(s.bpm || '170')}</div>
            </div>
            <div class="flash"></div>
          </div>
        `;
      }).join('');

      return `
        ${topBarFor(st, 'SONG DRAW ROULETTE')}
        <div class="draw-stage">
          <div class="draw-header">${esc(r.label || 'RANDOM SONG POOL SELECTION')}</div>
          <div class="pool-grid" id="poolGrid">${cards}</div>
        </div>
      `;
    }

    const m = activeMatchOf(st) || {};
    const sel = m.songSelection || {};
    const drawnIds = sel.drawnPool?.length ? sel.drawnPool : (st.library || []).filter((s) => s.pool === (m.isGrandFinal ? 'gf-pool' : 'de-pool')).slice(0, 8).map((s) => s.id);
    const totalPages = Math.max(1, Math.ceil(drawnIds.length / 4));
    const pageIdx = Math.max(0, Math.min(totalPages - 1, songSelectionPage));
    const pageIds = drawnIds.slice(pageIdx * 4, pageIdx * 4 + 4);

    const activeSong = songById(st, selectedSongIdOverride) ||
      songById(st, sel.p1Pick || sel.audiencePick1 || pageIds[0]) ||
      songById(st, drawnIds[0]) ||
      (st.library || [])[0] || {};

    const p1 = playerById(st, m.players?.[0]);
    const p2 = playerById(st, m.players?.[1]);

    const diffBarHtml = C.renderDifficultySelector({
      active: String(activeSong.difficulty || 'FTR').toLowerCase(),
      hasByd: activeSong.difficulty === 'BYD' || activeSong.difficulty === 'ETR',
      hasEtr: activeSong.difficulty === 'ETR',
      levels: {
        pst: '6',
        prs: '9',
        ftr: activeSong.difficulty === 'FTR' ? `${activeSong.level}${activeSong.plus ? '+' : ''}` : '10+',
        byd: activeSong.difficulty === 'BYD' ? `${activeSong.level}${activeSong.plus ? '+' : ''}` : '11+',
        etr: activeSong.difficulty === 'ETR' ? `${activeSong.level}${activeSong.plus ? '+' : ''}` : undefined,
      },
      highScore: 10000000 + (activeSong.totalNotes || 1200),
    });

    const cellsHtml = pageIds.map((sid) => {
      const s = songById(st, sid);
      if (!s) return '';
      const isBan = sel.p1Ban === s.id || sel.p2Ban === s.id;
      const isP1Pick = sel.p1Pick === s.id || sel.audiencePick1 === s.id;
      const isP2Pick = sel.p2Pick === s.id || sel.audiencePick2 === s.id;
      let bpText = 'IN POOL';
      let bpClass = 'bp-pool';
      if (sel.p1Ban === s.id) { bpText = 'BAN P1'; bpClass = 'bp-ban'; }
      else if (sel.p2Ban === s.id) { bpText = 'BAN P2'; bpClass = 'bp-ban'; }
      else if (sel.p1Pick === s.id) { bpText = 'PICK P1'; bpClass = 'bp-pick'; }
      else if (sel.p2Pick === s.id) { bpText = 'PICK P2'; bpClass = 'pick-p2'; }
      else if (sel.audiencePick1 === s.id || sel.audiencePick2 === s.id) { bpText = 'AUDIENCE'; bpClass = 'bp-pick'; }

      return C.renderSongCell({
        id: s.id,
        title: s.title,
        diff: String(s.difficulty || 'FTR').toLowerCase(),
        lvl: s.level,
        plus: s.plus,
        score: 10000000 + (s.totalNotes || 1000),
        selected: s.id === activeSong.id,
        banned: isBan,
        lockLabel: sel.p1Ban === s.id ? 'BANNED BY P1' : 'BANNED BY P2',
        clear: (isP1Pick || isP2Pick) ? 'clr-pure' : 'clr-full',
        bpText,
        bpClass,
        jacket: s.art || '/assets/placeholders/jacket-conflict.svg',
      }, { assetBase: '/assets/arcaea' });
    }).join('\n');

    const hostLabel = sel.hostRevealed && sel.hostPick
      ? `Host 3rd Track: ${esc(songById(st, sel.hostPick)?.title || sel.hostPick)}`
      : (m.hostPickStatus === 'designated-hidden' ? 'Host 3rd Track: SECRET (DESIGNATED)' : 'Host 3rd Track: PENDING');

    return `
      ${topBarFor(st, `${esc(m.title || 'BAN / PICK')} // 8-SONG POOL`, [
        { label: 'POOL', value: `${drawnIds.length} SONGS`, tone: 'magenta' },
        { label: 'PAGE', value: `${pageIdx + 1} / ${totalPages}`, tone: 'cyan' },
      ])}
      <div class="song-stage">
        ${diffBarHtml}
        <div class="pack-header-card">
          <div class="pack-cap">ACAHKU TOURNAMENT POOL</div>
          <div class="pack-name">${esc(m.isGrandFinal ? 'GRAND FINALS' : 'DOUBLE ELIM')}</div>
          <div class="pack-stat-f">${drawnIds.length}</div>
          <div class="pack-stat-c">3</div>
        </div>
        <div class="song-meta-col">
          <h1 class="song-title-lg">${esc(activeSong.title || 'Select Track')}</h1>
          <div class="song-artist">${esc(activeSong.artist || '')}</div>
          <div class="song-bpm">BPM: ${esc(activeSong.bpm || '170')} · ${activeSong.totalNotes || 1000} NOTES · CC ${Number(activeSong.constant || 10).toFixed(1)}</div>
          <div class="selection-status-box">
            <div><strong>${esc(p1?.name || 'P1')}</strong> vs <strong>${esc(p2?.name || 'P2')}</strong></div>
            <div>P1 Ban: ${esc(songById(st, sel.p1Ban)?.title || '—')}</div>
            <div>P2 Ban: ${esc(songById(st, sel.p2Ban)?.title || '—')}</div>
            <div>Pick 1: ${esc(songById(st, m.isGrandFinal ? sel.audiencePick1 : sel.p1Pick)?.title || '—')}</div>
            <div>Pick 2: ${esc(songById(st, m.isGrandFinal ? sel.audiencePick2 : sel.p2Pick)?.title || '—')}</div>
            <div style="color:#ffd97d;">${hostLabel}</div>
          </div>
        </div>
        <div class="jacket-stage">
          <div class="jacket-aura"></div>
          <div class="jacket-back"></div>
          <div class="jacket-card">
            <img src="${esc(activeSong.art || '/assets/placeholders/jacket-conflict.svg')}" alt="${esc(activeSong.title || '')}">
          </div>
        </div>
        <div class="cell-list" id="cellList">${cellsHtml}</div>
        ${totalPages > 1 ? `
          <div class="pool-page-banner">
            <span>DRAWN POOL PAGE ${pageIdx + 1} / ${totalPages} (1:1 CELL SCALE)</span>
            <button type="button" class="pool-page-btn" id="btnNextPoolPage">NEXT 4 TRACKS →</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderDoubleEliminationMatch(st) {
    const m = activeMatchOf(st) || {};
    const p1 = playerById(st, m.players?.[0]) || { id: 'p1', name: 'Player 1', ptt: 12.5 };
    const p2 = playerById(st, m.players?.[1]) || { id: 'p2', name: 'Player 2', ptt: 12.5 };
    const slot = Math.max(0, Math.min(2, st.tournament?.currentSongSlot || 0));
    const song = songById(st, m.songs?.[slot]);
    const isHiddenHost = slot === 2 && m.songSelection?.hostRevealed !== true;
    const ev = st.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0 };

    const p1Score = st.broadcast?.liveScores?.[p1.id] ?? ev.p1Total ?? 0;
    const p2Score = st.broadcast?.liveScores?.[p2.id] ?? ev.p2Total ?? 0;
    const diff = p1Score - p2Score;
    const showFrames = st.broadcast?.showCaptureFrames !== false;

    const p1Bar = C.renderPlayerScoreBar({
      side: 'p1',
      name: p1.name,
      ptt: p1.ptt || 12.5,
      score: p1Score,
      leading: p1Score >= p2Score,
      portrait: p1.portrait || '/assets/placeholders/partner-light.svg',
      subtitle: `SEED #${m.seeds?.[0] || '?'} // ${p1.partner || 'LIGHT'}`,
    });

    const p2Bar = C.renderPlayerScoreBar({
      side: 'p2',
      name: p2.name,
      ptt: p2.ptt || 12.5,
      score: p2Score,
      leading: p2Score > p1Score,
      portrait: p2.portrait || '/assets/placeholders/partner-conflict.svg',
      subtitle: `SEED #${m.seeds?.[1] || '?'} // ${p2.partner || 'CONFLICT'}`,
    });

    const sourceLbl = m.isGrandFinal
      ? (slot < 2 ? `AUDIENCE PICK ${slot + 1}` : 'HOST 3RD TRACK')
      : (slot === 0 ? 'PICK P1' : (slot === 1 ? 'PICK P2' : 'HOST 3RD TRACK'));

    return `
      <svg class="aperture-svg" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <mask id="capture-mask">
            <rect x="0" y="0" width="1920" height="1080" fill="#ffffff"/>
            <rect x="64" y="210" width="872" height="491" fill="#000000"/>
            <rect x="984" y="210" width="872" height="491" fill="#000000"/>
            <rect x="64" y="738" width="256" height="144" fill="#000000"/>
            <rect x="1600" y="738" width="256" height="144" fill="#000000"/>
          </mask>
        </defs>
        <rect x="0" y="0" width="1920" height="1080" fill="rgba(22, 17, 30, 0.84)" mask="url(#capture-mask)"/>
      </svg>
      ${showFrames ? `
        <div class="aperture-frame frame-main-p1"></div>
        <div class="aperture-frame frame-main-p2"></div>
        <div class="aperture-frame frame-cam-p1"></div>
        <div class="aperture-frame frame-cam-p2"></div>
      ` : ''}
      ${topBarFor(st, `LIVE MATCH — ${String(m.title || '').toUpperCase()}`, [
        { label: 'TRACK', value: `${slot + 1} OF 3`, tone: 'cyan' },
      ])}
      <div class="sb-header">
        ${p1Bar}
        <div class="vs-center-box">
          <div class="vs-ind-l"></div>
          <div class="vs-ind-r"></div>
          <div class="vs-sets-big">TRK ${slot + 1}/3</div>
          <div class="vs-diff-chip">${esc(R.formatScoreDiff(diff))}</div>
        </div>
        ${p2Bar}
      </div>
      <div class="lower-song-pill">
        <div class="jacket-mini">
          <img src="${esc(isHiddenHost ? '/assets/placeholders/jacket-beyond.svg' : (song?.art || '/assets/placeholders/jacket-conflict.svg'))}" alt="Track">
          <div class="corner-mini diff-${isHiddenHost ? 'byd' : esc(String(song?.difficulty || 'ftr').toLowerCase())}">${isHiddenHost ? '?' : `${esc(song?.level || '11')}${song?.plus ? '+' : ''}`}</div>
        </div>
        <div>
          <div class="meta-title">${isHiddenHost ? 'HOST SECRET TRACK' : esc(song?.title || 'Pending Track')}</div>
          <div class="meta-diff">${isHiddenHost ? 'SECRET // REVEAL ON STAGE' : `${esc(formatDiffTag(song))} // ${esc(song?.artist || '')} // BPM ${esc(song?.bpm || '170')} // ${sourceLbl}`}</div>
        </div>
      </div>
    `;
  }

  function renderSongResult(st) {
    const m = activeMatchOf(st) || {};
    const p1 = playerById(st, m.players?.[0]) || { name: 'Player 1', ptt: 12.5 };
    const p2 = playerById(st, m.players?.[1]) || { name: 'Player 2', ptt: 12.5 };
    const slot = Math.max(0, Math.min(2, st.tournament?.currentSongSlot || 0));
    const song = songById(st, m.songs?.[slot]) || { title: 'Track', difficulty: 'FTR', level: '11', totalNotes: 1200 };
    const s1 = m.scores?.[0]?.[slot] ?? 0;
    const s2 = m.scores?.[1]?.[slot] ?? 0;
    const j1 = m.judgements?.[0]?.[slot] || { pure: 0, shinyPure: 0, far: 0, lost: 0 };
    const j2 = m.judgements?.[1]?.[slot] || { pure: 0, shinyPure: 0, far: 0, lost: 0 };
    const diffCls = `diff-${String(song.difficulty || 'FTR').toLowerCase()}`;

    const c1 = C.renderResultCard({
      name: p1.name,
      ptt: p1.ptt || 12.5,
      score: s1,
      prevScore: 0,
      delta: s1 - s2,
      winner: s1 >= s2 && s1 > 0,
      pillText: s1 > s2 ? 'TRACK WIN' : (s1 === s2 ? 'TIED' : R.formatScoreDiff(s1 - s2)),
      portrait: p1.portrait || '/assets/placeholders/partner-light.svg',
      judgements: j1,
      gaugeFailed: j1.gaugeFailed,
      hardMode: j1.hardMode,
      easyMode: j1.easyMode,
    });

    const c2 = C.renderResultCard({
      name: p2.name,
      ptt: p2.ptt || 12.5,
      score: s2,
      prevScore: 0,
      delta: s2 - s1,
      winner: s2 > s1,
      pillText: s2 > s1 ? 'TRACK WIN' : (s1 === s2 ? 'TIED' : R.formatScoreDiff(s2 - s1)),
      portrait: p2.portrait || '/assets/placeholders/partner-conflict.svg',
      judgements: j2,
      gaugeFailed: j2.gaugeFailed,
      hardMode: j2.hardMode,
      easyMode: j2.easyMode,
    });

    return `
      ${topBarFor(st, `TRACK ${slot + 1} RESULT // ${String(m.title || '').toUpperCase()}`)}
      <div class="res-stage">
        <div class="res-song-banner">
          <div class="res-banner-left">
            <div class="res-jacket-wrap"><img src="${esc(song.art || '/assets/placeholders/jacket-conflict.svg')}" alt="${esc(song.title)}"></div>
            <div class="res-maxrecall-plate ${diffCls}">
              <div class="mr-lvl">${esc(song.level)}${song.plus ? '+' : ''}</div>
              <div class="mr-diff">${esc(song.difficulty)}</div>
              <div class="mr-val">NOTES ${esc(song.totalNotes)}</div>
            </div>
          </div>
          <div class="res-song-center">
            <div class="res-song-title">${esc(song.title)}</div>
            <div class="res-song-sub">${esc(song.artist || '')} · TRACK ${slot + 1} OF 3</div>
          </div>
        </div>
        <div class="res-grid">
          ${c1}
          ${c2}
        </div>
      </div>
    `;
  }

  function renderMatchResult(st) {
    const m = activeMatchOf(st) || {};
    const p1 = playerById(st, m.players?.[0]) || { name: 'Player 1', ptt: 12.5 };
    const p2 = playerById(st, m.players?.[1]) || { name: 'Player 2', ptt: 12.5 };
    const ev = st.derived?.matchEvaluations?.[m.id] || { p1Total: 0, p2Total: 0, winner: null, tiebreakRequired: false };
    const sumJudg = (idx) => {
      const list = m.judgements?.[idx] || [];
      return list.reduce((acc, j) => {
        if (!j) return acc;
        acc.pure += j.pure || 0;
        acc.shinyPure += j.shinyPure || 0;
        acc.far += j.far || 0;
        acc.lost += j.lost || 0;
        return acc;
      }, { pure: 0, shinyPure: 0, far: 0, lost: 0 });
    };

    const headline = ev.tiebreakRequired
      ? 'TIED AFTER 3 SONGS — TIEBREAKER REQUIRED'
      : (ev.winner === 'p1' ? `MATCH WINNER: ${p1.name}` : (ev.winner === 'p2' ? `MATCH WINNER: ${p2.name}` : `${m.title || 'MATCH'} RESULT`));

    const c1 = C.renderResultCard({
      name: p1.name,
      ptt: p1.ptt || 12.5,
      score: ev.p1Total,
      prevScore: ev.p2Total,
      delta: ev.p1Total - ev.p2Total,
      winner: ev.winner === 'p1',
      pillText: ev.winner === 'p1' ? 'ADVANCES' : (ev.tiebreakRequired ? 'TIED' : 'DROPS / OUT'),
      portrait: p1.portrait || '/assets/placeholders/partner-light.svg',
      judgements: sumJudg(0),
    });

    const c2 = C.renderResultCard({
      name: p2.name,
      ptt: p2.ptt || 12.5,
      score: ev.p2Total,
      prevScore: ev.p1Total,
      delta: ev.p2Total - ev.p1Total,
      winner: ev.winner === 'p2',
      pillText: ev.winner === 'p2' ? 'ADVANCES' : (ev.tiebreakRequired ? 'TIED' : 'DROPS / OUT'),
      portrait: p2.portrait || '/assets/placeholders/partner-conflict.svg',
      judgements: sumJudg(1),
    });

    return `
      ${topBarFor(st, `MATCH RESULT // ${String(m.title || '').toUpperCase()}`)}
      <div class="res-stage">
        <div class="match-winner-banner">
          <h2>${esc(headline)}</h2>
          <p>${esc(m.roundLabel || '')} · 3-SONG CUMULATIVE TOTAL (${R.formatScoreDiff(ev.p1Total - ev.p2Total)})</p>
        </div>
        <div class="res-grid">
          ${c1}
          ${c2}
        </div>
      </div>
    `;
  }

  function renderTiebreakAnnouncement(st, isQualifier) {
    const m = activeMatchOf(st) || {};
    const q = st.qualifier || {};
    const qTb = (q.tiebreaks || []).slice(-1)[0];
    const mTb = (m.tiebreaks || []).slice(-1)[0];
    const song = songById(st, isQualifier ? qTb?.songId : mTb?.songId) || (st.library || []).find((s) => s.pool === 'tiebreak') || (st.library || [])[0];
    const headerText = isQualifier
      ? `QUALIFIER TIEBREAKER // ${(qTb?.round || q.activeRound || 'STAGE1').toUpperCase()}`
      : `MATCH TIEBREAKER // ${String(m.title || '').toUpperCase()}`;

    const candidates = (st.library || []).filter((s) => s.pool === 'tiebreak' || s.id === song?.id).slice(0, 6);
    return `
      ${topBarFor(st, headerText)}
      <div class="draw-stage">
        <div class="draw-header">${esc(headerText)} — RANDOM ARCAEA TRACK</div>
        <div class="pool-grid">
          ${candidates.map((s) => `
            <div class="draw-card diff-${esc(String(s.difficulty || 'FTR').toLowerCase())}${song && s.id === song.id ? ' winner' : ''}">
              <div class="draw-plate"></div>
              <div class="draw-jacket-wrap"><img src="${esc(s.art || '/assets/placeholders/jacket-beyond.svg')}" alt="${esc(s.title)}"></div>
              <div class="draw-corner">${esc(s.level || '10')}${s.plus ? '+' : ''}</div>
              <div class="draw-side-corner"></div>
              <div class="draw-info">
                <div class="c-diff">${esc(formatDiffTag(s))} · ${esc(s.artist || '')}</div>
                <div class="c-title">${esc(s.title)}</div>
                <div class="c-bpm">${song && s.id === song.id ? 'SELECTED TIEBREAKER' : 'TIEBREAK POOL'}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderBracketNode(st, match) {
    if (!match) return '';
    const p1 = playerById(st, match.players?.[0]);
    const p2 = playerById(st, match.players?.[1]);
    const ev = st.derived?.matchEvaluations?.[match.id] || { p1Total: 0, p2Total: 0 };
    const isCurrent = st.tournament?.currentMatchId === match.id;
    return `
      <div class="bnode${isCurrent ? ' is-active' : ''}">
        <div class="bnode-head">
          <span>${esc(match.id)}</span>
          <span>${esc(match.status.toUpperCase())}</span>
        </div>
        <div class="bnode-player${match.winner === 'p1' ? ' is-winner' : ''}">
          <span>${match.seeds?.[0] ? `#${match.seeds[0]} ` : ''}${esc(p1?.name || 'TBD')}</span>
          <span class="arc-score-num">${ev.p1Total ? R.formatScore(ev.p1Total) : '—'}</span>
        </div>
        <div class="bnode-player${match.winner === 'p2' ? ' is-winner' : ''}">
          <span>${match.seeds?.[1] ? `#${match.seeds[1]} ` : ''}${esc(p2?.name || 'TBD')}</span>
          <span class="arc-score-num">${ev.p2Total ? R.formatScore(ev.p2Total) : '—'}</span>
        </div>
      </div>
    `;
  }

  function renderBracket(st) {
    const matches = st.tournament?.matches || [];
    const byId = new Map(matches.map((m) => [m.id, m]));
    const gf = byId.get('GF');
    const standings = st.derived?.finalStandings || [];

    return `
      ${topBarFor(st, 'DOUBLE ELIMINATION BRACKET (14 MATCHES · DYNAMIC RE-SEEDING)')}
      <div class="bracket-stage">
        <div class="bracket-columns">
          <section class="bracket-section arc-glass-panel">
            <div class="bracket-section-title">Winners' Bracket (Highest Seed vs Lowest Seed Every Round)</div>
            <div class="bracket-row-grid">
              <div class="bracket-col">
                ${['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4'].map((id) => renderBracketNode(st, byId.get(id))).join('')}
              </div>
              <div class="bracket-col">
                ${['W-R2-M1', 'W-R2-M2'].map((id) => renderBracketNode(st, byId.get(id))).join('')}
              </div>
              <div class="bracket-col">
                ${renderBracketNode(st, byId.get('W-F'))}
              </div>
            </div>
          </section>

          <section class="bracket-section arc-glass-panel">
            <div class="bracket-section-title">Losers' Bracket (Single Elimination Drop-Down · Re-Seeded)</div>
            <div class="bracket-row-grid losers-grid">
              <div class="bracket-col">
                ${['L-R1-M1', 'L-R1-M2'].map((id) => renderBracketNode(st, byId.get(id))).join('')}
              </div>
              <div class="bracket-col">
                ${['L-R2-M1', 'L-R2-M2'].map((id) => renderBracketNode(st, byId.get(id))).join('')}
              </div>
              <div class="bracket-col">
                ${renderBracketNode(st, byId.get('L-R3'))}
              </div>
              <div class="bracket-col">
                ${renderBracketNode(st, byId.get('L-F'))}
              </div>
            </div>
          </section>
        </div>

        <aside class="bracket-gf-col">
          <div class="gf-spotlight arc-glass-panel">
            <div class="bracket-section-title" style="color:#ffd97d;">R6 · Grand Finals</div>
            ${renderBracketNode(st, gf)}
            <div style="font-size:14px;color:#d6cceb;line-height:1.5;">
              8-song pool · 2 Audience Picks + 1 Host Secret Track. Higher summed score across 3 tracks wins Champion.
            </div>
            <div class="bracket-section-title" style="margin-top:8px;">Confirmed Placements</div>
            ${standings.map((row) => {
              const p = playerById(st, row.playerId);
              return `<div class="rundown-row" style="font-size:15px;"><span>${esc(row.place)}</span><span>${esc(p?.name || 'TBD')}</span></div>`;
            }).join('') || '<div style="font-size:14px;color:#9b8eae;">Bracket in progress</div>'}
          </div>
        </aside>
      </div>
    `;
  }

  function renderGrandFinalAnnouncement(st) {
    const gf = (st.tournament?.matches || []).find((m) => m.id === 'GF') || {};
    const sel = gf.songSelection || {};
    const poolIds = sel.drawnPool?.length ? sel.drawnPool : (st.library || []).filter((s) => s.pool === 'gf-pool').slice(0, 8).map((s) => s.id);

    return `
      ${topBarFor(st, 'GRAND FINALS // 8-SONG POOL & AUDIENCE PICKS', [
        { label: 'STAGE', value: 'GRAND FINAL', tone: 'magenta' },
      ])}
      <div style="position:relative;width:1920px;height:1080px;padding:100px 64px 48px;z-index:5;">
        <section class="arc-glass-panel" style="padding:32px 38px;border-top:3px solid #e95757;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div class="hero-eyebrow" style="color:#ff8e9e;">R6 GRAND FINALS · 2 AUDIENCE PICKS + 1 HOST SECRET TRACK</div>
              <h1 style="font-family:var(--arc-font-score);font-size:52px;margin:4px 0 0;color:#fff;">GRAND FINAL SONG POOL</h1>
            </div>
            <div style="font-family:var(--arc-font-display);font-size:18px;color:#ffd97d;">
              HOST 3RD TRACK: ${sel.hostRevealed && sel.hostPick ? esc(songById(st, sel.hostPick)?.title || '') : 'HIDDEN UNTIL REVEAL'}
            </div>
          </div>
          <div class="gf-pool-grid">
            ${poolIds.map((sid) => {
              const s = songById(st, sid);
              if (!s) return '';
              const tag = sel.audiencePick1 === s.id ? 'AUDIENCE PICK 1' : (sel.audiencePick2 === s.id ? 'AUDIENCE PICK 2' : 'IN POOL');
              const picked = tag !== 'IN POOL';
              return `
                <div class="gf-track-tile${picked ? ' is-picked' : ''}">
                  <img src="${esc(s.art || '/assets/placeholders/jacket-beyond.svg')}" alt="${esc(s.title)}">
                  <div style="font-family:var(--arc-font-display);font-size:13px;color:${picked ? '#7ee3ff' : '#d8cceb'};">${tag} · ${esc(formatDiffTag(s))}</div>
                  <div style="font-family:var(--arc-font-score);font-size:24px;font-weight:700;color:#fff;">${esc(s.title)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;
  }

  function renderGrandFinalTotals(st) {
    const gf = (st.tournament?.matches || []).find((m) => m.id === 'GF') || activeMatchOf(st) || {};
    const p1 = playerById(st, gf.players?.[0]) || { name: 'Winners Champion', ptt: 12.7 };
    const p2 = playerById(st, gf.players?.[1]) || { name: 'Losers Champion', ptt: 12.6 };
    const ev = st.derived?.matchEvaluations?.[gf.id] || { p1Total: 0, p2Total: 0 };

    return `
      ${topBarFor(st, 'GRAND FINALS // CUMULATIVE TOTALS')}
      <div style="position:relative;width:1920px;height:1080px;padding:120px 80px;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;z-index:5;">
        <div class="arc-glass-panel" style="padding:36px;border-top:4px solid #7ee3ff;text-align:center;">
          <div style="font-family:var(--arc-font-score);font-size:44px;font-weight:700;color:#fff;margin-bottom:20px;">${esc(p1.name)}</div>
          <div class="score-section-box" style="margin:0 auto;">
            <div class="big-score arc-score-num">${R.formatScore(ev.p1Total)}</div>
            <div class="hs-prev">${R.formatScore(ev.p2Total)}</div>
            <div class="hs-delta">${esc(R.formatScoreDiff(ev.p1Total - ev.p2Total))}</div>
            <div class="grade-sprite grade-wide grade-explus"></div>
          </div>
        </div>
        <div class="arc-glass-panel" style="padding:36px;border-top:4px solid #c86dd7;text-align:center;">
          <div style="font-family:var(--arc-font-score);font-size:44px;font-weight:700;color:#fff;margin-bottom:20px;">${esc(p2.name)}</div>
          <div class="score-section-box" style="margin:0 auto;">
            <div class="big-score arc-score-num">${R.formatScore(ev.p2Total)}</div>
            <div class="hs-prev">${R.formatScore(ev.p1Total)}</div>
            <div class="hs-delta">${esc(R.formatScoreDiff(ev.p2Total - ev.p1Total))}</div>
            <div class="grade-sprite grade-wide grade-explus"></div>
          </div>
        </div>
      </div>
    `;
  }

  function renderGrandFinalVideo(st) {
    const gf = (st.tournament?.matches || []).find((m) => m.id === 'GF') || activeMatchOf(st) || {};
    const sel = gf.songSelection || {};
    const hostSong = sel.hostRevealed && sel.hostPick ? songById(st, sel.hostPick) : null;

    return `
      ${topBarFor(st, 'GRAND FINALS // HOST DECIDER TRACK REVEAL')}
      <div class="processing-stage">
        <section class="processing-card arc-glass-panel" style="width:940px;border-top-color:#e95757;">
          <div class="hero-eyebrow" style="color:#ff8e9e;">FINAL DECIDER TRACK</div>
          <div class="processing-title" style="font-size:62px;">
            ${hostSong ? esc(hostSong.title) : 'SECRET HOST TRACK'}
          </div>
          <div class="processing-sub">
            ${hostSong ? `${esc(hostSong.artist)} · ${esc(formatDiffTag(hostSong))} · ${hostSong.totalNotes} NOTES` : 'Awaiting MC & Director On-Stage Reveal'}
          </div>
        </section>
      </div>
    `;
  }

  function renderFinalStandings(st) {
    const standings = st.derived?.finalStandings || [];
    const top8 = st.qualifier?.seededTop8 || [];
    const prizes = st.event?.prizes || [];
    const podiumEntries = [0, 1, 2].map((idx) => {
      const s = standings[idx];
      const p = s ? playerById(st, s.playerId) : null;
      const pr = prizes[idx] || { place: `${idx + 1}`, label: '', prize: '' };
      return { rank: idx + 1, label: pr.label, prize: pr.prize, player: p };
    });

    return `
      ${topBarFor(st, 'FINAL STANDINGS & PRIZE CEREMONY')}
      <div class="podium-stage">
        <div class="podium-cards">
          ${podiumEntries.map((entry) => `
            <div class="podium-card place-${entry.rank}">
              <div class="podium-rank">#${entry.rank}</div>
              <img src="${esc(entry.player?.portrait || '/assets/placeholders/partner-light.svg')}" alt="">
              <div>
                <div style="font-family:var(--arc-font-display);font-size:15px;color:#7ee3ff;letter-spacing:0.1em;">${esc(entry.label)}</div>
                <div style="font-family:var(--arc-font-score);font-size:40px;font-weight:700;color:#fff;">${esc(entry.player?.name || 'TBD')}</div>
                <div style="font-size:18px;color:#ffd97d;margin-top:4px;">PRIZE: ${esc(entry.prize)}</div>
              </div>
            </div>
          `).join('')}
        </div>
        <aside class="arc-glass-panel" style="padding:32px 34px;display:flex;flex-direction:column;gap:12px;">
          <div class="panel-heading">Top 8 Double Elimination Qualifiers</div>
          <div style="font-size:15px;color:#9de8ff;">Souvenir: ${esc(prizes[3]?.prize || 'Custom ACA Acrylic Quicksand Block')}</div>
          <div class="seed-rows">
            ${top8.map((e) => {
              const p = playerById(st, e.playerId);
              return `
                <div class="seed-row">
                  <div class="seed-row-l">
                    <span class="seed-rank">${e.seed}</span>
                    <div class="seed-ava"><img src="${esc(p?.portrait || '/assets/placeholders/partner-light.svg')}" alt=""></div>
                    <div>
                      <div class="seed-nm">${esc(p?.name || e.playerId)}</div>
                      <div class="seed-sc">PTT ${Number(p?.ptt || 12).toFixed(2)}</div>
                    </div>
                  </div>
                  <span class="seed-tag">SEED #${e.seed}</span>
                </div>
              `;
            }).join('') || '<div style="color:#c4b7d2;">No Top 8 locked yet.</div>'}
          </div>
        </aside>
      </div>
    `;
  }

  function renderTrailer(st) {
    return `
      ${topBarFor(st, 'ARCAEA PROMO TRAILER')}
      <div class="processing-stage">
        <section class="processing-card arc-glass-panel" style="width:1280px;height:720px;justify-content:center;">
          <img src="/assets/placeholders/emblem-arcaea-tourney.svg" width="140" height="140" alt="Arcaea">
          <div class="processing-title">${esc(st.event?.title || 'ACAHKU Arcaea Competition 2027')}</div>
          <div class="processing-sub">Broadcast Trailer &amp; Stage Presentation</div>
        </section>
      </div>
    `;
  }

  function renderSceneHtml(st, sceneId) {
    switch (sceneId) {
      case 'start': return renderStart(st);
      case 'intermission': return renderIntermission(st);
      case 'arcaea-trailer': return renderTrailer(st);
      case 'qualifier-waiting': return renderQualifierWaiting(st);
      case 'double-elimination-waiting': return renderDoubleEliminationWaiting(st);
      case 'qualifier-match': return renderQualifierMatch(st);
      case 'qualifier-processing': return renderProcessing(st, 'CALCULATING QUALIFIER RANKINGS');
      case 'double-elimination-processing': return renderProcessing(st, 'VERIFYING MATCH SCORES');
      case 'double-elimination-match': return renderDoubleEliminationMatch(st);
      case 'song-result': return renderSongResult(st);
      case 'result': return renderMatchResult(st);
      case 'qualifier-tiebreak-announcement': return renderTiebreakAnnouncement(st, true);
      case 'double-elimination-tiebreak-announcement': return renderTiebreakAnnouncement(st, false);
      case 'bracket': return renderBracket(st);
      case 'song-selection': return renderSongSelection(st);
      case 'grand-final-announcement': return renderGrandFinalAnnouncement(st);
      case 'grand-final-totals': return renderGrandFinalTotals(st);
      case 'grand-final-video': return renderGrandFinalVideo(st);
      case 'final-standings': return renderFinalStandings(st);
      default: return renderStart(st);
    }
  }

  function bindSceneInteractions() {
    const nextBtn = document.getElementById('btnNextPoolPage');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        songSelectionPage = (songSelectionPage + 1) % 2;
        if (currentState) renderImmediate(currentState, renderedScene);
      });
    }
    document.querySelectorAll('#cellList .song-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        selectedSongIdOverride = cell.dataset.songId || null;
        if (currentState) renderImmediate(currentState, renderedScene);
      });
    });
  }

  function renderImmediate(st, sceneId) {
    canvas.dataset.scene = sceneId;
    renderedScene = sceneId;
    const isRes = sceneId === 'song-result' || sceneId === 'result' || sceneId === 'grand-final-totals';
    if (bgEl) bgEl.classList.toggle('res-bg', isRes);
    viewport.innerHTML = renderSceneHtml(st, sceneId);
    bindSceneInteractions();
  }

  function syncCountdown(st) {
    const cd = st.broadcast?.countdown;
    if (!cd || !cd.active || !cd.startedAt) {
      if (countdownTimer) clearInterval(countdownTimer);
      countdownTimer = null;
      lastCountdownStartedAt = null;
      countdownLayer.innerHTML = '';
      return;
    }
    if (lastCountdownStartedAt === cd.startedAt) return;
    lastCountdownStartedAt = cd.startedAt;
    const offset = (st.serverNow || Date.now()) - Date.now();

    function tick() {
      const elapsed = (Date.now() + offset) - cd.startedAt;
      if (elapsed >= (cd.durationMs || 3700) + 650) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        countdownLayer.innerHTML = '';
        return;
      }
      let txt = '3';
      if (elapsed >= 2700) txt = 'START';
      else if (elapsed >= 1800) txt = '1';
      else if (elapsed >= 900) txt = '2';

      countdownLayer.innerHTML = `
        <div class="cd-core" style="opacity:1;">
          <div class="cd-wreath"></div>
          <div class="cd-burst"></div>
          <div class="cd-diamond">
            <div class="cd-diamond-bg">
              <div class="cd-num" style="font-size:${txt === 'START' ? '44px' : '108px'};">${txt}</div>
            </div>
          </div>
          <div class="cd-sub">${esc(cd.label || 'MATCH STARTING')}</div>
          <div class="cd-strip"></div>
        </div>
      `;
    }
    if (countdownTimer) clearInterval(countdownTimer);
    tick();
    countdownTimer = setInterval(tick, 100);
  }

  function syncRoulette(st) {
    const r = st.broadcast?.roulette;
    if (!r || !r.active || !r.startedAt || renderedScene !== 'song-selection') {
      if (rouletteTimer) clearTimeout(rouletteTimer);
      rouletteTimer = null;
      return;
    }
    if (lastRouletteStartedAt === r.startedAt) return;
    lastRouletteStartedAt = r.startedAt;
    rouletteEpoch += 1;
    const myEpoch = rouletteEpoch;
    const steps = [70, 75, 80, 85, 95, 105, 115, 125, 140, 155, 175, 195, 220, 250, 280, 320];
    const pool = (r.poolSongIds || []).slice(0, 6);
    if (!pool.length) return;
    const winIdx = Math.max(0, pool.indexOf(r.winnerSongId));
    const startOffset = ((winIdx - (steps.length - 1)) % pool.length + pool.length) % pool.length;
    let step = 0;

    function tick() {
      if (myEpoch !== rouletteEpoch) return;
      const cards = document.querySelectorAll('#poolGrid .draw-card');
      const curIdx = (startOffset + step) % pool.length;
      const isLast = step === steps.length - 1;
      cards.forEach((card, i) => {
        card.classList.toggle('active', i === curIdx);
        card.classList.toggle('winner', isLast && i === curIdx);
      });
      if (isLast) return;
      const wait = steps[step];
      step += 1;
      rouletteTimer = setTimeout(tick, wait);
    }
    tick();
  }

  function applyState(st) {
    if (!st) return;
    currentState = st;

    if (!pinnedTheme && st.event?.theme) {
      document.documentElement.dataset.theme = st.event.theme;
    }

    const nextScene = pinnedScene || st.scene || 'start';
    const cueSeq = st.broadcast?.cueSeq ?? 0;
    const transSeq = st.broadcast?.transitionSeq ?? 0;
    const transitionType = st.broadcast?.transition || 'shutter';

    const sceneChanged = renderedScene !== null && renderedScene !== nextScene;
    const manualTransition = lastTransitionSeq !== -1 && transSeq !== lastTransitionSeq;

    if (renderedScene === null) {
      renderImmediate(st, nextScene);
    } else if ((sceneChanged || manualTransition) && transitionType !== 'cut' && !queryCfg.reducedMotion) {
      if (transitionType === 'crystal-beam') {
        beamCtrl.play(620);
        setTimeout(() => renderImmediate(st, nextScene), 240);
      } else {
        if (activeShutterFsm) activeShutterFsm.abort();
        activeShutterFsm = M.runShutterTransition(shutterEl, () => {
          renderImmediate(st, nextScene);
        }, { closeMs: 280, holdMs: 90, openMs: 320 });
      }
    } else {
      renderImmediate(st, nextScene);
    }

    lastCueSeq = cueSeq;
    lastTransitionSeq = transSeq;
    syncCountdown(st);
    syncRoulette(st);
  }

  async function loadPublicState() {
    const response = await fetch('/api/public-state', { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error('Public state unavailable.');
    applyState(await response.json());
  }

  async function refreshEmbeddedPreview() {
    try {
      await loadPublicState();
      canvas.classList.remove('is-offline');
    } catch {
      canvas.classList.add('is-offline');
    } finally {
      setTimeout(refreshEmbeddedPreview, 1000);
    }
  }

  // Leave an HTTP/1.1 connection available for staff commands when the preview is embedded in main control.
  if (qp.get('preview') === '1' && window.parent !== window) {
    refreshEmbeddedPreview();
  } else {
    loadPublicState().catch(() => {});
    const es = new EventSource('/api/events');
    es.addEventListener('state', (event) => {
      canvas.classList.remove('is-offline');
      try { applyState(JSON.parse(event.data)); } catch { /* Wait for the next complete state. */ }
    });
    es.onerror = () => { canvas.classList.add('is-offline'); };
  }

  window.ArcaeaOverlay = {
    getState: () => currentState,
    getRenderedScene: () => renderedScene,
  };
})();
