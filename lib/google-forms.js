import { sign } from 'node:crypto';

const tokenURL = 'https://oauth2.googleapis.com/token';
const forms = 'https://forms.googleapis.com/v1/forms/';
const scope = 'https://www.googleapis.com/auth/forms.';
const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');

export function failure(status, delay = 0) {
  return Object.assign(Error(status), { status, delay });
}

// Read only. Google Forms API v1 forms.get, forms.responses.list and usage limits.
// The list filter documents "timestamp", not a first-submission guarantee.
// Always check createTime locally, including in both unfiltered final scans.
export function googleForms({ fetchImpl = fetch, env = process.env, now = Date.now } = {}) {
  const tokens = new Map();
  async function request(url, init) {
    const res = await fetchImpl(url,{...init,redirect:'error'});
    if (res.status === 429) {
      const retry = res.headers.get('Retry-After');
      const ms = /^\d+$/.test(retry) ? Number(retry)*1000 : Date.parse(retry)-now();
      throw failure('rate_limited',Math.max(0,ms || 0));
    }
    if ([401,403].includes(res.status) || (url === tokenURL && res.status === 400)) {
      tokens.clear();
      throw failure('auth_invalid');
    }
    if (!res.ok) throw failure('network_error');
    return res.json();
  }
  async function access(kind,signal) {
    const cached = tokens.get(kind);
    if (cached?.expires > now()) return cached.value;
    let params;
    if (env.GOOGLE_CLIENT_EMAIL && env.GOOGLE_PRIVATE_KEY) {
      const iat = Math.floor(now()/1000);
      const claims = {iss:env.GOOGLE_CLIENT_EMAIL,scope:scope+kind+'.readonly',aud:tokenURL,iat,exp:iat+3600};
      const data = encode({alg:'RS256',typ:'JWT'})+'.'+encode(claims);
      let signature;
      try {
        signature = sign('RSA-SHA256',Buffer.from(data),env.GOOGLE_PRIVATE_KEY.replaceAll('\\n','\n'));
      } catch { throw failure('auth_invalid'); }
      params = {grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:data+'.'+signature.toString('base64url')};
    } else {
      if (!env.GOOGLE_REFRESH_TOKEN || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) throw failure('auth_invalid');
      params = {grant_type:'refresh_token',client_id:env.GOOGLE_CLIENT_ID,
        client_secret:env.GOOGLE_CLIENT_SECRET,refresh_token:env.GOOGLE_REFRESH_TOKEN};
    }
    const token = await request(tokenURL,{method:'POST',body:new URLSearchParams(params),signal});
    if (!token.access_token) throw failure('auth_invalid');
    tokens.set(kind,{value:token.access_token,expires:now()+(Number(token.expires_in)-60)*1000});
    return token.access_token;
  }
  async function get(url,kind,signal) {
    const token = await access(kind,signal);
    return request(url,{signal,headers:{Authorization:'Bearer '+token}});
  }
  async function checkForm(v,signal) {
    let form;
    try { form = await get(forms+encodeURIComponent(v.formId),'body',signal); }
    catch (e) { throw Error('Form check failed. '+(e.status || 'network_error')); }
    const questions = (form.items || []).flatMap(i=>i.questionGroupItem?.questions ?? [i.questionItem?.question]).filter(Boolean);
    if (questions.length !== 1) throw Error('Keep only the song checkbox question. Remove any voting code question.');
    const songs = questions.find(q=>q.questionId === v.choiceId);
    const choice = songs?.choiceQuestion;
    if (form.responderUri?.split('?')[0] !== v.link || form.settings?.emailCollectionType !== 'DO_NOT_COLLECT' ||
        !songs?.required || choice?.type !== 'CHECKBOX' || !choice.shuffle ||
        choice.options?.length !== 8 || !v.mapping.every(m=>choice.options.some(o=>!o.isOther && o.value === m.option)))
      throw Error('Check responder URL, email collection, required shuffled checkbox question ID and all eight exact labels.');
    // A token alone does not prove that this account may list this form's responses.
    const probe = new URL(forms+encodeURIComponent(v.formId)+'/responses');
    probe.searchParams.set('pageSize','1');
    probe.searchParams.set('fields','nextPageToken');
    try { await get(probe,'responses',signal); }
    catch (e) { throw Error('Response access check failed. '+(e.status || 'network_error')); }
    const publication = form.publishSettings?.publishState;
    if (publication && (!publication.isPublished || !publication.isAcceptingResponses))
      throw Error('Publish the form and enable Accepting responses before opening voting.');
  }
  async function list(v,since,signal) {
    const url = new URL(forms+encodeURIComponent(v.formId)+'/responses');
    if (since != null) url.searchParams.set('filter','timestamp >= '+new Date(since).toISOString());
    const seen = new Set(), rows = [];
    while (true) {
      const page = await get(url,'responses',signal);
      if (!page || typeof page !== 'object' || Array.isArray(page) || (page.responses !== undefined && !Array.isArray(page.responses)))
        throw failure('network_error');
      for (const r of page.responses ?? []) {
        const values = id => r.answers?.[id]?.textAnswers?.answers?.map(a=>a.value) ?? [];
        rows.push({responseId:r.responseId,createTime:r.createTime,lastSubmittedTime:r.lastSubmittedTime,
          choices:values(v.choiceId)});
      }
      if (!page.nextPageToken) return rows;
      if (seen.has(page.nextPageToken)) throw failure('network_error');
      seen.add(page.nextPageToken);
      url.searchParams.set('pageToken',page.nextPageToken);
    }
  }
  return {checkForm,list};
}
