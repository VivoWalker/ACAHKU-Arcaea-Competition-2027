# Arcaea 7.3.1c 研究分析日志 (ANALYSIS_LOG.md)

## 2026-12-04 — WP-00: 环境检查与工作区初始化
- **目标**：核验源目录、参考 GitHub 仓库、本地工具链及真实 Windows 桌面路径，初始化 Orchestration 持久化状态。
- **环境探测结果**：
  - 源目录：`E:\我的文件\arcaea_7.3.1c` 可读，保持严格只读。
  - 发现预处理/历史残留点目录：`.arcaea-broadcast-work` (4,638 files, 2026-11-24) 与 `.dsh-acl-recovery` (3 files, 2026-11-24)。依据 `DEC-001` 纳入全局盘点计数但不作为研究输入读取。
  - 真实桌面路径：`[Environment]::GetFolderPath('Desktop')` 与注册表 `User Shell Folders\Desktop` 均解析为 `C:\Users\yan62\Desktop`。
  - 工具链：Python `3.10.11`（含 `PIL`, `numpy`, `scipy`, `fontTools`, `plistlib`, `xml`, `sqlite3`, `bs4`, `lxml`, `yaml`, `requests`；缺少 `cv2`, `imagehash`, `playwright`）；Node `v24.22.1`；Git `2.55.0.windows.5`；Google Chrome 与 Microsoft Edge 已安装；无 `ffmpeg`。
  - 参考仓库：`https://github.com/VivoWalker/ACAHKU-Phigros-Competition-2026.git` `HEAD` 可达，SHA 为 `d87140d19540b6120a2cb014312af8e984de087d`。
- **初始化产物**：创建 Staging 目录结构及 `TASKS.json`、`STATE.json`、`DECISIONS.md`、`EVIDENCE_INDEX.json`、`handoffs/WP-00.md`。

## 2026-12-04 — WP-01 & WP-02 完成与 Stage Gate 0–2 验收
- **WP-01 (`accepted`)**：只读浅克隆参考仓库 `VivoWalker/ACAHKU-Phigros-Competition-2026`（分支 `main`, SHA `d87140d19540b6120a2cb014312af8e984de087d`, 490 文件），运行 `scripts/analyze_ref_repo.py` 生成 `research/parsed/repo_analysis.json`，编写 `docs/01-Repository-Analysis.md`。
- **WP-02 (`accepted`)**：运行 `scripts/scan_inventory.py` 扫描 `E:\我的文件\arcaea_7.3.1c`，总计 `12,768` 个文件（`FILE_INVENTORY.csv` 行数经断言 100% 匹配），其中真实 Arcaea 7.3.1c APK 文件 `8,127`（P0: 3,800 / P1: 479 / P2: 2,738 / P3: 1,110；200 组完全重复共 229 个冗余副本），历史隔离非 APK 点目录 `4,641`。唯一 `UNKNOWN_BINARY` 文件 `res/e1`（46 字节）已实测确认为 `com.android.billingclient` Protobuf 元数据，属于 Android 计费配置，无 UI/解码影响。

## 2026-12-04 — WP-03 深度解析与 Contact Sheets 构建
- **CSB 布局与动画**：先对 `DifficultySelector.csb`、`StartScreen.csb`、`Results.csb`、`MultiplayerInGameLayer.csb` 检验 FlatBuffers v2.1.0.0 vtable 索引及 `(A, R, G, B)` 颜色字节序，随后执行 `scripts/parse_csb.py` 成功解析全部 `199/199` 个 `.csb` 文件（0 错误，共 `4,105` 个节点、`26` 个带时间轴动画的 CSB）。
- **图集/粒子/SVG**：运行 `scripts/parse_atlases.py` 切分 `assets/img/ingame.plist`（5 个 1px 梯度纹理 Sprite：`arc_left`, `arc_right`, `grey`, `hold`, `white`）；解析 4 个粒子配置、2 个 Spine `.atlas`（P2 元数据）及 `assets/img/multiplayer/shape-mask.svg`（无脚本无外链，边角 `-61.36°` / `-120.09°`，填色 `#4C4555`）。
- **Shader/字体/原生引用**：运行 `scripts/parse_shaders_fonts_native.py` 解析 28 个 GLSL 文件、18 个 TTF/OTF 字体（Exo/GeosansLight/L2/NanumBarunGothic/NotoSansCJKsc/tc）、从 `lib/arm64-v8a/libcocos2dcpp.so` 提取 1,995 条资源路径字符串（匹配现存文件 1,927 条）及场景/转场符号，合并为 `research/RESOURCE_REFERENCES.json`（含 `31` 对基线/1080 同名资源配对，同时确认 `layouts/1080` 中绝大多数为独立新增高分图素）。


## 2026-12-04 — WP-04 / WP-05 / WP-06 / WP-07 Batch 2 完成与交叉验收
- **WP-04（视觉系统、字体、16 组件与 Design Tokens）**：
  - 通过 `scripts/probe_colors.py` + `scripts/build_design_tokens.py` 构建权威 `research/DESIGN_TOKENS.json` / `.css`（`62` 变量：`25 Verified / 22 Observed / 15 Proposed`，附 `light/conflict/beyond` 主题语义映射）。
  - 运行 `scripts/probe_components.py` 提取 `26` 个代表性 `.csb` 布局层级，编写 `docs/02`–`docs/05`（覆盖全部 16 类确认组件及 18 字体授权评估）。
