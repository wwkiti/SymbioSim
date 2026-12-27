# SymbioSim · EmbodiedAR 与 KuavoCon 的连接与配置

[English](vr_pc_setup.md) | 简体中文 · [SymbioSim 首页](../README.md)

SymbioSim 包含两个通过局域网通信的工程。下文用 `SymbioSim/` 表示仓库根目录，本地文件夹也可以叫 `Kuavo/`。

```text
SymbioSim/
├── docs/vr_pc_setup.md             # 英文连接与配置指南
├── docs/vr_pc_setup_zh.md          # 中文连接与配置指南
├── docs/communication_protocol.md  # 两端共用的数据协议
├── EmbodiedAR/                     # 电脑端 Python/Web 服务
└── KuavoCon/                       # PICO 头显端 Unity 项目
```

**VR 端两处目标 IP 都填写运行 EmbodiedAR 的电脑的局域网 IPv4。Web 端监听连接，无需填写头显 IP。** 以下以电脑 IP `192.168.1.100` 为例，使用时替换为实际地址；不要照抄示例地址。

AR 端已完成 PICO 真机验收。配置前请先核对[头显兼容性](../KuavoCon/README_ZH.md#设备兼容性)。完整流程依赖 PICO 空间锚点，人体动捕还需要 Motion Tracker 和 24 关节全身模式。

## 1. 先确认网络与电脑 IP

电脑和 PICO 接入可互通的局域网。连接同一个普通路由器通常最方便；访客 Wi-Fi/AP 隔离可能阻止设备互通。

在运行 Web 服务的电脑上查询 IPv4：

```bash
# Linux：查看无线网或有线网接口的 IPv4
ip -4 addr
# 也可快速列出本机地址
hostname -I
```

Windows 可用 `ipconfig`，macOS 可在系统网络设置查看当前连接的 IPv4。选择能从头显访问的 Wi-Fi/以太网地址，避开 Docker、虚拟网卡或与头显不互通的 VPN 地址。存在多个地址时，以连接头显所在网络的网卡为准。

| 地址 | 在本项目中的含义 |
| --- | --- |
| `192.168.1.100` | 本文示例电脑地址；实际填写你自己的 IPv4 |
| `127.0.0.1` / `localhost` | 当前设备自己；可用于电脑本机浏览器，不能用于头显连接另一台电脑 |
| `0.0.0.0` | 服务端监听所有本机 IPv4 网卡；不要将它填写为 VR 连接目标 |

电脑 IP 变化后需要同步修改 VR 配置并重新构建安装。长期使用可在路由器为电脑设置 DHCP 地址保留。

## 2. 默认配置对照表

| 用途 | 电脑端 EmbodiedAR | 头显端 KuavoCon |
| --- | --- | --- |
| Web 页面和 HTTP API | 监听 `0.0.0.0:8081` | VR 不通过 8081 收发机器人/人体帧 |
| 机器人动作 | TCP 服务监听 `0.0.0.0:10086`，连接后向 VR 发送动作 | `RobotController.host=192.168.1.100`，`port=10086`；VR 主动连接电脑 |
| 人体动捕 | UDP 接收监听 `0.0.0.0:10086` | `BodyTrackingUdpStreamer.targetIp=192.168.1.100`，`targetPort=10086`；VR 向电脑发送 |
| 动捕格式 | PBS3 分片接收 | `sendJson=false` |

TCP 和 UDP 是不同协议，可以同时使用端口号 10086。机器人动作数据从电脑到 VR，但 TCP 连接由 VR 发起。两条通道使用同一个电脑 IP。

## 3. 在 Unity 中修改 VR 配置

使用 **Unity 2022.3.62f3** 打开 `KuavoCon/`，等待包解析和资源导入。保留 `UnityPackages/` 中的定制 URDF 导入包。

打开场景：

```text
KuavoCon/Assets/Scenes/RobotKuavoInteractor.unity
```

### 人体 UDP 发送目标

在 Hierarchy 中选择 **PicoBodyStream**，在 Inspector 的 **Body Tracking Udp Streamer** 组件中填写：

| Inspector 字段 | 示例值 |
| --- | --- |
| Target Ip | `192.168.1.100` |
| Target Port | `10086` |
| Send Rate | `60`（当前场景目标发送频率） |
| Send Json | **不勾选**，使用默认 PBS3 二进制 |

### 机器人 TCP 连接目标

选择场景中带 **Robot Controller** 组件的 S53 机器人对象，在 Inspector 填写：

| Inspector 字段 | 示例值 |
| --- | --- |
| Host | `192.168.1.100` |
| Port | `10086` |
| Auto Reconnect | 保持启用 |

该组件当前添加在场景中的 S53 预制体实例上；请在主场景中查找组件，不能只修改预制体文件后就假设场景已更新。

**保存场景后，重新构建并安装 APK，设置才会进入头显应用。** 当前项目没有经此次检查确认的头显内 IP 设置界面，不应假设可以在已安装 APK 中直接改地址。Inspector 保存值优先于 C# 默认值；只改脚本中的 `DefaultHost` 或 `targetIp` 默认值，不会自动更新已有场景的序列化配置。

## 4. 启动电脑端

先按 [EmbodiedAR 安装说明](../EmbodiedAR/README_ZH.md#安装与启动) 安装依赖，并按 [模型下载说明](../EmbodiedAR/smpl/data/vibe_data/README_ZH.md) 准备 SMPL 中性模型及必需的辅助文件。完整服务在启动时就需要模型资产。

Git 仓库已包含[演示动作](../EmbodiedAR/README_ZH.md#实测演示) `EmbodiedAR/kuavo_s53_data/sit_on_chair.json`（207 KB）。完成配置后即可测试动作播放，无需下载场景。如需查看重建的房间，请在场景发布后从 [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) 下载 `3dgs_registered.ply`，保存到 `EmbodiedAR/scene/3dgs_registered.ply`。场景文件约 393 MB，超过 GitHub 对 Git 仓库的 100 MB 单文件限制。

从仓库根目录 `SymbioSim/` 进入电脑端目录启动：

```bash
cd EmbodiedAR
bash start_web_viewer.sh
# 也可使用当前 Python 环境直接运行：
# python visualization/run_web_viewer_only.py
```

电脑本机浏览器打开 [http://127.0.0.1:8081](http://127.0.0.1:8081)。同一局域网的其他设备可使用 `http://192.168.1.100:8081`，同样需替换为实际电脑地址。

**在 Web 页面点击“连接设备”才会启动机器人 TCP 和人体 UDP 监听。** 仅运行 Python 服务、尚未点击该按钮时，10086 端口不会因此自动就绪。8081 页面可访问也不代表设备数据通道已经连接。

## 5. 构建、进入 VR 并播放

1. Unity 切换为 Android 构建，保留以下场景及顺序：`LabAnchorStartup` → `AnchorCalibration` → `RobotKuavoInteractor`。按 [VR 安装说明](../KuavoCon/README_ZH.md#打开与构建) 构建安装。
2. 电脑端保持运行并已点击“连接设备”。启动 VR 应用，从启动场景完成或恢复实验室空间锚点，再进入主场景。
3. 首次标定时，右手柄 A 键依次确认地面原点、方向点；方向点沿重建场景 X 轴正方向，离原点至少 25 厘米。详细操作和失败恢复见 [空间锚点使用说明](../KuavoCon/docs/spatial_anchor_guide.md)。
4. 等待机器人 TCP 连接。人体 UDP 发送还要求锚点和身体追踪状态有效；未准备好人体不等于机器人 TCP 必然无法连接。
5. 如果已下载场景，在 Web 端选择 `3dgs_registered.ply`。加载 `sit_on_chair.json` 后会预览首帧，点击“播放”才会向头显发送机器人动作。
6. 如果先离线播放、后连接 VR，请暂停再播放。断线重连后也需再次点击播放。

## 6. 如需更改端口

建议先用默认配置。确需调整时，按下表成对修改；当前启动入口没有 `--host` / `--port` 命令行参数。

| 端口 | 电脑端修改位置 | VR 端同步修改 |
| --- | --- | --- |
| Pico UDP 10086 | 环境变量 `PICO_TRACKER_PORT`，设置后重启 Python 服务 | Inspector 的 Target Port |
| 机器人 TCP 10086 | `EmbodiedAR/visualization/backend/web_viewer_server.py` 中 `VR_TCP_PORT`，修改后重启 | Inspector 的 Port |
| HTTP 8081 | `EmbodiedAR/visualization/run_web_viewer_only.py` 中 `web_port=8081` | VR 端无需改；浏览器访问新端口 |

例如只将人体 UDP 改为 10087（Bash）：

```bash
# 在 EmbodiedAR/ 目录执行
PICO_TRACKER_PORT=10087 bash start_web_viewer.sh
```

同时将 VR 的 **Target Port** 改成 `10087`，保存并重新构建。机器人 TCP 的 **Port** 仍为 `10086`。该环境变量只改变人体 UDP 接收，不改变 TCP 或 HTTP。

## 7. 连接失败时检查

| 现象 | 先检查 |
| --- | --- |
| Web 页面打不开 | Python 启动日志、依赖/模型是否齐全、浏览器地址和 8081 端口 |
| VR 连不上机器人 TCP | 两处 IP 是否为电脑实际地址、Web 是否点击连接、TCP Port、电脑防火墙 |
| TCP 已连但机器人不动 | 是否加载并点击播放、VR 模型/关节初始化错误；中途连接时暂停再播放 |
| 机器人正常但没有人体 | UDP Target Ip/Port、Send Json 是否关闭、锚点恢复和身体追踪状态 |
| 两端都正常但位置偏移 | 实验室原点、方向点和场景配准；网络配置正确不代表真实空间已经对齐 |
| 换网络后失联 | 电脑 IP 是否变化，旧 APK 是否仍保存旧 IP |

Linux 上可检查监听与状态接口：

```bash
# 以下监听检查应在 Web 点击“连接设备”之后进行
ss -ltnp    # 查看 TCP 8081、10086
ss -lunp   # 查看 UDP 10086（或你设置的端口）
curl http://127.0.0.1:8081/api/vr/status
curl http://127.0.0.1:8081/state
```

`/api/vr/status` 中的 `vr` 字段提供 TCP 连接和传输诊断。人体信息在 `/state` 中查看。UDP 没有类似 TCP 的连接握手，仅看到监听端口不能证明已收到有效人体帧。

电脑防火墙需允许来自头显所在网络的 **TCP 10086** 和 **UDP 10086** 入站；更改端口后按新值配置。其他设备访问 Web 页面时还需允许 TCP 8081。无需为了联调开放公网端口或关闭整个防火墙。使用独立 Pico 接收器诊断时，不要让它与 Web 同时占用同一个 UDP 端口。

## 更多文档与验证边界

- [Web 项目说明](../EmbodiedAR/README_ZH.md)
- [VR 项目说明](../KuavoCon/README_ZH.md)
- [协议和坐标说明](communication_protocol.md)
- [Web 架构](../EmbodiedAR/docs/architecture.md)
- [VR 架构](../KuavoCon/docs/architecture.md)

连接后，请按[坐标系对齐流程](../README.md#4-坐标系对齐与场景配准)核对场景尺度、实验室地面原点和朝向。
