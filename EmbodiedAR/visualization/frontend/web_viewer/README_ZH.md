# EmbodiedAR Web UI

[English](README.md) | 简体中文

[项目首页](../../../README_ZH.md)

EmbodiedAR 界面使用本地 shadcn/ui（New York）源码、Lucide React 图标与 Motion 动画。默认浅色，主题选择保存在浏览器。Python 服务与当前项目的三维模型接口保持原入口。

控制页保留当前项目的设备连接、S53 JSON 动作加载与播放、场景文件选择。加载动作只预处理并显示首帧；点击播放后才开始播放，连接 VR 时同时发送。动作的暂停、继续、进度和倍速与录制回放分别控制。

网页服务不再提供 PHC 机器人交互或其旧接口。Pico 动捕、录制回放与 S53 JSON 动作播放仍可使用；新录制文件以 `Recording-` 和时间命名。

## 构建

从项目根目录进入前端目录执行（需要 Node.js，可使用 22 或 24）：

```sh
cd visualization/frontend/web_viewer
npm ci
npm run build
```

构建输出为 `ui-assets/`，由已有 Python HTTP 服务直接提供。输出文件及伴随许可文件应随源码一起分发，普通运行不需要 Node 或 npm，也不需要额外启动开发服务器。完整后端需要先准备 [授权模型资产](../../../docs/assets.md)，然后回到项目根目录启动：

```sh
cd ../../..
bash start_web_viewer.sh
```

## 场景文件

将场景文件放在项目根目录的 `scene/` 中，在控制面板“场景与显示”中刷新列表并选择文件。PLY 文件通过文件头区分：包含三角面的网格由 Three.js 加载，其他 PLY 交给 Spark 作为高斯场景或点云加载；`.splat`、`.spz`、`.ksplat`、`.sog` 和 `.zip` 继续由 Spark 加载。网格支持顶点颜色，并在缺少法线时自动计算法线。

场景直接使用文件中的坐标，不会自动与机器人或人体配准。大体积网格需要更多浏览器内存和加载时间，建议优先使用简化后的版本。切换场景失败时，画面保留上一个成功加载的场景。

`vendor/` 保存查看器使用的第三方库。Three.js 0.180.0 的扩展模块位于 `vendor/three/addons/`，Spark 2.1.0 在选择高斯场景时按需从本地加载。

## 边界

- `ui/app.tsx`：React 界面，使用 shadcn/ui 组件。TabsContent 持续挂载；切换不会丢失录制文件、进度或旧控制器的 DOM 引用。
- `ui/components/ui/`：来自 shadcn/ui 官方 New York 源码，保留 MIT 许可证。局部修改为项目路径、统一 Motion 动画；主题用 CSS 变量。
- `control-panel.js`：触边展开、自动收起、键盘和触屏行为；Motion 只动画 transform。
- `main.js`：现有三维与 HTTP 控制逻辑；React 不接管高频人体/机器人数据。状态文本、按钮 disabled 和原生下拉选项仍由此模块维护；这些节点始终保持挂载。
- Switch / Slider 通过隐藏原生输入保持已有 change/input 接口；`embodiedar:controls` 同步 S53 动作和录制回放的滑块值、时长及可用状态。
- 三维模块在 UI 挂载后独立加载，使用 `vendor/` 中的本地库。三维资源加载失败不会阻塞页签、面板或主题；界面显示加载错误，不将不可用操作伪装成功。
- 界面动画使用 Motion。减少动态效果设置会关闭位移；主题即时切换，不重新加载场景或改变模型材质。

## 握手开场

每个标签页会话首次进入时展示开场，完成或跳过后使用 `sessionStorage` 记录，同一会话刷新不会重复。存储不可用时仍可正常握手或跳过；系统启用“减少动态效果”时直接进入工作区。

- `ui/assets/opening-characters.svg`：可独立编辑的分层 SVG 角色，颜色由主题变量控制。
- `ui/components/opening-experience.tsx`：Motion 弹簧跟随与固定长度的双关节手臂求解。鼠标移到机器人手掌附近并停留 200ms 后握手；触屏需要从人的手掌开始拖动，取消触摸不会误触发。
- 握手时手掌收拢、轻微回应，随后松手收臂，角色向两侧移动并渐隐。三维模块并行加载，开场不等待外部模型或设备。
- `ui/components/opening-background.tsx`：低对比度透视网格、双侧径向光晕、14 个粒子组成的 4 组短连线。Motion 驱动轻微漂移与鼠标视差；触屏隐藏两组粒子。开场没有额外三维渲染器，也不展示真实场景作为动态背景。
- 标题逐字淡入、提示轻微呼吸，握手成功时切换提示并显示接触光环；背景随退场淡出，关闭开场时停止动画。
- 开场使用模态焦点管理；“握手进入”支持键盘，右下角“跳过”与 `Esc` 可随时结束。相关计时、订阅和动画在离场时清理。

重新体验可在新的标签页直接输入页面地址打开（同一标签页普通刷新不重播）。

## 验证

```sh
npm run build
npm run typecheck
npx playwright install chromium
npm run test:browser
```

浏览器用模拟接口验证导航、深浅主题、控件适配和面板行为；开场另验证鼠标关节跟随、握手退场、触屏拖动/取消、键盘跳过、会话记忆与减少动态效果。不启动雷达或控制真实机器人。

上述验证命令在前端目录执行。可通过 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 使用已有 Chromium；浏览器测试需要允许本机 HTTP 监听。第三方来源与待确认授权见 [第三方说明](../../../THIRD_PARTY_NOTICES.md)。
