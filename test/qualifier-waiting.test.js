import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ScoreRules } from '../lib/load-umd.js';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildPublicState } from '../lib/tournament-engine.js';
import { validateImport } from '../lib/recovery.js';

function loadWaitingModule(timers = {}) {
  const window = {};
  runInNewContext(readFileSync(new URL('../public/overlay/qualifier-waiting.js', import.meta.url), 'utf8'), { window, ...timers });
  return window.QualifierWaiting;
}

function loadStandingsModule() {
  const window = {};
  runInNewContext(readFileSync(new URL('../public/overlay/standings.js', import.meta.url), 'utf8'), { window });
  return window.StandingsBoard;
}

function makeCtx(st) {
  const rounds = { stage1: 'Stage 1', revival: 'Revival', groupA: 'Group A', groupB: 'Group B' };
  const q = st.qualifier;
  const round = st.derived.activeRound;
  const group = st.derived.linkPlayGroups[q.currentGroupIndex] || { label: 'Link Play', groupIndex: q.currentGroupIndex || 0, players: [] };
  const ids = ['revival', 'groupB'].includes(round) ? q.stage2Songs : q.stage1Songs;
  const songs = ids.map((id) => st.library.find((s) => s.id === id) || null);
  return {
    R: ScoreRules,
    esc: (v) => String(v ?? ''),
    score: ScoreRules.formatScore,
    top: (_state, sec, det) => `<header class="arc-topbar">${sec}|${det}</header>`,
    title: (t) => `<strong class="title">${String(t ?? '')}</strong>`,
    art: (s) => `<img class="jacket" src="${s.art}">`,
    matchLevel: (s) => s ? `<span class="match-level" data-difficulty="${s.difficulty}">${s.level}</span>` : '',
    chart: (state, id) => state.library.find((s) => s.id === id) || null,
    player: (state, id) => state.qualifier.players.find((p) => p.id === id) || null,
    checkIn: (p) => (p?.checkInNo == null ? '—' : '#' + p.checkInNo),
    rounds,
    qualifierInfo: () => ({ group, round, songs }),
    cfg: { reducedMotion: false, speed: 1 },
    now: () => st.serverNow || 10000,
  };
}

function setupRoster(count, namesOverride = null) {
  const names = namesOverride || Array.from({ length: count }, (_, i) => `Contestant_${String(i + 1).padStart(2, '0')}`);
  let s = applyAction(createDefaultArcaeaState(), { type: 'replace-roster', names });
  s = applyAction(s, { type: 'draw-qualifier-order', useNumbers: true });
  return s;
}

function completePlayer(state, playerIndex, totalScore, round = 'stage1') {
  const player = state.qualifier.players[playerIndex];
  const s0 = Math.floor(totalScore / 3);
  const s1 = Math.floor(totalScore / 3);
  const s2 = totalScore - s0 - s1;
  let next = state;
  for (const [slot, val] of [s0, s1, s2].entries()) {
    next = applyAction(next, {
      type: 'record-qualifier-score',
      round,
      playerId: player.id,
      slot,
      score: val,
    });
  }
  return next;
}

