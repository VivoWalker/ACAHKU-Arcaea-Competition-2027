import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './vote-fixture.js';
import { createTournamentStore } from '../lib/store.js';
import { createPoller } from '../lib/vote-poller.js';
import { googleForms, failure } from '../lib/google-forms.js';

const env = {GOOGLE_CLIENT_ID:'id',GOOGLE_CLIENT_SECRET:'test',GOOGLE_REFRESH_TOKEN:'test'};
const google = {mode:'google',formId:'test',choiceId:'songs',codeId:'code',checked:true,
  link:'https://docs.google.com/forms/d/e/example/viewform'};
test('native fetch: OAuth cache, structure mismatch, pagination, multiselect and Retry-After',async t=>{
  const f=fixture(t), config={...f.config,...google};
  let tokens=0, fail=false;
  const form={responderUri:google.link,settings:{emailCollectionType:'DO_NOT_COLLECT'},
    items:[{questionId:'code',required:true,textQuestion:{}},{questionId:'songs',required:true,
      choiceQuestion:{type:'CHECKBOX',options:f.ids.map(value=>({value}))}}].map(question=>({questionItem:{question}}))};
  const api=googleForms({env,fetchImpl:async (url,init)=>{
    if(String(url).includes('oauth2')) {tokens++;return Response.json({access_token:'stub',expires_in:3600});}
    if(typeof url==='string') return Response.json(form);
    if(fail) return new Response(null,{status:429,headers:{'Retry-After':'12'}});
    assert.equal(init.headers.Authorization,'Bearer stub');
    assert.equal(url.searchParams.get('filter'),'timestamp >= 1970-01-01T00:00:01.000Z');
    const second=url.searchParams.get('pageToken')==='more';
    return Response.json({responses:[{responseId:second?'a':'b',answers:{songs:{textAnswers:{
      answers:[{value:'A'},{value:'B'}]}},code:{textAnswers:{answers:[{value:'C'}]}},unrelated:{}}}],
      nextPageToken:second?undefined:'more'});
  }});
  await api.checkForm(config);
  form.items[1].questionItem.question.choiceQuestion.options.pop();
  await assert.rejects(api.checkForm(config),/eight/);
  const rows=await api.list(config,1000);
  assert.deepEqual(rows.map(r=>r.responseId),['b','a']);
  assert.deepEqual(rows[0].choices,['A','B']);
  assert.equal(tokens,2);
  fail=true;
  await assert.rejects(api.list(config,1000),e=>e.status==='rate_limited' && e.delay===12000);
});

