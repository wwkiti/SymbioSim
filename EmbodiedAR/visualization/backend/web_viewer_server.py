import json
import multiprocessing
import os
import select
import socket
import shutil
import queue
import sys
import threading
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from collections import deque
from urllib.parse import unquote, urlparse

import numpy as np

from visualization.backend.recording_manager import RecordingManager
from visualization.backend.playback_manager import PlaybackManager
from visualization.backend.robot_motion_manager import RobotMotionManager
from visualization.inference.stream import InferenceStream
from visualization.robot import ROBOT_MODEL_DIR
from visualization.robot.vr_message_encoder import PROTOCOL

WEB_VIEWER_DIR = Path(__file__).resolve().parent.parent / "frontend" / "web_viewer"
REPO_ROOT = Path(__file__).resolve().parents[2]
S53_MOTION_DIR = REPO_ROOT / "kuavo_s53_data"


def _resolve_s53_motion(filename):
    if (not isinstance(filename, str) or not filename or Path(filename).name != filename
            or Path(filename).suffix.lower() != ".json"):
        raise RuntimeError("请选择 kuavo_s53_data 中的 JSON 动作文件。")
    directory = S53_MOTION_DIR.resolve()
    path = (directory / filename).resolve()
    if path.parent != directory or not path.is_file():
        raise RuntimeError(f"动作文件不存在或不在 kuavo_s53_data 中：{filename}")
    return path


def _list_s53_motions():
    if not S53_MOTION_DIR.is_dir():
        return []
    filenames = []
    for path in S53_MOTION_DIR.iterdir():
        if path.suffix.lower() != ".json":
            continue
        try:
            _resolve_s53_motion(path.name)
        except RuntimeError:
            continue
        filenames.append(path.name)
    return sorted(filenames)


SCENE_DIR = REPO_ROOT / "scene"
SCENE_EXTENSIONS = {".ply", ".splat", ".spz", ".ksplat", ".sog", ".zip"}


def _resolve_scene_file(filename):
    if (not filename or Path(filename).name != filename
            or Path(filename).suffix.lower() not in SCENE_EXTENSIONS):
        raise ValueError("请选择 scene 目录中的场景文件。")
    directory = SCENE_DIR.resolve()
    path = (directory / filename).resolve()
    if path.parent != directory or not path.is_file():
        raise ValueError("场景文件不存在或不在 scene 目录中。")
    return path


def _list_scene_files():
    if not SCENE_DIR.is_dir():
        return []
    filenames = []
    for path in SCENE_DIR.iterdir():
        try:
            _resolve_scene_file(path.name)
        except ValueError:
            continue
        filenames.append(path.name)
    return sorted(filenames)


PICO_SOURCE_PORT = int(os.environ.get("PICO_TRACKER_PORT", "10086"))
VR_TCP_PORT = 10086
ROBOT_ASSET_DIR = ROBOT_MODEL_DIR / "meshes"


def _make_recording_smpl_generator():
    """Create a private generator for the lossless recording FIFO worker."""
    from visualization.human.smpl_mesh import SmplMeshGenerator
    return SmplMeshGenerator()


def _to_list(value):
    if value is None:
        return None
    arr = np.asarray(value)
    return arr.tolist()


def _pico_calibration_steps():
    """Expose the fixed Pico-to-SMPL basis steps for the calibration viewer.

    Sourced directly from pico_tracker.coordinate_transform so the frontend never
    hardcodes a second copy of the conversion matrices.
    """
    from pico_tracker.coordinate_transform import (
        _STEP1_NEGATE_Z,
        _STEP2_ROTATE_X_CW_90,
        _STEP3_ROTATE_Z_CCW_90,
        _STEP4_NEGATE_YZ,
    )

    return {
        "step1_negate_z": _STEP1_NEGATE_Z.tolist(),
        "step2_rotate_x_cw_90": _STEP2_ROTATE_X_CW_90.tolist(),
        "step3_rotate_z_ccw_90": _STEP3_ROTATE_Z_CCW_90.tolist(),
        "step4_negate_yz": _STEP4_NEGATE_YZ.tolist(),
    }


def _parse_return_chr(return_chr):
    arr = np.asarray(return_chr, dtype=np.float32)
    root_pos = arr[0:3]
    root_quat = arr[3:7]
    qx, qy, qz, qw = root_quat
    dof = arr[13:41]
    root_quat_wxyz = np.array([qw, qx, qy, qz], dtype=np.float32)
    return root_pos.astype(np.float32), root_quat_wxyz, dof


def _pico_mocap_entry(vis_queue, event_queue, ready_event=None, shutdown_event=None):
    from visualization.human.pico_mocap_runner import run_pico_mocap

    try:
        run_pico_mocap(
            vis_queue,
            event_queue=event_queue,
            ready_event=ready_event,
            shutdown_event=shutdown_event,
            bind_ip="0.0.0.0",
            port=PICO_SOURCE_PORT,
        )
    except Exception as exc:
        message = f"{type(exc).__name__}: {exc}"
        print(f"[pico] error: {message}", flush=True)
        event_queue.put({"event": "listener_error", "error": message, "source": "pico", "timestamp": time.time()})

class HumanMeshWorker:
    def __init__(self, state: "ViewerState"):
        self._state = state
        from visualization.human.smpl_mesh import SmplMeshGenerator

        self._mesh_generator = SmplMeshGenerator()
        self._condition = threading.Condition()
        self._latest_job = None
        self._stop = False
        self._submitted_seq = 0
        self._applied_seq = 0
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def submit(self, human_msg):
        pose = human_msg.get("pose")
        if pose is None:
            return

        with self._condition:
            self._submitted_seq += 1
            self._latest_job = (
                self._submitted_seq,
                {
                    "pose": human_msg.get("pose"),
                    "shape": human_msg.get("shape"),
                    "trans": human_msg.get("trans"),
                },
            )
            self._condition.notify()

    def stop(self):
        with self._condition:
            self._stop = True
            self._condition.notify_all()
        self._thread.join(timeout=3.0)

    def _run(self):
        while True:
            with self._condition:
                while self._latest_job is None and not self._stop:
                    self._condition.wait()
                if self._stop:
                    return
                job_seq, mesh_input = self._latest_job
                self._latest_job = None

            try:
                vertices, faces, smpl_joints = self._mesh_generator.generate(
                    pose=mesh_input.get("pose"),
                    shape=mesh_input.get("shape"),
                    trans=mesh_input.get("trans"),
                )
                if job_seq >= self._applied_seq:
                    self._applied_seq = job_seq
                    self._state.update_human_mesh(
                        vertices=vertices,
                        faces=faces,
                        smpl_joints=smpl_joints,
                        mesh_seq=job_seq,
                    )
            except Exception as exc:
                message = f"SMPL 网格生成失败：{type(exc).__name__}: {exc}"
                self._state.update_runtime(
                    phase="mesh_error",
                    message=message,
                    last_error=message,
                )


