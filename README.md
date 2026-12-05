# ACAHKU Arcaea Competition 2027

[繁體中文](README.zh-Hant.md)

The production console and OBS graphics for the 2027 Arcaea competition organised by the Animation and Comics Association, HKU. One local server connects the director, host, scorekeepers and the broadcast.

## Run locally

With Node.js 24.2 or later in the 24.x series installed, run these commands from the repository root.

```sh
npm ci
npm start
```

Open the [broadcast home page](http://127.0.0.1:3000/) on the production computer. Use the corresponding pairing code printed in the server terminal for each staff role.

| Role | Local address | Responsibility |
| --- | --- | --- |
| Main control | <http://127.0.0.1:3000/control/> | Prepare the event, call competitors, confirm results, record rulings and cue OBS. |
| Host | <http://127.0.0.1:3000/host/> | Run song selection for the match called by main control. |
| Scorekeeper | <http://127.0.0.1:3000/scorekeeper/> | Record result-screen scores in the current scorecard. |
| OBS Browser Source | <http://127.0.0.1:3000/overlay/> | Display the director’s cue. Set the Browser Source to **1920 × 1080**. The initial cue is **Standby**. |

The server uses loopback by default. For OBS or staff on a trusted production LAN, set `HOST` to the server’s LAN address and use that address on the other devices. `PORT` defaults to 3000. Keep the same Browser Source loaded as program cues change.

## Run the event

1. In **Setup**, enter the official chart library and registered roster. Use `Title | Chart | Notes | DE` per chart. `Notes` is optional for a displayed score. Use `DE` for the announced Double Elimination pool. Choose two distinct qualifier sets of three songs and announce them on ACA’s Instagram in advance. Draw the competitor numbers before the event. The software uses those numbers to order batches of up to four within each round or group.
2. In **Qualifiers**, call the batches and record the three scores for every eligible competitor. With up to 20 entrants, everyone plays the first set and the top four advance. The remaining entrants play the revival set for the other four places. Above 20, the random draw splits odd numbers into Group A and even numbers into Group B. Each group has its own set and advances its top four. Confirm each set independently.
3. In **Bracket**, seed the eight slots and call a ready match. For R1–R5, the host designates a separate third song in advance and draws eight distinct songs from the announced pool. Each competitor can ban one song from that pool or pass, then picks one of the remaining drawn candidates. The host reveals the reserved song when ready to score it. Across matches, the same pool songs can appear again under the supplied rules.
4. In the Grand Final, the host enters eight candidates, including charts outside the regular pool if desired. Record two distinct audience choices determined by voting or the MC. The host selects a different third song. Both finalists play all three songs. Confirm their summed scores to determine Champion and First Runner-up. The Losers’ Bracket Final loser places third.
5. In **Broadcast**, cue the on-air selection, song, results, bracket, podium or standby. Saving scores and opening the host song to the scorekeeper are separate from putting them on air.

### Scoring and referee decisions

Enter the score shown by the game, including Track Lost and a valid zero. With chart note count and judgements available, the scorecard can also calculate `floor((PURE + 0.5 × FAR) × 10,000,000 / chart notes) + shiny PURE`. PURE includes shiny PURE. If both values are entered, the game display is the recorded score. Competitors remain on the result screen until it is recorded. Check the scores before confirming advancement or a match result.

Qualifier totals are independent across sets. The seed order places the first-round qualifiers ahead of revival qualifiers in Plan A. Plan B interleaves the ranked group qualifiers as A1, B1, A2, B2, A3, B3, A4, B4. R1 pairs 1–8, 2–7, 3–6 and 4–5.

The bracket has fourteen scheduled matches across six rounds. R2 reseeds each four-person field and R3 reseeds the four-person Losers’ Bracket field, pairing the highest original seed with the lowest. A first Winners’ Bracket loss sends an eligible competitor to the Losers’ Bracket. A Losers’ Bracket loss eliminates them. The rules schedule a single decisive Grand Final, even when the Winners’ Bracket champion is previously undefeated.

For ties that affect qualification, seeding or a match winner, record ACA’s decision before advancing. When fewer than four eligible players remain in a qualifier round or group, record ACA’s decision on the vacant slots. A disqualification after confirmation leaves the affected slot vacant. When a four-person field loses a competitor before any match in that field is called, draw its byes from the remaining eligible players. Once a match is called in that field, an assigned opponent advances by walkover. For unopened fields with two or one eligible competitors, each receives a bye.

Start a ten-minute wait in **Arbiter** for an absent competitor in the called batch or match. Mark them present if they arrive during the wait. At expiry, the server disqualifies them, leaves their qualifier scorecard as recorded, and resolves any bracket walkover. Record other disqualifications with the arbiter’s ruling and reason.

The crew runs in-person checks for the legitimate global game version, devices, headphones, accessories, unlocked charts and streaming consent. Competitors may warm up in the spectator area. Arbiters supervise the official unlocked-account procedure and require the competitor to go offline immediately after login, then sign out after the match. Competitors may use any partner and are encouraged to use LinkPlay where possible. Record the first attempt as displayed, including partner effects. ACA handles conduct, venue penalties and disputes. The host and MC handle audience voting or reactions at the venue.

## Save and verify

By default, the server saves each accepted action to `data/state.json`. Run one server per data directory. Use `DATA_DIR` to keep rehearsals in a separate directory. Main control can export the private state in **Arbiter**. To restore a backup, stop the server and place the exported file at `data/state.json` in the chosen data directory before restarting. The current pairing codes are generated at each start.

Run `npm test` for scoring, both qualifier plans, bracket progression, forfeits, staff permissions and persistence. GitHub Actions runs the same suite.
