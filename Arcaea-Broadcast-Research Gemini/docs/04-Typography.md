# Arcaea 7.3.1c 字体与排版系统分析 (`04-Typography.md`)

> 本文档对应 `WP-04`，全部字体技术参数提取自 `assets/Fonts/` 下 18 个原始字体文件（`research/parsed/fonts_parsed.json`）及 199 个 `.csb` 布局节点配置（`research/parsed/csb_parsed.json`）。

---

## 1. 游戏内置字体资产全量清单（`18` 个字体文件）

对 `assets/Fonts/` 的 9 个 `.ttf` 与 9 个 `.otf` 执行 `fontTools` 全字段读取，实测完整字体族与覆盖率如下：

| 字体文件名 | 家族与字重 (`weight_class`) | 格式 & `unitsPerEM` | 总字形数 / `cmap` 码点数 | 语言字符集覆盖（Latin / 数字 / CJK / 假名 / 韩文） | 内嵌版权/开源许可状态 |
|---|---|---:|---:|---|---|
| `Exo-Light.ttf` | Exo Light (`300`) | TTF / `1000` | 730 / 398 | Latin / 数字（无 CJK） | **SIL Open Font License 1.1** (`Natanael Gama`) `[Verified]` |
| `Exo-Regular.ttf` | Exo Regular (`400`) | TTF / `1000` | 730 / 398 | Latin / 数字（无 CJK） | **SIL OFL 1.1** `[Verified]` |
| `Exo-Medium.ttf` | Exo Medium (`500`) | TTF / `1000` | 730 / 398 | Latin / 数字（无 CJK） | **SIL OFL 1.1** `[Verified]` |
| `Exo-SemiBold.ttf` | Exo DemiBold (`600`) | TTF / `1000` | 730 / 398 | Latin / 数字（无 CJK） | **SIL OFL 1.1** `[Verified]` |
| `GeosansLight.ttf` | GeosansLight Regular (`500`) | TTF / `1000` | 235 / 235 | 仅基本 Latin & 数字 | 未内嵌许可声明（商用/公开直播需替代）`[Verified]` |
| `GeosansLight-Oblique.ttf` | GeosansLight Italic (`500`) | TTF / `1000` | 236 / 237 | 仅基本 Latin & 数字斜体 | 未内嵌许可声明 `[Verified]` |
| `L2-Light.ttf` | L2 Light (`200`) | TTF / `2048` | 2,847 / 2,846 | Latin / 数字 / 精简 CJK 汉字 / 日文假名（无韩文） | 未内嵌许可声明（低iro定制精简字库）`[Verified]` |
| `L2-Regular.ttf` | L2 Regular (`400`) | TTF / `2048` | 2,847 / 2,846 | Latin / 数字 / 精简 CJK / 假名 | 未内嵌许可声明 `[Verified]` |
| `L2-Semibold.ttf` | L2 Semibold (`500`) | TTF / `2048` | 2,847 / 2,846 | Latin / 数字 / 精简 CJK / 假名 | 未内嵌许可声明 `[Verified]` |
| `NanumBarunGothic-Light.otf` | NanumBarunGothic Light (`300`) | OTF / `1000` | 2,081 / 2,081 | Latin / 数字 / CJK / 假名 / **韩文** | 未内嵌许可（标准为 Naver 免费商用体，仓库无随附文本）`[Verified]` |
| `NanumBarunGothic-Regular.otf` | NanumBarunGothic (`400`) | OTF / `1000` | 2,072 / 2,072 | 全覆盖含韩文 | 同上 `[Verified]` |
| `NanumBarunGothic-Bold.otf` | NanumBarunGothic Bold (`600`) | OTF / `1000` | 2,072 / 2,072 | 全覆盖含韩文 | 同上 `[Verified]` |
| `NotoSansCJKsc-Light/Regular/Bold.otf` | Noto Sans CJK SC (`300/400/700`) | OTF / `1000` | 4,088 / 4,091 | 全覆盖（简体优先子集） | 未内嵌于 APK 字段，开源原版为 **SIL OFL 1.1** `[Verified]` |
| `NotoSansCJKtc-Light/Regular/Bold.otf` | Noto Sans CJK TC (`300/400/700`) | OTF / `1000` | 4,233 / 4,236 | 全覆盖（繁体优先子集） | 未内嵌于 APK 字段，开源原版为 **SIL OFL 1.1** `[Verified]` |

