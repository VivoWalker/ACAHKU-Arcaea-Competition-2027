import charts from './event-charts.json' with { type: 'json' };
import { randomUUID } from 'node:crypto';
import { ScoreRules } from './load-umd.js';

export const SCHEMA_VERSION = 'arcaea-tournament-v1';
export const DIFFICULTIES = Object.freeze([...ScoreRules.DIFFICULTIES]);

export const SCENES = Object.freeze([
  { id: 'start', overlay: 'public/overlay/start.html', role: 'Event Title & Hero Standby', arcaeaLayout: 'Hero Standby Poster (StandbyScene) + Event Metadata' },
  { id: 'rules-briefing', overlay: 'public/overlay/live.html?scene=rules-briefing', role: 'Tournament Rules Briefing', arcaeaLayout: 'TopBar + Step Walkthrough & Animated Diagrams' },
  { id: 'intermission', overlay: 'public/overlay/intermission.html', role: 'Break Poster & Schedule', arcaeaLayout: 'Intermission Poster (StandbyScene) + Live Countdown' },
  { id: 'qualifier-standings', overlay: 'public/overlay/live.html?scene=qualifier-standings', role: 'Qualifier Standings', arcaeaLayout: 'Top four + rotating rankings' },
  { id: 'qualifier-waiting', overlay: 'public/overlay/qualifier-waiting.html', role: 'Qualifier Queue Lobby', arcaeaLayout: 'TopBar + 2–3 Player LinkPlay Queue + Seed Board' },
  { id: 'double-elimination-waiting', overlay: 'public/overlay/double-elimination-waiting.html', role: '1v1 Match Lobby', arcaeaLayout: 'TopBar + Dual Player Scorecards + 3-Song Match Preview & Difficulty Badges' },
  { id: 'qualifier-match', overlay: 'public/overlay/qualifier-match.html', role: '2–3 Player LinkPlay Qualifier HUD', arcaeaLayout: 'TopBar + 4:3 Webcam Cutouts + LinkPlay Player Bars' },
  { id: 'qualifier-result', overlay: 'public/overlay/live.html?scene=qualifier-result', role: 'Qualifier Track Result', arcaeaLayout: 'Link Play order + single-track scores, grades and judgements' },
  { id: 'qualifier-processing', overlay: 'public/overlay/qualifier-processing.html', role: 'Qualifier Calculation Standby', arcaeaLayout: 'TopBar + Score Calculation Pulse Card' },
  { id: 'double-elimination-processing', overlay: 'public/overlay/double-elimination-processing.html', role: '1v1 Score Verification', arcaeaLayout: 'TopBar + Score Verification Pulse Card' },
  { id: 'double-elimination-match', overlay: 'public/overlay/double-elimination-match.html', role: '1v1 Live Match Scoreboard', arcaeaLayout: 'TopBar + roomplayer-basic P1/P2 + #capture-mask + Lower Pill' },
  { id: 'song-result', overlay: 'public/overlay/song-result.html', role: 'Single-Track Detailed Result', arcaeaLayout: 'TopBar + Track Art & Judgements + Dual Result Cards with Wireframe Diamond Badges' },
  { id: 'result', overlay: 'public/overlay/result.html', role: 'Match Winner Announcement', arcaeaLayout: 'TopBar + Dual 3-Song Cumulative Comparison + Track Breakdown' },
  { id: 'qualifier-tiebreak-announcement', overlay: 'public/overlay/qualifier-tiebreak-announcement.html', role: 'Qualifier Tiebreak Reveal', arcaeaLayout: 'TopBar + Tiebreak Jacket Card + Competitor Nameplate Strip' },
  { id: 'double-elimination-tiebreak-announcement', overlay: 'public/overlay/double-elimination-tiebreak-announcement.html', role: '1v1 Tiebreak Reveal', arcaeaLayout: 'TopBar + Tiebreak Jacket Card + 1v1 VS Nameplate Strip' },
  { id: 'bracket', overlay: 'public/overlay/bracket.html', role: 'Double Elimination Tree', arcaeaLayout: 'TopBar + 14-Match Seeded Double Elimination Tree' },
  { id: 'match-call', overlay: 'public/overlay/live.html', role: 'Double Elimination Call', arcaeaLayout: 'Bracket pair to Song Selection' },
  { id: 'song-selection', overlay: 'public/overlay/song-selection.html', role: 'Live Ban/Pick Stage', arcaeaLayout: 'TopBar + 8-Song Pool Grid + Ban/Pick Footer & 3-Song Lineup' },
  { id: 'song-vote', overlay: 'public/overlay/live.html?scene=song-vote', role: 'Grand Final Song Vote', arcaeaLayout: 'TopBar + In-Person Song Vote Live Ranking' },
  { id: 'grand-final-announcement', overlay: 'public/overlay/grand-final-announcement.html', role: 'Grand Final Pool Reveal', arcaeaLayout: 'TopBar + 8-Song Pool + Audience Picks & Secret Track Lineup' },
  { id: 'grand-final-totals', overlay: 'public/overlay/grand-final-totals.html', role: 'GF Provisional Cumulative Totals', arcaeaLayout: 'TopBar + Dual Provisional Totals + 3-Track Breakdown' },
  { id: 'grand-final-video', overlay: 'public/overlay/grand-final-video.html', role: 'GF Tiebreaker / Secret Song PV', arcaeaLayout: 'TopBar + Secret Host Track Video / Beyond Reveal Stage' },
  { id: 'final-standings', overlay: 'public/overlay/final-standings.html', role: 'Final Podium & Tournament Ranking', arcaeaLayout: 'TopBar + Champion Spotlight + 2nd–8th Placement Board' },
  { id: 'live', overlay: 'public/overlay/live.html', role: 'Master OBS Scene Router', arcaeaLayout: 'Dynamic router switching all 23 broadcast scenes via arcaea-overlay.css + ArcaeaMotion' },
]);

