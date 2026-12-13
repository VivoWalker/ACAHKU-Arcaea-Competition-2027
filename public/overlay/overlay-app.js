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
  const pinnedScene = query.get('scene');
  const cfg = M.applyEnvironmentFromQuery(canvas);
  canvas.classList.toggle('reduced', cfg.reducedMotion);
  if (cfg.bg === 'checker') document.body.classList.add('bg-checker');

  const rounds = { stage1: 'Stage 1', revival: 'Revival', groupA: 'Group A', groupB: 'Group B' };
  const player = (st, id) => st.qualifier.players.find((p) => p.id === id);
  const chart = (st, id) => st.library.find((s) => s.id === id);
  const match = (st, id = st.tournament.currentMatchId) => st.tournament.matches.find((m) => m.id === id) || st.tournament.matches[0];
  const title = (text) => `<strong class="title">${esc(text)}</strong>`;
  const side = (i) => i === 0 ? 'light' : 'conflict';
  const art = (s) => `<img class="jacket" alt="" src="${esc(s?.art || '/assets/placeholders/jacket-conflict.svg')}">`;
  const portrait = (p, i) => `<img class="portrait" alt="" src="${esc(p?.portrait || '/assets/placeholders/partner-' + side(i) + '.svg')}">`;
  const ptt = (p) => p?.ptt == null ? '' : 'PTT ' + Number(p.ptt).toFixed(2);
  const difficultyNames = { PST: 'Past', PRS: 'Present', FTR: 'Future', BYD: 'Beyond', ETR: 'Eternal', INS: 'Inscribed' };
  const songAt = (st, m, i) => i === 2 && !m.songSelection.hostRevealed ? null : chart(st, m.songs[i]);
  const checkIn = p => p?.checkInNo == null ? '—' : '#' + p.checkInNo;
  function source(st, m, i) {
    if (i === 2) return 'Host';
    return m.isGrandFinal ? 'Audience ' + (i + 1) : checkIn(player(st, m.players[i]));
  }

  function top(st, section, detail = '') {
    return `<header class="arc-topbar"><div>${esc(st.event.title)}</div>
      <strong>${esc(section)}</strong><span>${esc(detail)}</span></header>`;
  }

  function standby(st, pause = false) {
    const ev = st.event;
    const m = match(st);
    const next = m.players.map((id) => player(st, id)?.name);
    return `<section class="hero">
      <div class="orb" aria-hidden="true"><i></i></div>
      <div class="hero-copy">
        <p>${esc(pause ? ev.title : (ev.organiserZH || ev.subtitle))}</p>
        <h1>${esc(pause ? 'Intermission' : ev.title)}</h1>
        <div class="rule"></div>
        <p class="notice">${esc(pause ? st.broadcast.intermissionNote : [ev.date, ev.time, ev.message].filter(Boolean).join('  ·  '))}</p>
        <p>${esc(ev.venue)}</p>
      </div>
      <div class="rundown">
        <div>${title('Qualifiers')}<span>${st.derived.plan === 'plan-b' ? 'Group A  /  Group B' : 'Stage 1  /  Revival'}</span></div>
        <div>${title('Double Elimination')}<span>${next.every(Boolean) ? esc(next.join('   vs   ')) : 'Top 8  ·  14 matches'}</span></div>
        <div>${title('Grand Final')}<span>Audience picks  /  Host pick</span></div>
      </div>
      <div class="prizes">${ev.prizes.slice(0, 4).map((p) => `<div><b>${esc(p.place)}</b>${title(p.prize)}</div>`).join('')}</div>
    </section>`;
  }

  function feature(st, section, headline, note, song, loading = false) {
    return `${top(st, section)}
      <section class="feature">
        ${song ? art(song) : '<div class="orb"><i></i></div>'}
        <div class="feature-copy">
          ${song ? matchLevel(song) : ''}
          ${title(headline)}
          <div class="rule"></div>
          <p>${esc(note)}</p>
          ${loading ? '<div class="progress"></div>' : ''}
        </div>
      </section>`;
  }

  function tiebreak(st, qualifier) {
    const round = st.derived.activeRound;
    const m = match(st);
    const tb = qualifier ? st.qualifier.tiebreaks.findLast((t) => t.round === round) : m.tiebreaks.at(-1);
    const song = chart(st, tb?.songId);
    const names = (qualifier ? tb?.playerIds || [] : m.players).map((id) => player(st, id)?.name).filter(Boolean);
    const section = qualifier ? 'Qualifiers  /  ' + rounds[round] : m.title;
    return feature(st, section + '  /  Tiebreak', song?.title || 'Tiebreak draw',
      [song?.artist, names.join('   /   ')].filter(Boolean).join('   ·   '), song);
  }

  function qualifierInfo(st) {
    const q = st.qualifier;
    const round = st.derived.activeRound;
    const group = st.derived.linkPlayGroups[q.currentGroupIndex] || { label: 'Link Play', players: [] };
    const ids = ['revival', 'groupB'].includes(round) ? q.stage2Songs : q.stage1Songs;
    return { group, round, songs: ids.map(id => chart(st, id)), slot: q.currentSongSlot };
  }

  function songRow(s, label, placeholder = 'Pending') {
    return `<div class="song-row">${s ? art(s) : '<div class="secret">?</div>'}
      <div><span>${esc(label)}</span>${title(s?.title || placeholder)}</div>${matchLevel(s)}</div>`;
  }

  // Derive every phase from the server cue so a refreshed OBS source joins
  // the current frame without first displaying the final board.
  let revealFrame;
  function playBatch(board, cue, timeline, onDone) {
    const layer = board.querySelector('.qs-stage');
    const final = board.querySelector('.qs-final');
    const heading = board.querySelector('h1');
    const counter = board.querySelector('.arc-topbar span');
    const cards = layer.querySelector('.qs-cards');
    const group = [...cards.children];
    const order = [...layer.querySelectorAll('.qs-place')];
    const insertions = order.filter(el => el.dataset.step !== '').reverse();
    const cut = layer.querySelector('.qs-cut');
    const count = cue.previous.length;
    const adjudicated = new Set(cue.snapshot?.adjudicated || currentState?.qualifier?.adjudications?.[cue.round]?.order || []);
    const totalOf = el => Number(el.querySelector('output')?.dataset.total || 0);
    const tbOf = el => el.dataset.tb === '' ? null : Number(el.dataset.tb);
    function ease(value) {
      const t = Math.max(0, Math.min(1, value));
      return t * t * (3 - 2 * t);
    }
    const height = order[0].offsetHeight;
    const gap = cut.offsetHeight;
    const y = i => i * height + (i >= 4 ? gap : 0);
    const stages = [null, ...insertions].map((active, index) => {
      const visible = order.filter(el => !el.dataset.step || +el.dataset.step < index);
      const target = visible.indexOf(active);
      const offset = Math.max(0, Math.min(target - 5, visible.length - 8));
      const r4 = visible[3];
      const r5 = visible[4];
      const cutoffTotal = r4 ? totalOf(r4) : 0;
      const cutoffTb = r4 ? tbOf(r4) : null;
      const cutoffTied = Boolean(r5 && cutoffTotal === totalOf(r5) && cutoffTb === tbOf(r5) &&
        !(adjudicated.has(r4.dataset.id) && adjudicated.has(r5.dataset.id)));
      const meta = new Map();
      visible.forEach((el, i) => {
        const qualified = i < 4 ? 1 : 0;
        const scoreTotal = totalOf(el);
        const tied = cutoffTied && scoreTotal === cutoffTotal && tbOf(el) === cutoffTb ? 1 : 0;
        const hasGap = i === 4 && r4 && cutoffTotal > scoreTotal;
        const status = el.dataset.confirmed === '1' ? 'Qualified' : tied ? 'Tiebreak' :
          hasGap ? '−' + (cutoffTotal - scoreTotal).toLocaleString('en-US').replaceAll(',', "'") : '';
        meta.set(el, { qualified, tied, status });
      });
      return { active, visible, target, offset, meta };
    });
    const lastOffset = count ? stages.at(-1).offset : 0;
    const endLabel = counter.textContent;
    const totalPlayers = endLabel.slice(endLabel.indexOf('/'));
    function frame() {
      if (!board.isConnected) return;
      const time = now() - cue.start;
      if (time >= timeline.end) {
        revealFrame = 0;
        layer.remove();
        final.style.removeProperty('opacity');
        heading.textContent = 'Live Standings';
        heading.style.removeProperty('opacity');
        counter.textContent = endLabel;
        counter.style.removeProperty('opacity');
        board.dataset.cue = '';
        onDone?.();
        return;
      }
      const age = time - timeline.cards;
      const showCards = (!count ? 1 : ease(age / 330)) * (1 - ease((time - timeline.insert + 400) / 400));
      const stageTime = time - timeline.insert;
      const tailTime = time - (timeline.end - 900);
      const tailReturn = count > 0 && lastOffset > 0 && tailTime > 0;
      const finish = tailReturn
        ? (tailTime <= 620 ? 0 : ease((tailTime - 620) / 280))
        : ease((time - timeline.end + 750) / 750);
      const label = showCards > .5 ? 'Group ' + (cue.groupIndex + 1) : 'Live Standings';
      if (heading.textContent !== label) heading.textContent = label;
      heading.style.opacity = Math.abs(showCards * 2 - 1);
      cards.style.opacity = showCards;
      final.style.opacity = finish;
      const index = Math.min(group.length - 1, Math.max(0, Math.floor(stageTime / timeline.step)));
      const phase = stageTime - index * timeline.step;
      const progress = ease((phase - 150) / 520);
      const inserted = count ? (stageTime < 0 ? 0 : tailTime >= 0 ? group.length : index + Number(progress > .6)) : (age > 3000 ? group.length : 0);
      const completed = (count + inserted) + ' ' + totalPlayers;
      counter.style.opacity = count && stageTime >= 0 && tailTime < 0 ? 1 - .85 * ease(1 - Math.abs(phase - 445) / 180) : 1;
      if (counter.textContent !== completed) counter.textContent = completed;
      if (showCards) group.forEach((card, i) => {
        const entry = ease((age - 220 * i) / 450);
        card.style.opacity = entry;
        card.style.transform = 'translateX(' + (1 - entry) * 80 + 'px)';
        card.querySelectorAll('.qs-score').forEach((cell, n) => {
          cell.style.opacity = ease((age - 1150 - 390 * n) / 380);
        });
        const out = card.querySelector('output');
        const total = ease((age - 1950) / 1150);
        out.style.opacity = ease((age - 1950) / 300);
        out.textContent = score(+out.dataset.total * total);
      });
      const list = cut.parentElement;
      list.style.opacity = !count ? 0 : (stageTime < 0 ? 1 - ease((age + 350) / 350) : ease(stageTime / 300)) * (1 - finish);
      if (tailReturn) {
        const currentOffset = tailTime <= 620 ? lastOffset * (1 - ease(tailTime / 620)) : 0;
        const finalMeta = stages.at(-1).meta;
        cut.style.opacity = order.length >= 4 ? 1 : 0;
        order.forEach((el, i) => {
          const m = finalMeta.get(el);
          el.style.setProperty('--qualified', m.qualified);
          el.style.setProperty('--tied', m.tied);
          el.classList.toggle('above', m.qualified === 1);
          el.classList.toggle('tie', m.tied === 1);
          const rank = el.querySelector('i');
          rank.style.opacity = 1;
          const number = String(i + 1).padStart(2, '0');
          if (rank.textContent !== number) rank.textContent = number;
          const badge = el.querySelector('small');
          badge.style.opacity = 1;
          if (badge.textContent !== m.status) badge.textContent = m.status;
          if (i < 4) {
            el.style.transform = 'translate(0px,' + y(i) + 'px)';
            el.style.opacity = 1;
            el.style.clipPath = '';
            return;
          }
          const pos = y(4) + (i - 4 - currentOffset) * height;
          if (pos + height <= y(4) || pos >= y(8)) {
            el.style.opacity = 0;
            el.style.clipPath = '';
            return;
          }
          const topClip = Math.max(0, y(4) - pos);
          const bottomClip = Math.max(0, pos + height - y(8));
          el.style.transform = 'translate(0px,' + pos + 'px)';
          el.style.opacity = 1;
          el.style.clipPath = topClip || bottomClip ? 'inset(' + topClip + 'px 0 ' + bottomClip + 'px 0)' : '';
        });
      } else if (count && (time < timeline.cards || stageTime >= 0)) {
        const frameIndex = stageTime < 0 ? 0 : index + 1;
        const { active, visible, target, offset, meta } = stages[frameIndex];
        const prevMeta = frameIndex > 0 ? stages[frameIndex - 1].meta : meta;
        const changeIn = frameIndex > 1 && stages[frameIndex - 1].offset !== offset;
        const changeOut = stages[frameIndex + 1] && stages[frameIndex + 1].offset !== offset;
        const lower = (changeIn ? ease(phase / 220) : 1) * (changeOut ? ease((timeline.step - phase) / 220) : 1);
        cut.style.opacity = visible.length < 4 ? 0 : visible.length === 4 && active ? progress : 1;
        for (const el of order) {
          el.style.opacity = 0;
          el.style.clipPath = '';
        }
        visible.forEach((el, i) => {
          const slot = i < 4 ? i : i - offset;
          const shift = active && i > target;
          const leaving = slot === 8 && shift;
          if ((i >= 4 && slot < 4) || slot > 8 || (slot === 8 && !leaving)) return;
          const prior = shift && !(slot === 4 && offset) ? slot - 1 : slot;
          const pos = y(prior) + (y(slot) - y(prior)) * progress;
          const arrived = el === active ? ease((phase - 670) / 350) : 1;
          const curr = meta.get(el);
          const prev = (el !== active && prevMeta.get(el)) || curr;
          el.style.transform = 'translate(' + (1 - arrived) * 100 + 'px,' + pos + 'px)';
          el.style.opacity = arrived * (i >= 4 ? lower : 1) * (leaving ? 1 - progress : 1);
          const bottomClip = leaving ? Math.max(0, pos + height - y(8)) : 0;
          el.style.clipPath = bottomClip ? 'inset(0 0 ' + bottomClip + 'px 0)' : '';
          el.style.setProperty('--qualified', prev.qualified + (curr.qualified - prev.qualified) * progress);
          el.style.setProperty('--tied', prev.tied + (curr.tied - prev.tied) * progress);
          const rank = el.querySelector('i');
          rank.style.opacity = shift ? Math.abs(1 - 2 * progress) : 1;
          const number = String(i + (shift && progress < .5 ? 0 : 1)).padStart(2, '0');
          if (rank.textContent !== number) rank.textContent = number;
          const badge = el.querySelector('small');
          const statusChanged = prev.status !== curr.status;
          badge.style.opacity = statusChanged ? Math.abs(1 - 2 * progress) : 1;
          const statusText = statusChanged && progress < .5 ? prev.status : curr.status;
          if (badge.textContent !== statusText) badge.textContent = statusText;
          el.classList.toggle('above', curr.qualified === 1);
          el.classList.toggle('tie', curr.tied === 1);
        });
      }
      revealFrame = requestAnimationFrame(frame);
    }
    frame();
  }

  function standingsSnapshotSignature({ eligible, finished, hasCutoffTie, tiedPlayerIds, confirmed, rows }) {
    return JSON.stringify([
      eligible,
      finished,
      Boolean(hasCutoffTie),
      tiedPlayerIds || [],
      confirmed || [],
      (rows || []).map(r => [r.playerId, r.checkInNo ?? null, r.name, r.scores, r.songsPlayed, r.total, Boolean(r.dq), r.rank]),
    ]);
  }

  function standingsBoardSignature(st, round, completedOnly) {
    const q = st.qualifier;
    const rank = st.derived.qualifierRankings[round];
    const all = rank.rows;
    const completed = all.filter(r => !r.dq && r.songsPlayed === 3).map((r, i) => ({ ...r, rank: i + 1 }));
    const rows = completedOnly ? completed : all;
    const confirmed = round === 'stage1' ? (q.stage1Qualified || []) : q.seededTop8.map(e => e.playerId);
    const eligible = all.filter(r => !r.dq).length;
    return standingsSnapshotSignature({
      eligible,
      finished: completed.length,
      hasCutoffTie: rank.hasCutoffTie,
      tiedPlayerIds: rank.tiedPlayerIds,
      confirmed,
      rows,
    });
  }

  let scrollFrame = 0;
  let scrollTimer = 0;
  let lastBoard;
  function stopStandingsMotion() {
    cancelAnimationFrame(revealFrame);
    cancelAnimationFrame(scrollFrame);
    clearTimeout(scrollTimer);
    revealFrame = scrollFrame = scrollTimer = 0;
  }

  function standings(st) {
    const { round, songs } = qualifierInfo(st);
    const q = st.qualifier;
    const board = st.broadcast.standings;
    const cue = board?.reveal;
    const revealRoundValid = Boolean(cue?.round && st.derived.qualifierRankings[cue.round]);
    const revealTimeline = Array.isArray(cue?.ids) && Array.isArray(cue?.previous)
      ? R.standingsTimeline(!cue.previous.length, cue.ids.length)
      : null;
    const inRevealWindow = !cfg.reducedMotion && revealRoundValid &&
      Number.isFinite(cue.start) && revealTimeline && now() < cue.start + revealTimeline.end;
    const displayRound = inRevealWindow ? cue.round : round;
    const displaySongs = inRevealWindow
      ? (['revival', 'groupB'].includes(displayRound) ? q.stage2Songs : q.stage1Songs).map(id => chart(st, id))
      : songs;
    const liveRanking = st.derived.qualifierRankings[displayRound];
    const all = liveRanking.rows;
    const snap = inRevealWindow && Array.isArray(cue.snapshot?.rows) ? cue.snapshot : null;
    const liveCompleted = all.filter(r => !r.dq && r.songsPlayed === 3).map((r, i) => ({ ...r, rank: i + 1 }));
    const liveRows = board?.completedOnly ? liveCompleted : all;
    const rows = snap ? snap.rows : liveRows;
    const eligibleCount = snap ? snap.eligible : all.filter(r => !r.dq).length;
    const finished = snap ? snap.rows.length : liveCompleted.length;
    const hasCutoffTie = snap ? snap.hasCutoffTie : liveRanking.hasCutoffTie;
    const tiedPlayerIds = snap ? snap.tiedPlayerIds : liveRanking.tiedPlayerIds;
    const confirmedList = snap ? snap.confirmed : (displayRound === 'stage1' ? (q.stage1Qualified || []) : q.seededTop8.map(e => e.playerId));
    const confirmed = new Set(confirmedList);

    const cutoff = rows[3];
    function row(r, kind = '', step = '') {
      const tie = hasCutoffTie && tiedPlayerIds.includes(r.playerId) && r.total === cutoff?.total;
      const gap = r.rank === 5 && cutoff?.songsPlayed === 3 && r.songsPlayed === 3 && cutoff.total > r.total;
      const status = r.dq ? 'DQ' : confirmed.has(r.playerId) ? 'Qualified' : tie ? 'Tiebreak' :
        gap ? '−' + (cutoff.total - r.total).toLocaleString('en-US').replaceAll(',', "'") :
        r.songsPlayed < 3 ? r.songsPlayed + ' / 3' : '';
      return `<div class="qs-row qs-grid ${kind} ${r.dq ? 'dq' : tie ? 'tie' : r.rank <= 4 && r.songsPlayed ? 'above' : ''}"
          data-id="${esc(r.playerId)}" data-rank="${r.rank}" data-step="${step}"
          data-tb="${r.tiebreakScore ?? ''}" data-confirmed="${confirmed.has(r.playerId) ? '1' : ''}">
        <i>${r.dq || !r.songsPlayed ? '–' : String(r.rank).padStart(2, '0')}</i>
        <div class="qs-player"><b>${esc(r.checkInNo != null ? '#' + r.checkInNo : checkIn(player(st, r.playerId)))}</b>${title(r.name)}</div>
        ${r.scores.map(value => `<div class="qs-score">${score(value)}</div>`).join('')}
        <output data-total="${r.songsPlayed && !r.dq ? r.total : ''}">${r.dq || !r.songsPlayed ? '—' : score(r.total)}</output>
        <small>${status}</small>
      </div>`;
    }
    const batch = rows.filter(r => Array.isArray(cue?.ids) && cue.ids.includes(r.playerId)).reverse();
    const active = Boolean(inRevealWindow && batch.length > 0 && batch.length <= 3 && batch.length === cue.ids.length &&
      rows.length === cue.previous.length + batch.length && rows.every(r => batch.includes(r) || cue.previous.includes(r.playerId)));
    const sig = standingsSnapshotSignature({
      eligible: eligibleCount,
      finished,
      hasCutoffTie,
      tiedPlayerIds,
      confirmed: confirmedList,
      rows,
    });
    const cut = '<div class="qs-cut"><b>Top 4</b></div>';
    const stage = active ? `<div class="qs-stage">
      <div class="qs-cards">${cue.ids.map(id => row(batch.find(r => r.playerId === id))).join('')}</div>
      <div class="qs-positions">${cut}${rows.map(r => row(r, 'qs-place', batch.includes(r) ? batch.indexOf(r) : '')).join('')}</div>
    </div>` : '';
    return `<div class="link-match qs" data-round="${displayRound}" data-cue="${active ? cue.start : ''}" data-board-sig="${esc(sig)}">
      ${top(st, 'Qualifiers　·　' + rounds[displayRound], finished + ' / ' + eligibleCount + '　Completed')}
      <div class="qs-body">
        <div class="qs-head qs-grid">
          <h1>Live Standings</h1>
          ${[0,1,2].map(i => `<div class="qs-track">${displaySongs[i] ? art(displaySongs[i]) : ''}
            <div>${title(displaySongs[i]?.title || 'Track 0' + (i + 1))}${matchLevel(displaySongs[i])}</div></div>`).join('')}
          <strong>Total</strong><div></div>
        </div>
        ${stage}
        <div class="qs-final">
          ${rows.slice(0,4).map(r => row(r)).join('')}
          ${finished >= 4 ? cut : ''}
          <div class="qs-window"><div class="qs-roll">${rows.slice(4).map(r => row(r)).join('')}</div></div>
          ${!rows.length ? '<p>Awaiting players</p>' : ''}
        </div>
      </div>

    </div>`;
  }

  function animateStandings(replaced) {
    const board = viewport.querySelector('.qs');
    const scroll = currentState.broadcast.standings;
    clearTimeout(scrollTimer);
    scrollTimer = 0;
    const roll = board.querySelector('.qs-roll');
    const items = [...board.querySelectorAll('.qs-final > .qs-row, .qs-roll > .qs-row')];
    const key = JSON.stringify([currentState.eventId, currentState.qualifier.drawnAt, board.dataset.round]);
    const before = lastBoard?.key === key ? lastBoard : null;
    if (!before) replaced = true;
    const rowHeight = items[0]?.offsetHeight || 0;
    const start = performance.now();
    const from = before?.offset ?? 0;
    const initial = R.standingsScroll(scroll, items.length, now());
    const seek = !cfg.reducedMotion && !replaced && Math.abs(initial.offset - from) > .08;
    const smooth = t => t * t * (3 - 2 * t);
    const moving = replaced ? [] : before.moving;
    const motionStart = replaced ? start : before.motionStart;
    const body = board.querySelector('.qs-body');
    const edge = roll.parentElement.offsetTop;
    const bottom = edge + rowHeight * 4;
    const visibility = top => Math.max(0, Math.min(1, (top + rowHeight - edge) / rowHeight, (bottom - top) / rowHeight));
    const hasStage = Boolean(board.querySelector('.qs-stage'));
    if (replaced) {
      const rows = new Map();
      // Keep inert templates for the previous on-air list, never a running animation.
      for (const el of items) {
        const rank = +el.dataset.rank;
        const y = rank <= 4 ? el.offsetTop : edge + (rank - 5) * rowHeight;
        rows.set(el.dataset.id, { rank, y, template: el.cloneNode(true) });
      }
      lastBoard = { key, rows, offset: 0, moving, motionStart };
      for (const el of cfg.reducedMotion || scroll?.completedOnly || hasStage ? [] : items) {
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
        // Move outside the credits mask so a player can cross the cutoff intact.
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
        moving.push({ el, layer, prior, next, output, prevOutput, current, y, climbing,
          changedRank: old.rank !== current.rank, oldRank: old.rank });
      }
    }
    if (hasStage) {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      roll.style.transform = 'translate3d(0,0px,0)';
      roll.parentElement.style.setProperty('--fade', '0px');
      if (replaced || !revealFrame) {
        cancelAnimationFrame(revealFrame);
        revealFrame = 0;
        const cue = scroll.reveal;
        playBatch(board, cue, R.standingsTimeline(!cue.previous.length, cue.ids.length), () => {
          const liveRound = currentState.derived.activeRound;
          const liveSig = standingsBoardSignature(currentState, liveRound, Boolean(currentState.broadcast.standings?.completedOnly));
          if (board.dataset.round === liveRound && liveSig === board.dataset.boardSig) {
            renderedHtml = sceneHtml(currentState, renderedScene);
            animateStandings(false);
          } else {
            paint();
          }
        });
      }
      return;
    }

    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    function frame(time) {
      scrollFrame = 0;
      clearTimeout(scrollTimer);
      scrollTimer = 0;
      if (!board.isConnected) return;
      const age = Math.max(0, time - motionStart);
      const seekAge = Math.max(0, time - start);
      const clock = R.standingsScroll(scroll, items.length, now());
      let offset = clock.offset;
      if (seek) offset = from + (offset - from) * smooth(Math.min(1, seekAge / 650));
      if (cfg.reducedMotion && scroll?.startedAt != null) offset = Math.min(clock.distance, 4 * Math.floor(clock.elapsed / 8000));
      lastBoard.offset = offset;
      roll.style.transform = 'translate3d(0,' + (-offset * rowHeight) + 'px,0)';
      // Fade the disappearing edge only while there are more rows to roll.
      const fade = Math.max(0, Math.min(1, offset * 2, (clock.distance - offset) * 2));
      roll.parentElement.style.setProperty('--fade', fade * rowHeight * .85 + 'px');
      for (const item of moving) {
        const { el, layer, prior, next, output, prevOutput, current, y, climbing, changedRank, oldRank } = item;
        const progress = smooth(Math.min(1, Math.max(0, (age - 1150) / 1450)));
        const mix = smooth(Math.min(1, Math.max(0, (age - (changedRank ? 1380 : 0)) / 900)));
        const dest = current.y - (current.rank > 4 ? offset * rowHeight : 0);
        const source = oldRank > 4 ? Math.min(bottom, Math.max(edge - rowHeight, y)) : y;
        const pos = source + (dest - source) * progress;
        layer.style.transform = 'translateY(' + pos + 'px)';
        const dim = changedRank && !climbing ? 1 - .72 * Math.sin(Math.PI * progress) : 1;
        const enter = oldRank > 4 ? visibility(y) : 1;
        const exit = current.rank > 4 ? visibility(dest) : 1;
        layer.style.opacity = dim * (enter + (exit - enter) * progress);
        layer.style.backgroundColor = 'rgba(250,247,255,' + Math.sin(Math.PI * progress) + ')';
        prior.style.opacity = 1 - mix;
        next.style.opacity = mix;
        if (output.dataset.total && output.dataset.total !== prevOutput.dataset.total) {
          const a = +prevOutput.dataset.total;
          const b = +output.dataset.total;
          const value = score(a + (b - a) * smooth(Math.min(1, age / 1150)));
          if (output.textContent !== value || prevOutput.textContent !== value) output.textContent = prevOutput.textContent = value;
        }
        if (age >= 2600) {
          el.style.visibility = '';
          layer.remove();
        }
      }
      if (age >= 2600) moving.length = 0;
      const playing = scroll?.startedAt != null && offset < clock.distance;
      if (moving.length || (seek && seekAge < 650)) {
        scrollFrame = requestAnimationFrame(frame);
      } else if (playing) {
        if (cfg.reducedMotion) {
          const nextStep = (Math.floor(clock.elapsed / 8000) + 1) * 8000;
          if (nextStep <= clock.hold + clock.duration) {
            scrollTimer = setTimeout(() => {
              scrollTimer = 0;
              if (board.isConnected) scrollFrame = requestAnimationFrame(frame);
            }, Math.max(1, Math.ceil(nextStep - clock.elapsed)));
          }
        } else if (clock.elapsed < clock.hold) {
          scrollTimer = setTimeout(() => {
            scrollTimer = 0;
            if (board.isConnected) scrollFrame = requestAnimationFrame(frame);
          }, Math.max(1, Math.ceil(clock.hold - clock.elapsed)));
        } else {
          scrollFrame = requestAnimationFrame(frame);
        }
      }
    }
    frame(start);
  }

  function qualifierWaiting(st) {
    const { group, round, songs } = qualifierInfo(st);
    const rank = st.derived.qualifierRankings[round];
    return `${top(st, 'Qualifiers  /  ' + rounds[round], group.label)}
      <section class="qwait">
        <div>
          <h2>Up next</h2>
          <div class="roster">${group.players.map((p, i) => `
            <div>${portrait(p, i)}<div><span>#${esc(p.checkInNo)}　${ptt(p)}</span>${title(p.name)}</div></div>`
          ).join('') || '<p>Awaiting players</p>'}</div>
          <h2>Track list</h2>
          ${songs.map((s, i) => songRow(s, 'Track 0' + (i + 1))).join('')}
        </div>
        <div>
          <h2>Live standings <small>Top 4 advance</small></h2>
          ${rank.rows.slice(0, 10).map((row, i) => `
            <div class="rank-row ${row.advances ? 'above' : ''} ${i === 3 ? 'cutline' : ''}">
              <b>${esc(row.rank)}</b>${title(row.name)}
              <span>${row.dq ? 'DQ' : row.songsPlayed + ' / 3'}</span>
              <strong class="number">${score(row.total)}</strong>
            </div>`).join('') || '<p>Awaiting results</p>'}
        </div>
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
      ${matchHeader(st, 'Qualifiers　·　' + rounds[round] + '　·　' + group.label, slot)}
      ${players}
      ${matchTrack(songs[slot], slot)}
    </div>`;
  }

  function duel(st, m, totals) {
    return `<div class="duel">${m.players.map((id, i) => {
      const p = player(st, id);
      return `<div class="duelist ${side(i)}">
        ${portrait(p, i)}
        <span>${esc(checkIn(p))}　${ptt(p)}</span>
        ${title(p?.name || 'TBD')}
        <div class="number">${score(totals[i])}</div>
        <span>Match total</span>
      </div>`;
    }).join('')}<div class="versus"><b>VS</b></div></div>`;
  }

  function waiting(st) {
    const m = match(st);
    const ev = st.derived.matchEvaluations[m.id];
    return `${top(st, m.title, 'Match lobby')}
      <section class="lobby">
        ${duel(st, m, [ev.p1Total, ev.p2Total])}
        <div class="picks">${m.songs.map((id, i) =>
          songRow(songAt(st, m, i), source(st, m, i), i === 2 ? 'Secret track' : 'Pending')
        ).join('')}</div>
      </section>`;
  }

  function matchLevel(s) {
    if (!s) return '';
    const name = difficultyNames[s.difficulty] || s.difficulty;
    const rating = String(s.level).replace(/\+$/, '');
    const plus = s.plus || String(s.level).endsWith('+');
    return `<span class="match-level" data-difficulty="${esc(s.difficulty)}"><em>${esc(name)}</em><b>${esc(rating)}${plus ? '<sup>+</sup>' : ''}</b></span>`;
  }

  function matchHeader(st, label, slot) {
    return `<header class="arc-topbar"><div>${esc(st.event.title)}</div><strong>${esc(label)}</strong>
        <span>Track <b>${slot + 1} / 3</b></span></header>`;
  }

  function matchTrack(s, slot) {
    if (!s) return `<footer class="match-track pending">${slot === 2 ? 'Secret track' : 'Pending track'}</footer>`;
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
  function fitMatchLabels() {
    const labels = [...viewport.querySelectorAll(
      '.qs .title, .link-match .arc-topbar :is(div,strong), .link-player :is(span,small), .link-gap > *, ' +
      '.match-track :is(.title,p,strong), .totals :is(.title,p), ' +
      '.selection :is(.title,p,.draw-player span,.draw-lock span,.draw-spec > span)'
    )];
    for (const el of labels) el.style.removeProperty('font-size');
    const sizes = labels.map(el => {
      if (el.matches('.focus-chart .title')) return el.scrollHeight > el.clientHeight + 6 ? 40 : el.clientHeight > 100 ? 50 : null;
      if (el.scrollWidth <= el.clientWidth) return null;
      const css = getComputedStyle(el);
      const padding = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
      const ratio = (el.clientWidth - padding - 2) / (el.scrollWidth - padding);
      return Math.max(el.closest('.link-gap') ? 14 : el.closest('.draw-player') ? 18 : 22, Math.floor(parseFloat(css.fontSize) * ratio));
    });
    labels.forEach((el, i) => {
      if (sizes[i]) el.style.fontSize = sizes[i] + 'px';
    });
  }
  document.fonts.addEventListener('loadingdone', fitMatchLabels);

  function gameplay(st) {
    const m = match(st);
    const slot = st.tournament.currentSongSlot;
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
      ${matchTrack(songAt(st, m, slot), slot)}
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
      const badge = m.isGrandFinal ? 'A' + (side + 1) : player(st, m.players[side])?.checkInNo ?? '—';
      const focused = s && !spin && active === s;
      return `<button class="draw-card ${ban >= 0 ? 'banned' : ''} ${focused ? 'focused' : ''}"
        data-song-id="${esc(s?.id || '')}" ${spin || !s ? 'disabled' : ''}>
        <i>0${i + 1}</i>
        <div class="draw-art">${s ? art(s) : '◇'}</div>
        <div>${title(s?.title || '—')}<p>${esc(s?.artist || '')}</p></div>
        ${compactLevel(s)}
        ${status ? `<div class="draw-status side-${side}"><b>${esc(badge)}</b>${status}</div>` : '<div class="draw-blank"></div>'}
      </button>`;
    };
    const playerPanel = (id, i) => {
      const p = player(st, id);
      const picked = chart(st, picks[i]);
      const ban = chart(st, bans[i])?.title || (sel.banDecided?.[i] ? 'Pass' : '—');
      return `<div class="draw-player side-${i}">
        <b><span>${esc(p?.checkInNo ?? '—')}</span></b>
        <div>${title(p?.name || 'TBD')}
          ${m.isGrandFinal ? '' : `<div><small>BAN</small><span>${esc(ban)}</span></div>`}
          <div><small>${m.isGrandFinal ? 'VOTE' : 'PICK'}</small><span>${esc(picked?.title || '—')}</span></div>
        </div>${picked ? art(picked) : '<div class="empty-pick">◇</div>'}
      </div>`;
    };
    const heading = spin ? spin.label : m.isGrandFinal ? 'Audience Selection' : 'Song Selection';
    const lineup = secret && picks.every(Boolean) && !spin;
    return `${top(st, heading, m.title)}
      <section class="selection" data-draw="${sel.drawStartedAt || ''}" data-reveal="${sel.revealedAt || ''}">
        <div class="draw-main">
          <aside class="focus-chart">${active ? focusChart(active) : '<div class="draw-wait">Awaiting draw</div>'}</aside>
          <div id="poolGrid">${Array.from({ length: 8 }, (_, i) => card(songs[i], i)).join('')}</div>
        </div>
        <footer class="draw-footer">
          ${playerPanel(m.players[0], 0)}
          <div class="draw-lock">${secret ? art(secret) : '<b></b>'}<span>${esc(secret?.title || 'Secret Track')}</span></div>
          ${playerPanel(m.players[1], 1)}
        </footer>
        ${lineup ? `<div class="draw-lineup">${m.songs.map((id, i) => {
          const s = chart(st, id);
          return `<div><small>Track 0${i + 1}　·　${esc(source(st, m, i))}</small>${art(s)}
            ${title(s?.title || '—')}<p>${esc(s?.artist || '')}</p>${matchLevel(s)}</div>`;
        }).join('')}</div>` : ''}
      </section>`;
  }

  // Start at the server's elapsed time so reconnecting monitors don't replay a draw.
  function animateSelection() {
    const root = viewport.querySelector('.selection');
    if (!root || cfg.reducedMotion) return;
    const m = match(currentState, renderedScene === 'grand-final-announcement' ? 'GF' : undefined);
    const sel = m.songSelection;
    const elapsed = now() - sel.drawStartedAt;
    const animate = (el, frames, duration, delay) => el.animate(frames,
      { duration, delay, easing: 'cubic-bezier(.32,0,.16,1)', fill: 'backwards' });
    const fade = [{ opacity: 0 }, { opacity: 1 }];
    const lineup = root.querySelector('.draw-lineup');
    if (lineup) {
      const t = now() - sel.revealedAt;
      if (!sel.revealedAt || t >= 2400) return;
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
    const track = s?.title || (slot === 2 ? 'Secret track' : 'Pending');
    return `${top(st, 'Track ' + (slot + 1) + ' result', m.title)}
      <section class="results">
        <div class="result-song">${title(track)}<p>${esc(s?.artist || '')}</p></div>
        <div class="result-art">
          <p>${matchLevel(s)}</p>
          ${s ? art(s) : '<div class="secret">?</div>'}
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
                ${p?.checkInNo != null ? `<span>#${esc(p.checkInNo)}</span>` : ''}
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
    const status = ev.reason === 'aca-decision' ? 'ACA decision' : m.forfeitWinner ? 'Walkover'
      : ev.tiebreakRequired ? 'Tiebreak' : ev.reason === 'tiebreak' ? 'Tiebreak result'
      : final ? 'Grand Final totals' : 'Match result';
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
            const diff = paired && played && !m.forfeitWinner ? R.formatScoreDiff(values[i] - values[1 - i]) : '—';
            const label = won ? 'Winner' : m.forfeitWinner ? 'Forfeit' : ev.tiebreakRequired ? 'Tie' : ev.winner ? 'Defeat' : 'Pending';
            return `<article class="result${won ? ' leading' : ''}">
              <div class="total-player">
                <b>${esc(p?.checkInNo ?? '—')}</b>
                <div>${title(p?.name || 'TBD')}<p>${ptt(p)}</p></div>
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
                ${s ? art(s) : '<div class="secret">?</div>'}
                <div><div class="track-meta">Track ${i + 1}</div>
                  ${title(s?.title || (i === 2 ? 'Secret track' : 'Pending'))}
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
    if (renderedScene === 'bracket') window.BracketMap.fit(viewport);
  });

  function podium(st) {
    const standings = st.derived.finalStandings;
    return `${top(st, 'Final standings')}
      <section class="awards">
        <div class="podium">
          ${[2, 1, 3].map(place => {
            const entry = standings.find(row => row.place === ['1st', '2nd', '3rd'][place - 1]);
            const p = player(st, entry?.playerId);
            const prize = st.event.prizes[place - 1];
            return `<article class="place-${place}">
              ${portrait(p, place % 2)}
              <span>${esc(prize?.label || '#' + place)}</span>
              ${title(p?.name || 'TBD')}
              <p>${esc(prize?.prize)}</p>
            </article>`;
          }).join('')}
        </div>
        <h2>Double Elimination <small>Top 8</small></h2>
        <div class="finalists">
          ${st.qualifier.seededTop8.map(row => {
            const standing = standings.find(s => s.playerId === row.playerId);
            const p = player(st, row.playerId);
            return `<div><b>${esc(standing?.place || '—')}</b>${title(p ? checkIn(p) + ' ' + p.name : 'TBD')}</div>`;
          }).join('')}
        </div>
      </section>`;
  }

  function sceneHtml(st, scene) {
    switch (scene) {
      case 'intermission': return standby(st, true);
      case 'arcaea-trailer': return feature(st, 'Preview', st.event.title, st.event.subtitle);
      case 'qualifier-standings': return standings(st);
      case 'qualifier-waiting': return qualifierWaiting(st);
      case 'qualifier-match': return qualifierMatch(st);
      case 'double-elimination-waiting': return waiting(st);
      case 'double-elimination-match': return gameplay(st);
      case 'qualifier-processing':
      case 'double-elimination-processing': return feature(st, 'Results', scene.startsWith('qualifier') ? 'Qualifier standings' : 'Match scores', st.broadcast.processingMessage, null, true);
      case 'qualifier-tiebreak-announcement': return tiebreak(st, true);
      case 'double-elimination-tiebreak-announcement': return tiebreak(st, false);
      case 'song-selection': return selection(st);
      case 'song-result': return trackResult(st);
      case 'result': return totals(st);
      case 'bracket': return window.BracketMap.render(st, top(st, 'Double Elimination', 'Top 8'));
      case 'grand-final-announcement': return selection(st, true);
      case 'grand-final-totals': return totals(st, true);
      case 'grand-final-video': {
        const song = songAt(st, match(st, 'GF'), 2);
        return feature(st, 'Grand Final', song?.title || 'Secret track', song?.artist || 'Host selection', song);
      }
      case 'final-standings': return podium(st);
      default: return standby(st);
    }
  }

  let currentState = null;
  let renderedScene = null;
  let renderedHtml = '';
  let targetScene = null;
  let clockOffset = 0;
  let countdownTimer;
  let rouletteTimer;
  const transition = M.createTransitionFSM();
  const now = () => Date.now() + clockOffset;

  // Always derive the step from server time, including after a reconnect or an OBS pause.
  function updateCountdown() {
    clearTimeout(countdownTimer);
    const cd = currentState.broadcast.countdown;
    const elapsed = now() - cd?.startedAt;
    const duration = cd?.durationMs || 3700;
    if (!cd?.active || !cd.startedAt || elapsed >= duration) {
      countdown.replaceChildren();
      return;
    }
    const step = Math.min(3, Math.floor(Math.max(0, elapsed) * 4 / duration));
    const value = ['3', '2', '1', 'Start'][step];
    if (countdown.firstElementChild?.textContent !== value) {
      countdown.innerHTML = `<strong>${value}</strong><span>${esc(cd.label)}</span>`;
    }
    countdownTimer = setTimeout(updateCountdown, Math.ceil((step + 1) * duration / 4 - elapsed));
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
    const step = cfg.reducedMotion ? last : Math.max(0, spinTimes.findLastIndex(t => t <= elapsed));
    const active = (winner + (step - last) % cards.length + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.classList.toggle('active', i === active);
      card.classList.toggle('winner', step === last && i === winner);
    });
    const hero = viewport.querySelector('.focus-chart');
    const song = chart(currentState, cards[active].dataset.songId);
    if (hero && song) {
      hero.innerHTML = focusChart(song);
      fitMatchLabels();
    }
    if (step !== last) rouletteTimer = setTimeout(updateSpin, spinTimes[step + 1] - elapsed);
  }

  const resultTiming = { clear: 500, gap: 1580, grade: 2500 };
  const soundTimers = [];
  function beginAudio(opening = false) {
    for (const timer of soundTimers) clearTimeout(timer);
    soundTimers.length = 0;
    const live = targetScene === currentState.scene;
    const track = opening && live && targetScene === 'song-result';
    window.StudioMedia.beginCue(currentState.broadcast.audioVolume, track);
    if (!opening || !live || cfg.reducedMotion) return;
    if (track) {
      // Read the current results at each cue so a correction never replays earlier sounds.
      function at(delay, play) {
        soundTimers.push(setTimeout(play, delay / cfg.speed));
      }
      at(resultTiming.clear, () => {
        const codes = [...viewport.querySelectorAll('[data-clear]')].map(el => el.dataset.clear);
        if (codes.includes('PM')) window.StudioMedia.effect('track_pure', 0.32);
        else if (codes.every(code => code === 'TL')) window.StudioMedia.effect('track_fail', 0.22);
        else if (codes.some(code => code && code !== 'TL')) window.StudioMedia.effect('track_clear', 0.25);
      });
      at(resultTiming.gap, () => {
        if (viewport.querySelectorAll('.grade img').length === 2) window.StudioMedia.effect('6_mp_player_score');
      });
      at(resultTiming.grade, () => {
        if (viewport.querySelector('.grade img')) window.StudioMedia.effect('grade_appear');
      });
    } else if (targetScene === 'result' || targetScene === 'grand-final-totals') {
      const m = match(currentState, targetScene === 'result' ? undefined : 'GF');
      if (currentState.derived.matchEvaluations[m.id]?.winner) window.StudioMedia.effect('6.2_winner_appear');
    }
  }

  // Start at shutter opening. Rebuilt markup after a score correction joins
  // the original timeline instead of hiding already revealed information.
  let resultCue = null;
  function revealResults() {

    if (renderedScene === 'bracket') window.BracketMap.resume(viewport);
    if (cfg.reducedMotion || renderedScene !== 'song-result') return;
    const { currentMatchId, currentSongSlot } = currentState.tournament;
    const key = JSON.stringify([currentMatchId, currentSongSlot]);
    const time = document.timeline.currentTime ?? performance.now();
    if (resultCue?.key !== key) resultCue = { key, start: time };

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

    // The score, jacket and judgement labels are visible from the first frame.
    reveal('.clear', resultTiming.clear, 620, [
      { opacity: 0, transform: 'scale(1.13)' },
      { opacity: 1, transform: 'scale(1)' },
    ]);
    // Keep the backing strip opaque over the sprite's baked-in HIGH SCORE text.
    reveal('.leading .result-gap b', resultTiming.gap, 360, [
      { backgroundColor: '#463650' }, { backgroundColor: '#863e71' },
    ]);
    reveal('.result-gap span', resultTiming.gap, 360, [{ opacity: 0 }, { opacity: 1 }]);
    reveal('.grade img', resultTiming.grade, 420, [
      { opacity: 0, scale: 1.42 },
      { opacity: 1, scale: 1 },
    ]);
    reveal('[data-judgement] > div', 3100, 380, [{ opacity: 0 }, { opacity: 1 }]);
  }

  function paint() {
    // Selecting the next match must not replace a running reveal with its final map.
    if (renderedScene === 'bracket' && viewport.querySelector('.bm-running')) return;
    if (renderedScene === 'qualifier-standings') {
      const activeStage = viewport.querySelector('.qs[data-cue] .qs-stage');
      if (activeStage) {
        const board = activeStage.closest('.qs');
        const cue = currentState.broadcast?.standings?.reveal;
        if (cue && cue.round === board.dataset.round &&
            String(cue.start) === board.dataset.cue && !cfg.reducedMotion) {
          return;
        }
      }
    }

    const html = sceneHtml(currentState, renderedScene);
    const replaced = html !== renderedHtml;
    // Capture only the already visible map, before rendering the confirmed draw.
    const previousMap = bracketCue && viewport.querySelector('.bm-map');
    if (replaced) {
      viewport.innerHTML = html;
      if (['qualifier-standings', 'qualifier-match', 'double-elimination-match', 'result', 'grand-final-totals', 'song-selection', 'grand-final-announcement'].includes(renderedScene)) fitMatchLabels();
      if (renderedScene === 'bracket') window.BracketMap.fit(viewport);
      animateSelection();
      renderedHtml = html;
    }
    if (renderedScene === 'qualifier-standings') animateStandings(replaced);
    else stopStandingsMotion();
    const covered = transition.getState() === 'COVERED';
    if (renderedScene === 'bracket' && bracketCue) {
      // Measure and prepare the plates behind the shutter, before its first open frame.
      window.BracketMap.play(viewport, currentState, bracketCue, covered, paint, previousMap);
      bracketCue = null;
    }
    if (!covered && replaced) revealResults();
    updateSpin();
  }

  function renderLatest() {
    if (targetScene !== 'song-result') resultCue = null;
    renderedScene = targetScene;
    canvas.dataset.scene = renderedScene;
    paint();
    updateCountdown();
    window.StudioMedia?.sync({ ...currentState, serverNow: now() }, renderedScene);
  }

  function applyState(st) {
    if (!st) return;
    const previous = currentState;
    if (!previous) {
      // Keep the first cut to gameplay from triggering another font swap.
      for (const face of ['500 27px ArcaeaExo','600 34px ArcaeaExo','700 54px ArcaeaGeosans']) {
        document.fonts.load(face).catch(() => {});
      }
    }
    currentState = st;
    clockOffset = (st.serverNow || Date.now()) - Date.now();

    const scene = pinnedScene || st.scene || 'start';
    const changed = scene !== targetScene;
    if (changed || previous?.broadcast.cueSeq !== st.broadcast.cueSeq) {
      if (scene === 'bracket') window.BracketMap.stop(viewport);
      bracketCue = previous && scene === 'bracket' && st.scene === scene && !cfg.reducedMotion &&
        !canvas.classList.contains('is-offline') ? st.broadcast.bracketPlay : null;
    }
    canvas.classList.remove('is-offline');
    const manual = previous && st.broadcast.transitionSeq !== previous.broadcast.transitionSeq;
    const current = match(st);
    if (changed || previous?.tournament.currentMatchId !== current?.id ||
        (previous && match(previous)?.songSelection.preview?.startedAt !== current?.songSelection.preview?.startedAt)) selectedSongId = null;
    targetScene = scene;
    document.documentElement.dataset.theme = query.get('theme') || st.event.theme || 'conflict';
    const type = st.broadcast.transition;
    if (changed || manual || type === 'cut') {
      transition.abort();
      shutter.className = '';
      if (renderedScene && type !== 'cut' && !cfg.reducedMotion) {
        const beam = type === 'crystal-beam';
        const closeMs = beam ? 420 : 560;
        const openMs = beam ? 460 : 620;
        shutter.style.setProperty('--close-time', closeMs + 'ms');
        shutter.style.setProperty('--open-time', openMs + 'ms');
        transition.trigger({
          // Allow the closed panels to paint before switching the underlying scene.
          closeMs: closeMs + 40, holdMs: beam ? 160 : 320, openMs,
          onCloseStart: () => {
            beginAudio();
            shutter.className = beam ? 'beam' : 'doors';
            if (!beam && scene === st.scene) window.StudioMedia.effect('shutter_close');
          },
          onCovered: renderLatest,
          onOpenStart: () => {
            shutter.classList.add('open');
            beginAudio(true);
            if (!beam && scene === currentState.scene) window.StudioMedia.effect('shutter_open');
            resultCue = null;
            revealResults();
          },
          onComplete: () => { shutter.className = ''; },
        });
        return;
      }
    }
    const newTrack = scene === 'song-result' && (previous?.tournament.currentSongSlot !== st.tournament.currentSongSlot
      || previous?.tournament.currentMatchId !== st.tournament.currentMatchId);
    if (changed || manual || (newTrack && !['CLOSING', 'COVERED'].includes(transition.getState()))) beginAudio(true);
    // A score/volume update mid-transition must never restart or supersede the cue.
    if (transition.getState() !== 'CLOSING') renderLatest();
  }

  viewport.addEventListener('click', (event) => {
    const card = event.target.closest('button[data-song-id]');
    if (card) {
      selectedSongId = card.dataset.songId;
      paint();
    }
  });
  window.addEventListener('songpreview', () => {
    if (renderedScene === 'song-selection' || renderedScene === 'grand-final-announcement') paint();
  });

  // Embedded previews leave a free HTTP/1.1 connection for the operator's commands.
  if (query.get('preview') === '1' && window.parent !== window) {
    let inFlight = false;
    let requested = false;
    let timer;
    async function refresh() {
      if (inFlight) { requested = true; return; }
      inFlight = true;
      clearTimeout(timer);
      try {
        const response = await fetch('/api/public-state', { signal: AbortSignal.timeout(4000) });
        if (!response.ok) throw new Error('State unavailable');
        const st = await response.json();
        if (st.revision !== currentState?.revision || canvas.classList.contains('is-offline')) applyState(st);
      } catch {
        canvas.classList.add('is-offline');
      } finally {
        inFlight = false;
        timer = setTimeout(refresh, requested ? 0 : 1000);
        requested = false;
      }
    }
    window.addEventListener('message', (event) => {
      if (event.source === window.parent && event.origin === location.origin && event.data === 'refresh-program') refresh();
    });
    refresh();
  } else {
    // The stream sends the complete snapshot immediately. Avoid racing it with a stale fetch.
    const es = new EventSource('/api/events');
    es.addEventListener('state', (event) => applyState(JSON.parse(event.data)));
    es.onerror = () => { canvas.classList.add('is-offline'); };
  }

  window.ArcaeaOverlay = {
    getState: () => currentState,
    getRenderedScene: () => renderedScene,
  };
})();
