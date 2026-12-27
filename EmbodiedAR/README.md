# EmbodiedAR

English | [简体中文](README_ZH.md)

[SymbioSim Home](../README.md) · [Installation](#installation-and-startup) · [Web Viewer Walkthrough](#web-viewer-walkthrough) · [PC and PICO connection settings](../docs/vr_pc_setup.md)

EmbodiedAR is a web viewer for observing and recording human and robot motion and playing robot motion in VR. It receives full-body skeleton data from Pico, generates an SMPL body mesh and displays the person, Kuavo S53 robot and scene in the browser. It can play S53 motions, replay recordings and send motion to the headset.

**Release status — The source is being prepared for distribution. The project license is pending.** Supply the demo scene and motion locally and obtain SMPL parameters from the official site. Third-party components retain their own licenses. See [third-party notices](THIRD_PARTY_NOTICES.md) (Chinese).

## Features

- Receive Pico skeletons over UDP, transform coordinates and display an SMPL body.
- Load and preview 27-joint Kuavo S53 JSON motions, play, pause, seek and adjust playback speed.
- Use a shared playback clock for the browser and VR. Send motion in Unity coordinates as JSON Lines over TCP.
- Record human and robot state, save asynchronously and replay recordings.
- Step through a trial frame by frame, tag moments for review and export notes as JSON.
- Browse local PLY meshes, point clouds and Gaussian scenes with light and dark themes and a touch-friendly control panel.

This project provides the receiver and web viewer. See [KuavoCon](../KuavoCon/README.md) for the VR client. The scope excludes robot hardware control, training pipelines and human-to-robot motion retargeting.

## Installation and startup

Run the following commands from `EmbodiedAR/`. The reference dependency versions come from an existing Python 3.8.20 environment. You can use Python 3.10 for a new environment. The dependency set includes older SMPL and Chumpy code, so compatibility with Python 3.11 and later is uncertain.

```bash
python3.10 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

### Obtain and place the SMPL model

The repository omits model parameters. See the [download guide in the model directory](smpl/data/vibe_data/README.md) and the [SMPL wrapper overview](smpl/README.md).

1. Register and sign in at the [official SMPL site](https://smpl.is.tue.mpg.de/). Review and accept the applicable [model license](https://smpl.is.tue.mpg.de/modellicense.html), then use Downloads to obtain the model.
2. Place a compatible neutral model at `smpl/data/vibe_data/SMPL_NEUTRAL.pkl`. The default viewer uses only the neutral model. `SMPL_MALE.pkl` and `SMPL_FEMALE.pkl` are optional.
3. Obtain `smpl/data/vibe_data/J_regressor_extra.npy` separately. The official model package may omit this auxiliary regressor. The maintainers still need to document its source and compatible version.
4. Supply `robot/kuavos53/urdf/biped_s53.urdf` and all the `robot/kuavos53/meshes/*.STL` files it references.

```text
smpl/data/vibe_data/
├── SMPL_NEUTRAL.pkl       # Required, obtain a compatible official model
├── J_regressor_extra.npy  # Required, obtain separately
├── SMPL_MALE.pkl          # Optional
└── SMPL_FEMALE.pkl        # Optional
```

Filenames vary across downloads. Check the model type and format. Compatibility with the latest official release remains unverified. You may continue using licensed local files for development. Exclude SMPL parameters from manually prepared public packages. See the [SMPL download notes](docs/assets.md#smpl-下载说明) (Chinese).

Follow the [asset guide](docs/assets.md) (Chinese) to place your authorized SMPL model, regressor and S53 URDF/STL files. **The full backend loads both the human and robot models at startup. Installing Python dependencies alone is insufficient.** Scenes, captured motions and previous recordings are optional.

```bash
bash start_web_viewer.sh
# Or run Python directly
python visualization/run_web_viewer_only.py
```

Open the [local viewer](http://127.0.0.1:8081). The startup script uses the current Python environment and leaves Conda activation to you. To select an interpreter explicitly, run the following command.

```bash
PYTHON=/path/to/environment/bin/python bash start_web_viewer.sh
```

The prebuilt `ui-assets/` directory is included, so normal use requires no Node.js installation. To change the frontend, install Node.js (22 or 24) and follow the [frontend build guide](visualization/frontend/web_viewer/README.md).

## Using the viewer

Open the [local viewer](http://127.0.0.1:8081) and press `Esc` to skip the opening handshake. The Radix Themes workbench uses the Glacier Slate Blue palette. Try the steps below with your own registered room and S53 motion.

### Web Viewer Walkthrough

Select a screenshot to inspect the controls at full size.

#### 1. Spatio-temporal workbench

[![Kuavo S53 seated in a reconstructed room, with the scene and motion above and three diamond bookmarks on the timeline below](../docs/assets/web_ui_workbench.png)](../docs/assets/web_ui_workbench.png)

- **Telemetry bar.** The official SymbioSim badge sits beside the active scene and track chips. **PC Web ⇄ PICO** shows the **TCP** robot stream and **UDP** body tracking separately. Click it to open device settings.
- **View.** Switch between **自由** (Free), **机器人** (Robot) and **真人** (Human). In Free view, drag to orbit, right-drag to pan and scroll to zoom. Robot and Human views require the corresponding pose data. Press `H` to toggle Pure View. Use the moon or sun icon to switch between Glacier Light and Glacier Dark.
- **Timeline.** The full-width timeline follows the loaded S53 motion or the active replay. Drag along the ruler to seek and read the timecode and frame counter in tabular digits. Press `Space` to play or pause, step one frame (1/30 s) with `←` or `→`, and click the speed button to cycle through **0.5× / 1× / 2×**.
- **Performance & Runtime Log.** Click the live FPS reading (**60 FPS** here) to see the last 60 seconds of browser frame rates, check uptime and expand **运行日志**.

#### 2. Configuration drawer

[![The Control drawer beside the top bar and timeline, showing device connections, sit_on_chair.json and the registered scene](../docs/assets/web_ui_control.png)](../docs/assets/web_ui_control.png)

Hover over the **left edge** to open the drawer, or click **控制** on the bottom bar to keep it open. On desktop, the top bar and timeline stay visible beside it. Press `Esc` to collapse it.

1. **Device Connection (设备连接).** Leave devices off for offline PC viewing. For live use, click **连接设备**, check the TCP and UDP indicators and use **停止** to stop the listeners.
2. **S53 Motion (机器人动作).** Select a JSON file from `kuavo_s53_data/` and click **加载** to preview frame 0. Press **▶** to play. For VR playback, connect the headset first.
3. **Scene & Display (场景与显示).** Refresh the list for `scene/` and choose a registered 3DGS scene such as `3dgs_registered.ply`, a `.splat`, `.spz` or `.ksplat` file, or a PLY triangle mesh. Toggle **显示三维场景** to compare the pose with and without the room. The grid stays visible. See [supported scene formats](visualization/frontend/web_viewer/README.md#scene-files).

#### 3. Evaluation bookmarks & JSON export

[![Evaluation bookmarks at 1.4, 2.7 and 5.3 seconds with editable tags, notes, jump controls and JSON export](../docs/assets/web_ui_bookmarks.png)](../docs/assets/web_ui_bookmarks.png)

Pause near the seat and press `M` or click **标记** to pin a diamond on the timeline. Open **标记列表** and choose a tag such as **高度偏差** (height error), **接触检查** (contact check), **姿态抖动** (pose jitter) or **待复核** (needs review). Add a note, then click the diamond or its timecode to revisit that frame. In the example, jump to **2.7 s** to check seat contact from the side.

The browser stores bookmarks locally by track type and filename. Click **导出 JSON** to download `<filename>.marks.json` with the scene, track, time in seconds, frame, tag and note.

#### 4. Dark theme · Record & Replay

[![Glacier Dark with Record and Replay open and the bottom replay track paused at 3.8 seconds](../docs/assets/web_ui_record_replay.png)](../docs/assets/web_ui_record_replay.png)

With body tracking and robot motion active, open **录制与回放**. Click **开始录制** to record a human–robot trial. Click **结束录制** and wait for the file to finish saving.

Select `Recording-<timestamp>.json.gz` and click **打开回放**. The bottom timeline switches to the replay track, with independent scrubbing and speed. Try **0.5×** in either theme to check whether both feet stay on the floor. Click **退出回放** to return to the loaded S53 motion. Pausing keeps the replay open.

#### Keyboard Shortcuts

| `Space` | `←` / `→` | `M` | `H` | `Esc` |
| --- | --- | --- | --- | --- |
| Play / pause | Step back / forward one frame | Add bookmark | Toggle Pure View | Skip opening or dismiss popover, then drawer |

Shortcuts pause while you edit a field or use a dialog.

> [!NOTE]
> We captured these views on an RTX 4090 using `sit_on_chair.json` and a robot-only recording. The scene, motion and recording are outside Git. Physical PICO tracking and alignment remain unverified.

### Network ports

| Purpose | Protocol | Default address | Configuration |
| --- | --- | --- | --- |
| Web page and HTTP API | TCP / HTTP | `0.0.0.0:8081` | Set in the entry script |
| Receive Pico skeletons | UDP | `0.0.0.0:10086` | `PICO_TRACKER_PORT` environment variable |
| Send motion to VR | TCP | `0.0.0.0:10086` | `VR_TCP_PORT` backend constant |

UDP and TCP can share a port number. For example, `PICO_TRACKER_PORT=10087 bash start_web_viewer.sh` changes only the Pico receive port. The HTTP and device interfaces currently lack login authentication and TLS. Run them on a trusted local network. Click **连接设备** to start the device listeners after starting the service.

## Motion demo

The example uses `scene/3dgs_registered.ply` (about 392 MiB) and `kuavo_s53_data/sit_on_chair_corrected.json`. These files are outside Git. Place authorized copies at those paths. If your files have different names, choose the corresponding entries in the viewer.

1. Prepare the neutral SMPL model, regressor and S53 URDF/STL files, install the dependencies and start the service.
2. Open `http://127.0.0.1:8081`, refresh the scene selector and choose `3dgs_registered.ply`. Wait for it to load. Large scenes need additional browser memory and loading time.
3. Load `sit_on_chair_corrected.json` in the motion selector, check the first-frame preview and click Play. Browser previews work without VR.
4. To use a headset, follow the [shared connection guide](../docs/vr_pc_setup.md) to set the IP, start the listeners and connect VR before playing the motion.

The viewer uses the scene's own coordinates without automatic registration. Spatial alignment of this scene and motion during playback has not been revalidated. The demo motion is for visualization only. Do not send it as commands to a physical robot. No companion video has been specified.

The maintainers plan to retain these two examples when packaging manually. The distribution scope for other captured assets remains pending.

## Project layout

```text
EmbodiedAR/
├── pico_tracker/                 # Pico protocol, skeleton checks, coordinates and SMPL conversion
├── smpl/                         # Python wrapper and local licensed data under data/
├── visualization/
│   ├── backend/                  # HTTP, devices, motion, recording and replay
│   ├── human/                    # Pico data production and body mesh generation
│   ├── robot/                    # S53 motion parsing, kinematics and VR encoding
│   ├── frontend/web_viewer/      # React UI, Three.js, Spark and prebuilt assets
│   └── run_web_viewer_only.py    # Entry point
├── docs/                         # Technical documentation in Chinese
├── licenses/                     # Third-party license texts
└── start_web_viewer.sh           # Launch in the current environment
```

The local `robot/`, `scene/`, `kuavo_s53_data/`, `kuavo_s53_data_video/` and `visualization/recordings/` directories contain assets or runtime data and are excluded from the source tree in Git.

## Documentation and development

| Guide | Contents |
| --- | --- |
| [Architecture and data flow](docs/architecture.md) (Chinese) | Modules, Pico input, recording and APIs |
| [Asset preparation](docs/assets.md) (Chinese) | Required models, directory layout and troubleshooting |
| [S53 data and the Web/VR protocol](../docs/communication_protocol.md) (Chinese) | Fields, joint order, coordinate transforms and playback rules |
| [Frontend development](visualization/frontend/web_viewer/README.md) | Builds, UI responsibilities and browser tests |
| [Contributing](CONTRIBUTING.md) (Chinese) | Development checks, reporting issues and scope of changes |
| [Third-party notices](THIRD_PARTY_NOTICES.md) (Chinese) | External code, licenses and outstanding reviews |

Run the Python tests from `EmbodiedAR/`.

```bash
python -m pip install -r requirements-dev.txt
python -m pytest pico_tracker/test_smpl_conversion.py visualization/backend/test -q
```

Some tests use local TCP loopback connections. Protocol and file response tests use synthetic data and require no distribution of captured motions or models. The full viewer still needs licensed assets. The contribution guide lists test prerequisites and commands for the standard-library test suite.

The maintainers will package the project manually and keep the shared connection guides and protocol from `../docs/`. Exclude SMPL parameters, unselected capture data, caches, installed dependencies and local configuration. Retain the source, documentation, prebuilt frontend assets and two designated demo files. The project license and third-party distribution review are still pending.
