"""Native S53 action validation, timing, live state, and HTTP boundary checks.

Run with: python -m unittest visualization.backend.test.test_robot_motion_playback
"""

import copy
import gzip
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from visualization.backend.playback_manager import PlaybackManager
from visualization.backend.recording_manager import RecordingManager
from visualization.backend.robot_motion_manager import RobotMotionManager
from visualization.backend.web_viewer_server import ViewerState, make_handler
from visualization.backend.test.synthetic_robot import use_synthetic_robot


def motion_frames():
    first = {
        "frame_index": 150,
        "root_pos": [1.0, 2.0, 0.9],
        "root_quat_xyzw": [0.0, 0.0, 0.0, 2.0],
        "joint_pos": [0.0] * 27,
    }
    second = copy.deepcopy(first)
    second["frame_index"] = 180
    second["joint_pos"][12] = 0.5  # Native S53 waist joint, absent in legacy data.
    return [first, second]


class RobotMotionPlaybackTests(unittest.TestCase):
    def setUp(self):
        use_synthetic_robot(self)
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / "motion.json"
        self.manager = RobotMotionManager()

    def write_motion(self, frames):
        self.path.write_text(json.dumps(frames), encoding="utf-8")

    def test_native_waist_motion_preserves_human_and_publishes_live_commands(self):
        self.write_motion(motion_frames())
        status = self.manager.load(self.path)
        self.assertEqual(status["robot_frame_count"], 2)
        self.assertEqual(status["duration_seconds"], 1.0)
        recorder = Mock()
        state = ViewerState(recording_manager=recorder)
        state.update_human({"trans": [3, 4, 5], "vertices": [[1, 2, 3]]})
        human = state.snapshot()["human"]
        self.manager.update(state)
        first = state.snapshot()
        self.assertEqual(first["robot"]["root"]["quaternion_wxyz"], [1, 0, 0, 0])
        self.assertEqual(first["robot"]["source"], "s53_motion")
        self.assertEqual(len(first["robot"]["return_chr"]), 40)
        self.assertEqual(len(first["robot"]["dof"]), 27)
        self.assertEqual(first["human"], human)
        self.assertAlmostEqual(first["debug"]["human_robot_diff"][2], 4.1)
        recorder.append_robot.assert_called_once()
        self.manager.update(state)
        recorder.append_robot.assert_called_once()  # A paused pose is not recorded twice.
        self.manager.seek(1.0)
        self.manager.update(state)
        last = state.snapshot()
        self.assertNotEqual(first["robot"]["links"]["waist_yaw_link"], last["robot"]["links"]["waist_yaw_link"])
        self.assertEqual(first["robot"]["links"]["leg_l1_link"], last["robot"]["links"]["leg_l1_link"])
        self.assertEqual(last["human"], human)
        self.assertEqual(recorder.append_robot.call_count, 2)

    def test_play_pause_speed_seek_and_end(self):
        self.write_motion(motion_frames())
        self.manager.load(self.path)
        with patch("visualization.backend.robot_motion_manager.time.monotonic") as clock:
            clock.return_value = 100.0
            self.manager.play()
            clock.return_value = 100.2
            self.assertAlmostEqual(self.manager.pause()["position_seconds"], 0.2)
            clock.return_value = 200.0
            self.assertAlmostEqual(self.manager.status()["position_seconds"], 0.2)
            self.manager.set_speed(2.0)
            self.manager.play()
            clock.return_value = 200.2
            self.assertAlmostEqual(self.manager.status()["position_seconds"], 0.6)
            clock.return_value = 201.0
            status = self.manager.status()
            self.assertEqual(status["position_seconds"], 1.0)
            self.assertFalse(status["playing"])
            self.assertEqual(self.manager.stop()["position_seconds"], 0.0)
            self.assertEqual(self.manager.seek(999)["position_seconds"], 1.0)

    def test_loading_another_action_cancels_playback_without_sending(self):
        self.write_motion(motion_frames())
        transport = Mock()
        transport.begin_action.return_value = "action-token"
        transport.is_action_connected.return_value = True
        transport.send_action_frame.return_value = True
        manager = RobotMotionManager(transport=transport)
        state = ViewerState()
        manager.load(self.path)
        manager.play()
        manager.update(state)
        transport.send_action_frame.assert_called_once()

        transport.reset_mock()
        loaded = manager.load(self.path)
        manager.update(state)
        self.assertFalse(loaded["playing"])
        self.assertEqual(loaded["position_seconds"], 0)
        self.assertEqual(state.snapshot()["robot"]["frame_index"], 150)
        transport.cancel_action.assert_called_once_with("action-token")
        transport.begin_action.assert_not_called()
        transport.send_action_frame.assert_not_called()

    def test_invalid_file_preserves_previous_playback(self):
        self.write_motion(motion_frames())
        original = self.manager.load(self.path)
        invalid = [[], {}, [None]]
        for key, value in (("joint_pos", [0] * 28), ("root_pos", [True, 0, 0]),
                           ("root_quat_xyzw", [0] * 4), ("frame_index", float("nan"))):
            frames = motion_frames()
            frames[0][key] = value
            invalid.append(frames)
        duplicate = motion_frames()
        duplicate[1]["frame_index"] = duplicate[0]["frame_index"]
        invalid.append(duplicate)
        for frames in invalid:
            with self.subTest(frames=frames):
                self.write_motion(frames)
                with self.assertRaises(RuntimeError):
                    self.manager.load(self.path)
                self.assertEqual(self.manager.status(), original)

    def test_recording_format_still_loads(self):
        path = Path(self.temp.name) / "existing.json.gz"
        payload = {"schema_version": 2, "human_metadata": {}, "human_action_frames": [],
                   "human_mesh_frames": [], "robot_frames": [], "duration_seconds": 0.0}
        with gzip.open(path, "wt", encoding="utf-8") as stream:
            json.dump(payload, stream)
        self.assertEqual(PlaybackManager(self.temp.name).load(path.name)["schema_version"], 2)

    def test_frame_indices_use_30_fps_and_preserve_gaps(self):
        frames = motion_frames()
        for frame, index in zip(frames, (30, 60)):
            frame["frame_index"] = index
        self.write_motion(frames)
        status = self.manager.load(self.path)
        self.assertEqual(status["duration_seconds"], 1.0)
        self.assertEqual(status["position_seconds"], 0.0)
        for bad_index in (30, 29, -1, True, 1.5, None):
            frames[1]["frame_index"] = bad_index
            self.write_motion(frames)
            with self.assertRaises(RuntimeError):
                self.manager.load(self.path)

    def test_time_seconds_without_frame_index_is_rejected(self):
        frames = motion_frames()
        for frame, timestamp in zip(frames, (5.0, 6.0)):
            del frame["frame_index"]
            frame["time_seconds"] = timestamp
        self.write_motion(frames)
        with self.assertRaisesRegex(RuntimeError, "frame_index"):
            self.manager.load(self.path)

    def test_time_seconds_does_not_affect_frame_timing(self):
        frames = motion_frames()
        frames[0]["time_seconds"] = 100.0
        frames[1]["time_seconds"] = 0.0
        self.write_motion(frames)
        status = self.manager.load(self.path)
        self.assertEqual(status["duration_seconds"], 1.0)
        self.assertEqual(status["position_seconds"], 0.0)


