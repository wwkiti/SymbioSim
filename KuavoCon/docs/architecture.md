# KuavoCon 实时交互架构

[项目首页](../README_ZH.md) · [空间标定](spatial_anchor_guide.md) · [通信协议](../../docs/communication_protocol.md)

KuavoCon 是运行在 PICO 4 Ultra 上的 Unity 2022.3.62f3 Android 客户端，使用 ARM64、IL2CPP、PXR Loader 和 PICO Integration SDK 3.4.0。场景预置一个 S53 模型，用于显示后端计算的机器人姿态。头显将佩戴者的 24 个关节转换到实验室坐标后发给 EmbodiedAR。模型推理、动作初始位置、关节适配、贴地和三屏渲染均在电脑端完成。

## 场景和依赖

构建按 `LabAnchorStartup`、`AnchorCalibration`、`RobotKuavoInteractor` 顺序启用。启动场景初始化空间锚点服务并恢复已保存的 UUID。首次使用或选择重标定时，在标定场景用两个地面点定义原点和水平正方向，保存后回到启动场景。恢复成功才进入主场景。

| 主场景对象 | 组件和职责 |
| --- | --- |
| XR Origin | `StartupTrackingRecenter` 在 Android 动态挂载 `LabAnchorAlignment`，用锚点逆变换设置 XR Origin |
| PicoBodyStream | `KuavoNetworkSettings` 早期加载网络配置，`BodyTrackingUdpStreamer` 发送人体，`EmbodiedARClient` 异步控制推理 |
| S53_ReferenceColors | `RobotController` 接收姿态，`S53JsonMotionPlayer` 采样本地动作，`S53PoseDriver` 独占模型写入 |
| Fixed Side Controls Canvas | `KuavoInteractionPanel` 在运行时生成控制页、14 项动作页和数字键盘，默认折叠 |

主面板使用 NotoSansSC SDF 和现有 XR 射线。展开和点击“居中”时，`FixedSideControlsHeightFollower` 将面板放在水平视线前方 1.25 米、下移 6 厘米的位置，随后保持世界坐标不变。收起后入口在前方 1.2 米、下移 24 厘米，转头超过 45° 或移动超过 0.8 米才平滑跟随。旧 Canvas (2) 已停用。S53 预制体 GUID 为 `b685bb44286101b41a71d3f515290935`，接收器、驱动器和播放器是主场景的预制体实例追加组件。启动推理或播放不会重新创建模型。

`Assets/PicoBodyStream` 中的独立程序集只显式依赖 `Unity.XR.PICO`。共享变换、失效事件和 epoch 分配器都位于该程序集。`Assets/Scripts` 中的默认程序集主动调用推流器的配置接口。保持此依赖方向，避免动捕模块引用默认程序集。包版本和本地补丁版 URDF Importer 由 Packages 和 UnityPackages 管理。

## 网络切换和 HTTP

`KuavoNetworkSettings` 在执行顺序 -2000 的 Awake 中加载四个独立的 `KuavoCon.Network.*` 设置。已保存的有效值优先于场景配置，最终回退到 `192.168.31.230`、TCP 10086、UDP 10086、HTTP 8081。只接受规范的单播 IPv4 和 1 至 65535 端口，真机拒绝回环地址。通过校验后分别配置三条链路，保存并发出 `ConfigurationChanged` 事件。地址切换会关闭旧连接、替换 UDP 目标、撤销旧 HTTP 请求。网络恢复默认值不修改锚点或追踪代次。

`EmbodiedARClient` 通过 UnityWebRequest 每 0.75 秒轮询一次 `GET /api/inference/status`。同时最多一个请求，超时 2 秒，控制请求可抢占轮询。HTTP 404 会提示重启旧版 Web 服务。其他查询失败或状态超过 3 秒会显示“服务状态未知”。客户端不轮询带网格的完整状态接口，HTTP 故障不影响其余链路。明文 HTTP 配置仅用于受信任实验室，详见 [部署说明](../README_ZH.md)。

| 用户操作 | POST 路径 | JSON 请求体 |
| --- | --- | --- |
| 开始、切换 | `/api/inference/start`、`/api/inference/switch` | 开始默认传 `{"action":"Handshake","vr_enabled":true}`。已关闭 VR 或切换动作时只传 `action`，沿用服务器选择。 |
| 新一轮、停止推理 | `/api/inference/reset`、`/api/inference/stop` | `{}` |
| 显式开关 VR | `/api/inference/vr` | `{"vr_enabled":true}` 或 `false` |

面板按服务器动作列表展示 14 个支持的标签，离线时保留相同标签。服务器维护当前动作、推理代次和 VR 开关。展开后顶部状态栏每 0.2 秒更新 TCP、人体 UDP、锚点、动作、推理和 VR 发送状态。底部显示运行模式、追踪代次、服务端帧龄或错误。推理停止后设备会话保持，人体推流仍受定位和追踪状态控制。

## S53 数据和唯一写入者

