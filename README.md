<div align="center">

# SymbioSim

**An AR platform and toolbox for humanoid robot research**<br>
Inspect an interaction in the lab, then replay it from any angle in a browser.

English | [简体中文](README_ZH.md)

[![Project Page](https://img.shields.io/badge/Project_Page-Live-0969da)](https://wwkiti.github.io/SymbioSim/) [![Paper — Coming Soon](https://img.shields.io/badge/Paper-Coming_Soon-536878)](#8-citation) [![License: TBD](https://img.shields.io/badge/License-TBD-lightgrey)](#10-documentation--notices)

[Quick Start](#3-quick-start) · [Web Viewer Walkthrough](#web-viewer-walkthrough) · [Architecture](#4-system-structure) · [Modules](#5-modules) · [Add Your Method](#6-add-your-method) · [Citation](#8-citation)

</div>

## 1. Project Overview

When a humanoid sits down in AR, does it meet the real chair at the right height? SymbioSim brings the room scan, robot trajectory and human motion into a shared coordinate frame. Pause just before the robot sits and rotate the view to check how its hips line up with the seat.

| PICO · AR passthrough | Web · 3DGS replay |
| :---: | :---: |
| <img src="docs/assets/demo_ar_passthrough.jpg" width="460" alt="A researcher wearing a PICO headset and the corresponding view of a waving Kuavo S53 in the lab"> | <img src="docs/assets/demo_3dgs_replay.jpg" width="460" alt="An SMPL body and Kuavo S53 shaking hands in a reconstructed room"> |
| A researcher waves to the virtual S53 in the lab. | A third-person replay of a human–robot handshake. |

**Try the prototype** with [EmbodiedAR](EmbodiedAR/README.md) on a PC, or build [KuavoCon](KuavoCon/README.md) from Unity source for PICO. The toolbox is being prepared for open-source release. The [research modules](#5-modules) describe how independent methods can share results and turn recorded trials into feedback for the next experiment.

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

Open [the local viewer](http://127.0.0.1:8081). For offline use, skip **连接设备** (Connect devices). Select `waist_demo.json` or your own S53 motion, click **加载** (Load) to preview frame 0, then press **▶** (Play). The [illustrated walkthrough](#web-viewer-walkthrough) shows how to add a room and review a recording.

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

![Proposed SymbioSim architecture linking real-world capture, AR synchronization, simulation and feedback across trials](docs/assets/architecture_en.png)

**Proposed platform architecture.** The **EmbodiedAR** web viewer and recording tools are available, along with **KuavoCon** Unity source for PICO. Hardware validation is pending. The `modules/*` folders are placeholders for standalone tools, with alignment integration underway. USD export, Isaac Sim integration and the policy learning loop are planned.

<details>
<summary>Repository layout and implementation status</summary>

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

</details>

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

### Web Viewer Walkthrough

Follow the S53 from standing to sitting. Press `Esc` to skip the opening handshake, then move the pointer to the **left edge** to open the drawer. Select any screenshot for a closer look.

<table>
<tr>
<td width="58%">

[![Control drawer with the S53 motion paused at 0.7 seconds above the floor grid](docs/assets/web_ui_control.png)](docs/assets/web_ui_control.png)

</td>
<td>

**1 · Control (控制)**

For an offline preview, skip **连接设备**. For live VR, click it and wait for the headset to connect before playing.

**Select S53 JSON → 加载 (Load) → ▶ (Play)**. Loading previews frame 0. Press the same button to pause, drag the timeline to seek or choose **0.5×**, **1×** or **2×**.

</td>
</tr>
<tr>
<td width="58%">

[![Scene and Display with 3dgs_registered.ply loaded and the S53 lowering toward the chair](docs/assets/web_ui_scene_display.png)](docs/assets/web_ui_scene_display.png)

</td>
<td>

**2 · Scene & Display (场景与显示)**

Scroll down in **控制**. Refresh the list and select a registered 3DGS file (`.ply`, `.splat`, `.spz`, `.ksplat`) or a PLY mesh. Toggle **显示三维场景** to compare the room with the bare grid.

In **自由** (Free), drag to orbit, right-drag to pan and scroll to zoom. **机器人** (Robot) and **真人** (Human) switch viewpoints when pose data is available. The moon or sun switches between light and dark themes.

</td>
</tr>
<tr>
<td width="58%">

[![Record and Replay in dark mode with the robot seated and the saved session paused at 3.4 seconds](docs/assets/web_ui_record_replay.png)](docs/assets/web_ui_record_replay.png)

</td>
<td>

**3 · Record & Replay (录制与回放)**

With tracking active, use **开始录制** (Start) and **结束录制** (End) to save the human and robot motion. Wait for saving to finish, select `Recording-<timestamp>.json.gz` and click **打开回放**.

Drag the replay timeline back to the moment the robot sits. Watch at **0.5×** to check the seat height. Click **退出回放** (Exit replay) to return to S53 motion controls.

</td>
</tr>
</table>

> [!NOTE]
> These screenshots use a local `sit_on_chair.json` and a robot-only recording. The scene, motion and recording are outside Git. Only the room has a visibility switch. The viewer shows the robot and human when it has data for them, and the grid stays on.

### More examples

Watch prototype demo videos of a human–robot handshake, box lifting and 3D replay on the [Project Page](https://wwkiti.github.io/SymbioSim/).

| Example | Available now | Showcase status |
| --- | --- | --- |
| S53 sitting in a reconstructed room | [Scene and motion walkthrough](#mode-3-example-3dgs-scene-and-custom-data) | Video pending |
| Live human and robot motion | [PICO workflow](#mode-2-live-ar-and-full-body-capture) · [Prototype views](#1-project-overview) | Hardware verification pending |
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
