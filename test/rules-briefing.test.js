import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server.js';
import { SCENES, createDefaultArcaeaState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildPublicState, computeDerivedSnapshot } from '../lib/tournament-engine.js';
import { ScoreRules, RulesBriefingData } from '../lib/load-umd.js';
import { validateImport } from '../lib/recovery.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const EVENT_CHARTS = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'lib', 'event-charts.json'), 'utf8'));

function createFakeClassList(el) {
  return {
    add: (...c) => {
      const s = new Set((el.className || '').split(/\s+/).filter(Boolean));
      c.forEach((x) => s.add(x));
      el.className = [...s].join(' ');
    },
    remove: (...c) => {
      const s = new Set((el.className || '').split(/\s+/).filter(Boolean));
      c.forEach((x) => s.delete(x));
      el.className = [...s].join(' ');
    },
    toggle: (cls, force) => {
      const s = new Set((el.className || '').split(/\s+/).filter(Boolean));
      const has = s.has(cls);
      const want = force === undefined ? !has : Boolean(force);
      if (want) s.add(cls); else s.delete(cls);
      el.className = [...s].join(' ');
      return want;
    },
  };
}

function makeFakeElement(tag = 'div') {
  const attrs = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    className: '',
    textContent: '',
    innerHTML: '',
    dataset: {},
    style: {
      props: {},
      setProperty(k, v) { this.props[k] = String(v); },
      getPropertyValue(k) { return this.props[k] || ''; },
    },
    children: [],
    hasAttribute: (k) => attrs.has(k),
    getAttribute: (k) => attrs.get(k) ?? null,
    setAttribute: (k, v) => attrs.set(k, String(v)),
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  el.classList = createFakeClassList(el);
  return el;
}

function loadOverlayBriefingHarness() {
  const rafQueue = [];
  let nextRaf = 1;
  const ctx = {
    window: {},
    RulesBriefingData,
    requestAnimationFrame: (fn) => {
      const id = nextRaf++;
      rafQueue.push({ id, fn });
      return id;
    },
    cancelAnimationFrame: (id) => {
      const idx = rafQueue.findIndex((r) => r.id === id);
      if (idx >= 0) rafQueue.splice(idx, 1);
    },
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(REPO_ROOT, 'public', 'overlay', 'rules-briefing.js'), 'utf8'), ctx);
  return { RulesBriefing: ctx.window.RulesBriefing, rafQueue };
}

test('Step sequences, exact labels, chapter mapping, and boundary enforcement', () => {
  assert.ok(SCENES.some((s) => s.id === 'rules-briefing'));
  assert.deepEqual([...RulesBriefingData.PLAN_A_SEQUENCE], [
    'O1', 'O2',
    'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8',
    'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14',
    'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9',
  ]);
  assert.deepEqual([...RulesBriefingData.PLAN_B_SEQUENCE], [
    'O1', 'O2',
    'B1', 'B2', 'B3', 'B4', 'B5', 'B6',
    'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14',
    'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9',
  ]);

  assert.equal(RulesBriefingData.getStep('A4').prompt, 'Others → Revival');
  assert.equal(RulesBriefingData.getStep('B6').prompt, 'Seeds 1–8');
  assert.equal(RulesBriefingData.getStep('D11').prompt, 'First loss → Losers');
  assert.equal(RulesBriefingData.getStep('D14').prompt, 'Loss → Out');
  assert.equal(RulesBriefingData.getStep('F8').prompt, 'Champion · Runner-up');
  assert.match(RulesBriefingData.getStep('F9').mcCue, /Qualify for the top eight.*Grand Final/i);

  assert.equal(RulesBriefingData.getPreviousStep('O1', 'plan-a'), null);
  assert.equal(RulesBriefingData.getNextStep('O2', null), null);
  assert.equal(RulesBriefingData.getNextStep('O2', 'plan-a'), 'A1');
  assert.equal(RulesBriefingData.getNextStep('O2', 'plan-b'), 'B1');
  assert.equal(RulesBriefingData.getNextStep('A8', 'plan-a'), 'D1');
  assert.equal(RulesBriefingData.getNextStep('B6', 'plan-b'), 'D1');
  assert.equal(RulesBriefingData.getNextStep('D14', 'plan-a'), 'F1');
  assert.equal(RulesBriefingData.getNextStep('F9', 'plan-a'), null);
});

