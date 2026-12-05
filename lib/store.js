import fs from 'node:fs';
import path from 'node:path';
import { createDefaultArcaeaState, validateArcaeaState } from './arcaea-tournament-schema.js';

const MAX_BACKUPS = 50;

function atomicWriteJsonSync(targetPath, data) {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(dir, `.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
  const text = JSON.stringify(data, null, 2);
  try {
    fs.writeFileSync(tmpPath, text, { encoding: 'utf8', flag: 'wx', mode: 0o600, flush: true });
    fs.renameSync(tmpPath, targetPath);
  } catch (error) {
    try { fs.rmSync(tmpPath, { force: true }); } catch { /* Keep the original error. */ }
    throw error;
  }
}

function loadValidStateFromDisk(dataDir) {
  const mainFile = path.join(dataDir, 'tournament-state.json');
  if (fs.existsSync(mainFile)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(mainFile, 'utf8'));
      const check = validateArcaeaState(parsed);
      if (check.valid) return parsed;
      const corruptCopy = path.join(dataDir, `corrupt-${Date.now()}.json`);
      fs.copyFileSync(mainFile, corruptCopy);
    } catch {
      try {
        fs.copyFileSync(mainFile, path.join(dataDir, `corrupt-${Date.now()}.json`));
      } catch {
        // Ignore backup copy failure
      }
    }
  }

  const backupDir = path.join(dataDir, 'backups');
  if (fs.existsSync(backupDir)) {
    const files = fs.readdirSync(backupDir)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .reverse();
    for (const f of files) {
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(backupDir, f), 'utf8'));
        const check = validateArcaeaState(parsed);
        if (check.valid) return parsed;
      } catch {
        // Try next older backup
      }
    }
  }
  return null;
}

export function createTournamentStore(options = {}) {
  const dataDir = options.dataDir === undefined
    ? path.resolve(process.cwd(), 'data')
    : options.dataDir;

  let state = null;
  if (dataDir) {
    fs.mkdirSync(dataDir, { recursive: true });
    state = loadValidStateFromDisk(dataDir);
  }
  if (!state) {
    state = structuredClone(options.initialState || createDefaultArcaeaState());
  }

  const listeners = new Set();

  function persistBackup(snapshot) {
    if (!dataDir) return;
    const mainFile = path.join(dataDir, 'tournament-state.json');
    atomicWriteJsonSync(mainFile, snapshot);
    try {
      const backupDir = path.join(dataDir, 'backups');
      const stamp = String(snapshot.revision).padStart(6, '0');
      const backupFile = path.join(backupDir, `state-${stamp}-${Date.now()}.json`);
      atomicWriteJsonSync(backupFile, snapshot);

      const existing = fs.readdirSync(backupDir).filter((f) => f.endsWith('.json')).sort();
      for (const f of existing.slice(0, Math.max(0, existing.length - MAX_BACKUPS))) {
        fs.unlinkSync(path.join(backupDir, f));
      }
    } catch (error) {
      console.error('Unable to update tournament backups:', error.message);
    }
  }

  function getState() {
    return state;
  }

  function mutate(mutatorFn) {
    const draft = structuredClone(state);
    const result = mutatorFn(draft);
    const nextState = result && typeof result === 'object' ? result : draft;

    nextState.revision = (Number.isInteger(state.revision) ? state.revision : 0) + 1;
    nextState.updatedAt = new Date().toISOString();

    const check = validateArcaeaState(nextState);
    if (!check.valid) {
      throw new Error(`State validation failed: ${check.errors.join('; ')}`);
    }

    persistBackup(nextState);
    state = nextState;

    for (const listener of listeners) {
      try {
        listener(state);
      } catch {
        // Isolate subscriber errors
      }
    }
    return state;
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    getState,
    mutate,
    subscribe,
    dataDir,
  };
}
