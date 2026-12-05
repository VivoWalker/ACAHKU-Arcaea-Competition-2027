# 01 — 参考赛事直播系统架构分析 (`ACAHKU-Phigros-Competition-2026`)

> **研究目的**：解析前代赛事直播系统 `ACAHKU-Phigros-Competition-2026` 的工程架构、OBS 渲染管线、实时同步协议、场景与动效调度及稳定性保障机制，提炼适用于未来 **Arcaea 赛事直播系统** 的功能与设计需求映射。  
> **设计边界约束**：本项目仅借鉴该仓库的**工程架构与赛事直播功能组织方式**；**禁止照搬**其 Phigros 视觉风格（斜切角度 `15°`、Saira 字体、深紫黑渐变底色、红噪感染特效等）及 Phigros 专属赛制（如 Challenge Mode 三曲总分制、P/G/B/M 判定结构）。Arcaea 赛事的视觉语言与赛制字段须以 Arcaea 实际资源研究及后续赛事规则为准。

---

## 1. 仓库基线信息 [Verified]

| 项目 | 数值 / 状态 | 来源 |
| --- | --- | --- |
| 仓库 URL | `https://github.com/VivoWalker/ACAHKU-Phigros-Competition-2026` | 外部参考仓库 |
| 分析分支 | `main` | `git rev-parse --abbrev-ref HEAD` (`EVD-0001`) |
| Commit SHA | `d87140d19540b6120a2cb014312af8e984de087d` (2026-11-18T14:23:51+08:00) | `git rev-parse HEAD` (`EVD-0001`) |
| 仓库规模 | 490 个文件（`public/` 267、`test/` 170、`lib/` 23、`scripts/` 10、`docs/` 8、`根目录` 10、`.github/` 1、`data/` 1） | 克隆目录遍历统计 |

---

## 2. 九大核心维度技术分析 [Verified]

### 2.1 技术栈与前端组织方式
- **运行时与服务端依赖**（`package.json`）：强制 `Node.js >=24.22.1 <25`（通过 `scripts/check-node-version.js` 在 `preinstall`/`prestart`/`predev`/`pretest` 钩子强校验），核心依赖仅 3 项：`express@5.1.0`、`socket.io@4.8.1`、`@fontsource/saira@5.2.8`（`devDependencies` 为 `socket.io-client@4.8.1`）。
- **无构建、零框架前端架构**（`public/overlay/*.html`、`public/js/*.js`）：
  - 前端不引入 React/Vue/Webpack/Vite，全部采用原生 HTML5 + CSS3 + ES6+ IIFE 模块（挂载于 `window.Broadcast*` 全局命名空间，同时通过 UMD 模式兼顾 Node.js `require()` 单元测试）。
  - 四个独立角色入口：
    1. **OBS 覆盖层** (`public/overlay/*.html`，共 20 个 HTML，其中 `live.html` 与 `start.html` 默认随控台同步切换场景，其余 18 个为可按名称直连或通过 `?follow=1` 跟随的场景页)。
    2. **主控台** (`public/control/index.html`、`control.js`、`control.css`、`production.css`)：桌面与 iPad 适配的全流程中控台。
    3. **记分员面板** (`public/scorekeeper/index.html`、`scorekeeper.js`、`scorekeeper.css`)：仅限录分与判定输入。
    4. **主持人面板** (`public/host/index.html`、`host.js`、`host.css`)：仅限常规淘汰赛 6 曲抽取、P1/P2 Ban 曲及 2 首正式选曲。

### 2.2 OBS Browser Source 画面渲染逻辑
- **固定画布与等比缩放**（`public/overlay/common.css#L8`, `public/js/overlay.js#L255-L261`）：
  - `#canvas.phi-app` 固定逻辑尺寸 `1920×1080`，`html, body` 强制 `background: transparent !important; overflow: hidden`。
  - `fit()` 通过 `Math.min(innerWidth / 1920, innerHeight / 1080)` 计算 `transform: scale(...)` 并居中偏移，保证任意预览窗口或 OBS 缩放均维持完整 16:9 比例。
