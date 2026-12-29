"""Geometry invariants independent of optional network weights."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch

import numpy as np
from scipy.spatial.transform import Rotation
import torch

from pico_tracker import PicoFrameAssembler, PicoSmplAdapter
from visualization.human.pico_mocap_runner import _load_extrinsic
from visualization.inference.adapter import S53Adapter, URDF_PATH
from visualization.inference.fixed_motion import FIXED_MOTION_FILES, FixedMotion, mode_for
from visualization.inference.initial_pose import ACTION_DISTANCES
from visualization.inference.motion_process_z import process_file_Z_global
from visualization.inference.quaternion import qbetween_new, qnormalize, qrot, quaternion_to_matrix

ROOT = Path(__file__).resolve().parents[3]


def observation():
    pose = np.tile([0., 0., 0., 1.], (24, 1))
    pose[0] = Rotation.from_euler("ZX", [0.63, 1.4]).as_quat()
    pose[15] = Rotation.from_euler("x", 0.25).as_quat()
    return dict(pose=pose, shape=np.linspace(-0.5, 0.5, 16), trans=np.array([1.2, -0.7, 0.95]))


def forward_xy(frame):
    forward = Rotation.from_quat(frame["pose"][0]).apply([0., 0., 1.])[:2]
    return forward / np.linalg.norm(forward)


class GeometryTests(unittest.TestCase):
    def test_unity_json_vectors_preserve_xyzw_and_capture_time(self):
        joints = [{"role": i, "position": {"z": 3, "x": i, "y": 2},
                   "rotation": {"w": 1, "z": 0, "y": 1, "x": 0}} for i in reversed(range(24))]
        data = dict(header=dict(frame=5, timestampUtcTicks=99, tracking_space_epoch=2), joints=joints)
        frame = PicoFrameAssembler().add_datagram(json.dumps(data).encode())
        np.testing.assert_allclose(frame.positions[17], [17, 2, 3])
        np.testing.assert_allclose(frame.rotations[0], [0, 2**-0.5, 0, 2**-0.5])
        msg = PicoSmplAdapter().convert(frame, _load_extrinsic(2)).to_human_message()
        self.assertEqual(msg["captured_at"], frame.received_at)
        del joints[0]["rotation"]["w"]
        with self.assertRaises(ValueError):
            PicoFrameAssembler().add_datagram(json.dumps(data).encode())

    def test_antiparallel_zero_and_ordinary_quaternions(self):
        vectors = torch.tensor([[1., 0., 0.], [0., 1., 0.], [1., 2., 3.], [0., 0., 0.]])
        rotations = qbetween_new(vectors, -vectors)
        np.testing.assert_allclose(qrot(rotations, vectors), -vectors, atol=2e-6)
        q = torch.zeros(1, 4)
        np.testing.assert_array_equal(qnormalize(q), [[1, 0, 0, 0]])
        np.testing.assert_array_equal(quaternion_to_matrix(q)[0], np.eye(3))
        # Preserve scalar-first rotation encoding on non-degenerate vectors.
        np.testing.assert_allclose(qbetween_new(vectors[:1], vectors[1:2]),
                                   [[2**-0.5, 0, 0, 2**-0.5]], atol=1e-6)
        with np.errstate(all="raise"):
            features = process_file_Z_global(np.zeros((2, 24, 3)))[0]
        self.assertTrue(np.isfinite(features).all())

    @unittest.skipUnless((ROOT / "smpl/data/vibe_data/SMPL_NEUTRAL.pkl").is_file(), "SMPL assets unavailable")
    def test_world_pelvis_and_initial_robot_match_viewer(self):
        from visualization.human.smpl_mesh import SmplMeshGenerator
        from visualization.inference.model import InteractionModel

        viewer = SmplMeshGenerator()
        model = InteractionModel.__new__(InteractionModel)
        model.smpl, model.device = viewer.smpl_model, "cpu"
        model.body, model.shape = torch.zeros(1, 69), torch.full((1, 10), 0.25)
        model.scale, model.offset = 1., 0.
        model._features = Mock(return_value=torch.zeros(1, 1, 289))
        model.n = 2
        for frame in (observation(), dict(observation(), shape=np.zeros(16))):
            vertices, _, displayed = viewer.generate(**frame)
            model.reset()
            self.assertIsNone(model.predict(frame))
            np.testing.assert_allclose(model.previous[0].numpy(), displayed, atol=1e-5)
            np.testing.assert_allclose(displayed[0], frame["trans"], atol=1e-6)
            model.ground = vertices[:, 2].min()
            rotation = Rotation.from_quat(frame["pose"])
            for action in ("Handshake", "Push", "Hug"):
                model.action = action
                with patch.object(model.smpl, "forward", wraps=model.smpl.forward) as forward:
                    local = model._initialize(frame["trans"], rotation)
                diff = model.origin[:2].numpy() - displayed[0, :2]
                np.testing.assert_allclose(diff, ACTION_DISTANCES[action] * forward_xy(frame), atol=1e-6)
                np.testing.assert_allclose(local[0, 0], 0., atol=1e-6)
                # The robot's SMPL face points back along the placement ray.
                orient = Rotation.from_rotvec(forward.call_args.kwargs["global_orient"][0].numpy())
                np.testing.assert_allclose(orient.apply([0., 0., 1.])[:2], -forward_xy(frame), atol=1e-6)

    def test_smpl_data_directory_outside_repo(self):
        with tempfile.TemporaryDirectory() as directory:
            env = dict(os.environ, PYTHONPATH=os.pathsep.join([str(ROOT), os.environ.get("PYTHONPATH", "")]))
            subprocess.run([sys.executable, "-c",
                            "from smpl import SMPL_MODEL_DIR; from pathlib import Path; "
                            f"assert Path(SMPL_MODEL_DIR) == Path({str(ROOT / 'smpl/data/vibe_data')!r})"],
                           cwd=directory, env=env, check=True)


@unittest.skipUnless(URDF_PATH.is_file(), "S53 assets unavailable")
class RetargetTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.adapter = S53Adapter()

    def assert_pose(self, command, wrist, expected):
        self.assertEqual(len(command), 40)
        dof = np.array(command[13:])
        self.assertTrue(np.all(dof >= self.adapter.limits[0]) and np.all(dof <= self.adapter.limits[1]))
        actual = Rotation.from_euler("ZXY", dof[wrist:wrist + 3])
        np.testing.assert_allclose(actual.as_matrix(), Rotation.from_euler("ZYX", expected).as_matrix(), atol=1e-7)

    def test_wrist_single_and_composed_rotations_on_both_sides(self):
        for angles in ([0.3, 0, 0], [0, -0.4, 0], [0, 0, 0.35], [0.3, 0.2, -0.35]):
            for start in (17, 24):
                gmr = np.zeros(28)
                gmr[start-1:start+2] = angles
                command = self.adapter.convert_gmr(np.zeros(3), Rotation.identity(), gmr)
                self.assert_pose(command, start, angles)
                # The 24-joint IK head does not predict right wrist 7.
                pose = np.zeros((2, 24, 3))
                count = 3 if start == 17 else 2
                pose[:, start-2:start-2+count] = np.eye(3)[[2, 1, 0]][:count] * np.array(angles[:count])[:, None]
                command = self.adapter.convert((np.zeros((2, 3)), pose), 0.5)
                self.assert_pose(command, start, list(angles[:count]) + [0.] * (3 - count))

    def test_fixed_clips_alignment_grounding_completion_and_missing_fallback(self):
        frame = observation()
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            self.assertEqual(mode_for(root, "Handshake"), "model")
            for action, relative in FIXED_MOTION_FILES.items():
                self.assertEqual(mode_for(root, action), "model_fallback")
                path = root / relative
                path.parent.mkdir(parents=True)
                dof = np.zeros((2, 28))
                dof[:, 23:26] = [0.3, -0.2, 0.25]
                dof[:, 3] = 4.0
                rot = Rotation.from_euler("ZY", [[0.3, 0.2], [0.65, -0.1]])
                np.savez(path, fps=30, root_pos=[[2, -1, 1], [2.1, -1, 1]], root_rot=rot.as_quat(), dof_pos=dof)
                self.assertEqual(mode_for(root, action), "fixed")
                player = FixedMotion(root, action)
                self.assertIsNone(player.step(frame, 1., self.adapter))
                self.assertIsNone(player.step(frame, 2.99, self.adapter))
                first = player.step(frame, 3., self.adapter)
                self.assert_pose(first, 24, dof[0, 23:26])
                self.assertAlmostEqual(first[13 + 3], self.adapter.limits[1, 3])
                np.testing.assert_allclose(first[:2] - frame["trans"][:2],
                                           forward_xy(frame) * ACTION_DISTANCES[action], atol=1e-6)
                orientation = Rotation.from_quat(first[3:7])
                np.testing.assert_allclose(orientation.apply([1, 0, 0]), [*-forward_xy(frame), 0], atol=1e-6)
                second = player.step(frame, 3.1, self.adapter)
                self.assertTrue(player.completed)
                self.assertIsNone(player.step(frame, 3.2, self.adapter))
                self.assertAlmostEqual(np.linalg.norm(np.subtract(first[:2], second[:2])), 0.1)
                self.assertAlmostEqual((orientation.inv() * Rotation.from_quat(second[3:7])).magnitude(), 0.35)
                links = self.adapter.fk.export(first)["links"]
                heights = []
                for name, vertices in self.adapter.feet.items():
                    link = links[name]
                    w, x, y, z = link["quaternion_wxyz"]
                    heights.append(Rotation.from_quat([x, y, z, w]).apply(vertices)[:, 2].min() + link["position"][2])
                self.assertAlmostEqual(min(heights), 0., places=6)
