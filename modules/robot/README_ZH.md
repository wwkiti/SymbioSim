# 机器人模型与动作生成

[English](README.md) | 简体中文 · [SymbioSim 首页](../../README_ZH.md) · [接入你的方法](../../README_ZH.md#6-接入你的方法--扩展指南)

**状态 — 占位（Placeholder），已有部分运行功能。** [EmbodiedAR](../../EmbodiedAR/README_ZH.md) 可加载和播放夸父 S53 轨迹，[KuavoCon](../../KuavoCon/README_ZH.md) 可在头显中展示动作。本目录尚未提供动作生成器、训练好的策略或硬件控制器。

## [Planned / Example Interface] 规划接口示例

将机器人本体适配、规划器或控制策略分别放在 `modules/robot/<method>/`。在独立 README 中说明机器人模型、任务与场景输入、关节映射、时间基准、运行环境和测试命令。导出带时间信息的轨迹与运行记录，交给[评估模块](../evaluation/README_ZH.md)。其他机器人需单独适配。

## 现有 S53 回放格式

导出非空 JSON 数组。每帧包含严格递增的非负整数 `frame_index`（默认 30 FPS）、以米为单位的 `root_pos`、非零四元数 `root_quat_xyzw`，以及由 27 个有限数值组成、以弧度为单位的 `joint_pos`。参见[关节顺序和坐标约定](../../docs/communication_protocol.md#动作文件)。

## 试用合成动作

在 `EmbodiedAR/` 目录用 Python 3.10 执行一次。以下示例生成两秒的转腰动作，并用现有加载器检查格式。检查无需模型文件，遇到同名文件会停止，避免覆盖。

```bash
python3.10 -B - <<'PY'
import json, math, sys
from pathlib import Path
sys.path.insert(0, "visualization/robot")
from s53_motion_loader import load_s53_frames

path = Path("kuavo_s53_data/waist_demo.json")
path.parent.mkdir(exist_ok=True)
frames = []
for i in range(61):
    joints = [0.0] * 27
    joints[12] = 0.15 * math.sin(math.pi * i / 30)
    frames.append(dict(frame_index=i, root_pos=[0, 0, 0.97],
                       root_quat_xyzw=[0, 0, 0, 1], joint_pos=joints))
with path.open("x", encoding="utf-8") as f:
    json.dump(frames, f)
commands, times, _ = load_s53_frames(path)
print(len(commands), "frames,", times[-1], "seconds")
PY
```

预期输出为 `61 frames, 2.0 seconds`。[准备好查看器所需的模型](../../EmbodiedAR/README_ZH.md#安装与启动)后，启动查看器，选择 `waist_demo.json`，点击加载后再播放。合成动作仅供可视化，请勿发送给实体机器人。
