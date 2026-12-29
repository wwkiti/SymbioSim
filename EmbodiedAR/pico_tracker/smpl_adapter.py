"""Convert calibrated Pico skeleton frames to the project's SMPL contract."""

from __future__ import annotations

from dataclasses import dataclass
import numpy as np

from .coordinate_transform import PicoRadarExtrinsic
from .skeleton_frame import JOINT_COUNT, PicoSkeletonFrame
from .smpl_bind_correction import apply_smpl_bind_correction


SMPL_PARENTS = np.asarray([
    -1, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8,
    9, 9, 9, 12, 13, 14, 16, 17, 18, 19, 20, 21,
], dtype=np.int32)
SMPL_POSE_JOINTS = 24


def _quat_mul(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return np.asarray([
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw,
        aw * bw - ax * bx - ay * by - az * bz,
    ], dtype=np.float32)


def _quat_inverse(q: np.ndarray) -> np.ndarray:
    q = np.asarray(q, dtype=np.float32)
    norm_sq = float(np.dot(q, q))
    if norm_sq < 1e-12:
        raise ValueError("zero-length quaternion")
    return np.asarray([-q[0], -q[1], -q[2], q[3]], dtype=np.float32) / norm_sq


def global_to_local_quaternions(global_quaternions: np.ndarray) -> np.ndarray:
    """Convert 24 global xyzw rotations to SMPL parent-local rotations."""
    global_quaternions = np.asarray(global_quaternions, dtype=np.float32)
    if global_quaternions.shape != (SMPL_POSE_JOINTS, 4):
        raise ValueError(f"expected global rotations (24, 4), got {global_quaternions.shape}")
    local = np.empty_like(global_quaternions)
    for joint in range(SMPL_POSE_JOINTS):
        parent = int(SMPL_PARENTS[joint])
        if parent < 0:
            local[joint] = global_quaternions[joint]
        else:
            local[joint] = _quat_mul(
                _quat_inverse(global_quaternions[parent]),
                global_quaternions[joint],
            )
        norm = np.linalg.norm(local[joint])
        if norm < 1e-6:
            raise ValueError(f"invalid local quaternion at joint {joint}")
        local[joint] /= norm
    return local


def local_to_global_quaternions(local_quaternions: np.ndarray) -> np.ndarray:
    """Compose parent-local xyzw rotations into target-frame globals."""
    local_quaternions = np.asarray(local_quaternions, dtype=np.float32)
    if local_quaternions.shape != (SMPL_POSE_JOINTS, 4):
        raise ValueError(f"expected local rotations (24, 4), got {local_quaternions.shape}")
    global_quaternions = np.empty_like(local_quaternions)
    for joint in range(SMPL_POSE_JOINTS):
        parent = int(SMPL_PARENTS[joint])
        if parent < 0:
            global_quaternions[joint] = local_quaternions[joint]
        else:
            global_quaternions[joint] = _quat_mul(
                global_quaternions[parent],
                local_quaternions[joint],
            )
        norm = np.linalg.norm(global_quaternions[joint])
        if norm < 1e-6:
            raise ValueError(f"invalid local quaternion at joint {joint}")
        global_quaternions[joint] /= norm
    return global_quaternions


@dataclass(frozen=True)
class PicoSmplFrame:
    frame_index: int
    timestamp_utc_ticks: int
    tracking_space_epoch: int
    joints_world: np.ndarray       # (24, 3), radar/world coordinates
    global_quat_world: np.ndarray  # (24, 4), xyzw, derived target-frame globals
    local_smpl_quat: np.ndarray    # (24, 4), xyzw
    pose_smpl_24: np.ndarray       # (24, 4), xyzw, SMPL parent-local rotations
    trans: np.ndarray              # (3,), Pelvis/world translation
    shape: np.ndarray              # (16,), fixed shape parameters
    captured_at: float

    def to_human_message(self) -> dict:
        """Return the message shape consumed by the current visualization path."""
        return {
            "type": "human",
            "captured_at": self.captured_at,
            "kp": self.joints_world[None, ...],
            "pico_converted_joints": self.joints_world[None, ...],
            "pose": self.pose_smpl_24[None, ...],
            "shape": self.shape[None, ...],
            "trans": self.trans[None, ...],
            "smpl_fk_joints": None,
            "smpl_joints": None,
            "tracking_space_epoch": self.tracking_space_epoch,
            "source": "pico",
        }


class PicoSmplAdapter:
    """Build SMPL inputs from one frame and one epoch-bound fixed extrinsic.

    Pico reports joint orientations in tracking-space (global) coordinates.
    SMPL, on the other hand, consumes one root/global orientation followed by
    parent-local joint rotations.  Keeping that distinction here is
    important: treating the Pico globals as local rotations compounds every
    ancestor rotation along a kinematic chain.
    """

    def __init__(self, shape: np.ndarray | None = None):
        if shape is None:
            shape = np.zeros(16, dtype=np.float32)
        shape = np.asarray(shape, dtype=np.float32).reshape(-1)
        if shape.size != 16 or not np.isfinite(shape).all():
            raise ValueError("shape must contain 16 finite values")
        self.shape = shape.copy()

    def convert(self, frame: PicoSkeletonFrame, extrinsic: PicoRadarExtrinsic) -> PicoSmplFrame:
        joints_world = extrinsic.apply_positions(frame)
        # Pico/PBS3 orientations are tracking-space globals.  First change
        # their coordinate basis using C R C^T, then remove the converted
        # parent global orientation to obtain the SMPL local pose.
        pico_global_quat_world = extrinsic.apply_global_rotations(frame)
        # Pico joint axes and SMPL bind axes differ per joint.  Apply the
        # fitted fixed correction before deriving parent-local SMPL rotations.
        global_quat_world = apply_smpl_bind_correction(pico_global_quat_world)
        local_quat = global_to_local_quaternions(global_quat_world)
        pose = local_quat.copy()
        return PicoSmplFrame(
            frame_index=frame.frame_index,
            captured_at=frame.received_at,
            timestamp_utc_ticks=frame.timestamp_utc_ticks,
            tracking_space_epoch=frame.tracking_space_epoch,
            joints_world=joints_world,
            global_quat_world=global_quat_world,
            local_smpl_quat=local_quat,
            pose_smpl_24=pose,
            trans=joints_world[0].copy(),
            shape=self.shape.copy(),
        )


def convert_to_smpl(
    frame: PicoSkeletonFrame,
    extrinsic: PicoRadarExtrinsic,
    shape: np.ndarray | None = None,
) -> PicoSmplFrame:
    """Functional convenience wrapper for the standard adapter."""
    return PicoSmplAdapter(shape=shape).convert(frame, extrinsic)
