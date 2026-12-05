import { randomBytes, timingSafeEqual } from 'node:crypto';

const roles = ['control', 'host', 'scorekeeper'];
const allowed = {
  host: new Set(['draw-match-pool', 'ban-pick-action']),
  scorekeeper: new Set(['record-qualifier-score', 'record-qualifier-tiebreak-score', 'record-match-score', 'record-match-tiebreak-score']),
};

export function createPairingCodes() {
  return Object.fromEntries(roles.map((role) => [role, randomBytes(12).toString('base64url')]));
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
  if (!allowed[role]?.has(action.type)) return false;
  const actor = action.payload && typeof action.payload === 'object' ? action.payload : action;
  if (role === 'host') {
    const match = state.tournament.matches.find((entry) => entry.id === state.tournament.currentMatchId);
    return Boolean(match?.called && match.status !== 'completed' && (!actor.matchId || actor.matchId === match.id));
  }
  return true;
}
