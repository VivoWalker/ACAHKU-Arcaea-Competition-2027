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

  let rafId = 0;
  let activeKey = null;

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    activeKey = null;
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
    // Top 4 (Nori, Ember, Mira #17, Vale) + Stage 1 #5..#9 (Aoi #104, Rin, Echo, Sora, Lyn) + Hana #2 (Revival #5)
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
  function buildDoubleElimDom(ctx, opts = {}) {
    const fix = ctx.D.DE_FIXTURE;
    const pBySeed = Object.fromEntries(fix.top8.map((p) => [p.seed, p]));
    const fm = fix.featuredMatch;
    const candidates = fm.candidateIds.map((id) => ctx.D.DEMO_CHARTS[id]);
    const hostSong = ctx.D.DEMO_CHARTS[fm.hostTrackId];

    const matchBox = (id, titleText, x, y, p1Seed, p2Seed, extraClass = '') => {
      const p1 = p1Seed ? pBySeed[p1Seed] : null;
      const p2 = p2Seed ? pBySeed[p2Seed] : null;
      return `<div class="rb-bm-node ${extraClass}" data-de-node="${id}" style="left:${x}px;top:${y}px;width:292px">
        <div class="rb-bm-node-hdr"><span>${ctx.esc(id)}</span><span>${ctx.esc(titleText)}</span></div>
        <div class="rb-bm-row" data-de-row="${id}-p1">
          <span class="rb-bm-seed">${p1 ? `S${p1.seed}` : 'TBD'}</span>
          <span class="rb-bm-name">${ctx.esc(p1 ? p1.name : 'Pending')}</span>
          <span class="rb-bm-ci">${p1 ? `#${p1.checkInNo}` : ''}</span>
        </div>
        <div class="rb-bm-row" data-de-row="${id}-p2">
          <span class="rb-bm-seed">${p2 ? `S${p2.seed}` : 'TBD'}</span>
          <span class="rb-bm-name">${ctx.esc(p2 ? p2.name : 'Pending')}</span>
          <span class="rb-bm-ci">${p2 ? `#${p2.checkInNo}` : ''}</span>
        </div>
      </div>`;
    };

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
      <div class="rb-bracket-canvas" data-de-canvas>
        <svg class="rb-bm-svg" viewBox="0 0 1728 844" aria-hidden="true">
          <path data-de-path="d9" d="M 292 294 L 398 220" stroke="#91f8ff" stroke-width="3.5" fill="none" stroke-dasharray="140" />
          <path data-de-path="d10w" d="M 292 82 L 400 132 M 292 188 L 400 132 M 292 294 L 400 304 M 292 400 L 400 304" stroke="rgba(145,248,255,0.48)" stroke-width="2" fill="none" />
          <path data-de-path="d11" d="M 546 356 Q 546 430 574 430 L 574 666 Q 574 686 594 686 L 610 686" stroke="#ff6389" stroke-width="4" fill="none" stroke-dasharray="540" />
          <path data-de-path="d12" d="M 902 686 C 940 686, 940 622, 980 622" stroke="#91f8ff" stroke-width="3.5" fill="none" stroke-dasharray="140" />
          <path data-de-path="d13" d="M 1272 622 L 1350 622" stroke="#91f8ff" stroke-width="3.5" fill="none" stroke-dasharray="90" />
          <path data-de-path="d14" d="M 1496 658 L 1496 712" stroke="#ff6389" stroke-width="4" fill="none" stroke-dasharray="70" />
        </svg>

        <div class="rb-bm-label" style="left:0;top:2px;width:292px">Winners Round 1</div>
        <div class="rb-bm-label" style="left:400px;top:2px;width:292px">Winners R2 (Reseed)</div>
        <div class="rb-bm-label" style="left:810px;top:2px;width:292px">Winners Final</div>
        <div class="rb-bm-label" style="left:1350px;top:2px;width:292px">Grand Final Slot</div>

        <div class="rb-bm-label is-losers" style="left:240px;top:462px;width:292px">Losers R1</div>
        <div class="rb-bm-label is-losers" style="left:610px;top:462px;width:292px">Losers R2</div>
        <div class="rb-bm-label is-losers" style="left:980px;top:462px;width:292px">Losers R3</div>
        <div class="rb-bm-label is-losers" style="left:1350px;top:462px;width:292px">Losers Final</div>

        ${matchBox('W-R1-M1', 'Match 1 · 1v8', 0, 34, 1, 8)}
        ${matchBox('W-R1-M2', 'Match 2 · 2v7', 0, 140, 2, 7)}
        ${matchBox('W-R1-M3', 'Featured · 3v6', 0, 246, 3, 6, 'is-focus')}
        ${matchBox('W-R1-M4', 'Match 4 · 4v5', 0, 352, 4, 5)}

        <div class="rb-bm-pool-box" data-de-pool="w-r2" style="left:400px;top:156px;height:124px;opacity:0">
          <span class="rb-seed-chip is-dark">Winners R2 Pool</span>
          <span style="margin-top:6px">Seed 3 Mira (#17) waiting for re-pairing</span>
        </div>

        ${matchBox('W-R2-M1', 'W-R2 · 2v8', 400, 86, 2, 8)}
        ${matchBox('W-R2-M2', 'W-R2 · 3v4', 400, 258, 3, 4)}
        ${matchBox('W-F',     'W-Final · 2v4', 810, 172, 2, 4)}

        ${matchBox('L-R1-M1', 'L-R1 · 1v7', 240, 500, 1, 7, 'is-losers')}
        ${matchBox('L-R1-M2', 'L-R1 · 5v6', 240, 632, 5, 6, 'is-losers')}
        ${matchBox('L-R2-M1', 'L-R2 · 1v8', 610, 500, 1, 8, 'is-losers')}
        ${matchBox('L-R2-M2', 'L-R2 · 3v6', 610, 632, 3, 6, 'is-losers')}
        ${matchBox('L-R3',    'L-R3 · 1v3', 980, 566, 1, 3, 'is-losers')}
        ${matchBox('L-F',     'L-Final · 3v4', 1350, 566, 3, 4, 'is-losers')}

        <div class="rb-bm-pool-box" data-de-pool="gf-preview" style="left:1350px;top:172px;height:96px">
          <span class="rb-seed-chip is-dark">Grand Final</span>
          <span style="font-size:16px;opacity:.82">One Match · No Reset</span>
        </div>

        <div class="rb-bm-pool-box is-out" data-de-out-box style="left:1350px;top:712px;height:94px;opacity:0">
          <span class="rb-seed-chip is-dark" style="border-color:#ff6389;color:#ff9ab2">Out · 3rd Place</span>
          <span>Seed 3 · #17 Mira</span>
        </div>
      </div>

      <!-- Featured Match Ban/Pick & 3-Track Totals Layer (D2-D8) -->
      <div class="rb-sel-panel" data-de-sel style="opacity:0">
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
            <div class="rb-slot-art"><img class="jacket" src="${ctx.esc(ctx.D.DEMO_CHARTS['de-4'].art)}" alt="" style="opacity:0"></div>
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
            <div class="rb-slot-art"><img class="jacket" src="${ctx.esc(ctx.D.DEMO_CHARTS['de-22'].art)}" alt="" style="opacity:0"></div>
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
    const fm = D.DE_FIXTURE.featuredMatch;
    const t = smoothstep(rawT);
    const canvas = root.querySelector('[data-de-canvas]');
    const selPanel = root.querySelector('[data-de-sel]');
    const order = D.STEPS;
    const stepIdx = D.PLAN_A_SEQUENCE.indexOf(stepId);
    const d1Idx = D.PLAN_A_SEQUENCE.indexOf('D1');
    const rel = stepIdx - d1Idx; // 0 for D1 .. 13 for D14

    const isSelection = rel >= 1 && rel <= 7; // D2..D8
    if (canvas) {
      const bgAlpha = isSelection ? (rel === 1 ? lerp(1, 0.16, t) : 0.16) : (rel === 8 ? lerp(0.16, 1, t) : 1);
      canvas.style.opacity = String(bgAlpha);
      canvas.style.transform = isSelection ? 'scale(0.97)' : 'scale(1)';
    }
    if (selPanel) {
      if (isSelection) {
        selPanel.style.opacity = rel === 1 ? String(t) : '1';
      } else if (rel === 8) {
        selPanel.style.opacity = String(lerp(1, 0, seg(t, 0, 0.45)));
      } else {
        selPanel.style.opacity = '0';
      }
    }

    // Highlighted bracket nodes and progressive unveiling (never leak future results!)
    const showNode = (id, visible, focused = false) => {
      const el = root.querySelector(`[data-de-node="${id}"]`);
      if (!el) return;
      el.style.opacity = typeof visible === 'number' ? String(visible) : (visible ? '1' : '0.18');
      el.classList.toggle('is-focus', Boolean(focused));
    };

    const showPool = (name, op) => {
      const el = root.querySelector(`[data-de-pool="${name}"]`);
      if (el) el.style.opacity = String(op);
    };

    // Unpaired future nodes stay blank or dim before their round reseed!
    const hideNamesBeforeReseed = (id, populated) => {
      const el = root.querySelector(`[data-de-node="${id}"]`);
      if (!el) return;
      el.querySelectorAll('.rb-bm-name').forEach((n, idx) => {
        if (!populated) {
          n.dataset.real = n.dataset.real || n.textContent;
          n.textContent = 'TBD';
        } else if (n.dataset.real) {
          n.textContent = n.dataset.real;
        }
      });
      el.querySelectorAll('.rb-bm-seed').forEach((s) => {
        if (!populated) {
          s.dataset.real = s.dataset.real || s.textContent;
          s.textContent = '—';
        } else if (s.dataset.real) {
          s.textContent = s.dataset.real;
        }
      });
      el.querySelectorAll('.rb-bm-ci').forEach((c) => {
        if (!populated) {
          c.dataset.real = c.dataset.real || c.textContent;
          c.textContent = '';
        } else if (c.dataset.real) {
          c.textContent = c.dataset.real;
        }
      });
    };

    const markRow = (rowKey, cls, on) => {
      const el = root.querySelector(`[data-de-row="${rowKey}"]`);
      if (el) el.classList.toggle(cls, Boolean(on));
    };

    // Node visibility across D1..D14
    const reseededR2 = rel >= 9; // D10+
    const droppedL2 = rel >= 10; // D11+
    const inL3 = rel >= 11; // D12+
    const inLF = rel >= 12; // D13+
    const lostLF = rel >= 13; // D14

    showNode('W-R1-M1', rel === 0 ? 0.55 : (rel === 9 ? lerp(0.55, 0.92, t) : 0.85), false);
    showNode('W-R1-M2', rel === 0 ? 0.55 : (rel === 9 ? lerp(0.55, 0.92, t) : 0.85), false);
    showNode('W-R1-M3', 1, rel === 0 || rel === 8);
    showNode('W-R1-M4', rel === 0 ? 0.55 : (rel === 9 ? lerp(0.55, 0.92, t) : 0.85), false);

    // Reseed pool box shown only on D9 before D10 reveals W-R2 pairs
    showPool('w-r2', rel === 8 ? seg(t, 0.4, 0.95) : (rel === 9 ? lerp(1, 0, seg(t, 0, 0.35)) : 0));

    hideNamesBeforeReseed('W-R2-M1', reseededR2);
    hideNamesBeforeReseed('W-R2-M2', reseededR2);
    hideNamesBeforeReseed('L-R1-M1', reseededR2);
    hideNamesBeforeReseed('L-R1-M2', reseededR2);
    hideNamesBeforeReseed('L-R2-M1', droppedL2);
    hideNamesBeforeReseed('L-R2-M2', droppedL2);
    hideNamesBeforeReseed('W-F', inLF);
    hideNamesBeforeReseed('L-R3', inL3);
    hideNamesBeforeReseed('L-F', inLF);

    showNode('W-R2-M1', reseededR2 ? (rel === 9 ? seg(t, 0.25, 0.85) : 0.85) : 0.14, false);
    showNode('W-R2-M2', reseededR2 ? 1 : 0.14, rel === 10);
    showNode('L-R1-M1', reseededR2 ? 0.78 : 0.12, false);
    showNode('L-R1-M2', reseededR2 ? 0.78 : 0.12, false);
    showNode('L-R2-M1', droppedL2 ? 0.82 : 0.12, false);
    showNode('L-R2-M2', droppedL2 ? 1 : 0.12, rel === 11);
    showNode('L-R3', inL3 ? 1 : 0.12, rel === 12);
    showNode('W-F', inLF ? 0.88 : 0.12, false);
    showNode('L-F', inLF ? 1 : 0.12, rel === 13);

    // Highlight Mira #17 hero progression without future leaks
    markRow('W-R1-M3-p1', 'is-hero', rel >= 0);
    markRow('W-R2-M2-p1', 'is-hero', reseededR2);
    markRow('W-R2-M2-p2', 'is-winner', droppedL2);
    markRow('L-R2-M2-p1', rel >= 11 ? 'is-hero' : 'is-hero-drop', droppedL2);
    markRow('L-R3-p2', 'is-hero', inL3);
    markRow('L-F-p1', lostLF ? 'is-hero-drop' : 'is-hero', inLF);
    markRow('L-F-p2', 'is-winner', lostLF);

    const setSvgPath = (key, show, drawP = 1) => {
      const path = root.querySelector(`[data-de-path="${key}"]`);
      if (!path) return;
      path.style.opacity = show ? '1' : '0';
      if (path.hasAttribute('stroke-dasharray')) {
        const len = Number(path.getAttribute('stroke-dasharray')) || 200;
        path.style.strokeDashoffset = String((1 - clamp(drawP, 0, 1)) * len);
      }
    };
    setSvgPath('d9', rel === 8, seg(t, 0.45, 0.98));
    setSvgPath('d10w', rel >= 9, 1);
    setSvgPath('d11', rel >= 10, rel === 10 ? seg(t, 0.25, 0.95) : 1);
    setSvgPath('d12', rel >= 11, rel === 11 ? seg(t, 0.25, 0.95) : 1);
    setSvgPath('d13', rel >= 12, rel === 12 ? seg(t, 0.25, 0.95) : 1);
    setSvgPath('d14', rel >= 13, rel === 13 ? seg(t, 0.25, 0.95) : 1);

    const outBox = root.querySelector('[data-de-out-box]');
    if (outBox) outBox.style.opacity = rel >= 13 ? String(seg(t, 0.45, 0.95)) : '0';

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
      const pScore = showTotals ? easeOutCubic(rawT) : 0;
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
            <div class="rb-sel-player">
              <div class="rb-sel-pinfo">
                <span class="rb-seed-chip is-dark">Winners’ Champ</span>
                ${checkInBadge(ctx, gf.p1.checkInNo, true)}
                <span class="rb-sel-pname">${ctx.esc(gf.p1.name)}</span>
              </div>
              <span class="rb-sel-ptotal" data-gf-p1tot style="color:#d8c8ee">—</span>
            </div>
            <span class="rb-sel-vs">VS</span>
            <div class="rb-sel-player is-winner" data-gf-winnerbox>
              <div class="rb-sel-pinfo">
                <span class="rb-seed-chip is-dark">Champion</span>
                ${checkInBadge(ctx, gf.p2.checkInNo, true)}
                <span class="rb-sel-pname">${ctx.esc(gf.p2.name)}</span>
              </div>
              <span class="rb-sel-ptotal" data-gf-p2tot>—</span>
            </div>
          </div>
          <div class="rb-podium-note" style="text-align:center;font-size:23px">
            Winners’ Champion falls once in Grand Final → Losers’ Champion wins outright with no reset match.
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
      const pScore = num === 7 ? easeOutCubic(rawT) : 1;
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
    } else if (chapter.id === 'qualifiers') {
      rb.style.setProperty('--rb-light-weight', '1');
      if (plan === 'plan-b' && stepId.startsWith('B')) applyPlanB(stage, stepId, rawT, ctx);
      else applyPlanA(stage, stepId, rawT, ctx);
    } else if (chapter.id === 'double-elimination') {
      rb.style.setProperty('--rb-light-weight', '0');
      applyDoubleElim(stage, stepId, rawT, ctx, { passBan2: Boolean(b.passBan2) });
    } else if (chapter.id === 'grand-final') {
      applyGrandFinal(stage, rb, stepId, rawT, ctx);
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

    let inner = '';
    if (chapter.id === 'overview') inner = buildOverviewDom(ctx, plan);
    else if (chapter.id === 'qualifiers') {
      inner = (plan === 'plan-b' || stepId.startsWith('B')) ? buildPlanBDom(ctx) : buildPlanADom(ctx);
    } else if (chapter.id === 'double-elimination') inner = buildDoubleElimDom(ctx, b);
    else inner = buildGrandFinalDom(ctx, plan);

    return `<div class="rb" data-chapter="${ctx.esc(chapter.id)}" data-plan="${ctx.esc(plan || '')}" data-step="${ctx.esc(stepId)}">
      <div class="rb-bg-layer rb-bg-light"></div>
      <div class="rb-bg-layer rb-bg-dark"></div>
      <div class="rb-topbar-wrap">${ctx.top(st, stepId === 'F9' ? 'Tournament Rules' : chapter.label, rightText)}</div>
      <div class="rb-prompt-bar"><div class="rb-prompt-pill"><i class="rb-prompt-diamond"></i><span class="rb-prompt-text">${ctx.esc(step.prompt)}</span></div></div>
      <div class="rb-stage" data-stage-chapter="${ctx.esc(chapter.id)}">${inner}</div>
    </div>`;
  }

  function mount(viewport, st, ctx) {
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
      viewport.innerHTML = render(st, ctx);
      mount(viewport, st, ctx);
      return;
    }
    startMotionLoop(viewport, st, ctx);
  }

  return Object.freeze({ render, mount, sync, stop });
})();
