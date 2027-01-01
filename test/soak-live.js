// Standalone rehearsal. No production data, external port or third-party services.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createApp } from '../server.js';
import { loadStaffAccess } from '../lib/staff-access.js';

const seconds = Number(process.argv[2] ?? 60);
const interval = Number(process.argv[3] ?? 1000);
assert.ok(Number.isFinite(seconds) && seconds > 0 && Number.isFinite(interval) && interval >= 0);
const dataDir = mkdtempSync(join(tmpdir(), 'live-soak-'));
const access = loadStaffAccess(dataDir, {});
const app = createApp({ dataDir, ...access, voting: { simulation: true } });
const streams = [];
const start = performance.now();
let writes = 0, peakMs = 0, peakRss = 0;
let failure;
function report() {
  const rss = Math.round(process.memoryUsage.rss() / 1048576);
  peakRss = Math.max(peakRss, rss);
  console.log(JSON.stringify({ seconds: Math.round((performance.now()-start)/1000), writes,
    peakMs: Math.ceil(peakMs), rss, peakRss, backups: app.store.listBackups().length,
    streams: streams.map(s => [s.role,s.revision,s.pings]) }));
}
try {
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  const base = 'http://127.0.0.1:' + app.address().port;
  const request = async (path, options) => {
    const res = await fetch(base + path, { signal: AbortSignal.timeout(8000), ...options });
    if (!res.ok) throw Error(path + ' ' + res.status + ' ' + await res.text());
    return res;
  };
  for (const role of ['control','host','scorekeeper','public','public']) {
    let cookie = '';
    if (role !== 'public') {
      const res = await request('/api/pair?role=' + role, { method:'POST',
        headers:{'Content-Type':'application/json'}, body:JSON.stringify({ code:access.pins[role] }) });
      cookie = res.headers.get('set-cookie').split(';')[0];
    }
    const abort = new AbortController();
    const stream = { role, cookie, abort, revision:-1, pings:0, lastPing:start };
    streams.push(stream);
    const url = role === 'public' ? '/api/events' : '/api/events?scope=operator&role=' + role;
    const res = await request(url, { signal:abort.signal, headers:{cookie} });
    stream.done = (async () => {
      let pending = '';
      for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
        const frames = (pending + chunk).split('\n\n');
        pending = frames.pop();
        for (const frame of frames) {
          const [event, line] = frame.split('\n');
          const data = JSON.parse(line.slice(6));
          if (event === 'event: ping') {
            stream.pings++;
            stream.lastPing = performance.now();
          } else {
            assert.equal(event, 'event: state');
            assert.equal(data.revision, stream.revision + 1, role + ' revision gap');
            stream.revision = data.revision;
            stream.scene = data.scene;
          }
        }
      }
      throw Error(role + ' disconnected');
    })().catch(error => { if (!abort.signal.aborted) failure = error; });
  }
  async function act(type, payload, actor = streams[0]) {
    const at = performance.now();
    const res = await request('/api/actions?role=' + actor.role, {
      method:'POST', headers:{ cookie:actor.cookie, 'Content-Type':'application/json' },
      body: JSON.stringify({ type, payload:{ ...payload, expectedRevision:writes } }) });
    const {state} = await res.json();
    writes++;
    assert.equal(state.revision, writes);
    while (streams.some(s => s.revision !== writes)) {
      if (failure) throw failure;
      assert.ok(performance.now() - at < 8000, 'SSE timeout');
      await delay(2);
    }
    for (const s of streams) {
      assert.equal(s.scene, state.scene);
      assert.ok(performance.now() - s.lastPing < 40000, 'Heartbeat timeout');
    }
    peakMs = Math.max(peakMs, performance.now() - at);
    return state;
  }
  await act('replace-roster', {names:Array.from({length:24}, (_,i) => 'Entrant ' + (i+1))});
  const draw = await act('draw-qualifier-order', {useNumbers:true});
  const group = draw.derived.linkPlayGroups[0];
  let last = start;
  do {
    for (const scene of ['qualifier-waiting','qualifier-match','qualifier-processing','qualifier-result','intermission']) {
      await act('take-cue', {scene,stage:'qualifier'});
      if (scene === 'qualifier-match') await act('trigger-countdown', {});
      if (scene === 'qualifier-processing') {
        for (const player of group.players) await act('record-qualifier-score',
          { playerId:player.id, round:draw.derived.activeRound, slot:0, score:9800000 + writes % 10000 }, streams[2]);
      }
      if (performance.now()-last >= 60000 || last === start) {
        const health = await (await request('/api/health')).json();
        assert.equal(health.clients, streams.length);
        assert.equal(health.revision, writes);
        report();
        last = performance.now();
      }
      if (interval) await delay(interval);
    }
  } while (performance.now()-start < seconds*1000);
  if (failure) throw failure;
  report();
  assert.ok(app.store.listBackups().length <= 500);
} finally {
  for (const s of streams) s.abort.abort();
  await Promise.all(streams.map(s => s.done));
  await new Promise(resolve => app.close(resolve));
  rmSync(dataDir, { recursive:true, force:true });
}
