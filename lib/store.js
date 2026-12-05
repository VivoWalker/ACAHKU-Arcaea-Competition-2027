import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ActionError } from './rules.js';
import { applyAction, createState, expireWaits } from './tournament.js';

function loadState(file) {
  if (!file) return createState();
  try {
    const state = JSON.parse(readFileSync(file, 'utf8'));
    if (state?.schema !== 1 || !Number.isSafeInteger(state.revision) || !Array.isArray(state.players) ||
        !Array.isArray(state.library) || !state.qualifier?.rounds?.A || !state.qualifier.rounds.B || !state.waits || !state.live) {
      throw new Error('Invalid tournament state or unsupported schema.');
    }
    return state;
  } catch (error) {
    if (error.code === 'ENOENT') return createState();
    throw new Error(`Unable to load tournament state from ${file}: ${error.message}`, { cause: error });
  }
}

async function writeState(file, state) {
  if (!file) return;
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  const temp = `${file}.${randomUUID()}.tmp`;
  try {
    await writeFile(temp, JSON.stringify(state, null, 2) + '\n', { flag: 'wx', mode: 0o600, flush: true });
    await rename(temp, file);
  } catch (error) {
    await rm(temp, { force: true }).catch(() => {});
    throw error;
  }
}

export function createStore({ file, now = Date.now, random } = {}) {
  let state = loadState(file);
  let tail = Promise.resolve();
  let timer;
  let closed = false;

  function queue(operation) {
    const pending = tail.then(operation);
    tail = pending.catch(() => {});
    return pending;
  }

  function nextDeadline() {
    return Math.min(Infinity, ...Object.values(state.waits));
  }

  function schedule(minDelay = 0) {
    clearTimeout(timer);
    const deadline = nextDeadline();
    if (closed || deadline === Infinity) return;
    timer = setTimeout(() => {
      queue(expire).catch((error) => {
        console.error('Unable to save an expired absence wait:', error.message);
        schedule(1000);
      });
    }, Math.max(minDelay, deadline - now())).unref();
  }

  async function commit(next) {
    next.revision = state.revision + 1;
    await writeState(file, next);
    state = next;
    schedule();
    return state;
  }

  async function expire(current = now()) {
    if (nextDeadline() <= current) {
      const next = structuredClone(state);
      if (expireWaits(next, current)) return commit(next);
    }
    schedule();
    return state;
  }

  schedule();
  return {
    read: () => nextDeadline() <= now() ? queue(expire) : state,
    dispatch: (role, request) => queue(async () => {
      const at = now();
      await expire(at);
      if (request?.revision !== state.revision) throw new ActionError('The event changed. Review the updated form and submit again.', 409);
      const next = structuredClone(state);
      applyAction(next, role, request, { now: at, random });
      return commit(next);
    }),
    close: () => { closed = true; clearTimeout(timer); }
  };
}