test('Empty auto roster stays unconfirmed; briefing confirmation never writes qualifier.plan', () => {
  let state = createDefaultArcaeaState({ scene: 'start' });
  assert.equal(state.qualifier.plan, 'auto');
  assert.equal(computeDerivedSnapshot(state).briefingLockedPlan, null);

  state = applyAction(state, { type: 'take-cue', scene: 'rules-briefing', stage: 'qualifier' }, { now: 10_000 });
  assert.equal(state.broadcast.briefing.stepId, 'O1');
  assert.equal(state.broadcast.briefing.plan, null);
  assert.equal(state.broadcast.briefing.planLocked, false);
  // Transition leadIn for shutter: O1 startedAt should offset by 920ms behind doors
  assert.equal(state.broadcast.briefing.startedAt, 10_920);

  state = applyAction(state, { type: 'briefing-action', action: 'next', fromStepId: 'O1' }, { now: 12_000 });
  assert.equal(state.broadcast.briefing.stepId, 'O2');
  assert.equal(state.broadcast.briefing.startedAt, 12_000); // intra-chapter immediate

  // Cannot leave O2 without confirming Plan A or Plan B
  assert.throws(() => applyAction(state, { type: 'briefing-action', action: 'next', fromStepId: 'O2' }, { now: 13_000 }), /Confirm Plan A or Plan B/);

  // Confirming Plan B in briefing stays idempotent and NEVER modifies state.qualifier.plan
  const seqBeforeConfirm = state.broadcast.briefing.seq;
  state = applyAction(state, { type: 'briefing-action', action: 'confirm-plan', plan: 'plan-b', fromStepId: 'O2' }, { now: 13_500 });
  assert.equal(state.broadcast.briefing.plan, 'plan-b');
  assert.equal(state.broadcast.briefing.seq, seqBeforeConfirm); // did not replay O2
  assert.equal(state.qualifier.plan, 'auto');

  // Repeat idempotent confirm
  state = applyAction(state, { type: 'briefing-action', action: 'confirm-plan', plan: 'plan-b', fromStepId: 'O2' }, { now: 13_600 });
  assert.equal(state.broadcast.briefing.seq, seqBeforeConfirm);

  // Explicit qualifier.plan or committed >20 roster locks the plan cleanly
  let explicit = createDefaultArcaeaState({ scene: 'start' });
  explicit = applyAction(explicit, { type: 'set-qualifier-plan', plan: 'plan-b' }, { now: 1000 });
  assert.equal(computeDerivedSnapshot(explicit).briefingLockedPlan, 'plan-b');
  explicit = applyAction(explicit, { type: 'take-cue', scene: 'rules-briefing' }, { now: 2000 });
  assert.equal(explicit.broadcast.briefing.plan, 'plan-b');
  assert.equal(explicit.broadcast.briefing.planLocked, true);
  assert.throws(() => applyAction(explicit, { type: 'briefing-action', action: 'confirm-plan', plan: 'plan-a' }), /locked/);

  // 21-player boundary under auto once drawn locks Plan B
  let boundary = createDefaultArcaeaState({ scene: 'start' });
  boundary = applyAction(boundary, {
    type: 'replace-roster',
    names: Array.from({ length: 21 }, (_, i) => `P_${i + 1}`),
  }, { now: 1000 });
  // Unlocked before draw
  assert.equal(computeDerivedSnapshot(boundary).briefingLockedPlan, null);
  boundary = applyAction(boundary, { type: 'draw-qualifier-order', useNumbers: true }, { now: 1100 });
  assert.equal(computeDerivedSnapshot(boundary).briefingLockedPlan, 'plan-b');
});

