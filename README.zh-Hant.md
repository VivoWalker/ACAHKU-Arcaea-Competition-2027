# ACAHKU Arcaea Competition 2027

[English](README.md)

**ACAHKU 2027 年 Arcaea 賽事（2026–2027 年度）** 專用轉播、計分與賽程控制系統。專案零第三方 npm 相依套件，採用 Node.js 24 ESM、SSE 即時狀態推送與 `Arcaea` 官方視覺套件（`public/assets/arcaea/`、`public/assets/ui/`、`public/overlay/arcaea-overlay.css`）。

---

## 啟動轉播系統

需安裝 **Node.js 24.2 或以上** 的 24.x 版本（見 `.nvmrc`），於專案根目錄執行：

```sh
npm ci
npm start
```

常用環境變數：
- `HOST`（預設 `127.0.0.1`）：當 OBS Studio 或平板端（`/scorekeeper/`、`/host/`）從同區網另一部裝置連線時，設為本機區網 IP。
- `PORT`（預設 `3000`）：HTTP 伺服器連接埠。
- `DATA_DIR`（預設 `./data`）：原子寫盤狀態檔（`tournament-state.json`）與滾動備份目錄（`data/backups/`）。

---

## 轉播與多端操作頁面

| 角色 / 用途 | 網址 | 說明 |
| :--- | :--- | :--- |
| **轉播首頁（Hub）** | `http://127.0.0.1:3000/` | 系統總覽、OBS 網址複製與各控台／場景快速連結 |
| **OBS 主直播疊加層** | `http://127.0.0.1:3000/overlay/live.html?obs=1` | 單一持久化 **1920 × 1080** 瀏覽器來源，支援透明底與 SVG `#capture-mask` 采圖鏤空（可加 `&scene=<id>` 或 `&theme=light\|conflict\|beyond` 鎖定預覽） |
| **轉播待機畫面** | `http://127.0.0.1:3000/overlay/` | 連線即時 SSE 狀態之 Arcaea 1080p Standby 畫面 |
| **導播主控台** | `http://127.0.0.1:3000/control/` | 即時畫面監看、19 場景切換矩陣、主題與轉場控制、3-2-1 倒數與抽歌輪盤、初賽 Plan A/B、14 場雙敗淘汰賽程與曲庫管理 |
| **裁判計分台（UG103）** | `http://127.0.0.1:3000/scorekeeper/` | 支援觸控之 `PURE`、`Shiny PURE`、`FAR`、`LOST` 與血條模式輸入，即時預覽公式得分與音符總數核對 |
| **主持 / MC 資訊台（UG104）** | `http://127.0.0.1:3000/host/` | 即時對戰資訊、初賽晉級線、譜面定數／BPM、獎項清單，以及公開直播揭示前之 **Host 秘密第 3 曲** 私密預覽 |

---

## 已實作賽制規則（依 2026–2027 正式 Proposal）

- **官方計分公式**：
  `Score = floor((PUREs + 0.5 × FARs) / Total Notes × 10,000,000) + Shiny PUREs`
- **初賽（Qualifier Round · 4 人 LinkPlay 分組）**：
  - **Plan A（`<= 20` 人）**：Stage 1 全體打 3 首指定曲，前 4 名直接晉級（種子 `#1`–`#4`）；其餘選手進入敗部復活（Revival）打另 3 首指定曲（**分數不帶入**），前 4 名晉級（種子 `#5`–`#8`）。
  - **Plan B（`> 20` 人）**：分為 Group A 與 Group B，各組打不同之 3 首指定曲，每組前 4 名晉級前 8 強。
  - 若晉級線出現同分，自動建立抽籤加賽曲流程。
- **雙敗淘汰賽（Double Elimination · 共 14 場 R1–R6）**：
  - **每一輪均依初賽種子序動態「最高種子對最低種子」重新配對**（包含 `W-R1` 1v8/2v7/3v6/4v5，及 `W-R2`、`L-R1`、`L-R2`、`W-F`、`L-R3`、`L-F`、`GF` 單場總決賽）。
  - **R1–R5**：從雙敗曲池隨機抽 8 曲 → P1/P2 各 Ban 1 曲 → P1/P2 各 Pick 1 曲 → 主持人指定第 3 曲（未於控台公開揭示前，`/api/public-state` 與 OBS 畫面會自動隱藏該曲目）。以 3 曲總分較高者勝出。
  - **總決賽（Grand Finals）**：從決賽曲池抽 8 曲 → 觀眾選出 2 曲 + 主持人秘密第 3 曲。

---

## 驗證

執行自動化單元與整合測試：

```sh
npm test
```

每次推送提交或建立 Pull Request 時，GitHub Actions 都會自動執行 `npm test`。

### 素材授權邊界說明

`Arcaea-Broadcast-Research Gemini/` 完整保留於原路徑作為研究參考；`integration_kit/preview/sample-media/` 未複製進 `public/assets/`，正式曲繪與搭檔預設採用 `public/assets/placeholders/` 原創幾何 SVG 佔位圖，開賽時可由導播上傳／替換為經授權之賽事圖資。
