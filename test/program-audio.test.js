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
  const canvas = {classList:{contains:()=>false}};
  const document = {getElementById:()=>canvas, addEventListener() {}};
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
