"""Yaw-aligned GMR clips, stepped by the same 10 Hz clock as model inference."""
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation

from .initial_pose import compute_initial_robot_transform


FIXED_MOTION_FILES = {
    action: Path("gmr_leju_corrected_smplx_official") / folder /
    "kuavo_s45_heading_corrected_official_gmr_robot_motion.npz"
    for action, folder in (("Wave", "wave"), ("High-five", "high_five"))
}
FPS = 10
START_DELAY = 2.0
ROOT_CLEARANCE = 0.070


def mode_for(root, action):
    if action not in FIXED_MOTION_FILES:
        return "model"
    return "fixed" if (root / FIXED_MOTION_FILES[action]).is_file() else "model_fallback"


class FixedMotion:
    def __init__(self, root, action):
        self.action = action
        with np.load(root / FIXED_MOTION_FILES[action], allow_pickle=False) as data:
            fps = float(data["fps"].item())
            pos, rot, self.dof = (np.asarray(data[k], dtype=float)
                                  for k in ("root_pos", "root_rot", "dof_pos"))
        n = len(pos)
        if (not n or pos.shape != (n, 3) or rot.shape != (n, 4) or self.dof.shape != (n, 28)
                or fps <= 0 or not all(np.isfinite(x).all() for x in (fps, pos, rot, self.dof))):
            raise ValueError(f"Invalid GMR trajectory for {action}")
        forward = Rotation.from_quat(rot).apply([1., 0., 0.])
        self.yaws = np.unwrap(np.arctan2(forward[:, 1], forward[:, 0]))
        self.offsets = pos - pos[0]
        self.reset()

    def reset(self):
        self.start = None
        self.index = 0

    @property
    def completed(self):
        return self.index == len(self.dof)

    def step(self, frame, now, adapter):
        if self.start is None:
            human = Rotation.from_quat(np.asarray(frame["pose"]).reshape(-1, 4)[0])
            target, orient = compute_initial_robot_transform(
                frame["trans"], human.apply([0., 0., 1.]), self.action)
            # SMPL +Z forward becomes robot +X forward. Keep the base upright.
            direction = Rotation.from_rotvec(orient).apply([0., 0., 1.])
            yaw = np.arctan2(direction[1], direction[0]) - self.yaws[0]
            self.positions = Rotation.from_euler("z", yaw).apply(self.offsets) + target
            # Source clearance precedes the final S53 foot-mesh correction.
            self.positions[:, 2] += ROOT_CLEARANCE
            self.rotations = Rotation.from_euler("z", self.yaws + yaw)
            self.start = now + START_DELAY
        if self.completed or now < self.start:
            return None
        i = self.index
        command = adapter.convert_gmr(self.positions[i], self.rotations[i], self.dof[i])
        self.index += 1
        return command
