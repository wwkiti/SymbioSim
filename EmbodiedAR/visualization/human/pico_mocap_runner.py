"""Pico-backed human producer using the existing ``human`` queue contract."""

from __future__ import annotations

import socket
import time

import numpy as np

from pico_tracker import PicoFrameAssembler, PicoRadarExtrinsic, PicoSmplAdapter


DEFAULT_PICO_PORT = 10086


def _load_extrinsic(epoch: int) -> PicoRadarExtrinsic:
    """Create the epoch-bound converter.

    The fixed Pico axis conversion already yields the final SMPL/world
    coordinates, so no additional calibration rotation or translation is
    loaded or applied.
    """
    return PicoRadarExtrinsic(
        rotation_xyzw=np.asarray([0.0, 0.0, 0.0, 1.0], dtype=np.float32),
        translation_m=np.zeros(3, dtype=np.float32),
        tracking_space_epoch=int(epoch),
    )


def run_pico_mocap(
    vis_queue,
    event_queue=None,
    ready_event=None,
    bind_ip="0.0.0.0",
    port=DEFAULT_PICO_PORT,
    calibration_file=None,
    shutdown_event=None,
):
    """Receive Pico UDP frames and publish the existing human message shape."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, 4 * 1024 * 1024)
    sock.settimeout(0.2)
    sock.bind((bind_ip, int(port)))
    if ready_event is not None:
        ready_event.set()
    if event_queue is not None:
        event_queue.put({"event": "listener_listening", "ip": bind_ip, "port": int(port), "source": "pico"})

    assembler = PicoFrameAssembler()
    adapter = PicoSmplAdapter()
    extrinsic = None
    connected_reported = False
    ready_reported = False
    try:
        while shutdown_event is None or not shutdown_event.is_set():
            try:
                data, address = sock.recvfrom(65535)
            except socket.timeout:
                continue
            try:
                frame = assembler.add_datagram(data)
            except ValueError:
                continue
            if frame is None:
                continue

            if not connected_reported:
                connected_reported = True
                if event_queue is not None:
                    event_queue.put({"event": "listener_connected", "addr": list(address), "source": "pico"})

            if assembler.requires_recalibration:
                extrinsic = None
                assembler.requires_recalibration = False
                if event_queue is not None:
                    event_queue.put({
                        "event": "tracking_space_changed",
                        "tracking_space_epoch": frame.tracking_space_epoch,
                        "source": "pico",
                    })

            if extrinsic is None:
                extrinsic = _load_extrinsic(frame.tracking_space_epoch)
            try:
                smpl_frame = adapter.convert(frame, extrinsic)
            except (ValueError, RuntimeError):
                extrinsic = None
                continue

            human_message = smpl_frame.to_human_message()
            human_message["pico_raw_positions"] = frame.positions[None, ...]
            vis_queue.put(human_message)
            if event_queue is not None and not ready_reported:
                ready_reported = True
                event_queue.put({"event": "mocap_warmup", "frames": 1, "required_frames": 1, "source": "pico"})
                event_queue.put({"event": "mocap_ready", "source": "pico"})
    finally:
        sock.close()
