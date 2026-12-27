import { randomUUID, createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { tally, validBallots, validateMapping } from './vote-rules.js';
import { googleForms, failure } from './google-forms.js';
import { createVoting, finalMatch, legacyVote } from './voting.js';
import { atomicWriteJsonSync } from './store.js';

export function settings(env = process.env) {
  const read = (key, fallback, min=1) => {
    const value = Number(env['VOTE_'+key+'_MS'] ?? fallback);
    if (!Number.isSafeInteger(value) || value < min || value > 86400000) throw Error('Invalid VOTE_'+key+'_MS');
    return value;
  };
  return { pollMs:read('POLL',2000,1000),timeoutMs:read('TIMEOUT',8000),backoffMs:read('BACKOFF',30000),
    staleMs:read('STALE',7000),verifyMs:read('VERIFY',30000),stableMs:read('STABLE',2500),overlapMs:read('OVERLAP',5000) };
}

function localSettings(dir, name) {
  if (!dir) return;
  const file = path.join(dir,name);
  try {
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || (process.platform !== 'win32' && (stat.mode & 0o077))) throw Error();
    return JSON.parse(fs.readFileSync(file,'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('Ignoring invalid or insecure voting file:',name);
  }
}

function googleSource(dir, options) {
  const env = options.env ?? process.env;
  if (env.GOOGLE_CLIENT_EMAIL || env.GOOGLE_REFRESH_TOKEN || options.simulation) return googleForms(options);
  const account = localSettings(dir,'.google-service.json');
  return googleForms({...options,env:account ? {
    GOOGLE_CLIENT_EMAIL:account.client_email, GOOGLE_PRIVATE_KEY:account.private_key
  } : env});
}

export function createPoller(store, publish, options={}) {
  const { now=Date.now, simulation=false, source=googleSource(store.dataDir,options), fixed=true } = options;
  const preset = !simulation && localSettings(store.dataDir,'.vote-form.json');
  const cfg = {...settings(),...options};
  const voting = createVoting(store,{...cfg,checkForm:v=>source.checkForm(v,AbortSignal.timeout(cfg.timeoutMs))});
  let current, busy, stopped, retryAfter = 0;
  const cache = store.dataDir && path.join(store.dataDir,'.vote-snapshot');
  const state = store.getState;
  function context(v) {
    if (current?.roundId !== v.roundId) {
      current = {roundId:v.roundId, ballots:new Map(), extra:[], failures:0, next:0, status:'waiting'};
      if (cache && fs.existsSync(cache)) {
        try {
          const saved = JSON.parse(fs.readFileSync(cache,'utf8'));
          if (saved.roundId === v.roundId && saved.result?.people && saved.result.people.online == null &&
              typeof saved.result.people.inPerson === 'number' && Array.isArray(saved.result.rows)) {
            current.result = saved.result;
            current.syncedAt = saved.syncedAt;
          }
        } catch { /* Rebuild from source. */ }
      }
    }
    if (current.attempt !== v.attempt) {
      Object.assign(current,{attempt:v.attempt, previous:null, next:0, halted:false, failures:0});
    }
    return current;
  }
  function submit(p) {
    const v = state().vote;
    if (!simulation || v?.phase !== 'Open' || now() >= v.closesAt || p.roundId !== v.roundId) return false;
    const c = context(v);
    const row = {responseId:randomUUID(),createTime:new Date(now()).toISOString(),choices:p.choices};
    if (c.extra.length >= 5000 || !validBallots(voting.round(v),[row]).size) return false;
    c.extra.push(row);
    return true;
  }
  function simulate(v,c) {
    const rows = [...c.extra];
    if (fixed) {
      [[2],[1,2],[0,1],[1],[0],[0,1],[0],[3,4],[0,5],[1,6],[0,7]].forEach((ids,i)=>{
        const at = v.opensAt+1000*i;
        if (at <= now()) rows.push({responseId:'fixture-'+i,createTime:new Date(at).toISOString(),
          choices:ids.map(j=>v.mapping[j].option)});
      });
    }
    return rows;
  }
  function snapshot(s,role) {
    const v = s.vote;
    const gf = finalMatch(s);
    const staff = role === 'control' || (role === 'host' && s.tournament.currentMatchId === 'GF' &&
      gf?.called && gf.status !== 'completed');
    if (role === 'scorekeeper') return;
    if (!staff && v?.phase === 'Manual') return {phase:'Manual'};
    if (!staff && !v?.roundId) return;
    const out = {phase:v?.phase || 'Draft',mode:v?.mode || (simulation?'simulation':'google'),closesAt:v?.closesAt};
    if (staff) {
      Object.assign(out,{roundId:v?.roundId,version:v?.version,picks:v?.picks,seconds:v?.seconds,link:v?.link});
      if (role === 'control') {
        Object.assign(out,{mapping:v?.mapping,formId:v?.formId,choiceId:v?.choiceId});
        // Only prefill the Control form. Saving and opening still require separate actions.
        if (preset && !v && gf?.songSelection?.drawnPool?.length === 8) {
          try {
            validateMapping(gf.songSelection.drawnPool,preset.mapping);
            const {formId,choiceId,link} = preset;
            Object.assign(out,{formId,choiceId,link,
              mapping:preset.mapping.map(({chartId,option})=>({chartId,option}))});
          } catch { /* Leave manual setup available for a different draw. */ }
        }
      }
    }
    if (legacyVote(v)) {
      if (v.phase === 'Confirmed') return {phase:v.phase, winners:v.picks};
      return staff ? {...out, status:'legacy_vote', legacy:true} : undefined;
    }
    if (!v?.roundId) return out;
    const c = v.result ? {} : context(v);
    const result = v.result || c.result;
    out.ids = v.ids;
    out.stale = !v.result && (!c.syncedAt || now()-c.syncedAt > cfg.staleMs);
    if (result) {
      out.rows = result.rows.map(({chartId,inPerson,score,rank}) =>
        ({chartId,inPerson,score,rank}));
      out.people = { inPerson:result.people.inPerson };
      if (staff) Object.assign(out,{slots:result.slots,tie:result.tie});
    }
    if (staff) {
      out.syncedAt = v.syncedAt ?? c.syncedAt;
      out.status = v.result ? 'verified' : v.verifyUntil <= now() ? 'verify_timeout' : c.status;
      if (!v.result) out.retryAt = Math.max(retryAfter,c.next);
    }
    if (v.phase === 'Confirmed') out.winners = v.picks;
    return out;
  }

  async function tick() {
    if (stopped) return;
    voting.tick();
    const v = state().vote;
    if (legacyVote(v) || !['Open','Verifying'].includes(v?.phase)) {
      busy?.abort();
      if (v?.phase !== 'Ready') current = undefined;
      return;
    }
    const c = context(v);
    const final = v.phase === 'Verifying';
    if (busy && (busy.roundId !== v.roundId || busy.attempt !== v.attempt)) busy.abort();
    const expired = final && now() >= v.verifyUntil;
    const stale = !c.syncedAt || now()-c.syncedAt > cfg.staleMs;
    if (expired || stale !== c.stale) {
      const notify = c.stale !== stale || (expired && !c.halted);
      c.stale = stale;
      if (expired) { c.halted = true; busy?.abort(); }
      if (notify) publish(state());
    }
    if (busy || c.halted || now() < Math.max(c.next,retryAfter)) return;
    const request = busy = Object.assign(new AbortController(),{roundId:v.roundId,attempt:v.attempt});
    const valid = () => !stopped && state().vote?.roundId === v.roundId && state().vote.attempt === v.attempt &&
      state().vote.phase === v.phase && now() < (final ? v.verifyUntil : v.closesAt);
    const timeoutDelay = Math.max(0, Math.min(cfg.timeoutMs, (final ? v.verifyUntil : v.closesAt) - now()));
    const timer = setTimeout(() => request.abort(), timeoutDelay);
    timer.unref?.();
    try {
      const round = voting.round(v);
      const since = final ? null : Math.max(v.opensAt,(c.cursor || v.opensAt)-cfg.overlapMs);
      const rows = simulation ? simulate(round,c) : await source.list(round,since,request.signal);
      if (!valid()) return;
      request.signal.throwIfAborted();
      const incoming = validBallots(round,rows);
      if (final) c.ballots = incoming;
      else for (const [id,ballot] of incoming) {
        c.ballots.set(id,ballot);
        c.cursor = Math.max(c.cursor || 0,ballot.at);
      }
      const result = tally(v.ids,c.ballots);
      const syncedAt = now();
      Object.assign(c,{result,syncedAt,failures:0,stale:false,status:c.ballots.size?'ok':'empty',
        next:syncedAt+(final?cfg.stableMs:cfg.pollMs)});
      // The aggregate cache is optional during open polling. A disk error must not count as a successful final check.
      if (cache) {
        try {
          atomicWriteJsonSync(cache, { roundId: v.roundId, result, syncedAt }, { flush: false });
        } catch (err) {
          if (final) throw failure('storage_error');
          console.error('Unable to save optional vote snapshot:', err?.message || err);
        }
      }
      if (final) {
        const digest = createHash('sha256').update(JSON.stringify([...incoming].sort(([a],[b])=>a<b?-1:a>b?1:0))).digest('hex');
        if (digest === c.previous) return voting.ready(v.attempt,result,syncedAt);
        c.previous = digest;
      }
    } catch (e) {
      if (e.status === 'rate_limited') retryAfter = now()+e.delay;
      if (!valid()) return;
      c.previous = null;
      c.status = ['rate_limited','auth_invalid','storage_error'].includes(e.status) ? e.status : 'network_error';
      c.halted = final && c.status === 'auth_invalid';
      c.next = Math.max(now(),retryAfter)+Math.min(cfg.backoffMs,cfg.pollMs*2**Math.min(c.failures++,12));
      if (c.status === 'rate_limited') retryAfter = c.next;
    } finally {
      clearTimeout(timer);
      if (busy === request) busy = undefined;
    }
    if (valid()) publish(state());
  }
  return { ...voting, tick, snapshot, submit, close(){stopped=true;busy?.abort();} };
}
