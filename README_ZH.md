# SymbioSim

面向人形机器人研究的 AR 平台与工具箱，正在筹备开源发布。

[English](README.md) | 简体中文

[![项目主页 · 即将上线](https://img.shields.io/badge/Project_Page-Coming_Soon-536878)](#7-示例展示) [![论文 · 即将发布](https://img.shields.io/badge/Paper-Coming_Soon-536878)](#8-引用说明) · [快速开始](#3-快速开始) · [核心模块](#5-核心模块) · [接入你的方法](#6-接入你的方法--扩展指南) · [引用说明](#8-引用说明) · [![许可证待定](https://img.shields.io/badge/License-TBD-lightgrey)](#10-详细文档与说明)

## 1. 项目概览

人形机器人坐下时，能否准确落在真实椅面上？SymbioSim 将重建的房间、机器人轨迹和人体动作放在同一坐标系中，方便研究者回看交互过程，定位偏差出现的时刻和位置。

本仓库是各研究模块的统一入口，也负责汇集和展示实验结果。**目前可用**的是浏览器回放工具和 PICO 的 Unity 客户端源码。独立的重建、配准、动作生成和评估工具正在规划或集成，进展见[核心模块](#5-核心模块)。后续将把实验记录整理成结构化报告，为下一轮算法改进提供依据。

## 2. 核心特性

- **AR 可视化** — 在浏览器中查看机器人，或通过 PICO 空间锚点将机器人放到实验室中。
- **三维重建** — 查看自己的算法导出的三维高斯泼溅（3DGS）场景或网格。
- **空间配准** — 用两个地面标记将已配准场景的原点、方向与实验室对应起来。
- **机器人交互** — 同时查看夸父 S53 机器人动作与实时或录制的人体动作。
- **评估与反馈** — 现已支持录制回看，自动指标计算和报告生成仍在规划中。
- **可扩展工具箱** — 独立开发、测试一个方法，再将输出交给其他模块使用。

## 3. 快速开始

**需要 VR 头显吗？不需要。** 首次体验建议使用电脑浏览器。只有头显实时交互和人体动捕需要 PICO 设备。

| 我想做什么 | 从哪里开始 | 需要准备 |
| --- | --- | --- |
| 查看或回放动作 | [1. 电脑离线演示](#模式-1-电脑离线演示) **推荐首次体验** | Python、本地模型和浏览器 |
| 在 AR 中观察机器人并采集人体动作 | [2. PICO 与电脑联动](#模式-2-pico-实时-ar-与全身动捕) | 电脑端环境、兼容头显和动捕追踪器 |
| 加载示例场景或自己的数据 | [3. 场景与动作](#模式-3-示例-3dgs-场景与自定义数据) | 电脑端环境和本地 PLY 或 S53 JSON |
| 接入自己的算法 | [4. 自定义模块](#模式-4-自定义模块) | 方法实现和测试输入 |

### 模式 1. 电脑离线演示

无需头显。使用 Bash 和 Python 3.10，从仓库根目录执行以下命令。Web 界面已预先构建。

```bash
cd EmbodiedAR
python3.10 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

**启动前**，请按[模型下载说明](EmbodiedAR/smpl/data/vibe_data/README_ZH.md)和[资产清单](EmbodiedAR/README_ZH.md#获取并放置-smpl-模型)准备文件。即使离线使用，也需要已获授权的 `SMPL_NEUTRAL.pkl`、单独取得的 `J_regressor_extra.npy`、S53 的 URDF 及其引用的所有 STL 网格。这些文件未随 Git 分发，辅助回归器和机器人资产的获取渠道仍待确认。

还没有动作数据？可以在当前目录[生成并检查一段两秒的 S53 合成动作](modules/robot/README_ZH.md#试用合成动作)。即使模型尚未备齐，也能先验证动作格式。

模型就绪后，在受信任的网络环境中，用同一个终端启动查看器。

```bash
bash start_web_viewer.sh
```

打开[本地查看器](http://127.0.0.1:8081)，无需点击**连接设备**。选择 `waist_demo.json` 或自己的 S53 动作，点击**加载**预览首帧，再点击**播放**。可以暂停、拖动进度条，或在**录制与回放**中查看已保存的记录。

### 模式 2. PICO 实时 AR 与全身动捕

1. 核对[设备兼容性](KuavoCon/README_ZH.md#设备兼容性)。项目面向支持空间锚点的 PICO 4 Ultra，全身动捕还需已标定的 PICO Motion Tracker 和 24 关节追踪模式。
2. 按[电脑与 PICO 连接指南](docs/vr_pc_setup_zh.md)配置、构建并安装 KuavoCon。
3. 按模式 1 启动 EmbodiedAR，点击**连接设备**，再启动头显应用并创建或恢复实验室锚点。
4. 机器人连接后播放 S53 动作。单独确认人体追踪是否有效，录制一次交互以便回看。

### 模式 3. 示例 3DGS 场景与自定义数据

请在本地准备有权使用的文件。**Git 仓库不包含下列两个示例。** 如目录不存在，请在 `EmbodiedAR/` 下创建。

| 示例路径 | 查看器操作 |
| --- | --- |
| `scene/3dgs_registered.ply` | 在“场景与显示”中刷新列表，选择场景并等待加载。 |
| `kuavo_s53_data/sit_on_chair_corrected.json` | 选择动作并点击加载，对照椅子检查首帧姿态，再点击播放。 |

自己的文件可以使用其他名称，放到相同目录即可。查看器直接使用文件坐标，请提前完成场景配准，并遵循 [S53 帧格式](docs/communication_protocol.md#动作文件)。回放限制见[实测演示](EmbodiedAR/README_ZH.md#实测演示)。

### 模式 4. 自定义模块

直接阅读[接入你的方法](#6-接入你的方法--扩展指南)。重建、配准、机器人或评估方法均可独立测试，无需启动 Web 或头显客户端。

## 4. 系统结构与模块地图

```text
SymbioSim/
|-- modules/
|   |-- reconstruction/   [占位]     3DGS 与网格导出
|   |-- alignment/        [集成中]   空间配准
|   |-- robot/            [占位]     机器人本体与动作生成
|   `-- evaluation/       [占位]     指标与反馈报告
|-- EmbodiedAR/           [可用]     Web 演示与录制
|-- KuavoCon/             [源码]     PICO Unity 客户端
`-- docs/                 [可用]     连接指南与统一协议
```

## 5. 核心模块

**EmbodiedAR 是可视化与评估前端**，用于检查和回放实验结果。重建、配准和动作生成均可独立运行，无需封装到 EmbodiedAR 中。

| 模块 | 职责 | 当前进展 |
| --- | --- | --- |
| [三维重建](modules/reconstruction/README_ZH.md) | 从相机数据导出 3DGS 场景或三角网格 | 已为导出工具预留目录 |
| [空间配准](modules/alignment/README_ZH.md) | 根据场景和标记点输出配准场景与坐标变换 | 工具箱集成中，头显标定已在 KuavoCon 实现 |
| [机器人](modules/robot/README_ZH.md) | 根据机器人模型和任务生成运动轨迹 | 动作生成待接入，两端已有 S53 回放功能 |
| [评估](modules/evaluation/README_ZH.md) | 将实验记录和参考数据转为指标、失败案例和反馈 | 已提出报告格式草案 |
| [Web 演示 · EmbodiedAR](EmbodiedAR/README_ZH.md) | 查看场景与动作，录制和回放实验 | 备齐本地资产后可用 |
| [AR/VR 客户端 · KuavoCon](KuavoCon/README_ZH.md) | 实验室锚点定位与人体动捕推流 | 已提供 Unity 源码，待真机验收 |

## 6. 接入你的方法 / 扩展指南

1. **选择目录。** 根据[模块表](#5-核心模块)新建 `modules/<module>/<method>/`，附上独立 README、依赖、示例输入、运行命令和测试。受限数据保留在本地。
2. **写清输入输出。** 场景需注明单位、轴向、尺度和变换方向。轨迹需注明机器人型号、关节顺序和时间基准。查看器已支持配准后的 PLY 和 [S53 JSON](modules/robot/README_ZH.md#现有-s53-回放格式)。
3. **做一次对照实验。** 固定输入、标定参数和方法版本，独立运行方法与测试，再与基线对比。需要时可在 EmbodiedAR 中回放结果。

**[Planned / Example Interface] 以下为规划中的流程示意。** 当前尚无统一运行器或自动报告生成工具。

```text
方法（输入，配置） -> 结果 + 运行记录
评估（结果，参考数据，运行记录） -> 指标 + 失败案例 + 改进建议
```

例如，[报告示例](modules/evaluation/README_ZH.md)中的椅子标记点距离误差超过阈值。可以检查场景尺度和方向标记，每次只调整一项设置，在同一组标记点上重跑，对比两份报告中各点的误差变化。

## 7. 示例展示

完整视频和图集将集中放在**项目主页**。目前可参考以下本地操作说明。

| 示例 | 现有内容 | 待补充 |
| --- | --- | --- |
| S53 在重建房间中坐下 | [场景与动作加载步骤](#模式-3-示例-3dgs-场景与自定义数据) | 演示视频 |
| 人体与机器人实时交互 | [PICO 联动流程](#模式-2-pico-实时-ar-与全身动捕) | 运行截图 |
| 配准误差分析 | [示意 JSON 报告](modules/evaluation/README_ZH.md) | 实测评估报告 |

## 8. 引用说明

**[To be updated]** 下列 BibTeX 模板分别为浩然的论文和 SymbioSim 平台与工具箱预留，正式出版信息待补充。

```bibtex
@misc{haoran_paper,
  author = {[To be updated]},
  title  = {[To be updated]},
  year   = {[To be updated]}
}

@software{symbiosim,
  title  = {{SymbioSim}},
  author = {[To be updated]},
  year   = {[To be updated]},
  url    = {https://github.com/wwkiti/SymbioSim}
}
```

## 9. 路线图与长期维护计划

- [x] **第一阶段** · 提供 Web 查看器、S53 回放、PICO 客户端源码和双语连接指南。
- [ ] **第二阶段** · 接入重建、配准和动作生成方法，配套可复现的测试。
- [ ] **第三阶段** · 在真机上验证锚点与全身动捕，发布基准测试输入及结构化反馈报告。
- [ ] **长期维护** · 管理接口版本，开展回归测试，同步更新双语示例和资产说明。

## 10. 详细文档与说明

- [电脑与 PICO 连接及排查指南](docs/vr_pc_setup_zh.md) · [English](docs/vr_pc_setup.md) · [统一通信协议](docs/communication_protocol.md)
- [EmbodiedAR 安装说明](EmbodiedAR/README_ZH.md) · [SMPL 模型下载说明](EmbodiedAR/smpl/data/vibe_data/README_ZH.md)
- [KuavoCon 构建与兼容性](KuavoCon/README_ZH.md) · [空间锚点使用说明](KuavoCon/docs/spatial_anchor_guide.md)

**项目许可证待定（TBD）。** 开源发布条款尚未确定，第三方代码、模型和数据仍遵循各自许可。

**验证边界。** 本次整理未进行 Unity 构建或 PICO 真机验收，锚点恢复和真实空间配准精度仍需验证。演示轨迹仅用于可视化，请勿作为实体机器人控制指令。