test('Engine parity: Plan A (20p), Plan B (24p), and 14 DE matches match handoff fixtures identically', () => {
  // 1. Plan A 20-player convergence + Stage 1 #5 != Revival #1 + Mira #17 S1#3 -> Seed 3
  const pa = RulesBriefingData.PLAN_A_FIXTURE;
  assert.equal(pa.totalPlayers, 20);
  const s1Fifth = pa.stage1Rows[4];
  const revFirst = pa.revivalRows[0];
  assert.notEqual(s1Fifth.id, revFirst.id);
  const miraA = pa.seeds.find((s) => s.id === 'demo-mira');
  assert.equal(miraA.checkInNo, 17);
  assert.equal(miraA.seed, 3);
  assert.equal(pa.stage1Rows.find((r) => r.id === 'demo-mira').stage1Rank, 3);

  let stA = createDefaultArcaeaState();
  stA = applyAction(stA, { type: 'replace-roster', names: pa.stage1Rows.map((p) => p.name) });
  pa.stage1Rows.forEach((r, idx) => { stA.qualifier.players[idx].checkInNo = r.checkInNo; });
  stA = applyAction(stA, { type: 'draw-qualifier-order', useNumbers: true });
  assert.equal(computeDerivedSnapshot(stA).plan, 'plan-a');

  for (let i = 0; i < pa.stage1Rows.length; i++) {
    const row = pa.stage1Rows[i];
    const enginePlayer = stA.qualifier.players.find((p) => p.name === row.name);
    for (let slot = 0; slot < 3; slot++) {
      stA = applyAction(stA, {
        type: 'record-qualifier-score',
        round: 'stage1',
        playerId: enginePlayer.id,
        slot,
        score: row.scores[slot],
        judgementsRecorded: false,
      });
    }
  }
  stA = applyAction(stA, { type: 'confirm-qualifier-stage1' });
  assert.deepEqual(stA.qualifier.stage1Qualified.map((id) => stA.qualifier.players.find((p) => p.id === id).name),
    ['Nori', 'Ember', 'Mira', 'Vale']);

  for (const row of pa.revivalRows) {
    const enginePlayer = stA.qualifier.players.find((p) => p.name === row.name);
    for (let slot = 0; slot < 3; slot++) {
      stA = applyAction(stA, {
        type: 'record-qualifier-score',
        round: 'revival',
        playerId: enginePlayer.id,
        slot,
        score: row.scores[slot],
        judgementsRecorded: false,
      });
    }
  }
  stA = applyAction(stA, { type: 'lock-qualifier-top8' });
  const seededNamesA = stA.qualifier.seededTop8.map((entry) => stA.qualifier.players.find((p) => p.id === entry.playerId).name);
  assert.deepEqual(seededNamesA, RulesBriefingData.TOP8_PROFILES.map((p) => p.name));

  // 2. Plan B 24-player Call Order odd/even split & interleaved A1,B1,A2,B2,A3,B3,A4,B4
  const pb = RulesBriefingData.PLAN_B_FIXTURE;
  assert.equal(pb.totalPlayers, 24);
  let stB = createDefaultArcaeaState();
  stB = applyAction(stB, { type: 'replace-roster', names: pb.callOrderRows.map((p) => p.name) });
  pb.callOrderRows.forEach((r, idx) => { stB.qualifier.players[idx].checkInNo = r.checkInNo; });
  // Simulate drawn order matching exact fixture call order: preserve call order and set drawnAt
  stB.qualifier.drawnAt = 1000;
  stB.qualifier.players.forEach((p, idx) => { p.group = idx % 2 === 0 ? 'A' : 'B'; });
  assert.equal(computeDerivedSnapshot(stB).plan, 'plan-b');

  for (const r of pb.callOrderRows) {
    const ep = stB.qualifier.players.find((p) => p.name === r.name);
    assert.equal(ep.group, r.group);
    const round = r.group === 'A' ? 'groupA' : 'groupB';
    for (let slot = 0; slot < 3; slot++) {
      stB = applyAction(stB, {
        type: 'record-qualifier-score',
        round,
        playerId: ep.id,
        slot,
        score: r.scores[slot],
        judgementsRecorded: false,
      });
    }
  }
  stB = applyAction(stB, { type: 'lock-qualifier-top8' });
  const seededNamesB = stB.qualifier.seededTop8.map((entry) => stB.qualifier.players.find((p) => p.id === entry.playerId).name);
  assert.deepEqual(seededNamesB, seededNamesA);
  const miraB = pb.groupARows.findIndex((r) => r.id === 'demo-mira') + 1;
  assert.equal(miraB, 2); // Mira is A2 in Plan B

  // 3. Double Elimination 14 matches: dynamic re-pairing + single GF no reset + Vale/Ember/Mira podium
  const pIdBySeed = Object.fromEntries(stA.qualifier.seededTop8.map((e) => [e.seed, e.playerId]));
  const demoDeIds = stA.library.filter((s) => s.pool === 'de-pool').map((s) => s.id);
  for (const def of RulesBriefingData.DE_FIXTURE.matches) {
    const m = stA.tournament.matches.find((item) => item.id === def.id);
    assert.ok(m, def.id);
    assert.deepEqual([...m.seeds].sort((a, b) => a - b), [def.p1Seed, def.p2Seed].sort((a, b) => a - b), `${def.id} paired seeds mismatch`);
    m.songs = [demoDeIds[0], demoDeIds[1], m.songSelection?.hostPick || demoDeIds[2]];
    m.songSelection.hostRevealed = true;
    const p1Idx = m.seeds[0] === def.p1Seed ? 0 : 1;
    const p2Idx = 1 - p1Idx;
    const winP1Side = def.winnerSeed === def.p1Seed;
    const wScore = Math.max(def.p1Score, def.p2Score);
    const lScore = Math.min(def.p1Score, def.p2Score);
    const p1Total = winP1Side ? wScore : lScore;
    const p2Total = winP1Side ? lScore : wScore;
    const splitTrack = (total) => {
      const a = Math.floor(total / 3);
      return [a, a, total - 2 * a];
    };
    const t1 = splitTrack(p1Total);
    const t2 = splitTrack(p2Total);
    for (let slot = 0; slot < 3; slot++) {
      stA = applyAction(stA, {
        type: 'record-match-score', matchId: def.id, playerIndex: p1Idx, slot, score: t1[slot], judgementsRecorded: false,
      });
      stA = applyAction(stA, {
        type: 'record-match-score', matchId: def.id, playerIndex: p2Idx, slot, score: t2[slot], judgementsRecorded: false,
      });
    }
    stA = applyAction(stA, { type: 'complete-match', matchId: def.id });
    assert.equal(stA.tournament.matches.find((item) => item.id === def.id).winnerId, pIdBySeed[def.winnerSeed], `${def.id} winner mismatch`);
  }
  const finalPlacements = computeDerivedSnapshot(stA).finalStandings;
  assert.deepEqual(
    finalPlacements.slice(0, 3).map((x) => stA.qualifier.players.find((p) => p.id === x.playerId).name),
    ['Vale', 'Ember', 'Mira'],
  );
});

