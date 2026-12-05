# Arcaea UI 资源分析、视觉设计研究与赛事直播系统适配 — 执行摘要

## 1. 研究目标与范围声明

本研究以 **Arcaea 7.3.1c Android APK 解包目录**（`E:\我的文件\arcaea_7.3.1c`）为唯一原游戏一手证据来源，围绕“将参考仓库 [ACAHKU-Phigros-Competition-2026](https://github.com/VivoWalker/ACAHKU-Phigros-Competition-2026) 的双端/OBS 赛事直播架构迁移至 Arcaea 竞赛场景”开展系统化工程调研、UI 资源解析、设计系统抽象、动效建模、精选 UI 素材包编制与离线 1920×1080 Web Demo 验证。

- **输入基线**：
  - 原游戏目录全量索引记录 `12,768` 项文件（`research/FILE_INVENTORY.csv`），依据 `DEC-001` 精确区分 **`8,127` 项正版 APK 资产**（`P0=3,800`、`P1=479`、`P2=2,738`、`P3=1,110`，覆盖 `38` 种真实格式，`0` 条未捕获错误）与 `4,641` 项源目录历史残留点目录文件（`.arcaea-broadcast-work` `4,638` + `.dsh-acl-recovery` `3`），全过程保持源目录只读不改写。
  - 参考架构基线：`VivoWalker/ACAHKU-Phigros-Competition-2026` 主分支提交 `d87140d19540b6120a2cb014312af8e984de087d`（详细映射见 [01-Repository-Analysis.md](01-Repository-Analysis.md)）。
- **核心边界声明**：仅复刻参考项目的架构模式、WebSocket 广播同步思维与 OBS 透明叠加机制；**视觉语言、排版规范、赛制逻辑、定数体系（Potential / PST·PRS·FTR·BYD·ETR / 10'000'000+Pure Shiny 计分）与转场语法全部重构为 Arcaea 原生设计语言**。

---

## 2. 关键解析成果与设计语言提炼（Evidence-Grounded）

### 2.1 二进制布局、着色彩色、SVG 与字体实证

| 解析维度 | 实测规模与覆盖率 | 关键实证结论 | 关联文档 |
| :--- | :--- | :--- | :--- |
| **Cocos `.csb` 场景布局** | **199 / 199** (`4,105` 节点) | 覆盖 `12` 种节点类，提取 `26` 个带时间轴动画的 CSB、实证 `(A, R, G, B)` Color4B 字节序及 `base↔1080` (`31` 对) 自适应映射关系 | [02-Game-Resource-Analysis.md](02-Game-Resource-Analysis.md) |
| **纹理图集与矢量掩膜** | `ingame.plist` (`5` 图块) + `shape-mask.svg` | 完成零外部 URL 校验；实测 `shape-mask.svg` (`1115.629×386.375`) 核心色彩 `#4C4555` 与典型倾斜几何角 `-61.36°` / `-120.09°` | [02-Game-Resource-Analysis.md](02-Game-Resource-Analysis.md) |
| **GLSL 着色器** | **28** 个着色器 (`27 .fsh + 1 .vsh`) | 逆向还原 `scene_beam_transition.fsh` 等核心 Shader 数学公式与 Uniform 参数（如 `45°` 光束扫掠波方程 `0.025*(sin(50y)+sin(70y))`） | [02-Game-Resource-Analysis.md](02-Game-Resource-Analysis.md) |
| **原生引用检索** | `1,995` 条原生引用 + `1,037` 条 CSB 引用 | 精准关联至 `1,927` 个本地资产文件；唯 `res/e1` 作为非 UI 二进制文件记录于 `UNRESOLVED_FILES.csv` | [02-Game-Resource-Analysis.md](02-Game-Resource-Analysis.md) |
| **字体资产与字重体系** | **18** 个 TTF/OTF 字体 | 实测 `Exo`（SIL OFL 1.1）、`GeosansLight`、`L2` 子集、`NanumBarunGothic` 与 `NotoSansCJKsc/tc` 字重/字距/授权边界 | [04-Typography.md](04-Typography.md) |

### 2.2 Arcaea 视觉设计系统与动效目录

- **Design Tokens (`research/DESIGN_TOKENS.json` & `.css`)**：共确立 **62 项核心 Token**（`25 Verified`、`22 Observed`、`15 Proposed`），涵盖 **Light / Conflict / Beyond** 三套主题矩阵，并在 [03-Visual-Design-System.md](03-Visual-Design-System.md) 与 [05-UI-Components.md](05-UI-Components.md) 中完成对 **16 类核心 UI 组件**的 9 项指标拆解。
- **动效目录 (`research/ANIMATION_CATALOG.json`)**：建立 **22 项动效规范（`ANIM-001`..`ANIM-022`）**，包含 **`18 Verified`、`1 Observed`、`1 Inferred`、`2 Proposed`**，提供 16 种 Cocos `TweenType` 向 CSS `cubic-bezier` 的数学转换表。
- **赛事转场状态机 ([07-Scene-Transitions.md](07-Scene-Transitions.md))**：针对 OBS/Web 直播易发生的快速连按切场竞态问题，构建 **`IDLE → EXITING → COVERED_SWAP → HOLD → ENTERING → IDLE` 六态转场 FSM + Epoch 抢占保护 + 刷新恢复协议**。

---

## 3. UI 素材分级精选与资产包交付 (`Arcaea-UI-Asset-Pack.zip`)

通过对全部 **3,989 项候选 UI 资源**（含图集拆出图块）进行逐项分辨率度量、Alpha 透明通道审计及 `118` 张原始 Contact Sheet + `14` 张分级 Contact Sheet 的视觉核验，剔除重复项（`200` 组重复 / `229` 个冗余副本）、Pure 占位图、`hidden_arghena` 及不适宜直接复用的高噪声角色立绘，形成如下权威资产口径（[ASSET_MANIFEST.json](../asset_pack/ASSET_MANIFEST.json)）：

- **精选入库素材**：**470 项（`UI-0001` .. `UI-0470`）**，完整分布于 **17 个规范功能目录**（`01_general_ui` .. `17_miscellaneous`）：
  - **S 级（核心必用 / 比赛主界面骨架）**：**89 项**
  - **A 级（高频装饰 / 状态变体与赛果组件）**：**213 项**
  - **B 级（扩展纹理 / 光效蒙版与背景补充）**：**168 项**
- **剔除与降级留档**：Tier C（`879` 项）+ Excluded（`2,640` 项）= `3,519` 项，全部记录剔除理由并导出至 `research/EXCLUDED_ASSETS.csv`（`470 + 879 + 2,640 = 3,989` 零遗漏闭环）。
- **独立 ZIP 打包实测 (`Arcaea-UI-Asset-Pack.zip`)**：
  - 压缩包体积：`45,657,232` bytes（**`43.54 MB`**），含 `490` 条有效条目（`464 .png`、`1 .svg`、`5 .jpg`、`6` 份根目录说明与清单、`14` 张分级 Contact Sheets）。
  - 独立解包校验 (`scripts/build_asset_pack_zip.py`)：`crc_check: "OK"`、`470/470` SHA-256 与图像/SVG 解析校验全通、`470/470` 目录链接与 `ASSET_PREVIEW.html` 路径 **0 断链**。

---

## 4. 赛事直播场景适配与 1080p Web Demo 验证

### 4.1 19 类核心直播场景与防遮挡机制

在 [08-Broadcast-Adaptation.md](08-Broadcast-Adaptation.md) 与 [09-Web-Implementation-Guide.md](09-Web-Implementation-Guide.md) 中，完成了 **19 类比赛直播场景**的逐项设计（跨文档实名引用 **`207` 个 `UI-xxxx` 素材 ID** 与 **全部 `22 / 22` 个 `ANIM-xxx` 动效 ID**，经校验 `0` 项伪造 ID），针对 Arcaea 手元双机位与高 BPM 曲目滚动可读性提出三项工程化约束：

1. **SVG `<mask id="capture-mask">` 双窗口镂空**：替代传统色键抠像，在 Live Scoreboard 中以精确透明窗口穿透底层双选手游戏画面与手元摄像头，在保持外框 60° 菱形渐变光效的同时保证低 CPU 开销。
2. **分数等宽千位分隔与 Epoch 同步**：强制 `09'981'450` 风格等宽排版（`font-variant-numeric: tabular-nums`），并对 Song Draw 轮盘与 3-2-1 倒计时引入种子/服务端时间戳同步规范。
3. **跨主题 CSS Token 切换**：通过 `[data-theme="light"|"conflict"|"beyond"]` 切换全局外观，确保不引入 Phigros 的 UI 纹样或定数逻辑。

### 4.2 离线 1920×1080 Web Demo 套件与实测状态

在 `demos/` 目录下交付了可一键打开的 **统一 Gallery 控制台（[demos/index.html](../demos/index.html)）** 与 **9 个独立组件/动效/转场页面**（直接调用 `demos/assets/fonts/` 中的原包字体、`asset_pack/` 中的精选 UI 贴图及 `demos/assets/game-media/` 中的实机曲绘与搭档头像，完全零外部网络依赖）：

- **无头 Chromium CDP 自动化实测（`scripts/test_demos_chrome.mjs`）**：**`14 / 14 PASSED`**（`0` 外部请求、`0` 网络失败、`0` JS 异常/控制台报错、核心直播页零溢出 `1920×1080`、`?obs=1` body 透明、`5×` 连续抢占转场未锁死、WebGL `scene_beam_transition.fsh` 扫掠正常）。
- **OBS 透明窗口像素验证**：对 `comp_live_scoreboard_obs.png` 执行 Pillow Alpha 通道扫描，实测 **`RGBA 1920×1080`，`859,528` 像素（`41.45%` 画布面积）为精确 `alpha = 0` 全透明镂空区域**。
- **未测试项边界说明**：上述测试均在无头 Chromium CDP 本地静态服务环境完成，**尚未连接真实 OBS Studio 推流硬件编码器或生产环境 WebSocket 实时选手成绩推送服务**；详细边界与替代方案见 [10-Technical-Limitations.md](10-Technical-Limitations.md) 与 [11-Validation-Report.md](11-Validation-Report.md)。

---

## 5. 版权与合规提醒

解包获得的原游戏纹理与商用/子集字体（如 `GeosansLight`、`L2`、`NotoSansCJK` 子集及所有 `UI-0001`..`UI-0470` 贴图）版权归 **lowiro limited** 及各原字体权利人所有，仅限内部赛事视觉研究与私有本地验证环境使用。如需在公开商业赛事转播或开源仓库分发界面资产，建议优先采用开源字体（如 **Exo SIL OFL 1.1** 配合系统等宽回退）及本项目 `demos/assets/` 中提供的原创 CSS/SVG 几何等价实现，完整来源标注见 [LICENSE_AND_PROVENANCE.md](../asset_pack/LICENSE_AND_PROVENANCE.md)。

---

## 6. 交付物索引总览

| 交付类别 | 关键文件 / 目录 | 用途说明 |
| :--- | :--- | :--- |
| **执行摘要与专题文档 (`12` 篇)** | [docs/00-Executive-Summary.md](00-Executive-Summary.md) .. [docs/11-Validation-Report.md](11-Validation-Report.md) | 覆盖参考架构、游戏解析、视觉与字体、组件、动效、转场、直播适配、Web 实现、技术边界与独立验证 |
| **结构化研究数据库** | `research/FILE_INVENTORY.csv`、`DESIGN_TOKENS.json/.css`、`ANIMATION_CATALOG.json`、`EXCLUDED_ASSETS.csv` | 单一事实来源清单、62 项 Design Tokens、22 项动效模型与剔除追踪记录 |
| **精选素材包与离线预览** | `Arcaea-UI-Asset-Pack.zip`、`asset_pack/ASSET_CATALOG.md`、`ASSET_PREVIEW.html`、`ASSET_MANIFEST.json/.csv` | 470 项 17 目录分类素材与零外链离线检索预览器 |
| **Web Demo 展示系统** | [demos/index.html](../demos/index.html)、`demos/{components,animations,transitions}/*.html` | 支持 `?obs=1` 透明模式、主题切换、倍速、暂停及 5 连抢占压测的 1080p 演示模块 |
| **可复现脚本与验证记录** | `scripts/*.py`、`scripts/test_demos_chrome.mjs`、`research/demo_screenshots/*.png`、`research/orchestration/*` | 扫描解析、图集切片、ZIP 校验、无头浏览器实测及 Orchestrator/Executor 全流程状态档案 |
