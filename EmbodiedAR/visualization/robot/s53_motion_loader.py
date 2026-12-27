"""Validated native S53 JSON frames shared by action playback and preview."""

import json
import math
from pathlib import Path

S53_FPS = 30.0

def _finite_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def load_s53_commands(path, frame_index_fps=S53_FPS):
    commands, times, _ = load_s53_frames(path, frame_index_fps)
    return commands, times


def load_s53_frames(path, frame_index_fps=S53_FPS):
    """Return normalized 40-value commands and frame-index-based times.

    Preserve source world positions, all root rotation components, and all
    27 joints. This performs no human-relative placement or height correction.
    Every frame requires frame_index; playback defaults to 30 FPS.
    """
    path = Path(path)
    try:
        frames = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise RuntimeError(f"无法读取 S53 动作文件：{exc}") from exc
    if not isinstance(frames, list) or not frames:
        raise RuntimeError("S53 动作文件必须是非空的帧数组。")
    if not _finite_number(frame_index_fps) or frame_index_fps <= 0:
        raise RuntimeError("动作帧率必须是正的有限数值。")

    commands = []
    times = []
    indices = []
    for index, frame in enumerate(frames):
        prefix = f"S53 动作第 {index + 1} 帧"
        if not isinstance(frame, dict):
            raise RuntimeError(f"{prefix}必须是对象。")
        frame_index = frame.get("frame_index")
        if isinstance(frame_index, bool) or not isinstance(frame_index, int) or frame_index < 0:
            raise RuntimeError(f"{prefix}的 frame_index 必须是非负整数。")
        timestamp = frame_index / frame_index_fps
        if not _finite_number(timestamp) or (times and timestamp <= times[-1]):
            raise RuntimeError(f"{prefix}的 frame_index 必须严格递增，且换算的播放时间必须是有限数值。")
        for key, length in (("root_pos", 3), ("root_quat_xyzw", 4), ("joint_pos", 27)):
            values = frame.get(key)
            if (not isinstance(values, list) or len(values) != length
                    or not all(_finite_number(value) for value in values)):
                raise RuntimeError(f"{prefix}的 {key} 必须包含 {length} 个有限数值。")
        quaternion = frame["root_quat_xyzw"]
        norm = math.hypot(*quaternion)
        if not math.isfinite(norm) or norm < 1e-6:
            raise RuntimeError(f"{prefix}的根节点四元数无效。")
        commands.append(frame["root_pos"] + [value / norm for value in quaternion]
                        + [0.0] * 6 + frame["joint_pos"])
        times.append(timestamp)
        indices.append(frame_index)

    return commands, [timestamp - times[0] for timestamp in times], indices
