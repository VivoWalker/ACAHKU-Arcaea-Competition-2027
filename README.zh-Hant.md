# ACAHKU Arcaea Competition 2027

[English](README.md) · [決賽投票設定與演練](docs/song-vote.md) · [現場操作單](docs/song-vote-runbook.md)

**ACAHKU 2027 年 Arcaea 賽事（2026–2027 年度）** 專用轉播、計分與賽程控制系統。專案零第三方 npm 相依套件，採用 Node.js 24 ESM、SSE 即時狀態推送與參考 Arcaea 風格設計的共用介面。

---

## 啟動轉播系統

需安裝 **Node.js 24.2 或以上** 的 24.x 版本（見 `.nvmrc`），於專案根目錄執行：

```sh
npm ci
npm start
```

各工作台使用伺服器終端所顯示的對應配對碼。OBS 透過公開的 SSE 狀態接收畫面。導播可從 Event & library → Rehearsal & reset 載入綵排資料。三組六位數配對碼及工作階段金鑰保存在資料目錄，請妥善保管。可透過 `CONTROL_PIN`、`HOST_PIN`、`SCOREKEEPER_PIN` 指定不同的六位數配對碼。

### 導播流程

1. 在 **Event & library** 核對賽事資料和曲庫。在 **Qualifiers** 貼上名單，每行一人，儲存兩組各三首曲目，再抽籤或鎖定現有編號。
2. **Live production** 跟隨播出畫面提示下一步。主控及計分員均可錄分，由導播決定何時顯示賽果。展開 **其他播出設定** 可手動切換場景、設定轉場、使用裁判工具及儲存來源名稱。請按座標在 OBS 手動對齊，每次換人或更改版面後核對畫面。 雙人賽僅使用 Webcam。更新後，請將兩個 OBS 來源調整至 **848 × 636**，左上角分別對齊 **(48, 223)** 及 **(1024, 223)**，再重新核對預覽。三曲沿用相同位置，第二曲起顯示先前曲目的累計分數。
3. **休息時間** 可設定循環影片。**Arcaea 預告** 播放一次後回到休息畫面。從 **Bracket** 呼叫場次及確認賽果，在 **Song selection** 進行抽曲、禁選曲、設定試聽、背景音樂和決賽影片。
4. 支援上傳 MP4、WebM 影片和 MP3、Ogg、M4A、WAV 音訊，每檔上限 512 MiB、最長一小時。主控預覽靜音。額外的 OBS 來源可加 `?audio=0`，低效能裝置可加 `?reduced=1`。 主畫面會播放快門及結算音效。單曲結算期間會改播內建 VS 前奏及循環音樂。已有查詢參數的來源可加 `&sfx=0` 關閉音效，或加 `&bgm=0` 關閉背景音樂。若瀏覽器封鎖自動播放，請在來源內點按一次。
5. 在 **Event & library** 匯出或預覽備份。還原及重開已確認賽果前須核對影響範圍並填寫理由。備份包含未公開選曲，媒體檔須另行保留。
6. 確認賽果後，首次切至對陣表會自動演示最近一場的晉級去向。Live production 提供 **對陣全景**、**重播晉級** 及 **跳過動畫**。配對未定時先列出待配對選手，待相關賽果及抽籤確定後再連線。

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
| **轉播待機畫面** | `http://127.0.0.1:3000/overlay/` | 新版 1080p 開場待機畫面（與 `/overlay/start` 相同；OBS 可加 `?obs=1`，中場休息用 `/overlay/intermission`）。主直播請使用 `/overlay/live.html?obs=1`。 |
| **導播主控台** | `http://127.0.0.1:3000/control/` | 即時畫面監看、場景切換矩陣、主題與轉場控制、3-2-1 倒數與抽歌輪盤、初賽 Plan A/B、14 場雙敗淘汰賽程與曲庫管理 |
| **裁判計分台（UG103）** | `http://127.0.0.1:3000/scorekeeper/` | 支援觸控之 `PURE`、`Shiny PURE`、`FAR`、`LOST` 與血條模式輸入，即時預覽公式得分與音符總數核對 |
| **主持 / MC 資訊台（UG104）** | `http://127.0.0.1:3000/host/` | 即時對戰資訊、目前對戰的抽選曲操作、秘密第 3 曲及決賽觀眾選曲 |

---

## 賽制與操作

雙敗抽選只接受 10、10+、11。系統優先滿足各輪配額及曲名不重複的要求，缺曲時在主控台及主持台標示實際配額。舊存檔若有未計分的無效候選池，請先重抽。任一方禁曲、放棄禁曲或選曲後，只有主控台能用 **Force redraw** 填寫理由重抽。已有成績或加賽時不能重抽。

主持保留譜面不能用於其他主持席、初賽、雙敗候選或加賽。非決賽雙敗（R1–R5）確認 P2 Pick 後會自動揭曉主持人選曲（若已綁定揭曉影片且在選曲畫面則先播影片，未揭曉前不可開賽或錄分），之後依序比完三首；決賽則維持先比觀眾選出的前兩首、顯示 `grand-final-totals` 後，再手動揭曉第三首。只有確實出現需要處理的同分時才可新增加賽，前一輪加賽須先確認。

初賽、雙敗賽、缺席處理及裁決流程以[英文賽制說明](README.md#implemented-competition-rules-20262027-proposal)為準。

- **初賽排行榜按組揭曉（[standings.js](public/overlay/standings.js)）**：保留原選歌列表淺色 Arcaea 視覺風格，採持續名牌飛入＋下方暫存列（Scheme A）與晉級線局部聚焦＋位置聯動漸變（Scheme C），支援連續進前四合併聚焦、深排名平順捲動及同分 `Tiebreak` 提示。播出端於揭曉期間以伺服器凍結快照獨立運行，中途改分或導播預選下一組皆不會提前洩漏結果；開啟 `?reduced=1` 亦會按離散階段同步揭曉並確保末尾捲動完整顯示最後一名。實機錄製示範：[docs/qualifier-standings.mp4](docs/qualifier-standings.mp4)。

---

## 驗證

執行自動化單元與整合測試：

```sh
npm test
```

每次推送提交或建立 Pull Request 時，GitHub Actions 都會自動執行 `npm test`。

### 素材授權邊界說明

`Arcaea-Broadcast-Research Gemini/` 完整保留於原路徑作為研究參考；`integration_kit/preview/sample-media/` 未複製進 `public/assets/`，正式曲繪與搭檔預設採用 `public/assets/placeholders/` 原創幾何 SVG 佔位圖，開賽時可由導播上傳／替換為經授權之賽事圖資。
