import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './vote-fixture.js';
import { createTournamentStore } from '../lib/store.js';
import { createPoller } from '../lib/vote-poller.js';
import { googleForms, failure } from '../lib/google-forms.js';

const env = {GOOGLE_CLIENT_ID:'id',GOOGLE_CLIENT_SECRET:'test',GOOGLE_REFRESH_TOKEN:'test'};
const google = {mode:'google',formId:'test',choiceId:'songs',checked:true,
  link:'https://docs.google.com/forms/d/e/example/viewform'};
test('local form preset only fills Control after a matching draw and ignores legacy codeId',async t=>{
  const {writeFileSync}=await import('node:fs');
  const {join}=await import('node:path');
  const f=fixture(t), store=createTournamentStore(f);
  const mapping=f.config.mapping.toReversed();
  writeFileSync(join(f.dataDir,'.vote-form.json'),JSON.stringify({...google,codeId:'legacy-code',mapping,seconds:5}),{mode:0o600});
  const worker=createPoller(store,()=>{});
  const s=store.getState(), draft=worker.snapshot(s,'control');
  assert.deepEqual(draft.mapping,mapping);
  assert.equal(draft.formId,google.formId);
  assert.equal(draft.choiceId,google.choiceId);
  assert.equal(draft.codeId,undefined);
  assert.equal(draft.link,google.link);
  assert.equal(draft.seconds,undefined);
  assert.equal(s.vote,undefined);
  assert.equal(worker.snapshot(s,'host').link,undefined);
  assert.equal(worker.snapshot(s,'scorekeeper'),undefined);
  assert.equal(worker.snapshot(s),undefined);
  assert.equal(createPoller(store,()=>{},{simulation:true}).snapshot(s,'control').formId,undefined);
  const other=structuredClone(s);
  const pool=other.tournament.matches.find(m=>m.id==='GF').songSelection.drawnPool;
  pool[0]='other';
  assert.equal(worker.snapshot(other,'control').mapping,undefined);
  pool.length=0;
  assert.equal(worker.snapshot(other,'control').formId,undefined);
  await worker.action('control','vote-configure',{...f.config,...google,formId:'saved',expectedRevision:s.revision});
  assert.equal(worker.snapshot(store.getState(),'control').formId,'saved');
});

test('private local account authenticates without leaking into state or snapshots',async t=>{
  const {writeFileSync}=await import('node:fs');
  const {join}=await import('node:path');
  const {generateKeyPairSync}=await import('node:crypto');
  const f=fixture(t), store=createTournamentStore(f);
  const key=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({format:'pem',type:'pkcs8'});
  const account={client_email:'local@example.invalid',private_key:key};
  writeFileSync(join(f.dataDir,'.google-service.json'),JSON.stringify(account),{mode:0o600});
  const issuers=[];
  const worker=createPoller(store,()=>{},{env:{},fetchImpl:async(url,init)=>{
    if (String(url).includes('oauth2')) {
      issuers.push(JSON.parse(Buffer.from(init.body.get('assertion').split('.')[1],'base64url')).iss);
      return Response.json({access_token:'stub',expires_in:3600});
    }
    return Response.json({responderUri:google.link,settings:{emailCollectionType:'DO_NOT_COLLECT'},
      items:[{questionId:'songs',required:true,
        choiceQuestion:{type:'CHECKBOX',shuffle:true,options:f.ids.map(value=>({value}))}}].map(question=>({questionItem:{question}}))});
  }});
  await worker.action('control','vote-configure',{...f.config,...google,expectedRevision:store.getState().revision});
  await worker.action('control','vote-open',{expectedRevision:store.getState().revision});
  assert.deepEqual(issuers,[account.client_email,account.client_email]);
  const state=store.getState();
  for (const item of [state,worker.snapshot(state,'control'),worker.snapshot(state)]) {
    assert.doesNotMatch(JSON.stringify(item),/local@example|PRIVATE KEY/);
  }
});

