"""Regression coverage for inference timing, worker isolation and HTTP controls."""
import json
from pathlib import Path
import queue
import tempfile
import threading
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

import numpy as np

from visualization.backend.playback_manager import PlaybackManager
from visualization.backend.robot_motion_manager import RobotMotionManager
from visualization.backend.test.synthetic_robot import use_synthetic_robot
from visualization.backend.test.test_robot_motion_playback import MemoryConnection, motion_frames
from visualization.backend.web_viewer_server import ViewerState, make_handler
from visualization.inference.stream import InferenceStream, LatestFrame, _worker


def frame(x):
    return {"pose": np.tile([0., 0., 0., 1.], (1, 24, 1)),
            "shape": np.zeros((1, 16)), "trans": [[x, 0., 1.]]}


class StreamTests(unittest.TestCase):
    def test_cli_preview_is_independent_of_interactive_start(self):
        for enabled in (False, True):
            options = SimpleNamespace(infer="Wave", infer_vr=enabled)
            with patch("visualization.inference.stream.missing_requirements", return_value=[]), \
                    patch.object(InferenceStream, "_spawn"), patch.object(InferenceStream, "commands", create=True):
                stream = InferenceStream(options, None, Mock())
                self.assertIs(stream.status()["vr_enabled"], enabled)
                self.assertEqual(stream.transport is not None, enabled)
                self.assertTrue(stream.start_vr_enabled)

    def test_fast_producer_always_replaces_latest_sample(self):
        inputs = LatestFrame()
        for n in range(1000):
            inputs.put(10 + n / 1000, (7, 1), frame(n))
        timestamp, key, sample = inputs.take()
        self.assertEqual(key, (7, 1))
        self.assertAlmostEqual(timestamp, 10.999)
        self.assertEqual(sample["trans"][0], 999)
        self.assertIsNone(inputs.take())

    def test_upstream_queue_age_invalid_data_and_tracking_reset(self):
        stream = InferenceStream(None, None, None)
        stream.inputs = LatestFrame()
        stream.phase, stream.enabled = "ready", True
        with patch("visualization.inference.stream.time.monotonic", return_value=10.):
            stream.submit(dict(frame(0), captured_at=9.5), 1)
            self.assertIsNone(stream.inputs.take())
            stream.submit(dict(frame(1), captured_at=9.8), 1)
            stream.submit(dict(frame(2), captured_at=9.7), 1)
            timestamp, previous, sample = stream.inputs.take()
            self.assertEqual(timestamp, 9.8)
            self.assertEqual(sample["trans"][0], 1)
            stream.submit(dict(frame(np.nan), captured_at=9.9), 1)
            self.assertTrue(stream.status()["error"])
            self.assertIsNone(stream.inputs.take())
            stream.submit(dict(frame(4), tracking_space_epoch=4), 1)
            self.assertNotEqual(stream.inputs.take()[1], previous)

    def test_worker_clock_warmup_and_recovery_after_bad_prediction(self):
        # Simulate ten seconds of arrivals against the actual worker's wait
        # deadlines. No wall clock sleeps or assumptions about CPU speed.
        for rate in (15, 30, 60):
            with self.subTest(rate=rate):
                now = 1.
                ticks = []
                stopped = threading.Event()
                inputs = LatestFrame()
                commands, outputs = Mock(), Mock()
                messages = []
                outputs.put.side_effect = messages.append

                def control(timeout):
                    nonlocal now
                    if not messages:
                        return 1, "Wave", "model_fallback"
                    now += timeout
                    if now >= 11. - 1e-7:
                        stopped.set()
                        return 2, None, None
                    latest = int(now * rate) / rate
                    inputs.put(latest, (1, 2), frame(latest))
                    ticks.append(now)
                    raise queue.Empty

                commands.get.side_effect = control
                adapter, model = Mock(), Mock()
                model.warmup.return_value = "warmup"
                model.predict.return_value = "live"

                def convert(prediction, fraction):
                    if prediction == "warmup":
                        self.assertEqual(messages[-1]["status"], "warming_up")
                    elif len(ticks) == 1:
                        raise ValueError("bad wrist")
                    elif len(ticks) == 2:
                        return [np.nan]
                    return [1.] * 40

                adapter.convert.side_effect = convert
                with patch("visualization.inference.stream.S53Adapter", return_value=adapter), patch(
                    "visualization.inference.model.InteractionModel", return_value=model
                ), patch("visualization.inference.stream.time.monotonic", side_effect=lambda: now), patch(
                    "torch.set_num_threads"
                ):
                    _worker(Path("."), "cpu", commands, inputs, outputs, stopped)
                self.assertEqual(len(ticks), 100)
                np.testing.assert_allclose(np.diff(ticks), 0.1, atol=1e-8)
                self.assertEqual([m["status"] for m in messages[:4]],
                                 ["warming_up", "ready", "frame_error", "frame_error"])
                self.assertIn("bad wrist", messages[2]["error"])
                self.assertIn("Non-finite", messages[3]["error"])
                self.assertEqual(sum(m["type"] == "prediction" for m in messages), 98)
                model.warmup.assert_called_once()
                model.set_action.assert_called_once_with("Wave")


