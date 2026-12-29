"""Streaming VitaHome affordance inference, without the training/Isaac runtime."""
import pickle
from pathlib import Path

import numpy as np
import torch
from scipy.spatial.transform import Rotation
from torch.nn import functional as F

from smpl import SMPL, SMPL_MODEL_DIR
from .initial_pose import ACTION_DISTANCES, compute_initial_robot_transform
from .motion_process_z import process_file_Z_global, recover_from_ric_z_global


def _load_part(module, state, prefix, device):
    weights = {k[len(prefix):]: v for k, v in state.items() if k.startswith(prefix)}
    module.load_state_dict(weights)
    return module.eval().to(device)


def _read(path):
    with path.open("rb") as stream:
        return pickle.load(stream)


class InteractionModel:
    @torch.no_grad()
    def __init__(self, root, action, device):
        import joblib
        from yacs.config import CfgNode
        from .afford_encoder import PointNetGlobal
        from .afford_unet import MultiUNet as AffordanceNet
        from .transformer import IK_onlyKP
        from .unet import MultiUNet

        self.device = torch.device(device)
        self.action = action
        root = Path(root)
        traj = root / "traj_share_v2"
        clip = traj / "sast_before427/model"
        checkpoint = torch.load(root / "last(4).ckpt", map_location="cpu", weights_only=False)
        cfg = CfgNode(checkpoint["hyper_parameters"])
        state = checkpoint["state_dict"]
        self.n = cfg.data.frames_in
        self.net = _load_part(MultiUNet(cfg), state, "model.", device)
        self.afford = _load_part(AffordanceNet(cfg), state, "human_affordnet.model.", device)
        self.point = _load_part(PointNetGlobal(), state, "PointNetGlobal.", device)
        tokenizer = _read(clip / "TOKENIZER_pretrained_weight.pkl")
        encoder = _load_part(_read(clip / "CLIP_pretrained_weight.pkl"), state, "text_encoder.", device)
        tokens = tokenizer(list(ACTION_DISTANCES), max_length=tokenizer.model_max_length, padding="max_length",
                           truncation=True, return_tensors="pt")
        embeddings = encoder(tokens.input_ids.to(device), return_dict=False)[0]
        self.texts = dict(zip(ACTION_DISTANCES, embeddings.split(1)))
        self.text = self.texts[action]
        del checkpoint, state, encoder
        weights = torch.load(traj / "ckpt/ik/best_228_model.t7", map_location="cpu", weights_only=False)
        self.ik = _load_part(IK_onlyKP(), weights, "module.model5.", device)
        stats = _read(traj / "data/s42/mean_std.pkl")
        self.mean = torch.as_tensor(stats["mean"], device=device, dtype=torch.float32)
        self.std = torch.as_tensor(stats["std"], device=device, dtype=torch.float32)
        self.std[self.std == 0] = 1
        self.smpl = SMPL(SMPL_MODEL_DIR, create_transl=False).eval()
        self.shape, self.scale = joblib.load(root / "data/s42/shape_optimized_v2.pkl")
        with np.load(root / "data/pose_set/G003T002A013R016.npz") as pose:
            self.body = torch.tensor(pose["pose"][:, 3:], dtype=torch.float32)
            self.offset = float(pose["height_diff"])
        self.indices = np.minimum(np.arange(1, 1025) * 6890 // 1024, 6889)
        self.reset()

    def set_action(self, action):
        self.text = self.texts[action]
        self.action = action
        self.reset()

    def warmup(self):
        pose = np.tile([0., 0., 0., 1.], (24, 1))
        pose[0] = Rotation.from_euler("x", np.pi / 2).as_quat()
        frame = {"pose": pose, "shape": np.zeros(10), "trans": [0., 0., 1.]}
        try:
            self.predict(frame)
            result = self.predict(frame)
            if self.device.type == "cuda":
                torch.cuda.synchronize(self.device)
            return result
        finally:
            self.reset()

    def reset(self):
        self.previous = self.ground = None

    def _features(self, joints):
        # Squared displacement (m²) per 10 Hz sample, not a joint count.
        features = process_file_Z_global((joints - self.origin).numpy(), feet_thre=0.002)[0]
        return (torch.as_tensor(features, device=self.device, dtype=torch.float32)[None] - self.mean) / self.std

    def _history(self, features):
        padding = features.repeat(1, self.n - 1, 1)
        padding[..., :3] = 0
        padding[..., 6 + 23 * 9:] = 0
        return torch.cat((padding, features), dim=1)

    def _world_mesh(self, trans, shape, body, orient):
        # Without transl, SMPL joint 0 is the shaped rest pelvis. Both
        # Pico and SmplMeshGenerator use trans as its world position.
        mesh = self.smpl(betas=shape, body_pose=body, global_orient=orient)
        offset = torch.from_numpy(trans).reshape(1, 1, 3) - mesh.joints[:, :1]
        return mesh.joints + offset, mesh.vertices + offset

    def _initialize(self, trans, rotation):
        pos, orient = compute_initial_robot_transform(trans, rotation.as_matrix()[0, :, 2], self.action)
        joints, vertices = self._world_mesh(pos, self.shape.float(), self.body, torch.from_numpy(orient[None]))
        root = joints[:, :1]
        joints = (joints - root) * self.scale + root
        # Keep observations in world space. Only the robot-relative features
        # use the calibrated floor and the checkpoint's robot height offset.
        joints[..., 2] += self.ground - vertices[..., 2].min() - self.offset
        self.origin = joints[0, 0].clone()
        self.primary = self._history(self._features(joints.repeat(2, 1, 1)))
        return (joints - self.origin).to(self.device)

    @torch.no_grad()
    def predict(self, frame):
        if not all(np.isfinite(frame[k]).all() for k in ("pose", "trans", "shape")):
            raise ValueError("Non-finite SMPL input")
        rotation = Rotation.from_quat(np.asarray(frame["pose"]).reshape(-1, 4)[:24])
        pose = torch.tensor(rotation.as_rotvec().reshape(1, 72), dtype=torch.float32)
        trans = np.asarray(frame["trans"], dtype=np.float32).reshape(3)
        shape = torch.as_tensor(frame["shape"], dtype=torch.float32).reshape(1, -1)[:, :10]
        joints, vertices = self._world_mesh(trans, shape, pose[:, 3:], pose[:, :3])
        if self.previous is None:
            self.previous = joints
            return None
        first = self.ground is None
        if first:
            self.ground = vertices[..., 2].min()
            robot = self._initialize(trans, rotation)
        human = self._features(torch.cat((self.previous, joints)))
        self.previous = joints
        vertices = (vertices[:, self.indices] - self.origin).to(self.device)
        if first:
            self.human = self._history(human)
            self.surface = vertices.flatten(1)[None].repeat(1, self.n, 1)
            self.distances = torch.cdist(vertices, robot[:, -2:])[:, None].repeat(1, self.n, 1, 1)
        self.human = torch.cat((self.human[:, 1:], human), 1)
        self.surface = torch.cat((self.surface[:, 1:], vertices.flatten(1)[None]), 1)

        def extend(sequence):
            return F.pad(sequence, (0, 0, 0, self.n), "replicate")

        inputs = (extend(self.primary), extend(self.human)[:, None],
                  self.mean.new_ones((1, 1)), self.text, None)
        contact = self.afford(*inputs, extend(self.surface)[:, None])
        contact = contact.reshape(1, 2 * self.n, 1024, 5)[:, self.n:, :, :2]
        encoded = self.point(torch.cat((self.distances, contact), 1))
        future = self.net(*inputs, encoded)[:, self.n:self.n + 2]
        result = recover_from_ric_z_global(future * self.std + self.mean, 24)[0]
        self.primary = torch.cat((self.primary[:, 1:], future[:, :1]), 1)
        distances = torch.cdist(vertices, result[:1, -2:])
        self.distances = torch.cat((self.distances[:, 1:], distances[:, None]), 1)

        vectors = self.ik((result - result[:, :1]).reshape(2, 1, 72)).reshape(-1, 6)
        x = F.normalize(vectors[:, :3], dim=-1)
        y = vectors[:, 3:]
        y = F.normalize(y - (x * y).sum(-1, keepdim=True) * x, dim=-1)
        matrices = torch.stack((x, y, torch.cross(x, y, dim=-1)), dim=-2)
        matrices = matrices.cpu().numpy()
        roots = result[:, 0].cpu().numpy() + self.origin.numpy()
        if not np.isfinite(matrices).all() or not np.isfinite(roots).all():
            raise ValueError("Non-finite model output")
        angles = Rotation.from_matrix(matrices).as_rotvec().reshape(2, 24, 3)
        return roots, angles
