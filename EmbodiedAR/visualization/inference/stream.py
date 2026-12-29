"""Live interaction worker, latest-frame mailbox and S53 preview/transport."""
from collections import deque
from importlib.util import find_spec
import multiprocessing as mp
import os
from pathlib import Path
import queue
import threading
import time

import numpy as np

from visualization.robot.vr_message_encoder import encode_s53_frame
from . import missing_requirements
from .adapter import S53Adapter
from .fixed_motion import FPS, FixedMotion, mode_for
from .initial_pose import ACTION_DISTANCES

MAX_AGE = 0.5
PERIOD = 1.0 / FPS


class LatestFrame:
    """One synchronized slot. No multiprocessing.Queue feeder thread or backlog."""
    def __init__(self):
        # Capture time, source PID, session number and SMPL (24 xyzw, 10 betas, xyz).
        self.data = mp.Array("d", 3 + 96 + 10 + 3)

    def put(self, timestamp, key, frame):
        values = np.concatenate(([timestamp, *key], np.asarray(frame["pose"]).reshape(-1)[:96],
                                 np.asarray(frame["shape"]).reshape(-1)[:10],
                                 np.asarray(frame["trans"]).reshape(3)))
        if len(values) != len(self.data) or not np.isfinite(values).all():
            raise ValueError("Invalid SMPL frame")
        with self.data.get_lock():
            np.frombuffer(self.data.get_obj())[:] = values

    def take(self):
        with self.data.get_lock():
            slot = np.frombuffer(self.data.get_obj())
            if not slot[0]:
                return None
            values = slot.copy()
            slot[0] = 0
        return (values[0], (int(values[1]), int(values[2])),
                {"pose": values[3:99].reshape(24, 4), "shape": values[99:109], "trans": values[109:]})


def _next_tick(deadline, now):
    # Advance along the original monotonic grid. Skip missed ticks without
    # drifting to the input frequency or bursting to catch up after a stall.
    return deadline + max(1, int((now - deadline) / PERIOD) + 1) * PERIOD


def _worker(root, device, commands, inputs, outputs, stopped):
    model = adapter = player = None
    session = last = None
    deadline = time.monotonic()

    def report(status, error=""):
        outputs.put(dict(type="inference_status", generation=generation, status=status, error=error))

    while not stopped.is_set():
        try:
            timeout = max(0., deadline - time.monotonic()) if player is not None else 0.2
            generation, action, mode = commands.get(timeout=timeout)
        except queue.Empty:
            if player is None:
                continue
        else:
            player = session = last = None
            if not action:
                continue
            try:
                if adapter is None:
                    adapter = S53Adapter()
                if mode == "fixed":
                    player = FixedMotion(root, action)
                else:
                    if model is None:
                        import torch
                        from .model import InteractionModel

                        # The small single-frame CPU SMPL operations otherwise
                        # fan out across every host core, stalling the GPU.
                        torch.set_num_threads(2)
                        model = InteractionModel(root, action, device)
                        report("warming_up")
                        adapter.convert(model.warmup(), 0.5)
                    model.set_action(action)
                    player = model
                report("ready")
                print(f"[inference] ready: {action} ({mode})", flush=True)
                deadline = time.monotonic()
            except Exception as exc:
                if mode != "fixed":
                    model = None
                player = None
                report("error", f"{type(exc).__name__}: {exc}")
            continue

        now = time.monotonic()
        item = inputs.take()
        try:
            if item is None:
                continue
            timestamp, key, frame = item
            if now - timestamp >= MAX_AGE or key[1] < generation:
                continue
            if key != session or timestamp - last > MAX_AGE:
                player.reset()
            session, last = key, timestamp
            if mode == "fixed":
                command = player.step(frame, now, adapter)
            else:
                prediction = player.predict(frame)
                if prediction is None:
                    continue
                command = adapter.convert(prediction, np.clip((time.monotonic() - timestamp) * FPS, 0, 1))
            if command is None:
                continue
            if not np.isfinite(command).all():
                raise ValueError("Non-finite S53 command")
            outputs.put(dict(type="prediction", generation=generation, key=key, timestamp=timestamp,
                             command=command, completed=mode == "fixed" and player.completed))
        except Exception as exc:
            report("frame_error", f"{type(exc).__name__}: {exc}")
            player.reset()
        finally:
            deadline = _next_tick(deadline, time.monotonic())


