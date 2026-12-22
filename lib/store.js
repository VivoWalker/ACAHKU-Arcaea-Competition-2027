import fs from 'node:fs';
import path from 'node:path';
import { createDefaultArcaeaState, validateArcaeaState } from './arcaea-tournament-schema.js';
import { RetiredSceneError, validateImport } from './recovery.js';

const MAX_BACKUPS = 500;
const BACKUP_NAME = /^state-(\d+)-(\d+)\.json$/;

function backupNames(dataDir) {
  if (!dataDir) return [];
  const dir = path.join(dataDir, 'backups');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((file) => file.isFile() && BACKUP_NAME.test(file.name))
    .map((file) => file.name)
    .sort((a, b) => {
      const [, revisionA, timeA] = BACKUP_NAME.exec(a);
      const [, revisionB, timeB] = BACKUP_NAME.exec(b);
      return Number(revisionB) - Number(revisionA) || Number(timeB) - Number(timeA);
    });
}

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
  const damaged = fs.existsSync(mainFile);
  if (damaged) {
    try {
      return validateImport(JSON.parse(fs.readFileSync(mainFile, 'utf8')));
    } catch (error) {
      // An unsupported snapshot is not corruption. Never silently roll back a live event.
      if (error instanceof RetiredSceneError) throw error;
      fs.copyFileSync(mainFile, path.join(dataDir, `corrupt-${Date.now()}.json`));
    }
  }

  const names = backupNames(dataDir);
  for (const name of names) {
    let recovered;
    try {
      recovered = validateImport(JSON.parse(fs.readFileSync(path.join(dataDir, 'backups', name), 'utf8')));
    } catch {
      continue;
    }
    recovered.refereeLog ??= [];
    recovered.refereeLog.push({ at: Date.now(), action: 'Automatic recovery', context: name,
      reason: damaged ? 'Damaged primary file' : 'Missing primary file' });
    atomicWriteJsonSync(mainFile, recovered);
    return recovered;
  }
  if (damaged || names.length) throw new Error('No valid tournament backup. Preserve the data directory and recover a verified snapshot.');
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

  function listBackups() {
    return backupNames(dataDir).map((id) => {
      const [, revision, at] = BACKUP_NAME.exec(id);
      return { id, revision: Number(revision), at: Number(at) };
    });
  }

  function readBackup(id) {
    if (typeof id !== 'string' || !BACKUP_NAME.test(id) || !backupNames(dataDir).includes(id)) {
      throw new Error('This backup is unavailable. Refresh the list.');
    }
    return JSON.parse(fs.readFileSync(path.join(dataDir, 'backups', id), 'utf8'));
  }

  function persistBackup(snapshot) {
    if (!dataDir) return;
    const mainFile = path.join(dataDir, 'tournament-state.json');
    const dir = path.join(dataDir, 'backups');
    const stamp = String(snapshot.revision).padStart(6, '0');
    const backupFile = path.join(dir, `state-${stamp}-${Date.now()}.json`);
    atomicWriteJsonSync(backupFile, snapshot);
    try {
      atomicWriteJsonSync(mainFile, snapshot);
    } catch (error) {
      fs.rmSync(backupFile, { force: true });
      throw error;
    }
    try {
      for (const name of backupNames(dataDir).slice(MAX_BACKUPS)) fs.unlinkSync(path.join(dir, name));
    } catch (error) {
      console.error('Unable to prune tournament backups:', error.message);
    }
  }

  function getState() {
    return state;
  }

  function mutate(mutatorFn, { checkpoint = false } = {}) {
    const draft = structuredClone(state);
    const result = mutatorFn(draft);
    const nextState = result && typeof result === 'object' ? result : draft;

    nextState.revision = (Number.isInteger(state.revision) ? state.revision : 0) + 1;
    nextState.updatedAt = new Date().toISOString();

    const check = validateArcaeaState(nextState);
    if (!check.valid) {
      throw new Error(`State validation failed: ${check.errors.join('; ')}`);
    }

    // Preserve the exact pre-change state, including a first-use or externally restored event.
    if (dataDir && (checkpoint || state.revision === 0)) {
      const stamp = String(state.revision).padStart(6, '0');
      atomicWriteJsonSync(path.join(dataDir, 'backups', `state-${stamp}-${Date.now()}.json`), state);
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
    listBackups,
    readBackup,
    mutate,
    subscribe,
    dataDir,
  };
}
