"""Parser and bounded reassembler for the Pico PBS1/PBS2/PBS3 UDP protocol."""

from __future__ import annotations

import struct
import time
import json

try:
    from .skeleton_frame import PicoSkeletonFrame
except ImportError:  # Supports direct execution from this folder.
    from skeleton_frame import PicoSkeletonFrame


FRAME_MAGIC = 0x50425331  # PBS1: complete frame
FRAGMENT_MAGIC = 0x50425332  # PBS2: MTU-safe frame fragment
FRAME_HEADER = struct.Struct("<Iiqi")
FRAGMENT_HEADER = struct.Struct("<IiqHHH")
# magic, frame, timestampUtcTicks, tracking_space_epoch,
# fragmentIndex, fragmentCount, jointCount
PBS3_FRAGMENT_HEADER = struct.Struct("<IiqiHHH")
JOINT = struct.Struct("<iid3f4f12f")


def _unpack_joints(data: bytes, offset: int, count: int) -> list[dict]:
    if count < 0 or count > 256 or len(data) != offset + count * JOINT.size:
        raise ValueError("packet joint count or size is invalid")
    joints = []
    for _ in range(count):
        values = JOINT.unpack_from(data, offset)
        offset += JOINT.size
        joints.append({
            "role": values[0],
            "action": values[1],
            "position": values[3:6],
            "rotation": values[6:10],  # xyzw
        })
    return joints


def parse_packet(data: bytes) -> dict:
    """Decode one UDP datagram without retaining any state."""
    if len(data) < 4:
        raise ValueError("packet too short")
    magic = struct.unpack_from("<I", data)[0]
    if magic == FRAME_MAGIC:
        if len(data) < FRAME_HEADER.size:
            raise ValueError("complete frame header too short")
        _, frame_index, timestamp_ns, count = FRAME_HEADER.unpack_from(data)
        return {
            "complete": True,
            "frame_index": frame_index,
            "timestamp_ns": timestamp_ns,
            "joints": _unpack_joints(data, FRAME_HEADER.size, count),
        }
    if magic == FRAGMENT_MAGIC:
        if len(data) < FRAGMENT_HEADER.size:
            raise ValueError("fragment header too short")
        _, frame_index, timestamp_ns, fragment_index, fragment_count, count = FRAGMENT_HEADER.unpack_from(data)
        if fragment_count == 0 or fragment_index >= fragment_count:
            raise ValueError("invalid fragment index/count")
        return {
            "complete": False,
            "frame_index": frame_index,
            "timestamp_ns": timestamp_ns,
            "fragment_index": fragment_index,
            "fragment_count": fragment_count,
            "joints": _unpack_joints(data, FRAGMENT_HEADER.size, count),
        }
    if magic == 0x50425333:  # PBS3: epoch-aware MTU-safe frame fragment
        if len(data) < PBS3_FRAGMENT_HEADER.size:
            raise ValueError("PBS3 fragment header too short")
        _, frame_index, timestamp_utc_ticks, tracking_space_epoch, fragment_index, fragment_count, count = \
            PBS3_FRAGMENT_HEADER.unpack_from(data)
        if fragment_count == 0 or fragment_index >= fragment_count:
            raise ValueError("invalid PBS3 fragment index/count")
        return {
            "complete": False,
            "protocol": "PBS3",
            "frame_index": frame_index,
            "timestamp_utc_ticks": timestamp_utc_ticks,
            "tracking_space_epoch": tracking_space_epoch,
            "fragment_index": fragment_index,
            "fragment_count": fragment_count,
            "joints": _unpack_joints(data, PBS3_FRAGMENT_HEADER.size, count),
        }
    raise ValueError(f"invalid packet magic: 0x{magic:08X}")


