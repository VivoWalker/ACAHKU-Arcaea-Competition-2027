# Arcaea 7.3.1c 解包资源结构与深度解析方法 (`02-Game-Resource-Analysis.md`)

> 本文档对应工作包 `WP-02`（全量目录索引）与 `WP-03`（二进制与资产解析），严格依据实测脚本输出编写，零臆测、零伪造路径。

## 1. 解包根目录口径与目录审计（`DEC-001`）

对原始只读数据源 `E:\我的文件\arcaea_7.3.1c` 执行全量 `os.walk` 递归扫描后，共发现 **`12,768`** 个文件；但经头部标识、目录来源与时间戳核查，须严格区分两类来源（见 `research/orchestration/DECISIONS.md#DEC-001`）：

| 口径分类 | 文件数 | 占比 | 目录分布与处理原则 |
|---|---:|---:|---|
| **Arcaea 7.3.1c 正版 APK 解包文件** | **8,127** | 63.65% | `assets/` (7,592)、`res/` (426)、`META-INF/` (44)、`<root>` (42)、`lib/` (16)、`kotlin/` (7)；全部纳入优先级审计与格式解析 |
| **预存非 APK 点前缀工作目录** | **4,641** | 36.35% | `.arcaea-broadcast-work/` (4,638)、`.dsh-acl-recovery/` (3)，均标注 `is_apk_file=false`、`analysis_status=skipped_non_apk_artifact`，**绝不作为游戏原版事实读取** |
| **磁盘目录文件总计（`os.walk` 一致性分母）** | **12,768** | 100.00% | `research/FILE_INVENTORY.csv` 总行数严格等于 `12,768`（`0` 漏扫、`0` 解码报错） |

### 1.1 正版 APK 文件优先级分布（总计 `8,127`）

| 优先级 | 文件数 | 覆盖对象与研究价值 |
|---|---:|---|
| **P0（最高优先级）** | **3,800** | UI 位图/矢量图（`assets/layouts/`、`assets/img/` 核心界面组件）、`199` 个 Cocos `.csb` 布局/动画、28 个 GLSL `.fsh/.vsh` 着色器、18 个 `.ttf/.otf` 字体、`ingame.plist` 与粒子清单、`libcocos2dcpp.so` 原生程序逻辑 |
| **P1（高优先级）** | **479** | 场景背景材质、界面光效/阴影、粒子纹理、Spine 图集及动态渲染引用资源 |
| **P2（低优先级）** | **2,738** | 歌曲曲绘（`assets/songs/*/base*.jpg`）、搭档全身立绘、普通关卡背景与谱面外围美术 |
| **P3（无需深入分析）** | **1,110** | 音频 `.ogg/.wav`、Android Jetpack/Kotlin `.version`/`.kotlin_builtins` 第三方清单、编译后 `.arsc/.dex` 与冗余 ABI 原生库（保留 `arm64-v8a` 主体分析） |

### 1.2 真实格式分布与异常二进制排查（Magic-Byte 校验）

`scripts/scan_inventory.py` 不信赖文件扩展名，而是结合文件头幻数实测真实格式（共覆盖 38 种格式，零解析异常）：

- **图像与矢量**：`PNG` (4,619)、`JPEG` (1,761)、`WEBP` (15)、`SVG` (1: `assets/img/multiplayer/shape-mask.svg`)
- **Cocos2d-x 布局与时间轴**：`CSB_2.1.0.0` (199，其中 198 位于 UI 布局目录 + `assets/startup/StartScreen.csb`)
- **着色器与图集描述**：`GLSL_FSH` (27)、`GLSL_VSH` (1)、`PLIST_XML` (5：`ingame.plist` + 4 粒子)、`SPINE_ATLAS` (2)
- **字体资源**：`TTF` (9：`Exo`×4, `GeosansLight`×2, `L2`×3)、`OTF` (9：`NanumBarunGothic`×3, `NotoSansCJKsc`×3, `NotoSansCJKtc`×3)
- **代码、音频与谱面**：`ELF` (16)、`DEX` (2)、`ANDROID_AXML` (205)、`ANDROID_ARSC` (1)、`ARCAEA_AFF` (102)、`ARCAEA_VNS` (80)、`OGG` (802)、`WAV` (116)、`GETTEXT_MO` (5)
- **未知二进制定点排查**：`res/e1`（46 字节，原标 `UNKNOWN_BINARY`）经原生二进制探测与可读串比对，确认为 `com.android.billingclient` Android Play Billing 元数据，在 `research/UNRESOLVED_FILES.csv` 与 `docs/10-Technical-Limitations.md` 中完整记账为非 UI 第三方资产，无任何可解析 UI 漏网。
- **SHA-256 重复统计**：正版 8,127 文件中共检测到 **200 组** 完全相同的 SHA-256 重复组（含 **229 个** 冗余副本），主要集中在 AndroidX `*.version` 文件、`story/vn/res/` 复用遮罩及部分 `multiplayer/` <-> `img/` 镜像素材。

