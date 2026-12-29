"""Regression tests for S43 recordings, independent of local model assets."""

import gzip
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET

import numpy as np
from scipy.spatial.transform import Rotation

from visualization.backend.playback_manager import PlaybackManager
from visualization.robot.recording_retarget import S53RecordingTrack
from visualization.robot.robot_model import ROBOT_DOF_JOINT_NAMES, RobotLinkTransformExporter


def write_test_model(path):
    """Use the S53 axis order with synthetic dimensions and simple limits."""
    model = ET.Element("robot", name="test_biped")
    ET.SubElement(model, "link", name="base_link")

    def connect(parent, child, xyz, axis=None):
        ET.SubElement(model, "link", name=child)
        joint = ET.SubElement(model, "joint", name=child.replace("_link", "") + "_joint",
                              type="revolute" if axis else "fixed")
        ET.SubElement(joint, "parent", link=parent)
        ET.SubElement(joint, "child", link=child)
        ET.SubElement(joint, "origin", xyz=xyz)
        if axis:
            ET.SubElement(joint, "axis", xyz={"X": "1 0 0", "Y": "0 1 0", "Z": "0 0 1"}[axis])
            ET.SubElement(joint, "limit", lower="-2", upper="2", velocity="4", effort="1")
        return child

    waist = connect("base_link", "waist_yaw_link", "0 0 0.1", "Z")
    connect(waist, "waist_camera", "0.1 0 0")
    for side, sign in (("l", 1), ("r", -1)):
        parent = "base_link"
        legs = [f"0 {sign * 0.1} -0.05", "0 0 0", "0 0 -0.1", "0 0 -0.3", "0 0 -0.4", "0 0 0"]
        for i, (axis, offset) in enumerate(zip("XZYYYX", legs), 1):
            parent = connect(parent, f"leg_{side}{i}_link", offset, axis)
        connect(parent, f"{side}l_foot_toe", "0.15 0 -0.05")
        connect(parent, f"{side}l_foot_heel", "-0.05 0 -0.05")
        parent = waist
        arms = [f"0 {sign * 0.25} 0.3", "0 0 0", "0 0 0", "0 0 -0.3", "0 0 -0.1", "0 0 -0.1", "0 0 0"]
        for i, (axis, offset) in enumerate(zip("YXZYZXY", arms), 1):
            parent = connect(parent, f"zarm_{side}{i}_link", offset, axis)
        connect(parent, f"zarm_{side}7_end_effector", "0 0 -0.15")
    ET.ElementTree(model).write(path, encoding="utf-8")


def rotation(link):
    return Rotation.from_quat(np.roll(link["quaternion_wxyz"], -1))


class RecordingRetargetTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.path = Path(directory.name) / "clip.json.gz"
        model = self.path.with_suffix(".urdf")
        write_test_model(model)
        self.exporter = RobotLinkTransformExporter(model)
        factory = patch("visualization.robot.recording_retarget.RobotLinkTransformExporter",
                        side_effect=lambda: RobotLinkTransformExporter(model))
        factory.start()
        self.addCleanup(factory.stop)

    def frame(self, t, shoulder=-0.3, yaw=0, legacy=True):
        dof = [0.0] * 27
        dof[17:20] = [-0.2, 0.4, -0.1]
        dof[20:] = [shoulder, -0.2, 0.1, -0.6, 0.3, -0.4, 0.2]
        quat = Rotation.from_euler("z", yaw).as_quat().tolist()
        frame = self.exporter.export([1, 2, 0.8] + quat + [0] * 6 + dof)
        frame["time"] = t
        if legacy:
            links = frame["links"]
            del links["waist_yaw_link"]
            for side, start in (("l", 17), ("r", 24)):
                links[f"zarm_{side}1_link"]["parent"] = "base_link"
                wrist = Rotation.from_euler("ZYX", dof[start:start + 3])
                palm = rotation(links[f"zarm_{side}4_link"]) * wrist
                links[f"zarm_{side}7_link"]["quaternion_wxyz"] = np.roll(-palm.as_quat(), 1).tolist()
        return frame

    def test_wrist_orientation_and_stance_survive_heading_changes(self):
        first, last = self.frame(1, yaw=0.2), self.frame(3, yaw=0.4)
        track = S53RecordingTrack([first, last], "Bend-test", [])
        initial_links = track.sample(1)["links"]
        for source in (first, last):
            pose = track.sample(source["time"])
            links = pose["links"]
            self.assertEqual(len(pose["return_chr"]), 40)
            self.assertEqual(links["zarm_r1_link"]["parent"], "waist_yaw_link")
            for side, start in (("l", 17), ("r", 24)):
                palm = f"zarm_{side}7_link"
                target = rotation(source["links"][palm])
                wrist = rotation(links[f"zarm_{side}4_link"]).inv() * target
                np.testing.assert_allclose(pose["return_chr"][13 + start:16 + start],
                                           wrist.as_euler("ZXY"), atol=1e-6)
                self.assertLess((target.inv() * rotation(links[palm])).magnitude(), 1e-6)
            for name, link in links.items():
                if "_foot_" in name:
                    self.assertAlmostEqual(link["position"][2], 0, places=5)
                    np.testing.assert_allclose(link["position"], initial_links[name]["position"], atol=1e-5)
        self.assertAlmostEqual(min(v["position"][2] for k, v in track.sample(2)["links"].items()
                                   if "_foot_" in k), 0, places=6)

    def test_joint_and_speed_limits_with_duplicate_times(self):
        frames = [self.frame(1), self.frame(1, shoulder=-2.5), self.frame(1.01, shoulder=1.5)]
        track = S53RecordingTrack(frames, "Wave-test", [])
        q = np.array([track.sample(t)["return_chr"][13:] for t in (1, 1.005, 1.01)])
        limits = [self.exporter.joint_map[n].limit for n in ROBOT_DOF_JOINT_NAMES]
        self.assertTrue((q >= [v.lower for v in limits]).all())
        self.assertTrue((q <= [v.upper for v in limits]).all())
        self.assertTrue((abs(np.diff(q, axis=0)) <= 0.005 * np.array([v.velocity for v in limits]) + 1e-9).all())
        self.assertEqual(q[0, 20], limits[20].lower)
        self.assertAlmostEqual(q[-1, 20] - q[0, 20], 0.01 * limits[20].velocity)

    def test_only_legacy_and_unmarked_early_wave_are_converted(self):
        prepare = PlaybackManager._prepare_robot_track
        data = {"robot_frames": [self.frame(1)], "human_mesh_frames": []}
        self.assertIsInstance(prepare("Wave-test", data), S53RecordingTrack)
        mark = {"target": "kuavo_s53", "method": "S53RecordingTrack"}
        self.assertIsNone(prepare("Wave-test", dict(data, retargeting=mark)))
        data["robot_frames"] = [self.frame(1, legacy=False)]
        self.assertIsNone(prepare("Wave-native", data))
        early = "Wave-20260912-162432"
        pose = prepare(early, data).sample(1)
        links = pose["links"]
        wrist = rotation(links["zarm_r4_link"]).inv() * rotation(links["zarm_r7_link"])
        np.testing.assert_allclose(wrist.as_euler("ZYX"), [0.3, -0.4, 0.2], atol=1e-6)
        self.assertIsNone(prepare(early, dict(data, robot_frames=[pose], retargeting=mark)))
        self.assertIsNone(prepare(early, {"robot_frames": []}))

    def test_seek_interpolates_legacy_but_uses_saved_frames_after_baking(self):
        manager = PlaybackManager(self.path.parent)
        payload = {
            "recording_id": "Wave-test", "schema_version": 2, "duration_seconds": 4,
            "human_action_frames": [], "human_mesh_frames": [],
            "robot_frames": [self.frame(1), self.frame(3, shoulder=-0.9)],
        }

        def load():
            with gzip.open(self.path, "wt") as stream:
                json.dump(payload, stream)
            manager.load(self.path.name)

        def robot(t):
            manager.seek(t)
            return manager.apply_to_live_snapshot({"debug": {}, "robot": {"model": "S53"}})["robot"]

        load()
        mid = robot(2)
        self.assertAlmostEqual(mid["dof"][20], -0.6, places=6)
        self.assertEqual(mid["model"], "S53")
        self.assertEqual(robot(4)["frame_time"], 3)
        self.assertEqual(robot(0)["frame_time"], 1)
        self.assertEqual(robot(2)["links"], mid["links"])

        payload["recording_id"] = "Wave-20260912-162432"
        track = S53RecordingTrack(payload["robot_frames"], "Wave-test", [])
        payload["robot_frames"] = [track.sample(t) for t in (1, 3)]
        payload["retargeting"] = {"target": "kuavo_s53", "method": "S53RecordingTrack"}
        load()
        self.assertEqual(robot(2)["links"], payload["robot_frames"][0]["links"])
        self.assertEqual(robot(2)["return_chr"], payload["robot_frames"][0]["return_chr"])

    def test_block_lifts_only_the_swing_foot(self):
        frames = []
        for t in np.arange(13, 20.6, 0.2):
            frame = self.frame(t)
            for side, land in (("l", 14.99), ("r", 15.99)):
                if t >= land:
                    frame["links"][f"leg_{side}6_link"]["position"][0] -= 0.15
            frames.append(frame)
        track = S53RecordingTrack(frames, "Block-20260727-160110", [])
        start, left, right, end = [track.sample(t)["links"] for t in (13, 14.6, 15.6, 20)]
        for toe, moving, planted, anchor in (("ll_foot_toe", left, right, end),
                                             ("rl_foot_toe", right, left, start)):
            self.assertGreater(moving[toe]["position"][2], 0.025)
            self.assertAlmostEqual(planted[toe]["position"][2], 0, places=5)
            np.testing.assert_allclose(planted[toe]["position"], anchor[toe]["position"], atol=1e-5)
            self.assertAlmostEqual(start[toe]["position"][0] - end[toe]["position"][0], 0.15, places=5)

    def test_hand_ik_uses_the_last_visible_smpl_right_hand(self):
        for name, shoulder, hand in (("Handshake-test", -0.6, [1.56, 1.86, 1.14]),
                                     ("High-five-test", -1.1, [1.54, 1.71, 1.41])):
            with self.subTest(name=name):
                frame = self.frame(1, shoulder=shoulder)
                palm = "zarm_r7_end_effector"
                frame["links"][palm]["position"] = (np.array(hand) - [0.16, 0, 0]).tolist()
                meshes = [{"time": 0.9, "smpl_joints": [[0, 0, 0]] * 23 + [hand]},
                          {"time": 1.1, "smpl_joints": [[0, 0, 0]] * 24}]
                before = S53RecordingTrack([frame], name, []).sample(1)["links"]
                after = S53RecordingTrack([frame], name, meshes).sample(1)["links"]
                initial = np.linalg.norm(np.array(hand) - before[palm]["position"])
                self.assertLess(np.linalg.norm(np.array(hand) - after[palm]["position"]), 0.6 * initial)
                self.assertEqual(after["zarm_l7_link"], before["zarm_l7_link"])

    def test_polling_does_not_subtract_fk_time_from_playback(self):
        manager = PlaybackManager(self.path.parent)
        with gzip.open(self.path, "wt") as stream:
            json.dump({"schema_version": 2, "human_action_frames": [], "human_mesh_frames": [],
                       "robot_frames": [self.frame(0), self.frame(3)]}, stream)
        manager.load(self.path.name)
        sample = S53RecordingTrack.sample
        with patch("visualization.backend.playback_manager.time.monotonic", return_value=0) as clock:
            def slow_sample(track, t):
                clock.return_value += 0.05
                return sample(track, t)

            with patch.object(S53RecordingTrack, "sample", slow_sample):
                manager.play()
                clock.return_value = 1
                manager.status()
                clock.return_value = 2
                self.assertAlmostEqual(manager.status()["position_seconds"], 2)
                manager.seek(1)
                clock.return_value += 0.25
                self.assertAlmostEqual(manager.pause()["position_seconds"], 1.25)
