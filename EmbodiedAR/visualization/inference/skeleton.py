import numpy as np
from scipy import ndimage as filters
from .quaternion import qbetween_np, qinv_np, qmul_np


def _unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-8)


class Skeleton:
    def __init__(self, offset, kinematic_tree):
        self._raw_offset_np = offset
        self._kinematic_tree = kinematic_tree

    def inverse_kinematics_np(self, joints, face_joint_idx, smooth_forward=False):
        assert len(face_joint_idx) == 4
        l_hip, r_hip, sdr_r, sdr_l = face_joint_idx
        across1 = joints[:, r_hip] - joints[:, l_hip]
        across2 = joints[:, sdr_r] - joints[:, sdr_l]
        across = across1 + across2
        across = _unit(across)

        forward = np.cross(np.array([[0, 0, 1]]), across, axis=-1)
        if smooth_forward:
            forward = filters.gaussian_filter1d(forward, 20, axis=0, mode='nearest')
        forward = _unit(forward)

        target = forward[:1].repeat(len(forward), axis=0)
        root_quat = qbetween_np(forward, target)

        quat_params = np.zeros(joints.shape[:-1] + (4,))
        root_quat[...,3]=0.0
        quat_params[:, 0] = root_quat
        for chain in self._kinematic_tree:
            R = root_quat
            for j in range(len(chain) - 1):
                u = self._raw_offset_np[chain[j+1]][np.newaxis,...].repeat(len(joints), axis=0)
                v = joints[:, chain[j+1]] - joints[:, chain[j]]
                v = _unit(v)
                rot_u_v = qbetween_np(u, v)

                R_loc = qmul_np(qinv_np(R), rot_u_v)

                quat_params[:,chain[j + 1], :] = R_loc
                R = qmul_np(R, R_loc)

        return quat_params
