# Arcaea Broadcast UI & Motion Demo Suite (Authentic In-Game Assets)

本目录提供直接套用 **Arcaea 7.3.1c 原包字体与精选 UI 贴图** 的全套 1920×1080、零外部网络依赖、兼容 OBS Studio `?obs=1` 透明通道的交互式 Web Demo。

## 快速运行

在项目根目录启动任意本地静态服务器后打开浏览器或 OBS 浏览器源即可（禁止直接双点击 `file://` 打开，以避免 WebGL/CSS/字体跨域限制）：

```bash
# 在 Arcaea-Broadcast-Research 目录下运行
npx http-server -p 8080 -c-1
# 访问 Gallery 控制台：
http://localhost:8080/demos/index.html
```

## 原生游戏资产绑定

- **原包字体（`demos/assets/fonts/` & `demos/assets/arcaea-fonts.css`）**：`Exo` (`Light/Regular/Medium/SemiBold`)、`GeosansLight`（常规/斜体大数字评分）、`L2` (`Light/Regular/Semibold`) 与 `NotoSansCJKsc` (`Regular/Bold`)。
- **原包贴图（`asset_pack/`）**：直接复用 `UI-0001` 顶栏、`UI-0014..0027` 选曲条与 BYD 扩展栏、`UI-0094..0128` 难度菱形徽标、`UI-0149/0157/0160` 搭档与段位/玩家栏、`UI-0221..0264` 结算面板与判定条、`UI-0380/0381` 侧边弹窗玻璃、`UI-0410..0412` 背景及 `UI-0438/0440` 转场快门翅翼。
- **曲绘与搭档头像（`demos/assets/game-media/`）**：通过可复现脚本 `scripts/sync_demo_game_assets.py` 提取 `Tempestissimo`、`Fracture Ray`、`Grievous Lady`、`Testify`、`PRAGMATISM`、`Sayonara Hatsukoi` 1080p 曲绘及 `Hikari`/`Tairitsu` 头像。

## 权限与授权提示

Demo 中嵌入的原包字体、纹理、曲绘与角色头像版权均归 **lowiro limited** 及相关权利人所有，仅限本地研究与内部测试使用；如用于公开商业直播，请切换至开源字体 `Exo` (SIL OFL 1.1) 及原创几何纹理方案。
