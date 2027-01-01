# ACAHKU Arcaea Competition 2027

[繁體中文](README.zh-Hant.md) · [Grand Final voting setup and rehearsal](docs/song-vote.md) · [MC runbook](docs/song-vote-runbook.md)

Broadcast, scoring, and tournament management system for the **ACAHKU Arcaea Competition 2027** (Session 2026–2027), built with zero external npm dependencies on Node.js 24 ESM, SSE real-time state push, and a shared Arcaea-inspired interface with a local SVG backdrop.

---

## Run locally

Requires **Node.js 24.2 or later** in the 24.x series (see `.nvmrc`).

```sh
npm ci
npm start
```

Use the corresponding pairing code printed in the server terminal to connect each staff desk. OBS uses the public state stream. A new event starts at the standby cue with an empty roster. Main control can load the rehearsal from **Setup → Backups & Reset → Load 8-player rehearsal**.

Environment variables:
- `HOST` (default `127.0.0.1`): Set to your LAN IP when connecting OBS Studio or tablets (e.g., `/scorekeeper/`, `/host/`) from another device.
- `PORT` (default `3000`): HTTP server port.
- **Setup → Backups & Reset** compares chart IDs, titles, difficulties, levels, constants, note counts, pools, eligibility and host assignments across the preset, live state and backup. Review differences before restoring. The backup retains its charts and scores. Control also flags mismatches after automatic recovery. Check the event song list before scoring. For intentional preset changes, independently verify the affected rows in `test/event-chart-reference.json`.
- `DATA_DIR` (default `./data`): Directory for atomic state persistence (`tournament-state.json`) and rolling backups (`data/backups/`).
  Keep the entire directory when backing up. JSON snapshots only reference uploads in `media/`. The server never automatically prunes uploads. Check free space before an event. The internal offline maintenance function `pruneUnusedMedia()` checks all retained backups and moves unused files to `media-quarantine/<batch>/`. To recover a clip for an older export, stop the server and copy the file back into `media/` under its original name.
  Snapshots containing the retired trailer scene, cue or media slot are unsupported. If the primary file contains one, startup stops without rolling back. Keep the original directory intact and use a fresh `DATA_DIR` for a new event.

---

## Broadcast & Operator Endpoints

| Role / View | URL | Notes |
| :--- | :--- | :--- |
| **Broadcast Hub** | `http://127.0.0.1:3000/` | Overview, OBS setup URL copy, and quick links to all operator views and scenes |
| **OBS Master Live Router** | `http://127.0.0.1:3000/overlay/live.html?obs=1` | Single persistent **1920 × 1080** Browser Source with transparent canvas & SVG `#capture-mask` alpha cutouts (append `&scene=<id>` or `&theme=light\|conflict\|beyond` to pin) |
| **Broadcast Standby Screen** | `http://127.0.0.1:3000/overlay/` | Modern 1080p Opening Standby screen (same view as `/overlay/start`; append `?obs=1` for OBS, or use `/overlay/intermission` for breaks). Use `/overlay/live.html?obs=1` as the primary all-in-one OBS source. |
| **Director Control Desk** | `http://127.0.0.1:3000/control/` | Next cue, scoring, program preview, manual scene overrides, theme/transition switcher, 3-2-1 countdown, roulette spin, Qualifier Plan A/B, 14-match Double Elimination & library editor |
| **Arbiter Scorekeeper (UG103)** | `http://127.0.0.1:3000/scorekeeper/` | Touch-ready judgement entry (`PURE`, `Shiny PURE`, `FAR`, `LOST`, gauge mode) with live formula preview |
| **MC / Host Desk** | `http://127.0.0.1:3000/host/` | Portrait phone desk. Tap a chart or Pass, then confirm in the bottom bar. Expand Match details, standings and prizes as needed. Grand Final manual picks are announced together. |

---

## Live production

### Operating the desk

