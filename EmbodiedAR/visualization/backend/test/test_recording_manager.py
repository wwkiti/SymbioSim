import gzip
import json
import time

from visualization.backend.playback_manager import PlaybackManager
from visualization.backend.recording_manager import RecordingManager


class FakeSmplGenerator:
    def __init__(self, delay=0.0):
        self.delay = delay

    def generate(self, pose, shape, trans):
        if self.delay:
            time.sleep(self.delay)
        marker = float(pose[0][0][0])
        return [[marker, 0.0, 0.0]], [[0, 0, 0]], [[marker, 0.0, 0.0]]


def _human_frame(marker):
    return {
        "pose": [[[float(marker), 0.0, 0.0, 1.0]]],
        "trans": [float(marker), 0.0, 0.0],
        "shape": [0.0] * 10,
    }


def _read_recording(tmp_path, status):
    path = tmp_path / status["saving"][0]["filename"]
    deadline = time.monotonic() + 3.0
    while not path.exists() and time.monotonic() < deadline:
        time.sleep(0.01)
    with gzip.open(path, "rt", encoding="utf-8") as source:
        return json.load(source)


def test_recording_timestamps_are_monotonic_and_identical_input_is_not_saved_twice(tmp_path):
    manager = RecordingManager(
        tmp_path, target_fps=100.0, queue_capacity=8,
        smpl_generator_factory=FakeSmplGenerator,
    )
    manager.start()
    manager.submit_human_input(_human_frame(1))
    time.sleep(0.05)
    status = manager.stop()
    recording = _read_recording(tmp_path, status)

    frames = recording["human_action_frames"]
    assert len(frames) == 1
    assert frames[0]["timestamp"] == frames[0]["time"]
    assert all(a["time"] < b["time"] for a, b in zip(frames, frames[1:]))
    assert recording["recording_stats"]["duplicated_frames"] > 0


def test_absolute_time_sampling_has_no_sustained_drift(tmp_path):
    manager = RecordingManager(
        tmp_path, target_fps=30.0, queue_capacity=32,
        smpl_generator_factory=FakeSmplGenerator,
    )
    manager.start()
    deadline = time.monotonic() + 0.32
    marker = 0
    while time.monotonic() < deadline:
        manager.submit_human_input(_human_frame(marker))
        marker += 1
        time.sleep(0.004)
    status = manager.stop()
    recording = _read_recording(tmp_path, status)
    times = [frame["time"] for frame in recording["human_action_frames"]]
    deltas = [second - first for first, second in zip(times, times[1:])]

    assert len(times) >= 7
    assert all(0.020 <= delta <= 0.050 for delta in deltas)
    assert recording["recording_stats"]["missed_schedule_slots"] == 0


def test_full_recording_queue_counts_drops_without_duplicate_frames(tmp_path):
    manager = RecordingManager(
        tmp_path, target_fps=100.0, queue_capacity=1,
        smpl_generator_factory=lambda: FakeSmplGenerator(delay=0.06),
    )
    manager.start()
    deadline = time.monotonic() + 0.18
    marker = 0
    while time.monotonic() < deadline:
        manager.submit_human_input(_human_frame(marker))
        marker += 1
        time.sleep(0.004)
    status = manager.stop()
    recording = _read_recording(tmp_path, status)
    stats = recording["recording_stats"]
    poses = [frame["pose"] for frame in recording["human_action_frames"]]

    assert stats["dropped_frames"] > 0
    assert stats["max_queue_length"] == 1
    assert len({json.dumps(pose) for pose in poses}) == len(poses)


def test_schema_two_recording_written_by_previous_version_still_loads(tmp_path):
    filename = "legacy.json.gz"
    payload = {
        "schema_version": 2,
        "recording_id": "legacy",
        "duration_seconds": 0.1,
        "human_metadata": {"shape": [0.0], "faces": None},
        "human_action_frames": [{"time": 0.0, "pose": [], "trans": [0, 0, 0], "mesh_seq": None}],
        "human_mesh_frames": [],
        "robot_frames": [],
    }
    with gzip.open(tmp_path / filename, "wt", encoding="utf-8") as output:
        json.dump(payload, output)

    status = PlaybackManager(tmp_path).load(filename)
    assert status["schema_version"] == 2
    assert status["human_action_frame_count"] == 1