async function rehearsal(t) {
  const f=fixture(t);
  let time=100000, store, worker;
  const calls=[];
  const source={checkForm:async()=>{},list:async(v,since,signal)=>{
    calls.push(since);
    return source.read(v,signal);
  }};
  const start=()=>{
    store=createTournamentStore(f);
    worker=createPoller(store,()=>{},{now:()=>time,source,stableMs:500,verifyMs:6000,overlapMs:500});
  };
  const act=(name,p={})=>worker.action('control','vote-'+name,{expectedRevision:store.getState().revision,
    roundId:store.getState().vote?.roundId,...p});
  start();
  await act('configure',{...f.config,...google});
  await act('open');
  const row=(v,id='x',i=0)=>({responseId:id,createTime:new Date(v.opensAt+1000).toISOString(),
    choices:[v.ids[i]],code:v.online});
  source.read=v=>[row(v)];
  return {calls,source,act,row,start,advance:ms=>time+=ms,tick:()=>worker.tick(),store:()=>store,
    view:(role='host')=>worker.snapshot(store.getState(),role)};
}
test('overlap, no concurrent reads, errors preserve snapshot, 429, restart and deadline',async t=>{
  const r=await rehearsal(t);
  r.advance(1500);
  const n=r.store().listBackups().length;
  let release;
  r.source.read=v=>new Promise(resolve=>{release=()=>resolve([r.row(v)]);});
  const pending=r.tick();
  await r.tick();
  assert.equal(r.calls.length,1);
  release();await pending;
  assert.equal(r.view().people.online,1);
  r.source.read=()=>{throw failure('rate_limited',3000);};
  r.advance(2000);await r.tick();
  assert.equal(r.calls[1],100500);
  assert.equal(r.view().status,'rate_limited');
  r.advance(4999);await r.tick();
  assert.equal(r.calls.length,2);
  r.source.read=()=>{throw Error('offline');};
  r.advance(2);await r.tick();
  assert.equal(r.view().status,'network_error');
  assert.equal(r.view().stale,true);
  assert.equal(r.view().people.online,1);
  const code=r.view().inPersonCode;
  r.start();
  assert.equal(r.view().inPersonCode,code);
  assert.equal(r.view().people.online,1);
  r.source.read=v=>[r.row(v),r.row(v)];
  await r.tick();
  assert.equal(r.view().people.online,1);
  assert.equal(r.store().listBackups().length,n);
  r.advance(30000);r.start();await r.tick();
  assert.equal(r.view().phase,'Verifying');
  assert.equal(r.view().closesAt,130000);
  assert.equal(r.calls.at(-1),null);
});
test('late in-window response, changing identities, complete double reconciliation and retry timeout',async t=>{
  const r=await rehearsal(t);
  r.advance(2000);await r.act('close');await r.tick();
  r.source.read=v=>[r.row(v,'late',1),r.row(v)];
  r.advance(501);await r.tick();
  assert.equal(r.view().people.online,2);
  assert.equal(r.view().phase,'Verifying');
  r.source.read=v=>[r.row(v),r.row(v,'new',1)];
  r.advance(501);await r.tick();
  assert.equal(r.view().phase,'Verifying');
  r.advance(501);await r.tick();
  assert.equal(r.view().phase,'Ready');
  await r.act('retry');
  r.source.read=()=>{throw failure('auth_invalid');};
  await r.tick(); assert.equal(r.view().status,'auth_invalid');
  r.advance(6001);await r.tick();
  assert.equal(r.view().phase,'Verifying');
  assert.equal(r.view().status,'verify_timeout');
  await r.act('retry');r.source.read=()=>[];
  await r.tick();r.advance(501);await r.tick();
  assert.equal(r.view().phase,'Ready');
  await assert.rejects(r.act('confirm',{version:r.view().version}),/No ballots/);
});
test('old asynchronous result discarded after cancel and reopen',async t=>{
  const r=await rehearsal(t);
  let resolve;
  r.source.read=v=>new Promise(done=>{resolve=()=>done([r.row(v)]);});
  const old=r.tick();
  await r.act('cancel');await r.act('open');
  resolve();await old;
  assert.equal(r.view().people,undefined);
  assert.equal(r.view('scorekeeper'),undefined);
  assert.equal(r.view('public').inPersonCode,undefined);
});
test('fixed simulation is reproducible and cannot open in production mode',async t=>{
  const f=fixture(t),store=createTournamentStore(f);
  const prod=createPoller(store,()=>{});
  await assert.rejects(prod.action('control','vote-configure',{...f.config,expectedRevision:0}));
  let time=1000;
  const sim=createPoller(store,()=>{},{simulation:true,now:()=>time});
  await sim.action('control','vote-configure',{...f.config,expectedRevision:0});
  await sim.action('host','vote-open',{expectedRevision:1});
  time+=12000;
  await sim.tick();
  assert.deepEqual(sim.snapshot(store.getState(),'public').people,{inPerson:7,online:4});
});
test('continuously changing full scans time out, network failures reset the agreement streak',async t=>{
  const r=await rehearsal(t);
  r.advance(2000);
  await r.act('close');
  for (let i=0;i<13;i++) {
    r.source.read=v=>[r.row(v,'id'+i)];
    await r.tick();
    r.advance(501);
  }
  assert.equal(r.view().phase,'Verifying');
  assert.equal(r.view().status,'verify_timeout');
  await r.act('retry');
  await r.tick();
  r.advance(501);
  r.source.read=()=>{throw failure('network_error');};
  await r.tick();
  assert.equal(r.view().people.online,1);
  r.advance(2001);
  r.source.read=v=>[r.row(v,'id11')];
  await r.tick();
  assert.equal(r.view().phase,'Verifying');
  r.advance(501);await r.tick();
  assert.equal(r.view().phase,'Ready');
});

test('service account signs separate read-only assertions and refreshes expired access',async ()=>{
  const { generateKeyPairSync,verify }=await import('node:crypto');
  const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
  const scopes=[];
  let now=100000;
  const api=googleForms({now:()=>now,env:{GOOGLE_CLIENT_EMAIL:'stub@example.invalid',
    GOOGLE_PRIVATE_KEY:privateKey.export({format:'pem',type:'pkcs8'})},fetchImpl:async(url,init)=>{
    if (String(url).includes('oauth2')) {
      const [header,body,signature]=init.body.get('assertion').split('.');
      assert.ok(verify('RSA-SHA256',Buffer.from(header+'.'+body),publicKey,Buffer.from(signature,'base64url')));
      scopes.push(JSON.parse(Buffer.from(body,'base64url')).scope);
      return Response.json({access_token:'test',expires_in:120});
    }
    return Response.json({});
  }});
  await api.list(google,null);
  await api.list(google,null);
  now+=61000;
  await api.list(google,null);
  await assert.rejects(api.checkForm(google));
  assert.deepEqual(scopes.map(scope=>scope.split('/').at(-1)),['forms.responses.readonly','forms.responses.readonly','forms.body.readonly']);
});
