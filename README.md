# 烬轨：极夜护航 ｜ ASHRAIL

[![正式版 v1.0.0](https://img.shields.io/badge/release-v1.0.0-176678)](https://github.com/hcycyxx/ashrail-polar-escort/releases/tag/v1.0.0)
[![离线单文件](https://img.shields.io/badge/offline-HTML-136646)](deliver/烬轨_极夜护航.html)
[![浏览器游戏](https://img.shields.io/badge/Canvas_2D-Web_Audio-965018)](docs/BUILD.md)

**最后一座城，正在移动。** 你驾驶一台机甲，在极夜中护送列车「归航号」。列车周围的蓝圈能让你修复机体、提高输出，可下一座补给信标偏偏亮在敌群身后。留在车旁，还是冲出去？

[**下载离线游戏 · ZIP 2.94 MiB**](https://github.com/hcycyxx/ashrail-polar-escort/releases/download/v1.0.0/ashrail-polar-escort-v1.0.0.zip)　·　[完整工程](https://github.com/hcycyxx/ashrail-polar-escort/archive/refs/heads/main.zip)　·　[更新记录](CHANGELOG.md)　·　[文件校验](docs/SHA256SUMS.txt)

[![白隼在静海深渊迎战蚀日之心，蓝色护航圈覆盖着归航号](docs/images/abyss.jpg)](docs/images/abyss.jpg)

## 一分钟上手

1. 下载上面的游戏 ZIP，解压到固定文件夹，用桌面版 Chrome 或 Edge 打开 **烬轨_极夜护航.html**。不需要安装程序、网络或账号。GitHub 文件预览页不能直接玩。
2. 第一局选 **白隼**，按 **Enter** 出发。机甲会自动瞄准，绕着列车移动，拾取发光晶体。右下角的共鸣蓄满时，按 **E** 清场。
3. 升级时战斗暂停，从三张卡中选一张强化协议。可以试试把 **萤火僚机** 升到 II 级，等 **蜂群号令** 出现，让整支编队打出双连击。

每段航线突围 70 秒，击败镇守者后进入下一段。守住机甲和列车的两条耐久，穿过**霜降港 → 熔沙盆地 → 静海深渊**。完整护航通常用时四到五分钟，选卡时间另计。

| [![机库中可选白隼、赤磐、弦月](docs/images/hangar.jpg)](docs/images/hangar.jpg) | [![三选一协议：萤火僚机、电弧跃迁和紧急储能](docs/images/draft.jpg)](docs/images/draft.jpg) |
| :--- | :--- |
| **在机库选机体**　白隼追踪单体，赤磐近距齐射，弦月擅长直线贯穿。 | **在战场拼构筑**　可选 28 张协议，包含 5 种进化与 2 种溢出补给。 |
| [![熔沙盆地的限时补给信标与流火落点](docs/images/basin.jpg)](docs/images/basin.jpg) | [![通关结算：击破 1504 台敌机、3 名镇守者，结算 189 枚余烬](docs/images/arrival.jpg)](docs/images/arrival.jpg) |
| **读懂战场**　躲开红色预警，橙色是己方流火。捡取绿色信标，修复列车并补充共鸣和重铸次数。 | **把余烬带回工坊**　强化机体、牵引、储能或重铸。再试试险境航线、每日航线和 8 枚勋章。 |

以上均为游戏离线运行时的浏览器截图。点击图片可放大。

## 操作与设置

| 动作 | 键盘 | 触屏或鼠标 |
| :--- | :--- | :--- |
| 选机体、选协议 | 1 / 2 / 3 | 点机体或卡片 |
| 出发、重试 | Enter | 点启动按钮 |
| 移动 | WASD 或方向键 | 按住战场空白处拖动 |
| 冲刺 | Space 或 Shift | 右下角「冲刺」 |
| 共鸣 | E | 能量满后点「共鸣」 |
| 重铸 | 选卡时按 R | 点「重铸」 |
| 暂停、返回 | Esc 或 P | 点暂停或返回 |

按 **F** 切换全屏，**M** 切换声音，也可以在「系统设置」中关闭镜头震动。浏览器在第一次点击或按键后才允许发声。窗口失去焦点时，战斗会暂停。

<details>
<summary><strong>五条进化路线</strong> · 将左列升到 II 级后，对应进化才有机会出现在选项中。</summary>

| 基础协议 | 进化协议 | 变化 |
| :--- | :--- | :--- |
| 回旋刃环 | 日冕王冠 | 新增反向旋转的灼烧外环 |
| 萤火僚机 | 蜂群号令 | 追加两架僚机，整队双连击 |
| 零度波纹 | 冰封纪元 | 全屏冲击，短暂停滞非首领目标 |
| 电弧跃迁 | 风暴之眼 | 连锁范围和跳跃次数翻倍，附带迟滞 |
| 天降流火 | 星火燎原 | 每颗流星再引发三次延迟爆破 |

</details>

## 存档、更新与限制

- **存档**：工坊、勋章、成绩与偏好保存在本机浏览器的本地存储中，没有云同步。单局中途关闭不会续关。隐私模式、换浏览器、移动文件或清理浏览器数据可能导致进度不可见。
- **更新**：从 [Releases](https://github.com/hcycyxx/ashrail-polar-escort/releases) 下载新版本，先把旧 HTML 另存备份，再在原位置替换同名文件。跨版本存档兼容性以对应版本说明为准。
- **卸载**：关闭并删除游戏 HTML 即可。若也想移除本地进度，可在删除前从浏览器开发者工具的「应用 → 本地存储」中只删除此页的 `ashrail.1.meta`；无需清空所有网站数据。
- **兼容性**：推荐桌面横屏游玩。已在 Chromium 离线环境验证标准航线通关、失败重试与读档；触控采用模拟输入验证。真实移动设备和 Safari 未实机测试，暂未实现手柄操作。60 Hz 为逻辑步频，显示帧率取决于设备。

## 从源码构建

源码包已含全部贴图，构建只需 Python 3.10 或更高版本，无须安装 Blender。解压工程，在仓库根目录运行：

```bash
python3 tools/build.py
```

Windows 可用 `py -3 tools/build.py`。生成的入口为 [deliver/烬轨_极夜护航.html](deliver/烬轨_极夜护航.html)。机甲和列车由三维模型预渲染，游戏使用 Canvas 2D 绘制俯视战场，音乐与音效由 Web Audio 实时合成。

[构建、素材生成与测试](docs/BUILD.md) · [美术、字体与权利说明](docs/CREDITS.md)
