import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../server.js';

test('a producer can open the standby screen from the home page', async (t) => {
  const server = createApp({ dataDir: null });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /href="\/overlay\/"/);
  const overlay = await fetch(base + '/overlay/');
  assert.equal(overlay.status, 200);
  assert.match(await overlay.text(), /<h1>Standby<\/h1>/);
  const live = await fetch(base + '/overlay/live.html?obs=1');
  assert.equal(live.status, 200);
  assert.match(await live.text(), /<div id="sceneViewport"/);
  assert.match(await (await fetch(base + '/overlay/live')).text(), /<div id="sceneViewport"/);
  const css = await fetch(base + '/style.css');
  assert.match(css.headers.get('content-type'), /^text\/css/);
  assert.equal((await fetch(base + '/package.json')).status, 404);
});
