window.RulesBriefing = (function () {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (t) => {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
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
  let prevAppliedStep = null;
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
    prevAppliedStep = null;
  }

  function resolvePlan(st, D) {
    const b = st?.broadcast?.briefing;
    return D.normalizePlan(st?.derived?.briefingLockedPlan || b?.plan || null);
  }

  function checkInBadge(ctx, num, dark = false) {
    return `<span class="rb-checkin${dark ? ' is-dark' : ''}"><b>${ctx.esc(num ?? '—')}</b></span>`;
  }

  function trackChipHtml(ctx, song) {
    return `<div class="rb-track-chip">
      <img src="${ctx.esc(song.art)}" alt="">
      <div class="rb-track-meta">
        <b>${ctx.esc(song.title)}</b>
        ${ctx.matchLevel(song)}
      </div>
    </div>`;
  }

  // ===================== CHAPTER 1: OVERVIEW (O1-O2) =====================
  function buildOverviewDom(ctx, confirmedPlan) {
    const D = ctx.D;
    const seedSlots = Array.from({ length: 8 }, (_, i) =>
      `<div class="rb-ov-slot"><span>Seed ${i + 1}</span><b>—</b></div>`).join('');
    const planText = confirmedPlan === 'plan-a'
      ? 'Plan A · ≤20 Players (Stage 1 + Revival)'
      : confirmedPlan === 'plan-b'
        ? 'Plan B · >20 Players (Group A & B)'
        : 'Stage Format · 3 Tracks per Round';

    return `<div class="rb-overview">
      <svg class="rb-ov-svg" viewBox="0 0 1728 844" aria-hidden="true">
        <path class="rb-ov-path" data-ov-line="1" d="M 380 370 L 446 370" stroke="#745388" stroke-width="3" fill="none" stroke-dasharray="66" />
        <path class="rb-ov-path" data-ov-line="2" d="M 836 370 L 902 370" stroke="#745388" stroke-width="3" fill="none" stroke-dasharray="66" />
        <path class="rb-ov-path" data-ov-line="3" d="M 1292 370 L 1358 370" stroke="#745388" stroke-width="3" fill="none" stroke-dasharray="66" />
        <polygon class="rb-ov-arrow" data-ov-line="1" points="446,370 434,363 434,377" fill="#745388" />
        <polygon class="rb-ov-arrow" data-ov-line="2" points="902,370 890,363 890,377" fill="#745388" />
        <polygon class="rb-ov-arrow" data-ov-line="3" points="1358,370 1346,363 1346,377" fill="#745388" />
      </svg>

      <div class="rb-ov-card" data-ov-node="qualifiers" style="left:0;top:90px;width:380px;height:560px">
        <div class="rb-ov-head">
          <span class="rb-ov-title">Qualifiers</span>
          <span class="rb-seed-chip">Stage 01</span>
        </div>
        <div class="rb-ov-sub">${ctx.esc(planText)}</div>
        <div class="rb-ov-pills" data-ov-qpills>
          <div class="rb-ov-pill">All checked-in competitors play 3 assigned tracks</div>
          <div class="rb-ov-pill">Ranked by cumulative 3-track total</div>
          <div class="rb-ov-pill">Top 8 advance into the seeded bracket</div>
        </div>
      </div>

      <div class="rb-ov-card" data-ov-node="top8" style="left:446px;top:90px;width:390px;height:560px">
        <div class="rb-ov-head">
          <span class="rb-ov-title">Top 8</span>
          <span class="rb-seed-chip">Seeds 1–8</span>
        </div>
        <div class="rb-ov-list">${seedSlots}</div>
      </div>

      <div class="rb-ov-card" data-ov-node="de" style="left:902px;top:90px;width:390px;height:560px">
        <div class="rb-ov-head">
          <span class="rb-ov-title">Double Elimination</span>
          <span class="rb-seed-chip">14 Matches</span>
        </div>
        <div class="rb-ov-sub">Dynamic high-vs-low reseeding every round</div>
        <div class="rb-ov-mini-de">
          <div class="rb-ov-lane">Winners Bracket<br><small>Win to stay · 1st loss drops to Losers</small></div>
          <div class="rb-ov-lane is-losers">Losers Bracket<br><small>Win to survive · 2nd loss is Out</small></div>
          <div class="rb-ov-pill">3 tracks per match · Ban/Pick + Host Secret Track</div>
        </div>
      </div>

      <div class="rb-ov-card" data-ov-node="champion" style="left:1358px;top:90px;width:370px;height:560px">
        <div class="rb-ov-head">
          <span class="rb-ov-title">Champion</span>
          <span class="rb-seed-chip">Grand Final</span>
        </div>
        <div class="rb-ov-sub">Single Grand Final · No Reset</div>
        <div class="rb-ov-champion-slot">
          <small>Title Slot</small>
          <strong>—</strong>
        </div>
      </div>
    </div>`;
  }

  function applyOverview(root, stepId, rawT, confirmedPlan) {
    const t = smoothstep(rawT);
    const qNode = root.querySelector('[data-ov-node="qualifiers"]');
    const qSub = qNode?.querySelector('.rb-ov-sub');
    if (qSub) {
      qSub.textContent = confirmedPlan === 'plan-a'
        ? 'Plan A · ≤20 Players (Stage 1 + Revival)'
        : confirmedPlan === 'plan-b'
          ? 'Plan B · >20 Players (Group A & B)'
          : 'Stage Format · 3 Tracks per Round';
    }
    const top8Node = root.querySelector('[data-ov-node="top8"]');
    const deNode = root.querySelector('[data-ov-node="de"]');
    const champNode = root.querySelector('[data-ov-node="champion"]');
    const lines = root.querySelectorAll('[data-ov-line]');
    const qPills = root.querySelector('[data-ov-qpills]');

    if (stepId === 'O1') {
      const nodes = [qNode, top8Node, deNode, champNode];
      nodes.forEach((node, i) => {
        if (!node) return;
        const p = seg(t, i * 0.14, 0.56 + i * 0.14);
        node.style.opacity = String(p);
        node.style.transform = `translate3d(0, ${(1 - p) * 20}px, 0) scale(${lerp(0.97, 1, p)})`;
        node.style.borderTopColor = '#745388';
      });
      lines.forEach((el, i) => {
        const idx = Number(el.dataset.ovLine) - 1;
        const p = seg(t, 0.18 + idx * 0.16, 0.58 + idx * 0.16);
        el.style.opacity = String(p);
        if (el.tagName === 'path') el.style.strokeDashoffset = String((1 - p) * 66);
      });
      if (qPills) qPills.style.opacity = '0.88';
    } else {
      // O2: Keep paths faintly visible, expand Qualifiers card slightly in-place, dim others
      if (qNode) {
        qNode.style.opacity = '1';
        qNode.style.transform = `translate3d(${lerp(0, 12, t)}px, 0, 0) scale(${lerp(1, 1.06, t)})`;
        qNode.style.borderTopColor = t > 0.2 ? '#106183' : '#745388';
      }
      if (qPills) qPills.style.opacity = String(lerp(0.88, 1, t));
      [top8Node, deNode, champNode].forEach((node) => {
        if (!node) return;
        const xOff = lerp(0, 34, t);
        node.style.opacity = String(lerp(1, 0.22, t));
        node.style.transform = `translate3d(${xOff}px, 0, 0) scale(${lerp(1, 0.96, t)})`;
      });
      lines.forEach((el) => {
        el.style.opacity = String(lerp(1, 0.22, t));
        if (el.tagName === 'path') el.style.strokeDashoffset = '0';
      });
    }
  }

  // ===================== CHAPTER 2: QUALIFIERS =====================
  function buildPlanADom(ctx) {
    const fix = ctx.D.PLAN_A_FIXTURE;
    // Key players rendered dynamically so cards fly across stages without swapping identities:
    // Top 4 (Nori, Ember, Nozomi #17, Hekiru) + Stage 1 #5..#9 (Aoi #104, Rin, Echo, Sora, Lyn) + Hana #2 (Revival #5)
    const trackedIds = [
      'demo-nori', 'demo-ember', 'demo-mira', 'demo-vale',
      'demo-aoi', 'demo-rin', 'demo-echo', 'demo-sora', 'demo-lyn', 'demo-hana',
    ];
    const rowById = Object.fromEntries(fix.stage1Rows.map((r) => [r.id, r]));

    const rowsHtml = trackedIds.map((id) => {
      const r = rowById[id];
      return `<div class="rb-q-row" data-pa-row="${ctx.esc(id)}">
        <div class="rb-q-rank"><span class="rk-old">0${r.stage1Rank}</span><span class="rk-new" style="opacity:0">0${r.stage1Rank}</span></div>
        <div class="rb-q-ident">${checkInBadge(ctx, r.checkInNo)}<span class="rb-q-name">${ctx.esc(r.name)}</span></div>
        <div class="rb-q-sc" data-pa-s="0">—</div>
        <div class="rb-q-sc" data-pa-s="1">—</div>
        <div class="rb-q-sc" data-pa-s="2">—</div>
        <div class="rb-q-tot" data-pa-tot>—</div>
        <div class="rb-q-tag" data-pa-tag></div>
      </div>`;
    }).join('');

    const seedSlotsHtml = Array.from({ length: 8 }, (_, i) => {
      const sNum = i + 1;
      const prof = fix.seeds[i];
      return `<div class="rb-seed-slot" data-pa-seed-slot="${sNum}">
        <div class="rb-seed-slot-left">
          <span class="rb-seed-slot-num">Seed ${sNum}</span>
          <span class="rb-seed-slot-player" data-pa-seed-player="${sNum}" style="opacity:0">
            ${checkInBadge(ctx, prof.checkInNo)}
            <span class="rb-seed-slot-name">${ctx.esc(prof.name)}</span>
          </span>
        </div>
        <span class="rb-seed-src" data-pa-seed-src="${sNum}">—</span>
      </div>`;
    }).join('');

    return `<div class="rb-qual" data-q-mode="plan-a">
      <div class="rb-q-tracks" data-pa-tracks="s1">
        <div class="rb-q-round-title"><small>Plan A · 20 Players</small><strong>Stage 1 · 3 Tracks</strong></div>
        ${fix.stage1Charts.map((s) => trackChipHtml(ctx, s)).join('')}
      </div>
      <div class="rb-q-tracks" data-pa-tracks="s2" style="opacity:0">
        <div class="rb-q-round-title"><small>Fresh Start · 16 Players</small><strong>Revival · 3 Tracks</strong></div>
        ${fix.revivalCharts.map((s) => trackChipHtml(ctx, s)).join('')}
      </div>

      <div class="rb-q-rows-layer">
        ${rowsHtml}
        <div class="rb-q-cutoff-wrap" data-pa-cutoff style="transform:translate3d(0,260px,0)">
          <div class="rb-cutoff-line"><span>◆ Top 4 Cutoff ◆</span></div>
        </div>
        <div class="rb-q-ellipsis" data-pa-ellipsis style="transform:translate3d(0,618px,0)">
          ··· Ranks 10–20 omitted · 20 entrants total ···
        </div>
        <div class="rb-q-out-wrap" data-pa-out style="opacity:0;transform:translate3d(0,152px,0)">
          <div class="rb-cutoff-line is-out"><span>◆ Out · Eliminated ◆</span></div>
        </div>
      </div>

      <div class="rb-seed-col">
        <div class="rb-seed-head"><span>Top 8 Bracket</span><small>Seeds 1–8</small></div>
        ${seedSlotsHtml}
      </div>
    </div>`;
  }

  function applyPlanA(root, stepId, rawT, ctx) {
    const fix = ctx.D.PLAN_A_FIXTURE;
    const s1ById = Object.fromEntries(fix.stage1Rows.map((r) => [r.id, r]));
    const revById = Object.fromEntries(fix.revivalRows.map((r) => [r.id, r]));
    const t = smoothstep(rawT);
    const fmt = (v) => ctx.R.formatScore(v);

    const tracksS1 = root.querySelector('[data-pa-tracks="s1"]');
    const tracksS2 = root.querySelector('[data-pa-tracks="s2"]');
    const cutoffEl = root.querySelector('[data-pa-cutoff]');
    const ellipsisEl = root.querySelector('[data-pa-ellipsis]');
    const outEl = root.querySelector('[data-pa-out]');

    const s1ActiveIds = ['demo-nori', 'demo-ember', 'demo-mira', 'demo-vale', 'demo-aoi', 'demo-rin', 'demo-echo', 'demo-sora', 'demo-lyn'];
    const revivalStartIds = ['demo-aoi', 'demo-rin', 'demo-echo', 'demo-sora', 'demo-lyn', 'demo-hana'];
    const revivalEndIds = ['demo-rin', 'demo-echo', 'demo-sora', 'demo-lyn', 'demo-hana', 'demo-aoi'];
    const rowY = (pos) => (pos < 4 ? pos * 64 : 294 + (pos - 4) * 64);
    const seedTargetY = (seedNum) => -24 + (seedNum - 1) * 93.75 + 14;

    const isRevival = ['A5', 'A6', 'A7', 'A8'].includes(stepId);
    if (tracksS1) tracksS1.style.opacity = isRevival ? '0' : '1';
    if (tracksS2) tracksS2.style.opacity = isRevival ? (stepId === 'A5' ? String(t) : '1') : '0';

    // Update Seed 1-8 right column settled states
    for (let s = 1; s <= 8; s++) {
      const playerEl = root.querySelector(`[data-pa-seed-player="${s}"]`);
      const srcEl = root.querySelector(`[data-pa-seed-src="${s}"]`);
      if (!playerEl || !srcEl) continue;
      let vis = 0;
      let src = '—';
      if (s <= 4) {
        if (stepId === 'A3') vis = seg(t, 0.55, 0.98);
        else if (['A4', 'A5', 'A6', 'A7', 'A8'].includes(stepId)) vis = 1;
        src = ['A5', 'A6', 'A7', 'A8'].includes(stepId) ? 'Exempt' : `S1 #${s}`;
      } else {
        if (stepId === 'A7') vis = seg(t, 0.55, 0.98);
        else if (stepId === 'A8') vis = 1;
        src = vis > 0.1 ? `Rev #${s - 4}` : '—';
      }
      playerEl.style.opacity = String(vis);
      srcEl.textContent = src;
    }

    // Ellipsis & Cutoff & Out lines
    if (ellipsisEl) {
      if (stepId === 'A1' || stepId === 'A2') {
        ellipsisEl.textContent = '··· Ranks 10–20 omitted · 20 entrants total ···';
        ellipsisEl.style.opacity = stepId === 'A1' ? String(seg(t, 0.3, 0.8)) : '1';
        ellipsisEl.style.transform = 'translate3d(0, 618px, 0)';
      } else if (stepId === 'A3') {
        ellipsisEl.textContent = '··· Ranks 10–20 omitted · 20 entrants total ···';
        ellipsisEl.style.opacity = '1';
        ellipsisEl.style.transform = 'translate3d(0, 618px, 0)';
      } else if (stepId === 'A4') {
        ellipsisEl.textContent = '··· Ranks 10–20 omitted · Entering Revival (16) ···';
        ellipsisEl.style.opacity = '1';
        ellipsisEl.style.transform = `translate3d(0, ${lerp(618, 342, t)}px, 0)`;
      } else if (stepId === 'A5' || stepId === 'A6' || stepId === 'A7') {
        ellipsisEl.textContent = '··· Ranks 7–16 omitted · Revival (16 players) ···';
        ellipsisEl.style.opacity = '1';
        ellipsisEl.style.transform = 'translate3d(0, 428px, 0)';
      } else {
        ellipsisEl.textContent = '··· Ranks 7–16 omitted · Out (No bracket spot) ···';
        ellipsisEl.style.opacity = String(lerp(1, 0.45, t));
        ellipsisEl.style.transform = `translate3d(0, ${lerp(428, 366, t)}px, 0)`;
      }
    }

    if (cutoffEl) {
      if (stepId === 'A1') cutoffEl.style.opacity = '0';
      else if (stepId === 'A2') cutoffEl.style.opacity = String(seg(t, 0.35, 0.85));
      else if (stepId === 'A3') cutoffEl.style.opacity = '1';
      else if (stepId === 'A4') cutoffEl.style.opacity = String(lerp(1, 0, t));
      else if (stepId === 'A5') cutoffEl.style.opacity = String(seg(t, 0.3, 0.9));
      else if (stepId === 'A6') cutoffEl.style.opacity = '1';
      else if (stepId === 'A7') cutoffEl.style.opacity = String(lerp(1, 0.4, t));
      else cutoffEl.style.opacity = '0';
      cutoffEl.style.transform = 'translate3d(0, 260px, 0)';
    }

    if (outEl) {
      if (stepId === 'A8') {
        outEl.style.opacity = String(seg(t, 0.05, 0.5));
        outEl.style.transform = 'translate3d(0, 148px, 0)';
      } else {
        outEl.style.opacity = '0';
      }
    }

    // Per-card geometry & score updates
    const rows = root.querySelectorAll('[data-pa-row]');
    rows.forEach((row) => {
      const id = row.dataset.paRow;
      const r1 = s1ById[id];
      const r2 = revById[id];
      const rkOld = row.querySelector('.rk-old');
      const rkNew = row.querySelector('.rk-new');
      const scEls = row.querySelectorAll('[data-pa-s]');
      const totEl = row.querySelector('[data-pa-tot]');
      const tagEl = row.querySelector('[data-pa-tag]');

      const setScores = (scores, total, revealP = 1) => {
        scEls.forEach((el, i) => {
          el.textContent = scores ? fmt(scores[i]) : '—';
          el.style.opacity = scores ? String(revealP) : '0.45';
        });
        totEl.textContent = total != null ? fmt(total) : '—';
        totEl.style.opacity = total != null ? String(revealP) : '0.55';
      };

      const setRankPair = (oldText, newText, mixP = 0) => {
        rkOld.textContent = oldText;
        rkNew.textContent = newText;
        rkOld.style.opacity = String(1 - mixP);
        rkOld.style.transform = `translate3d(0, ${-8 * mixP}px, 0)`;
        rkNew.style.opacity = String(mixP);
        rkNew.style.transform = `translate3d(0, ${8 * (1 - mixP)}px, 0)`;
      };

      row.style.width = '1170px';
      row.style.zIndex = '';
      row.style.setProperty('--out-weight', '0');

      if (stepId === 'A1') {
        const idx = s1ActiveIds.indexOf(id);
        if (idx < 0) { row.style.opacity = '0'; return; }
        const p = seg(t, idx * 0.05, 0.45 + idx * 0.05);
        row.style.opacity = String(p);
        row.style.transform = `translate3d(${(1 - p) * 70}px, ${rowY(idx)}px, 0)`;
        row.style.setProperty('--qualified-weight', '0');
        setRankPair('—', '—', 0);
        setScores(null, null, 0);
        tagEl.textContent = 'Stage 1';
        return;
      }

      if (stepId === 'A2') {
        const idx = s1ActiveIds.indexOf(id);
        if (idx < 0) { row.style.opacity = '0'; return; }
        row.style.opacity = '1';
        row.style.transform = `translate3d(0, ${rowY(idx)}px, 0)`;
        const pScore = easeOutCubic(rawT);
        const curScores = r1.scores.map((v) => Math.round(v * pScore));
        const curTotal = Math.round(r1.total * pScore);
        setScores(curScores, curTotal, seg(t, 0, 0.35));
        const qW = idx < 4 ? seg(t, 0.55, 0.95) : 0;
        row.style.setProperty('--qualified-weight', String(qW));
        setRankPair(`0${r1.stage1Rank}`, `0${r1.stage1Rank}`, 0);
        tagEl.textContent = idx < 4 ? (qW > 0.5 ? 'Top 4' : '') : 'Revival zone';
        return;
      }

      if (stepId === 'A3') {
        const idx = s1ActiveIds.indexOf(id);
        if (idx < 0) { row.style.opacity = '0'; return; }
        if (idx < 4) {
          const pFly = seg(t, idx * 0.08, 0.65 + idx * 0.08);
          const x = lerp(0, 1228, pFly);
          const y = lerp(rowY(idx), seedTargetY(idx + 1), pFly) - Math.sin(pFly * Math.PI) * 32;
          row.style.width = `${lerp(1170, 480, pFly)}px`;
          row.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          row.style.opacity = String(pFly > 0.72 ? lerp(1, 0, (pFly - 0.72) / 0.28) : 1);
          row.style.setProperty('--qualified-weight', '1');
          setScores(r1.scores, r1.total, clamp(1 - pFly * 2.2, 0, 1));
          setRankPair(`0${r1.stage1Rank}`, `S${idx + 1}`, pFly);
          tagEl.textContent = `→ Seed ${idx + 1}`;
        } else {
          row.style.opacity = '1';
          row.style.transform = `translate3d(0, ${rowY(idx)}px, 0)`;
          row.style.setProperty('--qualified-weight', '0');
          setScores(r1.scores, r1.total, 1);
          setRankPair(`0${r1.stage1Rank}`, `0${r1.stage1Rank}`, 0);
          tagEl.textContent = 'Revival zone';
        }
        return;
      }

      if (stepId === 'A4') {
        const idx = revivalStartIds.indexOf(id);
        if (idx < 0 || id === 'demo-hana') { row.style.opacity = '0'; return; }
        const startY = rowY(idx + 4);
        const targetY = idx * 64;
        row.style.opacity = '1';
        row.style.transform = `translate3d(0, ${lerp(startY, targetY, t)}px, 0)`;
        row.style.setProperty('--qualified-weight', '0');
        setScores(r1.scores, r1.total, 1);
        setRankPair(`0${r1.stage1Rank}`, `0${r1.stage1Rank}`, 0);
        tagEl.textContent = '→ Revival';
        return;
      }

      if (stepId === 'A5') {
        const idx = revivalStartIds.indexOf(id);
        if (idx < 0) { row.style.opacity = '0'; return; }
        const fromY = id === 'demo-hana' ? 390 : idx * 64;
        const toY = rowY(idx);
        row.style.opacity = id === 'demo-hana' ? String(seg(t, 0.25, 0.85)) : '1';
        row.style.transform = `translate3d(0, ${lerp(fromY, toY, t)}px, 0)`;
        row.style.setProperty('--qualified-weight', '0');
        const fadeOld = clamp(1 - t * 2.2, 0, 1);
        if (fadeOld > 0.05 && id !== 'demo-hana') {
          setScores(r1.scores, r1.total, fadeOld);
          setRankPair(`0${r1.stage1Rank}`, '—', 1 - fadeOld);
        } else {
          setScores(null, null, 0);
          setRankPair('—', '—', 0);
        }
        tagEl.textContent = 'Fresh 0';
        return;
      }

      if (stepId === 'A6') {
        const startIdx = revivalStartIds.indexOf(id);
        const endIdx = revivalEndIds.indexOf(id);
        if (endIdx < 0 || !r2) { row.style.opacity = '0'; return; }
        const y0 = rowY(startIdx);
        const y1 = rowY(endIdx);
        const pMove = seg(t, 0.35, 0.88);
        const curY = lerp(y0, y1, pMove);
        const xArc = id === 'demo-aoi' ? Math.sin(pMove * Math.PI) * 32 : (r2.revivalRank <= 4 ? Math.sin(pMove * Math.PI) * -12 : 0);
        row.style.zIndex = r2.revivalRank <= 4 ? '6' : '2';
        row.style.opacity = id === 'demo-aoi' ? String(lerp(1, 0.78, Math.sin(pMove * Math.PI))) : '1';
        row.style.transform = `translate3d(${xArc}px, ${curY}px, 0)`;
        const pScore = easeOutCubic(clamp(rawT / 0.55, 0, 1));
        setScores(r2.scores.map((v) => Math.round(v * pScore)), Math.round(r2.total * pScore), 1);
        const rankMix = seg(t, 0.48, 0.85);
        setRankPair(startIdx === 0 ? 'S1#5' : '—', `0${r2.revivalRank}`, rankMix);
        const qW = r2.revivalRank <= 4 ? seg(t, 0.55, 0.95) : 0;
        row.style.setProperty('--qualified-weight', String(qW));
        if (id === 'demo-aoi' && pMove > 0.4) tagEl.textContent = 'Overtaken';
        else tagEl.textContent = r2.revivalRank <= 4 && qW > 0.5 ? 'Top 4' : '';
        return;
      }

      if (stepId === 'A7') {
        const endIdx = revivalEndIds.indexOf(id);
        if (endIdx < 0 || !r2) { row.style.opacity = '0'; return; }
        if (r2.revivalRank <= 4) {
          const idx = r2.revivalRank - 1;
          const pFly = seg(t, idx * 0.08, 0.65 + idx * 0.08);
          const seedNum = r2.seed;
          const x = lerp(0, 1228, pFly);
          const y = lerp(rowY(idx), seedTargetY(seedNum), pFly) - Math.sin(pFly * Math.PI) * 28;
          row.style.width = `${lerp(1170, 480, pFly)}px`;
          row.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          row.style.opacity = String(pFly > 0.72 ? lerp(1, 0, (pFly - 0.72) / 0.28) : 1);
          row.style.setProperty('--qualified-weight', '1');
          setScores(r2.scores, r2.total, clamp(1 - pFly * 2.2, 0, 1));
          setRankPair(`0${r2.revivalRank}`, `S${seedNum}`, pFly);
          tagEl.textContent = `→ Seed ${seedNum}`;
        } else {
          row.style.opacity = '1';
          row.style.transform = `translate3d(0, ${rowY(endIdx)}px, 0)`;
          row.style.setProperty('--qualified-weight', '0');
          setScores(r2.scores, r2.total, 1);
          setRankPair(`0${r2.revivalRank}`, `0${r2.revivalRank}`, 0);
          tagEl.textContent = 'Below Top 4';
        }
        return;
      }

      if (stepId === 'A8') {
        const endIdx = revivalEndIds.indexOf(id);
        if (endIdx < 4 || !r2) { row.style.opacity = '0'; return; }
        const startY = rowY(endIdx);
        const endY = 200 + (endIdx - 4) * 68;
        row.style.transform = `translate3d(0, ${lerp(startY, endY, t)}px, 0)`;
        row.style.opacity = String(lerp(1, 0.44, t));
        row.style.setProperty('--qualified-weight', '0');
        row.style.setProperty('--out-weight', String(t));
        setScores(r2.scores, r2.total, 1);
        setRankPair(`0${r2.revivalRank}`, 'OUT', seg(t, 0.3, 0.8));
        tagEl.textContent = 'Eliminated';
      }
    });
  }

  function buildPlanBDom(ctx) {
    const fix = ctx.D.PLAN_B_FIXTURE;
    const callShown = fix.callOrderRows.slice(0, 10); // Odd: 1,3,5,7,9 (Group A), Even: 2,4,6,8,10 (Group B)

    const cardsHtml = callShown.map((r) => `
      <div class="rb-b-card" data-pb-card="${ctx.esc(r.id)}" data-order="${r.callOrder}" data-group="${r.group}" data-grank="${r.groupRank}">
        <span class="rb-b-badge" data-pb-left>Order ${String(r.callOrder).padStart(2, '0')}</span>
        <div class="rb-q-ident">${checkInBadge(ctx, r.checkInNo)}<span class="rb-q-name">${ctx.esc(r.name)}</span></div>
        <span class="rb-b-score" data-pb-score>—</span>
        <span class="rb-q-tag" data-pb-tag>${r.group === 'A' ? 'Odd' : 'Even'}</span>
      </div>`).join('');

    const seedSlotsHtml = fix.seeds.map((s) => `
      <div class="rb-seed-slot" data-pb-seed="${s.seed}">
        <div class="rb-seed-slot-left">
          <span class="rb-seed-slot-num">Seed ${s.seed}</span>
          <span class="rb-seed-slot-player" data-pb-seed-player="${s.seed}" style="opacity:0">
            ${checkInBadge(ctx, s.checkInNo)}
            <span class="rb-seed-slot-name">${ctx.esc(s.name)}</span>
          </span>
        </div>
        <span class="rb-seed-src">${ctx.esc(s.sourceLabel)}</span>
      </div>`).join('');

    return `<div class="rb-b-groups" data-q-mode="plan-b">
      <div class="rb-b-col-hdr" data-pb-call-hdr style="left:280px;width:1168px">
        <strong>Plan B · Draw Call Order (24 Entrants)</strong>
        <small>Order Column ≠ Check-In #</small>
      </div>
      <div class="rb-b-col-hdr" data-pb-hdr="A" style="left:0;width:824px;opacity:0">
        <strong>Group A · 12 Players</strong>
        <small>Odd Order (1,3,5...) · 3 Tracks</small>
      </div>
      <div class="rb-b-col-hdr" data-pb-hdr="B" style="left:904px;width:824px;opacity:0">
        <strong>Group B · 12 Players</strong>
        <small>Even Order (2,4,6...) · 3 Tracks</small>
      </div>
      <div class="rb-b-barrier" data-pb-barrier style="opacity:0">
        <span class="rb-b-barrier-tag">Separate Group Rankings</span>
      </div>

      ${cardsHtml}

      <div class="rb-q-cutoff-wrap" data-pb-cut="A" style="left:0;width:824px;opacity:0;transform:translate3d(0,350px,0)">
        <div class="rb-cutoff-line"><span>◆ Group A Top 4 ◆</span></div>
      </div>
      <div class="rb-q-cutoff-wrap" data-pb-cut="B" style="left:904px;width:824px;opacity:0;transform:translate3d(0,350px,0)">
        <div class="rb-cutoff-line"><span>◆ Group B Top 4 ◆</span></div>
      </div>

      <div class="rb-q-out-wrap" data-pb-out="A" style="left:0;width:824px;opacity:0;transform:translate3d(0,382px,0)">
        <div class="rb-cutoff-line is-out"><span>◆ Out · No Revival ◆</span></div>
      </div>
      <div class="rb-q-out-wrap" data-pb-out="B" style="left:904px;width:824px;opacity:0;transform:translate3d(0,382px,0)">
        <div class="rb-cutoff-line is-out"><span>◆ Out · No Revival ◆</span></div>
      </div>

      <div class="rb-q-ellipsis" data-pb-ellipsis="call" style="left:280px;width:1168px;transform:translate3d(0,700px,0)">
        ··· Orders 11–24 omitted · 24 entrants total ···
      </div>
      <div class="rb-q-ellipsis" data-pb-ellipsis="A" style="left:0;width:824px;opacity:0;transform:translate3d(0,456px,0)">
        ··· Group A Ranks 6–12 omitted (12 in Group A) ···
      </div>
      <div class="rb-q-ellipsis" data-pb-ellipsis="B" style="left:904px;width:824px;opacity:0;transform:translate3d(0,456px,0)">
        ··· Group B Ranks 6–12 omitted (12 in Group B) ···
      </div>

      <div class="rb-seed-col" data-pb-seed-col style="right:auto;left:584px;width:560px;height:820px;opacity:0;transform:translate3d(0,30px,0)">
        <div class="rb-seed-head"><span>Interleaved Seeds 1–8</span><small>A1, B1, A2, B2...</small></div>
        ${seedSlotsHtml}
      </div>
    </div>`;
  }

  function applyPlanB(root, stepId, rawT, ctx) {
    const fix = ctx.D.PLAN_B_FIXTURE;
    const rowById = Object.fromEntries(fix.callOrderRows.map((r) => [r.id, r]));
    const t = smoothstep(rawT);
    const fmt = (v) => ctx.R.formatScore(v);

    const callHdr = root.querySelector('[data-pb-call-hdr]');
    const hdrA = root.querySelector('[data-pb-hdr="A"]');
    const hdrB = root.querySelector('[data-pb-hdr="B"]');
    const barrier = root.querySelector('[data-pb-barrier]');
    const cutA = root.querySelector('[data-pb-cut="A"]');
    const cutB = root.querySelector('[data-pb-cut="B"]');
    const outA = root.querySelector('[data-pb-out="A"]');
    const outB = root.querySelector('[data-pb-out="B"]');
    const ellCall = root.querySelector('[data-pb-ellipsis="call"]');
    const ellA = root.querySelector('[data-pb-ellipsis="A"]');
    const ellB = root.querySelector('[data-pb-ellipsis="B"]');
    const seedCol = root.querySelector('[data-pb-seed-col]');

    const callY = (order) => 84 + (order - 1) * 60;
    const groupIdxY = (rankIdx0) => (rankIdx0 < 4 ? 86 + rankIdx0 * 64 : 386 + (rankIdx0 - 4) * 64);
    const groupX = (g) => (g === 'A' ? 0 : 904);

    if (callHdr) callHdr.style.opacity = stepId === 'B1' ? '1' : stepId === 'B2' ? String(lerp(1, 0, seg(t, 0, 0.45))) : '0';
    const splitHdrAlpha = stepId === 'B1' ? 0 : stepId === 'B2' ? seg(t, 0.2, 0.8) : stepId === 'B6' ? lerp(1, 0, seg(t, 0, 0.45)) : 1;
    if (hdrA) hdrA.style.opacity = String(splitHdrAlpha);
    if (hdrB) hdrB.style.opacity = String(splitHdrAlpha);
    if (barrier) barrier.style.opacity = stepId === 'B1' ? '0' : stepId === 'B2' ? seg(t, 0.25, 0.8) : stepId === 'B6' ? lerp(1, 0.1, t) : '1';

    if (ellCall) ellCall.style.opacity = stepId === 'B1' ? '1' : stepId === 'B2' ? String(lerp(1, 0, seg(t, 0, 0.45))) : '0';
    const ellSplitOpacity = ['B2', 'B3', 'B4'].includes(stepId) ? 1 : stepId === 'B5' ? lerp(1, 0.42, t) : stepId === 'B6' ? lerp(0.42, 0, t) : 0;
    const ellSplitY = stepId === 'B5' ? lerp(456, 514, t) : 456;
    [ellA, ellB].forEach((el) => {
      if (!el) return;
      el.style.opacity = String(stepId === 'B2' ? seg(t, 0.4, 0.9) : ellSplitOpacity);
      el.style.transform = `translate3d(0, ${ellSplitY}px, 0)`;
    });

    const cutAlpha = stepId === 'B3' ? seg(t, 0.35, 0.85) : stepId === 'B4' ? 1 : stepId === 'B5' ? lerp(1, 0.45, t) : stepId === 'B6' ? lerp(0.45, 0, t) : 0;
    if (cutA) cutA.style.opacity = String(cutAlpha);
    if (cutB) cutB.style.opacity = String(cutAlpha);
    const outAlpha = stepId === 'B5' ? seg(t, 0.05, 0.55) : stepId === 'B6' ? lerp(1, 0, t) : 0;
    if (outA) outA.style.opacity = String(outAlpha);
    if (outB) outB.style.opacity = String(outAlpha);

    if (seedCol) {
      const colOp = stepId === 'B6' ? seg(t, 0.05, 0.4) : 0;
      seedCol.style.opacity = String(colOp);
      seedCol.style.transform = `translate3d(0, ${stepId === 'B6' ? lerp(24, 0, t) : 24}px, 0)`;
    }

    fix.seeds.forEach((s) => {
      const sp = root.querySelector(`[data-pb-seed-player="${s.seed}"]`);
      if (sp) sp.style.opacity = stepId === 'B6' ? String(seg(t, 0.58, 0.96)) : '0';
    });

    root.querySelectorAll('[data-pb-card]').forEach((card) => {
      const id = card.dataset.pbCard;
      const r = rowById[id];
      const leftEl = card.querySelector('[data-pb-left]');
      const scoreEl = card.querySelector('[data-pb-score]');
      const tagEl = card.querySelector('[data-pb-tag]');

      if (stepId === 'B1') {
        const p = seg(t, (r.callOrder - 1) * 0.04, 0.4 + (r.callOrder - 1) * 0.04);
        card.style.width = '1168px';
        card.style.opacity = String(p);
        card.style.transform = `translate3d(${280 + (1 - p) * 60}px, ${callY(r.callOrder)}px, 0)`;
        card.style.setProperty('--qualified-weight', '0');
        leftEl.textContent = `Order ${String(r.callOrder).padStart(2, '0')}`;
        scoreEl.textContent = '—';
        tagEl.textContent = r.group === 'A' ? 'Odd → A' : 'Even → B';
        return;
      }

      const splitIdx = Math.floor((r.callOrder - 1) / 2); // 0..4 before rank sort
      if (stepId === 'B2') {
        const startX = 280;
        const endX = groupX(r.group);
        const startY = callY(r.callOrder);
        const endY = groupIdxY(splitIdx);
        card.style.opacity = '1';
        card.style.width = `${lerp(1168, 824, t)}px`;
        card.style.transform = `translate3d(${lerp(startX, endX, t)}px, ${lerp(startY, endY, t)}px, 0)`;
        card.style.setProperty('--qualified-weight', '0');
        leftEl.textContent = t > 0.5 ? `Grp ${r.group}` : `Order ${String(r.callOrder).padStart(2, '0')}`;
        scoreEl.textContent = '—';
        tagEl.textContent = `Order ${r.callOrder} → ${r.group}`;
        return;
      }

      const rankPos0 = r.groupRank - 1;
      if (stepId === 'B3') {
        const pMove = seg(t, 0.25, 0.85);
        const y = lerp(groupIdxY(splitIdx), groupIdxY(rankPos0), pMove);
        const curTotal = Math.round(r.total * easeOutCubic(clamp(rawT / 0.65, 0, 1)));
        card.style.opacity = '1';
        card.style.width = '824px';
        card.style.transform = `translate3d(${groupX(r.group)}px, ${y}px, 0)`;
        card.style.setProperty('--qualified-weight', '0');
        leftEl.textContent = `${r.group}${r.groupRank}`;
        scoreEl.textContent = fmt(curTotal);
        tagEl.textContent = r.groupRank <= 4 ? 'Top 4 pace' : '5+';
        return;
      }

      if (stepId === 'B4') {
        card.style.opacity = '1';
        card.style.width = '824px';
        card.style.transform = `translate3d(${groupX(r.group)}px, ${groupIdxY(rankPos0)}px, 0)`;
        card.style.setProperty('--qualified-weight', r.groupRank <= 4 ? String(t) : '0');
        leftEl.textContent = `${r.group}${r.groupRank}`;
        scoreEl.textContent = fmt(r.total);
        tagEl.textContent = r.groupRank <= 4 ? '→ Top 8' : 'Below cutoff';
        return;
      }

      if (stepId === 'B5') {
        const baseY = groupIdxY(rankPos0);
        const endY = r.groupRank <= 4 ? baseY : baseY + 62;
        card.style.width = '824px';
        card.style.transform = `translate3d(${groupX(r.group)}px, ${lerp(baseY, endY, t)}px, 0)`;
        card.style.opacity = r.groupRank <= 4 ? '1' : String(lerp(1, 0.36, t));
        card.style.setProperty('--qualified-weight', r.groupRank <= 4 ? '1' : '0');
        leftEl.textContent = `${r.group}${r.groupRank}`;
        scoreEl.textContent = fmt(r.total);
        tagEl.textContent = r.groupRank <= 4 ? 'Qualified' : 'OUT';
        return;
      }

      if (stepId === 'B6') {
        if (r.groupRank > 4) {
          card.style.opacity = String(lerp(0.36, 0, seg(t, 0, 0.35)));
          return;
        }
        // Interleave into Seed 1..8: A1->1, B1->2, A2->3, B2->4...
        const seedNum = (r.groupRank - 1) * 2 + (r.group === 'A' ? 1 : 2);
        const pFly = seg(t, (seedNum - 1) * 0.05, 0.52 + (seedNum - 1) * 0.05);
        const startX = groupX(r.group);
        const startY = groupIdxY(rankPos0);
        const endX = 604;
        const endY = 66 + (seedNum - 1) * 91;
        card.style.width = `${lerp(824, 520, pFly)}px`;
        card.style.transform = `translate3d(${lerp(startX, endX, pFly)}px, ${lerp(startY, endY, pFly)}px, 0)`;
        card.style.opacity = String(pFly > 0.72 ? lerp(1, 0, (pFly - 0.72) / 0.28) : 1);
        card.style.setProperty('--qualified-weight', '1');
        leftEl.textContent = `${r.group}${r.groupRank} → S${seedNum}`;
        scoreEl.textContent = pFly > 0.4 ? '' : fmt(r.total);
        tagEl.textContent = `Seed ${seedNum}`;
      }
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
    GF:        { bracket: 'grand-final', title: 'Grand Finals' },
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

  function buildDoubleElimDom(ctx, opts = {}) {
    const D = ctx.D;
    const BM = ctx.BracketMap || {};
    const pos = BM.positions || OFFICIAL_POSITIONS;
    const mkCurve = typeof BM.curve === 'function' ? BM.curve : fallbackCurve;
    const mkConn = typeof BM.connectorPath === 'function'
      ? BM.connectorPath
      : (a, b, c, d) => fallbackConnector(pos, a, b, c, d);
    const fix = D.DE_FIXTURE;
    const pBySeed = Object.fromEntries(fix.top8.map((p) => [p.seed, p]));
    const fm = fix.featuredMatch;
    const candidates = fm.candidateIds.map((id) => D.DEMO_CHARTS[id]);
    const hostSong = D.DEMO_CHARTS[fm.hostTrackId];
    const matchById = Object.fromEntries(fix.matches.map((m) => [m.id, m]));

    const plateHtml = BM.playerPlate || ((playerObj, extraCls = '', outputVal = '', attrs = '') => `
      <div class="bm-plate ${extraCls}" ${attrs}>
        <b>${ctx.esc(playerObj?.checkInNo ?? '')}</b>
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
    const drop = 'M1360 421 Q1520 421 1520 638 H1190 Q1150 638 1150 700 V880 Q1150 910 1248 910';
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

    const drawCards = candidates.map((s, idx) => `
      <div class="rb-draw-card" data-de-cand="${idx}">
        <span class="rb-draw-idx">0${idx + 1}</span>
        <img src="${ctx.esc(s.art)}" alt="">
        <div class="rb-draw-text">
          <strong>${ctx.esc(s.title)}</strong>
          <small>${ctx.esc(s.artist)} · ${ctx.matchLevel(s)}</small>
        </div>
        <span class="rb-draw-action-tag" data-de-cand-tag="${idx}">POOL</span>
      </div>`).join('');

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
            <b class="bm-flight" style="offset-path:path('${d11LoseD}');opacity:0" data-d11-lose-jewel>17</b>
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
            <div class="bm-arrival" data-d14-win-arr style="opacity:0"><em>Grand Finals</em></div>
          </div>
          <div class="bm-route bm-purple bm-second" data-d14-lose style="--row:478px;opacity:0">
            <div class="bm-place" data-d14-place style="opacity:0">3rd <small>Eliminated</small></div>
            ${Array.from({ length: 12 }, (_, n) => `<i data-d14-shard="${n}" style="opacity:0;--dx:${40 + n * 14}px;--dy:${(n * 67) % 230 - 72}px;--spin:${n * 47}deg"></i>`).join('')}
          </div>
        </div>

        <div class="bm-action-cue" data-de-cue>${ctx.esc(D.STEPS.D1.prompt)}</div>
      </div>

      <!-- Featured Match Ban/Pick & 3-Track Totals Layer (D2-D8) -->
      <div class="rb-sel-panel" data-de-sel style="opacity:0;visibility:hidden">
        <div class="rb-sel-players">
          <div class="rb-sel-player" data-de-p1>
            <div class="rb-sel-pinfo">
              <span class="rb-seed-chip is-dark">Seed 3 · P1</span>
              ${checkInBadge(ctx, fm.p1.checkInNo, true)}
              <span class="rb-sel-pname">${ctx.esc(fm.p1.name)}</span>
            </div>
            <span class="rb-sel-ptotal" data-de-p1tot>—</span>
          </div>
          <div style="display:grid;place-items:center;gap:6px">
            <span class="rb-sel-vs">VS</span>
            <span class="rb-pass-hint" data-de-pass-chip>Bans optional · Pass allowed</span>
          </div>
          <div class="rb-sel-player" data-de-p2>
            <div class="rb-sel-pinfo">
              <span class="rb-seed-chip is-dark">Seed 6 · P2</span>
              ${checkInBadge(ctx, fm.p2.checkInNo, true)}
              <span class="rb-sel-pname">${ctx.esc(fm.p2.name)}</span>
            </div>
            <span class="rb-sel-ptotal" data-de-p2tot>—</span>
          </div>
        </div>

        <div class="rb-sel-grid">${drawCards}</div>

        <div class="rb-sel-slots">
          <div class="rb-slot-card" data-de-slot="0">
            <div class="rb-slot-art"><img class="jacket" src="${ctx.esc(D.DEMO_CHARTS['de-4'].art)}" alt="" style="opacity:0"></div>
            <div class="rb-slot-body">
              <small>Track 01 · P1 Pick</small>
              <strong data-de-slot-title="0">Pending</strong>
              <div class="rb-slot-scores" data-de-slot-sc="0" style="opacity:0">
                <span>P1: ${ctx.esc(ctx.R.formatScore(fm.p1TrackScores[0]))}</span>
                <span>P2: ${ctx.esc(ctx.R.formatScore(fm.p2TrackScores[0]))}</span>
              </div>
            </div>
          </div>

          <div class="rb-slot-card" data-de-slot="1">
            <div class="rb-slot-art"><img class="jacket" src="${ctx.esc(D.DEMO_CHARTS['de-22'].art)}" alt="" style="opacity:0"></div>
            <div class="rb-slot-body">
              <small>Track 02 · P2 Pick</small>
              <strong data-de-slot-title="1">Pending</strong>
              <div class="rb-slot-scores" data-de-slot-sc="1" style="opacity:0">
                <span>P1: ${ctx.esc(ctx.R.formatScore(fm.p1TrackScores[1]))}</span>
                <span>P2: ${ctx.esc(ctx.R.formatScore(fm.p2TrackScores[1]))}</span>
              </div>
            </div>
          </div>

          <div class="rb-slot-card is-locked" data-de-slot="2">
            <div class="rb-slot-art">
              <img class="lock" data-de-lock src="/assets/arcaea/song-select/song_cell_lock.png" alt="Locked">
              <img class="jacket" data-de-host-jacket src="${ctx.esc(hostSong.art)}" alt="" style="display:none">
            </div>
            <div class="rb-slot-body">
              <small>Track 03 · Host Secret Track</small>
              <strong data-de-slot-title="2">Secret Track (Locked)</strong>
              <div class="rb-slot-scores" data-de-slot-sc="2" style="opacity:0">
                <span>P1: ${ctx.esc(ctx.R.formatScore(fm.p1TrackScores[2]))}</span>
                <span>P2: ${ctx.esc(ctx.R.formatScore(fm.p2TrackScores[2]))}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function applyDoubleElim(root, stepId, rawT, ctx, opts = {}) {
    const D = ctx.D;
    const BM = ctx.BracketMap || {};
    const pos = BM.positions || OFFICIAL_POSITIONS;
    const fm = D.DE_FIXTURE.featuredMatch;
    const step = D.getStep(stepId);
    // Map elapsed server time to the choreography shared by the plates and paths.
    const t = briefingTime(stepId, rawT);
    const stepIdx = D.PLAN_A_SEQUENCE.indexOf(stepId);
    const d1Idx = D.PLAN_A_SEQUENCE.indexOf('D1');
    const rel = stepIdx - d1Idx; // 0:D1, 1..7:D2..D8, 8:D9, 9:D10, 10:D11, 11:D12, 12:D13, 13:D14

    const cueEl = root.querySelector('[data-de-cue]');
    if (cueEl && step) {
      const prior = rel === 9 ? D.STEPS.D9 : rel === 10 ? D.STEPS.D10 : null;
      const prompt = prior && t < 0.04 ? prior.prompt : step.prompt;
      if (cueEl.textContent !== prompt) cueEl.textContent = prompt;
      const change = prior ? seg(t, 0, 0.04) - glide(t, 0.04, 0.11) : 0;
      cueEl.style.opacity = String(1 - change);
      cueEl.style.transform = `translateX(${change * 24}px)`;
    }

    const bmEl = root.querySelector('[data-de-bm]');
    const shadeEl = root.querySelector('[data-de-shade]');
    const selPanel = root.querySelector('[data-de-sel]');

    // Track whether entering D9 directly from D8 so D8's selection modal fades smoothly without affecting D10->D9 or Replay
    const comingFromD8 = rel === 8 && prevAppliedStep === 'D8' && !opts.settled && rawT < 0.20;
    const isSelection = rel >= 1 && rel <= 7;
    if (selPanel) {
      let selOp = 0;
      if (isSelection) selOp = rel === 1 ? t : 1;
      else if (comingFromD8) selOp = lerp(1, 0, seg(t, 0, 0.20));
      selPanel.style.opacity = String(selOp);
      selPanel.style.visibility = selOp > 0.005 ? 'visible' : 'hidden';
    }
    if (bmEl) {
      const bmOp = isSelection ? (rel === 1 ? lerp(1, 0.16, t) : 0.16) : (comingFromD8 ? lerp(0.16, 1, seg(t, 0, 0.20)) : 1);
      bmEl.style.opacity = String(bmOp);
    }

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
      const ci = el.dataset.ci || '';
      const name = el.dataset.name || '—';
      if (bEl && bEl.textContent !== (populated ? ci : '')) bEl.textContent = populated ? ci : '';
      if (spanEl && spanEl.textContent !== (populated ? name : '—')) {
        spanEl.textContent = populated ? name : '—';
      }
      if (outEl && outEl.textContent !== (populated ? tag : '')) outEl.textContent = populated ? tag : '';
      el.classList.toggle('bm-empty', !populated);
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
      if (emEl) emEl.style.opacity = chromeOpacity != null ? String(chromeOpacity) : '1';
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
    const d11BgAlpha = rel === 10 ? (t <= 0.74 ? lerp(1, 0.08, seg(t, 0, 0.08)) : lerp(0.08, 1, seg(t, 0.76, 0.88))) : 1;

    const d14ReturnP = rel === 13 ? seg(t, 0.74, 0.88) : 0;
    const d14ZoomInP = rel === 13 ? (t <= 0.74 ? seg(t, 0, 0.18) : 1 - d14ReturnP) : 0;
    const d14BgAlpha = rel === 13 ? (t <= 0.74 ? lerp(1, 0.08, seg(t, 0, 0.18)) : lerp(0.08, 1, seg(t, 0.76, 0.88))) : 1;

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
      active: rel === 0 || (rel === 8 && t < 0.25),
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
    const wfTopAlpha = rel === 10 ? (t >= 0.76 ? seg(t, 0.76, 0.88) : d11BgAlpha) : 1;
    const wfBotAlpha = rel !== 10 || wfValeArrived ? 1 : 0;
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
            : neutral({ opacity: wfBotAlpha, transform: wfBotTransform, moving: rel === 10, target: rel === 10 })),
    });

    // ---- L-R2-M1 & L-R2-M2 ----
    const lr2Pop = rel >= 11 || (rel === 10 && t >= 0.93);
    const lr2MiraArrived = rel >= 11 || (rel === 10 && t >= 0.62);
    const lr2Done = rel >= 12 || (rel === 11 && t >= 0.24);
    const lr2VisOther = rel === 10 ? (t >= 0.76 ? seg(t, 0.76, 0.88) : d11BgAlpha) : focusBgAlpha;
    const lr2MiraAlpha = rel === 10 ? (lr2MiraArrived ? seg(t, 0.62, 0.71) : 0) : 1;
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
      active: rel === 11 && t < 0.70,
      p0: !lr2MiraArrived
        ? emptyPlate({ opacity: lr2VisOther })
        : (lr2Done
            ? winPlate()
            : neutral({ opacity: lr2MiraAlpha, transform: lr2MiraTransform, moving: rel === 10, target: rel === 10 })),
      p1: !lr2Pop ? emptyPlate({ opacity: lr2VisOther }) : (lr2Done ? outPlate('5th–6th', { opacity: lr2VisOther }) : neutral({ opacity: lr2VisOther })),
    });

    // ---- L-R3 ----
    const lr3Pop = rel >= 12 || (rel === 11 && t >= 0.58);
    const lr3PopAlpha = rel === 11 ? seg(t, 0.58, 0.70) : 1;
    const lr3Done = rel >= 13 || (rel === 12 && t >= 0.24);
    updateNode('L-R3', {
      visible: rel === 10 ? d11BgAlpha : focusBgAlpha,
      active: rel === 12 && t < 0.70,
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
      active: rel === 13 && t < 0.74,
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
    const gfTopAlpha = rel === 12 ? seg(t, 0.58, 0.70) : (rel === 13 ? d14BgAlpha : 1);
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
    showStub('W-F', rel < 10 || (rel === 10 && t < 0.88),
      rel === 9 ? 1 - seg(t, 0.16, 0.20) + seg(t, 0.65, 0.75) : 1);
    showStub('L-R2', rel < 10 || (rel === 10 && t < 0.88));
    showStub('L-R3', rel < 11 || (rel === 11 && t < 0.72));
    showStub('L-F', rel < 12 || (rel === 12 && t < 0.72));
    showStub('GF', rel < 12 || (rel === 12 && t < 0.72));

    const d9Guide = root.querySelector('[data-guide="d9"]');
    if (d9Guide) {
      if (rel === 8) {
        setSvgStroke(d9Guide, true, poolDraw, 1);
      } else if (rel === 9) {
        const ret = glide(t, 0.00, 0.16);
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

        const pWinDraw = glide(t, 0.22, 0.36);
        setVis(winRoute, t >= 0.22 ? (t <= 0.72 ? 1 : 1 - d11FocusOutP) : 0);
        setSvgStroke(winPath, t >= 0.22, pWinDraw, 1);
        if (winJewel) {
          winJewel.style.offsetDistance = `${(pWinDraw * 100).toFixed(1)}%`;
          winJewel.style.opacity = String(t >= 0.22 && t <= 0.46 ? Math.min(seg(t, 0.22, 0.26), 1 - seg(t, 0.36, 0.378)) : 0);
        }
        if (winArr) winArr.style.opacity = String(t >= 0.36 ? (t <= 0.72 ? seg(t, 0.36, 0.45) : 1 - d11FocusOutP) : 0);

        const pLoseDraw = glide(t, 0.48, 0.70);
        setVis(loseRoute, t >= 0.46 ? (t <= 0.72 ? 1 : 1 - d11FocusOutP) : 0);
        setSvgStroke(losePath, t >= 0.46, pLoseDraw, 1);
        if (loseJewel) {
          loseJewel.style.offsetDistance = `${(pLoseDraw * 100).toFixed(1)}%`;
          loseJewel.style.opacity = String(t >= 0.48 && t <= 0.72 ? Math.min(seg(t, 0.48, 0.52), 1 - seg(t, 0.655, 0.70)) : 0);
        }
        if (loseArr) loseArr.style.opacity = String(t >= 0.62 ? (t <= 0.72 ? seg(t, 0.62, 0.70) : 1 - d11FocusOutP) : 0);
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

    resultFlash(root.querySelector('[data-de-p1]'), 'win', rel === 7 ? (rawT - 0.75) / 0.24 : 0);
    resultFlash(root.querySelector('[data-de-p2]'), 'drop', rel === 7 ? (rawT - 0.75) / 0.24 : 0);
    // Selection detail states (D2..D8)
    if (isSelection) {
      const p2Pass = Boolean(opts.passBan2);
      const passChip = root.querySelector('[data-de-pass-chip]');
      if (passChip) {
        if (rel === 3 && p2Pass) {
          passChip.textContent = 'P2 Ban · PASS (Skipped)';
          passChip.classList.add('is-active');
        } else if (rel === 2 || rel === 3) {
          passChip.textContent = 'Pass option available (Optional ban)';
          passChip.classList.toggle('is-active', rel === 3 && p2Pass);
        } else {
          passChip.textContent = '8 Drawn Pool · Track 3 Secret';
          passChip.classList.remove('is-active');
        }
      }

      root.querySelectorAll('[data-de-cand]').forEach((card, idx) => {
        const tag = root.querySelector(`[data-de-cand-tag="${idx}"]`);
        const bannedP1 = rel >= 2 && idx === fm.p1BanIndex;
        const bannedP2 = rel >= 3 && !p2Pass && idx === fm.p2BanIndex;
        const pickedP1 = rel >= 4 && idx === fm.p1PickIndex;
        const pickedP2 = rel >= 5 && idx === fm.p2PickIndex;
        card.classList.toggle('is-banned', bannedP1 || bannedP2);
        card.classList.toggle('is-picked', pickedP1 || pickedP2);
        if (tag) {
          if (bannedP1) tag.textContent = 'P1 BAN';
          else if (bannedP2) tag.textContent = 'P2 BAN';
          else if (pickedP1) tag.textContent = 'P1 PICK · T1';
          else if (pickedP2) tag.textContent = 'P2 PICK · T2';
          else tag.textContent = rel <= 3 && (idx === 1 || idx === 4) ? 'CANDIDATE' : 'POOL';
        }
      });

      const slot0Img = root.querySelector('[data-de-slot="0"] img.jacket');
      const slot0Title = root.querySelector('[data-de-slot-title="0"]');
      const slot1Img = root.querySelector('[data-de-slot="1"] img.jacket');
      const slot1Title = root.querySelector('[data-de-slot-title="1"]');
      const lockIcon = root.querySelector('[data-de-lock]');
      const hostJacket = root.querySelector('[data-de-host-jacket]');
      const slot2Title = root.querySelector('[data-de-slot-title="2"]');
      const slot2Card = root.querySelector('[data-de-slot="2"]');

      if (slot0Img && slot0Title) {
        const has1 = rel >= 4;
        slot0Img.style.opacity = has1 ? (rel === 4 ? String(t) : '1') : '0';
        slot0Title.textContent = has1 ? D.DEMO_CHARTS['de-4'].title : 'Pending (P1 Pick)';
      }
      if (slot1Img && slot1Title) {
        const has2 = rel >= 5;
        slot1Img.style.opacity = has2 ? (rel === 5 ? String(t) : '1') : '0';
        slot1Title.textContent = has2 ? D.DEMO_CHARTS['de-22'].title : 'Pending (P2 Pick)';
      }
      if (lockIcon && hostJacket && slot2Title && slot2Card) {
        const revealedHost = rel >= 6;
        lockIcon.style.display = revealedHost ? 'none' : 'block';
        hostJacket.style.display = revealedHost ? 'block' : 'none';
        hostJacket.style.opacity = revealedHost ? (rel === 6 ? String(t) : '1') : '0';
        slot2Card.classList.toggle('is-locked', !revealedHost);
        slot2Title.textContent = revealedHost ? D.DEMO_CHARTS[fm.hostTrackId].title : 'Secret Track (Locked)';
      }

      const showTotals = rel >= 7; // D8
      const pScore = showTotals ? easeOutCubic(rawT / 0.72) : 0;
      root.querySelectorAll('[data-de-slot-sc]').forEach((el) => {
        el.style.opacity = showTotals ? String(seg(t, 0, 0.4)) : '0';
      });
      const p1Tot = root.querySelector('[data-de-p1tot]');
      const p2Tot = root.querySelector('[data-de-p2tot]');
      const p1Card = root.querySelector('[data-de-p1]');
      if (p1Tot) p1Tot.textContent = showTotals ? ctx.R.formatScore(Math.round(fm.p1Total * pScore)) : '—';
      if (p2Tot) p2Tot.textContent = showTotals ? ctx.R.formatScore(Math.round(fm.p2Total * pScore)) : '—';
      if (p1Card) p1Card.classList.toggle('is-winner', showTotals && rawT > 0.75);
    }

    if (!comingFromD8) prevAppliedStep = stepId;
  }

  // ===================== CHAPTER 4: GRAND FINAL (F1-F9) =====================
  function buildGrandFinalDom(ctx, confirmedPlan) {
    const D = ctx.D;
    const gf = D.DE_FIXTURE.grandFinal;
    const candidates = gf.candidateIds.map((id) => D.DEMO_CHARTS[id]);
    const hostSong = D.DEMO_CHARTS[gf.hostTrackId];
    const planSummary = confirmedPlan === 'plan-b'
      ? 'Plan B (>20): Odd→Group A / Even→Group B · Top 4 each interleave A1, B1... → Top 8'
      : 'Plan A (≤20): Stage 1 Top 4 → Seeds 1–4 · Others Fresh Revival Top 4 → Seeds 5–8';

    const drawCards = candidates.map((s, idx) => `
      <div class="rb-draw-card" data-gf-cand="${idx}">
        <span class="rb-draw-idx">0${idx + 1}</span>
        <img src="${ctx.esc(s.art)}" alt="">
        <div class="rb-draw-text">
          <strong>${ctx.esc(s.title)}</strong>
          <small>${ctx.esc(s.artist)} · ${ctx.matchLevel(s)}</small>
        </div>
        <span class="rb-draw-action-tag" data-gf-cand-tag="${idx}">FINAL 8</span>
      </div>`).join('');

    return `<div class="rb-de-wrap">
      <!-- Bracket convergence stage (F1, F2) -->
      <div class="rb-bracket-canvas" data-gf-stage>
        <svg class="rb-bm-svg" viewBox="0 0 1728 844" aria-hidden="true">
          <path data-gf-path="p1" d="M 480 216 C 640 216, 700 320, 820 320" stroke="#91f8ff" stroke-width="4" fill="none" stroke-dasharray="400" />
          <path data-gf-path="p2" d="M 480 426 C 640 426, 700 370, 820 370" stroke="#ff6389" stroke-width="4" fill="none" stroke-dasharray="400" />
        </svg>

        <div class="rb-bm-node is-focus" data-gf-winnode style="left:120px;top:160px;width:360px">
          <div class="rb-bm-node-hdr"><span>Winners’ Champion</span><span>No Loss Yet</span></div>
          <div class="rb-bm-row is-hero">
            <span class="rb-bm-seed">S${gf.p1.seed}</span>
            <span class="rb-bm-name">${ctx.esc(gf.p1.name)}</span>
            <span class="rb-bm-ci">#${gf.p1.checkInNo}</span>
          </div>
        </div>

        <div class="rb-bm-node is-losers is-focus" data-gf-losenode style="left:120px;top:370px;width:360px">
          <div class="rb-bm-node-hdr"><span>Losers’ Champion</span><span>Survived Losers Final</span></div>
          <div class="rb-bm-row is-hero-drop">
            <span class="rb-bm-seed" style="color:#ff9ab2">S${gf.p2.seed}</span>
            <span class="rb-bm-name">${ctx.esc(gf.p2.name)}</span>
            <span class="rb-bm-ci">#${gf.p2.checkInNo}</span>
          </div>
        </div>

        <div class="rb-bm-node is-focus" data-gf-mainnode style="left:820px;top:256px;width:440px">
          <div class="rb-bm-node-hdr"><span>Grand Final</span><span>One Match · No Reset</span></div>
          <div class="rb-bm-row" data-gf-m1>
            <span class="rb-bm-seed">W</span>
            <span class="rb-bm-name" data-gf-m1name>TBD</span>
            <span class="rb-bm-ci" data-gf-m1ci></span>
          </div>
          <div class="rb-bm-row" data-gf-m2>
            <span class="rb-bm-seed" style="color:#ff9ab2">L</span>
            <span class="rb-bm-name" data-gf-m2name>TBD</span>
            <span class="rb-bm-ci" data-gf-m2ci></span>
          </div>
        </div>

        <div class="rb-podium-card is-third" data-gf-third style="position:absolute;left:120px;top:560px;width:460px;box-sizing:border-box">
          <div class="rb-podium-place">3rd Place · Confirmed</div>
          <div style="display:flex;align-items:center;gap:14px">
            ${checkInBadge(ctx, gf.podium.third.checkInNo, true)}
            <span class="rb-podium-name" style="font-size:34px">${ctx.esc(gf.podium.third.name)}</span>
          </div>
          <div class="rb-podium-note">Losers Final runner-up finishes 3rd Place.</div>
        </div>
      </div>

      <!-- Final 8 Audience Selection (F3-F6, zero bans) -->
      <div class="rb-sel-panel" data-gf-sel style="opacity:0">
        <div class="rb-sel-players">
          <div class="rb-sel-player">
            <div class="rb-sel-pinfo">
              <span class="rb-seed-chip is-dark">Winners’ Champ</span>
              ${checkInBadge(ctx, gf.p1.checkInNo, true)}
              <span class="rb-sel-pname">${ctx.esc(gf.p1.name)}</span>
            </div>
          </div>
          <div style="display:grid;place-items:center;gap:6px">
            <span class="rb-sel-vs">GRAND FINAL</span>
            <span class="rb-pass-hint is-active">No Player Bans · Final 8 Pool</span>
          </div>
          <div class="rb-sel-player">
            <div class="rb-sel-pinfo">
              <span class="rb-seed-chip is-dark" style="border-color:#ff6389;color:#ff9ab2">Losers’ Champ</span>
              ${checkInBadge(ctx, gf.p2.checkInNo, true)}
              <span class="rb-sel-pname">${ctx.esc(gf.p2.name)}</span>
            </div>
          </div>
        </div>

        <div class="rb-sel-grid">${drawCards}</div>

        <div class="rb-sel-slots">
          <div class="rb-slot-card">
            <div class="rb-slot-art"><img class="jacket" data-gf-s0img src="${ctx.esc(D.DEMO_CHARTS['de-15'].art)}" alt="" style="opacity:0"></div>
            <div class="rb-slot-body">
              <small>Track 01 · Audience Pick 1</small>
              <strong data-gf-s0title>Pending</strong>
            </div>
          </div>
          <div class="rb-slot-card">
            <div class="rb-slot-art"><img class="jacket" data-gf-s1img src="${ctx.esc(D.DEMO_CHARTS['de-16'].art)}" alt="" style="opacity:0"></div>
            <div class="rb-slot-body">
              <small>Track 02 · Audience Pick 2</small>
              <strong data-gf-s1title>Pending</strong>
            </div>
          </div>
          <div class="rb-slot-card is-locked" data-gf-s2card>
            <div class="rb-slot-art">
              <img class="lock" data-gf-lock src="/assets/arcaea/song-select/song_cell_lock.png" alt="Locked">
              <img class="jacket" data-gf-host-jacket src="${ctx.esc(hostSong.art)}" alt="" style="display:none">
            </div>
            <div class="rb-slot-body">
              <small>Track 03 · Host Pick</small>
              <strong data-gf-s2title>Pending Host Pick</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- One Final Totals (F7) -->
      <div class="rb-gf-podium-layer" data-gf-match-layer style="opacity:0">
        <div class="rb-gf-match-panel">
          <div class="rb-no-reset-pill">One Grand Final · No Bracket Reset</div>
          <div class="rb-sel-players" style="gap:34px">
            <div class="rb-sel-player" data-gf-runner>
              <div class="rb-sel-pinfo">
                <span class="rb-seed-chip is-dark">Winners’ Champ</span>
                ${checkInBadge(ctx, gf.p1.checkInNo, true)}
                <span class="rb-sel-pname">${ctx.esc(gf.p1.name)}</span>
              </div>
              <span class="rb-sel-ptotal" data-gf-p1tot style="color:#d8c8ee">—</span>
            </div>
            <span class="rb-sel-vs">VS</span>
            <div class="rb-sel-player" data-gf-winnerbox>
              <div class="rb-sel-pinfo">
                <span class="rb-seed-chip is-dark" data-gf-result>Losers’ Champ</span>
                ${checkInBadge(ctx, gf.p2.checkInNo, true)}
                <span class="rb-sel-pname">${ctx.esc(gf.p2.name)}</span>
              </div>
              <span class="rb-sel-ptotal" data-gf-p2tot>—</span>
            </div>
          </div>
          <div class="rb-podium-note" style="text-align:center;font-size:23px">
            The higher three-track total wins the championship.
          </div>
        </div>
      </div>

      <!-- Final Podium (F8) -->
      <div class="rb-gf-podium-layer" data-gf-podium-layer style="opacity:0">
        <div class="rb-podium-grid">
          <div class="rb-podium-card is-second">
            <div class="rb-podium-place">2nd · Runner-Up</div>
            <div style="display:flex;align-items:center;gap:14px">${checkInBadge(ctx, gf.podium.second.checkInNo, true)}<span class="rb-podium-name">${ctx.esc(gf.podium.second.name)}</span></div>
            <div class="rb-podium-note">Winners’ Champion · First defeat ends GF cleanly.</div>
          </div>
          <div class="rb-podium-card is-first">
            <div class="rb-podium-place">1st · Champion</div>
            <div style="display:flex;align-items:center;gap:14px">${checkInBadge(ctx, gf.podium.first.checkInNo, true)}<span class="rb-podium-name">${ctx.esc(gf.podium.first.name)}</span></div>
            <div class="rb-podium-note">Losers’ Champion · Wins single Grand Final.</div>
          </div>
          <div class="rb-podium-card is-third">
            <div class="rb-podium-place">3rd Place</div>
            <div style="display:flex;align-items:center;gap:14px">${checkInBadge(ctx, gf.podium.third.checkInNo, true)}<span class="rb-podium-name">${ctx.esc(gf.podium.third.name)}</span></div>
            <div class="rb-podium-note">Losers Final finalist.</div>
          </div>
        </div>
      </div>

      <!-- F9 Summary Flow (Light Return) -->
      <div class="rb-f9-summary" data-gf-f9 style="opacity:0">
        <div class="rb-f9-flow">
          <div class="rb-f9-card">
            <span class="rb-seed-chip">01 · Qualifiers</span>
            <h3>Qualifiers</h3>
            <div class="rb-f9-bullet">${ctx.esc(planSummary)}</div>
            <div class="rb-f9-bullet">3 assigned tracks per round</div>
          </div>
          <div class="rb-f9-card">
            <span class="rb-seed-chip">02 · Top 8</span>
            <h3>Top 8 Seeds</h3>
            <div class="rb-f9-bullet">Seeds 1–8 seeded cleanly into R1: 1v8, 2v7, 3v6, 4v5</div>
            <div class="rb-f9-bullet">Dynamic high-vs-low reseeding every round</div>
          </div>
          <div class="rb-f9-card">
            <span class="rb-seed-chip">03 · Bracket</span>
            <h3>Double Elimination</h3>
            <div class="rb-f9-bullet">1st match loss → Drops to Losers</div>
            <div class="rb-f9-bullet is-rose">2nd match loss → Out</div>
          </div>
          <div class="rb-f9-card">
            <span class="rb-seed-chip">04 · Grand Final</span>
            <h3>Grand Final</h3>
            <div class="rb-f9-bullet">2 Audience Picks + 1 Host Pick (No Bans)</div>
            <div class="rb-f9-bullet is-rose">One final match · No reset</div>
          </div>
        </div>
        <div class="rb-f9-podium-strip">
          <div style="display:flex;align-items:center;gap:14px">
            <span class="rb-seed-chip">Champion</span>
            ${checkInBadge(ctx, gf.podium.first.checkInNo)}
            <strong style="font:500 26px var(--arc-font-ui);color:#382143">${ctx.esc(gf.podium.first.name)}</strong>
          </div>
          <div style="display:flex;align-items:center;gap:14px">
            <span class="rb-seed-chip" style="color:#745388;border-color:rgba(116,83,136,.35);background:rgba(116,83,136,.1)">Runner-up</span>
            ${checkInBadge(ctx, gf.podium.second.checkInNo)}
            <strong style="font:500 26px var(--arc-font-ui);color:#382143">${ctx.esc(gf.podium.second.name)}</strong>
          </div>
          <div style="display:flex;align-items:center;gap:14px">
            <span class="rb-seed-chip" style="color:#a3184a;border-color:rgba(163,24,74,.35);background:rgba(163,24,74,.08)">3rd Place</span>
            ${checkInBadge(ctx, gf.podium.third.checkInNo)}
            <strong style="font:500 26px var(--arc-font-ui);color:#382143">${ctx.esc(gf.podium.third.name)}</strong>
          </div>
        </div>
      </div>
    </div>`;
  }

  function applyGrandFinal(root, rbRoot, stepId, rawT, ctx) {
    const D = ctx.D;
    const gf = D.DE_FIXTURE.grandFinal;
    const t = smoothstep(rawT);
    const num = Number(stepId.slice(1)); // 1..9

    // Light transition at F9 ("收尾回 Light" + "终局缩回")
    const lightWeight = num === 9 ? t : 0;
    rbRoot.style.setProperty('--rb-light-weight', String(lightWeight));

    const stage = root.querySelector('[data-gf-stage]');
    const thirdCard = root.querySelector('[data-gf-third]');
    const winNode = root.querySelector('[data-gf-winnode]');
    const loseNode = root.querySelector('[data-gf-losenode]');
    const mainNode = root.querySelector('[data-gf-mainnode]');
    const p1Path = root.querySelector('[data-gf-path="p1"]');
    const p2Path = root.querySelector('[data-gf-path="p2"]');
    const sel = root.querySelector('[data-gf-sel]');
    const matchLayer = root.querySelector('[data-gf-match-layer]');
    const podiumLayer = root.querySelector('[data-gf-podium-layer]');
    const f9Layer = root.querySelector('[data-gf-f9]');

    const showBracketStage = num <= 2;
    if (stage) {
      stage.style.opacity = num <= 2 ? '1' : (num === 3 ? String(lerp(1, 0.14, t)) : '0');
    }
    if (thirdCard) {
      thirdCard.style.opacity = num === 1 ? String(t) : (num === 2 ? '1' : '0');
      thirdCard.style.transform = num === 1 ? `translate3d(0, ${lerp(24, 0, t)}px, 0)` : 'none';
    }

    if (num === 1) {
      if (winNode) winNode.style.opacity = '0.28';
      if (loseNode) loseNode.style.opacity = '0.28';
      if (mainNode) mainNode.style.opacity = '0.32';
      if (p1Path) p1Path.style.opacity = '0';
      if (p2Path) p2Path.style.opacity = '0';
    } else if (num >= 2 && num <= 7) {
      if (winNode) winNode.style.opacity = '1';
      if (loseNode) loseNode.style.opacity = '1';
      if (mainNode) mainNode.style.opacity = '1';
      if (p1Path) {
        p1Path.style.opacity = '1';
        p1Path.style.strokeDashoffset = num === 2 ? String((1 - seg(t, 0.1, 0.85)) * 400) : '0';
      }
      if (p2Path) {
        p2Path.style.opacity = '1';
        p2Path.style.strokeDashoffset = num === 2 ? String((1 - seg(t, 0.2, 0.92)) * 400) : '0';
      }
      const populated = num > 2 || t > 0.65;
      const m1n = root.querySelector('[data-gf-m1name]');
      const m1c = root.querySelector('[data-gf-m1ci]');
      const m2n = root.querySelector('[data-gf-m2name]');
      const m2c = root.querySelector('[data-gf-m2ci]');
      if (m1n) m1n.textContent = populated ? gf.p1.name : 'Pending';
      if (m1c) m1c.textContent = populated ? `#${gf.p1.checkInNo}` : '';
      if (m2n) m2n.textContent = populated ? gf.p2.name : 'Pending';
      if (m2c) m2c.textContent = populated ? `#${gf.p2.checkInNo}` : '';
    }

    // F3..F6 Selection modal
    const inSel = num >= 3 && num <= 6;
    if (sel) {
      sel.style.opacity = inSel ? (num === 3 ? String(t) : '1') : (num === 7 ? String(lerp(1, 0, seg(t, 0, 0.35))) : '0');
    }
    if (inSel) {
      root.querySelectorAll('[data-gf-cand]').forEach((card, idx) => {
        const tag = root.querySelector(`[data-gf-cand-tag="${idx}"]`);
        const pick1 = num >= 4 && idx === gf.aud1Index;
        const pick2 = num >= 5 && idx === gf.aud2Index;
        card.classList.toggle('is-picked', pick1 || pick2);
        if (tag) tag.textContent = pick1 ? 'AUDIENCE 1' : pick2 ? 'AUDIENCE 2' : 'FINAL 8';
      });
      const s0img = root.querySelector('[data-gf-s0img]');
      const s0t = root.querySelector('[data-gf-s0title]');
      const s1img = root.querySelector('[data-gf-s1img]');
      const s1t = root.querySelector('[data-gf-s1title]');
      const lock = root.querySelector('[data-gf-lock]');
      const hj = root.querySelector('[data-gf-host-jacket]');
      const s2t = root.querySelector('[data-gf-s2title]');
      const s2c = root.querySelector('[data-gf-s2card]');

      if (s0img && s0t) {
        s0img.style.opacity = num >= 4 ? (num === 4 ? String(t) : '1') : '0';
        s0t.textContent = num >= 4 ? D.DEMO_CHARTS['de-15'].title : 'Pending (Audience Pick 1)';
      }
      if (s1img && s1t) {
        s1img.style.opacity = num >= 5 ? (num === 5 ? String(t) : '1') : '0';
        s1t.textContent = num >= 5 ? D.DEMO_CHARTS['de-16'].title : 'Pending (Audience Pick 2)';
      }
      if (lock && hj && s2t && s2c) {
        const rev = num >= 6;
        lock.style.display = rev ? 'none' : 'block';
        hj.style.display = rev ? 'block' : 'none';
        hj.style.opacity = rev ? (num === 6 ? String(t) : '1') : '0';
        s2c.classList.toggle('is-locked', !rev);
        s2t.textContent = rev ? D.DEMO_CHARTS[gf.hostTrackId].title : 'Pending Host Pick';
      }
    }

    // F7 Totals layer
    if (matchLayer) {
      matchLayer.style.opacity = num === 7 ? String(seg(t, 0.1, 0.6)) : (num === 8 ? String(lerp(1, 0, seg(t, 0, 0.35))) : '0');
      matchLayer.style.transform = num === 7 ? `scale(${lerp(0.96, 1, t)})` : 'none';
      const confirmed = num > 7 || (num === 7 && rawT >= 0.70);
      const result = root.querySelector('[data-gf-result]');
      if (result) result.textContent = confirmed ? 'Champion' : 'Losers’ Champ';
      root.querySelector('[data-gf-winnerbox]')?.classList.toggle('is-winner', confirmed);
      const pulse = num === 7 ? (rawT - 0.70) / 0.29 : 0;
      resultFlash(root.querySelector('[data-gf-winnerbox]'), 'win', pulse);
      resultFlash(root.querySelector('[data-gf-runner]'), 'out', pulse);
      const pScore = num === 7 ? easeOutCubic(rawT / 0.68) : 1;
      const p1t = root.querySelector('[data-gf-p1tot]');
      const p2t = root.querySelector('[data-gf-p2tot]');
      if (p1t) p1t.textContent = ctx.R.formatScore(Math.round(gf.p1Total * pScore));
      if (p2t) p2t.textContent = ctx.R.formatScore(Math.round(gf.p2Total * pScore));
    }

    // F8 Podium layer -> F9 shrinks gracefully out as F9 Light recap appears ("终局缩回")
    if (podiumLayer) {
      if (num === 8) {
        podiumLayer.style.opacity = String(seg(t, 0.1, 0.65));
        podiumLayer.style.transform = `translate3d(0, ${lerp(22, 0, t)}px, 0) scale(${lerp(0.96, 1, t)})`;
      } else if (num === 9) {
        podiumLayer.style.opacity = String(lerp(1, 0, seg(t, 0.05, 0.52)));
        podiumLayer.style.transform = `translate3d(0, ${lerp(0, 140, t)}px, 0) scale(${lerp(1, 0.72, t)})`;
      } else {
        podiumLayer.style.opacity = '0';
      }
    }

    if (f9Layer) {
      if (num === 9) {
        f9Layer.style.opacity = String(seg(t, 0.25, 0.82));
        f9Layer.style.transform = `scale(${lerp(0.95, 1, t)})`;
      } else {
        f9Layer.style.opacity = '0';
      }
    }
  }

  // ===================== PUBLIC LIFECYCLE (render / mount / sync) =====================
  function applyStateToRoot(viewport, st, ctx) {
    const D = ctx.D;
    const rb = viewport.querySelector('.rb');
    if (!rb) return;
    const b = st?.broadcast?.briefing || {};
    const stepId = D.getStep(b.stepId) ? b.stepId : 'O1';
    const step = D.getStep(stepId);
    const plan = resolvePlan(st, D);
    const chapter = D.getChapter(stepId);

    rb.dataset.step = stepId;
    rb.dataset.plan = plan || '';

    const rightText = chapter.id === 'overview'
      ? (plan ? (plan === 'plan-a' ? 'Plan A' : 'Plan B') : '')
      : chapter.id === 'qualifiers'
        ? (plan === 'plan-b' ? 'Plan B' : 'Plan A')
        : chapter.id === 'double-elimination'
          ? 'Top 8'
          : (stepId === 'F9' ? (plan === 'plan-b' ? 'Plan B' : 'Plan A') : 'Finals');

    const topSpan = rb.querySelector('.rb-topbar-wrap .arc-topbar span');
    const topStrong = rb.querySelector('.rb-topbar-wrap .arc-topbar strong');
    if (topStrong) topStrong.textContent = stepId === 'F9' ? 'Tournament Rules' : chapter.label;
    if (topSpan) topSpan.textContent = rightText;

    const promptText = rb.querySelector('.rb-prompt-text');
    if (promptText) promptText.textContent = step.prompt;

    const stage = rb.querySelector('.rb-stage');
    if (!stage) return;

    const duration = D.stepDuration(stepId, ctx.cfg.reducedMotion);
    let rawT = 1;
    if (!b.settled && !ctx.cfg.reducedMotion && duration > 0 && Number.isFinite(b.startedAt)) {
      const elapsed = Math.max(0, ctx.now() - b.startedAt);
      rawT = clamp(elapsed / duration, 0, 1);
    }

    if (chapter.id === 'overview') {
      rb.style.setProperty('--rb-light-weight', '1');
      applyOverview(stage, stepId, rawT, plan);
      prevAppliedStep = stepId;
    } else if (chapter.id === 'qualifiers') {
      rb.style.setProperty('--rb-light-weight', '1');
      if (plan === 'plan-b' && stepId.startsWith('B')) applyPlanB(stage, stepId, rawT, ctx);
      else applyPlanA(stage, stepId, rawT, ctx);
      prevAppliedStep = stepId;
    } else if (chapter.id === 'double-elimination') {
      rb.style.setProperty('--rb-light-weight', '0');
      applyDoubleElim(stage, stepId, rawT, ctx, {
        passBan2: Boolean(b.passBan2),
        settled: Boolean(b.settled),
      });
    } else if (chapter.id === 'grand-final') {
      applyGrandFinal(stage, rb, stepId, rawT, ctx);
      prevAppliedStep = stepId;
    }

    return rawT;
  }

  function startMotionLoop(viewport, st, ctx) {
    const b = st?.broadcast?.briefing || {};
    const stepId = ctx.D.getStep(b.stepId) ? b.stepId : 'O1';
    const plan = resolvePlan(st, ctx.D) || '';
    const key = `${b.sessionId || ''}:${plan}:${stepId}:${b.seq || 0}:${b.startedAt || 0}:${b.settled ? 1 : 0}:${b.passBan2 ? 1 : 0}:${ctx.cfg.reducedMotion ? 1 : 0}`;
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
    const b = st?.broadcast?.briefing || {};
    if (chapter.id === 'overview') return buildOverviewDom(ctx, plan);
    if (chapter.id === 'qualifiers') {
      return (plan === 'plan-b' || stepId.startsWith('B')) ? buildPlanBDom(ctx) : buildPlanADom(ctx);
    }
    if (chapter.id === 'double-elimination') return buildDoubleElimDom(ctx, b);
    return buildGrandFinalDom(ctx, plan);
  }

  function render(st, ctx) {
    const D = ctx.D;
    const b = st?.broadcast?.briefing || {};
    const stepId = D.getStep(b.stepId) ? b.stepId : 'O1';
    const step = D.getStep(stepId);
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
      <div class="rb-prompt-bar"><div class="rb-prompt-pill"><i class="rb-prompt-diamond"></i><span class="rb-prompt-text">${ctx.esc(step.prompt)}</span></div></div>
      <div class="rb-stage" data-stage-chapter="${ctx.esc(chapter.id)}">${inner}</div>
    </div>`;
  }

  function mount(viewport, st, ctx) {
    const token = ++prepareToken;
    const b = st?.broadcast?.briefing || {};
    const stepId = ctx.D.getStep(b.stepId) ? b.stepId : 'O1';
    const fm = ctx.D.DE_FIXTURE.featuredMatch;
    const urls = [
      ...DE_BRACKET_ASSETS,
      ...fm.candidateIds.map((id) => ctx.D.DEMO_CHARTS[id]?.art).filter(Boolean),
      ctx.D.DEMO_CHARTS[fm.hostTrackId]?.art,
    ].filter(Boolean);
    preloadAssets(urls, token, () => {
      if (viewport.querySelector('.rb .bm')) ctx.BracketMap?.fit?.(viewport);
    });
    if (viewport.querySelector('.rb .bm')) ctx.BracketMap?.fit?.(viewport);
    startMotionLoop(viewport, st, ctx);
  }

  function sync(viewport, st, ctx) {
    const rb = viewport.querySelector('.rb');
    const b = st?.broadcast?.briefing || {};
    const stepId = ctx.D.getStep(b.stepId) ? b.stepId : 'O1';
    const plan = resolvePlan(st, ctx.D) || '';
    const chapter = ctx.D.getChapter(stepId);
    const currentStagePlan = rb?.dataset.plan || '';
    if (!rb || rb.dataset.chapter !== chapter.id || (chapter.id === 'qualifiers' && plan && currentStagePlan !== plan)) {
      stop();
      const stageEl = rb?.querySelector('.rb-stage');
      if (rb && stageEl && typeof stageEl.innerHTML === 'string' && prevRenderChapter === rb.dataset.chapter) {
        // Reuse persistent background & header nodes smoothly across cut/reduced chapter transitions
        rb.dataset.chapter = chapter.id;
        rb.dataset.plan = plan || '';
        stageEl.dataset.stageChapter = chapter.id;
        stageEl.innerHTML = buildChapterInner(st, ctx, chapter, stepId, plan);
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