- **WP-05（动效与转场状态机）**：
  - 运行 `scripts/build_animation_catalog.py` 输出 `research/ANIMATION_CATALOG.json`（`ANIM-001`..`ANIM-022` 共 22 项，完整保留 18 字段与 16 种 Cocos `TweenType` -> CSS `cubic-bezier` 表），编写 `docs/06-Motion-Design.md` 与 `docs/07-Scene-Transitions.md`（6 态转场状态机、Epoch 抢占与 OBS 重刷自愈）。
- **WP-06（素材筛选与 17 目录分类整理）**：
  - 初轮筛选运行 `curate_assets.py` 后共产生 912 项（其中 B 类达 527 项且存在部分跨目录 Mirror），经第 1 轮检查后收紧规则：新增 `find_cross_folder_mirrors()` 跨目录 1080 高清去重、移出 `legacy dialog/clear_pure.png` 及 boss/剧情快门至 C 级，并保全部件有效状态变体。
  - 二轮运行收口为 **`470`** 项 S/A/B 素材（`S=89`, `A=213`, `B=168`），分布全部 **17** 个第 8.4 节目录；另记入 **`879`** 项 C 级参考与 **`2,640`** 项去重/排除资产至 `research/EXCLUDED_ASSETS.csv`（总和严格 `3,989`）。视觉检查 `curated_S_01..03.png`、`curated_A_01.png`、`curated_B_01.png` 通过。
- **WP-07（19 场景赛事适配方案）**：
  - 编写 `docs/08-Broadcast-Adaptation.md`（19 场景 × 9 项必答要点）、`docs/09-Web-Implementation-Guide.md` 与 `docs/10-Technical-Limitations.md`。
- **Batch 2 独立验收 (`scripts/verify_batch2.py`)**：
  - `DESIGN_TOKENS` 62/62 变量与 `.css` 1:1 匹配；`ANIMATION_CATALOG` 22/22 × 18 字段完整；`470` 个打包资产与源文件 SHA-256 100% 一致；`ASSET_CATALOG.md` 470 条 17 字段条目无缺项无断链；`docs/02..10` 引用 **207** 个独立 `UI-xxxx` 及 **22/22** 个 `ANIM-xxx`（**0 虚构 ID**）。


## 2026-12-04 — WP-08 / WP-09 / WP-10 Batch 3 完成与综合验收
- **WP-08（离线 1920×1080 OBS 兼容 Web Demo 与 Chromium CDP 实测）**：
  - 交付 `demos/index.html`、共享引擎 `demos/assets/{design-tokens.css, arcaea-core.css, arcaea-motion.js}`（含 6 态转场 FSM + Epoch 抢占保护 + 帧率无关 `requestAnimationFrame` 时间轴及无外部资源 SVG 占位图）与 9 个独立组件/动效/转场 HTML 模块。
  - 运行无头 Chromium CDP 测试脚本 `scripts/test_demos_chrome.mjs`：首轮捕获 `song_selection_card` 测试用例顺序错误、`ASSET_PREVIEW.html` 高度滚动误报及 Windows Chrome `_cdp_profile` EPERM；并经截图人工审查发现并修复 `crimson requiem` Ban 遮罩可读性、`player-intro-drawer` 右缘留白裁剪和 `shutter-transition` 左侧 8px 白缝三处视觉问题。复测结果：**`14 / 14 PASSED`**，`0` 外链请求、`0` JS/控制台错误、`1920×1080` 精确视口。
  - Pillow 实测 `research/demo_screenshots/comp_live_scoreboard_obs.png`：`RGBA (1920, 1080)`，含 **`912,484` 像素（`44.0%`）`alpha = 0`** 透底开孔。
- **WP-09（`Arcaea-UI-Asset-Pack.zip` 打包验真与执行摘要）**：
  - 运行 `scripts/build_asset_pack_zip.py` 打包为 `Arcaea-UI-Asset-Pack.zip`（`45,657,232` bytes / `43.54 MB`，`490` 条目），独立解压校验 `CRC OK`、`470/470` SHA-256 与图像/SVG 解码通过、`ASSET_CATALOG.md` 与 `ASSET_PREVIEW.html` 各 `470` 条相对链接 **0 断链**。编写 [docs/00-Executive-Summary.md](../docs/00-Executive-Summary.md)。
- **WP-10（独立最终质量验收 `verify_final.py` 与验证报告）**：
  - 在 `research/UNRESOLVED_FILES.csv` 正式落盘唯一 `UNKNOWN_BINARY` (`res/e1`, `46` bytes `com.android.billingclient`) 结案记录以完全对齐 `docs/02` 与 `docs/10`。
  - 编写 `docs/11-Validation-Report.md`，并于最终文档修改完成后执行 `scripts/verify_final.py`，Section `11.1–11.4` 全部断言 **`all_passed: true` (exit code 0)**。
