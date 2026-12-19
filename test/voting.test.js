import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';
import { createTournamentStore } from '../lib/store.js';
import { applyAction, buildPublicState } from '../lib/tournament-engine.js';
import { createVoting, finalMatch } from '../lib/voting.js';
import { tally } from '../lib/vote-rules.js';
import { fixture } from './vote-fixture.js';
import { mayAct } from '../lib/staff-access.js';

test('atomic GF, MC ruling, stale actions, secret host track, backups and replay',async t=>{
  const f = fixture(t), store = createTournamentStore(f);
  let clock = 1000;
  const vote = createVoting(store,{simulation:true,now:()=>clock});
  const state = store.getState;
  const act = (type,p={}) => vote.action('control','vote-'+type,{expectedRevision:state().revision,
    roundId:state().vote?.roundId,version:state().vote?.version,...p});
  await act('configure',f.config);
  await act('open');
  const n = store.listBackups().length;
  for(let i=0;i<550;i++) vote.tick();
  assert.equal(store.listBackups().length,n);
  assert.throws(()=>applyAction(state(),{type:'ban-pick-action',audiencePick1:f.ids[0]}));
  assert.throws(()=>applyAction(state(),{type:'draw-match-pool',matchId:'GF'}));
  clock = 32000;
  vote.tick();
  assert.equal(state().vote.closesAt,31000);
  const picks = f.ids.slice(0,2).reverse();
  const r = tally(f.ids,new Map([['id',{group:'online',ids:picks}]]));
  vote.ready('obsolete',r,clock);
  assert.equal(state().vote.phase,'Verifying');
  vote.ready(state().vote.attempt,r,clock);
  await assert.rejects(act('confirm'),/ruling/);
  await assert.rejects(act('rule',{picks:f.ids.slice(1,3)}));
  await act('rule',{picks});
  assert.deepEqual(state().refereeLog.at(-1).candidates,f.ids.slice(0,2));
  assert.deepEqual(finalMatch(state()).songs,[null,null,null]);
  await assert.rejects(act('confirm',{version:'wrong'}));
  await assert.rejects(act('confirm',{roundId:'old'}));
  const expectedRevision = state().revision;
  await act('confirm');
  await assert.rejects(act('confirm',{expectedRevision}),/revision/);
  await assert.rejects(act('confirm'));
  const saved = createTournamentStore(f).getState();
  assert.deepEqual(finalMatch(saved).songs,[...picks,null]);
  assert.equal(finalMatch(saved).songSelection.audienceMethod,'vote');
  const hidden = applyAction(saved,{type:'ban-pick-action',hostPick:'reserve-1'});
  assert.equal(finalMatch(hidden).songs[2],'reserve-1');
  assert.equal(finalMatch(buildPublicState(hidden)).songs[2],null);
  assert.equal(buildPublicState(hidden).vote,undefined);
});
test('new round rotates codes, manual fallback and score locks',async t=>{
  const f=fixture(t), store=createTournamentStore(f);
  const v=createVoting(store,{simulation:true});
  const state=store.getState;
  const act=(type,p)=>v.action('control','vote-'+type,{expectedRevision:state().revision,roundId:state().vote?.roundId,...p});
  await act('configure',f.config);
  await act('open');
  const first=v.round(state().vote);
  await act('cancel');
  await act('open');
  const next=v.round(state().vote);
  for(const k of ['roundId','online','inPerson']) assert.notEqual(first[k],next[k]);
  assert.notEqual(next.online,next.inPerson);
  await act('manual');
  const s=applyAction(state(),{type:'ban-pick-action',audiencePick1:f.ids[0],audiencePick2:f.ids[1]});
  assert.equal(finalMatch(s).songSelection.audienceMethod,'mc');
  finalMatch(s).scores[0][0]=1;
  assert.throws(()=>applyAction(s,{type:'ban-pick-action',audiencePick1:f.ids[2]}),/already has/);
});
test('HTTP auth, host context, role and revision boundaries',async t=>{
  const f=fixture(t);
  const codes={control:'c',host:'h',scorekeeper:'s'};
  const server=createApp({...f,codes,voting:{simulation:true}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  async function send(role,type,payload) {
    return (await fetch('http://127.0.0.1:'+server.address().port+'/api/actions?role='+role,{
      method:'POST',headers:{'Content-Type':'application/json',cookie:'arcaea_'+role+'='+codes[role]},body:JSON.stringify({type,payload})
    })).status;
  }
  const p={...f.config,expectedRevision:0};
  assert.equal(await send('other','vote-configure',p),401);
  for(const role of ['host','scorekeeper']) assert.equal(await send(role,'vote-configure',p),403);
  assert.equal(await send('control','vote-configure',p),200);
  assert.equal(await send('host','vote-open',{}),400);
  assert.equal(await send('host','vote-open',{expectedRevision:1}),200);
  const s=f.initialState;
  const allowed=()=>mayAct(s,'host',{type:'vote-confirm'});
  finalMatch(s).called=false;
  assert.equal(allowed(),false);
  finalMatch(s).called=true;
  finalMatch(s).status='completed';
  assert.equal(allowed(),false);
  finalMatch(s).status='pending';
  s.tournament.currentMatchId='U1';
  assert.equal(allowed(),false);
});
