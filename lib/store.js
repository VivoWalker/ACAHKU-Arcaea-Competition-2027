import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { createDefaultArcaeaState, validateArcaeaState } from './arcaea-tournament-schema.js';

const MAX_BACKUPS = 50;
const tmpPathFor = (target) =>
  path.join(path.dirname(target), `.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);

function atomicWriteSync(targetPath, text) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = tmpPathFor(targetPath);
  try {
    fs.writeFileSync(tmp, text, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    fs.renameSync(tmp, targetPath);
  } catch (err) {
    try { fs.rmSync(tmp, { force: true }); } catch {}
    throw err;
  }
}

async function atomicWriteAsync(targetPath, text) {
  await fsp.mkdir(path.dirname(targetPath), { recursive: true });
  const tmp = tmpPathFor(targetPath);
  try {
    await fsp.writeFile(tmp, text, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    await fsp.rename(tmp, targetPath);
  } catch (err) {
    try { await fsp.rm(tmp, { force: true }); } catch {}
    throw err;
  }
}

function tryReadValid(filePath) {
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return validateArcaeaState(parsed).valid ? parsed : null;
  } catch { return null; }
}

function loadValidStateFromDisk(dataDir) {
  const mainFile = path.join(dataDir, 'tournament-state.json');
  if (fs.existsSync(mainFile)) {
    const valid = tryReadValid(mainFile);
    if (valid) return valid;
    try { fs.copyFileSync(mainFile, path.join(dataDir, `corrupt-${Date.now()}.json`)); } catch {}
  }
  const backupDir = path.join(dataDir, 'backups');
  if (!fs.existsSync(backupDir)) return null;
  for (const f of fs.readdirSync(backupDir).filter((x) => x.endsWith('.json')).sort().reverse()) {
    const valid = tryReadValid(path.join(backupDir, f));
    if (valid) return valid;
  }
  return null;
}

export function createTournamentStore(options = {}) {
  const dataDir = options.dataDir === undefined ? path.resolve(process.cwd(), 'data') : options.dataDir;
  let state = null;
  if (dataDir) {
    fs.mkdirSync(dataDir, { recursive: true });
    state = loadValidStateFromDisk(dataDir);
  }
  if (!state) state = structuredClone(options.initialState || createDefaultArcaeaState());

  const listeners = new Set();
  let backupChain = Promise.resolve();
  let closing = false;

  function enqueueBackup(revision, jsonText) {
    if (!dataDir || closing) return;
    const backupDir = path.join(dataDir, 'backups');
    const backupFile = path.join(backupDir, `state-${String(revision).padStart(6, '0')}-${Date.now()}.json`);
    backupChain = backupChain.then(async () => {
      if (closing) return;
      await atomicWriteAsync(backupFile, jsonText);
      const existing = (await fsp.readdir(backupDir)).filter((f) => f.endsWith('.json')).sort();
      for (const f of existing.slice(0, Math.max(0, existing.length - MAX_BACKUPS))) {
        await fsp.unlink(path.join(backupDir, f)).catch(() => {});
      }
    }).catch((err) => { console.error('Unable to update tournament backups:', err.message); });
  }

  return {
    dataDir,
    getState: () => state,
    mutate(mutatorFn) {
      const draft = structuredClone(state);
      const result = mutatorFn(draft);
      const nextState = result && typeof result === 'object' ? result : draft;
      nextState.revision = (Number.isInteger(state.revision) ? state.revision : 0) + 1;
      nextState.updatedAt = new Date().toISOString();
      const check = validateArcaeaState(nextState);
      if (!check.valid) throw new Error(`State validation failed: ${check.errors.join('; ')}`);
      if (dataDir) {
        const jsonText = JSON.stringify(nextState);
        atomicWriteSync(path.join(dataDir, 'tournament-state.json'), jsonText);
        enqueueBackup(nextState.revision, jsonText);
      }
      state = nextState;
      for (const fn of listeners) { try { fn(state); } catch {} }
      return state;
    },
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    async flush() { closing = true; await backupChain; },
  };
}
