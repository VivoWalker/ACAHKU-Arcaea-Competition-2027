import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = path => fs.readFileSync(new URL('../public/'+path,import.meta.url));
const flush = () => new Promise(resolve => setImmediate(resolve));

function desk(search = '') {
  const elements = [], nodes = [], events = {}, loads = [];
  let clock;
  class AudioContext {
    constructor() { clock = this; }
    state = 'running';
    currentTime = 1;
    createGain() {
      return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} },
        connect() {} };
    }
    createBufferSource() {
      const node = { connect: x => x, start(time) { this.time = time; nodes.push(this); },
        stop(time) { this.stopAt = time ?? 0; } };
      return node;
    }
    decodeAudioData(path) {
      loads.push(path);
      if (!path.endsWith('.wav')) return {path, duration: 2};
      const bytes = read(path.slice(1));
      const duration = bytes.readUInt32LE(bytes.indexOf('data') + 4) / bytes.readUInt32LE(28);
      return {path, duration};
    }
  }
  const window = { dispatchEvent() {}, AudioContext, addEventListener(k, fn) { events[k] = fn; } };
  window.parent = window;
  const canvas = {classList:{contains:()=>false}, append(el) { elements.push(el); }};
  const document = {
    getElementById:()=>canvas, addEventListener() {},
    createElement: tag => ({tagName:tag.toUpperCase(),pause(){},removeAttribute(){},load(){},remove(){}}),
  };
  vm.runInNewContext(String(read('js/broadcast-media.js')), { window, document, location:{search},
    CustomEvent: class {}, AudioContext, URLSearchParams, clearTimeout, setTimeout, console,
    MutationObserver: class { observe() {} },
    fetch: async path => ({ ok: !!read(path.slice(1)).length, arrayBuffer:()=>path }),
  });
  const media = window.StudioMedia;
  const sync = (scene, extra={}) => media.sync({scene, tournament:{matches:[]}, broadcast:{roulette:{}},...extra},scene);
  return {elements, nodes, sync, media, events, document, clock, loads};
}

test('Program guards gameplay before transition, even with a late decode or media cue', async () => {
  for (const scene of ['qualifier-match','double-elimination-match']) {
    const {nodes,sync,media} = desk();
    sync('start');
    await flush();
    assert.equal(nodes.filter(n=>n.loop).length,1);
    sync('song-result');
    media.guard(scene,scene);
    sync(scene,{broadcast:{mediaCue:{scene,path:'/assets/bgm/test.ogg',duration:100,startedAt:Date.now()}}});
    await media.effect('shutter_open');
    await flush();
    assert.ok(nodes.every(n=>n.stopAt===0));
  }
});

test('Silent monitors, disabled buses and live volume zero stay quiet', async () => {
  for (const query of ['?audio=0','?preview=1','?bgm=0&sfx=0','']) {
    const {nodes,sync,media} = desk(query);
    sync('start',query ? {} : {broadcast:{audioVolume:0}});
    await flush();
    await media.effect('shutter_close');
    assert.equal(nodes.length,0);
  }
});

test('vote cues follow phases only and shared themes continue across scenes', async () => {
  const {nodes,sync} = desk();
  sync('song-vote',{vote:{phase:'Open'}});
  await flush();
  sync('song-vote',{vote:{phase:'Open', ballots:20}});
  await flush();
  assert.equal(nodes.length,1);
  sync('song-vote',{vote:{phase:'Confirmed'}});
  await flush();
  assert.match(nodes.at(-1).buffer.path,/song_confirm/);
  sync('grand-final-announcement');
  await flush();
  assert.equal(nodes.filter(n=>n.loop).length,1);
});

test('reduced motion skips interactive effects, retaining music', async () => {
  const {nodes,sync} = desk('?reduced=1');
  sync('song-selection');
  await flush();
  sync('song-vote');
  await flush();
  assert.ok(nodes.every(n=>n.loop));
  assert.equal(nodes[0].stopAt,1.32);
});

test('result intro meets the loop on the same clock, duplicate updates never stack', async () => {
  const {nodes,sync,events} = desk();
  sync('song-result');
  await flush();
  sync('song-result');
  await flush();
  assert.equal(nodes.length,2);
  assert.equal(nodes[0].time+nodes[0].buffer.duration,nodes[1].time);
  assert.ok(nodes[1].loop);
  events.obsSourceActiveChanged({detail:{active:false}});
  assert.ok(nodes.every(n=>n.stopAt===0));
  events.obsSourceActiveChanged({detail:{active:true}});
  await flush();
  assert.equal(nodes.length,4);
});