test('ScoreRules.waitingStandingsScroll keeps N <= 8 static and cycles cleanly through fade-out, transparent reset, and Cycle 2', () => {
  for (const count of [0, 3, 4, 8]) {
    const c = ScoreRules.waitingStandingsScroll(1000, count, 15000);
    assert.equal(c.active, false);
    assert.equal(c.phase, 'static');
    assert.equal(c.offset, 0);
    assert.equal(c.opacity, 1);
    assert.equal(c.maskFade, 0);
    assert.equal(c.reducedOffset, 0);
  }

  // N = 9 moves exactly 1 row over 6000ms
  const c9 = ScoreRules.waitingStandingsScroll(0, 9, 8000);
  assert.equal(c9.distance, 1);
  assert.equal(c9.scrollDuration, 6000);
  assert.ok(Math.abs(c9.offset - 0.5) < 1e-6);
  assert.equal(c9.maskFade, 1);
  assert.deepEqual([...c9.reducedPages], [0, 1]);

  // N = 13: distance=5, scroll=8000, cycle = 5000 + 8000 + 3000 + 450 + 80 + 450 = 16980
  const start = 1000;
  const cStart = ScoreRules.waitingStandingsScroll(start, 13, start);
  assert.equal(cStart.distance, 5);
  assert.equal(cStart.scrollDuration, 8000);
  assert.equal(cStart.cycleDuration, 16980);
  assert.equal(cStart.phase, 'hold-start');
  assert.equal(cStart.offset, 0);
  assert.equal(cStart.opacity, 1);
  assert.equal(cStart.maskFade, 0);

  const cBeforeScroll = ScoreRules.waitingStandingsScroll(start, 13, start + 4999);
  assert.equal(cBeforeScroll.phase, 'hold-start');
  assert.equal(cBeforeScroll.offset, 0);

  const cMidScroll = ScoreRules.waitingStandingsScroll(start, 13, start + 9000);
  assert.equal(cMidScroll.phase, 'scroll');
  assert.ok(Math.abs(cMidScroll.offset - 2.5) < 1e-6);
  assert.equal(cMidScroll.maskFade, 1);

  const cTail = ScoreRules.waitingStandingsScroll(start, 13, start + 13000);
  assert.equal(cTail.phase, 'hold-end');
  assert.equal(cTail.offset, 5);
  assert.equal(cTail.maskFade, 0);
  assert.equal(cTail.opacity, 1);

  const cFadeOut = ScoreRules.waitingStandingsScroll(start, 13, start + 16225);
  assert.equal(cFadeOut.phase, 'fade-out');
  assert.equal(cFadeOut.offset, 5);
  assert.ok(Math.abs(cFadeOut.opacity - 0.5) < 1e-6);

  // Transparent reset window: offset is 0, opacity is 0, maskFade is 0
  for (const dt of [16450, 16529]) {
    const cReset = ScoreRules.waitingStandingsScroll(start, 13, start + dt);
    assert.equal(cReset.phase, 'reset');
    assert.equal(cReset.offset, 0);
    assert.equal(cReset.opacity, 0);
    assert.equal(cReset.maskFade, 0);
  }

  const cFadeIn = ScoreRules.waitingStandingsScroll(start, 13, start + 16530);
  assert.equal(cFadeIn.phase, 'fade-in');
  assert.equal(cFadeIn.offset, 0);
  assert.equal(cFadeIn.opacity, 0);

  const cCycle2Start = ScoreRules.waitingStandingsScroll(start, 13, start + 16980);
  assert.equal(cCycle2Start.cycle, 1);
  assert.equal(cCycle2Start.phase, 'hold-start');
  assert.equal(cCycle2Start.offset, 0);
  assert.equal(cCycle2Start.opacity, 1);
  assert.equal(cCycle2Start.maskFade, 0);

  // Cycle 2 holds full 5000ms before scrolling again at +21980
  assert.equal(ScoreRules.waitingStandingsScroll(start, 13, start + 21979).phase, 'hold-start');
  assert.equal(ScoreRules.waitingStandingsScroll(start, 13, start + 21980).phase, 'scroll');

  // Reduced motion reaches last page (offset 5 for N=13 -> rows 10..13) and loops to 0
  assert.deepEqual([...cStart.reducedPages], [0, 4, 5]);
  const r2 = ScoreRules.waitingStandingsScroll(start, 13, start + 5000 + 4000);
  assert.equal(r2.reducedOffset, 5);
  const rLoop = ScoreRules.waitingStandingsScroll(start, 13, start + cStart.reducedCycleDuration);
  assert.equal(rLoop.reducedOffset, 0);
});

