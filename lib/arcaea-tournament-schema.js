import { randomUUID } from 'node:crypto';
import { ScoreRules } from './load-umd.js';

export const SCHEMA_VERSION = 'arcaea-tournament-v1';
export const DIFFICULTIES = Object.freeze([...ScoreRules.DIFFICULTIES]);

const SCENE_SPECS = [
  ['start', 'Event Title & Hero Standby', 'TopBar + Hero Crest + Proposal Rundown'],
  ['intermission', 'Break Poster & Schedule', 'TopBar + Frosted Glass Panel'],
  ['arcaea-trailer', 'Promo Video Slot', 'Shutter Reveal + Full-Frame Media'],
  ['qualifier-waiting', 'Qualifier Queue Lobby', 'TopBar + 4-Player LinkPlay Queue + Seed Board'],
  ['double-elimination-waiting', '1v1 Match Lobby', 'TopBar + Dual SideDialog + 3-Song Match Preview'],
  ['qualifier-match', '4-Player LinkPlay Qualifier HUD', 'TopBar + 4 Capture Cutouts + LinkPlay Player Bars'],
  ['qualifier-processing', 'Qualifier Calculation Standby', 'TopBar + Processing Card + Loading Strip'],
  ['double-elimination-processing', '1v1 Score Verification', 'TopBar + Processing Card + Spinner Diamond'],
  ['double-elimination-match', '1v1 Live Match Scoreboard', 'TopBar + roomplayer-basic P1/P2 + #capture-mask + Lower Pill'],
  ['song-result', 'Single-Track Detailed Result', 'Results Banner + Dual Results Cards + Rollup'],
  ['result', 'Match Winner Announcement', 'Clear Strike + Dual 3-Song Cumulative Comparison + Winner Pill'],
  ['qualifier-tiebreak-announcement', 'Qualifier Tiebreak Reveal', 'Faceted Draw Roulette + Tied Players'],
  ['double-elimination-tiebreak-announcement', '1v1 Tiebreak Reveal', 'Shutter Transition + Tiebreak Roulette Card'],
  ['bracket', 'Double Elimination Tree', 'TopBar + 14-Match Seeded Double Elimination Tree'],
  ['song-selection', 'Live Ban/Pick Stage', 'DifficultySelector + JacketStage + SongSelectionCell List'],
  ['grand-final-announcement', 'Grand Final Pool Reveal', 'Beyond Theme + 8-Song Pool + Audience & Host Picks'],
  ['grand-final-totals', 'GF Provisional Cumulative Totals', 'TopBar + Dual Scoresection Compare'],
  ['grand-final-video', 'GF Tiebreaker / Secret Song PV', 'Crystal Beam Sweep + Secret Host Track Reveal'],
  ['final-standings', 'Final Podium & Tournament Ranking', 'TopBar + Official Prizes Podium + Top 8 Seed Board'],
  ['live', 'Master OBS Scene Router', 'Dynamic router switching all 19 scenes via arcaea-overlay.css + ArcaeaMotion'],
];

export const SCENES = Object.freeze(SCENE_SPECS.map(([id, role, arcaeaLayout]) => ({ id, overlay: `public/overlay/${id}.html`, role, arcaeaLayout })));
const VALID_SCENE_IDS = new Set(SCENES.map((s) => s.id));

