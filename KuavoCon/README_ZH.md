# KuavoCon · PICO VR 客户端

[English](README.md) | 简体中文

[SymbioSim 首页](../README.md) · [两端共同的 IP 与连接配置](../docs/vr_pc_setup_zh.md)

KuavoCon 是 EmbodiedAR 的 Unity VR 客户端，面向 PICO 4 Ultra：接收 Web 端的 S53 机器人动作，在头显显示机器人；通过空间锚点建立实验室坐标系，并将人体骨骼通过 UDP 发送给 Python 接收端。

项目许可证待定。源码、模型、字体、材质和第三方包的公开授权需分别核对，见 [第三方与发布说明](THIRD_PARTY_NOTICES.md)。最终由维护者手动压缩目录，不自动生成 ZIP。

## 设备兼容性

**AR 端已完成 PICO 真机验收。** KuavoCon 面向 PICO 4 Ultra，未设置型号或设备序列号白名单。请根据下表核对所用头显的兼容性。

| 项目 | 要求与限制 |
| --- | --- |
| PICO 4 Ultra 系列 | 官方 SDK 系统要求为 PICO OS 5.14.0 及以上 |
| PICO 4 系列 | 官方 SDK 系统要求列为 PICO OS 5.13.0；SDK 3.4.0 已加入该系列的空间锚点支持，但本工程尚未验证其完整流程，不保证直接兼容 |
| Neo3 及其他型号 | 未验证，不列为本工程已支持设备 |
| 空间锚点 | 必须支持当前 PICO 空间锚点 API，并允许空间数据权限；启动流程依赖锚点标定/恢复，没有不支持锚点时自动跳过的降级模式 |
| 人体动捕配件 | 需要 PICO Motion Tracker 完成配对和标定，设备返回有效身体追踪状态后才发送人体数据 |
| 骨骼模式 | 使用 24 关节全身模式；当前 Python 接收端不接受半身骨骼 |
| 操作与网络 | 首次锚点标定按现有流程使用手柄；头显和电脑需处于可互通的局域网 |

