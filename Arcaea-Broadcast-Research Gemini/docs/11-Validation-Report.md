# 11 — 独立质量校验与实测报告（Validation Report）

## 1. 验证方法与总览

本报告记录对 **Arcaea 7.3.1c UI 资源研究与赛事直播适配项目** 全量产出物的独立可复现核查结果，覆盖扫描完整性（Section 11.1）、精选素材包与 ZIP 校验（Section 11.2）、文档与 Token 一致性（Section 11.3）、Web Demo 无头 Chromium CDP 实测及 OBS 透明像素检验（Section 11.4）。

> **重要边界声明（已实测 vs 未实测）**：
> - **已实测**：所有资产清单、`199/199` CSB 解析、GLSL/字体扫描、`470` 项精选素材包打包解包、文档交叉引用一致性和 `14/14` 无头 Chromium 1920×1080 自动化测试均在本机沙盒环境真实验证通过并留存日志与截图。
> - **未实测（待赛场实装前执行）**：真实 **OBS Studio 浏览器源硬件合成推流链路**、高刷新率移动端采集卡物理延时的双路音画同步，以及生产环境 **WebSocket 服务端实时比分推送**均未在真机推流环境中连接测试；Demo 均运行于本地静态 HTTP 服务器与内嵌占位数据之下。

---

## 2. 分阶段可复现验证结果汇总

### 2.1 全量资产盘点与深度解析（Section 11.1）

由 `scripts/verify_batch1.py` 与 `scripts/verify_final.py` 对只读源目录 `E:\我的文件\arcaea_7.3.1c` 执行 `os.walk` 实时盘点对比，结果如下：

| 核查项 | 验证脚本 / 方法 | 实测分母与结果 | 结论 |
| :--- | :--- | :--- | :--- |
| **源目录全量文件覆盖** | `verify_batch1.py` / `verify_final.py` 对比 `os.walk` 与 `research/FILE_INVENTORY.csv` | `12,768 == 12,768`（`8,127` 正版 APK 文件 + `4,641` 点目录残留，依据 `DEC-001`） | **PASS** |
| **扫描读写零异常与未知文件闭环** | 统计 `FILE_INVENTORY.csv` 异常状态与 `research/UNRESOLVED_FILES.csv` | `0` 条 `error / read_error / unreadable`；唯一 `UNKNOWN_BINARY` (`res/e1`, `46` 字节) 确认为 `com.android.billingclient` 非 UI 资产并记录闭环 | **PASS** |
| **Cocos `.csb` 布局与时间轴解析** | `csb_summary.json` & `csb_parsed.json` 全量验证 | **`199 / 199`** 完整解析（`4,105` 节点、`12` 节点类、`26` 动画 CSB、`0` 解析报错） | **PASS** |
| **图集、SVG、GLSL 与字体解析** | `atlases_parsed.json` / `shaders_parsed.json` / `fonts_parsed.json` | `ingame.plist` 拆出 `5` 图块尺寸实核、`shape-mask.svg` 零外链解析、`28` 着色器 (`27 .fsh + 1 .vsh`)、`18` 字体完整建档 | **PASS** |
| **原始 Contact Sheets** | `verify_batch1.py` 遍历 `research/contact_sheets/manifest.json` | **`118`** 张拼接图集与 `4` 张焦点大图全部物理存在且可正常解码 | **PASS** |

---

### 2.2 精选素材包与 ZIP 打包校验（Section 11.2）

由 `scripts/build_asset_pack_zip.py`（压缩打包后独立解包至临时目录并在验证结束清理）与 `scripts/verify_final.py` 实测：

| 核查项 | 验证方法 | 实测数据与结论 | 状态 |
| :--- | :--- | :--- | :--- |
| **压缩包与 CRC 完整性** | `zipfile.ZipFile.testzip()` | `Arcaea-UI-Asset-Pack.zip` 体积 **`45,657,232` bytes (`43.54 MB`)**，共 **`490`** 条条目，`crc_check = OK` | **PASS** |
| **17 功能目录与分级口径** | 核查 `ASSET_MANIFEST.json` 与 `research/EXCLUDED_ASSETS.csv` | 精选 **`470`** 项（`S=89`、`A=213`、`B=168`；`.png=464`、`.svg=1`、`.jpg=5`）分布于全部 `17` 个目录（`01_general_ui` .. `17_miscellaneous`），加上 Tier C `879` + Excluded `2,640` = **`3,989`** 候选零差错对齐 | **PASS** |
| **SHA-256 与图像/SVG 解析** | 解包后逐文件重算 SHA-256 并运行 Pillow `Image.verify()` / XML 解析 | **`470 / 470`** 哈希一致、**`470 / 470`** 无损坏解码 | **PASS** |
| **目录与预览器零断链** | 遍历解包后 `ASSET_CATALOG.md` 与 `ASSET_PREVIEW.html` 内嵌索引 | 目录 `470 / 470` 图片引用、`ASSET_PREVIEW.html` `470 / 470` 路径 **0 断链**，且根目录文档 `6/6` 齐全 | **PASS** |

