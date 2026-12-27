# EmbodiedAR

English | [简体中文](README_ZH.md)

[SymbioSim Home](../README.md) · [Installation](#installation-and-startup) · [Web viewer walkthrough](#using-the-viewer) · [PC and PICO connection settings](../docs/vr_pc_setup.md)

EmbodiedAR is a web viewer for observing and recording human and robot motion and playing robot motion in VR. It receives full-body skeleton data from Pico, generates an SMPL body mesh and displays the person, Kuavo S53 robot and scene in the browser. It can play S53 motions, replay recordings and send motion to the headset.

**Release status — The source is being prepared for distribution. The project license is pending.** Supply the demo scene and motion locally and obtain SMPL parameters from the official site. Third-party components retain their own licenses. See [third-party notices](THIRD_PARTY_NOTICES.md) (Chinese).

## Features

- Receive Pico skeletons over UDP, transform coordinates and display an SMPL body.
- Load and preview 27-joint Kuavo S53 JSON motions, play, pause, seek and adjust playback speed.
- Use a shared playback clock for the browser and VR. Send motion in Unity coordinates as JSON Lines over TCP.
- Record human and robot state, save asynchronously and replay recordings.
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

Open [the workspace](http://127.0.0.1:8081) and press `Esc` to skip the handshake. Move the pointer to the **left edge** or tap the chevron to open the drawer. The screenshots follow a local `sit_on_chair.json` from first movement to seated pose. Use your own authorized files.

### 1. Preview an S53 motion · 控制

1. Put an S53 JSON file in `kuavo_s53_data/`. Click **控制** to refresh the motion list and select the file under **机器人动作**. For offline use, skip **连接设备** (Connect devices).
2. Click **加载** (Load) to inspect frame 0. Click **▶** (Play) to start, then use the same button to pause. Drag the timeline to seek or choose **0.5×**, **1×** or **2×**.
3. For live VR, click **连接设备** first. PICO sends skeletons over UDP and the VR client connects to the PC over TCP. Wait for the VR connection before pressing Play to send motion to the headset.

![The Control drawer shows the selected JSON, playback buttons, timeline and speed next to Kuavo S53 on the grid](../docs/assets/web_ui_control.png)

### 2. Check the chair position · 场景与显示

- **Load the room.** Put a pre-registered 3DGS file (`.ply`, `.splat`, `.spz`, `.ksplat`) or triangular PLY mesh in `scene/`. Scroll down in **控制**, refresh the list beside the selector and choose the file. The viewer uses its coordinates directly. See [all supported formats](visualization/frontend/web_viewer/README.md#scene-files).
- **Inspect the pose.** In **自由** (Free), drag to orbit, right-drag to pan and scroll to zoom. Try a side view just before the robot sits. **机器人** (Robot) and **真人** (Human) switch to first-person views when the corresponding pose is available.
- **Compare views.** Toggle **显示三维场景** to hide or show the room. The grid stays on and the body models follow the incoming data. The moon or sun at the top of the drawer switches between light and dark themes.

![Scene and Display showing the refresh button, loaded 3dgs_registered.ply and room visibility switch as the S53 bends its knees](../docs/assets/web_ui_scene_display.png)

### 3. Review a trial · 录制与回放

1. With body tracking and robot motion available, click **开始录制** (Start recording) to capture both. Click **结束录制** (End recording) and wait for the file to finish saving. The offline example below contains only the robot.
2. Select `Recording-<timestamp>.json.gz` and click **打开回放** (Open replay). Use the separate replay timeline to scrub back to the chair and watch at **0.5×**. Check where the hips meet the seat and whether the feet stay on the floor.
3. Click **退出回放** (Exit replay) to re-enable standalone S53 controls. Pausing a replay keeps it open.

![A saved 201-frame robot recording in the dark theme, paused at 3.4 seconds with half-speed replay selected](../docs/assets/web_ui_record_replay.png)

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
