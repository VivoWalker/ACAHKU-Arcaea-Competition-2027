window.SongVote = (() => {
  let clock;
  function updateBar(row,target,snap) {
    const bar = row.querySelector('.sv-bar');
    const fields = ['gold','blue','inPerson','online','score'];
    const from = row.values || target;
    cancelAnimationFrame(row.frame);
    const start = performance.now();
    function draw(time) {
      const t = snap ? 1 : Math.min(1,(time-start)/420);
      const s = row.values = {};
      for (const k of fields) s[k]=from[k]+(target[k]-from[k])*(1-(1-t)**3);
      // Reserve a separate lane after the stack when both labels need to move out.
      const pixels=bar.clientWidth/100;
      let nextLabel=(s.gold+s.blue)*pixels+18;
      for (const [i,k] of ['gold','blue'].entries()) {
        const part = bar.children[i], label = part.firstElementChild;
        part.style.width=s[k]+'%';
        const count=Math.round(i?s.online:s.inPerson);
        label.textContent=count+(count===1?' vote':' votes');
        const width=label.offsetWidth;
        const center=(s[k]/2+(i?s.gold:0))*pixels;
        const outside=width+24>s[k]*pixels;
        label.classList.toggle('outside',outside);
        label.style.left=(outside ? nextLabel+width/2 : center)+'px';
        if (outside) nextLabel+=width+24;
      }
      row.querySelector('.sv-score b').textContent=s.score.toFixed(1);
      if (t<1) row.frame=requestAnimationFrame(draw);
    }
    draw(start);
  }

  function paint(root,st,{top,art,chart,matchLevel,esc,now,snap}) {
    const v=st.vote || {}, open=v.phase==='Open', confirmed=v.phase==='Confirmed';
    const ids=v.ids || [];
    clearInterval(clock);
    if (v.phase==='Manual') {
      const gf=st.tournament.matches.find(m=>m.id==='GF');
      const pair=gf.songs.slice(0,2).map(id=>id && chart(st,id));
      if (pair.every(Boolean)) {
        const key=JSON.stringify(pair.map(s=>[s.id,s.title,s.artist,s.art,s.difficulty,s.level,s.plus]));
        if (root.querySelector('.sv-pair')?.dataset.pair===key) return;
        root.innerHTML=top(st,'Grand Final / Audience Picks','Tracks 1 & 2')+
          `<section class="sv-pair">${pair.map((s,i)=>`
            <article><h2>Track ${i+1}</h2>${art(s)}
              <strong>${esc(s.title)}</strong><p>${esc(s.artist)}</p>${matchLevel(s)}
            </article>`).join('')}</section>`;
        root.querySelector('.sv-pair').dataset.pair=key;
        return;
      }
      if (root.querySelector('.sv-counting')) return;
      root.innerHTML=top(st,'Grand Final / Song Vote','In-Person')+`
        <div class="sv-standby sv-counting score-check">
          <p>Counting in-person votes</p>
          <div class="check-pulse" aria-hidden="true"><i></i><i></i><i></i></div>
        </div>`;
      return;
    }
    if (!ids.length) {
      root.innerHTML=top(st,'Grand Final / Song Vote','Standby')+`
        <div class="sv-standby score-check">
          <p>Waiting for voting to open</p>
          <div class="check-pulse" aria-hidden="true"><i></i><i></i><i></i></div>
        </div>`;
      return;
    }
    let board=root.querySelector('.sv');
    if (!board || board.dataset.pool!==JSON.stringify(ids) || (open && board.code!==v.onlineCode)) {
      root.innerHTML=top(st,'Grand Final / Song Vote')+`
        <section class="sv">
          <div class="sv-head"><h1>Live Voting</h1><i></i>
            <div class="sv-legend"><div>In-Person <b>75%</b></div><div>Online <b>25%</b></div></div>
          </div>
          <div class="sv-columns"><div>Rank</div><div>Candidate</div><div>Weighted Score</div><div>Total</div></div>
          <div class="sv-list"></div><div class="sv-line qs-cut"><b>Top 2</b></div>
          <footer><strong>Pick Up to 2 Songs</strong><div class="sv-clock">TIME LEFT<b class="sv-time"></b></div>
          <div class="sv-ballots">BALLOTS RECEIVED<div class="sv-total"><div><b></b> In-Person</div><div><strong></strong> Online</div></div></div>
          <div class="sv-guide"></div></footer></section>`;
      board=root.querySelector('.sv');
      board.dataset.pool=JSON.stringify(ids);
      snap=true;
    }
    board.code=v.onlineCode;
    snap ||= matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phase={Open:'Voting Open',Verifying:'Verifying Results',Ready:'Awaiting Confirmation',Confirmed:'Confirmed'}[v.phase];
    const status=root.querySelector('header span');
    board.classList.toggle('simulation',v.mode==='simulation');
    status.textContent=phase+(v.stale?' · Sync pending':'');
    const list=board.querySelector('.sv-list');
    const rows=v.rows || ids.map(chartId=>({chartId}));
    const tied=rows.some((r,i)=>i>0 && r.rank<=2 && r.rank===rows[i-1].rank);
    const clear=rows[0].rank===1 && rows[1].rank===2 && rows[2].rank>2 && !tied;
    const line=board.querySelector('.sv-line');
    line.hidden=!clear;
    const nodes=new Map([...list.children].map(row=>[row.dataset.id,row]));
    const before=new Map([...nodes].map(([id,row])=>[id,row.getBoundingClientRect().top]));
    list.classList.toggle('has-cut',clear);
    const moved=rows.some((r,i)=>list.children[i]?.dataset.id!==r.chartId);
    if (moved || snap) {
      board.reorder=null;
      for (const row of nodes.values()) {
        row.motion?.cancel();
        row.motion=null;
      }
    } else if (board.reorder) line.hidden=true;
    for (const [i,r] of rows.entries()) {
      const song=chart(st,r.chartId);
      let row=nodes.get(r.chartId);
      if (!row) {
        row=document.createElement('div');
        row.className='sv-row';
        row.dataset.id=r.chartId;
        row.innerHTML=`<b class="sv-rank"></b>${art(song)}<strong class="sv-title">${esc(song?.title)}</strong><div class="sv-level">${matchLevel(song)}</div>
          <div class="sv-bar"><div><b></b></div><div><b></b></div></div>
          <div class="sv-score"><b>—</b> pts</div>`;
      }
      if (list.children[i]!==row) list.insertBefore(row,list.children[i] || null);
      const tie=r.rank && rows.filter(o=>o.rank===r.rank).length>1;
      const hasVotes=v.people?.online || v.people?.inPerson;
      row.querySelector('.sv-rank').textContent=hasVotes?tie?'='+r.rank:String(r.rank).padStart(2,'0'):'—';
      row.classList.toggle('leader',confirmed?v.winners.includes(r.chartId):!!hasVotes && r.rank<=2);
      row.classList.toggle('contested',!confirmed && !!hasVotes && tie && r.rank<=2);
      const title=row.querySelector('.sv-title');
      title.style.fontSize='26px';
      if (title.scrollWidth>title.clientWidth) title.style.fontSize=Math.max(16,25*title.clientWidth/title.scrollWidth)+'px';
      if (v.rows) updateBar(row,r,snap || !row.values);
    }
    if (moved && !snap) {
      const scale=list.getBoundingClientRect().height/list.offsetHeight;
      let reordering=false;
      for (const row of list.children) {
        const dy=(before.get(row.dataset.id)-row.getBoundingClientRect().top)/scale;
        if (!dy) continue;
        reordering=true;
        // Give rising rows an opaque surface while they cross the rows below.
        const surface=dy>0?{zIndex:2,backgroundColor:'#281d39'}:{zIndex:1};
        row.motion=row.animate([
          {transform:'translateY('+dy+'px)',...surface},
          {...surface,offset:.94},
          {transform:'translateY(0)',zIndex:surface.zIndex,backgroundColor:'transparent'}
        ],{duration:440,easing:'cubic-bezier(.25,.75,.3,1)'});
      }
      if (reordering) {
        line.hidden=true;
        const marker=board.reorder={};
        Promise.allSettled([...list.children].map(row=>row.motion?.finished)).then(()=>{
          if (marker===board.reorder) {
            board.reorder=null;
            line.hidden=!board.clear;
          }
        });
      }
    }
    board.clear=clear;
    if (snap) board.reorder=null;
    board.querySelector('h1').textContent=confirmed?'Audience Picks':open?'Live Voting':'Voting Results';
    board.querySelector('.sv-total b').textContent=v.people?.inPerson??'—';
    board.querySelector('.sv-total strong').textContent=v.people?.online??'—';
    const guide=board.querySelector('.sv-guide');
    const time=board.querySelector('.sv-time');
    const footer=board.querySelector('footer');
    const refresh=()=>{
      if (!board.isConnected) return clearInterval(clock);
      const seconds=open?Math.max(0,Math.ceil((v.closesAt-now())/1000)):0;
      time.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
      const mode=seconds?'open':confirmed?'confirmed':'closed';
      footer.dataset.mode=mode;
      if (seconds && !v.onlineCode) {
        guide.textContent='Voting unavailable';
      } else if (!seconds) {
        guide.removeAttribute('data-link');
        if (open) status.textContent='Voting Closed';
        const key=JSON.stringify([mode,phase,v.winners]);
        if (guide.resultKey===key) return;
        guide.resultKey=key;
        guide.innerHTML=confirmed?v.winners.map((id,i)=>{
          const song=chart(st,id);
          return `<div class="sv-pick">${art(song)}<div><small>Track ${i+1}</small>
            <strong>${esc(song?.title)}</strong></div>${matchLevel(song)}</div>`;
        }).join(''):`<strong>Voting Closed</strong><div>${open?'Verifying Results':phase}</div>`;
      } else if (guide.dataset.link!==v.link || guide.dataset.code!==v.onlineCode) {
        guide.resultKey=null;
        guide.dataset.link=v.link; guide.dataset.code=v.onlineCode;
        guide.innerHTML=`<div><strong>Scan to Vote</strong><div>Online: Code ${esc(v.onlineCode)}</div>In-Person: Follow the Host</div><canvas></canvas>`;
        window.voteQR(guide.querySelector('canvas'),new URL(v.link,location.origin).href);
      }
    };
    refresh();
    if (open) clock=setInterval(refresh,250);
  }
  return {paint};
})();
