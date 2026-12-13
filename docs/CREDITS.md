# 美术、声音与权利说明

此包包含 1.4.0 版的源代码和离线游戏。当前版本未附开源许可证，不代表授予额外的复制、改编、再分发或商业使用许可。

- **模型与场景**：[forge.py](../tools/forge.py) 在 Blender 中以程序化几何体搭建机体、列车及敌机；[landscape.py](../tools/landscape.py) 生成天空、远景与轨道，并将渲染图转换为 WebP。[crown-forge.py](../tools/crown-forge.py) 和 [crown-landscape.py](../tools/crown-landscape.py) 新增极冠之主、极光天穹与甲板。[rig-bake.py](../tools/rig-bake.py) 分层渲染零件，[rig-pack.py](../tools/rig-pack.py) 打包图集与关节坐标。包内游戏图像均由本项目生成。
- **绘制与声音**：车厢、远征平台、装配预览、物资与雷达，以及交互界面、图标和粒子使用 Canvas 2D 绘制，配乐与音效由 Web Audio 的振荡器和噪声实时合成。没有内嵌第三方音频、字体、联网脚本或广告服务。
- **说明图**：本页所引画面来自实际游戏，测试脚本直接向浏览器输入操作，不随游戏加载。
- **字体**：游戏界面使用设备已安装的字体，依可用性回退到 Noto Sans CJK SC、微软雅黑、苹方、黑体、DejaVu Sans Condensed 或系统无衬线字体。轨道编号用 [DejaVu Sans Condensed Bold](https://dejavu-fonts.github.io/) 栅格化到贴图。Bitstream Vera © 2003 Bitstream, Inc.，Bitstream Vera 是 Bitstream, Inc. 的商标，DejaVu 的改动为公有领域。项目未分发字体文件。
- **工具**：Blender、Python、NumPy、SciPy、Pillow、Playwright 与 Chromium 为独立安装的开发或测试工具，不随离线游戏分发。工具及字体权利仍由相应权利人保留。
