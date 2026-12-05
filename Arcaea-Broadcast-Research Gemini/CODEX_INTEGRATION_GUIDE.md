# Codex Integration Guide — Adapting `ACAHKU-Phigros-Competition-2026` to Arcaea

This guide gives **Codex** (and human operators) an exact, ambiguity-free recipe to upgrade `VivoWalker/ACAHKU-Phigros-Competition-2026` (Node `>=24.22.1 <25`, Express 5 + Socket.IO 4, zero-build vanilla HTML/CSS/UMD JS) into an **Arcaea Tournament Broadcast System** using `integration_kit/`.

See machine-readable paths in [`integration_kit/INTEGRATION_MANIFEST.json`](./integration_kit/INTEGRATION_MANIFEST.json).

---

## 1. Ready-to-Paste Codex Prompt

```text
Upgrade this ACAHKU-Phigros-Competition-2026 repository into an Arcaea Tournament Broadcast System using `Arcaea-Broadcast-Research/integration_kit/`:
1. Read `integration_kit/INTEGRATION_MANIFEST.json` and follow its `copy_map`, `keep_untouched`, `modify_targets`, and `pixel_invariants` strictly.
2. Copy all files in `integration_kit/public/` and `integration_kit/lib/arcaea-tournament-schema.js` into this repo's `public/` and `lib/` directories. Do NOT copy `integration_kit/preview/sample-media/` into `public/assets/`.
3. Keep `server.js` Socket.IO rooms, `lib/store.js` atomic persistence, pairing, and `lib/obs-adapter.js` intact.
4. Replace Phigros scoring (0..1,000,000, Perfect/Good/Bad/Miss) with Arcaea scoring (0..10,000,000 + shinyPure, PST/PRS/FTR/BYD/ETR) in `lib/default-state.js`, `lib/match-rules.js`, `lib/state-validation.js`, `public/js/score-rules.js`, and scorekeeper/control forms.
5. Update `public/overlay/common.css` and `public/overlay/*.html` to import `arcaea-overlay.css` and use `window.ArcaeaComponents` + `window.ArcaeaMotion` while preserving SVG `#capture-mask` alpha cutouts for OBS.
6. Run `node --test` and confirm zero failures and zero console/404 errors in headless Chrome.
```

---

## 2. Quick Copy Steps (PowerShell / Bash)

```powershell
# From the root of your target ACAHKU repository ($TARGET) and this kit ($KIT = "<repo>/integration_kit"):
Copy-Item "$KIT\public\assets\fonts\*" "$TARGET\public\assets\fonts\" -Force
Copy-Item "$KIT\public\assets\arcaea" "$TARGET\public\assets\arcaea" -Recurse -Force
Copy-Item "$KIT\public\assets\ui\*" "$TARGET\public\assets\ui\" -Force
Copy-Item "$KIT\public\overlay\arcaea-overlay.css" "$TARGET\public\overlay\arcaea-overlay.css" -Force
Copy-Item "$KIT\public\js\*" "$TARGET\public\js\" -Force
Copy-Item "$KIT\lib\arcaea-tournament-schema.js" "$TARGET\lib\arcaea-tournament-schema.js" -Force
```

Then import `./arcaea-overlay.css` at the top of `public/overlay/common.css` (and remove conflicting `saira` `--broadcast-font` rules from Phigros), and include `<script src="../js/arcaea-score-rules.js"></script>`, `<script src="../js/arcaea-motion.js"></script>`, and `<script src="../js/arcaea-components.js"></script>` in `public/overlay/*.html`.

---

## 3. Keep Untouched vs. Modify Matrix

| Keep Untouched (ACAHKU Infra) | Modify / Adapt for Arcaea |
| :--- | :--- |
| `server.js` Socket.IO room & state broadcast loop | `public/overlay/common.css` (import `arcaea-overlay.css`) |
| `lib/store.js`, `lib/data-directory-lock.js` | `public/overlay/*.html` (19 scene views + `live.html`) |
| `lib/pairing-attempts.js`, `lib/pairing-credentials.js` | `public/js/score-rules.js`, `result-presentation.js`, `selection-roulette.js` |
| `lib/obs-adapter.js`, `lib/backup-index*.js` | `lib/default-state.js`, `lib/match-rules.js`, `lib/adjudication.js` |
| `public/js/socket.js`, `draft-storage.js`, `media-warmup.js` | `lib/state-validation.js`, `lib/scorekeeper.js` |
| OBS `#capture-mask` SVG slot geometry (`<mask>`) | `public/scorekeeper/scorekeeper.js`, `public/control/control.js`, `public/host/host.js` |

---

## 4. 19 ACAHKU Scenes (+ `live.html`) Mapping

| Scene / Overlay File | Arcaea Components & Styling |
| :--- | :--- |
| `live.html` | Master router hosting `#canvas.arc-app` + `ArcaeaMotion.createTransitionFSM` |
| `start.html`, `intermission.html`, `arcaea-trailer.html` | `ArcaeaTopBar` + `SideDialog` / `.arc-glass-panel` / `ShutterOverlay` |
| `qualifier-waiting.html`, `double-elimination-waiting.html` | `ArcaeaTopBar` + `SeedBoard` + `SideDialog` + `JacketStage` |
| `qualifier-match.html`, `double-elimination-match.html` | `ArcaeaTopBar` + `PlayerScoreBar` (`roomplayer-basic`) + `CaptureMask` + `.lower-song-pill` |
| `qualifier-processing.html`, `double-elimination-processing.html` | `ArcaeaTopBar` + `.spinner-diamond` + `.cd-strip` |
| `song-result.html`, `result.html` | `ResultsBanner` + dual `.res-card` + `.clear-banner-stage` + `.score-section-box` |
| `song-selection.html`, `grand-final-announcement.html` | `DifficultySelector` (`596↔760px`) + `.pack-header-card` + `.song-cell` |
| `qualifier-tiebreak-announcement.html`, `double-elimination-tiebreak-announcement.html` | Faceted `.draw-stage` / `.draw-card` roulette + `ShutterOverlay` |
| `bracket.html`, `grand-final-totals.html`, `final-standings.html` | `ArcaeaTopBar` + `.arc-chamfer-pill` nodes + `ScoreSectionBox` + podium `SideDialog` |
| `grand-final-video.html` | `ArcaeaMotion.mountCrystalBeamCanvas` (GLSL + Canvas2D fallback) + `ShutterOverlay` |

---

## 5. Do-Not-Break Pixel Invariants

1. **No CSS scale on Song Cells**: Never add `transform: scale(...)` on `.song-cell` (`937×170`) or `.song-cell-inner` (`937×187`, `top: -8px`); fractional scaling misaligns `.corner` (`48, 18`), `.side-corner` (`48, 123`), and `.cell-right-bg` (`150, 5`).
2. **Grade Sprite Centering**: Wide `229×111` grade sprites (`grade_explus`, `grade_aa`..`grade_d`) require `.grade-wide` (`translate(-60.3%, -50%)` in cell / `-55%` in result card); `110×110` `grade_ex` requires `.grade-ex` (`translate(-50%, -50%)`).
3. **TopBar Hexagon Button**: `.arc-topbar .tb-hex` MUST stay `width: 128px; height: 64px; align-self: flex-start`.
4. **Potential Diamond**: `.arc-ptt-badge span` uses `transform: translateY(-20%)` so PTT sits in the upper cavity above bottom stars.
5. **Ban Overlay Z-Order**: `.song-cell.banned .cell-lock-overlay` stays at `z-index: 4` behind `.corner` and `.side-corner` (`z-index: 5`) while hiding `.cell-grade-icon, .cell-clear-icon`.
6. **OBS Alpha Safety**: `#canvas.arc-app` keeps `isolation: isolate` so `mix-blend-mode: screen` bursts do not break transparent OBS areas (`?obs=1`).

---

## 6. Public-Broadcast Licensing Boundary

- Official UI chrome textures and fonts (`public/assets/arcaea/`, `public/assets/fonts/`) come from the Arcaea APK study pack and are isolated cleanly for broadcast reproduction.
- **Do NOT ship `integration_kit/preview/sample-media/` into public broadcast deployments** — those sample song jackets and partner illustrations exist strictly for local offline verification (`preview/kit-verify.html`). Populate song jackets from authorized tournament organizer assets.

---

## 7. Verification Commands

```bash
# 1. Verify integration_kit unit tests (score rules, motion FSM, component HTML/XSS, schema + asset map)
node --test integration_kit/test/arcaea-kit.test.js

# 2. Rebuild integration_kit from asset_pack if textures/tokens change
python scripts/build_integration_kit.py

# 3. Verify baseline research demos & asset pack integrity
node scripts/test_demos_chrome.mjs
python scripts/verify_final.py
```
