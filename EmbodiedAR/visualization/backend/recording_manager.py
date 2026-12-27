"""Asynchronous recording of the web viewer's normalized motion state."""

import copy
import gzip
import json
import math
import queue
import threading
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np


RECORDINGS_DIR = Path(__file__).resolve().parent.parent / "recordings"
SCHEMA_VERSION = 2
_INDEX_SUFFIX = ".meta.json"
DEFAULT_TARGET_FPS = 30.0
DEFAULT_RECORDING_QUEUE_CAPACITY = 90


def _json_default(value):
    if isinstance(value, np.ndarray):
        return value.tolist()
    if isinstance(value, np.generic):
        return value.item()
    if isinstance(value, Path):
        return str(value)
    raise TypeError(f"Object of type {type(value).__name__} is not JSON serializable")


def _finite_json_value(value):
    """Produce standards-compliant JSON even if an upstream value contains NaN."""
    if isinstance(value, np.ndarray):
        return _finite_json_value(value.tolist())
    if isinstance(value, np.generic):
        return _finite_json_value(value.item())
    if isinstance(value, float):
        return value if math.isfinite(value) else None
    if isinstance(value, list):
        return [_finite_json_value(item) for item in value]
    if isinstance(value, tuple):
        return [_finite_json_value(item) for item in value]
    if isinstance(value, dict):
        return {key: _finite_json_value(item) for key, item in value.items()}
    return value