export const MATCH_DEFINITIONS = Object.freeze([
  { id: 'W-R1-M1', round: 'R1', roundLabel: "Winners' R1", bracket: 'winners', order: 1, title: "Winners' R1 · Match 1", seedMatchup: [1, 8] },
  { id: 'W-R1-M2', round: 'R1', roundLabel: "Winners' R1", bracket: 'winners', order: 2, title: "Winners' R1 · Match 2", seedMatchup: [2, 7] },
  { id: 'W-R1-M3', round: 'R1', roundLabel: "Winners' R1", bracket: 'winners', order: 3, title: "Winners' R1 · Match 3", seedMatchup: [3, 6] },
  { id: 'W-R1-M4', round: 'R1', roundLabel: "Winners' R1", bracket: 'winners', order: 4, title: "Winners' R1 · Match 4", seedMatchup: [4, 5] },
  { id: 'W-R2-M1', round: 'R2', roundLabel: "Winners' R2", bracket: 'winners', order: 5, title: "Winners' R2 · Match 1" },
  { id: 'W-R2-M2', round: 'R2', roundLabel: "Winners' R2", bracket: 'winners', order: 6, title: "Winners' R2 · Match 2" },
  { id: 'L-R1-M1', round: 'R2', roundLabel: "Losers' Entry", bracket: 'losers', order: 7, title: "Losers' Entry · Match 1" },
  { id: 'L-R1-M2', round: 'R2', roundLabel: "Losers' Entry", bracket: 'losers', order: 8, title: "Losers' Entry · Match 2" },
  { id: 'W-F', round: 'R3', roundLabel: "Winners' Final", bracket: 'winners', order: 9, title: "Winners' Bracket Final" },
  { id: 'L-R2-M1', round: 'R3', roundLabel: "Losers' R2", bracket: 'losers', order: 10, title: "Losers' R2 · Match 1" },
  { id: 'L-R2-M2', round: 'R3', roundLabel: "Losers' R2", bracket: 'losers', order: 11, title: "Losers' R2 · Match 2" },
  { id: 'L-R3', round: 'R4', roundLabel: "Losers' R3", bracket: 'losers', order: 12, title: "Losers' Bracket R3" },
  { id: 'L-F', round: 'R5', roundLabel: "Losers' Final", bracket: 'losers', order: 13, title: "Losers' Bracket Final" },
  { id: 'GF', round: 'R6', roundLabel: 'Grand Final', bracket: 'grand-final', order: 14, title: 'Grand Final', isGrandFinal: true },
]);

