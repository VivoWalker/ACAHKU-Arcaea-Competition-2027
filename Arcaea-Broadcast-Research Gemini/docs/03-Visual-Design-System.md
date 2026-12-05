# Arcaea 7.3.1c 视觉设计语言系统 (`03-Visual-Design-System.md`)

> 本文档对应 `WP-04`，设计系统参数与 `research/DESIGN_TOKENS.json` 及 `research/DESIGN_TOKENS.css` 严格 **1:1 对齐**，按第 0.5 节与第 5.1 节要求明确区分 **`[Verified]`**（原始配置/代码/SVG）、**`[Observed]`**（像素中位数/视觉核查）、**`[Inferred]`**（跨组件归纳）与 **`[Proposed]`**（1920×1080 直播 Web 推荐值）。

---

## 1. 核心视觉哲学：“水晶折射、斜切锐角与双极对立”

Arcaea 的界面视觉语言区别于常见圆角扁平 UI 或霓虹赛博风（如参考仓库 Phigros 比赛系统的 `15°` 整体倾斜与暗紫底黑卡），建立在三条明确可测的几何与材质支柱之上：

1. **零圆角锐利切面（Chamfered & Slanted Prisms）**：全游戏按钮、歌曲条目、难度页签与全屏快门均摒弃大圆角，采用约 **`60°` 斜角平行四边形**（SVG 实测 `-61.36°` / `-120.09°` `[Verified]`）与 **`45°` 正交旋转菱形**（`UI-0149`, `UI-0228`, `UI-0388`, `UI-0389` `[Observed]`）构成棱镜切面节奏。
2. **光与暗双极阵营对比（Light Side vs. Conflict Side）**：核心视觉在高明度冷灰紫/青绿调 **Light 侧**（`#E1D9E7` + `#50A0A0`）与深绛紫/紫罗兰调 **Conflict 侧**（`#3E2E56` + `#7547A1`）间切换，辅以苍白无色（**Colorless**）与暗红黑化（**Beyond**）主题扩展。
3. **磨砂棱镜玻璃叠层（Refracted Frosted Glass）**：底图为低饱和建筑/天空插画与几何纹样（`UI-0411` `bg_select_light.jpg` / `UI-0410` `bg_select_dark.jpg`），前景通过高通透深梅灰紫玻璃片层（`#4C4555` / `#473355` 叠加 `84%–88%` 半透明及柔和投影）承载白色与深紫葡萄墨文本，保证高信息可读性。

---

## 2. 色彩系统与 Design Tokens 矩阵

### 2.1 基础墨色与面板玻璃（Surface & Ink Tokens）

| Token 变量名 | 权威取值 | 证据等级 | 来源依据与测量方式 |
|---|---|---|---|
| `--arc-ink-primary-dark` | `#352D3D` | **`[Verified]`** | 37 个 `.csb` 布局 `Text` 节点 `(A,R,G,B)` CColor 直接读取 |
| `--arc-ink-button` | `#463C55` | **`[Verified]`** | `assets/layouts/results/Results.csb` 按钮文本色值 |
| `--arc-ink-secondary` | `#51485C` | **`[Verified]`** | 12 个 `.csb` 布局次级说明文本色值 |
| `--arc-ink-on-dark` | `#EEE7EF` | **`[Verified]`** | `MultiplayerInGameLayer.csb` 深底选手姓名文本色值 |
| `--arc-ink-white` | `#FFFFFF` | **`[Verified]`** | `Results.csb`、`DifficultySelector.csb` 核心数值主色 |
| `--arc-surface-mask-plum` | `#4C4555` | **`[Verified]`** | `assets/img/multiplayer/shape-mask.svg` (`UI-0390`) `fill` 属性 |
| `--arc-surface-result-plum` | `#473355` | **`[Observed]`** | `res_scoresection.png` (`UI-0230`) 非透明区域 RGBA 像素采样 |
| `--arc-surface-glass-light` | `rgba(244, 240, 248, 0.86)` | **`[Proposed]`** | `song_score_tab.png` (`UI-0027`) 与 `main_glass.png` (`UI-0412`) 观感转译 |
| `--arc-surface-glass-dark` | `rgba(22, 17, 30, 0.84)` | **`[Proposed]`** | OBS 1080p 比赛视频压暗可读玻璃卡片推荐底色 |
| `--arc-border-glass` | `rgba(232, 226, 244, 0.42)` | **`[Proposed]`** | `song_cell_selected_piece.png` (`UI-0045`) 亮边描边反推 |

### 2.2 四大视觉主题配色板（Themes & `[data-theme]` 映射）

