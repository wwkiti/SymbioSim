# Spatial alignment and registration

English | [简体中文](README_ZH.md) · [SymbioSim Home](../../README_EN.md) · [Add Your Method](../../README_EN.md#6-add-your-method)

**Status — In Integration.** This folder is a placeholder for a standalone registration toolkit. [KuavoCon](../../KuavoCon/README.md) already implements headset anchor calibration and recovery. EmbodiedAR expects a pre-registered scene.

## Calibration conventions in use

Use a right-handed, Z-up world in metres for S53 motion. Match the laboratory floor origin and positive X direction. For PICO calibration the second marker must be at least 25 cm from the origin along +X. The robot encoder maps world position `[x, y, z]` to Unity `[-y, z, x]` once. Keep the web scene in world coordinates.

Before loading a 3DGS `.ply` scene, use [SuperSplat Editor](https://superspl.at/editor) in your browser to clean it up, crop it and adjust its translation, rotation and scale. Follow the [alignment workflow](../../README_EN.md#4-coordinate-system-alignment--scene-registration) and measure the error in your lab.

See the [anchor procedure](../../KuavoCon/docs/spatial_anchor_guide.md) and [coordinate conversions](../../docs/communication_protocol.md) (Chinese).

## [Planned / Example Interface]

- **Input** — Reconstruction, source axes and units, corresponding landmarks in the scene and laboratory, plus any known scale.
- **Output** — Registered PLY, source-to-world transform with scale and direction, calibration metadata and residuals in metres. Apply the transform to the exported geometry before viewing.
- **Test** — Check the origin and +X direction, then measure error on landmarks held out of the fit. Pass those errors to [evaluation](../evaluation/README.md).

Place code in `modules/alignment/<method>/` with a README, reproducible calibration example and tests. Document transform order and how the method handles unknown scale or insufficient landmarks.