class MemoryConnection:
    """Exercise the real HTTP handler without starting a device or socket."""
    def __init__(self, request):
        self.input = io.BytesIO(request)
        self.output = io.BytesIO()

    def makefile(self, *args):
        return self.input

    def sendall(self, data):
        self.output.write(data)


class RobotMotionHttpTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.directory = Path(self.temp.name) / "motions"
        self.directory.mkdir()
        self.filename = "01_触碰椅背.json"
        (self.directory / self.filename).write_text("[]")
        patcher = patch("visualization.backend.web_viewer_server.S53_MOTION_DIR", self.directory)
        patcher.start()
        self.addCleanup(patcher.stop)

    def request(self, busy=False, active=False, error=None, payload=None, method="POST", path="/api/robot-motion/load", loaded=False):
        recording = Mock()
        recording.is_busy.return_value = busy
        playback = Mock()
        playback.is_playback_active.return_value = active
        playback.status.return_value = {"mode": "live"}
        playback.load.return_value = {"mode": "playback"}
        playback.apply_to_live_snapshot.side_effect = lambda snapshot: snapshot
        motion = Mock()
        motion.status.return_value = {"loaded": loaded, "playing": False}
        motion.load.side_effect = error
        controller = Mock()
        state = ViewerState()
        handler = make_handler(state, controller, recording, playback, motion)
        data = json.dumps({"filename": self.filename} if payload is None else payload).encode()
        connection = MemoryConnection(f"{method} {path} HTTP/1.0\r\nContent-Length: {len(data)}\r\n\r\n".encode() + data)
        with patch.object(handler, "log_message"):
            handler(connection, ("127.0.0.1", 1), Mock())
        head, body = connection.output.getvalue().split(b"\r\n\r\n", 1)
        self.last_playback = playback
        self.last_controller = controller
        return head, json.loads(body), motion

    def test_loads_selected_file_without_starting_main_action(self):
        head, body, motion = self.request()
        self.assertIn(b"200 OK", head)
        self.assertFalse(body["robot_motion"]["playing"])
        self.assertNotIn("playback", body)
        motion.load.assert_called_once_with(self.directory / self.filename)
        motion.play.assert_not_called()
        motion.update.assert_called_once()
        self.assertEqual(self.last_playback.mock_calls, [unittest.mock.call.is_playback_active()])

    def test_lists_only_json_files_inside_directory(self):
        (self.directory / "02_动作.json").write_text("[]")
        (self.directory / "notes.txt").write_text("notes")
        (self.directory / "nested.json").mkdir()
        outside = Path(self.temp.name) / "outside.json"
        outside.write_text("[]")
        (self.directory / "link.json").symlink_to(outside)
        head, body, _ = self.request(method="GET", path="/api/s53-motions")
        self.assertIn(b"200 OK", head)
        self.assertEqual(body["filenames"], [self.filename, "02_动作.json"])

    def test_rejects_missing_or_outside_file(self):
        for filename in (None, "../outside.json", "/tmp/motion.json", "missing.json", "notes.txt"):
            head, body, motion = self.request(payload={"filename": filename})
            self.assertIn(b"400", head)
            self.assertFalse(body["ok"])
            motion.load.assert_not_called()

    def test_recording_does_not_block_main_action(self):
        head, body, motion = self.request(busy=True)
        self.assertIn(b"200 OK", head)
        motion.load.assert_called_once()
        motion.play.assert_not_called()

    def test_recording_playback_blocks_main_action(self):
        head, body, motion = self.request(active=True)
        self.assertIn(b"409", head)
        motion.load.assert_not_called()
        motion.play.assert_not_called()

    def test_loading_recording_pauses_main_action(self):
        head, _, motion = self.request(path="/api/playback/load", payload={"filename": "old.json.gz"}, loaded=True)
        self.assertIn(b"200 OK", head)
        motion.pause.assert_called_once()

    def test_main_controls_use_separate_manager(self):
        for operation, method, payload, args in (
            ("play", "play", {}, ()), ("pause", "pause", {}, ()),
            ("stop", "stop", {}, ()), ("seek", "seek", {"time": 0.4}, (0.4,)),
            ("speed", "set_speed", {"speed": 2}, (2,)),
        ):
            with self.subTest(operation=operation):
                head, _, motion = self.request(path=f"/api/robot-motion/{operation}", payload=payload)
                self.assertIn(b"200 OK", head)
                getattr(motion, method).assert_called_once_with(*args)
                motion.update.assert_called_once()

    def test_state_includes_main_action_status(self):
        head, body, motion = self.request(method="GET", path="/state")
        self.assertIn(b"200 OK", head)
        self.assertEqual(body["robot_motion"], {"loaded": False, "playing": False})
        motion.update.assert_called_once()

    def test_old_preview_endpoint_is_removed(self):
        head, body, motion = self.request(path="/api/playback/load-s53-motion")
        self.assertIn(b"404", head)
        motion.load.assert_not_called()

    def test_invalid_motion_returns_error_without_starting_action(self):
        head, body, motion = self.request(error=RuntimeError("无效动作"))
        self.assertIn(b"400", head)
        self.assertEqual(body["error_message"], "无效动作")
        motion.play.assert_not_called()


