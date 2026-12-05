# Arcaea Broadcast Research & Integration Kit

Arcaea 7.3.1c UI asset extraction, pixel-level visual replication demos, design tokens, and a **drop-in Codex integration kit** targeting [`ACAHKU-Phigros-Competition-2026`](https://github.com/VivoWalker/ACAHKU-Phigros-Competition-2026).

---

## Directory Map

- **`integration_kit/`** — **Start here for Codex & broadcast integration**
  - [`CODEX_INTEGRATION_GUIDE.md`](./CODEX_INTEGRATION_GUIDE.md) — Step-by-step migration guide & ready-to-paste Codex prompt.
  - [`integration_kit/INTEGRATION_MANIFEST.json`](./integration_kit/INTEGRATION_MANIFEST.json) — Machine-readable copy map, keep-vs-modify targets, 20-scene mapping, and pixel invariants.
  - [`integration_kit/public/`](./integration_kit/public/) — Drop-in fonts, semantic UI sprites (`ASSET_MAP.json`), modular CSS (`arcaea-overlay.css`), and UMD JS (`arcaea-score-rules.js`, `arcaea-motion.js`, `arcaea-components.js`).
  - [`integration_kit/lib/arcaea-tournament-schema.js`](./integration_kit/lib/arcaea-tournament-schema.js) — Node CommonJS schema (`arcaea-tournament-v1`), state validator, and ACAHKU state adapter.
  - [`integration_kit/test/arcaea-kit.test.js`](./integration_kit/test/arcaea-kit.test.js) — Built-in `node --test` unit & asset integrity tests.
  - [`integration_kit/preview/kit-verify.html`](./integration_kit/preview/kit-verify.html) — Offline 1920×1080 preview verifying every drop-in CSS/JS component together.
- **`demos/`** — 9 interactive standalone visual & motion reference demos (with `?obs=1` transparent mode).
- **`asset_pack/`** & **`Arcaea-UI-Asset-Pack.zip`** — Curated UI textures (470 assets) + interactive preview (`asset_pack/ASSET_PREVIEW.html`).
- **`docs/`** — Full architecture, visual design, shader, typography, and broadcast implementation documentation (`01`–`10`).
- **`research/`** — Design Tokens (`DESIGN_TOKENS.json`, `DESIGN_TOKENS.css`), animation specs, evidence index, and orchestration logs.
- **`scripts/`** — Reproducible asset extraction, kit generation (`build_integration_kit.py`), headless Chrome screenshot suite (`test_demos_chrome.mjs`), and verification gate (`verify_final.py`).

---

## Quick Verification

```bash
node --test integration_kit/test/arcaea-kit.test.js
node scripts/test_demos_chrome.mjs
python scripts/verify_final.py
```
