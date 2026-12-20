import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { validateMapping } from './vote-rules.js';
import { applyAction, applyBanPickAction, drawMatchSongPool } from './tournament-engine.js';

export const finalMatch = state => state.tournament.matches.find(m => m.id === 'GF');
export const active = v => ['Open','Verifying','Ready'].includes(v?.phase);
const requireVote = (ok, reason) => { if (!ok) throw Error(reason); };

function pool(state) {
  const gf = finalMatch(state);
  requireVote(gf && gf.status !== 'completed' && !gf.songs.some(Boolean) && !gf.tiebreaks?.length &&
    ![...gf.scores, ...(gf.judgements || [])].some(row => row.some(s => s != null)),
    'Grand Final is complete or already has tracks or scores.');
  const ids = gf.songSelection.drawnPool;
  requireVote(ids.every(id => state.library.some(s => s.id === id && s.pool === 'gf-pool' && s.eligible !== false)),
    'The drawn pool has changed.');
  return ids;
}

function config(state, p, simulation) {
  const ids = pool(state);
  const mapping = Array.isArray(p.mapping) ? p.mapping.map(m => ({option:m?.option,chartId:m?.chartId})) : [];
  validateMapping(ids, mapping);
  requireVote(Number.isInteger(p.seconds) && p.seconds >= 5 && p.seconds <= 3600, 'Choose 5–3600 seconds.');
  const base = { ids, mapping, seconds:p.seconds, mode:p.mode };
  if (simulation && p.mode === 'simulation') return { ...base, link:'/vote/' };
  requireVote(!simulation && p.mode === 'google', 'Use a separate rehearsal server for simulation.');
  for (const key of ['formId','codeId','choiceId'])
    requireVote(typeof p[key] === 'string' && /^[\w-]{1,150}$/.test(p[key]), 'Check form and question IDs.');
  requireVote(p.codeId !== p.choiceId && typeof p.link === 'string' &&
    /^https:\/\/docs\.google\.com\/forms\/d\/(?:e\/)?[\w-]+\/viewform$/.test(p.link) && p.link.length <= 190,
    'Use the full responder URL ending in /viewform without parameters and two different questions.');
  requireVote(p.checked === true, 'Check one response, no editing, no emails and required questions.');
  return { ...base, formId:p.formId, choiceId:p.choiceId, codeId:p.codeId, link:p.link };
}

function secret(dir) {
  if (!dir) return randomBytes(32);
  const file = path.join(dir,'.vote-key');
  if (!fs.existsSync(file)) fs.writeFileSync(file,randomBytes(32),{mode:0o600,flag:'wx'});
  const key = fs.readFileSync(file);
  requireVote(key.length === 32, 'Invalid vote key.');
  return key;
}

