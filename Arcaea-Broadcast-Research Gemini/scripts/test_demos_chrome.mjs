import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const SROOT = 'C:\\Users\\yan62\\.gemini\\antigravity\\brain\\d55baac0-96c7-4a6a-92b3-d4acf6309168\\scratch\\Arcaea-Broadcast-Research';
const SHOTS_DIR = path.join(SROOT, 'research', 'demo_screenshots');
const REPORT_PATH = path.join(SROOT, 'research', 'parsed', 'demo_test_report.json');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA_DIR = 'C:\\Users\\yan62\\.gemini\\antigravity\\brain\\d55baac0-96c7-4a6a-92b3-d4acf6309168\\scratch\\_cdp_profile';

fs.mkdirSync(SHOTS_DIR, { recursive: true });
fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
fs.rmSync(USER_DATA_DIR, { recursive: true, force: true });
fs.mkdirSync(USER_DATA_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      if (urlPath === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      const safeRel = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
      let full = path.join(SROOT, safeRel === path.sep || safeRel === '\\' || safeRel === '/' ? 'demos/index.html' : safeRel);
      if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, 'index.html');
      if (!full.startsWith(SROOT) || !fs.existsSync(full)) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(full).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ server: srv, port: addr.port, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function launchChrome() {
  return new Promise((resolve, reject) => {
    const proc = spawn(CHROME_PATH, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--remote-debugging-port=0',
      `--user-data-dir=${USER_DATA_DIR}`,
      '--window-size=1920,1080',
      'about:blank'
    ], { stdio: ['ignore', 'pipe', 'pipe'] });

    let stderrBuf = '';
    const timeout = setTimeout(() => reject(new Error('Chrome startup timeout: ' + stderrBuf)), 15000);

    function onData(chunk) {
      stderrBuf += chunk.toString('utf8');
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timeout);
        resolve({ proc, browserWsUrl: m[1] });
      }
    }
    proc.stderr.on('data', onData);
    proc.stdout.on('data', onData);
    proc.on('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error(`Chrome exited prematurely (${code}): ${stderrBuf}`));
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          if (msg.error) p.reject(new Error(msg.error.message));
          else p.resolve(msg.result);
        }
      } else if (msg.method) {
        const list = this.events.get(msg.method) || [];
        list.forEach(fn => fn(msg.params, msg.sessionId));
      }
    });
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }

  on(method, fn) {
    if (!this.events.has(method)) this.events.set(method, []);
    this.events.get(method).push(fn);
  }

  close() {
    try { this.ws.close(); } catch (_) {}
  }
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function runTests() {
  const { server, baseUrl } = await startStaticServer();
  const { proc, browserWsUrl } = await launchChrome();
  const cdp = new CDPClient(browserWsUrl);
  await cdp.ready;

  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

  await cdp.send('Page.enable', {}, sessionId);
  await cdp.send('Runtime.enable', {}, sessionId);
  await cdp.send('Network.enable', {}, sessionId);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false
  }, sessionId);
  await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
    color: { r: 0, g: 0, b: 0, a: 0 }
  }, sessionId);

  let reqUrls = [];
  let failedReqs = [];
  let exceptions = [];
  let consoleErrors = [];

  cdp.on('Network.requestWillBeSent', (p, sid) => {
    if (sid !== sessionId) return;
    reqUrls.push(p.request.url);
  });
  cdp.on('Network.responseReceived', (p, sid) => {
    if (sid !== sessionId) return;
    if (p.response && p.response.status >= 400) {
      failedReqs.push({ url: p.response.url, status: p.response.status });
    }
  });
  cdp.on('Network.loadingFailed', (p, sid) => {
    if (sid !== sessionId) return;
    failedReqs.push({ requestId: p.requestId, errorText: p.errorText, type: p.type });
  });
  cdp.on('Runtime.exceptionThrown', (p, sid) => {
    if (sid !== sessionId) return;
    exceptions.push(p.exceptionDetails.text + (p.exceptionDetails.exception ? ' ' + p.exceptionDetails.exception.description : ''));
  });
  cdp.on('Runtime.consoleAPICalled', (p, sid) => {
    if (sid !== sessionId) return;
    if (p.type === 'error') consoleErrors.push(p.args.map(a => a.value || a.description || '').join(' '));
  });

  async function evalJS(expression) {
    const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.exceptionDetails) throw new Error('Eval failed: ' + JSON.stringify(r.exceptionDetails));
    return r.result ? r.result.value : undefined;
  }

  async function navigate(relUrl, waitMs = 450) {
    reqUrls = []; failedReqs = []; exceptions = []; consoleErrors = [];
    const loadDone = new Promise((res) => {
      const handler = (p, sid) => { if (sid === sessionId) res(); };
      cdp.on('Page.loadEventFired', handler);
    });
    await cdp.send('Page.navigate', { url: `${baseUrl}/${relUrl}` }, sessionId);
    await loadDone;
    await evalJS(`document.fonts ? document.fonts.ready.then(() => true) : true`);
    await sleep(waitMs);
  }

  async function screenshot(fileName, omitBackground = false) {
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', omitBackground }, sessionId);
    const out = path.join(SHOTS_DIR, fileName);
    fs.writeFileSync(out, Buffer.from(data, 'base64'));
    return out;
  }

  const results = [];
  let allPassed = true;

  async function testPage(name, relUrl, { obsCheck = false, allowScroll = false, shotName = null, omitBg = false, extraTest = null } = {}) {
    try {
      await navigate(relUrl, 500);
      const externalReqs = reqUrls.filter(u => !u.startsWith(baseUrl) && !u.startsWith('data:') && !u.startsWith('blob:'));
      const layoutMetrics = await evalJS(`(() => ({
        w: document.documentElement.scrollWidth,
        h: document.documentElement.scrollHeight,
        bodyBg: getComputedStyle(document.body).backgroundColor,
        hasApi: typeof window.ArcaeaDemo === 'object'
      }))()`);

      let extraRes = null;
      if (extraTest) extraRes = await extraTest();

      const errors = [];
      if (externalReqs.length) errors.push('External requests detected: ' + externalReqs.join(', '));
      if (failedReqs.length) errors.push('Network failed: ' + JSON.stringify(failedReqs));
      if (exceptions.length) errors.push('JS exceptions: ' + exceptions.join('; '));
      if (consoleErrors.length) errors.push('Console errors: ' + consoleErrors.join('; '));
      if (layoutMetrics.w > 1920 || (!allowScroll && layoutMetrics.h > 1080)) errors.push(`Viewport overflow: ${layoutMetrics.w}x${layoutMetrics.h}`);
      if (obsCheck && layoutMetrics.bodyBg !== 'rgba(0, 0, 0, 0)') errors.push(`Non-transparent body bg in ?obs=1: ${layoutMetrics.bodyBg}`);

      let shotPath = null;
      if (shotName) shotPath = await screenshot(shotName, omitBg);

      const passed = errors.length === 0;
      if (!passed) allPassed = false;
      results.push({ name, relUrl, passed, layoutMetrics, extraRes, shotPath, errors });
      console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name} (${relUrl})`, errors.length ? errors : '');
    } catch (err) {
      allPassed = false;
      results.push({ name, relUrl, passed: false, errors: [String(err)] });
      console.log(`[FAIL] ${name}: ${err}`);
    }
  }

  try {
    // 1. Unified Gallery
    await testPage('gallery_index', 'demos/index.html', {
      shotName: 'gallery_index.png',
      extraTest: async () => {
        const navCnt = await evalJS(`document.querySelectorAll('.nav-btn').length`);
        if (navCnt !== 9) throw new Error(`Expected 9 nav buttons in gallery, got ${navCnt}`);
        return { navCount: navCnt };
      }
    });

    // 2. Song Selection Card
    await testPage('song_selection_card', 'demos/components/song-selection-card.html', {
      shotName: 'comp_song_select.png',
      extraTest: async () => {
        const st1 = await evalJS(`window.ArcaeaDemo.getState()`);
        await evalJS(`document.querySelector('[data-diff="byd"]').click();`);
        await sleep(100);
        const stByd = await evalJS(`window.ArcaeaDemo.getState()`);
        if (!stByd.bydExpanded) throw new Error('BYD bar did not expand on click');
        await evalJS(`window.ArcaeaDemo.triggerRapidStress();`);
        await sleep(350);
        const stAfter = await evalJS(`window.ArcaeaDemo.getState()`);
        if (stAfter.selectedIdx !== 0 || stAfter.bydExpanded !== false) {
          throw new Error('Rapid stress final state unexpected: ' + JSON.stringify(stAfter));
        }
        return { initial: st1, afterBydClick: stByd, afterStress: stAfter };
      }
    });

    // 3. OBS Live Scoreboard (?obs=1 transparent PNG check!)
    await testPage('live_scoreboard_obs', 'demos/components/live-scoreboard.html?obs=1', {
      obsCheck: true,
      shotName: 'comp_live_scoreboard_obs.png',
      omitBg: true,
      extraTest: async () => {
        await evalJS(`window.ArcaeaDemo.play();`);
        await sleep(1050);
        const st = await evalJS(`window.ArcaeaDemo.getState()`);
        await evalJS(`window.ArcaeaDemo.triggerRapidStress();`);
        await sleep(500);
        const stAfter = await evalJS(`window.ArcaeaDemo.getState()`);
        if (stAfter.state !== 'IDLE') throw new Error('Live scoreboard stuck in ' + stAfter.state);
        return { rolled: st, afterStress: stAfter };
      }
    });

    // 4. Result Comparison
    await testPage('result_comparison_obs', 'demos/components/result-comparison.html?obs=1', {
      obsCheck: true,
      shotName: 'comp_result_comparison.png',
      omitBg: true,
      extraTest: async () => {
        await sleep(1100);
        const st = await evalJS(`window.ArcaeaDemo.getState()`);
        await evalJS(`window.ArcaeaDemo.triggerRapidStress();`);
        await sleep(1150);
        return st;
      }
    });

    // 5. Player Intro Drawer + Page Reload Recovery
    await testPage('player_intro_drawer_obs', 'demos/components/player-intro-drawer.html?obs=1', {
      obsCheck: true,
      shotName: 'comp_player_intro.png',
      omitBg: true,
      extraTest: async () => {
        await sleep(500);
        const openSt = await evalJS(`window.ArcaeaDemo.getState()`);
        await evalJS(`window.ArcaeaDemo.stop();`);
        await sleep(650);
        const closedSt = await evalJS(`window.ArcaeaDemo.getState()`);
        if (closedSt.state !== 'CLOSED') throw new Error('Drawer did not reach CLOSED: ' + closedSt.state);
        await evalJS(`window.ArcaeaDemo.reset();`);
        return { openSt, closedSt };
      }
    });

    // 6. Score Rollup & Clear Banner
    await testPage('score_rollup_and_clear_obs', 'demos/animations/score-rollup-and-clear.html?obs=1', {
      obsCheck: true,
      shotName: 'anim_score_rollup.png',
      omitBg: true,
      extraTest: async () => {
        await sleep(1050);
        await evalJS(`window.ArcaeaDemo.pause(); window.ArcaeaDemo.resume(); window.ArcaeaDemo.setSpeed(2); window.ArcaeaDemo.replay();`);
        await sleep(700);
        return await evalJS(`window.ArcaeaDemo.getState()`);
      }
    });

    // 7. Song Draw Roulette (Capture mid-spin/winner & stress check)
    await testPage('song_draw_roulette_obs', 'demos/animations/song-draw-roulette.html?obs=1', {
      obsCheck: true,
      omitBg: true,
      extraTest: async () => {
        await evalJS(`window.ArcaeaDemo.setSpeed(2); window.ArcaeaDemo.play();`);
        await sleep(1550);
        const stLock = await evalJS(`window.ArcaeaDemo.getState()`);
        await screenshot('anim_song_draw.png', true);
        if (stLock.state !== 'LOCKED') throw new Error('Roulette did not lock: ' + stLock.state);
        await evalJS(`window.ArcaeaDemo.triggerRapidStress();`);
        await sleep(1600);
        return await evalJS(`window.ArcaeaDemo.getState()`);
      }
    });

    // 8. Match Countdown (Keyframe "3" + cancel test)
    await testPage('match_countdown_obs', 'demos/animations/match-countdown.html?obs=1&beat=3', {
      obsCheck: true,
      shotName: 'anim_countdown_3.png',
      omitBg: true,
      extraTest: async () => {
        await evalJS(`window.ArcaeaDemo.play();`);
        await sleep(180);
        await evalJS(`window.ArcaeaDemo.stop();`);
        const st = await evalJS(`window.ArcaeaDemo.getState()`);
        if (st.state !== 'HIDDEN') throw new Error('Countdown cancel failed: ' + st.state);
        // Snap back cleanly to beat 3 right before screenshot!
        await evalJS(`window.ArcaeaDemo.snapToBeat('3');`);
        return st;
      }
    });

    // 9a/b/c. Shutter Transition Keyframes (closing, covered, opening) + full FSM stress test
    await testPage('shutter_kf_closing', 'demos/transitions/shutter-transition.html?obs=1&kf=closing', { obsCheck: true, shotName: 'trans_shutter_kf1_closing.png', omitBg: true });
    await testPage('shutter_kf_covered', 'demos/transitions/shutter-transition.html?obs=1&kf=covered', { obsCheck: true, shotName: 'trans_shutter_kf2_covered.png', omitBg: true });
    await testPage('shutter_kf_opening', 'demos/transitions/shutter-transition.html?obs=1&kf=opening', { obsCheck: true, shotName: 'trans_shutter_kf3_opening.png', omitBg: true });

    await testPage('shutter_fsm_behavioral', 'demos/transitions/shutter-transition.html', {
      extraTest: async () => {
        const before = await evalJS(`window.ArcaeaDemo.getState()`);
        await evalJS(`window.ArcaeaDemo.play();`);
        await sleep(1150);
        const mid = await evalJS(`window.ArcaeaDemo.getState()`);
        if (mid.state !== 'IDLE' || mid.displayedScene === before.displayedScene) {
          throw new Error('Shutter single transition failed: ' + JSON.stringify(mid));
        }
        await evalJS(`window.ArcaeaDemo.triggerRapidStress();`);
        await sleep(1350);
        const afterStress = await evalJS(`window.ArcaeaDemo.getState()`);
        if (afterStress.state !== 'IDLE') throw new Error('Shutter stuck after 5x rapid interrupt: ' + afterStress.state);
        return { before: before.displayedScene, afterSingle: mid.displayedScene, afterStress };
      }
    });

    // 10. Crystal Beam Sweep (ANIM-015 WebGL shader)
    await testPage('crystal_beam_sweep_obs', 'demos/transitions/crystal-beam-sweep.html?obs=1&u=0.45', {
      obsCheck: true,
      shotName: 'trans_beam_kf_mid.png',
      omitBg: true,
      extraTest: async () => {
        const st = await evalJS(`window.ArcaeaDemo.getState()`);
        await evalJS(`window.ArcaeaDemo.play();`);
        await sleep(750);
        const endSt = await evalJS(`window.ArcaeaDemo.getState()`);
        await evalJS(`window.ArcaeaDemo.seekProgress(0.47);`); // restore crisp mid-sweep frame for screenshot!
        return { init: st, afterSweep: endSt };
      }
    });

    // 11. Asset Pack Offline Preview Page (ASSET_PREVIEW.html)
    await testPage('asset_preview_html', 'asset_pack/ASSET_PREVIEW.html', {
      allowScroll: true,
      shotName: 'asset_preview_page.png',
      extraTest: async () => {
        const total = await evalJS(`document.querySelectorAll('.card').length`);
        await evalJS(`document.getElementById('rat').value = 'S'; document.getElementById('rat').dispatchEvent(new Event('input'));`);
        await sleep(250);
        const sCount = await evalJS(`document.querySelectorAll('.card').length`);
        const brokenImgs = await evalJS(`Array.from(document.querySelectorAll('.card img')).slice(0, 36).filter(im => im.complete && im.naturalWidth === 0).length`);
        if (total !== 470 || sCount !== 89 || brokenImgs > 0) {
          throw new Error(`ASSET_PREVIEW mismatch: total=${total}, S=${sCount}, broken=${brokenImgs}`);
        }
        return { totalCards: total, filteredSCards: sCount, sampleBrokenImgs: brokenImgs };
      }
    });

  } finally {
    try { await cdp.send('Browser.close'); } catch (_) {}
    cdp.close();
    try { proc.kill('SIGKILL'); } catch (_) {}
    server.close();
    await sleep(350);
    try { fs.rmSync(USER_DATA_DIR, { recursive: true, force: true }); } catch (_) {}
  }

  const report = {
    tested_at: new Date().toISOString(),
    browser_binary: CHROME_PATH,
    viewport: '1920x1080',
    total_suites: results.length,
    passed_count: results.filter(r => r.passed).length,
    failed_count: results.filter(r => !r.passed).length,
    all_passed: allPassed,
    results
  };
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n=== CHROME TEST SUITE COMPLETE: ${report.passed_count}/${report.total_suites} PASSED ===`);
  if (!allPassed) process.exit(1);
}

runTests().catch((err) => {
  console.error('Fatal runner error:', err);
  process.exit(1);
});
