# VR 客户端架构

[项目首页](../README_ZH.md) · [两端连接配置](../../docs/vr_pc_setup_zh.md) · [统一通信协议](../../docs/communication_protocol.md)

KuavoCon 是面向 PICO 4 Ultra 的 Unity Android 应用。它通过空间锚点建立实验室坐标系，接收并显示 S53 机器人动作，同时将佩戴者的全身骨骼发送给 Web/Python 端。

本说明由原《KuavoCon 项目架构汇总》整理为 Markdown，并按当前目录和代码核对。已移除“尚未提交 Git”等过时过程描述；不以脚本数量或行数作为项目接口约定。

## 技术与依赖

- Unity 2022.3.62f3，Android ARM64 / IL2CPP；精确配置以 `ProjectSettings/` 为准。
- PICO Integration SDK 3.4.0：设备、彩色透视、空间锚点和身体追踪。
- OpenXR、XR Hands、XR Interaction Toolkit、Input System：手部追踪和交互。
- 本地补丁版 URDF Importer：S53 模型导入及 ArticulationBody 关节链。
- Newtonsoft.Json：机器人 JSON 解析；TextMesh Pro、ProBuilder 和 Post Processing 提供界面及场景支持。

包版本由 `Packages/manifest.json` 和 `packages-lock.json` 维护；`UnityPackages/` 中的定制 URDF 包是依赖，不是可随意删除的缓存。公开分发相关说明见 [第三方说明](../THIRD_PARTY_NOTICES.md)。

## 模块

| 模块 | 主要脚本 | 职责 |
| --- | --- | --- |
| 启动和锚点恢复 | `LabAnchorStartup` | 初始化空间锚点服务，查询/恢复已有锚点，分流到标定或主场景 |
| 两点标定 | `LabAnchorCalibration` | 选择地面原点及方向点，创建和持久化新锚点 |
| 持续空间对齐 | `LabAnchorAlignment`、`StartupTrackingRecenter`、`LabTrackingSpace` | 定位锚点、维护追踪空间到实验室坐标的变换，并提供给动捕发送器 |
| 重新标定和清理 | `LabAnchorRecalibrationShortcut`、`LabAnchorRetiredCleanup` | 处理重标定入口和废弃锚点清理 |
| 机器人显示 | `RobotController` | TCP 连接、换行拆帧、最新帧消费、S53 关节和底座更新 |
| 本地动作播放 | `S53JsonMotionPlayer` | 读取 S53 JSON，按时间插值并驱动模型；不等同于网络接收入口 |
| 人体推流 | `BodyTrackingUdpStreamer` | 读取 PICO 身体数据，转换到实验室坐标后打包为 PBS3 UDP 分片 |
| 手势交互 | `PicoOpenXRHandInput`、`PicoHandRayInteractor`、`HandInteractor`、`TankSelectBehavior` | 捏合输入、射线 UI、抓取和选中材质 |
| 场景辅助 | `EnableVideoSeeThrough`、`FloorCapture`、`FollowTargetController`、`FixedSideControlsHeightFollower`、`ShowAxisInfo` | 透视显示、界面跟随、场景及坐标调试 |
| 编辑器工具 | `FixHandVisualJoints` | 为手部骨架绑定 XR Hands 关节驱动 |

脚本主要位于 `Assets/Scripts/`；动捕及共享空间状态位于 `Assets/PicoBodyStream/`，编辑器工具位于 `Assets/Editor/`。

## 场景流程

```text
LabAnchorStartup
  ├─ 已有锚点且恢复成功 ──────────→ RobotKuavoInteractor
  └─ 首次使用 / 用户选择重新标定 → AnchorCalibration
                                      └─ 保存锚点后回到启动恢复流程
```

构建设置中三个场景按 `LabAnchorStartup`、`AnchorCalibration`、`RobotKuavoInteractor` 顺序启用。启动时不应跳过锚点恢复流程直接以主场景替代真机验证。

首次标定选择实验室地面原点及沿重建场景 X 正方向的方向点，两点至少相距 25 厘米。运行中可按既定手柄组合重新标定，失败重试和取消逻辑见 [使用说明](spatial_anchor_guide.md)。机器人模型、人体发送及手势交互由主场景承载。

## 数据与线程

```text
Web TCP JSONL → 后台接收线程 → 最新机器人帧 → FixedUpdate → S53 关节及底座

空间锚点 → LabTrackingSpace → 追踪空间到实验室坐标变换
                                    ↓
PICO 身体追踪 → 实验室坐标下的关节 → PBS3 分片 → Web UDP 接收器
```

### 机器人接收

`RobotController` 作为 TCP 客户端连接 Web，接收线程按 LF 换行提取消息，通过线程安全的最新消息槽交给主线程。只消费最新帧，断线后按设置重连；Unity 模型更新在 `FixedUpdate` 中执行，当前固定步长为 1/50 秒。

27 个单自由度关节按名称绑定，顺序为左右腿各 6、腰 1、左右臂各 7。代码将关节名称 `_joint` 映射到模型连杆名称 `_link`，不是按层级遍历顺序猜测关节。根 ArticulationBody 与关节缺失会报告初始化错误。

显示模式关闭重力、关节摩擦与碰撞体并固定根节点；角度直接应用于关节，底座通过 TeleportRoot 更新。该模型用于可视化，不是物理控制或真实机器人控制接口。`S53JsonMotionPlayer` 另提供文件插值播放能力，其存在不代表主场景已自动启用该路径。

### 动捕与空间对齐

`BodyTrackingUdpStreamer` 获取 PICO 身体追踪数据，在发送前应用 `LabTrackingSpace` 提供的追踪空间到实验室坐标变换。位姿和速度向量在序列化前转换；帧头包含 UTC ticks 与 tracking-space epoch。默认目标频率为 60 Hz，发送用二进制分片；编辑器模拟数据不能验证实际身体追踪或锚点恢复。

`LabAnchorAlignment` 持续定位锚点，当前重试/刷新间隔为 0.5 秒。空间状态通过 `LabTrackingSpace` 与动捕模块共享。锚点或定位不可用时，动捕发送暂停；重新定位或追踪空间变化通过 epoch 区分旧、新数据。

## 坐标约定

| 坐标 | 含义 |
| --- | --- |
| Web 动作源坐标 | 右手系、Z 向上；root_pos 和 root_quat_xyzw 使用此约定 |
| Unity 世界坐标 | Y 向上；机器人数据的轴转换由 Web 编码器完成，VR 不重复转换 |
| 头显追踪空间 | 设备定位空间，可能随重定位变化 |
| 实验室坐标 | 由锚点原点和方向点确定；重建场景 X 正方向对应 Unity Z 正方向 |

精确字段、坐标映射和 PBS3 布局统一维护在 [通信协议](../../docs/communication_protocol.md)，本文件不再复制协议定义。

## 验证边界

当前架构说明依据代码、场景和包清单整理。没有进行本次 Unity 编译、Android 完整构建或 PICO 真机验收。空间数据权限、锚点保存/恢复、实际姿态和位置对齐、速度相关用途都需要在目标设备上验证。原有调试和早期交互脚本不因保留在 Assets 中就代表全部属于当前主要流程。