`research/DESIGN_TOKENS.css` 已封装 Light、Conflict 与 Beyond 三套标准 `[data-theme]` 语义变量：

| 主题模式 | 背景 Token | 背景色 | 强调/边框色 | 原游戏参照素材 | 直播推荐场景 |
|---|---|---|---|---|---|
| **Light Side** (`[data-theme="light"]`) | `--arc-theme-light-bg` | `#E1D9E7` `[Observed]` | `#50A0A0` `[Verified]` | `UI-0411` `bg_select_light.jpg`、`UI-0021` `song_cell_corner_light.png` | 选手暖场、日常赛选曲池（`Song Pool`）、胜者阳光/白昼主题展示 |
| **Conflict Side** (`:root` / `[data-theme="conflict"]`) | `--arc-theme-conflict-bg` | `#3E2E56` `[Observed]` | `#7547A1` `[Verified]` | `UI-0410` `bg_select_dark.jpg`、`UI-0020` `song_cell_corner_dark.png` | **赛事直播默认主视觉**；`Opening`、`Match Intro`、`Gameplay Overlay` 高对比暗紫底 |
| **Colorless Side** | `--arc-theme-colorless-bg` | `#E0DADF` `[Observed]` | `#C7B7CF` (图面均值) | `bg_colorless.jpg`、`UI-0019` `song_cell_corner_colorless.png` | `Waiting Screen` / 中场 `Intermission` 低干扰极简过渡态 |
| **Beyond** (`[data-theme="beyond"]`) | `--arc-theme-beyond-bg` | `#141017` `[Observed]` | `#B5122E` `[Verified]` | `bg_byd_dark.jpg`、`UI-0023` `song_cell_right_beyond.png` | `Grand Final` 决赛阶段、Tiebreaker 加赛、魔王曲抽签高潮演出 |

- **辅助强调色**：`--arc-accent-cyan: #006BAA`、`--arc-accent-magenta: #872160`、`--arc-accent-plum-muted: #6B5072`（分别实测自 `UI-0005` `top_button.png`、`UI-0007` `top_button_max.png`、`UI-0009` `top_button_settings.png` `[Observed]`）。

### 2.3 五级难度、判定与赛事名次语义色（Semantics）

| 语义分类 | 变量名 | 色值 | 证据等级与采样来源 |
|---|---|---|---|
| **Past (PST)** | `--arc-diff-pst` / `--arc-diff-pst-badge` | `#30B5DF` / `#43A7C9` | `[Observed]` `UI-0014` `song_cell_corner_0.png` / `UI-0094` `difficulty_selector_0.png` |
| **Present (PRS)** | `--arc-diff-prs` | `#99C245` | `[Observed]` `UI-0015` `song_cell_corner_1.png` |
| **Future (FTR)** | `--arc-diff-ftr` | `#A13680` | `[Observed]` `UI-0016` `song_cell_corner_2.png` |
| **Beyond (BYD)** | `--arc-diff-byd` / `--arc-diff-byd-outline` | `#C90513` / `#B5122E` | `[Observed]` `UI-0017` / `[Verified]` `DifficultySelector.csb` 描边 |
| **Eternal (ETR)** | `--arc-diff-etr` | `#5F3C88` | `[Observed]` `UI-0018` `song_cell_corner_4.png` |
| **判定 (PURE / FAR / LOST)** | `--arc-judge-pure` / `far` / `lost` | `#7E74A2` / `#A67259` / `#957885` | `[Verified]` `Results.csb` 判定计数标签色值 |
| **通关类型 (PM / FR / CLR / TL)** | `--arc-clear-pure/full/normal/fail` | `#2F737B` / `#93679B` / `#8E8BA8` / `#843850` | `[Observed]` `UI-0223` / `UI-0221` / `UI-0222` / `UI-0220` 像素采样 |
| **名次 (1st / 2nd / 3rd / 4th)** | `--arc-rank-1st..4th` | `#C09B3B` / `#969BA3` / `#C16F42` / `#8C5485` | `[Observed]` `UI-0288` 等多人位次徽标（金/银/铜/紫） |
| **分差脉冲与警告** | `--arc-diff-lead-outline` / `--arc-alert-crimson` | `#BD2D2D` / `#E95757` | `[Verified]` `MultiplayerInGameLayer.csb` 与 `.csb` 警告色 |

---

## 3. 几何规则、斜切比例与裁剪路径

