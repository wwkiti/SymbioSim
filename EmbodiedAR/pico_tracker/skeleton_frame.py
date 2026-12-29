"""Canonical, hardware-independent representation of one Pico skeleton frame."""

from __future__ import annotations

from dataclasses import dataclass
import time

import numpy as np


JOINT_COUNT = 24


@dataclass(frozen=True)
class PicoSkeletonFrame:
    """One validated Pico frame, with every array ordered by role ``0..23``.

    Positions remain in the native Pico coordinate system at this boundary.
    Calibration and SMPL conversion deliberately belong to later adapters.
    """

    frame_index: int
    timestamp_utc_ticks: int
    tracking_space_epoch: int
    positions: np.ndarray  # float32, (24, 3)
    rotations: np.ndarray  # float32, (24, 4), xyzw
    actions: np.ndarray  # int32, (24,)
    received_at: float

    @classmethod
    def from_joints(
        cls,
        frame_index: int,
        timestamp_utc_ticks: int,
        tracking_space_epoch: int,
        joints: list[dict],
    ) -> "PicoSkeletonFrame":
        if len(joints) != JOINT_COUNT:
            raise ValueError(f"expected {JOINT_COUNT} joints, got {len(joints)}")

        by_role = {}
        for joint in joints:
            try:
                role = int(joint["role"])
            except (KeyError, TypeError, OverflowError) as exc:
                raise ValueError("invalid joint role") from exc
            if role < 0 or role >= JOINT_COUNT:
                raise ValueError(f"unsupported joint role: {role}")
            if role in by_role:
                raise ValueError(f"duplicate joint role: {role}")
            by_role[role] = joint
        if set(by_role) != set(range(JOINT_COUNT)):
            missing = sorted(set(range(JOINT_COUNT)) - set(by_role))
            raise ValueError(f"incomplete skeleton; missing roles={missing}")

        def vector(value, keys):
            # Unity JsonUtility emits named fields, binary PBS3 emits arrays.
            return [value[k] for k in keys] if isinstance(value, dict) else value

        ordered = [by_role[role] for role in range(JOINT_COUNT)]
        try:
            positions = np.asarray([vector(j["position"], "xyz") for j in ordered], dtype=np.float32)
            rotations = np.asarray([vector(j["rotation"], "xyzw") for j in ordered], dtype=np.float32)
            actions = np.asarray([j["action"] for j in ordered], dtype=np.int32)
        except (KeyError, TypeError, OverflowError) as exc:
            raise ValueError("invalid joint data") from exc
        if positions.shape != (JOINT_COUNT, 3) or rotations.shape != (JOINT_COUNT, 4):
            raise ValueError("invalid joint position or rotation shape")
        if not np.isfinite(positions).all() or not np.isfinite(rotations).all():
            raise ValueError("non-finite joint position or rotation")

        norms = np.linalg.norm(rotations, axis=1)
        # Some PICO runtimes return an all-zero orientation quaternion for a
        # temporarily unavailable joint orientation. Do not discard the whole
        # 24-joint frame; preserve its position and use the neutral rotation
        # until a valid orientation arrives. The local/global semantic is
        # defined by the adapter, not by this transport-level container.
        invalid_rotation = norms < 1e-6
        if np.any(invalid_rotation):
            rotations = rotations.copy()
            rotations[invalid_rotation] = np.array([0.0, 0.0, 0.0, 1.0], dtype=np.float32)
            norms[invalid_rotation] = 1.0
        rotations = rotations / norms[:, None]
        return cls(
            frame_index=int(frame_index),
            timestamp_utc_ticks=int(timestamp_utc_ticks),
            tracking_space_epoch=int(tracking_space_epoch),
            positions=positions,
            rotations=rotations,
            actions=actions,
            received_at=time.monotonic(),
        )

    @property
    def timestamp_ns(self) -> int:
        """Compatibility alias; PBS3 timestamps are UTC .NET ticks."""
        return self.timestamp_utc_ticks
