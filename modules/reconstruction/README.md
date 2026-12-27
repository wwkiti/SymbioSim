# 3D environment reconstruction

English | [简体中文](README_ZH.md) · [SymbioSim Home](../../README_EN.md) · [Add Your Method](../../README_EN.md#6-add-your-method)

**Status — Placeholder.** This directory is reserved for reconstruction methods. It contains no trainer, exporter or command-line tool.

## [Planned / Example Interface]

| Stage | Data |
| --- | --- |
| Input | Images or RGB-D frames, camera intrinsics and any available poses. Document the capture sequence, depth units and pose direction. |
| Output | A 3D Gaussian splatting (3DGS) scene or triangle mesh in PLY format, with the source frame, axes, scale and reconstruction settings recorded alongside it. |
| Handoff | Give the scene and its metadata to [alignment](../alignment/README.md). If scale is unknown, state that explicitly before registration. |

## Contribute a method

Place code in `modules/reconstruction/<method>/`. Include a README with dependencies, a reproducible run, a small permitted test input and the expected export. Check that a known distance survives export and that the PLY header describes the intended geometry.

Run reconstruction independently. To inspect a registered export, put the PLY in `EmbodiedAR/scene/` and follow the [viewer instructions](../../EmbodiedAR/visualization/frontend/web_viewer/README.md#scene-files). The viewer reads the coordinates as supplied.