- **SVG Capture Mask 挖空机制（核心工程设计）**（`public/js/overlay.js#L270-L278`, `public/js/motion.js#L147-L178`）：
  - OBS 中视频采集卡与摄像头源位于 Browser Source 下方。覆盖层背景层 `<svg class="broadcast-backdrop">` 内置 `<mask id="capture-mask">`：默认白色矩形覆盖安全区（`12, 12, 1896, 1056`），每个机位开孔使用 `<svg data-aperture-window>` 裁切黑色 `<rect data-aperture-key>`。
  - **单画面（4:3 Webcam）与双画面（16:9 采集卡 + 16:9 手元）坐标**（`public/js/overlay.js#L355-L381`）：
    - 预选赛 3 人单画面：`[64,300,576,432]`, `[672,300,576,432]`, `[1280,300,576,432]`；双画面主框高 `324`，手元框 `y=800, 240×135`。
    - 双败淘汰赛 2 人单画面：`[64,280,872,654]`, `[984,280,872,654]`；双画面主框高 `490.5`，手元框 `[64,846,224,126]` 与 `[1632,846,224,126]`。
- **OBS 生命周期事件监听**（`public/js/overlay.js#L709-L710`）：监听 `obsSourceActiveChanged` 与 `obsSourceVisibleChanged`，结合 `document.hidden` 在切源或隐藏时暂停音频与粒子/矢量帧循环。支持 URL 参数 `?audio=0`、`?bgm=0`、`?cameras=0|1`、`?details=1`、`?follow=0|1`、`?fixed=1`、`?rankPage=N`。

### 2.3 前后端数据传输与状态同步机制
- **分角色隔离鉴权与 Socket.IO 命名空间**（`server.js#L34-L59`, `server.js#L130-L180`）：
  - 启动时生成/读取三组独立 6 位 PIN（`CONTROL_PIN` / `SCOREKEEPER_PIN` / `HOST_PIN`），通过 `POST /api/session` 换取 HMAC-SHA256 Token。
  - Socket.IO 划分 4 个命名空间：`/control`、`/scorekeeper`、`/host`（均需对应角色 Token 握手）及免鉴权只读命名空间 `/overlay`。
- **乐观并发控制与单一权威状态**（`lib/store.js#L160-L178`, `server.js#L91-L98`）：
  - 全部变更封装为 29 种受控 Action（`lib/tournament.js`），携带 `expectedRevision` 提交至 `store.commit()`；若版本号过期返回 `STALE`（HTTP 409 或 Socket Ack 错误）并回推最新状态，避免多端并发覆写。
  - 每次 `publishState()` 按角色裁剪视图后广播 `state` 事件：`controlState()`（完整状态+采集检查）、`publicState()`（脱敏公开状态给 `/overlay`）、`scorekeeperState()`、`hostState()`。
- **公共计时时钟同步**（`public/js/countdown.js#L44-L77`）：
  - 客户端连接后通过 `countdown-sync` 连续采样 3 次 RTT（间隔 40ms），选取最小往返延迟样本估算 `serverNow + rtt/2` 锚点，每 30 秒重新校准。轮盘抽曲、倒计时、决赛揭晓均基于该服务器时间戳渲染，断线重连可无缝追帧。

### 2.4 Scene Management（场景管理）与 Transition（转场）机制
- **19 个受控场景 ID**（`public/js/common.js#L2-L15`）：
  - `start`, `intermission`, `arcaea-trailer`, `qualifier-waiting`, `double-elimination-waiting`, `qualifier-match`, `qualifier-processing`, `double-elimination-processing`, `double-elimination-match`, `song-result`, `result`, `qualifier-tiebreak-announcement`, `double-elimination-tiebreak-announcement`, `bracket`, `song-selection`, `grand-final-announcement`, `grand-final-totals`, `grand-final-video`, `final-standings`。
- **三段式场景引擎 `BroadcastMotion.createScene()`**（`public/js/motion.js#L4-L464`）：
  1. **Exit 阶段 (`560 ms`, stagger `65 ms`)**：对旧 DOM 节点仅拷贝 `SNAPSHOT_STYLES` 关键样式冻结为绝对定位快照（`[data-motion-exits]`），按自左向右/自上而下顺序向左侧平移动画退出（`translateX(-36px)` + `opacity: 0`）；同时旧 Capture Aperture 窗口向左侧收拢关闭（`translateX(-width)` + 边框 `clip-path: inset(0 100% 0 0)`）。
  2. **Move 阶段 (`760 ms`, `cubic-bezier(.45, 0, .55, 1)`)**：顶层持久化品牌平面（`[data-motion-branding]`, `z-index: 1000`）中的标志通过 FLIP 测量平滑移动至新场景占位槽（`[data-motion-slot]`），期间新内容等待，避免 Logo 穿越文字或视频框。
  3. **Enter 阶段 (`560 ms`, stagger `65 ms`)**：新元素通过 `translateX(36px) -> 0` 与同步 `mask-size: calc(100% - 36px) 100% -> 100% 100%` 遮罩展开，新视频开孔同步自右向左展开。

