# Research & Architecture Decisions (DECISIONS.md)

## DEC-001: Read-Only Unpack Policy & Non-APK Dot-Directory Denominator Accounting
- **Date**: 2026-12-04
- **Context**: `E:\我的文件\arcaea_7.3.1c` contains two pre-existing non-APK dot-directories dated `2026/11/24`: `.arcaea-broadcast-work` (4,638 files) and `.dsh-acl-recovery` (3 files), alongside genuine Arcaea 7.3.1c APK directories (`assets/`, `res/`, `lib/`, `kotlin/`, `META-INF/`, and root APK manifests/dex/properties).
- **Decision**:
  1. Treat `E:\我的文件\arcaea_7.3.1c` strictly as read-only; never read `.arcaea-broadcast-work` or `.dsh-acl-recovery` contents as research evidence.
  2. Include those paths in `research/FILE_INVENTORY.csv` solely so `len(rows)` equals the exact recursive file count of `E:\我的文件\arcaea_7.3.1c`, marking them `is_apk_file=false`, `priority=P3`, `ui_relevance=none_non_apk_artifact`, and `analysis_status=skipped_non_apk_artifact`.
  3. Always report **both** denominators transparently: total directory file count and genuine Arcaea 7.3.1c APK file count.
- **Rationale**: Preserves complete inventory auditability without contaminating genuine Arcaea 7.3.1c primary evidence.

## DEC-002: Sandbox Staging Root & Desktop Sync Strategy
- **Date**: 2026-12-04
- **Context**: Windows Desktop (`C:\Users\yan62\Desktop`, verified via `[Environment]::GetFolderPath('Desktop')`) is outside the terminal sandbox and requires `BypassSandbox: true`, whereas the conversation scratch directory is writable inside the sandbox.
- **Decision**: Run all scripts, parsing, image slicing, and contact sheet generation inside the sandbox staging root `C:\Users\yan62\.gemini\antigravity\brain\d55baac0-96c7-4a6a-92b3-d4acf6309168\scratch\Arcaea-Broadcast-Research`, and sync cleanly to `C:\Users\yan62\Desktop\Arcaea-Broadcast-Research` at Stage Gates using a single `BypassSandbox: true` command.
- **Alternatives Considered**: Writing every intermediate file directly to Desktop via repeated unsandboxed calls (slower and increases approval friction).

## DEC-003: Three-Batch Stage Gate Execution
- **Date**: 2026-12-04
- **Context**: Ensure visual inspection and evidence verification precede design abstraction and Demo implementation.
- **Decision**:
  - **Batch 1 (WP-00..WP-03)**: Environment setup, reference repo analysis, full inventory scan, deep binary/structured parsing (CSB, plist, shaders, fonts, ELF refs), and Contact Sheet rendering -> **Stage Gate 1 Review**.
  - **Batch 2 (WP-04..WP-07)**: Visual design system, typography, UI component breakdown, motion & transition state machine, asset curation/ZIP preparation, and 19-scene broadcast adaptation -> **Stage Gate 2 Review**.
  - **Batch 3 (WP-08..WP-10)**: Interactive Web Demo gallery, full ZIP build, Desktop deliverable packaging, and independent verification -> **Final Acceptance**.

## DEC-004: Primary Resource Parsing Strategy
- **Date**: 2026-12-04
- **Context**: Probe of `assets/` confirmed all 199 `.csb` layouts use Cocos Studio FlatBuffers `2.1.0.0`, alongside 28 GLSL `.fsh/.vsh` shaders, 5 `.plist` files (including `img/ingame.plist` and 4 particle plists), 1 SVG (`img/multiplayer/shape-mask.svg`), 18 `.ttf/.otf` fonts, and `lib/arm64-v8a/libcocos2dcpp.so`.
- **Decision**: Build pure-Python parsers using verified FlatBuffers vtable mapping for `.csb` v2.1.0.0, `plistlib` + Pillow for atlas slicing (with rotation/offset restoration), direct GLSL AST/regex inspection for shaders, `fontTools` for typography metadata, and read-only ELF ASCII string extraction from `libcocos2dcpp.so`.