class VRTcpServer:
    """Own the VR connection for the whole device session, across actions."""

    def __init__(self, state, connected_event, host="0.0.0.0", port=VR_TCP_PORT):
        self._state = state
        self._connected_event = connected_event
        self._host = host
        self._port = port
        self._lock = threading.Lock()
        self._send_lock = threading.Lock()
        self._listener = None
        self._client = None
        self._pending = deque()
        self._thread = None
        self._stop_event = threading.Event()
        self._wake = threading.Event()
        self._generation = 0
        self._action = None
        self._sent_frames = 0
        self._dropped_frames = 0
        self._last_payload = None
        self._last_frame_index = None
        self._last_error = ""

    def start(self):
        if self._thread is not None and self._thread.is_alive():
            return
        listener = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        try:
            listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            listener.bind((self._host, self._port))
            listener.listen(1)
            listener.settimeout(0.1)
        except OSError as exc:
            listener.close()
            raise RuntimeError(f"VR TCP 服务无法监听 {self._port}：{exc}") from exc
        self._stop_event.clear()
        self._wake.clear()
        self._connected_event.clear()
        with self._lock:
            self._listener = listener
            self._pending.clear()
        self._state.handle_vr_event({"event": "vr_listening", "port": listener.getsockname()[1]})
        self._thread = threading.Thread(target=self._serve, args=(listener,), name="vr-tcp", daemon=True)
        self._thread.start()

    def send_robot_frame(self, command):
        """Queue a legacy action frame without blocking the viewer on I/O.

        No commands are queued by connection setup. A disconnected client
        never accumulates a backlog to replay on its next connection.
        """
        values = np.asarray(command, dtype=np.float64)
        if values.ndim != 1 or len(values) not in (40, 41) or not np.isfinite(values).all():
            raise ValueError("VR 动作帧必须包含 40 或 41 个有限数值。")
        payload = (", ".join(str(value) for value in command) + "\n").encode("utf-8")
        with self._lock:
            if self._client is None or self._stop_event.is_set():
                return
            if self._action is not None:
                return
            self._pending.append((self._generation, payload, None, None))
        self._wake.set()

    def begin_action(self, filename, fps):
        with self._send_lock, self._lock:
            self._generation += 1
            self._pending.clear()
            self._action = {"filename": filename, "fps": fps, "protocol": PROTOCOL}
            self._sent_frames = self._dropped_frames = 0
            self._last_payload = self._last_frame_index = None
            self._last_error = ""
            return self._generation if self._client is not None and not self._stop_event.is_set() else None

    def cancel_action(self, token):
        # A line already written to TCP cannot be retracted. Wait for that
        # bounded socket write before invalidating all not-yet-sent frames.
        with self._send_lock, self._lock:
            if token == self._generation:
                self._generation += 1
                self._pending.clear()

    def is_action_connected(self, token):
        with self._lock:
            return token == self._generation and self._client is not None and not self._stop_event.is_set()

    def send_action_frame(self, payload, token, frame_index, expires_at=None):
        with self._lock:
            if token != self._generation or self._client is None or self._stop_event.is_set():
                return False
            # Web has advanced to this pose; old queued poses only add delay.
            self._dropped_frames += len(self._pending)
            self._pending.clear()
            self._pending.append((token, payload, frame_index, expires_at))
        self._wake.set()
        return True

    def status(self, include_frame=False):
        with self._lock:
            result = {
                "listening": self._listener is not None,
                "connected": self._client is not None,
                "port": self._listener.getsockname()[1] if self._listener is not None else self._port,
                "action": None if self._action is None else dict(self._action),
                "sent_frames": self._sent_frames,
                "dropped_frames": self._dropped_frames,
                "pending_frames": len(self._pending),
                "last_frame_index": self._last_frame_index,
                "last_error": self._last_error,
            }
            payload = self._last_payload
        if include_frame:
            result["last_frame"] = json.loads(payload) if payload is not None else None
        return result

    def stop(self):
        self._stop_event.set()
        self._wake.set()
        self._connected_event.clear()
        with self._lock:
            listener, client = self._listener, self._client
            self._generation += 1
            self._listener = self._client = None
            self._pending.clear()
            self._action = None
        for connection in (client, listener):
            if connection is not None:
                self._close(connection)
        if self._thread is not None:
            self._thread.join(timeout=1.0)
            self._thread = None
        self._state.handle_vr_event({"event": "vr_stopped"})

    @staticmethod
    def _close(connection):
        try:
            connection.shutdown(socket.SHUT_RDWR)
        except OSError:
            pass
        connection.close()

    def _disconnect(self, client, error=""):
        with self._lock:
            if self._client is client:
                self._generation += 1
                self._client = None
                self._pending.clear()
                self._last_error = error
                self._connected_event.clear()
        self._close(client)
        if not self._stop_event.is_set():
            self._state.handle_vr_event({"event": "vr_disconnected", "error": error})

    def _serve(self, listener):
        try:
            while not self._stop_event.is_set():
                with self._lock:
                    client = self._client
                if client is None:
                    try:
                        client, address = listener.accept()
                    except socket.timeout:
                        continue
                    client.settimeout(0.2)
                    with self._lock:
                        if self._stop_event.is_set():
                            self._close(client)
                            break
                        self._client = client
                        self._generation += 1
                        self._pending.clear()
                        self._connected_event.set()
                    self._state.handle_vr_event({"event": "vr_connected", "addr": list(address)})
                    continue
                self._wake.wait(timeout=0.02)
                self._wake.clear()
                if self._stop_event.is_set():
                    break
                with self._lock:
                    payload = self._pending.popleft() if self._pending else None
                    if self._pending:
                        self._wake.set()
                try:
                    if payload is not None:
                        token, data, frame_index, expires_at = payload
                        with self._send_lock:
                            with self._lock:
                                valid = token == self._generation and self._client is client
                                if valid and expires_at is not None and time.monotonic() >= expires_at:
                                    self._dropped_frames += 1
                                    valid = False
                            if valid:
                                client.sendall(data)
                                if frame_index is not None:
                                    with self._lock:
                                        self._sent_frames += 1
                                        self._last_frame_index = frame_index
                                        self._last_payload = data
                    # Detect an idle client closing before an action starts.
                    if select.select([client], [], [], 0)[0] and not client.recv(4096):
                        self._disconnect(client)
                except (OSError, ValueError) as exc:
                    self._disconnect(client, str(exc))
        except OSError as exc:
            if not self._stop_event.is_set():
                self._state.handle_vr_event({"event": "vr_error", "error": str(exc)})
        finally:
            with self._lock:
                client = self._client
                self._client = None
                self._pending.clear()
                self._listener = None
                self._connected_event.clear()
            if client is not None:
                self._close(client)
            self._close(listener)


