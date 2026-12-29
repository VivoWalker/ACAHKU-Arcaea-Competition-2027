// Keep the shared form as the source of truth for locks, drafts and submission.
window.HostPicker = (() => {
  function mount(panel, match, state) {
    const board = panel.querySelector('.selection-board');
    const draw = board.querySelector('.selection-draw');
    const pool = board.querySelector('.selection-pool');
    const form = board.querySelector('[data-ban-pick]');
    const host = board.querySelector('[data-host-song]');
    const reveal = host.querySelector('[data-reveal-host]');
    const sel = match.songSelection;
    const final = match.isGrandFinal;
    const manual = board.hasAttribute('data-manual');
    const picks = final ? [sel.audiencePick1, sel.audiencePick2] : [sel.p1Pick, sel.p2Pick];
    const complete = picks.every(Boolean);
    const fold = document.createElement('details');
    fold.className = 'host-fold';
    fold.innerHTML = '<summary>Selection settings</summary>';
    board.append(fold);
    if (pool) {
      const skip = draw.querySelector('[data-skip-draw]');
      if (skip) board.append(skip);
      fold.append(draw);
    }
    if (!final && sel.hostPick) fold.append(host);
    if (!pool) {
      if (final && !complete) host.hidden = true;
      if (!draw.querySelector('[data-draw-pool]').disabled) draw.querySelector('.actions').classList.add('host-dock');
    } else if (complete) {
      if (form) fold.append(form);
      if (!sel.hostRevealed) {
        board.prepend(host);
        const dock = document.createElement('div');
        dock.className = 'host-dock';
        if (final && !sel.hostPick && !host.querySelector('select').disabled) {
          const save = host.querySelector('[type=submit]');
          save.textContent = 'Save host track privately';
          host.append(dock);
          dock.append(save);
        } else if (!reveal.disabled || Number(reveal.dataset.previewWait) > 0) {
          dock.append(reveal);
          board.append(dock);
        }
      } else fold.append(host);
      const lineup = document.createElement('div');
      lineup.className = 'confirmed-tracks';
      for (const id of picks) {
        const row = [...pool.children].find(item => item.dataset.chartId === id);
        if (row) lineup.append(row.cloneNode(true));
      }
      board.prepend(lineup);
      fold.querySelector('summary').after(pool);
    } else if (form && !form.hidden && !form.querySelector('button').disabled && (!final || manual)) {
      if (final) host.hidden = true;
      bindPool(form, match, pool, state);
    }
    if (!fold.querySelector('form, .selection-draw, .selection-pool')) fold.remove();
  }

  function bindPool(form, match, pool, state) {
    const manual = match.isGrandFinal;
    const sel = match.songSelection;
    const fields = [...form.querySelectorAll('select')];
    const confirm = form.querySelector('button[type=submit]');
    const step = manual ? 0 : [!!sel.banDecided?.[0], !!sel.banDecided?.[1], !!sel.p1Pick, !!sel.p2Pick].indexOf(false);
    if (step < 0 || fields[step]?.disabled) return;
    const isBan = !manual && step < 2;
    let index = manual && fields[0].value && !fields[1].value ? 1 : step;
    let passed = false;
    const heading = document.createElement('div');
    heading.className = 'picker-step';
    const labels = manual ? ['Track 1','Track 2'] : ['P1 Ban','P2 Ban','P1 Pick','P2 Pick'];
    const player = state.qualifier.players.find(p => p.id === match.players[step % 2]);
    const title = document.createElement('strong');
    title.textContent = manual ? 'Audience selection' : '#' + player?.checkInNo + ' · ' + player?.name;
    const steps = document.createElement('div');
    steps.className = 'picker-steps';
    if (!manual) heading.append(title);
    heading.append(steps);
    pool.before(heading);
    const tabs = labels.map((label,i) => {
      const tab = document.createElement(manual ? 'button' : 'span');
      tab.textContent = label;
      if (manual) {
        tab.type = 'button';
        tab.onclick = () => { index = i; update(); };
      }
      steps.append(tab);
      return tab;
    });
    const dock = document.createElement('div');
    dock.className = 'host-dock';
    const summary = document.createElement('small');
    summary.setAttribute('aria-live','polite');
    dock.append(summary);
    if (isBan) {
      const pass = document.createElement('button');
      pass.type = 'button';
      pass.className = 'btn';
      pass.textContent = 'Pass';
      pass.onclick = () => choose('');
      dock.append(pass);
    }
    dock.append(confirm);
    form.append(dock);
    const settings = form.querySelector('.selection-fields');
    // Keep the original correction fields attached to their form.
    const edit = document.createElement('details');
    edit.className = 'host-fold';
    edit.innerHTML = '<summary>Review choices</summary>';
    edit.append(settings);
    form.prepend(edit);
    form.addEventListener('change', () => { passed = false; update(); });
    const rows = [...pool.children].map(row => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = row.className;
      Object.assign(button.dataset, row.dataset);
      button.append(...row.childNodes);
      button.onclick = () => choose(button.dataset.chartId);
      row.replaceWith(button);
      return button;
    });
    function choose(id) {
      fields[index].value = id;
      fields[index].dispatchEvent(new Event('change', { bubbles:true }));
      passed = !id;
      if (manual && !fields[1-index].value) index = 1-index;
      update();
    }
    function update() {
      const field = fields[index];
      const values = fields.map(el => el.value);
      tabs.forEach((tab,i) => {
        tab.classList.toggle('done', manual ? !!values[i] : i < step);
        tab.setAttribute('aria-current', i === index ? 'step' : 'false');
      });
      for (const row of rows) {
        const id = row.dataset.chartId;
        row.disabled = ![...field.options].some(o => o.value === id) || values.some((v,i) => i !== index && v === id);
        row.setAttribute('aria-pressed', String(field.value === id));
        const assigned = values.indexOf(id);
        row.dataset.mark = assigned >= 0 && manual ? labels[assigned] : '';
      }
      const name = id => state.library.find(song => song.id === id)?.title;
      if (manual) {
        confirm.disabled = !values.every(Boolean) || values[0] === values[1];
        summary.textContent = values.map((id,i) => (i+1) + ' · ' + (name(id) || 'Choose a chart')).join('   /   ');
      } else {
        confirm.disabled = !field.value && !passed;
        summary.textContent = passed ? 'Pass · No ban' : name(field.value) || (isBan ? 'Choose a chart or pass' : 'Choose a chart');
      }
    }
    update();
  }
  return { mount };
})();
