# 架构与数据流

[中文首页](../README_ZH.md)

### 模块职责

| 模块 | 职责 |
| --- | --- |
| `pico_tracker/udp_protocol.py`、`skeleton_frame.py` | UDP 数据解析、分片重组、24 关节完整性和四元数校验 |
| `pico_tracker/coordinate_transform.py`、`smpl_adapter.py` | Pico 到世界坐标转换、全局到局部旋转转换、SMPL 绑定修正 |
| `visualization/human/pico_mocap_runner.py` | 设备接收子进程，向进程间队列写入人体消息 |
| `visualization/human/smpl_mesh.py` | 使用 Torch/SMPL 生成网格和人体关节 |
| `visualization/robot/s53_motion_loader.py`、`vr_message_encoder.py` | 动作文件校验、采样和 Unity JSONL 编码 |
| `visualization/robot/robot_model.py` | 读取 S53 URDF，计算连杆位姿，提供 STL 清单 |
| `visualization/backend/web_viewer_server.py` | HTTP 服务、状态快照、设备生命周期与 VR TCP 服务 |
| `recording_manager.py`、`playback_manager.py`、`robot_motion_manager.py` | 分别管理录制、录制回放和独立机器人动作播放 |
| `visualization/frontend/web_viewer/` | React 控制界面、Three.js 人体/机器人/网格、Spark 场景 |

### 数据流

```text
Pico UDP → 分片重组与骨骼校验 → 坐标/SMPL 转换 → 人体队列
                                                    ├→ 最新帧网格工作线程 → /state → 浏览器
                                                    └→ 独立录制采样/FIFO → .json.gz

S53 JSON → 动作校验与预处理 → 动作播放时钟 ─┬→ URDF 连杆位姿 → /state → 浏览器
                                         └→ Unity 坐标 JSONL → TCP → VR 客户端

录制 .json.gz → 回放管理器 → 人体/机器人显示状态
```

浏览器通过 `GET /state` 拉取状态，并通过 HTTP POST 控制操作。当前不是 WebSocket 数据通道。静态页面和 API 使用同一 Python 服务，不需要另起 Vite 开发服务器。

### Pico 接入边界

接收器能够解析 PBS1/PBS2/PBS3 包，但实际组帧器只接受带 `tracking_space_epoch` 的 PBS3 或 epoch-aware JSON。Pico 端必须发送 role `0..23` 共 24 个关节、位置和 `xyzw` 四元数，时间戳使用 UTC .NET ticks；不要把兼容属性 `timestamp_ns` 当作纳秒。

epoch 改变时会清空未完成分片并重建与该 epoch 绑定的转换器，旧 epoch 的迟到包会被拒绝。当前 runner 使用固定轴变换和单位外参，不读取外部标定文件。接收程序 `python -m pico_tracker.udp_receiver --port 10086` 可独立观察转换后的关节位置；不要与 Web 的 Pico UDP 监听同时占用同一端口。

SMPL 局部姿态与模型资产的兼容性由 `smpl_adapter.py`、`smpl_bind_correction.py` 和 `smpl_mesh.py` 共同约定。场景不会因人体转换而自动配准。

### 录制与回放

实时显示使用最新帧策略，网格工作线程可合并过时任务。人体录制使用独立的目标 30 FPS 采样器和有界 FIFO，记录重复帧、丢帧及排队统计；实际存储时间戳可能不均匀，不应把目标帧率当作实测保证。

当前录制格式 `schema_version=2`，主要字段包括 `human_metadata`、`human_action_frames`、`human_mesh_frames`、`robot_frames` 和 `recording_stats`。数据写入 `visualization/recordings/*.json.gz`，摘要索引写入相邻的 `.json.gz.meta.json`。停止录制后保存仍可能进行中；需等待完成再回放或删除文件。


### HTTP 接口概览

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| GET | `/state` | 当前人体、机器人及运行状态 |
| GET | `/api/s53-motions`、`/api/scenes`、`/api/recordings` | 列出本地文件 |
| GET | `/api/robot-motion/status`、`/api/vr/status` | 动作进度和 VR 传输诊断 |
| GET | `/api/recording/status`、`/api/playback/status` | 录制与回放状态 |
| POST | `/api/connect_devices`、`/api/stop` | 启停设备监听 |
| POST | `/api/robot-motion/load` | `{"filename":"sit_on_chair_corrected.json"}`，加载后不自动播放 |
| POST | `/api/robot-motion/play`、`pause`、`stop` | 动作播放控制（后两者使用相同路径前缀） |
| POST | `/api/robot-motion/seek`、`speed` | 分别传 `{"time":0.5}`、`{"speed":1}` |
| POST | `/api/recording/start`、`/api/recording/stop` | 开始、停止录制 |
| POST | `/api/playback/load`、`play`、`pause`、`stop`、`seek`、`speed`、`exit` | 录制回放（均使用 `/api/playback/` 前缀） |
| POST | `/api/recordings/delete` | `{"filename":"your-recording.json.gz"}`，删除本地录制 |

这些接口是当前实现的概览，尚未声明稳定的公共 API 版本。队列不是外部网络输入接口；`GET /state` 不接收动作。所有 POST 的请求体均为 JSON 对象。错误会包含 `error_message`，调用者也应检查 HTTP 状态码。更多约束以处理器和现有测试为准。
