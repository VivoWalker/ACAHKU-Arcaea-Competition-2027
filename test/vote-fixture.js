import { createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { drawMatchSongPool } from '../lib/tournament-engine.js';
import { finalMatch } from '../lib/voting.js';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function fixture(t) {
  const dataDir = mkdtempSync(join(tmpdir(),'gf-test-'));
  t.after(() => rmSync(dataDir,{recursive:true,force:true}));
  const initialState = createDefaultArcaeaState();
  initialState.tournament.currentMatchId = 'GF';
  finalMatch(initialState).called = true;
  drawMatchSongPool(initialState,'GF','test');
  const ids = finalMatch(initialState).songSelection.drawnPool;
  const mapping = ids.map(chartId => ({chartId,option:chartId}));
  return {dataDir,initialState,ids,config:{mapping,mode:'simulation',seconds:30}};
}
