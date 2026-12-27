"""CLI receiver for validating and observing canonical Pico skeleton frames."""

from __future__ import annotations

import argparse
import socket
import time

import numpy as np

try:
    from .udp_protocol import PicoFrameAssembler
    from .coordinate_transform import convert_pico_position
except ImportError:  # Supports both `python -m pico_tracker.udp_receiver` and direct execution.
    from udp_protocol import PicoFrameAssembler
    from coordinate_transform import convert_pico_position


def main() -> None:
    parser = argparse.ArgumentParser(description="Receive validated Pico tracker skeleton frames.")
    parser.add_argument("--bind-ip", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=10086)
    args = parser.parse_args()

    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, 4 * 1024 * 1024)
    sock.bind((args.bind_ip, args.port))
    assembler = PicoFrameAssembler()
    last_pelvis_print = 0.0
    while True:
        data, _ = sock.recvfrom(65535)
        try:
            frame = assembler.add_datagram(data)
        except ValueError:
            continue
        if assembler.requires_recalibration:
            assembler.requires_recalibration = False
        if frame is not None:
            now = time.monotonic()
            if now - last_pelvis_print >= 1.0:
                converted_positions = np.asarray(
                    [convert_pico_position(position) for position in frame.positions],
                    dtype=np.float32,
                )
                print(f"joints_converted epoch={frame.tracking_space_epoch}", flush=True)
                for joint_index, joint_position in enumerate(converted_positions):
                    print(
                        f"[{joint_index:02d}] "
                        f"({float(joint_position[0]):.6f}, "
                        f"{float(joint_position[1]):.6f}, "
                        f"{float(joint_position[2]):.6f})",
                        flush=True,
                    )
                last_pelvis_print = now


if __name__ == "__main__":
    main()
