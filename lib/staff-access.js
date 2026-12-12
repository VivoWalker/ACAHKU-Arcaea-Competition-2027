import { randomBytes, timingSafeEqual } from 'node:crypto';

const roles = ['control', 'host', 'scorekeeper'];
const allowed = {
  host: new Set(['draw-match-pool', 'ban-pick-action']),
  scorekeeper: new Set(['record-qualifier-score', 'record-qualifier-tiebreak-score', 'record-match-score', 'record-match-tiebreak-score']),
};

export const createPairingCodes = () => Object.fromEntries(roles.map((r) => [r, randomBytes(12).toString('base64url')]));

export function codeMatches(codes, role, supplied) {
  if (!roles.includes(role) || typeof supplied !== 'string') return false;
  const a = Buffer.from(codes[role] || '');
  const b = Buffer.from(supplied);
  return a.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

export const staffCookie = (role, code = '') =>
  `arcaea_${role}=${code}; HttpOnly; SameSite=Strict; Path=/api${code ? '' : '; Max-Age=0'}`;

export function isPaired(request, codes, role) {
  const prefix = `arcaea_${role}=`;
  const cookie = (request.headers.cookie || '').split(';').map((v) => v.trim()).find((v) => v.startsWith(prefix));
  return codeMatches(codes, role, cookie?.slice(prefix.length));
}

export function mayAct(state, role, action) {
  if (role === 'control') return true;
  if (!allowed[role]?.has(action.type)) return false;
  const actor = action.payload && typeof action.payload === 'object' ? action.payload : action;
  if (role === 'host') {
    const match = state.tournament.matches.find((e) => e.id === state.tournament.currentMatchId);
    return Boolean(match?.called && match.status !== 'completed' && (!actor.matchId || actor.matchId === match.id));
  }
  return true;
}