test('QualifierWaiting.paginateOnDeckGroups and waitingOnDeckPage never split groups and cycle pages', () => {
  const QW = loadWaitingModule();
  const groups = Array.from({ length: 7 }, (_, i) => ({
    groupIndex: i + 1,
    label: `Group ${i + 2}`,
    players: Array.from({ length: 3 }, (_, j) => ({ id: `p-${i}-${j}`, checkInNo: i * 3 + j + 4, name: `P${i}_${j}` })),
  }));
  const pages = QW.paginateOnDeckGroups(groups);
  assert.equal(pages.length, 3);
  assert.equal(pages[0].length, 3);
  assert.equal(pages[1].length, 3);
  assert.equal(pages[2].length, 1);
  assert.equal(pages.reduce((sum, p) => sum + p.reduce((acc, g) => acc + g.players.length, 0), 0), 21);

  const p0 = ScoreRules.waitingOnDeckPage(1000, pages.length, 1000);
  assert.equal(p0.pageIndex, 0);
  assert.equal(p0.opacity, 1);
  const pFadeOut = ScoreRules.waitingOnDeckPage(1000, pages.length, 1000 + 6600);
  assert.equal(pFadeOut.phase, 'fade-out');
  assert.ok(pFadeOut.opacity < 1 && pFadeOut.opacity > 0);
  const pReset = ScoreRules.waitingOnDeckPage(1000, pages.length, 1000 + 6910);
  assert.equal(pReset.phase, 'reset');
  assert.equal(pReset.pageIndex, 1);
  assert.equal(pReset.opacity, 0);

  const pReduced = ScoreRules.waitingOnDeckPage(1000, pages.length, 1000 + 6980, true);
  assert.equal(pReduced.pageIndex, 1);
  assert.equal(pReduced.opacity, 1);
});

test('Engine persists broadcast.waitingStartedAt across SSE updates without resetting on audio/slot changes', () => {
  let s = setupRoster(12);
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-waiting' }, { now: 10000 });
  const initialTs = s.broadcast.waitingStartedAt;
  assert.equal(initialTs, 10920); // shutter lead-in 920ms

  // Volume and songSlot updates must NOT reset waitingStartedAt
  s = applyAction(s, { type: 'set-volume', volume: 0.4 }, { now: 12000 });
  assert.equal(s.broadcast.waitingStartedAt, initialTs);
  s = applyAction(s, { type: 'set-qualifier-group', songSlot: 1 }, { now: 13000 });
  assert.equal(s.broadcast.waitingStartedAt, initialTs);

  for (const idx of [0, 1, 2]) s = completePlayer(s, idx, 29700000 - idx * 10000);
  // Recording 3-track completion updates waitingStartedAt
  s = applyAction(s, { type: 'record-qualifier-score', playerId: s.qualifier.players[0].id, slot: 2, score: 9950000 }, { now: 20000 });
  assert.equal(s.broadcast.waitingStartedAt, 20000);

  // Switching group while already on qualifier-waiting resets waitingStartedAt
  s = applyAction(s, { type: 'take-cue', scene: 'qualifier-waiting', groupIndex: 1, songSlot: 0 }, { now: 22000 });
  assert.equal(s.broadcast.waitingStartedAt, 22000);

  // Public state includes waitingStartedAt and recovery accepts both present and undefined
  const pub = buildPublicState(s);
  assert.equal(pub.broadcast.waitingStartedAt, 22000);
  assert.doesNotThrow(() => validateImport(structuredClone(pub)));

  // Leaving scene removes waitingStartedAt
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-match' }, { now: 25000 });
  assert.equal(s.broadcast.waitingStartedAt, undefined);
});

