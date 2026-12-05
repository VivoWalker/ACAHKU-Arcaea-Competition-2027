import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server.js';

test('HTTP routes, static assets, security traversal, SSE live push, and disk persistence', async (t) => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arcaea-2027-test-'));
  t.after(() => fs.rmSync(tempDir, { recursive: true, force: true }));

  const app1 = createApp({ dataDir: tempDir });
  app1.listen(0, '127.0.0.1');
  await once(app1, 'listening');
  const base = `http://127.0.0.1:${app1.address().port}`;

  // 1. Check all core routes and static files
  for (const route of ['/', '/overlay/', '/overlay/live.html', '/control/', '/scorekeeper/', '/host/']) {
    const res = await fetch(base + route);
    assert.equal(res.status, 200, `Expected 200 on ${route}`);
    assert.match(res.headers.get('content-type'), /^text\/html/);
  }

  for (const asset of [
    '/overlay/arcaea-overlay.css',
    '/assets/ui/fonts.css',
    '/js/arcaea-components.js',
    '/assets/placeholders/emblem-arcaea-tourney.svg',
    '/assets/arcaea/topbar/top_bar_bg.png',
  ]) {
    const res = await fetch(base + asset);
    assert.equal(res.status, 200, `Expected 200 on ${asset}`);
  }

  // 2. Reject sensitive files & traversal
  assert.equal((await fetch(base + '/package.json')).status, 404);
  assert.equal((await fetch(base + '/.env')).status, 404);
  assert.equal((await fetch(base + '/../server.js')).status, 404);

  // 3. Verify secret host song is visible on /api/state (operator) and hidden on /api/public-state
  const opInit = await (await fetch(base + '/api/state')).json();
  const pubInit = await (await fetch(base + '/api/public-state')).json();
  const opM1 = opInit.tournament.matches.find((m) => m.id === 'W-R1-M1');
  const pubM1 = pubInit.tournament.matches.find((m) => m.id === 'W-R1-M1');
  assert.equal(opM1.songSelection.hostPick, 'de-12');
  assert.equal(pubM1.songSelection.hostPick, null);
  assert.equal(pubM1.hostPickStatus, 'designated-hidden');

  // 4. Connect SSE client and verify real-time push on POST /api/actions
  const sseAbort = new AbortController();
  const sseRes = await fetch(base + '/api/events', { signal: sseAbort.signal });
  assert.equal(sseRes.status, 200);
  const reader = sseRes.body.getReader();
  const decoder = new TextDecoder();

  let buffer = '';
  const readNextEvent = async () => {
    while (true) {
      const sep = buffer.indexOf('\n\n');
      if (sep !== -1) {
        const chunk = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        const dataLine = chunk.split('\n').find((l) => l.startsWith('data: '));
        if (dataLine) return JSON.parse(dataLine.slice(6));
      }
      const { value, done } = await reader.read();
      if (done) throw new Error('SSE stream ended prematurely');
      buffer += decoder.decode(value, { stream: true });
    }
  };

  const firstEvent = await readNextEvent();
  assert.equal(firstEvent.scene, 'double-elimination-match');

  const actRes = await fetch(base + '/api/actions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'set-scene', payload: { scene: 'bracket' } }),
  });
  assert.equal(actRes.status, 200);

  const pushedEvent = await readNextEvent();
  assert.equal(pushedEvent.scene, 'bracket');

  sseAbort.abort();
  await new Promise((resolve) => app1.close(resolve));

  // 5. Verify disk persistence by booting a second server instance on the same tempDir
  const app2 = createApp({ dataDir: tempDir });
  app2.listen(0, '127.0.0.1');
  await once(app2, 'listening');
  t.after(() => new Promise((resolve) => app2.close(resolve)));

  const reloaded = await (await fetch(`http://127.0.0.1:${app2.address().port}/api/state`)).json();
  assert.equal(reloaded.scene, 'bracket');
  assert.ok(reloaded.revision >= 1);
});
