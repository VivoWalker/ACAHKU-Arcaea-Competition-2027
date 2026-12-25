// Only suggest an action. Scores and clock updates never put a result on air.
function productionStep(state) {
  const { scene, qualifier: q, tournament: t, derived: d } = state;
  const match = t.matches.find(m => m.id === t.currentMatchId);
  const go = (label, tab) => ({ label, tab });
  const cue = (label, target, extra = {}) => ({ label, scene: target, ...extra });
  const bracket = cue('Show Bracket', 'bracket', { stage: 'double-elimination' });
  if (['intermission', 'final-standings'].includes(scene)) return bracket;
  if (scene === 'rules-briefing') {
    const b = state.broadcast?.briefing;
    const plan = d?.briefingLockedPlan || b?.plan || null;
    if (!b?.stepId || b.stepId === 'F9') return cue('Go to Qualifiers', 'qualifier-waiting', { stage: 'qualifier' });
    const nextId = typeof RulesBriefingData !== 'undefined' ? RulesBriefingData.getNextStep(b.stepId, plan) : null;
    if (!nextId) return { label: 'Confirm Plan A or B', briefingMissingPlan: true };
    const nextStep = RulesBriefingData.getStep(nextId);
    return {
      label: `Next · ${nextId}: ${nextStep?.prompt || nextId}`,
      briefingAction: 'next',
      fromStepId: b.stepId,
    };
  }
  if (state.stage === 'qualifier') {
    if (q.seededTop8.length) return bracket;
    const groups = d.linkPlayGroups;
    const group = groups[q.currentGroupIndex];
    if (!group || q.drawnAt == null) return go('Set Up Roster & Draw', 'qualifiers');
    const slot = q.currentSongSlot;
    if (scene === 'qualifier-waiting') return cue('Start Match', 'qualifier-match');
    if (scene === 'qualifier-match') return cue('Check Scores', 'qualifier-processing');
    if (['qualifier-processing', 'qualifier-result', 'qualifier-standings'].includes(scene)) {
      if (group.players.some(p => !p.dq && p.scores[d.activeRound][slot] == null)) return { label:'Enter Track Scores', scores:true };
      if (scene === 'qualifier-processing') return cue('Show Batch Track Result', 'qualifier-result');
      if (slot < 2) return cue(`Prepare Track ${slot + 2}`, 'qualifier-waiting', { songSlot: slot + 1 });
      if (scene === 'qualifier-result' && group.players.some(p => !p.dq) &&
          group.players.every(p => p.dq || p.scores[d.activeRound].every(Number.isFinite))) {
        return cue('Reveal Batch Standings', 'qualifier-standings', { standingsView: 'reveal' });
      }
      if (q.currentGroupIndex + 1 < groups.length) {
        return cue('Call Next Batch', 'qualifier-waiting', { groupIndex: q.currentGroupIndex + 1, songSlot: 0 });
      }
      return go('Review Standings & Advance', 'qualifiers');
    }
    return cue('Qualifier Ready', 'qualifier-waiting');
  }
  if (scene === 'bracket' && state.broadcast?.bracketPending) return bracket;
  if (scene === 'result' && match.status !== 'completed') return go('Confirm Match Result', 'bracket');
  if (match.status === 'completed' && match.isGrandFinal) return cue('Show Final Standings', 'final-standings');
  if (match.status === 'completed') return bracket.scene === scene ? go('Select Next Match', 'bracket') : bracket;
  if (!match.players.every(Boolean)) return go('Select Match', 'bracket');
  const slot = t.currentSongSlot;
  const ready = cue('Match Ready', 'double-elimination-waiting');
  if (match.isGrandFinal) {
    if (scene === 'grand-final-announcement' && slot === 2)
      return match.songSelection.hostRevealed
        ? { ...ready, matchId:match.id, songSlot:2 } : go('Wait for Host to Reveal Track 3', 'songs');
    if (scene === 'song-vote') return match.songs[0] && match.songs[1]
      ? { ...ready, matchId:match.id, songSlot:0 } : go('Confirm Audience Tracks', 'songs');
    if (scene === 'grand-final-totals') {
      if (!match.scores.every(row => row[0] != null && row[1] != null)) return go('Check First Two Track Scores', 'bracket');
      return cue('Return to Spectator Room · Track 3 Ready', 'grand-final-announcement', { matchId:match.id, songSlot:2 });
    }
    if (scene === ready.scene && slot === 2 && !match.songSelection.hostRevealed)
      return go('Wait for Host to Reveal Track 3', 'songs');
  }
  if (scene === 'double-elimination-match') return cue('Check Scores', 'double-elimination-processing');
  if (scene === 'double-elimination-processing') {
    return match.scores.every(row => row[slot] != null)
      ? cue('Show Track Result', 'song-result') : { label:'Enter Track Scores', scores:true };
  }
  if (scene === 'song-result' && slot === 2) return cue('Show Match Result', 'result');
  if (scene === 'song-result' && slot === 1 && match.isGrandFinal) return cue('Show First Two Tracks', 'grand-final-totals');
  if (scene === 'song-result') {
    const next = slot + 1;
    if (!match.songs[next]) return go('Set Next Track', 'songs');
    return cue('Prepare Next Track', ready.scene, { matchId: match.id, songSlot: next });
  }
  if (scene === 'grand-final-video') return ready;
  if (scene === 'song-selection') {
    if (!match.songs[0] || !match.songs[1]) return go('Run Draw & Ban/Pick', 'songs');
    if (state.broadcast?.mediaCue?.matchId === match.id) return go('Host Track Reveal Playing', 'songs');
    if (!match.songSelection.hostRevealed) return go('Reveal Host Track', 'songs');
    return { ...ready, matchId: match.id, songSlot: 0 };
  }
  if (scene === 'grand-final-announcement') {
    return match.songs[0] && match.songs[1] ? { ...ready, matchId: match.id, songSlot: 0 } : go('Run Draw & Ban/Pick', 'songs');
  }
  if (scene === ready.scene && !match.isGrandFinal && !match.songSelection.hostRevealed) {
    return go('Reveal Host Track', 'songs');
  }
  if (scene === ready.scene && match.songs[slot] && (slot !== 2 || match.songSelection.hostRevealed)) {
    return cue('Start Match', 'double-elimination-match');
  }
  return cue('Enter Song Selection', match.isGrandFinal ? 'grand-final-announcement' : 'song-selection', { matchId: match.id, songSlot: 0 });
}
