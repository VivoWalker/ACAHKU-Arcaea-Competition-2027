import { controlSections, controlView, hostView, scoreSheet } from './staff-views.js';

const labels = { control: 'Main control', host: 'Host', scorekeeper: 'Scorekeeper' };
const role = location.pathname.split('/')[1];
const endpoint = `/api/staff/${role}`;
const storageKey = `arcaea-pair-${role}`;
const selectionCommands = new Set(['host-song', 'draw-candidates', 'ban', 'pick', 'final-candidates', 'audience-picks', 'reveal-host']);
const pair = document.querySelector('#pair');
const disconnect = document.querySelector('#sign-out');
const workspace = document.querySelector('#workspace');
const sections = document.querySelector('#sections');
const status = document.querySelector('#status');

document.querySelector('#role-title').textContent = labels[role];
document.title = `${labels[role]} · ACAHKU Arcaea Competition 2027`;
document.querySelector(`header a[href="/${role}/"]`).setAttribute('aria-current', 'page');

const drafts = new Map();
const openSections = new Map();
let code = sessionStorage.getItem(storageKey) ?? '';
let latest;
let displayed;
let busy = false;
let polling = false;
let tab = Object.hasOwn(controlSections, location.hash.slice(1)) ? location.hash.slice(1) : 'setup';

function show(message, error = false) {
  status.hidden = !message;
  status.textContent = message ?? '';
  status.toggleAttribute('data-error', error);
}

function updateTimers() {
  for (const timer of workspace.querySelectorAll('[data-deadline]')) {
    const seconds = Math.max(0, Math.ceil((Number(timer.dataset.deadline) - Date.now()) / 1000));
    timer.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }
}