---

## 2. Cocos Studio CSB v2.1.0.0 二进制布局全量逆向（`199/199`）

Arcaea 7.3.1c 使用 **Cocos2d-x** 构建 UI，全部 `199` 个 `.csb` 文件采用 **FlatBuffers (`CSParseBinary v2.1.0.0`)** 序列化格式，位于 `assets/layouts/`、`assets/startup/` 与 `assets/app-data/story*/`。

### 2.1 解析校验与字节结构发现

1. **前置验证闭环**：先通过 `scripts/probe_csb_vtable.py` 在代表性样本（`StartScreen.csb`、`TopBar.csb`、`Results.csb`、`Dialog.csb`）上进行字节级 vtable 与颜色结构校验。
2. **关键结构修正 (`EVD` 已核验)**：实测发现 FlatBuffers 中的颜色结构体按 **`(A, R, G, B)`** 小端四字节顺序存储（如 `alpha=255` 在首字节、`R/G/B` 在后），若误按 `RGBA` 读取会导致色值错位。
3. **全量解析结果**（见 `scripts/parse_csb.py` -> `research/parsed/csb_parsed.json` & `csb_summary.json`）：
   - **解析覆盖率**：**199 / 199**（100% 成功，**0** 错误）
   - **节点总数**：**4,105** 个节点，共 **12 种** Cocos 组件类：`Text` (954)、`Sprite` (888)、`ImageView` (628)、`SingleNode` (617)、`Button` (419)、`ProjectNode` (366，子布局嵌套引用)、`Node` (199，根节点)、`ListView` (12)、`TextField` (12)、`ScrollView` (4)、`Panel` (4)、`PageView` (2)
   - **动画时间轴**：共有 **26** 个 `.csb` 文件内嵌关键帧动画时间轴（Frame Rate 基准 `60 fps`，各文件独立携带 `action.speed` 倍率如 `0.75x` 或 `1.0x`），涵盖 `Position`、`Scale`、`RotationSkew`、`Alpha`、`CColor`、`AnchorPoint`、`VisibleForFrame`、`FileData`、`BlendFunc` 与 `16` 种 `TweenType` 缓动枚举（`Linear`, `Sine_*`, `Quad_*`, `Cubic_*`, `Quart_EaseOut`, `Quint_*`, `Expo_*`，并与 `libcocos2dcpp.so` 内 `CCActionEase.h` RTTI 符号交叉印证）。

---

## 3. 精灵图集（Sprite Sheet）、矢量图形与着色器解析

### 3.1 `ingame.plist + ingame.png` 精灵图集提取

- 源文件：`assets/img/ingame.plist`（Cocos `format=2` 字典）与 `assets/img/ingame.png`（1024×1 纹理条）。
- 还原方法：`scripts/parse_atlases.py` 依据 `textureRect`、`spriteSourceSize`、`spriteOffset` 与 `textureRotated=true`（逆时针旋转 90° 恢复）完整提取全部 **5/5** 个精灵并输出至 `research/extracted_sprites/ingame/`：`arc_left.png` (256×1)、`arc_right.png` (256×1)、`hold.png` (256×1)、`grey.png` (1×1)、`white.png` (1×1)。其中 `arc_left.png`、`arc_right.png`、`hold.png` 已作为 `A` 级轨迹色彩渐变采样资产收入素材包 `06_gameplay_hud/` (`UI-0176..UI-0178`)。
- 另有 `4` 个粒子贴图配置（`assets/particle/*.plist`）与 `2` 个 Spine `.atlas`（P2 角色立绘驱动）完成元数据建档（见 `research/parsed/atlases_parsed.json`）。

### 3.2 矢量几何参考：`assets/img/multiplayer/shape-mask.svg`

- Arcaea 解包资源中唯一纯矢量 `.svg` 文件，也是 **全游戏倒角斜边角度最直接的数学事实来源**（`UI-0390`，S 级）。
- 精确属性：`width="1115.629"`, `height="386.375"`, `fill="#4C4555"`；解析两条斜切边实测夹角为 **`-61.36°`** 与 **`-120.09°`**（对应约 **60° 棱镜斜切**），与大量 PNG 控件边缘倒角吻合；SVG 安全性扫描确认不含外部 `<image>` URL 或 `<script>` 注入（`has_external_url=false`）。

### 3.3 GLSL 着色器矩阵（`28` 个着色器）