test('score sheets and awards use distinct themes and discard obsolete decodes', async () => {
  const {nodes,sync} = desk('?sfx=0');
  sync('qualifier-processing');
  sync('qualifier-result');
  await flush();
  assert.equal(nodes.length,1);
  assert.match(nodes[0].buffer.path,/result_core/);
  sync('qualifier-standings');
  sync('bracket');
  sync('final-standings');
  await flush();
  assert.equal(nodes.length,2);
  assert.match(nodes[1].buffer.path,/course_success/);
});

test('all registered scenes except gameplay have a local looping fallback', async () => {
  const window = {};
  vm.runInNewContext(String(read('js/scenes.js')), {window});
  for (const scene of Object.values(window.StudioScenes).flatMap(Object.keys)) {
    const {nodes,sync} = desk('?sfx=0');
    sync(scene,{qualifier:{stage1Songs:[]},derived:{}});
    await flush();
    assert.equal(nodes.filter(n=>n.loop).length,scene.endsWith('-match') ? 0 : 1,scene);
  }
});

test('briefing clicks only once per step and the mixer rejects overlapping bursts', async () => {
  const {nodes,sync,media} = desk();
  const step = stepId => sync('rules-briefing',{broadcast:{briefing:{stepId}}});
  step('A1');
  await flush();
  step('A1');
  await flush();
  assert.equal(nodes.length,1);
  step('A2');
  await flush();
  await Promise.all(['item_click','story_transition','song_confirm'].map(name=>media.effect(name)));
  assert.equal(nodes.length,2);
  assert.match(nodes[1].buffer.path,/item_click/);
});

test('missing profiles and pinned non-Program views cannot start a bed', async () => {
  const {nodes,sync,media} = desk();
  sync('unknown');
  sync('unknown');
  await flush();
  media.sync({scene:'qualifier-match',broadcast:{}},'start');
  await flush();
  assert.deepEqual(nodes,[]);
});

test('late effects are discarded when the source enters a match', async () => {
  const {nodes,sync,media} = desk('?bgm=0');
  sync('start');
  await flush();
  const pending = media.effect('song_confirm');
  media.guard('double-elimination-match','double-elimination-match');
  await pending;
  assert.equal(nodes.length,0);
});

test('winner stinger has priority on a direct result cut', async () => {
  const {nodes,sync} = desk('?bgm=0');
  sync('double-elimination-match');
  await flush();
  sync('result',{tournament:{currentMatchId:'GF'},derived:{matchEvaluations:{GF:{winner:'p1'}}}});
  await flush();
  assert.equal(nodes.length,1);
  assert.match(nodes[0].buffer.path,/winner_appear/);
});

test('video takes exclusive audio even when replacing custom music within the same scene', async () => {
  const {nodes,sync,media} = desk();
  const scene = 'grand-final-video';
  sync(scene,{broadcast:{media:{bgm:{path:'/assets/bgm/story_loop.ogg'}}}});
  await flush();
  await media.effect('course_complete');
  assert.equal(nodes.length,1);
  assert.equal(nodes[0].stopAt,undefined);
  sync(scene,{broadcast:{mediaCue:{scene,path:'/assets/finale/reveal.mp4',startedAt:Date.now(),duration:20}}});
  await media.effect('shutter_open');
  assert.equal(nodes[0].stopAt,0);
  assert.equal(nodes.length,1);
});

test('opening preserves shutter tail and chooses one entry cue, repeated themes reuse decodes', async () => {
  const {nodes,media,sync,clock,loads} = desk();
  sync('start');
  await flush();
  await media.effect('shutter_close');
  const close = nodes.at(-1);
  media.warm({broadcast:{}},'bracket');
  await flush();
  assert.equal(nodes.at(-1),close);
  assert.ok(close.buffer.duration > .92);
  clock.currentTime += .92;
  media.sync({scene:'bracket',broadcast:{}},'bracket',false,'shutter_open');
  await flush();
  assert.equal(close.stopAt,undefined);
  assert.equal(nodes.filter(n=>!n.loop).length,2);
  clock.currentTime += 1;
  media.sync({scene:'start',broadcast:{}},'start',false,'menu_in_short');
  await flush();
  assert.equal(nodes.filter(n=>n.cueName==='menu_in_short').length,1);
  assert.equal(loads.filter(p=>p.includes('title_core')).length,1);
});

