# Formal System Invariants, Model Checking & Counterexamples

This document specifies the formal state transition model, implicit invariants, mechanized verification suites ([test/invariants.test.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/test/invariants.test.js), [test/properties.test.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/test/properties.test.js)), and concrete counterexamples discovered against baseline commit `519e08c`.

---

## 1. State Transition Model

We model the tournament broadcast engine as a deterministic labelled transition system:

$$S \xrightarrow{a,\,t,\,role} S' \mid \bot$$

- **State $S$**: Validated JSON document satisfying `validateArcaeaState(S)` containing:
  - `event` (title, schedule, theme $\in \{\text{light},\text{conflict},\text{beyond}\}$, prizes)
  - `library` (chart descriptors with positive integer `totalNotes`, `difficulty`, `pool`)
  - `qualifier` (`players`, `stage1Songs`, `stage2Songs`, `drawnAt`, `stage1Qualified`, `tiebreaks`, `adjudications`, `seededTop8`)
  - `tournament` (`currentMatchId`, 14 `matches`, `vacancyDraws`, `vacancies`)
  - `broadcast` (`scene`, `transition`, `countdown`, `roulette`, `liveScores`, `showCaptureFrames`)
- **Action $a$**: Operator, host, or scorekeeper action guarded by `mayAct(S, role, a)` in [lib/staff-access.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/lib/staff-access.js) and applied atomically in [lib/tournament-engine.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/lib/tournament-engine.js). Any invalid action throws and leaves prior persisted state untouched ($\bot$).
- **Derived Projection & Cache Coherence**:
  $$\Pi_{\text{derived}}(S) = \text{computeDerivedSnapshot}(S)$$
  Caching via `WeakMap` preserves $\Pi_{\text{derived}}(S) \equiv \Pi_{\text{derived}}(\text{clone}(S))$ because every mutator invalidates cached entries for mutated objects, and `BROADCAST_ONLY` actions cannot alter `qualifier`, `tournament`, `library`, or `event.prizes`.

---

## 2. Catalog of System Invariants

### I1. Arcaea Official Scoring & Judgement Algebra ([public/js/arcaea-score-rules.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/public/js/arcaea-score-rules.js), [lib/tournament-engine.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/lib/tournament-engine.js))
For chart with `totalNotes` $= N > 0$ and normalised counts $(p, s, f, l)$ where $s \le p$:
$$\text{score}(p,s,f,l;N) = \left\lfloor \frac{10{,}000{,}000 \cdot (p + 0.5 f)}{N} \right\rfloor + s$$
1. **Bounded Judgement Sum**: When recording judgements, $p + f + l \le N$ MUST hold (no phantom extra judgements).
2. **Score Bounds**: $0 \le \text{score} \le 10{,}000{,}000 + N$, `Number.isSafeInteger(score) === true`.
3. **Monotonicity**: Strictly non-decreasing in $p$, $s$, and $f \mapsto p$ upgrades.
4. **Total Grade & Clear-Type Partitions**:
   - `computeGrade` partitions $[0, \infty)$ into exact disjoint intervals: `[9900000..)` (`EX+`), `[9800000..9899999]` (`EX`), `[9500000..9799999]` (`AA`), `[9200000..9499999]` (`A`), `[8900000..9199999]` (`B`), `[8600000..8899999]` (`C`), `[0..8599999]` (`D`).
   - `computeClearType` forms a deterministic total map onto $\{\text{PM}, \text{FR}, \text{HC}, \text{EC}, \text{NC}, \text{TL}\}$.

### I2. Qualifier Plan, Roster & Round Locking
1. **Plan Resolution**: `plan === 'auto'` resolves to `'plan-a'` iff $|\text{players}| \le 20$, else `'plan-b'`.
2. **Zero Carryover**: Ranking in `revival` depends strictly on `[revival]` scores + `[revival]` confirmed tiebreaks + exclusion of `stage1Qualified`, and is invariant under all `stage1` scores.
3. **Roster Bijection & Invariants**: `upsert-player` enforces unique positive integer `checkInNo >= 1` and `0 <= ptt <= 14`. `draw-qualifier-order` permutes existing players 1-to-1 with $| |A| - |B| | \le 1$ and permanently locks roster additions/deletions.
4. **Sequentiality & Lock Monotonicity**: Once `stage1Qualified` or `seededTop8` is confirmed, locked qualifier rounds reject `record-qualifier-score`, `add-qualifier-tiebreak`, `record-qualifier-tiebreak-score`, and `adjudicate-qualifier`.

