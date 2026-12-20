import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fixture } from './vote-fixture.js';
import { createApp } from '../server.js';
import { finalMatch } from '../lib/voting.js';

test('Forms stub → public SSE, private roles, closed audit and atomic confirmed tracks',async t=>{
  const f=fixture(t);
  const codes={control:'control',host:'host',scorekeeper:'score'};
  const env={GOOGLE_CLIENT_ID:'client',GOOGLE_CLIENT_SECRET:'private-client',GOOGLE_REFRESH_TOKEN:'private-refresh'};
  const link='https://docs.google.com/forms/d/e/demo/viewform';
  let time=100000,scans=0,accepting=false;
  const fetchImpl=async url=>{
    if (String(url).includes('oauth2')) return Response.json({access_token:'private-access',expires_in:3600});
    if (typeof url==='string') return Response.json({responderUri:link,publishSettings:{publishState:{isPublished:true,isAcceptingResponses:accepting}},settings:{emailCollectionType:'DO_NOT_COLLECT'},
      items:[{questionId:'songs',required:true,
        choiceQuestion:{type:'CHECKBOX',shuffle:true,options:f.ids.map(value=>({value}))}}].map(question=>({questionItem:{question}}))});
    if (url.searchParams.get('fields')==='nextPageToken') return Response.json({});
    if (!url.searchParams.has('filter')) scans++;
    const answers=values=>({textAnswers:{answers:values.map(value=>({value}))}});
    return Response.json({responses:[
      {responseId:'private-row-0',createTime:new Date(100000).toISOString(),answers:{songs:answers(f.ids.slice(0,2))}},
      {responseId:'private-row-1',createTime:new Date(100000).toISOString(),answers:{songs:answers(f.ids.slice(0,1))}},
      {responseId:'private-row-2',createTime:new Date(100000).toISOString(),answers:{songs:answers([])}},
    ]});
  };
  const app=createApp({...f,codes,now:()=>time,voting:{fetchImpl,env,stableMs:30}});
  await new Promise(r=>app.listen(0,'127.0.0.1',r));
  t.after(()=>app.close());
  const base='http://127.0.0.1:'+app.address().port;
  const headers=role=>({'Content-Type':'application/json',cookie:'arcaea_'+role+'='+codes[role]});
  const get=async(path,role)=> (await fetch(base+path,{headers:headers(role)})).json();
  const live=app.store.getState;
  async function post(type,p={},role='host',expected=200) {
    const payload={roundId:live().vote?.roundId,expectedRevision:live().revision,...p};
    const res=await fetch(base+'/api/actions?role='+role,{method:'POST',headers:headers(role),body:JSON.stringify({type,payload})});
    assert.equal(res.status,expected);
    return (await res.json()).state;
  }
  await post('vote-configure',{...f.config,mode:'google',checked:true,link,formId:'test',choiceId:'songs'},'control');
  const draftRevision=live().revision;
  await post('vote-open',{},'host',400);
  assert.equal(live().revision,draftRevision);
  assert.equal(live().vote.phase,'Draft');
  assert.equal(live().vote.opensAt,undefined);
  accepting=true;
  const host=await post('vote-open');
  assert.equal(host.vote.inPersonCode,undefined);
  assert.equal(host.vote.onlineCode,undefined);
  assert.equal(host.vote.codeId,undefined);
  assert.equal(host.vote.link,link);
  assert.equal(existsSync(join(f.dataDir,'.vote-key')),false);
  const revision=live().revision;
  const count=app.store.listBackups().length;
  function safe(value,isPublic=false) {
    const text=JSON.stringify(value);
    assert.doesNotMatch(text,/private-|responseId|answers|inPersonCode|onlineCode|codeId|refresh_token|keyCheck|access_token/);
    if (isPublic) assert.ok(!text.includes(link));
  }
  async function stream(path,role,until) {
    const res=await fetch(base+path,{headers:headers(role),signal:AbortSignal.timeout(4500)});
    const decoder=new TextDecoder();
    let buffer='';
    for await(const chunk of res.body){
      buffer+=decoder.decode(chunk,{stream:true});
      const frames=buffer.split('\n\n');
      buffer=frames.pop();
      for (const frame of frames) {
        if (!frame.startsWith('event: state')) continue;
        const s=JSON.parse(frame.split('data: ')[1]);
        safe(s,!role);
        if (until(s)) return s;
      }
    }
    assert.fail('missing SSE frame');
  }
  const open=await stream('/api/events',null,s=>s.vote.people?.inPerson===2);
  assert.equal(open.vote.onlineCode,undefined);
  assert.equal(open.vote.inPersonCode,undefined);
  assert.equal(open.vote.link,undefined);
  assert.deepEqual(open.vote.people,{inPerson:2});
  assert.deepEqual(open.vote.rows.slice(0,2),[
    {chartId:f.ids[0],inPerson:2,score:100,rank:1},
    {chartId:f.ids[1],inPerson:1,score:50,rank:2},
  ]);
  assert.equal(open.revision,revision);
  assert.equal(app.store.listBackups().length,count);
  safe(await get('/api/public-state'),true);
  safe(await get('/api/state?role=scorekeeper','scorekeeper'));
  const scorer=await stream('/api/events?scope=operator&role=scorekeeper','scorekeeper',()=>true);
  assert.equal(scorer.vote,undefined);
  assert.equal((await fetch(base+'/api/rehearsal-ballot')).status,404);
  await post('vote-close',{},'scorekeeper',403);
  await post('vote-confirm',{},'host',400);
  time+=500;
  await post('vote-close');
  await stream('/api/events',null,s=>s.vote.people?.inPerson===2);
  await new Promise(r=>setTimeout(r,260));
  time+=100;
  await stream('/api/events',null,s=>s.vote.phase==='Ready');
  assert.equal(scans,2);
  assert.deepEqual(finalMatch(live()).songs,[null,null,null]);
  const payload={version:live().vote.version,expectedRevision:live().revision};
  const done=await post('vote-confirm',payload);
  await post('vote-confirm',payload,'host',400);
  assert.deepEqual(finalMatch(done).songs,[...f.ids.slice(0,2),null]);
  assert.equal(finalMatch(done).songSelection.audienceMethod,'vote');
  await post('ban-pick-action',{hostPick:'reserve-1'});
  const pub=await get('/api/public-state');
  safe(pub,true);
  assert.equal(finalMatch(pub).songs[2],null);
  assert.deepEqual(pub.vote.winners,f.ids.slice(0,2));
  for (const file of ['tournament-state.json','.vote-snapshot',...app.store.listBackups().map(b=>'backups/'+b.id)]) {
    const text=readFileSync(join(f.dataDir,file),'utf8');
    assert.doesNotMatch(text,/private-|responseId|access_token|refresh_token|keyCheck|codeId/);
  }
  assert.doesNotMatch(JSON.stringify(await get('/api/recovery?download=current','control')),/private-|responseId/);
});