function render() {
  const connected = Boolean(latest);
  pair.hidden = connected;
  disconnect.hidden = !connected;
  workspace.hidden = !connected;
  sections.hidden = !connected || role !== 'control';
  if (!connected) {
    workspace.replaceChildren();
    displayed = undefined;
    return;
  }
  if (role === 'control') {
    sections.innerHTML = Object.entries(controlSections).map(([key, label]) =>
      `<a href="#${key}"${key === tab ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  }
  for (const element of workspace.querySelectorAll('[data-open]')) openSections.set(element.dataset.open, element.open);
  workspace.innerHTML = role === 'control' ? controlView(latest, tab) : role === 'host' ? hostView(latest) : scoreSheet(latest.scoring);
  for (const element of workspace.querySelectorAll('[data-open]')) {
    if (openSections.has(element.dataset.open)) element.open = openSections.get(element.dataset.open);
  }
  for (const form of workspace.querySelectorAll('[data-key]')) {
    const draft = drafts.get(form.dataset.key);
    if (!draft) continue;
    for (const [key, value] of Object.entries(draft.fields)) {
      const input = form.elements.namedItem(key);
      if (input && (input.tagName !== 'SELECT' || [...input.options].some((option) => option.value === value))) input.value = value;
    }
    if (draft.judgements && form.querySelector('details')) form.querySelector('details').open = true;
  }
  displayed = latest;
  updateTimers();
}

function updateTab() {
  const selected = location.hash.slice(1);
  tab = Object.hasOwn(controlSections, selected) ? selected : 'setup';
  if (latest && role === 'control') render();
  refresh();
}

function resetPairing() {
  code = '';
  latest = undefined;
  sessionStorage.removeItem(storageKey);
  drafts.clear();
  openSections.clear();
  pair.reset();
  render();
}

async function api(currentCode, command) {
  const headers = { Authorization: `Bearer ${currentCode}` };
  if (command) headers['Content-Type'] = 'application/json';
  const response = await fetch(endpoint, { method: command ? 'POST' : 'GET', headers, cache: 'no-store',
    body: command && JSON.stringify(command), signal: AbortSignal.timeout(6000) });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status });
  return data;
}

function reportError(error) {
  if (error.status === 401) resetPairing();
  show(error.status ? error.message : 'Connection to the tournament server was interrupted. Your draft is still here.', true);
}

async function refresh() {
  if (!code || busy || polling) return;
  polling = true;
  const currentCode = code;
  try {
    const data = await api(currentCode);
    if (code !== currentCode || busy || (latest && latest.revision > data.revision)) return;
    latest = data;
    const editing = workspace.contains(document.activeElement) && document.activeElement.matches('input, select, textarea');
    if (!displayed || (!editing && displayed.revision !== data.revision)) render();
  } catch (error) {
    if (code === currentCode && !busy) reportError(error);
  } finally {
    polling = false;
  }
}

function readCommand(form, submitter) {
  const type = form.dataset.command;
  const payload = Object.fromEntries(new FormData(form, submitter));
  for (const field of ['songIndex', 'side', 'batch']) {
    if (Object.hasOwn(payload, field)) payload[field] = Number(payload[field]);
  }
  if (['qualifier-setup', 'final-candidates', 'audience-picks'].includes(type)) {
    const count = { 'qualifier-setup': 6, 'final-candidates': 8, 'audience-picks': 2 }[type];
    payload.songs = Array.from({ length: count }, (_, index) => {
      const value = payload[`song${index}`];
      delete payload[`song${index}`];
      return value;
    });
  }
  if (type === 'ban' && payload.songId === 'pass') payload.songId = '';
  if (type === 'confirm-qualifier' && payload.order) {
    payload.order = payload.order.trim().split(/[\s,]+/).map((number) =>
      displayed.state.players.find((player) => player.number === Number(number))?.id ?? null);
  }
  if (type === 'score') {
    payload.entry = payload.clear ? null : Object.fromEntries(['displayed', 'pure', 'far', 'shiny']
      .filter((key) => payload[key] !== undefined && payload[key] !== '').map((key) => [key, Number(payload[key])]));
    for (const key of ['displayed', 'pure', 'far', 'shiny', 'clear']) delete payload[key];
  }
  return { type, payload, revision: displayed.revision };
}

function scoreTarget(view, { playerId, songIndex }) {
  const desk = view.scoring;
  const song = desk?.songs[songIndex];
  if (!song || !desk.players.some(({ id }) => id === playerId)) return null;
  return [desk.type, desk.group, desk.batch, desk.matchId, song.id, desk.scores[playerId][songIndex]];
}

function selectionTarget(view) {
  const match = view.match ?? view.state?.bracket?.matches[view.scoring?.matchId];
  if (!match) return null;
  const { id, candidates, bans, picks, hostSong, hostRevealed, audienceMethod } = match;
  return [id, candidates, bans, picks, hostSong, hostRevealed, audienceMethod, view.library ?? view.state.library];
}

function canRetry(command, previous, updated) {
  if (command.type === 'score') {
    const oldScore = scoreTarget(previous, command.payload);
    return oldScore && JSON.stringify(oldScore) === JSON.stringify(scoreTarget(updated, command.payload));
  }
  if (selectionCommands.has(command.type)) {
    const selection = selectionTarget(previous);
    return selection && JSON.stringify(selection) === JSON.stringify(selectionTarget(updated));
  }
  return command.type === 'cue' && JSON.stringify(previous.state.live) === JSON.stringify(updated.state.live);
}

async function postCommand(currentCode, command, previous) {
  try {
    return await api(currentCode, command);
  } catch (error) {
    if (error.status !== 409 || code !== currentCode) throw error;
    const updated = await api(currentCode);
    if (code !== currentCode) return null;
    latest = updated;
    if (!canRetry(command, previous, updated)) throw error;
    return api(currentCode, { ...command, revision: updated.revision });
  }
}

pair.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy) return;
  busy = true;
  const button = event.submitter;
  if (button) button.disabled = true;
  const candidate = new FormData(pair).get('code').trim();
  try {
    latest = await api(candidate);
    code = candidate;
    sessionStorage.setItem(storageKey, code);
    pair.reset();
    show();
    render();
  } catch (error) {
    reportError(error);
    pair.elements.code.focus();
  } finally {
    busy = false;
    if (button) button.disabled = false;
  }
});

function rememberField(event) {
  const input = event.target;
  const form = input.closest('form[data-key]');
  if (!form || !input.name || !input.matches('input, select, textarea')) return;
  const draft = drafts.get(form.dataset.key) ?? { fields: {} };
  draft.fields[input.name] = input.value;
  if (input.closest('details') && form.contains(input.closest('details'))) draft.judgements = true;
  drafts.set(form.dataset.key, draft);
}

workspace.addEventListener('input', rememberField);
workspace.addEventListener('change', rememberField);

workspace.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy || !displayed) return;
  busy = true;
  const { submitter, target: form } = event;
  const currentCode = code;
  try {
    const command = readCommand(form, submitter);
    if (submitter) submitter.disabled = true;
    const data = await postCommand(currentCode, command, displayed);
    if (currentCode !== code || !data) return;
    latest = data;
    drafts.delete(form.dataset.key);
    show(command.type === 'cue' ? 'On air.' : 'Saved.');
    render();
    if (command.type === 'draw-qualifiers') location.hash = '#qualifiers';
  } catch (error) {
    if (currentCode !== code) return;
    reportError(error);
    if (error.status === 409 && latest !== displayed) render();
  } finally {
    busy = false;
    if (submitter) submitter.disabled = false;
  }
});

workspace.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button?.dataset.section) location.hash = button.dataset.section;
  if (button?.hasAttribute('data-export') && latest?.state) {
    const file = new Blob([JSON.stringify(latest.state, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `arcaea-state-${latest.revision}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
});

disconnect.addEventListener('click', () => { resetPairing(); show(); pair.elements.code.focus(); });
window.addEventListener('hashchange', updateTab);
render();
refresh();
setInterval(refresh, 1500);
setInterval(updateTimers, 1000);
