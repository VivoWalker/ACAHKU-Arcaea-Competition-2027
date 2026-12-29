import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Schema from '../lib/arcaea-tournament-schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const readRepo = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

test('P2-9: overlay topbars use Title Case, halfwidth separators, and singular Grand Final', () => {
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

  assert.match(overlayApp, /top\(st, 'Track ' \+ \(slot \+ 1\) \+ ' Result', m\.title\)/);
  for (const label of ['ACA Decision', 'Walkover', 'Tiebreak Result', 'Grand Final Totals', 'Match Result']) {
    assert.ok(overlayApp.includes(`'${label}'`), `missing Title Case label ${label}`);
  }
  assert.equal((songVote.match(/Grand Final · Song Vote/g) || []).length, 3);
  assert.doesNotMatch(songVote, /Grand Final \/ Song Vote/);
});

test('P2-10-A & P2-10-B: upper-bracket title pills avoid .bm-detail and Plan A ghost slots stay separate from .rb-seed', () => {
  const bracketCss = readRepo('public/overlay/bracket.css');
  assert.match(bracketCss, /\.bm-node:not\(\.bm-purple\):not\(\.bm-final\) > em \{/);
  assert.match(bracketCss, /clip-path:\s*polygon\(10px 0,\s*100% 0,\s*calc\(100% - 10px\) 100%,\s*0 100%\)/);
  assert.doesNotMatch(bracketCss, /\.bm em \{[^}]*clip-path:/);

  const briefingJs = readRepo('public/overlay/rules-briefing.js');
  const briefingCss = readRepo('public/overlay/rules-briefing.css');
  assert.match(briefingJs, /class="rb-seed-slots" aria-hidden="true"/);
  assert.match(briefingJs, /class="rb-seed-slot">S\$\{r\.seed\}<span>—<\/span>/);
  assert.match(briefingJs, /const seedSlots = root\.querySelectorAll\('\.rb-seed-slot'\);/);
  assert.match(briefingJs, /if \(seedSlots\[i\]\) seedSlots\[i\]\.style\.opacity = String\(split \? 0 : enter \* \(1 - p\)\);/);
  assert.match(briefingJs, /show\(labels\[1\],split \? group : enter\*lerp\(\.48,1,seeds\)\);/);
  assert.match(briefingCss, /\.rb-qual \.rb-seed-slot \{/);
});

test('P2-12: SCENES metadata matches the 23 broadcast scenes and omits retired arcaea-trailer', () => {
  const contentScenes = Schema.SCENES.filter((s) => s.id !== 'live');
  const liveScene = Schema.SCENES.find((s) => s.id === 'live');
  const finalStandings = Schema.SCENES.find((s) => s.id === 'final-standings');
  assert.equal(contentScenes.length, 23);
  assert.ok(contentScenes.some(scene => scene.id === 'match-call'));
  assert.ok(contentScenes.some(scene => scene.id === 'qualifier-result'));
  assert.equal(Schema.SCENES.some((s) => s.id === 'arcaea-trailer'), false);
  assert.match(liveScene.arcaeaLayout, /all 23 broadcast scenes/);
  assert.doesNotMatch(finalStandings.arcaeaLayout, /Official Prizes/);
  assert.match(finalStandings.arcaeaLayout, /Champion Spotlight \+ 2nd–8th Placement Board/);

  assert.doesNotMatch(readRepo('public/js/scenes.js'), /arcaea-trailer/);
  assert.doesNotMatch(readRepo('public/control/index.html'), /data-tab="trailer"/);
  assert.doesNotMatch(readRepo('public/js/broadcast-media.js'), /trailer:/);
});
