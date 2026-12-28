import { createHash } from 'node:crypto';

const layouts = {
  qualifier: { count: 3, modes: ['single'] },
  bracket: { count: 2, modes: ['single'] },
};

function sourceName(value) {
  if (typeof value !== 'string' || value.length > 80 || /[\u0000-\u001f]/.test(value)) {
    throw new Error('Use an OBS source name of up to 80 characters.');
  }
  return value.trim();
}

function parseSlots(scope, slots) {
  if (!Array.isArray(slots) || slots.length !== layouts[scope].count) {
    throw new Error('Unexpected number of OBS sources.');
  }
  return slots.map((slot) => ({ capture: sourceName(slot?.capture) }));
}

// Older events may have handcams or a four-slot qualifier grid.
export function migrateCapture(state) {
  const modes = state.broadcast.captureMode;
  for (const [scope, layout] of Object.entries(layouts)) {
    if (modes?.[scope] === 'dual' || (scope === 'qualifier' && modes?.qualifier === 'wide')) {
      state.broadcast = { ...state.broadcast, captureMode: { ...state.broadcast.captureMode, [scope]: layout.modes[0] } };
    }
    const entry = state.captureSources?.[scope];
    const oldGrid = scope === 'qualifier' && entry?.slots?.length === 4;
    if (Array.isArray(entry?.slots) && (oldGrid || entry.slots.some(slot => slot?.handcam !== undefined))) {
      const slots = oldGrid ? entry.slots.slice(0, 3) : entry.slots;
      state.captureSources = { ...state.captureSources, [scope]: { slots: parseSlots(scope, slots) } };
    }
  }
}

export function validateCapture(state) {
  const modes = state.broadcast?.captureMode;
  for (const settings of [modes, state.captureSources]) {
    if (settings !== undefined && (!settings || typeof settings !== 'object' || Array.isArray(settings)
      || Object.keys(settings).some((key) => !Object.hasOwn(layouts, key)))) {
      throw new Error('Invalid OBS source configuration.');
    }
  }
  for (const [scope, layout] of Object.entries(layouts)) {
    if (modes?.[scope] !== undefined && !layout.modes.includes(modes[scope])) {
      throw new Error('Invalid OBS layout.');
    }
    const entry = state.captureSources?.[scope];
    if (entry !== undefined) parseSlots(scope, entry?.slots);
  }
}

// Keep source names and manual checks on the private control state. Only the
// display mode belongs in broadcast, which is shared with the public overlay.
export function captureStatus(state, derived) {
  const qualifier = state.scene.startsWith('qualifier-') ||
    (state.stage === 'qualifier' && !state.scene.startsWith('double-elimination-'));
  const scope = qualifier ? 'qualifier' : 'bracket';
  const layout = layouts[scope];
  const mode = state.broadcast.captureMode?.[scope] ?? layout.modes[0];
  const entry = state.captureSources?.[scope];
  const tie = derived.tie;
  const group = qualifier && tie?.onAir
    ? { groupIndex: tie.id + '-' + tie.index, players: tie.groups[tie.index].map(id => state.qualifier.players.find(p => p.id === id)) }
    : derived.linkPlayGroups[state.qualifier.currentGroupIndex];
  const match = state.tournament.matches.find((item) => item.id === state.tournament.currentMatchId);
  const identity = qualifier ? [derived.activeRound, group?.groupIndex] : match?.id;
  const count = qualifier && group?.players.length === 2 ? 2 : layout.count;
  const slots = Array.from({ length: count }, (_, i) => {
    const player = qualifier ? group?.players[i] :
      state.qualifier.players.find((item) => item.id === match?.players[i]);
    return {
      playerId: player?.id ?? null,
      checkInNo: player?.checkInNo ?? null,
      playerName: player?.name ?? '',
      dq: Boolean(player?.dq),
      capture: entry?.slots?.[i]?.capture ?? '',
    };
  });
  const layoutKey = count === 3 ? 'single-592x444' : scope === 'qualifier' ? 'single-768x576' : 'single-848x636';
  const signature = createHash('sha256')
    .update(JSON.stringify([state.eventId, state.stage, scope, identity, layoutKey, slots]))
    .digest('hex');
  const confirmedAt = entry?.check?.signature === signature ? entry.check.at : null;
  return { scope, mode, slots, signature, confirmedAt };
}

export function invalidateCaptureCheck(state, derive) {
  const sources = state.captureSources;
  if (!sources?.qualifier?.check && !sources?.bracket?.check) return;
  const current = captureStatus(state, derive(state));
  for (const scope of Object.keys(layouts)) {
    if (sources[scope]?.check && (scope !== current.scope || current.confirmedAt == null)) {
      delete sources[scope].check;
    }
  }
}

export function applyCaptureAction(state, type, payload, now, derive) {
  if (!['set-capture-mode', 'save-sources', 'confirm-sources'].includes(type)) return false;
  const { scope, signature, slots } = captureStatus(state, derive(state));
  if (payload.signature !== signature) throw new Error('The OBS layout or players changed. Check the sources again.');
  if (type === 'set-capture-mode') {
    if (!layouts[scope].modes.includes(payload.mode)) throw new Error('Invalid OBS layout.');
    state.broadcast.captureMode ??= {};
    state.broadcast.captureMode[scope] = payload.mode;
    if (state.captureSources?.[scope]) delete state.captureSources[scope].check;
  } else if (type === 'save-sources') {
    if (!Array.isArray(payload.slots) || payload.slots.length !== slots.length) throw new Error('Unexpected number of OBS sources.');
    const inputs = [...payload.slots];
    // Keep the third camera assignment when editing a pair.
    if (inputs.length < layouts[scope].count) inputs.push(state.captureSources?.qualifier?.slots[2] ?? { capture: '' });
    const parsed = parseSlots(scope, inputs);
    state.captureSources ??= {};
    state.captureSources[scope] = { slots: parsed };
  } else {
    const active = slots.filter((slot) => slot.playerId && !slot.dq);
    if (!active.length || active.some((slot) => !slot.capture)) {
      throw new Error('Assign and save an OBS source for every active player first.');
    }
    state.captureSources[scope].check = { at: now, signature };
  }
  return true;
}