export function createVoting(store, { simulation = false, now = Date.now, checkForm, verifyMs = 30000 } = {}) {
  const dir = store.dataDir;
  const savedMode = store.getState().vote?.mode;
  requireVote(!savedMode || (savedMode === 'simulation') === simulation, 'Use the original voting mode for this DATA_DIR.');
  if (simulation && dir) {
    const relative = path.relative(fs.realpathSync(os.tmpdir()),fs.realpathSync(dir));
    requireVote(relative && !relative.startsWith('..') && !path.isAbsolute(relative), 'Simulation requires a fresh temporary DATA_DIR.');
  }
  let key;
  function codes(roundId) {
    key ??= secret(dir);
    const draw = label => createHmac('sha256',key).update(roundId + label).digest('hex').slice(0,8).toUpperCase();
    const online = draw('online');
    let i = 0, inPerson;
    do { inPerson = draw('room'+i++); } while (online === inPerson);
    return { online,inPerson };
  }
  function checkKey(roundId) {
    key ??= secret(dir);
    return createHmac('sha256',key).update('check:'+roundId).digest('hex');
  }
  function audit(s,role,action,at) {
    const v = s.vote;
    (s.refereeLog ??= []).push({ role, action, at, roundId:v.roundId, version:v.version,
      candidates:v.result?.tie, choices:v.picks, context:'GF', reason:v.mode });
  }
  function seal(s,at,role) {
    const v = s.vote;
    v.closesAt = Math.min(at,v.closesAt);
    v.phase = 'Verifying';
    v.attempt = randomUUID();
    v.verifyUntil = at + verifyMs;
    audit(s,role,'vote-close',at);
  }
  function tick() {
    const v = store.getState().vote;
    if (v?.phase === 'Open' && now() >= v.closesAt) store.mutate(s => seal(s,now(),'server'));
  }
  function ready(attempt,result,syncedAt) {
    const v = store.getState().vote;
    if (!attempt || v?.phase !== 'Verifying' || v.attempt !== attempt || now() >= v.verifyUntil) return;
    store.mutate(s => {
      Object.assign(s.vote,{ phase:'Ready', version:randomUUID(), result, syncedAt });
      audit(s,'server','vote-ready',now());
    });
  }
  function validate(s,p) {
    requireVote(p.expectedRevision === s.revision, 'Event changed. Review the latest revision.');
    requireVote((s.vote?.roundId ?? null) === (p.roundId ?? null), 'Wrong voting round.');
    requireVote(finalMatch(s)?.status !== 'completed', 'Grand Final is complete.');
  }
  async function action(role,type,p) {
    const state = store.getState();
    validate(state,p);
    if (type === 'vote-open' && !simulation) {
      requireVote(state.vote?.phase === 'Draft' && state.vote.mode === 'google', 'Configure Google voting first.');
      config(state,{...state.vote,checked:true},simulation);
      await checkForm(state.vote);
    }
    return store.mutate(s => {
      validate(s,p);
      const v = s.vote, at = now();
      if (type === 'vote-manual-count') {
        requireVote(role === 'control' && v?.phase !== 'Confirmed', 'Control must start the manual count before confirmation.');
        const gf = finalMatch(s);
        requireVote(gf.players.every(id => s.qualifier.players.some(p => p.id === id && !p.dq)),
          'Call both Grand Final competitors first.');
        const ids = pool(s);
        if (v) audit(s,role,type,at);
        s.vote = {phase:'Manual',mode:simulation?'simulation':'google'};
        if (!ids.length) drawMatchSongPool(s,'GF',undefined,at);
        requireVote(new Set(gf.songSelection.drawnPool).size === 8, 'Check the eight Grand Final candidates.');
        applyBanPickAction(s,'GF',{audienceMethod:'mc'},at);
        if (!v) audit(s,role,type,at);
        return applyAction(s,{type:'take-cue',scene:'song-vote',stage:'double-elimination',matchId:'GF',songSlot:0},{now:at});
      }
      if (type === 'vote-configure') {
        requireVote(role === 'control' && !active(v), 'Cancel the active round first.');
        s.vote = { ...config(s,p,simulation), phase:'Draft' };
      } else if (type === 'vote-manual' || type === 'vote-cancel') {
        requireVote(v?.phase !== 'Confirmed', 'Already confirmed.');
        if (type === 'vote-manual') applyBanPickAction(s,'GF',{audienceMethod:'mc'},at);
        else requireVote(active(v), 'No active round.');
        if (v) audit(s,role,type,at);
        s.vote = type === 'vote-manual' ? {phase:'Manual', mode:simulation?'simulation':'google'} :
          { ...config(s,{...v, checked:true},simulation),phase:'Draft' };
        if (!v) audit(s,role,type,at);
        return;
      } else {
        requireVote(v && (v.mode === 'simulation') === simulation, 'Check voting mode and configuration.');
        const ids = pool(s);
        validateMapping(ids,v.mapping);
        requireVote(JSON.stringify(ids) === JSON.stringify(v.ids), 'Pool changed. Configure voting again.');
        if (type === 'vote-open') {
          requireVote(v.phase === 'Draft', 'Configure a new round first.');
          const roundId = randomUUID();
          Object.assign(v,{phase:'Open',roundId,opensAt:at,closesAt:at+v.seconds*1000,
            keyCheck:checkKey(roundId)});
        } else if (type === 'vote-close') {
          requireVote(v.phase === 'Open', 'Voting is not open.');
          return seal(s,at,role);
        } else if (type === 'vote-retry') {
          requireVote(['Verifying','Ready'].includes(v.phase), 'Close voting first.');
          for (const k of ['result','version','picks','syncedAt']) delete v[k];
          Object.assign(v,{phase:'Verifying',attempt:randomUUID(),verifyUntil:at+verifyMs});
        } else {
          requireVote(v.phase === 'Ready' && v.version && p.version === v.version, 'Review the final tally version.');
          const { slots, tie, missing } = v.result;
          requireVote(slots.length === 2, 'No ballots. Use MC decision.');
          if (type === 'vote-rule') {
            requireVote(Array.isArray(p.picks) && p.picks.length === 2 && p.picks[0] !== p.picks[1] &&
              slots.every((slot,i) => slot.includes(p.picks[i])), 'Choose distinct tracks within the tied ranks.');
            v.picks = p.picks;
          } else {
            requireVote(type === 'vote-confirm' && (v.picks || (!tie.length && !missing.length)), 'MC ruling required.');
            v.picks ??= slots.map(slot => slot[0]);
            applyBanPickAction(s,'GF',{ audiencePick1:v.picks[0], audiencePick2:v.picks[1], audienceMethod:'vote' },at);
            s.broadcast.roulette.active = false;
            v.phase = 'Confirmed';
          }
        }
      }
      audit(s,role,type,at);
    });
  }
  function round(v) {
    const pair = codes(v.roundId);
    requireVote((v.mode === 'simulation') === simulation &&
      checkKey(v.roundId) === v.keyCheck, 'Voting key or mode mismatch.');
    return {...v,...pair};
  }
  return { action, tick, ready, round, simulation };
}
