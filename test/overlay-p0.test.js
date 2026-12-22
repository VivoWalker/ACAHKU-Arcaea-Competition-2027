import assert from 'node:assert/strict';
import fs from 'node:fs';
import { once } from 'node:events';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createDefaultArcaeaState, createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { buildPublicState } from '../lib/tournament-engine.js';
import { ScoreRules, Components } from '../lib/load-umd.js';
import { createApp } from '../server.js';

const overlaySource = fs.readFileSync(new URL('../public/overlay/overlay-app.js', import.meta.url), 'utf8');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[c]));

function loadScoreCheck() {
  const start = overlaySource.indexOf('  const DEFAULT_PROCESSING_MESSAGES =');
  const end = overlaySource.indexOf('\n  function tiebreak(');
  assert.ok(start >= 0 && end > start, 'scoreCheck helper must exist in overlay-app.js');
  return runInNewContext(overlaySource.slice(start, end) + '\nscoreCheck', {
    esc,
    top: (_st, section, detail) => `<header><strong>${esc(section)}</strong><span>${esc(detail)}</span></header>`,
    match: (st) => st.tournament.matches.find((m) => m.id === st.tournament.currentMatchId) || st.tournament.matches[0],
  });
}

test('P0-1: processing screen defaults to pure English and upgrades legacy saved defaults', () => {
  const fresh = createDefaultArcaeaState();
  assert.equal(fresh.broadcast.processingMessage, 'Calculating Scores');

  const scoreCheck = loadScoreCheck();
  const base = buildPublicState(createRehearsalDemoState());

  for (const legacy of [
    '',
    '   ',
    'Verifying LinkPlay Results & Calculating Scores...',
    '统计中',
    '統計中',
    'Calculating Scores',
  ]) {
    const st = structuredClone(base);
    st.broadcast.processingMessage = legacy;
    const html = scoreCheck(st, true);
    assert.match(html, /<strong>Qualifiers<\/strong>/);
    assert.match(html, /<p>Calculating Scores<\/p>/);
    assert.doesNotMatch(html, /统计中|統計中|Qualifier Round/);
  }

  const customState = structuredClone(base);
  customState.broadcast.processingMessage = 'Hold <briefly> & verify';
  const customHtml = scoreCheck(customState, false);
  assert.match(customHtml, /<strong>Double Elimination<\/strong>/);
  assert.match(customHtml, /<p>Hold &lt;briefly&gt; &amp; verify<\/p>/);
});

function loadOverlayRenderers() {
  const snippet = [
    ['  function tiebreak(', '\n  function qualifierInfo('],
    ['  function selection(', '\n  // Start at the server\'s elapsed time'],
    ['  function trackResult(', '\n  function totals('],
    ['  function totals(', '\n  let bracketCue ='],
    ['  function podium(', '\n  function sceneHtml('],
  ].map(([startMark, endMark]) => {
    const start = overlaySource.indexOf(startMark);
    const end = overlaySource.indexOf(endMark);
    assert.ok(start >= 0 && end > start, `Expected ${startMark.trim()} in overlay-app.js`);
    return overlaySource.slice(start, end);
  }).join('\n');

  const checkIn = (p) => (p?.checkInNo == null ? '—' : '#' + p.checkInNo);
  const player = (st, id) => st.qualifier.players.find((p) => p.id === id);
  const chart = (st, id) => st.library.find((s) => s.id === id);
  const match = (st, id = st.tournament.currentMatchId) =>
    st.tournament.matches.find((m) => m.id === id) || st.tournament.matches[0];
  const songAt = (st, m, i) => (i === 2 && !m.songSelection.hostRevealed ? null : chart(st, m.songs[i]));
  const context = {
    R: ScoreRules,
    esc,
    score: ScoreRules.formatScore,
    rounds: { stage1: 'Stage 1', revival: 'Revival', groupA: 'Group A', groupB: 'Group B' },
    top: (_st, section, detail = '') => `<header><strong>${esc(section)}</strong><span>${esc(detail)}</span></header>`,
    title: (text) => `<strong class="title">${esc(text)}</strong>`,
    art: (s) => `<img class="jacket" alt="" src="${esc(s?.art || '')}">`,
    ptt: (p) => (p?.ptt == null ? '' : 'PTT ' + Number(p.ptt).toFixed(2)),
    matchLevel: (s) => (s ? `<span class="match-level">${esc(s.difficulty)} ${esc(s.level)}</span>` : ''),
    compactLevel: (s) => (s ? `<span class="match-level">${esc(s.difficulty)} ${esc(s.level)}</span>` : ''),
    focusChart: (s) => `<div class="focus">${esc(s?.title || '')}</div>`,
    checkIn,
    source: (st, m, i) => (i === 2 ? 'Host' : m.isGrandFinal ? 'Audience ' + (i + 1) : checkIn(player(st, m.players[i]))),
    player,
    chart,
    match,
    songAt,
    selectedSongId: null,
    window: {},
    now: () => 1000,
    cfg: { reducedMotion: true },
  };
  return runInNewContext(
    `${snippet}\n({ tiebreak, selection, trackResult, totals, podium })`,
    context,
  );
}

