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
import { ScoreRules, RulesBriefingData, Components } from '../lib/load-umd.js';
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
    contains: (cls) => (el.className || '').split(/\s+/).filter(Boolean).includes(cls),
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
      removeProperty(k) {
        delete this.props[k];
        const camel = k.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        delete this[camel];
      },
    },
    children: [],
    clientWidth: 100,
    offsetWidth: 100,
    getBoundingClientRect: () => ({ width: 100, height: 48, top: 0, left: 0, right: 100, bottom: 48 }),
    hasAttribute: (k) => attrs.has(k),
    getAttribute: (k) => attrs.get(k) ?? null,
    setAttribute: (k, v) => attrs.set(k, String(v)),
    querySelector(sel) { return el.querySelectorAll(sel)[0] || null; },
    querySelectorAll(sel) {
      if (String(sel).includes(',')) {
        const seen = new Set();
        const combined = [];
        for (const sub of String(sel).split(',')) {
          for (const node of el.querySelectorAll(sub)) {
            if (!seen.has(node)) { seen.add(node); combined.push(node); }
          }
        }
        return combined;
      }
      const parts = String(sel).trim().split(/\s+/).filter(Boolean);
      if (!parts.length) return [];
      const matchesOne = (node, s) => {
        if (!node || !node.tagName) return false;
        let rem = s;
        const tagM = /^[a-zA-Z0-9-]+/.exec(rem);
        if (tagM) {
          if (node.tagName !== tagM[0].toUpperCase()) return false;
          rem = rem.slice(tagM[0].length);
        }
        const attrRe = /\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g;
        let m;
        while ((m = attrRe.exec(rem)) !== null) {
          const val = node.getAttribute(m[1]);
          if (val === null) return false;
          if (m[2] !== undefined && val !== m[2]) return false;
        }
        const withoutAttrs = rem.replace(attrRe, '');
        const clsRe = /\.([a-zA-Z0-9_-]+)/g;
        while ((m = clsRe.exec(withoutAttrs)) !== null) {
          const list = (node.className || '').split(/\s+/).filter(Boolean);
          if (!list.includes(m[1])) return false;
        }
        return true;
      };
      const collect = (node, pIdx, out) => {
        for (const ch of node.children) {
          if (matchesOne(ch, parts[pIdx])) {
            if (pIdx === parts.length - 1) out.push(ch);
            else collect(ch, pIdx + 1, out);
          }
          collect(ch, pIdx, out);
        }
      };
      const out = [];
      collect(el, 0, out);
      return out;
    },
  };
  el.classList = createFakeClassList(el);
  return el;
}

function parseFakeDom(html) {
  const root = makeFakeElement('div');
  const stack = [root];
  const voidTags = new Set(['img', 'br', 'hr', 'input']);
  const tokenRe = /<(\/?)([a-zA-Z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
  let tok;
  while ((tok = tokenRe.exec(html)) !== null) {
    if (tok[5] !== undefined) {
      const txt = tok[5].trim();
      if (txt) stack[stack.length - 1].textContent += txt;
      continue;
    }
    const closing = tok[1] === '/';
    const tag = tok[2].toLowerCase();
    const rawAttrs = tok[3] || '';
    const selfClosing = tok[4] === '/' || voidTags.has(tag);
    if (closing) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tagName === tag.toUpperCase()) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const node = makeFakeElement(tag);
    const attrRe = /([a-zA-Z0-9_:-]+)(?:="([^"]*)")?/g;
    let a;
    while ((a = attrRe.exec(rawAttrs)) !== null) {
      const k = a[1];
      const v = a[2] ?? '';
      node.setAttribute(k, v);
      if (k === 'class') node.className = v;
      else if (k === 'style') {
        v.split(';').forEach((decl) => {
          const idx = decl.indexOf(':');
          if (idx > 0) {
            const prop = decl.slice(0, idx).trim();
            const val = decl.slice(idx + 1).trim();
            const camel = prop.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
            node.style[camel] = val;
            node.style.props[prop] = val;
          }
        });
      } else if (k.startsWith('data-')) {
        const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        node.dataset[camel] = v;
      }
    }
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
  }
  return root.children[0] || root;
}

