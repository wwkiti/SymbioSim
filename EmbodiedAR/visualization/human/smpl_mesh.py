import numpy as np
import torch
from scipy.spatial.transform import Rotation as SciRot

from smpl.smpl import SMPL, SMPL_MODEL_DIR


SMPL_PARENTS = np.array([
    -1, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8,
    9, 9, 9, 12, 13, 14, 16, 17, 18, 19, 20, 21,
], dtype=np.int32)


def build_smpl_helper():
    smpl_model = SMPL(SMPL_MODEL_DIR, batch_size=1, create_transl=False)
    j_regressor = smpl_model.J_regressor.detach().cpu().numpy()
    weights = smpl_model.lbs_weights.detach().cpu().numpy()
    v_template = smpl_model.v_template.detach().cpu().numpy()
    shapedirs = smpl_model.shapedirs.detach().cpu().numpy()
    faces = smpl_model.faces
    return smpl_model, j_regressor, weights, v_template, shapedirs, faces


def get_tpose(v_template, shapedirs, j_regressor, betas):
    betas = np.asarray(betas, dtype=np.float64)
    v_tpose = v_template + np.einsum("vxb,b->vx", shapedirs, betas)
    j_tpose = np.einsum("jv,vx->jx", j_regressor, v_tpose)
    return v_tpose, j_tpose




class SmplMeshGenerator:
    def __init__(self):
        self.smpl_model, self.j_regressor, self.smpl_weights, self.v_template, self.shapedirs, self.smpl_faces = (
            build_smpl_helper()
        )
        self.smpl_model.eval()

    def generate(self, pose, shape=None, trans=None):
        pose = np.asarray(pose, dtype=np.float64)
        if pose.ndim == 3:
            pose = pose[0]
        pose = pose[:24]
        if pose.shape != (24, 4):
            raise ValueError(f"Expected pose shape (24, 4), got {pose.shape}")

        if shape is None:
            betas = np.zeros(10, dtype=np.float64)
        else:
            shape = np.asarray(shape, dtype=np.float64)
            if shape.ndim >= 2:
                shape = shape[0]
            betas = shape[:10]

        if trans is None:
            trans_offset = np.zeros(3, dtype=np.float64)
        else:
            trans = np.asarray(trans, dtype=np.float64)
            if trans.ndim >= 2:
                trans = trans[0]
            trans_offset = trans.reshape(3)

        # Do not reimplement SMPL LBS here.  The old implementation omitted
        # pose blend shapes, which produced visibly twisted skin around bent
        # joints even when its FK skeleton was correct.  The official model
        # applies shapedirs, posedirs, FK and LBS as one consistent operation.
        _, rest_joints = get_tpose(self.v_template, self.shapedirs, self.j_regressor, betas)
        model_trans = trans_offset - rest_joints[0]
        pose_aa = SciRot.from_quat(pose).as_rotvec().astype(np.float32)
        model_device = self.smpl_model.v_template.device
        with torch.no_grad():
            output = self.smpl_model(
                betas=torch.as_tensor(betas[None], dtype=torch.float32, device=model_device),
                global_orient=torch.as_tensor(pose_aa[:1], dtype=torch.float32, device=model_device),
                body_pose=torch.as_tensor(pose_aa[1:].reshape(1, -1), dtype=torch.float32, device=model_device),
                transl=torch.as_tensor(model_trans[None], dtype=torch.float32, device=model_device),
            )
        vertices = output.vertices[0].detach().cpu().numpy()
        smpl_joints = output.joints[0, :24].detach().cpu().numpy()
        return (
            vertices.astype(np.float32),
            self.smpl_faces.astype(np.int32),
            smpl_joints.astype(np.float32),
        )
