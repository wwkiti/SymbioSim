# SymbioSim Web UI

[English](README.md) | 简体中文

[项目首页](../../../README_ZH.md)

SymbioSim 界面使用 React 19、`@radix-ui/themes` 3.3.0（MIT）、Lucide React 图标与 Motion 动画。工作台、徽标和握手点云开场统一采用冰川灰蓝配色。默认显示浅色主题，浏览器会记住主题选择。Python 服务与当前项目的三维模型接口保持原入口。

控制页保留当前项目的设备连接、S53 JSON 动作加载与播放、场景文件选择。加载动作只预处理并显示首帧；点击播放后才开始播放，连接 VR 时同时发送。动作的暂停、继续、进度和倍速与录制回放分别控制。

网页服务不再提供 PHC 机器人交互或其旧接口。Pico 动捕、录制回放与 S53 JSON 动作播放仍可使用；新录制文件以 `Recording-` 和时间命名。

## 科研时空评测台

顶栏显示当前场景和轨道。**PC Web ⇄ PICO** 分别显示 TCP 机器人动作传输和 UDP 人体动捕的状态，点击可打开设备连接。顶栏可切换相机和主题。点击 **三屏** 展开两个同步预览，点击小窗可切换主视角，再次点击 **三屏** 恢复单屏。按 **H** 进入纯净视图，再按一次或点击角落按钮恢复。

底部时间轴优先控制录制回放，退出回放后自动切回已加载的 S53 动作。拖动时间轴定位，按**空格**播放或暂停，按 **←** 或 **→** 每次移动 1/30 秒。点击倍速按钮循环切换 0.5×、1× 和 2×。点击 FPS 可查看帧率趋势、运行时长和日志。

按 **M** 或点击“标记”记录当前时刻，点击时间轴上的菱形可跳回该时刻。在“标记列表”中可修改标签和备注、跳转、删除或点击“导出 JSON”。标记按轨道类型和文件名保存在当前浏览器的本地存储中。导出内容包含场景、轨道、秒数、帧号、标签和备注。编辑输入框、使用下拉框或打开对话框时，工作台快捷键暂停响应。**Esc** 优先关闭浮窗，再收起控制台。

## 构建

从项目根目录进入前端目录执行（需要 Node.js，可使用 22 或 24）：

```sh
cd visualization/frontend/web_viewer
npm ci
npm run build
```

Vite 将 `@radix-ui/themes/styles.css` 与工作台样式一起打包到 `ui-assets/ui.css`。Python HTTP 服务直接提供 `ui-assets/` 中的文件，运行时无需访问外部 CDN。输出文件及伴随许可文件应随源码一起分发，普通运行不需要 Node 或 npm，也不需要额外启动开发服务器。完整后端需要先准备 [授权模型资产](../../../docs/assets.md)，然后回到项目根目录启动：

```sh
cd ../../..
bash start_web_viewer.sh
```

## 场景文件

将场景文件放在项目根目录的 `scene/` 中，在控制面板“场景与显示”中刷新列表并选择文件。PLY 文件通过文件头区分：包含三角面的网格由 Three.js 加载，其他 PLY 交给 Spark 作为高斯场景或点云加载；`.splat`、`.spz`、`.ksplat`、`.sog` 和 `.zip` 继续由 Spark 加载。网格支持顶点颜色，并在缺少法线时自动计算法线。

场景直接使用文件中的坐标，不会自动与机器人或人体配准。大体积网格需要更多浏览器内存和加载时间，建议优先使用简化后的版本。切换场景失败时，画面保留上一个成功加载的场景。

`vendor/` 保存查看器使用的第三方库。Three.js 0.180.0 的扩展模块位于 `vendor/three/addons/`，Spark 2.1.0 在选择高斯场景时按需从本地加载。

## 边界

- `ui/app.tsx` 同步主题按钮和 Radix `Theme` 的明暗设置。根节点使用 `hasBackground={false}`，控件以外的指针事件直接交给 WebGL 画布。两组 `Tabs.Content` 均使用 `forceMount`，切换页签时保留文件选择、播放进度和控制器的 DOM 引用。
- `ui/styles.css` 统一定义浅色和深色主题的色阶，弹出面板和对话框沿用同一套配色。动作、场景、录制和标记分类都使用按 Radix 主题样式显示的原生 `select`，前三项仍由控制器动态填充。
- `control-panel.js` 管理触边展开、自动收起、键盘和触屏操作。点击底栏“控制”或“录制与回放”可固定相应面板。再次点击同一按钮、点击关闭按钮或画面、按 `Esc` 均可收起。
- `ui/components/viewer-overlay.tsx` 渲染工作台。`ui/track.ts` 读取现有控件并将操作交给它们执行。`ui/components/evaluation.tsx` 管理本地标记和 JSON 导出。`ui/presentation.ts` 读取控制器输出，通过 `requestAnimationFrame` 测量页面帧率。监视器在内存中保留最近 60 秒的采样和最多 80 条运行日志。
- `main.js`：现有三维与 HTTP 控制逻辑；React 不接管高频人体/机器人数据。状态文本、按钮 disabled 和原生下拉选项仍由此模块维护；这些节点始终保持挂载。
- Switch / Slider 通过隐藏原生输入保持已有 change/input 接口；`embodiedar:controls` 同步 S53 动作和录制回放的滑块值、时长及可用状态。
- 三维模块在 UI 挂载后独立加载，使用 `vendor/` 中的本地库。三维资源加载失败不会阻塞页签、面板或主题；界面显示加载错误，不将不可用操作伪装成功。
- 界面动画使用 Motion。减少动态效果设置会关闭位移；主题即时切换，不重新加载场景或改变模型材质。

## 握手开场

每个标签页首次访问时，镜头从握手处拉远，显示真人与 S53 机器人。开场约 4 秒后自动结束，也可以点击右上角“跳过”或按 `Esc` 提前结束。启用“减少动态效果”会直接进入工作区。若浏览器允许，`sessionStorage` 会使用 `embodiedar-opening-seen` 记录本次会话的开场状态。

`ui/components/opening-cloud.ts` 将 `ui/assets/opening-pose.bin` 中的 51,000 个采样点投影到独立画布。Vite 将点云数据内嵌在按需加载的开场脚本中。三维工作区同步加载，开场失败时仍可使用。构建后可运行 `npx vite preview` 预览界面与开场。实时数据、场景文件和录制功能需要启动 Python 服务。

## 验证

```sh
npm run build
npm run typecheck
node --test tests/human-mesh.test.js
npx playwright install chromium
npm run test:browser
```

浏览器使用模拟接口验证导航、深浅主题、控件适配、面板行为、轨道切换、逐帧定位、纯净视图和标记导出。开场测试覆盖点云绘制、自动退场、触屏与键盘跳过、加载失败、会话记忆和减少动态效果。测试无需连接真实设备。

上述验证命令在前端目录执行。可通过 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 使用已有 Chromium；浏览器测试需要允许本机 HTTP 监听。第三方来源与待确认授权见 [第三方说明](../../../THIRD_PARTY_NOTICES.md)。
