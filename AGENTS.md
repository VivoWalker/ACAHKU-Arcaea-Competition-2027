# ACAHKU Arcaea Competition 2027 — Project Rules

## Collaboration
- **Design** — 6.3Astra (Codex) proposes designs and mockups. The user approves the direction and resolves ambiguous tournament rules or major UX decisions. Pause the affected work and ask when these are unclear.
- **Handoff** — After approval, Astra gives Neon (Antigravity) the agreed references, scope, data sources, behavior, motion timing, edge cases and observable acceptance criteria. For design or investigation requests, stop at the requested deliverable.
- **Implementation** — Neon leads feature development. Verify the handoff against the current code, implement and test, then report the branch or PR, commit, checks run, visual evidence and remaining risks.
- **Acceptance** — Astra independently reviews the diff and reproduces the relevant flows. Fix small, localized issues directly. For substantial changes, send Neon a follow-up brief with reproduction steps, expected and actual behavior, evidence and retest criteria.
- Keep changes scoped. Preserve unrelated work and existing tournament and scoring rules unless the user explicitly requests changes.

## Working Guardrails
- Communicate with the user in Simplified Chinese by default. Use subagents only when explicitly requested.
- Use Node.js 24.x (minimum 24.2, see `.nvmrc`), vanilla JS, HTML/CSS/SVG and SSE. Keep the app free of external npm dependencies.

## Git & PR Workflow
- Check the working tree and remote PR state first. Push each verified change to the corresponding open PR branch. For new work or a merged PR, branch from the latest remote `main` and open a new PR. Never merge on your own.
- Run `npm test` and `git diff --check` before committing. Preserve test coverage. Keep temporary debug scripts and captures out of commits unless requested.

## Arcaea Design & Domain Invariants
- **Player identity** — Display `checkInNo` as the competitor number throughout the event. Keep `id` / `playerId` as the stable key for API actions, scores, brackets and animation tracking. Rank, seed, slot and call order are separate values. Never use them as fallback competitor numbers.
- **Visual language** — Follow Song Selection, Double Elimination, Song Result, Bracket and Qualifier Standings. Reuse appropriate project assets, light translucent surfaces, purple hairline dividers, diamond motifs, `var(--arc-font-ui)`, `var(--arc-font-score)`, `R.formatScore(score)` and the shared B2 difficulty badge `matchLevel(song)`. Avoid generic dashboards, neon esports styling and decorative clutter. Never use `Light` or `Conflict` as competitor names.
- **OBS** — Use one 4:3 webcam per player, two or three players in qualifiers and two in double elimination. Preserve SVG alpha cutouts on the 1920×1080 stage. For geometry changes, check `public/js/capture.js`, `lib/capture.js`, console previews, both READMEs and `test/capture.test.js`. Update affected references together.

## Overlay Animation & Verification
- Drive animation from server-synced elapsed time. Keep final results hidden from the first paint until their cue. Preserve live reveal snapshots across group switches and score edits. Avoid nested timer chains.
- For normal rank 5+ insertions in `qualifier-standings`, keep `readyY` below the TOP 4 divider, avoid vertical reversals and scale the horizontal arc to vertical travel.
- For UI or motion changes, use an isolated rehearsal instance (e.g. set `DATA_DIR` to a fresh temporary directory before `npm start`). Verify the affected routes in Chromium at 1920×1080 and 1280×720. Check overflow, alignment and browser errors. Playwright can run outside the repo. Use `/overlay/live.html?obs=1` and repeat motion checks with `&reduced=1`.
- For animation handoffs, compare screenshots immediately before and after the boundary with the same data. Check text, positions, gradients, dividers and masks. For standings, include a cutoff tie, a resolved tie, a fifth-place gap and a scrolling list. Distinguish browser checks from actual OBS verification and report any checks skipped.