export const ACAHKU_MIGRATION_MAP = Object.freeze({
  keep_untouched: [
    'test/server.test.js',
  ],
  replace_or_augment: [
    { target: 'public/assets/fonts/*', source: 'integration_kit/public/assets/fonts/*' },
    { target: 'public/assets/ui/*', source: 'integration_kit/public/assets/ui/*' },
    { target: 'public/assets/arcaea/*', source: 'integration_kit/public/assets/arcaea/*' },
    { target: 'public/overlay/arcaea-overlay.css', source: 'integration_kit/public/overlay/arcaea-overlay.css' },
    { target: 'public/js/*', source: 'integration_kit/public/js/*' },
    { target: 'lib/arcaea-tournament-schema.js', source: 'integration_kit/lib/arcaea-tournament-schema.js' },
  ],
});

export const DEFAULT_EVENT_PRIZES = Object.freeze([
  { place: '1st', label: 'Champion', prize: 'Arcaea Next Stage: Crossing Collection CD' },
  { place: '2nd', label: '1st Runner-up', prize: 'Arcaea Hikari Plushie' },
  { place: '3rd', label: '2nd Runner-up', prize: 'Arcaea Tairitsu Plushie' },
  { place: 'Top 8', label: 'Double Elimination Qualifiers', prize: 'Custom ACA Acrylic Quicksand Block' },
]);

export const DEFAULT_SONG_LIBRARY = Object.freeze(charts.map(({ preview, duration, ...song }) => song));

const previews = charts.map(({ id, preview, duration }) => ({ songId: id, path: preview, duration }));

export function createEmptyMatch(def, library = []) {
  // The workbook interleaves winners and losers differently from the bracket.
  // Keep the original order-based convention for older untagged libraries.
  const hostPick = def.isGrandFinal ? null : (
    library.find(s => s.pool === 'host' && s.hostMatchId === def.id) ??
    library.find(s => s.pool === 'host' && !s.hostMatchId && s.id === `host-${def.order}`)
  )?.id ?? null;
  return {
    id: def.id,
    round: def.round,
    roundLabel: def.roundLabel,
    bracket: def.bracket,
    order: def.order,
    title: def.title,
    isGrandFinal: Boolean(def.isGrandFinal),
    players: [null, null],
    seeds: [null, null],
    songs: [null, null, hostPick],
    scores: [
      [null, null, null],
      [null, null, null],
    ],
    judgements: [
      [null, null, null],
      [null, null, null],
    ],
    songSelection: {
      drawnPool: [],
      p1Ban: null,
      p2Ban: null,
      p1Pick: null,
      p2Pick: null,
      audiencePick1: null,
      audiencePick2: null,
      hostPick,
      hostRevealed: false,
    },
    tiebreaks: [],
    status: 'pending', // 'pending' | 'in-progress' | 'completed'
    winner: null, // 'p1' | 'p2' | null
    winnerId: null,
    loserId: null,
    forfeitWinner: null, // 'p1' | 'p2' | null
    forfeitReason: '',
  };
}