---

### 2.3 文档体系、Design Tokens 与动效规范一致性（Section 11.3）

由 `scripts/verify_batch2.py` 与 `scripts/verify_final.py` 联合执行自动化结构与交叉引用审计：

1. **核心文档完整交付**：`docs/00-Executive-Summary.md` .. `docs/11-Validation-Report.md` 共 **12 篇**独立专题文档全部存在且内容充实。
2. **Design Tokens 零漂移校验**：`research/DESIGN_TOKENS.json` 中的 **`62` 项**核心 Token（`25 Verified`、`22 Observed`、`15 Proposed`）与 `research/DESIGN_TOKENS.css` 1:1 完全吻合，且 `demos/assets/design-tokens.css` 与 `research/DESIGN_TOKENS.css` **逐字节完全一致**。
3. **动效目录与引用合法性校验**：`research/ANIMATION_CATALOG.json` 具备全部 `22` 项动效（`ANIM-001`..`ANIM-022`）及 18 项必需字段；跨 `docs/00`..`11` 全部正文中引用的 **`207` 个 `UI-xxxx`** 与 **`22 / 22` 个 `ANIM-xxx`** 均严格落在权威清单范围内，**`0` 例伪造或错位 ID**，`docs/08-Broadcast-Adaptation.md` 完整覆盖全部 **`19`** 个比赛场景。

---

### 2.4 Web Demo 套件无头 Chromium CDP 与 OBS 透明实测（Section 11.4）

测试命令：`node scripts/test_demos_chrome.mjs`（驱动本地 Chrome `C:\Program Files\Google\Chrome\Application\chrome.exe` 无头模式 1920×1080 视口通过原生 HTTP + WebSocket CDP 逐页验证，输出留存于 `research/parsed/demo_test_report.json` 与 `research/demo_screenshots/*.png`）。

#### 第一轮自检发现与修复闭环（Visual & Behavioral QA）
- **行为测试定位修复**：首轮测试中 `song_selection_card` 因 `triggerRapidStress()` 压测周期结束切回首曲（FTR）导致末尾断言 `bydExpanded` 失败，已拆分断言顺序并分别验证 BYD 展开与 5× 快速切歌回稳；同时为多页清单型 `ASSET_PREVIEW.html` 开启 `allowScroll: true` 并为 Windows Chrome 子进程锁文件增加优雅清理延时。
- **视觉截图人工审校修复（基于 `read_file` 图像核验）**：
  1. `demos/components/song-selection-card.html`：修复被禁选曲目 `Crimson Requiem` 的 `🔒 BANNED` 遮罩透明度过低导致的文字重叠，降低底字不透明度并强化暗色半透遮罩对比度（`comp_song_select.png` 复检清晰）。
  2. `demos/components/player-intro-drawer.html`：加宽主抽屉右侧安全留白（`width: 730px; padding-right: 124px`），解决底部时间轴注释裁剪与右侧装饰斜边碰撞文字问题，并修正旋转菱形头像缩放对齐（`comp_player_intro.png` 复检无溢出/无碰撞）。
  3. `demos/transitions/shutter-transition.html`：移除左侧翅翼 `border-left: 8px` 导致的合拢态左侧白缝，并将左右翅翼外扩 `-40px` 过扫边界（`trans_shutter_kf2_covered.png` 复检实现 1920×1080 零白缝全覆盖）。

#### 最终一轮复测全通过结果（`14 / 14 PASSED`）