SDK 要求参考 [PICO 官方硬件和软件要求](https://developer-cn.picoxr.com/document/unity/hardware-and-software-requirements/)、[SDK 3.4.0 更新说明](https://github.com/Pico-Developer/PICO-Unity-Integration-SDK/releases/tag/release_3.4.0) 和 [身体追踪说明](https://developer.picoxr.com/document/unity/body-tracking/)。具体功能还取决于设备固件、权限与追踪状态；版本达到上述要求不等于本工程已经验证兼容。

按[坐标系对齐流程](../README.md#4-坐标系对齐与场景配准)设置实验室原点和朝向。标定后，请在自己的实验室中核对对齐效果。

## 环境与依赖

- Unity **2022.3.62f3**，以 `ProjectSettings/ProjectVersion.txt` 为准。
- 安装 Android Build Support 及配套 SDK、NDK、OpenJDK。当前配置为 ARM64、IL2CPP，最低 Android API 29。
- PICO SDK 的 Git 依赖固定为 `release_3.4.0`；OpenXR 1.14.3、XR Hands 1.4.3、XR Interaction Toolkit 的具体解析版本见 `Packages/packages-lock.json`。
- 保留 `Packages/manifest.json`、`packages-lock.json` 和 `UnityPackages/urdf-importer-0.5.2-android-safe-patched.tgz`。URDF 导入器是本地修改包，不能直接删除或替换为未核对的上游版本。
- 首次打开项目需通过 Unity Package Manager 获取依赖；`Library/` 会重新生成。Git 依赖需要可用的 Git 和网络。

## 打开与构建

1. 在 Unity Hub 中添加本目录，使用上述精确版本打开，等待导入和包解析完成。
2. 将构建平台切换到 Android，检查 PICO/OpenXR 设置及 Console 错误。
3. Build Settings 中保留并按顺序启用三个场景：`LabAnchorStartup` → `AnchorCalibration` → `RobotKuavoInteractor`。不要从主场景跳过锚点启动流程验证真机功能。
4. 设置下面的两个网络目标，再 Build / Build And Run 安装到头显。当前包名为 `com.kuavo.kuavocon`。
5. PICO 平台 App ID、签名文件名和签名别名已清空，且当前未启用自定义签名。若使用需要 App ID 的平台服务，请配置自己的平台应用；正式发布时自行准备签名，密钥与口令不放入源码。

仓库提供 Unity 源码。请按上述步骤填写自己的网络配置并构建 APK。

## 网络配置

在 `Assets/Scenes/RobotKuavoInteractor.unity` 中设置：

| 组件 | 字段 | 值 |
| --- | --- | --- |
| `RobotController` | `host`、`port` | Web 服务电脑的局域网 IPv4、TCP `10086` |
| `BodyTrackingUdpStreamer` | `targetIp`、`targetPort` | 同一电脑的 IPv4、UDP `10086`（须匹配 `PICO_TRACKER_PORT`） |
| `BodyTrackingUdpStreamer` | `sendJson` | **false**，使用 PBS3 二进制分片 |
| `BodyTrackingUdpStreamer` | `sendRate` | 当前场景为 60 Hz，不代表保证达到的接收帧率 |

当前脚本默认值和场景保存值均使用 `192.168.1.100`，这是示例地址，下载者必须改为自己的电脑地址。不要把 `127.0.0.1` 当作另一台电脑，也不要将监听地址 `0.0.0.0` 配置为连接目标。Inspector 序列化值优先于脚本中的默认字段值，因此仅修改 C# 默认值可能不会改变现有场景。

启动 Web 端并点击“连接设备”后，VR TCP 客户端连接 Web 服务；动作加载只预览，播放后才发送。VR 的人体 UDP 发送则受空间锚点和身体追踪状态控制。两端共用 TCP/UDP 10086 不冲突。

目前不要启用 `sendJson`：Unity `JsonUtility` 将 Vector3/Quaternion 写成对象，而 Python 端预期数组。默认 PBS3 二进制结构已静态核对；没有修改现有设备行为。

## 使用与文档

- [空间锚点使用说明](docs/spatial_anchor_guide.md)：两点标定、恢复、重新标定和手柄按键。
- [两端连接指南](../docs/vr_pc_setup_zh.md)：IP、端口、启动顺序与故障定位。
- [VR 客户端架构](docs/architecture.md)：模块、场景流程和线程数据流。
- [S53 / Web / VR 协议](../docs/communication_protocol.md)。

[Web 端演示](../EmbodiedAR/README_ZH.md#实测演示)在电脑上运行。Git 仓库已包含 `EmbodiedAR/kuavo_s53_data/sit_on_chair.json`（207 KB），克隆仓库并配置好 EmbodiedAR 后即可测试动作播放。如需查看重建的房间，请在场景发布后从 [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) 下载 `3dgs_registered.ply`，保存到 `EmbodiedAR/scene/3dgs_registered.ply`。场景文件约 393 MB，超过 GitHub 对 Git 仓库的 100 MB 单文件限制。

两个文件都留在电脑端，无需复制进 Unity。VR 端的机器人模型与关节绑定保存在场景和预制体中。两个应用通过网络通信，运行时不依赖相对目录。

## 目录与清理边界

```text
KuavoCon/
├── Assets/           # 场景、脚本、模型、字体及每个资源的 .meta
├── Packages/         # 包清单和锁文件
├── ProjectSettings/  # Unity 与 Android/XR 设置
├── UnityPackages/    # manifest 引用的定制 URDF 导入包
└── docs/             # 使用及协议文档
```

保留全部 `Assets/` 与对应 `.meta`，不要凭文件大小删除模型、材质、示例依赖或字体。`Library/`、`Logs/`、`Temp/`、`UserSettings/`、IDE 文件和工具锁文件不属于源码，清理时先关闭 Unity。APK 是构建产物；是否随发布提供与源码分开决定。

本次已直接清理 Library、Logs、UserSettings、工具锁目录、Git 历史及原 APK；未生成 ZIP。源码资源及原有修改已保留。
