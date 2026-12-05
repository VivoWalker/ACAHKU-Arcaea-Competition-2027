# ACAHKU Arcaea Competition 2027

[English](README.md)

本專案供 ACAHKU 2027 年 Arcaea 賽事轉播使用。賽制及操作流程以[英文說明](README.md)為準。

## 啟動轉播系統

需安裝 **Node.js 24.2 或以上** 的 24.x 版本（見 `.nvmrc`），於專案根目錄執行：

```sh
npm ci
npm start
```

在導播電腦開啟[轉播首頁](http://127.0.0.1:3000/)。導播、主持及記分員以伺服器終端顯示的個別配對碼連線。

| 用途 | 本機網址 |
| --- | --- |
| 導播總控 | <http://127.0.0.1:3000/control/> |
| 主持 | <http://127.0.0.1:3000/host/> |
| 記分 | <http://127.0.0.1:3000/scorekeeper/> |
| OBS 瀏覽器來源 | <http://127.0.0.1:3000/overlay/> |

OBS 的瀏覽器來源尺寸為 **1920 × 1080**，初始畫面會顯示 **Standby**。總控可在 Broadcast 選擇播出畫面。

---

## 驗證

每次操作後，狀態預設會儲存至 `data/state.json`，可在總控的 Arbiter 頁面匯出備份。綵排可透過 `DATA_DIR` 使用獨立資料目錄。執行 `npm test` 可檢查計分、晉級、配對權限和狀態儲存。