class InferenceStream:
    def __init__(self, options, outputs, transport):
        self.lock = threading.RLock()
        default = Path(__file__).resolve().parents[2] / "inference_assets"
        self.root = Path(getattr(options, "inference_root",
                                 os.environ.get("EMBODIEDAR_INFERENCE_ROOT", default))).expanduser().resolve()
        self.device = getattr(options, "device", "cuda:0")
        self.missing = missing_requirements(self.root, find_spec)
        self.outputs = outputs
        self.process = None
        self.vr = transport
        self.token = None
        self.enabled = False
        # The switch represents the setting for the next interactive start, even
        # while idle. CLI preview applies only to the auto-started session.
        self.start_vr_enabled = True
        self.vr_enabled = not getattr(options, "infer", None) or options.infer_vr
        self.transport = self.vr if self.vr_enabled else None
        self.action = getattr(options, "infer", None) or "Handshake"
        self.mode = mode_for(self.root, self.action)
        self.phase = "unavailable" if self.missing else "disabled"
        self.error = ""
        self.index = self.generation = self.sequence = 0
        self.times = deque(maxlen=21)
        self.key = self.source = self.latency = self.captured = None
        if getattr(options, "infer", None) and not self.missing:
            try:
                self.start(self.action)
            except (OSError, RuntimeError) as exc:
                self.phase, self.error = "error", str(exc)
                print(f"[inference] {exc}", flush=True)

    def _spawn(self):
        self.inputs = LatestFrame()
        self.commands = mp.Queue()
        self.stopped = mp.Event()
        process = mp.Process(target=_worker, name="interaction-model", daemon=True,
                             args=(self.root, self.device, self.commands, self.inputs,
                                   self.outputs, self.stopped))
        process.start()
        self.process = process

    def _cancel_vr(self):
        if self.token is not None:
            self.vr.cancel_action(self.token)
            self.token = None

    def set_vr(self, enabled):
        if not isinstance(enabled, bool):
            raise ValueError("vr_enabled 必须为布尔值。")
        with self.lock:
            if not enabled:
                self._cancel_vr()
            self.start_vr_enabled = self.vr_enabled = enabled
            self.transport = self.vr if enabled else None

    def invalidate(self):
        """Discard pending output and history when a different source takes over."""
        with self.lock:
            self._cancel_vr()
            self.source = self.key = self.captured = None
            self.times.clear()
            self.latency = None

    def start(self, action, vr_enabled=None):
        if not isinstance(action, str) or action not in ACTION_DISTANCES:
            raise ValueError("请选择支持的交互动作。")
        with self.lock:
            if self.missing:
                raise RuntimeError("缺少推理资源或依赖：" + ", ".join(self.missing))
            if vr_enabled is not None:
                self.set_vr(vr_enabled)
            if self.process is None or not self.process.is_alive():
                self._spawn()
            self.invalidate()
            self.sequence += 1
            self.generation = self.sequence
            self.action, self.mode = action, mode_for(self.root, action)
            self.phase, self.error, self.index = "loading", "", 0
            self.enabled = True
            self.commands.put((self.generation, self.action, self.mode))

    def stop(self):
        with self.lock:
            self.invalidate()
            self.enabled = False
            self.phase, self.error = ("unavailable" if self.missing else "disabled"), ""
            self.sequence += 1
            self.generation = self.sequence
            if self.process is not None and self.process.is_alive():
                self.commands.put((self.generation, None, None))

    def status(self, blocked=False):
        with self.lock:
            if self.enabled and self.process is not None and not self.process.is_alive():
                self.invalidate()
                self.phase, self.enabled = "error", False
                self.error = f"推理进程已退出 ({self.process.exitcode})"
            active = bool(self.enabled and not blocked and self.times and
                          time.monotonic() - self.times[-1] < MAX_AGE)
            fps = 0.
            if active and len(self.times) > 1 and self.times[-1] > self.times[0]:
                fps = (len(self.times) - 1) / (self.times[-1] - self.times[0])
            return dict(available=not self.missing, enabled=self.enabled, active=active,
                        status="running" if active else self.phase, action=self.action,
                        actions=list(ACTION_DISTANCES), mode=self.mode, predictions=self.index,
                        latency_ms=self.latency, fps=round(fps, 2), vr_enabled=self.vr_enabled,
                        error=self.error, missing=self.missing, generation=self.generation)

    def submit(self, frame, pid):
        with self.lock:
            if not self.enabled or self.phase != "ready":
                return
            try:
                now = time.monotonic()
                timestamp = float(frame.get("captured_at", now))
                if not 0 <= now - timestamp < MAX_AGE:
                    return
                source = (pid, frame.get("tracking_space_epoch"))
                if self.source != source or self.captured is None or timestamp - self.captured > MAX_AGE:
                    self.invalidate()
                    self.sequence += 1
                    self.source, self.key = source, (pid, self.sequence)
                elif timestamp <= self.captured:
                    return
                self.inputs.put(timestamp, self.key, frame)
                self.captured = timestamp
            except (KeyError, ValueError, TypeError, OverflowError) as exc:
                self.error = str(exc)

    def handle(self, msg, pid, state, exporter, manifest):
        with self.lock:
            if not self.enabled or msg["generation"] != self.generation:
                return
            if msg["type"] == "inference_status":
                self.error = msg["error"]
                if msg["status"] != "frame_error":
                    self.phase = msg["status"]
                    if self.phase == "error":
                        self.enabled = False
                return
            try:
                if not self.publish(msg, pid, state, exporter, manifest):
                    return
                now = time.monotonic()
                self.times.append(now)
                self.error = ""
                self.latency = round((now - msg["timestamp"]) * 1000, 1)
                if msg.get("completed"):
                    self.enabled, self.phase = False, "completed"
            except Exception as exc:
                self.error = f"{type(exc).__name__}: {exc}"

    def publish(self, msg, pid, state, exporter, manifest):
        deadline = msg["timestamp"] + MAX_AGE
        if self.key is None or msg["key"] != self.key or pid != self.key[0] or time.monotonic() >= deadline:
            return False
        command = msg["command"]
        if len(command) != 40 or not np.isfinite(command).all():
            raise ValueError("Invalid S53 command")
        state.update_robot(command, exporter.export(command), source="inference",
                           robot_model=manifest, frame_index=self.index)
        if self.transport:
            if self.token is None or not self.transport.is_action_connected(self.token):
                self.token = self.transport.begin_action(self.action, FPS)
            if self.token is not None:
                self.transport.send_action_frame(encode_s53_frame(self.index, command),
                                                 self.token, self.index, deadline)
        self.index += 1
        return True

    def close(self):
        with self.lock:
            self.stop()
            if self.process is not None:
                self.stopped.set()
                self.process.join(timeout=2)
                if self.process.is_alive():
                    self.process.terminate()
                    self.process.join()
                self.commands.cancel_join_thread()
                self.commands.close()
                self.process = None
