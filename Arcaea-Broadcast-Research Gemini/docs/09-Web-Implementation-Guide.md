# Arcaea 赛事直播系统 Web 实现与工程整合指南 (`09-Web-Implementation-Guide.md`)

> 本文档对应 `WP-07`，面向负责后续系统落地开发的工程师或 Coding Agent，系统阐述如何将 `ACAHKU-Phigros-Competition-2026` 经验证的多端直播骨架与 Arcaea 视觉系统（`DESIGN_TOKENS.css`、`ANIMATION_CATALOG.json`、`asset_pack/`）完整拼合。

---

## 1. 系统整体架构与参考工程复用矩阵

继承 `ACAHKU` 已验证稳定的 **零构建原生态 Web + Node.js 单一权威后端** 架构，**仅替换表现层视觉组件、动效引擎与赛制数据结构**：

| 分层模块 | 参考仓库基线 (`ref_repo` `[Verified]`) | Arcaea 赛事改造方向 (`[Proposed]`) |
|---|---|---|
| **服务端核心** | `Node >=24.22.1`, `Express 5.1`, `Socket.IO 4.8.1`, `lib/store.js` (`atomicWrite` + 500 快照), `data/.server-lock/` | **100% 沿用**：保留 4 命名空间 (`/control`, `/scorekeeper`, `/host`, `/overlay`) 与 6 位 PIN token 鉴权、`expectedRevision` 乐观并发锁 |
| **OBS Browser Source 画布** | `#canvas` 1920×1080 等比缩放 `fit()` + `background: transparent !important` | **沿用并增强**：绑定 `data-theme="light|conflict|beyond"`（令牌直接读入 `research/DESIGN_TOKENS.css`） |
| **视频源开孔系统** | `<svg><mask id="capture-mask">` 挖空下层采集卡/摄像头 | **几何升级**：在透明开孔矩形四边叠加独立 SVG **斜角描边、棱镜护角 (`61.36°`) 与状态发光外框** |
| **动效与转场核心** | `public/js/motion.js` (`BroadcastMotion` Exit->Move->Enter + Epoch 抢占) | 迁移 WAAPI + `epoch++` 内核，替换核心转场表现为 `TransitionShutter` (`ANIM-019`) 与斜向光束扫描 (`ANIM-015`) |
| **赛制与数据 Schema** | 3 曲 Challenge Mode / P-G-B-M 4 判定 | **彻底重写 Schema**：支持 Arcaea **10,000,000+ 分数撇号格式化 (`09'984'120`)**、**Big Pure / Small Pure / Far / Lost**、**PST/PRS/FTR/ETR/BYD 5 档难度**、**Track Result / Clear Type (PM/FR/CLR/TL) / Potential** |
| **离线资源管理** | 本地 `@fontsource/*` woff2 + `media-warmup.js` (并发=2, 超时=2200ms) | **100% 沿用**：离线加载 SIL OFL 1.1 `Exo 2` + `Jost` + `Noto Sans CJK` 与经 SHA-256 校验过的本地曲绘与授权替代 SVG |

---

## 2. CSS Design Tokens 与 OBS 1080p 透明背景落地规范

### 2.1 `DESIGN_TOKENS.css` 一键接入

在所有直播 HTML 页面 `<head>` 第一顺位引入 `research/DESIGN_TOKENS.css`（或复制至 `public/assets/ui/design-tokens.css`）：

```css
/* 1. 强制透明与 1920x1080 无滚动条（OBS Browser Source 黄金规则） */
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  background: transparent !important;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}

/* 2. 61.36° 斜切卡片与磨砂玻璃基础类 */
.arc-panel-slash {
  background: var(--arc-surface-glass-dark);
  color: var(--arc-ink-on-dark);
  clip-path: var(--arc-clip-slash-card);
  backdrop-filter: var(--arc-backdrop-blur);
  border-left: 4px solid var(--arc-theme-accent);
  box-shadow: var(--arc-shadow-panel);
}

/* 3. 等宽数字格式化防抖动规范 */
.arc-score-value {
  font-family: var(--arc-font-score);
  font-size: var(--arc-text-score-lg);
  font-variant-numeric: tabular-nums;
  text-shadow: var(--arc-shadow-text);
  letter-spacing: 0.02em;
}
```

### 2.2 OBS 混合模式与半透明遮罩避坑清单

1. **隔离 `mix-blend-mode`**：任何粒子与外发光（如模拟 `UI-0430` `burst.png`、`UI-0433` `jacket_glow.png` 时使用的 `mix-blend-mode: screen`）所在直接父容器**必须声明 `isolation: isolate;`**。否则在 OBS 透明背景下，`screen` 会穿透当前 Browser Source 与底层赛况视频叠加发白。
2. **谨慎使用大面积 `backdrop-filter: blur()`**：Chromium CEF 在高频帧刷新中对超出 `1920×1080` 大面积运动层施加实时模糊开销陡增；建议仅在 **静止展示卡片** 使用 `backdrop-filter`，对高速滑动的 `TransitionShutter` 面板使用 **预合成渐变纯色底**。
3. **OBS 采集窗口防闪烁保护**：严格保留 `ACAHKU` 验证过的 `freezeApertures()` 策略——开孔层 `<mask>` 在动画切换前先冻结当前计算坐标，闭门瞬间 (`COVERED_SWAP`, `420..540ms`) 完成窗口坐标重组后再开启快门，杜绝“穿帮露孔”。

