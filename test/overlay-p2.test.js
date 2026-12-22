import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Schema from '../lib/arcaea-tournament-schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const readRepo = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

test('P2-9: overlay topbars use Title Case, halfwidth separators, singular Grand Final, and Trailer detail', () => {
  const gfDef = Schema.MATCH_DEFINITIONS.find((m) => m.id === 'GF');
  assert.equal(gfDef.roundLabel, 'Grand Final');
  assert.equal(gfDef.title, 'Grand Final');

  const briefingData = readRepo('public/js/rules-briefing-data.js');
  const briefingJs = readRepo('public/overlay/rules-briefing.js');
  assert.doesNotMatch(briefingData, /Grand Finals/);
  assert.doesNotMatch(briefingJs, /Grand Finals/);

  const overlayApp = readRepo('public/overlay/overlay-app.js');
  const qualifierWaiting = readRepo('public/overlay/qualifier-waiting.js');
  const standings = readRepo('public/overlay/standings.js');
  const songVote = readRepo('public/overlay/song-vote.js');

  for (const [name, source] of [
    ['overlay-app.js', overlayApp],
    ['qualifier-waiting.js', qualifierWaiting],
    ['standings.js', standings],
    ['song-vote.js', songVote],
  ]) {
    assert.doesNotMatch(source, /\u3000/, `${name} should not contain fullwidth spaces`);
  }

  assert.match(overlayApp, /function feature\(st, section, headline, note, song, detail = ''\)/);
  assert.match(overlayApp, /return `\$\{top\(st, section, detail\)\}/);
  assert.match(overlayApp, /case 'arcaea-trailer': return feature\(st, 'Preview', st\.event\.title, st\.event\.subtitle, null, 'Trailer'\);/);
  assert.match(overlayApp, /top\(st, 'Track ' \+ \(slot \+ 1\) \+ ' Result', m\.title\)/);
  for (const label of ['ACA Decision', 'Walkover', 'Tiebreak Result', 'Grand Final Totals', 'Match Result']) {
    assert.ok(overlayApp.includes(`'${label}'`), `missing Title Case label ${label}`);
  }
  assert.equal((songVote.match(/Grand Final · Song Vote/g) || []).length, 3);
  assert.doesNotMatch(songVote, /Grand Final \/ Song Vote/);
});
