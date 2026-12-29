"""Exercise headset controls and TCP JSONL with synthetic worker results."""

import json
import queue
import select
import socket
import threading
from types import SimpleNamespace
import unittest
from unittest.mock import Mock

from pico_tracker import PicoFrameAssembler, PicoSmplAdapter
from pico_tracker.test_udp_protocol import fragment
from visualization.backend.playback_manager import PlaybackManager
from visualization.backend.robot_motion_manager import RobotMotionManager
from visualization.backend.test.test_inference_status import request_json
from visualization.backend.test.test_vr_device_connection import wait_until
from visualization.backend.web_viewer_server import VRTcpServer, ViewerState, make_handler
from visualization.human.pico_mocap_runner import _load_extrinsic
from visualization.inference.stream import InferenceStream, LatestFrame


class RealtimeLoopbackTests(unittest.TestCase):
    def setUp(self):
        self.state = ViewerState()
        self.connected = threading.Event()
        self.vr = VRTcpServer(self.state, self.connected, host="127.0.0.1", port=0)
        self.vr.start()
        self.addCleanup(self.vr.stop)
        self.connect()
        self.assembler = PicoFrameAssembler()
        self.frame = 0
        self.exporter = Mock()
        self.exporter.export.return_value = {}
        self.stream = InferenceStream(None, None, self.vr)
        # Use the real input mailbox and publish path without spawning a GPU worker.
        self.stream.missing = []
        self.stream.process = Mock()
        self.stream.process.is_alive.return_value = True
        self.stream.commands = queue.Queue()
        self.stream.inputs = LatestFrame()
        self.handler = make_handler(self.state, SimpleNamespace(vr_transport=self.vr), Mock(),
                                    PlaybackManager(), RobotMotionManager(self.vr), self.stream)

    def connect(self):
        self.client = socket.create_connection(("127.0.0.1", self.vr.status()["port"]), timeout=2.)
        self.addCleanup(self.client.close)
        self.assertTrue(self.connected.wait(timeout=2.))

    def control(self, operation, **payload):
        result = request_json(self.handler, "/api/inference/" + operation, payload)["inference"]
        if operation in ("start", "switch", "reset"):
            generation, action, mode = self.stream.commands.get_nowait()
            self.assertEqual((generation, action, mode), (result["generation"], result["action"], result["mode"]))
            self.handle(dict(type="inference_status", generation=generation, status="ready", error=""))
        elif operation == "stop":
            self.assertEqual(self.stream.commands.get_nowait(), (result["generation"], None, None))
        return result

    def handle(self, message):
        self.stream.handle(message, 123, self.state, self.exporter, {})

    def prediction(self):
        self.frame += 1
        self.assembler.add_datagram(fragment(7, self.frame, 1))
        skeleton = self.assembler.add_datagram(fragment(7, self.frame, 0))
        human = PicoSmplAdapter().convert(skeleton, _load_extrinsic(7)).to_human_message()
        self.state.update_human(human)
        self.stream.submit(human, 123)
        timestamp, key, _ = self.stream.inputs.take()
        return dict(type="prediction", generation=self.stream.generation, key=key, timestamp=timestamp,
                    command=[self.frame, 2, 3, 0, 0, 0, 1] + [0] * 33)

    def assert_frame(self, index):
        data = b""
        while b"\n" not in data:
            chunk = self.client.recv(4096)
            self.assertTrue(chunk, "VR connection closed before a complete frame")
            data += chunk
        self.assertEqual(json.loads(data), {
            "frame_index": index, "root_position_unity": [-2, 3, self.frame],
            "root_rotation_unity_xyzw": [0, 0, 0, 1], "joint_angles_rad": [0] * 27,
        })
        self.assertEqual(self.vr.status()["action"]["protocol"], "s53-unity-jsonl-v1")

    def assert_silent(self):
        self.assertEqual(self.vr.status()["pending_frames"], 0)
        self.assertFalse(select.select([self.client], [], [], 0.05)[0])

    def test_interactive_start_sends_to_tcp_by_default_and_remembers_opt_out(self):
        self.control("start", action="Handshake")
        self.handle(self.prediction())
        self.assert_frame(0)
        self.control("vr", vr_enabled=False)
        self.control("stop")
        self.assertFalse(self.control("start", action="Wave")["vr_enabled"])
        self.handle(self.prediction())
        self.assert_silent()

    def test_vr_toggle_keeps_preview_and_only_sends_live_frames(self):
        self.control("start", action="Handshake", vr_enabled=False)
        self.handle(self.prediction())
        self.assert_silent()
        self.control("vr", vr_enabled=True)
        self.handle(self.prediction())
        self.assert_frame(1)
        token = self.stream.token
        self.control("vr", vr_enabled=False)
        self.assertFalse(self.vr.is_action_connected(token))
        self.handle(self.prediction())
        self.assert_silent()
        status = request_json(self.handler)
        self.assertEqual(status["inference"]["predictions"], 3)
        self.assertFalse(status["inference"]["vr_enabled"])
        self.assertEqual(status["human"]["tracking_space_epoch"], 7)
        self.assertEqual(self.state.snapshot()["robot"]["frame_index"], 2)
        self.control("vr", vr_enabled=True)
        self.handle(self.prediction())
        self.assert_frame(3)

    def test_late_predictions_after_reset_switch_and_stop_never_publish(self):
        self.control("start", action="Handshake", vr_enabled=True)
        current = self.prediction()
        for operation, payload in (("reset", {}), ("switch", {"action": "Hug"}), ("stop", {})):
            with self.subTest(operation=operation):
                self.handle(current)
                self.assert_frame(0)
                token = self.stream.token
                late = self.prediction()
                result = self.control(operation, **payload)
                self.assertGreater(result["generation"], late["generation"])
                self.assertFalse(self.vr.is_action_connected(token))
                self.exporter.reset_mock()
                self.handle(late)
                if operation != "stop":
                    current = self.prediction()
                    # Isolate the generation check from key and age checks.
                    self.handle(dict(current, generation=late["generation"]))
                self.exporter.export.assert_not_called()
                self.assertEqual(self.stream.index, result["predictions"])
                self.assert_silent()

    def test_reconnect_has_no_backlog_and_resumes_on_next_prediction(self):
        self.control("start", action="Handshake", vr_enabled=True)
        self.handle(self.prediction())
        self.assert_frame(0)
        self.client.close()
        wait_until(lambda: not self.connected.is_set())
        for _ in range(5):
            self.handle(self.prediction())
        self.assertFalse(request_json(self.handler)["vr"]["connected"])
        self.assertEqual(self.vr.status()["pending_frames"], 0)
        self.connect()
        self.assert_silent()
        self.handle(self.prediction())
        self.assert_frame(6)
        wait_until(lambda: self.vr.status()["sent_frames"] == 1)
        self.assertEqual(request_json(self.handler)["vr"],
                         dict(connected=True, sent_frames=1, dropped_frames=0))
