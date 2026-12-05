'use strict';

const { randomUUID } = require('node:crypto');
const ScoreRules = require('../public/js/arcaea-score-rules');

const SCHEMA_VERSION = 'arcaea-tournament-v1';
const DIFFICULTIES = Object.freeze([...ScoreRules.DIFFICULTIES]);

const SCENES = Object.freeze([
  { id: 'start', overlay: 'public/overlay/start.html', role: 'Event Title & Hero Standby', arcaeaLayout: 'TopBar + SideDialog / Countdown Crest' },
  { id: 'intermission', overlay: 'public/overlay/intermission.html', role: 'Break Poster & Schedule', arcaeaLayout: 'TopBar + Frosted Glass Panel' },
  { id: 'arcaea-trailer', overlay: 'public/overlay/arcaea-trailer.html', role: 'Promo Video Slot', arcaeaLayout: 'Shutter Reveal + Full-Frame Media' },
  { id: 'qualifier-waiting', overlay: 'public/overlay/qualifier-waiting.html', role: 'Qualifier Queue Lobby', arcaeaLayout: 'TopBar + 3-Seed Waiting Panel + Jacket' },
  { id: 'double-elimination-waiting', overlay: 'public/overlay/double-elimination-waiting.html', role: '1v1 Match Lobby', arcaeaLayout: 'TopBar + Dual SideDialog + Upcoming Song' },
  { id: 'qualifier-match', overlay: 'public/overlay/qualifier-match.html', role: '3-Player Live Qualifier HUD', arcaeaLayout: 'TopBar + 3 Capture Rects + Mini Player Bars' },
  { id: 'qualifier-processing', overlay: 'public/overlay/qualifier-processing.html', role: 'Qualifier Calculation Standby', arcaeaLayout: 'TopBar + Crystal Beam / Loading Strip' },
  { id: 'double-elimination-processing', overlay: 'public/overlay/double-elimination-processing.html', role: '1v1 Score Verification', arcaeaLayout: 'TopBar + Processing Card + Spinner Diamond' },
  { id: 'double-elimination-match', overlay: 'public/overlay/double-elimination-match.html', role: '1v1 Live Match Scoreboard', arcaeaLayout: 'TopBar + roomplayer-basic P1/P2 + #capture-mask + Lower Pill' },
  { id: 'song-result', overlay: 'public/overlay/song-result.html', role: 'Single-Track Detailed Result', arcaeaLayout: 'Results Banner + Dual Results Cards + Rollup' },
  { id: 'result', overlay: 'public/overlay/result.html', role: 'Match Winner Announcement', arcaeaLayout: 'Clear Strike + Dual Results Comparison + Winner Pill' },
  { id: 'qualifier-tiebreak-announcement', overlay: 'public/overlay/qualifier-tiebreak-announcement.html', role: 'Qualifier Tiebreak Reveal', arcaeaLayout: 'Faceted Draw Roulette + BYD/FTR Reveal' },
  { id: 'double-elimination-tiebreak-announcement', overlay: 'public/overlay/double-elimination-tiebreak-announcement.html', role: '1v1 Tiebreak Reveal', arcaeaLayout: 'Shutter Transition + Tiebreak Roulette Card' },
  { id: 'bracket', overlay: 'public/overlay/bracket.html', role: 'Double Elimination Tree', arcaeaLayout: 'TopBar + Chamfered Bracket Nodes' },
  { id: 'song-selection', overlay: 'public/overlay/song-selection.html', role: 'Live Ban/Pick Stage', arcaeaLayout: 'DifficultySelector + Pack Header + SongSelectionCell List' },
  { id: 'grand-final-announcement', overlay: 'public/overlay/grand-final-announcement.html', role: 'Grand Final Pool Reveal', arcaeaLayout: 'Beyond Theme + 3-Track SongSelectionCell Focus' },
  { id: 'grand-final-totals', overlay: 'public/overlay/grand-final-totals.html', role: 'GF Provisional Cumulative Totals', arcaeaLayout: 'TopBar + Dual Scoresection Compare' },
  { id: 'grand-final-video', overlay: 'public/overlay/grand-final-video.html', role: 'GF Tiebreaker / Secret Song PV', arcaeaLayout: 'Crystal Beam Sweep + Fullscreen Video + Shutter Exit' },
  { id: 'final-standings', overlay: 'public/overlay/final-standings.html', role: 'Final Podium & Tournament Ranking', arcaeaLayout: 'TopBar + SideDialog Podium + Seed Board' },
  { id: 'live', overlay: 'public/overlay/live.html', role: 'Master OBS Scene Router', arcaeaLayout: 'Dynamic router switching all 19 scenes via arcaea-overlay.css + ArcaeaMotion' },
]);