### 2.5 动画触发、播放、结束、中断及重置机制
- **Web Animations API + Epoch 抢占取消**（`public/js/motion.js#L103-L112, L240-L243, L414-L441`）：
  - 所有核心动效使用 `element.animate()` 并显式设置 `animation.startTime = start` 对齐 `document.timeline.currentTime`。
  - **立即提交模型**：新状态到达时立即替换 live DOM 树，`epoch++` 递增并调用 `cancel()` 取消未完成动画与定时器、清理临时快照图层；`freezeApertures()` 将开孔当前计算样式固定后再开启新动画，防止开孔闪现暴露下层采集画面。
  - **无障碍退化**：监听 `prefers-reduced-motion: reduce`，开启时跳过全部平移动效与倒计时扫屏动画并即时结算状态。
- **局部组件状态机**：
  - `BroadcastMotion.coverSlide()`（`motion.js#L508-L599`）：曲绘切换仅保留最多 2 张已解码 `<img>`，以 `pending` 槽吸收高频切歌请求。
  - `BroadcastCountdown`（`countdown.js#L7-L173`）：`650ms` 扫入 + `3700ms` (3/2/1/START) + `650ms` 扫出 = `5000ms`；若期间场景/曲目/选手/单双视图配置变动，服务端立即 `clearCountdown()` 取消倒计时。

### 2.6 现有赛事业务界面与流程覆盖
- **阶段覆盖**：开场封面 (`start`)、等待与下首预览 (`*-waiting`)、随机轮盘选曲与 Ban/Pick (`song-selection`，`STEPS` 16 步减速 `[70..320]ms` 合计 `2305ms`)、加赛揭晓 (`*-tiebreak-announcement`)、比赛实时框 (`*-match`)、统计遮罩 (`*-processing`)、单曲/课题/轮次结算 (`song-result`, `result`)、6 轮次焦点对阵图 (`bracket`)、中场休息与预告视频 (`intermission`, `arcaea-trailer`)、决赛揭晓与终端净化 (`grand-final-*`) 及领奖台总排名 (`final-standings`)。
- **不沿用部分**：Challenge Mode 三曲连打总分制、P/G/B/M 4 项判定、16.x 定数梯度的曲库规则以及 Phigros 风格斜面/色彩/错误纹理均属该前作特定赛制与视觉，Arcaea 赛事需依据 Arcaea 自身计分（如 EX/EX+、Pure/Far/Lost、Potential、Course/Link Play 灵感等）重新设计数据结构与视觉表现。

### 2.7 素材加载、字体管理与本地离线资源管理
- **衍生图校验与回退**（`lib/display-assets.js`, `public/assets/display/manifest.json`）：服务端启动/请求 `/api/display-assets` 时流式校验原图与衍生 WebP 的 SHA-256，若文件被替换或损坏自动回退原图路径。
- **有界媒体预热队列**（`public/js/media-warmup.js`）：`maxDecoded: 12`（控台 8）、最大并发 2、单图超时 `2200ms`，避免一次性解码 50+ 张高清曲绘导致 OBS Chromium 显存溢出。
- **全本地化字体与媒体**（`public/assets/ui/fonts.css`, `postinstall`）：打包 `@fontsource/saira` 的 `woff2`（400/500/600/700）至本地并通过 `document.fonts.load` 预热，不依赖任何 CDN；`public/assets/` 下对静态媒体设置 `Cache-Control: public, max-age=0, must-revalidate`，对 API/HTML 设置 `no-store`。

### 2.8 直播画面切换与多端协作逻辑
- 主控台通过单条原子指令 `set-broadcast-cue`（`docs/operator-reference.md#L213`）同步更新场景、上场选手及当前曲目游标；保存分数 (`set-*-score`) 不会自动切出结算界面，确保导播拥有最终上屏控制权。
- OBS 场景自身不依赖插件自动切源（`lib/obs-adapter.js` 仅预留 `EventEmitter` 钩子），所有机位显示与隐藏均靠单一持久化 Browser Source 的 `#capture-mask` 开孔和覆盖层切换完成。