class RecordingManager:
    """Record human SMPL data on an independent, bounded 30 FPS pipeline.

    Preview mesh generation is deliberately outside this class and may coalesce
    work.  Recording never does: a monotonic-clock sampler creates jobs only
    for new poses, and a bounded FIFO queue explicitly counts overload drops.
    """

    def __init__(self, recordings_dir=RECORDINGS_DIR, *, target_fps=DEFAULT_TARGET_FPS,
                 queue_capacity=DEFAULT_RECORDING_QUEUE_CAPACITY,
                 smpl_generator_factory=None, clock=time.monotonic):
        if target_fps <= 0:
            raise ValueError("target_fps must be positive")
        if queue_capacity <= 0:
            raise ValueError("queue_capacity must be positive")
        self._recordings_dir = Path(recordings_dir)
        self._target_fps = float(target_fps)
        self._queue_capacity = int(queue_capacity)
        self._smpl_generator_factory = smpl_generator_factory
        self._clock = clock
        self._lock = threading.Lock()
        self._active = None
        self._saving = {}
        self._writer_threads = {}
        self._last_error = ""
        self._last_saved = None

    def start(self):
        with self._lock:
            self._reap_finished_threads_locked()
            if self._active is not None:
                raise RuntimeError("A recording is already active.")
            if self._saving:
                raise RuntimeError("A previous recording is still being saved; wait for saving to finish.")

            started_monotonic = self._clock()
            recording_id = self._new_recording_id()
            self._active = {
                "recording_id": recording_id,
                "started_monotonic": started_monotonic,
                "started_at": datetime.now(timezone.utc).isoformat(),
                "human_action_frames": [],
                "human_mesh_frames": [],
                "robot_frames": [],
                "human_metadata": {"shape": None, "faces": None},
                "latest_input": None,
                "input_seq": 0,
                "last_saved_fingerprint": None,
                "last_sampled_input_seq": 0,
                "queue": queue.Queue(maxsize=self._queue_capacity),
                "stop_event": threading.Event(),
                "stats": self._new_stats(),
            }
            self._active["scheduler_thread"] = threading.Thread(
                target=self._sampling_loop, args=(self._active,),
                name=f"recording-sampler-{recording_id}", daemon=False,
            )
            self._active["worker_thread"] = threading.Thread(
                target=self._recording_mesh_loop, args=(self._active,),
                name=f"recording-smpl-{recording_id}", daemon=False,
            )
            self._active["scheduler_thread"].start()
            self._active["worker_thread"].start()
            self._last_error = ""
            return self._active_status_locked()

    def stop(self):
        """Detach the recording and start a managed, non-daemon writer thread."""
        with self._lock:
            if self._active is None:
                raise RuntimeError("No recording is active.")
            recording = self._active
            self._active = None

        stopped_monotonic = self._clock()
        self._finish_recording_pipeline(recording)
        with self._lock:
            self._mark_recording_stopped_locked(recording, stopped_monotonic)
        self._start_writer(recording)
        return self.status()

    def submit_human_input(self, human_state):
        """Publish one estimated pose to the recorder; never blocks preview."""
        if human_state is None:
            return
        with self._lock:
            active = self._active
            if active is None:
                return
            metadata = active["human_metadata"]
            if metadata["shape"] is None and human_state.get("shape") is not None:
                metadata["shape"] = copy.deepcopy(human_state["shape"])
            active["input_seq"] += 1
            active["latest_input"] = {
                "seq": active["input_seq"],
                "received_monotonic": self._clock(),
                "pose": copy.deepcopy(human_state.get("pose")),
                "trans": copy.deepcopy(human_state.get("trans")),
                "shape": copy.deepcopy(human_state.get("shape")),
            }
            active["stats"]["input_frames"] += 1
            if human_state.get("pose") is not None:
                active["stats"]["pose_estimation_frames"] += 1


    def append_robot(self, robot_state):
        if robot_state is None:
            return
        with self._lock:
            active = self._active
            if active is None:
                return
            frame_time = self._clock() - active["started_monotonic"]
            active["robot_frames"].append(
                {
                    "time": frame_time,
                    "timestamp": frame_time,
                    "root": copy.deepcopy(robot_state.get("root")),
                    "links": copy.deepcopy(robot_state.get("links")),
                }
            )

    def status(self):
        with self._lock:
            self._reap_finished_threads_locked()
            if self._active is not None:
                return self._active_status_locked()
            saving = list(self._saving.values())
            return {
                "active": False,
                "state": "saving" if saving else "idle",
                "saving": copy.deepcopy(saving),
                "last_error": self._last_error,
                "last_saved": copy.deepcopy(self._last_saved),
            }

    def is_busy(self):
        """Whether recording owns the motion stream or is still saving it."""
        with self._lock:
            return self._active is not None or bool(self._saving)

    def list_recordings(self):
        self._recordings_dir.mkdir(parents=True, exist_ok=True)
        recordings = []
        for path in sorted(self._recordings_dir.glob("*.json.gz"), key=lambda item: item.stat().st_mtime, reverse=True):
            summary = self._load_recording_summary(path)
            if summary is not None:
                stat = path.stat()
                # Refresh filesystem-derived fields even when the compact index
                # was written before a later copy/move of the recording.
                summary["size_bytes"] = stat.st_size
                summary["modified_at"] = datetime.fromtimestamp(stat.st_mtime, timezone.utc).isoformat()
                recordings.append(summary)
        return recordings

    def delete_recording(self, filename):
        """Delete one saved recording and its compact metadata index."""
        if not isinstance(filename, str) or Path(filename).name != filename or not filename.endswith(".json.gz"):
            raise RuntimeError("Recording filename must name a .json.gz file in visualization/recordings.")

        path = (self._recordings_dir / filename).resolve()
        recordings_dir = self._recordings_dir.resolve()
        if path.parent != recordings_dir or not path.is_file():
            raise RuntimeError(f"Recording not found: {filename}")

        try:
            path.unlink()
            index_path = path.with_name(path.name + _INDEX_SUFFIX)
            if index_path.is_file():
                index_path.unlink()
        except OSError as exc:
            raise RuntimeError(f"Could not delete recording '{filename}': {exc}") from exc

    def shutdown(self):
        """Save an active recording, then wait for all pending writers safely."""
        with self._lock:
            recording = self._active
            self._active = None
        if recording is not None:
            stopped_monotonic = self._clock()
            self._finish_recording_pipeline(recording)
            with self._lock:
                self._mark_recording_stopped_locked(recording, stopped_monotonic)
            self._start_writer(recording)

        while True:
            with self._lock:
                threads = list(self._writer_threads.values())
            if not threads:
                return
            for thread in threads:
                thread.join()
            with self._lock:
                self._reap_finished_threads_locked()

    def _finish_recording_pipeline(self, recording):
        """Stop absolute-time sampling, drain accepted work, then stop worker."""
        recording["stop_event"].set()
        recording["scheduler_thread"].join()
        recording["queue"].join()
        recording["queue"].put(None)
        recording["worker_thread"].join()

    def _mark_recording_stopped_locked(self, recording, stopped_monotonic):
        recording["duration_seconds"] = stopped_monotonic - recording["started_monotonic"]
        recording["stopped_at"] = datetime.now(timezone.utc).isoformat()
        self._finalize_stats(recording)
        recording_id = recording["recording_id"]
        self._saving[recording_id] = self._recording_summary(recording, state="saving")

    def _start_writer(self, recording):
        recording_id = recording["recording_id"]
        thread = threading.Thread(
            target=self._write_recording,
            args=(recording,),
            name=f"recording-writer-{recording_id}",
            daemon=False,
        )
        with self._lock:
            self._writer_threads[recording_id] = thread
            # Start while the manager lock is held so status()/shutdown() never
            # observes a registered but not-yet-alive writer and reaps it early.
            thread.start()

    def _active_status_locked(self):
        active = self._active
        return {
            "active": True,
            "state": "recording",
            "recording_id": active["recording_id"],
            "started_at": active["started_at"],
            "elapsed_seconds": self._clock() - active["started_monotonic"],
            "human_frame_count": len(active["human_action_frames"]) + len(active["human_mesh_frames"]),
            "human_action_frame_count": len(active["human_action_frames"]),
            "human_mesh_frame_count": len(active["human_mesh_frames"]),
            "robot_frame_count": len(active["robot_frames"]),
            "recording_stats": self._live_stats(active),
            "saving": copy.deepcopy(list(self._saving.values())),
            "last_error": self._last_error,
            "last_saved": copy.deepcopy(self._last_saved),
        }

    def _recording_summary(self, recording, state="saved", size_bytes=None):
        action_count = len(recording["human_action_frames"])
        mesh_count = len(recording["human_mesh_frames"])
        return {
            "recording_id": recording["recording_id"],
            "filename": f"{recording['recording_id']}.json.gz",
            "state": state,
            "started_at": recording["started_at"],
            "stopped_at": recording.get("stopped_at"),
            "duration_seconds": recording.get("duration_seconds"),
            "human_frame_count": action_count + mesh_count,
            "human_action_frame_count": action_count,
            "human_mesh_frame_count": mesh_count,
            "robot_frame_count": len(recording["robot_frames"]),
            "recording_stats": copy.deepcopy(recording.get("recording_stats") or self._live_stats(recording)),
            "size_bytes": size_bytes,
        }

    def _new_recording_id(self):
        base = f"Recording-{datetime.now().strftime('%Y%m%d-%H%M%S')}"
        recording_id = base
        suffix = 1
        while (self._recordings_dir / f"{recording_id}.json.gz").exists():
            suffix += 1
            recording_id = f"{base}-{suffix}"
        return recording_id

    def _write_recording(self, recording):
        recording_id = recording["recording_id"]
        path = self._recordings_dir / f"{recording_id}.json.gz"
        payload = {
            "schema_version": SCHEMA_VERSION,
            "recording_id": recording_id,
            "started_at": recording["started_at"],
            "stopped_at": recording["stopped_at"],
            "duration_seconds": recording["duration_seconds"],
            "human_metadata": recording["human_metadata"],
            "recording_stats": recording["recording_stats"],
            "human_action_frames": recording["human_action_frames"],
            "human_mesh_frames": recording["human_mesh_frames"],
            "robot_frames": recording["robot_frames"],
        }
        try:
            self._recordings_dir.mkdir(parents=True, exist_ok=True)
            temp_path = path.with_suffix(path.suffix + ".tmp")
            with gzip.open(temp_path, "wt", encoding="utf-8") as output:
                json.dump(_finite_json_value(payload), output, default=_json_default, allow_nan=False, separators=(",", ":"))
            temp_path.replace(path)

            summary = self._recording_summary(recording, size_bytes=path.stat().st_size)
            index_path = path.with_name(path.name + _INDEX_SUFFIX)
            temp_index_path = index_path.with_suffix(index_path.suffix + ".tmp")
            with temp_index_path.open("w", encoding="utf-8") as output:
                json.dump(summary, output, allow_nan=False, separators=(",", ":"))
            temp_index_path.replace(index_path)
            with self._lock:
                self._saving.pop(recording_id, None)
                self._last_saved = summary
        except Exception as exc:
            print(f"[recording] failed to save {recording_id}: {exc}", flush=True)
            with self._lock:
                self._saving.pop(recording_id, None)
                self._last_error = f"Failed to save {recording_id}: {exc}"

    def _load_recording_summary(self, path):
        index_path = path.with_name(path.name + _INDEX_SUFFIX)
        try:
            if index_path.is_file():
                with index_path.open("r", encoding="utf-8") as source:
                    return json.load(source)
            # Compatibility fallback for files written before the compact index
            # existed.  New recordings never require decompressing a large mesh
            # payload merely to populate /api/recordings.
            with gzip.open(path, "rt", encoding="utf-8") as source:
                payload = json.load(source)
            human_frames = payload.get("human_frames", [])
            summary = {
                "recording_id": payload.get("recording_id", path.name[:-len(".json.gz")]),
                "filename": path.name,
                "state": "saved",
                "started_at": payload.get("started_at"),
                "stopped_at": payload.get("stopped_at"),
                "duration_seconds": payload.get("duration_seconds"),
                "human_frame_count": len(human_frames),
                "human_action_frame_count": len(human_frames),
                "human_mesh_frame_count": 0,
                "robot_frame_count": len(payload.get("robot_frames", [])),
                "size_bytes": path.stat().st_size,
                "recording_stats": payload.get("recording_stats"),
            }
            return summary
        except (OSError, ValueError, json.JSONDecodeError) as exc:
            print(f"[recording] failed to read recording index for {path}: {exc}", flush=True)
            return None

    def _reap_finished_threads_locked(self):
        self._writer_threads = {
            recording_id: thread
            for recording_id, thread in self._writer_threads.items()
            if thread.is_alive()
        }

    def _new_stats(self):
        return {
            "target_fps": self._target_fps,
            "input_frames": 0,
            "pose_estimation_frames": 0,
            "smpl_generated_frames": 0,
            "saved_frames": 0,
            "dropped_frames": 0,
            "duplicated_frames": 0,
            "mesh_missing_frames": 0,
            "missed_schedule_slots": 0,
            "queue_length_sum": 0,
            "queue_length_samples": 0,
            "max_queue_length": 0,
        }

    @staticmethod
    def _motion_fingerprint(sample):
        return json.dumps(
            {key: sample.get(key) for key in ("pose", "trans", "shape")},
            default=_json_default, sort_keys=True, separators=(",", ":"),
        )

    def _sampling_loop(self, recording):
        """Sample on an absolute monotonic-time grid; no accumulated sleeps."""
        period = 1.0 / self._target_fps
        next_deadline = recording["started_monotonic"]
        while not recording["stop_event"].is_set():
            now = self._clock()
            wait_seconds = next_deadline - now
            if wait_seconds > 0:
                recording["stop_event"].wait(wait_seconds)
                continue
            self._sample_once(recording, now)
            next_deadline += period
            now = self._clock()
            if next_deadline <= now:
                skipped = int((now - next_deadline) // period) + 1
                next_deadline += skipped * period
                with self._lock:
                    recording["stats"]["missed_schedule_slots"] += skipped

    def _sample_once(self, recording, sample_monotonic):
        with self._lock:
            if recording["stop_event"].is_set():
                return
            source = recording.get("latest_input")
            stats = recording["stats"]
            queue_size = recording["queue"].qsize()
            stats["queue_length_sum"] += queue_size
            stats["queue_length_samples"] += 1
            stats["max_queue_length"] = max(stats["max_queue_length"], queue_size)
            if source is None or source["seq"] == recording["last_sampled_input_seq"]:
                stats["duplicated_frames"] += 1
                return
            fingerprint = self._motion_fingerprint(source)
            recording["last_sampled_input_seq"] = source["seq"]
            if fingerprint == recording["last_saved_fingerprint"]:
                stats["duplicated_frames"] += 1
                return
            job = {
                "time": sample_monotonic - recording["started_monotonic"],
                "timestamp": sample_monotonic - recording["started_monotonic"],
                "sample_id": source["seq"],
                "fingerprint": fingerprint,
                "pose": source["pose"],
                "trans": source["trans"],
                "shape": source["shape"],
            }
            try:
                recording["queue"].put_nowait(job)
            except queue.Full:
                stats["dropped_frames"] += 1
                return
            recording["last_saved_fingerprint"] = fingerprint
            queue_size = recording["queue"].qsize()
            stats["queue_length_sum"] += queue_size
            stats["queue_length_samples"] += 1
            stats["max_queue_length"] = max(stats["max_queue_length"], queue_size)

    def _recording_mesh_loop(self, recording):
        generator = self._smpl_generator_factory() if self._smpl_generator_factory else None
        while True:
            job = recording["queue"].get()
            try:
                if job is None:
                    return
                self._save_recorded_pose(recording, job)
                if generator is None:
                    with self._lock:
                        recording["stats"]["mesh_missing_frames"] += 1
                    continue
                try:
                    vertices, faces, smpl_joints = generator.generate(
                        pose=job["pose"], shape=job["shape"], trans=job["trans"],
                    )
                except Exception:
                    with self._lock:
                        recording["stats"]["mesh_missing_frames"] += 1
                        self._last_error = "SMPL 网格生成失败，部分录制帧缺少网格"
                    continue
                self._save_recorded_mesh(recording, job, vertices, faces, smpl_joints)
            finally:
                recording["queue"].task_done()

    def _save_recorded_pose(self, recording, job):
        with self._lock:
            recording["human_action_frames"].append({
                "time": job["time"], "timestamp": job["timestamp"],
                "pose": copy.deepcopy(job["pose"]), "trans": copy.deepcopy(job["trans"]),
                "shape": copy.deepcopy(job["shape"]), "mesh_seq": job["sample_id"],
            })
            recording["stats"]["saved_frames"] += 1

    def _save_recorded_mesh(self, recording, job, vertices, faces, smpl_joints):
        with self._lock:
            metadata = recording["human_metadata"]
            if metadata["faces"] is None:
                metadata["faces"] = copy.deepcopy(faces)
            recording["human_mesh_frames"].append({
                "time": job["time"], "timestamp": job["timestamp"],
                "mesh_seq": job["sample_id"], "smpl_joints": copy.deepcopy(smpl_joints),
                "vertices": copy.deepcopy(vertices),
            })
            recording["stats"]["smpl_generated_frames"] += 1

    def _live_stats(self, recording):
        stats = recording["stats"]
        elapsed = max(self._clock() - recording["started_monotonic"], 1e-9)
        return self._stats_view(stats, elapsed)

    def _finalize_stats(self, recording):
        recording["recording_stats"] = self._stats_view(
            recording["stats"], max(recording["duration_seconds"], 1e-9),
        )

    def _stats_view(self, stats, elapsed):
        samples = stats["queue_length_samples"]
        return {
            "target_fps": stats["target_fps"],
            "actual_fps": stats["saved_frames"] / elapsed,
            "input_fps": stats["input_frames"] / elapsed,
            "pose_estimation_fps": stats["pose_estimation_frames"] / elapsed,
            "smpl_generation_fps": stats["smpl_generated_frames"] / elapsed,
            "saved_frames": stats["saved_frames"],
            "dropped_frames": stats["dropped_frames"],
            "duplicated_frames": stats["duplicated_frames"],
            "mesh_missing_frames": stats["mesh_missing_frames"],
            "missed_schedule_slots": stats["missed_schedule_slots"],
            "average_queue_length": stats["queue_length_sum"] / samples if samples else 0.0,
            "max_queue_length": stats["max_queue_length"],
        }
