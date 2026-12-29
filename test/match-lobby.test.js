import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { ScoreRules, Components } from '../lib/load-umd.js';
import { createRehearsalDemoState } from '../lib/arcaea-tournament-schema.js';
import { applyAction, buildPublicState } from '../lib/tournament-engine.js';

const MOTION_CODE = readFileSync(new URL('../public/js/arcaea-motion.js', import.meta.url), 'utf8');
const OVERLAY_CODE = readFileSync(new URL('../public/overlay/overlay-app.js', import.meta.url), 'utf8');

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function unescapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&#39;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&gt;', '>')
    .replaceAll('&lt;', '<')
    .replaceAll('&amp;', '&');
}

function parseAttrs(raw) {
  const attrs = {};
  const re = /([^\s=/>]+)(?:="([^"]*)"|='([^']*)'|=([^\s>]+))?/g;
  let m;
  while ((m = re.exec(raw))) {
    attrs[m[1]] = m[2] !== undefined ? unescapeHtml(m[2])
      : m[3] !== undefined ? unescapeHtml(m[3])
      : m[4] !== undefined ? unescapeHtml(m[4])
      : '';
  }
  return attrs;
}

function splitTopSelectors(selector) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;
    else if (ch === ',' && depth === 0) {
      const part = selector.slice(start, i).trim();
      if (part) out.push(part);
      start = i + 1;
    }
  }
  const tail = selector.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

class MockElement {
  constructor(tag = 'div', attrs = {}) {
    this.tagName = tag.toUpperCase();
    this.attrs = { ...attrs };
    this.children = [];
    this.parentNode = null;
    this._text = '';
    const styles = {};
    this.style = {
      setProperty(k, v) { styles[k] = String(v); },
      removeProperty(k) { delete styles[k]; },
      get transform() { return styles.transform || ''; },
      set transform(v) { styles.transform = String(v); },
      get opacity() { return styles.opacity; },
      set opacity(v) { if (v === undefined || v === null || v === '') delete styles.opacity; else styles.opacity = String(v); },
      get fontSize() { return styles.fontSize || ''; },
      set fontSize(v) { styles.fontSize = String(v); },
    };
    this.animations = [];
    this.scrollWidth = 100;
    this.clientWidth = 100;
    this.scrollHeight = 40;
    this.clientHeight = 40;
    const el = this;
    this.dataset = new Proxy({}, {
      get(_t, prop) {
        const key = 'data-' + String(prop).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
        return el.attrs[key];
      },
      set(_t, prop, value) {
        const key = 'data-' + String(prop).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
        el.attrs[key] = String(value);
        return true;
      },
    });
    this.classList = {
      _set() {
        return new Set((el.attrs.class || '').split(/\s+/).filter(Boolean));
      },
      _save(set) {
        if (set.size) el.attrs.class = [...set].join(' ');
        else delete el.attrs.class;
      },
      contains(cls) { return this._set().has(cls); },
      add(...items) {
        const s = this._set();
        for (const item of items) if (item) s.add(item);
        this._save(s);
      },
      remove(...items) {
        const s = this._set();
        for (const item of items) s.delete(item);
        this._save(s);
      },
      toggle(cls, force) {
        const s = this._set();
        const next = force === undefined ? !s.has(cls) : Boolean(force);
        if (next) s.add(cls); else s.delete(cls);
        this._save(s);
        return next;
      },
    };
  }

  get className() { return this.attrs.class || ''; }
  set className(val) {
    if (val) this.attrs.class = String(val);
    else delete this.attrs.class;
  }

  get hidden() { return Object.prototype.hasOwnProperty.call(this.attrs, 'hidden'); }
  set hidden(val) {
    if (val) this.attrs.hidden = '';
    else delete this.attrs.hidden;
  }

  getAttribute(name) {
    return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
  }

  setAttribute(name, val) {
    this.attrs[name] = String(val);
  }

  cloneNode(deep) {
    const clone = new MockElement(this.tagName, this.attrs);
    if (deep) clone.textContent = this.textContent;
    return clone;
  }

