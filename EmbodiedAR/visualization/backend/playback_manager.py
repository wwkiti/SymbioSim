"""Read-only, seekable playback state for recorded web viewer motions."""

import bisect
import copy
import gzip
import json
import math
import threading
import time
from pathlib import Path

from visualization.backend.recording_manager import RECORDINGS_DIR


class PlaybackManager:
    """Keeps playback data separate from the live ``ViewerState`` data."""

    def __init__(self, recordings_dir=RECORDINGS_DIR):
        self._recordings_dir = Path(recordings_dir)
        self._lock = threading.Lock()
        self._loaded = None
        self._mode = "live"
        self._position_seconds = None
        self._base_position_seconds = 0.0
        self._play_started_monotonic = None
        self._is_playing = False
        self._speed = 1.0
        self._playback_state = None

    def load(self, filename):
        path = self._resolve_recording_path(filename)
        try:
            with gzip.open(path, "rt", encoding="utf-8") as source:
                payload = json.load(source)
        except (OSError, ValueError, json.JSONDecodeError) as exc:
            raise RuntimeError(f"Could not load recording '{filename}': {exc}")

        schema_version = payload.get("schema_version")
        if isinstance(schema_version, bool) or not isinstance(schema_version, int) or schema_version != 2:
            raise RuntimeError(
                f"Unsupported recording schema_version={schema_version!r}; playback requires schema_version=2."
            )

        axes = {}
        for key in ("human_action_frames", "human_mesh_frames", "robot_frames"):
            frames = self._validated_frames(payload, key)
            axes[key] = {
                "frames": frames,
                # Build once at load time. Seek then uses bisect directly on
                # this precomputed axis instead of rebuilding timestamps.
                "times": [frame["time"] for frame in frames],
            }
        duration = payload.get("duration_seconds")
        if not isinstance(duration, (int, float)) or not math.isfinite(duration) or duration < 0:
            duration = max(
                (axis["times"][-1] for axis in axes.values() if axis["times"]),
                default=0.0,
            )

        recording_id = payload.get("recording_id")
        if not isinstance(recording_id, str) or not recording_id:
            recording_id = path.name[:-len(".json.gz")]
        loaded = {
            "recording_id": recording_id,
            "filename": path.name,
            "schema_version": payload.get("schema_version"),
            "started_at": payload.get("started_at"),
            "duration_seconds": float(duration),
            "human_metadata": copy.deepcopy(payload.get("human_metadata") or {}),
            "axes": axes,
            "robot_track": self._prepare_robot_track(recording_id, payload),
        }
        return self._activate_loaded(loaded)

    def _activate_loaded(self, loaded):
        with self._lock:
            self._loaded = loaded
            self._mode = "playback"
            self._is_playing = False
            self._speed = 1.0
            self._base_position_seconds = 0.0
            self._play_started_monotonic = None
            self._seek_locked(0.0)
            return self._status_locked()

    def seek(self, position_seconds):
        if not isinstance(position_seconds, (int, float)) or isinstance(position_seconds, bool) or not math.isfinite(position_seconds):
            raise RuntimeError("Playback seek time must be a finite number of seconds.")
        with self._lock:
            if self._loaded is None:
                raise RuntimeError("No recording is loaded.")
            if self._mode != "playback":
                raise RuntimeError("Playback is not active; load a recording before seeking.")
            # Treat external API input defensively: finite values are clamped
            # to the loaded recording's valid time interval before selection.
            clamped_position = max(0.0, min(float(position_seconds), self._loaded["duration_seconds"]))
            self._seek_locked(clamped_position)
            return self._status_locked()

    def play(self):
        with self._lock:
            self._require_playback_locked()
            self._advance_locked()
            if self._position_seconds >= self._loaded["duration_seconds"]:
                return self._status_locked()
            self._is_playing = True
            self._base_position_seconds = self._position_seconds
            self._play_started_monotonic = time.monotonic()
            return self._status_locked()

    def pause(self):
        with self._lock:
            self._require_playback_locked()
            self._advance_locked()
            self._is_playing = False
            self._base_position_seconds = self._position_seconds
            self._play_started_monotonic = None
            return self._status_locked()

    def stop(self):
        with self._lock:
            self._require_playback_locked()
            self._is_playing = False
            self._play_started_monotonic = None
            self._seek_locked(0.0)
            return self._status_locked()

    def set_speed(self, speed):
        if not isinstance(speed, (int, float)) or isinstance(speed, bool) or speed not in (0.5, 1, 2):
            raise RuntimeError("Playback speed must be one of: 0.5, 1, 2.")
        with self._lock:
            self._require_playback_locked()
            self._advance_locked()
            self._speed = float(speed)
            if self._is_playing:
                self._base_position_seconds = self._position_seconds
                self._play_started_monotonic = time.monotonic()
            return self._status_locked()

    def exit(self):
        with self._lock:
            self._mode = "live"
            self._position_seconds = None
            self._base_position_seconds = 0.0
            self._play_started_monotonic = None
            self._is_playing = False
            self._playback_state = None
            return self._status_locked()

    def status(self):
        with self._lock:
            self._advance_locked()
            return self._status_locked()

    def is_playback_active(self):
        with self._lock:
            return self._mode == "playback"

    def apply_to_live_snapshot(self, live_snapshot):
        """Return live state unchanged, or a /state-compatible playback view."""
        with self._lock:
            self._advance_locked()
            if self._mode != "playback" or self._playback_state is None:
                return live_snapshot
            playback_state = copy.deepcopy(self._playback_state)

        snapshot = copy.deepcopy(live_snapshot)
        snapshot["timestamp"] = time.time()
        snapshot["human"] = playback_state["human"]
        snapshot["robot"] = self._robot_with_live_model(playback_state["robot"], live_snapshot.get("robot"))
        self._update_playback_diff(snapshot)
        return snapshot

    def _seek_locked(self, position_seconds, *, reset_clock=True):
        duration = self._loaded["duration_seconds"]
        position_seconds = max(0.0, min(position_seconds, duration))
        axes = self._loaded["axes"]
        action = self._frame_at_or_before(axes["human_action_frames"], position_seconds)
        mesh = self._frame_at_or_before(axes["human_mesh_frames"], position_seconds)
        robot_track = self._loaded["robot_track"]
        robot = (robot_track.sample(position_seconds) if robot_track is not None
                 else self._frame_at_or_before(axes["robot_frames"], position_seconds))
        self._position_seconds = position_seconds
        if reset_clock:
            self._base_position_seconds = position_seconds
            if self._is_playing:
                self._play_started_monotonic = time.monotonic()
        self._playback_state = {
            "human": self._build_human_state(action, mesh, self._loaded["human_metadata"]),
            "robot": self._build_robot_state(robot),
        }

    @staticmethod
    def _frame_at_or_before(axis, position_seconds):
        """Use a precomputed axis to select the closest frame with clamp edges."""
        frames = axis["frames"]
        times = axis["times"]
        if not frames:
            return None
        index = bisect.bisect_right(times, position_seconds) - 1
        # A non-empty axis always contributes a state: before its first sample
        # use the first frame, and after its last sample use the final frame.
        index = max(0, min(index, len(frames) - 1))
        return frames[index]

    def _advance_locked(self):
        if self._loaded is None or not self._is_playing:
            return
        elapsed = time.monotonic() - self._play_started_monotonic
        position = self._base_position_seconds + elapsed * self._speed
        duration = self._loaded["duration_seconds"]
        if position >= duration:
            self._is_playing = False
            self._play_started_monotonic = None
            self._seek_locked(duration)
            return
        # Keep FK sampling time from accumulating as playback drift on each poll.
        self._seek_locked(position, reset_clock=False)

    def _require_playback_locked(self):
        if self._loaded is None:
            raise RuntimeError("No recording is loaded.")
        if self._mode != "playback":
            raise RuntimeError("Playback is not active; load a recording before controlling it.")

    @staticmethod
    def _build_human_state(action_frame, mesh_frame, metadata):
        if action_frame is None and mesh_frame is None:
            return None
        return {
            "kp": None,
            "pose": None if action_frame is None else copy.deepcopy(action_frame.get("pose")),
            "shape": copy.deepcopy(metadata.get("shape")),
            "trans": None if action_frame is None else copy.deepcopy(action_frame.get("trans")),
            "joints": None,
            "smpl_joints": None if mesh_frame is None else copy.deepcopy(mesh_frame.get("smpl_joints")),
            "vertices": None if mesh_frame is None else copy.deepcopy(mesh_frame.get("vertices")),
            "faces": copy.deepcopy(metadata.get("faces")),
            "mesh_clear": mesh_frame is None,
            "mesh_seq": (
                mesh_frame.get("mesh_seq")
                if mesh_frame is not None
                else action_frame.get("mesh_seq")
            ),
        }

    @staticmethod
    def _prepare_robot_track(recording_id, payload):
        frames = payload["robot_frames"]
        links = frames[0].get("links") if frames else None
        if not links or payload.get("retargeting"):
            return None
        shoulder = links.get("zarm_l1_link")
        legacy = ("waist_yaw_link" not in links and "base_link" in links
                  and isinstance(shoulder, dict) and shoulder.get("parent") == "base_link")
        # This first S53 export baked old wrist angles into the new axes.
        early_wave = recording_id == "Wave-20260912-162432" and "waist_yaw_link" in links
        if not legacy and not early_wave:
            return None

        from visualization.robot.recording_retarget import S53RecordingTrack
        try:
            return S53RecordingTrack(frames, recording_id, payload["human_mesh_frames"])
        except (KeyError, TypeError, ValueError, IndexError, OSError) as exc:
            raise RuntimeError(f"Could not retarget robot recording to S53: {exc}") from exc

    @staticmethod
    def _build_robot_state(robot_frame):
        if robot_frame is None:
            return None
        root = copy.deepcopy(robot_frame.get("root"))
        links = PlaybackManager._normalize_robot_links(robot_frame.get("links"))
        command = robot_frame.get("return_chr")
        if not isinstance(command, list) or len(command) != 40:
            command = None
        return {
            "return_chr": command,
            "root_pos": None if root is None else copy.deepcopy(root.get("position")),
            "root_quat_wxyz": None if root is None else copy.deepcopy(root.get("quaternion_wxyz")),
            "dof": None if command is None else command[13:],
            "source": "playback",
            "updated_at": time.time(),
            "frame_time": robot_frame["time"],
            "root": root,
            "links": links,
            "model": None,
        }

    @staticmethod
    def _normalize_robot_links(links):
        """Bridge link names from recordings made with the previous robot.

        Partial recordings may have too few transforms for retargeting.
        S42/S43 and S53 share the leg and arm link names, but
        S53 adds a waist link and uses different fixed head link names.  Keep
        existing transforms untouched and fill only missing S53 names from
        their closest semantic equivalents in legacy recordings.
        """
        if not isinstance(links, dict):
            return links

        normalized = copy.deepcopy(links)
        aliases = {
            "waist_yaw_link": ("waist_yaw_link", "base_link"),
            "zhead_1_link": ("zhead_1_link", "neck_motor"),
            "zhead_2_link": ("zhead_2_link", "head"),
            "camera_base": ("camera_base", "camera"),
            "head_rader": ("head_rader", "radar"),
            "waist_camera": ("waist_camera", "base_link"),
        }
        for target, candidates in aliases.items():
            if target in normalized:
                continue
            for candidate in candidates:
                source = normalized.get(candidate)
                if source is not None:
                    normalized[target] = copy.deepcopy(source)
                    break
        return normalized

    @staticmethod
    def _robot_with_live_model(playback_robot, live_robot):
        if playback_robot is None:
            return None
        playback_robot["model"] = None if live_robot is None else copy.deepcopy(live_robot.get("model"))
        return playback_robot

    @staticmethod
    def _update_playback_diff(snapshot):
        human = snapshot.get("human")
        robot = snapshot.get("robot")
        if human is None or robot is None or human.get("trans") is None or robot.get("root_pos") is None:
            snapshot["debug"]["human_robot_diff"] = None
            return
        try:
            snapshot["debug"]["human_robot_diff"] = [
                float(human["trans"][index]) - float(robot["root_pos"][index])
                for index in range(3)
            ]
        except (IndexError, TypeError, ValueError):
            snapshot["debug"]["human_robot_diff"] = None

    def _status_locked(self):
        if self._loaded is None:
            return {
                "mode": "live",
                "loaded": False,
                "position_seconds": None,
                "playing": False,
                "speed": self._speed,
            }
        axes = self._loaded["axes"]
        return {
            "mode": self._mode,
            "loaded": True,
            "recording_id": self._loaded["recording_id"],
            "filename": self._loaded["filename"],
            "schema_version": self._loaded["schema_version"],
            "started_at": self._loaded["started_at"],
            "duration_seconds": self._loaded["duration_seconds"],
            "position_seconds": self._position_seconds,
            "playing": self._is_playing,
            "speed": self._speed,
            "human_action_frame_count": len(axes["human_action_frames"]["frames"]),
            "human_mesh_frame_count": len(axes["human_mesh_frames"]["frames"]),
            "robot_frame_count": len(axes["robot_frames"]["frames"]),
        }

    def _resolve_recording_path(self, filename):
        if not isinstance(filename, str) or not filename:
            raise RuntimeError("Playback load requires a recording filename.")
        candidate = Path(filename)
        if candidate.name != filename or not filename.endswith(".json.gz"):
            raise RuntimeError("Recording filename must name a .json.gz file in visualization/recordings.")
        recordings_dir = self._recordings_dir.resolve()
        path = (recordings_dir / filename).resolve()
        if path.parent != recordings_dir or not path.is_file():
            raise RuntimeError(f"Recording not found: {filename}")
        return path

    @staticmethod
    def _validated_frames(payload, key):
        frames = payload.get(key)
        if not isinstance(frames, list):
            raise RuntimeError(f"Recording is missing required '{key}' frames.")
        previous_time = -1.0
        for frame in frames:
            if not isinstance(frame, dict):
                raise RuntimeError(f"Recording contains an invalid frame in '{key}'.")
            if key == "robot_frames" and any(
                frame.get(k) is not None and not isinstance(frame[k], dict) for k in ("root", "links")
            ):
                raise RuntimeError("Recording contains an invalid robot pose.")
            frame_time = frame.get("time")
            if not isinstance(frame_time, (int, float)) or isinstance(frame_time, bool) or not math.isfinite(frame_time) or frame_time < previous_time:
                raise RuntimeError(f"Recording has non-monotonic or invalid timestamps in '{key}'.")
            previous_time = frame_time
        return frames
