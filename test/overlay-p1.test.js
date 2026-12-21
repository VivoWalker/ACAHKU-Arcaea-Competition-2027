import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { buildPublicState } from '../lib/tournament-engine.js';
import { ScoreRules } from '../lib/load-umd.js';

const overlaySource = fs.readFileSync(new URL('../public/overlay/overlay-app.js', import.meta.url), 'utf8');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[c]));

function loadP1Renderers() {
  const snippet = [
    ['  function lobbyStageHtml(', '\n  function lobbyRowInnerHtml('],
    ['  function matchTrack(', '\n  // Measure at the native canvas size'],
    ['  function trackResult(', '\n  function totals('],
    ['  function totals(', '\n  let bracketCue ='],
    ['  function grandFinalReveal(', '\n  function sceneHtml('],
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
  return runInNewContext(`${snippet}\n({ lobbyStageHtml, matchTrack, trackResult, totals, grandFinalReveal })`, {
    R: ScoreRules,
    esc,
    score: ScoreRules.formatScore,
    top: (_st, section, detail = '', slot = null) =>
      `<header><strong>${esc(section)}</strong><span>${slot === null ? esc(detail) : `Track <b>${slot + 1} / 3</b>`}</span></header>`,
    title: (text) => `<strong class="title">${esc(text)}</strong>`,
    art: (s) => `<img class="jacket" alt="" src="${esc(s?.art || '')}">`,
    ptt: (p) => (p?.ptt == null ? '' : 'PTT ' + Number(p.ptt).toFixed(2)),
    matchLevel: (s) => (s ? `<span class="match-level">${esc(s.difficulty)} ${esc(s.level)}</span>` : ''),
    checkIn,
    player,
    chart,
    match,
    songAt,
  });
}

test('P1-5: totals uses Track 3 lock icon, Secret Track casing, and provisional Leading/Behind without winner ribbon', () => {
  const { matchTrack, trackResult, totals } = loadP1Renderers();
  const base = buildPublicState(createRehearsalDemoState());
  const [p0, p1] = base.qualifier.players;

  // matchTrack and trackResult locked Track 3 copy + lock asset
  assert.match(matchTrack(null, 2), /Secret Track/);
  assert.doesNotMatch(matchTrack(null, 2), /Secret track/);

  const gf = base.tournament.matches.find((m) => m.id === 'GF');
  gf.players = [p0.id, p1.id];
  gf.songs = [base.library[0].id, null, base.library[2].id];
  gf.songSelection.hostRevealed = false;
  gf.scores = [[9950000, 9910000, null], [9930000, 9920000, null]];
  base.derived.matchEvaluations.GF = { p1Total: 19860000, p2Total: 19850000, winner: null, tiebreakRequired: false, reason: null };

  const midHtml = totals(base, true);
  assert.match(midHtml, /<div class="secret">\?<\/div>[\s\S]*?Track 2[\s\S]*?Pending/);
  assert.match(midHtml, /<div class="secret is-locked"[^>]*><img src="\/assets\/arcaea\/song-select\/song_cell_lock\.png"[^>]*><\/div>[\s\S]*?Track 3[\s\S]*?Secret Track/);
  assert.doesNotMatch(midHtml, /Secret track/);
  assert.match(midHtml, /<article class="result provisional-leading">[\s\S]*?<b>Leading<\/b>/);
  assert.match(midHtml, /<article class="result">[\s\S]*?<b>Behind<\/b>/);
  assert.doesNotMatch(midHtml, /class="result leading"/);

  // Mid-match tie displays Tie with no leading class
  base.derived.matchEvaluations.GF = { p1Total: 19860000, p2Total: 19860000, winner: null, tiebreakRequired: false, reason: null };
  const tieHtml = totals(base, true);
  assert.equal((tieHtml.match(/<b>Tie<\/b>/g) || []).length, 2);
  assert.doesNotMatch(tieHtml, /provisional-leading|class="result leading"/);

  // Unpaired scores or zero played tracks stay Pending
  gf.scores = [[9950000, null, null], [null, null, null]];
  const unpairedHtml = totals(base, true);
  assert.equal((unpairedHtml.match(/<b>Pending<\/b>/g) || []).length, 2);
  gf.scores = [[null, null, null], [null, null, null]];
  const emptyHtml = totals(base, true);
  assert.equal((emptyHtml.match(/<b>Pending<\/b>/g) || []).length, 2);

  // Confirmed final winner gets Winner + .leading (not provisional-leading)
  gf.scores = [[9950000, 9910000, 9900000], [9930000, 9920000, 9890000]];
  base.derived.matchEvaluations.GF = { p1Total: 29760000, p2Total: 29740000, winner: 'p1', tiebreakRequired: false, reason: 'score' };
  const finalHtml = totals(base, true);
  assert.match(finalHtml, /<article class="result leading">[\s\S]*?<b>Winner<\/b>/);
  assert.match(finalHtml, /<article class="result">[\s\S]*?<b>Defeat<\/b>/);
  assert.doesNotMatch(finalHtml, /provisional-leading/);

  // trackResult locked Track 3 renders lock icon and Secret Track
  base.tournament.currentMatchId = 'GF';
  base.tournament.currentSongSlot = 2;
  const lockedTrackHtml = trackResult(base);
  assert.match(lockedTrackHtml, /Secret Track/);
  assert.doesNotMatch(lockedTrackHtml, /Secret track/);
  assert.match(lockedTrackHtml, /<div class="secret is-locked"[^>]*><img src="\/assets\/arcaea\/song-select\/song_cell_lock\.png"/);
});

test('P1-6: lobbyStageHtml renders difficulty badge beside .de-stage-spec and leaks nothing when Track 3 is locked', () => {
  const { lobbyStageHtml } = loadP1Renderers();
  const base = buildPublicState(createRehearsalDemoState());
  const song = { ...base.library[0], bpm: '210', totalNotes: 1450 };

  const fullHtml = lobbyStageHtml(song, 0);
  assert.match(fullHtml, /<div class="de-stage-bar"><div class="de-stage-level"><span class="match-level">[^<]+<\/span><\/div><div class="de-stage-spec"><span>BPM 210<\/span><span>1450 NOTES<\/span><\/div><\/div>/);

  const noSpecHtml = lobbyStageHtml({ ...song, bpm: '', totalNotes: 0 }, 0);
  assert.match(noSpecHtml, /de-stage-bar/);
  assert.match(noSpecHtml, /de-stage-level/);
  assert.doesNotMatch(noSpecHtml, /de-stage-spec/);

  const lockedHtml = lobbyStageHtml(null, 2);
  assert.match(lockedHtml, /Secret Track/);
  assert.doesNotMatch(lockedHtml, /de-stage-bar|de-stage-level|de-stage-spec/);
});

test('P1-7: grandFinalReveal shows ceremonial Beyond metadata when revealed and hides secrets when locked', () => {
  const { grandFinalReveal } = loadP1Renderers();
  const base = buildPublicState(createRehearsalDemoState());
  const gf = base.tournament.matches.find((m) => m.id === 'GF');
  const secretChart = { ...base.library[5], title: 'HIDDEN_GF_CHART', artist: 'HIDDEN_GF_ARTIST', bpm: '241', totalNotes: 1717 };
  base.library[5] = secretChart;
  gf.songs = [base.library[0].id, base.library[1].id, secretChart.id];

  gf.songSelection.hostRevealed = false;
  const lockedHtml = grandFinalReveal(base);
  assert.match(lockedHtml, /Track <b>3 \/ 3<\/b>/);
  assert.match(lockedHtml, /FINAL TRACK · HOST SELECTION/);
  assert.match(lockedHtml, /song_cell_lock\.png/);
  assert.match(lockedHtml, /Secret Track/);
  assert.doesNotMatch(lockedHtml, /HIDDEN_GF_CHART|HIDDEN_GF_ARTIST|241|1717|gf-spec|match-level/);

  gf.songSelection.hostRevealed = true;
  const revealedHtml = grandFinalReveal(base);
  assert.match(revealedHtml, /Track <b>3 \/ 3<\/b>/);
  assert.match(revealedHtml, /FINAL TRACK · HOST SELECTION/);
  assert.match(revealedHtml, /HIDDEN_GF_CHART/);
  assert.match(revealedHtml, /HIDDEN_GF_ARTIST/);
  assert.match(revealedHtml, /match-level/);
  assert.match(revealedHtml, /<div class="gf-spec"><span>BPM 241<\/span><span>1717 NOTES<\/span><\/div>/);
});
