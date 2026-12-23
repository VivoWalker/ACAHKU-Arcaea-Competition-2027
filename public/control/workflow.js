// Only suggest an action. Scores and clock updates never put a result on air.
function productionStep(state) {
  const { scene, qualifier: q, tournament: t, derived: d } = state;
  const match = t.matches.find(m => m.id === t.currentMatchId);
  const go = (label, tab) => ({ label, tab });
  const cue = (label, target, extra = {}) => ({ label, scene: target, ...extra });
  const bracket = cue('顯示對陣表', 'bracket', { stage: 'double-elimination' });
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
    if (!group || q.drawnAt == null) return go('設定名單與抽籤', 'qualifiers');
    const slot = q.currentSongSlot;
    if (scene === 'qualifier-waiting') return cue('開始比賽', 'qualifier-match');
    if (scene === 'qualifier-match') return cue('統計成績', 'qualifier-processing');
    if (['qualifier-processing', 'qualifier-result', 'qualifier-standings'].includes(scene)) {
      if (group.players.some(p => !p.dq && p.scores[d.activeRound][slot] == null)) return { label:'輸入本曲成績', scores:true };
      if (scene === 'qualifier-processing') return cue('顯示本組單曲成績', 'qualifier-result');
      if (slot < 2) return cue('準備第 ' + (slot + 2) + ' 首', 'qualifier-waiting', { songSlot: slot + 1 });
      if (scene === 'qualifier-result' && group.players.some(p => !p.dq) &&
          group.players.every(p => p.dq || p.scores[d.activeRound].every(Number.isFinite))) {
        return cue('播放本組排名', 'qualifier-standings', { standingsView: 'reveal' });
      }
      if (q.currentGroupIndex + 1 < groups.length) {
        return cue('呼叫下一組', 'qualifier-waiting', { groupIndex: q.currentGroupIndex + 1, songSlot: 0 });
      }
      return go('核對排名與晉級', 'qualifiers');
    }
    return cue('預選賽準備', 'qualifier-waiting');
  }
  if (scene === 'bracket' && state.broadcast?.bracketPending) return bracket;
  if (scene === 'result' && match.status !== 'completed') return go('確認賽果', 'bracket');
  if (match.status === 'completed' && match.isGrandFinal) return cue('公布總排名', 'final-standings');
  if (match.status === 'completed') return bracket.scene === scene ? go('選擇下一場', 'bracket') : bracket;
  if (!match.players.every(Boolean)) return go('選擇場次', 'bracket');
  const slot = t.currentSongSlot;
  const ready = cue('比賽準備', 'double-elimination-waiting');
  if (match.isGrandFinal) {
    if (scene === 'grand-final-announcement' && slot === 2)
      return match.songSelection.hostRevealed
        ? { ...ready, matchId:match.id, songSlot:2 } : go('等待主持人手動揭曉第三首', 'songs');
    if (scene === 'song-vote') return match.songs[0] && match.songs[1]
      ? { ...ready, matchId:match.id, songSlot:0 } : go('確認觀眾票選的兩首曲目', 'songs');
    if (scene === 'grand-final-totals') {
      if (!match.scores.every(row => row[0] != null && row[1] != null)) return go('核對前兩首成績', 'bracket');
      return cue('返回 Spectator Room · 第三首準備', 'grand-final-announcement', { matchId:match.id, songSlot:2 });
    }
    if (scene === ready.scene && slot === 2 && !match.songSelection.hostRevealed)
      return go('等待主持人手動揭曉第三首', 'songs');
  }
  if (scene === 'double-elimination-match') return cue('統計成績', 'double-elimination-processing');
  if (scene === 'double-elimination-processing') {
    return match.scores.every(row => row[slot] != null)
      ? cue('顯示本曲成績', 'song-result') : { label:'輸入本曲成績', scores:true };
  }
  if (scene === 'song-result' && slot === 2) return cue('顯示三曲總成績', 'result');
  if (scene === 'song-result' && slot === 1 && match.isGrandFinal) return cue('前兩首總成績', 'grand-final-totals');
  if (scene === 'song-result') {
    const next = slot + 1;
    if (!match.songs[next]) return go('設定下一首', 'songs');
    return cue('準備下一首', ready.scene, { matchId: match.id, songSlot: next });
  }
  if (scene === 'grand-final-video') return ready;
  if (scene === 'song-selection') {
    if (!match.songs[0] || !match.songs[1]) return go('設定抽選與禁曲', 'songs');
    if (state.broadcast?.mediaCue?.matchId === match.id) return go('主持人選曲揭曉中', 'songs');
    if (!match.songSelection.hostRevealed) return go('公開主持人選曲', 'songs');
    return { ...ready, matchId: match.id, songSlot: 0 };
  }
  if (scene === 'grand-final-announcement') {
    return match.songs[0] && match.songs[1] ? { ...ready, matchId: match.id, songSlot: 0 } : go('設定抽選與禁曲', 'songs');
  }
  if (scene === ready.scene && !match.isGrandFinal && !match.songSelection.hostRevealed) {
    return go('公開主持人選曲', 'songs');
  }
  if (scene === ready.scene && match.songs[slot] && (slot !== 2 || match.songSelection.hostRevealed)) {
    return cue('開始比賽', 'double-elimination-match');
  }
  return cue('進入選曲', match.isGrandFinal ? 'grand-final-announcement' : 'song-selection', { matchId: match.id, songSlot: 0 });
}
