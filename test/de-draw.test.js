import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultArcaeaState as create } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildPublicState, buildOperatorState, drawMatchSongPool } from '../lib/tournament-engine.js';
import { ScoreRules } from '../lib/load-umd.js';
import { createApp } from '../server.js';
import { fixture } from './vote-fixture.js';
import { mayAct } from '../lib/staff-access.js';

const matchId = 'W-R1-M1';
const match = s => s.tournament.matches[0];
const pick = (s, p) => applyAction(s, {type:'ban-pick-action', matchId, ...p});
const draw = s => drawMatchSongPool(s, matchId, 'review');

test('reserved charts stay private and cannot be reassigned or claimed after another draw', () => {
  const s = create();
  assert.ok(!buildPublicState(s).library.some(x=>x.id==='de-37'));
  assert.throws(()=>pick(s,{hostPick:'host-11'}), /reserved|host/i);
  assert.throws(()=>pick(s,{hostPick:'de-37'}), /eligible|reserved/i);
  assert.throws(()=>applyAction(s,{type:'set-qualifier-songs',
    stage1Songs:['host-11',...s.qualifier.stage1Songs.slice(1)]}),/reserved/i);
  const ids = draw(s);
  const assign = hostPick => pick(s,{matchId:'W-R1-M2',hostPick});
  assert.throws(()=>assign(ids[0]), /draw|pool/i);
  const other = assign('reserve-1');
  assert.throws(()=>pick(other,{matchId:'W-R1-M3',hostPick:'reserve-1'}), /host/i);
  s.library.find(x=>x.id==='de-37').eligible = true;
  match(s).songSelection.drawnPool[0]='de-37';
  assert.throws(()=>pick(s,{p1Ban:null,p2Ban:null,p1Pick:'de-37'}), /redraw/i);
  assert.ok(!buildPublicState(s).library.some(x=>x.id==='de-37'));
  assert.equal(match(buildPublicState(s)).songSelection.drawnPool.length,0);
  assert.ok(match(buildOperatorState(s)).songSelection.requiresRedraw);
  assert.ok(!draw(s).includes('de-37'));
});

test('historical unused candidates do not block a scheduled host, but actual picks still do', () => {
  for (const completed of [true,false]) {
    const s=create();
    const ids=draw(s);
    const prior=match(s);
    prior.songSelection.drawnPool[7]='de-37';
    prior.songs=[ids[0],ids[1],prior.songSelection.hostPick];
    if (completed) prior.status='completed';
    else prior.scores[0][0]=0;
    const before=structuredClone(prior);
    const pool=drawMatchSongPool(s,'L-R3','legacy');
    assert.equal(pool.length,8);
    assert.ok(!pool.includes('de-37'));
    assert.deepEqual(prior,before);
    prior.songs[1]='de-37';
    assert.throws(()=>drawMatchSongPool(s,'L-R3','legacy'),/player pick/);
  }
});

test('tiebreak requires a real tie, a free chart and no pending tiebreak', () => {
  const s=create();
  const add=(st,songId)=>applyAction(st,{type:'add-match-tiebreak',matchId,songId});
  assert.throws(()=>add(s,'de-1'),/tie/i);
  const m=match(s);
  m.players=['a','b'];
  m.scores=[[1,2,3],[3,2,1]];
  assert.throws(()=>add(s,'host-11'),/eligible|reserved/i);
  assert.throws(()=>add(s,'gf-2'),/eligible|reserved/i);
  assert.ok(!buildOperatorState(s).derived.nonReservedChartIds.includes('host-11'));
  const next=add(s,'tb-sacrosanct');
  assert.throws(()=>add(next,'de-1'),/pending|confirm/i);
  assert.throws(()=>pick(next,{matchId:'W-R1-M2',hostPick:'tb-sacrosanct'}),/tiebreak/i);
  assert.throws(()=>applyAction(s,{type:'add-qualifier-tiebreak',songId:'host-11',playerIds:['a','b']}),/eligible|reserved/i);
});

