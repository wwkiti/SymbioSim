# Copyright (c) 2018-present, Facebook, Inc.
# All rights reserved.
#
# This source code is licensed under the license found in the
# LICENSE file in the root directory of this source tree.
#

import torch
import numpy as np


def qinv(q):
    assert q.shape[-1] == 4, 'q must be a tensor of shape (*, 4)'
    mask = torch.ones_like(q)
    mask[..., 1:] = -mask[..., 1:]
    return q * mask


def qinv_np(q):
    assert q.shape[-1] == 4, 'q must be a tensor of shape (*, 4)'
    return qinv(torch.from_numpy(q).float()).numpy()


def qnormalize(q):
    assert q.shape[-1] == 4, 'q must be a tensor of shape (*, 4)'
    norm = torch.norm(q, dim=-1, keepdim=True)
    identity = q.new_tensor([1., 0., 0., 0.])
    return torch.where(norm > 0, q / norm.clamp_min(torch.finfo(q.dtype).tiny), identity)


def qmul(q, r):
    """
    Multiply quaternion(s) q with quaternion(s) r.
    Expects two equally-sized tensors of shape (*, 4), where * denotes any number of dimensions.
    Returns q*r as a tensor of shape (*, 4).
    """
    assert q.shape[-1] == 4
    assert r.shape[-1] == 4

    original_shape = q.shape

    terms = torch.bmm(r.view(-1, 4, 1), q.view(-1, 1, 4))

    w = terms[:, 0, 0] - terms[:, 1, 1] - terms[:, 2, 2] - terms[:, 3, 3]
    x = terms[:, 0, 1] + terms[:, 1, 0] - terms[:, 2, 3] + terms[:, 3, 2]
    y = terms[:, 0, 2] + terms[:, 1, 3] + terms[:, 2, 0] - terms[:, 3, 1]
    z = terms[:, 0, 3] - terms[:, 1, 2] + terms[:, 2, 1] + terms[:, 3, 0]
    return qnormalize(torch.stack((w, x, y, z), dim=1).view(original_shape))


def qrot(q, v):
    """
    Rotate vector(s) v about the rotation described by quaternion(s) q.
    Expects a tensor of shape (*, 4) for q and a tensor of shape (*, 3) for v,
    where * denotes any number of dimensions.
    Returns a tensor of shape (*, 3).
    """
    assert q.shape[-1] == 4
    assert v.shape[-1] == 3
    assert q.shape[:-1] == v.shape[:-1]

    original_shape = list(v.shape)
    q = q.contiguous().view(-1, 4)
    v = v.contiguous().view(-1, 3)

    qvec = q[:, 1:]
    uv = torch.cross(qvec, v, dim=1)
    uuv = torch.cross(qvec, uv, dim=1)
    return (v + 2 * (q[:, :1] * uv + uuv)).view(original_shape)


def qmul_np(q, r):
    q = torch.from_numpy(q).contiguous().float()
    r = torch.from_numpy(r).contiguous().float()
    return qmul(q, r).numpy()


def qrot_np(q, v):
    q = torch.from_numpy(q).contiguous().float()
    v = torch.from_numpy(v).contiguous().float()
    return qrot(q, v).numpy()


def quaternion_to_matrix(quaternions):
    """
    Convert rotations given as quaternions to rotation matrices.
    Args:
        quaternions: quaternions with real part first,
            as tensor of shape (..., 4).
    Returns:
        Rotation matrices as tensor of shape (..., 3, 3).
    """

    r, i, j, k = torch.unbind(quaternions, -1)
    norm_sq = (quaternions * quaternions).sum(-1)
    two_s = 2.0 / torch.where(norm_sq > 0, norm_sq, torch.ones_like(norm_sq))

    o = torch.stack(
        (
            1 - two_s * (j * j + k * k),
            two_s * (i * j - k * r),
            two_s * (i * k + j * r),
            two_s * (i * j + k * r),
            1 - two_s * (i * i + k * k),
            two_s * (j * k - i * r),
            two_s * (i * k - j * r),
            two_s * (j * k + i * r),
            1 - two_s * (i * i + j * j),
        ),
        -1,
    )
    return o.reshape(quaternions.shape[:-1] + (3, 3))


def quaternion_to_matrix_np(quaternions):
    q = torch.from_numpy(quaternions).contiguous().float()
    return quaternion_to_matrix(q).numpy()


def quaternion_to_cont6d_np(quaternions):
    rotation_mat = quaternion_to_matrix_np(quaternions)
    cont_6d = np.concatenate([rotation_mat[..., 0], rotation_mat[..., 1]], axis=-1)
    return cont_6d


def qbetween_new(v0, v1, eps=1e-8):
    '''
    Correct quaternion from v0 to v1 (unit quaternion)
    '''
    v0 = v0 / (torch.norm(v0, dim=-1, keepdim=True)).clamp(min=eps)
    v1 = v1 / (torch.norm(v1, dim=-1, keepdim=True)).clamp(min=eps)

    cos_theta = torch.sum(v0 * v1, dim=-1, keepdim=True)
    axis = torch.cross(v0, v1, dim=-1)
    axis_norm = torch.norm(axis, dim=-1, keepdim=True)

    mask = (axis_norm < eps) & (cos_theta < 0)
    if torch.any(mask):
        # At pi any axis perpendicular to v0 works. Choose the least
        # parallel basis vector so the cross product cannot vanish.
        basis = torch.zeros_like(v0).scatter_(-1, v0.abs().argmin(-1, keepdim=True), 1.)
        axis = torch.where(mask, torch.cross(v0, basis, dim=-1), axis)
        cos_theta = torch.where(mask, -torch.ones_like(cos_theta), cos_theta)
        axis_norm = torch.norm(axis, dim=-1, keepdim=True)

    axis = axis / (axis_norm + eps)
    theta_half = 0.5 * torch.acos(torch.clamp(cos_theta, -1.0, 1.0))
    w = torch.cos(theta_half)
    xyz = torch.sin(theta_half) * axis
    return qnormalize(torch.cat([w,xyz], dim=-1))


def qbetween_np(v0, v1):
    '''
    find the quaternion used to rotate v0 to v1
    '''
    assert v0.shape[-1] == 3, 'v0 must be of the shape (*, 3)'
    assert v1.shape[-1] == 3, 'v1 must be of the shape (*, 3)'

    v0 = torch.from_numpy(v0).float()
    v1 = torch.from_numpy(v1).float()
    return qbetween_new(v0, v1).numpy()
