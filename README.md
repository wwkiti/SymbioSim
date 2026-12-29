<div align="center">

<h1><img src="docs/assets/symbiosim_icon.svg" width="32" height="32" alt="SymbioSim" align="absmiddle" /> SymbioSim</h1>

**面向人形机器人与具身智能研究的 AR 工具箱**

简体中文 | [English](README_EN.md)

[![项目主页](https://img.shields.io/badge/Project_Page-Live-3B6EA5)](https://wwkiti.github.io/SymbioSim/) [![SymBridge 论文 · SIGGRAPH Asia 2025](https://img.shields.io/badge/SymBridge-SIGGRAPH_Asia_2025-3B6EA5)](https://arxiv.org/abs/2502.07358) [![AG²aussian 论文 · ICCV 2025](https://img.shields.io/badge/AG%C2%B2aussian-ICCV_2025-3B6EA5)](https://arxiv.org/abs/2508.01740) [![许可证待定](https://img.shields.io/badge/License-TBD-lightgrey)](#9-详细文档与说明)

[快速开始](#3-快速开始) · [坐标系对齐与场景配准](#4-坐标系对齐与场景配准) · [核心模块](#5-核心模块) · [接入你的方法](#6-接入你的方法--扩展指南) · [系统总览与功能演示](#系统总览与功能演示) · [系统界面与功能介绍](#系统界面与功能介绍) · [引用说明](#8-引用说明)

</div>

## 1. 项目概览

SymbioSim 是面向人形机器人与具身智能的增强现实（AR）人在环仿真与评估平台。平台将重建的三维场景、机器人运动轨迹和人体动作捕捉数据映射到同一世界坐标系，支持多视角回放、实时 AR 交互和算法评估。

| PICO · AR 透视 | Web · 3DGS 回放 |
| :---: | :---: |
| <img src="docs/assets/demo_ar_passthrough.jpg" width="460" alt="佩戴 PICO 头显的研究者和透视画面中挥手的夸父 S53"> | <img src="docs/assets/demo_3dgs_replay.jpg" width="460" alt="在重建的房间里，SMPL 人体模型与夸父 S53 握手"> |
| 研究者在实验室里与虚拟 S53 挥手打招呼。 | 从第三人称视角回看人和机器人握手的瞬间。 |

[EmbodiedAR](EmbodiedAR/README_ZH.md) 提供浏览器端的可视化、录制与回放功能，[KuavoCon](KuavoCon/README_ZH.md) 负责 PICO 端的空间定位与人体动捕。研究者可在[核心模块](#5-核心模块)中独立开发和测试重建、配准、动作生成与评估方法。

## 2. 核心特性

- **AR 可视化** — 在浏览器中查看机器人，或通过 PICO 空间锚点将机器人放到实验室中。
- **三维重建** — 加载自定义重建算法导出的三维高斯泼溅（3DGS）场景或网格。
- **空间配准** — 用两个地面标记将已配准场景的原点、方向与实验室对应起来。
- **机器人交互** — 同时查看夸父 S53 机器人动作与实时或录制的人体动作。
- **评估与反馈** — 逐帧回看录制，标记关键时刻并导出 JSON 备注。自动指标计算和报告生成仍在规划中。
- **可扩展工具箱** — 独立开发、测试一个方法，再将输出交给其他模块使用。

## 3. 快速开始

电脑浏览器可独立回放机器人动作。只有头显实时交互和人体动捕需要 PICO 设备。

| 任务 | 入口 | 所需环境与数据 |
| --- | --- | --- |
| 查看或回放动作 | [1. 电脑离线演示](#模式-1-电脑离线演示) **推荐首次体验** | Python、本地模型和浏览器 |
| 在 AR 中观察机器人并采集人体动作 | [2. PICO 与电脑联动](#模式-2-pico-实时-ar-与全身动捕) | 电脑端环境、兼容头显和动捕追踪器 |
| 加载示例场景或自定义数据 | [3. 场景与动作](#模式-3-示例-3dgs-场景与自定义数据) | 电脑端环境和场景文件或 S53 JSON |
| 接入自己的算法 | [4. 自定义模块](#模式-4-自定义模块) | 方法实现和测试输入 |

### 模式 1. 电脑离线演示

Web 界面已预先构建。使用 Bash 和 Python 3.10，从仓库根目录安装依赖。

```bash
cd EmbodiedAR
python3.10 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

**离线启动也需要本地模型。** 以下文件需在仓库之外另行获取。

- 按[模型下载说明](EmbodiedAR/smpl/data/vibe_data/README_ZH.md)接受 [SMPL 官方许可](https://smpl.is.tue.mpg.de/modellicense.html)，下载兼容的中性模型 `SMPL_NEUTRAL.pkl`。
- 按[资产清单](EmbodiedAR/README_ZH.md#获取并放置-smpl-模型)另行准备辅助回归器 `J_regressor_extra.npy`、S53 的 URDF 文件及其引用的所有 STL 网格。

模型就绪后，在受信任的网络环境中，用同一个终端启动查看器。

```bash
bash start_web_viewer.sh
```

打开[本地查看器](http://127.0.0.1:8081)，无需连接设备。在**控制 → 机器人动作**中选择仓库自带的 `sit_on_chair.json`，点击**加载**预览第 0 帧，再点击 **▶ 播放**。仅回放动作无需下载场景。如需查看完整房间，请按[模式 3](#模式-3-示例-3dgs-场景与自定义数据)加载示例场景。

**可选的格式检查。** 开发自定义动作脚本时，可参考[合成动作示例](modules/robot/README_ZH.md#试用合成动作)，在没有模型文件的情况下验证 S53 动作格式。

### 模式 2. PICO 实时 AR 与全身动捕

1. 核对[设备兼容性](KuavoCon/README_ZH.md#设备兼容性)。项目面向支持空间锚点的 PICO 4 Ultra，全身动捕还需已标定的 PICO Motion Tracker 和 24 关节追踪模式。
2. 按[电脑与 PICO 连接指南](docs/vr_pc_setup_zh.md)配置、构建并安装 KuavoCon。
3. 按模式 1 启动 EmbodiedAR，点击**连接设备**，再启动头显应用，按[坐标系对齐与场景配准](#4-坐标系对齐与场景配准)中的步骤创建或恢复实验室锚点。
4. 机器人连接后播放 S53 动作。单独确认人体追踪是否有效，录制一次交互以便回看。

### 模式 3. 示例 3DGS 场景与自定义数据

**示例动作随 Git 仓库提供。** 示例场景超过 GitHub 的 100 MB 单文件限制，需单独下载。

| 文件路径（相对于仓库根目录） | 获取方式 | 查看器操作 |
| --- | --- | --- |
| `EmbodiedAR/kuavo_s53_data/sit_on_chair.json`（约 207 KB） | 克隆仓库后即可加载 | 在**机器人动作**中选择文件，点击**加载**，再点击 **▶ 播放**。 |
| `EmbodiedAR/scene/3dgs_registered.ply`（约 393 MB） | 场景发布后，从 [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) 下载并保存到左列路径，目录不存在时请先创建 | 在**场景与显示**中刷新列表，选择场景并等待加载完成。 |

**自定义数据。** 查看器直接使用文件中的坐标。将[已配准的场景](#4-坐标系对齐与场景配准)（`.ply`、`.splat`、`.spz` 或 `.ksplat`）放入 `EmbodiedAR/scene/`，将符合 [S53 帧格式](docs/communication_protocol.md#动作文件)的动作放入 `EmbodiedAR/kuavo_s53_data/`。回放限制见[实测演示](EmbodiedAR/README_ZH.md#实测演示)。

### 模式 4. 自定义模块

按[接入你的方法](#6-接入你的方法--扩展指南)中的步骤独立测试重建、配准、动作生成或评估方法，无需启动 Web 或头显客户端。

## 4. 坐标系对齐与场景配准

场景和 S53 动作共用一个世界坐标系。示例场景已完成配准，可直接在浏览器中回放。自定义场景需先完成第 1 步。使用 PICO 时，还需按第 2 至 4 步将场景对齐到实验室。

1. **在电脑上预配准场景。** 加载场景前，可用 [SuperSplat Editor](https://superspl.at/editor) 在浏览器中清理、裁剪导出的 3DGS `.ply` 场景，通过平移、旋转和缩放完成预配准。也可以使用自己的配准工具。保存时采用以米为单位、Z 轴向上的右手坐标系，原点与实验室地面原点标记重合，`+X` 指向方向标记。
2. **准备地面标记。** 在实验室地面固定原点标记，沿重建场景的 `+X` 方向放置方向标记，两点相距至少 **25 厘米**。朝向由这两点确定，与头显朝向无关。
3. **首次在 PICO 上进行两点标定。** 从 `LabAnchorStartup` 启动，允许访问空间数据。若尚无锚点，程序会进入 `AnchorCalibration`。
   - 先松开按键，用右手柄射线对准原点标记，按 **A** 确认。
   - 再对准方向标记，按 **A** 确认。确认方向前可按右手柄 **B** 重选原点。
   - 等待锚点保存。程序会返回 `LabAnchorStartup` 重新定位，成功后自动进入 `RobotKuavoInteractor`。
4. **日常恢复与重新标定。** 之后每次启动时，程序都会尝试自动恢复锚点。
   - **恢复失败时**，环顾四周，按右手柄 **A** 重试。定位服务就绪且查询结束后，也可按右手柄 **B** 重新标定。
   - **在主场景中**，同时按住**左手柄 X + 右手柄 A** 持续 **5 秒**，即可重新标定。若锚点查询仍在进行，请继续按住直至进入标定界面。
   - **取消重新标定时**，若有有效的锚点记录，可在选点期间按左手柄 **Y**，程序会尝试恢复原锚点。

Web 端发送 S53 动作时，将世界位置 `[x, y, z]` 转换为 Unity 的 `[-y, z, x]`，因此世界 `+X` 对应 Unity `+Z`。场景文件保留世界坐标，Unity 接收端无需重复转换。

[查看 PICO AR 透视实拍](docs/assets/demo_ar_passthrough.jpg) · [空间锚点使用说明](KuavoCon/docs/spatial_anchor_guide.md) · [通信协议与坐标转换](docs/communication_protocol.md)

<!-- TODO: 补充 PICO 端空间锚点标定界面真实截图，存为 docs/assets/ar_anchor_calibration.png 后在此插入。 -->

## 5. 核心模块

**EmbodiedAR 是可视化与评估前端**，用于检查和回放实验结果。重建、配准和动作生成均可独立运行，无需封装到 EmbodiedAR 中。

| 模块 | 职责 | 当前进展 |
| --- | --- | --- |
| [三维重建](modules/reconstruction/README_ZH.md) | 从相机数据导出 3DGS 场景或三角网格 | 已为导出工具预留目录 |
| [空间配准](modules/alignment/README_ZH.md) | 根据场景和标记点输出配准场景与坐标变换 | 工具箱集成中，头显标定已在 KuavoCon 实现 |
| [机器人](modules/robot/README_ZH.md) | 根据机器人模型和任务生成运动轨迹 | 动作生成待接入，两端已有 S53 回放功能 |
| [评估](modules/evaluation/README_ZH.md) | 将实验记录和参考数据转为指标、失败案例和反馈 | 已提出报告格式草案 |
| [Web 演示 · EmbodiedAR](EmbodiedAR/README_ZH.md) | 查看场景与动作，录制和回放实验 | 备齐本地资产后可用 |
| [AR/VR 客户端 · KuavoCon](KuavoCon/README_ZH.md) | 实验室锚点定位与人体动捕推流 | Unity 源码已提供，AR 端已完成 PICO 真机验收 |

## 6. 接入你的方法 / 扩展指南

1. **选择目录。** 根据[模块表](#5-核心模块)新建 `modules/<module>/<method>/`，附上独立 README、依赖、示例输入、运行命令和测试。受限数据保留在本地。
2. **写清输入输出。** 场景需注明单位、轴向、尺度和变换方向。轨迹需注明机器人型号、关节顺序和时间基准。查看器已支持配准后的 PLY 和 [S53 JSON](modules/robot/README_ZH.md#现有-s53-回放格式)。
3. **做一次对照实验。** 固定输入、标定参数和方法版本，独立运行方法与测试，再与基线对比。需要时可在 EmbodiedAR 中回放结果。

**【规划中的接口示意】** 当前尚无统一运行器或自动报告生成工具。

```text
方法（输入，配置） -> 结果 + 运行记录
评估（结果，参考数据，运行记录） -> 指标 + 失败案例 + 改进建议
```

在[示例报告](modules/evaluation/README_ZH.md)中，椅背标记点的假设误差为 4 厘米，超过 3 厘米的阈值。可先检查场景尺度和 `+X` 方向标记，每次只调整一项设置，用同一组标记点重新评估并逐点比较误差。

## 7. 示例展示

### 系统总览与功能演示

以下展示最新系统工作台界面及三段实机录屏。点击截图可查看原图；受 GitHub Markdown 渲染限制，点击视频封面图或下方链接即可打开仓库内对应 MP4 文件。

#### 系统界面总览

[![SymbioSim 三屏同显工作台界面，在办公室 3DGS 场景中回放人体与夸父 S53 的握手动作，右上角同时显示机器人与真人视角，底部展示时间轴与标记控件](docs/assets/web_ui_system_overview.png)](docs/assets/web_ui_system_overview.png)

SymbioSim 在办公室三维高斯泼溅（3DGS）场景（`3dgs_registered.ply`）中回放人机握手动作（`Handshake`），开启**三屏同显**（自由主视图与右上角机器人、真人双辅助视角），底部时间轴展示回放进度、帧位置、播放速度与评测标记控件。

#### 核心功能演示视频

| PC Web · 录制与回放（59s） | PC Web · 在线交互推理（27s） |
| :---: | :---: |
| <a href="docs/assets/demo_record_replay.mp4"><img src="docs/assets/demo_record_replay_poster.jpg" width="460" alt="PC Web 端录制与回放演示视频封面，展示三屏同显与时间轴评测标记"></a> | <a href="docs/assets/demo_live_inference.mp4"><img src="docs/assets/demo_live_inference_poster.jpg" width="460" alt="PC Web 端在线交互推理演示视频封面，展示 Handshake 实时推理面板与人机握手"></a> |
| 打开已有 `Bend` 录制文件，演示播放/停止、0.5×–2× 变速、时间轴跳转、添加并定位评测标记、查看标记分类与系统性能，以及三屏多视角切换回放。 · [观看 / 下载 MP4](docs/assets/demo_record_replay.mp4) | 连接 PICO 与 VR 就绪后启动 `Handshake` 实时交互推理，在三维办公场景中驱动夸父 S53 与人体模型握手，界面实时显示预测帧数、推理帧率、延迟与 VR 同步状态。 · [观看 / 下载 MP4](docs/assets/demo_live_inference.mp4) |

| PICO 4 Ultra · AR 端实时交互（20s） |
| :---: |
| <a href="docs/assets/demo_ar_live_interaction.mp4"><img src="docs/assets/demo_ar_live_interaction_poster.jpg" width="460" alt="PICO 4 Ultra 第一人称 AR 透视演示视频封面，展示虚拟夸父 S53 握手交互与 S53 实时交互面板"></a> |
| PICO 4 Ultra 第一人称 AR 透视画面中展示空间锚点对齐的虚拟夸父 S53 与悬浮 `S53 实时交互` 面板；操作者通过手柄射线启动并停止 `Handshake` 实时推理，机器人伸出手臂向手柄靠近响应，面板同步显示 TCP/UDP 频率与实时推理帧率。 · [观看 / 下载 MP4](docs/assets/demo_ar_live_interaction.mp4) |

### 系统界面与功能介绍

以下展示科研时空评测台的主要界面与操作流程，涵盖三屏多视角回放、实时交互推理、评测标记与录制回放。

#### 1. 科研时空评测台

工作台采用 Radix Themes 和冰川灰蓝（Glacier Slate Blue）配色。点击截图可查看原图。

[![SymbioSim 科研时空评测台在真人主视角与三屏同显下回放 Bend 录制文件，右上与右下分别显示自由与机器人视角，底部时间轴显示第 582/854 帧与三个菱形标记](docs/assets/web_ui_workbench_multiview.png)](docs/assets/web_ui_workbench_multiview.png)

- **顶部状态栏**显示 SymbioSim 徽标、当前场景和轨道文件名。**PC Web ⇄ PICO** 分别显示机器人动作下发（**TCP**）和人体追踪数据接收（**UDP**）两条链路的状态，点击可打开设备连接设置。
- **视角切换器**提供**自由 / 机器人 / 真人**三种视角，并支持开启**三屏**同显主视图与两个辅助视角预览。自由视角下，左键拖动旋转、右键拖动平移、滚轮缩放。机器人和真人视角分别需要对应的姿态数据。按 `H` 进入或退出纯净视图，点击月亮或太阳图标切换浅色（Glacier Light）与深色（Glacier Dark）主题。
- **底部通栏时间轴**自动跟随已加载的 S53 动作或当前回放轨道。沿刻度尺拖动定位，对照等宽时间码和帧计数器查看进度。按 `Space` 播放或暂停，按 `←` 或 `→` 每次后退或前进一帧（1/30 秒）。点击倍速按钮可在 **0.5× / 1× / 2×** 之间循环切换。
- 点击右下角的实时帧率（图中为 **75 FPS**）打开**系统性能**，查看最近 60 秒的页面帧率曲线和运行时长，再展开**运行日志**排查问题。

#### 2. 控制台

[![左侧控制台显示设备连接已就绪、未加载离线动作时的机器人动作区、正在运行 Handshake 的实时交互推理区以及已加载的 3DGS 场景](docs/assets/web_ui_control_inference.png)](docs/assets/web_ui_control_inference.png)

鼠标移到**屏幕左边缘**即可展开控制台，点击底栏的**控制**可将它固定在左侧。桌面端会为控制台留出空间，顶部状态栏和底部栏均不受遮挡。按 `Esc` 收起。

1. **设备连接**。电脑离线查看时保持关闭。需要实时联动时点击**连接设备**，分别检查 TCP 和 UDP 状态，结束后点击**停止**关闭监听。
2. **机器人动作**。在 `EmbodiedAR/kuavo_s53_data/` 中选择 S53 JSON 动作文件，点击**加载**预览第 0 帧，再点击 **▶** 播放。需要同步到 VR 时，请先连接头显。
3. **实时交互推理**。连接设备后选择交互动作（图中为 `Handshake`）并按需开启**发送至 VR**，点击**开始推理**实时驱动模型，可随时**新一轮**或**停止推理**，并查看预测帧数、推理帧率与延迟。
4. **场景与显示**。刷新 `EmbodiedAR/scene/` 下的文件列表，选择已配准的 3DGS 场景（如 `3dgs_registered.ply`）、`.splat`、`.spz`、`.ksplat` 文件或 PLY 三角网格。切换**显示三维场景**，对比有无房间背景时的姿态，地面网格始终可见。

#### 3. 评测标记与 JSON 导出

[![评测标记浮层列出 1.4 秒、2.7 秒和 5.3 秒的标签、备注、跳转入口和导出 JSON 按钮](docs/assets/web_ui_bookmarks.png)](docs/assets/web_ui_bookmarks.png)

以 S53 落座回放为例，在机器人即将落座时暂停，按 `M` 或点击**标记**，在时间轴上添加菱形标记。打开**标记列表**，选择**高度偏差**、**接触检查**、**姿态抖动**或**待复核**等标签并填写备注。点击菱形标记或列表中的时间码，即可跳回对应帧。例如，点击图中 **2.7 秒**的标记，转到侧面检查髋部与椅面的位置关系。

浏览器按轨道类型和文件名在本地保存标记。点击**导出 JSON**，即可下载 `<filename>.marks.json`，其中包含场景、轨道、时间（秒）、帧号、标签和备注。

#### 4. 录制与回放

[![录制与回放面板显示 Bend-20260727-155502.json.gz 的帧数统计与回放控制，底部回放轨道暂停在 20.5 秒](docs/assets/web_ui_record_replay_bend.png)](docs/assets/web_ui_record_replay_bend.png)

确认人体追踪和机器人动作都有数据后，打开**录制与回放**，点击**开始录制**记录人机交互。点击**结束录制**，等待保存完成。

在录制文件列表中选择已保存的 `.json.gz` 文件（如 `Bend-20260727-155502.json.gz` 或 `Recording-<timestamp>.json.gz`），点击**打开回放**。面板同步展示动作、网格与机器人帧数统计，底部时间轴自动切换到回放轨道，可用 **0.5× / 1× / 2×** 倍速和逐帧步进检查人机交互细节。点击**退出回放**，即可返回实时控制或离线动作模式。

#### 快捷键

| `Space` | `←` / `→` | `M` | `H` | `Esc` |
| --- | --- | --- | --- | --- |
| 播放或暂停 | 后退或前进一帧 | 添加标记 | 切换纯净视图 | 跳过开场，或依次关闭浮层、收起控制台 |

编辑输入框、使用下拉框或打开对话框时，工作台快捷键暂停响应。

以上截图来自本地查看器，展示了重建场景中的三屏视角回放、实时交互推理、评测标记与录制回放。

- [项目主页](https://wwkiti.github.io/SymbioSim/)提供人机握手、搬箱和三维回放的完整演示视频。
- [评估报告示例](modules/evaluation/README_ZH.md)展示了如何用 JSON 记录配准误差、阈值和改进建议。

## 8. 引用说明

- **SymBridge**（SIGGRAPH Asia 2025）· [arXiv](https://arxiv.org/abs/2502.07358) · [项目主页](https://irc-vitahome.github.io/SymBridge/)
- **AG²aussian**（ICCV 2025）· [arXiv](https://arxiv.org/abs/2508.01740) · [代码](https://github.com/DyllanElliia/AGGaussian)

<details>
<summary>展开 BibTeX</summary>

```bibtex
@inproceedings{chen2025symbridge,
  title = {SymBridge: A Human-in-the-Loop Cyber-Physical Interactive System for Adaptive Human-Robot Symbiosis},
  author = {Haoran Chen and Yiteng Xu and Yiming Ren and Yaoqin Ye and Xinran Li and Ning Ding and Yuxuan Wu and Yaoze Liu and Peishan Cong and Ziyi Wang and Bushi Liu and Yuhan Chen and Zhiyang Dou and Xiaokun Leng and Manyi Li and Yuexin Ma and Changhe Tu},
  booktitle = {SIGGRAPH Asia 2025 Conference Papers},
  year = {2025}
}

@inproceedings{Wang_2025_ICCV,
  title = {{AG$^2$aussian}: Anchor-Graph Structured Gaussian Splatting for Instance-Level 3D Scene Understanding and Editing},
  author = {Wang, Zhaonan and Li, Manyi and Tu, Changhe},
  booktitle = {Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV)},
  year = {2025},
  pages = {26806--26816}
}
```

</details>

## 9. 详细文档与说明

- [电脑与 PICO 连接及排查指南](docs/vr_pc_setup_zh.md) · [English](docs/vr_pc_setup.md) · [统一通信协议](docs/communication_protocol.md)
- [EmbodiedAR 安装说明](EmbodiedAR/README_ZH.md) · [SMPL 模型下载说明](EmbodiedAR/smpl/data/vibe_data/README_ZH.md)
- [KuavoCon 构建与兼容性](KuavoCon/README_ZH.md) · [空间锚点使用说明](KuavoCon/docs/spatial_anchor_guide.md)

**项目许可证待定（TBD）。** 第三方代码、模型和数据遵循各自的许可条款。

**安全提示。** 演示轨迹仅用于可视化，请勿作为实体机器人控制指令。
