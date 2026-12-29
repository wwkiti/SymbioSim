"""The headset's status poll must leave live mesh delivery to the browser."""

import json
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from visualization.backend.playback_manager import PlaybackManager
from visualization.backend.robot_motion_manager import RobotMotionManager
from visualization.backend.test.test_robot_motion_playback import MemoryConnection
from visualization.backend.web_viewer_server import ViewerState, make_handler
from visualization.inference.stream import InferenceStream


def request_json(handler, path="/api/inference/status", payload=None):
    method = "GET" if payload is None else "POST"
    data = b"" if payload is None else json.dumps(payload).encode()
    connection = MemoryConnection(
        f"{method} {path} HTTP/1.0\r\nContent-Length: {len(data)}\r\n\r\n".encode() + data)
    handler(connection, ("127.0.0.1", 1), Mock())
    header, body = connection.output.getvalue().split(b"\r\n\r\n", 1)
    if b"200 OK" not in header:
        raise AssertionError((header, body))
    return json.loads(body)


class InferenceStatusTests(unittest.TestCase):
    def setUp(self):
        self.state = ViewerState()
        self.vr = Mock()
        self.vr.status.return_value = dict(connected=True, sent_frames=9, dropped_frames=2,
                                           pending_frames=0, last_frame={"joint_angles_rad": [0] * 27})
        self.motion = RobotMotionManager(self.vr)
        self.playback = PlaybackManager()
        self.stream = InferenceStream(None, None, self.vr)
        self.handler = make_handler(self.state, SimpleNamespace(vr_transport=self.vr), Mock(),
                                    self.playback, self.motion, self.stream)

    def test_lightweight_response_and_generation(self):
        result = request_json(self.handler)
        self.assertEqual(set(result), {"ok", "inference", "vr", "robot_motion", "playback_active", "human"})
        self.assertIs(result["ok"], True)
        self.assertIs(result["playback_active"], False)
        self.assertEqual(result["vr"], dict(connected=True, sent_frames=9, dropped_frames=2))
        self.assertEqual(result["robot_motion"], dict(loaded=False, playing=False))
        self.assertEqual(result["human"], dict(last_frame_age_ms=None, tracking_space_epoch=None))
        self.assertEqual(set(result["inference"]), {
            "actions", "available", "enabled", "active", "status", "action", "mode", "fps",
            "predictions", "latency_ms", "vr_enabled", "error", "missing", "generation",
        })
        self.assertEqual(result["inference"], self.stream.status())
        self.assertEqual(result["inference"]["generation"], 0)
        self.stream.stop()
        self.assertEqual(request_json(self.handler)["inference"]["generation"], 1)

    def test_preview_without_vr_transport_reports_disconnected(self):
        for controller in (SimpleNamespace(), Mock()):
            handler = make_handler(self.state, controller, Mock(), self.playback)
            self.assertEqual(request_json(handler)["vr"],
                             dict(connected=False, sent_frames=0, dropped_frames=0))

    def test_poll_does_not_consume_mesh_or_advance_poses(self):
        self.state.update_human_mesh([[1, 2, 3]], [[0, 0, 0]], [[0, 0, 0]], 10)
        request_json(self.handler, "/state")
        self.state.update_human_mesh([[4, 5, 6]], [[0, 0, 0]], [[0, 0, 0]], 11)
        with patch.object(self.state, "snapshot", side_effect=AssertionError), \
                patch.object(self.motion, "update", side_effect=AssertionError):
            for _ in range(2):
                self.assertIsNone(request_json(self.handler)["human"]["last_frame_age_ms"])
                self.assertEqual(self.state._last_serialized_mesh_seq, 10)
        human = request_json(self.handler, "/state")["human"]
        self.assertEqual(human["vertices"], [[4, 5, 6]])
        self.assertEqual(human["faces"], [[0, 0, 0]])
        self.assertIsNone(request_json(self.handler, "/state")["human"]["vertices"])

    def test_age_uses_receipt_time_independent_of_mesh_and_capture(self):
        with patch("visualization.backend.web_viewer_server.time.monotonic") as clock:
            clock.return_value = 10.
            self.state.update_human(dict(trans=[1, 2, 3], tracking_space_epoch=7, captured_at=3.))
            clock.return_value = 10.25
            self.state.update_human_mesh([[1, 2, 3]], [[0, 0, 0]], [[0, 0, 0]], 1)
            self.state.update_human({"mesh_seq": 2, "tracking_space_epoch": 8})
            clock.return_value = 10.375
            self.assertEqual(request_json(self.handler)["human"],
                             dict(last_frame_age_ms=375, tracking_space_epoch=7))
            self.state.update_human(dict(trans=[2, 3, 4], tracking_space_epoch=9))
            self.assertEqual(request_json(self.handler)["human"],
                             dict(last_frame_age_ms=0, tracking_space_epoch=9))

    def test_playback_and_loaded_motion_block_active_inference(self):
        self.stream.enabled, self.stream.phase = True, "ready"
        self.stream.times.append(10.)
        with patch("visualization.inference.stream.time.monotonic", return_value=10.1):
            self.assertTrue(request_json(self.handler)["inference"]["active"])
            with patch.object(self.playback, "is_playback_active", return_value=True):
                result = request_json(self.handler)
                self.assertTrue(result["playback_active"])
                self.assertFalse(result["inference"]["active"])
            with patch.object(self.motion, "status", return_value=dict(loaded=True, playing=False)):
                result = request_json(self.handler)
                self.assertEqual(result["robot_motion"], dict(loaded=True, playing=False))
                self.assertFalse(result["inference"]["active"])