test('native fetch: OAuth cache, structure mismatch, pagination, multiselect and Retry-After',async t=>{
  const f=fixture(t), config={...f.config,...google};
  let tokens=0, fail=false;
  const form={responderUri:google.link,settings:{emailCollectionType:'DO_NOT_COLLECT'},
    items:[{questionId:'songs',required:true,
      choiceQuestion:{type:'CHECKBOX',shuffle:true,options:f.ids.map(value=>({value}))}}].map(question=>({questionItem:{question}}))};
  const api=googleForms({env,fetchImpl:async (url,init)=>{
    if(String(url).includes('oauth2')) {tokens++;return Response.json({access_token:'stub',expires_in:3600});}
    if(typeof url==='string') return Response.json(form);
    if(url.searchParams.get('fields')==='nextPageToken') {
      assert.equal(url.searchParams.get('pageSize'),'1');
      return fail ? new Response(null,{status:403}) : Response.json({});
    }
    if(fail) return new Response(null,{status:429,headers:{'Retry-After':'12'}});
    assert.equal(init.headers.Authorization,'Bearer stub');
    assert.equal(url.searchParams.get('filter'),'timestamp >= 1970-01-01T00:00:01.000Z');
    const second=url.searchParams.get('pageToken')==='more';
    return Response.json({responses:[{responseId:second?'a':'b',answers:{songs:{textAnswers:{
      answers:[{value:'A'},{value:'B'}]}},unrelated:{}}}],
      nextPageToken:second?undefined:'more'});
  }});
  await api.checkForm(config);
  form.items.push({questionItem:{question:{required:true,textQuestion:{}}}});
  await assert.rejects(api.checkForm(config),/only the song/);
  form.items.pop();
  const choice=form.items[0].questionItem.question.choiceQuestion;
  choice.shuffle=false;
  await assert.rejects(api.checkForm(config),/shuffled/);
  choice.shuffle=true;
  form.publishSettings={publishState:{isPublished:true}};
  await assert.rejects(api.checkForm(config),/Accepting responses/);
  form.publishSettings.publishState.isAcceptingResponses=true;
  await api.checkForm(config);
  const last=choice.options.at(-1);
  form.items[0].questionItem.question.choiceQuestion.options.pop();
  await assert.rejects(api.checkForm(config),/eight/);
  const rows=await api.list(config,1000);
  assert.deepEqual(rows.map(r=>r.responseId),['b','a']);
  assert.deepEqual(rows[0].choices,['A','B']);
  assert.equal('code' in rows[0],false);
  assert.equal(tokens,2);
  fail=true;
  choice.options.push(last);
  await assert.rejects(api.checkForm(config),/auth_invalid/);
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
    choices:[v.ids[i]]});
  source.read=v=>[row(v)];
  return {calls,source,act,row,start,advance:ms=>time+=ms,tick:()=>worker.tick(),store:()=>store,
    view:(role='host')=>worker.snapshot(store.getState(),role)};
}
test('weighted archives cannot resume or confirm under the in-person rules',async t=>{
  const r=await rehearsal(t);
  r.store().mutate(s=>{s.vote.keyCheck='legacy';s.vote.codeId='old-question';});
  r.start();
  r.advance(31000);
  await r.tick();
  assert.equal(r.calls.length,0);
  assert.equal(r.view().status,'legacy_vote');
  assert.equal(r.view('public'),undefined);
  await assert.rejects(r.act('close'),/weighted/);
  r.store().mutate(s=>{Object.assign(s.vote,{phase:'Ready',version:'old',
    result:{people:{inPerson:1,online:2},slots:s.vote.ids.slice(0,2).map(id=>[id]),tie:[]}});});
  await assert.rejects(r.act('confirm',{version:'old'}),/weighted/);
  await assert.rejects(r.act('retry'),/weighted/);
  await r.act('cancel');
  assert.equal(r.view().phase,'Draft');
  assert.equal(r.store().getState().vote.keyCheck,undefined);
  assert.equal(r.store().getState().vote.codeId,undefined);
});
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
  assert.equal(r.view().people.inPerson,1);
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
  assert.equal(r.view().people.inPerson,1);
  assert.equal(r.view().inPersonCode,undefined);
  assert.equal(r.view('public').onlineCode,undefined);
  assert.equal(r.view('public').link,undefined);
  r.start();
  assert.equal(r.view().people.inPerson,1);
  r.source.read=v=>[r.row(v),r.row(v)];
  await r.tick();
  assert.equal(r.view().people.inPerson,1);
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
  assert.equal(r.view().people.inPerson,2);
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
  assert.equal(r.view('public').onlineCode,undefined);
  assert.equal(r.view('public').link,undefined);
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
  assert.deepEqual(sim.snapshot(store.getState(),'public').people,{inPerson:11});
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
  assert.equal(r.view().people.inPerson,1);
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
