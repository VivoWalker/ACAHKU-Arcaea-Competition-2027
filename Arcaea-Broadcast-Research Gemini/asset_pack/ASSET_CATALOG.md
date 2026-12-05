# Arcaea 7.3.1c UI Asset Pack 目录清单 (`ASSET_CATALOG.md`)

- **素材包版本**：Arcaea 7.3.1c（受控筛选子集）
- **候选总数**：3989（100% 源自 APK 图集与图标审计池；排除 + C 级保留见 `research/EXCLUDED_ASSETS.csv`）
- **正式收录总数（S/A/B 级）**：470（S=89, A=213, B=168）
- **C 级参考保留**：879 | **Excluded（重复/底图/立绘/无关）**：2640

## 目录数量统计

| 目录 | 中文说明 | 收录数 |
|---|---|---:|
| `01_general_ui/` | 通用导航与顶栏 UI (General UI) | 13 |
| `02_song_selection/` | 选曲列表与筛选 (Song Selection) | 61 |
| `03_song_pack/` | 曲包选择与分割线 (Song Pack) | 19 |
| `04_difficulty/` | 难度标签与选择器 (Difficulty) | 55 |
| `05_player_information/` | 选手信息、潜力值与搭档框 (Player Info) | 27 |
| `06_gameplay_hud/` | 游玩 HUD 与轨道元素 (Gameplay HUD) | 36 |
| `07_score_and_results/` | 结算面板、评级与通关徽章 (Score & Results) | 67 |
| `08_ranking/` | 联机排名、名次与高亮卡片 (Ranking) | 23 |
| `09_buttons_and_icons/` | 核心交互按钮与功能图标 (Buttons & Icons) | 76 |
| `10_frames_and_panels/` | 弹窗框架、面板底板与卡片 (Frames & Panels) | 10 |
| `11_geometric_elements/` | 菱形/斜切等 Arcaea 几何图形 (Geometric Elements) | 22 |
| `12_background_textures/` | UI 玻璃质感与通用背景纹理 (Background Textures) | 5 |
| `13_masks_and_gradients/` | 渐隐遮罩、阴影与渐变条 (Masks & Gradients) | 15 |
| `14_lighting_and_particles/` | 发光辉光、爆发星芒与粒子 (Lighting & Particles) | 8 |
| `15_transitions/` | 棱镜对开门快门与转场条 (Transitions) | 8 |
| `16_loading/` | 加载指示器、进度条与开屏徽标 (Loading) | 18 |
| `17_miscellaneous/` | 随机占位封面与杂项状态标 (Miscellaneous) | 7 |

---


## `01_general_ui/` — 通用导航与顶栏 UI (General UI)

### UI-0001 — `top_bar_bg.png` [S级]

- **Asset ID**：`UI-0001`
- **原始文件名**：`top_bar_bg.png`
- **原始相对路径**：`assets/layouts/topbar/top_bar_bg.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0001_top_bar_bg.png`
- **素材预览**：![UI-0001](01_general_ui/UI-0001_top_bar_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `dcb7ff73ee9b...`)
- **分辨率**：1561x69 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.0%, alpha 51..255）
- **视觉描述**：1561×69 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D7D4DA，RGBA 透明通道（半透明过渡像素占比 50.0%, alpha 51..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0002 — `cloud_sync.png` [A级]

- **Asset ID**：`UI-0002`
- **原始文件名**：`cloud_sync.png`
- **原始相对路径**：`assets/layouts/topbar/cloud_sync.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0002_cloud_sync.png`
- **素材预览**：![UI-0002](01_general_ui/UI-0002_cloud_sync.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b526219f661a...`)
- **分辨率**：64x64 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.2%, alpha 0..255）
- **视觉描述**：64×64 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 9.2%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0003 — `new_badge.png` [A级]

- **Asset ID**：`UI-0003`
- **原始文件名**：`new_badge.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/new_badge.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0003_new_badge.png`
- **素材预览**：![UI-0003](01_general_ui/UI-0003_new_badge.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `50b7075b02c3...`)
- **分辨率**：119x120 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 23.5%, alpha 0..255）
- **视觉描述**：119×120 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #89A8AC，RGBA 透明通道（半透明过渡像素占比 23.5%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 8 个 CSB 布局引用，示例: assets/app-data/story2/ActSelect.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0004 — `settings.png` [A级]

- **Asset ID**：`UI-0004`
- **原始文件名**：`settings.png`
- **原始相对路径**：`assets/layouts/topbar/settings.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0004_settings.png`
- **素材预览**：![UI-0004](01_general_ui/UI-0004_settings.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c4952f99212f...`)
- **分辨率**：31x31 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 18.4%, alpha 0..255）
- **视觉描述**：31×31 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #F5F5F5，RGBA 透明通道（半透明过渡像素占比 18.4%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0005 — `top_button.png` [A级]

- **Asset ID**：`UI-0005`
- **原始文件名**：`top_button.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0005_top_button.png`
- **素材预览**：![UI-0005](01_general_ui/UI-0005_top_button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4d6219e24968...`)
- **分辨率**：147x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255）
- **视觉描述**：147×74 PNG 横向长条/面板，深色/暗调元素（前景色均值 #014563，RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0008
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0006 — `top_button_disable_solid.png` [A级]

- **Asset ID**：`UI-0006`
- **原始文件名**：`top_button_disable_solid.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button_disable_solid.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0006_top_button_disable_solid.png`
- **素材预览**：![UI-0006](01_general_ui/UI-0006_top_button_disable_solid.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4e7cba713b6e...`)
- **分辨率**：148x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255）
- **视觉描述**：148×74 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5F5F5F，RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0007 — `top_button_max.png` [A级]

- **Asset ID**：`UI-0007`
- **原始文件名**：`top_button_max.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button_max.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0007_top_button_max.png`
- **素材预览**：![UI-0007](01_general_ui/UI-0007_top_button_max.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a1654b79d6bf...`)
- **分辨率**：147x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.2%, alpha 0..255）
- **视觉描述**：147×74 PNG 横向长条/面板，深色/暗调元素（前景色均值 #802E66，RGBA 透明通道（半透明过渡像素占比 6.2%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0008 — `top_button_pressed.png` [A级]

- **Asset ID**：`UI-0008`
- **原始文件名**：`top_button_pressed.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button_pressed.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0008_top_button_pressed.png`
- **素材预览**：![UI-0008](01_general_ui/UI-0008_top_button_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3134148f706f...`)
- **分辨率**：147x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255）
- **视觉描述**：147×74 PNG 横向长条/面板，深色/暗调元素（前景色均值 #003859，RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0005
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0009 — `top_button_settings.png` [A级]

- **Asset ID**：`UI-0009`
- **原始文件名**：`top_button_settings.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button_settings.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0009_top_button_settings.png`
- **素材预览**：![UI-0009](01_general_ui/UI-0009_top_button_settings.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0cf57324a2ea...`)
- **分辨率**：148x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255）
- **视觉描述**：148×74 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6F5278，RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0010
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0010 — `top_button_settings_pressed.png` [A级]

- **Asset ID**：`UI-0010`
- **原始文件名**：`top_button_settings_pressed.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button_settings_pressed.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0010_top_button_settings_pressed.png`
- **素材预览**：![UI-0010](01_general_ui/UI-0010_top_button_settings_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7ff2d712d7ba...`)
- **分辨率**：148x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255）
- **视觉描述**：148×74 PNG 横向长条/面板，深色/暗调元素（前景色均值 #613C69，RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0009
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0011 — `top_button_special.png` [A级]

- **Asset ID**：`UI-0011`
- **原始文件名**：`top_button_special.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button_special.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0011_top_button_special.png`
- **素材预览**：![UI-0011](01_general_ui/UI-0011_top_button_special.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3781ba863ee7...`)
- **分辨率**：147x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255）
- **视觉描述**：147×74 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7A69A6，RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0012
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0012 — `top_button_special_pressed.png` [A级]

- **Asset ID**：`UI-0012`
- **原始文件名**：`top_button_special_pressed.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button_special_pressed.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0012_top_button_special_pressed.png`
- **素材预览**：![UI-0012](01_general_ui/UI-0012_top_button_special_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `bdb51fb193c6...`)
- **分辨率**：147x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255）
- **视觉描述**：147×74 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #674E99，RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0011
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0013 — `top_button_sync_failed.png` [A级]

- **Asset ID**：`UI-0013`
- **原始文件名**：`top_button_sync_failed.png`
- **原始相对路径**：`assets/layouts/1080/topbar/top_button_sync_failed.png`
- **ZIP 中的相对路径**：`01_general_ui/UI-0013_top_button_sync_failed.png`
- **素材预览**：![UI-0013](01_general_ui/UI-0013_top_button_sync_failed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0a8442ec2106...`)
- **分辨率**：147x75 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.4%, alpha 0..255）
- **视觉描述**：147×75 PNG 横向长条/面板，深色/暗调元素（前景色均值 #7A2C40，RGBA 透明通道（半透明过渡像素占比 9.4%, alpha 0..255））。
- **原游戏用途**：全局顶部栏 (TopBar) 与主导航界面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Opening / Waiting / 顶部赛事信息条 (Top Broadcast Bar)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `02_song_selection/` — 选曲列表与筛选 (Song Selection)

### UI-0014 — `song_cell_corner_0.png` [S级]

- **Asset ID**：`UI-0014`
- **原始文件名**：`song_cell_corner_0.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_0.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0014_song_cell_corner_0.png`
- **素材预览**：![UI-0014](02_song_selection/UI-0014_song_cell_corner_0.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e74f88aa2b4c...`)
- **分辨率**：167x105 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255）
- **视觉描述**：167×105 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #2698C8，RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0015 — `song_cell_corner_1.png` [S级]

- **Asset ID**：`UI-0015`
- **原始文件名**：`song_cell_corner_1.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_1.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0015_song_cell_corner_1.png`
- **素材预览**：![UI-0015](02_song_selection/UI-0015_song_cell_corner_1.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7ef8f3bb8fa2...`)
- **分辨率**：167x105 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255）
- **视觉描述**：167×105 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #9FC452，RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0016 — `song_cell_corner_2.png` [S级]

- **Asset ID**：`UI-0016`
- **原始文件名**：`song_cell_corner_2.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_2.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0016_song_cell_corner_2.png`
- **素材预览**：![UI-0016](02_song_selection/UI-0016_song_cell_corner_2.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `17ecbb12313a...`)
- **分辨率**：167x105 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255）
- **视觉描述**：167×105 PNG 横向长条/面板，深色/暗调元素（前景色均值 #8E2E75，RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/SongSelectionCell.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0017 — `song_cell_corner_3.png` [S级]

- **Asset ID**：`UI-0017`
- **原始文件名**：`song_cell_corner_3.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_3.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0017_song_cell_corner_3.png`
- **素材预览**：![UI-0017](02_song_selection/UI-0017_song_cell_corner_3.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `8b9692571552...`)
- **分辨率**：167x105 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255）
- **视觉描述**：167×105 PNG 横向长条/面板，深色/暗调元素（前景色均值 #9E030C，RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0018 — `song_cell_corner_4.png` [S级]

- **Asset ID**：`UI-0018`
- **原始文件名**：`song_cell_corner_4.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_4.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0018_song_cell_corner_4.png`
- **素材预览**：![UI-0018](02_song_selection/UI-0018_song_cell_corner_4.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5e52e4e8493a...`)
- **分辨率**：167x105 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255）
- **视觉描述**：167×105 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7C629C，RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0019 — `song_cell_corner_colorless.png` [S级]

- **Asset ID**：`UI-0019`
- **原始文件名**：`song_cell_corner_colorless.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_colorless.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0019_song_cell_corner_colorless.png`
- **素材预览**：![UI-0019](02_song_selection/UI-0019_song_cell_corner_colorless.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `609a438e6732...`)
- **分辨率**：167x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.9%, alpha 0..255）
- **视觉描述**：167×44 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C7B7CF，RGBA 透明通道（半透明过渡像素占比 6.9%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`colorless`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0020, UI-0021, UI-0039
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0020 — `song_cell_corner_dark.png` [S级]

- **Asset ID**：`UI-0020`
- **原始文件名**：`song_cell_corner_dark.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_dark.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0020_song_cell_corner_dark.png`
- **素材预览**：![UI-0020](02_song_selection/UI-0020_song_cell_corner_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a42bcf2c798a...`)
- **分辨率**：167x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 7.6%, alpha 0..255）
- **视觉描述**：167×44 PNG 横向长条/面板，深色/暗调元素（前景色均值 #6736A1，RGBA 透明通道（半透明过渡像素占比 7.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0019, UI-0021, UI-0039
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0021 — `song_cell_corner_light.png` [S级]

- **Asset ID**：`UI-0021`
- **原始文件名**：`song_cell_corner_light.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_light.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0021_song_cell_corner_light.png`
- **素材预览**：![UI-0021](02_song_selection/UI-0021_song_cell_corner_light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0c9613bdf1bc...`)
- **分辨率**：167x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 7.3%, alpha 0..255）
- **视觉描述**：167×44 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #1790D4，RGBA 透明通道（半透明过渡像素占比 7.3%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`light`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/SongSelectionCell.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0019, UI-0020, UI-0039
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0022 — `song_cell_right.png` [S级]

- **Asset ID**：`UI-0022`
- **原始文件名**：`song_cell_right.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_right.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0022_song_cell_right.png`
- **素材预览**：![UI-0022](02_song_selection/UI-0022_song_cell_right.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `fa28091e63b9...`)
- **分辨率**：819x184 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..255）
- **视觉描述**：819×184 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B7B2B5，RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/SongSelectionCell.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0025
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0023 — `song_cell_right_beyond.png` [S级]

- **Asset ID**：`UI-0023`
- **原始文件名**：`song_cell_right_beyond.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_right_beyond.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0023_song_cell_right_beyond.png`
- **素材预览**：![UI-0023](02_song_selection/UI-0023_song_cell_right_beyond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7fba880d9f27...`)
- **分辨率**：819x184 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..255）
- **视觉描述**：819×184 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #C099A2，RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0024
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0024 — `song_cell_right_beyond_selected.png` [S级]

- **Asset ID**：`UI-0024`
- **原始文件名**：`song_cell_right_beyond_selected.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_right_beyond_selected.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0024_song_cell_right_beyond_selected.png`
- **素材预览**：![UI-0024](02_song_selection/UI-0024_song_cell_right_beyond_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3a132cda263f...`)
- **分辨率**：819x184 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 26.6%, alpha 0..255）
- **视觉描述**：819×184 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #C196A0，RGBA 透明通道（半透明过渡像素占比 26.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`selected`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0023
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0025 — `song_cell_right_selected.png` [S级]

- **Asset ID**：`UI-0025`
- **原始文件名**：`song_cell_right_selected.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_right_selected.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0025_song_cell_right_selected.png`
- **素材预览**：![UI-0025](02_song_selection/UI-0025_song_cell_right_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4c03356b6421...`)
- **分辨率**：819x184 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 26.8%, alpha 0..255）
- **视觉描述**：819×184 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #A9A0AA，RGBA 透明通道（半透明过渡像素占比 26.8%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`selected`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0022
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0026 — `song_score_tab-byd.png` [S级]

- **Asset ID**：`UI-0026`
- **原始文件名**：`song_score_tab-byd.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_score_tab-byd.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0026_song_score_tab-byd.png`
- **素材预览**：![UI-0026](02_song_selection/UI-0026_song_score_tab-byd.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3e11f039adb1...`)
- **分辨率**：760x226 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.6%, alpha 0..255）
- **视觉描述**：760×226 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C1BBC6，RGBA 透明通道（半透明过渡像素占比 9.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`byd`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：UI-0027, UI-0048
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0027 — `song_score_tab.png` [S级]

- **Asset ID**：`UI-0027`
- **原始文件名**：`song_score_tab.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_score_tab.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0027_song_score_tab.png`
- **素材预览**：![UI-0027](02_song_selection/UI-0027_song_score_tab.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4f9b984ba649...`)
- **分辨率**：596x226 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 10.1%, alpha 0..255）
- **视觉描述**：596×226 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #B9B3BF，RGBA 透明通道（半透明过渡像素占比 10.1%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：UI-0026, UI-0048
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0028 — `button_all_songs-pressed.png` [A级]

- **Asset ID**：`UI-0028`
- **原始文件名**：`button_all_songs-pressed.png`
- **原始相对路径**：`assets/img/songselect/1080/button_all_songs-pressed.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0028_button_all_songs-pressed.png`
- **素材预览**：![UI-0028](02_song_selection/UI-0028_button_all_songs-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3df806507bb9...`)
- **分辨率**：426x115 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.4%, alpha 0..255）
- **视觉描述**：426×115 PNG 横向长条/面板，深色/暗调元素（前景色均值 #604075，RGBA 透明通道（半透明过渡像素占比 50.4%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`pressed`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0029
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0029 — `button_all_songs.png` [A级]

- **Asset ID**：`UI-0029`
- **原始文件名**：`button_all_songs.png`
- **原始相对路径**：`assets/img/songselect/1080/button_all_songs.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0029_button_all_songs.png`
- **素材预览**：![UI-0029](02_song_selection/UI-0029_button_all_songs.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c043701f8ebb...`)
- **分辨率**：426x115 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.4%, alpha 0..255）
- **视觉描述**：426×115 PNG 横向长条/面板，深色/暗调元素（前景色均值 #67497B，RGBA 透明通道（半透明过渡像素占比 50.4%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0028
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0030 — `scorelist_bg.png` [A级]

- **Asset ID**：`UI-0030`
- **原始文件名**：`scorelist_bg.png`
- **原始相对路径**：`assets/layouts/1080/songselect/scorelist_bg.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0030_scorelist_bg.png`
- **素材预览**：![UI-0030](02_song_selection/UI-0030_scorelist_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `44e6126c5f61...`)
- **分辨率**：490x445 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.8%, alpha 0..181）
- **视觉描述**：490×445 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #3B3441，RGBA 透明通道（半透明过渡像素占比 99.8%, alpha 0..181））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/ScoreHeader.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0031 — `scorelist_header.png` [A级]

- **Asset ID**：`UI-0031`
- **原始文件名**：`scorelist_header.png`
- **原始相对路径**：`assets/layouts/1080/songselect/scorelist_header.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0031_scorelist_header.png`
- **素材预览**：![UI-0031](02_song_selection/UI-0031_scorelist_header.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `100d91626e83...`)
- **分辨率**：346x56 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 26.8%, alpha 0..255）
- **视觉描述**：346×56 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D9D7DD，RGBA 透明通道（半透明过渡像素占比 26.8%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/ScoreHeader.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0032 — `song-backing-selected.png` [A级]

- **Asset ID**：`UI-0032`
- **原始文件名**：`song-backing-selected.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/song-backing-selected.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0032_song-backing-selected.png`
- **素材预览**：![UI-0032](02_song_selection/UI-0032_song-backing-selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2f154898f8cb...`)
- **分辨率**：300x69 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.6%, alpha 0..255）
- **视觉描述**：300×69 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #A672B2，RGBA 透明通道（半透明过渡像素占比 38.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerVotingLayer.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0033 — `song-backing.png` [A级]

- **Asset ID**：`UI-0033`
- **原始文件名**：`song-backing.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/song-backing.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0033_song-backing.png`
- **素材预览**：![UI-0033](02_song_selection/UI-0033_song-backing.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f1a4684ac753...`)
- **分辨率**：325x69 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.7%, alpha 0..163）
- **视觉描述**：325×69 PNG 横向长条/面板，深色/暗调元素（前景色均值 #57455F，RGBA 透明通道（半透明过渡像素占比 59.7%, alpha 0..163））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerVotingLayer.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0034 — `song-container-random.png` [A级]

- **Asset ID**：`UI-0034`
- **原始文件名**：`song-container-random.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/song-container-random.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0034_song-container-random.png`
- **素材预览**：![UI-0034](02_song_selection/UI-0034_song-container-random.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `510f3ca3e138...`)
- **分辨率**：137x129 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 14.1%, alpha 0..255）
- **视觉描述**：137×129 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #776482，RGBA 透明通道（半透明过渡像素占比 14.1%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0035 — `song-container.png` [A级]

- **Asset ID**：`UI-0035`
- **原始文件名**：`song-container.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/song-container.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0035_song-container.png`
- **素材预览**：![UI-0035](02_song_selection/UI-0035_song-container.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a3efa7aabeed...`)
- **分辨率**：137x129 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 14.1%, alpha 0..255）
- **视觉描述**：137×129 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #C2BCCB，RGBA 透明通道（半透明过渡像素占比 14.1%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerVotingLayer.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0036 — `song-vote-backing.png` [A级]

- **Asset ID**：`UI-0036`
- **原始文件名**：`song-vote-backing.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/song-vote-backing.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0036_song-vote-backing.png`
- **素材预览**：![UI-0036](02_song_selection/UI-0036_song-vote-backing.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4cf4dddf83f5...`)
- **分辨率**：225x109 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 83.8%, alpha 0..220）
- **视觉描述**：225×109 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #645272，RGBA 透明通道（半透明过渡像素占比 83.8%, alpha 0..220））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0037 — `song_cell_corner_3-1.png` [A级]

- **Asset ID**：`UI-0037`
- **原始文件名**：`song_cell_corner_3-1.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_3-1.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0037_song_cell_corner_3-1.png`
- **素材预览**：![UI-0037](02_song_selection/UI-0037_song_cell_corner_3-1.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `aa8170e4494b...`)
- **分辨率**：167x105 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255）
- **视觉描述**：167×105 PNG 横向长条/面板，深色/暗调元素（前景色均值 #1E2D6F，RGBA 透明通道（半透明过渡像素占比 5.9%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0038 — `song_cell_corner_dark_lephon.png` [A级]

- **Asset ID**：`UI-0038`
- **原始文件名**：`song_cell_corner_dark_lephon.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_dark_lephon.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0038_song_cell_corner_dark_lephon.png`
- **素材预览**：![UI-0038](02_song_selection/UI-0038_song_cell_corner_dark_lephon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `312bcd0991b6...`)
- **分辨率**：167x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 10.3%, alpha 0..255）
- **视觉描述**：167×44 PNG 横向长条/面板，深色/暗调元素（前景色均值 #393467，RGBA 透明通道（半透明过渡像素占比 10.3%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`lephon`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0039 — `song_cell_corner_lephon.png` [A级]

- **Asset ID**：`UI-0039`
- **原始文件名**：`song_cell_corner_lephon.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_lephon.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0039_song_cell_corner_lephon.png`
- **素材预览**：![UI-0039](02_song_selection/UI-0039_song_cell_corner_lephon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `54fd88fa9244...`)
- **分辨率**：167x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255）
- **视觉描述**：167×44 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C8C2C2，RGBA 透明通道（半透明过渡像素占比 6.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`lephon`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0019, UI-0020, UI-0021
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0040 — `song_cell_corner_suki.png` [A级]

- **Asset ID**：`UI-0040`
- **原始文件名**：`song_cell_corner_suki.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_corner_suki.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0040_song_cell_corner_suki.png`
- **素材预览**：![UI-0040](02_song_selection/UI-0040_song_cell_corner_suki.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `8d9c6ea6543b...`)
- **分辨率**：167x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 7.6%, alpha 0..255）
- **视觉描述**：167×44 PNG 横向长条/面板，深色/暗调元素（前景色均值 #A13753，RGBA 透明通道（半透明过渡像素占比 7.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0041 — `song_cell_right_special.png` [A级]

- **Asset ID**：`UI-0041`
- **原始文件名**：`song_cell_right_special.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_right_special.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0041_song_cell_right_special.png`
- **素材预览**：![UI-0041](02_song_selection/UI-0041_song_cell_right_special.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `810a2582b2ca...`)
- **分辨率**：819x184 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..255）
- **视觉描述**：819×184 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B7AABA，RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0042
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0042 — `song_cell_right_special_selected.png` [A级]

- **Asset ID**：`UI-0042`
- **原始文件名**：`song_cell_right_special_selected.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_right_special_selected.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0042_song_cell_right_special_selected.png`
- **素材预览**：![UI-0042](02_song_selection/UI-0042_song_cell_right_special_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d84f7808136e...`)
- **分辨率**：819x184 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 26.8%, alpha 0..255）
- **视觉描述**：819×184 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #AB9DB0，RGBA 透明通道（半透明过渡像素占比 26.8%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`selected`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0041
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0043 — `song_cell_right_world.png` [A级]

- **Asset ID**：`UI-0043`
- **原始文件名**：`song_cell_right_world.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_right_world.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0043_song_cell_right_world.png`
- **素材预览**：![UI-0043](02_song_selection/UI-0043_song_cell_right_world.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `aa9de7fa2ab7...`)
- **分辨率**：819x184 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..255）
- **视觉描述**：819×184 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7B878D，RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0044
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0044 — `song_cell_right_world_selected.png` [A级]

- **Asset ID**：`UI-0044`
- **原始文件名**：`song_cell_right_world_selected.png`
- **原始相对路径**：`assets/img/songselect/1080/song_cell_right_world_selected.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0044_song_cell_right_world_selected.png`
- **素材预览**：![UI-0044](02_song_selection/UI-0044_song_cell_right_world_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1da40c18e85d...`)
- **分辨率**：819x184 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 26.8%, alpha 0..255）
- **视觉描述**：819×184 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #758087，RGBA 透明通道（半透明过渡像素占比 26.8%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`selected`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0043
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0045 — `song_cell_selected_piece.png` [A级]

- **Asset ID**：`UI-0045`
- **原始文件名**：`song_cell_selected_piece.png`
- **原始相对路径**：`assets/layouts/1080/songselect/cell/song_cell_selected_piece.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0045_song_cell_selected_piece.png`
- **素材预览**：![UI-0045](02_song_selection/UI-0045_song_cell_selected_piece.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `aee6ad2f23c2...`)
- **分辨率**：127x187 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 42.9%, alpha 0..255）
- **视觉描述**：127×187 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #B69CBC，RGBA 透明通道（半透明过渡像素占比 42.9%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/SongSelectionCell.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0046 — `song_cell_selected_piece_beyond.png` [A级]

- **Asset ID**：`UI-0046`
- **原始文件名**：`song_cell_selected_piece_beyond.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_cell_selected_piece_beyond.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0046_song_cell_selected_piece_beyond.png`
- **素材预览**：![UI-0046](02_song_selection/UI-0046_song_cell_selected_piece_beyond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `876fb63f22e2...`)
- **分辨率**：127x187 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 36.2%, alpha 0..255）
- **视觉描述**：127×187 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #CC7B97，RGBA 透明通道（半透明过渡像素占比 36.2%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0047 — `song_score_tab_locked-byd.png` [A级]

- **Asset ID**：`UI-0047`
- **原始文件名**：`song_score_tab_locked-byd.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_score_tab_locked-byd.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0047_song_score_tab_locked-byd.png`
- **素材预览**：![UI-0047](02_song_selection/UI-0047_song_score_tab_locked-byd.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ca3d224cccbc...`)
- **分辨率**：760x226 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.6%, alpha 0..255）
- **视觉描述**：760×226 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B5B0B9，RGBA 透明通道（半透明过渡像素占比 9.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`byd`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0048 — `song_score_tab_locked.png` [A级]

- **Asset ID**：`UI-0048`
- **原始文件名**：`song_score_tab_locked.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_score_tab_locked.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0048_song_score_tab_locked.png`
- **素材预览**：![UI-0048](02_song_selection/UI-0048_song_score_tab_locked.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `8f1038e548ab...`)
- **分辨率**：596x226 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 10.1%, alpha 0..255）
- **视觉描述**：596×226 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #ABA6B0，RGBA 透明通道（半透明过渡像素占比 10.1%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`locked`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：UI-0026, UI-0027
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0049 — `songfilter-filter-button-pressed.png` [A级]

- **Asset ID**：`UI-0049`
- **原始文件名**：`songfilter-filter-button-pressed.png`
- **原始相对路径**：`assets/img/songselect/1080/songfilter-filter-button-pressed.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0049_songfilter-filter-button-pressed.png`
- **素材预览**：![UI-0049](02_song_selection/UI-0049_songfilter-filter-button-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1ce737a9943e...`)
- **分辨率**：399x127 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.4%, alpha 0..255）
- **视觉描述**：399×127 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #625868，RGBA 透明通道（半透明过渡像素占比 54.4%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`pressed`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0050
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0050 — `songfilter-filter-button.png` [A级]

- **Asset ID**：`UI-0050`
- **原始文件名**：`songfilter-filter-button.png`
- **原始相对路径**：`assets/img/songselect/1080/songfilter-filter-button.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0050_songfilter-filter-button.png`
- **素材预览**：![UI-0050](02_song_selection/UI-0050_songfilter-filter-button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f542bf71579d...`)
- **分辨率**：399x127 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.4%, alpha 0..255）
- **视觉描述**：399×127 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5F5565，RGBA 透明通道（半透明过渡像素占比 54.4%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0049
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0051 — `songfilter-search-bar-pressed.png` [A级]

- **Asset ID**：`UI-0051`
- **原始文件名**：`songfilter-search-bar-pressed.png`
- **原始相对路径**：`assets/layouts/1080/songselect/songfilter-search-bar-pressed.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0051_songfilter-search-bar-pressed.png`
- **素材预览**：![UI-0051](02_song_selection/UI-0051_songfilter-search-bar-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `63ef7b659d8c...`)
- **分辨率**：568x55 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 84.5%, alpha 0..255）
- **视觉描述**：568×55 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5E5769，RGBA 透明通道（半透明过渡像素占比 84.5%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/SongFilterDialog.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0052
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0052 — `songfilter-search-bar.png` [A级]

- **Asset ID**：`UI-0052`
- **原始文件名**：`songfilter-search-bar.png`
- **原始相对路径**：`assets/layouts/1080/songselect/songfilter-search-bar.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0052_songfilter-search-bar.png`
- **素材预览**：![UI-0052](02_song_selection/UI-0052_songfilter-search-bar.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `26c49d670d6b...`)
- **分辨率**：568x55 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 84.5%, alpha 0..255）
- **视觉描述**：568×55 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #615B6E，RGBA 透明通道（半透明过渡像素占比 84.5%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/SongFilterDialog.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0051
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0053 — `hscenter.png` [B级]

- **Asset ID**：`UI-0053`
- **原始文件名**：`hscenter.png`
- **原始相对路径**：`assets/layouts/songselect/hscenter.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0053_hscenter.png`
- **素材预览**：![UI-0053](02_song_selection/UI-0053_hscenter.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `69ec68e65240...`)
- **分辨率**：562x562 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.6%, alpha 0..252）
- **视觉描述**：562×562 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #0F0B15，RGBA 透明通道（半透明过渡像素占比 77.6%, alpha 0..252））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/HighspeedSettingLayer.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0054 — `locked_jacket.png` [B级]

- **Asset ID**：`UI-0054`
- **原始文件名**：`locked_jacket.png`
- **原始相对路径**：`assets/layouts/songselect/locked_jacket.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0054_locked_jacket.png`
- **素材预览**：![UI-0054](02_song_selection/UI-0054_locked_jacket.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `894dd2fa917b...`)
- **分辨率**：469x469 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：469×469 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #060606，RGBA 含 Alpha 通道（实测完全不透明 alpha=255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/UnlockUi.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0055 — `locked_jacket_shine.png` [B级]

- **Asset ID**：`UI-0055`
- **原始文件名**：`locked_jacket_shine.png`
- **原始相对路径**：`assets/layouts/songselect/locked_jacket_shine.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0055_locked_jacket_shine.png`
- **素材预览**：![UI-0055](02_song_selection/UI-0055_locked_jacket_shine.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `57225d2f1b8c...`)
- **分辨率**：469x469 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：469×469 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 含 Alpha 通道（实测完全不透明 alpha=255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/UnlockUi.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0056 — `random-pressed.png` [B级]

- **Asset ID**：`UI-0056`
- **原始文件名**：`random-pressed.png`
- **原始相对路径**：`assets/img/songselect/random-pressed.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0056_random-pressed.png`
- **素材预览**：![UI-0056](02_song_selection/UI-0056_random-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e40201cdc918...`)
- **分辨率**：143x143 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 15.5%, alpha 0..255）
- **视觉描述**：143×143 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #5C516D，RGBA 透明通道（半透明过渡像素占比 15.5%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`pressed`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0058
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0057 — `random-selected.png` [B级]

- **Asset ID**：`UI-0057`
- **原始文件名**：`random-selected.png`
- **原始相对路径**：`assets/img/songselect/random-selected.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0057_random-selected.png`
- **素材预览**：![UI-0057](02_song_selection/UI-0057_random-selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9358441618ba...`)
- **分辨率**：143x143 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.1%, alpha 0..255）
- **视觉描述**：143×143 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #8A8395，RGBA 透明通道（半透明过渡像素占比 47.1%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0058 — `random.png` [B级]

- **Asset ID**：`UI-0058`
- **原始文件名**：`random.png`
- **原始相对路径**：`assets/img/songselect/random.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0058_random.png`
- **素材预览**：![UI-0058](02_song_selection/UI-0058_random.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b9c392ccf915...`)
- **分辨率**：143x143 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 15.7%, alpha 0..255）
- **视觉描述**：143×143 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #584878，RGBA 透明通道（半透明过渡像素占比 15.7%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0056
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0059 — `random_banner.png` [B级]

- **Asset ID**：`UI-0059`
- **原始文件名**：`random_banner.png`
- **原始相对路径**：`assets/img/songselect/random_banner.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0059_random_banner.png`
- **素材预览**：![UI-0059](02_song_selection/UI-0059_random_banner.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `df821507e857...`)
- **分辨率**：439x48 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..226）
- **视觉描述**：439×48 PNG 横向长条/面板，深色/暗调元素（前景色均值 #332B45，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..226））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0060 — `song_cell_lock.png` [B级]

- **Asset ID**：`UI-0060`
- **原始文件名**：`song_cell_lock.png`
- **原始相对路径**：`assets/layouts/songselect/song_cell_lock.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0060_song_cell_lock.png`
- **素材预览**：![UI-0060](02_song_selection/UI-0060_song_cell_lock.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `df8c3826956e...`)
- **分辨率**：57x84 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 72.1%, alpha 0..204）
- **视觉描述**：57×84 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 72.1%, alpha 0..204））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 15 个 CSB 布局引用，示例: assets/layouts/character/CharacterStats.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/song_cell_lock.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0061 — `song_cell_lock_beyond.png` [B级]