export const MATCH_DEFINITIONS = Object.freeze([
  ['W-R1-M1', 'R1', "Winners' R1", 'winners', 1, "Winners' R1 · Match 1", [1, 8]],
  ['W-R1-M2', 'R1', "Winners' R1", 'winners', 2, "Winners' R1 · Match 2", [2, 7]],
  ['W-R1-M3', 'R1', "Winners' R1", 'winners', 3, "Winners' R1 · Match 3", [3, 6]],
  ['W-R1-M4', 'R1', "Winners' R1", 'winners', 4, "Winners' R1 · Match 4", [4, 5]],
  ['W-R2-M1', 'R2', "Winners' R2", 'winners', 5, "Winners' R2 · Match 1"],
  ['W-R2-M2', 'R2', "Winners' R2", 'winners', 6, "Winners' R2 · Match 2"],
  ['L-R1-M1', 'R2', "Losers' Entry", 'losers', 7, "Losers' Entry · Match 1"],
  ['L-R1-M2', 'R2', "Losers' Entry", 'losers', 8, "Losers' Entry · Match 2"],
  ['W-F', 'R3', "Winners' Final", 'winners', 9, "Winners' Bracket Final"],
  ['L-R2-M1', 'R3', "Losers' R2", 'losers', 10, "Losers' R2 · Match 1"],
  ['L-R2-M2', 'R3', "Losers' R2", 'losers', 11, "Losers' R2 · Match 2"],
  ['L-R3', 'R4', "Losers' R3", 'losers', 12, "Losers' Bracket R3"],
  ['L-F', 'R5', "Losers' Final", 'losers', 13, "Losers' Bracket Final"],
  ['GF', 'R6', 'Grand Finals', 'grand-final', 14, 'Grand Finals', null, true],
].map(([id, round, roundLabel, bracket, order, title, seedMatchup, isGrandFinal]) => ({
  id, round, roundLabel, bracket, order, title,
  ...(seedMatchup ? { seedMatchup } : {}), ...(isGrandFinal ? { isGrandFinal: true } : {}),
})));

export const ACAHKU_MIGRATION_MAP = Object.freeze({
  keep_untouched: ['test/server.test.js'],
  replace_or_augment: [
    'public/assets/fonts/*', 'public/assets/ui/*', 'public/assets/arcaea/*',
    'public/overlay/arcaea-overlay.css', 'public/js/*', 'lib/arcaea-tournament-schema.js',
  ].map((p) => ({ target: p, source: `integration_kit/${p}` })),
});

export const DEFAULT_EVENT_PRIZES = Object.freeze([
  { place: '1st', label: 'Champion', prize: 'Arcaea Next Stage: Crossing Collection CD' },
  { place: '2nd', label: '1st Runner-up', prize: 'Arcaea Hikari Plushie' },
  { place: '3rd', label: '2nd Runner-up', prize: 'Arcaea Tairitsu Plushie' },
  { place: 'Top 8', label: 'Double Elimination Qualifiers', prize: 'Custom ACA Acrylic Quicksand Block' },
]);

