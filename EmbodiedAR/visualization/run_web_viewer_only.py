import multiprocessing
import argparse
import os
from importlib.util import find_spec
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))


def _parse_args():
    parser = argparse.ArgumentParser(description="Start the EmbodiedAR web viewer.")
    parser.add_argument(
        "--pico",
        action="store_true",
        help="Use Pico tracker UDP input (the only supported input).",
    )
    from visualization.inference.initial_pose import ACTION_DISTANCES

    parser.add_argument("--infer", choices=sorted(ACTION_DISTANCES), help="Predict a live interaction from Pico SMPL frames.")
    parser.add_argument("--inference-root", type=Path,
                        default=os.getenv("EMBODIEDAR_INFERENCE_ROOT", str(REPO_ROOT / "inference_assets")),
                        help="Trusted external directory containing last(4).ckpt, data and traj_share_v2.")
    parser.add_argument("--device", default="cuda:0", help="PyTorch inference device.")
    parser.add_argument("--infer-vr", action="store_true", help="Also send predictions to the connected S53 VR client.")
    args = parser.parse_args()
    if args.infer_vr and not args.infer:
        parser.error("--infer-vr requires --infer")
    args.inference_root = args.inference_root.expanduser().resolve()
    if args.infer:
        from visualization.inference import missing_requirements
        missing = missing_requirements(args.inference_root, find_spec)
        if missing:
            print("[inference] disabled, missing: " + ", ".join(missing), file=sys.stderr)
            args.infer = None
            args.infer_vr = False
    return args


if __name__ == "__main__":
    options = _parse_args()

    from visualization.backend.web_viewer_server import run_viewer_hub

    multiprocessing.set_start_method("spawn", force=True)
    manager = multiprocessing.Manager()
    vis_queue = manager.Queue()
    run_viewer_hub(
        vis_queue,
        inference=options,
        web_port=8081,
        host="0.0.0.0",
    )
