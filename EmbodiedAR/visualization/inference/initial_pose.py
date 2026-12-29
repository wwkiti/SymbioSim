"""Shared initial-placement rules for human--robot interactions."""

from __future__ import annotations


ACTION_DISTANCES = {
    "Handshake": 1.3043497,
    "Push": 1.1449254,
    "Be pushed": 1.1449254,
    "Hug": 1.1368213,
    "Wave": 1.8103371,
    "Bend": 1.3920647,
    "Link arms": 0.83593994,
    "High-five": 1.5170151,
    "Touch head": 0.9983666,
    "Be touched on the head": 0.9983666,
    "Block": 1.5731205,
    "Be blocked": 1.5731205,
    "Pull": 1.0311357,
    "Be pulled": 1.0311357,
}


def compute_initial_robot_transform(human_root_position, human_forward, action):
    """Return the target root position and orientation for an interaction.

    ``human_forward`` is the horizontal world-space direction of the person.
    The robot is placed at the action-specific distance in that direction and
    oriented back toward the person.  The returned rotation is an axis-angle
    vector because that is the format used by the existing SMPL initializer.
    """
    import numpy as np
    from scipy.spatial.transform import Rotation as R

    try:
        distance = ACTION_DISTANCES[action]
    except KeyError as exc:
        raise ValueError(f"Unsupported interaction action: {action}") from exc

    root = np.asarray(human_root_position, dtype=np.float64).reshape(3)
    forward = np.asarray(human_forward, dtype=np.float64).reshape(3).copy()
    forward[2] = 0.0
    norm = np.linalg.norm(forward)
    if norm < 1e-6:
        raise ValueError("Human forward direction must have a horizontal component.")
    forward /= norm

    target_position = root + forward * distance
    target_direction = -forward
    target_rotation = R.align_vectors(
        [target_direction, np.array([0.0, 0.0, 1.0])],
        [np.array([0.0, 0.0, 1.0]), np.array([0.0, 1.0, 0.0])],
    )[0].as_rotvec()
    return target_position.astype(np.float32), target_rotation.astype(np.float32)
