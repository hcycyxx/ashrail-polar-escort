# 构建与复现

## 生成离线游戏

在仓库根目录运行 `python3 tools/build.py`，Windows 可以使用 `py -3 tools/build.py`。需要 Python 3.10+，只用标准库。脚本将 24 个 WebP、脚本和样式内嵌到单个 HTML，输出 `deliver/烬轨_极夜护航.html`。直接运行下载好的 HTML 不需要 Python。

| 入口 | 内容 |
| :--- | :--- |
| [src/index.html](../src/index.html) | 离线 HTML 模板，含资源和脚本占位符，请使用构建后的入口 |
| [src/game.js](../src/game.js) | 机体、协议、航段、敌潮、碰撞、局内外成长与存档字段 |
| [src/view.js](../src/view.js) 和 [src/play.js](../src/play.js) | 机库、选卡、战斗画面与操作区 |
| [src/sound.js](../src/sound.js) | Web Audio 配乐与音效 |
| [src/entry.js](../src/entry.js) | 键鼠、触屏、读档、写档和固定 60 Hz 更新 |
| [tools/build.py](../tools/build.py) | 从源文件生成离线 HTML 和测试用逻辑模块 |

构建脚本按 `game.js`、`view.js`、`play.js` 的顺序拼接同一个闭包。三者是源码片段，不能分开执行；要做语法检查，可以在构建完成后运行 `node --check build/sim.cjs`。正常构建和游玩不依赖 Node.js。

## 复现一局离线测试

可选测试单独使用 Python、Pillow、Playwright 和 Chromium。安装依赖需联网，测试本身以离线浏览器上下文运行。请在本机的独立虚拟环境执行：

```bash
python3 -m pip install pillow playwright
python3 -m playwright install chromium
export CHROMIUM_PATH="$(python3 -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')"
python3 tools/accept.py
```

也可将 `CHROMIUM_PATH` 设为已安装的 Chromium 或 Chrome 可执行文件路径。浏览器需能显示简体中文。

[验收脚本](../tools/accept.py) 打开实际离线入口，通过键鼠和模拟触控检查机库、暂停、重开、升级、胜负结算、工坊改造与刷新读档。完整航程采用固定开局种子和加速测试时钟，驱动 [测试操作脚本](../tools/pilot.cjs) 选择方向、技能与卡片，不修改机体数值。正常游戏不包含该脚本。截图与结果保存在本地 `proof/`，不提交生成的测试文件。

## 可选：从头生成美术

通常无需重新渲染。若要重建，请用干净的源码副本，确保 `art/` 中没有自行添加的同名素材。此过程会重写图像。参考环境：Blender 4.3.2 / Cycles、Python 3.12、NumPy、SciPy、Pillow，另需 DejaVu Sans Condensed Bold。在仓库根目录运行：

```bash
python3 -m pip install numpy scipy pillow
blender -b -t 6 --factory-startup --python tools/forge.py -- 0 1 2 train 3 4 5 6 7 8 9 10
python3 tools/landscape.py
python3 tools/build.py
```

若本机字体路径不同，运行第二个 Python 脚本前将 `ASHRAIL_DECK_FONT` 指向本机的 DejaVuSansCondensed-Bold.ttf。渲染器、字体和图像编码器版本可能令重渲结果略有差异；仅构建现有资源时无需使用字体文件。