const ACAHKU_MIGRATION_MAP = Object.freeze({
  keep_untouched: [
    'server.js (Socket.IO room/namespace core)',
    'lib/store.js',
    'lib/data-directory-lock.js',
    'lib/pairing-attempts.js',
    'lib/pairing-credentials.js',
    'lib/obs-adapter.js',
    'lib/backup-index.js',
    'lib/backup-index-worker.js',
    'public/js/socket.js',
    'public/js/draft-storage.js',
    'public/js/media-warmup.js',
  ],
  replace_or_augment: [
    { target: 'public/assets/fonts/*', source: 'integration_kit/public/assets/fonts/*' },
    { target: 'public/assets/ui/fonts.css', source: 'integration_kit/public/assets/ui/fonts.css' },
    { target: 'public/assets/ui/judgements.css', source: 'integration_kit/public/assets/ui/judgements.css' },
    { target: 'public/assets/ui/song-card.css', source: 'integration_kit/public/assets/ui/song-card.css' },
    { target: 'public/assets/ui/song-selection.css', source: 'integration_kit/public/assets/ui/song-selection.css' },
    { target: 'public/overlay/common.css', source: 'Import integration_kit/public/overlay/arcaea-overlay.css' },
    { target: 'public/js/score-rules.js', source: 'Adapt using integration_kit/public/js/arcaea-score-rules.js' },
    { target: 'lib/default-state.js', source: 'Upgrade event/match/library structure using integration_kit/lib/arcaea-tournament-schema.js' },
    { target: 'lib/match-rules.js', source: 'Use ArcaeaScoreRules.compare (score -> shinyPure -> far) and matchDecision' },
    { target: 'lib/state-validation.js', source: 'Allow Arcaea scores up to 10,000,000 + totalNotes & difficulties PST/PRS/FTR/BYD/ETR' },
  ],
});

function createDefaultArcaeaState(overrides) {
  const ov = overrides && typeof overrides === 'object' ? overrides : {};
  return {
    schemaVersion: SCHEMA_VERSION,
    eventId: ov.eventId || randomUUID(),
    revision: Number.isInteger(ov.revision) ? ov.revision : 0,
    updatedAt: ov.updatedAt || new Date().toISOString(),
    event: {
      title: 'Arcaea Tournament Broadcast',
      subtitle: 'ACAHKU Competition 2026',
      date: '2026-11-07',
      venue: 'UG201',
      theme: 'conflict',
      ...(ov.event || {}),
    },
    scene: ov.scene || 'start',
    stage: ov.stage || 'qualifier',
    library: Array.isArray(ov.library) ? ov.library : [
      {
        id: 'arc-fracture-ray-ftr',
        title: 'Fracture Ray',
        artist: 'Sakuzyo',
        bpm: '200',
        difficulty: 'FTR',
        level: '11',
        constant: 11.2,
        totalNotes: 1279,
        art: '',
        eligible: true,
      },
    ],
    matches: Array.isArray(ov.matches) ? ov.matches : [],
    currentMatchId: ov.currentMatchId || null,
  };
}

