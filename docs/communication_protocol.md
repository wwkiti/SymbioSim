# 两端通信协议

连接与配置指南 · [English](vr_pc_setup.md) | [简体中文](vr_pc_setup_zh.md)

本文统一描述 Web 与 VR 的数据约定。网络地址和启动顺序见上方连接指南；以下 `robot/`、`visualization/` 路径均相对 `EmbodiedAR/`，Unity 接收与推流脚本位于 `KuavoCon/Assets/`。

## 动作文件

Web 加载的动作文件为非空 JSON 数组，每个元素是一帧：

```json
{
  "frame_index": 0,
  "root_pos": [0.0, 0.0, 0.97],
  "root_quat_xyzw": [0.0, 0.0, 0.0, 1.0],
  "joint_pos": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
}
```

- `frame_index`：非负整数，文件内必须严格递增；默认按 **30 FPS** 计算相对时间 `(frame_index - 首帧索引) / 30`，忽略 `time_seconds`。
- `root_pos`：世界坐标系中的底座位置 `[x, y, z]`，单位米；场景为右手系，Z 轴向上。
- `root_quat_xyzw`：底座相对世界坐标系的四元数 `[x, y, z, w]`；模长至少为 `1e-6`，读取时归一化。
- `joint_pos`：27 个关节位置，单位弧度。所有位置、旋转和关节值均须为有限数值。

关节顺序为左腿 `leg_l1_joint` 至 `leg_l6_joint`、右腿 `leg_r1_joint` 至 `leg_r6_joint`、腰部 `waist_yaw_joint`、左臂 `zarm_l1_joint` 至 `zarm_l7_joint`、右臂 `zarm_r1_joint` 至 `zarm_r7_joint`。关节正方向和零位以 `robot/kuavos53/urdf/biped_s53.urdf` 为准。

## 内部可视化数据

动作文件读取后转换为 40 个数的 `return_chr`：

```text
root_pos[3] + root_quat_xyzw[4] + 预留零值[6] + joint_pos[27]
```

进程间队列消息格式为 `{"type": "robot", "return_chr": return_chr}`。队列不是外部网络接口；`GET /state` 用于读取状态，不接收机器人帧。外部数据需先由接入程序转换并投递队列。

可视化仍兼容旧版 41 值格式（12 个腿关节、14 个手臂关节、2 个头部关节）：映射 S53 时腰部补零并忽略头部。旧版 `run_web_viewer_robot_feeder.py` 不在当前源码中，不能作为运行入口；S53 JSON 使用 Web 动作加载入口。若提供连杆世界位姿而非关节数据，也需另行开发接入适配；连杆姿态使用 `quaternion_wxyz`。

## Web 到 VR 的 TCP 协议

点击“连接设备”后，Web 在 `0.0.0.0:10086` 监听 TCP；VR 客户端连接 Web 所在电脑的 IP 和该端口。连接和加载动作本身不发送动作帧，点击播放后才发送。格式为 UTF-8 JSON Lines：每帧一个 JSON 对象，以 LF 换行结束，无额外握手或控制消息。

```json
{"frame_index":0,"root_position_unity":[0,0.97,0],"root_rotation_unity_xyzw":[0,0,0,1],"joint_angles_rad":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
```

转换关系如下，`frame_index` 保留原值：

```text
root_pos [x, y, z]              → root_position_unity [-y, z, x]
root_quat_xyzw [qx, qy, qz, qw] → root_rotation_unity_xyzw normalize([qy, -qz, -qx, qw])
joint_pos                        → joint_angles_rad（顺序与弧度值不变）
```

位置不缩放、不额外偏移；接收端应使用对应的世界原点，直接应用转换后的位姿，不再重复转换。关节按名称绑定；若使用 Unity `xDrive.target`，需将弧度转换为角度。

## 播放与状态