test('Zero secret charts, zero Light/Conflict player names, and zero real-event leaks in overlay HTML', () => {
  const realSecretIds = new Set(EVENT_CHARTS.filter((c) => ['host', 'gf-pool', 'reserve'].includes(c.pool)).map((c) => c.id));
  const realSecretTitles = new Set(EVENT_CHARTS.filter((c) => ['host', 'gf-pool', 'reserve'].includes(c.pool)).map((c) => c.title));

  for (const song of Object.values(RulesBriefingData.DEMO_CHARTS)) {
    assert.ok(['qualifier-s1', 'qualifier-s2', 'de-pool'].includes(song.pool), `Unsafe chart pool: ${song.id} (${song.pool})`);
    assert.equal(realSecretIds.has(song.id), false);
    assert.equal(realSecretTitles.has(song.title), false);
  }

  for (const name of [
    ...RulesBriefingData.TOP8_PROFILES.map((p) => p.name),
    ...RulesBriefingData.PLAN_A_FIXTURE.stage1Rows.map((p) => p.name),
    ...RulesBriefingData.PLAN_B_FIXTURE.callOrderRows.map((p) => p.name),
  ]) {
    assert.notEqual(name.toLowerCase(), 'light');
    assert.notEqual(name.toLowerCase(), 'conflict');
  }

  // Render every step against a state populated with real players, live scores, and hidden secret songs
  let live = createDefaultArcaeaState({ scene: 'rules-briefing' });
  live = applyAction(live, { type: 'replace-roster', names: ['RealSecretCompetitorX', 'RealSecretCompetitorY'] });
  live = applyAction(live, { type: 'draw-qualifier-order', useNumbers: true });
  live.tournament.matches[0].songSelection.hostPick = EVENT_CHARTS.find((c) => c.pool === 'host').id;
  const secretHostTitle = EVENT_CHARTS.find((c) => c.pool === 'host').title;

  const { RulesBriefing } = loadOverlayBriefingHarness();
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fakeCtx = {
    R: ScoreRules,
    M: {},
    D: RulesBriefingData,
    esc,
    score: (v) => (v == null ? '—' : ScoreRules.formatScore(v)),
    top: (st, label, right) => `<header class="arc-topbar"><div>${esc(st.event.title)}</div><strong>${esc(label)}</strong><span>${esc(right)}</span></header>`,
    matchLevel: (s) => `<span class="match-level">${esc(s?.difficulty || '')} ${esc(s?.level || '')}${s?.plus ? '+' : ''}</span>`,
    cfg: { reducedMotion: true },
    now: () => 50_000,
  };

  for (const seq of [RulesBriefingData.PLAN_A_SEQUENCE, RulesBriefingData.PLAN_B_SEQUENCE]) {
    const plan = seq.includes('B1') ? 'plan-b' : 'plan-a';
    for (const stepId of seq) {
      const stStep = {
        ...live,
        derived: { briefingLockedPlan: null },
        broadcast: { ...live.broadcast, briefing: { sessionId: 's1', plan, stepId, seq: 1, startedAt: 49_000, settled: true } },
      };
      const html = RulesBriefing.render(stStep, fakeCtx);
      assert.equal(html.includes('RealSecretCompetitorX'), false);
      assert.equal(html.includes('RealSecretCompetitorY'), false);
      assert.equal(html.includes(secretHostTitle), false);
      assert.doesNotMatch(html, /<button\b/i);
      assert.doesNotMatch(html, /MC Prompt|MC line|PREVIEW · LOCAL REHEARSAL/i);
    }
  }
});