function validateArcaeaState(state) {
  const errors = [];
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    return { valid: false, errors: ['State must be a plain object.'] };
  }
  if (state.schemaVersion !== SCHEMA_VERSION) {
    errors.push(`schemaVersion must equal "${SCHEMA_VERSION}".`);
  }
  if (!state.event || typeof state.event.title !== 'string' || !state.event.title.trim()) {
    errors.push('event.title must be a non-empty string.');
  }
  const validSceneIds = new Set(SCENES.map((s) => s.id));
  if (!validSceneIds.has(state.scene)) {
    errors.push(`Invalid scene "${state.scene}".`);
  }
  if (!Array.isArray(state.library)) {
    errors.push('library must be an array.');
  } else {
    state.library.forEach((song, idx) => {
      if (!song || typeof song.id !== 'string' || !song.id.trim()) {
        errors.push(`library[${idx}].id must be a non-empty string.`);
      }
      if (!DIFFICULTIES.includes(String(song?.difficulty || '').toUpperCase())) {
        errors.push(`library[${idx}].difficulty must be one of ${DIFFICULTIES.join(', ')}.`);
      }
      if (song?.totalNotes !== undefined && (!Number.isSafeInteger(song.totalNotes) || song.totalNotes < 1)) {
        errors.push(`library[${idx}].totalNotes must be a positive integer.`);
      }
    });
  }
  if (Array.isArray(state.matches)) {
    state.matches.forEach((m, mi) => {
      if (!m || !Array.isArray(m.scores) || m.scores.length !== 2) {
        errors.push(`matches[${mi}].scores must contain 2 player score arrays.`);
        return;
      }
      m.scores.forEach((row, pi) => {
        if (!Array.isArray(row)) {
          errors.push(`matches[${mi}].scores[${pi}] must be an array.`);
          return;
        }
        row.forEach((val, si) => {
          if (val !== null && !ScoreRules.validScore(val)) {
            errors.push(`matches[${mi}].scores[${pi}][${si}] is not a valid Arcaea score (${val}).`);
          }
        });
      });
    });
  }
  return { valid: errors.length === 0, errors };
}

function toArcaeaOverlayPayload(acahkuState) {
  const st = acahkuState || {};
  const matches = st.tournament?.matches || st.matches || [];
  const matchId = st.tournament?.currentMatchId || st.currentMatchId;
  const activeMatch = matches.find((m) => m.id === matchId) || matches[0] || null;
  const libMap = new Map((st.library || []).map((song) => [song.id, song]));

  const playerLookup = (pid) => {
    const q = st.qualifier?.players || [];
    return q.find((p) => p.id === pid) || { id: pid || 'tbd', name: pid || 'TBD', ptt: 12.5 };
  };

  let scoreboard = null;
  if (activeMatch) {
    const p1Id = activeMatch.players?.[0];
    const p2Id = activeMatch.players?.[1];
    const p1 = playerLookup(p1Id);
    const p2 = playerLookup(p2Id);
    const p1Latest = (activeMatch.scores?.[0] || []).slice(-1)[0] ?? 0;
    const p2Latest = (activeMatch.scores?.[1] || []).slice(-1)[0] ?? 0;
    const diff = p1Latest - p2Latest;
    const songs = (activeMatch.songs || []).map((sid) => {
      const songObj = typeof sid === 'string' ? libMap.get(sid) : sid;
      return songObj || { id: String(sid), title: String(sid), difficulty: 'FTR', level: '10' };
    });

    scoreboard = {
      matchId: activeMatch.id,
      diffFormatted: ScoreRules.formatScoreDiff(diff),
      p1: { name: p1.name, ptt: p1.ptt || 12.5, score: p1Latest, leading: p1Latest >= p2Latest },
      p2: { name: p2.name, ptt: p2.ptt || 12.5, score: p2Latest, leading: p2Latest > p1Latest },
      songs,
    };
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    scene: st.scene || 'start',
    stage: st.stage || 'qualifier',
    theme: st.event?.theme || 'conflict',
    eventTitle: st.event?.title || 'Arcaea Tournament Broadcast',
    scoreboard,
  };
}

module.exports = {
  SCHEMA_VERSION,
  DIFFICULTIES,
  SCENES,
  ACAHKU_MIGRATION_MAP,
  createDefaultArcaeaState,
  validateArcaeaState,
  toArcaeaOverlayPayload,
};