function loadOverlayBriefingHarness() {
  const rafQueue = [];
  let nextRaf = 1;
  const ctx = {
    window: {},
    ArcaeaComponents: Components,
    ArcaeaScoreRules: ScoreRules,
    RulesBriefingData,
    document: {
      createRange: () => ({ selectNodeContents() {}, getBoundingClientRect: () => ({ width: 0 }) }),
    },
    getComputedStyle: () => ({ fontSize: '21px' }),
    Image: class { set src(_v) {} },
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
  vm.runInNewContext(fs.readFileSync(path.join(REPO_ROOT, 'public', 'overlay', 'bracket.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(REPO_ROOT, 'public', 'overlay', 'rules-briefing.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(REPO_ROOT, 'public', 'overlay', 'standings.js'), 'utf8'), ctx);
  return { RulesBriefing: ctx.RulesBriefing, BracketMap: ctx.BracketMap, board: ctx.StandingsBoard, rafQueue };
}

test('Step sequences, exact labels, chapter mapping, and boundary enforcement', () => {
  assert.ok(SCENES.some((s) => s.id === 'rules-briefing'));
  assert.deepEqual([...RulesBriefingData.PLAN_A_SEQUENCE], [
    'O1', 'O2',
    'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8',
    'D1', 'M1', 'M2', 'M3', 'M4', 'M5', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14',
    'F1', 'F2', 'G1', 'G2', 'G3', 'G4', 'G5', 'F7', 'F8', 'F9',
  ]);
  assert.deepEqual([...RulesBriefingData.PLAN_B_SEQUENCE], [
    'O1', 'O2',
    'B1', 'B2', 'B3', 'B4', 'B5', 'B6',
    'D1', 'M1', 'M2', 'M3', 'M4', 'M5', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14',
    'F1', 'F2', 'G1', 'G2', 'G3', 'G4', 'G5', 'F7', 'F8', 'F9',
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

test('Finalists play the audience tracks and host reveal before totals and old draw snapshots resume before the result', () => {
  for (const plan of ['plan-a', 'plan-b']) {
    const steps = ['F2', 'G1', 'G2', 'G3', 'G4', 'G5', 'F7'];
    for (const [i, step] of steps.slice(1).entries()) {
      assert.equal(RulesBriefingData.getNextStep(steps[i], plan), step);
      assert.equal(RulesBriefingData.getPreviousStep(step, plan), steps[i]);
    }
    for (const stepId of ['F3', 'F4', 'F5', 'F6']) {
      assert.equal(RulesBriefingData.STEPS[stepId], undefined);
      const state = createDefaultArcaeaState({ scene: 'rules-briefing' });
      state.broadcast.briefing = { stepId, plan, seq: 2, startedAt: 1000 };
      const restored = validateImport(state).broadcast.briefing;
      assert.equal(restored.stepId, 'F2');
      assert.equal(restored.settled, true);
    }
  }
});

test('DE includes a sample match in both plans and resumes legacy snapshots on the bracket', () => {
  for (const plan of ['plan-a', 'plan-b']) {
    const steps = ['D1', 'M1', 'M2', 'M3', 'M4', 'M5', 'D9'];
    for (const [i, step] of steps.slice(1).entries()) {
      assert.equal(RulesBriefingData.getNextStep(steps[i], plan), step);
      assert.equal(RulesBriefingData.getPreviousStep(step, plan), steps[i]);
    }
    for (let i = 2; i <= 8; i++) {
      assert.equal(RulesBriefingData.STEPS['D' + i], undefined);
      const state = createDefaultArcaeaState({ scene: 'rules-briefing' });
      state.broadcast.briefing = { stepId: 'D' + i, plan, seq: 2, startedAt: 1000 };
      const restored = validateImport(state);
      assert.equal(restored.broadcast.briefing.stepId, 'D1');
      assert.equal(restored.broadcast.briefing.settled, true);
      assert.equal(state.broadcast.briefing.stepId, 'D' + i);
    }
  }
});

test('Match walkthrough uses isolated fictional charts, a round-one draw and valid choices', () => {
  const { EXAMPLES, DEMO_CHARTS, DE_FIXTURE } = RulesBriefingData;
  for (const example of Object.values(EXAMPLES)) {
    assert.equal(example.pool.length, 8);
    assert.equal(new Set([...example.pool,example.third]).size, 9);
    for (const id of [...example.pool,example.third]) {
      const song = DEMO_CHARTS[id];
      assert.equal(song.id, id);
      assert.match(song.art, /^\/assets\/briefing\//);
      assert.ok(!EVENT_CHARTS.some(c => c.id === id || c.title === song.title || c.art === song.art));
      assert.ok(fs.existsSync(path.join(REPO_ROOT, 'public', song.art)));
    }
    const indices = [...(example.bans || []),...example.picks];
    assert.ok(indices.every(i => example.pool[i]));
    assert.equal(new Set(indices).size, indices.length);
  }
  const pool = EXAMPLES.match.pool.map(id => DEMO_CHARTS[id]);
  assert.ok(pool.every(c => c.level === '10'));
  assert.equal(pool.filter(c => c.plus).length, 3);
  const { votes, picks } = EXAMPLES.final;
  assert.equal(votes.length, 8);
  assert.deepEqual([...picks], Object.keys(votes).map(Number).sort((a,b) => votes[b]-votes[a]).slice(0,2));
  for (const match of [DE_FIXTURE.featuredMatch, DE_FIXTURE.grandFinal]) {
    for (const side of ['p1','p2']) {
      assert.equal(match[side+'TrackScores'].reduce((a,b) => a+b), match[side+'Total']);
    }
  }
});

test('Match examples seek, hide the host and score in order, and hand off without resetting totals', () => {
  const { RulesBriefing, BracketMap, board, rafQueue } = loadOverlayBriefingHarness();
  let now = 0;
  const ctx = {
    D: RulesBriefingData, R: ScoreRules, BracketMap, board,
    cfg: { reducedMotion: false }, now: () => now, esc: String,
    score: ScoreRules.formatScore, title: String,
    top: () => '',
    podium: () => '<div class="award-champion"><span class="award-person"></span><span class="award-label"></span></div>',
    matchLevel: () => '<span class="match-level"></span>',
  };
  for (const prefix of ['M','G']) {
    const final = prefix === 'G';
    const match = RulesBriefingData.DE_FIXTURE[final ? 'grandFinal' : 'featuredMatch'];
    const state = { event: {}, derived: {}, broadcast: { briefing: { plan: 'plan-a', stepId: prefix+'1', seq: 1, startedAt: 0 } } };
    const root = parseFakeDom('<main>'+RulesBriefing.render(state,ctx)+'</main>');
    const get = sel => root.querySelector(sel);
    const all = sel => root.querySelectorAll(sel);
    assert.equal(root.querySelector('.rb-final-trails'),null);
    const seek = (step, t = 1) => {
      const b = state.broadcast.briefing;
      b.stepId = typeof step === 'string' ? step : prefix + step;
      b.seq++;
      now = t * ctx.D.stepDuration(b.stepId);
      RulesBriefing.sync(root,state,ctx);
      assert.ok(rafQueue.length <= 1);
    };
    const values = () => all('.rb-sum output').map(el => el.textContent);
    const hidden = () => assert.equal(all('.rb-cover')[2].style.opacity, '0');
    seek(1);
    hidden();
    assert.equal(all('.rb-option').length,8);
    if (!final) {
      seek(2);
      assert.equal(all('.rb-option.is-ban').length,2);
    }
    seek(3);
    hidden();
    if (final) {
      assert.deepEqual(values(), [match.p1TrackScores,match.p2TrackScores].map(s => ScoreRules.formatScore(s[0]+s[1])));
      assert.equal(all('.rb-score-row')[2].style.opacity, '0');
    } else {
      assert.equal(all('.rb-option.is-pick').length,2);
      assert.equal(get('.rb-sum').style.opacity,'0');
    }
    seek(4,.39);
    hidden();
    assert.ok(+get('.rb-seal').style.opacity > .8);
    seek(4);
    assert.equal(all('.rb-cover')[2].style.opacity,'1');
    seek(5,.51);
    const midway = values();
    assert.equal(all('.rb-leading').length,0);
    seek(5);
    const total = [match.p1Total,match.p2Total].map(ScoreRules.formatScore);
    assert.deepEqual(values(),total);
    assert.equal(get('.rb-leading').textContent, ScoreRules.formatScore(Math.max(match.p1Total,match.p2Total)));
    seek(final ? 'F7' : 'D9',0);
    assert.deepEqual(values(),total);
    assert.equal(get('.rb-example').style.opacity,'1');
    seek(5,.51);
    assert.deepEqual(values(),midway);
    seek(2);
    hidden();
    assert.deepEqual(values(),['','']);
    ctx.cfg.reducedMotion = true;
    seek(5,0);
    assert.deepEqual(values(),total);
    assert.equal(rafQueue.length,0);
    ctx.cfg.reducedMotion = false;
    RulesBriefing.stop();
  }
});

test('Preview messages reuse the running clock and isolate the Program plan', () => {
  const code = fs.readFileSync(path.join(REPO_ROOT, 'public/overlay/overlay-app.js'), 'utf8');
  const parent = {};
  const origin = 'http://localhost';
  let message;
  const state = { broadcast: {}, derived: { briefingLockedPlan: 'plan-a' }, serverNow: 1000 };
  const frames = [];
  const context = {
    currentState: state, previewBriefingOverride: null, location: { origin },
    window: { parent, addEventListener: (_, fn) => { message = fn; } },
    query: new URLSearchParams('preview=1'), refresh() {},
    applyState() { assert.fail('A local redraw must not resync from the old serverNow'); },
    renderSnapshot(st) { frames.push(context.effectiveStateForRender(st)); },
  };
  const listener = code.indexOf("window.addEventListener('message',");
  vm.runInNewContext(code.slice(code.indexOf('function effectiveStateForRender('), code.indexOf('function updateCountdown(')) +
    code.slice(listener, code.indexOf('    });', listener) + 7), context);
  for (const type of ['briefing-preview', 'briefing-preview', 'briefing-preview-exit']) {
    message({ source: parent, origin, data: { type, briefing: { plan: 'plan-b' } } });
  }
  assert.equal(frames[0].derived.briefingLockedPlan, null);
  assert.equal(frames[1].broadcast.briefing.plan, 'plan-b');
  assert.equal(frames[2], state);
  assert.equal(state.derived.briefingLockedPlan, 'plan-a');
});

test('Setup changes and restored snapshots keep paging on the active qualifier route', () => {
  for (const [before, after, first] of [['plan-a', 'plan-b', 'B1'], ['plan-b', 'plan-a', 'A1']]) {
    let state = createDefaultArcaeaState();
    const act = (type, payload) => { state = applyAction(state, { type, ...payload }, { now: 9000 }); };
    act('set-qualifier-plan', { plan: before });
    act('take-cue', { scene: 'rules-briefing' });
    for (let i = 0; i < 3; i++) act('briefing-action', { action: 'next' });
    const old = state.broadcast.briefing;
    act('set-qualifier-plan', { plan: after });
    assert.deepEqual(state.broadcast.briefing, {
      ...old, stepId: first, seq: old.seq + 1, plan: after, startedAt: 9000, settled: false,
    });
    const stale = structuredClone(state);
    stale.broadcast.briefing = old;
    const recovered = validateImport(stale).broadcast.briefing;
    assert.equal(recovered.stepId, first);
    assert.equal(recovered.settled, true);
    assert.equal(stale.broadcast.briefing.plan, before);
    act('briefing-action', { action: 'prev' });
    assert.equal(state.broadcast.briefing.stepId, 'O2');
    act('briefing-action', { action: 'next' });
    assert.equal(state.broadcast.briefing.stepId, first);
    act('set-qualifier-plan', { plan: 'auto' });
    assert.equal(state.broadcast.briefing.planLocked, false);
    assert.equal(state.broadcast.briefing.plan, after);
  }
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
  // 1. Plan A 20-player convergence + Stage 1 #5 != Revival #1 + Nozomi #17 S1#3 -> Seed 3
  const pa = RulesBriefingData.PLAN_A_FIXTURE;
  assert.equal(pa.totalPlayers, 20);
  const s1Fifth = pa.stage1Rows[4];
  const revFirst = pa.revivalRows[0];
  assert.notEqual(s1Fifth.id, revFirst.id);
  const miraA = pa.seeds.find((s) => s.id === 'demo-mira');
  assert.equal(miraA.checkInNo, 17);
  assert.equal(miraA.seed, 3);
  assert.equal(pa.stage1Rows.find((r) => r.id === 'demo-mira').stage1Rank, 3);

  // Score validation needs the same fictitious note count as the demo.
  function demoState() {
    const state = createDefaultArcaeaState();
    const sample = [...pa.stage1Charts, ...pa.revivalCharts];
    state.library.push(...sample.map((song,i) => ({
      ...song, totalNotes: RulesBriefingData.SAMPLE_NOTES, pool: i < 3 ? 'qualifier-s1' : 'qualifier-s2',
    })));
    state.qualifier.stage1Songs = pa.stage1Charts.map(c => c.id);
    state.qualifier.stage2Songs = pa.revivalCharts.map(c => c.id);
    return state;
  }
  let stA = demoState();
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
    ['Nori', 'Ember', 'Nozomi', 'Hekiru']);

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
  let stB = demoState();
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
  assert.equal(miraB, 2); // Nozomi is A2 in Plan B

  // 3. Double Elimination 14 matches: dynamic re-pairing + single GF no reset + Hekiru/Ember/Nozomi podium
  const pIdBySeed = Object.fromEntries(stA.qualifier.seededTop8.map((e) => [e.seed, e.playerId]));
  for (const def of RulesBriefingData.DE_FIXTURE.matches) {
    const m = stA.tournament.matches.find((item) => item.id === def.id);
    assert.ok(m, def.id);
    assert.deepEqual([...m.seeds].sort((a, b) => a - b), [def.p1Seed, def.p2Seed].sort((a, b) => a - b), `${def.id} paired seeds mismatch`);
    stA = applyAction(stA, { type:'draw-match-pool', matchId:def.id, seed:def.id });
    const [first, second] = stA.tournament.matches.find(item=>item.id===def.id).songSelection.drawnPool;
    stA = applyAction(stA, { type:'ban-pick-action', matchId:def.id, ...(m.isGrandFinal
      ? { audiencePick1:first, audiencePick2:second, audienceMethod:'mc', hostPick:'reserve-1' }
      : { p1Ban:null, p2Ban:null, p1Pick:first, p2Pick:second, revealHostPick:true }) });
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
      if (m.isGrandFinal && slot === 2) {
        stA = applyAction(stA,{type:'take-cue',matchId:def.id,songSlot:2,scene:'grand-final-announcement'});
        stA = applyAction(stA,{type:'ban-pick-action',matchId:def.id,revealHostPick:true});
      }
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
    ['Hekiru', 'Ember', 'Nozomi'],
  );
});

test('Zero secret charts, zero Light/Conflict player names, and zero real-event leaks in overlay HTML', () => {
  const realSecretIds = new Set(EVENT_CHARTS.filter((c) => ['host', 'gf-pool', 'reserve'].includes(c.pool)).map((c) => c.id));
  const realSecretTitles = new Set(EVENT_CHARTS.filter((c) => ['host', 'gf-pool', 'reserve'].includes(c.pool)).map((c) => c.title));

  for (const song of Object.values(RulesBriefingData.DEMO_CHARTS)) {
    assert.match(song.id, /^sample-/);
    assert.ok(!EVENT_CHARTS.some(c => c.id === song.id || c.title === song.title || c.art === song.art));
    assert.ok(fs.existsSync(path.join(REPO_ROOT, 'public', song.art)));
    for (const field of ['artist','totalNotes','bpm','pool','preview']) assert.equal(field in song,false);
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

  const { RulesBriefing, board, BracketMap } = loadOverlayBriefingHarness();
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Exercise the production final-standings renderer with the same demo state.
  const code = fs.readFileSync(path.join(REPO_ROOT, 'public/overlay/overlay-app.js'), 'utf8');
  const podiumSource = code.slice(code.indexOf('  function podium(st)'), code.indexOf('  function sceneHtml'));
  const officialPodium = vm.runInNewContext(podiumSource + '\npodium', {
    esc, title: text => `<strong class="title">${esc(text)}</strong>`,
    player: (st, id) => st.qualifier.players.find(p => p.id === id),
    checkIn: p => '#' + p.checkInNo,
    top: (_st, title, detail) => `<header>${esc(title)} ${esc(detail)}</header>`,
  });
  const emptyStandings = officialPodium({
    derived: { finalStandings: [] }, qualifier: { players: [] },
    event: { prizes: [{ label: 'Champion', prize: 'Hidden Prize' }] },
  });
  assert.equal(emptyStandings.match(/>TBD</g)?.length, 8);
  assert.doesNotMatch(emptyStandings, /Hidden Prize/);
  const fakeCtx = {
    board, BracketMap,
    title: esc, art: s => esc(s.art),
    podium: st => {
      const byId = new Map(st.derived.finalStandings.map(r => [r.playerId, r.place]));
      assert.equal(byId.size, 8);
      assert.deepEqual(Array.from(st.qualifier.seededTop8, r => byId.get(r.playerId)),
        ['4th','2nd','3rd','1st','7th\u20138th','5th\u20136th','7th\u20138th','5th\u20136th']);
      const markup = officialPodium(st);
      assert.match(markup, /class="award-champion"/);
      assert.match(markup, /class="award-places"/);
      assert.equal(markup.match(/class="award-person"/g)?.length, 8);
      assert.equal(markup.match(/class="award-place-label"/g)?.length, 5);
      assert.doesNotMatch(markup, /class="podium"|class="finalists"|>TBD</);
      assert.match(markup, /class="award-champion"[\s\S]*?Hekiru/);
      assert.doesNotMatch(markup, /#\d+/);
      return markup;
    },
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
      assert.doesNotMatch(html, /rb-prompt-|rb-ov-card|rb-bm-node|data-de-score|data-song-id/);
      if (/^[AB]/.test(stepId)) {
        assert.equal(html.match(/class="qs-row /g)?.length, 10);
        assert.equal(html.match(/class="qs-cut"/g)?.length, plan === 'plan-a' ? 1 : 2);
      }
      if (['A6', 'A8', 'B3', 'B6'].includes(stepId)) {
        const view = parseFakeDom('<main>' + html + '</main>');
        const rows = view.querySelectorAll('.qs-row');
        const seek = fraction => RulesBriefing.sync(view, {
          ...stStep, broadcast: { ...stStep.broadcast, briefing: { ...stStep.broadcast.briefing, settled: false } },
        }, { ...fakeCtx, cfg: { reducedMotion: false },
          now: () => 49_000 + fraction * RulesBriefingData.stepDuration(stepId) });
        seek(.6);
        const positions = rows.map(row => row.style.transform);
        RulesBriefing.stop();
        seek(1);
        if (stepId === 'B6') {
          const order = [4,5,0,1,2,7,8,9];
          order.forEach((index, slot) => {
            assert.equal(rows[index].style.transform, `translate(535px,${slot * 90}px)`);
            assert.equal(rows[index].querySelector('small').textContent, 'Seed ' + (slot + 1));
            assert.equal(rows[index].querySelector('.rank-old').textContent, 'AB'[slot%2] + (1 + Math.floor(slot/2)));
          });
        } else if (stepId === 'A8') {
          assert.match(html, /Stage 1 · 4th/);
          assert.match(html, /Revival · 1st/);
          assert.ok(view.querySelectorAll('.rb-origin').every(el => el.style.visibility === 'visible'));
        } else {
          const leader = stepId === 'A6' ? 5 : 4;
          assert.equal(rows[leader].style.transform, 'translate(70px,0px)');
          assert.notEqual(positions[leader],rows[leader].style.transform);
        }
        seek(.6);
        assert.deepEqual(rows.map(row => row.style.transform),positions);
        RulesBriefing.stop();
      }
      if (['A1', 'A3', 'A7', 'B1'].includes(stepId)) {
        const viewport = parseFakeDom('<main>' + html + '</main>');
        RulesBriefing.sync(viewport, stStep, fakeCtx);
        const slots = viewport.querySelectorAll('.rb-seed-slot');
        assert.equal(slots.length, plan === 'plan-a' ? 8 : 0);
        const seeds = viewport.querySelectorAll('.rb-seed');
        assert.equal(seeds.length, 8);
        if (stepId === 'A3' || stepId === 'A7') {
          const halfway = { ...stStep, broadcast: { ...stStep.broadcast,
            briefing: { ...stStep.broadcast.briefing, settled: false } } };
          RulesBriefing.sync(viewport, halfway, { ...fakeCtx, cfg: { reducedMotion: false },
            now: () => 49_000 + RulesBriefingData.stepDuration(stepId, false) / 2 });
          const first = stepId === 'A3' ? 0 : 4;
          const opacity = Number(seeds[first].style.opacity);
          assert.ok(opacity > 0 && opacity < 1);
          assert.equal(Number(slots[first].style.opacity), 1 - opacity);
          assert.ok(opacity > Number(seeds[first + 3].style.opacity));
          RulesBriefing.sync(viewport, stStep, fakeCtx);
          RulesBriefing.stop();
        }
        const filled = stepId === 'A7' ? 8 : stepId === 'A3' ? 4 : 0;
        seeds.forEach((seed, i) => {
          assert.equal(seed.style.visibility, i < filled ? 'visible' : 'hidden');
          if (slots[i]) assert.equal(Number(slots[i].style.opacity), i < filled ? 0 : 1);
        });
      }
      if (/^[OF]/.test(stepId)) {
        assert.match(html, /class="rb-route"/);
        assert.match(html, /First loss/);
        assert.match(html, /Second loss/);
      }
      if (stepId === 'F1') {
        const viewport = parseFakeDom('<main>' + html + '</main>');
        assert.equal(viewport.querySelector('.rb-final-trails'),null);
        const finalists = () => viewport.querySelectorAll('.rb-side .bm-plate').map(plate =>
          [plate.querySelector('b').textContent, plate.querySelector('span').textContent]);
        const hidden = [['', 'TBD'], ['', 'TBD']];
        assert.deepEqual(finalists(), hidden);
        for (const id of ['F2', 'F1', 'F1']) {
          stStep.broadcast.briefing.stepId = id;
          RulesBriefing.sync(viewport, stStep, fakeCtx);
          assert.deepEqual(finalists(), id === 'F1' ? hidden : [['#11', 'Ember'], ['#8', 'Hekiru']]);
        }
      }
      if (stepId === 'F9') {
        const viewport = parseFakeDom('<main>' + html + '</main>');
        assert.equal(viewport.querySelector('.rb-final-trails'),null);
        stStep.broadcast.briefing.plan = plan === 'plan-a' ? 'plan-b' : 'plan-a';
        RulesBriefing.sync(viewport, stStep, fakeCtx);
        const rebuilt = viewport.querySelector('.rb-stage').innerHTML;
        const expected = RulesBriefing.render(stStep, fakeCtx);
        assert.ok(rebuilt.length > 0 && expected.includes(rebuilt));
        assert.ok(!html.includes(rebuilt));
      }
      assert.equal(html.includes('RealSecretCompetitorX'), false);
      assert.equal(html.includes('RealSecretCompetitorY'), false);
      assert.equal(html.includes(secretHostTitle), false);
      assert.doesNotMatch(html, /<button\b/i);
      assert.doesNotMatch(html, /MC Prompt|MC line|PREVIEW · LOCAL REHEARSAL/i);
    }
  }
});

test('Briefing check-in numbers are unique and fit two digits in either plan', () => {
  for (const rows of [RulesBriefingData.PLAN_A_FIXTURE.stage1Rows, RulesBriefingData.PLAN_B_FIXTURE.callOrderRows]) {
    const numbers = rows.map(row => row.checkInNo);
    assert.equal(new Set(numbers).size, rows.length);
    assert.ok(numbers.every(n => Number.isInteger(n) && n > 0 && n < 100));
  }
});

test('Shared standings reorder swaps a full-width row only while hidden and lands on its rank', () => {
  const { board } = loadOverlayBriefingHarness();
  const frame = (p, move) => board.rankFlight(2, p, move, 380, 152, true);
  assert.equal(frame(0, 0).y, 380);
  assert.equal(frame(0, 0).opacity, 1);
  assert.equal(frame(.38, 0).opacity, 0);
  assert.equal(frame(1, 1).y, 152);
  assert.equal(frame(1, 1).opacity, 1);
  assert.equal(board.rankFlight(2, .5, .5, 380, 152, false).y, 266);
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

  // Only the current page can be moved by the host. Plan and scene stay with control.
  const hostTurn = (action, s) => actState(hostCookie, 'host', 'briefing-action', {
    action, fromStepId: s.broadcast.briefing.stepId, expectedRevision: s.revision,
  });
  for (const action of ['skip', 'replay', 'confirm-plan']) {
    assert.equal((await act(hostCookie, 'host', 'briefing-action', {
      action, plan: 'plan-a', expectedRevision: state.revision, fromStepId: 'O1',
    })).status, 403);
  }
  const second = await hostTurn('next', state);
  assert.equal(second.broadcast.briefing.stepId, 'O2');
  state = await hostTurn('prev', second);
  assert.equal(state.broadcast.briefing.stepId, 'O1');
  assert.equal(state.broadcast.briefing.settled, true);
  assert.equal((await act(hostCookie, 'host', 'briefing-action', {
    action: 'next', fromStepId: 'O1', expectedRevision: second.revision,
  })).status, 400);
  assert.equal((await act(hostCookie, 'host', 'briefing-action', { action: 'next', fromStepId: 'O1' })).status, 403);
  assert.equal((await act(skCookie, 'scorekeeper', 'briefing-action', { action: 'next', fromStepId: 'O1', expectedRevision: state.revision })).status, 403);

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
  for (const expectedStep of RulesBriefingData.PLAN_A_SEQUENCE.slice(2)) {
    cur = await actState(controlCookie, 'control', 'briefing-action', {
      action: 'next', fromStepId: cur.broadcast.briefing.stepId, expectedRevision: cur.revision,
    });
    assert.equal(cur.broadcast.briefing.stepId, expectedStep);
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
    if (sel === '.rb-caption') return promptEl;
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

test('Round 1 DE BracketMap D9 -> D10 -> D11 continuity, mutual exclusion, reseeding, and anti-leak regression', () => {
  const { RulesBriefing, BracketMap, rafQueue } = loadOverlayBriefingHarness();
  let fakeNow = 10_000;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const makeCtx = (reducedMotion = false) => ({
    R: ScoreRules,
    M: {},
    D: RulesBriefingData,
    BracketMap,
    esc,
    top: (_st, title, right) => `<header class="arc-topbar"><strong>${esc(title)}</strong><span>${esc(right)}</span></header>`,
    matchLevel: (s) => `<span class="match-level">${esc(s?.diff || '')} ${esc(s?.level || '')}</span>`,
    cfg: { reducedMotion },
    now: () => fakeNow,
  });
  const mkState = (stepId, seq, startedAt, settled = false) => ({
    derived: { briefingLockedPlan: 'plan-a' },
    broadcast: { briefing: { sessionId: 'de-r1', plan: 'plan-a', planLocked: true, stepId, seq, startedAt, settled } },
  });

  const viewport = makeFakeElement('div');
  const stD9 = mkState('D9', 1, 10_000, false);
  const rbRoot = parseFakeDom(RulesBriefing.render(stD9, makeCtx(false)));
  viewport.children.push(rbRoot);
  RulesBriefing.mount(viewport, stD9, makeCtx(false));

  const q = (sel) => rbRoot.querySelector(sel);
  const qAll = (sel) => rbRoot.querySelectorAll(sel);
  const numOp = (el) => Number(el?.style?.opacity || '0');
  const parseY = (el) => {
    const m = /translate3d\(([^,]+)px,\s*([^,]+)px/.exec(el?.style?.transform || '');
    return m ? Number(m[2]) : null;
  };

  // Official BracketMap DOM & no legacy nodes or floating action cue
  assert.ok(q('[data-de-bm]'), 'Official .bm container should mount for DE chapter');
  assert.equal(qAll('.rb-bm-node').length, 0, 'DE chapter must not render mocked .rb-bm-node boxes');
  assert.equal(q('[data-de-cue]'), null);
  assert.ok(q('[data-pool="W-R2"]'), 'Official W-R2 waiting pool node should exist');

  // Verify wider SVG reseed bracket separation so 3v4 never collides with 2v8 connector line
  const reseedPaths = qAll('.bm-reseed-brackets path').map((p) => p.getAttribute('d'));
  assert.ok(reseedPaths.some((d) => d.includes('H 966')), 'Expected 2v8 outer bracket at x=966');
  assert.ok(reseedPaths.some((d) => d.includes('H 894')), 'Expected 3v4 inner bracket at x=894');

  const driveAt = (st, nowMs, reduced = false) => {
    fakeNow = nowMs;
    const beforeLen = rafQueue.length;
    RulesBriefing.sync(viewport, st, makeCtx(reduced));
    if (!reduced && rafQueue.length === beforeLen && rafQueue.length > 0) {
      rafQueue.shift().fn();
    }
  };

  const mapOpacity = () => Number(q('[data-de-bm]').style.opacity || '1');
  const snapshot = () => ({
    map: mapOpacity(),
    plates: qAll('[data-de-plate]').map(el => [
      el.dataset.populated, numOp(el), el.classList.contains('bm-win'),
      el.classList.contains('bm-out'), el.querySelector('output').textContent,
    ]),
    nodes: qAll('[data-match]').map(el => [numOp(el), el.classList.contains('bm-active')]),
    paths: qAll('[data-de-conn]').map(el => [numOp(el), numOp(el) ? el.style.strokeDashoffset : null]),
  });
  assert.equal(q('[data-de-cand]'), null);
  assert.equal(q('[data-de-pass-chip]'), null);
  assert.equal(qAll('[data-de-track]').length, 0);
  const steps = RulesBriefingData.getStepSequence('plan-a').filter(id => id.startsWith('D'));
  for (let i = 1; i < steps.length; i++) {
    driveAt(mkState(steps[i-1], 2 * i, 1000, true), 1000);
    const end = snapshot();
    driveAt(mkState(steps[i], 2 * i + 1, 2000), 2000);
    assert.deepEqual(snapshot(), end, `${steps[i-1]} to ${steps[i]}`);
  }

  driveAt(mkState('D1', 0, 9000, true), 9000);
  driveAt(stD9, 10000);
  driveAt(stD9, 10000 + RulesBriefingData.STEPS.D9.durationMs * 0.1);
  assert.equal(q('[data-de-score]'), null);
  assert.equal(mapOpacity(), 1);

  const css = (selector, key) => Number(q(selector).style.getPropertyValue(key));
  const poolCard = '[data-reseed-seed="3"]';
  for (const [fraction, dot, badge, scroll] of [[0.42, true, false, false], [0.62, false, true, false], [0.78, false, true, true]]) {
    driveAt(stD9, 10000 + RulesBriefingData.STEPS.D9.durationMs * fraction);
    assert.equal(numOp(q('[data-dot="pool"]')) > 0, dot);
    assert.equal(css(poolCard, '--badge-scale') > 0, badge);
    assert.equal(css(poolCard, '--unroll') > 0, scroll);
  }

  // Seek D9 settled (t=1)
  driveAt(stD9, 10_000 + RulesBriefingData.STEPS.D9.durationMs + 100);
  const wr2M1 = q('[data-match="W-R2-M1"]');
  const wr2M2 = q('[data-match="W-R2-M2"]');
  const poolEl = q('[data-pool="W-R2"]');
  const d9Guide = q('[data-guide="d9"]');
  const lr1M1 = q('[data-match="L-R1-M1"]');
  const wfNode = q('[data-match="W-F"]');

  assert.equal(numOp(poolEl), 1, 'D9 settled should hold W-R2 waiting pool at opacity 1');
  assert.equal(numOp(d9Guide), 1, 'D9 settled should show d9 guide line');
  assert.equal(numOp(wr2M1), 0, 'D9 settled must keep W-R2-M1 hidden');
  assert.equal(numOp(wr2M2), 0, 'D9 settled must keep W-R2-M2 hidden');
  assert.equal(numOp(lr1M1), 1, 'L-R1 official placeholder remains visible in D9');
  assert.equal(numOp(wfNode), 1, 'W-F official placeholder remains visible in D9');
  qAll('[data-de-conn="r1-wr2"]').forEach((c) => assert.equal(numOp(c), 0, 'r1-wr2 connectors stay hidden in D9'));

  const d9SettledSnap = {
    poolOp: numOp(poolEl),
    guideOp: numOp(d9Guide),
    wr2M1Op: numOp(wr2M1),
    wr2M2Op: numOp(wr2M2),
    lr1Op: numOp(lr1M1),
    wfOp: numOp(wfNode),
    r1Wr2Ops: qAll('[data-de-conn="r1-wr2"]').map(numOp),
  };

  // D10 at t=0 must match D9 settled exactly (zero frame jump / zero pre-pair flash)
  const d10Start = 20_000;
  const d10Dur = RulesBriefingData.STEPS.D10.durationMs;
  const stD10 = mkState('D10', 2, d10Start, false);
  driveAt(stD10, d10Start);
  assert.deepEqual({
    poolOp: numOp(poolEl),
    guideOp: numOp(d9Guide),
    wr2M1Op: numOp(wr2M1),
    wr2M2Op: numOp(wr2M2),
    lr1Op: numOp(lr1M1),
    wfOp: numOp(wfNode),
    r1Wr2Ops: qAll('[data-de-conn="r1-wr2"]').map(numOp),
  }, d9SettledSnap, 'D10 t=0 must match D9 settled state identically');

  // Scrub D10 across fine timeline points: enforce pool vs W-R2 mutual exclusion, match->seed sort, & post-landing connectors
  for (const frac of [0, 0.05, 0.12, 0.20, 0.30, 0.38, 0.42, 0.45, 0.50, 0.54, 0.60, 0.65, 0.72, 0.85, 1]) {
    driveAt(stD10, d10Start + Math.round(d10Dur * frac));
    const pOp = numOp(poolEl);
    const m1Op = numOp(wr2M1);
    const m2Op = numOp(wr2M2);
    assert.ok(!(pOp > 0.01 && (m1Op > 0.01 || m2Op > 0.01)), `Pool (${pOp}) and paired W-R2 nodes (${m1Op}/${m2Op}) must be mutually exclusive at t=${frac}`);
    if (frac < 0.64) {
      qAll('[data-de-conn="r1-wr2"]').forEach((c) => assert.equal(numOp(c), 0, `r1-wr2 line leaked prematurely at t=${frac}`));
    }
  }

  let fullyReadableMs = 0;
  // Sample both crossings at 60 Hz. Check full plate rectangles, not just row order.
  for (let frame = 0; frame < d10Dur * 0.86 * 60 / 1000; frame++) {
    const ms = frame * 1000 / 60;
    driveAt(stD10, d10Start + ms);
    const movers = [8, 2, 3, 4].map(seed => q(`[data-reseed-seed="${seed}"]`))
      .filter(el => numOp(el) > 0.01);
    for (const [i, el] of movers.entries()) {
      assert.match(el.style.transform, /^translate3d\(550px,/, 'Reordering stays on the vertical axis');
      if (el.style.zIndex === '2') {
        assert.equal(el, q('[data-reseed-seed="8"]'));
        assert.match(el.style.filter, /drop-shadow/);
        continue;
      }
      for (const other of movers.slice(i + 1)) {
        if (other.style.zIndex === '2') continue;
        assert.ok(Math.round(Math.abs(parseY(el) - parseY(other)) * 10) >= 480, `Unlifted rows overlap at ${ms}ms`);
      }
    }
    if (ms < d10Dur * 0.40 || ms >= d10Dur * 0.68) {
      assert.equal(numOp(q('[data-de-reseed-svg]')), 0);
    }
    if (numOp(q('[data-de-reseed-svg]')) === 1 &&
        qAll('.bm-reseed-brackets g').length === 2 &&
        qAll('.bm-reseed-brackets g').every(label => numOp(label) === 1)) {
      fullyReadableMs += 1000 / 60;
    }
    qAll('[data-de-conn="r1-wr2"]').forEach(line => assert.equal(numOp(line), 0));
  }
  assert.ok(fullyReadableMs >= 1000, 'Keep both pairings legible before the plates depart');

  // Verify 0-20% retract & match order [8, 2, 3, 4] gather with Nozomi continuously visible (replay fresh D10 key to reset to t<1)
  const stD10Check = mkState('D10', 21, d10Start, false);
  driveAt(stD10Check, d10Start + Math.round(d10Dur * 0.12));
  assert.ok(Number(d9Guide.style.strokeDashoffset) > 0, 'd9 guide should retract in 0-20%');
  const yMatch8 = parseY(q('[data-reseed-seed="8"]'));
  const yMatch2 = parseY(q('[data-reseed-seed="2"]'));
  const yMatch3 = parseY(q('[data-reseed-seed="3"]'));
  const yMatch4 = parseY(q('[data-reseed-seed="4"]'));
  assert.ok(yMatch8 < yMatch2 && yMatch2 < yMatch3 && yMatch3 < yMatch4, `Initial gather must be match order [8,2,3,4], got ${[yMatch8, yMatch2, yMatch3, yMatch4]}`);
  assert.ok(numOp(q('[data-reseed-seed="3"]')) > 0.5, 'Nozomi plate stays visible during gather');

  // Verify 20-52% seed sort [2, 3, 4, 8], High vs Low tag, and pool cleared before W-R2 appears
  driveAt(stD10Check, d10Start + Math.round(d10Dur * 0.40));
  const ySeed2 = parseY(q('[data-reseed-seed="2"]'));
  const ySeed3 = parseY(q('[data-reseed-seed="3"]'));
  const ySeed4 = parseY(q('[data-reseed-seed="4"]'));
  const ySeed8 = parseY(q('[data-reseed-seed="8"]'));
  assert.ok(ySeed2 < ySeed3 && ySeed3 < ySeed4 && ySeed4 < ySeed8, `Seed sort must be [2,3,4,8], got ${[ySeed2, ySeed3, ySeed4, ySeed8]}`);
  assert.ok(numOp(q('[data-de-reseed-tag]')) > 0.5, 'High vs Low label should appear during pairing');
  driveAt(stD10Check, d10Start + Math.round(d10Dur * 0.46));
  assert.ok(numOp(poolEl) === 0 && numOp(wr2M1) === 0, `Waiting pool (${numOp(poolEl)}) clears completely before paired nodes (${numOp(wr2M1)}) appear`);

  assert.ok(numOp(q('[data-reseed-veil]')) > 0.9);
  assert.ok(q('[data-de-reseed]').style.transform.includes('scale(1.87)'));

  // Verify D10 settled: W-R2-M1/M2 populated without [object Object], M2 carries active border, r1-wr2 connectors complete
  driveAt(stD10Check, d10Start + d10Dur + 100);
  assert.equal(numOp(poolEl), 0);
  assert.equal(numOp(q('[data-reseed-veil]')), 0);
  assert.equal(q('[data-de-reseed]').style.transform, 'none');
  assert.equal(numOp(wr2M1), 1);
  assert.equal(numOp(wr2M2), 1);
  assert.equal(wr2M2.classList.contains('bm-active'), true, 'D10 settled marks W-R2-M2 ready for D11 focus without jump');
  qAll('.bm-plate output').forEach((out) => assert.equal(out.textContent.includes('Object'), false, `Unexpected output tag ${out.textContent}`));
  qAll('[data-de-conn="r1-wr2"]').forEach((c) => {
    assert.equal(numOp(c), 1);
    assert.equal(Number(c.style.strokeDashoffset), 0);
  });

  // D11 at t=0 matches D10 settled (no premature Hekiru/Nozomi arrival, no wr2-wf/lr1-lr2 lines, bm-active preserved)
  const d11Start = 30_000;
  const d11Dur = RulesBriefingData.STEPS.D11.durationMs;
  const stD11 = mkState('D11', 3, d11Start, false);
  driveAt(stD11, d11Start);
  assert.equal(wr2M2.classList.contains('bm-active'), true, 'W-R2-M2 keeps bm-active at D11 t=0');
  assert.equal(numOp(q('[data-d11-text]')), 0, 'D11 focus text hidden at t=0');
  assert.equal(numOp(q('[data-d11-win]')), 0, 'D11 winner trail hidden at t=0');
  assert.equal(numOp(q('[data-d11-lose]')), 0, 'D11 loser trail hidden at t=0');
  assert.equal(q('[data-de-plate="W-F-1"]').dataset.populated, '0', 'Hekiru not yet in W-F at D11 t=0');
  assert.equal(q('[data-de-plate="L-R2-M2-0"]').dataset.populated, '0', 'Nozomi not yet in L-R2-M2 at D11 t=0');
  assert.equal(numOp(q('[data-de-plate="W-F-0"]')), 1, 'W-F empty top slot does not snap off at D11 t=0');
  qAll('[data-de-conn="wr2-wf"]').forEach((c) => assert.equal(numOp(c), 0));
  qAll('[data-de-conn="lr1-lr2"]').forEach((c) => assert.equal(numOp(c), 0));

  driveAt(stD11, d11Start + d11Dur * 0.061);
  assert.equal(q('[data-de-plate="W-R2-M2-0"]').style.transform, 'none');
  assert.ok(numOp(q('[data-match="W-R1-M1"]')) < 0.1);
  // The first-loss route carries a dot, then expands the badge before the name.
  const redTarget = '[data-de-plate="L-R2-M2-0"]';
  driveAt(stD11, d11Start + d11Dur * 0.424);
  assert.equal(numOp(q('[data-d11-lose-jewel]')), 1);
  assert.equal(q('[data-d11-lose-jewel]').textContent, '');
  assert.equal(q(redTarget).dataset.populated, '0');
  driveAt(stD11, d11Start + d11Dur * 0.492);
  assert.ok(css(redTarget, '--badge-scale') > 0);
  assert.equal(css(redTarget, '--unroll'), 0);
  driveAt(stD11, d11Start + d11Dur * 0.53);
  assert.ok(css(redTarget, '--unroll') > 0);

  for (const fraction of [0.55, 0.58, 0.63]) {
    driveAt(stD11, d11Start + d11Dur * fraction);
    assert.equal(numOp(q('[data-d11-lose-jewel]')), 0);
    assert.equal(numOp(q('[data-d11-lose-arr]')), 1);
    assert.equal(numOp(q('[data-d11-win-arr]')), 1);
  }
  for (const route of ['win', 'lose']) {
    assert.equal(Number(q(`[data-d11-${route}-path]`).style.strokeDashoffset), 0);
  }

  // D11 mid focus (50%): W-R2-M2 zIndex='3', both blue winner & red loser focus trails visible, overview connectors still hidden
  driveAt(stD11, d11Start + Math.round(d11Dur * 0.50));
  assert.equal(wr2M2.style.zIndex, '3', 'Zoomed W-R2-M2 sits at zIndex 3 below .bm-detail (z-index 5)');
  assert.ok(numOp(q('[data-match="W-R1-M1"]')) <= 0.15, 'Unrelated map nodes dim during D11 focus');
  assert.ok(q('[data-de-plate="W-R2-M2-0"]').style.transform.includes('scale(2)'), 'Focus plates zoom to 2x');
  assert.equal(numOp(q('[data-d11-win]')), 1, 'Blue winner trail stays preserved alongside drop trail');
  assert.equal(numOp(q('[data-d11-lose]')), 1, 'Red drop trail plays for Nozomi');
  qAll('[data-de-conn="wr2-wf"]').forEach((c) => assert.equal(numOp(c), 0));

  // D11 settled: return completed, Hekiru -> W-F, Nozomi -> L-R2-M2, wr2-wf & lr1-lr2 drawn, zero [object Object]
  driveAt(stD11, d11Start + d11Dur + 100);
  assert.equal(numOp(q('[data-de-shade]')), 0);
  assert.equal(q('[data-de-plate="W-F-1"]').dataset.populated, '1');
  assert.equal(q('[data-de-plate="L-R2-M2-0"]').dataset.populated, '1');
  qAll('[data-de-conn="wr2-wf"]').forEach((c) => assert.equal(numOp(c), 1));
  qAll('[data-de-conn="lr1-lr2"]').forEach((c) => assert.equal(numOp(c), 1));
  qAll('.bm-plate output').forEach((out) => assert.equal(out.textContent.includes('Object'), false));
  assert.ok(rafQueue.length >= 0);
  RulesBriefing.stop();
});

test('Round 1 DE D12/D13/D14 anti-leak, Previous, Replay, reload seek, and reduced=1', () => {
  const { RulesBriefing, BracketMap, rafQueue } = loadOverlayBriefingHarness();
  let fakeNow = 50_000;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const makeCtx = (reducedMotion = false) => ({
    R: ScoreRules,
    M: {},
    D: RulesBriefingData,
    BracketMap,
    esc,
    top: (_st, title, right) => `<header class="arc-topbar"><strong>${esc(title)}</strong><span>${esc(right)}</span></header>`,
    matchLevel: (s) => `<span class="match-level">${esc(s?.diff || '')} ${esc(s?.level || '')}</span>`,
    cfg: { reducedMotion },
    now: () => fakeNow,
  });
  const mkState = (stepId, seq, startedAt, settled = false) => ({
    derived: { briefingLockedPlan: 'plan-a' },
    broadcast: { briefing: { sessionId: 'de-r1-ctrl', plan: 'plan-a', planLocked: true, stepId, seq, startedAt, settled } },
  });

  const viewport = makeFakeElement('div');
  const stInit = mkState('D12', 1, 50_000, false);
  const rbRoot = parseFakeDom(RulesBriefing.render(stInit, makeCtx(false)));
  viewport.children.push(rbRoot);
  RulesBriefing.mount(viewport, stInit, makeCtx(false));
  const q = (sel) => rbRoot.querySelector(sel);
  const qAll = (sel) => rbRoot.querySelectorAll(sel);
  const numOp = (el) => Number(el?.style?.opacity || '0');
  const driveAt = (st, nowMs, reduced = false) => {
    fakeNow = nowMs;
    const beforeLen = rafQueue.length;
    RulesBriefing.sync(viewport, st, makeCtx(reduced));
    if (!reduced && rafQueue.length === beforeLen && rafQueue.length > 0) {
      rafQueue.shift().fn();
    }
  };

  // D12 t=0 does not reveal lr2-lr3 lines or L-R3 players before mover completes
  qAll('[data-de-conn="lr2-lr3"]').forEach((c) => assert.equal(numOp(c), 0));
  assert.equal(q('[data-de-plate="L-R3-0"]').dataset.populated, '0');
  const atD12 = f => driveAt(stInit, 50000 + RulesBriefingData.STEPS.D12.durationMs * f);
  atD12(0.29);
  const fill = slot => q(`[data-de-plate="${slot}"]`).style.getPropertyValue('--result-fill');
  assert.match(fill('L-R2-M2-0'), /15 198 121/);
  assert.match(fill('L-R2-M2-1'), /237 49 83/);
  atD12(0.46);
  assert.equal(numOp(q('[data-dot="L-R3-1"]')), 1);
  assert.equal(q('[data-de-plate="L-R3-1"]').dataset.populated, '0');
  atD12(0.67);
  assert.equal(q('[data-de-plate="L-R3-1"]').style.getPropertyValue('--unroll'), '0');
  driveAt(stInit, 50_000 + RulesBriefingData.STEPS.D12.durationMs + 50);
  assert.equal(fill('L-R2-M2-0'), 'transparent');
  assert.equal(q('[data-de-plate="L-R3-0"]').dataset.populated, '1');
  qAll('[data-de-conn="lr2-lr3"]').forEach((c) => assert.equal(numOp(c), 1));

  // D13 t=0 does not reveal lr3-lf lines or L-F/GF advance before mover finishes
  const stD13 = mkState('D13', 2, 60_000, false);
  driveAt(stD13, 60_000);
  qAll('[data-de-conn="lr3-lf"]').forEach((c) => assert.equal(numOp(c), 0));
  assert.equal(q('[data-de-plate="L-F-0"]').dataset.populated, '0');
  assert.equal(q('[data-de-plate="GF-0"]').dataset.populated, '0');

  // D14 t=0 keeps GF lower slot, 3rd place badge, and lf-gf line hidden; settled reveals them
  const stD14 = mkState('D14', 3, 70_000, false);
  driveAt(stD14, 70_000);
  assert.equal(q('[data-de-plate="GF-1"]').dataset.populated, '0');
  assert.equal(numOp(q('[data-d14-place]')), 0);
  qAll('[data-de-conn="lf-gf"]').forEach((c) => assert.equal(numOp(c), 0));
  driveAt(stD14, 70_000 + RulesBriefingData.STEPS.D14.durationMs + 100);
  assert.equal(q('[data-de-plate="GF-1"]').dataset.populated, '1');
  assert.equal(q('[data-de-plate="L-F-0"] output').textContent, '3rd');
  assert.equal(q('[data-de-plate="L-F-0"]').classList.contains('bm-out'), true);
  qAll('[data-de-conn="lf-gf"]').forEach((c) => assert.equal(numOp(c), 1));

  // Previous (settled: true) returns directly to clean settled D10 then settled D9
  driveAt(mkState('D10', 4, 80_000, true), 80_000);
  assert.equal(numOp(q('[data-match="W-R2-M2"]')), 1);
  assert.equal(numOp(q('[data-de-conn="r1-wr2"]')), 1);
  assert.equal(q('[data-de-plate="W-F-1"]').dataset.populated, '0');

  driveAt(mkState('D9', 5, 80_500, true), 80_500);
  assert.equal(numOp(q('[data-pool="W-R2"]')), 1);
  assert.equal(numOp(q('[data-match="W-R2-M1"]')), 0);
  assert.equal(numOp(q('[data-de-conn="r1-wr2"]')), 0);

  // Replay restarts D10 from t=0 smoothly, and reload seek at +3200ms lands inside seed-sort
  const stReplayD10 = mkState('D10', 6, 90_000, false);
  driveAt(stReplayD10, 90_000);
  assert.equal(numOp(q('[data-pool="W-R2"]')), 1);
  assert.equal(numOp(q('[data-de-conn="r1-wr2"]')), 0);

  // Simulated OBS reload onto mid-D10 (fresh instance via stop(), elapsed = 3200ms) seeks without resetting to 0
  RulesBriefing.stop();
  const reloadVp = makeFakeElement('div');
  fakeNow = 93_200;
  const rbReload = parseFakeDom(RulesBriefing.render(stReplayD10, makeCtx(false)));
  reloadVp.children.push(rbReload);
  RulesBriefing.mount(reloadVp, stReplayD10, makeCtx(false));
  assert.ok(Number(rbReload.querySelector('[data-de-reseed-tag]').style.opacity) > 0.5, 'Reload mid-D10 recovers reseeding tag');
  assert.equal(Number(rbReload.querySelector('[data-match="W-R2-M1"]').style.opacity), 0);

  // Reduced motion snaps straight to settled D11 end state with zero queued animation frames
  rafQueue.length = 0;
  driveAt(mkState('D11', 7, 95_000, false), 95_000, true);
  assert.equal(rafQueue.length, 0);
  assert.equal(q('[data-de-plate="W-F-1"]').dataset.populated, '1');
  assert.equal(q('[data-de-plate="L-R2-M2-0"]').dataset.populated, '1');
  assert.equal(numOp(q('[data-de-conn="wr2-wf"]')), 1);
  RulesBriefing.stop();
});