- **Desk only** opens a workspace. **Take to Program** changes the live output. **Tournament action** handles decisions such as locking a tiebreak. **Break…** asks before cutting to intermission. **All Scenes** retains direct manual cues.
- **Enter Track Scores** returns to the on-air track and focuses the first missing entry. Save or discard drafts before switching tracks. If a save is unconfirmed, check the saved score and the Program monitor before retrying. Reconnecting desks block action submissions until the live snapshot arrives. A server rollback reloads the desk and discards local edits.
- **OBS → Custom Browser Source** builds a separate URL for a fixed scene, theme, motion or audio setting. Open a silent preview without changing Program. Keep the main source on **Follow Program** and enable audio on only one source. The OBS verification mark records an operator check.

### Rules briefing

Use **Local Preview Rehearsal** in Control to try either plan off air. On Program, Host advances one cue at a time. Wait for each animation to settle before pressing **Next**. **Previous** returns to the last frame of the preceding cue. Control can replay a cue. Skipping the briefing goes straight to Qualifiers.

- In Plan A, Stage 1 places 1–4 take seeds 1–4. Revival starts from zero and awards seeds 5–8. In Plan B, alternate group places A1, B1, A2, B2 through A4, B4. Pause on A8 or B6 to explain the seed order.
- After the draw, follow Nozomi (#17) through the bracket in gold. M1–M5 show the eight-song draw, optional bans, picks, host reveal and three-track total. D9 returns to the bracket.
- G1–G5 show sample in-person votes, both audience picks, a subtotal, the return to the Spectator Room and the host reveal before the final total. Pause on G3 to explain the return. F7–F9 show the decision, awards and recap.
- These examples use fictional songs and scores with cropped club posters. The briefing never starts voting or changes match scores. Reduced motion shows the settled frame of each cue.

### Event setup

The three six-digit staff PINs and the session key stay in `DATA_DIR`. Keep that folder private. Optional overrides are `CONTROL_PIN`, `SCOREKEEPER_PIN` and `HOST_PIN`. Use different PINs for each desk.

New events load the 2027 song pool automatically. To update an existing event before drawing or scoring, export a backup and use **Setup → Song Library → Apply event preset**. This replaces the chart library, song previews, both qualifier sets and host assignments. Starting the server preserves existing events.

The preset contains 97 entries, including repeat appearances and two dedicated tiebreak charts. Host assignments follow the workbook's W/L match labels. All entries have a jacket and a selection preview. Three charts also have a **Full audio** link in the library. The qualifier sheet supplies display levels only. The six Future chart constants were cross-checked against [Arcaea Wiki](https://wikiwiki.jp/arcaea/譜面定数表) and the [mobile chart constants table](https://oshikatsu-techo.com/games/arcaea/chart-constants). The preset and media are public in the repository. The on-air view still hides the third pick until the reveal.

1. In **Setup** check the event, chart data and both pools. In **Qualifiers** paste one competitor per line, save both three-chart sets and randomize the call order or use check-in number order. Auto selects Plan A or B. Before the draw, click **Edit check-in numbers** or a player number. Enter all changes, including swaps, then click **Save numbers** once each player has a unique positive whole number.
2. In **Broadcast Control** choose a batch or match. Use the suggested action beside the on-air scene. The director or scorekeeper can save scores. The director controls when results appear.
3. Under **OBS** save OBS source names and verify the preview whenever players or layouts change. Align sources manually in OBS using the displayed coordinates. Use **All Scenes** for direct cues, **OBS** for themes and transitions, and **Referee** for rulings. Use 4:3 webcams. Prepare separate OBS scenes for each layout and switch manually. For three players, place **592 × 444** feeds at **(44, 293)**, **(664, 293)** and **(1284, 293)**. For two qualifiers, place **768 × 576** feeds at **(178, 222)** and **(974, 222)**. For double elimination, place **848 × 636** feeds at **(48, 223)** and **(1024, 223)**. Older four-slot configurations retain the first three source names. Recheck the preview after upgrading. Positions stay fixed across all three tracks. Scores appear from track 2 and include completed tracks only.
4. **Standby** controls the break screen and loop. Call a match from **Bracket**. **Song selection** manages the draw, bans, picks, previews, music and Grand Final video. Confirm the match in **Bracket** before advancing.
5. In **Setup → Backups & Reset**, export a backup or preview a snapshot before restoring it. A correction under the referee tools shows affected downstream matches before a result is reopened. Restore and correction require a reason and a current preview.
6. After confirming a match, take **Bracket** to show the latest advancement once. In Control use **Overview** for the static map, **Replay** to replay or **Skip Animation** to return immediately. Pairing remains provisional until the required matches and draws finish.

In **Song selection → Secret Track video**, choose the exact chart and use **Upload & save** for an MP4 or WebM. Repeat for each chart. A check mark indicates a saved video. To remove a binding, clear the path and click **Save path**. From **Bracket**, select the pair and click **Call Next Match**. The programme holds the two names until **Start Song Selection**. After updating the server, refresh the OBS Browser Source before going live. **Replay Preview ×2** restarts both passes on Match Ready without changing scores or slots.

In non-final DE matches (`R1–R5`), confirm **P2 Pick** on air, wait for its preview to finish, then click **Start Host Choice**. The lock moves to the centre and the layout fades out. The bound PV (or a four-second silent placeholder) plays once. The layout returns before the track is revealed and its preview plays. Off air, P2 Pick only saves the choice. Return to Song Selection to start the reveal. **Match Ready** plays the upcoming track preview twice before resuming BGM. Taking gameplay immediately stops all programme audio. In **Grand Final**, keep the announcement scene on air and click **Reveal with video** after both audience tracks finish and `grand-final-totals` has been shown. **Skip video** reveals immediately. Changing scenes during playback cancels the pending reveal (click **Reveal on air** to retry). The **Grand Final reveal** scene remains independent.

Use the media upload controls or put local files in `public/assets/{intermission,finale,song-preview,bgm}/`. Video accepts MP4 or WebM and audio accepts MP3, Ogg, M4A or WAV. Uploads are limited to 512 MiB and clips to one hour. Keep `data/media/` and bundled media with the event when moving it. JSON exports contain private selections and exclude media bytes. Enable OBS audio for the program source. Previews are silent and additional sources can use `?audio=0`. Use `?reduced=1` to disable transitions. Use a single audible Program source. Link Play and double elimination gameplay (including finals) cut all audio immediately. A preview clip or video takes priority over music. A saved general BGM replaces scene loops except in the briefing and single-track results. Reduced motion keeps music and skips animated cues. The opening uses Title Core, standby breaks and rules use Story, preparation and score checks use Main Menu VS, voting, draws and the bracket use Course, scores use Result Core and awards use Course Success. Single-track results use the bundled VS intro and loop in place of the general background track. Use `&sfx=0` to disable effects or `&bgm=0` to disable music on a source that already has query parameters. If a browser blocks autoplay, click inside the source once.

## Implemented Competition Rules (2026–2027 Proposal)

- **Official Score Formula**.
  `Score = floor((PUREs + 0.5 × FARs) / Total Notes × 10,000,000) + Shiny PUREs`
  Record the displayed score when it is available, including zero and Track Lost.
- **Qualifier Round**. Enter the roster and six designated charts in **Qualifiers**, announce the two sets, then draw the call order. Check-in numbers stay with each player throughout the event. Call batches in drawn order. **Webcams per batch** defaults to three with the last four split into two pairs. Choose two before drawing to prioritize pairs with a final trio for odd counts. This applies separately to each qualifying round, including Revival.
  - **Batch reveal**. Driven by [public/overlay/standings.js](public/overlay/standings.js) using server timestamps (`ArcaeaScoreRules.standingsTimeline`). After all three scores for every active player in a group are recorded, choose **播放本組排名**. The first group centers cleanly and flies into rankings directly. Subsequent groups hold the prior board cleanly before dimming behind frosted glass, revealing Track 1–3 sequentially and rolling totals into view; uninserted members hold in a compact bottom staging rail while each card flies continuously into its incremental rank slot (scrolling down smoothly for ranks below `#8`). Top-4 contenders, 5th-place runs, and cutoff ties trigger a Bracket-style local cutline focus with position-linked `smoothstep` color interpolation and dual-layer rank digit crossfades (merging consecutive Top-4 shifts cleanly under 20s). Active reveals use a frozen public snapshot isolated from mid-reveal score edits or switching the active director group, and `?reduced=1` steps deterministically across phases without leaking final placements early. **Skip Animation** jumps to the completed board immediately, **重播本組** replays the current group cleanly, and refreshing OBS rejoins mid-timeline without flashing the final board. [Watch the updated rehearsal](docs/qualifier-standings.mp4).
  - **Track result**. Once the current batch has scores for this track, take **顯示本組單曲成績** to show individual scores, grades and judgements in camera order. Advance to Batch ready for Tracks 2 and 3. After Track 3, advance to the batch standings reveal.
  - **Live standings**. Use **即時排名** on the broadcast desk or open `/overlay/live.html?scene=qualifier-standings`. The top four stay visible. After five seconds the lower list scrolls smoothly to the last player and stops (while `?reduced=1` steps cleanly in bounded pages ending at the exact final row). Manual four-row steps pause scrolling. Use **繼續捲動** to resume or **從頭播放** to restart. Changes animate from the last board shown in this browser. The first load shows the current standings directly.
  - **Restoring a four-player qualifier in progress**. Older saves without a batch setting use pairs. Recovery keeps the selected track and scores and opens the first unfinished pair in the old batch. A final solo player joins the preceding pair. Check the call list and OBS sources before resuming. When switching to the second pair, select its first unfinished track.
  - **Plan A (`<= 20` players)**. Stage 1 ranks the three-song total. Confirm the top four for seeds `#1`–`#4` before Revival. Select **Start Revival Round** to put Batch Ready on air for Group 1, Track 1. The rest play the second set for seeds `#5`–`#8` with a fresh total. **Lock Top 8 → Seed Bracket** appears after Revival scores and cutoff decisions are complete.
  - **Plan B (`> 20` players)**. Odd positions in the call order enter Group A and even positions enter Group B. Each group advances its top four on its own three-song total. Seeds interleave A1, B1, A2, B2, A3, B3, A4, B4.
  - Only ties spanning fourth and fifth require a tiebreak. Include everyone tied at that cutoff. For ties entirely within the Top 4, assign seeds by display name (A–Z, case-insensitive), then check-in number. Record any ACA ruling on the cutoff or vacant slots before advancing.
- **Double Elimination Stage (14 Matches, R1–R6)**.
  - Seeded highest vs. lowest Qualifier seed in **every round** (`W-R1` 1v8/2v7/3v6/4v5, dynamic seed re-pairing in `W-R2`, `L-R1`, `L-R2`, `W-F`, `L-R3`, `L-F`, and single `GF`).
  - **R1–R5**. The preset assigns host tracks 1–13 in bracket order. Check the assignment before drawing eight different songs from the 66 eligible DE entries (`de-37`, *Aegleseeker*, is disabled and reserved for the `L-R3` host slot; the draw engine also excludes any `de-pool` chart matching a host chart's title and difficulty). Non-GF draws follow a 5-tier progressive difficulty quota: Tier 1 (`W-R1`: `10 ×5, 10+ ×3`), Tier 2 (`L-R1`: `10 ×4, 10+ ×4`), Tier 3 (`W-R2 / L-R2`: `10 ×2, 10+ ×5, 11 ×1`), Tier 4 (`L-R3`: `10+ ×5, 11 ×3`), and Tier 5 (`W-F / L-F`: `10+ ×3, 11 ×5`), preferring unplayed charts across matches with nearest-bucket fallback on custom reduced libraries and keeping drawn display order shuffled. The draw is silent and can be skipped. Use the eight drawn charts in order of play — P1 ban, P2 ban, P1 pick, P2 pick. Either player can pass their ban. Each confirmed chart plays its preview once. After P2, start Host Choice manually as described above. Play/scoring cannot start until the host track is revealed. All three tracks are then played in order, and the three-song total determines the winner.
  - A DE draw accepts only 10, 10+ and 11. It tries all feasible quota distributions before borrowing from adjacent levels. Control and Host display actual counts for a fallback. An invalid unscored legacy draw must be redrawn before play.
  - A ban, pass or pick locks the draw. Only Control can use **Force redraw** with a recorded reason before any score or tiebreak. The server chooses the seed. A redraw clears both bans and picks.
  - Host charts cannot occupy another host slot, a qualifier set, a DE candidate pool or a tiebreak. Check for conflicts before assigning a new host pick. A tiebreak requires an unresolved tie and no pending tiebreak in that round or match.
  - **Grand Final (`GF`)**. The preset draws all eight Final entries. Record two audience choices by vote or MC decision and a third song from the host. A single final determines Champion and First Runner-up. The Losers’ Final loser places third.
  - Follow the primary cue to select, announce, prepare and play a tiebreak. Check the camera assignments for each group. Save each score, confirm in Control and show the result before returning to standings or completing the match. Manual ACA rulings are under **Manual ACA ruling**.
  - The first two playoffs across the entire event use ⊥⊬ (FTR 10.7) then Heavenly caress (BYD 10.9). Each further playoff draws an unused DE title, excluding host choices, GF titles, qualifier sets and active draws. It leaves future DE draws. A repeated tie consumes the next song only for those still tied at the cutoff. Never add scores across rounds. You can cancel the latest unscored fixed selection. Random draws are locked. Use referee replay for corrections.
  - Confirm match results before advancing. Record an ACA ruling for a tied result. An entered score locks its track slot. To correct a chart later, first clear the affected score entries while the match is open.
- **Attendance**. Main control can start a ten-minute wait for a called competitor and mark them present on arrival. The server disqualifies an absent competitor at expiry. When a four-person field has a vacancy before calling its matches, use **Draw byes**. For an assigned match after the field has started, the eligible opponent advances by walkover.

---

## Verify

Run the full automated unit & integration test suite:

```sh
npm test
```

GitHub Actions executes `npm test` on every push and pull request.

### Full tournament rehearsal

Run `node --test test/rehearse-competition.js` to exercise both formats from roster entry to a restored podium. Each run creates its own temporary directory, uses a simulated clock and removes its rehearsal data afterwards. Plan A includes a ten-player cutoff, Revival and manual Grand Final picks. Plan B includes the Group A to B handoff, simulated ballots and an MC ruling. Both run all 14 matches. No Google credentials or OBS installation are needed.

During a qualifier break, use **Resume Qualifiers**. For a paused match the desk returns to Ready. Leave track results via the primary cue before changing the batch or track. In Plan B, choose **Start Group B** after the last Group A standings. For large playoff results, allow eight seconds per page of up to four players.

### Live server endurance check

Run `node test/soak-live.js 3600 5000` for one hour with five seconds between scene changes. The two arguments are duration in seconds and delay in milliseconds. It finishes the current cycle before exiting. Defaults are 60 seconds and 1000 ms. It starts a loopback server with its own temporary directory and pairs three staff clients plus two public streams. It checks every revision, scene, heartbeat, client count and backup retention. Each report includes process RSS in MiB (server and test clients combined), peak action-to-all-streams latency in ms, and each stream’s role, revision and ping count.

Separately rehearse on the production machine with real cameras and the exact OBS profile. Record locally, inspect Stats for rendering and encoding lag, replay the recording and check for doubled audio, missing cutouts or frozen frames. Try `&reduced=1` if needed and recheck all layouts after changing output settings.

### Asset Licensing Notice

`Arcaea-Broadcast-Research Gemini/` is kept untouched as a local research reference. `integration_kit/preview/sample-media/` is excluded from `public/assets/`; production song jackets and partner portraits default to clean original geometric SVGs under `public/assets/placeholders/` until replaced with tournament-licensed media.