### I3. 14-Match Double Elimination Topology & Exact Loss Accounting
With topological match order $W\text{-}R1_{1..4}, W\text{-}R2_{1..2}, L\text{-}R1_{1..2}, W\text{-}F, L\text{-}R2_{1..2}, L\text{-}R3, L\text{-}F, GF$:
1. **Dynamic Re-seeding (`pairBySeed`)**: Every multi-feeder field ($W\text{-}R2, L\text{-}R1, L\text{-}R2$) re-sorts eligible survivors by Qualifier seed and pairs highest-vs-lowest seed.
2. **No Self-Matches / No DQ Leakage**: For all populated matches, $p_1 \ne p_2$, and no `dq` player ever advances as `winnerId` or appears in `finalStandings`.
3. **Loss Accounting Conservation Law**: Over all $2^{14} = 16{,}384$ non-forfeit/outcome bitmasks of an 8-player bracket:
   - Total match losers summed across all 14 matches equals $14$:
   - If `GF.winnerId === W-F.winnerId` (Winners Bracket champion wins Grand Finals), the ranked loss vector over 1st..8th is identically $(0, 2, 2, 2, 2, 2, 2, 2)$ ($8{,}192$ histories).
   - If `GF.winnerId === L-F.winnerId` (Losers Bracket champion wins single-set Grand Finals per HKU ACA Proposal Appendix A), the ranked loss vector over 1st..8th is identically $(1, 1, 2, 2, 2, 2, 2, 2)$ ($8{,}192$ histories).
4. **Podium Bijection & Idempotency**: `finalStandings` never contains duplicate `playerId`s and `advanceDoubleEliminationBracket` is strictly idempotent ($f(f(S)) = f(S)$).

### I4. Song Pool Uniqueness, Referential Integrity & Match Locking
1. **NFKC/Case Distinctness**: Both Qualifier 6-song selection and 8-song match pools (`drawMatchSongPool`) forbid duplicate song identities after `.trim().normalize('NFKC').toLowerCase()`, and exclude unrevealed `hostPick` from regular DE draws.
2. **Ban/Pick Order & GF Slot Lock**: Regular picks cannot target banned identities and require both bans/passes decided; scored tracks (`[0, 1, 2]`) cannot be replaced or redrawn.
3. **Completed-Match Immutability**: Once `match.status === 'completed'`, no action (`record-match-score`, `add-match-tiebreak`, `record-match-tiebreak-score`, `set-match-forfeit`, `complete-match`, `draw-match-pool`, `ban-pick-action`) may alter scores, songs, tiebreaks, or `winnerId`.
4. **Library Referential Integrity**: `delete-song` rejects deletion of any song referenced in active qualifier sets, tiebreaks, match pools, bans/picks, host picks, or match song slots.

### I5. Secrecy Non-Interference & Absence Semantics
1. **Secrecy Non-Interference**: For any pair of states $S_1 \sim_{\text{pub}} S_2$ differing arbitrarily in unrevealed (`!hostRevealed`) host picks across matches:
   - $\Pi_{\text{public}}(S_1) = \Pi_{\text{public}}(S_2)$ (`public` & `scorekeeper` never observe secret 3rd picks).
   - If $S_1, S_2$ agree on `hostMatchId`, $\Pi_{\text{host}}(S_1, m) = \Pi_{\text{host}}(S_2, m)$.
2. **Staggered Absence Timers**: Double-absence holds wait until both deadlines lapse; marking present before expiry cancels DQ.
3. **Total Roulette Window Coverage**: For any pool $P$ ($|P| \ge 1$) and winner $w \in P$, `resolveRouletteWindow(P, w, cap)` returns window $W$ of size $\min(|P|, \text{cap})$ with $W[i^*] = w$ (never dropping indices 6 or 7 in 8-song pools).

### I6. Broadcast Pixel & OBS Mask Cutout Invariants
- `#canvas.arc-app` preserves `isolation: isolate`; zero `transform: scale` on `.song-cell` / `.song-cell-inner`; `.cell-lock-overlay` `z-index: 4` < `.corner` `z-index: 5`; `.tb-hex` `128×64`; `.grade-wide`/`.grade-ex`; `.arc-ptt-badge span` `translateY(-20%)`.
- `#capture-mask` in `double-elimination-match` and `qualifier-match` produces exact `alpha = 0` apertures under `?obs=1`.

---

## 3. Verification & Proof Scope