class ProcessController:
    def __init__(self, state, vis_queue):
        self._state = state
        self._vis_queue = vis_queue
        self._lock = threading.Lock()
        self._device_event_queue = multiprocessing.Queue()
        self._mocap_ready_event = self._mocap_shutdown_event = None
        self._mocap_proc = None
        self._vr_connected_event = multiprocessing.Event()
        self._vr_server = VRTcpServer(state, self._vr_connected_event)


    def _ensure_mocap_listener_locked(self):
        if self._mocap_proc is not None and self._mocap_proc.is_alive():
            return self._mocap_ready_event
        # A listener generation must never reuse a readiness Event.  A late
        # set() from a process being torn down could otherwise release the next
        # connection wait before its replacement Pico listener has bound UDP.
        ready_event = multiprocessing.Event()
        self._mocap_ready_event = ready_event
        self._mocap_shutdown_event = multiprocessing.Event()
        proc = multiprocessing.Process(
            target=_pico_mocap_entry,
            args=(self._vis_queue, self._device_event_queue, ready_event, self._mocap_shutdown_event),
            daemon=True,
        )
        proc.start()
        self._mocap_proc = proc
        return ready_event

    def connect_devices(self):
        with self._lock:
            self._discard_device_events_locked()
            self._vr_server.start()
            try:
                ready_event = self._ensure_mocap_listener_locked()
                if not ready_event.wait(timeout=5.0) or self._mocap_proc is None or not self._mocap_proc.is_alive():
                    self._stop_mocap_listener_locked()
                    raise RuntimeError("PICO 人体接收服务启动失败。")
            except Exception:
                self._vr_server.stop()
                raise

    def send_robot_frame(self, command):
        self._vr_server.send_robot_frame(command)

    @property
    def vr_transport(self):
        return self._vr_server

    def stop(self):
        with self._lock:
            self._vr_server.stop()

            self._stop_mocap_listener_locked()

            # Do not let connection/warm-up events produced by the just-stopped
            # listener affect the next connection attempt.
            self._discard_device_events_locked()

    def debug_snapshot(self):
        with self._lock:
            return {
                "mocap_running": self._mocap_proc is not None and self._mocap_proc.is_alive(),
                "mocap_pid": None if self._mocap_proc is None else self._mocap_proc.pid,
            }

    def poll_background_events(self):
        events = []
        while True:
            try:
                events.append(self._device_event_queue.get_nowait())
            except queue.Empty:
                break
        return events

    def _discard_device_events_locked(self):
        while True:
            try:
                self._device_event_queue.get_nowait()
            except queue.Empty:
                break

    def _stop_mocap_listener_locked(self):
        """Terminate one listener generation before starting a replacement."""
        proc = self._mocap_proc
        self._mocap_proc = None
        self._mocap_ready_event = None
        if self._mocap_shutdown_event is not None:
            self._mocap_shutdown_event.set()
            self._mocap_shutdown_event = None
        if proc is None:
            return
        if proc.is_alive():
            proc.join(timeout=3.0)
            if proc.is_alive():
                print("[web-viewer] mocap shutdown timed out; terminating listener", flush=True)
                proc.terminate()
                proc.join(timeout=2.0)
            if proc.is_alive():
                proc.kill()
                proc.join(timeout=2.0)
        else:
            proc.join(timeout=0)

