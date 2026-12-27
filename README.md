# SymbioSim

An AR platform and toolbox for humanoid robot research, now being prepared for open-source release.

English | [简体中文](README_ZH.md)

[![Project Page — Coming Soon](https://img.shields.io/badge/Project_Page-Coming_Soon-536878)](#7-examples) [![Paper — Coming Soon](https://img.shields.io/badge/Paper-Coming_Soon-536878)](#8-citation) · [Quick Start](#3-quick-start) · [Modules](#5-modules) · [Add Your Method](#6-add-your-method) · [Citation](#8-citation) · [![License: TBD](https://img.shields.io/badge/License-TBD-lightgrey)](#10-documentation--notices)

## 1. Project Overview

When a humanoid sits down in AR, does it meet the real chair at the right height and position? SymbioSim brings the reconstructed room, the robot trajectory and human motion into a common frame so researchers can inspect where an interaction succeeds or fails.

This repository is the integration point for independent research methods and their results. **Today you can** replay motion in a browser or build the PICO client from Unity source. The standalone reconstruction, registration, motion generation and evaluation tools are being defined in [Modules](#5-modules). The goal is to turn recorded trials into structured feedback for the next experiment.

## 2. Highlights

- **AR visualization** — Inspect a robot in the browser or place it in the laboratory through a PICO spatial anchor.
- **Reconstruction** — View 3D Gaussian splatting (3DGS) scenes and meshes exported by your own pipeline.
- **Alignment** — Match a pre-registered scene to the laboratory origin and heading using two floor markers.
- **Robot interaction** — Play Kuavo S53 motion alongside live or recorded human movement.
- **Evaluation and feedback** — Review recordings now. Automated metrics and reports are planned.
- **Extensible toolbox** — Develop and test one method independently, then share its outputs with other modules.

## 3. Quick Start

**Do I need a VR headset? No.** Start in a browser on your PC. Only live headset interaction and body capture require PICO hardware.

| I want to… | Start here | What I need |
| --- | --- | --- |
| Inspect or replay a motion | [1. PC demo](#mode-1-pc-demo-without-a-headset) **Recommended** | Python, local model assets and a browser |
| See the robot in AR and capture body motion | [2. PICO + PC](#mode-2-live-ar-and-full-body-capture) | PC setup, compatible headset and trackers for capture |
| Load an example scene or my own data | [3. Scene and motion](#mode-3-example-3dgs-scene-and-custom-data) | PC setup and local PLY or S53 JSON files |
| Integrate an algorithm | [4. Custom module](#mode-4-custom-module) | Your method and test inputs |

### Mode 1. PC demo without a headset

Use Bash and Python 3.10. From the repository root, install the viewer dependencies. The web interface is prebuilt.

```bash
cd EmbodiedAR
python3.10 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

**Before launching**, follow the [model guide](EmbodiedAR/smpl/data/vibe_data/README.md) and [asset checklist](EmbodiedAR/README.md#obtain-and-place-the-smpl-model). Even offline, startup requires a licensed `SMPL_NEUTRAL.pkl`, the separate `J_regressor_extra.npy` and the S53 URDF with all referenced STL meshes. These files are outside Git. Sources for the regressor and robot assets still need confirmation.

No recorded motion yet? [Generate and validate a two-second S53 motion](modules/robot/README.md#try-a-synthetic-motion) in the same directory. The format check works even before you have the models.

With the models in place, run this in the same shell on a trusted network.

```bash
bash start_web_viewer.sh
```

Open [the local viewer](http://127.0.0.1:8081). Leave **连接设备** (Connect devices) off. Select `waist_demo.json` or your own S53 motion, click **加载** (Load) to preview the first frame, then press **Play**. You can pause, seek or replay a saved session under **录制与回放** (Record and replay).

### Mode 2. Live AR and full-body capture

1. Check [device compatibility](KuavoCon/README.md#device-compatibility). The target is PICO 4 Ultra with spatial anchors. Full-body capture needs calibrated PICO Motion Trackers and 24-joint tracking.
2. Follow the [PC–PICO setup guide](docs/vr_pc_setup.md) to configure, build and install KuavoCon.
3. Start EmbodiedAR as in Mode 1, click **连接设备**, then launch the headset app and create or restore the laboratory anchor.
4. After the robot connects, play an S53 motion. Check human tracking separately and record a trial for review.

### Mode 3. Example 3DGS scene and custom data

Supply authorized files locally. **Neither example is included in Git.** Create the directories under `EmbodiedAR/` if needed.

| Example path | In the viewer |
| --- | --- |
| `scene/3dgs_registered.ply` | Refresh **场景与显示** (Scene and display), select the scene and wait for it to load. |
| `kuavo_s53_data/sit_on_chair_corrected.json` | Select the motion, click Load, check the first pose against the chair and press Play. |

Use your own filenames in the same directories. Register the scene in advance and follow the [S53 frame format](docs/communication_protocol.md#动作文件) (Chinese). The viewer uses the supplied coordinates. See the [motion demo](EmbodiedAR/README.md#motion-demo) for playback limits.

### Mode 4. Custom module

Go to [Add Your Method](#6-add-your-method). You can test a reconstruction, alignment, robot or evaluation method without starting either viewer.

## 4. System Structure

```text
SymbioSim/
|-- modules/
|   |-- reconstruction/   [Placeholder]    3DGS and mesh export
|   |-- alignment/        [In integration] Spatial registration
|   |-- robot/            [Placeholder]    Embodiments and motion generation
|   `-- evaluation/       [Placeholder]    Metrics and feedback reports
|-- EmbodiedAR/           [Available]      Web demo and recording
|-- KuavoCon/             [Source]         Unity client for PICO
`-- docs/                 [Available]      Setup guides and shared protocol
```

## 5. Modules

**EmbodiedAR is the visualization and evaluation frontend.** It lets you inspect and replay results. You can run your reconstruction, alignment and motion generation methods independently of it.

| Module | Responsibility | Current status |
| --- | --- | --- |
| [Reconstruction](modules/reconstruction/README.md) | Camera data to a 3DGS scene or triangle mesh | Placeholder for exporters |
| [Alignment](modules/alignment/README.md) | Scene and landmarks to a registered scene and transform | Toolkit in integration. Headset calibration lives in KuavoCon. |
| [Robot](modules/robot/README.md) | Robot model and task to a motion trajectory | Generation planned. S53 playback exists in both clients. |
| [Evaluation](modules/evaluation/README.md) | Trials and references to metrics, failure cases and feedback | Report format proposed |
| [Web demo · EmbodiedAR](EmbodiedAR/README.md) | Inspect scenes and motion, record and replay sessions | Available with local assets |
| [AR/VR client · KuavoCon](KuavoCon/README.md) | Anchor the robot in the lab and stream body tracking | Unity source available. Hardware verification pending. |

## 6. Add Your Method

1. **Choose a folder** in the [module table](#5-modules). Add `modules/<module>/<method>/` with its own README, dependencies, example input, run command and tests. Keep restricted data local.
2. **Document the handoff.** For a scene, specify units, axes, scale and transform direction. For a trajectory, specify the robot, joint order and time base. The viewer already accepts registered PLY and [S53 JSON](modules/robot/README.md#existing-s53-playback-format).
3. **Run a controlled test.** Pin the input, calibration and method version. Run your method and its tests independently. Compare against a baseline and optionally replay the result in EmbodiedAR.

**[Planned / Example Interface]** The following describes the intended workflow. The repository does not yet provide a shared runner or report generator.

```text
method(input, config) -> output + run metadata
evaluate(output, reference, metadata) -> metrics + failed cases + feedback
```

For example, if a chair landmark exceeds the distance threshold in the [sample report](modules/evaluation/README.md), check scale and heading, change one setting and rerun on the same landmarks. Compare the reports to see which errors decreased.

## 7. Examples

The **Project Page** will host the full gallery and videos. Until then, use these local walkthroughs.

| Example | Available now | Showcase status |
| --- | --- | --- |
| S53 sitting in a reconstructed room | [Scene and motion walkthrough](#mode-3-example-3dgs-scene-and-custom-data) | Video pending |
| Live human and robot motion | [PICO workflow](#mode-2-live-ar-and-full-body-capture) | Screenshots pending |
| Registration error | [Illustrative JSON report](modules/evaluation/README.md) | Measured report pending |

## 8. Citation

**[To be updated]** These BibTeX templates reserve entries for Haoran's paper and the SymbioSim toolbox. Publication details are pending.

```bibtex
@misc{haoran_paper,
  author = {[To be updated]},
  title  = {[To be updated]},
  year   = {[To be updated]}
}

@software{symbiosim,
  title  = {{SymbioSim}},
  author = {[To be updated]},
  year   = {[To be updated]},
  url    = {https://github.com/wwkiti/SymbioSim}
}
```

## 9. Roadmap

- [x] **Phase 1** · Provide the web viewer, S53 replay, PICO client source and bilingual setup guides.
- [ ] **Phase 2** · Integrate reconstruction, registration and motion generation methods with reproducible tests.
- [ ] **Phase 3** · Validate anchors and full-body capture on hardware, then publish benchmark inputs and structured feedback reports.
- [ ] **Ongoing maintenance** · Version interfaces, run regression tests and keep bilingual examples and asset notices in sync.

## 10. Documentation & Notices

- [PC–PICO setup and troubleshooting](docs/vr_pc_setup.md) · [简体中文](docs/vr_pc_setup_zh.md) · [Communication protocol](docs/communication_protocol.md) (Chinese)
- [EmbodiedAR installation](EmbodiedAR/README.md) · [SMPL model guide](EmbodiedAR/smpl/data/vibe_data/README.md)
- [KuavoCon build and compatibility](KuavoCon/README.md) · [Spatial anchor guide](KuavoCon/docs/spatial_anchor_guide.md) (Chinese)

**License: TBD.** Open-source release terms are pending. Third-party code, models and datasets retain their own terms.

**Verification limits.** This revision has not been built in Unity or validated on physical PICO hardware. Anchor recovery and real-world alignment remain unverified. Demo trajectories are for visualization only. Never send them to a physical robot.
