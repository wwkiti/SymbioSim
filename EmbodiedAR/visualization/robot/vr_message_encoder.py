"""Encode native S53 commands in the Unity-world JSON-lines protocol."""

import json
import math


PROTOCOL = "s53-unity-jsonl-v1"


def encode_s53_frame(frame_index, command):
    if isinstance(frame_index, bool) or not isinstance(frame_index, int) or frame_index < 0:
        raise ValueError("frame_index 必须是非负整数。")
    if len(command) != 40 or any(
        isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value)
        for value in command
    ):
        raise ValueError("S53 帧必须包含 40 个有限数值。")
    x, y, z = command[:3]
    qx, qy, qz, qw = command[3:7]
    norm = math.hypot(qx, qy, qz, qw)
    if not math.isfinite(norm) or norm < 1e-6:
        raise ValueError("底座四元数无效。")
    frame = {
        "frame_index": frame_index,
        "root_position_unity": [-y, z, x],
        "root_rotation_unity_xyzw": [qy / norm, -qz / norm, -qx / norm, qw / norm],
        "joint_angles_rad": list(command[13:]),
    }
    return (json.dumps(frame, separators=(",", ":"), allow_nan=False) + "\n").encode("utf-8")
