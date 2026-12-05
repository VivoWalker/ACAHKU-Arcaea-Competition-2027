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

Use the corresponding pairing code printed in the server terminal to connect each staff desk. OBS uses the public state stream. A new event starts at the standby cue with an empty roster. Main control can load the rehearsal from **Library & Event**.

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
| **MC / Host Desk (UG104)** | `http://127.0.0.1:3000/host/` | Cue sheet and song selection for the called match, including the private third track and the Grand Final audience choices |

---

## Implemented Competition Rules (2026–2027 Proposal)

- **Official Score Formula**.
  `Score = floor((PUREs + 0.5 × FARs) / Total Notes × 10,000,000) + Shiny PUREs`
  Record the displayed score when it is available, including zero and Track Lost.
- **Qualifier Round**. Enter the roster and six designated charts in **Qualifier**, announce the two sets, then draw competitor numbers. Call batches of up to four in drawn order.
  - **Plan A (`<= 20` players)**. Stage 1 ranks the three-song total. Confirm the top four for seeds `#1`–`#4` before Revival. The rest play the second set for seeds `#5`–`#8` with a fresh total.
  - **Plan B (`> 20` players)**. Odd drawn numbers enter Group A and even numbers enter Group B. Each group advances its top four on its own three-song total. Seeds interleave A1, B1, A2, B2, A3, B3, A4, B4.
  - Record any ACA ruling on a tied qualifying or seed position and on vacant slots before advancing.
- **Double Elimination Stage (14 Matches, R1–R6)**.
  - Seeded highest vs. lowest Qualifier seed in **every round** (`W-R1` 1v8/2v7/3v6/4v5, dynamic seed re-pairing in `W-R2`, `L-R1`, `L-R2`, `W-F`, `L-R3`, `L-F`, and single `GF`).
  - **R1–R5**. Designate the host song privately in advance, draw eight distinct candidates from the announced double-elimination pool and record each competitor’s ban or pass and pick. The three-song total determines the winner. The public stream shows the host chart after the reveal.
  - **Grand Final (`GF`)**. The eight candidates can come from a separate Grand Final pool. Record two audience choices by vote or MC decision and a third song from the host. A single final determines Champion and First Runner-up. The Losers’ Final loser places third.
  - Confirm match results before advancing. Record an ACA ruling for a tied result. An entered score locks its track slot. To correct a chart later, first clear the affected score entries while the match is open.
- **Attendance**. Main control can start a ten-minute wait for a called competitor and mark them present on arrival. The server disqualifies an absent competitor at expiry. When a four-person field has a vacancy before calling its matches, use **Draw byes**. For an assigned match after the field has started, the eligible opponent advances by walkover.

---

## Verify

Run the full automated unit & integration test suite:

```sh
npm test
```

GitHub Actions executes `npm test` on every push and pull request.

### Asset Licensing Notice

`Arcaea-Broadcast-Research Gemini/` is kept untouched as a local research reference. `integration_kit/preview/sample-media/` is excluded from `public/assets/`; production song jackets and partner portraits default to clean original geometric SVGs under `public/assets/placeholders/` until replaced with tournament-licensed media.