- Web 与 VR 使用同一播放时钟；加载仅预览，播放时才发送。未连接 VR 时可预览，中途连接后需暂停再播放或重新加载并播放。
- 暂停保留进度；继续从该位置发送。定位可发送定位帧，停止动作可发送首帧；播放结束保持末帧。断线时同步播放暂停，重连后需再次点击播放。
- 定位、重播或切换动作时，帧编号可能重复或回退；网络延迟时也可能跳帧。接收端应以最新有效帧更新姿态，不对整条连接要求编号严格递增。已写入 TCP 的数据无法撤回。
- `GET /api/robot-motion/status` 查看动作进度，`GET /api/vr/status` 查看连接、发送统计和错误。发送成功仅表示数据写入 TCP，不代表 VR 已显示。

动作格式与编码实现分别位于 `visualization/robot/s53_motion_loader.py` 和 `visualization/robot/vr_message_encoder.py`。

## VR 到 Web 的人体 UDP 协议

默认使用 PBS3 小端二进制分片，由 `KuavoCon/Assets/PicoBodyStream/BodyTrackingUdpStreamer.cs` 发送，`EmbodiedAR/pico_tracker/udp_protocol.py` 重组。默认目标为 Web 电脑的 UDP 10086；与机器人 TCP 使用相同端口号不会冲突。

### 分片头

Python struct 格式为 `<IiqiHHH`，共 26 字节，字段依次为：

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| magic | uint32 | `0x50425333`，PBS3 |
| frame | int32 | 人体帧编号 |
| timestampUtcTicks | int64 | UTC .NET ticks，不是纳秒 |
| tracking_space_epoch | int32 | 追踪空间代次 |
| fragmentIndex | uint16 | 从 0 开始的分片索引 |
| fragmentCount | uint16 | 该帧总分片数 |
| jointCount | uint16 | 当前分片包含的关节数 |

### 关节数据

每个关节格式为 `<iid3f4f12f`，共 92 字节：

| 字段 | 布局 |
| --- | --- |
| role、action | 两个 int32 |
| time | 一个 float64 |
| position | 三个 float32，`x,y,z` |
| rotation | 四个 float32，`x,y,z,w` |
| velocity、acceleration、angularVelocity、angularAcceleration | 每项三个 float32 |

发送端限制单片最大负载为 1200 字节，每片最多 12 个关节；24 个关节通常分为两片。接收端按 epoch 与帧号重组，要求完整的 role `0..23`，丢弃超时、不一致及过期分片；不会把不完整骨骼当作有效帧。

Unity 端在序列化前将追踪空间数据变换到实验室坐标系。Web 端再通过 Pico/SMPL 适配器完成显示约定下的转换；请勿因这两处都涉及坐标而随意删除转换步骤。真实空间是否对齐需结合锚点原点、方向点和场景进行实测。

追踪空间发生变化时 epoch 会改变。Python 接收端清除旧的未完成分片并重建与新 epoch 绑定的转换器，旧代次的迟到包会被拒绝。真机锚点或定位不可用时，Unity 暂停人体发送；恢复后继续。

### JSON 模式限制

Python 组帧器也接受带 epoch 的 JSON，但当前 Unity `sendJson=true` 使用 `JsonUtility`，其 `Vector3` / `Quaternion` 输出为对象（如 `{"x":0,"y":1,"z":2}`），Python 骨骼构造器预期数值数组（如 `[0,1,2]`）。因此**现有两端联调保持 `sendJson=false`，使用 PBS3 二进制模式**。

旧版 PBS1/PBS2 虽可被底层解析器识别，但缺少 epoch，不能直接进入当前组帧流程。速度、加速度等字段由解码器消费完整布局；当前 Python 规范骨骼帧主要使用位置、旋转和 action，不能把线格式中存在速度字段当作已经验证了速度用途。

## 连接状态与验证边界

Web 与 VR 分别提供 TCP 机器人通道和 UDP 人体通道，二者的可用状态要分别判断。`GET /api/vr/status` 用于机器人 TCP 诊断，人体及运行状态见 `GET /state`。UDP 没有 TCP 式连接握手，端口正在监听不表示已收到有效人体帧。

AR 端已完成 PICO 真机验收。部署到新的实验室时，请按[坐标系对齐与场景配准](../README.md#4-坐标系对齐与场景配准)核对原点、方向和尺度。配置和排查步骤见[连接指南](vr_pc_setup_zh.md)。