const ART = { light: 'jacket-light', conflict: 'jacket-conflict', beyond: 'jacket-beyond', eternal: 'jacket-eternal' };
const SONG_TUPLES = [
  ['q-s1-1', 'Shades of Light in a Transcendent Realm', 'ak+q', '170', 'FTR', '9', 9.1, 968, 'qualifier-s1', 'light'],
  ['q-s1-2', 'Chronostasis', 'Kurokotei', '196', 'FTR', '9', 9.3, 1024, 'qualifier-s1', 'conflict'],
  ['q-s1-3', 'Sheriruth', 'Team Grimoire', '190', 'FTR', '10', 10.0, 1244, 'qualifier-s1', 'conflict'],
  ['q-s2-1', 'Ignotus', 'ak+q', '170', 'FTR', '9', 9.5, 992, 'qualifier-s2', 'light'],
  ['q-s2-2', 'trappola bewitching', 'gmtn.', '190', 'FTR', '10', 10.1, 1180, 'qualifier-s2', 'conflict'],
  ['q-s2-3', 'Axium Crisis', 'ak+q', '170', 'FTR', '10+', 10.7, 1218, 'qualifier-s2', 'conflict'],
  ['de-1', 'Fracture Ray', 'Sakuzyo', '200', 'FTR', '11', 11.2, 1279, 'de-pool', 'light'],
  ['de-2', 'Grievous Lady', 'Team Grimoire vs Laur', '210', 'FTR', '11', 11.2, 1450, 'de-pool', 'conflict'],
  ['de-3', 'Ether Strike', 'Akira Complex', '172', 'FTR', '10', 10.3, 1232, 'de-pool', 'light'],
  ['de-4', 'Cyaegha', 'USAO', '200', 'FTR', '10+', 10.8, 1374, 'de-pool', 'conflict'],
  ['de-5', 'Halcyon', 'xi', '191', 'FTR', '10+', 10.7, 1348, 'de-pool', 'light'],
  ['de-6', 'Ringed Genesis', 'Edelritter', '175', 'FTR', '10+', 10.7, 1291, 'de-pool', 'conflict'],
  ['de-7', 'Dantalion', 'Team Grimoire', '182', 'FTR', '10+', 10.9, 1412, 'de-pool', 'conflict'],
  ['de-8', 'World Vanquisher', 'void (Mournfinale)', '170', 'FTR', '10+', 10.8, 1420, 'de-pool', 'light'],
  ['de-9', 'ouroboros -twin stroke of the end-', 'Cranky VS MASAKI', '188', 'FTR', '10+', 10.7, 1520, 'de-pool', 'conflict'],
  ['de-10', 'Singularity', 'ETIA.', '175', 'FTR', '10+', 10.7, 1258, 'de-pool', 'eternal'],
  ['de-11', 'PRAGMATISM -RESURRECTION-', 'Laur', '174', 'BYD', '11', 11.0, 1490, 'de-pool', 'beyond'],
  ['de-12', 'Lament Rain', 'Ashrount vs. 打打だいず', '210', 'ETR', '10+', 10.8, 1338, 'de-pool', 'eternal'],
  ['gf-1', 'Tempestissimo', 't+pazolite', '231', 'BYD', '11+', 11.5, 1536, 'gf-pool', 'beyond'],
  ['gf-2', 'Aegleseeker', 'Silentroom vs Frums', '234', 'FTR', '11', 11.1, 1568, 'gf-pool', 'light'],
  ['gf-3', 'Pentiment', 'Nothing But Requiem with Museo', '222', 'BYD', '11', 11.4, 1620, 'gf-pool', 'beyond'],
  ['gf-4', 'Arcana Eden', 'Team Grimoire vs Sakuzyo vs Laur', '215', 'BYD', '11+', 11.6, 1785, 'gf-pool', 'beyond'],
  ['gf-5', 'Infinite Strife,', 'BlackYooh vs. siromaru', '190', 'BYD', '10+', 10.9, 1410, 'gf-pool', 'beyond'],
  ['gf-6', 'Abstruse Dilemma', 'Ashrount', '228', 'FTR', '11', 11.3, 1640, 'gf-pool', 'conflict'],
  ['gf-7', 'Designant.', 'Designant', '200', 'BYD', '11+', 11.8, 1820, 'gf-pool', 'beyond'],
  ['gf-8', 'Testify', 'void (Mournfinale) feat. 星熊南巫', '178', 'BYD', '12', 12.0, 2221, 'gf-pool', 'beyond'],
  ['tb-1', 'Einherjar Joker', 'DJ Genki', '222', 'BYD', '10+', 10.9, 1340, 'tiebreak', 'beyond'],
  ['tb-2', 'cyanine', 'jioyi', '182', 'FTR', '10', 10.5, 1192, 'tiebreak', 'light'],
  ['tb-3', 'SAIKYO STRONGER', 'REDALiCE vs USAO', '205', 'FTR', '11', 11.1, 1495, 'tiebreak', 'conflict'],
  ['tb-4', 'ALTER EGO', 'Yuta Imai vs Qlarabelle', '165', 'ETR', '11', 11.2, 1385, 'tiebreak', 'eternal'],
];

export const DEFAULT_SONG_LIBRARY = Object.freeze(SONG_TUPLES.map(([id, title, artist, bpm, difficulty, lvl, constant, totalNotes, pool, artKey]) => ({
  id, title, artist, bpm, difficulty, level: lvl.replace(/\+$/, ''), plus: lvl.endsWith('+'),
  constant, totalNotes, pool, art: `/assets/placeholders/${ART[artKey]}.svg`, eligible: true,
})));

