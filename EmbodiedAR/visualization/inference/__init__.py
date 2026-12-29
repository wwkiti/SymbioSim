"""Optional live interaction model. Heavy dependencies load only in the worker."""

ASSETS = (
    "last(4).ckpt",
    "traj_share_v2/sast_before427/model/CLIP_pretrained_weight.pkl",
    "traj_share_v2/sast_before427/model/TOKENIZER_pretrained_weight.pkl",
    "traj_share_v2/data/s42/mean_std.pkl",
    "traj_share_v2/ckpt/ik/best_228_model.t7",
    "data/s42/shape_optimized_v2.pkl",
    "data/pose_set/G003T002A013R016.npz",
)

OPTIONAL_MODULES = ("joblib", "einops", "yacs", "diffusers", "transformers", "trimesh")


def missing_requirements(root, find_spec):
    missing = [name for name in ASSETS if not (root / name).is_file()]
    missing.extend(name for name in OPTIONAL_MODULES if find_spec(name) is None)
    return missing