class ViewerState:
    def __init__(self, recording_manager=None):
        self._lock = threading.Lock()
        self._recording_manager = recording_manager
        self._last_serialized_mesh_seq = None
        self._last_human_frame_at = None
        self._tracking_space_epoch = None
        self._state = {
            "timestamp": 0.0,
            "system_status": "DISCONNECTED",
            "error_message": "",
            "components": {"pico": "STOPPED", "mocap": "STOPPED", "vr": "STOPPED"},
            "robot": None,
            "human": None,
            "debug": {
                "human_robot_diff": None,
            },
            "debug_meta": {
                "last_human_timestamp": None,
                "last_human_trans": None,
                "last_error": "",
                "last_device_event": None,
            },
            "runtime": self._new_runtime_state(),
        }

    @staticmethod
    def _new_runtime_state():
        return {
            "phase": "idle",
            "message": "等待连接设备",
            "mocap_frames": 0,
            "mocap_required_frames": 1,
            "last_update": 0.0,
            "last_error": "",
        }

    def update_runtime(self, phase=None, message=None, **detail):
        """Update low-frequency operational information exposed to `/state`."""
        with self._lock:
            runtime = self._state["runtime"]
            if phase is not None:
                runtime["phase"] = phase
            if message is not None:
                runtime["message"] = message
            for key, value in detail.items():
                if key in runtime:
                    runtime[key] = value
            runtime["last_update"] = time.time()

    def transition(self, action: str):
        with self._lock:
            curr = self._state["system_status"]
            error = ""
            next_status = curr

            if action == "connect_devices":
                if curr in ("DISCONNECTED", "ERROR"):
                    next_status = "CONNECTING"
                    self._state["components"]["pico"] = "STARTING"
                    self._state["components"]["mocap"] = "STARTING"
                    self._state["components"]["vr"] = "STARTING"
                    self._state["runtime"] = self._new_runtime_state()
                    self._state["runtime"].update({
                        "phase": "connecting",
                        "message": "正在连接设备",
                    })
                else:
                    error = f"connect_devices is invalid from state '{curr}'"
            elif action == "stop":
                next_status = "STOPPING"
                self._state["runtime"].update({
                    "phase": "stopping",
                    "message": "正在停止系统",
                })
            else:
                error = f"unknown action '{action}'"

            if error:
                self._state["error_message"] = error
                return False, curr, error

            self._state["timestamp"] = time.time()
            self._state["error_message"] = ""
            self._state["system_status"] = next_status
            return True, next_status, ""

    def mark_device_waiting(self, ip: str, port: int):
        with self._lock:
            self._state["timestamp"] = time.time()
            # listener_listening is asynchronous.  During a reconnect it can
            # arrive after a reconnect has started; do not
            # let that stale setup event move the state machine backwards.
            self._state["components"]["mocap"] = "LISTENING"
            self._state["debug_meta"]["last_device_event"] = {
                "event": "listener_listening",
                "ip": ip,
                "port": port,
            }
            self._state["runtime"].update({
                "phase": "mocap_listening",
                "message": "设备监听已就绪，等待人体数据",
            })

    def mark_device_connected(self, addr):
        with self._lock:
            self._state["timestamp"] = time.time()
            self._state["components"]["pico"] = "CONNECTED"
            self._state["error_message"] = ""
            self._state["debug_meta"]["last_device_event"] = {
                "event": "listener_connected",
                "addr": addr,
            }
            self._state["runtime"].update({
                "phase": "mocap_connected",
                "message": "PICO 数据已连接，正在转换人体姿态",
            })

    def mark_mocap_warmup(self, frames: int, required_frames: int):
        with self._lock:
            self._state["timestamp"] = time.time()
            self._state["components"]["mocap"] = "WARMING_UP"
            self._state["debug_meta"]["last_device_event"] = {
                "event": "mocap_warmup",
                "frames": int(frames),
                "required_frames": int(required_frames),
            }
            self._state["runtime"].update({
                "phase": "mocap_warmup",
                "message": f"人体数据预热：{int(frames)}/{int(required_frames)} 帧",
                "mocap_frames": int(frames),
                "mocap_required_frames": int(required_frames),
            })

    def mark_mocap_running(self):
        with self._lock:
            self._state["timestamp"] = time.time()
            self._state["components"]["mocap"] = "READY"
            if self._state["system_status"] == "CONNECTING":
                self._state["system_status"] = (
                    "READY" if self._state["components"]["vr"] == "CONNECTED" else "WAITING_FOR_VR"
                )
            self._state["error_message"] = ""
            self._state["debug_meta"]["last_device_event"] = {
                "event": "mocap_ready",
            }
            if self._state["system_status"] in ("CONNECTING", "READY", "WAITING_FOR_VR"):
                self._state["runtime"].update({
                    "phase": "devices_ready" if self._state["components"]["vr"] == "CONNECTED" else "waiting_for_vr",
                    "message": "PICO 与 VR 均已就绪" if self._state["components"]["vr"] == "CONNECTED" else "人体跟踪已就绪，等待 VR 连接",
                })

    def handle_vr_event(self, event):
        """Track device-owned VR connectivity independently of action workers."""
        with self._lock:
            event_type = event["event"]
            status = {
                "vr_listening": "WAITING_FOR_CONNECTION",
                "vr_connected": "CONNECTED",
                "vr_disconnected": "WAITING_FOR_CONNECTION",
                "vr_stopped": "STOPPED",
                "vr_error": "FAILED",
            }[event_type]
            self._state["timestamp"] = time.time()
            self._state["components"]["vr"] = status
            self._state["debug_meta"]["vr_connection"] = dict(event)
            system_status = self._state["system_status"]
            if system_status in ("DISCONNECTED", "STOPPING", "ERROR"):
                return
            if event_type == "vr_error":
                self._state["system_status"] = "ERROR"
                self._state["error_message"] = event.get("error", "VR TCP 服务异常")
            elif system_status in ("CONNECTING", "READY", "WAITING_FOR_VR"):
                mocap_ready = self._state["components"]["mocap"] == "READY"
                if mocap_ready:
                    self._state["system_status"] = "READY" if status == "CONNECTED" else "WAITING_FOR_VR"
                self._state["runtime"].update({
                    "phase": "vr_connected" if status == "CONNECTED" else "waiting_for_vr",
                    "message": (
                        "PICO 与 VR 均已就绪" if mocap_ready and status == "CONNECTED"
                        else "VR 已连接，等待 PICO 人体数据" if status == "CONNECTED"
                        else "VR TCP 监听已启动，等待客户端连接"
                    ),
                    "last_update": time.time(),
                })


    def force_status(self, system_status: str, error_message: str = ""):
        with self._lock:
            self._state["timestamp"] = time.time()
            self._state["system_status"] = system_status
            self._state["error_message"] = error_message
            if system_status == "DISCONNECTED":
                self._state["components"] = {"pico": "STOPPED", "mocap": "STOPPED", "vr": "STOPPED"}
                self._state["runtime"] = self._new_runtime_state()
            elif error_message:
                self._state["runtime"].update({
                    "phase": "error",
                    "message": error_message,
                    "last_error": error_message,
                })
            self._state["debug_meta"]["last_error"] = error_message

    def set_device_error(self, error_message: str):
        with self._lock:
            self._state["timestamp"] = time.time()
            self._state["error_message"] = error_message
            self._state["debug_meta"]["last_error"] = error_message
            self._state["debug_meta"]["last_device_event"] = {
                "event": "listener_error",
            }
            self._state["runtime"].update({
                "phase": "error",
                "message": error_message,
                "last_error": error_message,
                "last_update": time.time(),
            })

    def update_robot(self, return_chr, robot_debug_state=None, source="real", robot_model=None, frame_index=None):
        root_pos, root_quat_wxyz, dof = _parse_return_chr(return_chr)
        prev_robot = self._state["robot"] or {}
        with self._lock:
            now = time.time()
            self._state["timestamp"] = now
            self._state["robot"] = {
                "return_chr": list(return_chr),
                "root_pos": root_pos.tolist(),
                "root_quat_wxyz": root_quat_wxyz.tolist(),
                "dof": np.asarray(dof, dtype=np.float32).tolist(),
                "source": source,
                "frame_index": frame_index,
                "updated_at": now,
                "root": None if robot_debug_state is None else robot_debug_state.get("root"),
                "links": None if robot_debug_state is None else robot_debug_state.get("links"),
                "model": robot_model if robot_model is not None else prev_robot.get("model"),
            }
            self._update_diff_locked()
            robot_state = self._state["robot"]
        if self._recording_manager is not None:
            self._recording_manager.append_robot(robot_state)

    def update_human(self, msg):
        trans = msg.get("trans")
        trans_arr = None
        if trans is not None:
            trans_arr = np.asarray(trans, dtype=np.float32)
            if trans_arr.ndim >= 2:
                trans_arr = trans_arr[0]

        with self._lock:
            # Read the previous state under the same lock used by the mesh
            # worker.  Otherwise an incoming Pico frame can race a completed
            # FK result and replace smpl_fk_joints with a stale None value.
            prev_human = self._state["human"]
            self._state["timestamp"] = time.time()
            self._state["human"] = {
                "kp": _to_list(msg.get("kp")),
                "pose": _to_list(msg.get("pose")),
                "shape": _to_list(msg.get("shape")),
                "trans": None if trans_arr is None else trans_arr.tolist(),
                "joints": _to_list(msg.get("joints")),
                "pico_raw_positions": (
                    _to_list(msg.get("pico_raw_positions"))
                    if msg.get("pico_raw_positions") is not None
                    else None if prev_human is None else prev_human.get("pico_raw_positions")
                ),
                "pico_converted_joints": (
                    _to_list(msg.get("pico_converted_joints"))
                    if msg.get("pico_converted_joints") is not None
                    else _to_list(msg.get("kp"))
                    if msg.get("kp") is not None
                    else None if prev_human is None else prev_human.get("pico_converted_joints")
                ),
                "smpl_fk_joints": (
                    _to_list(msg.get("smpl_fk_joints"))
                    if msg.get("smpl_fk_joints") is not None
                    else None if prev_human is None else prev_human.get("smpl_fk_joints")
                ),
                "smpl_joints": _to_list(msg.get("smpl_joints")) if msg.get("smpl_joints") is not None else None if prev_human is None else prev_human.get("smpl_joints"),
                "vertices": _to_list(msg.get("vertices")) if msg.get("vertices") is not None else None if prev_human is None else prev_human.get("vertices"),
                "faces": _to_list(msg.get("faces")) if msg.get("faces") is not None else None if prev_human is None else prev_human.get("faces"),
                "mesh_seq": (
                    int(msg.get("mesh_seq"))
                    if msg.get("mesh_seq") is not None
                    else (None if prev_human is None else prev_human.get("mesh_seq"))
                ),
            }
            self._state["debug_meta"]["last_human_timestamp"] = self._state["timestamp"]
            self._state["debug_meta"]["last_human_trans"] = None if trans_arr is None else trans_arr.tolist()
            self._update_diff_locked()
            # Mesh completion also updates the display timestamp. Only live
            # human input counts towards the headset's frame age.
            if any(msg.get(field) is not None for field in ("pose", "kp", "trans", "joints")):
                self._last_human_frame_at = time.monotonic()
                self._tracking_space_epoch = msg.get("tracking_space_epoch")
            human_state = self._state["human"]
        if self._recording_manager is not None:
            # Preview may coalesce meshes in HumanMeshWorker.  Recording gets
            # the raw estimated pose through its own bounded 30 FPS pipeline.
            self._recording_manager.submit_human_input(human_state)

    def human_status(self):
        with self._lock:
            age_ms = None
            if self._last_human_frame_at is not None:
                age_ms = round((time.monotonic() - self._last_human_frame_at) * 1000)
            return {"last_frame_age_ms": age_ms, "tracking_space_epoch": self._tracking_space_epoch}

    def update_human_mesh(self, vertices, faces, smpl_joints, mesh_seq):
        with self._lock:
            prev_human = self._state["human"] or {}
            self._state["timestamp"] = time.time()
            self._state["human"] = {
                "kp": prev_human.get("kp"),
                "pose": prev_human.get("pose"),
                "shape": prev_human.get("shape"),
                "trans": prev_human.get("trans"),
                "joints": prev_human.get("joints"),
                "pico_raw_positions": prev_human.get("pico_raw_positions"),
                "pico_converted_joints": prev_human.get("pico_converted_joints"),
                "smpl_fk_joints": _to_list(smpl_joints),
                "smpl_joints": _to_list(smpl_joints),
                "vertices": _to_list(vertices),
                "faces": _to_list(faces),
                "mesh_seq": int(mesh_seq),
            }
            self._state["debug_meta"]["last_human_timestamp"] = self._state["timestamp"]
            self._update_diff_locked()
            human_state = self._state["human"]

    def snapshot(self):
        with self._lock:
            snapshot = {
                "timestamp": self._state["timestamp"],
                "system_status": self._state["system_status"],
                "error_message": self._state["error_message"],
                "components": dict(self._state["components"]),
                "robot": None if self._state["robot"] is None else dict(self._state["robot"]),
                "human": None if self._state["human"] is None else dict(self._state["human"]),
                "debug": dict(self._state["debug"]),
                "debug_meta": dict(self._state["debug_meta"]),
                "runtime": dict(self._state["runtime"]),
            }
            if snapshot["human"] is not None:
                mesh_seq = snapshot["human"].get("mesh_seq")
                if mesh_seq is None or mesh_seq == self._last_serialized_mesh_seq:
                    snapshot["human"]["vertices"] = None
                    snapshot["human"]["faces"] = None
                else:
                    self._last_serialized_mesh_seq = mesh_seq
            return snapshot

    def debug_snapshot(self):
        with self._lock:
            return json.loads(json.dumps(self._state["debug_meta"]))

    def _update_diff_locked(self):
        robot = self._state["robot"]
        human = self._state["human"]
        if robot is None or human is None or human.get("trans") is None:
            self._state["debug"]["human_robot_diff"] = None
            return
        diff = np.asarray(human["trans"], dtype=np.float64) - np.asarray(robot["root_pos"], dtype=np.float64)
        self._state["debug"]["human_robot_diff"] = diff.tolist()


