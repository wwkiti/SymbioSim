# Download and place the SMPL model

English | [简体中文](README_ZH.md)

[SMPL code and models](../../README.md) · [EmbodiedAR installation](../../../README.md#installation-and-startup)

Model parameters are excluded from this project. Place a compatible model you have permission to use in this directory.

1. Register and sign in at the [official SMPL site](https://smpl.is.tue.mpg.de/).
2. Read and accept the applicable [official model license](https://smpl.is.tue.mpg.de/modellicense.html). Open Downloads after signing in and download the SMPL model.
3. Check the model type and format. Place the compatible neutral model alongside this file at `smpl/data/vibe_data/SMPL_NEUTRAL.pkl` relative to `EmbodiedAR/`. Compatibility with the latest official download remains unverified. Renaming a file alone cannot establish compatibility.

| File | Requirement |
| --- | --- |
| `SMPL_NEUTRAL.pkl` | Required by the default viewer. Obtain it from the official site. |
| `SMPL_MALE.pkl`, `SMPL_FEMALE.pkl` | Optional. The default viewer uses neither. |
| `J_regressor_extra.npy` | Required by the project wrapper. Obtain it separately. Git excludes the file, and the official model package may omit it. The maintainers still need to verify its origin and redistribution rights. |

The official download requires individual registration and license acceptance. This guide links to the official site and provides no mirror or direct link that bypasses sign-in. Keep downloaded SMPL parameters out of public distribution packages. See the [asset guide](../../../docs/assets.md) (Chinese) for other runtime files.