  remove() {
    if (!this.parentNode) return;
    this.parentNode.children = this.parentNode.children.filter(child => child !== this);
    this.parentNode = null;
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  replaceChildren(...nodes) {
    this.children = [];
    this._text = '';
    for (const node of nodes) {
      if (typeof node === 'string') this._text += node;
      else if (node) this.appendChild(node);
    }
  }

  get textContent() {
    if (!this.children.length) return this._text;
    return this._text + this.children.map((c) => c.textContent).join('');
  }

  set textContent(val) {
    this.children = [];
    this._text = String(val ?? '');
  }

  get firstElementChild() { return this.children[0] || null; }

  get innerHTML() {
    const serialize = (node) => {
      if (!(node instanceof MockElement)) return escapeHtml(node._text);
      const tag = node.tagName.toLowerCase();
      const attrEntries = Object.entries(node.attrs).map(([k, v]) => (
        v === '' && k === 'hidden' ? 'hidden' : `${k}="${escapeHtml(v)}"`
      ));
      const stParts = [];
      if (node.style.transform) stParts.push(`transform:${node.style.transform}`);
      if (node.style.opacity !== undefined) stParts.push(`opacity:${node.style.opacity}`);
      if (node.style.fontSize) stParts.push(`font-size:${node.style.fontSize}`);
      if (stParts.length && !Object.prototype.hasOwnProperty.call(node.attrs, 'style')) {
        attrEntries.push(`style="${escapeHtml(stParts.join(';'))}"`);
      }
      const open = `<${tag}${attrEntries.length ? ' ' + attrEntries.join(' ') : ''}>`;
      if (tag === 'img') return open;
      const body = node.children.length
        ? node.children.map(serialize).join('')
        : escapeHtml(node._text);
      return `${open}${body}</${tag}>`;
    };
    return this.children.map(serialize).join('') || escapeHtml(this._text);
  }

  set innerHTML(html) {
    this.children = [];
    this._text = '';
    const stack = [this];
    const tokenRe = /<(\/?)([a-zA-Z0-9-]+)([^>]*)>|([^<]+)/g;
    const voidTags = new Set(['img', 'br', 'hr', 'input', 'meta', 'link']);
    let m;
    while ((m = tokenRe.exec(String(html || '')))) {
      if (m[4]) {
        const text = unescapeHtml(m[4]);
        stack[stack.length - 1].appendChild(new MockText(text));
        continue;
      }
      const closing = m[1] === '/';
      const tag = m[2].toLowerCase();
      if (closing) {
        if (stack.length > 1) stack.pop();
        continue;
      }
      const el = new MockElement(tag, parseAttrs(m[3]));
      if (el.attrs.style) {
        for (const decl of el.attrs.style.split(';')) {
          const [k, v] = decl.split(':').map((x) => x && x.trim());
          if (k === 'transform') el.style.transform = v;
          if (k === 'opacity') el.style.opacity = v;
          if (k === 'font-size') el.style.fontSize = v;
        }
      }
      stack[stack.length - 1].appendChild(el);
      if (!voidTags.has(tag) && !m[3].trim().endsWith('/')) {
        stack.push(el);
      }
    }
  }

  addEventListener() {}
  removeEventListener() {}

  matchesSimple(part) {
    if (part === '*') return true;
    const isMatch = /^:is\((.+)\)$/.exec(part);
    if (isMatch) {
      return isMatch[1].split(',').some((sub) => this.matchesSimple(sub.trim()));
    }
    const tokens = part.match(/(\.[a-zA-Z0-9_-]+|^[a-zA-Z0-9_-]+)/g) || [];
    if (!tokens.length) return false;
    for (const tok of tokens) {
      if (tok.startsWith('.')) {
        if (!this.classList.contains(tok.slice(1))) return false;
      } else if (this.tagName.toLowerCase() !== tok.toLowerCase()) {
        return false;
      }
    }
    return true;
  }

  matchesChain(chain) {
    const tokens = chain.replace(/\s*>\s*/g, ' > ').trim().split(/\s+/);
    let cur = this;
    if (!cur.matchesSimple(tokens[tokens.length - 1])) return false;
    for (let i = tokens.length - 2; i >= 0; i--) {
      if (tokens[i] === '>') {
        i -= 1;
        cur = cur.parentNode;
        if (!cur || !cur.matchesSimple(tokens[i])) return false;
      } else {
        cur = cur.parentNode;
        while (cur && !cur.matchesSimple(tokens[i])) cur = cur.parentNode;
        if (!cur) return false;
      }
    }
    return true;
  }

  matches(selector) {
    return splitTopSelectors(selector).some((s) => this.matchesChain(s));
  }

  querySelectorAll(selector) {
    const selectors = splitTopSelectors(selector);
    const results = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (!(child instanceof MockElement)) continue;
        if (selectors.some((sel) => child.matchesChain(sel))) results.push(child);
        walk(child);
      }
    };
    walk(this);
    return results;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  animate(frames, options) {
    let settled = false;
    let resolveFinished;
    const finished = new Promise((resolve) => { resolveFinished = resolve; });
    const anim = {
      el: this,
      frames,
      options,
      cancelled: false,
      finishedDone: false,
      onfinish: null,
      finished,
      cancel() {
        if (this.cancelled) return;
        this.cancelled = true;
        if (!settled) {
          settled = true;
          resolveFinished();
        }
      },
      finish() {
        if (this.cancelled || this.finishedDone) return;
        this.finishedDone = true;
        const last = Array.isArray(frames) ? frames[frames.length - 1] : null;
        if (last?.transform) this.el.style.transform = last.transform;
        if (last?.opacity !== undefined) this.el.style.opacity = last.opacity;
        if (!settled) {
          settled = true;
          resolveFinished();
        }
        if (typeof this.onfinish === 'function') this.onfinish();
      },
    };
    this.animations.push(anim);
    return anim;
  }
}