class MainActionIntegrationTests(unittest.TestCase):
    def setUp(self):
        use_synthetic_robot(self)

    def test_http_action_updates_live_state_and_can_be_recorded(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            path = root / "motion.json"
            path.write_text(json.dumps(motion_frames()))
            recording = RecordingManager(root)
            self.addCleanup(recording.shutdown)
            state = ViewerState(recording_manager=recording)
            state.update_human({"trans": [3, 4, 5], "vertices": [[1, 2, 3]]})
            human = state.snapshot()["human"]
            playback = PlaybackManager(root)
            motion = RobotMotionManager()
            controller = Mock()
            handler = make_handler(state, controller, recording, playback, motion)

            def request(route, payload=None):
                method = "GET" if payload is None else "POST"
                data = json.dumps(payload).encode()
                connection = MemoryConnection(
                    f"{method} {route} HTTP/1.0\r\nContent-Length: {len(data)}\r\n\r\n".encode() + data
                )
                handler(connection, ("127.0.0.1", 1), Mock())
                head, body = connection.output.getvalue().split(b"\r\n\r\n", 1)
                self.assertIn(b"200 OK", head)
                return json.loads(body)

            with patch("visualization.backend.web_viewer_server.S53_MOTION_DIR", root):
                request("/api/recording/start", {})
                loaded = request("/api/robot-motion/load", {"filename": path.name})
                self.assertFalse(loaded["robot_motion"]["playing"])
                self.assertEqual(loaded["robot_motion"]["position_seconds"], 0)
                live = request("/state")
                self.assertEqual(live["human"], human)
                self.assertEqual(live["robot"]["source"], "s53_motion")
                self.assertEqual(len(live["robot"]["return_chr"]), 40)
                self.assertEqual(playback.status()["mode"], "live")
                request("/api/robot-motion/seek", {"time": 1})
                self.assertGreaterEqual(recording.status()["robot_frame_count"], 2)
                request("/api/recording/stop", {})
                recording.shutdown()
                saved = next(root.glob("*.json.gz"))
                with gzip.open(saved, "rt") as stream:
                    payload = json.load(stream)
                self.assertGreaterEqual(len(payload["robot_frames"]), 2)
                request("/api/playback/load", {"filename": saved.name})
                self.assertEqual(playback.status()["mode"], "playback")
                self.assertFalse(motion.status()["playing"])
                request("/api/playback/exit", {})
                self.assertEqual(request("/state")["human"], human)
                request("/api/robot-motion/play", {})
                request("/api/stop", {})
                self.assertFalse(motion.status()["playing"])
                self.assertEqual(motion.status()["position_seconds"], 0)
        

if __name__ == "__main__":
    unittest.main()