全部 **27 个片元着色器 (`.fsh`)** 与 **1 个顶点着色器 (`.vsh`)** 均位于 `assets/img/`，可分为 4 大类（完整清单见 `research/parsed/shaders_parsed.json`）：

| 着色器类别 | 代表文件 | 核心 Uniforms | UI/转场/赛事视觉意义 |
|---|---|---|---|
| **全屏场景转场 (`transition_or_gate`)** | `scene_beam_transition.fsh`、`gate.fsh`、`lament_rain_gate.fsh`、`scene_beam_transition_label*.fsh` | `u_resolution`, `u_progress`, `params` | 45° 对角高频光束扫屏擦除公式，直接揭示游戏原生波束转场数学模型（`ANIM-015`） |
| **动态蒙版流动发光 (`masking`)** | `sprite_mask_exact.fsh` | `u_exactmask`, `u_glowmask`, `u_targetTime` | 以 `-0.005 * u_targetTime` 实现按钮/面板边框连续泛光扫描（`ANIM-016`） |
| **色差与故障脉冲 (`glitch_chromatic_postfx`)** | `chromatic_abo_time_shift.fsh`、`deinos_glitch.fsh`、`glitch_image_in.fsh`、`ssr.fsh` | `iTime`, `iResolution`, `u_progress`, `blueNoise` | 多频正弦脉冲（6/16/19/27 rad/s）、R/B 信道水平分离与自上而下竖向显影（`ANIM-017`, `ANIM-018`） |
| **文字动效与 Boss 演出 (`typography_effect` / `special_story_or_boss_fx`)** | `story_text_effect.vsh/.fsh`、`text_pixelate_*.fsh`、`undying_macula_*`、`deinos_vignette.fsh` | `u_characterIndex`, `effectCharacterStart[32]`, `CC_Time` | 单字波动/像素化故障字体渲染（适合赛事 Grand Final / Anomaly 特殊舞台参考） |

---

## 4. 字体（18）、原生代码引用（1,995）与 `base ↔ 1080` 对应关系

- **字体资源（18 个）**：涵盖 `Exo`（Light/Regular/Medium/SemiBold，**SIL OFL 1.1**）、`GeosansLight`（Regular/Oblique，无内嵌开源许可）、`L2`（Light/Regular/Semibold，支持简繁日汉字与假名，无内嵌许可）、`NanumBarunGothic`（Light/Regular/Bold，韩文支持）与 `Noto Sans CJK SC/TC`（各 3 字重，完整中日韩支持）；详细字形覆盖率与替代方案见 [`04-Typography.md`](04-Typography.md)。
- **原生二进制交叉索引（`lib/arm64-v8a/libcocos2dcpp.so`）**：提取 `84,596` 条 ASCII 字符串，命中 **`1,995` 条资产路径引用**，对应 **`1,927` 个真实存在的 APK 文件**；成功补全了大量不写在 `.csb` 而由 C++ 代码动态拼接的资产证明，例如 **`17TransitionShutter`** 类与 `shutter_l/r*.png` 转场快门的硬编码调用关系（见 `research/parsed/native_refs.json`）。
- **跨文件索引汇总（`research/RESOURCE_REFERENCES.json`）**：
  - `.csb` 静态引用唯一资源：**`1,037`** 项
  - `.csb` 引用字体文件：**`11`** 种（注：`Fonts/NotoSansCJKsc-*.otf` 等 6 个 CJK 回退字体与 `NanumBarunGothic` 由 C++ 引擎字体回退链调用，仅少量或未硬编码进 `.csb` 默认属性）
  - 严格同路径命名空间的 `base ↔ 1080` 双份配对：**`31`** 对；此外经 `scripts/curate_assets.py` 跨目录同名归并后，共剔除全部 SD 低清与镜像冗余，确保核心素材包统一采用最高分辨率原档。

---

## 5. 衍生候选池与视觉审查通道

通过 `scripts/build_contact_sheets.py` 将 APK 内 P0/P1 核心视觉与图集拆解输出整合为 **`3,989` 项 UI 候选审计池**（`research/parsed/ui_candidates.json`：`3,983` APK 直接图像 + `5` `ingame.plist` 精灵 + `1` `shape-mask.svg`），按 9 大原游戏功能域渲染为 **`118` 张高清 Contact Sheet（含 `4` 张核心高亮总览图）** 并附加自适应亮/暗/棋盘格背景标注（`BG:DK`/`BG:LT`/`BG:CK`），供 `WP-06` 逐项视觉筛选（最终收敛为 **`470`** 项 S/A/B 素材、`879` 项 C 级参考与 `2,640` 项去重/排除记录）。