test('a pass locks a draw, only a current, reasoned Control override can reset it before scoring', () => {
  const s=create();
  draw(s);
  const locked=pick(s,{p1Ban:null});
  const force={type:'force-redraw-match-pool',matchId,expectedRevision:locked.revision,reason:'Panel error'};
  assert.throws(()=>draw(locked),/locked|control/i);
  assert.throws(()=>applyAction(locked,{...force,reason:' '}),/reason/i);
  assert.throws(()=>applyAction(locked,{...force,expectedRevision:-1}),/changed/i);
  assert.equal(mayAct(locked,'host',force),false);
  assert.equal(mayAct(locked,'scorekeeper',force),false);
  const reset=applyAction(locked,force);
  assert.deepEqual(match(reset).songSelection.banDecided,[false,false]);
  assert.equal(reset.refereeLog.at(-1).reason,force.reason);
  assert.equal(buildPublicState(reset).refereeLog,undefined);
  match(locked).scores[0][0]=0;
  assert.throws(()=>applyAction(locked,force),/scores/i);
});

test('HTTP refuses supplied draw seeds and only Control may override a pass with the current revision', async t => {
  const f=fixture(t), codes={control:'ctl',host:'mc',scorekeeper:'score'};
  f.initialState.tournament.currentMatchId=matchId;
  match(f.initialState).called=true;
  const app=createApp({...f,codes,voting:{simulation:true}});
  await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
  t.after(()=>app.close());
  async function send(role,type,extra={}) {
    const response=await fetch('http://127.0.0.1:'+app.address().port+'/api/actions?role='+role,{
      method:'POST',headers:{'Content-Type':'application/json',cookie:'arcaea_'+role+'='+codes[role]},
      body:JSON.stringify({type,payload:{matchId,expectedRevision:app.store.getState().revision,...extra}})
    });
    await response.text();
    return response.status;
  }
  for(const role of ['control','host']) assert.equal(await send(role,'draw-match-pool',{seed:'client'}),400);
  assert.equal(await send('host','draw-match-pool'),200);
  assert.equal(await send('host','ban-pick-action',{p1Ban:null}),200);
  assert.equal(await send('host','draw-match-pool'),400);
  const force='force-redraw-match-pool', reason='Referee decision';
  for(const role of ['host','scorekeeper']) assert.equal(await send(role,force,{reason}),403);
  assert.equal(await send('control',force,{reason,expectedRevision:0}),400);
  assert.equal(await send('control',force,{reason}),200);
  assert.equal(app.store.getState().refereeLog.at(-1).reason,reason);
});

test('same-title charts yield exact feasible quotas before borrowing from adjacent buckets', () => {
  const s=create(), id='W-R2-M1';
  const keep=['de-21','de-22','de-3','de-8','de-9','de-10','de-11','de-16','de-24','de-1'];
  for(const x of s.library) if(x.pool==='de-pool') x.eligible=keep.includes(x.id);
  for(let seed=0;seed<20;seed++){
    const ids=drawMatchSongPool(s,id,seed);
    assert.ok(ids.includes('de-21') && ids.includes('de-1') && ids.includes('de-3'));
    assert.ok(!ids.includes('de-22'));
  }
  s.library.find(x=>x.id==='de-3').eligible=false;
  const ids=drawMatchSongPool(s,id,0);
  assert.equal(ids.length,8);
  assert.equal(new Set(ids.map(i=>s.library.find(x=>x.id===i).title)).size,8);
  assert.equal(ids.filter(i=>ScoreRules.difficultyBucket(s.library.find(x=>x.id===i))==='10+').length,6);
});

test('DE level validation handles legacy plus notation without rounding unsupported charts', () => {
  assert.equal(ScoreRules.difficultyBucket({level:'10+'}),'10+');
  for(const level of [9,12,'?',null,'11+']){
    assert.throws(()=>ScoreRules.difficultyBucket({level}),/level/i);
    const s=create(), song=s.library.find(x=>x.id==='de-3');
    assert.throws(()=>applyAction(s,{type:'upsert-song',song:{...song,level}}),/level/i);
    song.level=level;
    assert.throws(()=>draw(s),/level/i);
  }
});