test('accelerated grade and PM can overlap without pruning natural tails', async () => {
  const {nodes,media,sync,clock} = desk('?bgm=0');
  sync('song-result');
  await flush();
  clock.currentTime = 0;
  await media.effect('shutter_open');
  for (const [ms,name] of [[500,'track_pure'],[1580,'6_mp_player_score'],[2500,'grade_appear']]) {
    clock.currentTime = ms / 1500;
    await media.effect(name);
  }
  assert.equal(nodes.length,4);
  assert.equal(nodes[0].stopAt,0);
  assert.ok(nodes[1].buffer.duration > 4);
  assert.ok(nodes.slice(1).every(n=>n.stopAt===undefined));
});

test('draw, winner, batch, result, lobby and briefing replay fire once per change', async () => {
  for (const [scene,expected] of [['song-selection','item_click'],['result','6.2_winner_appear'],
    ['grand-final-totals','6.2_winner_appear'],['qualifier-waiting','3_mp_player_ready'],
    ['qualifier-result','6_mp_player_score'],['double-elimination-waiting','3_mp_player_ready'],
    ['rules-briefing','item_click']]) {
    const {nodes,sync,clock} = desk('?bgm=0');
    const step = seq => sync(scene, {
      tournament:{currentMatchId:'GF',currentSongSlot:seq,matches:[{id:'GF',songs:[],songSelection:{drawStartedAt:seq}}]},
      broadcast:{briefing:{stepId:'A1',seq}},
      derived:{matchEvaluations:{GF:{winner:seq ? 'player' : null}}},
      qualifier:{stage1Songs:[],currentGroupIndex:seq,currentSongSlot:0},
    });
    step(0);
    await flush();
    step(1);
    await flush();
    clock.currentTime += 2;
    step(1);
    await flush();
    assert.deepEqual(nodes.map(n=>n.cueName),[expected],scene);
    if (expected.includes('winner')) assert.equal(nodes[0].stopAt,undefined);
  }
});

test('timed qualifier results leave the score cue to the reveal and preserve the grade over PM', async () => {
  const { nodes, sync, media, clock } = desk('?bgm=0');
  sync('qualifier-processing');
  await flush();
  const result = () => sync('qualifier-result', { broadcast: { qualifierResultAt: 1200 }, qualifier: {} });
  result();
  await flush();
  assert.equal(nodes.length, 0);
  for (const [ms, name] of [[500, 'track_pure'], [1580, '6_mp_player_score'], [2500, 'grade_appear']]) {
    clock.currentTime = ms / 1000;
    await media.effect(name);
    result();
    await flush();
  }
  assert.deepEqual(nodes.map(n => n.cueName), ['track_pure', '6_mp_player_score', 'grade_appear']);
  sync('qualifier-match');
  assert.ok(nodes.every(n => n.stopAt === 0));
});

test('DE Ready plays only the selected slot twice on the server clock, then resumes BGM', async () => {
  const { elements, nodes, sync, media } = desk();
  const scene = 'double-elimination-waiting';
  const match = { id:'M', songs:['one','two','three'], songSelection:{hostRevealed:true} };
  const tournament = { matches:[match], currentMatchId:'M', currentSongSlot:1 };
  const songs = match.songs.map(songId => ({songId, path:'/assets/song-preview/'+songId+'.ogg', duration:10}));
  const broadcast = { readyPreview:{matchId:'M',slot:1,startedAt:10000}, media:{songs} };
  const update = serverNow => sync(scene,{serverNow, tournament, broadcast});
  for (const time of [9500,10500,16000,20500,25000]) update(time);
  await flush();
  assert.deepEqual(elements.map(el => el.src), [songs[1].path, songs[1].path]);
  assert.equal(nodes.some(n => n.loop), false);
  update(30500);
  await flush();
  assert.ok(nodes.some(n => n.loop && n.buffer.path.includes('mainmenu_vs')));
  media.guard('double-elimination-match','double-elimination-match');
  assert.ok(nodes.filter(n => n.loop).every(n => n.stopAt === 0));
  for (const extra of [{derived:{tie:{onAir:true}}}, {tournament:{...tournament,matches:[{...match,isGrandFinal:true}]}}]) {
    const fresh = desk();
    fresh.sync(scene,{serverNow:11000, tournament, broadcast, ...extra});
    assert.equal(fresh.elements.length,0);
  }
});
