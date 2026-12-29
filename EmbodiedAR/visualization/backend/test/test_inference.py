"""Default startup, dependency fallback and stale prediction regression tests."""
import contextlib
import io
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from visualization.inference import ASSETS
from visualization.run_web_viewer_only import _parse_args


class InferenceTests(unittest.TestCase):
    def test_default_viewer_does_not_probe_optional_modules(self):
        with patch("sys.argv", ["viewer", "--pico"]), patch(
            "visualization.run_web_viewer_only.find_spec", side_effect=AssertionError
        ):
            self.assertIsNone(_parse_args().infer)

    def test_missing_weights_or_packages_disable_inference_only(self):
        with tempfile.TemporaryDirectory() as directory, patch(
            "sys.argv", ["viewer", "--infer", "Handshake", "--infer-vr", "--inference-root", directory]
        ), contextlib.redirect_stderr(io.StringIO()) as log:
            self.assertIsNone(_parse_args().infer)
            self.assertIn("last(4).ckpt", log.getvalue())
            for name in ASSETS:
                path = Path(directory) / name
                path.parent.mkdir(exist_ok=True, parents=True)
                path.touch()
            with patch("visualization.run_web_viewer_only.find_spec", return_value=None):
                options = _parse_args()
            self.assertIsNone(options.infer)
            self.assertFalse(options.infer_vr)
            self.assertIn("diffusers", log.getvalue())

    def test_drop_old_tracking_and_send_only_when_requested(self):
        from visualization.inference.stream import InferenceStream

        stream = InferenceStream.__new__(InferenceStream)
        stream.key = (123, 9)
        stream.index = 0
        stream.transport = stream.token = None
        stream.action = "Handshake"
        state, exporter = Mock(), Mock()
        msg = dict(key=stream.key, timestamp=time.monotonic() - 1, command=[0.] * 6 + [1.] + [0.] * 33)
        stream.publish(msg, 123, state, exporter, {})
        msg["timestamp"] = time.monotonic()
        stream.publish(msg, 124, state, exporter, {})
        stream.publish(dict(msg, key=(123, 8)), 123, state, exporter, {})
        state.update_robot.assert_not_called()
        stream.publish(msg, 123, state, exporter, {})
        state.update_robot.assert_called_once()
        stream.transport = Mock()
        stream.publish(msg, 123, state, exporter, {})
        stream.transport.send_action_frame.assert_called_once()