class MockText {
  constructor(text) {
    this._text = text;
    this.parentNode = null;
  }
  get textContent() { return this._text; }
}

function createHarness({ live = false, reduced = false, manualImages = false, clock = Date } = {}) {
  const canvas = new MockElement('div', { id: 'canvas', 'data-scene': 'double-elimination-waiting' });
  const viewport = new MockElement('div', { id: 'sceneViewport' });
  const countdown = new MockElement('div', { id: 'countdownLayer' });
  const shutter = new MockElement('div', { id: 'shutterMount' });
  const body = new MockElement('body');
  const documentElement = new MockElement('html');

  const elements = {
    canvas,
    sceneViewport: viewport,
    countdownLayer: countdown,
    shutterMount: shutter,
  };

  let stateHandler = null;
  const imageRequests = [];
  const pendingImages = [];

  class MockImage {
    constructor() {
      this._src = '';
      this.complete = false;
      this.onload = null;
      this.onerror = null;
    }
    get src() { return this._src; }
    set src(val) {
      this._src = String(val);
      imageRequests.push(this._src);
      if (manualImages) {
        pendingImages.push(this);
      } else {
        this.complete = true;
      }
    }
    decode() {
      if (manualImages) return new Promise((resolve) => { this._resolveDecode = resolve; });
      return Promise.resolve();
    }
    triggerLoad() {
      this.complete = true;
      if (typeof this.onload === 'function') this.onload();
      if (typeof this._resolveDecode === 'function') this._resolveDecode();
    }
  }

  class MockEventSource {
    constructor() {}
    addEventListener(type, fn) {
      if (type === 'state') stateHandler = fn;
    }
  }

  const search = live ? '?obs=1' : `?scene=double-elimination-waiting${reduced ? '&reduced=1' : ''}`;
  const listeners = new Map();
  const doc = {
    documentElement,
    body,
    getElementById: (id) => elements[id] || null,
    fonts: {
      load: () => Promise.resolve(),
      addEventListener() {},
    },
  };
  const context = {
    ArcaeaScoreRules: ScoreRules,
    ArcaeaComponents: Components,
    StudioMedia: { sync() {}, effect() {}, beginCue() {}, previewSongId() { return null; } },
    StudioCapture: { apertures() { return ''; }, windows() { return []; } },
    StandbyScene: { enter() {}, render() { return ''; }, sync() {}, stop() {} },
    StandingsBoard: { isRevealActive() { return false; }, stop() {} },
    QualifierWaiting: { stop() {} },
    BracketMap: { stop() {}, fit() {}, render() { return ''; }, play() {} },
    location: { search, origin: 'http://localhost' },
    matchMedia: () => ({ matches: false }),
    innerWidth: 1920,
    innerHeight: 1080,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener() {},
    document: doc,
    URLSearchParams,
    EventSource: MockEventSource,
    Image: MockImage,
    setTimeout,
    clearTimeout,
    Promise,
    Number,
    String,
    Array,
    Set,
    Math,
    Date: clock,
    getComputedStyle: (el) => ({
      transform: el?.style?.transform || 'none',
      opacity: el?.style?.opacity ?? '1',
      paddingLeft: '0',
      paddingRight: '0',
      fontSize: '48px',
    }),
  };
  context.window = context;

  vm.runInNewContext(MOTION_CODE, context);
  vm.runInNewContext(readFileSync(new URL('../public/js/match-level.js', import.meta.url), 'utf8'), context);
  vm.runInNewContext(OVERLAY_CODE, context);

  return {
    viewport,
    countdown,
    canvas,
    media: context.StudioMedia,
    imageRequests,
    pendingImages,
    emit(st) {
      stateHandler({ data: JSON.stringify(st) });
    },
    flushMicrotasks: () => new Promise((resolve) => setTimeout(resolve, 0)),
  };
}