| Property / Theorem | Method | Verified Scope |
|---|---|---|
| Bracket Topology & Loss Accounting (`I3`) | Exhaustive model check | All $2^{14} = 16{,}384$ outcome bitmasks |
| Opening DQs, Vacancy Byes & Idempotency (`I3`) | Exhaustive model check + fixpoint | All $2^8 = 256$ DQ subsets |
| Grade & Clear-Type Totality (`I1`) | Exact boundary + PRNG sampling | 15 exact boundaries + 500 trials |
| Secrecy Non-Interference (`I5`) | Relational property check | 200 paired world trials |
| Stateful Actions, Rollback & Cache (`I1..I5`) | Stateful fuzzing | 500 mixed valid/invalid steps + cache diff |
| Property Tests `P1`–`P15` | Seeded Mulberry32 properties | >= 100 trials each (`1,500+` total) |

---

## 4. Counterexamples Found on Baseline `519e08c` & Fixes

1. **Completed Match / Locked Qualifier Tiebreaks Were Mutable & Unvalidated**
   - *Minimal Counterexample*: Calling `add-match-tiebreak` or `record-match-tiebreak-score` on a `completed` match succeeded; `record-qualifier-tiebreak-score` allowed mutating a locked `stage1` / seeded round and fell back to `song?.totalNotes || 1000` without full `computeScoreEntry` validation.
   - *Fix*: Enforced `mutableMatch` (`match.status === 'completed'` throws), `roundLocked` checks, required chart existence, and strict `computeScoreEntry` validation on both tiebreak score endpoints ([lib/tournament-engine.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/lib/tournament-engine.js)).

2. **`computeScoreEntry` Accepted `pure + far + lost > totalNotes`**
   - *Minimal Counterexample*: Passing `{ pure: 900, shinyPure: 800, far: 200, lost: 100 }` on a `totalNotes = 1000` chart (sum `1200 > 1000`) computed a bogus `10,000,800` score instead of rejecting impossible judgements.
   - *Fix*: `computeScoreEntry` now throws whenever `hasJudgements && notes > 0 && judgementSum > notes` ([lib/tournament-engine.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/lib/tournament-engine.js)).

3. **`delete-song` Permitted Dangling Chart References**
   - *Minimal Counterexample*: Deleting `de-12` while set as `W-R1-M1.songSelection.hostPick` removed it from `library`, causing later `record-match-score` or tiebreak evaluation on that chart to fail/display fallback `1000` notes.
   - *Fix*: Added `isSongReferenced(next, id)` checking all qualifier sets, tiebreaks, drawn pools, bans, picks, host picks, and match slots before allowing deletion.

4. **`upsert-player` Permitted Duplicate `checkInNo` & Invalid `ptt`**
   - *Minimal Counterexample*: Inserting two players with `checkInNo: 1` or `checkInNo: -2`, `ptt: 99` succeeded and broke LinkPlay grouping and HUD display.
   - *Fix*: Enforced unique positive integer `checkInNo` and finite `ptt` in `[0, 14]` in `upsert-player`.

5. **Duplicate Placements Possible in `finalStandings`**
   - *Minimal Counterexample*: Partial walkover / manually injected match states could list the same `playerId` across two placement rows if not deduplicated.
   - *Fix*: Added `seen` set deduplication in `advanceDoubleEliminationBracket`.

6. **8-Song Roulette Truncated Pool to 6 Cards (Dropping Winners at Index 6–7)**
   - *Minimal Counterexample*: Triggering roulette with `8` songs and `winnerSongId = pool[7]` truncated DOM cards to `.slice(0, 6)` so `pool.indexOf(winnerSongId) === -1`, clamping `winIdx` to `Math.max(0, -1) = 0` and lighting up song #0 instead of song #7.
   - *Fix*: Implemented `resolveRouletteWindow(..., 8)` in both [lib/tournament-engine.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/lib/tournament-engine.js) and [public/overlay/overlay-app.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/public/overlay/overlay-app.js), paired with `.pool-grid.pool-8` 4×2 CSS layout in [public/overlay/overlay-scenes.css](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/public/overlay/overlay-scenes.css).

7. **Missing Tiebreaker Score Entry & Confirmation UI**
   - *Minimal Counterexample*: `record-qualifier-tiebreak-score` and `record-match-tiebreak-score` existed in backend actions and role permissions, but neither [public/scorekeeper/scorekeeper.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/public/scorekeeper/scorekeeper.js) nor [public/control/control.js](file:///home/antigravity/VivoWalker/ACAHKU-Arcaea-Competition-2027/public/control/control.js) rendered inputs or confirm toggles for tiebreakers.
   - *Fix*: Added full DE and Qualifier tiebreaker judge cards + confirm toggles in `scorekeeper.js` and quick tiebreak confirmation / creation UI in `control.js`.
