// The server owns the hold. Motion only bridges two consecutive live frames.
window.MatchCall = (() => {
  function render(match, pair, { esc, checkIn }) {
    return `<div class="mc-stage">
      <div class="mc-round"><small>NEXT MATCH</small>${esc(match.title)}</div>
      ${pair.map((p,i) => `<div class="mc-player side-${i}">
        <div class="de-badge side-${i}"><span>${esc(checkIn(p))}</span></div>
        <strong class="title">${esc(p?.name || 'TBD')}</strong>
      </div>`).join('')}
      <div class="link-vs">VS</div>
      <div class="mc-invite">Please proceed to Song Selection</div>
    </div>`;
  }

  function capture(viewport, call, enter) {
    if (!call) return;
    const old = viewport.querySelector(enter ? '.bm' : '.mc-stage');
    const rows = [...viewport.querySelectorAll(enter
      ? `[data-match="${CSS.escape(call.id)}"] .bm-plate` : '.mc-player')];
    if (!old || rows.length !== 2) return;
    const stage = viewport.getBoundingClientRect();
    const scale = stage.width / 1920;
    if (!scale) return;

    // Use the glyph bounds, not the full width of a left-aligned footer cell.
    function rect(el, text) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = text ? range.getBoundingClientRect() : el.getBoundingClientRect();
      return { x:(r.left + r.width/2 - stage.left)/scale, y:(r.top + r.height/2 - stage.top)/scale,
        size:r.height/scale };
    }
    const origins = rows.map(row => [
      rect(row.querySelector(enter ? 'b' : '.de-badge'), false),
      rect(row.querySelector(enter ? 'span' : '.title'), true),
    ]);

    return elapsed => {
      const start = enter ? 440 : 0;
      const duration = enter ? 1160 : 920;
      if (elapsed >= start + duration) return;
      const targets = [...viewport.querySelectorAll(enter ? '.mc-player' : '.draw-player')];
      if (targets.length !== 2) return;
      function play(el, frames, delay, ms) {
        const animation = el.animate(frames, { delay, duration:ms, fill:'backwards',
          easing:'cubic-bezier(.32,0,.15,1)' });
        animation.currentTime = Math.max(0, elapsed);
        return animation;
      }
      const outgoing = document.createElement('div');
      outgoing.className = 'mc-outgoing';
      outgoing.dataset.scene = enter ? 'bracket' : 'match-call';
      outgoing.append(old);
      viewport.append(outgoing);
      for (const row of rows) {
        if (enter) {
          play(row, [{filter:'brightness(1.55)'}, {filter:'brightness(1)'}], 0, start);
          play(row, [{opacity:1},{opacity:0}], start - 90, 90).onfinish = () => { row.style.visibility = 'hidden'; };
        } else row.style.visibility = 'hidden';
      }
      const fade = play(outgoing, [{opacity:1},{opacity:0}], enter ? 300 : 0, enter ? 940 : 540);
      fade.onfinish = () => outgoing.remove();

      targets.forEach((row,i) => {
        const parts = [row.querySelector(enter ? '.de-badge' : 'b'), row.querySelector('.title')];
        parts.forEach((el,k) => {
          const from = origins[i][k], to = rect(el, k === 1);
          if (!from.size || !to.size) return;
          const bounds = el.getBoundingClientRect();
          const origin = `${to.x - (bounds.left-stage.left)/scale}px ${to.y - (bounds.top-stage.top)/scale}px`;
          const transform = `translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.size/to.size})`;
          el.style.position = 'relative';
          el.style.zIndex = '3';
          // P2's number moves from the left of the name to the right.
          // Bring it back only once its path has cleared the lettering.
          if (enter && i === 1 && k === 0) play(el, [{opacity:0},{opacity:1}], start + 550, 220);
          else if (enter) play(el, [{opacity:0},{opacity:1}], start - 90, 90);
          play(el, [{transformOrigin:origin, transform}, {transformOrigin:origin, transform:'none'}], start, duration);
        });
      });
      const appear = (selector, delay, ms) => {
        for (const el of viewport.querySelectorAll(selector))
          play(el,[{opacity:0},{opacity:1}], delay, ms);
      };
      if (enter) {
        play(viewport.querySelector('.mc-stage .link-vs'),
          [{opacity:0,transform:'translate(-50%,-50%) scale(.85)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.45)'}],1530,460);
        appear('.mc-round', 1750, 530);
        appear('.mc-invite', 1930, 570);
      } else {
        appear('.draw-main,.draw-lock,.draw-player > div > div,.draw-player img,.empty-pick', 590, 490);
      }
    };
  }
  return { render, capture };
})();
