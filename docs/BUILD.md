# 复现与验收

## 两种成品

- 本地直接玩：[离线游戏](../deliver/烬轨_极夜护航.html)，包含全部图像、声音程序和游戏逻辑。双击打开即可，不依赖服务器或联网。
- Toy 版：将首页、CSS、脚本和图集分开。ZIP 根目录为 `index.html`，另有 `css/`、`js/`、`art/`。所有资源都是相对路径，不引用外部服务。只有存档接口与受限全屏的处理不同：Toy 在浏览器内备份，离线单文件可在设备间携带 JSON。

在项目根目录，用 Python 3.10 以上版本构建，仅依赖标准库。Windows 可将 `python3` 改成 `py -3`。不要先运行根目录脚本，它会校验离线成品与源码一致。

```bash
python3 tools/build.py
python3 build.py
```

第一条命令会生成 `deliver/烬轨_极夜护航.html` 和供测试使用的 `build/sim.cjs`。第二条命令在 `deliver/` 生成 Toy ZIP。选用现有贴图构建时，不依赖 Blender。生成的文件会覆写对应同名构建产物。

## 工程结构

| 文件 | 职责 |
| --- | --- |
| src/index.html | 模板、资源及脚本插槽 |
| src/game.js | 游戏固定步长、护航规则、升级、敌潮、分支、局外进度 |
| src/range.js | 新的活动边界、镜头、停站安装、组件效果、回援、远征物资和敌群入场 |
| src/range-view.js | 扩展场地、车厢、挂接预览、雷达和回援提示 |
| src/view.js、src/play.js、src/dispatch.js | 基本绘制、机库、战斗、道岔、救援与结算 |
| src/crown.js、src/crown-view.js | 极冠天穹的规则与画面，参考[隐藏航段](CROWN.md) |
| src/sound.js、src/entry.js | Web Audio 音乐音效，浏览器键鼠、触摸、存档和渲染入口 |
| src/joints.js、src/motion.js | 关节投影、独立炮架与悬浮姿态、悬挂和敌人的动作 |
| art/ | 当前游戏加载 27 张项目原创 WebP，旧版扁平机体图不参与构建 |

`tools/build.py` 将规则和绘制源文件按顺序拼接成一个闭包，因此其中的片段不能单独当模块加载。运行环境本身不需要 Node.js 或 Python。

## 复测

可选的逻辑测试环境：Node.js 18+，先执行上述两条构建命令。

```bash
node --check build/sim.cjs
node tools/lift-check.cjs
node tools/convoy-check.cjs
node tools/crown-check.cjs
node tools/routes.cjs
python3 tools/toy-engine.py
```

分别检查引擎语法、主武器的近远命中和低刺激模式一致性、车厢组合与回援等边界条件、极光闸门与首领判定，以及 23 场不同路线的局内流程。最后一行从本项目生成的 Toy 包读取引擎，复核 27 张原图、核心代码一致性，随后对该引擎再执行三组逻辑检查。

可选浏览器验收：安装 Python 包 Pillow、Playwright 及 Chromium，或令 `CHROMIUM_PATH` 指向已有可执行文件。示例如下；浏览器使用临时环境，不读取玩家的真实档案。安装依赖可能需联网，运行游戏本身不需要。

```bash
python3 -m pip install pillow playwright
python3 -m playwright install chromium
python3 tools/crown-chrome.py
python3 full.py
python3 touch.py
python3 tools/camera.py
python3 tools/controls.py
```

- `tools/crown-chrome.py` 与 `full.py` 按这个顺序运行；后者读取前者保存的默认种子四站结果来比对。前者打开实际离线文件，后者只在 127.0.0.1 的临时端口提供 ZIP 内素材，并通过嵌套 iframe 操作。查验完毕后本地服务退出。
- `touch.py` 同样使用回环地址，检查 Toy 在桌面与存储受限的移动模拟容器中的鼠标、键盘、双指及存档行为。测试脚本会阻止本机站点以外的访问。
- `tools/camera.py` 从四个方向走到尽头，再回援；随后取物资并飞行返车。
- `tools/controls.py` 验证离线触屏、JSON 导入导出与恢复。若需要复现旧档迁移，运行前设置 `ASHRAIL_OLD_HTML` 为原版 1.3.0 离线 HTML 的绝对路径。脚本核对旧版文件摘要，再在临时目录、独立浏览器环境中生成进度。未提供旧版时跳过迁移检查。
- 当前执行的日志、截图输出到 `proof/`。本版[实测摘要](QA.md)列出了测试环境、输入方法和结果。`tools/pilot.cjs` 等仅用于测试，不包含在游戏入口中。

- 复现动作比较时，先将 ASHRAIL_OLD_HTML 设为原版 1.3.0 单文件绝对路径，再执行 `python3 tools/test-motion.py` 及 `python3 tools/raf-live.py`。该脚本会核对旧版的 SHA-256，使用独立的浏览器配置重复离线输入，另建一个同引擎的可控敌人动作场景。不同机器上的耗时不是固定值。
- Toy 入口以 JS 最终字节的 SHA-256 前 16 个十六进制字符命名三份变动脚本。旧版本未改动的资源名不变。再次修改其他资产时也须按此规则处理发生变化的文件，入口保持根目录 index.html。构建脚本已校验脚本与图集的引用集合和 ZIP 完整性。

## 可选：从头生成美术


通常无需重新渲染。若要重建，请用干净的源码副本，确保 `art/` 中没有自行添加的同名素材。此过程会重写图像。参考环境：Blender 4.3.2 / Cycles、Python 3.12、NumPy、SciPy、Pillow，另需 DejaVu Sans Condensed Bold。在仓库根目录运行：

```bash
python3 -m pip install numpy scipy pillow
blender -b -t 6 --factory-startup --python tools/forge.py -- 0 1 2 train 3 4 5 6 7 8 9 10
python3 tools/landscape.py
blender -b -t 2 --factory-startup --python-exit-code 7 --python tools/crown-forge.py
python3 tools/crown-landscape.py
blender -b -t 3 --factory-startup --python-exit-code 1 --python tools/rig-bake.py -- 0 1 2 3 4 5 6 7 8 9 10 11 12
python3 tools/rig-pack.py
python3 tools/build.py
```

若本机字体路径不同，运行第二个 Python 脚本前将 `ASHRAIL_DECK_FONT` 指向本机的 DejaVuSansCondensed-Bold.ttf。渲染器、字体和图像编码器版本可能令重渲结果略有差异；仅构建现有资源时无需使用字体文件。
