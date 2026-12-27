"""Pico tracking-space coordinate conversion."""

from __future__ import annotations

from dataclasses import dataclass
import numpy as np

try:
    from .skeleton_frame import PicoSkeletonFrame
except ImportError:  # Support the standalone UDP receiver entry point.
    from skeleton_frame import PicoSkeletonFrame


# Coordinate convention supplied for the Pico stream, applied in this exact
# order (each step operates on the previous step's result):
#
#   step 1: negate Z (left-handed -> right-handed)
#   step 2: rotate 90 degrees clockwise around X
#   step 3: rotate 90 degrees counter-clockwise around Z
#   step 4: negate Y and Z to reach the current system's SMPL joint frame
_STEP1_NEGATE_Z = np.diag(np.array([1.0, 1.0, -1.0], dtype=np.float32))
_STEP2_ROTATE_X_CW_90 = np.array([
    [1.0, 0.0, 0.0],
    [0.0, 0.0, 1.0],
    [0.0, -1.0, 0.0],
], dtype=np.float32)
_STEP3_ROTATE_Z_CCW_90 = np.array([
    [0.0, -1.0, 0.0],
    [1.0, 0.0, 0.0],
    [0.0, 0.0, 1.0],
], dtype=np.float32)
_STEP4_NEGATE_YZ = np.diag(np.array([1.0, -1.0, -1.0], dtype=np.float32))

PICO_TO_TARGET_BASIS = (
    _STEP4_NEGATE_YZ @ _STEP3_ROTATE_Z_CCW_90 @ _STEP2_ROTATE_X_CW_90 @ _STEP1_NEGATE_Z
).astype(np.float32)


def convert_pico_position(position: np.ndarray) -> np.ndarray:
    """Apply the fixed Pico left-handed-to-target basis conversion."""
    return PICO_TO_TARGET_BASIS @ np.asarray(position, dtype=np.float32).reshape(3)


def _quat_to_matrix(q: np.ndarray) -> np.ndarray:
    x, y, z, w = np.asarray(q, dtype=np.float64)
    norm = np.sqrt(x * x + y * y + z * z + w * w)
    if norm < 1e-12:
        raise ValueError("zero-length quaternion")
    x, y, z, w = x / norm, y / norm, z / norm, w / norm
    return np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ], dtype=np.float64)


def _matrix_to_quat(matrix: np.ndarray) -> np.ndarray:
    """Convert a proper 3x3 rotation matrix to an xyzw quaternion."""
    m = np.asarray(matrix, dtype=np.float64)
    trace = np.trace(m)
    if trace > 0.0:
        s = 2.0 * np.sqrt(trace + 1.0)
        w = 0.25 * s
        x = (m[2, 1] - m[1, 2]) / s
        y = (m[0, 2] - m[2, 0]) / s
        z = (m[1, 0] - m[0, 1]) / s
    else:
        diagonal = np.diag(m)
        index = int(np.argmax(diagonal))
        if index == 0:
            s = 2.0 * np.sqrt(max(1.0 + m[0, 0] - m[1, 1] - m[2, 2], 1e-12))
            x = 0.25 * s
            y = (m[0, 1] + m[1, 0]) / s
            z = (m[0, 2] + m[2, 0]) / s
            w = (m[2, 1] - m[1, 2]) / s
        elif index == 1:
            s = 2.0 * np.sqrt(max(1.0 + m[1, 1] - m[0, 0] - m[2, 2], 1e-12))
            x = (m[0, 1] + m[1, 0]) / s
            y = 0.25 * s
            z = (m[1, 2] + m[2, 1]) / s
            w = (m[0, 2] - m[2, 0]) / s
        else:
            s = 2.0 * np.sqrt(max(1.0 + m[2, 2] - m[0, 0] - m[1, 1], 1e-12))
            x = (m[0, 2] + m[2, 0]) / s
            y = (m[1, 2] + m[2, 1]) / s
            z = 0.25 * s
            w = (m[1, 0] - m[0, 1]) / s
    quat = np.asarray([x, y, z, w], dtype=np.float32)
    return quat / np.linalg.norm(quat)


@dataclass(frozen=True)
class PicoRadarExtrinsic:
    """Epoch-bound Pico-to-target coordinate conversion.

    ``convert_pico_position`` already produces the final SMPL/world position
    used by this project.  The calibration rotation and translation fields
    are retained for API compatibility, but are intentionally not applied:
    applying them here would transform ``joints_converted`` a second time.
    """

    rotation_xyzw: np.ndarray
    translation_m: np.ndarray
    tracking_space_epoch: int

    def apply_positions(self, frame: PicoSkeletonFrame) -> np.ndarray:
        if frame.tracking_space_epoch != self.tracking_space_epoch:
            raise RuntimeError("Pico tracking space changed; recalibration is required")
        return np.asarray([convert_pico_position(p) for p in frame.positions], dtype=np.float32)

    def _apply_rotations_in_target_basis(self, frame: PicoSkeletonFrame) -> np.ndarray:
        if frame.tracking_space_epoch != self.tracking_space_epoch:
            raise RuntimeError("Pico tracking space changed; recalibration is required")
        return np.asarray([
            _matrix_to_quat(
                PICO_TO_TARGET_BASIS
                @ _quat_to_matrix(q)
                @ PICO_TO_TARGET_BASIS.T
            )
            for q in frame.rotations
        ], dtype=np.float32)

    def apply_local_rotations(self, frame: PicoSkeletonFrame) -> np.ndarray:
        """Convert parent-local Pico rotations to parent-local target rotations.

        The fixed basis conversion is the same matrix conjugation for local
        and global rotations.  The distinction is the hierarchy operation:
        local rotations must not be converted to local rotations a second
        time.  This method therefore only changes the coordinate basis and
        preserves the parent-local semantics of each quaternion.
        """
        return self._apply_rotations_in_target_basis(frame)

    def apply_global_rotations(self, frame: PicoSkeletonFrame) -> np.ndarray:
        """Convert global Pico rotations to global target rotations.

        Kept as a separate API because callers that receive global rotations
        still need to distinguish them from :meth:`apply_local_rotations`.
        Both representations use the same fixed-basis matrix conversion; the
        global-to-local hierarchy conversion belongs to the caller.
        """
        return self._apply_rotations_in_target_basis(frame)

    def apply(self, frame: PicoSkeletonFrame) -> tuple[np.ndarray, np.ndarray]:
        """Apply the Pico stream contract: positions plus global rotations."""
        return self.apply_positions(frame), self.apply_global_rotations(frame)