def parse_json_payload(data: bytes) -> dict:
    """Parse an epoch-aware JSON frame from a UDP datagram."""
    try:
        payload = json.loads(data.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ValueError("not a JSON payload") from exc
    if not isinstance(payload, dict):
        raise ValueError("JSON payload must be an object")
    header = payload.get("header", payload)
    joints = payload.get("joints", payload.get("body", []))
    if not isinstance(header, dict) or not isinstance(joints, list):
        raise ValueError("JSON frame must contain an object header and joints array")
    epoch = header.get("tracking_space_epoch", payload.get("tracking_space_epoch"))
    timestamp = header.get("timestampUtcTicks", header.get("timestamp_utc_ticks", payload.get("timestampUtcTicks")))
    frame = header.get("frame", header.get("frame_index", payload.get("frame")))
    if epoch is None or timestamp is None or frame is None:
        raise ValueError("JSON frame is missing frame, timestampUtcTicks, or tracking_space_epoch")
    normalized = []
    for joint in joints:
        if not isinstance(joint, dict):
            raise ValueError("JSON joint must be an object")
        normalized.append({
            "role": joint.get("role"),
            "action": joint.get("action", 0),
            "position": joint.get("position"),
            "rotation": joint.get("rotation"),
        })
    return {
        "complete": True,
        "protocol": "JSON",
        "frame_index": int(frame),
        "timestamp_utc_ticks": int(timestamp),
        "tracking_space_epoch": int(epoch),
        "joints": normalized,
    }


class PicoFrameAssembler:
    """Reassemble PBS3 fragments and emit only validated 24-joint frames."""

    def __init__(self, max_pending_frames: int = 32, fragment_ttl_seconds: float = 0.5):
        self.max_pending_frames = max_pending_frames
        self.fragment_ttl_seconds = fragment_ttl_seconds
        self._pending: dict[tuple[int, int], dict] = {}
        self.tracking_space_epoch: int | None = None
        self._last_frame_index: int | None = None
        self.requires_recalibration = False
        self.dropped_frames = 0

    def add_datagram(self, data: bytes) -> PicoSkeletonFrame | None:
        try:
            packet = parse_packet(data)
        except ValueError:
            packet = parse_json_payload(data)
        self._discard_expired()
        epoch = packet.get("tracking_space_epoch")
        if epoch is None:
            raise ValueError("Pico frame has no tracking_space_epoch; PBS3/epoch-aware JSON is required")
        frame_index = packet["frame_index"]
        if self.tracking_space_epoch is not None:
            if epoch < self.tracking_space_epoch:
                raise ValueError(f"stale tracking_space_epoch={epoch}")
            if epoch == self.tracking_space_epoch and frame_index <= self._last_frame_index:
                raise ValueError(f"stale frame_index={frame_index}")

        key = (epoch, frame_index)
        joints = packet["joints"] if packet["complete"] else self._add_fragment(key, packet)
        if joints is None:
            return None

        # Commit only after validation. A partial or malformed new space must
        # leave the current conversion and its in-flight frames usable.
        frame = PicoSkeletonFrame.from_joints(frame_index, packet["timestamp_utc_ticks"], epoch, joints)
        if self.tracking_space_epoch is not None and epoch != self.tracking_space_epoch:
            self.requires_recalibration = True
        self.tracking_space_epoch, self._last_frame_index = key
        for pending in list(self._pending):
            if pending <= key:
                del self._pending[pending]
        return frame

    def _add_fragment(self, key: tuple[int, int], packet: dict) -> list[dict] | None:
        state = self._pending.get(key)
        if state is None:
            state = {
                "timestamp_utc_ticks": packet["timestamp_utc_ticks"],
                "fragment_count": packet["fragment_count"],
                "chunks": {},
                "created_at": time.monotonic(),
            }
            self._pending[key] = state
        elif (state["timestamp_utc_ticks"] != packet["timestamp_utc_ticks"] or
              state["fragment_count"] != packet["fragment_count"]):
            del self._pending[key]
            self.dropped_frames += 1
            raise ValueError("inconsistent fragments for the same frame")

        state["chunks"][packet["fragment_index"]] = packet["joints"]
        if len(state["chunks"]) != state["fragment_count"]:
            self._trim_pending()
            return None

        joints = []
        for index in range(state["fragment_count"]):
            joints.extend(state["chunks"][index])
        del self._pending[key]
        return joints

    def _discard_expired(self) -> None:
        deadline = time.monotonic() - self.fragment_ttl_seconds
        expired = [frame for frame, state in self._pending.items() if state["created_at"] < deadline]
        for frame in expired:
            del self._pending[frame]
        self.dropped_frames += len(expired)

    def _trim_pending(self) -> None:
        overflow = len(self._pending) - self.max_pending_frames
        if overflow <= 0:
            return
        for frame in sorted(self._pending, key=lambda key: self._pending[key]["created_at"])[:overflow]:
            del self._pending[frame]
            self.dropped_frames += 1