> **关键发现**：`L2-*.ttf`（`units_per_em=2048`, `2,846` 码点）与 `NotoSansCJK*.otf`（`4,091`–`4,236` 码点）均为面向 APK 体积裁切后的精简字符子集，若直接借用 APK 内字体于任意选手 ID 或未收录生僻字曲名，势必触发缺字回退（豆腐块）。Web 直播前端应加载 **完整开源 Web Font 子集（`Exo 2` + `Jost` + 完整 `Noto Sans SC/TC` 或系统无衬线栈）**。

---

## 2. 界面文字角色分配与实测字号体系（CSB `.csb` 证据）

通过对 `199` 个 `.csb` 布局中全部 `954` 个 `Text` 节点分析，确认 Arcaea 采用 **“几何科技体显示数字 + 无衬线现代体显示歌名与说明”** 的严格职责分工：

| 文本功能角色 | 原游戏字体 | 原游戏字号（720p/1080p 设计坐标 `[Verified]`） | 实测色值与文本样式 | 1920×1080 赛事直播推荐字号 (`[Proposed]`) |
|---|---|---|---|---|
| **主菜单大标题** | `Fonts/GeosansLight.ttf` | `@56`（`MainMenu.csb`: `Music Play`, `Story Mode`, `Course Mode`） | `#FFFFFF`，细笔画极简几何无衬线 | `56px` (`--arc-text-title-xl`)，`Jost` 400 |
| **解锁进度大数字 / 主结果分数** | `Fonts/GeosansLight.ttf` | `@100` (`AnomalyUnlock.csb`: `67%`) / `@64` (`MultiplayerResultsContent.csb` 名字) / `@60` (`Results.csb` 分数 `[Verified]`) | `#FFFFFF`，高对比投影 `0 2px 4px rgba(20,20,20,0.72)` | **`68px`** (`--arc-text-score-lg`)，等宽数字 `tabular-nums` |
| **选手 ID / 用户名 / 卡片昵称** | `Fonts/GeosansLight.ttf` | `@30` (`CardLayer.csb`: `Username`) / `@27` (`MultiplayerInGameLayer.csb`: `YourLongNameHere`) / `@15` (`ID: 123 456 789`) | `#263642`（浅底） / `#EEE7EF`（暗底 `--arc-ink-on-dark`） | `32px–38px` 选手名 / `20px–24px` UID（确保 3 米直播观感可读） |
| **定数等级 / 潜力值 / 计数器 / 倒计时** | `Fonts/Exo-*.ttf` | `Exo-Medium@46`（选曲等级 `10`）、`Exo-Medium@32`（难度标签）、`Exo-SemiBold@38`（Potential `+ 3.68`）、`Exo-SemiBold@20`（PURE/FAR/LOST/HP）、`Exo-Regular@48`（倒计时 `10`）、`Exo-Medium@18`（小分 `00'000'000`） | `#FFFFFF` / `#E9E9E9`；`Exo-Light@48` 用于 `PAUSED` 与 `+` 符号 | 难度数字 `32px–40px`，比分小框 `28px–36px`，启用 `--arc-font-display` |
| **歌曲主标题 (Song Title)** | `Fonts/L2-Regular.ttf` | `@48`（`Results.csb`）、`@30`（`MultiplayerLobbyBanner.csb`）、`@24`（`SongSelectionCell.csb`）、`@20`（`IngameUIRight.csb`） | `#FFFFFF`（深底/图上） / `#352D3D`（浅条 `--arc-ink-primary-dark`） | `44px–56px`（结算/Preview）、`28px–32px`（Pool 条目） |
| **曲师名 / 难度文案 / 导航正文** | `Fonts/L2-Semibold.ttf` & `L2-Regular.ttf` | `@28`（`Results.csb` Artist）、`@16–22`（`TopBar.csb`: `OFFLINE` `#666666`, `Fragments`, `Memories`；`IngameUIRight.csb`: `FUTURE 10+`）、`@14`（`Last Played`） | `#51485C` / `#352D3D` / `#FFFFFF` | 正文不小于 **`24px`** (`--arc-text-body-sm`)，小角标不低于 `18px` |

---

## 3. 数字格式化、字间距与文字特效机制

