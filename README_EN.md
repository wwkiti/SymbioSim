<div align="center">

<h1><img src="docs/assets/symbiosim_icon.svg" width="32" height="32" alt="SymbioSim" align="absmiddle" /> SymbioSim</h1>

**An AR toolbox for humanoid robotics and embodied AI research**

[简体中文](README.md) | English

[![Project Page](https://img.shields.io/badge/Project_Page-Live-3B6EA5)](https://wwkiti.github.io/SymbioSim/) [![SymBridge paper · SIGGRAPH Asia 2025](https://img.shields.io/badge/SymBridge-SIGGRAPH_Asia_2025-3B6EA5)](https://arxiv.org/abs/2502.07358) [![AG²aussian paper · ICCV 2025](https://img.shields.io/badge/AG%C2%B2aussian-ICCV_2025-3B6EA5)](https://arxiv.org/abs/2508.01740) [![License: TBD](https://img.shields.io/badge/License-TBD-lightgrey)](#9-documentation--notices)

[Quick Start](#3-quick-start) · [Alignment & Registration](#4-coordinate-system-alignment--scene-registration) · [Modules](#5-modules) · [Add Your Method](#6-add-your-method) · [System Overview & Video Demos](#system-overview--video-demos) · [Web Viewer Walkthrough](#web-viewer-walkthrough) · [Citation](#8-citation)

</div>

## 1. Project Overview

SymbioSim is an augmented reality (AR) platform for human-in-the-loop simulation and evaluation in humanoid robotics and embodied AI. It brings reconstructed 3D scenes, robot trajectories and human motion capture data into a shared coordinate frame for multi-view replay, real-time AR interaction and algorithm evaluation.

| PICO · AR passthrough | Web · 3DGS replay |
| :---: | :---: |
| <img src="docs/assets/demo_ar_passthrough.jpg" width="460" alt="A researcher wearing a PICO headset and the corresponding view of a waving Kuavo S53 in the lab"> | <img src="docs/assets/demo_3dgs_replay.jpg" width="460" alt="An SMPL body and Kuavo S53 shaking hands in a reconstructed room"> |
| A researcher waves to the virtual S53 in the lab. | A third-person replay of a human–robot handshake. |

[EmbodiedAR](EmbodiedAR/README.md) provides browser-based visualization, recording and replay. [KuavoCon](KuavoCon/README.md) handles spatial anchoring and body tracking on PICO. The [research modules](#5-modules) let researchers develop and test reconstruction, registration, motion generation and evaluation methods independently.

## 2. Highlights

- **AR visualization** — Inspect a robot in the browser or place it in the laboratory through a PICO spatial anchor.
- **Reconstruction** — View 3D Gaussian splatting (3DGS) scenes and meshes exported by your own pipeline.
- **Alignment** — Match a pre-registered scene to the laboratory origin and heading using two floor markers.
- **Robot interaction** — Play Kuavo S53 motion alongside live or recorded human movement.
- **Evaluation and feedback** — Step through recordings, bookmark frames and export notes as JSON. Automated metrics and reports are planned.
- **Extensible toolbox** — Develop and test one method independently, then share its outputs with other modules.

## 3. Quick Start

You can replay robot motion in a desktop browser. Only live headset interaction and body capture require PICO hardware.

| Task | Start here | Requirements |
| --- | --- | --- |
| Inspect or replay a motion | [1. PC demo](#mode-1-pc-demo-without-a-headset) **Recommended for first use** | Python, local model assets and a browser |
| See the robot in AR and capture body motion | [2. PICO + PC](#mode-2-live-ar-and-full-body-capture) | PC setup, compatible headset and trackers for capture |
| Load the example scene or custom data | [3. Scene and motion](#mode-3-example-3dgs-scene-and-custom-data) | PC setup and a scene file or S53 JSON |
| Integrate an algorithm | [4. Custom module](#mode-4-custom-module) | Your method and test inputs |

### Mode 1. PC demo without a headset

Use Bash and Python 3.10. From the repository root, install the viewer dependencies. The web interface is prebuilt.

```bash
cd EmbodiedAR
python3.10 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

**The viewer requires local model files even offline.** These files are excluded from the repository.

- Follow the [model guide](EmbodiedAR/smpl/data/vibe_data/README.md) to accept the [official SMPL license](https://smpl.is.tue.mpg.de/modellicense.html) and download a compatible neutral model, `SMPL_NEUTRAL.pkl`.
- Use the [asset checklist](EmbodiedAR/README.md#obtain-and-place-the-smpl-model) to supply the auxiliary regressor `J_regressor_extra.npy`, the S53 URDF and all referenced STL meshes separately.

With the models in place, run this in the same shell on a trusted network.

```bash
bash start_web_viewer.sh
```

Open the [local viewer](http://127.0.0.1:8081) and leave devices disconnected. Under **控制 → 机器人动作** (Control → Robot motion), select the bundled `sit_on_chair.json`, click **加载** (Load) to preview frame 0, then press **▶** (Play). Motion playback works without a scene. To add the reconstructed room, follow [Mode 3](#mode-3-example-3dgs-scene-and-custom-data).

**Optional format check.** When developing your own motion scripts, use the [synthetic motion example](modules/robot/README.md#try-a-synthetic-motion) to validate the S53 format without model files.

### Mode 2. Live AR and full-body capture

1. Check [device compatibility](KuavoCon/README.md#device-compatibility). The target is PICO 4 Ultra with spatial anchors. Full-body capture needs calibrated PICO Motion Trackers and 24-joint tracking.
2. Follow the [PC–PICO setup guide](docs/vr_pc_setup.md) to configure, build and install KuavoCon.
3. Start EmbodiedAR as in Mode 1, click **连接设备** (Connect devices), then launch the headset app and follow the [alignment and registration steps](#4-coordinate-system-alignment--scene-registration) to create or restore the lab anchor.
4. After the robot connects, play an S53 motion. Check human tracking separately and record a trial for review.

### Mode 3. Example 3DGS scene and custom data

**The Git repository includes the demo motion.** The demo scene exceeds GitHub’s 100 MB single-file limit and requires a separate download.

| Path from the repository root | How to obtain it | In the viewer |
| --- | --- | --- |
| `EmbodiedAR/kuavo_s53_data/sit_on_chair.json` (~207 KB) | Ready to load as soon as you clone the repository | Select the file under **机器人动作** (Robot motion), click **加载** (Load), then press **▶** (Play). |
| `EmbodiedAR/scene/3dgs_registered.ply` (~393 MB) | Once the scene is published, download it from [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) and save it at the path shown, creating the directory if needed | Refresh **场景与显示** (Scene and display), select the scene and wait for it to load. |

**Custom data.** The viewer uses the supplied coordinates. Place any [registered scene](#4-coordinate-system-alignment--scene-registration) (`.ply`, `.splat`, `.spz` or `.ksplat`) in `EmbodiedAR/scene/`. Save motions in `EmbodiedAR/kuavo_s53_data/` using the [S53 frame format](docs/communication_protocol.md#动作文件) (Chinese). See the [motion demo](EmbodiedAR/README.md#motion-demo) for playback limits.

### Mode 4. Custom module

Follow [Add Your Method](#6-add-your-method) to test a reconstruction, registration, motion generation or evaluation method without launching either viewer.

## 4. Coordinate System Alignment & Scene Registration

The scene and S53 motion share a world coordinate frame. The demo scene is already registered for browser replay. For a custom scene, complete step 1 first. For PICO, also follow steps 2–4 to align the scene with the lab.

1. **Register the scene on your PC.** Before loading the exported 3DGS `.ply` scene, use [SuperSplat Editor](https://superspl.at/editor) in your browser to clean it up, crop it and adjust its translation, rotation and scale. You can also use your own registration tool. Save the scene in a right-handed, Z-up frame in metres, with the origin at the lab floor marker and `+X` pointing toward the direction marker.
2. **Place the floor markers.** Fix the origin marker to the lab floor. Place the direction marker at least **25 cm** away along the reconstructed scene’s `+X` axis. The two points determine the heading regardless of which way the headset faces.
3. **Run two-point calibration on PICO for the first time.** Start in `LabAnchorStartup` and grant spatial data access. If no anchor exists, the app opens `AnchorCalibration`.
   - Release the buttons, aim the right controller ray at the origin marker and press **A**.
   - Aim at the direction marker and press **A** again. Before confirming the direction, you can press **B** on the right controller to reselect the origin.
   - Wait for the app to save the anchor. It returns to `LabAnchorStartup` to locate the anchor again, then opens `RobotKuavoInteractor` on success.
4. **Restore or recalibrate.** The app tries to restore the saved anchor automatically on each subsequent launch.
   - **If recovery fails**, look around and press **A** on the right controller to retry. Once the tracking service is ready and the query has finished, you can also press **B** on the right controller to recalibrate.
   - **In the main scene**, hold **left X + right A** together for **5 seconds** to recalibrate. If an anchor query is running, keep holding until calibration opens.
   - **To cancel recalibration** when a valid anchor record exists, press **Y** on the left controller while selecting points. The app will try to restore the previous anchor.

When streaming S53 motion, the web encoder maps world position `[x, y, z]` to Unity `[-y, z, x]`, so world `+X` maps to Unity `+Z`. Keep the scene in world coordinates. The Unity receiver uses the transmitted position directly.

[View the PICO AR passthrough photo](docs/assets/demo_ar_passthrough.jpg) · [Spatial anchor guide](KuavoCon/docs/spatial_anchor_guide.md) (Chinese) · [Protocol and coordinate conversions](docs/communication_protocol.md) (Chinese)

<!-- TODO: Add an actual screenshot of the PICO spatial anchor calibration screen here once it is available at docs/assets/ar_anchor_calibration.png. -->

## 5. Modules

**EmbodiedAR is the visualization and evaluation frontend.** It lets you inspect and replay results. You can run your reconstruction, alignment and motion generation methods independently of it.

| Module | Responsibility | Current status |
| --- | --- | --- |
| [Reconstruction](modules/reconstruction/README.md) | Camera data to a 3DGS scene or triangle mesh | Placeholder for exporters |
| [Alignment](modules/alignment/README.md) | Scene and landmarks to a registered scene and transform | Integration in progress. KuavoCon supports headset calibration. |
| [Robot](modules/robot/README.md) | Robot model and task to a motion trajectory | Motion generation planned. Both clients support S53 playback. |
| [Evaluation](modules/evaluation/README.md) | Trials and references to metrics, failure cases and feedback | Report format proposed |
| [Web demo · EmbodiedAR](EmbodiedAR/README.md) | Inspect scenes and motion, record and replay sessions | Available with local assets |
| [AR/VR client · KuavoCon](KuavoCon/README.md) | Anchor the robot in the lab and stream body tracking | Unity source available. AR client verified on physical PICO hardware. |

## 6. Add Your Method

1. **Choose a folder** in the [module table](#5-modules). Add `modules/<module>/<method>/` with its own README, dependencies, example input, run command and tests. Keep restricted data local.
2. **Document inputs and outputs.** For a scene, specify units, axes, scale and transform direction. For a trajectory, specify the robot, joint order and time base. The viewer already accepts registered PLY and [S53 JSON](modules/robot/README.md#existing-s53-playback-format).
3. **Run a controlled test.** Pin the input, calibration and method version. Run your method and its tests independently. Compare against a baseline and optionally replay the result in EmbodiedAR.

**[Planned / Example Interface]** The repository does not yet provide a shared runner or report generator.

```text
method(input, config) -> output + run metadata
evaluate(output, reference, metadata) -> metrics + failed cases + feedback
```

The [sample report](modules/evaluation/README.md) illustrates a 4 cm error at the chair-back landmark, above a 3 cm threshold. Check the scene scale and the `+X` direction marker. Change one setting at a time, repeat the evaluation on the same landmarks and compare the errors point by point.

## 7. Examples

### System Overview & Video Demos

Below are the updated workbench interface and three system demo recordings. Click the screenshot to view it at full resolution; because GitHub Markdown does not render inline relative `<video>` tags, click any video cover image or link below to open the corresponding MP4 file in this repository.

#### System Interface Overview

[![SymbioSim three-camera workbench replaying a human–robot handshake in a 3DGS office scene, with Robot and Human insets on the top right and timeline controls below](docs/assets/web_ui_system_overview.png)](docs/assets/web_ui_system_overview.png)

SymbioSim replays a human–robot `Handshake` trial in the reconstructed 3DGS office scene (`3dgs_registered.ply`) with **three-camera view** enabled (Free main viewport alongside Robot and Human insets), while the bottom timeline displays playback progress, frame position, speed and bookmark controls.

#### Core Feature Demo Videos

| PC Web · Record & Replay (59s) | PC Web · Online Live Inference (27s) |
| :---: | :---: |
| <a href="docs/assets/demo_record_replay.mp4"><img src="docs/assets/demo_record_replay_poster.jpg" width="460" alt="Cover frame for the PC web Record and Replay demo showing three-camera playback and timeline evaluation bookmarks"></a> | <a href="docs/assets/demo_live_inference.mp4"><img src="docs/assets/demo_live_inference_poster.jpg" width="460" alt="Cover frame for the PC web Online Live Inference demo showing live Handshake inference metrics and human–robot handshake"></a> |
| Opens a saved `Bend` recording and demonstrates play/stop, 0.5×–2× speed switching, timeline scrubbing, adding and revisiting evaluation bookmarks, inspecting tag categories and system performance, and switching viewpoints in three-camera replay. · [Watch / Download MP4](docs/assets/demo_record_replay.mp4) | Connects PICO and VR (TCP/UDP ready) and runs live `Handshake` interaction inference, driving Kuavo S53 to shake hands with the human model in the 3D office scene while displaying live prediction count, inference FPS, latency and VR streaming status. · [Watch / Download MP4](docs/assets/demo_live_inference.mp4) |

| PICO 4 Ultra · AR Live Interaction (20s) |
| :---: |
| <a href="docs/assets/demo_ar_live_interaction.mp4"><img src="docs/assets/demo_ar_live_interaction_poster.jpg" width="460" alt="Cover frame for the PICO 4 Ultra first-person AR live interaction demo showing virtual Kuavo S53 and the floating S53 interaction panel"></a> |
| First-person PICO 4 Ultra AR passthrough view showing the spatially aligned virtual Kuavo S53 and the floating `S53 实时交互` panel; the operator starts and stops live `Handshake` inference via controller ray as the robot extends its arm toward the controller, with live TCP/UDP rates and inference FPS displayed. · [Watch / Download MP4](docs/assets/demo_ar_live_interaction.mp4) |

### Web Viewer Walkthrough

The walkthrough below covers the main interface and workflows of the spatio-temporal workbench, including three-camera replay, live interaction inference, evaluation bookmarks and record/replay.

#### 1. Spatio-temporal workbench

The workbench uses Radix Themes with the Glacier Slate Blue palette. Select any screenshot to view it at full size.

[![SymbioSim spatio-temporal workbench replaying a Bend recording in Human main view with three-camera view enabled, showing Free and Robot insets on the right and frame 582/854 with three diamond bookmarks below](docs/assets/web_ui_workbench_multiview.png)](docs/assets/web_ui_workbench_multiview.png)

- **Status bar.** The top bar shows the SymbioSim logo and the active scene and track filenames. **PC Web ⇄ PICO** shows the outgoing robot motion stream (**TCP**) and incoming body tracking data (**UDP**) separately. Click it to open device settings.
- **View.** Switch between **自由** (Free), **机器人** (Robot) and **真人** (Human) when pose data is available, and toggle **三屏** (three-camera view) to display the main viewport alongside two auxiliary previews. In Free view, drag to orbit, right-drag to pan and scroll to zoom. Press `H` to toggle Pure View. Use the moon or sun icon to switch between Glacier Light and Glacier Dark.
- **Timeline.** The full-width timeline follows the loaded S53 motion or the active replay. Drag along the ruler to seek and read the timecode and frame counter in tabular digits. Press `Space` to play or pause, step one frame (1/30 s) with `←` or `→`, and click the speed button to cycle through **0.5× / 1× / 2×**.
- **Performance & Runtime Log.** Click the live FPS reading (**75 FPS** here) to see the last 60 seconds of browser frame rates, check uptime and expand **运行日志**.

#### 2. Control Panel

[![The control panel showing ready device connections, unloaded offline S53 motion controls, active Handshake live interaction inference and the loaded 3DGS scene](docs/assets/web_ui_control_inference.png)](docs/assets/web_ui_control_inference.png)

Hover over the **left edge** to open the control panel, or click **控制** on the bottom bar to keep it open. On desktop, the top bar and bottom bar stay visible beside it. Press `Esc` to collapse it.

1. **Device Connection (设备连接).** Leave devices off for offline PC viewing. For live use, click **连接设备**, check the TCP and UDP indicators and use **停止** to stop the listeners.
2. **S53 Motion (机器人动作).** Select a JSON file from `EmbodiedAR/kuavo_s53_data/` and click **加载** to preview frame 0. Press **▶** to play. For VR playback, connect the headset first.
3. **Live Interaction Inference (实时交互推理).** After connecting devices, pick an interaction action (`Handshake` here), toggle **发送至 VR** if needed, and click **开始推理** to drive the model live; use **新一轮** or **停止推理** at any time while monitoring predicted frames, inference FPS and latency.
4. **Scene & Display (场景与显示).** Refresh the list for `EmbodiedAR/scene/` and choose a registered 3DGS scene such as `3dgs_registered.ply`, a `.splat`, `.spz` or `.ksplat` file, or a PLY triangle mesh. Toggle **显示三维场景** to compare the pose with and without the room. The grid stays visible.

#### 3. Evaluation bookmarks & JSON export

[![Evaluation bookmarks at 1.4, 2.7 and 5.3 seconds with editable tags, notes, jump controls and JSON export](docs/assets/web_ui_bookmarks.png)](docs/assets/web_ui_bookmarks.png)

Using an S53 sitting replay as an example, pause near the seat and press `M` or click **标记** to pin a diamond on the timeline. Open **标记列表** and choose a tag such as **高度偏差** (height error), **接触检查** (contact check), **姿态抖动** (pose jitter) or **待复核** (needs review). Add a note, then click the diamond or its timecode to revisit that frame. In the example, jump to **2.7 s** to check seat contact from the side.

The browser stores bookmarks locally by track type and filename. Click **导出 JSON** to download `<filename>.marks.json` with the scene, track, time in seconds, frame, tag and note.

#### 4. Record & Replay

[![Record and Replay open with Bend-20260727-155502.json.gz frame statistics and playback controls, with the bottom replay track paused at 20.5 seconds](docs/assets/web_ui_record_replay_bend.png)](docs/assets/web_ui_record_replay_bend.png)

With body tracking and robot motion active, open **录制与回放**. Click **开始录制** to record a human–robot trial. Click **结束录制** and wait for the file to finish saving.

Select a saved `.json.gz` recording (such as `Bend-20260727-155502.json.gz` or `Recording-<timestamp>.json.gz`) and click **打开回放**. The sidebar displays motion, mesh and robot frame statistics while the bottom timeline switches to the replay track for **0.5× / 1× / 2×** speed review and frame stepping. Click **退出回放** to return to live control or offline motion mode.

#### Keyboard Shortcuts

| `Space` | `←` / `→` | `M` | `H` | `Esc` |
| --- | --- | --- | --- | --- |
| Play / pause | Step back / forward one frame | Add bookmark | Toggle Pure View | Skip the opening or dismiss the popover, then collapse the control panel |

Shortcuts are disabled while you edit a field, use a dropdown or have a dialog open.

These screenshots show the local viewer across three-camera replay, live interaction inference, evaluation bookmarks and record/replay in a reconstructed scene.

- Watch the full demos of a human–robot handshake, box lifting and 3D replay on the [Project Page](https://wwkiti.github.io/SymbioSim/).
- See the [illustrative evaluation report](modules/evaluation/README.md) for a JSON example of registration error, the threshold and suggested corrections.

## 8. Citation

- **SymBridge** (SIGGRAPH Asia 2025) · [arXiv](https://arxiv.org/abs/2502.07358) · [Project](https://irc-vitahome.github.io/SymBridge/)
- **AG²aussian** (ICCV 2025) · [arXiv](https://arxiv.org/abs/2508.01740) · [Code](https://github.com/DyllanElliia/AGGaussian)

<details>
<summary>Show BibTeX</summary>

```bibtex
@inproceedings{chen2025symbridge,
  title = {SymBridge: A Human-in-the-Loop Cyber-Physical Interactive System for Adaptive Human-Robot Symbiosis},
  author = {Haoran Chen and Yiteng Xu and Yiming Ren and Yaoqin Ye and Xinran Li and Ning Ding and Yuxuan Wu and Yaoze Liu and Peishan Cong and Ziyi Wang and Bushi Liu and Yuhan Chen and Zhiyang Dou and Xiaokun Leng and Manyi Li and Yuexin Ma and Changhe Tu},
  booktitle = {SIGGRAPH Asia 2025 Conference Papers},
  year = {2025}
}

@inproceedings{Wang_2025_ICCV,
  title = {{AG$^2$aussian}: Anchor-Graph Structured Gaussian Splatting for Instance-Level 3D Scene Understanding and Editing},
  author = {Wang, Zhaonan and Li, Manyi and Tu, Changhe},
  booktitle = {Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV)},
  year = {2025},
  pages = {26806--26816}
}
```

</details>

## 9. Documentation & Notices

- [PC–PICO setup and troubleshooting](docs/vr_pc_setup.md) · [简体中文](docs/vr_pc_setup_zh.md) · [Communication protocol](docs/communication_protocol.md) (Chinese)
- [EmbodiedAR installation](EmbodiedAR/README.md) · [SMPL model guide](EmbodiedAR/smpl/data/vibe_data/README.md)
- [KuavoCon build and compatibility](KuavoCon/README.md) · [Spatial anchor guide](KuavoCon/docs/spatial_anchor_guide.md) (Chinese)

**Project license pending (TBD).** Third-party code, models and datasets remain subject to their own licenses.

**Safety notice.** Demo trajectories are for visualization only. Never send them to a physical robot.