| 测试套件 | 访问路径与参数 | 检查项 | 结果 | 截图产物 |
| :--- | :--- | :--- | :--- | :--- |
| `gallery_index` | `demos/index.html` | 9 导航按钮、零外网请求/报错、1920×1080 | **PASS** | [gallery_index.png](../research/demo_screenshots/gallery_index.png) |
| `song_selection_card` | `demos/components/song-selection-card.html` | BYD 展开 + 5× 快速切歌回稳、1920×1080 | **PASS** | [comp_song_select.png](../research/demo_screenshots/comp_song_select.png) |
| `live_scoreboard_obs` | `demos/components/live-scoreboard.html?obs=1` | `?obs=1` body 全透明、快速更新无锁死 | **PASS** | [comp_live_scoreboard_obs.png](../research/demo_screenshots/comp_live_scoreboard_obs.png) |
| `result_comparison_obs` | `demos/components/result-comparison.html?obs=1` | `?obs=1` 透明背景、数值差/高光计算完整 | **PASS** | [comp_result_comparison.png](../research/demo_screenshots/comp_result_comparison.png) |
| `player_intro_drawer_obs` | `demos/components/player-intro-drawer.html?obs=1` | 滑入/滑出达到 `CLOSED` 态并支持复位 | **PASS** | [comp_player_intro.png](../research/demo_screenshots/comp_player_intro.png) |
| `score_rollup_and_clear_obs` | `demos/animations/score-rollup-and-clear.html?obs=1` | `?obs=1` 透明、暂停/恢复/2× 倍速/重放正常 | **PASS** | — |
| `song_draw_roulette_obs` | `demos/animations/song-draw-roulette.html?obs=1` | 16 步减速锁定 `LOCKED` + 快速压测安全 | **PASS** | [anim_song_draw.png](../research/demo_screenshots/anim_song_draw.png) |
| `match_countdown_obs` | `demos/animations/match-countdown.html?obs=1&beat=3` | `?obs=1` 透明、途中 `stop()` 归零至 `HIDDEN`、帧钉 `"3"` | **PASS** | [anim_countdown_3.png](../research/demo_screenshots/anim_countdown_3.png) |
| `shutter_kf_closing` | `demos/transitions/shutter-transition.html?obs=1&kf=closing` | 合拢关键帧与 `?obs=1` 透明校验 | **PASS** | [trans_shutter_kf1_closing.png](../research/demo_screenshots/trans_shutter_kf1_closing.png) |
| `shutter_kf_covered` | `demos/transitions/shutter-transition.html?obs=1&kf=covered` | 全屏无缝遮罩合拢关键帧校验 | **PASS** | [trans_shutter_kf2_covered.png](../research/demo_screenshots/trans_shutter_kf2_covered.png) |
| `shutter_kf_opening` | `demos/transitions/shutter-transition.html?obs=1&kf=opening` | 开启揭示关键帧校验 | **PASS** | [trans_shutter_kf3_opening.png](../research/demo_screenshots/trans_shutter_kf3_opening.png) |
| `shutter_fsm_behavioral` | `demos/transitions/shutter-transition.html` | 单次转场完整切换 + 5× 连按 Epoch 抢占后回落 `IDLE` | **PASS** | — |
| `crystal_beam_sweep_obs` | `demos/transitions/crystal-beam-sweep.html?obs=1&u=0.45` | WebGL GLSL 编译渲染与进度推进校验 | **PASS** | [trans_beam_kf_mid.png](../research/demo_screenshots/trans_beam_kf_mid.png) |
| `asset_preview_html` | `asset_pack/ASSET_PREVIEW.html` | `470` 卡片渲染、筛选 S 级精确 `89` 张、抽检图片零破图 | **PASS** | [asset_preview_page.png](../research/demo_screenshots/asset_preview_page.png) |

- **OBS 透明窗口 Alpha 像素核验（Pillow）**：读取 `research/demo_screenshots/comp_live_scoreboard_obs.png`，确认为 **`RGBA (1920, 1080)`**，总像素 `2,073,600` 中共包含 **`859,528` 个精确 `alpha = 0` 全透明像素（占画布总面积 `41.45%`）**，证明 SVG `<mask id="capture-mask">` 在 Chromium/OBS Blink 渲染内核下可真正镂空选手游玩框与手元框区域（已直接套用 Arcaea 原包字体与 `UI-0160`/`UI-0169` 实机 UI 贴图）。
- **离线无外链合规检测**：静态扫描 `demos/` 内全部 `.html/.css/.js` 与 `asset_pack/ASSET_PREVIEW.html`，对资源属性 `src / href / url / @import / fetch / WebSocket` 匹配结果 **`0` 条外部 `http(s)://` 依赖**。

---

## 3. 已知局限与后续实装建议

1. **真实 OBS Studio 推流环境待联调**：部署至赛场主机后，建议在 OBS Browser Source 勾选“不可见时关闭源 / 场景激活时刷新浏览器”，使用 Chrome DevTools Remote Debugging 监测连续 4 小时 BO5 对阵下的 GPU 合成帧耗时与内存驻留。
2. **自定义字体授权隔离**：Demo 当前通过本地系统字体栈与 CSS 等宽回退实现，若在公网直播服务器分发网页包，严禁直接公开托管 `GeosansLight`、`L2` 或提取自 APK 的受版权保护字库，推荐使用开源 **Exo (SIL OFL 1.1)** 或自行采购/选用允许网页嵌入的商业字体。
3. **独立验收脚本留档**：综合验收脚本 [scripts/verify_final.py](../scripts/verify_final.py) 与结构化验收报告 `research/parsed/final_verification.json` 可随时重跑以复验全部 11.1–11.4 门禁指标。
