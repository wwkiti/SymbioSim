# EmbodiedAR

[English](README.md) | 简体中文

[SymbioSim 首页](../README.md) · [安装与启动](#安装与启动) · [系统界面与功能介绍](#系统界面与功能介绍) · [电脑与 PICO 连接配置](../docs/vr_pc_setup_zh.md)

EmbodiedAR 是面向人体与机器人动作观察、记录和 VR 联动的 Web 可视化工具。它接收 Pico 全身骨骼数据，生成 SMPL 人体网格，在浏览器中展示 Kuavo S53 机器人、人体及场景，并支持 S53 动作播放、录制回放和向 VR 发送动作。

**项目许可证待定。** 第三方组件遵循各自的许可证，详见[第三方说明](THIRD_PARTY_NOTICES.md)。

## 功能

- Pico UDP 骨骼输入、坐标变换和 SMPL 人体显示。
- Kuavo S53 的 27 关节动作 JSON 加载、预览、播放、暂停、定位及倍速。
- Web 与 VR 共用动作时钟，通过 TCP JSON Lines 发送 Unity 坐标系下的动作。
- 人体与机器人状态录制、异步保存及回放。
- 逐帧检查实验过程，标记待复核的时刻，导出带标签和备注的 JSON 文件。
- 浏览本地 PLY 网格、点云与高斯场景；支持深浅主题和触屏控制面板。

本工程提供接收端和 Web 查看器，配套 VR 源码见 [KuavoCon](../KuavoCon/README_ZH.md)。项目不包含机器人硬件控制栈、训练流程或人体到机器人动作重定向算法。

## 可选三屏与实时推理

默认以单屏启动。点击顶栏 **三屏** 可同步查看自由、机器人和真人视角，再次点击恢复单屏。也可直接打开[三屏页面](http://127.0.0.1:8081/?views=3)。实时模型需另装可选依赖和配置外部权重，配置后可在“控制 → 实时交互推理”中按需启动、切换动作或重置，也可用 `./start_web_viewer.sh --infer Handshake` 自动启动。网页或头显按需启动默认发送至 VR，手动关闭后本次服务会保留选择。命令行自动启动需要加 `--infer-vr` 才会发送。卸载 S53 动作后可恢复推理。详见[资源清单、启动参数和验证方法](docs/live_interaction.md)。

## 安装与启动

以下命令在 `EmbodiedAR/` 项目根目录执行。参考依赖来自现有 Python 3.8.20 环境；新建环境可使用 Python 3.10。该依赖组合包含旧版 SMPL/Chumpy，不应直接假设兼容 Python 3.11 及以上。

```bash
python3.10 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

### 获取并放置 SMPL 模型

仓库不包含 SMPL 模型参数。请参阅[模型下载说明](smpl/data/vibe_data/README_ZH.md)和 [SMPL 代码与模型](smpl/README_ZH.md)。

1. 打开 [SMPL 官方网站](https://smpl.is.tue.mpg.de/)，注册并登录，接受相应许可后进入 Downloads 下载模型；[官方许可说明](https://smpl.is.tue.mpg.de/modellicense.html)。
2. 准备兼容的中性模型，放到项目根目录下的 `smpl/data/vibe_data/SMPL_NEUTRAL.pkl`。默认查看器只使用中性模型；`SMPL_MALE.pkl` 和 `SMPL_FEMALE.pkl` 可选。
3. 单独准备辅助回归器 `smpl/data/vibe_data/J_regressor_extra.npy`。官方模型包可能不包含该文件，其来源与兼容版本尚未确认。
4. 准备 `robot/kuavos53/urdf/biped_s53.urdf` 及其引用的 `robot/kuavos53/meshes/*.STL`。

```text
smpl/data/vibe_data/
├── SMPL_NEUTRAL.pkl       # 必需：自行从官方取得兼容模型
├── J_regressor_extra.npy  # 必需：另行取得辅助回归器
├── SMPL_MALE.pkl          # 可选
└── SMPL_FEMALE.pkl        # 可选
```

模型下载包的文件名可能不同，请核对模型类型和格式。当前尚未验证最新官方模型与本项目的兼容性。详细要求见[资产准备说明](docs/assets.md#smpl-下载说明)。

安装依赖后，按 [资产准备说明](docs/assets.md) 放置自行取得授权的 SMPL 模型、辅助回归器及 S53 URDF/STL。**完整后端启动时就会加载人体模型和机器人模型；仅安装 Python 依赖不能启动完整查看器。** 场景、实测动作和历史录制则是可选项。

```bash
bash start_web_viewer.sh
# 或
python visualization/run_web_viewer_only.py
```

浏览器打开 [本地查看器](http://127.0.0.1:8081)。启动脚本使用当前 Python 环境，不自动激活 Conda；需要指定解释器时：

```bash
PYTHON=/path/to/environment/bin/python bash start_web_viewer.sh
```

已包含预构建的 `ui-assets/`，正常运行不需要 Node.js。修改前端时需要安装 Node.js（可使用 22 或 24）并重新构建，步骤见 [前端文档](visualization/frontend/web_viewer/README_ZH.md)。

## 使用流程

打开[本地查看器](http://127.0.0.1:8081)，按 `Esc` 跳过握手开场，进入采用 Radix Themes 和冰川灰蓝（Glacier Slate Blue）配色的科研时空评测台。可使用仓库自带的 [S53 落座动作](#实测演示)或自己的文件体验以下功能。

### 系统界面与功能介绍

点击截图可放大查看各项控件。

#### 1. 科研时空评测台

[![夸父 S53 坐在重建房间的椅子上，顶部显示场景和动作，底部时间轴上有三个菱形标记](../docs/assets/web_ui_workbench.png)](../docs/assets/web_ui_workbench.png)

- **顶部状态栏**显示 SymbioSim 徽标、当前场景和轨道文件名。**PC Web ⇄ PICO** 分别显示机器人动作下发（**TCP**）和人体追踪数据接收（**UDP**）两条链路的状态，点击可打开设备连接设置。
- **视角切换器**提供**自由 / 机器人 / 真人**三种视角。自由视角下，左键拖动旋转、右键拖动平移、滚轮缩放。机器人和真人视角分别需要对应的姿态数据。按 `H` 进入或退出纯净视图，点击月亮或太阳图标切换浅色（Glacier Light）与深色（Glacier Dark）主题。
- **底部通栏时间轴**自动跟随已加载的 S53 动作或当前回放轨道。沿刻度尺拖动定位，对照等宽时间码和帧计数器查看进度。按 `Space` 播放或暂停，按 `←` 或 `→` 每次后退或前进一帧（1/30 秒）。点击倍速按钮可在 **0.5× / 1× / 2×** 之间循环切换。
- 点击右下角的实时帧率（图中为 **60 FPS**）打开**系统性能**，查看最近 60 秒的页面帧率曲线和运行时长，再展开**运行日志**排查问题。

#### 2. 控制台

[![左侧控制台显示设备连接、sit_on_chair.json 和已配准场景，顶部状态栏和底部时间轴完整可见](../docs/assets/web_ui_control.png)](../docs/assets/web_ui_control.png)

鼠标移到**屏幕左边缘**即可展开控制台，点击底栏的**控制**可将它固定在左侧。桌面端会为控制台留出空间，顶部状态栏和底部时间轴均不受遮挡。按 `Esc` 收起。

1. **设备连接**。电脑离线查看时保持关闭。需要实时联动时点击**连接设备**，分别检查 TCP 和 UDP 状态，结束后点击**停止**关闭监听。
2. **机器人动作**。在 `kuavo_s53_data/` 中选择 S53 JSON 动作文件，点击**加载**预览第 0 帧，再点击 **▶** 播放。需要同步到 VR 时，请先连接头显。
3. **场景与显示**。刷新 `scene/` 下的文件列表，选择已配准的 3DGS 场景（如 `3dgs_registered.ply`）、`.splat`、`.spz`、`.ksplat` 文件或 PLY 三角网格。切换**显示三维场景**，对比有无房间背景时的姿态，地面网格始终可见。详见[支持的场景格式](visualization/frontend/web_viewer/README_ZH.md#场景文件)。

#### 3. 评测标记与 JSON 导出

[![评测标记浮层列出 1.4 秒、2.7 秒和 5.3 秒的标签、备注、跳转入口和导出 JSON 按钮](../docs/assets/web_ui_bookmarks.png)](../docs/assets/web_ui_bookmarks.png)

在 S53 即将落座时暂停，按 `M` 或点击**标记**，在时间轴上添加菱形标记。打开**标记列表**，选择**高度偏差**、**接触检查**、**姿态抖动**或**待复核**等标签并填写备注。点击菱形标记或列表中的时间码，即可跳回对应帧。例如，点击图中 **2.7 秒**的标记，转到侧面检查髋部与椅面的位置关系。

浏览器按轨道类型和文件名在本地保存标记。点击**导出 JSON**，即可下载 `<filename>.marks.json`，其中包含场景、轨道、时间（秒）、帧号、标签和备注。

#### 4. 深色主题下的录制与回放

[![深色主题下在控制台中打开录制与回放，底部已切换到回放轨道，画面暂停在 3.8 秒](../docs/assets/web_ui_record_replay.png)](../docs/assets/web_ui_record_replay.png)

确认人体追踪和机器人动作都有数据后，打开**录制与回放**，点击**开始录制**记录人机交互。点击**结束录制**，等待保存完成。

选中 `Recording-<timestamp>.json.gz`，点击**打开回放**。底部时间轴自动切换到回放轨道，进度和倍速可独立调节。浅色和深色主题下均可用 **0.5×** 慢放，观察落座时双脚是否保持着地。点击**退出回放**，即可继续控制已加载的 S53 动作。暂停时仍处于回放模式。

#### 快捷键

| `Space` | `←` / `→` | `M` | `H` | `Esc` |
| --- | --- | --- | --- | --- |
| 播放或暂停 | 后退或前进一帧 | 添加标记 | 切换纯净视图 | 跳过开场，或依次关闭浮层、收起控制台 |

编辑输入框、使用下拉框或打开对话框时，工作台快捷键暂停响应。

> [!NOTE]
> 截图展示了仓库自带的 `sit_on_chair.json` 动作和一段仅含机器人动作的本地录制。头显中的效果见 [PICO AR 透视实拍](../docs/assets/demo_ar_passthrough.jpg)。

### 网络端口

| 用途 | 协议 | 默认地址 | 配置方式 |
| --- | --- | --- | --- |
| Web 页面与 HTTP API | TCP / HTTP | `0.0.0.0:8081` | 当前入口脚本内指定 |
| Pico 骨骼接收 | UDP | `0.0.0.0:10086` | 环境变量 `PICO_TRACKER_PORT` |
| Web 向 VR 发送动作 | TCP | `0.0.0.0:10086` | 当前后端常量 `VR_TCP_PORT` |

UDP 与 TCP 可使用相同端口号。例如 `PICO_TRACKER_PORT=10087 bash start_web_viewer.sh` 只改变 Pico 接收端口。HTTP 和设备接口目前没有登录认证或 TLS，请在受信任的本地网络运行。服务启动不会自动连接设备，点击“连接设备”才启动设备监听。

## 实测演示

Git 仓库已包含 `EmbodiedAR/kuavo_s53_data/sit_on_chair.json`（207 KB）。克隆仓库并[配置好查看器](#安装与启动)后，即可测试动作播放，无需下载场景或连接头显。

如需查看重建的房间，请在场景发布后从 [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) 下载 `3dgs_registered.ply`，保存到 `EmbodiedAR/scene/3dgs_registered.ply`。若 `scene/` 目录不存在，请先创建。场景文件约 393 MB，超过 GitHub 对 Git 仓库的 100 MB 单文件限制。

1. 启动查看器，打开[本地网页](http://127.0.0.1:8081)。
2. 如果已下载场景，刷新场景列表，选择 `3dgs_registered.ply` 并等待加载完成。
3. 在“机器人动作”中选择 `sit_on_chair.json`，点击“加载”预览首帧。
4. 如需 VR 联动，请先[连接头显](../docs/vr_pc_setup_zh.md)。点击 **▶** 播放动作。

示例场景已完成配准。如使用自定义场景或头显，请在播放前按[坐标系对齐与场景配准](../README.md#4-坐标系对齐与场景配准)中的步骤完成设置。演示轨迹仅用于可视化，请勿作为实体机器人控制指令。

## 项目结构

```text
EmbodiedAR/
├── kuavo_s53_data/              # 包含演示动作 sit_on_chair.json
├── pico_tracker/                 # Pico 协议、骨骼校验、坐标和 SMPL 转换
├── smpl/                        # SMPL Python 封装；data/ 为本地授权资产
├── visualization/
│   ├── backend/                 # HTTP、设备连接、动作、录制和回放
│   ├── human/                   # Pico 数据生产与人体网格生成
│   ├── robot/                   # S53 动作解析、运动学与 VR 编码
│   ├── frontend/web_viewer/     # React UI、Three.js/Spark、预构建资源
│   └── run_web_viewer_only.py   # 启动入口
├── docs/                        # 中文文档
├── licenses/                    # 第三方许可文本
└── start_web_viewer.sh          # 使用当前环境启动
```

Git 会忽略 `kuavo_s53_data/` 中的其他文件，以及 `robot/`、`scene/`、`kuavo_s53_data_video/` 和 `visualization/recordings/` 中的所有文件。

## 文档与开发

| 文档 | 内容 |
| --- | --- |
| [架构与数据流](docs/architecture.md) | 模块职责、Pico 接入、录制与接口 |
| [资产准备](docs/assets.md) | 必需模型、目录布局与缺失资产排查 |
| [S53 数据及 Web/VR 协议](../docs/communication_protocol.md) | 字段、关节顺序、坐标转换与播放规则 |
| [前端开发](visualization/frontend/web_viewer/README_ZH.md) | 构建、界面边界与浏览器测试 |
| [贡献指南](CONTRIBUTING.md) | 开发验证、问题反馈与变更范围 |
| [第三方说明](THIRD_PARTY_NOTICES.md) | 外部代码、许可证与待核对项 |

各项目 README 提供中英文切换，上表中的专题文档以中文编写。

```bash
python -m pip install -r requirements-dev.txt
python -m pytest pico_tracker/test_smpl_conversion.py visualization/backend/test -q
```

部分测试会使用本地 TCP 回环连接；协议与文件响应测试使用合成数据，不需要分发实测动作或模型。完整查看器启动仍需要授权资产。测试要求和仅使用标准库测试框架的命令见贡献指南。