export function createDefaultArcaeaState(overrides) {
  const ov = overrides && typeof overrides === 'object' ? overrides : {};
  const library = Array.isArray(ov.library)
    ? structuredClone(ov.library)
    : structuredClone(DEFAULT_SONG_LIBRARY);

  const stage1Songs = library.filter((s) => s.pool === 'qualifier-s1').slice(0, 3).map((s) => s.id);
  const stage2Songs = library.filter((s) => s.pool === 'qualifier-s2').slice(0, 3).map((s) => s.id);

  const defaultMatches = MATCH_DEFINITIONS.map(def => createEmptyMatch(def, library));

  return {
    schemaVersion: SCHEMA_VERSION,
    eventId: ov.eventId || randomUUID(),
    revision: Number.isInteger(ov.revision) ? ov.revision : 0,
    updatedAt: ov.updatedAt || new Date().toISOString(),
    event: {
      title: 'ACAHKU Arcaea Competition 2027',
      subtitle: 'Session 2026–2027 · The Animation and Comics Association, HKU',
      date: '2027-01-16',
      time: '13:00 - 19:30',
      venue: 'UG103 (Competition) / UG104 (Spectator)',
      pic: 'YEUNG Yu Hei (Financial Secretary 2026–2027)',
      theme: 'conflict',
      prizes: structuredClone(DEFAULT_EVENT_PRIZES),
      ...(ov.event || {}),
    },
    scene: ov.scene || 'start',
    stage: ov.stage || 'qualifier',
    library,
    qualifier: {
      plan: 'auto',
      activeRound: 'stage1',
      stage1Songs,
      stage2Songs,
      batchSize: 3,
      currentGroupIndex: 0,
      currentSongSlot: 0,
      players: [],
      tiebreaks: [],
      seededTop8: [],
      ...(ov.qualifier || {}),
    },
    tournament: {
      currentMatchId: ov.currentMatchId || 'W-R1-M1',
      currentSongSlot: 0,
      matches: defaultMatches,
      ...(ov.tournament || {}),
    },
    matches: Array.isArray(ov.matches) ? ov.matches : undefined,
    currentMatchId: ov.currentMatchId || undefined,
    broadcast: {
      transition: 'shutter',
      countdown: { active: false, startedAt: null, durationMs: 4500, label: 'MATCH STARTING' },
      roulette: { active: false, startedAt: null, seed: null, poolSongIds: [], winnerSongId: null, label: 'RANDOM SONG POOL SELECTION' },
      processingMessage: 'Calculating Scores',
      // Retained for legacy snapshot compatibility; intermission intentionally omits note text.
      intermissionNote: '',
      standbyTimers: { start: null, intermission: null },
      briefing: null,
      showCaptureFrames: true,
      liveScores: {},
      cueSeq: 0,
      ...(!Array.isArray(ov.library) && { media: { songs: structuredClone(previews) } }),
      ...(ov.broadcast || {}),
    },
  };
}

function makeJudgementRecord(pure, shinyPure, far, lost, totalNotes, opts = {}) {
  const j = ScoreRules.normaliseJudgements({ pure, shinyPure, far, lost });
  const score = ScoreRules.computeScoreFromJudgements(j, totalNotes);
  return {
    ...j,
    totalNotes,
    score,
    hardMode: Boolean(opts.hardMode),
    easyMode: Boolean(opts.easyMode),
    gaugeFailed: Boolean(opts.gaugeFailed),
  };
}