test('HTTP guards, role restrictions, double-click prevention, state immutability, and session persistence', async (t) => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arcaea-briefing-test-'));
  t.after(() => fs.rmSync(tempDir, { recursive: true, force: true }));
  const codes = { control: 'c-pin', host: 'h-pin', scorekeeper: 's-pin' };
  const server = createApp({ dataDir: tempDir, codes });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;

  const login = async (role) => {
    const res = await fetch(`${base}/api/pair?role=${role}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: codes[role] }),
    });
    assert.equal(res.status, 204);
    return { Cookie: res.headers.get('set-cookie').split(';')[0] };
  };
  const controlCookie = await login('control');
  const hostCookie = await login('host');
  const skCookie = await login('scorekeeper');

  const act = (cookie, role, type, payload) => fetch(`${base}/api/actions?role=${role}`, {
    method: 'POST', headers: { ...cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ type, payload }),
  });
  const actState = async (cookie, role, type, payload) => {
    const r = await act(cookie, role, type, payload);
    assert.equal(r.status, 200);
    const body = await r.json();
    assert.equal(body.ok, true);
    return body.state;
  };

  // Assets served cleanly
  for (const route of ['/js/rules-briefing-data.js', '/overlay/rules-briefing.js', '/overlay/rules-briefing.css']) {
    const r = await fetch(base + route);
    assert.equal(r.status, 200, route);
  }

  let state = await actState(controlCookie, 'control', 'take-cue', { scene: 'rules-briefing', restartBriefing: true });
  const realSnapshotBefore = {
    qualifier: structuredClone(state.qualifier),
    tournament: structuredClone(state.tournament),
    library: structuredClone(state.library),
  };

  // Host & scorekeeper must be rejected (403)
  assert.equal((await act(hostCookie, 'host', 'briefing-action', { action: 'next', fromStepId: 'O1' })).status, 403);
  assert.equal((await act(skCookie, 'scorekeeper', 'briefing-action', { action: 'next', fromStepId: 'O1' })).status, 403);

  // Advance O1 -> O2 with expectedRevision & fromStepId
  const s2 = await actState(controlCookie, 'control', 'briefing-action', {
    action: 'next', fromStepId: 'O1', expectedRevision: state.revision,
  });
  assert.equal(s2.broadcast.briefing.stepId, 'O2');

  // Double-click replay / stale revision rejected
  const staleRes = await act(controlCookie, 'control', 'briefing-action', {
    action: 'next', fromStepId: 'O1', expectedRevision: state.revision,
  });
  assert.equal(staleRes.status, 400);
  const staleBody = await staleRes.json();
  assert.match(staleBody.error, /changed|step/i);

  // Confirm Plan A, advance O2 -> A1 (chapter transition adds 920ms leadIn)
  let cur = await actState(controlCookie, 'control', 'briefing-action', {
    action: 'confirm-plan', plan: 'plan-a', fromStepId: 'O2', expectedRevision: s2.revision,
  });
  cur = await actState(controlCookie, 'control', 'briefing-action', {
    action: 'next', fromStepId: 'O2', expectedRevision: cur.revision,
  });
  assert.equal(cur.broadcast.briefing.stepId, 'A1');
  assert.ok(cur.broadcast.briefing.startedAt > cur.serverNow - 100);

  // Sending take-cue rules-briefing WITHOUT restartBriefing preserves current stop (A1)
  cur = await actState(controlCookie, 'control', 'take-cue', { scene: 'rules-briefing' });
  assert.equal(cur.broadcast.briefing.stepId, 'A1');

  // Previous returns settled: true at O2
  cur = await actState(controlCookie, 'control', 'briefing-action', {
    action: 'prev', fromStepId: 'A1', expectedRevision: cur.revision,
  });
  assert.equal(cur.broadcast.briefing.stepId, 'O2');
  assert.equal(cur.broadcast.briefing.settled, true);

  // Replay restarts only O2 with settled: false
  const prevStart = cur.broadcast.briefing.startedAt;
  await new Promise((r) => setTimeout(r, 15));
  cur = await actState(controlCookie, 'control', 'briefing-action', {
    action: 'replay', fromStepId: 'O2', expectedRevision: cur.revision,
  });
  assert.equal(cur.broadcast.briefing.stepId, 'O2');
  assert.equal(cur.broadcast.briefing.settled, false);
  assert.ok(cur.broadcast.briefing.startedAt >= prevStart);

  // Walk all the way through Plan A to F9 -> Go to Qualifiers
  for (let i = 0; i < 31; i++) {
    cur = await actState(controlCookie, 'control', 'briefing-action', {
      action: 'next', fromStepId: cur.broadcast.briefing.stepId, expectedRevision: cur.revision,
    });
  }
  assert.equal(cur.broadcast.briefing.stepId, 'F9');

  // Real data must remain deeply identical after walking full briefing
  assert.deepStrictEqual(cur.qualifier, realSnapshotBefore.qualifier);
  assert.deepStrictEqual(cur.tournament, realSnapshotBefore.tournament);
  assert.deepStrictEqual(cur.library, realSnapshotBefore.library);

  // Skip from mid-briefing moves cleanly to qualifier-waiting without mutating state
  cur = await actState(controlCookie, 'control', 'briefing-action', {
    action: 'skip', expectedRevision: cur.revision,
  });
  assert.equal(cur.scene, 'qualifier-waiting');
  assert.equal(cur.stage, 'qualifier');
  assert.equal(cur.broadcast.briefing, undefined);
  assert.deepStrictEqual(cur.qualifier, realSnapshotBefore.qualifier);
  assert.deepStrictEqual(cur.tournament, realSnapshotBefore.tournament);

  // Re-entering rules-briefing starts fresh at O1
  cur = await actState(controlCookie, 'control', 'take-cue', { scene: 'rules-briefing' });
  assert.equal(cur.broadcast.briefing.stepId, 'O1');
  assert.equal(cur.broadcast.briefing.plan, null);
});

test('validateImport accepts legacy snapshots without briefing and rejects malformed briefing fields', () => {
  const legacy = createDefaultArcaeaState();
  delete legacy.broadcast.briefing;
  assert.equal(validateImport(structuredClone(legacy)).schemaVersion, legacy.schemaVersion);

  const valid = createDefaultArcaeaState({ scene: 'rules-briefing' });
  valid.broadcast.briefing = { sessionId: 'b-1', plan: 'plan-b', planLocked: false, stepId: 'B2', seq: 3, startedAt: 5000, settled: false };
  assert.equal(validateImport(structuredClone(valid)).broadcast.briefing.stepId, 'B2');

  const badStep = structuredClone(valid);
  badStep.broadcast.briefing.stepId = 'Z9';
  assert.throws(() => validateImport(badStep), /Invalid broadcast configuration/);

  const mismatchPlan = structuredClone(valid);
  mismatchPlan.broadcast.briefing = { sessionId: 'b-2', plan: 'plan-a', stepId: 'B2', seq: 1, startedAt: 5000 };
  assert.throws(() => validateImport(mismatchPlan), /Invalid broadcast configuration/);

  const badSeq = structuredClone(valid);
  badSeq.broadcast.briefing.seq = 0;
  assert.throws(() => validateImport(badSeq), /Invalid broadcast configuration/);
});

test('RulesBriefing DOM elapsed seek, reduced=1 immediate settle, and chapter-sync behavior', () => {
  const { RulesBriefing, rafQueue } = loadOverlayBriefingHarness();
  const topStrong = makeFakeElement('strong');
  const topSpan = makeFakeElement('span');
  const promptEl = makeFakeElement('span');
  const stageEl = makeFakeElement('div');
  const rbRoot = makeFakeElement('div');
  rbRoot.dataset = { chapter: 'overview', plan: 'plan-a', step: 'O1' };

  const fakeNodes = new Map([
    ['[data-ov-node="qualifiers"]', makeFakeElement('div')],
    ['[data-ov-node="top8"]', makeFakeElement('div')],
    ['[data-ov-node="de"]', makeFakeElement('div')],
    ['[data-ov-node="champion"]', makeFakeElement('div')],
  ]);
  fakeNodes.get('[data-ov-node="qualifiers"]').querySelector = () => makeFakeElement('div');

  stageEl.querySelector = (sel) => fakeNodes.get(sel) || null;
  stageEl.querySelectorAll = () => [];
  rbRoot.querySelector = (sel) => {
    if (sel === '.rb-topbar-wrap .arc-topbar strong') return topStrong;
    if (sel === '.rb-topbar-wrap .arc-topbar span') return topSpan;
    if (sel === '.rb-prompt-text') return promptEl;
    if (sel === '.rb-stage') return stageEl;
    return null;
  };
  const viewport = makeFakeElement('div');
  viewport.querySelector = (sel) => (sel === '.rb' ? rbRoot : null);

  let fakeNow = 10_000;
  const ctx = (reducedMotion) => ({
    R: ScoreRules,
    M: {},
    D: RulesBriefingData,
    esc: (v) => String(v),
    cfg: { reducedMotion },
    now: () => fakeNow,
  });

  // 1. Mid-animation resume starts at server elapsed time without resetting to 0
  const stLive = {
    derived: { briefingLockedPlan: null },
    broadcast: { briefing: { sessionId: 's1', plan: 'plan-a', stepId: 'O2', seq: 2, startedAt: 9_450, settled: false } },
  };
  RulesBriefing.sync(viewport, stLive, ctx(false));
  const midOp = Number(fakeNodes.get('[data-ov-node="top8"]').style.opacity);
  assert.ok(midOp > 0.22 && midOp < 1, `Expected mid transition opacity on elapsed resume, got ${midOp}`);
  assert.equal(rafQueue.length > 0, true);

  // 2. Reduced motion snaps directly to end state (0.22 dimmed future nodes) with zero rAF left queued
  rafQueue.length = 0;
  RulesBriefing.sync(viewport, stLive, ctx(true));
  assert.ok(Math.abs(Number(fakeNodes.get('[data-ov-node="top8"]').style.opacity) - 0.22) < 1e-6);
  assert.equal(rafQueue.length, 0);

  // 3. Shutter lead-in (now < startedAt) clamps cleanly at t=0 without flashing end state
  fakeNow = 10_000;
  const stLead = {
    derived: { briefingLockedPlan: null },
    broadcast: { briefing: { sessionId: 's2', plan: 'plan-a', stepId: 'O2', seq: 3, startedAt: 10_800, settled: false } },
  };
  RulesBriefing.sync(viewport, stLead, ctx(false));
  assert.equal(fakeNodes.get('[data-ov-node="top8"]').style.opacity, '1');
  RulesBriefing.stop();
});
