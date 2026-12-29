import test from 'node:test';
import reference from './event-chart-reference.json' with { type: 'json' };
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildPublicState, getMatchDrawProfile } from '../lib/tournament-engine.js';
import { ScoreRules } from '../lib/load-umd.js';
import { validateImport } from '../lib/recovery.js';

test('event library preserves chart order, separate appearances and playable media references', () => {
  const state = createDefaultArcaeaState();
  validateImport(state);
  const { library, qualifier, broadcast } = state;
  const charts = new Map(library.map(s => [s.id, s]));
  assert.equal(charts.size, 97);
  assert.equal(library.length, charts.size);
  assert.ok(library.every(s => s.pack?.trim()));
  assert.equal(new Set(library.map(s => s.art)).size, 85);
  assert.deepEqual(library.filter(s => s.pool === 'tiebreak').map(s =>
    [s.id, s.title, s.pack, s.difficulty, s.constant, s.totalNotes, s.eligible]),
    [['de-68', 'Heavenly caress', 'Memory Archive', 'BYD', 10.9, 1717, true],
     ['tb-sacrosanct', '⊥⊬', 'Divine Oblivion', 'FTR', 10.7, 1888, true]]);
  assert.equal(library.filter(s => s.difficulty === 'INS').length, 4);
  assert.equal(library.filter(s => s.full).length, 3);
  assert.equal(library.filter(s => s.pool === 'de-pool').length, 67);
  assert.equal(library.filter(s => s.pool === 'de-pool' && s.eligible !== false).length, 66);
  assert.equal(charts.get('de-37').eligible, false);
  assert.equal(charts.get('host-11').title, 'Aegleseeker');
  assert.equal(charts.get('host-11').eligible, true);
  const xterfusion = charts.get('host-6');
  assert.deepEqual(
    [xterfusion.title, xterfusion.difficulty, xterfusion.level, xterfusion.plus, xterfusion.constant, xterfusion.totalNotes],
    ['Xterfusion', 'ETR', '10', true, 10.7, 1441]
  );
  assert.equal(charts.get('de-51').constant, 10.3);
  assert.equal(charts.get('de-59').constant, 10.5);
  assert.equal(library.filter(s => s.pool === 'gf-pool').length, 8);
  assert.equal(charts.get('de-2').bpm, '170?');
  assert.deepEqual([...qualifier.stage1Songs, ...qualifier.stage2Songs].map(id => charts.get(id).title),
    ['Vindication', 'Lost Desire', 'Sheriruth', 'Antagonism', 'Swan Song', 'PRAGMATISM']);
  const previews = new Map(broadcast.media.songs.map(c => [c.songId, c.path]));
  assert.equal(new Set(previews.values()).size, 84);
  for (const song of library) {
    assert.ok(song.totalNotes > 0 && previews.has(song.id));
    assert.ok(Number.isFinite(song.constant) && song.constant > 0, song.id + ' needs a chart constant');
    const base = Math.trunc(song.constant);
    const frac = Math.round((song.constant - base) * 10);
    const expectedPlus = base === 11 ? frac >= 8 : (base >= 7 && base <= 10 ? frac >= 7 : false);
    assert.equal(Number(song.level), base, `${song.id} level vs constant`);
    assert.equal(song.plus, expectedPlus, `${song.id} plus vs constant`);
    for (const file of [song.art, previews.get(song.id), song.full].filter(Boolean)) {
      assert.ok(statSync(new URL('../public' + file, import.meta.url)).size > 0, file);
    }
  }
});

test('applying the event preset updates existing idle events and preserves unrelated settings', () => {
  const previous = createDefaultArcaeaState({ library: [], broadcast: { audioVolume: 0.4 } });
  const state = applyAction(previous, { type: 'apply-library-preset' });
  assert.equal(state.broadcast.audioVolume, 0.4);
  assert.equal(state.broadcast.media.songs.length, 97);
  assert.equal(state.qualifier.stage2Songs.length, 3);
  const publicState = buildPublicState(state);
  const hostRows = [1, 2, 3, 4, 7, 8, 5, 6, 12, 9, 10, 11, 13];
  const legacy = createDefaultArcaeaState({ library: state.library.map(({hostMatchId, ...s}) => s) });
  for (const m of legacy.tournament.matches) {
    assert.equal(m.songSelection.hostPick, m.isGrandFinal ? null : 'host-' + m.order);
  }
  for (const m of state.tournament.matches) {
    const host = m.isGrandFinal ? null : 'host-' + hostRows[m.order - 1];
    if (host) assert.equal(state.library.find(s => s.id === host).hostMatchId, m.id);
    assert.equal(m.songSelection.hostPick, host);
    assert.equal(m.songs[2], host);
    assert.equal(publicState.tournament.matches.find(row => row.id === m.id).songs[2], null);
    const drawn = applyAction(state, { type: 'draw-match-pool', matchId: m.id, seed: 'preset' });
    const ids = drawn.tournament.matches.find(row => row.id === m.id).songSelection.drawnPool;
    assert.equal(new Set(ids).size, 8);
    assert.ok(ids.every(id => id.startsWith(m.isGrandFinal ? 'gf-' : 'de-')));
    if (!m.isGrandFinal) {
      assert.ok(!ids.includes('de-37'));
      assert.ok(!ids.some((id) => {
        const song = state.library.find((s) => s.id === id);
        return song.title === 'Aegleseeker' && song.difficulty === 'FTR';
      }));
      const counts = { '10': 0, '10+': 0, '11': 0 };
      for (const id of ids) {
        counts[ScoreRules.difficultyBucket(state.library.find((s) => s.id === id))]++;
      }
      assert.deepEqual(counts, getMatchDrawProfile(m.id).quotas, m.id);
    }
    assert.throws(() => applyAction(drawn, { type: 'apply-library-preset' }), /before the draw/);
  }
  assert.ok(!publicState.library.some(s => s.pool === 'host'));
  assert.ok(!publicState.broadcast.media.songs.some(s => s.songId.startsWith('host-')));
  assert.throws(() => applyAction(state, { type: 'add-match-tiebreak' }), /Choose an eligible/);
  assert.throws(() => applyAction(state, { type: 'add-qualifier-tiebreak' }), /Choose an eligible/);
});

// Frozen competition roster. Review against the Song List and note-count source
// before changing a tuple. Never regenerate this fixture from the preset in CI.
test('every event ID keeps its exact title, chart, constant and note count', () => {
  const { library } = createDefaultArcaeaState();
  const actual = new Map(library.map(c => [c.id, c]));
  assert.equal(reference.length, 97);
  assert.equal(new Set(reference.map(([id]) => id)).size, actual.size);
  for (const [id, title, difficulty, constant, notes] of reference) {
    const chart = actual.get(id);
    assert.ok(chart, 'Missing chart ' + id);
    assert.deepEqual([chart.title, chart.difficulty, chart.constant, chart.totalNotes],
      [title, difficulty, constant, notes], id + ' differs from the reviewed chart list');
  }
});