function makeMatchState({ slot = 0, hostRevealed = false, isGrandFinal = false, p1Scores = [], p2Scores = [], players } = {}) {
  let state = createRehearsalDemoState();
  state.scene = 'double-elimination-waiting';
  state.tournament.currentSongSlot = slot;
  const targetId = isGrandFinal ? 'GF' : 'W-R1-M1';
  state.tournament.currentMatchId = targetId;
  const m = state.tournament.matches.find((item) => item.id === targetId);
  m.isGrandFinal = isGrandFinal;
  if (players !== undefined) m.players = players;
  const picks = state.library.slice(0, 3).map((s) => s.id);
  m.songs = picks;
  m.songSelection.drawnPool = state.library.slice(0, 8).map((s) => s.id);
  m.songSelection.hostRevealed = hostRevealed;
  m.scores = [p1Scores, p2Scores];
  return state;
}

test('shutter prepares server-timed video under cover but defers ordinary entry cues', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  for (const video of [false,true]) {
    const h = createHarness({live:true});
    const state = buildPublicState(makeMatchState());
    state.broadcast.transition = 'shutter';
    h.emit(state);
    const calls = [];
    h.media.sync = (_snapshot, scene, _reduced, opening) => calls.push([scene,opening]);
    state.scene = 'intermission';
    if (video) state.broadcast.mediaCue = {scene:state.scene,startedAt:Date.now()+670,duration:10};
    state.revision++;
    h.emit(state);
    t.mock.timers.tick(600);
    assert.equal(calls.length,video ? 1 : 0);
    state.revision++;
    h.emit(state);
    assert.equal(calls.length,video ? 2 : 0);
    t.mock.timers.tick(320);
    assert.deepEqual(calls.at(-1),['intermission','shutter_open']);
    t.mock.timers.tick(700);
  }
});