- **Asset ID**：`UI-0061`
- **原始文件名**：`song_cell_lock_beyond.png`
- **原始相对路径**：`assets/layouts/songselect/song_cell_lock_beyond.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0061_song_cell_lock_beyond.png`
- **素材预览**：![UI-0061](02_song_selection/UI-0061_song_cell_lock_beyond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3c01051fc18c...`)
- **分辨率**：107x127 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 88.6%, alpha 0..243）
- **视觉描述**：107×127 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #7A454C，RGBA 透明通道（半透明过渡像素占比 88.6%, alpha 0..243））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/world/map/MapNodeBeyond.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0062 — `song_cell_preferred.png` [B级]

- **Asset ID**：`UI-0062`
- **原始文件名**：`song_cell_preferred.png`
- **原始相对路径**：`assets/layouts/songselect/song_cell_preferred.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0062_song_cell_preferred.png`
- **素材预览**：![UI-0062](02_song_selection/UI-0062_song_cell_preferred.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2df8d0c39aea...`)
- **分辨率**：92x95 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 70.0%, alpha 0..255）
- **视觉描述**：92×95 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #706FA7，RGBA 透明通道（半透明过渡像素占比 70.0%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/SongSelectionCell.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0063
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0063 — `song_cell_preferred_pressed.png` [B级]

- **Asset ID**：`UI-0063`
- **原始文件名**：`song_cell_preferred_pressed.png`
- **原始相对路径**：`assets/layouts/songselect/song_cell_preferred_pressed.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0063_song_cell_preferred_pressed.png`
- **素材预览**：![UI-0063](02_song_selection/UI-0063_song_cell_preferred_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `779f55c9bb74...`)
- **分辨率**：92x95 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 70.3%, alpha 0..255）
- **视觉描述**：92×95 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #4E4487，RGBA 透明通道（半透明过渡像素占比 70.3%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/SongSelectionCell.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0062
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0064 — `song_jacket_back_colorless.png` [B级]

- **Asset ID**：`UI-0064`
- **原始文件名**：`song_jacket_back_colorless.png`
- **原始相对路径**：`assets/img/song_jacket_back_colorless.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0064_song_jacket_back_colorless.png`
- **素材预览**：![UI-0064](02_song_selection/UI-0064_song_jacket_back_colorless.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5606f1885a09...`)
- **分辨率**：522x523 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 85.6%, alpha 0..153）
- **视觉描述**：522×523 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #0C0B0B，RGBA 透明通道（半透明过渡像素占比 85.6%, alpha 0..153））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`colorless`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0065, UI-0067, UI-0068, UI-0069, UI-0436
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0065 — `song_jacket_back_dark.png` [B级]

- **Asset ID**：`UI-0065`
- **原始文件名**：`song_jacket_back_dark.png`
- **原始相对路径**：`assets/img/song_jacket_back_dark.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0065_song_jacket_back_dark.png`
- **素材预览**：![UI-0065](02_song_selection/UI-0065_song_jacket_back_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `deb6c96da2ea...`)
- **分辨率**：522x523 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 85.7%, alpha 0..179）
- **视觉描述**：522×523 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #090308，RGBA 透明通道（半透明过渡像素占比 85.7%, alpha 0..179））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0064, UI-0067, UI-0068, UI-0069, UI-0436
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0066 — `song_jacket_back_dark_lephon.png` [B级]

- **Asset ID**：`UI-0066`
- **原始文件名**：`song_jacket_back_dark_lephon.png`
- **原始相对路径**：`assets/img/song_jacket_back_dark_lephon.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0066_song_jacket_back_dark_lephon.png`
- **素材预览**：![UI-0066](02_song_selection/UI-0066_song_jacket_back_dark_lephon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d073c0c4ae3a...`)
- **分辨率**：522x523 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 89.4%, alpha 0..191）
- **视觉描述**：522×523 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #0C0A10，RGBA 透明通道（半透明过渡像素占比 89.4%, alpha 0..191））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`lephon`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0067 — `song_jacket_back_glowlight.png` [B级]

- **Asset ID**：`UI-0067`
- **原始文件名**：`song_jacket_back_glowlight.png`
- **原始相对路径**：`assets/img/song_jacket_back_glowlight.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0067_song_jacket_back_glowlight.png`
- **素材预览**：![UI-0067](02_song_selection/UI-0067_song_jacket_back_glowlight.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6806683cc74c...`)
- **分辨率**：522x523 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.3%, alpha 0..84）
- **视觉描述**：522×523 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #3FBBC8，RGBA 透明通道（半透明过渡像素占比 32.3%, alpha 0..84））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`glow_light`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0064, UI-0065, UI-0068, UI-0069, UI-0436
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0068 — `song_jacket_back_lephon.png` [B级]

- **Asset ID**：`UI-0068`
- **原始文件名**：`song_jacket_back_lephon.png`
- **原始相对路径**：`assets/img/song_jacket_back_lephon.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0068_song_jacket_back_lephon.png`
- **素材预览**：![UI-0068](02_song_selection/UI-0068_song_jacket_back_lephon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d1f7558bac38...`)
- **分辨率**：522x523 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 86.4%, alpha 0..191）
- **视觉描述**：522×523 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #161615，RGBA 透明通道（半透明过渡像素占比 86.4%, alpha 0..191））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`lephon`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0064, UI-0065, UI-0067, UI-0069, UI-0436
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0069 — `song_jacket_back_light.png` [B级]

- **Asset ID**：`UI-0069`
- **原始文件名**：`song_jacket_back_light.png`
- **原始相对路径**：`assets/img/song_jacket_back_light.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0069_song_jacket_back_light.png`
- **素材预览**：![UI-0069](02_song_selection/UI-0069_song_jacket_back_light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6aba85750534...`)
- **分辨率**：522x523 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 85.7%, alpha 0..179）
- **视觉描述**：522×523 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #0B1315，RGBA 透明通道（半透明过渡像素占比 85.7%, alpha 0..179））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`light`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0064, UI-0065, UI-0067, UI-0068, UI-0436
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0070 — `sort_button.png` [B级]

- **Asset ID**：`UI-0070`
- **原始文件名**：`sort_button.png`
- **原始相对路径**：`assets/img/songselect/sort_button.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0070_sort_button.png`
- **素材预览**：![UI-0070](02_song_selection/UI-0070_sort_button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1c60fd47afa6...`)
- **分辨率**：349x91 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 35.2%, alpha 0..255）
- **视觉描述**：349×91 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #A6A0AB，RGBA 透明通道（半透明过渡像素占比 35.2%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0071 — `sort_button_lpressed.png` [B级]

- **Asset ID**：`UI-0071`
- **原始文件名**：`sort_button_lpressed.png`
- **原始相对路径**：`assets/img/songselect/sort_button_lpressed.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0071_sort_button_lpressed.png`
- **素材预览**：![UI-0071](02_song_selection/UI-0071_sort_button_lpressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `422cd046123b...`)
- **分辨率**：349x91 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 35.6%, alpha 0..255）
- **视觉描述**：349×91 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #9D97A3，RGBA 透明通道（半透明过渡像素占比 35.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0072 — `sort_button_rpressed.png` [B级]

- **Asset ID**：`UI-0072`
- **原始文件名**：`sort_button_rpressed.png`
- **原始相对路径**：`assets/img/songselect/sort_button_rpressed.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0072_sort_button_rpressed.png`
- **素材预览**：![UI-0072](02_song_selection/UI-0072_sort_button_rpressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9be9f390d6b4...`)
- **分辨率**：349x91 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 35.6%, alpha 0..255）
- **视觉描述**：349×91 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #9C94A2，RGBA 透明通道（半透明过渡像素占比 35.6%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0073 — `unlock_bar_top.png` [B级]

- **Asset ID**：`UI-0073`
- **原始文件名**：`unlock_bar_top.png`
- **原始相对路径**：`assets/layouts/songselect/unlock_bar_top.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0073_unlock_bar_top.png`
- **素材预览**：![UI-0073](02_song_selection/UI-0073_unlock_bar_top.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4963e0bce9c9...`)
- **分辨率**：1658x2 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..184）
- **视觉描述**：1658×2 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..184））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/songselect/CustomizeUnlockUi.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0074 — `unlock_checkbox.png` [B级]

- **Asset ID**：`UI-0074`
- **原始文件名**：`unlock_checkbox.png`
- **原始相对路径**：`assets/layouts/songselect/unlock_checkbox.png`
- **ZIP 中的相对路径**：`02_song_selection/UI-0074_unlock_checkbox.png`
- **素材预览**：![UI-0074](02_song_selection/UI-0074_unlock_checkbox.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f2f683322700...`)
- **分辨率**：20x20 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 35.0%, alpha 0..255）
- **视觉描述**：20×20 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 35.0%, alpha 0..255））。
- **原游戏用途**：Song Selection 选曲列表与曲目详情栏（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/songselect/CustomizeUnlockCondition.csb）
- **推荐直播使用场景**：Song Pool / Pick & Ban / Song Preview 曲目条目与选中状态
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `03_song_pack/` — 曲包选择与分割线 (Song Pack)

### UI-0075 — `folder_singles.png` [A级]

- **Asset ID**：`UI-0075`
- **原始文件名**：`folder_singles.png`
- **原始相对路径**：`assets/layouts/1080/songselect/folder_singles.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0075_folder_singles.png`
- **素材预览**：![UI-0075](03_song_pack/UI-0075_folder_singles.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `962ac9191ae3...`)
- **分辨率**：442x525 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 8.7%, alpha 0..255）
- **视觉描述**：442×525 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #8F7384，RGBA 透明通道（半透明过渡像素占比 8.7%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/songselect/SinglesSelectionCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0078
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0076 — `folder_singles_info_button.png` [A级]

- **Asset ID**：`UI-0076`
- **原始文件名**：`folder_singles_info_button.png`
- **原始相对路径**：`assets/layouts/1080/songselect/folder_singles_info_button.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0076_folder_singles_info_button.png`
- **素材预览**：![UI-0076](03_song_pack/UI-0076_folder_singles_info_button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `30fc1b7414f0...`)
- **分辨率**：142x91 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255）
- **视觉描述**：142×91 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #944752，RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/songselect/PackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0077
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0077 — `folder_singles_info_button_pressed.png` [A级]

- **Asset ID**：`UI-0077`
- **原始文件名**：`folder_singles_info_button_pressed.png`
- **原始相对路径**：`assets/layouts/1080/songselect/folder_singles_info_button_pressed.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0077_folder_singles_info_button_pressed.png`
- **素材预览**：![UI-0077](03_song_pack/UI-0077_folder_singles_info_button_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4c272229cf69...`)
- **分辨率**：142x91 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255）
- **视觉描述**：142×91 PNG 横向长条/面板，深色/暗调元素（前景色均值 #8E4049，RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`pressed`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/songselect/PackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0076
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0078 — `folder_singles_selected.png` [A级]

- **Asset ID**：`UI-0078`
- **原始文件名**：`folder_singles_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/folder_singles_selected.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0078_folder_singles_selected.png`
- **素材预览**：![UI-0078](03_song_pack/UI-0078_folder_singles_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c84124522e8c...`)
- **分辨率**：442x525 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 27.5%, alpha 0..255）
- **视觉描述**：442×525 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #A28B99，RGBA 透明通道（半透明过渡像素占比 27.5%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`selected`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/songselect/SinglesSelectionCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0075
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0079 — `folder_smallpack_selected.png` [A级]

- **Asset ID**：`UI-0079`
- **原始文件名**：`folder_smallpack_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/folder_smallpack_selected.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0079_folder_smallpack_selected.png`
- **素材预览**：![UI-0079](03_song_pack/UI-0079_folder_smallpack_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `24479d072e69...`)
- **分辨率**：442x525 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 30.7%, alpha 0..212）
- **视觉描述**：442×525 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #D7D7D7，RGBA 透明通道（半透明过渡像素占比 30.7%, alpha 0..212））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`selected`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0080 — `pack_selector_restriction.png` [A级]

- **Asset ID**：`UI-0080`
- **原始文件名**：`pack_selector_restriction.png`
- **原始相对路径**：`assets/layouts/1080/songselect/pack_selector_restriction.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0080_pack_selector_restriction.png`
- **素材预览**：![UI-0080](03_song_pack/UI-0080_pack_selector_restriction.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c639ad4d60eb...`)
- **分辨率**：439x173 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255）
- **视觉描述**：439×173 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #8A738B，RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0081 — `pack_swap_button.png` [A级]

- **Asset ID**：`UI-0081`
- **原始文件名**：`pack_swap_button.png`
- **原始相对路径**：`assets/layouts/1080/songselect/pack_swap_button.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0081_pack_swap_button.png`
- **素材预览**：![UI-0081](03_song_pack/UI-0081_pack_swap_button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `72c6fc0bff61...`)
- **分辨率**：107x97 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 39.4%, alpha 0..255）
- **视觉描述**：107×97 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #635F6A，RGBA 透明通道（半透明过渡像素占比 39.4%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/PackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0082
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0082 — `pack_swap_button_pressed.png` [A级]

- **Asset ID**：`UI-0082`
- **原始文件名**：`pack_swap_button_pressed.png`
- **原始相对路径**：`assets/layouts/1080/songselect/pack_swap_button_pressed.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0082_pack_swap_button_pressed.png`
- **素材预览**：![UI-0082](03_song_pack/UI-0082_pack_swap_button_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `44efc7b57b34...`)
- **分辨率**：107x97 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 39.4%, alpha 0..255）
- **视觉描述**：107×97 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #524F5B，RGBA 透明通道（半透明过渡像素占比 39.4%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/PackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0081
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0083 — `song_currentpack.png` [A级]

- **Asset ID**：`UI-0083`
- **原始文件名**：`song_currentpack.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_currentpack.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0083_song_currentpack.png`
- **素材预览**：![UI-0083](03_song_pack/UI-0083_song_currentpack.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `bfc657cdcf7c...`)
- **分辨率**：439x173 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255）
- **视觉描述**：439×173 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #898093，RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/CurrentPackIndicator.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0086
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0084 — `song_currentpack_restriction.png` [A级]

- **Asset ID**：`UI-0084`
- **原始文件名**：`song_currentpack_restriction.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_currentpack_restriction.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0084_song_currentpack_restriction.png`
- **素材预览**：![UI-0084](03_song_pack/UI-0084_song_currentpack_restriction.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6e347cc48b89...`)
- **分辨率**：439x173 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255）
- **视觉描述**：439×173 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #8A738B，RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/CurrentPackIndicatorRestriction.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0085 — `song_currentpack_restriction_wide.png` [A级]

- **Asset ID**：`UI-0085`
- **原始文件名**：`song_currentpack_restriction_wide.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_currentpack_restriction_wide.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0085_song_currentpack_restriction_wide.png`
- **素材预览**：![UI-0085](03_song_pack/UI-0085_song_currentpack_restriction_wide.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `dfffc0d24150...`)
- **分辨率**：439x173 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255）
- **视觉描述**：439×173 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #8A748B，RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/CurrentPackIndicatorRestriction.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0086 — `song_currentpack_selected.png` [A级]

- **Asset ID**：`UI-0086`
- **原始文件名**：`song_currentpack_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/song_currentpack_selected.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0086_song_currentpack_selected.png`
- **素材预览**：![UI-0086](03_song_pack/UI-0086_song_currentpack_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `8a7914db4ef1...`)
- **分辨率**：439x173 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255）
- **视觉描述**：439×173 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7F718C，RGBA 透明通道（半透明过渡像素占比 11.3%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`selected`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/CurrentPackIndicator.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0083
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0087 — `append_overlay_backshape.png` [B级]

- **Asset ID**：`UI-0087`
- **原始文件名**：`append_overlay_backshape.png`
- **原始相对路径**：`assets/img/songselect/append_overlay_backshape.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0087_append_overlay_backshape.png`
- **素材预览**：![UI-0087](03_song_pack/UI-0087_append_overlay_backshape.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f73897f71737...`)
- **分辨率**：565x160 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 89.7%, alpha 0..101）
- **视觉描述**：565×160 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #F2ECFE，RGBA 透明通道（半透明过渡像素占比 89.7%, alpha 0..101））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0088 — `pack.png` [B级]

- **Asset ID**：`UI-0088`
- **原始文件名**：`pack.png`
- **原始相对路径**：`assets/layouts/songselect/pack.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0088_pack.png`
- **素材预览**：![UI-0088](03_song_pack/UI-0088_pack.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6c096e2cde41...`)
- **分辨率**：309x559 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 10.0%, alpha 0..255）
- **视觉描述**：309×559 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #EBEAEA，RGBA 透明通道（半透明过渡像素占比 10.0%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/PackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0091
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0089 — `pack_cutout_pressed.png` [B级]

- **Asset ID**：`UI-0089`
- **原始文件名**：`pack_cutout_pressed.png`
- **原始相对路径**：`assets/layouts/songselect/pack_cutout_pressed.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0089_pack_cutout_pressed.png`
- **素材预览**：![UI-0089](03_song_pack/UI-0089_pack_cutout_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f2ca8486b0c0...`)
- **分辨率**：325x550 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 25.7%, alpha 0..255）
- **视觉描述**：325×550 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #F0EFEF，RGBA 透明通道（半透明过渡像素占比 25.7%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`pressed`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0090 — `pack_epilogue.png` [B级]

- **Asset ID**：`UI-0090`
- **原始文件名**：`pack_epilogue.png`
- **原始相对路径**：`assets/layouts/songselect/pack_epilogue.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0090_pack_epilogue.png`
- **素材预览**：![UI-0090](03_song_pack/UI-0090_pack_epilogue.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `818bd825549c...`)
- **分辨率**：309x559 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 8.0%, alpha 0..255）
- **视觉描述**：309×559 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #EAEAEA，RGBA 透明通道（半透明过渡像素占比 8.0%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/epilogue/EpiloguePackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0091 — `pack_selected.png` [B级]

- **Asset ID**：`UI-0091`
- **原始文件名**：`pack_selected.png`
- **原始相对路径**：`assets/layouts/songselect/pack_selected.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0091_pack_selected.png`
- **素材预览**：![UI-0091](03_song_pack/UI-0091_pack_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a690019191f6...`)
- **分辨率**：309x559 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 26.5%, alpha 0..255）
- **视觉描述**：309×559 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #EAE9E9，RGBA 透明通道（半透明过渡像素占比 26.5%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`selected`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/PackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0088
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0092 — `pack_selected_epilogue.png` [B级]

- **Asset ID**：`UI-0092`
- **原始文件名**：`pack_selected_epilogue.png`
- **原始相对路径**：`assets/layouts/songselect/pack_selected_epilogue.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0092_pack_selected_epilogue.png`
- **素材预览**：![UI-0092](03_song_pack/UI-0092_pack_selected_epilogue.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e5d383f4baf8...`)
- **分辨率**：309x559 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 24.4%, alpha 0..255）
- **视觉描述**：309×559 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #EAE9E9，RGBA 透明通道（半透明过渡像素占比 24.4%, alpha 0..255））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/epilogue/EpiloguePackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0093 — `pack_top.png` [B级]

- **Asset ID**：`UI-0093`
- **原始文件名**：`pack_top.png`
- **原始相对路径**：`assets/layouts/songselect/pack_top.png`
- **ZIP 中的相对路径**：`03_song_pack/UI-0093_pack_top.png`
- **素材预览**：![UI-0093](03_song_pack/UI-0093_pack_top.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b20e53a57ba4...`)
- **分辨率**：252x158 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.2%, alpha 0..201）
- **视觉描述**：252×158 PNG 横向长条/面板，深色/暗调元素（前景色均值 #3D2E4D，RGBA 透明通道（半透明过渡像素占比 99.2%, alpha 0..201））。
- **原游戏用途**：Song Pack Selection 曲包卡片与分类隔断（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/songselect/PackSelectCell.csb）
- **推荐直播使用场景**：Song Pool 分组标签与淘汰赛阶段分隔柱
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `04_difficulty/` — 难度标签与选择器 (Difficulty)

### UI-0094 — `difficulty_selector_0.png` [S级]

- **Asset ID**：`UI-0094`
- **原始文件名**：`difficulty_selector_0.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_0.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0094_difficulty_selector_0.png`
- **素材预览**：![UI-0094](04_difficulty/UI-0094_difficulty_selector_0.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2108026ae401...`)
- **分辨率**：293x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.5%, alpha 0..255）
- **视觉描述**：293×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DCE8EE，RGBA 透明通道（半透明过渡像素占比 77.5%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0095, UI-0114
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0095 — `difficulty_selector_0_selected.png` [S级]

- **Asset ID**：`UI-0095`
- **原始文件名**：`difficulty_selector_0_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_0_selected.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0095_difficulty_selector_0_selected.png`
- **素材预览**：![UI-0095](04_difficulty/UI-0095_difficulty_selector_0_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `91555fa7f12c...`)
- **分辨率**：293x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.5%, alpha 0..255）
- **视觉描述**：293×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D8E7EF，RGBA 透明通道（半透明过渡像素占比 77.5%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`selected`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0094, UI-0114
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0096 — `difficulty_selector_1.png` [S级]

- **Asset ID**：`UI-0096`
- **原始文件名**：`difficulty_selector_1.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_1.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0096_difficulty_selector_1.png`
- **素材预览**：![UI-0096](04_difficulty/UI-0096_difficulty_selector_1.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `aa0b1f5a6c69...`)
- **分辨率**：218x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 57.7%, alpha 0..255）
- **视觉描述**：218×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DCE3CD，RGBA 透明通道（半透明过渡像素占比 57.7%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0097, UI-0115
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0097 — `difficulty_selector_1_selected.png` [S级]

- **Asset ID**：`UI-0097`
- **原始文件名**：`difficulty_selector_1_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_1_selected.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0097_difficulty_selector_1_selected.png`
- **素材预览**：![UI-0097](04_difficulty/UI-0097_difficulty_selector_1_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `28c6ba5bbb06...`)
- **分辨率**：218x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 57.7%, alpha 0..255）
- **视觉描述**：218×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D8E2C4，RGBA 透明通道（半透明过渡像素占比 57.7%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`selected`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0096, UI-0115
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0098 — `difficulty_selector_2.png` [S级]

- **Asset ID**：`UI-0098`
- **原始文件名**：`difficulty_selector_2.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_2.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0098_difficulty_selector_2.png`
- **素材预览**：![UI-0098](04_difficulty/UI-0098_difficulty_selector_2.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6e495addaadb...`)
- **分辨率**：218x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 58.3%, alpha 0..255）
- **视觉描述**：218×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D9C4D2，RGBA 透明通道（半透明过渡像素占比 58.3%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0099, UI-0117
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0099 — `difficulty_selector_2_selected.png` [S级]

- **Asset ID**：`UI-0099`
- **原始文件名**：`difficulty_selector_2_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_2_selected.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0099_difficulty_selector_2_selected.png`
- **素材预览**：![UI-0099](04_difficulty/UI-0099_difficulty_selector_2_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2b72d0b296e4...`)
- **分辨率**：218x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 58.3%, alpha 0..255）
- **视觉描述**：218×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D7BACD，RGBA 透明通道（半透明过渡像素占比 58.3%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`selected`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0098, UI-0117
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0100 — `difficulty_selector_3.png` [S级]