### 2.9 离线运行、性能优化、异常恢复与自动化测试
- **全离线可用**：`npm ci` 后无外网即可局域网运行（支持 iPad Safari 接入），自带 46 个手操彩排存档 (`test/manual-saves/`)。
- **持久化与崩溃恢复**（`lib/store.js`, `lib/data-directory-lock.js`）：单实例文件锁 `data/.server-lock/` 防止双开写坏数据；`atomicWrite`（临时文件+`renameSync`）写 `data/match-state.json` 并留存最多 500 份历史快照，损坏时自动保留坏文件副本并从最近有效备份恢复；桌面面板草稿额外在 `sessionStorage`/`localStorage` 保留 7 天（`lib/draft-storage.js` / `public/js/draft-storage.js`）。
- **自动化测试体系**：`69` 个 Node 原生单元测试（`node --test`）+ `50` 个 Python Chromium 回归测试（含布局防重叠、开孔透明度、LOGO 连续性、音视频预热内存回收、46 个彩排场景冒烟）。

---

## 3. 未来 Arcaea 赛事直播系统需求映射表 [Proposed]

| 直播功能模块 | 参考系统工程机制（可复用架构） | 未来 Arcaea 视觉与内容适配要求（不照搬 Phigros） |
| --- | --- | --- |
| **全局画布与字体系统** | 1920×1080 等比缩放 `#canvas`、透明底、全本地字体预加载、有界预热队列 | 替换为 Arcaea 真实字体栈（`Exo` / `GeosansLight` / `Noto Sans CJK` 或合规开源替代），采用 Arcaea 玻璃态/棱镜光影与浅暗双主题语言 |
| **OBS 视频采集开孔** | `<svg><mask id="capture-mask">` 动态管理 16:9 / 4:3 采集卡与手元窗口开孔及动画裁切 | 将直角硬边/15°黑框替换为 Arcaea 标志性棱形切角框、双线描边、高光边角及光晕质感 |
| **场景转场引擎** | Exit(快照左退) -> Move(顶层持久化 Logo/栏位位移动画) -> Enter(右入遮罩展开) + Epoch 中断机制 | 结合 Arcaea `scene_beam_transition` 斜向光束扫过与玻璃/棱镜片层切换感设计转场 |
| **赛前开场与等待** | `start` / `*-waiting` + 持久化 `branding` 图层 + 后台静默预加载 | 借鉴 Arcaea 标题屏幕 (`StartScreen.csb`) 光环/玻璃折射与选曲等待界面层次 |
| **选曲 / Ban & Pick** | 服务端锚定时间戳轮盘 (`selection-roulette`) + `coverSlide` 双缓冲切图 + 状态同步 | 参考 Arcaea Song Select 歌曲条（Song Cell）、曲绘框、难度标签（PST/PRS/FTR/ETR/BYD）及锁定态视觉 |
| **开赛倒计时 / 准备遮罩** | 服务端 RTT 校准时钟 + 全屏覆盖遮罩层（`3-2-1-START`）保证多路同步 | 重设计为 Arcaea 棱镜/快门风格全屏入场转场，不复制 Phigros `15°` 纯黑滑块 |
| **实时对阵与分数条** | 公开状态脱敏推送、只显示已完成曲目累计、手元/采集卡独立开孔 | 适配 Arcaea 实时比分布局（分数 `00,000,000`、Pure/Far/Lost、Recall/Clear 状态、Potential 徽章） |
| **单曲与轮次结算** | `*-processing` 遮罩保护录分、`song-result` / `result` 卡片对比、高可读性排版 | 参考 Arcaea `layouts/results/`（Clear Type 横幅、Grade EX+/EX/AA/A 棱形徽章、分数大字与判定明细板） |
| **对阵图与最终排名** | 6 轮焦点对阵图与流向高亮 (`bracket`)、领奖台+分页轮播 (`final-standings`) | 保持观众高可读性优先，采用 Arcaea 面板边框与主题色区分胜者/败者/淘汰状态 |
| **多人协作与灾备** | 三端 PIN 鉴权、乐观锁 `revision`、原子写盘、离线草稿保留、Chrome 自动化测试 | 直接沿用服务端并发控制、备份恢复与自动化验收规范，适配 Arcaea 赛事计分模型 |
