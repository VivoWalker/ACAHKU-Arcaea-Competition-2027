const heading = document.querySelector('h1');
const detail = document.querySelector('#cue-detail');
const items = document.querySelector('#cue-items');
let lastCue;

async function update() {
  try {
    const response = await fetch('/api/live', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    if (!response.ok) return;
    const serialized = await response.text();
    if (serialized === lastCue) return;
    const cue = JSON.parse(serialized);
    if (cue.scene === 'standby') delete document.body.dataset.scene;
    else document.body.dataset.scene = cue.scene;
    heading.textContent = cue.title ?? 'Standby';
    detail.textContent = cue.detail ?? '';
    detail.hidden = !cue.detail;
    items.replaceChildren(...(cue.items ?? []).map((row) => {
      const item = document.createElement('li');
      item.textContent = row.title;
      if (row.detail) {
        const secondary = document.createElement('span');
        secondary.textContent = row.detail;
        item.append(' ', secondary);
      }
      return item;
    }));
    items.hidden = !items.childElementCount;
    document.title = `${heading.textContent} · ACAHKU Arcaea Competition 2027`;
    lastCue = serialized;
  } catch {
    // Keep the last on-air cue during a short network interruption.
  } finally {
    setTimeout(update, 1000);
  }
}

update();
