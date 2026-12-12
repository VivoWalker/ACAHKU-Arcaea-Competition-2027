import { randomUUID } from 'node:crypto';
import { ScoreRules } from './load-umd.js';

export const SCHEMA_VERSION = 'arcaea-tournament-v1';
export const DIFFICULTIES = Object.freeze([...ScoreRules.DIFFICULTIES]);

export const SCENES = Object.freeze([
  { id: 'start', overlay: 'public/overlay/start.html', role: 'Event Title & Hero Standby', arcaeaLayout: 'TopBar + Hero Crest + Proposal Rundown' },
  { id: 'intermission', overlay: 'public/overlay/intermission.html', role: 'Break Poster & Schedule', arcaeaLayout: 'TopBar + Frosted Glass Panel' },
  { id: 'arcaea-trailer', overlay: 'public/overlay/arcaea-trailer.html', role: 'Promo Video Slot', arcaeaLayout: 'Shutter Reveal + Full-Frame Media' },
  { id: 'qualifier-waiting', overlay: 'public/overlay/qualifier-waiting.html', role: 'Qualifier Queue Lobby', arcaeaLayout: 'TopBar + 4-Player LinkPlay Queue + Seed Board' },
  { id: 'double-elimination-waiting', overlay: 'public/overlay/double-elimination-waiting.html', role: '1v1 Match Lobby', arcaeaLayout: 'TopBar + Dual SideDialog + 3-Song Match Preview' },
  { id: 'qualifier-match', overlay: 'public/overlay/qualifier-match.html', role: '4-Player LinkPlay Qualifier HUD', arcaeaLayout: 'TopBar + 4 Capture Cutouts + LinkPlay Player Bars' },
  { id: 'qualifier-processing', overlay: 'public/overlay/qualifier-processing.html', role: 'Qualifier Calculation Standby', arcaeaLayout: 'TopBar + Processing Card + Loading Strip' },
  { id: 'double-elimination-processing', overlay: 'public/overlay/double-elimination-processing.html', role: '1v1 Score Verification', arcaeaLayout: 'TopBar + Processing Card + Spinner Diamond' },
  { id: 'double-elimination-match', overlay: 'public/overlay/double-elimination-match.html', role: '1v1 Live Match Scoreboard', arcaeaLayout: 'TopBar + roomplayer-basic P1/P2 + #capture-mask + Lower Pill' },
  { id: 'song-result', overlay: 'public/overlay/song-result.html', role: 'Single-Track Detailed Result', arcaeaLayout: 'Results Banner + Dual Results Cards + Rollup' },
  { id: 'result', overlay: 'public/overlay/result.html', role: 'Match Winner Announcement', arcaeaLayout: 'Clear Strike + Dual 3-Song Cumulative Comparison + Winner Pill' },
  { id: 'qualifier-tiebreak-announcement', overlay: 'public/overlay/qualifier-tiebreak-announcement.html', role: 'Qualifier Tiebreak Reveal', arcaeaLayout: 'Faceted Draw Roulette + Tied Players' },
  { id: 'double-elimination-tiebreak-announcement', overlay: 'public/overlay/double-elimination-tiebreak-announcement.html', role: '1v1 Tiebreak Reveal', arcaeaLayout: 'Shutter Transition + Tiebreak Roulette Card' },
  { id: 'bracket', overlay: 'public/overlay/bracket.html', role: 'Double Elimination Tree', arcaeaLayout: 'TopBar + 14-Match Seeded Double Elimination Tree' },
  { id: 'song-selection', overlay: 'public/overlay/song-selection.html', role: 'Live Ban/Pick Stage', arcaeaLayout: 'DifficultySelector + JacketStage + SongSelectionCell List' },
  { id: 'grand-final-announcement', overlay: 'public/overlay/grand-final-announcement.html', role: 'Grand Final Pool Reveal', arcaeaLayout: 'Beyond Theme + 8-Song Pool + Audience & Host Picks' },
  { id: 'grand-final-totals', overlay: 'public/overlay/grand-final-totals.html', role: 'GF Provisional Cumulative Totals', arcaeaLayout: 'TopBar + Dual Scoresection Compare' },
  { id: 'grand-final-video', overlay: 'public/overlay/grand-final-video.html', role: 'GF Tiebreaker / Secret Song PV', arcaeaLayout: 'Crystal Beam Sweep + Secret Host Track Reveal' },
  { id: 'final-standings', overlay: 'public/overlay/final-standings.html', role: 'Final Podium & Tournament Ranking', arcaeaLayout: 'TopBar + Official Prizes Podium + Top 8 Seed Board' },
  { id: 'live', overlay: 'public/overlay/live.html', role: 'Master OBS Scene Router', arcaeaLayout: 'Dynamic router switching all 19 scenes via arcaea-overlay.css + ArcaeaMotion' },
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
  { id: 'GF', round: 'R6', roundLabel: 'Grand Finals', bracket: 'grand-final', order: 14, title: 'Grand Finals', isGrandFinal: true },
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

export const DEFAULT_SONG_LIBRARY = Object.freeze([
  // Qualifier Stage 1 / Plan B Group A (3 songs)
  { id: 'q-s1-1', title: 'Shades of Light in a Transcendent Realm', artist: 'ak+q', bpm: '170', difficulty: 'FTR', level: '9', plus: false, constant: 9.1, totalNotes: 968, pool: 'qualifier-s1', art: '/assets/placeholders/jacket-light.svg', eligible: true },
  { id: 'q-s1-2', title: 'Chronostasis', artist: 'Kurokotei', bpm: '196', difficulty: 'FTR', level: '9', plus: false, constant: 9.3, totalNotes: 1024, pool: 'qualifier-s1', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'q-s1-3', title: 'Sheriruth', artist: 'Team Grimoire', bpm: '190', difficulty: 'FTR', level: '10', plus: false, constant: 10.0, totalNotes: 1244, pool: 'qualifier-s1', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  // Qualifier Revival / Plan B Group B (3 songs)
  { id: 'q-s2-1', title: 'Ignotus', artist: 'ak+q', bpm: '170', difficulty: 'FTR', level: '9', plus: false, constant: 9.5, totalNotes: 992, pool: 'qualifier-s2', art: '/assets/placeholders/jacket-light.svg', eligible: true },
  { id: 'q-s2-2', title: 'trappola bewitching', artist: 'gmtn.', bpm: '190', difficulty: 'FTR', level: '10', plus: false, constant: 10.1, totalNotes: 1180, pool: 'qualifier-s2', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'q-s2-3', title: 'Axium Crisis', artist: 'ak+q', bpm: '170', difficulty: 'FTR', level: '10', plus: true, constant: 10.7, totalNotes: 1218, pool: 'qualifier-s2', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  // Double Elimination Pool (12 songs; 8 randomly selected per match)
  { id: 'de-1', title: 'Fracture Ray', artist: 'Sakuzyo', bpm: '200', difficulty: 'FTR', level: '11', plus: false, constant: 11.2, totalNotes: 1279, pool: 'de-pool', art: '/assets/placeholders/jacket-light.svg', eligible: true },
  { id: 'de-2', title: 'Grievous Lady', artist: 'Team Grimoire vs Laur', bpm: '210', difficulty: 'FTR', level: '11', plus: false, constant: 11.2, totalNotes: 1450, pool: 'de-pool', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'de-3', title: 'Ether Strike', artist: 'Akira Complex', bpm: '172', difficulty: 'FTR', level: '10', plus: false, constant: 10.3, totalNotes: 1232, pool: 'de-pool', art: '/assets/placeholders/jacket-light.svg', eligible: true },
  { id: 'de-4', title: 'Cyaegha', artist: 'USAO', bpm: '200', difficulty: 'FTR', level: '10', plus: true, constant: 10.8, totalNotes: 1374, pool: 'de-pool', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'de-5', title: 'Halcyon', artist: 'xi', bpm: '191', difficulty: 'FTR', level: '10', plus: true, constant: 10.7, totalNotes: 1348, pool: 'de-pool', art: '/assets/placeholders/jacket-light.svg', eligible: true },
  { id: 'de-6', title: 'Ringed Genesis', artist: 'Edelritter', bpm: '175', difficulty: 'FTR', level: '10', plus: true, constant: 10.7, totalNotes: 1291, pool: 'de-pool', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'de-7', title: 'Dantalion', artist: 'Team Grimoire', bpm: '182', difficulty: 'FTR', level: '10', plus: true, constant: 10.9, totalNotes: 1412, pool: 'de-pool', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'de-8', title: 'World Vanquisher', artist: 'void (Mournfinale)', bpm: '170', difficulty: 'FTR', level: '10', plus: true, constant: 10.8, totalNotes: 1420, pool: 'de-pool', art: '/assets/placeholders/jacket-light.svg', eligible: true },
  { id: 'de-9', title: 'ouroboros -twin stroke of the end-', artist: 'Cranky VS MASAKI', bpm: '188', difficulty: 'FTR', level: '10', plus: true, constant: 10.7, totalNotes: 1520, pool: 'de-pool', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'de-10', title: 'Singularity', artist: 'ETIA.', bpm: '175', difficulty: 'FTR', level: '10', plus: true, constant: 10.7, totalNotes: 1258, pool: 'de-pool', art: '/assets/placeholders/jacket-eternal.svg', eligible: true },
  { id: 'de-11', title: 'PRAGMATISM -RESURRECTION-', artist: 'Laur', bpm: '174', difficulty: 'BYD', level: '11', plus: false, constant: 11.0, totalNotes: 1490, pool: 'de-pool', art: '/assets/placeholders/jacket-beyond.svg', eligible: true },
  { id: 'de-12', title: 'Lament Rain', artist: 'Ashrount vs. 打打だいず', bpm: '210', difficulty: 'ETR', level: '10', plus: true, constant: 10.8, totalNotes: 1338, pool: 'de-pool', art: '/assets/placeholders/jacket-eternal.svg', eligible: true },
  // Grand Finals Pool (8 songs; 2 audience picks + 1 host pick)
  { id: 'gf-1', title: 'Tempestissimo', artist: 't+pazolite', bpm: '231', difficulty: 'BYD', level: '11', plus: true, constant: 11.5, totalNotes: 1536, pool: 'gf-pool', art: '/assets/placeholders/jacket-beyond.svg', eligible: true },
  { id: 'gf-2', title: 'Aegleseeker', artist: 'Silentroom vs Frums', bpm: '234', difficulty: 'FTR', level: '11', plus: false, constant: 11.1, totalNotes: 1568, pool: 'gf-pool', art: '/assets/placeholders/jacket-light.svg', eligible: true },
  { id: 'gf-3', title: 'Pentiment', artist: 'Nothing But Requiem with Museo', bpm: '222', difficulty: 'BYD', level: '11', plus: false, constant: 11.4, totalNotes: 1620, pool: 'gf-pool', art: '/assets/placeholders/jacket-beyond.svg', eligible: true },
  { id: 'gf-4', title: 'Arcana Eden', artist: 'Team Grimoire vs Sakuzyo vs Laur', bpm: '215', difficulty: 'BYD', level: '11', plus: true, constant: 11.6, totalNotes: 1785, pool: 'gf-pool', art: '/assets/placeholders/jacket-beyond.svg', eligible: true },
  { id: 'gf-5', title: 'Infinite Strife,', artist: 'BlackYooh vs. siromaru', bpm: '190', difficulty: 'BYD', level: '10', plus: true, constant: 10.9, totalNotes: 1410, pool: 'gf-pool', art: '/assets/placeholders/jacket-beyond.svg', eligible: true },
  { id: 'gf-6', title: 'Abstruse Dilemma', artist: 'Ashrount', bpm: '228', difficulty: 'FTR', level: '11', plus: false, constant: 11.3, totalNotes: 1640, pool: 'gf-pool', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'gf-7', title: 'Designant.', artist: 'Designant', bpm: '200', difficulty: 'BYD', level: '11', plus: true, constant: 11.8, totalNotes: 1820, pool: 'gf-pool', art: '/assets/placeholders/jacket-beyond.svg', eligible: true },
  { id: 'gf-8', title: 'Testify', artist: 'void (Mournfinale) feat. 星熊南巫', bpm: '178', difficulty: 'BYD', level: '12', plus: false, constant: 12.0, totalNotes: 2221, pool: 'gf-pool', art: '/assets/placeholders/jacket-beyond.svg', eligible: true },
  // Tiebreak Songs
  { id: 'tb-1', title: 'Einherjar Joker', artist: 'DJ Genki', bpm: '222', difficulty: 'BYD', level: '10', plus: true, constant: 10.9, totalNotes: 1340, pool: 'tiebreak', art: '/assets/placeholders/jacket-beyond.svg', eligible: true },
  { id: 'tb-2', title: 'cyanine', artist: 'jioyi', bpm: '182', difficulty: 'FTR', level: '10', plus: false, constant: 10.5, totalNotes: 1192, pool: 'tiebreak', art: '/assets/placeholders/jacket-light.svg', eligible: true },
  { id: 'tb-3', title: 'SAIKYO STRONGER', artist: 'REDALiCE vs USAO', bpm: '205', difficulty: 'FTR', level: '11', plus: false, constant: 11.1, totalNotes: 1495, pool: 'tiebreak', art: '/assets/placeholders/jacket-conflict.svg', eligible: true },
  { id: 'tb-4', title: 'ALTER EGO', artist: 'Yuta Imai vs Qlarabelle', bpm: '165', difficulty: 'ETR', level: '11', plus: false, constant: 11.2, totalNotes: 1385, pool: 'tiebreak', art: '/assets/placeholders/jacket-eternal.svg', eligible: true },
]);

export function createEmptyMatch(def) {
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
    songs: [null, null, null],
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
      hostPick: null,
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

  const defaultMatches = MATCH_DEFINITIONS.map(createEmptyMatch);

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
      countdown: { active: false, startedAt: null, durationMs: 3700, label: 'MATCH STARTING' },
      roulette: { active: false, startedAt: null, seed: null, poolSongIds: [], winnerSongId: null, label: 'RANDOM SONG POOL SELECTION' },
      processingMessage: 'Verifying LinkPlay Results & Calculating Scores...',
      intermissionNote: 'Spectator Room UG104 Open · Warm-up tables available',
      showCaptureFrames: true,
      liveScores: {},
      cueSeq: 0,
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
    { id: 'p1', checkInNo: 1, name: 'Hikari_Ace', uid: '108 442 910', ptt: 12.74, partner: 'Hikari (Zero)', portrait: '/assets/placeholders/partner-light.svg', group: 'A', dq: false, s1Notes: [0, 2, 1], s2Notes: [0, 0, 0] },
    { id: 'p2', checkInNo: 2, name: 'Tairitsu_K', uid: '204 881 305', ptt: 12.69, partner: 'Tairitsu (Grievous)', portrait: '/assets/placeholders/partner-conflict.svg', group: 'A', dq: false, s1Notes: [1, 3, 2], s2Notes: [0, 0, 0] },
    { id: 'p3', checkInNo: 3, name: 'Kou_Crimson', uid: '312 109 774', ptt: 12.56, partner: 'Kou', portrait: '/assets/placeholders/partner-light.svg', group: 'A', dq: false, s1Notes: [2, 4, 4], s2Notes: [0, 0, 0] },
    { id: 'p4', checkInNo: 4, name: 'Saya_Horizon', uid: '449 520 118', ptt: 12.48, partner: 'Saya', portrait: '/assets/placeholders/partner-conflict.svg', group: 'A', dq: false, s1Notes: [3, 6, 5], s2Notes: [0, 0, 0] },
    { id: 'p5', checkInNo: 5, name: 'Lethe_Mirror', uid: '517 293 840', ptt: 12.39, partner: 'Lethe', portrait: '/assets/placeholders/partner-conflict.svg', group: 'B', dq: false, s1Notes: [7, 10, 9], s2Notes: [1, 2, 3] },
    { id: 'p6', checkInNo: 6, name: 'Lagrange_Arc', uid: '633 771 204', ptt: 12.31, partner: 'Lagrange', portrait: '/assets/placeholders/partner-light.svg', group: 'B', dq: false, s1Notes: [9, 12, 11], s2Notes: [2, 4, 5] },
    { id: 'p7', checkInNo: 7, name: 'Maya_Insight', uid: '741 004 982', ptt: 12.18, partner: 'Maya', portrait: '/assets/placeholders/partner-conflict.svg', group: 'B', dq: false, s1Notes: [11, 14, 15], s2Notes: [4, 5, 6] },
    { id: 'p8', checkInNo: 8, name: 'Shirahime_L', uid: '890 612 441', ptt: 12.05, partner: 'Shirahime', portrait: '/assets/placeholders/partner-light.svg', group: 'B', dq: false, s1Notes: [14, 17, 18], s2Notes: [5, 7, 8] },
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
      ptt: p.ptt,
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
    drawnPool: ['de-1', 'de-2', 'de-3', 'de-4', 'de-5', 'de-6', 'de-11', 'de-12'],
    p1Ban: 'de-2',
    p2Ban: 'de-11',
    p1Pick: 'de-1',
    p2Pick: 'de-4',
    audiencePick1: null,
    audiencePick2: null,
    hostPick: 'de-12',
    hostRevealed: false,
  };
  active.songs = ['de-1', 'de-4', 'de-12'];
  const track1 = libMap.get('de-1');
  const track2 = libMap.get('de-4');
  const p1t1 = makeJudgementRecord(1277, 1269, 2, 0, track1.totalNotes);
  const p2t1 = makeJudgementRecord(1269, 1245, 9, 1, track1.totalNotes);
  const p1t2 = makeJudgementRecord(1371, 1360, 3, 0, track2.totalNotes);
  const p2t2 = makeJudgementRecord(1364, 1344, 8, 2, track2.totalNotes);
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
    if (!pid) return { id: 'tbd', name: 'TBD', ptt: 12.5 };
    const q = st.qualifier?.players || [];
    return q.find((p) => p.id === pid) || { id: pid, name: pid, ptt: 12.5 };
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
        ptt: p1.ptt || 12.5,
        seed: activeMatch.seeds?.[0] || null,
        portrait: p1.portrait || '/assets/placeholders/partner-light.svg',
        score: p1Latest,
        totalScore: p1Total,
        leading: p1Total >= p2Total,
      },
      p2: {
        id: p2.id,
        name: p2.name,
        ptt: p2.ptt || 12.5,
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
