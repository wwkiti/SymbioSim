# 三屏同显与实时交互推理

两个功能可单独使用。默认打开根页面仍是原有单屏，默认启动不读推理权重，不导入推理网络，也不增加端口。请先按主 README 配好查看器原有的 SMPL 和 S53 模型资源。

## 三屏同显

在 EmbodiedAR 根目录执行 `./start_web_viewer.sh`，打开[默认页面](http://127.0.0.1:8081/)。在顶栏“自由 / 机器人 / 真人”旁点击 **三屏**，再次点击恢复单屏，切换时保留当前主视角并继续播放。也可直接打开[三屏模式](http://127.0.0.1:8081/?views=3)。地址参数只控制初始布局，点击按钮不会刷新页面或改写地址。远程访问时替换主机地址。

三个相机共享每次 `/state` 响应、场景和人体/机器人网格。点击右侧预览或原有相机按钮可交换主视角，自由视角保留轨道控制。缺少对应姿态时预览显示“等待数据”，当前主视角丢失跟踪时回到自由视角。实时和录制回放使用同一渲染路径。主画面和两个预览共享一个 WebGL 上下文，高斯场景的预览各自使用独立的 Spark 排序和渲染目标。无需安装新的前端包或重建 UI。

## 可选推理

使用 Python 3.8–3.10 和与本机 CUDA 兼容的 PyTorch。验证环境为 Python 3.8.20、PyTorch 2.4.1、RTX 4090。安装可选依赖并指定受信任的外部资源目录。检查点、pickle 和 joblib 文件在反序列化时可以执行代码，请只使用来源可信的文件。

```bash
python -m pip install -r requirements-inference.txt
export EMBODIEDAR_INFERENCE_ROOT=/path/to/interaction-assets
./start_web_viewer.sh --pico --infer Handshake --device cuda:0
```

也可传入 `--inference-root /path/to/interaction-assets` 覆盖环境变量。默认目录为已忽略的 `EmbodiedAR/inference_assets/`。可直接指定已有只读资源根目录，无需复制代码、模型或训练环境。保持以下相对路径。

```text
last(4).ckpt
traj_share_v2/sast_before427/model/CLIP_pretrained_weight.pkl
traj_share_v2/sast_before427/model/TOKENIZER_pretrained_weight.pkl
traj_share_v2/data/s42/mean_std.pkl
traj_share_v2/ckpt/ik/best_228_model.t7
data/s42/shape_optimized_v2.pkl
data/pose_set/G003T002A013R016.npz
```

另有两条可选固定轨迹，按下列相对路径放在同一资源根目录下。缺少某一条时，对应动作自动使用通用模型，状态标记为 `model_fallback`。

```text
gmr_leju_corrected_smplx_official/wave/kuavo_s45_heading_corrected_official_gmr_robot_motion.npz
gmr_leju_corrected_smplx_official/high_five/kuavo_s45_heading_corrected_official_gmr_robot_motion.npz
```

1. 在单屏或三屏页面打开“控制”，连接 Pico。省略 `--infer` 时不会加载模型。在“实时交互推理”里选择 14 个标签之一，点击“开始推理”。传入 `--infer Handshake` 会自动启动握手动作。缺少权重或模块时卡片显示缺项，普通查看器仍可使用。
2. 首次使用通用模型会先加载权重并执行一次真实前向预热。就绪后开始处理人体帧。选择另一标签可“切换动作”，保留当前选择可开始“新一轮”。“停止推理”会中断输出并清空本轮历史，模型留在工作进程中供下一轮复用。
3. Wave 和 High-five 使用首次有效人体帧确定水平位置和朝向，等待 2 秒后按 10 Hz 播放 62 帧，结束后可再次启动。两条轨迹均沿用 GMR 的 7 cm 初始高度补偿，最终以 S53 足部网格最低点贴地为准。
4. 网页或头显点击“开始推理”时默认向已连接的 VR 客户端发送 S53 JSON Lines。手动关闭“发送至 VR”或显式传入 `vr_enabled: false` 后，本次服务运行期间切换、重置和再次启动都会保留关闭设置，直到手动开启。命令行 `--infer` 自动启动的推理仍默认仅预览和录制，添加 `--infer-vr` 可同步发送。没有真机执行接口。停止设备会中断输入。加载录制回放或 S53 JSON 时暂停实时输出，退出回放或点击“卸载”后恢复。直接启动新一轮会自动卸载 S53 文件。
5. 卡片显示状态、预测帧数、输出帧率、采集至发布延迟和错误。顶栏轨道芯片在实时输出期间显示当前标签。`/state` 的 `inference` 对象提供完整状态，`enabled` 表示本轮已启用，`active` 表示最近 0.5 秒内有有效输出。跟踪空间、监听进程变化或输入中断超过 0.5 秒会清空历史。过期输入和结果均丢弃。

### AR 头显状态查询

头显可每秒请求 1–2 次 `GET /api/inference/status`，无需请求体。该接口只返回状态，不传输网格、关节数组或上一条 VR 指令。轮询不会消费 `/state` 的人体网格更新，可与浏览器单屏或三屏同时使用。

| 响应字段 | 含义 |
| --- | --- |
| `ok` | 查询成功时为 `true`。推理是否可用由 `inference.available` 表示。 |
| `inference` | 与 `/state` 的推理状态一致，含 `actions`、`available`、`enabled`、`active`、`status`、`action`、`mode`、`fps`、`predictions`、`latency_ms`、`vr_enabled`、`error`、`missing` 和 `generation`。启动、切换、重置和停止都会递增推理代次 `generation`，旧代次的结果会被丢弃。 |
| `vr` | TCP 连接状态 `connected` 及发送和丢弃帧数 `sent_frames`、`dropped_frames`，与 `/api/vr/status` 一致。 |
| `robot_motion` | S53 文件的加载状态 `loaded` 和播放状态 `playing`。 |
| `playback_active` | 是否处于录制回放模式。录制回放期间或已加载 S53 文件时，`inference.active` 为 `false`。 |
| `human` | `last_frame_age_ms` 是服务端收到最近有效人体帧后经过的毫秒数，按单调时钟计算，后台网格刷新不会重置。该帧的追踪空间代次为 `tracking_space_epoch`。首帧到达前两项均为 `null`。 |

同一追踪空间内请递增帧号。发送应用重启后使用更大的 `tracking_space_epoch`，帧号可从 0 开始。接收端在新空间的首个完整 24 关节帧通过校验后才切换，之后会拒绝所有更小的空间代次。

### HTTP 控制

所有控制请求使用 POST 和 JSON 请求体。接口仅接受预定义动作标签，资源目录由启动参数或环境变量指定。

| 路径 | 请求体 |
| --- | --- |
| `/api/inference/start` 或 `/api/inference/switch` | `{"action":"Handshake","vr_enabled":false}`，可省略 VR 选项 |
| `/api/inference/reset` 或 `/api/inference/stop` | `{}` |
| `/api/inference/vr` | `{"vr_enabled":true}` |
| `/api/robot-motion/unload` | `{}` |

## 实现与验证

`visualization/inference/model.py` 从主检查点恢复 SAST、接触预测网络、PointNet 和文本编码器参数。与显示端共用骨盆世界坐标定义，在人体与机器人初始化时分别扣除各自形状的静止骨盆偏移。使用 SMPL 的 24 个关节及 1024 个表面点构建历史特征，预测两帧并用 IK 恢复关节旋转。无需额外加载训练项目、完整模型对象 complete_model.pth、雷达服务或 Isaac Gym。

`stream.py` 使用单槽共享内存保存最新采集帧，按单调时钟每 100 ms 取样。`adapter.py` 按推理耗时在两帧间插值，为旧模型缺失的关节补零。左右腕均先合成 S43 的 ZYX 旋转，再分解为 S53 的 ZXY 关节角，最后应用 URDF 限位。使用 S53 两脚网格凸包计算地面高度。该适配与原版 S43 全身网格贴地结果可能有差异。输出 40 值 S53 指令，复用现有 FK、录制和可选 VR 发送通道。

```bash
python -m pytest pico_tracker visualization/backend/test -q
# 可选真实模型自检，读取上面的环境变量，无需设备，不发送 VR 指令
python -m visualization.inference.smoke
cd visualization/frontend/web_viewer
npm run typecheck
npm run build
npm test
```
