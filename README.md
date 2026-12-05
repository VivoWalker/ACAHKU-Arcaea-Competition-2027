# ACAHKU Arcaea Competition 2027

[繁體中文](README.zh-Hant.md)

Broadcast, scoring, and tournament management system for the **ACAHKU Arcaea Competition 2027** (Session 2026–2027), built with zero external npm dependencies on Node.js 24 ESM, SSE real-time state push, and the official Arcaea UI visual kit (`public/assets/arcaea/`, `public/assets/ui/`, `public/overlay/arcaea-overlay.css`).

---

## Run locally

Requires **Node.js 24.2 or later** in the 24.x series (see `.nvmrc`).

```sh
npm ci
npm start
```

Environment variables:
- `HOST` (default `127.0.0.1`): Set to your LAN IP when connecting OBS Studio or tablets (e.g., `/scorekeeper/`, `/host/`) from another device.
- `PORT` (default `3000`): HTTP server port.
- `DATA_DIR` (default `./data`): Directory for atomic state persistence (`tournament-state.json`) and rolling backups (`data/backups/`).

---

## Broadcast & Operator Endpoints

| Role / View | URL | Notes |
| :--- | :--- | :--- |
| **Broadcast Hub** | `http://127.0.0.1:3000/` | Overview, OBS setup URL copy, and quick links to all operator views and scenes |
| **OBS Master Live Router** | `http://127.0.0.1:3000/overlay/live.html?obs=1` | Single persistent **1920 × 1080** Browser Source with transparent canvas & SVG `#capture-mask` alpha cutouts (append `&scene=<id>` or `&theme=light\|conflict\|beyond` to pin) |
| **Broadcast Standby Screen** | `http://127.0.0.1:3000/overlay/` | Arcaea 1080p Standby screen connected to live SSE state |
| **Director Control Desk** | `http://127.0.0.1:3000/control/` | Program preview, 19-scene cue matrix, theme/transition switcher, 3-2-1 countdown, roulette spin, Qualifier Plan A/B, 14-match Double Elimination & library editor |
| **Arbiter Scorekeeper (UG103)** | `http://127.0.0.1:3000/scorekeeper/` | Touch-ready judgement entry (`PURE`, `Shiny PURE`, `FAR`, `LOST`, gauge mode) with live formula preview |
| **MC / Host Desk (UG104)** | `http://127.0.0.1:3000/host/` | Live cue sheet, Qualifier Top-4 cutoffs, chart constants/BPM, prize summary, and private Host Secret 3rd Track preview |

---

## Implemented Competition Rules (2026–2027 Proposal)

- **Official Score Formula**:
  `Score = floor((PUREs + 0.5 × FARs) / Total Notes × 10,000,000) + Shiny PUREs`
- **Qualifier Round (4-Player LinkPlay Groups)**:
  - **Plan A (`<= 20` players)**: Stage 1 (all players, 3 designated songs, Top 4 advance to Seeds `#1`–`#4`) followed by Revival (remaining players, 3 different songs with **zero score carryover**, Top 4 advance to Seeds `#5`–`#8`).
  - **Plan B (`> 20` players)**: Split into Group A & Group B playing distinct 3-song pools; Top 4 from each group advance to Top 8.
  - Cutoff ties trigger a random tiebreaker track from the Arcaea song list.
- **Double Elimination Stage (14 Matches, R1–R6)**:
  - Seeded highest vs. lowest Qualifier seed in **every round** (`W-R1` 1v8/2v7/3v6/4v5, dynamic seed re-pairing in `W-R2`, `L-R1`, `L-R2`, `W-F`, `L-R3`, `L-F`, and single `GF`).
  - **R1–R5**: 8 songs drawn from the DE pool → P1/P2 ban 1 each → P1/P2 pick 1 each → Host designates a secret 3rd song (redacted on `/api/public-state` and OBS overlays until explicitly revealed). Higher 3-song cumulative total wins.
  - **Grand Finals (`GF`)**: 8-song GF pool → 2 Audience Picks + 1 Host Secret 3rd Track.

---

## Verify

Run the full automated unit & integration test suite:

```sh
npm test
```

GitHub Actions executes `npm test` on every push and pull request.

### Asset Licensing Notice

`Arcaea-Broadcast-Research Gemini/` is kept untouched as a local research reference. `integration_kit/preview/sample-media/` is excluded from `public/assets/`; production song jackets and partner portraits default to clean original geometric SVGs under `public/assets/placeholders/` until replaced with tournament-licensed media.
