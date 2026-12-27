# Robot models and motion generation

English | [简体中文](README_ZH.md) · [SymbioSim Home](../../README_EN.md) · [Add Your Method](../../README_EN.md#6-add-your-method)

**Status — Placeholder with partial runtime support.** [EmbodiedAR](../../EmbodiedAR/README.md) loads and plays Kuavo S53 trajectories. [KuavoCon](../../KuavoCon/README.md) displays them in the headset. This directory has no motion generator, trained policy or hardware controller.

## [Planned / Example Interface]

Put each embodiment, planner or control policy in `modules/robot/<method>/`. Document the robot model, task and scene inputs, joint mapping, timing, environment and test command in its README. Export a timestamped trajectory and run metadata for [evaluation](../evaluation/README.md). Other robots need their own adapters.

## Existing S53 playback format

Export a nonempty JSON array. Each frame needs a strictly increasing nonnegative integer `frame_index` (30 FPS by default), `root_pos` in metres, a nonzero `root_quat_xyzw` and 27 finite `joint_pos` values in radians. Follow the [joint order and coordinate conventions](../../docs/communication_protocol.md#动作文件) (Chinese).

## Try a synthetic motion

Run this once from `EmbodiedAR/` with Python 3.10. It creates a two-second waist turn and checks it with the existing loader. This check needs no model files. It leaves any existing file of the same name untouched.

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

Expect `61 frames, 2.0 seconds`. With the [viewer assets installed](../../EmbodiedAR/README.md#installation-and-startup), start the viewer, select `waist_demo.json`, click Load and press Play. Use this sample only for visualization. Never send it to a physical robot.
