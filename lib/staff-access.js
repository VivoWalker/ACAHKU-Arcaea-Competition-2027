import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, randomInt, createHmac, timingSafeEqual } from 'node:crypto';

const roles = ['control', 'host', 'scorekeeper'];
const allowed = {
  host: new Set(['briefing-action', 'draw-match-pool', 'skip-song-draw', 'skip-reveal-video', 'ban-pick-action']),
  scorekeeper: new Set(['record-qualifier-score', 'record-qualifier-tiebreak-score', 'record-match-score', 'record-match-tiebreak-score']),
};

export function createPairingCodes() {
  return Object.fromEntries(roles.map((role) => [role, randomBytes(12).toString('base64url')]));
}

// The terminal PIN is short enough to type on a tablet. The API cookie is an
// independent high-entropy credential and changes when the role PIN changes.
export function loadStaffAccess(dataDir, env = process.env) {
  fs.mkdirSync(dataDir, { recursive: true });
  function secret(name, generate) {
    const file = path.join(dataDir, name);
    if (!fs.existsSync(file)) fs.writeFileSync(file, generate(), { flag: 'wx', mode: 0o600 });
    return fs.readFileSync(file, 'utf8').trim();
  }
  const key = secret('.session-key', () => randomBytes(32).toString('hex'));
  if (!/^[a-f0-9]{64}$/.test(key)) throw new Error('Invalid staff session key.');
  const pins = {}, codes = {};
  for (const role of roles) {
    const pin = env[role.toUpperCase() + '_PIN'] ?? secret(`.${role}-pin`, () => {
      let value;
      do { value = randomInt(1_000_000).toString().padStart(6, '0'); } while (Object.values(pins).includes(value));
      return value;
    });
    if (!/^\d{6}$/.test(pin) || Object.values(pins).includes(pin)) throw new Error('Use distinct six-digit staff PINs.');
    pins[role] = pin;
    codes[role] = createHmac('sha256', key).update(role + ':' + pin).digest('base64url');
  }
  return { pins, codes };
}

export function codeMatches(codes, role, supplied) {
  if (!roles.includes(role) || typeof supplied !== 'string') return false;
  const expected = Buffer.from(codes[role] || '');
  const input = Buffer.from(supplied);
  return expected.length > 0 && expected.length === input.length && timingSafeEqual(expected, input);
}

export function staffCookie(role, code = '') {
  return `arcaea_${role}=${code}; HttpOnly; SameSite=Strict; Path=/api${code ? '' : '; Max-Age=0'}`;
}

export function isPaired(request, codes, role) {
  const prefix = `arcaea_${role}=`;
  const cookie = (request.headers.cookie || '').split(';').map((value) => value.trim()).find((value) => value.startsWith(prefix));
  return codeMatches(codes, role, cookie?.slice(prefix.length));
}

export function mayAct(state, role, action) {
  if (role === 'control') return true;
  if (role === 'host' && ['vote-open','vote-close','vote-retry','vote-rule','vote-confirm','vote-cancel','vote-manual'].includes(action.type)) {
    const gf = state.tournament.matches.find(m => m.id === 'GF');
    return state.tournament.currentMatchId === 'GF' && !!gf?.called && gf.status !== 'completed';
  }
  if (!allowed[role]?.has(action.type)) return false;
  const actor = action.payload && typeof action.payload === 'object' ? action.payload : action;
  if (role === 'scorekeeper' && action.type.endsWith('-tiebreak-score')) {
    if (actor.confirmed !== undefined) return false;
    const rounds = action.type === 'record-qualifier-tiebreak-score' ? state.qualifier.tiebreaks :
      state.tournament.matches.find((m) => m.id === (actor.matchId || state.tournament.currentMatchId))?.tiebreaks;
    const tb = rounds?.find((item) => item.id === actor.tiebreakId);
    return Boolean(tb && !tb.confirmed);
  }
  if (role === 'host' && action.type === 'briefing-action') {
    return state.scene === 'rules-briefing' && Boolean(state.broadcast.briefing)
      && ['prev', 'next'].includes(actor.action)
      && actor.fromStepId === state.broadcast.briefing.stepId
      && Number.isInteger(actor.expectedRevision);
  }
  if (role === 'host') {
    const match = state.tournament.matches.find((entry) => entry.id === state.tournament.currentMatchId);
    return Boolean(match?.called && match.status !== 'completed' && (!actor.matchId || actor.matchId === match.id));
  }
  return true;
}