test('Track 1 (slot=0) shows top banner, active track 1, no scores, and source labels', () => {
  const h = createHarness();
  const state = makeMatchState({
    slot: 0,
    hostRevealed: true,
    p1Scores: [9994834, 9980000, 9950000],
    p2Scores: [9964850, 9970000, 9940000],
  });
  const pub = buildPublicState(state);
  h.emit(pub);

  const root = h.viewport.querySelector('.de-lobby');
  assert.ok(root, 'renders .de-lobby root');
  assert.equal(root.classList.contains('is-scored'), false);
  assert.equal(root.dataset.slot, '0');

  const html = h.viewport.innerHTML;
  assert.doesNotMatch(html, /Total Score/);
  assert.doesNotMatch(html, /00'000'000/);
  assert.doesNotMatch(html, /09'994'834/);
  assert.doesNotMatch(html, /Match lobby/);
  assert.match(html, /Track <b>1 \/ 3<\/b>/);
  assert.match(html, /Pick · #\d+/);
  assert.match(html, />Host</);

  const scoreBoxes = h.viewport.querySelectorAll('.de-score');
  assert.equal(scoreBoxes.length, 2);
  for (const box of scoreBoxes) {
    assert.equal(box.getAttribute('aria-hidden'), 'true');
  }

  const rows = h.viewport.querySelectorAll('.de-row');
  assert.equal(rows.length, 3);
  assert.equal(rows[0].classList.contains('is-active'), true);
  assert.equal(rows[1].classList.contains('is-active'), false);
  assert.equal(rows[2].classList.contains('is-active'), false);
  assert.equal(h.viewport.querySelector('.de-row-highlight').style.transform, 'translate3d(0,0px,0)');

  // Left showcase matches Track 1 song
  assert.equal(
    h.viewport.querySelector('.de-stage-title').textContent,
    pub.library.find((s) => s.id === pub.tournament.matches[0].songs[0]).title
  );
});

test('Track 2 (slot=1) displays Track 1 cumulative totals only and never swaps P1/P2 by leader', () => {
  const h = createHarness();
  const state = makeMatchState({
    slot: 1,
    hostRevealed: true,
    p1Scores: [9964850, 9999000, 9999000],
    p2Scores: [9994834, 9800000, 9800000],
  });
  const pub = buildPublicState(state);
  h.emit(pub);

  const root = h.viewport.querySelector('.de-lobby');
  assert.equal(root.classList.contains('is-scored'), true);
  const vals = h.viewport.querySelectorAll('.de-score-val').map((el) => el.textContent);
  // Only Track 1 scores are displayed even though Track 2 & 3 scores exist in state
  assert.deepEqual(vals, ["09'964'850", "09'994'834"]);

  const p1Badge = h.viewport.querySelector('.de-badge.side-0 span').textContent;
  const p2Badge = h.viewport.querySelector('.de-badge.side-1 span').textContent;
  const m = pub.tournament.matches[0];
  const p1 = pub.qualifier.players.find((p) => p.id === m.players[0]);
  const p2 = pub.qualifier.players.find((p) => p.id === m.players[1]);
  assert.equal(p1Badge, '#' + p1.checkInNo);
  assert.equal(p2Badge, '#' + p2.checkInNo);

  const rows = h.viewport.querySelectorAll('.de-row');
  assert.equal(rows[1].classList.contains('is-active'), true);
  assert.equal(h.viewport.querySelector('.de-row-highlight').style.transform, 'translate3d(0,168px,0)');
});

test('Track 3 locked Secret Track leaks zero metadata and keeps Track 1+2 totals', () => {
  const h = createHarness();
  const state = makeMatchState({
    slot: 2,
    hostRevealed: false,
    p1Scores: [9990000, 9995925, 10000000],
    p2Scores: [9960000, 9964890, 9900000],
  });
  // Intentionally verify even un-sanitized raw Track 3 id does not leak through songAt()!
  const hiddenSong = state.library.find((s) => s.id === state.tournament.matches[0].songs[2]);
  assert.ok(hiddenSong);
  // Rename hidden song to unmistakable sentinel tokens to verify zero leakage in DOM or Image URLs
  hiddenSong.title = 'TOP_SECRET_TRACK_XYZ';
  hiddenSong.artist = 'SECRET_COMPOSER_ABC';
  hiddenSong.art = '/assets/secret-leak-check.png';
  hiddenSong.bpm = '999';
  hiddenSong.totalNotes = 4321;

  h.emit(state);

  const html = h.viewport.innerHTML;
  assert.doesNotMatch(html, /TOP_SECRET_TRACK_XYZ/);
  assert.doesNotMatch(html, /SECRET_COMPOSER_ABC/);
  assert.doesNotMatch(html, /secret-leak-check\.png/);
  assert.doesNotMatch(html, /999/);
  assert.doesNotMatch(html, /4321/);
  assert.equal(h.imageRequests.includes('/assets/secret-leak-check.png'), false);

  assert.equal(h.viewport.querySelector('.de-stage-title').textContent, 'Secret Track');
  assert.ok(h.viewport.querySelector('.de-jacket-locked img').getAttribute('src').includes('song_cell_lock.png'));
  assert.equal(h.viewport.querySelector('.de-stage-spec'), null);

  const rows = h.viewport.querySelectorAll('.de-row');
  assert.equal(rows[2].classList.contains('is-active'), true);
  assert.equal(rows[2].querySelector('.de-row-title').textContent, 'Secret Track');
  assert.equal(rows[2].querySelector('.de-row-source').textContent, 'Host');
  assert.equal(rows[2].querySelector('.de-row-level').innerHTML, '');
  assert.ok(rows[2].querySelector('.de-row-lock img').getAttribute('src').includes('song_cell_lock.png'));

  const vals = h.viewport.querySelectorAll('.de-score-val').map((el) => el.textContent);
  assert.deepEqual(vals, ["19'985'925", "19'924'890"]);
});

test('Track 3 reveal updates left showcase and Row 3 synchronously', async () => {
  const h = createHarness();
  const state = makeMatchState({
    slot: 2,
    hostRevealed: false,
    p1Scores: [9990000, 9995925],
    p2Scores: [9960000, 9964890],
  });
  h.emit(buildPublicState(state));

  assert.equal(h.viewport.querySelector('.de-stage-title').textContent, 'Secret Track');
  state.tournament.matches[0].songSelection.hostRevealed = true;
  const pubRevealed = buildPublicState(state);
  const expectedSong = pubRevealed.library.find((s) => s.id === pubRevealed.tournament.matches[0].songs[2]);
  h.emit(pubRevealed);

  // Row 3 updates immediately, left showcase fades out then swaps
  const rows = h.viewport.querySelectorAll('.de-row');
  assert.equal(rows[2].querySelector('.de-row-title').textContent, expectedSong.title);
  assert.match(rows[2].querySelector('.de-row-level').innerHTML, /match-level/);

  const content = h.viewport.querySelector('.de-stage-content');
  content.animations.at(-1).finish();
  await h.flushMicrotasks();
  assert.equal(h.viewport.querySelector('.de-stage-title').textContent, expectedSong.title);
  assert.deepEqual(
    h.viewport.querySelectorAll('.de-score-val').map((el) => el.textContent),
    ["19'985'925", "19'924'890"]
  );
});

test('Real zero score is displayed on slot 1, missing one side hides both, rewind clears future scores', () => {
  const h = createHarness();
  const stateZero = makeMatchState({
    slot: 1,
    hostRevealed: true,
    p1Scores: [0, 9950000],
    p2Scores: [9950000, 9960000],
  });
  h.emit(buildPublicState(stateZero));
  assert.deepEqual(
    h.viewport.querySelectorAll('.de-score-val').map((el) => el.textContent),
    ["00'000'000", "09'950'000"]
  );
  assert.equal(h.viewport.querySelector('.de-lobby').classList.contains('is-scored'), true);

  // One player missing score -> hide both sides
  const stateMissing = makeMatchState({
    slot: 1,
    hostRevealed: true,
    p1Scores: [9950000],
    p2Scores: [],
  });
  h.emit(buildPublicState(stateMissing));
  assert.equal(h.viewport.querySelector('.de-lobby').classList.contains('is-scored'), false);
  for (const box of h.viewport.querySelectorAll('.de-score')) {
    assert.equal(box.getAttribute('aria-hidden'), 'true');
  }
  assert.deepEqual(h.viewport.querySelectorAll('.de-score-val').map((el) => el.textContent), ['', '']);

  // Track 2 -> Track 1 rewind -> Track 0 rewind drops scores cleanly
  const rewind = makeMatchState({
    slot: 2,
    hostRevealed: true,
    p1Scores: [9950000, 9960000, 9970000],
    p2Scores: [9900000, 9910000, 9920000],
  });
  h.emit(buildPublicState(rewind));
  assert.deepEqual(h.viewport.querySelectorAll('.de-score-val').map((el) => el.textContent), ["19'910'000", "19'810'000"]);

  rewind.tournament.currentSongSlot = 1;
  h.emit(buildPublicState(rewind));
  assert.deepEqual(h.viewport.querySelectorAll('.de-score-val').map((el) => el.textContent), ["09'950'000", "09'900'000"]);

  rewind.tournament.currentSongSlot = 0;
  h.emit(buildPublicState(rewind));
  assert.equal(h.viewport.querySelector('.de-lobby').classList.contains('is-scored'), false);
  assert.deepEqual(h.viewport.querySelectorAll('.de-score-val').map((el) => el.textContent), ['', '']);
});

test('Grand Final labels use Audience 1 / Audience 2 / Host; missing player & pending tracks & missing specs & XSS work cleanly', async () => {
  const h = createHarness();
  const state = makeMatchState({
    slot: 0,
    hostRevealed: false,
    isGrandFinal: true,
    players: [null, null],
  });
  const m = state.tournament.matches.find((item) => item.id === 'GF');
  m.songs = [null, null, null];
  const pub = buildPublicState(state);
  h.emit(pub);

  const html = h.viewport.innerHTML;
  assert.equal(h.viewport.querySelector('.de-stage-title').textContent, 'Pending');
  assert.ok(h.viewport.querySelector('.de-jacket-pending'), 'Track 1 pending uses ? box, not lock');
  assert.equal(h.viewport.querySelector('.de-jacket-locked'), null);
  assert.deepEqual(
    h.viewport.querySelectorAll('.de-row-source').map((el) => el.textContent),
    ['Audience 1', 'Audience 2', 'Host']
  );
  assert.deepEqual(h.viewport.querySelectorAll('.de-player-name').map((el) => el.textContent), ['TBD', 'TBD']);
  assert.deepEqual(h.viewport.querySelectorAll('.de-badge span').map((el) => el.textContent), ['—', '—']);
  assert.equal(h.viewport.querySelectorAll('.de-player-ptt').length, 0);
  assert.doesNotMatch(html, /Pick ·/);

  // Test missing BPM/NOTES and XSS escaping
  const custom = createRehearsalDemoState();
  custom.scene = 'double-elimination-waiting';
  custom.tournament.currentMatchId = 'W-R1-M1';
  custom.tournament.currentSongSlot = 0;
  custom.qualifier.players[0].name = '<script>alert(1)</script>';
  custom.library[0].title = 'Bad <Title> & "Quotes"';
  custom.library[0].artist = '';
  custom.library[0].bpm = '';
  custom.library[0].totalNotes = 0;
  const cm = custom.tournament.matches[0];
  cm.songs = [custom.library[0].id, custom.library[1].id, null];
  h.emit(custom);

  assert.doesNotMatch(h.viewport.innerHTML, /<script>/);
  assert.equal(h.viewport.querySelector('.de-stage-artist'), null);
  assert.equal(h.viewport.querySelector('.de-stage-spec'), null);

  // Only NOTES present, BPM omitted
  custom.library[0].totalNotes = 1450;
  h.emit(custom);
  h.viewport.querySelector('.de-stage-content').animations.at(-1).finish();
  await h.flushMicrotasks();
  assert.equal(h.viewport.querySelectorAll('.de-stage-spec span').length, 1);
  assert.doesNotMatch(h.viewport.querySelector('.de-stage-spec').textContent, /BPM/);
  assert.match(h.viewport.querySelector('.de-stage-spec').textContent, /1450 NOTES/);
});

test('Ordinary SSE updates preserve .de-lobby DOM without replaying animations; rapid slot switches cancel stale callbacks; reduced=1 snaps immediately', async () => {
  const h = createHarness({ manualImages: true });
  const s0 = makeMatchState({
    slot: 1,
    hostRevealed: true,
    p1Scores: [9950000, 0],
    p2Scores: [9940000, 0],
  });
  h.emit(buildPublicState(s0));

  const rootBefore = h.viewport.querySelector('.de-lobby');
  const highlight = h.viewport.querySelector('.de-row-highlight');
  const content = h.viewport.querySelector('.de-stage-content');
  const scoreBox = h.viewport.querySelector('.de-score.side-0');

  // Ordinary SSE score update while staying on slot 1 -> updates digits in-place with zero animations
  const s0Edit = makeMatchState({
    slot: 1,
    hostRevealed: true,
    p1Scores: [9951234, 0],
    p2Scores: [9940000, 0],
  });
  h.emit(buildPublicState(s0Edit));
  assert.equal(h.viewport.querySelector('.de-lobby'), rootBefore);
  assert.equal(h.viewport.querySelector('.de-score.side-0 .de-score-val').textContent, "09'951'234");
  assert.equal(highlight.animations.length, 0);
  assert.equal(content.animations.length, 0);
  assert.equal(scoreBox.animations.length, 0);

  // Rapid switch 1 -> 2 -> 0 before slot 2's image loads
  const s2 = makeMatchState({ slot: 2, hostRevealed: true, p1Scores: [9951234, 9960000], p2Scores: [9940000, 9950000] });
  const pub2 = buildPublicState(s2);
  h.emit(pub2);
  const hlAnim1 = highlight.animations[0];
  const fadeOut1 = content.animations[0];
  const song2Img = h.pendingImages.at(-1);

  // Immediately switch back to slot 0 before song2Img finishes loading
  const sBack0 = makeMatchState({ slot: 0, hostRevealed: true });
  const pub0 = buildPublicState(sBack0);
  h.emit(pub0);
  assert.equal(hlAnim1.cancelled, true, 'first highlight glide cancelled on rapid switch');
  assert.equal(fadeOut1.cancelled, true, 'first fadeOut cancelled on rapid switch');

  // Resolve slot 2's stale image AFTER slot 0 took over, then finish slot 0
  song2Img.triggerLoad();
  fadeOut1.finish();
  await h.flushMicrotasks();

  const song0Img = h.pendingImages.at(-1);
  song0Img.triggerLoad();
  content.animations.at(-1).finish();
  await h.flushMicrotasks();

  assert.equal(
    h.viewport.querySelector('.de-stage-title').textContent,
    pub0.library.find((s) => s.id === pub0.tournament.matches[0].songs[0]).title,
    'stale Track 3 image never overwrites active Track 1 stage'
  );

  // Reduced motion snaps highlight and stage immediately with zero .animate() calls
  const hr = createHarness({ reduced: true });
  hr.emit(buildPublicState(makeMatchState({ slot: 0, hostRevealed: true })));
  const r2 = buildPublicState(makeMatchState({ slot: 2, hostRevealed: true, p1Scores: [9950000, 9960000], p2Scores: [9940000, 9950000] }));
  hr.emit(r2);
  assert.equal(hr.viewport.querySelector('.de-row-highlight').animations.length, 0);
  assert.equal(hr.viewport.querySelector('.de-row-highlight').style.transform, 'translate3d(0,336px,0)');
  assert.equal(
    hr.viewport.querySelector('.de-stage-title').textContent,
    r2.library.find((s) => s.id === r2.tournament.matches[0].songs[2]).title
  );
});

test('Relocking a host track removes the displayed jacket immediately, even during a slot change', async () => {
  for (const next of [2, 0]) {
    const h = createHarness({ manualImages: true });
    h.emit(buildPublicState(makeMatchState({ slot: 2, hostRevealed: true })));
    const stage = h.viewport.querySelector('.de-stage-content');
    const cover = stage.querySelector('.de-jacket-img').getAttribute('src');
    if (next === 0) h.emit(buildPublicState(makeMatchState({ slot: 0, hostRevealed: true })));
    h.emit(buildPublicState(makeMatchState({ slot: next, hostRevealed: false })));
    assert.ok(!stage.innerHTML.includes(cover));
    if (next === 2) assert.equal(stage.querySelector('.de-stage-title').textContent, 'Secret Track');
    for (const image of h.pendingImages) image.triggerLoad();
    await h.flushMicrotasks();
    assert.ok(!stage.innerHTML.includes(cover));
  }
});

test('Host reveal seeks to server time, even with delayed SSE and a pending jacket', async () => {
  const start = 100000;
  function receive(age, transportLag = 0) {
    let local = 5000;
    const h = createHarness({ manualImages: true, clock: { now: () => local } });
    const state = makeMatchState({ slot: 2 });
    h.emit({ ...buildPublicState(state), serverNow: start });
    local += age;
    Object.assign(state.tournament.matches[0].songSelection, { hostRevealed: true, revealedAt: start });
    const pub = buildPublicState(state);
    h.emit({ ...pub, serverNow: start + age - transportLag });
    const stage = h.viewport.querySelector('.de-stage-content');
    const title = pub.library.find(s => s.id === pub.tournament.matches[0].songs[2]).title;
    return { stage, title, advance: ms => { local += ms; }, flush: h.flushMicrotasks };
  }

  const early = receive(60);
  const out = early.stage.animations[0];
  assert.equal(out.options.delay, -60);
  early.advance(115);
  out.finish();
  await early.flush();
  assert.equal(early.stage.querySelector('.de-stage-title').textContent, early.title);
  assert.equal(early.stage.animations[1].options.delay, -25);

  const mid = receive(270, 200);
  assert.equal(mid.stage.querySelector('.de-stage-title').textContent, mid.title);
  assert.equal(mid.stage.animations.length, 1);
  assert.equal(mid.stage.animations[0].options.delay, -120);

  const late = receive(500, 500);
  assert.equal(late.stage.querySelector('.de-stage-title').textContent, late.title);
  assert.equal(late.stage.animations.length, 0);
});

test('match countdown requires gameplay, never takes a scene and cannot restart mid-beat', () => {
  for (const prefix of ['qualifier', 'double-elimination']) {
    const ready = makeMatchState();
    ready.scene = prefix + '-waiting';
    const trigger = {type:'trigger-countdown'};
    assert.throws(() => applyAction(ready, trigger), /Switch to gameplay/);
    const scene = prefix + '-match';
    const live = applyAction({...ready, scene}, trigger, {now:10000});
    assert.equal(live.scene, scene);
    assert.equal(live.broadcast.countdown.durationMs, 4500);
    assert.throws(() => applyAction(live, trigger, {now:14499}), /already running/);
    assert.equal(applyAction(live, trigger, {now:14500}).broadcast.countdown.startedAt, 14500);
    assert.equal(applyAction(live, {type:'clear-countdown'}).broadcast.countdown.active, false);
    assert.equal(applyAction(live, {type:'set-scene', scene:'start'}).broadcast.countdown.active, false);
  }
});

test('match countdown rejoins the current beat, preserves the sweep and clears on time', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let local = 10000;
  const h = createHarness({live:true, clock:{now:()=>local}});
  const state = buildPublicState(makeMatchState());
  state.scene = 'double-elimination-match';
  state.broadcast.countdown = {active:true, startedAt:state.serverNow - 1600, durationMs:4500, label:'MATCH STARTING'};
  h.emit(state);
  const stage = h.countdown.firstElementChild;
  const value = () => h.countdown.querySelector('strong')?.textContent;
  assert.equal(value(), '2');
  const face = stage.querySelector('strong');
  state.revision++;
  h.emit(state);
  assert.equal(stage.querySelector('strong'), face);
  for (const [ms, expected] of [[700,'1'], [1000,'START'], [1200,undefined]]) {
    local += ms;
    t.mock.timers.tick(ms);
    assert.equal(value(), expected);
    if (expected) assert.equal(h.countdown.firstElementChild,stage);
  }
  state.serverNow += 2900;
  state.broadcast.countdown.startedAt = state.serverNow;
  state.revision++;
  h.emit(state);
  assert.equal(h.countdown.firstElementChild.dataset.step, 'intro');
  assert.equal(value(), undefined);
  local += 300;
  t.mock.timers.tick(300);
  assert.equal(h.countdown.firstElementChild.dataset.step, '0');
  assert.equal(value(), '3');
  state.broadcast.countdown.active = false;
  state.revision++;
  h.emit(state);
  assert.equal(h.countdown.firstElementChild,null);
});