---

## 3. 核心前端动效与 Shader 的 Web 工程实现菜谱

### 3.1 撇号千分位分数与滚动组件 (`ANIM-021`)

```js
/** 严格对齐 Results.csb / MultiplayerResultsContent.csb Verified 撇号分隔规则 */
export function formatArcaeaScore(score) {
  const n = Math.max(0, Math.round(Number(score) || 0));
  const padded = String(n).padStart(8, '0');
  // 从右每 3 位插入 ASCII 单撇号 ' -> 示例: 9984120 -> "09'984'120", 10002400 -> "10'002'400"
  return padded.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
}
```

### 3.2 对开门斜角棱镜快门状态控制器 (`ANIM-019`)

- 推荐使用纯 CSS 双层斜切 `<div>`（左门多边形 `polygon(0 0, 100% 0, calc(100% - 260px) 50%, 100% 100%, 0 100%)`；右门互补嵌入 `polygon(260px 0, 100% 0, 100% 100%, 260px 100%, 0 50%)`），比直接搬运 `1920×1440` PNG (`UI-0438/0440`) 节省显存超 **95%**，且无边缘锯齿；
- 动画全程仅变更 `transform: translate3d(...)` 并由单调 `epoch` 管理 WAAPI `.finished` / `.cancel()` 回调。

### 3.3 `45°` 高频光束擦除转场（`ANIM-015` 忠实 WebGL/Canvas 与轻量回退）

- **高保真模式（Grand Final / 主舞台切换）**：利用极轻全屏 `<canvas>` WebGL 片元着色器直接运行 `assets/img/scene_beam_transition.fsh`（核心仅 69 行，将 `CC_Texture0` 替换为目标场景色彩纹理，传入随时间从 `-1.2 -> +2.2` 推进的 `u_progress`），完美 1:1 复现正弦波纹边沿与白色光束渐晕。
- **降级兼容性模式（低性能主机 / `reduced-motion`）**：以 CSS `45deg` 双层线性渐变斜光带滑扫取代高频波纹计算。

---

## 4. Arcaea 赛事数据模型与参考工程状态对齐（`lib/tournament.js` 改造清单）

为不照搬 Phigros 3 曲累计得分与 `P/G/B/M` 判定，未来 Arcaea 赛事服务端的 `match-state.json` 应定义为：

```json
{
  "system": "arcaea-tournament-v1",
  "theme": "conflict",
  "scene": "double-elimination-match",
  "rev": 42,
  "match": {
    "roundLabel": "SEMIFINALS - BO5",
    "bestOf": 5,
    "scores": [2, 1],
    "players": [
      {
        "id": "p1",
        "name": "PlayerAlpha",
        "uid": "123 456 789",
        "potential": 12.68,
        "ratingTier": 6,
        "currentScore": 9945120,
        "clearType": "full",
        "grade": "explus",
        "judgements": { "pure": 1120, "bigPure": 1088, "far": 12, "lost": 2 }
      }
    ],
    "songPool": [
      {
        "songId": "grievouslady",
        "title": "Grievous Lady",
        "difficulty": "ftr",
        "level": "11",
        "bpm": "210",
        "notes": 1450,
        "bpStatus": "picked_p1"
      }
    ]
  }
}
```

- **记分员端 (`/scorekeeper`) 校验规则**：入库校验 `pure >= bigPure`、四档难度枚举 strictly in `['pst', 'prs', 'ftr', 'byd', 'etr']`、评级依据官方分数线自动初算并允许人工复核（`EX+ >= 9'900'000`, `EX >= 9'800'000`, `AA >= 9'500'000`, `A >= 9'200'000`, `B >= 8'900'000`, `C >= 8'600'000`）。

---

## 5. 可分发 Demo 模块接入指南与版权替换路径

在后续阶段 `demos/`（与 `ACAHKU` 集成后目录结构一致）中，所有可分发示例默认使用 **纯 CSS3 / 原创 SVG 等价几何体 + SIL OFL 字体** 运行，保证开源发布合法。若线下私有测试需加载游戏原生位图贴图（如将 `Arcaea-UI-Asset-Pack.zip` 内对应 `UI-xxxx` 文件挂载至 `public/assets/local-arcaea/`）：

1. 在组件配置文件 `assets-manifest-override.js` 注册环境变量切换开关 `USE_LOCAL_OFFICIAL_TEXTURES = true | false`；
2. 遵循 `UI-xxxx_<orig_name>` 文件命名保持相对路径一一映射；
3. 上线推流至公开平台（Bilibili / Twitch / YouTube）及推送代码至 GitHub 前，**务必切换回 `false`（全矢量合规渲染模式）** 或向 lowiro limited 申请明确赛事授权。