export const createEmptyMatch = (def) => ({
  id: def.id, round: def.round, roundLabel: def.roundLabel, bracket: def.bracket, order: def.order, title: def.title,
  isGrandFinal: Boolean(def.isGrandFinal), players: [null, null], seeds: [null, null], songs: [null, null, null],
  scores: [[null, null, null], [null, null, null]], judgements: [[null, null, null], [null, null, null]],
  songSelection: { drawnPool: [], p1Ban: null, p2Ban: null, p1Pick: null, p2Pick: null, audiencePick1: null, audiencePick2: null, hostPick: null, hostRevealed: false },
  tiebreaks: [], status: 'pending', winner: null, winnerId: null, loserId: null, forfeitWinner: null, forfeitReason: '',
});

export function createDefaultArcaeaState(overrides) {
  const ov = overrides && typeof overrides === 'object' ? overrides : {};
  const library = (Array.isArray(ov.library) ? ov.library : DEFAULT_SONG_LIBRARY).map((s) => ({ ...s }));
  const byPool = (p) => library.filter((s) => s.pool === p).slice(0, 3).map((s) => s.id);
  return {
    schemaVersion: SCHEMA_VERSION, eventId: ov.eventId || randomUUID(),
    revision: Number.isInteger(ov.revision) ? ov.revision : 0, updatedAt: ov.updatedAt || new Date().toISOString(),
    event: {
      title: 'ACAHKU Arcaea Competition 2027', subtitle: 'Session 2026–2027 · The Animation and Comics Association, HKU',
      date: '2027-01-16', time: '13:00 - 19:30', venue: 'UG103 (Competition) / UG104 (Spectator)',
      pic: 'YEUNG Yu Hei (Financial Secretary 2026–2027)', theme: 'conflict', prizes: DEFAULT_EVENT_PRIZES.map((p) => ({ ...p })), ...(ov.event || {}),
    },
    scene: ov.scene || 'start', stage: ov.stage || 'qualifier', library,
    qualifier: { plan: 'auto', activeRound: 'stage1', stage1Songs: byPool('qualifier-s1'), stage2Songs: byPool('qualifier-s2'), currentGroupIndex: 0, currentSongSlot: 0, players: [], tiebreaks: [], seededTop8: [], ...(ov.qualifier || {}) },
    tournament: { currentMatchId: ov.currentMatchId || 'W-R1-M1', currentSongSlot: 0, matches: MATCH_DEFINITIONS.map(createEmptyMatch), ...(ov.tournament || {}) },
    matches: Array.isArray(ov.matches) ? ov.matches : undefined, currentMatchId: ov.currentMatchId || undefined,
    broadcast: {
      transition: 'shutter', countdown: { active: false, startedAt: null, durationMs: 3700, label: 'MATCH STARTING' },
      roulette: { active: false, startedAt: null, seed: null, poolSongIds: [], winnerSongId: null, label: 'RANDOM SONG POOL SELECTION' },
      processingMessage: 'Verifying LinkPlay Results & Calculating Scores...', intermissionNote: 'Spectator Room UG104 Open · Warm-up tables available',
      showCaptureFrames: true, liveScores: {}, cueSeq: 0, ...(ov.broadcast || {}),
    },
  };
}

function makeJudgementRecord(pure, shinyPure, far, lost, totalNotes) {
  const j = ScoreRules.normaliseJudgements({ pure, shinyPure, far, lost });
  return { ...j, totalNotes, score: ScoreRules.computeScoreFromJudgements(j, totalNotes), hardMode: false, easyMode: false, gaugeFailed: false };
}

