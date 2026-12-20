import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createDefaultArcaeaState, createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { buildPublicState } from '../lib/tournament-engine.js';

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
