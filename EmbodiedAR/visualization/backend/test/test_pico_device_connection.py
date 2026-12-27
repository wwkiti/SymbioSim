"""Pico-only device lifecycle and HTTP connection entry checks."""

import json
import queue
import unittest
from unittest.mock import Mock, patch

from visualization.backend.playback_manager import PlaybackManager
from visualization.backend.test.test_robot_motion_playback import MemoryConnection
from visualization.backend.web_viewer_server import (
    ProcessController, ViewerState, _pico_mocap_entry, make_handler,
)


class PicoConnectionTests(unittest.TestCase):
    def setUp(self):
        self.state = ViewerState()
        self.ready = Mock()
        self.ready.wait.return_value = True
        self.processes = []

        def make_process(**kwargs):
            process = Mock()
            process.is_alive.return_value = True
            process.terminate.side_effect = lambda: setattr(process.is_alive, "return_value", False)
            process.pid = 123
            self.processes.append(process)
            return process

        for name, kwargs in (
            ("Queue", {"side_effect": lambda **options: queue.Queue(options.get("maxsize", 0))}),
            ("Event", {"side_effect": lambda: self.ready}),
            ("Process", {"side_effect": make_process}),
        ):
            patcher = patch(f"visualization.backend.web_viewer_server.multiprocessing.{name}", **kwargs)
            mocked = patcher.start()
            self.addCleanup(patcher.stop)
            setattr(self, name.lower() + "_factory", mocked)
        vr_patcher = patch("visualization.backend.web_viewer_server.VRTcpServer")
        self.vr_factory = vr_patcher.start()
        self.addCleanup(vr_patcher.stop)
        self.vr_server = self.vr_factory.return_value
        self.controller = ProcessController(self.state, Mock())

    def test_only_pico_listener_starts_even_with_old_environment_flag(self):
        with patch.dict("os.environ", {"PICO_TRACKER_ENABLED": "0"}):
            self.controller.connect_devices()
        self.assertIs(self.process_factory.call_args.kwargs["target"], _pico_mocap_entry)
        self.ready.wait.assert_called_once_with(timeout=5.0)
        self.processes[0].start.assert_called_once()
        self.vr_server.start.assert_called_once()
        self.vr_server.send_robot_frame.assert_not_called()
        self.controller.connect_devices()
        self.assertEqual(self.process_factory.call_count, 1)

    def test_stop_and_reconnect_discard_old_events_and_replace_readiness(self):
        self.controller.connect_devices()
        old = self.processes[0]
        self.controller._device_event_queue.put({"event": "listener_connected"})
        self.controller.stop()
        self.vr_server.stop.assert_called_once()
        old.terminate.assert_called_once()
        self.assertFalse(self.controller.debug_snapshot()["mocap_running"])
        self.assertEqual(self.controller.poll_background_events(), [])
        previous_ready = self.ready
        self.ready = Mock()
        self.ready.wait.return_value = True
        self.controller.connect_devices()
        self.assertIsNot(self.controller._mocap_ready_event, previous_ready)
        self.assertEqual(self.process_factory.call_count, 2)

    def test_failed_listener_is_stopped_and_reports_pico_error(self):
        self.ready.wait.return_value = False
        with self.assertRaisesRegex(RuntimeError, "PICO"):
            self.controller.connect_devices()
        self.assertIsNone(self.controller._mocap_proc)
        self.assertIsNone(self.controller._mocap_ready_event)
        self.vr_server.stop.assert_called_once()


    def test_pico_connection_events_make_device_ready(self):
        self.state.transition("connect_devices")
        self.state.mark_device_waiting("0.0.0.0", 10086)
        self.state.mark_device_connected(["192.168.1.20", 50000])
        self.state.mark_mocap_warmup(1, 1)
        self.state.mark_mocap_running()
        snapshot = self.state.snapshot()
        self.assertEqual(snapshot["system_status"], "WAITING_FOR_VR")
        self.state.handle_vr_event({"event": "vr_connected"})
        self.assertEqual(self.state.snapshot()["system_status"], "READY")
        self.assertEqual(snapshot["components"]["pico"], "CONNECTED")
        self.assertEqual(snapshot["components"]["mocap"], "READY")
        self.assertNotIn("radar", snapshot["components"])
        self.assertNotIn("input_points", snapshot["runtime"])
        self.state.force_status("DISCONNECTED")
        self.assertEqual(self.state.snapshot()["components"]["pico"], "STOPPED")

    def test_connection_http_route_and_removed_radar_alias(self):
        controller = Mock()
        handler = make_handler(self.state, controller, Mock(), PlaybackManager())
        for route, expected in (("/api/connect_radar", b"404"), ("/api/connect_devices", b"200")):
            connection = MemoryConnection(f"POST {route} HTTP/1.0\r\nContent-Length: 2\r\n\r\n{{}}".encode())
            handler(connection, ("127.0.0.1", 1), Mock())
            header, body = connection.output.getvalue().split(b"\r\n\r\n", 1)
            self.assertIn(expected, header)
            self.assertEqual(json.loads(body)["ok"], expected == b"200")
        controller.connect_devices.assert_called_once()

    def test_removed_phc_interaction_routes_are_unavailable(self):
        controller = Mock()
        handler = make_handler(self.state, controller, Mock(), PlaybackManager())
        for route in ("/api/start_interaction", "/api/start_robot_interaction", "/api/interaction-label"):
            connection = MemoryConnection(f"POST {route} HTTP/1.0\r\nContent-Length: 2\r\n\r\n{{}}".encode())
            handler(connection, ("127.0.0.1", 1), Mock())
            header, _ = connection.output.getvalue().split(b"\r\n\r\n", 1)
            self.assertIn(b"404", header)
        controller.connect_devices.assert_not_called()


if __name__ == "__main__":
    unittest.main()