class ControlTests(unittest.TestCase):
    def setUp(self):
        use_synthetic_robot(self)
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        (self.root / "test.json").write_text(json.dumps(motion_frames()))
        files = patch("visualization.backend.web_viewer_server.S53_MOTION_DIR", self.root)
        files.start()
        self.addCleanup(files.stop)
        self.transport = Mock()
        self.transport.status.return_value = {}
        self.motion = RobotMotionManager(self.transport)
        self.playback = PlaybackManager(self.root)
        self.state = ViewerState()
        self.stream = InferenceStream(SimpleNamespace(inference_root=self.root), None, self.transport)
        self.stream.missing = []
        self.stream.phase = "disabled"
        self.stream.process = Mock()
        self.stream.process.is_alive.return_value = True
        self.stream.commands = queue.Queue()
        self.stream.inputs = LatestFrame()
        self.handler = make_handler(self.state, Mock(), Mock(), self.playback, self.motion, self.stream)

    def request(self, path="/state", payload=None, code=200):
        method = "GET" if payload is None else "POST"
        body = json.dumps(payload).encode()
        connection = MemoryConnection(
            f"{method} {path} HTTP/1.0\r\nContent-Length: {len(body)}\r\n\r\n".encode() + body)
        self.handler(connection, ("127.0.0.1", 1), Mock())
        header, body = connection.output.getvalue().split(b"\r\n\r\n", 1)
        self.assertIn(str(code).encode(), header, body)
        return json.loads(body)

    def test_unload_releases_file_cache_and_cancels_vr_without_reset_frame(self):
        self.request("/api/robot-motion/load", {"filename": "test.json"})
        self.request("/api/robot-motion/play", {})
        self.transport.reset_mock()
        status = self.request("/api/robot-motion/unload", {})["robot_motion"]
        self.assertFalse(status["loaded"] or status["playing"])
        self.assertEqual(status["robot_frame_count"], 0)
        self.assertIsNone(status["filename"])
        self.transport.cancel_action.assert_called_once()
        self.transport.send_action_frame.assert_not_called()
        self.request("/api/robot-motion/play", {}, 400)

    def test_start_switch_reset_stop_and_discard_previous_generation(self):
        self.request("/api/robot-motion/load", {"filename": "test.json"})
        result = self.request("/api/inference/start", {"action": "Wave", "vr_enabled": True})
        self.assertFalse(result["robot_motion"]["loaded"])
        info = self.request()["inference"]
        self.assertTrue(info["enabled"] and info["vr_enabled"])
        self.assertEqual(len(info["actions"]), 14)
        self.assertEqual(info["mode"], "model_fallback")
        old = self.stream.generation
        self.request("/api/inference/switch", {"action": "Hug"})
        self.stream.handle(dict(type="inference_status", generation=old, status="error", error="late"),
                           None, self.state, None, None)
        info = self.request()["inference"]
        self.assertEqual((info["action"], info["status"], info["error"]), ("Hug", "loading", ""))
        self.request("/api/inference/vr", {"vr_enabled": False})
        self.assertFalse(self.request()["inference"]["vr_enabled"])
        last = self.stream.generation
        self.request("/api/inference/reset", {})
        self.assertGreater(self.stream.generation, last)
        self.assertEqual(self.stream.action, "Hug")
        self.request("/api/inference/stop", {})
        self.assertEqual(self.request()["inference"]["status"], "disabled")

    def test_vr_choice_before_start_and_explicit_start_override(self):
        self.assertTrue(self.request()["inference"]["vr_enabled"])
        self.request("/api/inference/vr", {"vr_enabled": False})
        for operation in ("start", "switch", "reset"):
            self.assertFalse(self.request("/api/inference/" + operation, {"action": "Wave"})["inference"]["vr_enabled"])
        for enabled in (True, False):
            self.request("/api/inference/start", {"action": "Hug", "vr_enabled": enabled})
            self.assertIs(self.request("/api/inference/start", {"action": "Wave"})["inference"]["vr_enabled"], enabled)
        self.request("/api/inference/start", {"action": "Wave", "vr_enabled": None}, 400)

    def test_running_metrics_and_pause_resume_after_s53_unload(self):
        self.request("/api/inference/start", {"action": "Handshake"})
        self.stream.phase = "ready"
        with patch("visualization.inference.stream.time.monotonic", return_value=10.):
            self.stream.submit(dict(frame(1), captured_at=9.96), 123)
            key = self.stream.key
            msg = dict(type="prediction", generation=self.stream.generation, key=key, timestamp=9.96,
                       command=[0.] * 6 + [1.] + [0.] * 33)
            self.stream.handle(msg, 123, self.state, Mock(export=Mock(return_value={})), {})
            status = self.request()["inference"]
            self.assertEqual((status["status"], status["predictions"], status["latency_ms"]), ("running", 1, 40))
            self.request("/api/robot-motion/load", {"filename": "test.json"})
            self.assertFalse(self.request()["inference"]["active"])
            self.request("/api/robot-motion/unload", {})
            self.stream.submit(frame(2), 123)
            self.assertNotEqual(key, self.stream.key)
            self.assertTrue(self.request()["inference"]["enabled"])
            self.stream.handle(msg, 123, self.state, None, None)
            self.assertEqual(self.stream.index, 1)

    def test_invalid_unavailable_or_playback_blocked_start_preserves_motion(self):
        self.request("/api/robot-motion/load", {"filename": "test.json"})
        self.request("/api/inference/start", {"action": "bad"}, 400)
        self.request("/api/inference/vr", {"vr_enabled": "true"}, 400)
        with patch.object(self.playback, "is_playback_active", return_value=True):
            self.request("/api/inference/start", {"action": "Handshake"}, 409)
        self.stream.missing = ["diffusers"]
        self.request("/api/inference/start", {"action": "Handshake"}, 400)
        self.assertTrue(self.request()["robot_motion"]["loaded"])