export function createRehearsalDemoState() {
  const base = createDefaultArcaeaState({
    scene: 'double-elimination-match',
    stage: 'double-elimination',
  });

  const libMap = new Map(base.library.map((s) => [s.id, s]));
  const s1 = base.qualifier.stage1Songs.map((id) => libMap.get(id));
  const s2 = base.qualifier.stage2Songs.map((id) => libMap.get(id));

  const players = [
    { id: 'p1', checkInNo: 1, name: 'Hikari_Ace', uid: '108 442 910', partner: 'Hikari (Zero)', portrait: '/assets/placeholders/partner-light.svg', group: 'A', dq: false, s1Notes: [0, 2, 1], s2Notes: [0, 0, 0] },
    { id: 'p2', checkInNo: 2, name: 'Tairitsu_K', uid: '204 881 305', partner: 'Tairitsu (Grievous)', portrait: '/assets/placeholders/partner-conflict.svg', group: 'A', dq: false, s1Notes: [1, 3, 2], s2Notes: [0, 0, 0] },
    { id: 'p3', checkInNo: 3, name: 'Kou_Crimson', uid: '312 109 774', partner: 'Kou', portrait: '/assets/placeholders/partner-light.svg', group: 'A', dq: false, s1Notes: [2, 4, 4], s2Notes: [0, 0, 0] },
    { id: 'p4', checkInNo: 4, name: 'Saya_Horizon', uid: '449 520 118', partner: 'Saya', portrait: '/assets/placeholders/partner-conflict.svg', group: 'A', dq: false, s1Notes: [3, 6, 5], s2Notes: [0, 0, 0] },
    { id: 'p5', checkInNo: 5, name: 'Lethe_Mirror', uid: '517 293 840', partner: 'Lethe', portrait: '/assets/placeholders/partner-conflict.svg', group: 'B', dq: false, s1Notes: [7, 10, 9], s2Notes: [1, 2, 3] },
    { id: 'p6', checkInNo: 6, name: 'Lagrange_Arc', uid: '633 771 204', partner: 'Lagrange', portrait: '/assets/placeholders/partner-light.svg', group: 'B', dq: false, s1Notes: [9, 12, 11], s2Notes: [2, 4, 5] },
    { id: 'p7', checkInNo: 7, name: 'Maya_Insight', uid: '741 004 982', partner: 'Maya', portrait: '/assets/placeholders/partner-conflict.svg', group: 'B', dq: false, s1Notes: [11, 14, 15], s2Notes: [4, 5, 6] },
    { id: 'p8', checkInNo: 8, name: 'Shirahime_L', uid: '890 612 441', partner: 'Shirahime', portrait: '/assets/placeholders/partner-light.svg', group: 'B', dq: false, s1Notes: [14, 17, 18], s2Notes: [5, 7, 8] },
  ];

  base.qualifier.players = players.map((p, idx) => {
    const stage1Judgements = s1.map((song, si) => {
      const far = p.s1Notes[si];
      const lost = idx >= 4 ? si : 0;
      const pure = song.totalNotes - far - lost;
      const shinyPure = Math.max(0, pure - (idx + 2 + si * 3));
      return makeJudgementRecord(pure, shinyPure, far, lost, song.totalNotes);
    });
    const stage2Judgements = idx >= 4
      ? s2.map((song, si) => {
          const far = p.s2Notes[si];
          const lost = si === 2 && idx >= 6 ? 1 : 0;
          const pure = song.totalNotes - far - lost;
          const shinyPure = Math.max(0, pure - (idx + si * 2));
          return makeJudgementRecord(pure, shinyPure, far, lost, song.totalNotes);
        })
      : [null, null, null];

    return {
      id: p.id,
      checkInNo: p.checkInNo,
      name: p.name,
      uid: p.uid,
      partner: p.partner,
      portrait: p.portrait,
      group: p.group,
      dq: p.dq,
      scores: {
        stage1: stage1Judgements.map((j) => (j ? j.score : null)),
        revival: stage2Judgements.map((j) => (j ? j.score : null)),
        groupA: stage1Judgements.map((j) => (j ? j.score : null)),
        groupB: stage2Judgements.map((j) => (j ? j.score : null)),
      },
      judgements: {
        stage1: stage1Judgements,
        revival: stage2Judgements,
        groupA: stage1Judgements,
        groupB: stage2Judgements,
      },
    };
  });

  base.qualifier.seededTop8 = players.map((p, i) => ({ playerId: p.id, seed: i + 1 }));

  // Seed R1 matches: 1v8, 2v7, 3v6, 4v5
  const pairSeed = [
    ['W-R1-M1', 0, 7],
    ['W-R1-M2', 1, 6],
    ['W-R1-M3', 2, 5],
    ['W-R1-M4', 3, 4],
  ];
  for (const [id, i1, i2] of pairSeed) {
    const m = base.tournament.matches.find((item) => item.id === id);
    m.players = [players[i1].id, players[i2].id];
    m.seeds = [i1 + 1, i2 + 1];
  }

  // Configure active rehearsal match W-R1-M1 (1v8) with 8 drawn songs, Ban/Pick, and Track 1+2 completed
  const active = base.tournament.matches.find((m) => m.id === 'W-R1-M1');
  active.status = 'in-progress';
  active.songSelection = {
    drawnPool: ['de-3', 'de-5', 'de-6', 'de-8', 'de-9', 'de-13', 'de-11', 'de-14'],
    p1Ban: 'de-5',
    p2Ban: 'de-11',
    p1Pick: 'de-3',
    p2Pick: 'de-8',
    audiencePick1: null,
    audiencePick2: null,
    hostPick: active.songSelection.hostPick,
    hostRevealed: true,
  };
  active.songs = ['de-3', 'de-8', active.songSelection.hostPick];
  const track1 = libMap.get('de-3');
  const track2 = libMap.get('de-8');
  const result = (track, far, lost, dim) => {
    const pure = track.totalNotes - far - lost;
    return makeJudgementRecord(pure, pure - dim, far, lost, track.totalNotes);
  };
  const p1t1 = result(track1, 2, 0, 8);
  const p2t1 = result(track1, 9, 1, 24);
  const p1t2 = result(track2, 3, 0, 11);
  const p2t2 = result(track2, 8, 2, 20);
  active.scores = [
    [p1t1.score, p1t2.score, null],
    [p2t1.score, p2t2.score, null],
  ];
  active.judgements = [
    [p1t1, p1t2, null],
    [p2t1, p2t2, null],
  ];
  base.tournament.currentMatchId = 'W-R1-M1';
  base.tournament.currentSongSlot = 1;

  return base;
}

