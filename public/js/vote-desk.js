(() => {
  const esc = window.ArcaeaComponents.escapeHtml;
  const button = (action,text,disabled=false) =>
    `<button type="button" class="btn" data-vote="${action}" ${disabled?'disabled':''}>${text}</button>`;
  window.voteDesk = (root,state,role) => {
    if (!root) return;
    const gf = state.tournament.matches.find(m=>m.id==='GF');
    const ids = gf.songSelection.drawnPool;
    const v = state.vote;
    root.hidden = !v || gf.status==='completed' || (role==='host' &&
      (state.tournament.currentMatchId!=='GF' || !gf.called));
    if (root.hidden) { root.replaceChildren(); return; }
    const sim = v.mode==='simulation';
    const song = id => state.library.find(s=>s.id===id);
    const title = id => esc(song(id)?.title || id);
    const phase = v.phase;
    const manual = phase==='Manual';
    const draft = phase==='Draft' || phase==='Manual';
    const canConfigure = draft && role==='control' && ids.length===8 && !gf.songs.some(Boolean);
    const key = JSON.stringify([phase,v.roundId,v.version,v.picks,state.revision]);
    if (key!==root.dataset.key || !root.firstElementChild) {
      const saved = root.querySelector('form');
      root.dataset.key=key;
      const ruling = Boolean(v.tie?.length);
      const select = (slot,i) => `<label class="field">Track ${i+1}<select name="track${i}" ${!ruling||v.picks?'disabled':''}>
        ${slot.length>1?'<option value="">Choose tied chart</option>':''}
        ${slot.map(id=>`<option value="${esc(id)}" ${v.picks?.[i]===id?'selected':''}>${title(id)}</option>`).join('')}</select></label>`;
      root.innerHTML=`<h2>Grand Final · ${manual?'Manual selection':'Song Vote'}${sim?' · SIMULATION ONLY':manual?'':' · Google Forms'}</h2>
        ${manual?'':`<strong>${phase==='Ready'?'Ready to Confirm':esc(phase)}</strong> · Round ${esc(role==='host' ? v.roundId?.slice(0,8) || '—' : v.roundId || '—')}`}
        ${role==='control'?'<div class="actions"><a class="btn" href="/overlay/live.html?scene=song-vote&amp;audio=0" target="_blank" rel="noopener">Preview Song Vote ↗</a><button class="btn" type="button" data-program>Take Song Vote to Program</button></div>':''}
        <p data-sync></p>
        <div class="vote-list" ${manual?'hidden':''}>${(manual?[]:ids).map(id=>`<div><img alt="" width="46" height="46" src="${esc(song(id)?.art)}">
          <div>${title(id)} · ${esc(song(id)?.difficulty)} ${esc(song(id)?.level)}<br><small></small></div></div>`).join('')}</div>
        ${canConfigure&&manual?'<details><summary>Return to Google Forms setup</summary>':''}
        ${canConfigure?`<form data-pool="${esc(JSON.stringify(ids))}">
          <label class="field">Voting duration (seconds)<input required type="number" name="seconds" min="5" max="3600" value="${v.seconds||120}"></label>
          ${sim?'':`<div class="vote-settings">${[['formId','Form ID'],['link','Responder URL'],['choiceId','Checkbox question ID']].map(([k,label])=>
            `<label class="field">${label}<input name="${k}" required value="${esc(v[k]||'')}"></label>`).join('')}
          ${ids.map((id,i)=>`<label class="field">${title(id)} · ${esc(id)}<input required name="option${i}" value="${esc(v.mapping?.find(m=>m.chartId===id)?.option||song(id).title)}"></label>`).join('')}</div>
          <label><input type="checkbox" name="checked" required> One response per account, editing and results summary off, no email, one required shuffled question with 1–2 choices</label>`}
          <button class="btn primary">Save voting setup</button></form>`:''}
        ${canConfigure&&manual?'</details>':''}
        <p data-reason></p>
        ${phase==='Ready'&&v.slots?.length?`<div class="actions">${v.slots.map(select).join('')}
          ${ruling&&!v.picks?button('rule','Record MC ruling'):''}
          ${button('confirm',sim?'Confirm rehearsal tracks':'Confirm Track 1 & 2',ruling&&!v.picks)}</div>`:''}
        <div class="actions">
          ${phase==='Draft'&&v.seconds&&!v.legacy?button('open','Open voting'):''}
          ${phase==='Open'&&!v.legacy?button('close','Close voting now'):''}
          ${['Verifying','Ready'].includes(phase)&&!v.legacy?button('retry','Retry full check'):''}
          ${!draft&&phase!=='Confirmed'?button('cancel','Cancel round'):''}
          ${role==='control' && state.tournament.currentMatchId==='GF' && !gf.songs.some(Boolean) &&
            (!manual || state.scene!=='song-vote' || !ids.length) ? button('manual-count','Manual count → Program'):''}
          ${!['Confirmed','Manual'].includes(phase)?button('manual','Switch to MC decision'):''}
        </div><p role="alert"></p>`;
      if (role === 'host') {
        root.dataset.phase = phase;
        root.classList.toggle('vote-inactive', (manual || phase === 'Confirmed') &&
          !['song-vote', 'grand-final-announcement'].includes(state.scene));
        const heading = manual ? 'Audience Picks' : phase === 'Confirmed' ? 'Grand Final' : 'Song Vote';
        root.querySelector('h2').textContent = heading + (sim ? ' · SIMULATION ONLY' : manual ? '' : ' · Google Forms');
        const primary = root.querySelector('[data-vote=rule], [data-vote=confirm], [data-vote=open], [data-vote=close]');
        if (primary && !(phase === 'Draft' && ids.length !== 8)) {
          const dock = document.createElement('div');
          dock.className = 'host-dock';
          if (primary.dataset.vote === 'rule') dock.append(primary.parentElement.querySelector('[data-vote=confirm]'));
          dock.prepend(primary);
          root.append(dock);
        }
      }
      if (saved && canConfigure && saved.dataset.pool===JSON.stringify(ids) && saved.dataset.dirty)
        root.querySelector('form').replaceWith(saved);
      async function act(action,extra={}) {
        const error = root.querySelector('[role=alert]');
        try {
          error.textContent='Saving…';
          await StudioStaff.post(role,'vote-'+action,{...extra,roundId:v.roundId,version:v.version,expectedRevision:state.revision});
          error.textContent='';
        } catch(e) { error.textContent=e.message; }
      }
      const take=root.querySelector('[data-program]');
      if (take) take.onclick=async()=>{
        try {
          await StudioStaff.post(role,'take-cue',{scene:'song-vote',expectedRevision:state.revision});
        } catch(e) { root.querySelector('[role=alert]').textContent=e.message; }
      };
      const form=root.querySelector('form');
      if (form) {
        form.oninput=()=>form.dataset.dirty='1';
        form.onsubmit=e=>{
          e.preventDefault();
          const p=Object.fromEntries(new FormData(form));
          delete form.dataset.dirty;
          act('configure',{...p,mode:v.mode,checked:!!p.checked,seconds:Number(p.seconds),
            mapping:ids.map((chartId,i)=>({chartId,option:sim?chartId:p['option'+i]}))});
        };
      }
      // Keep SSE updates running. Replacing this revision's controls also removes its prompt.
      const prompts = {
        'manual-count': 'End any active system vote and show Counting in-person votes on Program. Close Google Forms separately. No ballot counts are needed.',
        close: 'End voting now and start verifying responses. Stop responses in Google Forms separately.',
        cancel: 'Discard this round and return to Draft.',
        manual: 'Leave voting and select both audience tracks manually.',
        confirm: 'Save both tracks in this order for the Grand Final.'
      };
      for (const b of root.querySelectorAll('[data-vote]')) b.onclick = () => {
        const action = b.dataset.vote;
        if (!prompts[action]) {
          act(action,action==='rule'?{picks:[...root.querySelectorAll('select')].map(el=>el.value)}:{});
          return;
        }
        const dialog = document.createElement('dialog');
        dialog.className = 'studio-card vote-prompt';
        dialog.setAttribute('aria-labelledby','votePromptTitle');
        const picks = action === 'confirm' ? v.picks ?? v.slots.map(slot=>slot[0]) : [];
        dialog.innerHTML = `<h2 id="votePromptTitle">${esc(b.textContent)}?</h2>
          <p>${esc(prompts[action])}</p>
          ${picks.map((id,i)=>`<p>Track ${i+1} · <strong>${title(id)}</strong></p>`).join('')}
          <div class="actions">
            <button type="button" class="btn" data-dismiss autofocus>Go back</button>
            <button type="button" class="btn primary" data-approve>${esc(b.textContent)}</button>
          </div>`;
        dialog.onclose = () => dialog.remove();
        dialog.querySelector('[data-dismiss]').onclick = () => dialog.close();
        dialog.querySelector('[data-approve]').onclick = async () => {
          if (!dialog.open || !b.isConnected || b.disabled) return;
          dialog.close();
          b.disabled = true;
          try { await act(action); } finally { b.disabled = false; }
        };
        root.append(dialog);
        dialog.showModal();
      };
    }
    root.querySelector('[data-sync]').textContent = manual ? '' : 'In-Person '+(v.people?.inPerson??'—')+
      ' · Last sync '+(v.syncedAt?new Date(v.syncedAt).toLocaleTimeString():'—')+' · '+(v.status||'idle')+(v.stale?' · STALE':'')+
      (v.status==='rate_limited'?' · Retry after '+new Date(v.retryAt).toLocaleTimeString():'')+
      (v.closesAt?' · Deadline '+new Date(v.closesAt).toLocaleTimeString():'');
    root.querySelectorAll('.vote-list small').forEach((el,i)=>{
      const row=v.rows?.find(r=>r.chartId===ids[i]);
      el.textContent=row?'#'+row.rank+' · '+row.inPerson+(row.inPerson===1?' vote':' votes')+' · '+row.score.toFixed(1)+'%':ids[i];
    });
    root.querySelector('[data-reason]').textContent = v.legacy
      ? 'Old weighted vote. Cancel any active round and save a new setup, or switch to MC decision.' : ({
      Draft:ids.length!==8?'Draw eight Grand Final songs first.':v.seconds?(sim?'Ready to open.':'Enable Accepting responses in Google Forms immediately before opening. Share the link at the venue only after voting opens.'):'Waiting for Control setup.',
      Open:'Voting in progress. Close before confirming.',
      Verifying:'Awaiting two matching full checks. Retry or switch to MC if blocked.',
      Manual:gf.songs[0] && gf.songs[1] ? 'Audience tracks announced. Save Track 3 privately below.' :
        'Choose Track 1 and Track 2 below. Both appear together when confirmed.',
      Ready:phase!=='Ready'?'':!v.slots?.length?'No valid ballots. Switch to MC decision.':
        (v.tie?.length?'Tied ranks. ':'')+
        (v.tie?.length&&!v.picks?'MC ruling required.':'Review both tracks before confirmation.'),
      Confirmed:'Tracks saved. Choose the host track privately in Song selection.'
    })[phase];
  };
})();
