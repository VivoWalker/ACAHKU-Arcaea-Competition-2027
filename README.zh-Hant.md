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

各工作台使用伺服器終端所顯示的對應配對碼。OBS 透過公開的 SSE 狀態接收畫面。導播可從 Library & Event 載入綵排資料。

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
| **主持 / MC 資訊台（UG104）** | `http://127.0.0.1:3000/host/` | 即時對戰資訊、目前對戰的抽選曲操作、秘密第 3 曲及決賽觀眾選曲 |

---

## 賽制與操作

初賽、雙敗賽、缺席處理及裁決流程以[英文賽制說明](README.md#implemented-competition-rules-20262027-proposal)為準。

---

## 驗證

執行自動化單元與整合測試：

```sh
npm test
```

每次推送提交或建立 Pull Request 時，GitHub Actions 都會自動執行 `npm test`。

### 素材授權邊界說明

`Arcaea-Broadcast-Research Gemini/` 完整保留於原路徑作為研究參考；`integration_kit/preview/sample-media/` 未複製進 `public/assets/`，正式曲繪與搭檔預設採用 `public/assets/placeholders/` 原創幾何 SVG 佔位圖，開賽時可由導播上傳／替換為經授權之賽事圖資。
