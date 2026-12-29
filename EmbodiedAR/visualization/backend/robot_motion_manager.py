"""Run native S53 actions and VR output from one playback clock."""

import bisect
import math
import threading
import time
from pathlib import Path

from visualization.robot.s53_motion_loader import S53_FPS, load_s53_frames
from visualization.robot.vr_message_encoder import encode_s53_frame


class RobotMotionManager:
    def __init__(self, transport=None):
        self._lock = threading.Lock()
        self._transport = transport
        self._clear_locked()

    def _clear_locked(self):
        self._filename = None
        self._commands = []
        self._frames = []
        self._times = []
        self._indices = []
        self._vr_payloads = []
        self._fps = S53_FPS
        self._position = 0.0
        self._base_position = 0.0
        self._started_at = None
        self._playing = False
        self._speed = 1.0
        self._published_index = None
        self._token = None
        self._vr_enabled = False
        self._vr_status = "idle"
        self._last_sent_index = None

    def load(self, path, frame_index_fps=S53_FPS):
        commands, times, indices = load_s53_frames(path, frame_index_fps)
        from visualization.robot.robot_model import RobotLinkTransformExporter, URDF_PATH

        urdf_path = Path(__file__).resolve().parents[2] / URDF_PATH
        try:
            exporter = RobotLinkTransformExporter(urdf_path)
            frames = [exporter.export(command) for command in commands]
            payloads = [encode_s53_frame(index, command) for index, command in zip(indices, commands)]
        except Exception as exc:
            raise RuntimeError(f"无法准备 S53 动作：{exc}") from exc
        # Validate and precompute both representations before replacing an
        # existing action. Loading by itself never starts TCP transmission.
        with self._lock:
            self._cancel_transmission_locked()
            self._filename = Path(path).name
            self._commands, self._frames, self._times = commands, frames, times
            self._indices, self._vr_payloads = indices, payloads
            self._fps = frame_index_fps
            self._position = self._base_position = 0.0
            self._started_at = None
            self._playing = False
            self._speed = 1.0
            self._published_index = self._last_sent_index = None
            self._vr_enabled = False
            self._vr_status = "prepared"
            return self._status_locked()

    def unload(self):
        """Release the file and VR token without transmitting a reset pose."""
        with self._lock:
            self._cancel_transmission_locked()
            self._clear_locked()
            return self._status_locked()

    def play(self):
        with self._lock:
            self._require_loaded()
            self._advance_locked()
            if self._playing:
                return self._status_locked()
            if self._position >= self._times[-1]:
                self._position = 0.0
            self._start_transmission_locked()
            # Resume anchors the clock at the retained pause position; clearing
            # the transport queue never changes the action cache or position.
            self._base_position = self._position
            self._started_at = time.monotonic()
            self._playing = self._times[-1] > 0
            return self._status_locked()

    def pause(self):
        with self._lock:
            self._require_loaded()
            self._advance_locked()
            self._cancel_transmission_locked()
            self._playing = False
            self._started_at = None
            self._vr_status = "paused" if self._vr_enabled else "preview"
            return self._status_locked()

    def stop(self, reset_pose=True):
        with self._lock:
            was_enabled = self._vr_enabled
            self._cancel_transmission_locked()
            self._playing = False
            self._started_at = None
            self._position = self._base_position = 0.0
            if reset_pose and was_enabled and self._frames:
                self._start_transmission_locked()
                if self._token is not None:
                    # Match the Web stop control's return to the first pose.
                    # This is one positioning frame, never a resumed stream.
                    self._transport.send_action_frame(self._vr_payloads[0], self._token, self._indices[0])
            self._vr_enabled = False
            self._vr_status = "stopped"
            return self._status_locked()

    def seek(self, position):
        if (isinstance(position, bool) or not isinstance(position, (int, float))
                or not math.isfinite(position)):
            raise RuntimeError("动作定位时间必须是有限数值。")
        with self._lock:
            self._require_loaded()
            self._position = max(0.0, min(position, self._times[-1]))
            self._base_position = self._position
            if self._playing:
                self._started_at = time.monotonic()
            if self._vr_enabled:
                self._start_transmission_locked()
                if not self._playing and self._vr_enabled:
                    self._vr_status = "positioned"
            return self._status_locked()

    def set_speed(self, speed):
        if isinstance(speed, bool) or speed not in (0.5, 1, 2):
            raise RuntimeError("动作倍速只能为 0.5、1 或 2。")
        with self._lock:
            self._require_loaded()
            self._advance_locked()
            self._speed = float(speed)
            if self._vr_enabled and self._playing:
                self._start_transmission_locked()
            if self._playing:
                self._base_position = self._position
                self._started_at = time.monotonic()
            return self._status_locked()

    def status(self):
        with self._lock:
            self._advance_locked()
            return self._status_locked()

    def update(self, state):
        """Select one authoritative frame for both live state and VR output.

        The hub ticks independently of browser polling. A late tick selects
        the current pose rather than flooding VR with already expired poses.
        """
        with self._lock:
            if not self._frames:
                return
            self._advance_locked()
            if self._vr_enabled and self._token is not None and not self._transport.is_action_connected(self._token):
                self._playing = False
                self._started_at = None
                self._cancel_transmission_locked()
                self._vr_enabled = False
                self._vr_status = "disconnected"
            index = max(0, bisect.bisect_right(self._times, self._position) - 1)
            if index != self._published_index:
                state.update_robot(
                    self._commands[index], self._frames[index], source="s53_motion",
                    frame_index=self._indices[index],
                )
                self._published_index = index
            if self._vr_enabled and self._token is not None and index != self._last_sent_index:
                expires_at = None
                if self._playing and index + 1 < len(self._times):
                    expires_at = time.monotonic() + (self._times[index + 1] - self._position) / self._speed
                if self._transport.send_action_frame(
                    self._vr_payloads[index], self._token, self._indices[index], expires_at,
                ):
                    self._last_sent_index = index
                if index == len(self._frames) - 1 and not self._playing:
                    self._vr_status = "completed"

    def _start_transmission_locked(self):
        self._cancel_transmission_locked()
        if self._transport is not None:
            self._token = self._transport.begin_action(self._filename, self._fps)
        self._vr_enabled = self._token is not None
        self._last_sent_index = None
        self._vr_status = "sending" if self._vr_enabled else "preview"

    def _cancel_transmission_locked(self):
        if self._token is not None:
            self._transport.cancel_action(self._token)
        self._token = None

    def _require_loaded(self):
        if not self._frames:
            raise RuntimeError("请先加载 S53 动作文件。")

    def _advance_locked(self):
        if self._playing:
            self._position = min(
                self._times[-1],
                self._base_position + (time.monotonic() - self._started_at) * self._speed,
            )
            if self._position >= self._times[-1]:
                self._playing = False
                self._started_at = None

    def _status_locked(self):
        index = max(0, bisect.bisect_right(self._times, self._position) - 1) if self._times else None
        return {
            "loaded": bool(self._frames),
            "filename": self._filename,
            "playing": self._playing,
            "position_seconds": self._position,
            "duration_seconds": self._times[-1] if self._times else 0.0,
            "speed": self._speed,
            "fps": self._fps,
            "frame_index": self._indices[index] if index is not None else None,
            "robot_frame_count": len(self._frames),
            "vr_status": self._vr_status,
            "vr_transport": self._transport.status() if self._transport is not None else None,
        }
