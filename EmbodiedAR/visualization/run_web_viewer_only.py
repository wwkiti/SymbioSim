import multiprocessing
import argparse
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
    return parser.parse_args()


if __name__ == "__main__":
    _parse_args()

    from visualization.backend.web_viewer_server import run_viewer_hub

    multiprocessing.set_start_method("spawn", force=True)
    manager = multiprocessing.Manager()
    vis_queue = manager.Queue()
    run_viewer_hub(
        vis_queue,
        web_port=8081,
        host="0.0.0.0",
    )