def make_handler(
    state: ViewerState,
    controller: ProcessController,
    recording_manager: RecordingManager,
    playback_manager: PlaybackManager,
    robot_motion_manager=None,
    stream=None,
):
    # HTTP handlers run concurrently.  Coordinate the mutually-exclusive
    # start/load transitions rather than relying on frontend button state.
    if stream is None:
        stream = InferenceStream(None, None, None)
    recording_playback_lock = stream.lock
    if robot_motion_manager is None:
        transport = controller.vr_transport if isinstance(controller, ProcessController) else None
        robot_motion_manager = RobotMotionManager(transport=transport)

    class ViewerRequestHandler(BaseHTTPRequestHandler):
        def _send_json(self, payload, status_code=200):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status_code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            try:
                self.wfile.write(body)
            except BrokenPipeError:
                pass

        def do_GET(self):
            parsed = urlparse(self.path)
            path = parsed.path

            if path == "/state":
                robot_motion_manager.update(state)
                snapshot = playback_manager.apply_to_live_snapshot(state.snapshot())
                snapshot["robot_motion"] = robot_motion_manager.status()
                snapshot["inference"] = stream.status(
                    blocked=snapshot["robot_motion"]["loaded"] or playback_manager.is_playback_active())
                self._send_json(snapshot)
                return

            if path == "/api/inference/status":
                # Poll independently of /state, whose snapshot consumes the next mesh.
                with recording_playback_lock:
                    motion = robot_motion_manager.status()
                    playback_active = playback_manager.is_playback_active()
                    inference = stream.status(blocked=motion["loaded"] or playback_active)
                    vr = motion.get("vr_transport")
                    if vr is None:
                        transport = getattr(controller, "vr_transport", None)
                        vr = transport.status() if transport is not None else None
                    if not isinstance(vr, dict):
                        vr = {}
                self._send_json({
                    "ok": True,
                    "inference": inference,
                    "vr": {
                        "connected": vr.get("connected", False),
                        "sent_frames": vr.get("sent_frames", 0),
                        "dropped_frames": vr.get("dropped_frames", 0),
                    },
                    "robot_motion": {"loaded": motion["loaded"], "playing": motion["playing"]},
                    "playback_active": playback_active,
                    "human": state.human_status(),
                })
                return

            if path == "/api/robot-motion/status":
                self._send_json({"ok": True, "robot_motion": robot_motion_manager.status()})
                return

            if path == "/api/vr/status":
                self._send_json({"ok": True, "vr": controller.vr_transport.status(include_frame=True)})
                return

            # Browsers request this automatically.  The viewer has no icon
            # asset, so answer explicitly instead of producing a noisy 404.
            if path in ("/favicon.ico", "/favicon.svg"):
                self.send_response(204)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return

            if path == "/api/playback/status":
                self._send_json({"ok": True, "playback": playback_manager.status()})
                return

            if path == "/api/recording/status":
                self._send_json({"ok": True, "recording": recording_manager.status()})
                return

            if path == "/api/recordings":
                self._send_json({"ok": True, "recordings": recording_manager.list_recordings()})
                return

            if path == "/api/s53-motions":
                try:
                    self._send_json({"ok": True, "filenames": _list_s53_motions()})
                except OSError as exc:
                    self._send_json({"ok": False, "error_message": f"无法读取动作目录：{exc}"}, status_code=500)
                return

            if path == "/api/scenes":
                try:
                    self._send_json({"ok": True, "filenames": _list_scene_files()})
                except OSError as exc:
                    self._send_json({"ok": False, "error_message": f"无法读取场景目录：{exc}"}, status_code=500)
                return

            if path == "/api/pico-calibration-steps":
                self._send_json({"ok": True, "steps": _pico_calibration_steps()})
                return

            if path == "/debug/processes":
                payload = controller.debug_snapshot()
                payload.update(state.debug_snapshot())
                self._send_json(payload)
                return

            if path.startswith("/robot_assets/"):
                rel_path = path[len("/robot_assets/"):]
                file_path = (ROBOT_ASSET_DIR / rel_path).resolve()
                if not str(file_path).startswith(str(ROBOT_ASSET_DIR)) or not file_path.exists() or not file_path.is_file():
                    self.send_error(404, "Not Found")
                    return

                suffix = file_path.suffix.lower()
                if suffix == ".stl":
                    content_type = "model/stl"
                elif suffix == ".obj":
                    content_type = "model/obj"
                else:
                    content_type = "application/octet-stream"

                body = file_path.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", content_type)
                self.send_header("Cache-Control", "public, max-age=3600")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                try:
                    self.wfile.write(body)
                except (BrokenPipeError, ConnectionResetError):
                    # The browser may cancel a mesh request while switching
                    # views or reloading.  The client has already closed the
                    # socket, so there is nothing left for the server to do.
                    pass
                return

            # Stream only supported files directly inside scene/, including
            # names containing spaces or Chinese characters.
            if path.startswith("/scene_assets/"):
                try:
                    scene_path = _resolve_scene_file(unquote(path[len("/scene_assets/"):]))
                    scene_file = scene_path.open("rb")
                except (ValueError, OSError):
                    self.send_error(404, "Scene asset is unavailable")
                    return
                with scene_file:
                    self.send_response(200)
                    self.send_header("Content-Type", "application/octet-stream")
                    self.send_header("Cache-Control", "no-cache")
                    self.send_header("Content-Length", str(os.fstat(scene_file.fileno()).st_size))
                    self.end_headers()
                    try:
                        shutil.copyfileobj(scene_file, self.wfile, length=1024 * 1024)
                    except (BrokenPipeError, ConnectionResetError):
                        pass
                return

            rel_path = "index.html" if path in ("/", "") else path.lstrip("/")
            file_path = (WEB_VIEWER_DIR / rel_path).resolve()
            if not str(file_path).startswith(str(WEB_VIEWER_DIR)) or not file_path.exists() or not file_path.is_file():
                try:
                    self.send_error(404, "Not Found")
                except BrokenPipeError:
                    # The browser may cancel a failed resource request before
                    # the error body is written.  The request is complete from
                    # the server's perspective and needs no traceback.
                    pass
                return

            if file_path.suffix == ".html":
                content_type = "text/html; charset=utf-8"
            elif file_path.suffix == ".js":
                content_type = "application/javascript; charset=utf-8"
            elif file_path.suffix == ".css":
                content_type = "text/css; charset=utf-8"
            else:
                content_type = "application/octet-stream"

            body = file_path.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            try:
                self.wfile.write(body)
            except BrokenPipeError:
                pass

        def do_POST(self):
            parsed = urlparse(self.path)
            path = parsed.path
            content_length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(content_length) if content_length > 0 else b""
            try:
                request_data = {} if not raw_body else json.loads(raw_body.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError):
                self._send_json({"ok": False, "error_message": "request body must be valid JSON"}, status_code=400)
                return
            if not isinstance(request_data, dict):
                self._send_json({"ok": False, "error_message": "request JSON must be an object"}, status_code=400)
                return

            if path.startswith("/api/inference/"):
                operation = path.rsplit("/", 1)[-1]
                with recording_playback_lock:
                    try:
                        if operation in ("start", "switch", "reset"):
                            if playback_manager.is_playback_active():
                                self._send_json({"ok": False, "error_message": "请先退出录制回放。"}, status_code=409)
                                return
                            action = stream.action if operation == "reset" else request_data.get("action")
                            # Switching/resetting keeps the current session (including CLI preview).
                            # A new interactive session uses the last explicit VR choice, initially on.
                            vr = request_data.get("vr_enabled")
                            if "vr_enabled" in request_data and not isinstance(vr, bool):
                                raise ValueError("vr_enabled 必须为布尔值。")
                            if operation == "start" and vr is None:
                                vr = stream.start_vr_enabled
                            stream.start(action, vr)
                            # Validate the request before releasing a working file.
                            robot_motion_manager.unload()
                        elif operation == "stop":
                            stream.stop()
                        elif operation == "vr":
                            stream.set_vr(request_data.get("vr_enabled"))
                        else:
                            self._send_json({"ok": False, "error_message": "unknown endpoint"}, status_code=404)
                            return
                        self._send_json({"ok": True, "inference": stream.status(),
                                         "robot_motion": robot_motion_manager.status()})
                    except (RuntimeError, ValueError, OSError) as exc:
                        self._send_json({"ok": False, "error_message": str(exc),
                                         "inference": stream.status()}, status_code=400)
                return

            if path.startswith("/api/robot-motion/"):
                with recording_playback_lock:
                    if playback_manager.is_playback_active():
                        self._send_json({"ok": False, "error_message": "请先退出录制回放，再控制机器人动作。"}, status_code=409)
                        return
                    operation = path.rsplit("/", 1)[-1]
                    try:
                        if operation == "load":
                            robot_motion_manager.load(_resolve_s53_motion(request_data.get("filename")))
                            stream.invalidate()
                        elif operation == "unload":
                            robot_motion_manager.unload()
                        elif operation == "play":
                            robot_motion_manager.play()
                        elif operation == "pause":
                            robot_motion_manager.pause()
                        elif operation == "stop":
                            robot_motion_manager.stop()
                        elif operation == "seek":
                            robot_motion_manager.seek(request_data.get("time"))
                        elif operation == "speed":
                            robot_motion_manager.set_speed(request_data.get("speed"))
                        else:
                            self._send_json({"ok": False, "error_message": "unknown endpoint"}, status_code=404)
                            return
                        robot_motion_manager.update(state)
                        self._send_json({"ok": True, "robot_motion": robot_motion_manager.status()})
                    except RuntimeError as exc:
                        self._send_json({"ok": False, "error_message": str(exc), "robot_motion": robot_motion_manager.status()}, status_code=400)
                return

            if path == "/api/playback/load":
                filename = request_data.get("filename", request_data.get("recording_id"))
                if isinstance(filename, str) and not filename.endswith(".json.gz"):
                    filename = f"{filename}.json.gz"
                with recording_playback_lock:
                    if recording_manager.is_busy():
                        self._send_json(
                            {
                                "ok": False,
                                "error_message": "Cannot load playback while recording is active or a recording is saving.",
                                "playback": playback_manager.status(),
                            },
                            status_code=409,
                        )
                        return
                    try:
                        playback = playback_manager.load(filename)
                        stream.invalidate()
                        if robot_motion_manager.status()["loaded"]:
                            robot_motion_manager.pause()
                        self._send_json({"ok": True, "playback": playback})
                    except RuntimeError as exc:
                        self._send_json({"ok": False, "error_message": str(exc), "playback": playback_manager.status()}, status_code=400)
                return

            if path == "/api/playback/seek":
                try:
                    self._send_json({"ok": True, "playback": playback_manager.seek(request_data.get("time"))})
                except RuntimeError as exc:
                    self._send_json({"ok": False, "error_message": str(exc), "playback": playback_manager.status()}, status_code=400)
                return

            if path == "/api/playback/exit":
                self._send_json({"ok": True, "playback": playback_manager.exit()})
                return

            if path == "/api/playback/play":
                try:
                    self._send_json({"ok": True, "playback": playback_manager.play()})
                except RuntimeError as exc:
                    self._send_json({"ok": False, "error_message": str(exc), "playback": playback_manager.status()}, status_code=400)
                return

            if path == "/api/playback/pause":
                try:
                    self._send_json({"ok": True, "playback": playback_manager.pause()})
                except RuntimeError as exc:
                    self._send_json({"ok": False, "error_message": str(exc), "playback": playback_manager.status()}, status_code=400)
                return

            if path == "/api/playback/stop":
                try:
                    self._send_json({"ok": True, "playback": playback_manager.stop()})
                except RuntimeError as exc:
                    self._send_json({"ok": False, "error_message": str(exc), "playback": playback_manager.status()}, status_code=400)
                return

            if path == "/api/playback/speed":
                try:
                    self._send_json({"ok": True, "playback": playback_manager.set_speed(request_data.get("speed"))})
                except RuntimeError as exc:
                    self._send_json({"ok": False, "error_message": str(exc), "playback": playback_manager.status()}, status_code=400)
                return

            if path == "/api/recording/start":
                with recording_playback_lock:
                    if playback_manager.is_playback_active():
                        self._send_json(
                            {
                                "ok": False,
                                "error_message": "Cannot start recording while playback mode is active. Exit playback first.",
                                "recording": recording_manager.status(),
                            },
                            status_code=409,
                        )
                        return
                    try:
                        self._send_json({"ok": True, "recording": recording_manager.start()})
                    except RuntimeError as exc:
                        self._send_json({"ok": False, "error_message": str(exc), "recording": recording_manager.status()}, status_code=409)
                return

            if path == "/api/recording/stop":
                try:
                    self._send_json({"ok": True, "recording": recording_manager.stop()})
                except RuntimeError as exc:
                    self._send_json({"ok": False, "error_message": str(exc), "recording": recording_manager.status()}, status_code=409)
                return

            if path == "/api/recordings/delete":
                filename = request_data.get("filename")
                with recording_playback_lock:
                    if recording_manager.is_busy():
                        self._send_json(
                            {"ok": False, "error_message": "Cannot delete a recording while recording or saving is active."},
                            status_code=409,
                        )
                        return
                    playback = playback_manager.status()
                    if playback.get("mode") == "playback" and playback.get("filename") == filename:
                        self._send_json(
                            {"ok": False, "error_message": "Exit playback before deleting the loaded recording."},
                            status_code=409,
                        )
                        return
                    try:
                        recording_manager.delete_recording(filename)
                    except RuntimeError as exc:
                        self._send_json({"ok": False, "error_message": str(exc)}, status_code=400)
                        return
                self._send_json({"ok": True, "filename": filename})
                return

            action_map = {
                "/api/connect_devices": "connect_devices",
                "/api/stop": "stop",
            }
            action = action_map.get(path)
            if action is None:
                self._send_json({"ok": False, "error_message": "unknown endpoint"}, status_code=404)
                return

            ok, status_text, error = state.transition(action)
            if not ok:
                print(f"[web-viewer] request rejected: {error}", flush=True)
                self._send_json(
                    {
                        "ok": False,
                        "system_status": status_text,
                        "error_message": error,
                    },
                    status_code=400,
                )
                return

            if action == "connect_devices":
                try:
                    controller.connect_devices()
                except Exception as exc:
                    controller.stop()
                    state.force_status("ERROR", str(exc))
                    self._send_json(
                        {
                            "ok": False,
                            "system_status": state.snapshot()["system_status"],
                            "error_message": str(exc),
                        },
                        status_code=500,
                    )
                    return
            elif action == "stop":
                stream.invalidate()
                robot_motion_manager.stop(reset_pose=False)
                robot_motion_manager.update(state)
                controller.stop()
                recording_manager.shutdown()
                state.force_status("DISCONNECTED")

            self._send_json(
                {
                    "ok": True,
                    "system_status": state.snapshot()["system_status"],
                    "error_message": "",
                }
            )

        def log_message(self, fmt, *args):
            return

    return ViewerRequestHandler