export function createRehearsalDemoState() {
  const base = createDefaultArcaeaState({ scene: 'double-elimination-match', stage: 'double-elimination' });
  const libMap = new Map(base.library.map((s) => [s.id, s]));
  const [s1, s2] = [base.qualifier.stage1Songs, base.qualifier.stage2Songs].map((ids) => ids.map((id) => libMap.get(id)));
  const roster = [
    ['p1', 1, 'Hikari_Ace', '108 442 910', 12.74, 'Hikari (Zero)', 'light', 'A', [0, 2, 1], [0, 0, 0]],
    ['p2', 2, 'Tairitsu_K', '204 881 305', 12.69, 'Tairitsu (Grievous)', 'conflict', 'A', [1, 3, 2], [0, 0, 0]],
    ['p3', 3, 'Kou_Crimson', '312 109 774', 12.56, 'Kou', 'light', 'A', [2, 4, 4], [0, 0, 0]],
    ['p4', 4, 'Saya_Horizon', '449 520 118', 12.48, 'Saya', 'conflict', 'A', [3, 6, 5], [0, 0, 0]],
    ['p5', 5, 'Lethe_Mirror', '517 293 840', 12.39, 'Lethe', 'conflict', 'B', [7, 10, 9], [1, 2, 3]],
    ['p6', 6, 'Lagrange_Arc', '633 771 204', 12.31, 'Lagrange', 'light', 'B', [9, 12, 11], [2, 4, 5]],
    ['p7', 7, 'Maya_Insight', '741 004 982', 12.18, 'Maya', 'conflict', 'B', [11, 14, 15], [4, 5, 6]],
    ['p8', 8, 'Shirahime_L', '890 612 441', 12.05, 'Shirahime', 'light', 'B', [14, 17, 18], [5, 7, 8]],
  ];
  base.qualifier.players = roster.map(([id, checkInNo, name, uid, ptt, partner, side, group, s1N, s2N], idx) => {
    const j1 = s1.map((s, si) => makeJudgementRecord(s.totalNotes - s1N[si] - (idx >= 4 ? si : 0), Math.max(0, s.totalNotes - s1N[si] - (idx >= 4 ? si : 0) - (idx + 2 + si * 3)), s1N[si], idx >= 4 ? si : 0, s.totalNotes));
    const j2 = idx >= 4 ? s2.map((s, si) => makeJudgementRecord(s.totalNotes - s2N[si] - (si === 2 && idx >= 6 ? 1 : 0), Math.max(0, s.totalNotes - s2N[si] - (si === 2 && idx >= 6 ? 1 : 0) - (idx + si * 2)), s2N[si], si === 2 && idx >= 6 ? 1 : 0, s.totalNotes)) : [null, null, null];
    return {
      id, checkInNo, name, uid, ptt, partner, portrait: `/assets/placeholders/partner-${side}.svg`, group, dq: false,
      scores: { stage1: j1.map((j) => j.score), revival: j2.map((j) => j?.score ?? null), groupA: j1.map((j) => j.score), groupB: j2.map((j) => j?.score ?? null) },
      judgements: { stage1: j1, revival: j2, groupA: j1, groupB: j2 },
    };
  });
  base.qualifier.seededTop8 = roster.map(([id], i) => ({ playerId: id, seed: i + 1 }));
  for (let i = 0; i < 4; i++) Object.assign(base.tournament.matches[i], { players: [roster[i][0], roster[7 - i][0]], seeds: [i + 1, 8 - i] });
  const active = base.tournament.matches[0];
  active.status = 'in-progress';
  active.songSelection = { drawnPool: ['de-1', 'de-2', 'de-3', 'de-4', 'de-5', 'de-6', 'de-11', 'de-12'], p1Ban: 'de-2', p2Ban: 'de-11', p1Pick: 'de-1', p2Pick: 'de-4', audiencePick1: null, audiencePick2: null, hostPick: 'de-12', hostRevealed: false };
  active.songs = ['de-1', 'de-4', 'de-12'];
  const [t1, t2] = [libMap.get('de-1').totalNotes, libMap.get('de-4').totalNotes];
  active.judgements = [[makeJudgementRecord(1277, 1269, 2, 0, t1), makeJudgementRecord(1371, 1360, 3, 0, t2), null], [makeJudgementRecord(1269, 1245, 9, 1, t1), makeJudgementRecord(1364, 1344, 8, 2, t2), null]];
  active.scores = active.judgements.map((r) => r.map((j) => j?.score ?? null));
  base.tournament.currentMatchId = 'W-R1-M1';
  base.tournament.currentSongSlot = 1;
  return base;
}