1. **Arcaea 标志性分数分隔符（`'` 单撇号分节 `[Verified]`）**：
   - 验证来源：`assets/layouts/multiplayer/MultiplayerResultsContent.csb` 默认占位文本为 `"00'000'000"`（`Fonts/Exo-Medium.ttf@18`），`Results.csb` 采用高位单撇号分段。
   - 赛事分数格式规范：
     - 标准 8 位补零分数：**`09'876'543`** 或超过一千万满分基数时的 **`10'004'321`**（每千位以 ASCII 单撇号 `'` 分隔）。
     - 实时分差或成绩提升差值：**`+00'124'500`** / **`-00'032'100`**（配合 `MultiplayerInGameLayer.csb` 中 `--arc-diff-lead-outline: #BD2D2D` 描边提示）。
     - Potential 格式：保留两位小数（如 **`12.45`** 或 **`+ 3.68`**）。
2. **等宽数字防抖动（广播核心工程规范 `[Proposed]`）**：
   - 实况计分板与分数滚动动画（`ANIM-021`）高频刷新时，**必须设置 CSS `font-variant-numeric: tabular-nums;`**，否则 `1` 与 `8` 在 `Exo`/`Jost` 下微小的字宽差会导致数字串持续水平抖动。
3. **倾斜、描边与投影特征**：
   - 游戏内纯数字评级多配合正斜体/斜切背景框，但文字节点自身主要依靠垂直阴影（`--arc-shadow-text: 0 2px 4px rgba(20, 20, 20, 0.72)`）及外发光贴图增强对比。
   - **GLSL 动态文字着色器（`[Verified]`）**：APK 内含 4 个文字专项着色器：
     - `story_text_effect.vsh/.fsh`：对指定字符范围 `[effectCharacterStart[i], effectCharacterEnd[i])` 进行正弦 XY 抖动（`cos(CC_Time[1]*0.8 + uv.x*15)*4.0` 与 `sin(...) * 2.0`）并染红；
     - `text_pixelate_normal.fsh` / `text_pixelate_outline.fsh`：以 `effect_length = 0.5s` 为期按单字触发像素块化与随机 X 向行错位；在直播系统的 `Grand Final` 或 `Anomaly Song Draw` 曲名揭示时可用轻量 CSS `steps()` / SVG filter 局部复现（日常选曲保持静态清晰）。

---

## 4. 字体多语言回退链与授权替代方案

### 4.1 原游戏回退机制分析

- 在 Cocos2d-x 运行时，UI 布局首选轻量的 `Exo-*.ttf` / `GeosansLight.ttf` / `L2-*.ttf`；遇到日韩或复杂中文字符时，由 C++ 引擎字体回退管理器依次回退至 `NotoSansCJKsc-*.otf`、`NotoSansCJKtc-*.otf` 与 `NanumBarunGothic-*.otf`（这也是尽管只有 11 个字体直接写入 `.csb` 属性、APK 仍内置完整 18 个字体的原因）。

### 4.2 直播系统公网安全 Web Font 栈（`research/DESIGN_TOKENS.css` 落地规范）

为确保直播 overlay **100% 离线可用、无版权风险、不依赖外网 Google Fonts CDN**：

```css
/* 标题、难度定数与科技感标识 */
--arc-font-display: 'Exo 2', 'Exo', 'Segoe UI', sans-serif;

/* 大号分数滚动、选手 UID 与现代几何字母（以 OFL 开源 Jost 替代未明示授权的 GeosansLight） */
--arc-font-score: 'Jost', 'GeosansLight', 'Exo 2', sans-serif;

/* 中日韩混合曲名、曲师名与赛制提示（以 OFL 开源 Noto Sans CJK 替代裁切版 L2） */
--arc-font-ui-cjk: 'Noto Sans SC', 'Noto Sans TC', 'Microsoft JhengHei', 'PingFang SC', sans-serif;
```

- **离线分发建议**：随本地 Web 直播包内仅打包 **SIL OFL 1.1 明确授权** 的 `Exo 2`（`.woff2`/`.ttf`）、`Jost`（`.woff2`/`.ttf`）及裁剪全量简体/繁体常用的 `Noto Sans SC/TC`（或直接优先命中本地已安装的 `Microsoft YaHei` / `Microsoft JhengHei` / `Noto Sans CJK`），**严禁把未注明开源许可的 `GeosansLight.ttf` 和 `L2-*.ttf` 提交至公开 GitHub 仓库**。