test('QualifierWaiting.render enforces no PTT, no score gap, no truncation, songsPlayed === 3 filter, tiebreak & On Deck rules', () => {
  const QW = loadWaitingModule();
  const Standings = loadStandingsModule();

  // 1) On Deck (0 completed results) — first group excludes current Group 1
  let s = setupRoster(15);
  s = applyAction(s, { type: 'set-scene', scene: 'qualifier-waiting' }, { now: 1000 });
  let st = buildPublicState(s);
  let html = QW.render(st, makeCtx(st));
  assert.match(html, /<h1>Up Next<\/h1>/);
  assert.match(html, /<h1>On Deck<\/h1>/);
  assert.doesNotMatch(html, /PTT/i);
  assert.doesNotMatch(html, /Top 4/);
  assert.doesNotMatch(html, /Total/);
  // Group 1 must appear in topbar and NOT as an On Deck group
  assert.match(html, /Stage 1\|Group 1/);
  assert.doesNotMatch(html, /data-group="0"/);
  assert.match(html, /data-group="1"/);

  // 2) Under 4 completed players (3 finished, plus a 4th player with only 2 songs and 5th player DQ)
  for (let i = 0; i < 3; i++) s = completePlayer(s, i, 29700000 - i * 10000);
  s = applyAction(s, { type: 'record-qualifier-score', playerId: s.qualifier.players[3].id, slot: 0, score: 9900000 });
  s = applyAction(s, { type: 'record-qualifier-score', playerId: s.qualifier.players[3].id, slot: 1, score: 9900000 });
  s = completePlayer(s, 4, 29999999);
  s = applyAction(s, { type: 'set-player-dq', playerId: s.qualifier.players[4].id, dq: true, reason: 'Test DQ' });
  st = buildPublicState(s);
  const htmlUnder4 = QW.render(st, makeCtx(st));
  assert.match(htmlUnder4, /<h1>Live Standings<\/h1>/);
  assert.doesNotMatch(htmlUnder4, /class="qs-cut/);
  assert.doesNotMatch(htmlUnder4, /class="qs-row qw-row above"/);
  assert.equal((htmlUnder4.match(/class="qs-row qw-row/g) || []).length, 3); // P3 (2 songs) and P4 (DQ) excluded!

  // Zero-total 3-track completion MUST count as finished via songsPlayed === 3
  s = completePlayer(s, 5, 0);
  s = applyAction(s, { type: 'set-qualifier-group', groupIndex: 1 });
  st = buildPublicState(s);
  const htmlZero = QW.render(st, makeCtx(st));
  assert.equal((htmlZero.match(/class="qs-row qw-row/g) || []).length, 4);
  assert.match(htmlZero, /<output>00'000'000<\/output>/);
  assert.match(htmlZero, /class="qs-cut">/);

  // 3) 13 completed players — NO truncation at 10, NO fifth-place gap, NO checkInNo 9999 sentinel
  s = setupRoster(15);
  for (let i = 0; i < 13; i++) {
    s = completePlayer(s, i, 29950000 - i * 10000);
  }
  s = applyAction(s, { type: 'set-qualifier-group', groupIndex: 4 });
  st = buildPublicState(s);
  // Test missing checkInNo fallback renders dash instead of 9999
  st.qualifier.players[0].checkInNo = null;
  st.derived.qualifierRankings.stage1.rows[0].checkInNo = 9999;

  html = QW.render(st, makeCtx(st));
  assert.equal((html.match(/class="qs-row qw-row/g) || []).length, 13);
  assert.doesNotMatch(html, /9999/);
  assert.match(html, />—<\/b>/);
  assert.doesNotMatch(html, /PTT/i);
  assert.doesNotMatch(html, /−10'000/); // Waiting page omits fifth-place gap
  assert.match(html, /class="qs-cut">/);

  // Formal standings MUST still keep its fifth-place gap intact
  const formalHtml = Standings.render(st, {
    ...makeCtx(st),
    checkIn: (p) => (p?.checkInNo == null ? '—' : '#' + p.checkInNo),
  });
  assert.match(formalHtml, /−10'000/);

  // 4) Unresolved cutoff tie -> Tiebreak status & no early .above; confirmed -> resolves cleanly
  let tieState = setupRoster(8);
  for (let i = 0; i < 6; i++) {
    const tot = i === 3 || i === 4 ? 29800000 : (i === 5 ? 29750000 : 29950000 - i * 10000);
    tieState = completePlayer(tieState, i, tot);
  }
  let tiePub = buildPublicState(tieState);
  let tieHtml = QW.render(tiePub, makeCtx(tiePub));
  assert.match(tieHtml, /class="qs-cut tie"/);
  assert.equal((tieHtml.match(/<small class="qw-status">Tiebreak<\/small>/g) || []).length, 2);
  assert.equal((tieHtml.match(/class="qs-row qw-row above"/g) || []).length, 3);
  assert.equal((tieHtml.match(/class="qs-row qw-row tie"/g) || []).length, 2);

  // Resolve cutoff tie via tiebreak
  const tiedIds = tiePub.derived.qualifierRankings.stage1.tiedPlayerIds;
  assert.throws(() => applyAction(tieState, { type: 'add-qualifier-tiebreak', round: 'stage1', auto: true, playerIds: tiedIds }), /Finish/);
  for (let i = 6; i < 8; i++) tieState = completePlayer(tieState, i, 29000000 - i);
  tieState = applyAction(tieState, { type: 'add-qualifier-tiebreak', round: 'stage1', songId: 'tb-sacrosanct', playerIds: tiedIds });
  const tbId = tieState.qualifier.tiebreaks[0].id;
  tieState = applyAction(tieState, {
    type: 'record-qualifier-tiebreak-score',
    tiebreakId: tbId,
    confirmed: true,
    scores: { [tiedIds[0]]: 9950000, [tiedIds[1]]: 9900000 },
  });
  tiePub = buildPublicState(tieState);
  const resolvedHtml = QW.render(tiePub, makeCtx(tiePub));
  assert.doesNotMatch(resolvedHtml, /class="qs-cut tie"/);
  assert.doesNotMatch(resolvedHtml, /Tiebreak/);
  assert.equal((resolvedHtml.match(/class="qs-row qw-row above"/g) || []).length, 4);

  // 5) Empty roster & final group no-next-group state
  const emptyPub = buildPublicState(createDefaultArcaeaState());
  const emptyHtml = QW.render(emptyPub, makeCtx(emptyPub));
  assert.match(emptyHtml, /Awaiting players/);
  assert.match(emptyHtml, /Awaiting results/);
});

test('On Deck restores the server page on mount and after missing the transparent reset', () => {
  let resume;
  const waiting = loadWaitingModule({
    clearTimeout() {}, cancelAnimationFrame() {},
    setTimeout(fn) { resume = fn; return 1; },
    requestAnimationFrame(fn) { fn(); return 1; },
  });
  const state = buildPublicState(applyAction(setupRoster(18),
    { type: 'set-scene', scene: 'qualifier-waiting' }, { now: 1000 }));
  const deck = { dataset: { page: '0' }, style: {} };
  const root = { isConnected: true, querySelector: () => deck };
  state.broadcast.waitingStartedAt = 1000;
  state.serverNow = 9000;
  waiting.mount({ querySelector: () => root }, { ...makeCtx(state), getCurrentState: () => state });
  assert.equal(deck.dataset.page, '1');
  assert.match(deck.innerHTML, /data-group="4"/);
  assert.equal(deck.style.opacity, '1.0000');

  // Resume during the following hold, skipping all fade and reset frames.
  state.serverNow = 16000;
  resume();
  assert.equal(deck.dataset.page, '0');
  assert.match(deck.innerHTML, /data-group="1"/);
  assert.doesNotMatch(deck.innerHTML, /data-group="4"/);
});

test('Batch ready highlights only the selected track, including when a new group starts', () => {
  const waiting = loadWaitingModule();
  let state = setupRoster(8);
  for (let i = 0; i < 3; i++) state = completePlayer(state, i, 29000000 - i);
  for (const [groupIndex, songSlot] of [[0, 0], [0, 1], [0, 2], [1, 0]]) {
    state = applyAction(state, { type: 'take-cue', scene: 'qualifier-waiting', groupIndex, songSlot });
    const st = buildPublicState(state);
    const html = waiting.render(st, makeCtx(st));
    assert.deepEqual([...html.matchAll(/data-slot="(\d)" aria-current="step"/g)].map(m => Number(m[1])), [songSlot]);
    assert.ok(html.includes('Next · Track ' + (songSlot + 1)));
  }
});