export function validateArcaeaState(state) {
  const errors = [];
  if (!state || typeof state !== 'object' || Array.isArray(state)) return { valid: false, errors: ['State must be a plain object.'] };
  if (state.schemaVersion !== SCHEMA_VERSION) errors.push(`schemaVersion must equal "${SCHEMA_VERSION}".`);
  if (!state.event || typeof state.event.title !== 'string' || !state.event.title.trim()) errors.push('event.title must be a non-empty string.');
  if (!VALID_SCENE_IDS.has(state.scene)) errors.push(`Invalid scene "${state.scene}".`);
  if (!Array.isArray(state.library)) errors.push('library must be an array.');
  else state.library.forEach((s, i) => {
    if (!s?.id?.trim?.()) errors.push(`library[${i}].id must be a non-empty string.`);
    if (!DIFFICULTIES.includes(String(s?.difficulty || '').toUpperCase())) errors.push(`library[${i}].difficulty must be one of ${DIFFICULTIES.join(', ')}.`);
    if (s?.totalNotes !== undefined && (!Number.isSafeInteger(s.totalNotes) || s.totalNotes < 1)) errors.push(`library[${i}].totalNotes must be a positive integer.`);
  });
  const list = Array.isArray(state.matches) ? state.matches : (Array.isArray(state.tournament?.matches) ? state.tournament.matches : []);
  list.forEach((m, mi) => {
    if (!Array.isArray(m?.scores) || m.scores.length !== 2) return errors.push(`matches[${mi}].scores must contain 2 player score arrays.`);
    m.scores.forEach((row, pi) => {
      if (!Array.isArray(row)) return errors.push(`matches[${mi}].scores[${pi}] must be an array.`);
      row.forEach((v, si) => { if (v !== null && !ScoreRules.validScore(v)) errors.push(`matches[${mi}].scores[${pi}][${si}] is not a valid Arcaea score (${v}).`); });
    });
  });
  return { valid: errors.length === 0, errors };
}

export function toArcaeaOverlayPayload(acahkuState, { playerMap, libMap } = {}) {
  const st = acahkuState || {};
  const matches = st.tournament?.matches || st.matches || [];
  const activeMatch = matches.find((m) => m.id === (st.tournament?.currentMatchId || st.currentMatchId)) || matches[0] || null;
  const libs = libMap || new Map((st.library || []).map((s) => [s.id, s]));
  const players = playerMap || new Map((st.qualifier?.players || []).map((p) => [p.id, p]));
  const lookup = (pid) => (pid ? players.get(pid) : null) || { id: pid || 'tbd', name: pid || 'TBD', ptt: 12.5 };
  const stats = (row = []) => row.reduce((a, v) => (v == null ? a : { latest: v, total: a.total + v }), { latest: 0, total: 0 });
  let scoreboard = null;
  if (activeMatch) {
    const [p1, p2] = [lookup(activeMatch.players?.[0]), lookup(activeMatch.players?.[1])];
    const [r1, r2] = [stats(activeMatch.scores?.[0]), stats(activeMatch.scores?.[1])];
    scoreboard = {
      matchId: activeMatch.id, diffFormatted: ScoreRules.formatScoreDiff(r1.latest - r2.latest), totalDiffFormatted: ScoreRules.formatScoreDiff(r1.total - r2.total),
      p1: { id: p1.id, name: p1.name, ptt: p1.ptt || 12.5, seed: activeMatch.seeds?.[0] || null, portrait: p1.portrait || '/assets/placeholders/partner-light.svg', score: r1.latest, totalScore: r1.total, leading: r1.total >= r2.total },
      p2: { id: p2.id, name: p2.name, ptt: p2.ptt || 12.5, seed: activeMatch.seeds?.[1] || null, portrait: p2.portrait || '/assets/placeholders/partner-conflict.svg', score: r2.latest, totalScore: r2.total, leading: r2.total > r1.total },
      songs: (activeMatch.songs || []).map((sid) => (!sid ? null : (typeof sid === 'string' ? libs.get(sid) : sid) || { id: String(sid), title: String(sid), difficulty: 'FTR', level: '10' })),
    };
  }
  return { schemaVersion: SCHEMA_VERSION, scene: st.scene || 'start', stage: st.stage || 'qualifier', theme: st.event?.theme || 'conflict', eventTitle: st.event?.title || 'ACAHKU Arcaea Competition 2027', scoreboard };
}
