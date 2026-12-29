import numpy as np
import torch
from .skeleton import Skeleton
from .skeleton_data import t2m_raw_offsets_24_z, t2m_kinematic_chain_24
from .quaternion import qrot, qinv, qrot_np, qmul_np, qinv_np, quaternion_to_cont6d_np


def process_file_Z_global(positions, feet_thre=0.002):
    fid_r, fid_l = [8, 11], [7, 10]
    face_joint_indx = [2, 1, 17, 16]
    global_positions = positions.copy()

    def foot_detect(positions, thres):
        velfactor = np.array([thres, thres])

        feet_l_x = (positions[1:, fid_l, 0] - positions[:-1, fid_l, 0]) ** 2
        feet_l_y = (positions[1:, fid_l, 1] - positions[:-1, fid_l, 1]) ** 2
        feet_l_z = (positions[1:, fid_l, 2] - positions[:-1, fid_l, 2]) ** 2
        feet_l = ((feet_l_x + feet_l_y + feet_l_z) < velfactor).astype(np.float64)

        feet_r_x = (positions[1:, fid_r, 0] - positions[:-1, fid_r, 0]) ** 2
        feet_r_y = (positions[1:, fid_r, 1] - positions[:-1, fid_r, 1]) ** 2
        feet_r_z = (positions[1:, fid_r, 2] - positions[:-1, fid_r, 2]) ** 2
        feet_r = (((feet_r_x + feet_r_y + feet_r_z) < velfactor)).astype(np.float64)
        return feet_l, feet_r
    feet_l, feet_r = foot_detect(positions, feet_thre)

    r_rot = None

    def get_rifke(positions):
        positions[:,1:, :] -= positions[:, 0:1, :]
        positions = qrot_np(np.repeat(r_rot[:, None], positions.shape[1], axis=1), positions)
        return positions

    def get_cont6d_params(positions):
        skel = Skeleton(t2m_raw_offsets_24_z, t2m_kinematic_chain_24)
        quat_params = skel.inverse_kinematics_np(positions, face_joint_indx, smooth_forward=True)

        cont_6d_params = quaternion_to_cont6d_np(quat_params)
        r_rot = quat_params[:, 0].copy()
        velocity = (positions[1:, 0] - positions[:-1, 0]).copy()
        velocity = qrot_np(r_rot[1:], velocity)
        r_velocity = qmul_np(r_rot[1:], qinv_np(r_rot[:-1]))
        return cont_6d_params, r_velocity, velocity, r_rot

    cont_6d_params, r_velocity, velocity, r_rot = get_cont6d_params(positions)
    positions = get_rifke(positions)

    root_position = positions[:, 0]

    r_velocity = np.arcsin(np.clip(r_velocity[:, 3:], -1, 1))

    l_velocity = velocity[:, [0, 1]]
    root_data = np.concatenate([r_velocity, l_velocity, root_position[:-1]], axis=-1)

    rot_data = cont_6d_params[:, 1:].reshape(len(cont_6d_params), -1)

    ric_data = positions[:, 1:].reshape(len(positions), -1)

    local_vel = qrot_np(np.repeat(r_rot[:-1, None], global_positions.shape[1], axis=1),
                        global_positions[1:] - global_positions[:-1])
    local_vel = local_vel.reshape(len(local_vel), -1)
    data = root_data
    data = np.concatenate([data, ric_data[:-1]], axis=-1)
    data = np.concatenate([data, rot_data[:-1]], axis=-1)
    data = np.concatenate([data, local_vel], axis=-1)
    data = np.concatenate([data, feet_l, feet_r], axis=-1)

    return data, global_positions, positions, l_velocity


def recover_root_rot_pos_global(data):
    rot_vel = data[..., 0]
    r_rot_ang = torch.zeros_like(rot_vel).to(data.device)
    r_rot_ang[..., 1:] = rot_vel[..., :-1]
    r_rot_ang = torch.cumsum(r_rot_ang, dim=-1)

    r_rot_quat = torch.zeros(data.shape[:-1] + (4,)).to(data.device)
    r_rot_quat[..., 0] = torch.cos(r_rot_ang)
    r_rot_quat[..., 1] = torch.sin(r_rot_ang)

    r_pos = torch.zeros(data.shape[:-1] + (3,)).to(data.device)
    r_pos[...,0,[0,1]] = data[...,0,[3,4]]
    r_pos[..., 1:, [0, 1]] = data[..., :-1, 1:3]
    r_pos = qrot(qinv(r_rot_quat), r_pos)

    r_pos = torch.cumsum(r_pos, dim=-2)

    r_pos[..., 2] = data[..., 5]
    return r_rot_quat, r_pos


def recover_from_ric_z_global(data, joints_num):
    r_rot_quat, r_pos = recover_root_rot_pos_global(data)
    positions = data[..., 6:(joints_num - 1) * 3 + 6]
    positions = positions.view(positions.shape[:-1] + (-1, 3))

    positions = qrot(qinv(r_rot_quat[..., None, :]).expand(positions.shape[:-1] + (4,)), positions)

    positions += r_pos[...,None,:]

    positions = torch.cat([r_pos.unsqueeze(-2), positions], dim=-2)

    return positions
