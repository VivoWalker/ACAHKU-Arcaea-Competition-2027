# ACAHKU Arcaea Competition 2027 — Project Rules

## Collaboration Paradigm
- **Roles**: Antigravity owns code implementation, automated tests, browser verification, and writing acceptance reports; **6.3Astra** owns feature design, handoff specs, and review verification; the **user** approves designs and settles rule/UX questions.
- **Handoff & Bug Loop**: When implementing a 6.3Astra handoff document or fixing a review bug, verify assumptions against existing code first. Ask the user immediately if tournament rules or major UX expectations are ambiguous. After finishing each change, deliver a concise acceptance report for 6.3Astra.
- **No Unsolicited Rewrites**: Do not refactor already-stable modules, re-architect unrelated scenes, or change tournament/scoring decision rules unless explicitly instructed.

## Working Guardrails
- **Language**: Communicate with the user in Simplified Chinese (`简体中文`) by default.
- **Subagents**: Do NOT invoke subagents unless explicitly requested, to save tokens.
- **Tech Stack**: Keep Node.js, vanilla JS, HTML/CSS/SVG, and SSE; do not introduce frontend frameworks.

## Git & PR Workflow
- Commit and push to the active PR branch after every verified change; never merge PRs on your own.
- If the active PR has already been merged, branch from latest `main` for new work.
- Run `npm test` and `git diff --check` before committing. Never delete existing test assertions just to make tests pass, and never commit temporary debug scripts or capture artifacts into the repository unless requested.

## Arcaea Design & Domain Invariants
- **Player Identifiers**: Always display and track competitors by check-in number (`checkInNo`) across every UI and API surface—never substitute seed rank, array index, or call order.
- **Visual Language**: Match implemented scenes (`Song Selection`, `Double Elimination`, `Song Result`, `Bracket`, `Qualifier Standings`) using official Arcaea assets, light translucent glass surfaces, purple hairline dividers, diamond motifs, `var(--arc-font-ui)` / `var(--arc-font-score)`, `R.formatScore(score)` (apostrophe grouping), and the shared `matchLevel(song)` (`.match-level`) B2 difficulty badge. Avoid generic AI dashboards, neon esports styling, excess rounded cards, decorative icons, or extra English subtitles. Never use `Light` or `Conflict` as competitor names.
- **OBS & Capture**: Only single 4:3 Webcam feeds via SVG Mask true alpha cutouts on a fixed `1920×1080` stage coordinate system. When modifying cutout geometry, update `public/js/capture.js`, `lib/capture.js`, console previews, `README.md`, and `test/capture.test.js` together.

## Overlay Animation & Verification
- Drive broadcast animations from server-synced elapsed time (`serverNow - startTime`); never render final state then hide it (avoid frame-0 spoilers) or rely on nested `setTimeout` chains. Keep live reveal snapshots decoupled from operator group switching or mid-reveal score edits.
- For lower-rank (`5+`) normal insertions in `qualifier-standings`, keep staging `readyY` below the `TOP 4` divider on a monotonic trajectory (never bounce upward into ranks `1–4`), and scale horizontal flight arc proportionally to vertical travel.
- Any UI or motion change must be verified in headless Chromium/Playwright at `1920×1080` and `1280×720` (checking console/page errors, frame transitions, `style.transform` coordinates, fade masks, and `reducedMotion`), not by unit tests alone.