def _start_http_server(
    state: ViewerState,
    controller: ProcessController,
    recording_manager: RecordingManager,
    playback_manager: PlaybackManager,
    host: str,
    port: int,
    robot_motion_manager=None,
    stream=None,
):
    handler = make_handler(state, controller, recording_manager, playback_manager, robot_motion_manager, stream)
    server = ThreadingHTTPServer((host, port), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


def run_viewer_hub(vis_queue, web_port=8081, host="127.0.0.1", inference=None):
    from visualization.robot.robot_model import (
        RobotLinkTransformExporter,
        RobotMeshManifestExporter,
        make_mock_return_chr,
    )

    recording_manager = RecordingManager(smpl_generator_factory=_make_recording_smpl_generator)
    playback_manager = PlaybackManager()
    state = ViewerState(recording_manager=recording_manager)
    controller = ProcessController(state=state, vis_queue=vis_queue)
    robot_motion_manager = RobotMotionManager(transport=controller.vr_transport)
    robot_transform_exporter = RobotLinkTransformExporter()
    robot_mesh_manifest = RobotMeshManifestExporter().export()
    mesh_worker = HumanMeshWorker(state)
    server = None
    stream = InferenceStream(inference, vis_queue, controller.vr_transport)
    mock_return_chr = make_mock_return_chr()
    state.update_robot(
        mock_return_chr,
        robot_transform_exporter.export(mock_return_chr),
        source="mock",
        robot_model=robot_mesh_manifest,
    )
    try:
        server = _start_http_server(
            state,
            controller=controller,
            recording_manager=recording_manager,
            playback_manager=playback_manager,
            robot_motion_manager=robot_motion_manager,
            stream=stream,
            host=host,
            port=web_port,
        )
        print(f"[web-viewer] ready: http://{host}:{web_port}", flush=True)
    except Exception:
        stream.close()
        print("[web-viewer] startup error", flush=True)
        traceback.print_exc()
        if server is not None:
            server.shutdown()
            server.server_close()
        return

    try:
        while True:
            robot_motion_manager.update(state)
            for event in controller.poll_background_events():
                event_type = event.get("event")
                if event_type == "listener_listening":
                    state.mark_device_waiting(event.get("ip"), event.get("port"))
                elif event_type == "listener_connected":
                    state.mark_device_connected(event.get("addr"))
                elif event_type == "mocap_warmup":
                    state.mark_mocap_warmup(
                        event.get("frames", 0),
                        event.get("required_frames", 1),
                    )
                elif event_type == "mocap_ready":
                    state.mark_mocap_running()
                elif event_type == "listener_error":
                    message = event.get("error", "PICO 人体接收服务异常")
                    print(f"[web-viewer] device error: {message}", flush=True)
                    state.set_device_error(message)

            try:
                msg = vis_queue.get(timeout=1.0 / 120.0)
            except queue.Empty:
                continue

            msg_type = msg.get("type")
            if msg_type == "robot":
                return_chr = msg["return_chr"]
                robot_debug_state = robot_transform_exporter.export(return_chr)
                state.update_robot(return_chr, robot_debug_state, source="real", robot_model=robot_mesh_manifest)
                # The optional robot feeder can also submit frames here.
                controller.send_robot_frame(return_chr)
            elif msg_type == "human":
                state.update_human(msg)
                mesh_worker.submit(msg)
            if msg_type in ("human", "prediction", "inference_status"):
                with stream.lock:
                    if msg_type == "inference_status":
                        stream.handle(msg, None, state, robot_transform_exporter, robot_mesh_manifest)
                        continue
                    if not stream.enabled or playback_manager.is_playback_active() or robot_motion_manager.status()["loaded"]:
                        continue
                    pid = controller.debug_snapshot()["mocap_pid"]
                    if pid is None:
                        continue
                    if msg_type == "human":
                        stream.submit(msg, pid)
                    else:
                        stream.handle(msg, pid, state, robot_transform_exporter, robot_mesh_manifest)
    except Exception:
        print("[web-viewer] crashed", flush=True)
        traceback.print_exc()
    finally:
        stream.close()
        controller.stop()
        mesh_worker.stop()
        if server is not None:
            server.shutdown()
            server.server_close()
        recording_manager.shutdown()