1. **61.36° 棱镜斜切角度（`--arc-angle-chamfer: 61.36deg` `[Verified]`）**：
   - 解析 `assets/img/multiplayer/shape-mask.svg` (`UI-0390`) 顶点坐标，底边向右上斜切呈现 `-61.36°` 与 `-120.09°` 互补斜角，等同水平偏移距 `Δx = height / tan(61.36°) ≈ 0.546 × height`（`1080p` 典型卡片高度 `66px–120px` 时，`Δx` 取 `28px–36px` `[Proposed]`）。
   - Web 标准裁切语法：
     - **对称六边形倒角按钮**：`--arc-clip-chamfer-panel: polygon(28px 0, calc(100% - 28px) 0, 100% 50%, calc(100% - 28px) 100%, 28px 100%, 0 50%);`（对应 `UI-0302` `main_button.png`、`UI-0456` `confirm-button.png`）。
     - **平行四边形斜切卡片**：`--arc-clip-slash-card: polygon(36px 0, 100% 0, calc(100% - 36px) 100%, 0 100%);`（对应 `UI-0016` `song_cell_corner_2.png`、`UI-0390` `shape-mask.svg`）。
2. **45° 旋转菱形系统（`--arc-angle-diamond: 45deg` `[Verified]`）**：
   - 广泛用于搭档头像容器（`UI-0149` `char_diamond.png`, 129×129）、Potential 徽章底座（`UI-0151..0159` `rating_0..7.png`）、评级菱形衬底（`UI-0228` `grade_diamond_back.png`, 66×66）及匹配搜索三层同心旋转框（`UI-0388`, `UI-0389`, `UI-0393`）。
   - CSS 复现标准：外框旋转 `transform: rotate(45deg)` + 内部内容反向 `transform: rotate(-45deg)`，或直接采用 `clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%)` 防止旋转文字亚像素模糊。
3. **装饰纹理与分割线**：
   - 小三角指示器 `UI-0391` (`triangle.png`, 42×39) 与小菱形分隔符 `UI-0392` (`divider-dia.png`, 12×12) 与 `UI-0399..0407` 细线构成了曲包隔断和数字区界线；渐变条多为 `1px` 宽垂直拉丝 PNG（如 `UI-0419..0424` `bg_glow_*.png`、`UI-0415` `bg-fade.png`），在 Web 中可 100% 等价转为零纹理开销的 CSS `linear-gradient()`。

---

## 4. 材质、阴影、混合模式与层级空间规范

### 4.1 半透明遮罩与高斯模糊

- 原客户端受限于 Cocos2d-x 实时模糊开销，大量玻璃质感由预烘焙纹理实现（如 `UI-0412` `main_glass.png` 含玻璃反光碎晶、透明区渐变与半透明灰紫填色；`UI-0027` `song_score_tab.png` 含内部白边高光）。
- 在 OBS Chromium Browser Source 环境下，采用 GPU 合成的 `backdrop-filter: blur(14px) saturate(1.15)`（`--arc-backdrop-blur` `[Proposed]`）配合 `rgba(22, 17, 30, 0.84)` 底色与 `1px solid rgba(232, 226, 244, 0.42)` 内高光边线，既保留棱镜冷艳通透感，又能防止下层比赛画面高对比谱面干扰文字读数。

### 4.2 阴影、混合模式与发光（Verified BlendFunc 与 Shader）

1. **文字阴影与外发光**：`.csb` 解析确认文字广泛启用硬柔和双层阴影与轮廓，抽象为 `--arc-shadow-text: 0 2px 4px rgba(20, 20, 20, 0.72)` `[Verified]`（源自 `Results.csb` 歌名与分数节点）。
2. **加色混合辉光 (`Additive Glow`)**：`UI-0430` (`burst.png`, 1286×1286)、`UI-0431` (`burst_blue.png`)、`UI-0433` (`jacket_glow.png`) 与 `LoadingOverlay.csb` / `MainMenu.csb` 中的 `BlendFunc` 时间轴配合原生叠加混合使用，Web 对应为 `mix-blend-mode: screen;` 或 `mix-blend-mode: plus-lighter;`（注意：在 OBS 透明背景层下使用 `mix-blend-mode` 时须对父容器设置 `isolation: isolate;` 防止对底下一层采集卡视频产生异常穿透）。
3. **1920×1080 直播安全间距与层级模型（`Proposed`）**：
   - 全屏画布 `--arc-canvas-width: 1920px` / `--arc-canvas-height: 1080px`，过扫描左右安全边距 `--arc-safe-margin-x: 64px`（参考 `ACAHKU` 直播规范）。
   - 标准 Z-Index 五层架构：`z=0` 主题背景/视频底板 -> `z=10` `bg_glow`/`shape-mask` 装饰衬底 -> `z=20` 磨砂玻璃内容卡与斜切条目 -> `z=30` TopBar/比分角标/评级徽章 -> `z=100` 全屏转场快门（`TransitionShutter` / `scene_beam_transition`）。