test('P0-2 & P1-4: check-in badges use # everywhere except final-standings and GF audience cards, and tiebreaks separate artist from player badges', () => {
  const bracketWindow = { ArcaeaComponents: Components, ArcaeaScoreRules: ScoreRules };
  runInNewContext(
    fs.readFileSync(new URL('../public/overlay/bracket.js', import.meta.url), 'utf8'),
    { window: bracketWindow },
  );

  const raw = createRehearsalDemoState();
  raw.qualifier.players[0].checkInNo = 2;
  raw.qualifier.players[1].checkInNo = 17;
  raw.qualifier.players[2].checkInNo = 105;
  const st = buildPublicState(raw);
  const p0 = st.qualifier.players[0];
  const p1 = st.qualifier.players[1];
  const p2 = st.qualifier.players[2];

  const bracketHtml = bracketWindow.BracketMap.render(st, '');
  assert.match(bracketHtml, new RegExp(`<b>#${p0.checkInNo}</b>`));
  assert.match(bracketHtml, new RegExp(`<b>#${p1.checkInNo}</b>`));
  assert.match(bracketHtml, /<b><\/b>\s*<span>—<\/span>/);

  const { tiebreak, selection, trackResult, totals, podium } = loadOverlayRenderers();

  const deMatch = st.tournament.matches.find((m) => m.id === st.tournament.currentMatchId);
  deMatch.players = [p0.id, p2.id];
  deMatch.songSelection.drawnPool = st.library.slice(0, 8).map((s) => s.id);
  deMatch.songSelection.p1Ban = deMatch.songSelection.drawnPool[0];
  deMatch.songSelection.p2Pick = deMatch.songSelection.drawnPool[1];
  deMatch.songSelection.hostRevealed = false;
  deMatch.songs[1] = deMatch.songSelection.drawnPool[1];
  const deSelHtml = selection(st, false);
  assert.match(deSelHtml, /class="draw-status side-0"><b><span>#2<\/span><\/b>BAN/);
  assert.match(deSelHtml, /class="draw-status side-1"><b><span>#105<\/span><\/b>PICK/);
  assert.match(deSelHtml, /class="draw-player side-0">\s*<b><span>#2<\/span><\/b>/);
  assert.match(deSelHtml, /class="draw-player side-1">\s*<b><span>#105<\/span><\/b>/);

  const gf = st.tournament.matches.find((m) => m.id === 'GF');
  gf.players = [p0.id, p1.id];
  gf.songSelection.drawnPool = st.library.slice(0, 8).map((s) => s.id);
  gf.songSelection.audiencePick1 = gf.songSelection.drawnPool[0];
  gf.songs = [gf.songSelection.audiencePick1, null, gf.songs[2]];
  const gfSelHtml = selection(st, true);
  assert.match(gfSelHtml, /<b><span>A1<\/span><\/b>PICK/);
  assert.doesNotMatch(gfSelHtml, /#A1/);
  assert.match(gfSelHtml, /class="draw-player side-0">\s*<b><span>#2<\/span><\/b>/);

  const trackHtml = trackResult(st);
  assert.match(trackHtml, /<b class="identity-badge"><span>#2<\/span><\/b>/);
  assert.match(trackHtml, /<b class="identity-badge"><span>#105<\/span><\/b>/);

  const totalsHtml = totals(st, false);
  assert.match(totalsHtml, /class="total-player">\s*<b><span>#2<\/span><\/b>/);
  assert.match(totalsHtml, /class="total-player">\s*<b><span>#105<\/span><\/b>/);

  const gfTotalsHtml = totals(st, true);
  assert.match(gfTotalsHtml, /class="total-player">\s*<b><span>#2<\/span><\/b>/);
  assert.match(gfTotalsHtml, /class="total-player">\s*<b><span>#17<\/span><\/b>/);

  st.derived.finalStandings = [
    { place: '1st', playerId: p0.id },
    { place: '2nd', playerId: p1.id },
    { place: '3rd', playerId: p2.id },
  ];
  const podiumHtml = podium(st);
  assert.doesNotMatch(podiumHtml, /#\d+/);
  assert.match(podiumHtml, new RegExp(`<div class="award-person"><strong class="title">${esc(p0.name)}</strong></div>`));

  st.qualifier.tiebreaks = [{ round: st.derived.activeRound, songId: st.library[0].id, playerIds: [p0.id, p1.id, p2.id] }];
  p0.ptt = 12.3;
  p1.ptt = null;
  const qTbHtml = tiebreak(st, true);
  assert.match(qTbHtml, /<p class="tb-artist">/);
  assert.doesNotMatch(qTbHtml, /tb-vs/);
  assert.match(qTbHtml, /PTT 12\.30/);
  assert.doesNotMatch(qTbHtml, /PTT (0\.00|NaN|null)/);
  assert.match(qTbHtml, /#2/);
  assert.match(qTbHtml, /#17/);
  assert.match(qTbHtml, /#105/);

  deMatch.tiebreaks = [{ songId: st.library[1].id }];
  const deTbHtml = tiebreak(st, false);
  assert.match(deTbHtml, /<p class="tb-artist">/);
  assert.match(deTbHtml, /tb-players is-duel/);
  assert.match(deTbHtml, /<span class="tb-vs">VS<\/span>/);
  assert.match(deTbHtml, /de-badge side-1/);
  assert.match(deTbHtml, /PTT 12\.30/);
  assert.match(deTbHtml, /#2/);
  assert.match(deTbHtml, /#105/);
});

test('P0-3: /overlay/ serves the modern StandbyScene while keeping the baseline Standby heading', async (t) => {
  const server = createApp({ dataDir: null });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const res = await fetch('http://127.0.0.1:' + server.address().port + '/overlay/');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<h1>Standby<\/h1>/);
  assert.match(html, /data-pinned-scene="start"/);
  assert.match(html, /src="\/overlay\/standby\.js"/);
  assert.match(html, /src="\/overlay\/overlay-app\.js"/);
});
