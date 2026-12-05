# 版权来源、素材还原方法与授权边界 (`LICENSE_AND_PROVENANCE.md`)

## 1. 素材版权归属
- 本素材包中全部图像与矢量图形均提取自离线静态资源包 **Arcaea v7.3.1c**（原始根目录 `E:\我的文件\arcaea_7.3.1c` 只读归档）。
- 原游戏全部官方美术、UI 图形、Logo、背景纹理及字体设计著作权均归 **lowiro limited**（及其授权曲师/画师/联动版权方）所有。

## 2. 授权与合规边界
- 本整理包及其配套索引仅用于 **离线本地技术分析、视觉研究与内部原型验证**。
- **不得** 未经 lowiro limited 明确书面许可，将任何游戏官方原图、角色/曲绘元素或含商标字样资产直接用于公开商业分发、第三方开源仓库公开发布或公开赛事商业转播物料。
- 对外发布或公开大型赛事直播系统时，建议依据本包配套的 `research/DESIGN_TOKENS.css`、斜切角度规范及 `docs/09-Web-Implementation-Guide.md`，使用 **纯 CSS3 / SVG 几何复刻组件** 与 **OFL 授权字体 (`Exo 2` / `Noto Sans SC`)** 替换未获授权的位图素材。

## 3. 提取与加工说明
- 所有静态 PNG / JPG / SVG 素材均为 **原始二进制无损复制**，与原 APK 源文件保持 100% SHA-256 哈希一致。
- 例外说明：`06_gameplay_hud/` 下源自 `assets/img/ingame.plist + assets/img/ingame.png` 的 3 个音符精灵经图集元数据（旋转 90° 与修剪偏移）精确裁切还原为独立 PNG。