```text
TCP 后台线程 → 严格解析 JSONL → 单个最新帧 → RobotController.FixedUpdate ─┐
                                                                         ├→ S53PoseDriver
本地 JSON → 校验整段 → S53JsonMotionPlayer 按物理时间采样 ────────────────┘
```

每次启动 TCP 使用独立连接对象保存不可变端点与超时设置、可关闭的 socket 和最新帧。旧线程无法发布到新连接。连接超时 5 秒，断线默认间隔 1 秒重试。停用、暂停和销毁会关闭建连中或阻塞读取中的 socket，唤醒重连等待。模型预热和关闭 VR 可长时间没有数据，读取不使用短超时。

`s53-unity-jsonl-v1` 按 LF 分行，UTF-8 单行上限 64 KiB。超长行丢弃到下一个 LF。只接受 `frame_index`、`root_position_unity`、`root_rotation_unity_xyzw`、`joint_angles_rad` 四个字段。校验非负整数、3/4/27 长度、有限数值及非零四元数。帧号可以重复、跳跃或回退。数据行不携带推理代次，收到 HTTP 新代次或控制确认时，按请求发起时刻过滤旧目标，保留早于 HTTP 响应到达的新帧。已在传输中的旧行无法仅靠帧号辨别。

| 数据状态 | 判定 |
| --- | --- |
| Idle / WaitingFirstFrame | 未连接，或已连接仍在等待首个有效姿态 |
| Receiving | 最近 0.5 秒有有效帧 |
| Holding | 有效帧中断超过 0.5 秒、定位不可用或本地模式占用 |
| Stalled | 超过 2 秒未收到有效帧，且服务端明确处于应发送状态 |
| InvalidFrame | 最近收到无效帧，计入错误且不刷新有效帧时间 |

TCP 连接状态与上表分开。接收率按所有合法帧计算，应用率按驱动器接受的新网络目标计算。Unity 固定步长 20 ms。驱动器按关节名从 `_joint` 映射到 `_link`，绑定左右腿各 6、腰 1、左右臂各 7。关闭碰撞、重力和关节摩擦，根节点固定。网络位姿已是 Unity 世界坐标，底座直接使用 TeleportRoot。关节以弧度插值，写入 xDrive 时转为度。

模型在等待首帧和首次对齐时可见。首次对齐保留 0.5 秒内的最新 TCP 帧，首次姿态直接定位。10 Hz 连续输出默认插值 80 ms，可在 60 至 100 ms 调整。高频文件帧缩短插值，恢复和新一轮默认过渡 200 ms，可在 150 至 250 ms 调整。超过 1.5 米的跳变会短暂隐藏渲染器并直接重定位。来源在 None、Network、LocalPlayback 和 Holding 之间切换。

本地文件才需要由 Z 朝上转换到 Unity 的 Y 朝上。时间基准为 `(frame_index - firstFrameIndex) / fallbackFrameRate`，默认 30 FPS。本地模式下 TCP 继续解析和统计，网络目标不排队。停止或完成后释放帧数组，保持末姿态，点击“返回实时”后只接受新帧。可选 TextAsset 未绑定时不加载本地文件。

## 人体追踪和锚点恢复

`LabAnchorAlignment` 发布 AlignmentState、LastError、LastSuccessfulLocateTime 和 StateChanged。每 0.5 秒刷新定位，查询受单飞限制和生命周期代次保护。过期查询结果会释放句柄。头显定位或地面追踪失效时撤销 `LabTrackingSpace`，停止姿态更新和人体发送。失去对齐超过 2.5 秒或主动重新标定时隐藏渲染器。恢复对齐后立即显示模型，只接受恢复后的新帧。X+A 重标定入口、Y 取消及废弃锚点清理由原有流程处理。

`PXR_MotionTracking` 以全身模式启动，启动失败间隔 2 秒重试。仅发送 BT_VALID 的 24 关节完整帧，位置、旋转和各速度向量在发送前转换到实验室坐标。PBS3 沿用 26 字节分片头和 92 字节关节，每片 12 关节、1130 字节。两片均发送成功才更新发送时间和帧率。UDP 发送成功只说明本地 socket 接受了数据，服务端最近有效人体输入的年龄和代次由 HTTP 另行提供。

`TrackingSpaceEpoch` 使用独立键 `KuavoCon.PBS3.LastTrackingSpaceEpoch`。以 2020-01-01 UTC 后的秒数为种子，用 64 位中间值取上次值加一、当前种子和 1 的最大值，立即保存。时钟回拨仍递增，超出正 int32 或保存抛错时暂停发送并限频重试。应用启动、重新进入主场景、XR 原点变化、已发帧后锚点失效、暂停恢复均将 epoch 标记为待更新，下一有效帧发送前只分配一次并从第 0 帧开始。普通定位刷新不会分配新代次。

[静态检查和 Windows 构建步骤](../README_ZH.md) 覆盖场景、依赖和 Android Player 脚本。PICO 真机仍需验证追踪器、空间配准和交互时延。
