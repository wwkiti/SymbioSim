"""Offline check of the actual model and S53 mapping, without sockets."""
import argparse
import os
from pathlib import Path

import numpy as np


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inference-root", type=Path,
                        default=os.environ.get("EMBODIEDAR_INFERENCE_ROOT", "inference_assets"))
    parser.add_argument("--device", default="cuda:0")
    args = parser.parse_args()
    from .model import InteractionModel
    from .stream import S53Adapter
    from visualization.robot.vr_message_encoder import encode_s53_frame

    import torch
    torch.set_num_threads(2)
    model = InteractionModel(args.inference_root, "Handshake", args.device)
    adapter = S53Adapter()
    adapter.convert(model.warmup(), 0.5)
    pose = np.tile([0., 0., 0., 1.], (24, 1))
    pose[0] = [2 ** -0.5, 0., 0., 2 ** -0.5]
    frame = {"pose": pose, "shape": np.zeros(16), "trans": [0., 0., 1.]}
    model.predict(frame)
    for index in range(3):
        frame["trans"][0] += 0.01
        command = adapter.convert(model.predict(frame), 0.5)
        encode_s53_frame(index, command)
        print(f"frame={index} values={len(command)} root={command[:3]}")


if __name__ == "__main__":
    main()
