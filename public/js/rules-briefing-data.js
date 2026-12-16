(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.RulesBriefingData = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  'use strict';

  const VALID_PLANS = new Set(['plan-a', 'plan-b']);

  const CHAPTERS = Object.freeze([
    { id: 'overview', index: 1, label: 'Overview', theme: 'light' },
    { id: 'qualifiers', index: 2, label: 'Qualifiers', theme: 'light' },
    { id: 'double-elimination', index: 3, label: 'Double Elimination', theme: 'conflict' },
    { id: 'grand-final', index: 4, label: 'Grand Final', theme: 'conflict' },
  ]);

  const CHAPTER_BY_ID = Object.freeze(Object.fromEntries(CHAPTERS.map((c) => [c.id, c])));

  // Verified public charts only (qualifier-s1, qualifier-s2, de-pool). Never reference host / gf-pool / reserve.
  const DEMO_CHARTS = Object.freeze({
    'q-s1-1': {
      id: 'q-s1-1', title: 'Vindication', artist: 'Laur', bpm: '174',
      difficulty: 'FTR', level: '9', plus: false, totalNotes: 1075, pool: 'qualifier-s1',
      art: '/assets/arcaea/covers/vindication.jpg',
    },
    'q-s1-2': {
      id: 'q-s1-2', title: 'Lost Desire', artist: 'Powerless feat. Sennzai', bpm: '170',
      difficulty: 'FTR', level: '9', plus: true, totalNotes: 1154, pool: 'qualifier-s1',
      art: '/assets/arcaea/covers/lostdesire.jpg',
    },
    'q-s1-3': {
      id: 'q-s1-3', title: 'Sheriruth', artist: 'Team Grimoire', bpm: '185',
      difficulty: 'FTR', level: '10', plus: false, totalNotes: 1151, pool: 'qualifier-s1',
      art: '/assets/arcaea/covers/sheriruth.jpg',
    },
    'q-s2-1': {
      id: 'q-s2-1', title: 'Antagonism', artist: 'Yooh vs. siromaru', bpm: '160',
      difficulty: 'FTR', level: '9', plus: true, totalNotes: 1142, pool: 'qualifier-s2',
      art: '/assets/arcaea/covers/antagonism.jpg',
    },
    'q-s2-2': {
      id: 'q-s2-2', title: 'Swan Song', artist: 'void (Mournfinale)', bpm: '148',
      difficulty: 'FTR', level: '9', plus: true, totalNotes: 1225, pool: 'qualifier-s2',
      art: '/assets/arcaea/covers/swansong.jpg',
    },
    'q-s2-3': {
      id: 'q-s2-3', title: 'PRAGMATISM', artist: 'Laur', bpm: '174',
      difficulty: 'FTR', level: '10', plus: false, totalNotes: 942, pool: 'qualifier-s2',
      art: '/assets/arcaea/covers/pragmatism.jpg',
    },
    'de-1': {
      id: 'de-1', title: 'PRAGMATISM -RESURRECTION-', artist: 'Laur', bpm: '174',
      difficulty: 'BYD', level: '11', plus: false, totalNotes: 1502, pool: 'de-pool',
      art: '/assets/arcaea/covers/pragmatism_3.jpg',
    },
    'de-2': {
      id: 'de-2', title: 'Axium Divergence', artist: 'ak+q', bpm: '170',
      difficulty: 'BYD', level: '11', plus: false, totalNotes: 1528, pool: 'de-pool',
      art: '/assets/arcaea/covers/axiumcrisis_3.jpg',
    },
    'de-4': {
      id: 'de-4', title: 'Grievous Lady', artist: 'Team Grimoire vs Laur', bpm: '210',
      difficulty: 'FTR', level: '11', plus: false, totalNotes: 1450, pool: 'de-pool',
      art: '/assets/arcaea/covers/grievouslady.jpg',
    },
    'de-5': {
      id: 'de-5', title: 'Ether Strike', artist: 'Akira Complex', bpm: '156',
      difficulty: 'FTR', level: '10', plus: false, totalNotes: 1170, pool: 'de-pool',
      art: '/assets/arcaea/covers/etherstrike.jpg',
    },
    'de-7': {
      id: 'de-7', title: 'Fracture Ray', artist: 'Sakuzyo', bpm: '200',
      difficulty: 'FTR', level: '11', plus: false, totalNotes: 1279, pool: 'de-pool',
      art: '/assets/arcaea/covers/fractureray.jpg',
    },
    'de-8': {
      id: 'de-8', title: 'Heavensdoor', artist: 'LeaF', bpm: '240',
      difficulty: 'BYD', level: '10', plus: true, totalNotes: 1534, pool: 'de-pool',
      art: '/assets/arcaea/covers/heavensdoor_3.jpg',
    },
    'de-9': {
      id: 'de-9', title: 'Ringed Genesis', artist: 'Edelritter', bpm: '160',
      difficulty: 'FTR', level: '10', plus: true, totalNotes: 1146, pool: 'de-pool',
      art: '/assets/arcaea/covers/ringedgenesis.jpg',
    },
    'de-12': {
      id: 'de-12', title: '#1f1e33', artist: 'かめりあ(EDP)', bpm: '181',
      difficulty: 'FTR', level: '11', plus: false, totalNotes: 1576, pool: 'de-pool',
      art: '/assets/arcaea/covers/ifi.jpg',
    },
    'de-15': {
      id: 'de-15', title: 'World Ender', artist: 'sasakure.UK × TJ.hangneil', bpm: '190-280',
      difficulty: 'BYD', level: '11', plus: false, totalNotes: 1661, pool: 'de-pool',
      art: '/assets/arcaea/covers/worldender.jpg',
    },
    'de-16': {
      id: 'de-16', title: 'Testify', artist: 'void (Mournfinale) feat. 星熊南巫', bpm: '178',
      difficulty: 'FTR', level: '10', plus: true, totalNotes: 1766, pool: 'de-pool',
      art: '/assets/arcaea/covers/testify.jpg',
    },
    'de-22': {
      id: 'de-22', title: 'ALTER EGO', artist: 'Yuta Imai vs Qlarabelle', bpm: '195',
      difficulty: 'ETR', level: '11', plus: false, totalNotes: 1644, pool: 'de-pool',
      art: '/assets/arcaea/covers/alterego.jpg',
    },
    'de-25': {
      id: 'de-25', title: 'Breach of Faith', artist: 'Supire feat.eili', bpm: '172',
      difficulty: 'BYD', level: '10', plus: true, totalNotes: 1448, pool: 'de-pool',
      art: '/assets/arcaea/covers/breachoffaith.jpg',
    },
    'de-27': {
      id: 'de-27', title: 'ANDORXOR', artist: 'Sobrem', bpm: '148',
      difficulty: 'ETR', level: '10', plus: true, totalNotes: 1404, pool: 'de-pool',
      art: '/assets/arcaea/covers/andorxor.jpg',
    },
    'de-28': {
      id: 'de-28', title: 'Undying Macula', artist: 'Ashrount', bpm: '63',
      difficulty: 'ETR', level: '11', plus: false, totalNotes: 1461, pool: 'de-pool',
      art: '/assets/arcaea/covers/undyingmacula.jpg',
    },
    'de-32': {
      id: 'de-32', title: 'DREAD AREA', artist: 'Ashrount vs. 打打だいず', bpm: '205',
      difficulty: 'INS', level: '11', plus: false, totalNotes: 1663, pool: 'de-pool',
      art: '/assets/arcaea/covers/dreadarea.jpg',
    },
    'de-34': {
      id: 'de-34', title: 'Vicious [ANTi] Heroism', artist: 'Kobaryo', bpm: '271',
      difficulty: 'BYD', level: '11', plus: false, totalNotes: 1772, pool: 'de-pool',
      art: '/assets/arcaea/covers/viciousheroism_3.jpg',
    },
    'de-39': {
      id: 'de-39', title: 'Extradimensional Cosmic Phenomenon', artist: 'TAKIO feat. つぐ', bpm: '180-300',
      difficulty: 'ETR', level: '11', plus: false, totalNotes: 1726, pool: 'de-pool',
      art: '/assets/arcaea/covers/extradimensional.jpg',
    },
    'de-42': {
      id: 'de-42', title: 'Welcome, Queen of Fiction.', artist: '打打だいず', bpm: '110-305',
      difficulty: 'ETR', level: '10', plus: true, totalNotes: 1442, pool: 'de-pool',
      art: '/assets/arcaea/covers/welcomequeen.jpg',
    },
  });

  function calcArcaeaScore(totalNotes, pure, shinyPure, far) {
    return Math.round(10000000 * (pure + 0.5 * far) / totalNotes) + shinyPure;
  }

  function songTripletScores(chartIds, offsets) {
    return chartIds.map((id, i) => {
      const n = DEMO_CHARTS[id].totalNotes;
      const far = offsets[i]?.far ?? 0;
      const lost = offsets[i]?.lost ?? 0;
      const pure = n - far - lost;
      const shinyLoss = offsets[i]?.shinyLoss ?? 0;
      const shinyPure = Math.max(0, pure - shinyLoss);
      return calcArcaeaScore(n, pure, shinyPure, far);
    });
  }

  function sumScores(scores) {
    return scores.reduce((acc, v) => acc + v, 0);
  }

  // Canonical Seed 1-8 profiles (Plan A and Plan B converge to this exact identity & checkInNo set).
  // Never use "Light" or "Conflict".
  const TOP8_PROFILES = Object.freeze([
    { seed: 1, id: 'demo-nori', checkInNo: 4, name: 'Nori' },
    { seed: 2, id: 'demo-ember', checkInNo: 11, name: 'Ember' },
    { seed: 3, id: 'demo-mira', checkInNo: 17, name: 'Nozomi' },
    { seed: 4, id: 'demo-vale', checkInNo: 8, name: 'Hekiru' },
    { seed: 5, id: 'demo-rin', checkInNo: 22, name: 'Rin' },
    { seed: 6, id: 'demo-echo', checkInNo: 5, name: 'Echo' },
    { seed: 7, id: 'demo-sora', checkInNo: 13, name: 'Sora' },
    { seed: 8, id: 'demo-lyn', checkInNo: 19, name: 'Lyn' },
  ]);

  // Extra non-Top-8 players (including 3-digit checkInNo and long/CJK-mixed names for stress testing).
  const EXTRA_PLAYERS = Object.freeze([
    { id: 'demo-aoi', checkInNo: 104, name: 'Aoi_Vesper_Chronicle' },
    { id: 'demo-hana', checkInNo: 2, name: 'Hana_花' },
    { id: 'demo-toma', checkInNo: 109, name: 'Toma' },
    { id: 'demo-yuna', checkInNo: 15, name: 'Yuna_星' },
    { id: 'demo-ren', checkInNo: 26, name: 'Ren' },
    { id: 'demo-mio', checkInNo: 118, name: 'Mio' },
    { id: 'demo-kaede', checkInNo: 7, name: 'Kaede' },
    { id: 'demo-kaito', checkInNo: 31, name: 'Kaito' },
    { id: 'demo-sena', checkInNo: 121, name: 'Sena' },
    { id: 'demo-riku', checkInNo: 14, name: 'Riku' },
    { id: 'demo-noa', checkInNo: 18, name: 'Noa' },
    { id: 'demo-saki', checkInNo: 130, name: 'Saki' },
    { id: 'demo-haru', checkInNo: 9, name: 'Haru' },
    { id: 'demo-kei', checkInNo: 102, name: 'Kei' },
    { id: 'demo-yuki', checkInNo: 24, name: 'Yuki' },
    { id: 'demo-nao', checkInNo: 115, name: 'Nao' },
  ]);

  const PROFILE_BY_ID = Object.freeze(
    Object.fromEntries([...TOP8_PROFILES, ...EXTRA_PLAYERS].map((p) => [p.id, p])),
  );

  const S1_CHARTS = ['q-s1-1', 'q-s1-2', 'q-s1-3'];
  const S2_CHARTS = ['q-s2-1', 'q-s2-2', 'q-s2-3'];

  function makeBalancedTriplet(chartIds, tierStep, bias = 0) {
    return songTripletScores(chartIds, [0, 1, 2].map((i) => ({
      far: tierStep * 2 + (i === 1 ? 1 : 0),
      lost: Math.floor(tierStep / 4) + (i === 2 && tierStep > 5 ? 1 : 0),
      shinyLoss: Math.min(80, tierStep * 3 + bias + i * 2),
    })));
  }

  function buildPlanAFixture() {
    // Stage 1 ranks (strictly decreasing, zero ties):
    // 1: Nori (Seed 1), 2: Ember (Seed 2), 3: Nozomi #17 (Seed 3), 4: Hekiru (Seed 4) -> Top 4 advance
    // 5: Aoi_Vesper_Chronicle (104) -> dropped in Revival to Revival #5 (overtaken by Rin/Echo/Sora/Lyn!)
    // 6..9: Rin (Seed 5), Echo (Seed 6), Sora (Seed 7), Lyn (Seed 8)
    // 10..20: remaining 11 players
    const stage1Order = [
      'demo-nori', 'demo-ember', 'demo-mira', 'demo-vale',
      'demo-aoi',
      'demo-rin', 'demo-echo', 'demo-sora', 'demo-lyn',
      'demo-hana', 'demo-toma', 'demo-yuna', 'demo-ren', 'demo-mio',
      'demo-kaede', 'demo-kaito', 'demo-sena', 'demo-riku', 'demo-noa', 'demo-saki',
    ];
    // Revival ranks (16 non-Top-4 players, fresh scores):
    // 1: Rin (Seed 5), 2: Echo (Seed 6), 3: Sora (Seed 7), 4: Lyn (Seed 8) -> Seeds 5-8!
    // 5: Hana, 6: Aoi_Vesper_Chronicle (overtaken!), 7..16: rest -> Out!
    const revivalOrder = [
      'demo-rin', 'demo-echo', 'demo-sora', 'demo-lyn',
      'demo-hana', 'demo-aoi', 'demo-toma', 'demo-yuna', 'demo-ren', 'demo-mio',
      'demo-kaede', 'demo-kaito', 'demo-sena', 'demo-riku', 'demo-noa', 'demo-saki',
    ];

    const s1ScoreMap = Object.fromEntries(stage1Order.map((id, idx) => {
      const scores = makeBalancedTriplet(S1_CHARTS, idx, idx);
      return [id, { scores, total: sumScores(scores), stage1Rank: idx + 1 }];
    }));
    const s2ScoreMap = Object.fromEntries(revivalOrder.map((id, idx) => {
      const scores = makeBalancedTriplet(S2_CHARTS, idx, idx);
      return [id, { scores, total: sumScores(scores), revivalRank: idx + 1 }];
    }));

    const seedById = Object.fromEntries(TOP8_PROFILES.map((p) => [p.id, p.seed]));
    const stage1Rows = stage1Order.map((id, idx) => {
      const p = PROFILE_BY_ID[id];
      return {
        ...p,
        stage1Rank: idx + 1,
        scores: s1ScoreMap[id].scores,
        total: s1ScoreMap[id].total,
        directTop4: idx < 4,
        seed: seedById[id] || null,
        revivalRank: s2ScoreMap[id]?.revivalRank || null,
        revivalScores: s2ScoreMap[id]?.scores || null,
        revivalTotal: s2ScoreMap[id]?.total ?? null,
      };
    });

    const revivalRows = revivalOrder.map((id, idx) => {
      const p = PROFILE_BY_ID[id];
      return {
        ...p,
        stage1Rank: s1ScoreMap[id].stage1Rank,
        stage1Total: s1ScoreMap[id].total,
        revivalRank: idx + 1,
        scores: s2ScoreMap[id].scores,
        total: s2ScoreMap[id].total,
        revivalTop4: idx < 4,
        seed: seedById[id] || null,
      };
    });

    const seeds = TOP8_PROFILES.map((p) => ({
      ...p,
      sourceLabel: p.seed <= 4 ? `S1 #${p.seed}` : `Rev #${s2ScoreMap[p.id].revivalRank}`,
    }));

    return Object.freeze({
      totalPlayers: stage1Rows.length,
      stage1Charts: S1_CHARTS.map((id) => DEMO_CHARTS[id]),
      revivalCharts: S2_CHARTS.map((id) => DEMO_CHARTS[id]),
      stage1Rows,
      revivalRows,
      seeds,
    });
  }

  function buildPlanBFixture() {
    // 24 players in shuffled Call Order (Order 1..24) and scrambled checkInNo.
    // Odd Call Order (index 0,2,4... -> Order 1,3,5...) => Group A
    // Even Call Order (index 1,3,5... -> Order 2,4,6...) => Group B
    // Group A includes Nori (A1 -> Seed 1), Nozomi #17 (A2 -> Seed 3), Rin (A3 -> Seed 5), Sora (A4 -> Seed 7).
    // Group B includes Ember (B1 -> Seed 2), Hekiru (B2 -> Seed 4), Echo (B3 -> Seed 6), Lyn (B4 -> Seed 8).
    const callOrderIds = [
      'demo-mira',  // Order 1  (#17) -> A (A2 -> Seed 3)
      'demo-vale',  // Order 2  (#8)  -> B (B2 -> Seed 4)
      'demo-rin',   // Order 3  (#22) -> A (A3 -> Seed 5)
      'demo-toma',  // Order 4  (#109)-> B (Out)
      'demo-nori',  // Order 5  (#4)  -> A (A1 -> Seed 1)
      'demo-ember', // Order 6  (#11) -> B (B1 -> Seed 2)
      'demo-aoi',   // Order 7  (#104)-> A (Out)
      'demo-echo',  // Order 8  (#5)  -> B (B3 -> Seed 6)
      'demo-sora',  // Order 9  (#13) -> A (A4 -> Seed 7)
      'demo-lyn',   // Order 10 (#19) -> B (B4 -> Seed 8)
      'demo-hana',  // Order 11 (#2)  -> A
      'demo-yuna',  // Order 12 (#15) -> B
      'demo-ren',   // Order 13 (#26) -> A
      'demo-mio',   // Order 14 (#118)-> B
      'demo-kaede', // Order 15 (#7)  -> A
      'demo-kaito', // Order 16 (#31) -> B
      'demo-sena',  // Order 17 (#121)-> A
      'demo-riku',  // Order 18 (#14) -> B
      'demo-noa',   // Order 19 (#18) -> A
      'demo-saki',  // Order 20 (#130)-> B
      'demo-haru',  // Order 21 (#9)  -> A
      'demo-kei',   // Order 22 (#102)-> B
      'demo-yuki',  // Order 23 (#24) -> A
      'demo-nao',   // Order 24 (#115)-> B
    ];

    const groupARankingIds = [
      'demo-nori', 'demo-mira', 'demo-rin', 'demo-sora',
      'demo-aoi', 'demo-hana', 'demo-ren', 'demo-kaede',
      'demo-sena', 'demo-noa', 'demo-haru', 'demo-yuki',
    ];
    const groupBRankingIds = [
      'demo-ember', 'demo-vale', 'demo-echo', 'demo-lyn',
      'demo-toma', 'demo-yuna', 'demo-mio', 'demo-kaito',
      'demo-riku', 'demo-saki', 'demo-kei', 'demo-nao',
    ];

    const aRankMap = Object.fromEntries(groupARankingIds.map((id, idx) => {
      const scores = makeBalancedTriplet(S1_CHARTS, idx * 2, idx);
      return [id, { rank: idx + 1, scores, total: sumScores(scores) }];
    }));
    const bRankMap = Object.fromEntries(groupBRankingIds.map((id, idx) => {
      const scores = makeBalancedTriplet(S1_CHARTS, idx * 2 + 1, idx);
      return [id, { rank: idx + 1, scores, total: sumScores(scores) }];
    }));

    const callOrderRows = callOrderIds.map((id, idx) => {
      const order = idx + 1;
      const group = order % 2 === 1 ? 'A' : 'B';
      const rankInfo = group === 'A' ? aRankMap[id] : bRankMap[id];
      const p = PROFILE_BY_ID[id];
      return {
        ...p,
        callOrder: order,
        group,
        groupRank: rankInfo.rank,
        scores: rankInfo.scores,
        total: rankInfo.total,
        qualified: rankInfo.rank <= 4,
      };
    });

    const rowById = Object.fromEntries(callOrderRows.map((r) => [r.id, r]));
    const groupARows = groupARankingIds.map((id) => rowById[id]);
    const groupBRows = groupBRankingIds.map((id) => rowById[id]);

    const seeds = [];
    for (let i = 0; i < 4; i++) {
      seeds.push({ ...groupARows[i], seed: i * 2 + 1, sourceLabel: `A${i + 1}` });
      seeds.push({ ...groupBRows[i], seed: i * 2 + 2, sourceLabel: `B${i + 1}` });
    }

    return Object.freeze({
      totalPlayers: callOrderRows.length,
      charts: S1_CHARTS.map((id) => DEMO_CHARTS[id]),
      callOrderRows,
      groupARows,
      groupBRows,
      seeds,
    });
  }

  // Exact 14-Match Double Elimination fixture verified against tournament-engine rules.
  // Digits in parens denote winning seed. Single GF, no bracket reset.
  const DE_FIXTURE = Object.freeze({
    top8: TOP8_PROFILES,
    featuredMatch: {
      id: 'W-R1-M3',
      title: 'Winners R1 · Match 3',
      p1: TOP8_PROFILES[2], // Seed 3 Nozomi #17
      p2: TOP8_PROFILES[5], // Seed 6 Echo #5
      candidateIds: ['de-1', 'de-2', 'de-4', 'de-5', 'de-8', 'de-22', 'de-9', 'de-32'],
      p1BanIndex: 1,  // Candidate 02: Axium Divergence (de-2)
      p2BanIndex: 4,  // Candidate 05: Heavensdoor (de-8)
      p1PickIndex: 2, // Candidate 03: Grievous Lady (de-4) -> Track 1
      p2PickIndex: 5, // Candidate 06: ALTER EGO (de-22) -> Track 2
      hostTrackId: 'de-7', // Fracture Ray (public de-pool demo host track) -> Track 3
      // Illustrative demo scores (clearly demo, not real tournament scores):
      p1TrackScores: [9964000, 9948000, 9972000],
      p2TrackScores: [9940000, 9952000, 9935000],
      p1Total: 29884000,
      p2Total: 29827000,
    },
    grandFinal: {
      id: 'GF',
      title: 'Grand Final',
      p1: TOP8_PROFILES[1], // Seed 2 Ember (Winners' Champion)
      p2: TOP8_PROFILES[3], // Seed 4 Hekiru (Losers' Champion)
      candidateIds: ['de-15', 'de-34', 'de-28', 'de-16', 'de-39', 'de-25', 'de-27', 'de-42'],
      aud1Index: 0, // Candidate 01: World Ender (de-15) -> Track 1
      aud2Index: 3, // Candidate 04: Testify (de-16) -> Track 2
      hostTrackId: 'de-12', // #1f1e33 (public de-pool demo host track) -> Track 3
      p1TrackScores: [9960000, 9955000, 9975000],
      p2TrackScores: [9985000, 9978000, 9982000],
      p1Total: 29890000,
      p2Total: 29945000,
      podium: {
        first: TOP8_PROFILES[3],  // Seed 4 Hekiru -> Champion
        second: TOP8_PROFILES[1], // Seed 2 Ember -> Runner-up
        third: TOP8_PROFILES[2],  // Seed 3 Nozomi #17 -> 3rd Place
      },
    },
    matches: [
      { id: 'W-R1-M1', round: 'W-R1', bracket: 'winners', p1Seed: 1, p2Seed: 8, winnerSeed: 8, loserSeed: 1, p1Score: 29810000, p2Score: 29842000 },
      { id: 'W-R1-M2', round: 'W-R1', bracket: 'winners', p1Seed: 2, p2Seed: 7, winnerSeed: 2, loserSeed: 7, p1Score: 29912000, p2Score: 29795000 },
      { id: 'W-R1-M3', round: 'W-R1', bracket: 'winners', p1Seed: 3, p2Seed: 6, winnerSeed: 3, loserSeed: 6, p1Score: 29884000, p2Score: 29827000 },
      { id: 'W-R1-M4', round: 'W-R1', bracket: 'winners', p1Seed: 4, p2Seed: 5, winnerSeed: 4, loserSeed: 5, p1Score: 29896000, p2Score: 29851000 },

      { id: 'W-R2-M1', round: 'W-R2', bracket: 'winners', p1Seed: 2, p2Seed: 8, winnerSeed: 2, loserSeed: 8, p1Score: 29925000, p2Score: 29848000 },
      { id: 'W-R2-M2', round: 'W-R2', bracket: 'winners', p1Seed: 3, p2Seed: 4, winnerSeed: 4, loserSeed: 3, p1Score: 29876000, p2Score: 29918000 },

      { id: 'L-R1-M1', round: 'L-R1', bracket: 'losers', p1Seed: 1, p2Seed: 7, winnerSeed: 1, loserSeed: 7, p1Score: 29890000, p2Score: 29780000 },
      { id: 'L-R1-M2', round: 'L-R1', bracket: 'losers', p1Seed: 5, p2Seed: 6, winnerSeed: 6, loserSeed: 5, p1Score: 29805000, p2Score: 29839000 },

      { id: 'L-R2-M1', round: 'L-R2', bracket: 'losers', p1Seed: 1, p2Seed: 8, winnerSeed: 1, loserSeed: 8, p1Score: 29901000, p2Score: 29820000 },
      { id: 'L-R2-M2', round: 'L-R2', bracket: 'losers', p1Seed: 3, p2Seed: 6, winnerSeed: 3, loserSeed: 6, p1Score: 29908000, p2Score: 29812000 },

      { id: 'W-F',     round: 'W-F',  bracket: 'winners', p1Seed: 2, p2Seed: 4, winnerSeed: 2, loserSeed: 4, p1Score: 29932000, p2Score: 29894000 },
      { id: 'L-R3',    round: 'L-R3', bracket: 'losers',  p1Seed: 1, p2Seed: 3, winnerSeed: 3, loserSeed: 1, p1Score: 29864000, p2Score: 29914000 },
      { id: 'L-F',     round: 'L-F',  bracket: 'losers',  p1Seed: 3, p2Seed: 4, winnerSeed: 4, loserSeed: 3, p1Score: 29880000, p2Score: 29929000 },

      { id: 'GF',      round: 'GF',   bracket: 'final',   p1Seed: 2, p2Seed: 4, winnerSeed: 4, loserSeed: 2, p1Score: 29890000, p2Score: 29945000 },
    ],
  });

  const PLAN_A_FIXTURE = buildPlanAFixture();
  const PLAN_B_FIXTURE = buildPlanBFixture();

  const DEMO_BRACKET_FIELDS = Object.freeze([
    { id: 'W-R2', matches: ['W-R2-M1', 'W-R2-M2'], sources: ['+W-R1-M1', '+W-R1-M2', '+W-R1-M3', '+W-R1-M4'] },
    { id: 'L-R1', matches: ['L-R1-M1', 'L-R1-M2'], sources: ['-W-R1-M1', '-W-R1-M2', '-W-R1-M3', '-W-R1-M4'] },
    { id: 'W-F', matches: ['W-F'], sources: ['+W-R2-M1', '+W-R2-M2'] },
    { id: 'L-R2', matches: ['L-R2-M1', 'L-R2-M2'], sources: ['+L-R1-M1', '+L-R1-M2', '-W-R2-M1', '-W-R2-M2'] },
    { id: 'L-R3', matches: ['L-R3'], sources: ['+L-R2-M1', '+L-R2-M2'] },
    { id: 'L-F', matches: ['L-F'], sources: ['+L-R3', '-W-F'] },
    { id: 'GF', matches: ['GF'], sources: ['+W-F', '+L-F'] },
  ]);

  const DEMO_MATCH_META = Object.freeze({
    'W-R1-M1': { bracket: 'winners', title: "Winners' R1 · Match 1" },
    'W-R1-M2': { bracket: 'winners', title: "Winners' R1 · Match 2" },
    'W-R1-M3': { bracket: 'winners', title: "Winners' R1 · Match 3" },
    'W-R1-M4': { bracket: 'winners', title: "Winners' R1 · Match 4" },
    'W-R2-M1': { bracket: 'winners', title: "Winners' R2 · Match 1" },
    'W-R2-M2': { bracket: 'winners', title: "Winners' R2 · Match 2" },
    'L-R1-M1': { bracket: 'losers', title: "Losers' Entry · Match 1" },
    'L-R1-M2': { bracket: 'losers', title: "Losers' Entry · Match 2" },
    'W-F':     { bracket: 'winners', title: "Winners' Bracket Final" },
    'L-R2-M1': { bracket: 'losers', title: "Losers' R2 · Match 1" },
    'L-R2-M2': { bracket: 'losers', title: "Losers' R2 · Match 2" },
    'L-R3':    { bracket: 'losers', title: "Losers' Bracket R3" },
    'L-F':     { bracket: 'losers', title: "Losers' Bracket Final" },
    'GF':      { bracket: 'grand-final', title: 'Grand Finals' },
  });

  function buildDemoBracketState(milestone = 'd1', opts = {}) {
    const bySeed = Object.fromEntries(TOP8_PROFILES.map((p) => [p.seed, p]));
    const playerId = (seed) => (seed ? bySeed[seed]?.id ?? null : null);

    const populatedByMilestone = {
      'd1':          new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4']),
      'd9-start':    new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4']),
      'd9-end':      new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4']),
      'd10-r1-done': new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4']),
      'd10-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2']),
      'd11-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2', 'W-F', 'L-R2-M1', 'L-R2-M2']),
      'd12-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2', 'W-F', 'L-R2-M1', 'L-R2-M2', 'L-R3']),
      'd13-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2', 'W-F', 'L-R2-M1', 'L-R2-M2', 'L-R3', 'L-F']),
      'd14-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2', 'W-F', 'L-R2-M1', 'L-R2-M2', 'L-R3', 'L-F', 'GF']),
    };

    const completedByMilestone = {
      'd1':          new Set(),
      'd9-start':    new Set(),
      'd9-end':      new Set(['W-R1-M3']),
      'd10-r1-done': new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4']),
      'd10-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4']),
      'd11-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2']),
      'd12-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2', 'L-R2-M1', 'L-R2-M2']),
      'd13-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2', 'L-R2-M1', 'L-R2-M2', 'W-F', 'L-R3']),
      'd14-end':     new Set(['W-R1-M1', 'W-R1-M2', 'W-R1-M3', 'W-R1-M4', 'W-R2-M1', 'W-R2-M2', 'L-R1-M1', 'L-R1-M2', 'L-R2-M1', 'L-R2-M2', 'W-F', 'L-R3', 'L-F']),
    };

    const currentMatchByMilestone = {
      'd1': 'W-R1-M3',
      'd9-start': 'W-R1-M3',
      'd9-end': 'W-R1-M3',
      'd10-r1-done': 'W-R1-M3',
      'd10-end': 'W-R2-M2',
      'd11-end': 'L-R2-M2',
      'd12-end': 'L-R3',
      'd13-end': 'L-F',
      'd14-end': 'GF',
    };

    const pop = populatedByMilestone[milestone] || populatedByMilestone.d1;
    const done = completedByMilestone[milestone] || new Set();
    const evaluations = {};

    const matches = DE_FIXTURE.matches.map((fm) => {
      const meta = DEMO_MATCH_META[fm.id];
      const isGFTopWait = milestone === 'd13-end' && fm.id === 'GF';
      const hasPlayers = pop.has(fm.id);
      const isDone = done.has(fm.id);
      const p1 = hasPlayers ? playerId(fm.p1Seed) : (isGFTopWait ? playerId(fm.p1Seed) : null);
      const p2 = hasPlayers ? playerId(fm.p2Seed) : null;
      evaluations[fm.id] = { p1Total: fm.p1Score, p2Total: fm.p2Score };
      return {
        id: fm.id,
        title: meta.title,
        bracket: meta.bracket,
        isGrandFinal: fm.id === 'GF',
        players: [p1, p2],
        status: isDone ? 'completed' : 'pending',
        winnerId: isDone ? playerId(fm.winnerSeed) : null,
        loserId: isDone ? playerId(fm.loserSeed) : null,
        scores: isDone ? [[fm.p1Score, null, null], [fm.p2Score, null, null]] : [[null, null, null], [null, null, null]],
      };
    });

    const finalStandings = [];
    if (done.has('L-R1-M1')) finalStandings.push({ playerId: playerId(7), place: '7th–8th' });
    if (done.has('L-R1-M2')) finalStandings.push({ playerId: playerId(5), place: '7th–8th' });
    if (done.has('L-R2-M1')) finalStandings.push({ playerId: playerId(8), place: '5th–6th' });
    if (done.has('L-R2-M2')) finalStandings.push({ playerId: playerId(6), place: '5th–6th' });
    if (done.has('L-R3')) finalStandings.push({ playerId: playerId(1), place: '4th' });
    if (done.has('L-F')) finalStandings.push({ playerId: playerId(3), place: '3rd' });

    return {
      event: { title: opts.eventTitle || 'ACAHKU Arcaea Competition 2027' },
      scene: 'bracket',
      qualifier: {
        players: TOP8_PROFILES.map((p) => ({ id: p.id, checkInNo: p.checkInNo, name: p.name })),
      },
      tournament: {
        currentMatchId: currentMatchByMilestone[milestone] || 'W-R1-M3',
        matches,
      },
      derived: {
        bracketFields: DEMO_BRACKET_FIELDS,
        finalStandings,
        matchEvaluations: evaluations,
      },
      broadcast: {},
    };
  }

  const STEPS = Object.freeze({
    O1: {
      id: 'O1', chapter: 'overview',
      prompt: 'Qualifiers → Top 8 → Double Elimination → Champion',
      durationMs: 950,
      mcCue: 'Four-stage structure: Qualifiers feed the Top 8 into Double Elimination to crown our Champion.',
    },
    O2: {
      id: 'O2', chapter: 'overview',
      prompt: 'Qualifiers',
      durationMs: 1100,
      mcCue: 'Every player begins in Qualifiers, fighting for one of eight seeds in the Top 8.',
    },
    // Plan A (<= 20 competitors)
    A1: {
      id: 'A1', chapter: 'qualifiers',
      prompt: 'Plan A · 20 or fewer',
      durationMs: 1300,
      mcCue: 'With 20 or fewer entrants, Plan A starts with Stage 1 played across 3 set tracks.',
    },
    A2: {
      id: 'A2', chapter: 'qualifiers',
      prompt: '3 tracks · Total',
      durationMs: 1400,
      mcCue: 'All 3 track scores are summed into a Stage 1 Total; the Top 4 cutoff marks automatic advancement.',
    },
    A3: {
      id: 'A3', chapter: 'qualifiers',
      prompt: 'Top 4 → Seeds 1–4',
      durationMs: 1500,
      mcCue: 'The Stage 1 Top 4 qualify directly as Seeds 1 through 4 and skip Revival.',
    },
    A4: {
      id: 'A4', chapter: 'qualifiers',
      prompt: 'Others → Revival',
      durationMs: 1500,
      mcCue: 'Everyone ranked 5th and below moves into the Revival Round for one more shot.',
    },
    A5: {
      id: 'A5', chapter: 'qualifiers',
      prompt: 'New tracks · Fresh start',
      durationMs: 1500,
      mcCue: 'Revival features 3 fresh tracks. Prior Stage 1 scores reset to zero—Rank 5 holds no advantage.',
    },
    A6: {
      id: 'A6', chapter: 'qualifiers',
      prompt: '3 tracks · Total',
      durationMs: 1600,
      mcCue: 'Revival ranks competitors strictly on the new 3-track total—anyone in Revival can overtake.',
    },
    A7: {
      id: 'A7', chapter: 'qualifiers',
      prompt: 'Top 4 → Seeds 5–8',
      durationMs: 1500,
      mcCue: 'The Revival Top 4 advance in order to claim Seeds 5 through 8 and complete the Top 8.',
    },
    A8: {
      id: 'A8', chapter: 'qualifiers',
      prompt: 'Out',
      durationMs: 1300,
      mcCue: 'Players outside the Revival Top 4 are eliminated, finalizing Seeds 1–8 for Double Elimination.',
    },
    // Plan B (> 20 competitors)
    B1: {
      id: 'B1', chapter: 'qualifiers',
      prompt: 'Plan B · Over 20',
      durationMs: 1300,
      mcCue: 'With over 20 entrants, Plan B first establishes official Call Order by draw.',
    },
    B2: {
      id: 'B2', chapter: 'qualifiers',
      prompt: 'Odd → A · Even → B',
      durationMs: 1800,
      mcCue: 'Odd Call Orders (1, 3, 5...) form Group A; Even Call Orders (2, 4, 6...) form Group B.',
    },
    B3: {
      id: 'B3', chapter: 'qualifiers',
      prompt: '3 tracks per group',
      durationMs: 1500,
      mcCue: 'Both groups play 3 tracks independently. Scores are only compared inside your own group.',
    },
    B4: {
      id: 'B4', chapter: 'qualifiers',
      prompt: 'Top 4 each → Top 8',
      durationMs: 1400,
      mcCue: 'The Top 4 finishers in Group A and Top 4 finishers in Group B advance to the Top 8.',
    },
    B5: {
      id: 'B5', chapter: 'qualifiers',
      prompt: 'Out',
      durationMs: 1300,
      mcCue: 'Fifth place and lower in each group are eliminated immediately—Plan B has no Revival Round.',
    },
    B6: {
      id: 'B6', chapter: 'qualifiers',
      prompt: 'Seeds 1–8',
      durationMs: 1800,
      mcCue: 'Group Top 4s interleave for Top 8 seeding: A1, B1, A2, B2, A3, B3, A4, B4.',
    },
    // Double Elimination (D1-D14)
    D1: {
      id: 'D1', chapter: 'double-elimination',
      prompt: 'High vs Low',
      durationMs: 1400,
      mcCue: 'Winners Round 1 pairs seeds 1v8, 2v7, 3v6, and 4v5. Let us follow Seed 3 Nozomi (#17) vs Seed 6 Echo.',
    },
    D2: {
      id: 'D2', chapter: 'double-elimination',
      prompt: '8 tracks',
      durationMs: 1500,
      mcCue: 'Each regular match draws 8 candidate tracks; Track 3 remains a locked Secret Track.',
    },
    D3: {
      id: 'D3', chapter: 'double-elimination',
      prompt: 'P1 Ban',
      durationMs: 1200,
      mcCue: 'Higher seed Player 1 acts first: P1 may ban 1 track from the drawn pool—or Pass.',
    },
    D4: {
      id: 'D4', chapter: 'double-elimination',
      prompt: 'P2 Ban',
      durationMs: 1200,
      mcCue: 'Player 2 bans 1 remaining track from the pool—or chooses Pass to keep all options.',
    },
    D5: {
      id: 'D5', chapter: 'double-elimination',
      prompt: 'P1 Pick',
      durationMs: 1300,
      mcCue: 'Player 1 selects Track 1 from the remaining candidates.',
    },
    D6: {
      id: 'D6', chapter: 'double-elimination',
      prompt: 'P2 Pick',
      durationMs: 1300,
      mcCue: 'Player 2 selects Track 2; bans must stay within the drawn 8, and Track 3 stays locked.',
    },
    D7: {
      id: 'D7', chapter: 'double-elimination',
      prompt: 'Secret Track',
      durationMs: 1500,
      mcCue: 'After both picks lock in, the pre-assigned Host Secret Track is revealed as Track 3.',
    },
    D8: {
      id: 'D8', chapter: 'double-elimination',
      prompt: '3 tracks · Higher total wins',
      durationMs: 1600,
      mcCue: 'Play all 3 tracks; the higher 3-track cumulative total wins the match.',
    },
    D9: {
      id: 'D9', chapter: 'double-elimination',
      prompt: 'Win → Stay in Winners',
      durationMs: 3900,
      mcCue: 'Seed 3 wins in Winners R1 and advances along the cyan path toward Winners R2.',
    },
    D10: {
      id: 'D10', chapter: 'double-elimination',
      prompt: 'Reseed',
      durationMs: 11400,
      mcCue: 'Every bracket round dynamically re-pairs survivors highest-seed vs lowest-seed—even after upsets (2v8, 3v4).',
    },
    D11: {
      id: 'D11', chapter: 'double-elimination',
      prompt: 'First loss → Losers',
      durationMs: 9600,
      mcCue: 'In Winners R2, a first defeat does not eliminate Seed 3—they drop via the rose path into Losers Bracket.',
    },
    D12: {
      id: 'D12', chapter: 'double-elimination',
      prompt: 'Win → Stay in Losers',
      durationMs: 4200,
      mcCue: 'Every Losers match is single elimination. Win to survive into the next Losers round.',
    },
    D13: {
      id: 'D13', chapter: 'double-elimination',
      prompt: 'Win → Losers’ Final',
      durationMs: 4700,
      mcCue: 'Winning again sends the survivor into Losers Final.',
    },
    D14: {
      id: 'D14', chapter: 'double-elimination',
      prompt: 'Loss → Out',
      durationMs: 6800,
      mcCue: 'A second match loss ends the tournament run; our Losers Finalist takes 3rd Place.',
    },
    // Grand Final (F1-F9)
    F1: {
      id: 'F1', chapter: 'grand-final',
      prompt: '3rd Place',
      durationMs: 1300,
      mcCue: 'The Losers Final runner-up settles cleanly into 3rd Place.',
    },
    F2: {
      id: 'F2', chapter: 'grand-final',
      prompt: 'Winners’ Champion + Losers’ Champion',
      durationMs: 1500,
      mcCue: 'The Winners Champion and Losers Champion converge into the Grand Final.',
    },
    F3: {
      id: 'F3', chapter: 'grand-final',
      prompt: 'Final 8',
      durationMs: 1400,
      mcCue: 'Grand Final draws 8 dedicated tracks—with no player bans.',
    },
    F4: {
      id: 'F4', chapter: 'grand-final',
      prompt: 'Audience Pick 1',
      durationMs: 1200,
      mcCue: 'Audience Pick 1 sets Track 1 of the Grand Final.',
    },
    F5: {
      id: 'F5', chapter: 'grand-final',
      prompt: 'Audience Pick 2',
      durationMs: 1200,
      mcCue: 'Audience Pick 2 sets Track 2.',
    },
    F6: {
      id: 'F6', chapter: 'grand-final',
      prompt: 'Host Pick',
      durationMs: 1400,
      mcCue: 'The Host Pick completes the 3-track Grand Final lineup.',
    },
    F7: {
      id: 'F7', chapter: 'grand-final',
      prompt: 'One final · No reset',
      durationMs: 1600,
      mcCue: 'Grand Final is decided in one single match—there is no bracket reset even if the Winners side falls.',
    },
    F8: {
      id: 'F8', chapter: 'grand-final',
      prompt: 'Champion · Runner-up',
      durationMs: 1600,
      mcCue: 'The Grand Final winner is Champion, the loser is Runner-up, and the Losers Finalist stands 3rd.',
    },
    F9: {
      id: 'F9', chapter: 'grand-final',
      prompt: 'Qualifiers → Top 8 → Double Elimination → Grand Final',
      durationMs: 1500,
      mcCue: 'Qualify for the top eight, fight through double elimination, and win one Grand Final to take the title.',
    },
  });

  const PLAN_A_SEQUENCE = Object.freeze([
    'O1', 'O2',
    'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8',
    'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14',
    'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9',
  ]);

  const PLAN_B_SEQUENCE = Object.freeze([
    'O1', 'O2',
    'B1', 'B2', 'B3', 'B4', 'B5', 'B6',
    'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14',
    'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9',
  ]);

  function normalizePlan(plan) {
    return VALID_PLANS.has(plan) ? plan : null;
  }

  function getStepSequence(plan) {
    if (plan === 'plan-b') return PLAN_B_SEQUENCE;
    if (plan === 'plan-a') return PLAN_A_SEQUENCE;
    return PLAN_A_SEQUENCE.slice(0, 2);
  }

  function getStep(stepId) {
    return STEPS[stepId] || null;
  }

  function getChapter(stepId) {
    const step = STEPS[stepId];
    return step ? CHAPTER_BY_ID[step.chapter] : CHAPTER_BY_ID.overview;
  }

  function isStepValidForPlan(stepId, plan) {
    if (!stepId || !STEPS[stepId]) return false;
    if (stepId === 'O1' || stepId === 'O2') return true;
    const normalized = normalizePlan(plan);
    if (!normalized) return false;
    return getStepSequence(normalized).includes(stepId);
  }

  function getStepIndex(stepId, plan) {
    return getStepSequence(normalizePlan(plan)).indexOf(stepId);
  }

  function getNextStep(stepId, plan) {
    const seq = getStepSequence(normalizePlan(plan));
    const idx = seq.indexOf(stepId);
    if (idx < 0) return null;
    if (idx === seq.length - 1) return null;
    // Before plan confirmation, O2 cannot advance past overview.
    if (idx === 1 && !normalizePlan(plan)) return null;
    return seq[idx + 1];
  }

  function getPreviousStep(stepId, plan) {
    const seq = getStepSequence(normalizePlan(plan));
    const idx = seq.indexOf(stepId);
    if (idx <= 0) return null;
    return seq[idx - 1];
  }

  function stepDuration(stepId, reduced = false) {
    if (reduced) return 0;
    return STEPS[stepId]?.durationMs || 1400;
  }

  return Object.freeze({
    VALID_PLANS,
    CHAPTERS,
    DEMO_CHARTS,
    TOP8_PROFILES,
    DEMO_BRACKET_FIELDS,
    PLAN_A_FIXTURE,
    PLAN_B_FIXTURE,
    DE_FIXTURE,
    buildDemoBracketState,
    STEPS,
    PLAN_A_SEQUENCE,
    PLAN_B_SEQUENCE,
    normalizePlan,
    getStepSequence,
    getStep,
    getChapter,
    isStepValidForPlan,
    getStepIndex,
    getNextStep,
    getPreviousStep,
    stepDuration,
  });
}));
