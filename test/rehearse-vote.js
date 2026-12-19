// Starts only an isolated, loopback-only rehearsal. No real Forms requests.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server.js';
import { createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { drawMatchSongPool } from '../lib/tournament-engine.js';
import { finalMatch } from '../lib/voting.js';
import { loadStaffAccess } from '../lib/staff-access.js';

export function rehearsal(fixed=true) {
  const dataDir=mkdtempSync(join(tmpdir(),'gf-rehearsal-'));
  const initialState=createRehearsalDemoState();
  initialState.tournament.currentMatchId='GF';
  const gf=finalMatch(initialState);
  gf.players=initialState.qualifier.players.slice(0,2).map(p=>p.id);
  gf.called=true;
  drawMatchSongPool(initialState,'GF','rehearsal');
  initialState.scene='song-vote';
  const access=loadStaffAccess(dataDir,{});
  const server=createApp({dataDir,initialState,...access,voting:{simulation:true,fixed}});
  return {server,dataDir,...access};
}

if (import.meta.main) {
  const {server,dataDir}=rehearsal(!process.argv.includes('--empty'));
  server.listen(0,'127.0.0.1',()=>{
    console.log('SIMULATION ONLY http://127.0.0.1:'+server.address().port);
    console.log('Read .control-pin and .host-pin locally in',dataDir);
  });
}
