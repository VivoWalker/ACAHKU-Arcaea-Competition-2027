import { createMediaServer } from '../lib/media.js';

export async function finishPV(state) {
  const result = structuredClone(state);
  const done = Promise.withResolvers();
  const store = {
    getState: () => result, subscribe: () => () => {},
    mutate(fn) { fn(result); done.resolve(); },
  };
  const end = result.broadcast.mediaCue.revealAt;
  const media = createMediaServer({ store, now: () => end });
  const timeout = setTimeout(() => done.reject(Error('Media cue did not finish')), 1000);
  try { await done.promise; } finally { clearTimeout(timeout); media.close(); }
  return result;
}
