"""VR device lifecycle, JSON streaming, and legacy wire compatibility."""

import json
import queue
import socket
import tempfile
import threading
import time
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from visualization.backend.robot_motion_manager import RobotMotionManager
from visualization.backend.playback_manager import PlaybackManager
from visualization.backend.test.test_robot_motion_playback import MemoryConnection, motion_frames
from visualization.backend.web_viewer_server import ProcessController, VRTcpServer, ViewerState, make_handler
from visualization.robot.vr_message_encoder import encode_s53_frame
from visualization.backend.test.synthetic_robot import use_synthetic_robot


def wait_until(predicate, timeout=1.0):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if predicate():
            return
        time.sleep(0.005)
    raise AssertionError("Timed out waiting for VR state")


class VRDeviceTests(unittest.TestCase):
    def setUp(self):
        use_synthetic_robot(self)
        self.state = ViewerState()
        self.state.transition("connect_devices")
        self.connected = threading.Event()
        self.server = VRTcpServer(self.state, self.connected, host="127.0.0.1", port=0)
        self.server.start()
        self.addCleanup(self.server.stop)
        self.address = self.server._listener.getsockname()

    def connect(self):
        client = socket.create_connection(self.address, timeout=1.0)
        self.addCleanup(client.close)
        wait_until(lambda: self.state.snapshot()["components"]["vr"] == "CONNECTED")
        self.assertTrue(self.connected.is_set())
        return client

    def assert_no_data(self, client):
        client.settimeout(0.05)
        with self.assertRaises(socket.timeout):
            client.recv(4096)

    def receive_frame(self, client):
        client.settimeout(1.0)
        payload = b""
        while b"\n" not in payload:
            payload += client.recv(4096)
        return json.loads(payload.split(b"\n", 1)[0])

    def test_listens_before_any_action_and_connects_without_sending(self):
        snapshot = self.state.snapshot()
        self.assertEqual(snapshot["components"]["vr"], "WAITING_FOR_CONNECTION")
        self.assertFalse(self.connected.is_set())
        self.assert_no_data(self.connect())

    def test_explicit_legacy_commands_keep_comma_and_newline_format(self):
        client = self.connect()
        for length in (40, 41):
            command = [float(index) / 10 for index in range(length)]
            self.server.send_robot_frame(command)
            payload = b""
            client.settimeout(1.0)
            while b"\n" not in payload:
                payload += client.recv(4096)
            self.assertEqual(payload, (", ".join(str(v) for v in command) + "\n").encode())

    def test_idle_disconnect_allows_reconnection_without_old_frames(self):
        # Submitting while no client is connected must never queue stale poses.
        self.server.send_robot_frame([0.0] * 40)
        client = self.connect()
        self.assert_no_data(client)
        client.close()
        wait_until(lambda: not self.connected.is_set())
        wait_until(lambda: self.state.snapshot()["components"]["vr"] == "WAITING_FOR_CONNECTION")
        self.server.send_robot_frame([1.0] * 40)
        second = self.connect()
        self.assert_no_data(second)

    def test_queued_legacy_frames_are_sent_in_order(self):
        client = self.connect()
        for index in range(20):
            self.server.send_robot_frame([float(index)] * 40)
        payload = b""
        client.settimeout(1.0)
        while payload.count(b"\n") < 20:
            payload += client.recv(4096)
        self.assertEqual([float(line.split(b",")[0]) for line in payload.splitlines()], list(range(20)))


    def test_stop_releases_port_and_can_listen_again(self):
        client = self.connect()
        self.server.stop()
        self.assertFalse(self.connected.is_set())
        self.assertEqual(self.state.snapshot()["components"]["vr"], "STOPPED")
        client.settimeout(1.0)
        self.assertEqual(client.recv(1), b"")
        restarted = VRTcpServer(self.state, self.connected, host="127.0.0.1", port=self.address[1])
        restarted.start()
        self.addCleanup(restarted.stop)
        self.assertEqual(restarted._listener.getsockname(), self.address)

    def test_start_and_preconversion_do_not_send_until_play(self):
        original = self.server._listener
        self.server.start()
        self.assertIs(self.server._listener, original)
        client = self.connect()
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "motion.json"
            path.write_text(json.dumps(motion_frames()))
            action = RobotMotionManager(transport=self.server)
            action.load(path)
            action.update(self.state)
            action.seek(1)
            action.update(self.state)
        self.assertEqual(self.state.snapshot()["robot"]["source"], "s53_motion")
        self.assert_no_data(client)

    def test_port_conflict_reports_error_without_replacing_listener(self):
        other = VRTcpServer(self.state, threading.Event(), host="127.0.0.1", port=self.address[1])
        with self.assertRaisesRegex(RuntimeError, "VR TCP"):
            other.start()
        self.assertIsNone(other._thread)
        self.assert_no_data(self.connect())

    def test_invalid_commands_are_rejected(self):
        for command in ([0] * 39, [float("nan")] * 40, [[0] * 40]):
            with self.subTest(command=command), self.assertRaises(ValueError):
                self.server.send_robot_frame(command)

    def test_load_then_play_http_routes_send_converted_json_and_expose_diagnostics(self):
        client = self.connect()
        controller = Mock()
        controller.debug_snapshot.return_value = {"robot_running": False}
        action = RobotMotionManager(transport=self.server)
        controller.vr_transport = self.server
        handler = make_handler(self.state, controller, Mock(), PlaybackManager(), action)
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "motion.json"
            path.write_text(json.dumps(motion_frames()))
            data = json.dumps({"filename": path.name}).encode()
            connection = MemoryConnection(
                f"POST /api/robot-motion/load HTTP/1.0\r\nContent-Length: {len(data)}\r\n\r\n".encode() + data
            )
            with patch("visualization.backend.web_viewer_server.S53_MOTION_DIR", path.parent):
                handler(connection, ("127.0.0.1", 1), Mock())
            self.assertIn(b"200 OK", connection.output.getvalue())
            loaded = json.loads(connection.output.getvalue().split(b"\r\n\r\n", 1)[1])
            self.assertFalse(loaded["robot_motion"]["playing"])
            self.assertEqual(loaded["robot_motion"]["position_seconds"], 0)
            self.assertEqual(self.state.snapshot()["robot"]["frame_index"], 150)
            self.assert_no_data(client)
            data = b"{}"
            connection = MemoryConnection(
                f"POST /api/robot-motion/play HTTP/1.0\r\nContent-Length: {len(data)}\r\n\r\n".encode() + data
            )
            handler(connection, ("127.0.0.1", 1), Mock())
            self.assertIn(b"200 OK", connection.output.getvalue())
            controller.send_robot_frame.assert_not_called()
            frame = self.receive_frame(client)
            self.assertEqual(frame["frame_index"], 150)
            self.assertEqual(frame["root_position_unity"], [-2, 0.9, 1])
            self.assertEqual(frame["root_rotation_unity_xyzw"], [0, 0, 0, 1])
            self.assertEqual(len(frame["joint_angles_rad"]), 27)
            self.assertEqual(self.state.snapshot()["robot"]["frame_index"], frame["frame_index"])
            wait_until(lambda: self.server.status()["sent_frames"] == 1)
            connection = MemoryConnection(b"GET /api/vr/status HTTP/1.0\r\n\r\n")
            handler(connection, ("127.0.0.1", 1), Mock())
            body = json.loads(connection.output.getvalue().split(b"\r\n\r\n", 1)[1])
            self.assertEqual(body["vr"]["last_frame"], frame)
            self.assertEqual(body["vr"]["action"]["fps"], 30)

    def test_expired_and_cancelled_batches_never_reach_client(self):
        client = self.connect()
        command = [0, 0, 1, 0, 0, 0, 1] + [0] * 33
        payload = encode_s53_frame(0, command)
        token = self.server.begin_action("motion.json", 60)
        self.server.send_action_frame(payload, token, 0, time.monotonic() - 1)
        wait_until(lambda: self.server.status()["dropped_frames"] == 1)
        self.assert_no_data(client)
        self.server.cancel_action(token)
        self.assertFalse(self.server.send_action_frame(payload, token, 0))
        self.assert_no_data(client)

    def test_pause_resume_keeps_position_and_uses_new_transport_batch(self):
        client = self.connect()
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "motion.json"
            path.write_text(json.dumps(motion_frames()))
            action = RobotMotionManager(transport=self.server)
            action.load(path)
            action.play()
            action.update(self.state)
            self.assertEqual(self.receive_frame(client)["frame_index"], 150)
            action.seek(0.4)
            action.update(self.state)
            self.receive_frame(client)
            paused = action.pause()["position_seconds"]
            self.assert_no_data(client)
            self.assertEqual(action.status()["position_seconds"], paused)
            action.play()
            action.update(self.state)
            self.assertEqual(self.receive_frame(client)["frame_index"], 150)
            self.assertGreaterEqual(action.status()["position_seconds"], 0.4)
            self.assertLess(action.status()["position_seconds"], 0.7)

    def test_synthetic_motion_matches_actual_tcp_bytes(self):
        client = self.connect()
        # Keep the wire integration test independent of private recordings.
        source = [
            {"frame_index": index, "root_pos": [float(index), 2.0, 3.0],
             "root_quat_xyzw": [0.0, 0.0, 0.0, 1.0], "joint_pos": [index / 10] * 27}
            for index in range(5)
        ]
        reference = [
            (json.dumps({
                "frame_index": index,
                "root_position_unity": [-2.0, 3.0, float(index)],
                "root_rotation_unity_xyzw": [0.0, -0.0, -0.0, 1.0],
                "joint_angles_rad": [index / 10] * 27,
            }, separators=(",", ":")) + "\n").encode("utf-8")
            for index in range(5)
        ]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "sample.json"
            path.write_text(json.dumps(source))
            action = RobotMotionManager(transport=self.server)
            action.load(path)
            action.play()
            action.pause()
            for index, expected in enumerate(reference):
                action.seek(index / 30)
                action.update(self.state)
                payload = b""
                client.settimeout(1)
                while b"\n" not in payload:
                    payload += client.recv(4096)
                self.assertEqual(payload, expected)
                self.assertEqual(self.state.snapshot()["robot"]["frame_index"], index)
            self.assertEqual(action.status()["fps"], 30)

    def test_device_http_button_starts_real_listener_without_action_process(self):
        # Use a second real server, but replace only PICO process startup so
        # the connection route can be verified without hardware or GPU models.
        state = ViewerState()
        with patch("visualization.backend.web_viewer_server.multiprocessing.Queue", side_effect=lambda **kw: queue.Queue()), \
             patch("visualization.backend.web_viewer_server.multiprocessing.Event", side_effect=threading.Event):
            controller = ProcessController(state, Mock())
        controller._vr_server = VRTcpServer(state, controller._vr_connected_event, host="127.0.0.1", port=0)
        self.addCleanup(controller.stop)
        ready = threading.Event()
        ready.set()
        pico = Mock()
        pico.is_alive.return_value = True
        controller._mocap_proc = pico
        handler = make_handler(state, controller, Mock(), PlaybackManager())
        connection = MemoryConnection(b"POST /api/connect_devices HTTP/1.0\r\nContent-Length: 2\r\n\r\n{}")
        with patch.object(controller, "_ensure_mocap_listener_locked", return_value=ready):
            handler(connection, ("127.0.0.1", 1), Mock())
        self.assertIn(b"200 OK", connection.output.getvalue())
        self.assertFalse(hasattr(controller, "_robot_proc"))
        address = controller._vr_server._listener.getsockname()
        client = socket.create_connection(address, timeout=1.0)
        self.addCleanup(client.close)
        self.assertTrue(controller._vr_connected_event.wait(timeout=1.0))
        self.assert_no_data(client)
        pico.is_alive.return_value = False


class VRReadinessTests(unittest.TestCase):
    def test_vr_can_connect_before_pico_is_ready(self):
        state = ViewerState()
        state.transition("connect_devices")
        state.handle_vr_event({"event": "vr_connected", "addr": ["127.0.0.1", 1]})
        self.assertEqual(state.snapshot()["system_status"], "CONNECTING")
        state.mark_mocap_running()
        self.assertEqual(state.snapshot()["system_status"], "READY")
        state.handle_vr_event({"event": "vr_disconnected"})
        self.assertEqual(state.snapshot()["system_status"], "WAITING_FOR_VR")
        state.handle_vr_event({"event": "vr_connected"})
        self.assertEqual(state.snapshot()["system_status"], "READY")





if __name__ == "__main__":
    unittest.main()
