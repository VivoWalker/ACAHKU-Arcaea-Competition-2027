import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = path => fs.readFileSync(new URL('../public/'+path,import.meta.url));
const flush = () => new Promise(resolve => setImmediate(resolve));

function desk(search = '') {
  const nodes = [], events = {};
  class AudioContext {
    state = 'running';
    currentTime = 1;
    createGain() {
      return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelAndHoldAtTime() {} },
        connect() {} };
    }
    createBufferSource() {
      const node = { connect: x => x, start(time) { this.time = time; nodes.push(this); },
        stop(time) { this.stopAt = time ?? 0; } };
      return node;
    }
    decodeAudioData(path) { return {path, duration: 2}; }
  }
  const window = { AudioContext, addEventListener(k, fn) { events[k] = fn; } };
  window.parent = window;
  const canvas = {classList:{contains:()=>false}, append() {}};
  const document = {
    getElementById:()=>canvas, addEventListener() {},
    createElement: tag => ({tagName:tag.toUpperCase(),pause(){},removeAttribute(){},load(){},remove(){}}),
  };
  vm.runInNewContext(String(read('js/broadcast-media.js')), { window, document, location:{search},
    AudioContext, URLSearchParams, clearTimeout, setTimeout, console,
    MutationObserver: class { observe() {} },
    fetch: async path => ({ ok: !!read(path.slice(1)).length, arrayBuffer:()=>path }),
  });
  const media = window.StudioMedia;
  const sync = (scene, extra={}) => media.sync({scene, tournament:{matches:[]}, broadcast:{roulette:{}},...extra},scene);
  return {nodes, sync, media, events, document};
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
