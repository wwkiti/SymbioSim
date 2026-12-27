"""Conversion and shared-clock controls for native S53 VR streaming."""

import json
import math
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from visualization.backend.robot_motion_manager import RobotMotionManager
from visualization.backend.web_viewer_server import ViewerState
from visualization.robot.vr_message_encoder import encode_s53_frame
from visualization.backend.test.synthetic_robot import use_synthetic_robot


class MemoryTransport:
    def __init__(self):
        self.connected = True
        self.token = 0
        self.pending = []
        self.history = []

    def begin_action(self, filename, fps):
        self.token += 1
        self.pending.clear()
        return self.token if self.connected else None

    def cancel_action(self, token):
        if token == self.token:
            self.token += 1
            self.pending.clear()

    def is_action_connected(self, token):
        return self.connected and token == self.token

    def send_action_frame(self, payload, token, index, expires_at=None):
        if not self.is_action_connected(token):
            return False
        self.pending.append((payload, token, index, expires_at))
        self.history.append(index)
        return True

    def status(self):
        return {"connected": self.connected}


class UnityProtocolTests(unittest.TestCase):
    def test_conversion_axes_normalization_and_exact_wire_fields(self):
        command = [1, 2, 3, 1, 2, 3, 4] + [0] * 6 + [index / 10 for index in range(27)]
        payload = encode_s53_frame(150, command)
        self.assertTrue(payload.endswith(b"\n"))
        self.assertEqual(payload.count(b"\n"), 1)
        frame = json.loads(payload)
        self.assertEqual(set(frame), {"frame_index", "root_position_unity", "root_rotation_unity_xyzw", "joint_angles_rad"})
        self.assertEqual(frame["frame_index"], 150)
        self.assertEqual(frame["root_position_unity"], [-2, 3, 1])
        self.assertEqual(frame["root_rotation_unity_xyzw"], [2/math.sqrt(30), -3/math.sqrt(30), -1/math.sqrt(30), 4/math.sqrt(30)])
        self.assertEqual(frame["joint_angles_rad"], command[13:])

    def test_invalid_values_and_small_quaternions_are_rejected(self):
        command = [0, 0, 1, 0, 0, 0, 1] + [0] * 33
        for value in (True, -1, 1.5):
            with self.assertRaises(ValueError):
                encode_s53_frame(value, command)
        for bad in ([0] * 40, command[:39], [float("nan")] + command[1:], command[:6] + [1e-7] + command[7:]):
            with self.assertRaises(ValueError):
                encode_s53_frame(0, bad)


class SharedClockTests(unittest.TestCase):
    def setUp(self):
        use_synthetic_robot(self)
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.path = Path(temporary.name) / "motion.json"
        self.path.write_text(json.dumps([
            {"frame_index": 100 + index, "root_pos": [index, 2, 3],
             "root_quat_xyzw": [0, 0, 0, 1], "joint_pos": [index / 100] * 27}
            for index in range(11)
        ]))
        self.transport = MemoryTransport()
        self.manager = RobotMotionManager(self.transport)
        self.state = ViewerState()
        self.manager.load(self.path, frame_index_fps=10)
        clock = patch("visualization.backend.robot_motion_manager.time.monotonic")
        self.clock = clock.start()
        self.addCleanup(clock.stop)
        self.clock.return_value = 10.0

    def test_load_and_preview_do_not_send_until_play(self):
        self.manager.update(self.state)
        self.assertEqual(self.transport.history, [])
        self.assertEqual(self.manager.status()["vr_status"], "prepared")
        self.manager.play()
        self.manager.update(self.state)
        self.assertEqual(self.transport.history, [100])
        self.assertEqual(self.state.snapshot()["robot"]["frame_index"], 100)

    def test_pause_clears_queue_but_resume_keeps_exact_position_and_cache(self):
        self.manager.play()
        self.manager.update(self.state)
        commands = self.manager._commands
        payloads = self.manager._vr_payloads
        self.clock.return_value = 10.35
        paused = self.manager.pause()
        self.assertAlmostEqual(paused["position_seconds"], 0.35)
        self.assertEqual(self.transport.pending, [])
        self.clock.return_value = 500.0
        self.manager.update(self.state)
        self.assertAlmostEqual(self.manager.status()["position_seconds"], 0.35)
        self.assertEqual(self.transport.history, [100])
        self.manager.play()
        self.manager.update(self.state)
        self.assertEqual(self.transport.history[-1], 103)
        self.assertIs(self.manager._commands, commands)
        self.assertIs(self.manager._vr_payloads, payloads)
        self.clock.return_value = 500.1
        self.manager.update(self.state)
        self.assertAlmostEqual(self.manager.status()["position_seconds"], 0.45)
        self.assertEqual(self.transport.history[-1], 104)
        self.assertEqual(self.state.snapshot()["robot"]["frame_index"], 104)

    def test_late_ticks_skip_expired_frames_and_finish_at_last_pose(self):
        self.manager.play()
        self.manager.update(self.state)
        self.clock.return_value = 10.55
        self.manager.update(self.state)
        self.assertEqual(self.transport.history, [100, 105])
        self.assertEqual(self.state.snapshot()["robot"]["frame_index"], 105)
        self.clock.return_value = 20
        self.manager.update(self.state)
        self.assertEqual(self.transport.history[-1], 110)
        self.assertFalse(self.manager.status()["playing"])
        self.assertEqual(self.manager.status()["vr_status"], "completed")

    def test_speed_seek_stop_and_replay_invalidate_old_batches(self):
        self.manager.play()
        self.manager.update(self.state)
        token = self.transport.token
        self.clock.return_value = 10.2
        self.manager.set_speed(2)
        self.assertNotEqual(self.transport.token, token)
        self.clock.return_value = 10.4
        self.manager.update(self.state)
        self.assertAlmostEqual(self.manager.status()["position_seconds"], 0.6)
        self.manager.seek(0.15)
        self.manager.update(self.state)
        self.assertEqual(self.transport.history[-1], 101)
        self.manager.stop()
        self.manager.update(self.state)
        self.assertEqual([frame[2] for frame in self.transport.pending], [100])
        self.assertEqual(self.state.snapshot()["robot"]["frame_index"], 100)
        self.manager.play()
        self.manager.update(self.state)
        self.assertEqual(self.transport.history[-1], 100)

    def test_disconnect_pauses_both_and_reconnect_requires_play(self):
        self.manager.play()
        self.manager.update(self.state)
        self.clock.return_value = 10.3
        self.transport.connected = False
        self.manager.update(self.state)
        paused = self.manager.status()["position_seconds"]
        self.assertFalse(self.manager.status()["playing"])
        self.assertEqual(self.manager.status()["vr_status"], "disconnected")
        self.clock.return_value = 100
        self.transport.connected = True
        self.manager.update(self.state)
        self.assertEqual(self.manager.status()["position_seconds"], paused)
        self.manager.play()
        self.manager.update(self.state)
        self.assertEqual(self.transport.history[-1], 103)

    def test_offline_preview_never_sends_when_client_connects_later(self):
        self.transport.connected = False
        self.manager.play()
        self.transport.connected = True
        self.clock.return_value = 10.3
        self.manager.update(self.state)
        self.assertEqual(self.transport.history, [])
        self.assertEqual(self.manager.status()["vr_status"], "preview")


if __name__ == "__main__":
    unittest.main()
