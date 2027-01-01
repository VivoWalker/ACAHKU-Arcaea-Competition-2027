// Only suggest an action. Scores and clock updates never put a result on air.
function productionStep(state) {
  const { scene, qualifier: q, tournament: t, derived: d } = state;
  const match = t.matches.find(m => m.id === t.currentMatchId);
  const go = (label, tab) => ({ label, tab });
  const cue = (label, target, extra = {}) => ({ label, scene: target, ...extra });
  const bracket = cue('Show Bracket', 'bracket', { stage: 'double-elimination' });
  if (scene === 'intermission' && state.stage === 'qualifier' && !q.seededTop8.length) {
    if (q.drawnAt == null) return go('Set Up Roster & Draw', 'qualifiers');
    const resume = state.broadcast?.resumeQualifier;
    if (resume?.tieId && resume.tieId === d.tie?.id)
      return cue('Resume Tiebreak', d.tie.confirmed ? 'qualifier-result' : 'qualifier-waiting',
        { tieId:d.tie.id, tieGroup:resume.tieGroup });
    if (d.tie && !d.tie.confirmed) return cue('Resume Tiebreak', 'qualifier-tiebreak-announcement', { tieId:d.tie.id });
    const same = resume && !resume.tieId && resume.round === q.activeRound &&
      resume.group === q.currentGroupIndex && resume.slot === q.currentSongSlot;
    const target = same && ['qualifier-processing','qualifier-result','qualifier-standings'].includes(resume.scene)
      ? resume.scene : 'qualifier-waiting';
    return cue('Resume Qualifiers', target, { stage:'qualifier' });
  }
  if (['intermission', 'final-standings'].includes(scene)) return bracket;
  // Seeding moves the engine to DE while the last qualifier scene stays on air.
  if (q.seededTop8.length && (scene.startsWith('qualifier-') || state.stage === 'qualifier'))
    return cue('Start Intermission', 'intermission');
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
  const qualifier = state.stage === 'qualifier';
  const tie = d?.tie;
  const rank = d?.qualifierRankings?.[d.activeRound];
  const required = qualifier ? rank?.tiedPlayerIds?.length && rank.rows.every(r => r.dq || r.songsPlayed === 3)
    : match?.status !== 'completed' && d?.matchEvaluations?.[match?.id]?.tiebreakRequired;
  if (tie && (!tie.confirmed || tie.onAir)) {
    const prefix = qualifier ? 'qualifier-' : 'double-elimination-';
    const next = (label, suffix, tieGroup = tie.index) => cue(label, prefix + suffix, { tieId: tie.id, tieGroup });
    if (!tie.onAir) return next('Announce Tiebreak', 'tiebreak-announcement');
    if (scene === 'qualifier-result' || scene === 'song-result') {
      return qualifier ? cue('Return to Standings', 'qualifier-standings') : cue('Show Match Result', 'result');
    }
    if (tie.confirmed) return cue('Show Tiebreak Result', qualifier ? 'qualifier-result' : 'song-result', { tieId: tie.id });
    if (scene === prefix + 'tiebreak-announcement') return next('Prepare Tiebreak', 'waiting');
    if (scene === prefix + 'waiting') return next('Start Tiebreak', 'match');
    if (scene === prefix + 'match') return next('Check Tiebreak Scores', 'processing');
    const missing = tie.groups[tie.index].some(id => tie.scores[tie.ids.indexOf(id)] == null);
    if (!missing && tie.index + 1 < tie.groups.length) return next('Prepare Next Tiebreak Group', 'waiting', tie.index + 1);
    return tie.scores.every(Number.isFinite) ? { label: 'Confirm Tiebreak Scores', confirmTie: true }
      : { label: 'Enter Tiebreak Scores', scores: true };
  }
  if (required && ['qualifier-standings', 'result', 'bracket'].includes(scene)) {
    return { label: d.nextTieSong ? 'Select Tiebreaker' : 'Draw Tiebreaker', addTie: true };
  }
  if (state.stage === 'qualifier') {
    if (scene === 'qualifier-standings' && d.activeRound === 'groupA' && d.groupAReady &&
        d.qualifierRankings.groupB.rows.some(row => !row.dq) &&
        !d.qualifierRankings.groupB.rows.some(row => row.songsPlayed))
      return cue('Start Group B', 'qualifier-waiting', { startGroupB:true });
    if (d.canStartRevival) {
      return cue('Start Revival Round', 'qualifier-waiting', { startRevival: true });
    }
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
  if (scene === 'result' && match.status !== 'completed' && d?.matchEvaluations?.[match.id]?.reason === 'tiebreak')
    return { label: 'Confirm Match Result', completeTie: true };
  if (scene === 'result' && match.status !== 'completed') return go('Confirm Match Result', 'bracket');
  if (match.status === 'completed' && match.isGrandFinal) return cue('Show Final Standings', 'final-standings');
  if (match.status === 'completed') return bracket.scene === scene ? go('Select Next Match', 'bracket') : bracket;
  if (!match.players.every(Boolean)) return go('Select Match', 'bracket');
  if (!match.isGrandFinal && ['bracket', 'match-call'].includes(scene) && !match.tiebreaks.length) {
    const call = state.broadcast?.matchCall;
    const called = scene === 'match-call' && call?.id === match.id &&
      match.players.every((id,i) => id === call.players[i]);
    return cue(called ? 'Start Song Selection' : 'Call Next Match', called ? 'song-selection' : 'match-call',
      { matchId: match.id, songSlot: 0, stage: 'double-elimination' });
  }
  const slot = t.currentSongSlot;
  const ready = cue('Match Ready', 'double-elimination-waiting');
  if (match.isGrandFinal) {
    if (scene === 'grand-final-announcement' && slot === 2)
      return match.songSelection.hostRevealed
        ? { ...ready, matchId:match.id, songSlot:2 } : go('Wait for Host to Reveal Track 3', 'songs');
    if (scene === 'song-vote') {
      if (match.songs[0] && match.songs[1]) return { ...ready, matchId:match.id, songSlot:0 };
      const vote = state.vote;
      if (vote?.phase === 'Draft') return go(vote.seconds ? 'Review Voting Setup' : 'Set Up Voting', 'songs');
      if (vote?.phase === 'Open') return go('Monitor Live Voting', 'songs');
      if (vote?.phase === 'Verifying') return go('Check Vote Verification', 'songs');
      if (vote?.phase === 'Manual') return go('Select Audience Tracks', 'songs');
      if (vote?.phase === 'Ready' && vote.tie?.length && !vote.picks) return go('Review MC Ruling', 'songs');
      return go('Confirm Audience Tracks', 'songs');
    }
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
    if (!match.isGrandFinal && !match.songSelection.hostRevealed) {
      return { label: 'Start Host Choice', startHostChoice: match.id, waitUntil: match.songSelection.p2PreviewUntil };
    }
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