## DEC-005: Arcaea 视觉设计体系抽象原则与 Design Tokens 分层
- **Date**: 2026-12-04
- **Decision**:
  1. 提取以 **45° 菱形 (`char_diamond`, `grade_diamond`, `difficulty_selector`, `end_mid_*`)** 与 **~60° 斜切棱角 (`shape-mask.svg` `-61.36°/-120.09°`, `song_cell_corner`, `top_button`, `shutter`)** 为核心的棱镜晶体几何语法，搭配毛玻璃质感 (`main_glass.png`) 与 Light / Conflict / Colorless / Beyond 主题体系。
  2. `research/DESIGN_TOKENS.json` 与 `research/DESIGN_TOKENS.css` 严格区分原游戏数值（`Verified` 来自 `.csb` / `.svg`，`Observed` 来自原图像素采样）与针对 1920×1080 直播可读性优化的 `Proposed` Web 推荐值。
  3. 字体授权合规分级：`Exo` (`SIL OFL 1.1`) 与 `Noto Sans CJK` (`SIL OFL 1.1`) 可合规商用替代/使用；`GeosansLight` 与 `L2` 在包内字体表无明确开源协议声明，文档与 Demo 中明确提供视觉接近且可合法用于直播的开源字体回退栈（`Exo 2` / `Jost` / `Noto Sans SC/TC`）。

## DEC-006: 动效参数提取与静态资源推断边界
- **Date**: 2026-12-04
- **Decision**:
  1. 凡可从 `.csb` 时间轴直接读取的动画（26 个含动画 CSB），按 Cocos Studio 默认 `60 FPS / action.speed` 换算精确毫秒数及 `TweenType` 缓动映射，标记为 `Verified`。
  2. 凡由 GLSL 着色器驱动的效果（如 `scene_beam_transition.fsh`, `sprite_mask_exact.fsh`, `glitch_image_in.fsh`），完整记录数学公式与 Uniform 契约（`Verified`），并标明在 CSS/Canvas/WebGL 下的复现策略。
  3. 仅存在原生 C++ 类符号（如 `TransitionShutter`）及静态切片图而无 CSB 时间轴或录屏实测的效果，严格将原游戏精确时长/缓动记为 `Unknown`，另外独立提供标注为 `Proposed` 的直播复现参数。

## DEC-007: UI 素材筛选、状态变体保留与排除规则
- **Date**: 2026-12-04
- **Decision**:
  1. 从 3,989 个 UI 候选中精选 S/A/B 级素材入包，按第 8.4 节 17 类目录归档，统一分配 `UI-xxxx` 并保留原始文件名。
  2. 排除 Cocos Studio 默认占位符 (`assets/Default/*`)、第三方 OAuth 登录按钮 (`oauth-*`)、纯立绘/剧情 CG/非 UI 全屏背景 (`char_*`, `bg_*` 常规插画, `story/`, `vn/`, `breached/`, `world/` 地图贴片等)；对少数本身即属于 UI 选曲/结算视觉基底的背景图（如 `bg_select_light.jpg`, `bg_select_dark.jpg`, `results_bg.png`）作为明确标注理由的 UI 背景例外纳入 B/S 级。
  3. 严格保留所有纳入素材的有效状态变体（`_pressed`, `_selected`, `_disabled`, `_glow`, `_dark`, `_light`, `_colorless`, `_locked`, `_byd`），仅对 SHA-256 完全重复或被 `1080/` 高分版本成对替代的冗余文件去重并在 `EXCLUDED_ASSETS.csv` 与 `duplicate_source_paths` 中留痕。

## DEC-008: 19 项赛事直播场景适配策略
- **Date**: 2026-12-04
- **Decision**: 在继承参考仓库 Express + Socket.IO 架构、SVG `#capture-mask` 机位挖空与三端并发控制的基础上，为第 9 节全部 19 个直播场景建立 Arcaea 专属视觉与动效适配方案；优先保障 1920×1080 直播画面信息清晰度与 16:9 采集布局稳定性，不因追求还原游戏界面而削弱观众读数效率。