- **Asset ID**：`UI-0100`
- **原始文件名**：`difficulty_selector_3.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0100_difficulty_selector_3.png`
- **素材预览**：![UI-0100](04_difficulty/UI-0100_difficulty_selector_3.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7809cca8c67c...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 60.4%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D8ABB5，RGBA 透明通道（半透明过渡像素占比 60.4%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0101, UI-0125
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0101 — `difficulty_selector_3_selected.png` [S级]

- **Asset ID**：`UI-0101`
- **原始文件名**：`difficulty_selector_3_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3_selected.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0101_difficulty_selector_3_selected.png`
- **素材预览**：![UI-0101](04_difficulty/UI-0101_difficulty_selector_3_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `78754ec04e9f...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.4%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #DAA3AE，RGBA 透明通道（半透明过渡像素占比 59.4%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`selected`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/DifficultySelector.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0100, UI-0125
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0102 — `difficulty_selector_4.png` [S级]

- **Asset ID**：`UI-0102`
- **原始文件名**：`difficulty_selector_4.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_4.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0102_difficulty_selector_4.png`
- **素材预览**：![UI-0102](04_difficulty/UI-0102_difficulty_selector_4.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `8b88c9688e48...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.9%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C5BDCF，RGBA 透明通道（半透明过渡像素占比 59.9%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0103, UI-0128
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0103 — `difficulty_selector_4_selected.png` [S级]

- **Asset ID**：`UI-0103`
- **原始文件名**：`difficulty_selector_4_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_4_selected.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0103_difficulty_selector_4_selected.png`
- **素材预览**：![UI-0103](04_difficulty/UI-0103_difficulty_selector_4_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2e52bbf00fff...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.9%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C0B7CD，RGBA 透明通道（半透明过渡像素占比 59.9%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`selected`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0102, UI-0128
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0104 — `diff-ftr-pressed.png` [A级]

- **Asset ID**：`UI-0104`
- **原始文件名**：`diff-ftr-pressed.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-ftr-pressed.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0104_diff-ftr-pressed.png`
- **素材预览**：![UI-0104](04_difficulty/UI-0104_diff-ftr-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `85db919adab0...`)
- **分辨率**：112x112 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255）
- **视觉描述**：112×112 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #515562，RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0105
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0105 — `diff-ftr.png` [A级]

- **Asset ID**：`UI-0105`
- **原始文件名**：`diff-ftr.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-ftr.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0105_diff-ftr.png`
- **素材预览**：![UI-0105](04_difficulty/UI-0105_diff-ftr.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c00a2ea67caf...`)
- **分辨率**：112x112 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255）
- **视觉描述**：112×112 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #717587，RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0104
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0106 — `diff-ins-pressed.png` [A级]

- **Asset ID**：`UI-0106`
- **原始文件名**：`diff-ins-pressed.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-ins-pressed.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0106_diff-ins-pressed.png`
- **素材预览**：![UI-0106](04_difficulty/UI-0106_diff-ins-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `79f9dbb0187e...`)
- **分辨率**：118x112 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 45.7%, alpha 0..255）
- **视觉描述**：118×112 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #4D505E，RGBA 透明通道（半透明过渡像素占比 45.7%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0107
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0107 — `diff-ins.png` [A级]

- **Asset ID**：`UI-0107`
- **原始文件名**：`diff-ins.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-ins.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0107_diff-ins.png`
- **素材预览**：![UI-0107](04_difficulty/UI-0107_diff-ins.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `557346658da8...`)
- **分辨率**：118x112 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 45.7%, alpha 0..255）
- **视觉描述**：118×112 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #686C80，RGBA 透明通道（半透明过渡像素占比 45.7%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0106
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0108 — `diff-panel.png` [A级]

- **Asset ID**：`UI-0108`
- **原始文件名**：`diff-panel.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-panel.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0108_diff-panel.png`
- **素材预览**：![UI-0108](04_difficulty/UI-0108_diff-panel.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f0d568304be7...`)
- **分辨率**：508x121 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..111）
- **视觉描述**：508×121 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #897E96，RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..111））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0109 — `diff-prs-pressed.png` [A级]

- **Asset ID**：`UI-0109`
- **原始文件名**：`diff-prs-pressed.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-prs-pressed.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0109_diff-prs-pressed.png`
- **素材预览**：![UI-0109](04_difficulty/UI-0109_diff-prs-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4ad85a1222d2...`)
- **分辨率**：112x112 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255）
- **视觉描述**：112×112 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #525663，RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0110
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0110 — `diff-prs.png` [A级]

- **Asset ID**：`UI-0110`
- **原始文件名**：`diff-prs.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-prs.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0110_diff-prs.png`
- **素材预览**：![UI-0110](04_difficulty/UI-0110_diff-prs.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9e0b8248371f...`)
- **分辨率**：112x112 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255）
- **视觉描述**：112×112 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #737788，RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0109
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0111 — `diff-pst-pressed.png` [A级]

- **Asset ID**：`UI-0111`
- **原始文件名**：`diff-pst-pressed.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-pst-pressed.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0111_diff-pst-pressed.png`
- **素材预览**：![UI-0111](04_difficulty/UI-0111_diff-pst-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `eec724110774...`)
- **分辨率**：112x112 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255）
- **视觉描述**：112×112 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #515562，RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0112
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0112 — `diff-pst.png` [A级]

- **Asset ID**：`UI-0112`
- **原始文件名**：`diff-pst.png`
- **原始相对路径**：`assets/layouts/1080/diffselect/diff-pst.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0112_diff-pst.png`
- **素材预览**：![UI-0112](04_difficulty/UI-0112_diff-pst.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `23812f2477d3...`)
- **分辨率**：112x112 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255）
- **视觉描述**：112×112 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #717587，RGBA 透明通道（半透明过渡像素占比 47.8%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/konzetsu/KonzetsuSongIntroLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0111
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0113 — `difficulty_selector_0_hidden.png` [A级]

- **Asset ID**：`UI-0113`
- **原始文件名**：`difficulty_selector_0_hidden.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_0_hidden.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0113_difficulty_selector_0_hidden.png`
- **素材预览**：![UI-0113](04_difficulty/UI-0113_difficulty_selector_0_hidden.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a9ef50ff6440...`)
- **分辨率**：293x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 80.8%, alpha 0..255）
- **视觉描述**：293×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #96919D，RGBA 透明通道（半透明过渡像素占比 80.8%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0114 — `difficulty_selector_0_locked.png` [A级]

- **Asset ID**：`UI-0114`
- **原始文件名**：`difficulty_selector_0_locked.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_0_locked.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0114_difficulty_selector_0_locked.png`
- **素材预览**：![UI-0114](04_difficulty/UI-0114_difficulty_selector_0_locked.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d4574ff79581...`)
- **分辨率**：293x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.3%, alpha 0..255）
- **视觉描述**：293×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #86869B，RGBA 透明通道（半透明过渡像素占比 77.3%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`locked`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0094, UI-0095
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0115 — `difficulty_selector_1_locked.png` [A级]

- **Asset ID**：`UI-0115`
- **原始文件名**：`difficulty_selector_1_locked.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_1_locked.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0115_difficulty_selector_1_locked.png`
- **素材预览**：![UI-0115](04_difficulty/UI-0115_difficulty_selector_1_locked.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9c6d25b25ce0...`)
- **分辨率**：218x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 57.7%, alpha 0..255）
- **视觉描述**：218×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #86848B，RGBA 透明通道（半透明过渡像素占比 57.7%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`locked`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0096, UI-0097
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0116 — `difficulty_selector_2_hidden.png` [A级]

- **Asset ID**：`UI-0116`
- **原始文件名**：`difficulty_selector_2_hidden.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_2_hidden.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0116_difficulty_selector_2_hidden.png`
- **素材预览**：![UI-0116](04_difficulty/UI-0116_difficulty_selector_2_hidden.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9688ebc55ddd...`)
- **分辨率**：218x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 63.5%, alpha 0..255）
- **视觉描述**：218×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #928E9A，RGBA 透明通道（半透明过渡像素占比 63.5%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材；兼并重复路径: assets/layouts/1080/songselect/difficulty_selector_1_hidden.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0117 — `difficulty_selector_2_locked.png` [A级]

- **Asset ID**：`UI-0117`
- **原始文件名**：`difficulty_selector_2_locked.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_2_locked.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0117_difficulty_selector_2_locked.png`
- **素材预览**：![UI-0117](04_difficulty/UI-0117_difficulty_selector_2_locked.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b6a0ea21b485...`)
- **分辨率**：218x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 58.3%, alpha 0..255）
- **视觉描述**：218×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #85748D，RGBA 透明通道（半透明过渡像素占比 58.3%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`locked`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0098, UI-0099
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0118 — `difficulty_selector_3-1.png` [A级]

- **Asset ID**：`UI-0118`
- **原始文件名**：`difficulty_selector_3-1.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3-1.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0118_difficulty_selector_3-1.png`
- **素材预览**：![UI-0118](04_difficulty/UI-0118_difficulty_selector_3-1.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1e23f253eafc...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.4%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C0C3D5，RGBA 透明通道（半透明过渡像素占比 54.4%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0119, UI-0121
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0119 — `difficulty_selector_3-1_locked.png` [A级]

- **Asset ID**：`UI-0119`
- **原始文件名**：`difficulty_selector_3-1_locked.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3-1_locked.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0119_difficulty_selector_3-1_locked.png`
- **素材预览**：![UI-0119](04_difficulty/UI-0119_difficulty_selector_3-1_locked.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `fd72a4ed25b2...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.3%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #938E9A，RGBA 透明通道（半透明过渡像素占比 59.3%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`locked`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0118, UI-0121；兼并重复路径: assets/layouts/1080/songselect/difficulty_selector_3-1hidden_locked.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0120 — `difficulty_selector_3-1_locked_visible.png` [A级]

- **Asset ID**：`UI-0120`
- **原始文件名**：`difficulty_selector_3-1_locked_visible.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3-1_locked_visible.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0120_difficulty_selector_3-1_locked_visible.png`
- **素材预览**：![UI-0120](04_difficulty/UI-0120_difficulty_selector_3-1_locked_visible.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3f03db9ccabf...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.5%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7A798F，RGBA 透明通道（半透明过渡像素占比 54.5%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0121 — `difficulty_selector_3-1_selected.png` [A级]

- **Asset ID**：`UI-0121`
- **原始文件名**：`difficulty_selector_3-1_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3-1_selected.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0121_difficulty_selector_3-1_selected.png`
- **素材预览**：![UI-0121](04_difficulty/UI-0121_difficulty_selector_3-1_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `97af604ce07e...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.5%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #B7BDD3，RGBA 透明通道（半透明过渡像素占比 54.5%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`selected`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0118, UI-0119
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0122 — `difficulty_selector_3-1hidden.png` [A级]

- **Asset ID**：`UI-0122`
- **原始文件名**：`difficulty_selector_3-1hidden.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3-1hidden.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0122_difficulty_selector_3-1hidden.png`
- **素材预览**：![UI-0122](04_difficulty/UI-0122_difficulty_selector_3-1hidden.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `99c059aa1e34...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.0%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C8CAD9，RGBA 透明通道（半透明过渡像素占比 59.0%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0124
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0123 — `difficulty_selector_3-1hidden_locked_visible.png` [A级]

- **Asset ID**：`UI-0123`
- **原始文件名**：`difficulty_selector_3-1hidden_locked_visible.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3-1hidden_locked_visible.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0123_difficulty_selector_3-1hidden_locked_visible.png`
- **素材预览**：![UI-0123](04_difficulty/UI-0123_difficulty_selector_3-1hidden_locked_visible.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7f28a708b4f5...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.1%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7D7C91，RGBA 透明通道（半透明过渡像素占比 59.1%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0124 — `difficulty_selector_3-1hidden_selected.png` [A级]

- **Asset ID**：`UI-0124`
- **原始文件名**：`difficulty_selector_3-1hidden_selected.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3-1hidden_selected.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0124_difficulty_selector_3-1hidden_selected.png`
- **素材预览**：![UI-0124](04_difficulty/UI-0124_difficulty_selector_3-1hidden_selected.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a58afa008aa1...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.1%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #BDC3D7，RGBA 透明通道（半透明过渡像素占比 59.1%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`selected`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0122
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0125 — `difficulty_selector_3_locked.png` [A级]

- **Asset ID**：`UI-0125`
- **原始文件名**：`difficulty_selector_3_locked.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3_locked.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0125_difficulty_selector_3_locked.png`
- **素材预览**：![UI-0125](04_difficulty/UI-0125_difficulty_selector_3_locked.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ae8449776cd6...`)
- **分辨率**：210x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 60.7%, alpha 0..255）
- **视觉描述**：210×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #8B8692，RGBA 透明通道（半透明过渡像素占比 60.7%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`locked`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0100, UI-0101
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0126 — `difficulty_selector_3_locked_visible.png` [A级]

- **Asset ID**：`UI-0126`
- **原始文件名**：`difficulty_selector_3_locked_visible.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_3_locked_visible.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0126_difficulty_selector_3_locked_visible.png`
- **素材预览**：![UI-0126](04_difficulty/UI-0126_difficulty_selector_3_locked_visible.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6b5d4174e3d3...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.4%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #8B6C7D，RGBA 透明通道（半透明过渡像素占比 59.4%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0127 — `difficulty_selector_4_hidden.png` [A级]

- **Asset ID**：`UI-0127`
- **原始文件名**：`difficulty_selector_4_hidden.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_4_hidden.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0127_difficulty_selector_4_hidden.png`
- **素材预览**：![UI-0127](04_difficulty/UI-0127_difficulty_selector_4_hidden.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `71577542bd49...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 62.3%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #918C98，RGBA 透明通道（半透明过渡像素占比 62.3%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0128 — `difficulty_selector_4_locked.png` [A级]

- **Asset ID**：`UI-0128`
- **原始文件名**：`difficulty_selector_4_locked.png`
- **原始相对路径**：`assets/layouts/1080/songselect/difficulty_selector_4_locked.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0128_difficulty_selector_4_locked.png`
- **素材预览**：![UI-0128](04_difficulty/UI-0128_difficulty_selector_4_locked.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3084b2d2c2ad...`)
- **分辨率**：209x124 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 57.0%, alpha 0..255）
- **视觉描述**：209×124 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #857D91，RGBA 透明通道（半透明过渡像素占比 57.0%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`locked`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0102, UI-0103
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0129 — `max-recall-byd.png` [A级]

- **Asset ID**：`UI-0129`
- **原始文件名**：`max-recall-byd.png`
- **原始相对路径**：`assets/layouts/1080/results/max-recall-byd.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0129_max-recall-byd.png`
- **素材预览**：![UI-0129](04_difficulty/UI-0129_max-recall-byd.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f751ac4c2f08...`)
- **分辨率**：391x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 69.6%, alpha 0..255）
- **视觉描述**：391×110 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #C8A3AD，RGBA 透明通道（半透明过渡像素占比 69.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`byd`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0130 — `max-recall-etr.png` [A级]

- **Asset ID**：`UI-0130`
- **原始文件名**：`max-recall-etr.png`
- **原始相对路径**：`assets/layouts/1080/results/max-recall-etr.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0130_max-recall-etr.png`
- **素材预览**：![UI-0130](04_difficulty/UI-0130_max-recall-etr.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9a0c9f4786f6...`)
- **分辨率**：391x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 73.3%, alpha 0..254）
- **视觉描述**：391×110 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C0B7C5，RGBA 透明通道（半透明过渡像素占比 73.3%, alpha 0..254））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0131 — `max-recall-ftr.png` [A级]

- **Asset ID**：`UI-0131`
- **原始文件名**：`max-recall-ftr.png`
- **原始相对路径**：`assets/layouts/1080/results/max-recall-ftr.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0131_max-recall-ftr.png`
- **素材预览**：![UI-0131](04_difficulty/UI-0131_max-recall-ftr.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `54b5ea2a386e...`)
- **分辨率**：391x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 69.6%, alpha 0..255）
- **视觉描述**：391×110 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #BEA8B8，RGBA 透明通道（半透明过渡像素占比 69.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0132 — `max-recall-ins.png` [A级]

- **Asset ID**：`UI-0132`
- **原始文件名**：`max-recall-ins.png`
- **原始相对路径**：`assets/layouts/1080/results/max-recall-ins.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0132_max-recall-ins.png`
- **素材预览**：![UI-0132](04_difficulty/UI-0132_max-recall-ins.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d6f0af0874b9...`)
- **分辨率**：391x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 66.6%, alpha 0..254）
- **视觉描述**：391×110 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #AAA9BB，RGBA 透明通道（半透明过渡像素占比 66.6%, alpha 0..254））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0133 — `max-recall-prs.png` [A级]

- **Asset ID**：`UI-0133`
- **原始文件名**：`max-recall-prs.png`
- **原始相对路径**：`assets/layouts/1080/results/max-recall-prs.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0133_max-recall-prs.png`
- **素材预览**：![UI-0133](04_difficulty/UI-0133_max-recall-prs.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `00030eb560ad...`)
- **分辨率**：391x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 69.6%, alpha 0..255）
- **视觉描述**：391×110 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C2C5B5，RGBA 透明通道（半透明过渡像素占比 69.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0134 — `max-recall-pst.png` [A级]

- **Asset ID**：`UI-0134`
- **原始文件名**：`max-recall-pst.png`
- **原始相对路径**：`assets/layouts/1080/results/max-recall-pst.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0134_max-recall-pst.png`
- **素材预览**：![UI-0134](04_difficulty/UI-0134_max-recall-pst.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7c8047b1714c...`)
- **分辨率**：391x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 69.6%, alpha 0..255）
- **视觉描述**：391×110 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #ACBCC8，RGBA 透明通道（半透明过渡像素占比 69.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0135 — `color-diff-byd.png` [B级]

- **Asset ID**：`UI-0135`
- **原始文件名**：`color-diff-byd.png`
- **原始相对路径**：`assets/layouts/finale/overview/song_intro/color-diff-byd.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0135_color-diff-byd.png`
- **素材预览**：![UI-0135](04_difficulty/UI-0135_color-diff-byd.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `bde41eafd629...`)
- **分辨率**：80x80 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 61.6%, alpha 0..255）
- **视觉描述**：80×80 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #AF8591，RGBA 透明通道（半透明过渡像素占比 61.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`byd`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0136 — `color-diff-etr.png` [B级]

- **Asset ID**：`UI-0136`
- **原始文件名**：`color-diff-etr.png`
- **原始相对路径**：`assets/layouts/finale/overview/song_intro/color-diff-etr.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0136_color-diff-etr.png`
- **素材预览**：![UI-0136](04_difficulty/UI-0136_color-diff-etr.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `870f9bb67b24...`)
- **分辨率**：80x80 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 75.7%, alpha 0..255）
- **视觉描述**：80×80 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #A991B2，RGBA 透明通道（半透明过渡像素占比 75.7%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0137 — `color-diff-ftr.png` [B级]

- **Asset ID**：`UI-0137`
- **原始文件名**：`color-diff-ftr.png`
- **原始相对路径**：`assets/layouts/finale/overview/song_intro/color-diff-ftr.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0137_color-diff-ftr.png`
- **素材预览**：![UI-0137](04_difficulty/UI-0137_color-diff-ftr.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e7f8351b5073...`)
- **分辨率**：80x80 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 75.6%, alpha 0..255）
- **视觉描述**：80×80 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #B08AA0，RGBA 透明通道（半透明过渡像素占比 75.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0138 — `color-diff-prs.png` [B级]

- **Asset ID**：`UI-0138`
- **原始文件名**：`color-diff-prs.png`
- **原始相对路径**：`assets/layouts/finale/overview/song_intro/color-diff-prs.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0138_color-diff-prs.png`
- **素材预览**：![UI-0138](04_difficulty/UI-0138_color-diff-prs.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d697b6284cf9...`)
- **分辨率**：80x80 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 61.6%, alpha 0..255）
- **视觉描述**：80×80 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #ABBCA1，RGBA 透明通道（半透明过渡像素占比 61.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0139 — `color-diff-pst.png` [B级]

- **Asset ID**：`UI-0139`
- **原始文件名**：`color-diff-pst.png`
- **原始相对路径**：`assets/layouts/finale/overview/song_intro/color-diff-pst.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0139_color-diff-pst.png`
- **素材预览**：![UI-0139](04_difficulty/UI-0139_color-diff-pst.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `01cb72ccf29d...`)
- **分辨率**：80x80 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 75.7%, alpha 0..255）
- **视觉描述**：80×80 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #94B3C1，RGBA 透明通道（半透明过渡像素占比 75.7%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0140 — `diff-backing-shadowblock.png` [B级]

- **Asset ID**：`UI-0140`
- **原始文件名**：`diff-backing-shadowblock.png`
- **原始相对路径**：`assets/layouts/finale/overview/diff_bar/diff-backing-shadowblock.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0140_diff-backing-shadowblock.png`
- **素材预览**：![UI-0140](04_difficulty/UI-0140_diff-backing-shadowblock.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7d3ad39f35dd...`)
- **分辨率**：287x97 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 40.6%, alpha 0..255）
- **视觉描述**：287×97 PNG 横向长条/面板，深色/暗调元素（前景色均值 #141419，RGBA 透明通道（半透明过渡像素占比 40.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 3 个 CSB 布局引用，示例: assets/layouts/finale/FinaleOverviewLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0141 — `diff-backing-slideout.png` [B级]

- **Asset ID**：`UI-0141`
- **原始文件名**：`diff-backing-slideout.png`
- **原始相对路径**：`assets/layouts/finale/overview/diff_bar/diff-backing-slideout.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0141_diff-backing-slideout.png`
- **素材预览**：![UI-0141](04_difficulty/UI-0141_diff-backing-slideout.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `08e24937c98d...`)
- **分辨率**：341x49 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 94.0%, alpha 0..160）
- **视觉描述**：341×49 PNG 横向长条/面板，深色/暗调元素（前景色均值 #050508，RGBA 透明通道（半透明过渡像素占比 94.0%, alpha 0..160））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 3 个 CSB 布局引用，示例: assets/layouts/finale/FinaleOverviewLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0142 — `diff-backing.png` [B级]

- **Asset ID**：`UI-0142`
- **原始文件名**：`diff-backing.png`
- **原始相对路径**：`assets/layouts/finale/overview/diff_bar/diff-backing.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0142_diff-backing.png`
- **素材预览**：![UI-0142](04_difficulty/UI-0142_diff-backing.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `140c339e71bd...`)
- **分辨率**：149x52 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 18.1%, alpha 0..255）
- **视觉描述**：149×52 PNG 横向长条/面板，深色/暗调元素（前景色均值 #333747，RGBA 透明通道（半透明过渡像素占比 18.1%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 3 个 CSB 布局引用，示例: assets/layouts/finale/FinaleOverviewLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0143 — `difficulty-Past.png` [B级]

- **Asset ID**：`UI-0143`
- **原始文件名**：`difficulty-Past.png`
- **原始相对路径**：`assets/layouts/multiplayer/difficulty-Past.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0143_difficulty-Past.png`
- **素材预览**：![UI-0143](04_difficulty/UI-0143_difficulty-Past.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `bc4575ce6293...`)
- **分辨率**：121x100 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 15.2%, alpha 0..255）
- **视觉描述**：121×100 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #639FAD，RGBA 透明通道（半透明过渡像素占比 15.2%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerReadyUpLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/difficulty-Past.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0144 — `ingame-diff-pst.png` [B级]

- **Asset ID**：`UI-0144`
- **原始文件名**：`ingame-diff-pst.png`
- **原始相对路径**：`assets/layouts/multiplayer/ingame-diff-pst.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0144_ingame-diff-pst.png`
- **素材预览**：![UI-0144](04_difficulty/UI-0144_ingame-diff-pst.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `682bab83192e...`)
- **分辨率**：53x22 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 11.8%, alpha 0..255）
- **视觉描述**：53×22 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5A95A4，RGBA 透明通道（半透明过渡像素占比 11.8%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerInGameLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/ingame-diff-pst.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0145 — `tag-difficulty-beyond.png` [B级]

- **Asset ID**：`UI-0145`
- **原始文件名**：`tag-difficulty-beyond.png`
- **原始相对路径**：`assets/layouts/multiplayer/tag-difficulty-beyond.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0145_tag-difficulty-beyond.png`
- **素材预览**：![UI-0145](04_difficulty/UI-0145_tag-difficulty-beyond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1c146042b86c...`)
- **分辨率**：73x23 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 80.6%, alpha 0..255）
- **视觉描述**：73×23 PNG 横向长条/面板，深色/暗调元素（前景色均值 #7E3142，RGBA 透明通道（半透明过渡像素占比 80.6%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/tag-difficulty-beyond.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0146 — `tag-difficulty-future.png` [B级]

- **Asset ID**：`UI-0146`
- **原始文件名**：`tag-difficulty-future.png`
- **原始相对路径**：`assets/layouts/multiplayer/tag-difficulty-future.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0146_tag-difficulty-future.png`
- **素材预览**：![UI-0146](04_difficulty/UI-0146_tag-difficulty-future.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c39158316f69...`)
- **分辨率**：73x22 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 83.2%, alpha 0..255）
- **视觉描述**：73×22 PNG 横向长条/面板，深色/暗调元素（前景色均值 #65385C，RGBA 透明通道（半透明过渡像素占比 83.2%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 4 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/tag-difficulty-future.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0147 — `tag-difficulty-past.png` [B级]

- **Asset ID**：`UI-0147`
- **原始文件名**：`tag-difficulty-past.png`
- **原始相对路径**：`assets/layouts/multiplayer/tag-difficulty-past.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0147_tag-difficulty-past.png`
- **素材预览**：![UI-0147](04_difficulty/UI-0147_tag-difficulty-past.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `425a1d19db2d...`)
- **分辨率**：73x22 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 83.9%, alpha 0..255）
- **视觉描述**：73×22 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #476E76，RGBA 透明通道（半透明过渡像素占比 83.9%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/tag-difficulty-past.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0148 — `tag-difficulty-present.png` [B级]

- **Asset ID**：`UI-0148`
- **原始文件名**：`tag-difficulty-present.png`
- **原始相对路径**：`assets/layouts/multiplayer/tag-difficulty-present.png`
- **ZIP 中的相对路径**：`04_difficulty/UI-0148_tag-difficulty-present.png`
- **素材预览**：![UI-0148](04_difficulty/UI-0148_tag-difficulty-present.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `fa65ced0c831...`)
- **分辨率**：73x22 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 83.4%, alpha 0..255）
- **视觉描述**：73×22 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #576F47，RGBA 透明通道（半透明过渡像素占比 83.4%, alpha 0..255））。
- **原游戏用途**：Difficulty Selector 难度选择面板 (PST/PRS/FTR/BYD/ETR)（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Pick & Ban / Song Preview / Match Prep 难度徽章与等级条
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/tag-difficulty-present.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `05_player_information/` — 选手信息、潜力值与搭档框 (Player Info)

### UI-0149 — `char_diamond.png` [S级]

- **Asset ID**：`UI-0149`
- **原始文件名**：`char_diamond.png`
- **原始相对路径**：`assets/layouts/multiplayer/char_diamond.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0149_char_diamond.png`
- **素材预览**：![UI-0149](05_player_information/UI-0149_char_diamond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6f56a92cd48a...`)
- **分辨率**：129x129 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 40.2%, alpha 0..255）
- **视觉描述**：129×129 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #ADA3B5，RGBA 透明通道（半透明过渡像素占比 40.2%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 3 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/char_diamond.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0150 — `personalcard-basic.png` [S级]

- **Asset ID**：`UI-0150`
- **原始文件名**：`personalcard-basic.png`
- **原始相对路径**：`assets/layouts/multiplayer/personalcard-basic.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0150_personalcard-basic.png`
- **素材预览**：![UI-0150](05_player_information/UI-0150_personalcard-basic.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `636b1cc3bcb1...`)
- **分辨率**：601x105 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 2.1%, alpha 0..255）
- **视觉描述**：601×105 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #67566E，RGBA 透明通道（半透明过渡像素占比 2.1%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/personalcard.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0151 — `rating_0.png` [S级]

- **Asset ID**：`UI-0151`
- **原始文件名**：`rating_0.png`
- **原始相对路径**：`assets/img/rating_0.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0151_rating_0.png`
- **素材预览**：![UI-0151](05_player_information/UI-0151_rating_0.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `01e99b65051c...`)
- **分辨率**：119x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..255）
- **视觉描述**：119×119 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #374454，RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0152 — `rating_1.png` [S级]

- **Asset ID**：`UI-0152`
- **原始文件名**：`rating_1.png`
- **原始相对路径**：`assets/img/rating_1.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0152_rating_1.png`
- **素材预览**：![UI-0152](05_player_information/UI-0152_rating_1.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f4df0a9529d6...`)
- **分辨率**：119x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..255）
- **视觉描述**：119×119 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #334130，RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0153 — `rating_2.png` [S级]

- **Asset ID**：`UI-0153`
- **原始文件名**：`rating_2.png`
- **原始相对路径**：`assets/img/rating_2.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0153_rating_2.png`
- **素材预览**：![UI-0153](05_player_information/UI-0153_rating_2.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `06ee8f587151...`)
- **分辨率**：119x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..255）
- **视觉描述**：119×119 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #4B3454，RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0154 — `rating_3.png` [S级]

- **Asset ID**：`UI-0154`
- **原始文件名**：`rating_3.png`
- **原始相对路径**：`assets/img/rating_3.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0154_rating_3.png`
- **素材预览**：![UI-0154](05_player_information/UI-0154_rating_3.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `52104edcf27a...`)
- **分辨率**：119x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 65.5%, alpha 0..255）
- **视觉描述**：119×119 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #5B3164，RGBA 透明通道（半透明过渡像素占比 65.5%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0155 — `rating_4.png` [S级]

- **Asset ID**：`UI-0155`
- **原始文件名**：`rating_4.png`
- **原始相对路径**：`assets/img/rating_4.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0155_rating_4.png`
- **素材预览**：![UI-0155](05_player_information/UI-0155_rating_4.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5257e84d0a63...`)
- **分辨率**：119x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 65.5%, alpha 0..255）
- **视觉描述**：119×119 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #6E2A42，RGBA 透明通道（半透明过渡像素占比 65.5%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0156 — `rating_5.png` [S级]

- **Asset ID**：`UI-0156`
- **原始文件名**：`rating_5.png`
- **原始相对路径**：`assets/img/rating_5.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0156_rating_5.png`
- **素材预览**：![UI-0156](05_player_information/UI-0156_rating_5.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9b96fee07406...`)
- **分辨率**：119x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 64.5%, alpha 0..255）
- **视觉描述**：119×119 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #692A51，RGBA 透明通道（半透明过渡像素占比 64.5%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0157 — `rating_6.png` [S级]

- **Asset ID**：`UI-0157`
- **原始文件名**：`rating_6.png`
- **原始相对路径**：`assets/img/rating_6.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0157_rating_6.png`
- **素材预览**：![UI-0157](05_player_information/UI-0157_rating_6.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `59173df83711...`)
- **分辨率**：119x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 60.4%, alpha 0..255）
- **视觉描述**：119×119 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #682A55，RGBA 透明通道（半透明过渡像素占比 60.4%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0158 — `rating_7.png` [S级]

- **Asset ID**：`UI-0158`
- **原始文件名**：`rating_7.png`
- **原始相对路径**：`assets/img/rating_7.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0158_rating_7.png`
- **素材预览**：![UI-0158](05_player_information/UI-0158_rating_7.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3b86f4c6b1e7...`)
- **分辨率**：79x79 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 56.0%, alpha 0..255）
- **视觉描述**：79×79 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #A75F80，RGBA 透明通道（半透明过渡像素占比 56.0%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0159 — `rating_lowiro.png` [S级]

- **Asset ID**：`UI-0159`
- **原始文件名**：`rating_lowiro.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/rating_lowiro.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0159_rating_lowiro.png`
- **素材预览**：![UI-0159](05_player_information/UI-0159_rating_lowiro.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `bad56d283f56...`)
- **分辨率**：119x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..255）
- **视觉描述**：119×119 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #69696B，RGBA 透明通道（半透明过渡像素占比 50.9%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0160 — `roomplayer-basic.png` [S级]

- **Asset ID**：`UI-0160`
- **原始文件名**：`roomplayer-basic.png`
- **原始相对路径**：`assets/layouts/multiplayer/roomplayer-basic.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0160_roomplayer-basic.png`
- **素材预览**：![UI-0160](05_player_information/UI-0160_roomplayer-basic.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e95702b899c7...`)
- **分辨率**：708x111 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 39.7%, alpha 0..255）
- **视觉描述**：708×111 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #75617C，RGBA 透明通道（半透明过渡像素占比 39.7%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/roomplayer-basic.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0161 — `fragstack-double.png` [A级]

- **Asset ID**：`UI-0161`
- **原始文件名**：`fragstack-double.png`
- **原始相对路径**：`assets/layouts/1080/topbar/fragstack-double.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0161_fragstack-double.png`
- **素材预览**：![UI-0161](05_player_information/UI-0161_fragstack-double.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `debde9d46171...`)
- **分辨率**：147x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 75.1%, alpha 0..255）
- **视觉描述**：147×44 PNG 横向长条/面板，深色/暗调元素（前景色均值 #0F5E7B，RGBA 透明通道（半透明过渡像素占比 75.1%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0162 — `fragstack-doubleplus.png` [A级]

- **Asset ID**：`UI-0162`
- **原始文件名**：`fragstack-doubleplus.png`
- **原始相对路径**：`assets/layouts/1080/topbar/fragstack-doubleplus.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0162_fragstack-doubleplus.png`
- **素材预览**：![UI-0162](05_player_information/UI-0162_fragstack-doubleplus.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c2a1ff3fbdd9...`)
- **分辨率**：147x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 75.1%, alpha 0..255）
- **视觉描述**：147×44 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B25988，RGBA 透明通道（半透明过渡像素占比 75.1%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0163 — `fragstack-single.png` [A级]

- **Asset ID**：`UI-0163`
- **原始文件名**：`fragstack-single.png`
- **原始相对路径**：`assets/layouts/1080/topbar/fragstack-single.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0163_fragstack-single.png`
- **素材预览**：![UI-0163](05_player_information/UI-0163_fragstack-single.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f7c650f92abe...`)
- **分辨率**：147x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.6%, alpha 0..255）
- **视觉描述**：147×44 PNG 横向长条/面板，深色/暗调元素（前景色均值 #0A5A78，RGBA 透明通道（半透明过渡像素占比 77.6%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0164 — `fragstack-singleplus.png` [A级]

- **Asset ID**：`UI-0164`
- **原始文件名**：`fragstack-singleplus.png`
- **原始相对路径**：`assets/layouts/1080/topbar/fragstack-singleplus.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0164_fragstack-singleplus.png`
- **素材预览**：![UI-0164](05_player_information/UI-0164_fragstack-singleplus.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `53a8fec1be8e...`)
- **分辨率**：147x44 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.6%, alpha 0..255）
- **视觉描述**：147×44 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B05685，RGBA 透明通道（半透明过渡像素占比 77.6%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0165 — `Friend-Bar.png` [A级]

- **Asset ID**：`UI-0165`
- **原始文件名**：`Friend-Bar.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/Friend-Bar.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0165_Friend-Bar.png`
- **素材预览**：![UI-0165](05_player_information/UI-0165_Friend-Bar.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c435347ce165...`)
- **分辨率**：3840x96 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 195..195）
- **视觉描述**：3840×96 PNG 横向长条/面板，深色/暗调元素（前景色均值 #3A3341，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 195..195））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/FriendUserCell.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0166 — `Mutual-Tag.png` [A级]

- **Asset ID**：`UI-0166`
- **原始文件名**：`Mutual-Tag.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/Mutual-Tag.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0166_Mutual-Tag.png`
- **素材预览**：![UI-0166](05_player_information/UI-0166_Mutual-Tag.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6925e93b4c3a...`)
- **分辨率**：78x78 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 34.4%, alpha 0..255）
- **视觉描述**：78×78 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #453E4B，RGBA 透明通道（半透明过渡像素占比 34.4%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/FriendUserCell.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/1080/mutual.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0167 — `namecard-private.png` [A级]

- **Asset ID**：`UI-0167`
- **原始文件名**：`namecard-private.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/namecard-private.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0167_namecard-private.png`
- **素材预览**：![UI-0167](05_player_information/UI-0167_namecard-private.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1c93d954c64e...`)
- **分辨率**：748x185 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 94.1%, alpha 0..143）
- **视觉描述**：748×185 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6B5E77，RGBA 透明通道（半透明过渡像素占比 94.1%, alpha 0..143））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/FriendUserCell.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0168 — `namecard-profile-pressed.png` [A级]

- **Asset ID**：`UI-0168`
- **原始文件名**：`namecard-profile-pressed.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/namecard-profile-pressed.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0168_namecard-profile-pressed.png`
- **素材预览**：![UI-0168](05_player_information/UI-0168_namecard-profile-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `18a06b850ac6...`)
- **分辨率**：748x185 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 94.1%, alpha 0..176）
- **视觉描述**：748×185 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #766585，RGBA 透明通道（半透明过渡像素占比 94.1%, alpha 0..176））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`pressed`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：UI-0169
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0169 — `namecard-profile.png` [A级]

- **Asset ID**：`UI-0169`
- **原始文件名**：`namecard-profile.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/namecard-profile.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0169_namecard-profile.png`
- **素材预览**：![UI-0169](05_player_information/UI-0169_namecard-profile.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3b6449f083ae...`)
- **分辨率**：748x185 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 94.1%, alpha 0..176）
- **视觉描述**：748×185 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6D6079，RGBA 透明通道（半透明过渡像素占比 94.1%, alpha 0..176））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：UI-0168
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0170 — `status_bg.png` [A级]

- **Asset ID**：`UI-0170`
- **原始文件名**：`status_bg.png`
- **原始相对路径**：`assets/layouts/topbar/status_bg.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0170_status_bg.png`
- **素材预览**：![UI-0170](05_player_information/UI-0170_status_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e15b19709cb3...`)
- **分辨率**：232x28 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 97.0%, alpha 1..255）
- **视觉描述**：232×28 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #BDBDBD，RGBA 透明通道（半透明过渡像素占比 97.0%, alpha 1..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/topbar/TopBar.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0171 — `top-bar-stamina-pip.png` [A级]

- **Asset ID**：`UI-0171`
- **原始文件名**：`top-bar-stamina-pip.png`
- **原始相对路径**：`assets/layouts/topbar/top-bar-stamina-pip.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0171_top-bar-stamina-pip.png`
- **素材预览**：![UI-0171](05_player_information/UI-0171_top-bar-stamina-pip.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ce81730dbbf6...`)
- **分辨率**：115x59 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 7.4%, alpha 0..255）
- **视觉描述**：115×59 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #C83684，RGBA 透明通道（半透明过渡像素占比 7.4%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/world/StaminaBarCondensed.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0172 — `top-bar-stamina.png` [A级]

- **Asset ID**：`UI-0172`
- **原始文件名**：`top-bar-stamina.png`
- **原始相对路径**：`assets/layouts/topbar/top-bar-stamina.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0172_top-bar-stamina.png`
- **素材预览**：![UI-0172](05_player_information/UI-0172_top-bar-stamina.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a5d5dab30ca7...`)
- **分辨率**：517x70 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.0%, alpha 0..255）
- **视觉描述**：517×70 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D7D3D8，RGBA 透明通道（半透明过渡像素占比 3.0%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/world/StaminaBarCondensed.csb）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0173 — `usercell_shape.png` [A级]

- **Asset ID**：`UI-0173`
- **原始文件名**：`usercell_shape.png`
- **原始相对路径**：`assets/img/ranking/usercell_shape.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0173_usercell_shape.png`
- **素材预览**：![UI-0173](05_player_information/UI-0173_usercell_shape.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ce7a0b6e0131...`)
- **分辨率**：125x125 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 13.3%, alpha 0..253）
- **视觉描述**：125×125 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #690C2F，RGBA 透明通道（半透明过渡像素占比 13.3%, alpha 0..253））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0174 — `usercell_shape_bg.png` [A级]

- **Asset ID**：`UI-0174`
- **原始文件名**：`usercell_shape_bg.png`
- **原始相对路径**：`assets/img/ranking/usercell_shape_bg.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0174_usercell_shape_bg.png`
- **素材预览**：![UI-0174](05_player_information/UI-0174_usercell_shape_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9b032a62b66b...`)
- **分辨率**：390x292 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 40.8%, alpha 0..255）
- **视觉描述**：390×292 PNG 矩形界面部件，深色/暗调元素（前景色均值 #882655，RGBA 透明通道（半透明过渡像素占比 40.8%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0175 — `usercell_shape_leaderboard.png` [A级]

- **Asset ID**：`UI-0175`
- **原始文件名**：`usercell_shape_leaderboard.png`
- **原始相对路径**：`assets/img/ranking/usercell_shape_leaderboard.png`
- **ZIP 中的相对路径**：`05_player_information/UI-0175_usercell_shape_leaderboard.png`
- **素材预览**：![UI-0175](05_player_information/UI-0175_usercell_shape_leaderboard.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `29089e148b38...`)
- **分辨率**：111x79 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 37.6%, alpha 0..255）
- **视觉描述**：111×79 PNG 横向长条/面板，深色/暗调元素（前景色均值 #941E56，RGBA 透明通道（半透明过渡像素占比 37.6%, alpha 0..255））。
- **原游戏用途**：Player Info / Multiplayer Room 选手名片与潜力值栏（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Player Introduction / Match Introduction / Live Scoreboard 选手铭牌与 PTT 徽章
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `06_gameplay_hud/` — 游玩 HUD 与轨道元素 (Gameplay HUD)

### UI-0176 — `arc_left.png` [A级]

- **Asset ID**：`UI-0176`
- **原始文件名**：`arc_left.png`
- **原始相对路径**：`extracted:ingame.plist/arc_left.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0176_arc_left.png`
- **素材预览**：![UI-0176](06_gameplay_hud/UI-0176_arc_left.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c0553f00ed04...`)
- **分辨率**：256x1 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 2.1%, alpha 243..255）
- **视觉描述**：从 assets/img/ingame.plist + ingame.png 精灵图集提取并修正旋转/偏移后的 256×1 PNG 轨道精灵。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（从 ingame.plist + ingame.png 图集坐标解析还原）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0177 — `arc_right.png` [A级]

- **Asset ID**：`UI-0177`
- **原始文件名**：`arc_right.png`
- **原始相对路径**：`extracted:ingame.plist/arc_right.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0177_arc_right.png`
- **素材预览**：![UI-0177](06_gameplay_hud/UI-0177_arc_right.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a7bb8a9ff289...`)
- **分辨率**：256x1 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 2.1%, alpha 243..255）
- **视觉描述**：从 assets/img/ingame.plist + ingame.png 精灵图集提取并修正旋转/偏移后的 256×1 PNG 轨道精灵。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（从 ingame.plist + ingame.png 图集坐标解析还原）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0178 — `hold.png` [A级]

- **Asset ID**：`UI-0178`
- **原始文件名**：`hold.png`
- **原始相对路径**：`extracted:ingame.plist/hold.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0178_hold.png`
- **素材预览**：![UI-0178](06_gameplay_hud/UI-0178_hold.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5bda2ea5065d...`)
- **分辨率**：256x1 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：从 assets/img/ingame.plist + ingame.png 精灵图集提取并修正旋转/偏移后的 256×1 PNG 轨道精灵。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（从 ingame.plist + ingame.png 图集坐标解析还原）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0179 — `notecount-bottom.png` [A级]

- **Asset ID**：`UI-0179`
- **原始文件名**：`notecount-bottom.png`
- **原始相对路径**：`assets/layouts/1080/ingame/notecount-bottom.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0179_notecount-bottom.png`
- **素材预览**：![UI-0179](06_gameplay_hud/UI-0179_notecount-bottom.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `74b4489ba9c8...`)
- **分辨率**：202x84 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 75.7%, alpha 0..255）
- **视觉描述**：202×84 PNG 横向长条/面板，深色/暗调元素（前景色均值 #514A64，RGBA 透明通道（半透明过渡像素占比 75.7%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/IngameUIRight.csb）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0180 — `notecount-top.png` [A级]

- **Asset ID**：`UI-0180`
- **原始文件名**：`notecount-top.png`
- **原始相对路径**：`assets/layouts/1080/ingame/notecount-top.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0180_notecount-top.png`
- **素材预览**：![UI-0180](06_gameplay_hud/UI-0180_notecount-top.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4a416a20de9b...`)
- **分辨率**：271x84 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 82.0%, alpha 0..255）
- **视觉描述**：271×84 PNG 横向长条/面板，深色/暗调元素（前景色均值 #534A65，RGBA 透明通道（半透明过渡像素占比 82.0%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/IngameUIRight.csb）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0181 — `pause_backing.png` [A级]

- **Asset ID**：`UI-0181`
- **原始文件名**：`pause_backing.png`
- **原始相对路径**：`assets/layouts/1080/pause/pause_backing.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0181_pause_backing.png`
- **素材预览**：![UI-0181](06_gameplay_hud/UI-0181_pause_backing.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `dae9447da52b...`)
- **分辨率**：1920x660 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 69.7%, alpha 0..195）
- **视觉描述**：1920×660 PNG 横向长条/面板，深色/暗调元素（前景色均值 #241929，RGBA 透明通道（半透明过渡像素占比 69.7%, alpha 0..195））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0182 — `pause_backing_multiplayer.png` [A级]

- **Asset ID**：`UI-0182`
- **原始文件名**：`pause_backing_multiplayer.png`
- **原始相对路径**：`assets/layouts/1080/pause/pause_backing_multiplayer.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0182_pause_backing_multiplayer.png`
- **素材预览**：![UI-0182](06_gameplay_hud/UI-0182_pause_backing_multiplayer.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `43ed04386747...`)
- **分辨率**：1920x660 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 8..201）
- **视觉描述**：1920×660 PNG 横向长条/面板，深色/暗调元素（前景色均值 #241829，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 8..201））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/PauseOverlay.csb）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0183 — `resume_button.png` [A级]

- **Asset ID**：`UI-0183`
- **原始文件名**：`resume_button.png`
- **原始相对路径**：`assets/layouts/1080/pause/resume_button.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0183_resume_button.png`
- **素材预览**：![UI-0183](06_gameplay_hud/UI-0183_resume_button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `46f784846410...`)
- **分辨率**：402x85 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 13.4%, alpha 0..255）
- **视觉描述**：402×85 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6E667B，RGBA 透明通道（半透明过渡像素占比 13.4%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/PauseOverlay.csb）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0184, UI-0185
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0184 — `resume_button_disabled.png` [A级]

- **Asset ID**：`UI-0184`
- **原始文件名**：`resume_button_disabled.png`
- **原始相对路径**：`assets/layouts/1080/pause/resume_button_disabled.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0184_resume_button_disabled.png`
- **素材预览**：![UI-0184](06_gameplay_hud/UI-0184_resume_button_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2e2770dfe7fe...`)
- **分辨率**：402x85 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 6.0%, alpha 0..255）
- **视觉描述**：402×85 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #646168，RGBA 透明通道（半透明过渡像素占比 6.0%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/PauseOverlay.csb）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0183, UI-0185
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0185 — `resume_button_pressed.png` [A级]

- **Asset ID**：`UI-0185`
- **原始文件名**：`resume_button_pressed.png`
- **原始相对路径**：`assets/layouts/1080/pause/resume_button_pressed.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0185_resume_button_pressed.png`
- **素材预览**：![UI-0185](06_gameplay_hud/UI-0185_resume_button_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `065334be3ca1...`)
- **分辨率**：402x85 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 13.4%, alpha 0..255）
- **视觉描述**：402×85 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #655874，RGBA 透明通道（半透明过渡像素占比 13.4%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/PauseOverlay.csb）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0183, UI-0184
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0186 — `uileft.png` [A级]

- **Asset ID**：`UI-0186`
- **原始文件名**：`uileft.png`
- **原始相对路径**：`assets/layouts/1080/ingame/uileft.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0186_uileft.png`
- **素材预览**：![UI-0186](06_gameplay_hud/UI-0186_uileft.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `16fb3103ffd2...`)
- **分辨率**：356x140 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 12.4%, alpha 0..255）
- **视觉描述**：356×140 PNG 横向长条/面板，深色/暗调元素（前景色均值 #453E5A，RGBA 透明通道（半透明过渡像素占比 12.4%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/IngameUILeft.csb）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0187
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0187 — `uileft_pressed.png` [A级]

- **Asset ID**：`UI-0187`
- **原始文件名**：`uileft_pressed.png`
- **原始相对路径**：`assets/layouts/1080/ingame/uileft_pressed.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0187_uileft_pressed.png`
- **素材预览**：![UI-0187](06_gameplay_hud/UI-0187_uileft_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c8a2c8b35e00...`)
- **分辨率**：356x140 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 12.4%, alpha 0..255）
- **视觉描述**：356×140 PNG 横向长条/面板，深色/暗调元素（前景色均值 #3E3753，RGBA 透明通道（半透明过渡像素占比 12.4%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/IngameUILeft.csb）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0186
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0188 — `white.png` [A级]

- **Asset ID**：`UI-0188`
- **原始文件名**：`white.png`
- **原始相对路径**：`extracted:ingame.plist/white.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0188_white.png`
- **素材预览**：![UI-0188](06_gameplay_hud/UI-0188_white.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d5a51b6aed15...`)
- **分辨率**：1x1 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：从 assets/img/ingame.plist + ingame.png 精灵图集提取并修正旋转/偏移后的 1×1 PNG 轨道精灵。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（从 ingame.plist + ingame.png 图集坐标解析还原）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0189 — `arc_body.png` [B级]

- **Asset ID**：`UI-0189`
- **原始文件名**：`arc_body.png`
- **原始相对路径**：`assets/img/arc_body.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0189_arc_body.png`
- **素材预览**：![UI-0189](06_gameplay_hud/UI-0189_arc_body.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `572d4bf06506...`)
- **分辨率**：247x340 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 2.9%, alpha 223..255）
- **视觉描述**：247×340 PNG 矩形界面部件，中等明度彩色元素（前景色均值 #B1A9D1，RGBA 透明通道（半透明过渡像素占比 2.9%, alpha 223..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0190 — `arc_body_hi.png` [B级]

- **Asset ID**：`UI-0190`
- **原始文件名**：`arc_body_hi.png`
- **原始相对路径**：`assets/img/arc_body_hi.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0190_arc_body_hi.png`
- **素材预览**：![UI-0190](06_gameplay_hud/UI-0190_arc_body_hi.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `caffd714d30a...`)
- **分辨率**：247x340 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 2.9%, alpha 231..255）
- **视觉描述**：247×340 PNG 矩形界面部件，浅色/高亮元素（前景色均值 #CEC7EA，RGBA 透明通道（半透明过渡像素占比 2.9%, alpha 231..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0191 — `arc_cap.png` [B级]

- **Asset ID**：`UI-0191`
- **原始文件名**：`arc_cap.png`
- **原始相对路径**：`assets/img/1080/arc_cap.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0191_arc_cap.png`
- **素材预览**：![UI-0191](06_gameplay_hud/UI-0191_arc_cap.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c84a00fba56b...`)
- **分辨率**：84x84 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 46.6%, alpha 0..255）
- **视觉描述**：84×84 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #7F3E82，RGBA 透明通道（半透明过渡像素占比 46.6%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0192 — `hit_far.png` [B级]

- **Asset ID**：`UI-0192`
- **原始文件名**：`hit_far.png`
- **原始相对路径**：`assets/img/hit_far.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0192_hit_far.png`
- **素材预览**：![UI-0192](06_gameplay_hud/UI-0192_hit_far.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c1adc5004d74...`)
- **分辨率**：114x108 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 15.4%, alpha 0..255）
- **视觉描述**：114×108 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FED733，RGBA 透明通道（半透明过渡像素占比 15.4%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0193 — `hit_lost.png` [B级]

- **Asset ID**：`UI-0193`
- **原始文件名**：`hit_lost.png`
- **原始相对路径**：`assets/img/hit_lost.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0193_hit_lost.png`
- **素材预览**：![UI-0193](06_gameplay_hud/UI-0193_hit_lost.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a0123d2b0e79...`)
- **分辨率**：114x108 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 15.6%, alpha 0..255）
- **视觉描述**：114×108 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #E86889，RGBA 透明通道（半透明过渡像素占比 15.6%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0194 — `hit_pure.png` [B级]

- **Asset ID**：`UI-0194`
- **原始文件名**：`hit_pure.png`
- **原始相对路径**：`assets/img/hit_pure.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0194_hit_pure.png`
- **素材预览**：![UI-0194](06_gameplay_hud/UI-0194_hit_pure.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e6b517b17b74...`)
- **分辨率**：114x108 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 22.0%, alpha 0..255）
- **视觉描述**：114×108 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #B663E9，RGBA 透明通道（半透明过渡像素占比 22.0%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0195 — `hp_bar_clear.png` [B级]

- **Asset ID**：`UI-0195`
- **原始文件名**：`hp_bar_clear.png`
- **原始相对路径**：`assets/layouts/ingame/hp_bar_clear.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0195_hp_bar_clear.png`
- **素材预览**：![UI-0195](06_gameplay_hud/UI-0195_hp_bar_clear.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2e701998b19e...`)
- **分辨率**：39x487 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：39×487 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #3B8BB4，RGBA 含 Alpha 通道（实测完全不透明 alpha=255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0196 — `hp_bar_easy.png` [B级]

- **Asset ID**：`UI-0196`
- **原始文件名**：`hp_bar_easy.png`
- **原始相对路径**：`assets/img/hp_bar_easy.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0196_hp_bar_easy.png`
- **素材预览**：![UI-0196](06_gameplay_hud/UI-0196_hp_bar_easy.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `997ce3365920...`)
- **分辨率**：39x487 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：39×487 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #47B5A9，RGBA 含 Alpha 通道（实测完全不透明 alpha=255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0197 — `hp_bar_grade.png` [B级]

- **Asset ID**：`UI-0197`
- **原始文件名**：`hp_bar_grade.png`
- **原始相对路径**：`assets/img/hp_bar_grade.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0197_hp_bar_grade.png`
- **素材预览**：![UI-0197](06_gameplay_hud/UI-0197_hp_bar_grade.png)
- **图片格式**：PNG (`RGB`, SHA-256 `4e151d62528d...`)
- **分辨率**：39x487 px
- **透明通道信息**：RGB 无透明通道（不透明底图）
- **视觉描述**：39×487 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #6D2D3C，RGB 无透明通道（不透明底图））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0198 — `hp_bar_hard.png` [B级]

- **Asset ID**：`UI-0198`
- **原始文件名**：`hp_bar_hard.png`
- **原始相对路径**：`assets/img/hp_bar_hard.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0198_hp_bar_hard.png`
- **素材预览**：![UI-0198](06_gameplay_hud/UI-0198_hp_bar_hard.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b9281182138b...`)
- **分辨率**：39x487 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：39×487 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #8F0026，RGBA 含 Alpha 通道（实测完全不透明 alpha=255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0199 — `note.png` [B级]

- **Asset ID**：`UI-0199`
- **原始文件名**：`note.png`
- **原始相对路径**：`assets/img/note.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0199_note.png`
- **素材预览**：![UI-0199](06_gameplay_hud/UI-0199_note.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6c49e8030722...`)
- **分辨率**：247x64 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.4%, alpha 4..255）
- **视觉描述**：247×64 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #62B9D8，RGBA 透明通道（半透明过渡像素占比 9.4%, alpha 4..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0200
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0200 — `note_dark.png` [B级]

- **Asset ID**：`UI-0200`
- **原始文件名**：`note_dark.png`
- **原始相对路径**：`assets/img/note_dark.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0200_note_dark.png`
- **素材预览**：![UI-0200](06_gameplay_hud/UI-0200_note_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `fb50c9100b19...`)
- **分辨率**：247x64 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.4%, alpha 4..255）
- **视觉描述**：247×64 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C4B2D7，RGBA 透明通道（半透明过渡像素占比 9.4%, alpha 4..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0199
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0201 — `note_hold.png` [B级]

- **Asset ID**：`UI-0201`
- **原始文件名**：`note_hold.png`
- **原始相对路径**：`assets/img/note_hold.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0201_note_hold.png`
- **素材预览**：![UI-0201](06_gameplay_hud/UI-0201_note_hold.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `172370b6b1b7...`)
- **分辨率**：247x379 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.2%, alpha 111..255）
- **视觉描述**：247×379 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #98B8EA，RGBA 透明通道（半透明过渡像素占比 3.2%, alpha 111..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0202
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0202 — `note_hold_dark.png` [B级]

- **Asset ID**：`UI-0202`
- **原始文件名**：`note_hold_dark.png`
- **原始相对路径**：`assets/img/note_hold_dark.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0202_note_hold_dark.png`
- **素材预览**：![UI-0202](06_gameplay_hud/UI-0202_note_hold_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2855027b108b...`)
- **分辨率**：247x379 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.2%, alpha 111..255）
- **视觉描述**：247×379 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #A18BBD，RGBA 透明通道（半透明过渡像素占比 3.2%, alpha 111..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0201
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0203 — `skill_trigger_bg.png` [B级]

- **Asset ID**：`UI-0203`
- **原始文件名**：`skill_trigger_bg.png`
- **原始相对路径**：`assets/img/skill_trigger_bg.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0203_skill_trigger_bg.png`
- **素材预览**：![UI-0203](06_gameplay_hud/UI-0203_skill_trigger_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `62a22805fc0b...`)
- **分辨率**：1561x418 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 42.2%, alpha 0..255）
- **视觉描述**：1561×418 PNG 横向长条/面板，深色/暗调元素（前景色均值 #4E4B59，RGBA 透明通道（半透明过渡像素占比 42.2%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0204 — `skill_trigger_bg_beyond.png` [B级]

- **Asset ID**：`UI-0204`
- **原始文件名**：`skill_trigger_bg_beyond.png`
- **原始相对路径**：`assets/img/skill_trigger_bg_beyond.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0204_skill_trigger_bg_beyond.png`
- **素材预览**：![UI-0204](06_gameplay_hud/UI-0204_skill_trigger_bg_beyond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5fa72a57d331...`)
- **分辨率**：1561x41 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 64..235）
- **视觉描述**：1561×41 PNG 横向长条/面板，深色/暗调元素（前景色均值 #433A46，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 64..235））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0205 — `skill_trigger_bg_easy.png` [B级]

- **Asset ID**：`UI-0205`
- **原始文件名**：`skill_trigger_bg_easy.png`
- **原始相对路径**：`assets/img/skill_trigger_bg_easy.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0205_skill_trigger_bg_easy.png`
- **素材预览**：![UI-0205](06_gameplay_hud/UI-0205_skill_trigger_bg_easy.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `af95302b185a...`)
- **分辨率**：1561x418 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 42.2%, alpha 0..255）
- **视觉描述**：1561×418 PNG 横向长条/面板，深色/暗调元素（前景色均值 #43505A，RGBA 透明通道（半透明过渡像素占比 42.2%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0206 — `skill_trigger_bg_hard.png` [B级]

- **Asset ID**：`UI-0206`
- **原始文件名**：`skill_trigger_bg_hard.png`
- **原始相对路径**：`assets/img/skill_trigger_bg_hard.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0206_skill_trigger_bg_hard.png`
- **素材预览**：![UI-0206](06_gameplay_hud/UI-0206_skill_trigger_bg_hard.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `cbb53388a4f9...`)
- **分辨率**：1561x418 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 42.2%, alpha 0..255）
- **视觉描述**：1561×418 PNG 横向长条/面板，深色/暗调元素（前景色均值 #50313D，RGBA 透明通道（半透明过渡像素占比 42.2%, alpha 0..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0207 — `track.png` [B级]

- **Asset ID**：`UI-0207`
- **原始文件名**：`track.png`
- **原始相对路径**：`assets/img/track.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0207_track.png`
- **素材预览**：![UI-0207](06_gameplay_hud/UI-0207_track.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1d6648ce5033...`)
- **分辨率**：1024x256 px
- **透明通道信息**：RGBA 二值/硬边透明通道（alpha 253..255）
- **视觉描述**：1024×256 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #EEEEEE，RGBA 二值/硬边透明通道（alpha 253..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0208, UI-0210
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0208 — `track_colorless.png` [B级]

- **Asset ID**：`UI-0208`
- **原始文件名**：`track_colorless.png`
- **原始相对路径**：`assets/img/track_colorless.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0208_track_colorless.png`
- **素材预览**：![UI-0208](06_gameplay_hud/UI-0208_track_colorless.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7aaec2e0b815...`)
- **分辨率**：1024x256 px
- **透明通道信息**：RGBA 二值/硬边透明通道（alpha 254..255）
- **视觉描述**：1024×256 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #EEE8EF，RGBA 二值/硬边透明通道（alpha 254..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`colorless`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0207, UI-0210
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0209 — `track_critical_line.png` [B级]

- **Asset ID**：`UI-0209`
- **原始文件名**：`track_critical_line.png`
- **原始相对路径**：`assets/img/track_critical_line.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0209_track_critical_line.png`
- **素材预览**：![UI-0209](06_gameplay_hud/UI-0209_track_critical_line.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7fe0fdcc5072...`)
- **分辨率**：1x27 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 66.7%, alpha 1..255）
- **视觉描述**：1×27 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #743F7A，RGBA 透明通道（半透明过渡像素占比 66.7%, alpha 1..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0210 — `track_dark.png` [B级]

- **Asset ID**：`UI-0210`
- **原始文件名**：`track_dark.png`
- **原始相对路径**：`assets/img/track_dark.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0210_track_dark.png`
- **素材预览**：![UI-0210](06_gameplay_hud/UI-0210_track_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d0223e95ee66...`)
- **分辨率**：1024x256 px
- **透明通道信息**：RGBA 二值/硬边透明通道（alpha 254..255）
- **视觉描述**：1024×256 PNG 横向长条/面板，深色/暗调元素（前景色均值 #3B2C49，RGBA 二值/硬边透明通道（alpha 254..255））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0207, UI-0208
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0211 — `track_lane_divider.png` [B级]

- **Asset ID**：`UI-0211`
- **原始文件名**：`track_lane_divider.png`
- **原始相对路径**：`assets/img/track_lane_divider.png`
- **ZIP 中的相对路径**：`06_gameplay_hud/UI-0211_track_lane_divider.png`
- **素材预览**：![UI-0211](06_gameplay_hud/UI-0211_track_lane_divider.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f5b927deebc8...`)
- **分辨率**：12x796 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 89.6%, alpha 0..169）
- **视觉描述**：12×796 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #4E4362，RGBA 透明通道（半透明过渡像素占比 89.6%, alpha 0..169））。
- **原游戏用途**：Gameplay Scene 游戏内顶部 HUD 与音符判定轨道（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Gameplay Overlay 双视角赛况窗边框与实时分数/连击衬底
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `07_score_and_results/` — 结算面板、评级与通关徽章 (Score & Results)

### UI-0212 — `a.png` [S级]

- **Asset ID**：`UI-0212`
- **原始文件名**：`a.png`
- **原始相对路径**：`assets/img/grade/a.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0212_a.png`
- **素材预览**：![UI-0212](07_score_and_results/UI-0212_a.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7a3a9d10e5cd...`)
- **分辨率**：229x111 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 15.2%, alpha 0..255）
- **视觉描述**：229×111 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B093A3，RGBA 透明通道（半透明过渡像素占比 15.2%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0213 — `a.png` [S级]

- **Asset ID**：`UI-0213`
- **原始文件名**：`a.png`
- **原始相对路径**：`assets/img/grade/mini/a.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0213_a.png`
- **素材预览**：![UI-0213](07_score_and_results/UI-0213_a.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9e3818406c95...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 13.8%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #9A7F9B，RGBA 透明通道（半透明过渡像素占比 13.8%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0214 — `aa.png` [S级]

- **Asset ID**：`UI-0214`
- **原始文件名**：`aa.png`
- **原始相对路径**：`assets/img/grade/aa.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0214_aa.png`
- **素材预览**：![UI-0214](07_score_and_results/UI-0214_aa.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `cdcdf0721f2d...`)
- **分辨率**：229x111 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 30.3%, alpha 0..255）
- **视觉描述**：229×111 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B48FAB，RGBA 透明通道（半透明过渡像素占比 30.3%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0215 — `aa.png` [S级]

- **Asset ID**：`UI-0215`
- **原始文件名**：`aa.png`
- **原始相对路径**：`assets/img/grade/mini/aa.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0215_aa.png`
- **素材预览**：![UI-0215](07_score_and_results/UI-0215_aa.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3e7bc33b604a...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 23.9%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #AD87AD，RGBA 透明通道（半透明过渡像素占比 23.9%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0216 — `b.png` [S级]

- **Asset ID**：`UI-0216`
- **原始文件名**：`b.png`
- **原始相对路径**：`assets/img/grade/b.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0216_b.png`
- **素材预览**：![UI-0216](07_score_and_results/UI-0216_b.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `511df4b04a1c...`)
- **分辨率**：229x111 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 18.4%, alpha 0..255）
- **视觉描述**：229×111 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #A6998D，RGBA 透明通道（半透明过渡像素占比 18.4%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0217 — `b.png` [S级]

- **Asset ID**：`UI-0217`
- **原始文件名**：`b.png`
- **原始相对路径**：`assets/img/grade/mini/b.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0217_b.png`
- **素材预览**：![UI-0217](07_score_and_results/UI-0217_b.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `85ebb1b2a11d...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 21.5%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #8F8398，RGBA 透明通道（半透明过渡像素占比 21.5%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0218 — `c.png` [S级]

- **Asset ID**：`UI-0218`
- **原始文件名**：`c.png`
- **原始相对路径**：`assets/img/grade/c.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0218_c.png`
- **素材预览**：![UI-0218](07_score_and_results/UI-0218_c.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e7a6046c3c93...`)
- **分辨率**：229x111 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 17.1%, alpha 0..255）
- **视觉描述**：229×111 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B29C94，RGBA 透明通道（半透明过渡像素占比 17.1%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0219 — `c.png` [S级]

- **Asset ID**：`UI-0219`
- **原始文件名**：`c.png`
- **原始相对路径**：`assets/img/grade/mini/c.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0219_c.png`
- **素材预览**：![UI-0219](07_score_and_results/UI-0219_c.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6bf78af063e1...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 25.1%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #9E8787，RGBA 透明通道（半透明过渡像素占比 25.1%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0220 — `clear_fail.png` [S级]

- **Asset ID**：`UI-0220`
- **原始文件名**：`clear_fail.png`
- **原始相对路径**：`assets/img/clear_fail.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0220_clear_fail.png`
- **素材预览**：![UI-0220](07_score_and_results/UI-0220_clear_fail.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d35ebb237504...`)
- **分辨率**：839x77 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 84.4%, alpha 0..253）
- **视觉描述**：839×77 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #8D596F，RGBA 透明通道（半透明过渡像素占比 84.4%, alpha 0..253））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0221 — `clear_full.png` [S级]

- **Asset ID**：`UI-0221`
- **原始文件名**：`clear_full.png`
- **原始相对路径**：`assets/img/clear_full.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0221_clear_full.png`
- **素材预览**：![UI-0221](07_score_and_results/UI-0221_clear_full.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `953e1139aeb2...`)
- **分辨率**：837x103 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.0%, alpha 0..255）
- **视觉描述**：837×103 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B793B0，RGBA 透明通道（半透明过渡像素占比 59.0%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0222 — `clear_normal.png` [S级]

- **Asset ID**：`UI-0222`
- **原始文件名**：`clear_normal.png`
- **原始相对路径**：`assets/img/clear_normal.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0222_clear_normal.png`
- **素材预览**：![UI-0222](07_score_and_results/UI-0222_clear_normal.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f54e7b04e0e4...`)
- **分辨率**：839x77 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 89.7%, alpha 0..253）
- **视觉描述**：839×77 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #9A899B，RGBA 透明通道（半透明过渡像素占比 89.7%, alpha 0..253））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/ingame/end/GameEnd.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0223 — `clear_pure.png` [S级]

- **Asset ID**：`UI-0223`
- **原始文件名**：`clear_pure.png`
- **原始相对路径**：`assets/img/clear_pure.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0223_clear_pure.png`
- **素材预览**：![UI-0223](07_score_and_results/UI-0223_clear_pure.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `df07d5b5c958...`)
- **分辨率**：837x103 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 70.7%, alpha 0..255）
- **视觉描述**：837×103 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #BDC8CC，RGBA 透明通道（半透明过渡像素占比 70.7%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0224 — `d.png` [S级]

- **Asset ID**：`UI-0224`
- **原始文件名**：`d.png`
- **原始相对路径**：`assets/img/grade/d.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0224_d.png`
- **素材预览**：![UI-0224](07_score_and_results/UI-0224_d.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2578db7d9a35...`)
- **分辨率**：229x111 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 19.4%, alpha 0..255）
- **视觉描述**：229×111 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #BF909F，RGBA 透明通道（半透明过渡像素占比 19.4%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0225 — `d.png` [S级]

- **Asset ID**：`UI-0225`
- **原始文件名**：`d.png`
- **原始相对路径**：`assets/img/grade/mini/d.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0225_d.png`
- **素材预览**：![UI-0225](07_score_and_results/UI-0225_d.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d57388325872...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 22.5%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #A25D6E，RGBA 透明通道（半透明过渡像素占比 22.5%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0226 — `ex.png` [S级]

- **Asset ID**：`UI-0226`
- **原始文件名**：`ex.png`
- **原始相对路径**：`assets/img/grade/mini/ex.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0226_ex.png`
- **素材预览**：![UI-0226](07_score_and_results/UI-0226_ex.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e94480d47754...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 24.6%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #978AB0，RGBA 透明通道（半透明过渡像素占比 24.6%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0227 — `explus.png` [S级]

- **Asset ID**：`UI-0227`
- **原始文件名**：`explus.png`
- **原始相对路径**：`assets/img/grade/explus.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0227_explus.png`
- **素材预览**：![UI-0227](07_score_and_results/UI-0227_explus.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5efcda646c6f...`)
- **分辨率**：229x111 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.0%, alpha 0..255）
- **视觉描述**：229×111 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #B8C5D6，RGBA 透明通道（半透明过渡像素占比 54.0%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0228 — `grade_diamond_back.png` [S级]

- **Asset ID**：`UI-0228`
- **原始文件名**：`grade_diamond_back.png`
- **原始相对路径**：`assets/img/grade_diamond_back.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0228_grade_diamond_back.png`
- **素材预览**：![UI-0228](07_score_and_results/UI-0228_grade_diamond_back.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `41da8d7b20d9...`)
- **分辨率**：66x66 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.6%, alpha 0..255）
- **视觉描述**：66×66 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #BDB4BF，RGBA 透明通道（半透明过渡像素占比 5.6%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerReadyUpPlayer.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0246
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0229 — `res_banner.png` [S级]

- **Asset ID**：`UI-0229`
- **原始文件名**：`res_banner.png`
- **原始相对路径**：`assets/layouts/1080/results/res_banner.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0229_res_banner.png`
- **素材预览**：![UI-0229](07_score_and_results/UI-0229_res_banner.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ae622621bc13...`)
- **分辨率**：1920x944 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 29..247）
- **视觉描述**：1920×944 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #CDCAD0，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 29..247））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0230 — `res_scoresection.png` [S级]

- **Asset ID**：`UI-0230`
- **原始文件名**：`res_scoresection.png`
- **原始相对路径**：`assets/layouts/1080/results/res_scoresection.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0230_res_scoresection.png`
- **素材预览**：![UI-0230](07_score_and_results/UI-0230_res_scoresection.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `aeae67ea19c8...`)
- **分辨率**：691x394 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 17.2%, alpha 0..255）
- **视觉描述**：691×394 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #978C9E，RGBA 透明通道（半透明过渡像素占比 17.2%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0231 — `res_scoresection_high.png` [S级]

- **Asset ID**：`UI-0231`
- **原始文件名**：`res_scoresection_high.png`
- **原始相对路径**：`assets/layouts/1080/results/res_scoresection_high.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0231_res_scoresection_high.png`
- **素材预览**：![UI-0231](07_score_and_results/UI-0231_res_scoresection_high.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b74bd82413dd...`)
- **分辨率**：691x394 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 17.2%, alpha 0..255）
- **视觉描述**：691×394 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #94859C，RGBA 透明通道（半透明过渡像素占比 17.2%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0232 — `result_stats_bg.png` [S级]

- **Asset ID**：`UI-0232`
- **原始文件名**：`result_stats_bg.png`
- **原始相对路径**：`assets/layouts/results/result_stats_bg.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0232_result_stats_bg.png`
- **素材预览**：![UI-0232](07_score_and_results/UI-0232_result_stats_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `eb9c0561544b...`)
- **分辨率**：833x413 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 93.6%, alpha 0..255）
- **视觉描述**：833×413 PNG 横向长条/面板，深色/暗调元素（前景色均值 #262944，RGBA 透明通道（半透明过渡像素占比 93.6%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/WorldReward.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0233 — `results_bg.png` [S级]

- **Asset ID**：`UI-0233`
- **原始文件名**：`results_bg.png`
- **原始相对路径**：`assets/layouts/1080/results/results_bg.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0233_results_bg.png`
- **素材预览**：![UI-0233](07_score_and_results/UI-0233_results_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9b12c3eeffba...`)
- **分辨率**：1920x1440 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：1920×1440 PNG 矩形界面部件，浅色/高亮元素（前景色均值 #C4BBCD，RGBA 含 Alpha 通道（实测完全不透明 alpha=255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0234 — `anomaly_lost.png` [A级]

- **Asset ID**：`UI-0234`
- **原始文件名**：`anomaly_lost.png`
- **原始相对路径**：`assets/layouts/results/anomaly_lost.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0234_anomaly_lost.png`
- **素材预览**：![UI-0234](07_score_and_results/UI-0234_anomaly_lost.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ceb1bee61a4d...`)
- **分辨率**：517x94 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 58.7%, alpha 0..255）
- **视觉描述**：517×94 PNG 横向长条/面板，深色/暗调元素（前景色均值 #354052，RGBA 透明通道（半透明过渡像素占比 58.7%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/AnomalyUnlock.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0235 — `anomaly_unlock_bg.png` [A级]

- **Asset ID**：`UI-0235`
- **原始文件名**：`anomaly_unlock_bg.png`
- **原始相对路径**：`assets/layouts/results/anomaly_unlock_bg.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0235_anomaly_unlock_bg.png`
- **素材预览**：![UI-0235](07_score_and_results/UI-0235_anomaly_unlock_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5cd3c2b5d762...`)
- **分辨率**：1560x572 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 52.9%, alpha 0..255）
- **视觉描述**：1560×572 PNG 横向长条/面板，深色/暗调元素（前景色均值 #1A2A38，RGBA 透明通道（半透明过渡像素占比 52.9%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/AnomalyUnlock.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0236 — `anomaly_unlocked.png` [A级]

- **Asset ID**：`UI-0236`
- **原始文件名**：`anomaly_unlocked.png`
- **原始相对路径**：`assets/layouts/results/anomaly_unlocked.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0236_anomaly_unlocked.png`
- **素材预览**：![UI-0236](07_score_and_results/UI-0236_anomaly_unlocked.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `597b44888c05...`)
- **分辨率**：842x101 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 87.1%, alpha 0..244）
- **视觉描述**：842×101 PNG 横向长条/面板，深色/暗调元素（前景色均值 #323A59，RGBA 透明通道（半透明过渡像素占比 87.1%, alpha 0..244））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/AnomalyUnlock.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0237 — `easy.png` [A级]

- **Asset ID**：`UI-0237`
- **原始文件名**：`easy.png`
- **原始相对路径**：`assets/img/clear_type/easy.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0237_easy.png`
- **素材预览**：![UI-0237](07_score_and_results/UI-0237_easy.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `015762c998c8...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 12.7%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #71958F，RGBA 透明通道（半透明过渡像素占比 12.7%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0238 — `exp_bar.png` [A级]

- **Asset ID**：`UI-0238`
- **原始文件名**：`exp_bar.png`
- **原始相对路径**：`assets/layouts/results/exp_bar.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0238_exp_bar.png`
- **素材预览**：![UI-0238](07_score_and_results/UI-0238_exp_bar.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e5aae274e851...`)
- **分辨率**：1x25 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 64.0%, alpha 6..255）
- **视觉描述**：1×25 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #53C1CC，RGBA 透明通道（半透明过渡像素占比 64.0%, alpha 6..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/WorldReward.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0239 — `exp_label.png` [A级]

- **Asset ID**：`UI-0239`
- **原始文件名**：`exp_label.png`
- **原始相对路径**：`assets/layouts/results/exp_label.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0239_exp_label.png`
- **素材预览**：![UI-0239](07_score_and_results/UI-0239_exp_label.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0aa67c191588...`)
- **分辨率**：55x30 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 74.1%, alpha 0..255）
- **视觉描述**：55×30 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #737491，RGBA 透明通道（半透明过渡像素占比 74.1%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/WorldReward.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0240 — `fail.png` [A级]

- **Asset ID**：`UI-0240`
- **原始文件名**：`fail.png`
- **原始相对路径**：`assets/img/clear_type/fail.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0240_fail.png`
- **素材预览**：![UI-0240](07_score_and_results/UI-0240_fail.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9de84b72ebff...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 15.6%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #BC6D81，RGBA 透明通道（半透明过渡像素占比 15.6%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0241 — `far-count.png` [A级]

- **Asset ID**：`UI-0241`
- **原始文件名**：`far-count.png`
- **原始相对路径**：`assets/layouts/1080/results/far-count.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0241_far-count.png`
- **素材预览**：![UI-0241](07_score_and_results/UI-0241_far-count.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3f6f48b6b239...`)
- **分辨率**：248x43 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 94.4%, alpha 0..213）
- **视觉描述**：248×43 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #E5C0A8，RGBA 透明通道（半透明过渡像素占比 94.4%, alpha 0..213））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0242 — `full.png` [A级]

- **Asset ID**：`UI-0242`
- **原始文件名**：`full.png`
- **原始相对路径**：`assets/img/clear_type/full.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0242_full.png`
- **素材预览**：![UI-0242](07_score_and_results/UI-0242_full.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c898d9bc967d...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 29.1%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #866195，RGBA 透明通道（半透明过渡像素占比 29.1%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0243 — `gauge-ez.png` [A级]

- **Asset ID**：`UI-0243`
- **原始文件名**：`gauge-ez.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/results/gauge-ez.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0243_gauge-ez.png`
- **素材预览**：![UI-0243](07_score_and_results/UI-0243_gauge-ez.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4d7acf05b27f...`)
- **分辨率**：156x55 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 68.4%, alpha 0..103）
- **视觉描述**：156×55 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #47BFB6，RGBA 透明通道（半透明过渡像素占比 68.4%, alpha 0..103））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0244 — `gauge-hard.png` [A级]

- **Asset ID**：`UI-0244`
- **原始文件名**：`gauge-hard.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/results/gauge-hard.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0244_gauge-hard.png`
- **素材预览**：![UI-0244](07_score_and_results/UI-0244_gauge-hard.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5d23326df137...`)
- **分辨率**：156x55 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 68.4%, alpha 0..103）
- **视觉描述**：156×55 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #C83C48，RGBA 透明通道（半透明过渡像素占比 68.4%, alpha 0..103））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0245 — `gauge-normal.png` [A级]

- **Asset ID**：`UI-0245`
- **原始文件名**：`gauge-normal.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/results/gauge-normal.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0245_gauge-normal.png`
- **素材预览**：![UI-0245](07_score_and_results/UI-0245_gauge-normal.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3664e15ec191...`)
- **分辨率**：156x55 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 68.4%, alpha 0..103）
- **视觉描述**：156×55 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #AA50C4，RGBA 透明通道（半透明过渡像素占比 68.4%, alpha 0..103））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0246 — `grade_diamond_back_light.png` [A级]

- **Asset ID**：`UI-0246`
- **原始文件名**：`grade_diamond_back_light.png`
- **原始相对路径**：`assets/img/grade_diamond_back_light.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0246_grade_diamond_back_light.png`
- **素材预览**：![UI-0246](07_score_and_results/UI-0246_grade_diamond_back_light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a48ed2a11b9d...`)
- **分辨率**：100x66 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 68.4%, alpha 0..51）
- **视觉描述**：100×66 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DAD6DB，RGBA 透明通道（半透明过渡像素占比 68.4%, alpha 0..51））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`light`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0228
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0247 — `hard.png` [A级]

- **Asset ID**：`UI-0247`
- **原始文件名**：`hard.png`
- **原始相对路径**：`assets/img/clear_type/hard.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0247_hard.png`
- **素材预览**：![UI-0247](07_score_and_results/UI-0247_hard.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `73881bf3480d...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 12.7%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #B5738A，RGBA 透明通道（半透明过渡像素占比 12.7%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0248 — `indicator-l-colorless.png` [A级]

- **Asset ID**：`UI-0248`
- **原始文件名**：`indicator-l-colorless.png`
- **原始相对路径**：`assets/layouts/results/coursemode/indicator-l-colorless.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0248_indicator-l-colorless.png`
- **素材预览**：![UI-0248](07_score_and_results/UI-0248_indicator-l-colorless.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0d263557a08f...`)
- **分辨率**：31x107 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.1%, alpha 85..255）
- **视觉描述**：31×107 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #B39FB7，RGBA 透明通道（半透明过渡像素占比 9.1%, alpha 85..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材；兼并重复路径: assets/img/course/indicator-l-colourless.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0249 — `indicator-l-conf.png` [A级]

- **Asset ID**：`UI-0249`
- **原始文件名**：`indicator-l-conf.png`
- **原始相对路径**：`assets/layouts/results/coursemode/indicator-l-conf.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0249_indicator-l-conf.png`
- **素材预览**：![UI-0249](07_score_and_results/UI-0249_indicator-l-conf.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `96cda0473db7...`)
- **分辨率**：33x115 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.1%, alpha 85..255）
- **视觉描述**：33×115 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #4A2F65，RGBA 透明通道（半透明过渡像素占比 9.1%, alpha 85..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/coursemode/ResultCourseCardLarge.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/results/indicator-l-conf.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0250 — `indicator-l-light.png` [A级]

- **Asset ID**：`UI-0250`
- **原始文件名**：`indicator-l-light.png`
- **原始相对路径**：`assets/layouts/results/coursemode/indicator-l-light.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0250_indicator-l-light.png`
- **素材预览**：![UI-0250](07_score_and_results/UI-0250_indicator-l-light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ae52c813e274...`)
- **分辨率**：33x115 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.1%, alpha 83..255）
- **视觉描述**：33×115 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #096D8B，RGBA 透明通道（半透明过渡像素占比 9.1%, alpha 83..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材；兼并重复路径: assets/img/results/indicator-l-light.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0251 — `indicator-s-conf.png` [A级]

- **Asset ID**：`UI-0251`
- **原始文件名**：`indicator-s-conf.png`
- **原始相对路径**：`assets/layouts/results/coursemode/indicator-s-conf.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0251_indicator-s-conf.png`
- **素材预览**：![UI-0251](07_score_and_results/UI-0251_indicator-s-conf.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4ebead684a79...`)
- **分辨率**：23x79 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 10.8%, alpha 103..255）
- **视觉描述**：23×79 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #4A2F66，RGBA 透明通道（半透明过渡像素占比 10.8%, alpha 103..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材；兼并重复路径: assets/img/results/indicator-s-conf.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0252 — `indicator-s-light.png` [A级]

- **Asset ID**：`UI-0252`
- **原始文件名**：`indicator-s-light.png`
- **原始相对路径**：`assets/layouts/results/coursemode/indicator-s-light.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0252_indicator-s-light.png`
- **素材预览**：![UI-0252](07_score_and_results/UI-0252_indicator-s-light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `014998e9289f...`)
- **分辨率**：23x79 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 10.8%, alpha 103..255）
- **视觉描述**：23×79 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #096E8B，RGBA 透明通道（半透明过渡像素占比 10.8%, alpha 103..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/coursemode/ResultCourseCardSmall.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/results/indicator-s-light.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0253 — `keeptext.png` [A级]

- **Asset ID**：`UI-0253`
- **原始文件名**：`keeptext.png`
- **原始相对路径**：`assets/layouts/results/keeptext.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0253_keeptext.png`
- **素材预览**：![UI-0253](07_score_and_results/UI-0253_keeptext.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6bb57181eb13...`)
- **分辨率**：90x33 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 7.9%, alpha 0..255）
- **视觉描述**：90×33 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #745F7C，RGBA 透明通道（半透明过渡像素占比 7.9%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/RatingChange.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0254 — `lost-count.png` [A级]

- **Asset ID**：`UI-0254`
- **原始文件名**：`lost-count.png`
- **原始相对路径**：`assets/layouts/1080/results/lost-count.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0254_lost-count.png`
- **素材预览**：![UI-0254](07_score_and_results/UI-0254_lost-count.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f9ded68cd672...`)
- **分辨率**：248x43 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 94.4%, alpha 0..213）
- **视觉描述**：248×43 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DAB8BF，RGBA 透明通道（半透明过渡像素占比 94.4%, alpha 0..213））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0255 — `mid_button.png` [A级]

- **Asset ID**：`UI-0255`
- **原始文件名**：`mid_button.png`
- **原始相对路径**：`assets/layouts/1080/results/mid_button.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0255_mid_button.png`
- **素材预览**：![UI-0255](07_score_and_results/UI-0255_mid_button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c42e25f96e27...`)
- **分辨率**：335x100 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 44.0%, alpha 0..255）
- **视觉描述**：335×100 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #918D96，RGBA 透明通道（半透明过渡像素占比 44.0%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0256
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0256 — `mid_button_pressed.png` [A级]

- **Asset ID**：`UI-0256`
- **原始文件名**：`mid_button_pressed.png`
- **原始相对路径**：`assets/layouts/1080/results/mid_button_pressed.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0256_mid_button_pressed.png`
- **素材预览**：![UI-0256](07_score_and_results/UI-0256_mid_button_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0c4336b7d51d...`)
- **分辨率**：335x100 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 44.0%, alpha 0..255）
- **视觉描述**：335×100 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #89848D，RGBA 透明通道（半透明过渡像素占比 44.0%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`pressed`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0255
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0257 — `normal.png` [A级]

- **Asset ID**：`UI-0257`
- **原始文件名**：`normal.png`
- **原始相对路径**：`assets/img/clear_type/normal.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0257_normal.png`
- **素材预览**：![UI-0257](07_score_and_results/UI-0257_normal.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `da2afcb8983c...`)
- **分辨率**：110x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 12.7%, alpha 0..255）
- **视觉描述**：110×110 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #9E7BA3，RGBA 透明通道（半透明过渡像素占比 12.7%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0258 — `notecounts.png` [A级]

- **Asset ID**：`UI-0258`
- **原始文件名**：`notecounts.png`
- **原始相对路径**：`assets/layouts/results/coursemode/notecounts.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0258_notecounts.png`
- **素材预览**：![UI-0258](07_score_and_results/UI-0258_notecounts.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f0d2a01c87c8...`)
- **分辨率**：220x94 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 87.4%, alpha 0..255）
- **视觉描述**：220×94 PNG 横向长条/面板，深色/暗调元素（前景色均值 #48344E，RGBA 透明通道（半透明过渡像素占比 87.4%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/coursemode/ResultCourseCardLarge.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0259 — `potentialtext.png` [A级]

- **Asset ID**：`UI-0259`
- **原始文件名**：`potentialtext.png`
- **原始相对路径**：`assets/layouts/results/potentialtext.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0259_potentialtext.png`
- **素材预览**：![UI-0259](07_score_and_results/UI-0259_potentialtext.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ce89a869397a...`)
- **分辨率**：139x30 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 33.3%, alpha 0..255）
- **视觉描述**：139×30 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #71727B，RGBA 透明通道（半透明过渡像素占比 33.3%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/RatingChange.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0260 — `pure-count.png` [A级]

- **Asset ID**：`UI-0260`
- **原始文件名**：`pure-count.png`
- **原始相对路径**：`assets/layouts/1080/results/pure-count.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0260_pure-count.png`
- **素材预览**：![UI-0260](07_score_and_results/UI-0260_pure-count.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d7e093461054...`)
- **分辨率**：249x45 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 94.2%, alpha 0..255）
- **视觉描述**：249×45 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #A697D2，RGBA 透明通道（半透明过渡像素占比 94.2%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0261 — `rating_down.png` [A级]

- **Asset ID**：`UI-0261`
- **原始文件名**：`rating_down.png`
- **原始相对路径**：`assets/layouts/results/rating_down.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0261_rating_down.png`
- **素材预览**：![UI-0261](07_score_and_results/UI-0261_rating_down.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `abec1b7640ca...`)
- **分辨率**：236x237 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 29.0%, alpha 0..255）
- **视觉描述**：236×237 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #452F43，RGBA 透明通道（半透明过渡像素占比 29.0%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0262 — `rating_keep.png` [A级]

- **Asset ID**：`UI-0262`
- **原始文件名**：`rating_keep.png`
- **原始相对路径**：`assets/layouts/results/rating_keep.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0262_rating_keep.png`
- **素材预览**：![UI-0262](07_score_and_results/UI-0262_rating_keep.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `989c4503f66e...`)
- **分辨率**：236x237 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 29.0%, alpha 0..255）
- **视觉描述**：236×237 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #42354C，RGBA 透明通道（半透明过渡像素占比 29.0%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0263 — `rating_off.png` [A级]

- **Asset ID**：`UI-0263`
- **原始文件名**：`rating_off.png`
- **原始相对路径**：`assets/layouts/results/rating_off.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0263_rating_off.png`
- **素材预览**：![UI-0263](07_score_and_results/UI-0263_rating_off.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ca9be849c25c...`)
- **分辨率**：118x119 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.8%, alpha 0..255）
- **视觉描述**：118×119 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #5D5D5D，RGBA 透明通道（半透明过渡像素占比 50.8%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`off`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/rating_off.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0264 — `rating_up.png` [A级]

- **Asset ID**：`UI-0264`
- **原始文件名**：`rating_up.png`
- **原始相对路径**：`assets/layouts/results/rating_up.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0264_rating_up.png`
- **素材预览**：![UI-0264](07_score_and_results/UI-0264_rating_up.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3200586117c9...`)
- **分辨率**：236x237 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 29.0%, alpha 0..255）
- **视觉描述**：236×237 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #343A50，RGBA 透明通道（半透明过渡像素占比 29.0%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/RatingChange.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0265 — `res_scoresection_beyond.png` [A级]

- **Asset ID**：`UI-0265`
- **原始文件名**：`res_scoresection_beyond.png`
- **原始相对路径**：`assets/layouts/results/res_scoresection_beyond.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0265_res_scoresection_beyond.png`
- **素材预览**：![UI-0265](07_score_and_results/UI-0265_res_scoresection_beyond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `da526db17210...`)
- **分辨率**：776x431 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 31.2%, alpha 0..255）
- **视觉描述**：776×431 PNG 横向长条/面板，深色/暗调元素（前景色均值 #23263C，RGBA 透明通道（半透明过渡像素占比 31.2%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0266 — `res_scoresection_parallel.png` [A级]

- **Asset ID**：`UI-0266`
- **原始文件名**：`res_scoresection_parallel.png`
- **原始相对路径**：`assets/layouts/results/res_scoresection_parallel.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0266_res_scoresection_parallel.png`
- **素材预览**：![UI-0266](07_score_and_results/UI-0266_res_scoresection_parallel.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `55b111aa6d9a...`)
- **分辨率**：691x394 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 28.3%, alpha 0..255）
- **视觉描述**：691×394 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #416199，RGBA 透明通道（半透明过渡像素占比 28.3%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0267 — `result_stats_bg_easy.png` [A级]

- **Asset ID**：`UI-0267`
- **原始文件名**：`result_stats_bg_easy.png`
- **原始相对路径**：`assets/layouts/results/result_stats_bg_easy.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0267_result_stats_bg_easy.png`
- **素材预览**：![UI-0267](07_score_and_results/UI-0267_result_stats_bg_easy.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e3a0233f8235...`)
- **分辨率**：833x413 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 93.8%, alpha 0..255）
- **视觉描述**：833×413 PNG 横向长条/面板，深色/暗调元素（前景色均值 #343C4E，RGBA 透明通道（半透明过渡像素占比 93.8%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0268 — `result_stats_bg_hard.png` [A级]

- **Asset ID**：`UI-0268`
- **原始文件名**：`result_stats_bg_hard.png`
- **原始相对路径**：`assets/layouts/results/result_stats_bg_hard.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0268_result_stats_bg_hard.png`
- **素材预览**：![UI-0268](07_score_and_results/UI-0268_result_stats_bg_hard.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5e4baad60622...`)
- **分辨率**：833x413 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 93.6%, alpha 0..255）
- **视觉描述**：833×413 PNG 横向长条/面板，深色/暗调元素（前景色均值 #3E304A，RGBA 透明通道（半透明过渡像素占比 93.6%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0269 — `results_glows.png` [A级]

- **Asset ID**：`UI-0269`
- **原始文件名**：`results_glows.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/results_glows.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0269_results_glows.png`
- **素材预览**：![UI-0269](07_score_and_results/UI-0269_results_glows.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c4fb34dbb002...`)
- **分辨率**：247x378 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.5%, alpha 0..153）
- **视觉描述**：247×378 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #C9A690，RGBA 透明通道（半透明过渡像素占比 99.5%, alpha 0..153））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0270 — `back.png` [B级]

- **Asset ID**：`UI-0270`
- **原始文件名**：`back.png`
- **原始相对路径**：`assets/img/grade/back.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0270_back.png`
- **素材预览**：![UI-0270](07_score_and_results/UI-0270_back.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `55604fd12590...`)
- **分辨率**：151x76 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 76.9%, alpha 0..255）
- **视觉描述**：151×76 PNG 横向长条/面板，深色/暗调元素（前景色均值 #624963，RGBA 透明通道（半透明过渡像素占比 76.9%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0271 — `end_mid_c.png` [B级]

- **Asset ID**：`UI-0271`
- **原始文件名**：`end_mid_c.png`
- **原始相对路径**：`assets/layouts/ingame/end/end_mid_c.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0271_end_mid_c.png`
- **素材预览**：![UI-0271](07_score_and_results/UI-0271_end_mid_c.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c0489327b883...`)
- **分辨率**：1049x1049 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.5%, alpha 0..255）
- **视觉描述**：1049×1049 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #7C3170，RGBA 透明通道（半透明过渡像素占比 59.5%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/end/GameEnd.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/end_mid_c.png, assets/layouts/ingame/end/mid_c.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0272 — `end_mid_f.png` [B级]

- **Asset ID**：`UI-0272`
- **原始文件名**：`end_mid_f.png`
- **原始相对路径**：`assets/img/end_mid_f.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0272_end_mid_f.png`
- **素材预览**：![UI-0272](07_score_and_results/UI-0272_end_mid_f.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b3faacc5579e...`)
- **分辨率**：1049x1049 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.5%, alpha 0..255）
- **视觉描述**：1049×1049 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #783371，RGBA 透明通道（半透明过渡像素占比 59.5%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0273 — `end_mid_ff.png` [B级]

- **Asset ID**：`UI-0273`
- **原始文件名**：`end_mid_ff.png`
- **原始相对路径**：`assets/img/end_mid_ff.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0273_end_mid_ff.png`
- **素材预览**：![UI-0273](07_score_and_results/UI-0273_end_mid_ff.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `31ad108db491...`)
- **分辨率**：1049x1049 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.5%, alpha 0..255）
- **视觉描述**：1049×1049 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #7D316C，RGBA 透明通道（半透明过渡像素占比 59.5%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0274 — `end_mid_p.png` [B级]

- **Asset ID**：`UI-0274`
- **原始文件名**：`end_mid_p.png`
- **原始相对路径**：`assets/img/end_mid_p.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0274_end_mid_p.png`
- **素材预览**：![UI-0274](07_score_and_results/UI-0274_end_mid_p.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a3506049ea0d...`)
- **分辨率**：1049x1049 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.5%, alpha 0..255）
- **视觉描述**：1049×1049 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #A5C7D8，RGBA 透明通道（半透明过渡像素占比 59.5%, alpha 0..255））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0275 — `end_stripe_bottom.png` [B级]

- **Asset ID**：`UI-0275`
- **原始文件名**：`end_stripe_bottom.png`
- **原始相对路径**：`assets/layouts/ingame/end/end_stripe_bottom.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0275_end_stripe_bottom.png`
- **素材预览**：![UI-0275](07_score_and_results/UI-0275_end_stripe_bottom.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `840896ce4f45...`)
- **分辨率**：1675x31 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 90.1%, alpha 5..253）
- **视觉描述**：1675×31 PNG 横向长条/面板，深色/暗调元素（前景色均值 #5A2264，RGBA 透明通道（半透明过渡像素占比 90.1%, alpha 5..253））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/end/GameEnd.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/layouts/ingame/end/stripe_bottom.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0276 — `end_stripe_bottom_p.png` [B级]

- **Asset ID**：`UI-0276`
- **原始文件名**：`end_stripe_bottom_p.png`
- **原始相对路径**：`assets/img/end_stripe_bottom_p.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0276_end_stripe_bottom_p.png`
- **素材预览**：![UI-0276](07_score_and_results/UI-0276_end_stripe_bottom_p.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `429f128b6764...`)
- **分辨率**：1675x31 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 90.1%, alpha 5..253）
- **视觉描述**：1675×31 PNG 横向长条/面板，深色/暗调元素（前景色均值 #302764，RGBA 透明通道（半透明过渡像素占比 90.1%, alpha 5..253））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0277 — `end_stripe_top.png` [B级]

- **Asset ID**：`UI-0277`
- **原始文件名**：`end_stripe_top.png`
- **原始相对路径**：`assets/layouts/ingame/end/end_stripe_top.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0277_end_stripe_top.png`
- **素材预览**：![UI-0277](07_score_and_results/UI-0277_end_stripe_top.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e45ae61b9b28...`)
- **分辨率**：1673x31 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 90.1%, alpha 4..253）
- **视觉描述**：1673×31 PNG 横向长条/面板，深色/暗调元素（前景色均值 #5A2364，RGBA 透明通道（半透明过渡像素占比 90.1%, alpha 4..253））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/end/GameEnd.csb）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/layouts/ingame/end/stripe_top.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0278 — `end_stripe_top_p.png` [B级]

- **Asset ID**：`UI-0278`
- **原始文件名**：`end_stripe_top_p.png`
- **原始相对路径**：`assets/img/end_stripe_top_p.png`
- **ZIP 中的相对路径**：`07_score_and_results/UI-0278_end_stripe_top_p.png`
- **素材预览**：![UI-0278](07_score_and_results/UI-0278_end_stripe_top_p.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3f06a1be8cdd...`)
- **分辨率**：1673x31 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 90.1%, alpha 4..253）
- **视觉描述**：1673×31 PNG 横向长条/面板，深色/暗调元素（前景色均值 #302764，RGBA 透明通道（半透明过渡像素占比 90.1%, alpha 4..253））。
- **原游戏用途**：Result Screen 单曲与段位结算页面（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Result Screen / Match Result 单曲结算成绩、评级与 Clear Type
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `08_ranking/` — 联机排名、名次与高亮卡片 (Ranking)

### UI-0279 — `glow-bronze.png` [S级]

- **Asset ID**：`UI-0279`
- **原始文件名**：`glow-bronze.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/glow-bronze.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0279_glow-bronze.png`
- **素材预览**：![UI-0279](08_ranking/UI-0279_glow-bronze.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `aff8ab65025e...`)
- **分辨率**：247x92 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.7%, alpha 0..153）
- **视觉描述**：247×92 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #DE8F66，RGBA 透明通道（半透明过渡像素占比 99.7%, alpha 0..153））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0280 — `glow-gold.png` [S级]

- **Asset ID**：`UI-0280`
- **原始文件名**：`glow-gold.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/glow-gold.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0280_glow-gold.png`
- **素材预览**：![UI-0280](08_ranking/UI-0280_glow-gold.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `455e46358ac1...`)
- **分辨率**：247x92 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.7%, alpha 0..153）
- **视觉描述**：247×92 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DABB61，RGBA 透明通道（半透明过渡像素占比 99.7%, alpha 0..153））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0281 — `glow-purple.png` [S级]

- **Asset ID**：`UI-0281`
- **原始文件名**：`glow-purple.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/glow-purple.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0281_glow-purple.png`
- **素材预览**：![UI-0281](08_ranking/UI-0281_glow-purple.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `21d3ac6173f9...`)
- **分辨率**：247x92 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.7%, alpha 0..153）
- **视觉描述**：247×92 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #AA84A4，RGBA 透明通道（半透明过渡像素占比 99.7%, alpha 0..153））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0282 — `glow-silver.png` [S级]

- **Asset ID**：`UI-0282`
- **原始文件名**：`glow-silver.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/glow-silver.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0282_glow-silver.png`
- **素材预览**：![UI-0282](08_ranking/UI-0282_glow-silver.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d82eb96f4a9d...`)
- **分辨率**：247x92 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.7%, alpha 0..153）
- **视觉描述**：247×92 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #C4CCD5，RGBA 透明通道（半透明过渡像素占比 99.7%, alpha 0..153））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0283 — `resultcard_01.png` [S级]

- **Asset ID**：`UI-0283`
- **原始文件名**：`resultcard_01.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/resultcard_01.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0283_resultcard_01.png`
- **素材预览**：![UI-0283](08_ranking/UI-0283_resultcard_01.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d995626aecd5...`)
- **分辨率**：623x115 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 58.2%, alpha 0..255）
- **视觉描述**：623×115 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #937E8B，RGBA 透明通道（半透明过渡像素占比 58.2%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0284 — `resultcard_02.png` [S级]

- **Asset ID**：`UI-0284`
- **原始文件名**：`resultcard_02.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/resultcard_02.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0284_resultcard_02.png`
- **素材预览**：![UI-0284](08_ranking/UI-0284_resultcard_02.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `46f0fda6a21c...`)
- **分辨率**：422x103 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 61.4%, alpha 0..255）
- **视觉描述**：422×103 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #71647D，RGBA 透明通道（半透明过渡像素占比 61.4%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0285 — `resultcard_03.png` [S级]

- **Asset ID**：`UI-0285`
- **原始文件名**：`resultcard_03.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/resultcard_03.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0285_resultcard_03.png`
- **素材预览**：![UI-0285](08_ranking/UI-0285_resultcard_03.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `67e2375534ef...`)
- **分辨率**：422x103 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 61.5%, alpha 0..255）
- **视觉描述**：422×103 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #736179，RGBA 透明通道（半透明过渡像素占比 61.5%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0286 — `resultcard_04.png` [S级]

- **Asset ID**：`UI-0286`
- **原始文件名**：`resultcard_04.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/resultcard_04.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0286_resultcard_04.png`
- **素材预览**：![UI-0286](08_ranking/UI-0286_resultcard_04.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c357b0a7d7f3...`)
- **分辨率**：422x103 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 61.5%, alpha 0..255）
- **视觉描述**：422×103 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #70617B，RGBA 透明通道（半透明过渡像素占比 61.5%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0287 — `top_rank_bg.png` [S级]

- **Asset ID**：`UI-0287`
- **原始文件名**：`top_rank_bg.png`
- **原始相对路径**：`assets/img/ranking/top_rank_bg.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0287_top_rank_bg.png`
- **素材预览**：![UI-0287](08_ranking/UI-0287_top_rank_bg.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5d067fe5e7d0...`)
- **分辨率**：408x85 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 90.5%, alpha 0..204）
- **视觉描述**：408×85 PNG 横向长条/面板，深色/暗调元素（前景色均值 #B60952，RGBA 透明通道（半透明过渡像素占比 90.5%, alpha 0..204））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0288 — `1-position.png` [A级]

- **Asset ID**：`UI-0288`
- **原始文件名**：`1-position.png`
- **原始相对路径**：`assets/layouts/multiplayer/ingame/V1/1-position.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0288_1-position.png`
- **素材预览**：![UI-0288](08_ranking/UI-0288_1-position.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c22afa878c11...`)
- **分辨率**：77x77 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.9%, alpha 0..255）
- **视觉描述**：77×77 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #D7BD6C，RGBA 透明通道（半透明过渡像素占比 38.9%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0289 — `hash.png` [A级]

- **Asset ID**：`UI-0289`
- **原始文件名**：`hash.png`
- **原始相对路径**：`assets/img/ranking/1080/hash.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0289_hash.png`
- **素材预览**：![UI-0289](08_ranking/UI-0289_hash.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a7378db3eda9...`)
- **分辨率**：22x23 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 12.1%, alpha 0..255）
- **视觉描述**：22×23 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #935576，RGBA 透明通道（半透明过渡像素占比 12.1%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0290 — `pos-above.png` [A级]

- **Asset ID**：`UI-0290`
- **原始文件名**：`pos-above.png`
- **原始相对路径**：`assets/layouts/multiplayer/ingame/pos-above.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0290_pos-above.png`
- **素材预览**：![UI-0290](08_ranking/UI-0290_pos-above.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9c6098409c21...`)
- **分辨率**：465x42 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 26.2%, alpha 0..215）
- **视觉描述**：465×42 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #EE5A83，RGBA 透明通道（半透明过渡像素占比 26.2%, alpha 0..215））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerInGameLayer.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/pos-above.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0291 — `position-1.png` [A级]

- **Asset ID**：`UI-0291`
- **原始文件名**：`position-1.png`
- **原始相对路径**：`assets/layouts/multiplayer/ingame/position-1.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0291_position-1.png`
- **素材预览**：![UI-0291](08_ranking/UI-0291_position-1.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `60617b1f7a82...`)
- **分辨率**：66x93 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 45.2%, alpha 0..255）
- **视觉描述**：66×93 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #D2B364，RGBA 透明通道（半透明过渡像素占比 45.2%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerInGameLayer.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/position-1.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0292 — `result-leftrail.png` [A级]

- **Asset ID**：`UI-0292`
- **原始文件名**：`result-leftrail.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/result-leftrail.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0292_result-leftrail.png`
- **素材预览**：![UI-0292](08_ranking/UI-0292_result-leftrail.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2c343f55eed3...`)
- **分辨率**：20x249 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 5..90）
- **视觉描述**：20×249 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #453246，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 5..90））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0293 — `top-rank-icon.png` [A级]

- **Asset ID**：`UI-0293`
- **原始文件名**：`top-rank-icon.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/top-rank-icon.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0293_top-rank-icon.png`
- **素材预览**：![UI-0293](08_ranking/UI-0293_top-rank-icon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9b9ae372114b...`)
- **分辨率**：290x139 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 39.7%, alpha 0..255）
- **视觉描述**：290×139 PNG 横向长条/面板，深色/暗调元素（前景色均值 #8F1F54，RGBA 透明通道（半透明过渡像素占比 39.7%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0294 — `top_rank_bg_alpha_clamped.png` [A级]

- **Asset ID**：`UI-0294`
- **原始文件名**：`top_rank_bg_alpha_clamped.png`
- **原始相对路径**：`assets/img/ranking/top_rank_bg_alpha_clamped.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0294_top_rank_bg_alpha_clamped.png`
- **素材预览**：![UI-0294](08_ranking/UI-0294_top_rank_bg_alpha_clamped.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d179f1cdf2eb...`)
- **分辨率**：408x85 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 63.5%, alpha 0..204）
- **视觉描述**：408×85 PNG 横向长条/面板，深色/暗调元素（前景色均值 #B60953，RGBA 透明通道（半透明过渡像素占比 63.5%, alpha 0..204））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0295 — `winning_backchip.png` [A级]

- **Asset ID**：`UI-0295`
- **原始文件名**：`winning_backchip.png`
- **原始相对路径**：`assets/layouts/multiplayer/ingame/winning_backchip.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0295_winning_backchip.png`
- **素材预览**：![UI-0295](08_ranking/UI-0295_winning_backchip.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d1b034ed881a...`)
- **分辨率**：605x132 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 87.5%, alpha 0..249）
- **视觉描述**：605×132 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #B59E5E，RGBA 透明通道（半透明过渡像素占比 87.5%, alpha 0..249））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerInGameLayer.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0296 — `you-tag.png` [A级]

- **Asset ID**：`UI-0296`
- **原始文件名**：`you-tag.png`
- **原始相对路径**：`assets/layouts/multiplayer/results/you-tag.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0296_you-tag.png`
- **素材预览**：![UI-0296](08_ranking/UI-0296_you-tag.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `873ed861f296...`)
- **分辨率**：130x42 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 58.7%, alpha 0..255）
- **视觉描述**：130×42 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #96899E，RGBA 透明通道（半透明过渡像素占比 58.7%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerResultsContent.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0297 — `notif_host_icon.png` [B级]

- **Asset ID**：`UI-0297`
- **原始文件名**：`notif_host_icon.png`
- **原始相对路径**：`assets/layouts/multiplayer/notif_host_icon.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0297_notif_host_icon.png`
- **素材预览**：![UI-0297](08_ranking/UI-0297_notif_host_icon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `960a5ec5bcf7...`)
- **分辨率**：84x20 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 29.5%, alpha 0..255）
- **视觉描述**：84×20 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #CCC0CE，RGBA 透明通道（半透明过渡像素占比 29.5%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerPlayerIsHost.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0298 — `tag-host-others.png` [B级]

- **Asset ID**：`UI-0298`
- **原始文件名**：`tag-host-others.png`
- **原始相对路径**：`assets/layouts/multiplayer/tag-host-others.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0298_tag-host-others.png`
- **素材预览**：![UI-0298](08_ranking/UI-0298_tag-host-others.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5e294485755d...`)
- **分辨率**：74x20 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 26.2%, alpha 0..255）
- **视觉描述**：74×20 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DCCFDC，RGBA 透明通道（半透明过渡像素占比 26.2%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0299 — `tag-host-player1.png` [B级]

- **Asset ID**：`UI-0299`
- **原始文件名**：`tag-host-player1.png`
- **原始相对路径**：`assets/layouts/multiplayer/tag-host-player1.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0299_tag-host-player1.png`
- **素材预览**：![UI-0299](08_ranking/UI-0299_tag-host-player1.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `09cf1cd3f9fc...`)
- **分辨率**：67x20 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 27.0%, alpha 0..255）
- **视觉描述**：67×20 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DACEDB，RGBA 透明通道（半透明过渡像素占比 27.0%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0300 — `tag_hiscore.png` [B级]

- **Asset ID**：`UI-0300`
- **原始文件名**：`tag_hiscore.png`
- **原始相对路径**：`assets/layouts/multiplayer/tag_hiscore.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0300_tag_hiscore.png`
- **素材预览**：![UI-0300](08_ranking/UI-0300_tag_hiscore.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b41041af384b...`)
- **分辨率**：202x29 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 40.0%, alpha 0..255）
- **视觉描述**：202×29 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7B5487，RGBA 透明通道（半透明过渡像素占比 40.0%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/tag_hiscore.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0301 — `tag_pb.png` [B级]

- **Asset ID**：`UI-0301`
- **原始文件名**：`tag_pb.png`
- **原始相对路径**：`assets/layouts/multiplayer/tag_pb.png`
- **ZIP 中的相对路径**：`08_ranking/UI-0301_tag_pb.png`
- **素材预览**：![UI-0301](08_ranking/UI-0301_tag_pb.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4980188d5a2f...`)
- **分辨率**：193x27 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 35.0%, alpha 0..255）
- **视觉描述**：193×27 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #69639F，RGBA 透明通道（半透明过渡像素占比 35.0%, alpha 0..255））。
- **原游戏用途**：Multiplayer Results & Leaderboard 多人联机排名与实时名次（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Match Result / Leaderboard / Award Ceremony 冠亚季军名次卡与流光标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/tag_pb.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `09_buttons_and_icons/` — 核心交互按钮与功能图标 (Buttons & Icons)

### UI-0302 — `main_button.png` [S级]

- **Asset ID**：`UI-0302`
- **原始文件名**：`main_button.png`
- **原始相对路径**：`assets/layouts/mainmenu/main_button.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0302_main_button.png`
- **素材预览**：![UI-0302](09_buttons_and_icons/UI-0302_main_button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7eaec7182b6f...`)
- **分辨率**：492x150 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 28.5%, alpha 0..255）
- **视觉描述**：492×150 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #686172，RGBA 透明通道（半透明过渡像素占比 28.5%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 7 个 CSB 布局引用，示例: assets/layouts/mainmenu/ManageDownloads.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0333, UI-0334
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0303 — `main_course.png` [S级]

- **Asset ID**：`UI-0303`
- **原始文件名**：`main_course.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_course.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0303_main_course.png`
- **素材预览**：![UI-0303](09_buttons_and_icons/UI-0303_main_course.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `29bb1c643913...`)
- **分辨率**：726x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 33.2%, alpha 0..255）
- **视觉描述**：726×175 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7F7A82，RGBA 透明通道（半透明过渡像素占比 33.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0335, UI-0337
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0304 — `main_musicplay.png` [S级]

- **Asset ID**：`UI-0304`
- **原始文件名**：`main_musicplay.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_musicplay.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0304_main_musicplay.png`
- **素材预览**：![UI-0304](09_buttons_and_icons/UI-0304_main_musicplay.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a1b571a86dc2...`)
- **分辨率**：629x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.8%, alpha 0..255）
- **视觉描述**：629×175 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6E6974，RGBA 透明通道（半透明过渡像素占比 32.8%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0338
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0305 — `main_network.png` [S级]

- **Asset ID**：`UI-0305`
- **原始文件名**：`main_network.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_network.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0305_main_network.png`
- **素材预览**：![UI-0305](09_buttons_and_icons/UI-0305_main_network.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a577c0d55fb0...`)
- **分辨率**：381x174 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.7%, alpha 0..255）
- **视觉描述**：381×174 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7D7582，RGBA 透明通道（半透明过渡像素占比 32.7%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0339, UI-0340
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0306 — `arrow.png` [A级]

- **Asset ID**：`UI-0306`
- **原始文件名**：`arrow.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/update/arrow.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0306_arrow.png`
- **素材预览**：![UI-0306](09_buttons_and_icons/UI-0306_arrow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d96faf2b8f53...`)
- **分辨率**：64x80 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 80.1%, alpha 0..227）
- **视觉描述**：64×80 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #8F8F92，RGBA 透明通道（半透明过渡像素占比 80.1%, alpha 0..227））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/ContentUpdateDisplay.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0307
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0307 — `arrow_pressed.png` [A级]

- **Asset ID**：`UI-0307`
- **原始文件名**：`arrow_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/update/arrow_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0307_arrow_pressed.png`
- **素材预览**：![UI-0307](09_buttons_and_icons/UI-0307_arrow_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `86582f68534c...`)
- **分辨率**：64x80 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 80.1%, alpha 0..227）
- **视觉描述**：64×80 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #7D7D81，RGBA 透明通道（半透明过渡像素占比 80.1%, alpha 0..227））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/ContentUpdateDisplay.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0306
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0308 — `back_pressed.png` [A级]

- **Asset ID**：`UI-0308`
- **原始文件名**：`back_pressed.png`
- **原始相对路径**：`assets/layouts/1080/results/back_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0308_back_pressed.png`
- **素材预览**：![UI-0308](09_buttons_and_icons/UI-0308_back_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b60b261e684d...`)
- **分辨率**：324x102 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 48.2%, alpha 0..255）
- **视觉描述**：324×102 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #8D8891，RGBA 透明通道（半透明过渡像素占比 48.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0344
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0309 — `btn-back-onlinealt-backing.png` [A级]

- **Asset ID**：`UI-0309`
- **原始文件名**：`btn-back-onlinealt-backing.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/btn-back-onlinealt-backing.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0309_btn-back-onlinealt-backing.png`
- **素材预览**：![UI-0309](09_buttons_and_icons/UI-0309_btn-back-onlinealt-backing.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `83d0c46a5d3d...`)
- **分辨率**：213x62 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 10.0%, alpha 0..255）
- **视觉描述**：213×62 PNG 横向长条/面板，深色/暗调元素（前景色均值 #59515D，RGBA 透明通道（半透明过渡像素占比 10.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerVotingLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/btn-back-onlinealt-backing.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0310 — `btn-back-onlinealt-pressed.png` [A级]

- **Asset ID**：`UI-0310`
- **原始文件名**：`btn-back-onlinealt-pressed.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/btn-back-onlinealt-pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0310_btn-back-onlinealt-pressed.png`
- **素材预览**：![UI-0310](09_buttons_and_icons/UI-0310_btn-back-onlinealt-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7a5cdc114c27...`)
- **分辨率**：172x45 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 11.1%, alpha 0..255）
- **视觉描述**：172×45 PNG 横向长条/面板，深色/暗调元素（前景色均值 #42344C，RGBA 透明通道（半透明过渡像素占比 11.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerVotingLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0311；兼并重复路径: assets/img/multiplayer/btn-back-onlinealt-pressed.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0311 — `btn-back-onlinealt.png` [A级]

- **Asset ID**：`UI-0311`
- **原始文件名**：`btn-back-onlinealt.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/btn-back-onlinealt.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0311_btn-back-onlinealt.png`
- **素材预览**：![UI-0311](09_buttons_and_icons/UI-0311_btn-back-onlinealt.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `168c1259513c...`)
- **分辨率**：172x45 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 11.1%, alpha 0..255）
- **视觉描述**：172×45 PNG 横向长条/面板，深色/暗调元素（前景色均值 #453B53，RGBA 透明通道（半透明过渡像素占比 11.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerVotingLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0310；兼并重复路径: assets/img/multiplayer/btn-back-onlinealt.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0312 — `btn-share-pressed.png` [A级]

- **Asset ID**：`UI-0312`
- **原始文件名**：`btn-share-pressed.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/btn-share-pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0312_btn-share-pressed.png`
- **素材预览**：![UI-0312](09_buttons_and_icons/UI-0312_btn-share-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `beb030872c7f...`)
- **分辨率**：196x135 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 65.1%, alpha 0..255）
- **视觉描述**：196×135 PNG 横向长条/面板，深色/暗调元素（前景色均值 #4C4556，RGBA 透明通道（半透明过渡像素占比 65.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0313
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0313 — `btn-share.png` [A级]

- **Asset ID**：`UI-0313`
- **原始文件名**：`btn-share.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/btn-share.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0313_btn-share.png`
- **素材预览**：![UI-0313](09_buttons_and_icons/UI-0313_btn-share.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7e18884bab67...`)
- **分辨率**：196x135 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 65.1%, alpha 0..255）
- **视觉描述**：196×135 PNG 横向长条/面板，深色/暗调元素（前景色均值 #585261，RGBA 透明通道（半透明过渡像素占比 65.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0312
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0314 — `button_dual.png` [A级]

- **Asset ID**：`UI-0314`
- **原始文件名**：`button_dual.png`
- **原始相对路径**：`assets/layouts/dialog/button_dual.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0314_button_dual.png`
- **素材预览**：![UI-0314](09_buttons_and_icons/UI-0314_button_dual.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4dede2d4e9e6...`)
- **分辨率**：395x58 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.1%, alpha 0..255）
- **视觉描述**：395×58 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5F536C，RGBA 透明通道（半透明过渡像素占比 3.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0315, UI-0316
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0315 — `button_dual_disabled.png` [A级]

- **Asset ID**：`UI-0315`
- **原始文件名**：`button_dual_disabled.png`
- **原始相对路径**：`assets/layouts/dialog/button_dual_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0315_button_dual_disabled.png`
- **素材预览**：![UI-0315](09_buttons_and_icons/UI-0315_button_dual_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `466170efec29...`)
- **分辨率**：395x58 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.1%, alpha 0..255）
- **视觉描述**：395×58 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5A585C，RGBA 透明通道（半透明过渡像素占比 3.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0314, UI-0316
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0316 — `button_dual_pressed.png` [A级]

- **Asset ID**：`UI-0316`
- **原始文件名**：`button_dual_pressed.png`
- **原始相对路径**：`assets/layouts/dialog/button_dual_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0316_button_dual_pressed.png`
- **素材预览**：![UI-0316](09_buttons_and_icons/UI-0316_button_dual_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `20e5944eb150...`)
- **分辨率**：395x58 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.1%, alpha 0..255）
- **视觉描述**：395×58 PNG 横向长条/面板，深色/暗调元素（前景色均值 #4E3F5E，RGBA 透明通道（半透明过渡像素占比 3.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0314, UI-0315
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0317 — `button_friend_add.png` [A级]

- **Asset ID**：`UI-0317`
- **原始文件名**：`button_friend_add.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/button_friend_add.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0317_button_friend_add.png`
- **素材预览**：![UI-0317](09_buttons_and_icons/UI-0317_button_friend_add.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2ff507be42a6...`)
- **分辨率**：445x135 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255）
- **视觉描述**：445×135 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #645B6F，RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0318, UI-0319
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0318 — `button_friend_add_disabled.png` [A级]

- **Asset ID**：`UI-0318`
- **原始文件名**：`button_friend_add_disabled.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/button_friend_add_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0318_button_friend_add_disabled.png`
- **素材预览**：![UI-0318](09_buttons_and_icons/UI-0318_button_friend_add_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ebbb4e467ead...`)
- **分辨率**：445x135 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255）
- **视觉描述**：445×135 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #606060，RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0317, UI-0319
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0319 — `button_friend_add_pressed.png` [A级]

- **Asset ID**：`UI-0319`
- **原始文件名**：`button_friend_add_pressed.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/button_friend_add_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0319_button_friend_add_pressed.png`
- **素材预览**：![UI-0319](09_buttons_and_icons/UI-0319_button_friend_add_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5952979c9486...`)
- **分辨率**：445x135 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255）
- **视觉描述**：445×135 PNG 横向长条/面板，深色/暗调元素（前景色均值 #5B4B68，RGBA 透明通道（半透明过渡像素占比 38.3%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0317, UI-0318
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0320 — `button_pressed.png` [A级]

- **Asset ID**：`UI-0320`
- **原始文件名**：`button_pressed.png`
- **原始相对路径**：`assets/layouts/1080/pause/button_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0320_button_pressed.png`
- **素材预览**：![UI-0320](09_buttons_and_icons/UI-0320_button_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `00c88f6e0bfc...`)
- **分辨率**：404x107 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 31.4%, alpha 0..255）
- **视觉描述**：404×107 PNG 横向长条/面板，深色/暗调元素（前景色均值 #4F405F，RGBA 透明通道（半透明过渡像素占比 31.4%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/PauseOverlay.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0321 — `button_secondary.png` [A级]

- **Asset ID**：`UI-0321`
- **原始文件名**：`button_secondary.png`
- **原始相对路径**：`assets/layouts/dialog/button_secondary.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0321_button_secondary.png`
- **素材预览**：![UI-0321](09_buttons_and_icons/UI-0321_button_secondary.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `525d615b5bcb...`)
- **分辨率**：784x58 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.3%, alpha 0..255）
- **视觉描述**：784×58 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #F4F3F5，RGBA 透明通道（半透明过渡像素占比 3.3%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0322
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0322 — `button_secondary_pressed.png` [A级]

- **Asset ID**：`UI-0322`
- **原始文件名**：`button_secondary_pressed.png`
- **原始相对路径**：`assets/layouts/dialog/button_secondary_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0322_button_secondary_pressed.png`
- **素材预览**：![UI-0322](09_buttons_and_icons/UI-0322_button_secondary_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `61fad7548087...`)
- **分辨率**：1176x88 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.3%, alpha 0..255）
- **视觉描述**：1176×88 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DAD9DB，RGBA 透明通道（半透明过渡像素占比 3.3%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0321
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0323 — `button_side.png` [A级]

- **Asset ID**：`UI-0323`
- **原始文件名**：`button_side.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/button_side.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0323_button_side.png`
- **素材预览**：![UI-0323](09_buttons_and_icons/UI-0323_button_side.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0ab2ea7fc83e...`)
- **分辨率**：239x122 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 41.2%, alpha 0..255）
- **视觉描述**：239×122 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #ADADAE，RGBA 透明通道（半透明过渡像素占比 41.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0324, UI-0325
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0324 — `button_side_disabled.png` [A级]

- **Asset ID**：`UI-0324`
- **原始文件名**：`button_side_disabled.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/button_side_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0324_button_side_disabled.png`
- **素材预览**：![UI-0324](09_buttons_and_icons/UI-0324_button_side_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1fac275926a0...`)
- **分辨率**：239x122 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 41.2%, alpha 0..255）
- **视觉描述**：239×122 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7E7E7E，RGBA 透明通道（半透明过渡像素占比 41.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0323, UI-0325
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0325 — `button_side_pressed.png` [A级]

- **Asset ID**：`UI-0325`
- **原始文件名**：`button_side_pressed.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/button_side_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0325_button_side_pressed.png`
- **素材预览**：![UI-0325](09_buttons_and_icons/UI-0325_button_side_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4121bac216ff...`)
- **分辨率**：239x122 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 41.2%, alpha 0..255）
- **视觉描述**：239×122 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #99979B，RGBA 透明通道（半透明过渡像素占比 41.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0323, UI-0324
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0326 — `button_single.png` [A级]

- **Asset ID**：`UI-0326`
- **原始文件名**：`button_single.png`
- **原始相对路径**：`assets/layouts/dialog/button_single.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0326_button_single.png`
- **素材预览**：![UI-0326](09_buttons_and_icons/UI-0326_button_single.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `9ad78f0553d4...`)
- **分辨率**：788x58 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255）
- **视觉描述**：788×58 PNG 横向长条/面板，深色/暗调元素（前景色均值 #524C6B，RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0327, UI-0328
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0327 — `button_single_disabled.png` [A级]

- **Asset ID**：`UI-0327`
- **原始文件名**：`button_single_disabled.png`
- **原始相对路径**：`assets/layouts/dialog/button_single_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0327_button_single_disabled.png`
- **素材预览**：![UI-0327](09_buttons_and_icons/UI-0327_button_single_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `908a8b6a7081...`)
- **分辨率**：788x58 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255）
- **视觉描述**：788×58 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #646464，RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0326, UI-0328
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0328 — `button_single_pressed.png` [A级]

- **Asset ID**：`UI-0328`
- **原始文件名**：`button_single_pressed.png`
- **原始相对路径**：`assets/layouts/dialog/button_single_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0328_button_single_pressed.png`
- **素材预览**：![UI-0328](09_buttons_and_icons/UI-0328_button_single_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `84a5ef3754f9...`)
- **分辨率**：788x58 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255）
- **视觉描述**：788×58 PNG 横向长条/面板，深色/暗调元素（前景色均值 #41395E，RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0326, UI-0327
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0329 — `event-parallel-pressed.png` [A级]

- **Asset ID**：`UI-0329`
- **原始文件名**：`event-parallel-pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/event-parallel-pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0329_event-parallel-pressed.png`
- **素材预览**：![UI-0329](09_buttons_and_icons/UI-0329_event-parallel-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a07aec6d01d6...`)
- **分辨率**：174x174 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 23.2%, alpha 0..255）
- **视觉描述**：174×174 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #5B72BE，RGBA 透明通道（半透明过渡像素占比 23.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/world/map/MapNodeParallel.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0330
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0330 — `event-parallel.png` [A级]

- **Asset ID**：`UI-0330`
- **原始文件名**：`event-parallel.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/event-parallel.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0330_event-parallel.png`
- **素材预览**：![UI-0330](09_buttons_and_icons/UI-0330_event-parallel.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `eb7c7cd1a922...`)
- **分辨率**：174x174 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 23.2%, alpha 0..255）
- **视觉描述**：174×174 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #4C5C97，RGBA 透明通道（半透明过渡像素占比 23.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/world/map/MapNodeParallel.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0329
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0331 — `event_button_purple.png` [A级]

- **Asset ID**：`UI-0331`
- **原始文件名**：`event_button_purple.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/event_button_purple.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0331_event_button_purple.png`
- **素材预览**：![UI-0331](09_buttons_and_icons/UI-0331_event_button_purple.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `99b6af0362cd...`)
- **分辨率**：319x319 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 39.9%, alpha 0..255）
- **视觉描述**：319×319 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #766D9E，RGBA 透明通道（半透明过渡像素占比 39.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 4 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0332
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0332 — `event_button_purple_pressed.png` [A级]

- **Asset ID**：`UI-0332`
- **原始文件名**：`event_button_purple_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/event_button_purple_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0332_event_button_purple_pressed.png`
- **素材预览**：![UI-0332](09_buttons_and_icons/UI-0332_event_button_purple_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `06f2fbada49f...`)
- **分辨率**：319x319 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 39.9%, alpha 0..255）
- **视觉描述**：319×319 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #7F72AC，RGBA 透明通道（半透明过渡像素占比 39.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 4 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0331
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0333 — `main_button_disabled.png` [A级]

- **Asset ID**：`UI-0333`
- **原始文件名**：`main_button_disabled.png`
- **原始相对路径**：`assets/layouts/mainmenu/main_button_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0333_main_button_disabled.png`
- **素材预览**：![UI-0333](09_buttons_and_icons/UI-0333_main_button_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `8315306b4ae5...`)
- **分辨率**：492x150 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 28.4%, alpha 0..255）
- **视觉描述**：492×150 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6E6C70，RGBA 透明通道（半透明过渡像素占比 28.4%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 5 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/AccountLogin.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0302, UI-0334
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0334 — `main_button_pressed.png` [A级]

- **Asset ID**：`UI-0334`
- **原始文件名**：`main_button_pressed.png`
- **原始相对路径**：`assets/layouts/mainmenu/main_button_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0334_main_button_pressed.png`
- **素材预览**：![UI-0334](09_buttons_and_icons/UI-0334_main_button_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f25ba39bde74...`)
- **分辨率**：492x150 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 28.4%, alpha 0..255）
- **视觉描述**：492×150 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5F576A，RGBA 透明通道（半透明过渡像素占比 28.4%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 7 个 CSB 布局引用，示例: assets/layouts/mainmenu/ManageDownloads.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0302, UI-0333
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0335 — `main_course_disabled.png` [A级]

- **Asset ID**：`UI-0335`
- **原始文件名**：`main_course_disabled.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_course_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0335_main_course_disabled.png`
- **素材预览**：![UI-0335](09_buttons_and_icons/UI-0335_main_course_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0c3979a3d18e...`)
- **分辨率**：726x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 33.2%, alpha 0..255）
- **视觉描述**：726×175 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #706F71，RGBA 透明通道（半透明过渡像素占比 33.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0303, UI-0337
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0336 — `main_course_disabled_pressed.png` [A级]

- **Asset ID**：`UI-0336`
- **原始文件名**：`main_course_disabled_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_course_disabled_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0336_main_course_disabled_pressed.png`
- **素材预览**：![UI-0336](09_buttons_and_icons/UI-0336_main_course_disabled_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `77c5469e6394...`)
- **分辨率**：726x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 33.2%, alpha 0..255）
- **视觉描述**：726×175 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #616061，RGBA 透明通道（半透明过渡像素占比 33.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0337 — `main_course_pressed.png` [A级]

- **Asset ID**：`UI-0337`
- **原始文件名**：`main_course_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_course_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0337_main_course_pressed.png`
- **素材预览**：![UI-0337](09_buttons_and_icons/UI-0337_main_course_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5384cc6a925d...`)
- **分辨率**：726x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 33.2%, alpha 0..255）
- **视觉描述**：726×175 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #776D7B，RGBA 透明通道（半透明过渡像素占比 33.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0303, UI-0335
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0338 — `main_musicplay_pressed.png` [A级]

- **Asset ID**：`UI-0338`
- **原始文件名**：`main_musicplay_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_musicplay_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0338_main_musicplay_pressed.png`
- **素材预览**：![UI-0338](09_buttons_and_icons/UI-0338_main_musicplay_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a8e7ac60cfed...`)
- **分辨率**：629x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.8%, alpha 0..255）
- **视觉描述**：629×175 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #655A6C，RGBA 透明通道（半透明过渡像素占比 32.8%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0304
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0339 — `main_network_disabled.png` [A级]

- **Asset ID**：`UI-0339`
- **原始文件名**：`main_network_disabled.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_network_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0339_main_network_disabled.png`
- **素材预览**：![UI-0339](09_buttons_and_icons/UI-0339_main_network_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d4c6d7e98ee6...`)
- **分辨率**：381x174 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.7%, alpha 0..255）
- **视觉描述**：381×174 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6B6A6C，RGBA 透明通道（半透明过渡像素占比 32.7%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0305, UI-0340
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0340 — `main_network_pressed.png` [A级]

- **Asset ID**：`UI-0340`
- **原始文件名**：`main_network_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_network_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0340_main_network_pressed.png`
- **素材预览**：![UI-0340](09_buttons_and_icons/UI-0340_main_network_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `40f5e3e01a0b...`)
- **分辨率**：381x174 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.7%, alpha 0..255）
- **视觉描述**：381×174 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #705E78，RGBA 透明通道（半透明过渡像素占比 32.7%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0305, UI-0339
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0341 — `Remove.png` [A级]

- **Asset ID**：`UI-0341`
- **原始文件名**：`Remove.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/Remove.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0341_Remove.png`
- **素材预览**：![UI-0341](09_buttons_and_icons/UI-0341_Remove.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5dfdb68bd1a6...`)
- **分辨率**：65x65 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 73.5%, alpha 0..255）
- **视觉描述**：65×65 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #534F58，RGBA 透明通道（半透明过渡像素占比 73.5%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/FriendUserCell.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/1080/delete_friend.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0342 — `skip-vote-pressed.png` [A级]

- **Asset ID**：`UI-0342`
- **原始文件名**：`skip-vote-pressed.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/skip-vote-pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0342_skip-vote-pressed.png`
- **素材预览**：![UI-0342](09_buttons_and_icons/UI-0342_skip-vote-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5775f8610830...`)
- **分辨率**：405x120 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.0%, alpha 0..255）
- **视觉描述**：405×120 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5C5365，RGBA 透明通道（半透明过渡像素占比 47.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0343
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0343 — `skip-vote.png` [A级]

- **Asset ID**：`UI-0343`
- **原始文件名**：`skip-vote.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/skip-vote.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0343_skip-vote.png`
- **素材预览**：![UI-0343](09_buttons_and_icons/UI-0343_skip-vote.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `776aa0dcf86b...`)
- **分辨率**：405x120 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.0%, alpha 0..255）
- **视觉描述**：405×120 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5D5668，RGBA 透明通道（半透明过渡像素占比 47.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0342
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0344 — `back.png` [B级]

- **Asset ID**：`UI-0344`
- **原始文件名**：`back.png`
- **原始相对路径**：`assets/layouts/1080/results/back.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0344_back.png`
- **素材预览**：![UI-0344](09_buttons_and_icons/UI-0344_back.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `855d2bb2cc20...`)
- **分辨率**：324x102 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 48.2%, alpha 0..255）
- **视觉描述**：324×102 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #97939B，RGBA 透明通道（半透明过渡像素占比 48.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/Results.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0308
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0345 — `btn-ready-pressed.png` [B级]

- **Asset ID**：`UI-0345`
- **原始文件名**：`btn-ready-pressed.png`
- **原始相对路径**：`assets/layouts/multiplayer/btn-ready-pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0345_btn-ready-pressed.png`
- **素材预览**：![UI-0345](09_buttons_and_icons/UI-0345_btn-ready-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `eafcb54a1622...`)
- **分辨率**：384x57 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.5%, alpha 0..255）
- **视觉描述**：384×57 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #796E7E，RGBA 透明通道（半透明过渡像素占比 47.5%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerReadyUpLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0347；兼并重复路径: assets/img/multiplayer/btn-ready-pressed.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0346 — `btn-ready-unready.png` [B级]

- **Asset ID**：`UI-0346`
- **原始文件名**：`btn-ready-unready.png`
- **原始相对路径**：`assets/layouts/multiplayer/btn-ready-unready.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0346_btn-ready-unready.png`
- **素材预览**：![UI-0346](09_buttons_and_icons/UI-0346_btn-ready-unready.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ef6642029405...`)
- **分辨率**：384x57 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 73.4%, alpha 0..179）
- **视觉描述**：384×57 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7E7484，RGBA 透明通道（半透明过渡像素占比 73.4%, alpha 0..179））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerReadyUpLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/btn-ready-unready.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0347 — `btn-ready.png` [B级]

- **Asset ID**：`UI-0347`
- **原始文件名**：`btn-ready.png`
- **原始相对路径**：`assets/layouts/multiplayer/btn-ready.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0347_btn-ready.png`
- **素材预览**：![UI-0347](09_buttons_and_icons/UI-0347_btn-ready.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `17626674af2f...`)
- **分辨率**：384x57 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.5%, alpha 0..255）
- **视觉描述**：384×57 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7D7384，RGBA 透明通道（半透明过渡像素占比 47.5%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerReadyUpLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0345；兼并重复路径: assets/img/multiplayer/btn-ready.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0348 — `check-box-tick.png` [B级]

- **Asset ID**：`UI-0348`
- **原始文件名**：`check-box-tick.png`
- **原始相对路径**：`assets/layouts/1080/network/check-box-tick.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0348_check-box-tick.png`
- **素材预览**：![UI-0348](09_buttons_and_icons/UI-0348_check-box-tick.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `92a9dc63a6fe...`)
- **分辨率**：36x36 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 7.0%, alpha 0..255）
- **视觉描述**：36×36 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #575060，RGBA 透明通道（半透明过渡像素占比 7.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/TOSAgreementContentsWithCheckbox.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0349 — `check-box.png` [B级]

- **Asset ID**：`UI-0349`
- **原始文件名**：`check-box.png`
- **原始相对路径**：`assets/layouts/1080/network/check-box.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0349_check-box.png`
- **素材预览**：![UI-0349](09_buttons_and_icons/UI-0349_check-box.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `bdcee5dec018...`)
- **分辨率**：36x36 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..128）
- **视觉描述**：36×36 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #575060，RGBA 透明通道（半透明过渡像素占比 32.4%, alpha 0..128））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/TOSAgreementContentsWithCheckbox.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0350 — `close.png` [B级]

- **Asset ID**：`UI-0350`
- **原始文件名**：`close.png`
- **原始相对路径**：`assets/layouts/mainmenu/close.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0350_close.png`
- **素材预览**：![UI-0350](09_buttons_and_icons/UI-0350_close.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `dd0144bb6d3d...`)
- **分辨率**：102x103 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.3%, alpha 0..255）
- **视觉描述**：102×103 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 9.3%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 7 个 CSB 布局引用，示例: assets/layouts/mainmenu/CharacterSelect.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0351
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0351 — `close_pressed.png` [B级]

- **Asset ID**：`UI-0351`
- **原始文件名**：`close_pressed.png`
- **原始相对路径**：`assets/layouts/mainmenu/close_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0351_close_pressed.png`
- **素材预览**：![UI-0351](09_buttons_and_icons/UI-0351_close_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `cde721e5be92...`)
- **分辨率**：102x103 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 76.0%, alpha 0..255）
- **视觉描述**：102×103 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 76.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 7 个 CSB 布局引用，示例: assets/layouts/mainmenu/CharacterSelect.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0350
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0352 — `cloudsync.png` [B级]

- **Asset ID**：`UI-0352`
- **原始文件名**：`cloudsync.png`
- **原始相对路径**：`assets/layouts/1080/network/cloudsync.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0352_cloudsync.png`
- **素材预览**：![UI-0352](09_buttons_and_icons/UI-0352_cloudsync.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `411c85ed83f7...`)
- **分辨率**：429x130 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.6%, alpha 0..255）
- **视觉描述**：429×130 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #5E5569，RGBA 透明通道（半透明过渡像素占比 38.6%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0353；兼并重复路径: assets/layouts/1080/mainmenu/more/cloudsync.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0353 — `cloudsync_pressed.png` [B级]

- **Asset ID**：`UI-0353`
- **原始文件名**：`cloudsync_pressed.png`
- **原始相对路径**：`assets/layouts/1080/network/cloudsync_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0353_cloudsync_pressed.png`
- **素材预览**：![UI-0353](09_buttons_and_icons/UI-0353_cloudsync_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ebdd78995030...`)
- **分辨率**：429x130 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.6%, alpha 0..255）
- **视觉描述**：429×130 PNG 横向长条/面板，深色/暗调元素（前景色均值 #574864，RGBA 透明通道（半透明过渡像素占比 38.6%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0352；兼并重复路径: assets/layouts/1080/mainmenu/more/cloudsync_pressed.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0354 — `help_button.png` [B级]

- **Asset ID**：`UI-0354`
- **原始文件名**：`help_button.png`
- **原始相对路径**：`assets/layouts/mainmenu/help_button.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0354_help_button.png`
- **素材预览**：![UI-0354](09_buttons_and_icons/UI-0354_help_button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `95a34ed901ec...`)
- **分辨率**：116x117 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 8.2%, alpha 0..255）
- **视觉描述**：116×117 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 8.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 4 个 CSB 布局引用，示例: assets/layouts/finale/FinaleOverviewLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0355；兼并重复路径: assets/img/multiplayer/help_button.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0355 — `help_button_pressed.png` [B级]

- **Asset ID**：`UI-0355`
- **原始文件名**：`help_button_pressed.png`
- **原始相对路径**：`assets/layouts/mainmenu/help_button_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0355_help_button_pressed.png`
- **素材预览**：![UI-0355](09_buttons_and_icons/UI-0355_help_button_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e8b4e2cf0207...`)
- **分辨率**：116x117 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 43.8%, alpha 0..255）
- **视觉描述**：116×117 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 43.8%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/finale/FinaleOverviewLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0354；兼并重复路径: assets/img/multiplayer/help_button_pressed.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0356 — `icon_back.png` [B级]

- **Asset ID**：`UI-0356`
- **原始文件名**：`icon_back.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/icon_back.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0356_icon_back.png`
- **素材预览**：![UI-0356](09_buttons_and_icons/UI-0356_icon_back.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ee16edf3a385...`)
- **分辨率**：150x150 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 28.4%, alpha 0..255）
- **视觉描述**：150×150 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #5C4B6A，RGBA 透明通道（半透明过渡像素占比 28.4%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 4 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/CharaV2Cell.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0357
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0357 — `icon_back_pressed.png` [B级]

- **Asset ID**：`UI-0357`
- **原始文件名**：`icon_back_pressed.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/icon_back_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0357_icon_back_pressed.png`
- **素材预览**：![UI-0357](09_buttons_and_icons/UI-0357_icon_back_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `24d681ff2e61...`)
- **分辨率**：150x150 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 28.2%, alpha 0..255）
- **视觉描述**：150×150 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #4D6367，RGBA 透明通道（半透明过渡像素占比 28.2%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 4 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/CharaV2Cell.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0356
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0358 — `main_more.png` [B级]

- **Asset ID**：`UI-0358`
- **原始文件名**：`main_more.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_more.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0358_main_more.png`
- **素材预览**：![UI-0358](09_buttons_and_icons/UI-0358_main_more.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c7853c823fff...`)
- **分辨率**：406x174 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 31.9%, alpha 0..255）
- **视觉描述**：406×174 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #7C7683，RGBA 透明通道（半透明过渡像素占比 31.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0359, UI-0360
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0359 — `main_more_disabled.png` [B级]

- **Asset ID**：`UI-0359`
- **原始文件名**：`main_more_disabled.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_more_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0359_main_more_disabled.png`
- **素材预览**：![UI-0359](09_buttons_and_icons/UI-0359_main_more_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4599bafcb2ce...`)
- **分辨率**：406x174 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 31.9%, alpha 0..255）
- **视觉描述**：406×174 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6B6A6C，RGBA 透明通道（半透明过渡像素占比 31.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0358, UI-0360
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0360 — `main_more_pressed.png` [B级]

- **Asset ID**：`UI-0360`
- **原始文件名**：`main_more_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_more_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0360_main_more_pressed.png`
- **素材预览**：![UI-0360](09_buttons_and_icons/UI-0360_main_more_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `08a15a853809...`)
- **分辨率**：406x174 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 31.9%, alpha 0..255）
- **视觉描述**：406×174 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #72637B，RGBA 透明通道（半透明过渡像素占比 31.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0358, UI-0359
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0361 — `main_story.png` [B级]

- **Asset ID**：`UI-0361`
- **原始文件名**：`main_story.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_story.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0361_main_story.png`
- **素材预览**：![UI-0361](09_buttons_and_icons/UI-0361_main_story.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7ea9772d439e...`)
- **分辨率**：635x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 34.1%, alpha 0..255）
- **视觉描述**：635×175 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #665E68，RGBA 透明通道（半透明过渡像素占比 34.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0362, UI-0363
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0362 — `main_story_disabled.png` [B级]

- **Asset ID**：`UI-0362`
- **原始文件名**：`main_story_disabled.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_story_disabled.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0362_main_story_disabled.png`
- **素材预览**：![UI-0362](09_buttons_and_icons/UI-0362_main_story_disabled.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b34ab7572585...`)
- **分辨率**：635x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 34.1%, alpha 0..255）
- **视觉描述**：635×175 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #575557，RGBA 透明通道（半透明过渡像素占比 34.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`disabled`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0361, UI-0363
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0363 — `main_story_pressed.png` [B级]

- **Asset ID**：`UI-0363`
- **原始文件名**：`main_story_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/main_story_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0363_main_story_pressed.png`
- **素材预览**：![UI-0363](09_buttons_and_icons/UI-0363_main_story_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `56d8b0b0b6fd...`)
- **分辨率**：635x175 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 34.1%, alpha 0..255）
- **视觉描述**：635×175 PNG 横向长条/面板，深色/暗调元素（前景色均值 #5B4C5E，RGBA 透明通道（半透明过渡像素占比 34.1%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0361, UI-0362
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0364 — `online-btn-close-press.png` [B级]

- **Asset ID**：`UI-0364`
- **原始文件名**：`online-btn-close-press.png`
- **原始相对路径**：`assets/layouts/multiplayer/online-btn-close-press.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0364_online-btn-close-press.png`
- **素材预览**：![UI-0364](09_buttons_and_icons/UI-0364_online-btn-close-press.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `fe2e17ef0ce9...`)
- **分辨率**：174x67 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 31.8%, alpha 0..255）
- **视觉描述**：174×67 PNG 横向长条/面板，深色/暗调元素（前景色均值 #392E4D，RGBA 透明通道（半透明过渡像素占比 31.8%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0365 — `online-btn-close.png` [B级]

- **Asset ID**：`UI-0365`
- **原始文件名**：`online-btn-close.png`
- **原始相对路径**：`assets/layouts/multiplayer/online-btn-close.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0365_online-btn-close.png`
- **素材预览**：![UI-0365](09_buttons_and_icons/UI-0365_online-btn-close.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2fe38736c7bd...`)
- **分辨率**：174x67 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 31.3%, alpha 0..255）
- **视觉描述**：174×67 PNG 横向长条/面板，深色/暗调元素（前景色均值 #514862，RGBA 透明通道（半透明过渡像素占比 31.3%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/online-btn-close.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0366 — `online-sync-btn.png` [B级]

- **Asset ID**：`UI-0366`
- **原始文件名**：`online-sync-btn.png`
- **原始相对路径**：`assets/layouts/multiplayer/online-sync-btn.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0366_online-sync-btn.png`
- **素材预览**：![UI-0366](09_buttons_and_icons/UI-0366_online-sync-btn.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `91f8b80444c9...`)
- **分辨率**：61x61 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 4.8%, alpha 0..255）
- **视觉描述**：61×61 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #83ACE5，RGBA 透明通道（半透明过渡像素占比 4.8%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0367 — `profile.png` [B级]

- **Asset ID**：`UI-0367`
- **原始文件名**：`profile.png`
- **原始相对路径**：`assets/layouts/1080/network/profile.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0367_profile.png`
- **素材预览**：![UI-0367](09_buttons_and_icons/UI-0367_profile.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `391f5edfd0f9...`)
- **分辨率**：429x130 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.4%, alpha 0..255）
- **视觉描述**：429×130 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #615A6A，RGBA 透明通道（半透明过渡像素占比 38.4%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0368
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0368 — `profile_pressed.png` [B级]

- **Asset ID**：`UI-0368`
- **原始文件名**：`profile_pressed.png`
- **原始相对路径**：`assets/layouts/1080/network/profile_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0368_profile_pressed.png`
- **素材预览**：![UI-0368](09_buttons_and_icons/UI-0368_profile_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `13ead6752c09...`)
- **分辨率**：429x130 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.4%, alpha 0..255）
- **视觉描述**：429×130 PNG 横向长条/面板，深色/暗调元素（前景色均值 #5C5166，RGBA 透明通道（半透明过渡像素占比 38.4%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/LoggedInNetwork.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0367
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0369 — `world_offline.png` [B级]

- **Asset ID**：`UI-0369`
- **原始文件名**：`world_offline.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/world_offline.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0369_world_offline.png`
- **素材预览**：![UI-0369](09_buttons_and_icons/UI-0369_world_offline.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6fbc6003fd86...`)
- **分辨率**：463x464 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 16.0%, alpha 0..255）
- **视觉描述**：463×464 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #4F474C，RGBA 透明通道（半透明过渡像素占比 16.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0370
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0370 — `world_offline_pressed.png` [B级]

- **Asset ID**：`UI-0370`
- **原始文件名**：`world_offline_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/world_offline_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0370_world_offline_pressed.png`
- **素材预览**：![UI-0370](09_buttons_and_icons/UI-0370_world_offline_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `df2484665863...`)
- **分辨率**：463x464 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 16.0%, alpha 0..255）
- **视觉描述**：463×464 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #484146，RGBA 透明通道（半透明过渡像素占比 16.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0369
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0371 — `world_pressed.png` [B级]

- **Asset ID**：`UI-0371`
- **原始文件名**：`world_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/world_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0371_world_pressed.png`
- **素材预览**：![UI-0371](09_buttons_and_icons/UI-0371_world_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `8fc9ab40d48d...`)
- **分辨率**：463x464 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 16.0%, alpha 0..255）
- **视觉描述**：463×464 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #533C46，RGBA 透明通道（半透明过渡像素占比 16.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0372 — `world_resume.png` [B级]

- **Asset ID**：`UI-0372`
- **原始文件名**：`world_resume.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/world_resume.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0372_world_resume.png`
- **素材预览**：![UI-0372](09_buttons_and_icons/UI-0372_world_resume.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `30ac0c32fbf3...`)
- **分辨率**：273x137 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.3%, alpha 0..251）
- **视觉描述**：273×137 PNG 横向长条/面板，深色/暗调元素（前景色均值 #2F2B2D，RGBA 透明通道（半透明过渡像素占比 54.3%, alpha 0..251））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0373
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0373 — `world_resume_pressed.png` [B级]

- **Asset ID**：`UI-0373`
- **原始文件名**：`world_resume_pressed.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/world_resume_pressed.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0373_world_resume_pressed.png`
- **素材预览**：![UI-0373](09_buttons_and_icons/UI-0373_world_resume_pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4dda8038e715...`)
- **分辨率**：273x137 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.3%, alpha 0..251）
- **视觉描述**：273×137 PNG 横向长条/面板，深色/暗调元素（前景色均值 #211E1F，RGBA 透明通道（半透明过渡像素占比 54.3%, alpha 0..251））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0372
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0374 — `world_reward_divider.png` [B级]

- **Asset ID**：`UI-0374`
- **原始文件名**：`world_reward_divider.png`
- **原始相对路径**：`assets/layouts/results/world_reward_divider.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0374_world_reward_divider.png`
- **素材预览**：![UI-0374](09_buttons_and_icons/UI-0374_world_reward_divider.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5afd4a9e2ac9...`)
- **分辨率**：7x41 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 30.0%, alpha 0..255）
- **视觉描述**：7×41 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #7C7D94，RGBA 透明通道（半透明过渡像素占比 30.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/WorldReward.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0375 — `world_reward_fragment_container.png` [B级]

- **Asset ID**：`UI-0375`
- **原始文件名**：`world_reward_fragment_container.png`
- **原始相对路径**：`assets/layouts/results/world_reward_fragment_container.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0375_world_reward_fragment_container.png`
- **素材预览**：![UI-0375](09_buttons_and_icons/UI-0375_world_reward_fragment_container.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `06e3c3cc2658...`)
- **分辨率**：213x58 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.5%, alpha 0..255）
- **视觉描述**：213×58 PNG 横向长条/面板，深色/暗调元素（前景色均值 #003B53，RGBA 透明通道（半透明过渡像素占比 5.5%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/results/WorldReward.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0376 — `world_text.png` [B级]

- **Asset ID**：`UI-0376`
- **原始文件名**：`world_text.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/world_text.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0376_world_text.png`
- **素材预览**：![UI-0376](09_buttons_and_icons/UI-0376_world_text.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `36fa27a110d8...`)
- **分辨率**：376x98 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 83.9%, alpha 0..255）
- **视觉描述**：376×98 PNG 横向长条/面板，深色/暗调元素（前景色均值 #5C5058，RGBA 透明通道（半透明过渡像素占比 83.9%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/MainMenu.csb）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0377 — `world_text_offline.png` [B级]

- **Asset ID**：`UI-0377`
- **原始文件名**：`world_text_offline.png`
- **原始相对路径**：`assets/layouts/1080/mainmenu/world_text_offline.png`
- **ZIP 中的相对路径**：`09_buttons_and_icons/UI-0377_world_text_offline.png`
- **素材预览**：![UI-0377](09_buttons_and_icons/UI-0377_world_text_offline.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `ed17023aebd8...`)
- **分辨率**：376x98 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 84.0%, alpha 0..255）
- **视觉描述**：376×98 PNG 横向长条/面板，深色/暗调元素（前景色均值 #4D484D，RGBA 透明通道（半透明过渡像素占比 84.0%, alpha 0..255））。
- **原游戏用途**：Main Menu / Dialog / Lobby 通用交互按钮与功能图标（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：导播/裁判端参照控件、选区高亮按钮与状态图标
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `10_frames_and_panels/` — 弹窗框架、面板底板与卡片 (Frames & Panels)

### UI-0378 — `dialogbase.png` [S级]

- **Asset ID**：`UI-0378`
- **原始文件名**：`dialogbase.png`
- **原始相对路径**：`assets/layouts/dialog/dialogbase.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0378_dialogbase.png`
- **素材预览**：![UI-0378](10_frames_and_panels/UI-0378_dialogbase.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `11f63730104f...`)
- **分辨率**：801x691 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.5%, alpha 0..255）
- **视觉描述**：801×691 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #DBD9DD，RGBA 透明通道（半透明过渡像素占比 3.5%, alpha 0..255））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0379 — `dialogtop.png` [S级]

- **Asset ID**：`UI-0379`
- **原始文件名**：`dialogtop.png`
- **原始相对路径**：`assets/layouts/dialog/dialogtop.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0379_dialogtop.png`
- **素材预览**：![UI-0379](10_frames_and_panels/UI-0379_dialogtop.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `3e5ffeefd87f...`)
- **分辨率**：801x159 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 59.2%, alpha 0..255）
- **视觉描述**：801×159 PNG 横向长条/面板，深色/暗调元素（前景色均值 #4E415D，RGBA 透明通道（半透明过渡像素占比 59.2%, alpha 0..255））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/Dialog.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0380 — `sidedialog_bottom.png` [S级]

- **Asset ID**：`UI-0380`
- **原始文件名**：`sidedialog_bottom.png`
- **原始相对路径**：`assets/layouts/dialog/side/sidedialog_bottom.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0380_sidedialog_bottom.png`
- **素材预览**：![UI-0380](10_frames_and_panels/UI-0380_sidedialog_bottom.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `11790df69b88...`)
- **分辨率**：219x541 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 80.7%, alpha 0..234）
- **视觉描述**：219×541 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #403851，RGBA 透明通道（半透明过渡像素占比 80.7%, alpha 0..234））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/side/SideDialog.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0381 — `sidedialog_top.png` [S级]

- **Asset ID**：`UI-0381`
- **原始文件名**：`sidedialog_top.png`
- **原始相对路径**：`assets/layouts/dialog/side/sidedialog_top.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0381_sidedialog_top.png`
- **素材预览**：![UI-0381](10_frames_and_panels/UI-0381_sidedialog_top.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5ad1fde3cf4b...`)
- **分辨率**：756x964 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 2.4%, alpha 0..255）
- **视觉描述**：756×964 PNG 矩形界面部件，深色/暗调元素（前景色均值 #544D65，RGBA 透明通道（半透明过渡像素占比 2.4%, alpha 0..255））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/side/SideDialog.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0382 — `search-player-banner.png` [A级]

- **Asset ID**：`UI-0382`
- **原始文件名**：`search-player-banner.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/search-player-banner.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0382_search-player-banner.png`
- **素材预览**：![UI-0382](10_frames_and_panels/UI-0382_search-player-banner.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `cb710b3bd043...`)
- **分辨率**：901x110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.8%, alpha 0..255）
- **视觉描述**：901×110 PNG 横向长条/面板，深色/暗调元素（前景色均值 #523E5A，RGBA 透明通道（半透明过渡像素占比 9.8%, alpha 0..255））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0383 — `search-text-backing-highlight.png` [A级]

- **Asset ID**：`UI-0383`
- **原始文件名**：`search-text-backing-highlight.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/search-text-backing-highlight.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0383_search-text-backing-highlight.png`
- **素材预览**：![UI-0383](10_frames_and_panels/UI-0383_search-text-backing-highlight.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c7c1ed4736e8...`)
- **分辨率**：1135x359 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 97.4%, alpha 0..100）
- **视觉描述**：1135×359 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #F7F5F7，RGBA 透明通道（半透明过渡像素占比 97.4%, alpha 0..100））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0384 — `backing_room-code.png` [B级]

- **Asset ID**：`UI-0384`
- **原始文件名**：`backing_room-code.png`
- **原始相对路径**：`assets/layouts/multiplayer/backing_room-code.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0384_backing_room-code.png`
- **素材预览**：![UI-0384](10_frames_and_panels/UI-0384_backing_room-code.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `fb643723271c...`)
- **分辨率**：437x43 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 96.3%, alpha 0..166）
- **视觉描述**：437×43 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6D5A77，RGBA 透明通道（半透明过渡像素占比 96.3%, alpha 0..166））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0385 — `backsheetwide.png` [B级]

- **Asset ID**：`UI-0385`
- **原始文件名**：`backsheetwide.png`
- **原始相对路径**：`assets/layouts/multiplayer/backsheets/backsheetwide.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0385_backsheetwide.png`
- **素材预览**：![UI-0385](10_frames_and_panels/UI-0385_backsheetwide.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0a4d8d5dc9bb...`)
- **分辨率**：1668x1030 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.4%, alpha 0..255）
- **视觉描述**：1668×1030 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #CCC6D4，RGBA 透明通道（半透明过渡像素占比 3.4%, alpha 0..255））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/backsheetwide.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0386 — `banner_bg_shape.png` [B级]

- **Asset ID**：`UI-0386`
- **原始文件名**：`banner_bg_shape.png`
- **原始相对路径**：`assets/layouts/multiplayer/banner_bg_shape.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0386_banner_bg_shape.png`
- **素材预览**：![UI-0386](10_frames_and_panels/UI-0386_banner_bg_shape.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4e0afc9470dc...`)
- **分辨率**：684x133 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 9.3%, alpha 0..255）
- **视觉描述**：684×133 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 9.3%, alpha 0..255））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerLobbyBanner.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0387 — `card-myparty.png` [B级]

- **Asset ID**：`UI-0387`
- **原始文件名**：`card-myparty.png`
- **原始相对路径**：`assets/layouts/multiplayer/card-myparty.png`
- **ZIP 中的相对路径**：`10_frames_and_panels/UI-0387_card-myparty.png`
- **素材预览**：![UI-0387](10_frames_and_panels/UI-0387_card-myparty.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d646bbc7cb9c...`)
- **分辨率**：468x96 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 80.2%, alpha 0..251）
- **视觉描述**：468×96 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #896C95，RGBA 透明通道（半透明过渡像素占比 80.2%, alpha 0..251））。
- **原游戏用途**：Dialog / Room / Card 弹窗面板底板与信息容器（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerReadyUpPlayer.csb）
- **推荐直播使用场景**：Player Intro / Match Intro / Intermission 信息容器与半透明背板
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `11_geometric_elements/` — 菱形/斜切等 Arcaea 几何图形 (Geometric Elements)

### UI-0388 — `search-inner-diamond.png` [S级]

- **Asset ID**：`UI-0388`
- **原始文件名**：`search-inner-diamond.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/search-inner-diamond.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0388_search-inner-diamond.png`
- **素材预览**：![UI-0388](11_geometric_elements/UI-0388_search-inner-diamond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5ac581b46315...`)
- **分辨率**：111x111 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 60.7%, alpha 0..245）
- **视觉描述**：111×111 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #D1C9D6，RGBA 透明通道（半透明过渡像素占比 60.7%, alpha 0..245））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0389 — `search-mid-diamond.png` [S级]

- **Asset ID**：`UI-0389`
- **原始文件名**：`search-mid-diamond.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/search-mid-diamond.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0389_search-mid-diamond.png`
- **素材预览**：![UI-0389](11_geometric_elements/UI-0389_search-mid-diamond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a6d9b107cab7...`)
- **分辨率**：336x336 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 8.2%, alpha 0..67）
- **视觉描述**：336×336 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #B89FC4，RGBA 透明通道（半透明过渡像素占比 8.2%, alpha 0..67））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0390 — `shape-mask.svg` [S级]

- **Asset ID**：`UI-0390`
- **原始文件名**：`shape-mask.svg`
- **原始相对路径**：`assets/img/multiplayer/shape-mask.svg`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0390_shape-mask.svg`
- **素材预览**：![UI-0390](11_geometric_elements/UI-0390_shape-mask.svg)
- **图片格式**：SVG (`SVG (Vector)`, SHA-256 `bef073054113...`)
- **分辨率**：1116x386 px
- **透明通道信息**：矢量 Alpha/Opacity（无位图失真）
- **视觉描述**：1115.63×386.38 矢量 SVG 多边形倒角遮罩，填充色 #4C4555，含实测 -61.36° 与 -120.09° 斜切边界（用于 Link Play 对局与选曲背景装饰面板）。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：可直接内联 SVG 或 CSS clip-path 参考其精确斜角几何
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (原生矢量 SVG，可无损缩放)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0391 — `triangle.png` [S级]

- **Asset ID**：`UI-0391`
- **原始文件名**：`triangle.png`
- **原始相对路径**：`assets/img/triangle.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0391_triangle.png`
- **素材预览**：![UI-0391](11_geometric_elements/UI-0391_triangle.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b7a986d0f4eb...`)
- **分辨率**：42x39 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 61.7%, alpha 0..255）
- **视觉描述**：42×39 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #464B62，RGBA 透明通道（半透明过渡像素占比 61.7%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（已被 4 个 CSB 布局引用，示例: assets/layouts/world/map/MapUnlock.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0392 — `divider-dia.png` [A级]

- **Asset ID**：`UI-0392`
- **原始文件名**：`divider-dia.png`
- **原始相对路径**：`assets/layouts/mainmenu/network/1080/bonus_memory/divider-dia.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0392_divider-dia.png`
- **素材预览**：![UI-0392](11_geometric_elements/UI-0392_divider-dia.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c8d8a205487e...`)
- **分辨率**：12x12 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 30.6%, alpha 0..255）
- **视觉描述**：12×12 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #F2CFF4，RGBA 透明通道（半透明过渡像素占比 30.6%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/network/PurchaseMemoriesNode.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0393 — `search-outer-diamond.png` [A级]

- **Asset ID**：`UI-0393`
- **原始文件名**：`search-outer-diamond.png`
- **原始相对路径**：`assets/layouts/1080/multiplayer/search-outer-diamond.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0393_search-outer-diamond.png`
- **素材预览**：![UI-0393](11_geometric_elements/UI-0393_search-outer-diamond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `eb809d8f6cef...`)
- **分辨率**：741x498 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 37.5%, alpha 0..166）
- **视觉描述**：741×498 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #D9CEE0，RGBA 透明通道（半透明过渡像素占比 37.5%, alpha 0..166））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0394 — `side-accent.png` [A级]

- **Asset ID**：`UI-0394`
- **原始文件名**：`side-accent.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/side-accent.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0394_side-accent.png`
- **素材预览**：![UI-0394](11_geometric_elements/UI-0394_side-accent.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b856fdb8da9c...`)
- **分辨率**：135x758 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 89.8%, alpha 0..52）
- **视觉描述**：135×758 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #71577A，RGBA 透明通道（半透明过渡像素占比 89.8%, alpha 0..52））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerVotingLayer.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0395 — `bg-shapes_dark.png` [B级]

- **Asset ID**：`UI-0395`
- **原始文件名**：`bg-shapes_dark.png`
- **原始相对路径**：`assets/img/course/1080/bg-shapes_dark.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0395_bg-shapes_dark.png`
- **素材预览**：![UI-0395](11_geometric_elements/UI-0395_bg-shapes_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `09a547f22cb0...`)
- **分辨率**：1724x277 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 29.2%, alpha 0..255）
- **视觉描述**：1724×277 PNG 横向长条/面板，深色/暗调元素（前景色均值 #151218，RGBA 透明通道（半透明过渡像素占比 29.2%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0396 — `bg-shapes_light.png` [B级]

- **Asset ID**：`UI-0396`
- **原始文件名**：`bg-shapes_light.png`
- **原始相对路径**：`assets/layouts/1080/course/bg-shapes_light.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0396_bg-shapes_light.png`
- **素材预览**：![UI-0396](11_geometric_elements/UI-0396_bg-shapes_light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2abc40ab5cd8...`)
- **分辨率**：1724x277 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 29.2%, alpha 0..255）
- **视觉描述**：1724×277 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #E0DFE2，RGBA 透明通道（半透明过渡像素占比 29.2%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`light`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/course/CourseCard.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/course/1080/bg-shapes_light.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0397 — `card_overlay_diamond.png` [B级]

- **Asset ID**：`UI-0397`
- **原始文件名**：`card_overlay_diamond.png`
- **原始相对路径**：`assets/layouts/mainmenu/card/card_overlay_diamond.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0397_card_overlay_diamond.png`
- **素材预览**：![UI-0397](11_geometric_elements/UI-0397_card_overlay_diamond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c72ece4e4eba...`)
- **分辨率**：68x67 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 53.7%, alpha 0..137）
- **视觉描述**：68×67 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #383838，RGBA 透明通道（半透明过渡像素占比 53.7%, alpha 0..137））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0398 — `card_overlay_diamond_dark.png` [B级]

- **Asset ID**：`UI-0398`
- **原始文件名**：`card_overlay_diamond_dark.png`
- **原始相对路径**：`assets/layouts/1080/profileedit/card_overlay_diamond_dark.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0398_card_overlay_diamond_dark.png`
- **素材预览**：![UI-0398](11_geometric_elements/UI-0398_card_overlay_diamond_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b86c859c90ad...`)
- **分辨率**：68x67 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 53.7%, alpha 0..195）
- **视觉描述**：68×67 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #4A4A4A，RGBA 透明通道（半透明过渡像素占比 53.7%, alpha 0..195））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`dark`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/mainmenu/card/CardLayer.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0399 — `divider_affinity.png` [B级]

- **Asset ID**：`UI-0399`
- **原始文件名**：`divider_affinity.png`
- **原始相对路径**：`assets/img/divider_affinity.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0399_divider_affinity.png`
- **素材预览**：![UI-0399](11_geometric_elements/UI-0399_divider_affinity.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7bc1685c97f3...`)
- **分辨率**：153x60 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 83.8%, alpha 0..128）
- **视觉描述**：153×60 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 83.8%, alpha 0..128））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0400 — `divider_collab.png` [B级]

- **Asset ID**：`UI-0400`
- **原始文件名**：`divider_collab.png`
- **原始相对路径**：`assets/img/1080/divider_collab.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0400_divider_collab.png`
- **素材预览**：![UI-0400](11_geometric_elements/UI-0400_divider_collab.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7fd03728674f...`)
- **分辨率**：110x457 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255）
- **视觉描述**：110×457 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #312E45，RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0401 — `divider_favorites_bottom.png` [B级]

- **Asset ID**：`UI-0401`
- **原始文件名**：`divider_favorites_bottom.png`
- **原始相对路径**：`assets/img/divider_favorites_bottom.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0401_divider_favorites_bottom.png`
- **素材预览**：![UI-0401](11_geometric_elements/UI-0401_divider_favorites_bottom.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c76d25ef2d37...`)
- **分辨率**：155x60 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 82.2%, alpha 0..179）
- **视觉描述**：155×60 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #F6DB44，RGBA 透明通道（半透明过渡像素占比 82.2%, alpha 0..179））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0402 — `divider_favorites_top.png` [B级]

- **Asset ID**：`UI-0402`
- **原始文件名**：`divider_favorites_top.png`
- **原始相对路径**：`assets/img/divider_favorites_top.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0402_divider_favorites_top.png`
- **素材预览**：![UI-0402](11_geometric_elements/UI-0402_divider_favorites_top.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `02e7f6f23394...`)
- **分辨率**：231x61 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 87.6%, alpha 0..153）
- **视觉描述**：231×61 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #F6DB45，RGBA 透明通道（半透明过渡像素占比 87.6%, alpha 0..153））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0403 — `divider_free.png` [B级]

- **Asset ID**：`UI-0403`
- **原始文件名**：`divider_free.png`
- **原始相对路径**：`assets/img/1080/divider_free.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0403_divider_free.png`
- **素材预览**：![UI-0403](11_geometric_elements/UI-0403_divider_free.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a196106803a0...`)
- **分辨率**：110x457 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255）
- **视觉描述**：110×457 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #3D3D4B，RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0404 — `divider_sidestory.png` [B级]

- **Asset ID**：`UI-0404`
- **原始文件名**：`divider_sidestory.png`
- **原始相对路径**：`assets/img/1080/divider_sidestory.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0404_divider_sidestory.png`
- **素材预览**：![UI-0404](11_geometric_elements/UI-0404_divider_sidestory.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e49ff7923d99...`)
- **分辨率**：110x457 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255）
- **视觉描述**：110×457 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #2F344C，RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0405 — `divider_story.png` [B级]

- **Asset ID**：`UI-0405`
- **原始文件名**：`divider_story.png`
- **原始相对路径**：`assets/img/1080/divider_story.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0405_divider_story.png`
- **素材预览**：![UI-0405](11_geometric_elements/UI-0405_divider_story.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `cd5f42b7eef2...`)
- **分辨率**：110x457 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255）
- **视觉描述**：110×457 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #323340，RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0406 — `divider_story_part2.png` [B级]

- **Asset ID**：`UI-0406`
- **原始文件名**：`divider_story_part2.png`
- **原始相对路径**：`assets/img/1080/divider_story_part2.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0406_divider_story_part2.png`
- **素材预览**：![UI-0406](11_geometric_elements/UI-0406_divider_story_part2.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `1e74eb95626d...`)
- **分辨率**：110x457 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255）
- **视觉描述**：110×457 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #43444B，RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0407 — `divider_variety.png` [B级]

- **Asset ID**：`UI-0407`
- **原始文件名**：`divider_variety.png`
- **原始相对路径**：`assets/img/1080/divider_variety.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0407_divider_variety.png`
- **素材预览**：![UI-0407](11_geometric_elements/UI-0407_divider_variety.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `93ca5d9942fe...`)
- **分辨率**：110x457 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255）
- **视觉描述**：110×457 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #3A4755，RGBA 透明通道（半透明过渡像素占比 47.6%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0408 — `t_difficulty_cut.png` [B级]

- **Asset ID**：`UI-0408`
- **原始文件名**：`t_difficulty_cut.png`
- **原始相对路径**：`assets/img/t_difficulty_cut.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0408_t_difficulty_cut.png`
- **素材预览**：![UI-0408](11_geometric_elements/UI-0408_t_difficulty_cut.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `98c2d03e13fc...`)
- **分辨率**：160x55 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 93.0%, alpha 0..194）
- **视觉描述**：160×55 PNG 横向长条/面板，深色/暗调元素（前景色均值 #7E1529，RGBA 透明通道（半透明过渡像素占比 93.0%, alpha 0..194））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0409 — `triangle_lightborder.png` [B级]

- **Asset ID**：`UI-0409`
- **原始文件名**：`triangle_lightborder.png`
- **原始相对路径**：`assets/img/triangle_lightborder.png`
- **ZIP 中的相对路径**：`11_geometric_elements/UI-0409_triangle_lightborder.png`
- **素材预览**：![UI-0409](11_geometric_elements/UI-0409_triangle_lightborder.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6e547861ed7d...`)
- **分辨率**：25x23 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 44.2%, alpha 0..255）
- **视觉描述**：25×23 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #9C9C9C，RGBA 透明通道（半透明过渡像素占比 44.2%, alpha 0..255））。
- **原游戏用途**：全游戏通用的 45° 菱形、斜角倒角与分割几何体（状态变体：`base`）
- **证据等级**：Verified（已被 2 个 CSB 布局引用，示例: assets/layouts/songselect/PurchaseDialog.csb）
- **推荐直播使用场景**：全部 19 个场景通用的 Arcaea 棱镜/斜切 SVG & CSS clip-path 参照基准
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `12_background_textures/` — UI 玻璃质感与通用背景纹理 (Background Textures)

### UI-0410 — `bg_select_dark.jpg` [S级]

- **Asset ID**：`UI-0410`
- **原始文件名**：`bg_select_dark.jpg`
- **原始相对路径**：`assets/img/1080/bg_select_dark.jpg`
- **ZIP 中的相对路径**：`12_background_textures/UI-0410_bg_select_dark.jpg`
- **素材预览**：![UI-0410](12_background_textures/UI-0410_bg_select_dark.jpg)
- **图片格式**：JPG (`RGB`, SHA-256 `787408917b30...`)
- **分辨率**：1920x1440 px
- **透明通道信息**：RGB 无透明通道（不透明底图）
- **视觉描述**：1920×1440 JPG 矩形界面部件，深色/暗调元素（前景色均值 #403156，RGB 无透明通道（不透明底图））。
- **原游戏用途**：主菜单、选曲、结算界面的背景纹理与毛玻璃底板（状态变体：`dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting / Opening / Result 全屏底部质感背景（Light/Dark 双主题）
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0411；兼并重复路径: assets/layouts/multiplayer/voting/bg_select_dark.jpg
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0411 — `bg_select_light.jpg` [S级]

- **Asset ID**：`UI-0411`
- **原始文件名**：`bg_select_light.jpg`
- **原始相对路径**：`assets/img/1080/bg_select_light.jpg`
- **ZIP 中的相对路径**：`12_background_textures/UI-0411_bg_select_light.jpg`
- **素材预览**：![UI-0411](12_background_textures/UI-0411_bg_select_light.jpg)
- **图片格式**：JPG (`RGB`, SHA-256 `0ea627c02a23...`)
- **分辨率**：1920x1440 px
- **透明通道信息**：RGB 无透明通道（不透明底图）
- **视觉描述**：1920×1440 JPG 矩形界面部件，浅色/高亮元素（前景色均值 #CAC2D3，RGB 无透明通道（不透明底图））。
- **原游戏用途**：主菜单、选曲、结算界面的背景纹理与毛玻璃底板（状态变体：`light`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting / Opening / Result 全屏底部质感背景（Light/Dark 双主题）
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0410
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0412 — `main_glass.png` [S级]

- **Asset ID**：`UI-0412`
- **原始文件名**：`main_glass.png`
- **原始相对路径**：`assets/startup/main_glass.png`
- **ZIP 中的相对路径**：`12_background_textures/UI-0412_main_glass.png`
- **素材预览**：![UI-0412](12_background_textures/UI-0412_main_glass.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f3f4ebe93fa9...`)
- **分辨率**：1458x820 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.0%, alpha 0..233）
- **视觉描述**：1458×820 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #A7BCCF，RGBA 透明通道（半透明过渡像素占比 38.0%, alpha 0..233））。
- **原游戏用途**：主菜单、选曲、结算界面的背景纹理与毛玻璃底板（状态变体：`base`）
- **证据等级**：Verified（已被 6 个 CSB 布局引用，示例: assets/startup/StartScreen.csb）
- **推荐直播使用场景**：Waiting / Opening / Result 全屏底部质感背景（Light/Dark 双主题）
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0413 — `72_techPattern.png` [B级]

- **Asset ID**：`UI-0413`
- **原始文件名**：`72_techPattern.png`
- **原始相对路径**：`assets/layouts/1080/72_techPattern.png`
- **ZIP 中的相对路径**：`12_background_textures/UI-0413_72_techPattern.png`
- **素材预览**：![UI-0413](12_background_textures/UI-0413_72_techPattern.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `86e54cac9c3d...`)
- **分辨率**：1920x1220 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 86.2%, alpha 0..211）
- **视觉描述**：1920×1220 PNG 横向长条/面板，深色/暗调元素（前景色均值 #681DFF，RGBA 透明通道（半透明过渡像素占比 86.2%, alpha 0..211））。
- **原游戏用途**：主菜单、选曲、结算界面的背景纹理与毛玻璃底板（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting / Opening / Result 全屏底部质感背景（Light/Dark 双主题）
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0414 — `mainmenu_left.png` [B级]

- **Asset ID**：`UI-0414`
- **原始文件名**：`mainmenu_left.png`
- **原始相对路径**：`assets/img/mainmenu_left.png`
- **ZIP 中的相对路径**：`12_background_textures/UI-0414_mainmenu_left.png`
- **素材预览**：![UI-0414](12_background_textures/UI-0414_mainmenu_left.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0d15dc9bdff6...`)
- **分辨率**：1006x965 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 4.4%, alpha 0..255）
- **视觉描述**：1006×965 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #977481，RGBA 透明通道（半透明过渡像素占比 4.4%, alpha 0..255））。
- **原游戏用途**：主菜单、选曲、结算界面的背景纹理与毛玻璃底板（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：Waiting / Opening / Result 全屏底部质感背景（Light/Dark 双主题）
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `13_masks_and_gradients/` — 渐隐遮罩、阴影与渐变条 (Masks & Gradients)

### UI-0415 — `bg-fade.png` [A级]

- **Asset ID**：`UI-0415`
- **原始文件名**：`bg-fade.png`
- **原始相对路径**：`assets/layouts/multiplayer/voting/bg-fade.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0415_bg-fade.png`
- **素材预览**：![UI-0415](13_masks_and_gradients/UI-0415_bg-fade.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a880a868b4c8...`)
- **分辨率**：1x1440 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 11..147）
- **视觉描述**：1×1440 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #000000，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 11..147））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerVotingLayer.csb）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0416 — `pause_background_shadow.png` [A级]

- **Asset ID**：`UI-0416`
- **原始文件名**：`pause_background_shadow.png`
- **原始相对路径**：`assets/layouts/1080/pause/pause_background_shadow.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0416_pause_background_shadow.png`
- **素材预览**：![UI-0416](13_masks_and_gradients/UI-0416_pause_background_shadow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `592a8b260bf1...`)
- **分辨率**：1920x1110 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 2..127）
- **视觉描述**：1920×1110 PNG 横向长条/面板，深色/暗调元素（前景色均值 #2C253B，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 2..127））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/ingame/PauseOverlay.csb）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0417 — `pulse_mask.png` [A级]

- **Asset ID**：`UI-0417`
- **原始文件名**：`pulse_mask.png`
- **原始相对路径**：`assets/img/ranking/pulse_mask.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0417_pulse_mask.png`
- **素材预览**：![UI-0417](13_masks_and_gradients/UI-0417_pulse_mask.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `53d69388b640...`)
- **分辨率**：492x240 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 38.6%, alpha 0..254）
- **视觉描述**：492×240 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #9D9D9D，RGBA 透明通道（半透明过渡像素占比 38.6%, alpha 0..254））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0418 — `pulse_mask_single.png` [A级]

- **Asset ID**：`UI-0418`
- **原始文件名**：`pulse_mask_single.png`
- **原始相对路径**：`assets/img/ranking/pulse_mask_single.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0418_pulse_mask_single.png`
- **素材预览**：![UI-0418](13_masks_and_gradients/UI-0418_pulse_mask_single.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `dfd92c3ba9fd...`)
- **分辨率**：492x240 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 24.7%, alpha 0..254）
- **视觉描述**：492×240 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #A8A8A8，RGBA 透明通道（半透明过渡像素占比 24.7%, alpha 0..254））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0419 — `bg_glow_byd_dark.png` [B级]

- **Asset ID**：`UI-0419`
- **原始文件名**：`bg_glow_byd_dark.png`
- **原始相对路径**：`assets/img/bg_glow_byd_dark.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0419_bg_glow_byd_dark.png`
- **素材预览**：![UI-0419](13_masks_and_gradients/UI-0419_bg_glow_byd_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c49200e34111...`)
- **分辨率**：1x394 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..194）
- **视觉描述**：1×394 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #871525，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..194））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`byd_dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：UI-0420, UI-0421, UI-0422, UI-0423, UI-0424
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0420 — `bg_glow_byd_light.png` [B级]

- **Asset ID**：`UI-0420`
- **原始文件名**：`bg_glow_byd_light.png`
- **原始相对路径**：`assets/img/bg_glow_byd_light.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0420_bg_glow_byd_light.png`
- **素材预览**：![UI-0420](13_masks_and_gradients/UI-0420_bg_glow_byd_light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6e7870767b7b...`)
- **分辨率**：1x303 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..127）
- **视觉描述**：1×303 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #AD203F，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..127））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`byd_light`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：UI-0419, UI-0421, UI-0422, UI-0423, UI-0424
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0421 — `bg_glow_colorless.png` [B级]

- **Asset ID**：`UI-0421`
- **原始文件名**：`bg_glow_colorless.png`
- **原始相对路径**：`assets/img/bg_glow_colorless.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0421_bg_glow_colorless.png`
- **素材预览**：![UI-0421](13_masks_and_gradients/UI-0421_bg_glow_colorless.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0e0f3dbcba7f...`)
- **分辨率**：1x303 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.0%, alpha 0..82）
- **视觉描述**：1×303 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #AA8DC4，RGBA 透明通道（半透明过渡像素占比 99.0%, alpha 0..82））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`colorless`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：UI-0419, UI-0420, UI-0422, UI-0423, UI-0424
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0422 — `bg_glow_dark.png` [B级]

- **Asset ID**：`UI-0422`
- **原始文件名**：`bg_glow_dark.png`
- **原始相对路径**：`assets/img/bg_glow_dark.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0422_bg_glow_dark.png`
- **素材预览**：![UI-0422](13_masks_and_gradients/UI-0422_bg_glow_dark.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d2b881a96ef6...`)
- **分辨率**：1x394 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..194）
- **视觉描述**：1×394 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #6C4199，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..194））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`dark`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：UI-0419, UI-0420, UI-0421, UI-0423, UI-0424
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0423 — `bg_glow_lephon.png` [B级]

- **Asset ID**：`UI-0423`
- **原始文件名**：`bg_glow_lephon.png`
- **原始相对路径**：`assets/img/bg_glow_lephon.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0423_bg_glow_lephon.png`
- **素材预览**：![UI-0423](13_masks_and_gradients/UI-0423_bg_glow_lephon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `af4546531904...`)
- **分辨率**：1x303 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..167）
- **视觉描述**：1×303 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #DDD8D3，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..167））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`lephon`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：UI-0419, UI-0420, UI-0421, UI-0422, UI-0424
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0424 — `bg_glow_light.png` [B级]

- **Asset ID**：`UI-0424`
- **原始文件名**：`bg_glow_light.png`
- **原始相对路径**：`assets/img/bg_glow_light.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0424_bg_glow_light.png`
- **素材预览**：![UI-0424](13_masks_and_gradients/UI-0424_bg_glow_light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `182b358e93df...`)
- **分辨率**：1x303 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.0%, alpha 0..82）
- **视觉描述**：1×303 PNG 纵向侧栏/光效条，浅色/高亮元素（前景色均值 #7CCEE4，RGBA 透明通道（半透明过渡像素占比 99.0%, alpha 0..82））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`light`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：UI-0419, UI-0420, UI-0421, UI-0422, UI-0423
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0425 — `bottom-shadow2.png` [B级]

- **Asset ID**：`UI-0425`
- **原始文件名**：`bottom-shadow2.png`
- **原始相对路径**：`assets/layouts/multiplayer/bottom-shadow2.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0425_bottom-shadow2.png`
- **素材预览**：![UI-0425](13_masks_and_gradients/UI-0425_bottom-shadow2.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c6bc5c4e47de...`)
- **分辨率**：518x202 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 70.2%, alpha 0..224）
- **视觉描述**：518×202 PNG 横向长条/面板，深色/暗调元素（前景色均值 #2C2131，RGBA 透明通道（半透明过渡像素占比 70.2%, alpha 0..224））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerReadyUpLayer.csb）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/bottom-shadow.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0426 — `pause_background_shadow_multiplayer.png` [B级]

- **Asset ID**：`UI-0426`
- **原始文件名**：`pause_background_shadow_multiplayer.png`
- **原始相对路径**：`assets/layouts/1080/pause/pause_background_shadow_multiplayer.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0426_pause_background_shadow_multiplayer.png`
- **素材预览**：![UI-0426](13_masks_and_gradients/UI-0426_pause_background_shadow_multiplayer.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e2a1ad969f2a...`)
- **分辨率**：1920x1301 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..127）
- **视觉描述**：1920×1301 PNG 横向长条/面板，深色/暗调元素（前景色均值 #2D263A，RGBA 透明通道（半透明过渡像素占比 100.0%, alpha 1..127））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0427 — `songload_shadow.png` [B级]

- **Asset ID**：`UI-0427`
- **原始文件名**：`songload_shadow.png`
- **原始相对路径**：`assets/img/songload_shadow.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0427_songload_shadow.png`
- **素材预览**：![UI-0427](13_masks_and_gradients/UI-0427_songload_shadow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a73a8413e8bd...`)
- **分辨率**：1199x612 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 93.6%, alpha 0..87）
- **视觉描述**：1199×612 PNG 横向长条/面板，深色/暗调元素（前景色均值 #130A1B，RGBA 透明通道（半透明过渡像素占比 93.6%, alpha 0..87））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0428 — `songload_shadow_finale.png` [B级]

- **Asset ID**：`UI-0428`
- **原始文件名**：`songload_shadow_finale.png`
- **原始相对路径**：`assets/img/songload_shadow_finale.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0428_songload_shadow_finale.png`
- **素材预览**：![UI-0428](13_masks_and_gradients/UI-0428_songload_shadow_finale.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `e2d27d436bd7...`)
- **分辨率**：1188x608 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 93.6%, alpha 0..87）
- **视觉描述**：1188×608 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #49577B，RGBA 透明通道（半透明过渡像素占比 93.6%, alpha 0..87））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0429 — `unlock_shadow.png` [B级]

- **Asset ID**：`UI-0429`
- **原始文件名**：`unlock_shadow.png`
- **原始相对路径**：`assets/layouts/songselect/unlock_shadow.png`
- **ZIP 中的相对路径**：`13_masks_and_gradients/UI-0429_unlock_shadow.png`
- **素材预览**：![UI-0429](13_masks_and_gradients/UI-0429_unlock_shadow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b55c43e038eb...`)
- **分辨率**：846x161 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 74.8%, alpha 0..171）
- **视觉描述**：846×161 PNG 横向长条/面板，深色/暗调元素（前景色均值 #000000，RGBA 透明通道（半透明过渡像素占比 74.8%, alpha 0..171））。
- **原游戏用途**：界面边缘渐隐遮罩、脉冲高亮蒙版与阴影叠层（状态变体：`base`）
- **证据等级**：Verified（已被 3 个 CSB 布局引用，示例: assets/layouts/mainmenu/CustomizeButton.csb）
- **推荐直播使用场景**：选手画面边缘过渡遮罩、榜单高亮滑扫渐变与阴影层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `14_lighting_and_particles/` — 发光辉光、爆发星芒与粒子 (Lighting & Particles)

### UI-0430 — `burst.png` [S级]

- **Asset ID**：`UI-0430`
- **原始文件名**：`burst.png`
- **原始相对路径**：`assets/img/burst.png`
- **ZIP 中的相对路径**：`14_lighting_and_particles/UI-0430_burst.png`
- **素材预览**：![UI-0430](14_lighting_and_particles/UI-0430_burst.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `fdfaba93a7e9...`)
- **分辨率**：1286x1286 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 74.1%, alpha 0..255）
- **视觉描述**：1286×1286 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 74.1%, alpha 0..255））。
- **原游戏用途**：曲绘外发光、按钮激活光效与击打星芒粒子（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0431 — `burst_blue.png` [S级]

- **Asset ID**：`UI-0431`
- **原始文件名**：`burst_blue.png`
- **原始相对路径**：`assets/img/burst_blue.png`
- **ZIP 中的相对路径**：`14_lighting_and_particles/UI-0431_burst_blue.png`
- **素材预览**：![UI-0431](14_lighting_and_particles/UI-0431_burst_blue.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `dd919f7d4189...`)
- **分辨率**：1286x1286 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.6%, alpha 0..166）
- **视觉描述**：1286×1286 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #C8C9DC，RGBA 透明通道（半透明过渡像素占比 77.6%, alpha 0..166））。
- **原游戏用途**：曲绘外发光、按钮激活光效与击打星芒粒子（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0432 — `challenge_white.png` [B级]

- **Asset ID**：`UI-0432`
- **原始文件名**：`challenge_white.png`
- **原始相对路径**：`assets/particle/challenge_white.png`
- **ZIP 中的相对路径**：`14_lighting_and_particles/UI-0432_challenge_white.png`
- **素材预览**：![UI-0432](14_lighting_and_particles/UI-0432_challenge_white.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c6def03b3aec...`)
- **分辨率**：1080x1080 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.0%, alpha 0..63）
- **视觉描述**：1080×1080 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #E8EDFB，RGBA 透明通道（半透明过渡像素占比 32.0%, alpha 0..63））。
- **原游戏用途**：曲绘外发光、按钮激活光效与击打星芒粒子（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0433 — `jacket_glow.png` [B级]

- **Asset ID**：`UI-0433`
- **原始文件名**：`jacket_glow.png`
- **原始相对路径**：`assets/layouts/songselect/jacket_glow.png`
- **ZIP 中的相对路径**：`14_lighting_and_particles/UI-0433_jacket_glow.png`
- **素材预览**：![UI-0433](14_lighting_and_particles/UI-0433_jacket_glow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `0c35882fe0aa...`)
- **分辨率**：523x523 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 23.3%, alpha 0..255）
- **视觉描述**：523×523 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #929292，RGBA 透明通道（半透明过渡像素占比 23.3%, alpha 0..255））。
- **原游戏用途**：曲绘外发光、按钮激活光效与击打星芒粒子（状态变体：`glow`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/PurchaseSingleLayer.csb）
- **推荐直播使用场景**：Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0434 — `note_conflict.png` [B级]

- **Asset ID**：`UI-0434`
- **原始文件名**：`note_conflict.png`
- **原始相对路径**：`assets/particle/note_conflict.png`
- **ZIP 中的相对路径**：`14_lighting_and_particles/UI-0434_note_conflict.png`
- **素材预览**：![UI-0434](14_lighting_and_particles/UI-0434_note_conflict.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5314d6150fcc...`)
- **分辨率**：1024x1024 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 65.3%, alpha 0..255）
- **视觉描述**：1024×1024 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #B330D5，RGBA 透明通道（半透明过渡像素占比 65.3%, alpha 0..255））。
- **原游戏用途**：曲绘外发光、按钮激活光效与击打星芒粒子（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0435 — `note_light.png` [B级]

- **Asset ID**：`UI-0435`
- **原始文件名**：`note_light.png`
- **原始相对路径**：`assets/particle/note_light.png`
- **ZIP 中的相对路径**：`14_lighting_and_particles/UI-0435_note_light.png`
- **素材预览**：![UI-0435](14_lighting_and_particles/UI-0435_note_light.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `194ad1c7681c...`)
- **分辨率**：1024x1024 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 65.4%, alpha 0..255）
- **视觉描述**：1024×1024 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #C079D4，RGBA 透明通道（半透明过渡像素占比 65.4%, alpha 0..255））。
- **原游戏用途**：曲绘外发光、按钮激活光效与击打星芒粒子（状态变体：`light`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0436 — `song_jacket_back_glow.png` [B级]

- **Asset ID**：`UI-0436`
- **原始文件名**：`song_jacket_back_glow.png`
- **原始相对路径**：`assets/img/song_jacket_back_glow.png`
- **ZIP 中的相对路径**：`14_lighting_and_particles/UI-0436_song_jacket_back_glow.png`
- **素材预览**：![UI-0436](14_lighting_and_particles/UI-0436_song_jacket_back_glow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `bf84aa4f9d41...`)
- **分辨率**：522x523 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 24.5%, alpha 0..111）
- **视觉描述**：522×523 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #5D81CB，RGBA 透明通道（半透明过渡像素占比 24.5%, alpha 0..111））。
- **原游戏用途**：曲绘外发光、按钮激活光效与击打星芒粒子（状态变体：`glow`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：UI-0064, UI-0065, UI-0067, UI-0068, UI-0069
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0437 — `song_unlock_glow.png` [B级]

- **Asset ID**：`UI-0437`
- **原始文件名**：`song_unlock_glow.png`
- **原始相对路径**：`assets/layouts/songselect/song_unlock_glow.png`
- **ZIP 中的相对路径**：`14_lighting_and_particles/UI-0437_song_unlock_glow.png`
- **素材预览**：![UI-0437](14_lighting_and_particles/UI-0437_song_unlock_glow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `18daa0715e36...`)
- **分辨率**：512x128 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 66.4%, alpha 0..255）
- **视觉描述**：512×128 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #E0E0E0，RGBA 透明通道（半透明过渡像素占比 66.4%, alpha 0..255））。
- **原游戏用途**：曲绘外发光、按钮激活光效与击打星芒粒子（状态变体：`glow`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/songselect/UnlockUi.csb）
- **推荐直播使用场景**：Song Draw 抽签高潮闪光 / Grand Final / Champion 揭示粒子叠层
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `15_transitions/` — 棱镜对开门快门与转场条 (Transitions)

### UI-0438 — `shutter_l.png` [S级]

- **Asset ID**：`UI-0438`
- **原始文件名**：`shutter_l.png`
- **原始相对路径**：`assets/img/shutter_l.png`
- **ZIP 中的相对路径**：`15_transitions/UI-0438_shutter_l.png`
- **素材预览**：![UI-0438](15_transitions/UI-0438_shutter_l.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `434340aad7d9...`)
- **分辨率**：1216x965 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255）
- **视觉描述**：1216×965 PNG 矩形界面部件，浅色/高亮元素（前景色均值 #DEDCE0，RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255））。
- **原游戏用途**：场景切换对开门快门 (TransitionShutter) 与全屏过渡条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0439 — `shutter_l_finale.png` [S级]

- **Asset ID**：`UI-0439`
- **原始文件名**：`shutter_l_finale.png`
- **原始相对路径**：`assets/img/shutter_l_finale.png`
- **ZIP 中的相对路径**：`15_transitions/UI-0439_shutter_l_finale.png`
- **素材预览**：![UI-0439](15_transitions/UI-0439_shutter_l_finale.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `8741f1ad2d25...`)
- **分辨率**：1211x960 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255）
- **视觉描述**：1211×960 PNG 矩形界面部件，深色/暗调元素（前景色均值 #17192C，RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255））。
- **原游戏用途**：场景切换对开门快门 (TransitionShutter) 与全屏过渡条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0440 — `shutter_r.png` [S级]

- **Asset ID**：`UI-0440`
- **原始文件名**：`shutter_r.png`
- **原始相对路径**：`assets/img/shutter_r.png`
- **ZIP 中的相对路径**：`15_transitions/UI-0440_shutter_r.png`
- **素材预览**：![UI-0440](15_transitions/UI-0440_shutter_r.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `31faa27e1e1c...`)
- **分辨率**：425x965 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.1%, alpha 0..255）
- **视觉描述**：425×965 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #3E3455，RGBA 透明通道（半透明过渡像素占比 5.1%, alpha 0..255））。
- **原游戏用途**：场景切换对开门快门 (TransitionShutter) 与全屏过渡条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0441 — `shutter_r_finale.png` [S级]

- **Asset ID**：`UI-0441`
- **原始文件名**：`shutter_r_finale.png`
- **原始相对路径**：`assets/img/shutter_r_finale.png`
- **ZIP 中的相对路径**：`15_transitions/UI-0441_shutter_r_finale.png`
- **素材预览**：![UI-0441](15_transitions/UI-0441_shutter_r_finale.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `575964a30535...`)
- **分辨率**：414x960 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.2%, alpha 0..255）
- **视觉描述**：414×960 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #7D889A，RGBA 透明通道（半透明过渡像素占比 5.2%, alpha 0..255））。
- **原游戏用途**：场景切换对开门快门 (TransitionShutter) 与全屏过渡条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`S`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0442 — `ingame-loadingstrip.png` [B级]

- **Asset ID**：`UI-0442`
- **原始文件名**：`ingame-loadingstrip.png`
- **原始相对路径**：`assets/img/multiplayer/ingame-loadingstrip.png`
- **ZIP 中的相对路径**：`15_transitions/UI-0442_ingame-loadingstrip.png`
- **素材预览**：![UI-0442](15_transitions/UI-0442_ingame-loadingstrip.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `d4181756beb0...`)
- **分辨率**：2530x33 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 84.4%, alpha 123..252）
- **视觉描述**：2530×33 PNG 横向长条/面板，深色/暗调元素（前景色均值 #1F1125，RGBA 透明通道（半透明过渡像素占比 84.4%, alpha 123..252））。
- **原游戏用途**：场景切换对开门快门 (TransitionShutter) 与全屏过渡条（状态变体：`base`）
- **证据等级**：Observed（APK 目录真实存在并在 Contact Sheet 中完成视觉核查）
- **推荐直播使用场景**：全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0443 — `ingame-waiting-shadow.png` [B级]

- **Asset ID**：`UI-0443`
- **原始文件名**：`ingame-waiting-shadow.png`
- **原始相对路径**：`assets/layouts/multiplayer/ingame-waiting-shadow.png`
- **ZIP 中的相对路径**：`15_transitions/UI-0443_ingame-waiting-shadow.png`
- **素材预览**：![UI-0443](15_transitions/UI-0443_ingame-waiting-shadow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b6a7e9a22c6b...`)
- **分辨率**：945x304 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 57.0%, alpha 0..178）
- **视觉描述**：945×304 PNG 横向长条/面板，深色/暗调元素（前景色均值 #36203E，RGBA 透明通道（半透明过渡像素占比 57.0%, alpha 0..178））。
- **原游戏用途**：场景切换对开门快门 (TransitionShutter) 与全屏过渡条（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerInGameLayer.csb）
- **推荐直播使用场景**：全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/multiplayer/ingame-waiting-shadow.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0444 — `shutter-1-withoverlay.png` [B级]

- **Asset ID**：`UI-0444`
- **原始文件名**：`shutter-1-withoverlay.png`
- **原始相对路径**：`assets/img/course/1080/shutter/shutter-1-withoverlay.png`
- **ZIP 中的相对路径**：`15_transitions/UI-0444_shutter-1-withoverlay.png`
- **素材预览**：![UI-0444](15_transitions/UI-0444_shutter-1-withoverlay.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `920158c9268b...`)
- **分辨率**：1815x1440 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255）
- **视觉描述**：1815×1440 PNG 矩形界面部件，深色/暗调元素（前景色均值 #302C47，RGBA 透明通道（半透明过渡像素占比 3.9%, alpha 0..255））。
- **原游戏用途**：场景切换对开门快门 (TransitionShutter) 与全屏过渡条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0445 — `shutter-2.png` [B级]

- **Asset ID**：`UI-0445`
- **原始文件名**：`shutter-2.png`
- **原始相对路径**：`assets/img/course/1080/shutter/shutter-2.png`
- **ZIP 中的相对路径**：`15_transitions/UI-0445_shutter-2.png`
- **素材预览**：![UI-0445](15_transitions/UI-0445_shutter-2.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `10bfdd7a5cab...`)
- **分辨率**：1920x1440 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 4.1%, alpha 0..255）
- **视觉描述**：1920×1440 PNG 矩形界面部件，深色/暗调元素（前景色均值 #3C303D，RGBA 透明通道（半透明过渡像素占比 4.1%, alpha 0..255））。
- **原游戏用途**：场景切换对开门快门 (TransitionShutter) 与全屏过渡条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：全场景切换全屏斜切转场 (TransitionShutter / OBS Stinger 原型参照)
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `16_loading/` — 加载指示器、进度条与开屏徽标 (Loading)

### UI-0446 — `bar-accent.png` [A级]

- **Asset ID**：`UI-0446`
- **原始文件名**：`bar-accent.png`
- **原始相对路径**：`assets/startup/download/1080/bar-accent.png`
- **ZIP 中的相对路径**：`16_loading/UI-0446_bar-accent.png`
- **素材预览**：![UI-0446](16_loading/UI-0446_bar-accent.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f69974318749...`)
- **分辨率**：33x33 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 50.7%, alpha 0..255）
- **视觉描述**：33×33 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #A68EC9，RGBA 透明通道（半透明过渡像素占比 50.7%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0447 — `bar-empty.png` [A级]

- **Asset ID**：`UI-0447`
- **原始文件名**：`bar-empty.png`
- **原始相对路径**：`assets/startup/download/1080/bar-empty.png`
- **ZIP 中的相对路径**：`16_loading/UI-0447_bar-empty.png`
- **素材预览**：![UI-0447](16_loading/UI-0447_bar-empty.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `b3609dd7fa81...`)
- **分辨率**：1673x11 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 56.2%, alpha 204..253）
- **视觉描述**：1673×11 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #DBDBDD，RGBA 透明通道（半透明过渡像素占比 56.2%, alpha 204..253））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0448 — `bar-full.png` [A级]

- **Asset ID**：`UI-0448`
- **原始文件名**：`bar-full.png`
- **原始相对路径**：`assets/startup/download/1080/bar-full.png`
- **ZIP 中的相对路径**：`16_loading/UI-0448_bar-full.png`
- **素材预览**：![UI-0448](16_loading/UI-0448_bar-full.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `4e72bc15aef0...`)
- **分辨率**：1673x11 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 21.9%, alpha 198..255）
- **视觉描述**：1673×11 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #8B74B8，RGBA 透明通道（半透明过渡像素占比 21.9%, alpha 198..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0449 — `bar-progress-diamond.png` [A级]

- **Asset ID**：`UI-0449`
- **原始文件名**：`bar-progress-diamond.png`
- **原始相对路径**：`assets/startup/download/1080/bar-progress-diamond.png`
- **ZIP 中的相对路径**：`16_loading/UI-0449_bar-progress-diamond.png`
- **素材预览**：![UI-0449](16_loading/UI-0449_bar-progress-diamond.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `5d2c90fd86a2...`)
- **分辨率**：34x34 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 64.7%, alpha 0..255）
- **视觉描述**：34×34 PNG 近似正方形徽标/图标，浅色/高亮元素（前景色均值 #F0EFF2，RGBA 透明通道（半透明过渡像素占比 64.7%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0450 — `bar-progress-tail.png` [A级]

- **Asset ID**：`UI-0450`
- **原始文件名**：`bar-progress-tail.png`
- **原始相对路径**：`assets/startup/download/1080/bar-progress-tail.png`
- **ZIP 中的相对路径**：`16_loading/UI-0450_bar-progress-tail.png`
- **素材预览**：![UI-0450](16_loading/UI-0450_bar-progress-tail.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `2f1ceaa8c9a2...`)
- **分辨率**：116x11 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 96.9%, alpha 0..242）
- **视觉描述**：116×11 PNG 横向长条/面板，浅色/高亮元素（前景色均值 #FFFFFF，RGBA 透明通道（半透明过渡像素占比 96.9%, alpha 0..242））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0451 — `bar-shadow.png` [A级]

- **Asset ID**：`UI-0451`
- **原始文件名**：`bar-shadow.png`
- **原始相对路径**：`assets/startup/download/1080/bar-shadow.png`
- **ZIP 中的相对路径**：`16_loading/UI-0451_bar-shadow.png`
- **素材预览**：![UI-0451](16_loading/UI-0451_bar-shadow.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `97f8957a2e68...`)
- **分辨率**：1x441 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 96.9%, alpha 0..175）
- **视觉描述**：1×441 PNG 纵向侧栏/光效条，深色/暗调元素（前景色均值 #000000，RGBA 透明通道（半透明过渡像素占比 96.9%, alpha 0..175））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：水平或垂直 repeat-x / scaleY 拉伸作为背景或分隔渐变条（建议转为纯 CSS linear-gradient 减少纹理开销）
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：可直接使用或转写为等价 CSS gradient
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0452 — `bar-under-accent.png` [A级]

- **Asset ID**：`UI-0452`
- **原始文件名**：`bar-under-accent.png`
- **原始相对路径**：`assets/startup/download/1080/bar-under-accent.png`
- **ZIP 中的相对路径**：`16_loading/UI-0452_bar-under-accent.png`
- **素材预览**：![UI-0452](16_loading/UI-0452_bar-under-accent.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `972528f8b405...`)
- **分辨率**：477x106 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.8%, alpha 0..252）
- **视觉描述**：477×106 PNG 横向长条/面板，深色/暗调元素（前景色均值 #2B223B，RGBA 透明通道（半透明过渡像素占比 77.8%, alpha 0..252））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0453 — `cancel-button-pressed.png` [A级]

- **Asset ID**：`UI-0453`
- **原始文件名**：`cancel-button-pressed.png`
- **原始相对路径**：`assets/startup/download/1080/cancel-button-pressed.png`
- **ZIP 中的相对路径**：`16_loading/UI-0453_cancel-button-pressed.png`
- **素材预览**：![UI-0453](16_loading/UI-0453_cancel-button-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `060dd83e71e8...`)
- **分辨率**：385x108 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.3%, alpha 0..255）
- **视觉描述**：385×108 PNG 横向长条/面板，深色/暗调元素（前景色均值 #4B415B，RGBA 透明通道（半透明过渡像素占比 32.3%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/story/StoryV2Spoiler.csb）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0454
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0454 — `cancel-button.png` [A级]

- **Asset ID**：`UI-0454`
- **原始文件名**：`cancel-button.png`
- **原始相对路径**：`assets/startup/download/1080/cancel-button.png`
- **ZIP 中的相对路径**：`16_loading/UI-0454_cancel-button.png`
- **素材预览**：![UI-0454](16_loading/UI-0454_cancel-button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `435d45916ea4...`)
- **分辨率**：385x108 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.3%, alpha 0..255）
- **视觉描述**：385×108 PNG 横向长条/面板，深色/暗调元素（前景色均值 #554C63，RGBA 透明通道（半透明过渡像素占比 32.3%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/story/StoryV2Spoiler.csb）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0453
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0455 — `confirm-button-pressed.png` [A级]

- **Asset ID**：`UI-0455`
- **原始文件名**：`confirm-button-pressed.png`
- **原始相对路径**：`assets/startup/download/1080/confirm-button-pressed.png`
- **ZIP 中的相对路径**：`16_loading/UI-0455_confirm-button-pressed.png`
- **素材预览**：![UI-0455](16_loading/UI-0455_confirm-button-pressed.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `6365ab420001...`)
- **分辨率**：404x108 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.6%, alpha 0..255）
- **视觉描述**：404×108 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #6B5F78，RGBA 透明通道（半透明过渡像素占比 32.6%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`pressed`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/story/StoryV2Spoiler.csb）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0456
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0456 — `confirm-button.png` [A级]

- **Asset ID**：`UI-0456`
- **原始文件名**：`confirm-button.png`
- **原始相对路径**：`assets/startup/download/1080/confirm-button.png`
- **ZIP 中的相对路径**：`16_loading/UI-0456_confirm-button.png`
- **素材预览**：![UI-0456](16_loading/UI-0456_confirm-button.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `a7493e37a1c2...`)
- **分辨率**：404x108 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 32.6%, alpha 0..255）
- **视觉描述**：404×108 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #73687F，RGBA 透明通道（半透明过渡像素占比 32.6%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/story/StoryV2Spoiler.csb）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：否 (可直接调用原图)
- **是否存在其他相关素材**：UI-0455
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0457 — `download-backing.png` [A级]

- **Asset ID**：`UI-0457`
- **原始文件名**：`download-backing.png`
- **原始相对路径**：`assets/startup/download/1080/download-backing.png`
- **ZIP 中的相对路径**：`16_loading/UI-0457_download-backing.png`
- **素材预览**：![UI-0457](16_loading/UI-0457_download-backing.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `334e927a2c87...`)
- **分辨率**：2560x663 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.2%, alpha 4..255）
- **视觉描述**：2560×663 PNG 横向长条/面板，深色/暗调元素（前景色均值 #141017，RGBA 透明通道（半透明过渡像素占比 99.2%, alpha 4..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0458 — `failed-backing.png` [A级]

- **Asset ID**：`UI-0458`
- **原始文件名**：`failed-backing.png`
- **原始相对路径**：`assets/startup/download/1080/failed-backing.png`
- **ZIP 中的相对路径**：`16_loading/UI-0458_failed-backing.png`
- **素材预览**：![UI-0458](16_loading/UI-0458_failed-backing.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `75ee470ea022...`)
- **分辨率**：2560x663 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 99.2%, alpha 4..255）
- **视觉描述**：2560×663 PNG 横向长条/面板，深色/暗调元素（前景色均值 #130B11，RGBA 透明通道（半透明过渡像素占比 99.2%, alpha 4..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：作卡片/面板底板，宽屏 1920px 适配建议结合 CSS border-image 或 clip-path 复用
- **适用性评级**：`A`
- **是否需要裁切或二次加工**：建议按 9-slice / CSS clip-path 参数化复现以兼容变长文本
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0459 — `activity_icon.png` [B级]

- **Asset ID**：`UI-0459`
- **原始文件名**：`activity_icon.png`
- **原始相对路径**：`assets/img/activity_icon.png`
- **ZIP 中的相对路径**：`16_loading/UI-0459_activity_icon.png`
- **素材预览**：![UI-0459](16_loading/UI-0459_activity_icon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `050c3b970fad...`)
- **分辨率**：97x146 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 20.4%, alpha 0..255）
- **视觉描述**：97×146 PNG 纵向侧栏/光效条，中等明度彩色元素（前景色均值 #6A7379，RGBA 透明通道（半透明过渡像素占比 20.4%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/dialog/LoadingOverlay.csb）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0460 — `lowiro_white.png` [B级]

- **Asset ID**：`UI-0460`
- **原始文件名**：`lowiro_white.png`
- **原始相对路径**：`assets/startup/lowiro_white.png`
- **ZIP 中的相对路径**：`16_loading/UI-0460_lowiro_white.png`
- **素材预览**：![UI-0460](16_loading/UI-0460_lowiro_white.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `bc1ef07bd601...`)
- **分辨率**：220x96 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 27.0%, alpha 0..255）
- **视觉描述**：220×96 PNG 横向长条/面板，中等明度彩色元素（前景色均值 #868AA3，RGBA 透明通道（半透明过渡像素占比 27.0%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（已被 6 个 CSB 布局引用，示例: assets/startup/StartScreen.csb）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0461 — `saving.png` [B级]

- **Asset ID**：`UI-0461`
- **原始文件名**：`saving.png`
- **原始相对路径**：`assets/img/saving.png`
- **ZIP 中的相对路径**：`16_loading/UI-0461_saving.png`
- **素材预览**：![UI-0461](16_loading/UI-0461_saving.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `86795d0e7a28...`)
- **分辨率**：45x45 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 56.7%, alpha 0..255）
- **视觉描述**：45×45 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #6A6A6A，RGBA 透明通道（半透明过渡像素占比 56.7%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0462 — `start_icon.png` [B级]

- **Asset ID**：`UI-0462`
- **原始文件名**：`start_icon.png`
- **原始相对路径**：`assets/startup/start_icon.png`
- **ZIP 中的相对路径**：`16_loading/UI-0462_start_icon.png`
- **素材预览**：![UI-0462](16_loading/UI-0462_start_icon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `f474cc91e92b...`)
- **分辨率**：542x541 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 54.0%, alpha 0..255）
- **视觉描述**：542×541 PNG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #8B8993，RGBA 透明通道（半透明过渡像素占比 54.0%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0463 — `start_wreath.png` [B级]

- **Asset ID**：`UI-0463`
- **原始文件名**：`start_wreath.png`
- **原始相对路径**：`assets/startup/start_wreath.png`
- **ZIP 中的相对路径**：`16_loading/UI-0463_start_wreath.png`
- **素材预览**：![UI-0463](16_loading/UI-0463_start_wreath.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `7939fefde20f...`)
- **分辨率**：1123x1071 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 77.9%, alpha 0..255）
- **视觉描述**：1123×1071 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #2E2C3D，RGBA 透明通道（半透明过渡像素占比 77.9%, alpha 0..255））。
- **原游戏用途**：StartScreen / Download / LoadingOverlay 加载指示与进度条（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Waiting Screen / Song Draw 缓冲等待指示与倒计时条状组件
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。


## `17_miscellaneous/` — 随机占位封面与杂项状态标 (Miscellaneous)

### UI-0464 — `default_jacket.jpg` [B级]

- **Asset ID**：`UI-0464`
- **原始文件名**：`default_jacket.jpg`
- **原始相对路径**：`assets/img/default_jacket.jpg`
- **ZIP 中的相对路径**：`17_miscellaneous/UI-0464_default_jacket.jpg`
- **素材预览**：![UI-0464](17_miscellaneous/UI-0464_default_jacket.jpg)
- **图片格式**：JPG (`RGB`, SHA-256 `fada4eb719a6...`)
- **分辨率**：512x512 px
- **透明通道信息**：RGB 无透明通道（不透明底图）
- **视觉描述**：512×512 JPG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #AFA6B4，RGB 无透明通道（不透明底图））。
- **原游戏用途**：默认占位曲绘、网络状态标及杂项状态标签（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 随机曲库盲盒占位图 / 断线状态提示标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0465 — `default_jacket_256.jpg` [B级]

- **Asset ID**：`UI-0465`
- **原始文件名**：`default_jacket_256.jpg`
- **原始相对路径**：`assets/img/default_jacket_256.jpg`
- **ZIP 中的相对路径**：`17_miscellaneous/UI-0465_default_jacket_256.jpg`
- **素材预览**：![UI-0465](17_miscellaneous/UI-0465_default_jacket_256.jpg)
- **图片格式**：JPG (`RGB`, SHA-256 `f8c48cce52c5...`)
- **分辨率**：256x256 px
- **透明通道信息**：RGB 无透明通道（不透明底图）
- **视觉描述**：256×256 JPG 近似正方形徽标/图标，中等明度彩色元素（前景色均值 #AEA5B3，RGB 无透明通道（不透明底图））。
- **原游戏用途**：默认占位曲绘、网络状态标及杂项状态标签（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 随机曲库盲盒占位图 / 断线状态提示标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0466 — `signal.png` [B级]

- **Asset ID**：`UI-0466`
- **原始文件名**：`signal.png`
- **原始相对路径**：`assets/layouts/multiplayer/signal.png`
- **ZIP 中的相对路径**：`17_miscellaneous/UI-0466_signal.png`
- **素材预览**：![UI-0466](17_miscellaneous/UI-0466_signal.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `c1dea5456aa7...`)
- **分辨率**：63x28 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 76.2%, alpha 0..255）
- **视觉描述**：63×28 PNG 横向长条/面板，深色/暗调元素（前景色均值 #604E5B，RGBA 透明通道（半透明过渡像素占比 76.2%, alpha 0..255））。
- **原游戏用途**：默认占位曲绘、网络状态标及杂项状态标签（状态变体：`base`）
- **证据等级**：Verified（已被 1 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerInGameLayer.csb）
- **推荐直播使用场景**：Song Draw 随机曲库盲盒占位图 / 断线状态提示标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0467 — `songselect_random_256.jpg` [B级]

- **Asset ID**：`UI-0467`
- **原始文件名**：`songselect_random_256.jpg`
- **原始相对路径**：`assets/layouts/multiplayer/songselect_random_256.jpg`
- **ZIP 中的相对路径**：`17_miscellaneous/UI-0467_songselect_random_256.jpg`
- **素材预览**：![UI-0467](17_miscellaneous/UI-0467_songselect_random_256.jpg)
- **图片格式**：JPG (`RGB`, SHA-256 `60d5fcc956be...`)
- **分辨率**：256x256 px
- **透明通道信息**：RGB 无透明通道（不透明底图）
- **视觉描述**：256×256 JPG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #1F1F21，RGB 无透明通道（不透明底图））。
- **原游戏用途**：默认占位曲绘、网络状态标及杂项状态标签（状态变体：`base`）
- **证据等级**：Verified（已被 5 个 CSB 布局引用，示例: assets/layouts/course/CourseCard.csb）
- **推荐直播使用场景**：Song Draw 随机曲库盲盒占位图 / 断线状态提示标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材；兼并重复路径: assets/img/songselect_random_256.jpg
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0468 — `top-message-banner.png` [B级]

- **Asset ID**：`UI-0468`
- **原始文件名**：`top-message-banner.png`
- **原始相对路径**：`assets/img/1080/top-message-banner.png`
- **ZIP 中的相对路径**：`17_miscellaneous/UI-0468_top-message-banner.png`
- **素材预览**：![UI-0468](17_miscellaneous/UI-0468_top-message-banner.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `30119f31cf78...`)
- **分辨率**：535x74 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 3.0%, alpha 0..255）
- **视觉描述**：535×74 PNG 横向长条/面板，深色/暗调元素（前景色均值 #634D6E，RGBA 透明通道（半透明过渡像素占比 3.0%, alpha 0..255））。
- **原游戏用途**：默认占位曲绘、网络状态标及杂项状态标签（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 随机曲库盲盒占位图 / 断线状态提示标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材；兼并重复路径: assets/img/multiplayer/top-message-banner.png
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0469 — `unknown_icon.png` [B级]

- **Asset ID**：`UI-0469`
- **原始文件名**：`unknown_icon.png`
- **原始相对路径**：`assets/layouts/multiplayer/unknown_icon.png`
- **ZIP 中的相对路径**：`17_miscellaneous/UI-0469_unknown_icon.png`
- **素材预览**：![UI-0469](17_miscellaneous/UI-0469_unknown_icon.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `01a42141cd62...`)
- **分辨率**：169x170 px
- **透明通道信息**：RGBA 透明通道（半透明过渡像素占比 5.2%, alpha 0..255）
- **视觉描述**：169×170 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #575061，RGBA 透明通道（半透明过渡像素占比 5.2%, alpha 0..255））。
- **原游戏用途**：默认占位曲绘、网络状态标及杂项状态标签（状态变体：`base`）
- **证据等级**：Verified（已被 8 个 CSB 布局引用，示例: assets/layouts/multiplayer/MultiplayerConnectLayer.csb）
- **推荐直播使用场景**：Song Draw 随机曲库盲盒占位图 / 断线状态提示标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：CSB 布局同组协同素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。

### UI-0470 — `voting_random_jacket.png` [B级]

- **Asset ID**：`UI-0470`
- **原始文件名**：`voting_random_jacket.png`
- **原始相对路径**：`assets/img/1080/voting_random_jacket.png`
- **ZIP 中的相对路径**：`17_miscellaneous/UI-0470_voting_random_jacket.png`
- **素材预览**：![UI-0470](17_miscellaneous/UI-0470_voting_random_jacket.png)
- **图片格式**：PNG (`RGBA`, SHA-256 `83da8c6d05b2...`)
- **分辨率**：384x384 px
- **透明通道信息**：RGBA 含 Alpha 通道（实测完全不透明 alpha=255）
- **视觉描述**：384×384 PNG 近似正方形徽标/图标，深色/暗调元素（前景色均值 #281E2B，RGBA 含 Alpha 通道（实测完全不透明 alpha=255））。
- **原游戏用途**：默认占位曲绘、网络状态标及杂项状态标签（状态变体：`base`）
- **证据等级**：Verified（由 libcocos2dcpp.so 原生字符串直接引用）
- **推荐直播使用场景**：Song Draw 随机曲库盲盒占位图 / 断线状态提示标识
- **推荐使用方式**：直接作为 UI 装饰/徽章纹理，或用于高保真 DOM/Canvas 控件
- **适用性评级**：`B`
- **是否需要裁切或二次加工**：按需裁切/CSS filter 调色或以高清 SVG 重绘
- **是否存在其他相关素材**：独立素材
- **版权来源及授权状态**：Copyright lowiro limited（源自 Arcaea 7.3.1c 解包资源；仅供本地研究与私有测试，公开赛事直播或分发需确认官方授权或使用原创等价 CSS/SVG 替代）。
