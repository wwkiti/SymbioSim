import numpy as np
from scipy.spatial.transform import Rotation

from pico_tracker.coordinate_transform import (
    PICO_TO_TARGET_BASIS,
    PicoRadarExtrinsic,
    convert_pico_position,
)
from pico_tracker.skeleton_frame import PicoSkeletonFrame
from pico_tracker.smpl_adapter import (
    PicoSmplAdapter,
    global_to_local_quaternions,
    local_to_global_quaternions,
)
from pico_tracker.smpl_bind_correction import (
    SMPL_BIND_CORRECTION_MATRICES,
    apply_smpl_bind_correction,
)


def _same_rotations(actual_quat, expected_quat, atol=2e-6):
    actual = Rotation.from_quat(actual_quat).as_matrix()
    expected = Rotation.from_quat(expected_quat).as_matrix()
    np.testing.assert_allclose(actual, expected, atol=atol)


def _frame(global_quat):
    joints = []
    for role in range(24):
        joints.append({
            "role": role,
            "action": 0,
            "position": [0.1 * role, -0.03 * role, 1.0 + 0.02 * role],
            "rotation": global_quat[role],
        })
    return PicoSkeletonFrame.from_joints(7, 123456, 3, joints)


def test_improper_basis_rotation_conjugation_matches_position_conversion():
    source_rotation = Rotation.from_rotvec([0.31, -0.22, 0.17]).as_matrix()
    source_vector = np.asarray([0.4, -1.2, 0.7])
    target_rotation = PICO_TO_TARGET_BASIS @ source_rotation @ PICO_TO_TARGET_BASIS.T

    converted_after_rotation = convert_pico_position(source_rotation @ source_vector)
    rotated_after_conversion = target_rotation @ convert_pico_position(source_vector)
    np.testing.assert_allclose(converted_after_rotation, rotated_after_conversion, atol=2e-6)
    np.testing.assert_allclose(np.linalg.det(target_rotation), 1.0, atol=2e-6)


def test_global_local_hierarchy_conversion_round_trip():
    global_quat = Rotation.from_rotvec(
        np.arange(72, dtype=np.float64).reshape(24, 3) * 0.003
    ).as_quat().astype(np.float32)
    local_quat = global_to_local_quaternions(global_quat)
    reconstructed_global = local_to_global_quaternions(local_quat)
    _same_rotations(reconstructed_global, global_quat)


def test_bind_corrections_are_proper_rotation_matrices():
    identity = np.eye(3, dtype=np.float32)
    np.testing.assert_allclose(
        SMPL_BIND_CORRECTION_MATRICES.transpose(0, 2, 1) @ SMPL_BIND_CORRECTION_MATRICES,
        np.repeat(identity[None, ...], 24, axis=0),
        atol=2e-6,
    )
    np.testing.assert_allclose(
        np.linalg.det(SMPL_BIND_CORRECTION_MATRICES),
        np.ones(24, dtype=np.float32),
        atol=2e-6,
    )


def test_adapter_treats_pico_orientations_as_globals_then_builds_smpl_locals():
    source_global = Rotation.from_rotvec(
        np.arange(72, dtype=np.float64).reshape(24, 3) * 0.004
    ).as_quat().astype(np.float32)
    frame = _frame(source_global)
    extrinsic = PicoRadarExtrinsic(
        rotation_xyzw=np.asarray([0.0, 0.0, 0.0, 1.0], dtype=np.float32),
        translation_m=np.zeros(3, dtype=np.float32),
        tracking_space_epoch=3,
    )

    converted = PicoSmplAdapter().convert(frame, extrinsic)

    expected_global_matrices = np.stack([
        PICO_TO_TARGET_BASIS @ matrix @ PICO_TO_TARGET_BASIS.T
        for matrix in Rotation.from_quat(source_global).as_matrix()
    ])
    expected_corrected = apply_smpl_bind_correction(Rotation.from_matrix(expected_global_matrices).as_quat())
    _same_rotations(converted.global_quat_world, expected_corrected)
    _same_rotations(local_to_global_quaternions(converted.pose_smpl_24), converted.global_quat_world)
    np.testing.assert_allclose(converted.trans, converted.joints_world[0], atol=1e-7)