export function validateArcaeaState(state) {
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

  const matchList = Array.isArray(state.matches)
    ? state.matches
    : (Array.isArray(state.tournament?.matches) ? state.tournament.matches : []);
  matchList.forEach((m, mi) => {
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

  return { valid: errors.length === 0, errors };
}

export function toArcaeaOverlayPayload(acahkuState) {
  const st = acahkuState || {};
  const matches = st.tournament?.matches || st.matches || [];
  const matchId = st.tournament?.currentMatchId || st.currentMatchId;
  const activeMatch = matches.find((m) => m.id === matchId) || matches[0] || null;
  const libMap = new Map((st.library || []).map((song) => [song.id, song]));

  const playerLookup = (pid) => {
    if (!pid) return { id: 'tbd', name: 'TBD' };
    const q = st.qualifier?.players || [];
    return q.find((p) => p.id === pid) || { id: pid, name: pid };
  };

  let scoreboard = null;
  if (activeMatch) {
    const p1Id = activeMatch.players?.[0];
    const p2Id = activeMatch.players?.[1];
    const p1 = playerLookup(p1Id);
    const p2 = playerLookup(p2Id);
    const row0 = activeMatch.scores?.[0] || [];
    const row1 = activeMatch.scores?.[1] || [];
    const p1NonNull = row0.filter((v) => v !== null && v !== undefined);
    const p2NonNull = row1.filter((v) => v !== null && v !== undefined);
    const p1Latest = p1NonNull.length ? p1NonNull[p1NonNull.length - 1] : 0;
    const p2Latest = p2NonNull.length ? p2NonNull[p2NonNull.length - 1] : 0;
    const p1Total = p1NonNull.reduce((acc, v) => acc + v, 0);
    const p2Total = p2NonNull.reduce((acc, v) => acc + v, 0);
    const diff = p1Latest - p2Latest;
    const totalDiff = p1Total - p2Total;
    const songs = (activeMatch.songs || []).map((sid) => {
      if (!sid) return null;
      const songObj = typeof sid === 'string' ? libMap.get(sid) : sid;
      return songObj || { id: String(sid), title: String(sid), difficulty: 'FTR', level: '10' };
    });

    scoreboard = {
      matchId: activeMatch.id,
      diffFormatted: ScoreRules.formatScoreDiff(diff),
      totalDiffFormatted: ScoreRules.formatScoreDiff(totalDiff),
      p1: {
        id: p1.id,
        name: p1.name,
        seed: activeMatch.seeds?.[0] || null,
        portrait: p1.portrait || '/assets/placeholders/partner-light.svg',
        score: p1Latest,
        totalScore: p1Total,
        leading: p1Total >= p2Total,
      },
      p2: {
        id: p2.id,
        name: p2.name,
        seed: activeMatch.seeds?.[1] || null,
        portrait: p2.portrait || '/assets/placeholders/partner-conflict.svg',
        score: p2Latest,
        totalScore: p2Total,
        leading: p2Total > p1Total,
      },
      songs,
    };
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    scene: st.scene || 'start',
    stage: st.stage || 'qualifier',
    theme: st.event?.theme || 'conflict',
    eventTitle: st.event?.title || 'ACAHKU Arcaea Competition 2027',
    scoreboard,
  };
}

// Apply to owned state only. Older roster exports can include either spelling.
export function stripPlayerRatings(state) {
  for (const rows of [state.qualifier?.players, state.broadcast?.standings?.reveal?.snapshot?.rows]) {
    if (!Array.isArray(rows)) continue;
    for (const player of rows) {
      if (!player || typeof player !== 'object') continue;
      delete player.ptt;
      delete player.PTT;
      delete player.potential;
    }
  }
  return state;
}
