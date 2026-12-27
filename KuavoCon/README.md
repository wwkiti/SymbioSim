# KuavoCon · PICO VR client

English | [简体中文](README_ZH.md)

[SymbioSim Home](../README_EN.md) · [IP and connection settings for both projects](../docs/vr_pc_setup.md)

KuavoCon is the Unity VR client for EmbodiedAR, targeting PICO 4 Ultra. It receives S53 robot motion from the web service and displays the robot in the headset. It uses spatial anchors to establish the laboratory coordinate system and sends the user's skeleton to the Python receiver over UDP.

The project license is pending. Public distribution rights for the source, models, fonts, materials and third-party packages require separate review. See [third-party and release notes](THIRD_PARTY_NOTICES.md) (Chinese). The maintainers package the directory manually. There is no automatic ZIP step.

## Device compatibility

**The AR client has been verified on physical PICO hardware.** KuavoCon targets PICO 4 Ultra and has no hard-coded allowlist of models or serial numbers. Check the requirements for your headset below.

| Item | Requirements and limits |
| --- | --- |
| PICO 4 Ultra series | The SDK lists PICO OS 5.14.0 or later. |
| PICO 4 series | The SDK lists PICO OS 5.13.0. SDK 3.4.0 added spatial anchors for this series. The full project workflow remains unverified and compatibility is not guaranteed. |
| Neo3 and other models | Untested and outside the project's list of supported devices. |
| Spatial anchors | The device must support the current PICO spatial anchor API and grant spatial data permission. Startup requires anchor calibration or recovery and has no automatic bypass for devices without anchor support. |
| Body capture accessories | Pair and calibrate PICO Motion Tracker. The app sends body data only when the device reports a valid body tracking state. |
| Skeleton mode | Use 24-joint full-body tracking. The current Python receiver rejects half-body skeletons. |
| Controls and network | Use the controllers for initial anchor calibration. The headset and computer must be able to reach each other over the LAN. |

For the SDK requirements, see [PICO hardware and software requirements](https://developer-cn.picoxr.com/document/unity/hardware-and-software-requirements/), [SDK 3.4.0 release notes](https://github.com/Pico-Developer/PICO-Unity-Integration-SDK/releases/tag/release_3.4.0) and [body tracking](https://developer.picoxr.com/document/unity/body-tracking/). Feature availability also depends on firmware, permissions and tracking state.

Follow the [coordinate system alignment workflow](../README_EN.md#4-coordinate-system-alignment--scene-registration) to set the lab origin and heading. Check alignment in your own room after calibration.

## Environment and dependencies

- Use **Unity 2022.3.62f3** as specified in `ProjectSettings/ProjectVersion.txt`.
- Install Android Build Support and its SDK, NDK and OpenJDK. The current configuration uses ARM64 and IL2CPP with Android API 29 as the minimum.
- The PICO SDK Git dependency is pinned to `release_3.4.0`. See `Packages/packages-lock.json` for the resolved versions of OpenXR 1.14.3, XR Hands 1.4.3 and XR Interaction Toolkit.
- Keep `Packages/manifest.json`, `packages-lock.json` and `UnityPackages/urdf-importer-0.5.2-android-safe-patched.tgz`. The URDF importer contains local modifications. Do not remove it or replace it with an unreviewed upstream version.
- On first open, Unity Package Manager fetches the dependencies and Unity regenerates `Library/`. Git dependencies require Git and network access.

## Open and build the project

1. Add the `KuavoCon/` directory in Unity Hub. Open it with the exact editor version above and wait for asset import and package resolution.
2. Switch the build platform to Android, review the PICO/OpenXR settings and check the Console for errors.
3. In Build Settings, enable the three scenes in order, `LabAnchorStartup` → `AnchorCalibration` → `RobotKuavoInteractor`. Start with the anchor workflow when testing on hardware. Opening the main scene directly skips that workflow.
4. Set both network destinations below. Use **Build** and install the APK, or use **Build And Run**. The package name is `com.kuavo.kuavocon`.
5. The PICO platform App ID, keystore filename and signing alias have been cleared. Custom signing is disabled. Configure your own platform app if a service requires an App ID. Prepare your own release signing credentials and keep keys and passwords out of the source tree.

The repository includes the Unity source. Build the APK with your own network settings using the steps above.

## Network configuration

Set these fields in `Assets/Scenes/RobotKuavoInteractor.unity`.

| Component | Fields | Value |
| --- | --- | --- |
| `RobotController` | `host`, `port` | LAN IPv4 address of the web host, TCP `10086` |
| `BodyTrackingUdpStreamer` | `targetIp`, `targetPort` | Same computer's IPv4 address, UDP `10086` (must match `PICO_TRACKER_PORT`) |
| `BodyTrackingUdpStreamer` | `sendJson` | **false** for PBS3 binary fragments |
| `BodyTrackingUdpStreamer` | `sendRate` | 60 Hz in the current scene. Actual receive rates may vary. |

The scripts and the saved scene both use the example `192.168.1.100`. Replace it with your computer's address. On the headset, `127.0.0.1` refers to the headset itself. The server bind address `0.0.0.0` is unsuitable as a destination. Serialized Inspector settings take precedence over C# defaults, so changing defaults alone may leave the existing scene unchanged.

Start the web service and click **连接设备** (Connect devices) so the VR TCP client can connect. Loading a motion only previews it. Playback starts transmission. The headset sends body data over UDP when the spatial anchor and body tracking states are valid. TCP and UDP can both use port 10086.

Keep `sendJson` disabled. Unity's `JsonUtility` serializes Vector3 and Quaternion as objects, while Python expects arrays. The default PBS3 binary layout has been checked statically. This review left existing device behavior unchanged.

## Usage and documentation

- The [spatial anchor guide](docs/spatial_anchor_guide.md) (Chinese) covers two-point calibration, recovery, recalibration and controller buttons.
- The [shared connection guide](../docs/vr_pc_setup.md) covers IP settings, ports, startup order and troubleshooting.
- The [VR client architecture](docs/architecture.md) (Chinese) describes modules, scene transitions and data flow between threads.
- The [S53, web and VR protocol](../docs/communication_protocol.md) (Chinese) describes data formats and coordinate conversions.

The [web demo](../EmbodiedAR/README.md#motion-demo) runs on the PC. The Git repository includes `EmbodiedAR/kuavo_s53_data/sit_on_chair.json` (207 KB), so you can test playback after cloning and setting up EmbodiedAR. Once the optional room scene is published, download `3dgs_registered.ply` (about 393 MB) from [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) and save it as `EmbodiedAR/scene/3dgs_registered.ply`. The scene exceeds GitHub’s 100 MB per-file limit for Git repositories.

Keep both files on the PC. Unity uses the robot model and joint bindings in its scene and prefab. The two applications communicate over the network and can run from independent directories.

## Project layout and cleanup

```text
KuavoCon/
├── Assets/           # Scenes, scripts, models, fonts and matching .meta files
├── Packages/         # Package manifest and lockfile
├── ProjectSettings/  # Unity, Android and XR settings
├── UnityPackages/    # Custom URDF importer referenced by the manifest
└── docs/             # Usage and protocol documentation
```

Keep all of `Assets/` and the corresponding `.meta` files. File size alone is no reason to delete models, materials, sample dependencies or fonts. Close Unity before cleaning `Library/`, `Logs/`, `Temp/`, `UserSettings/`, IDE files or tool locks. These are local files outside the source distribution. APKs are build products. Decide separately whether a release will include one.

The original source cleanup removed Library, Logs, UserSettings, tool lock directories, the previous Git history and the old APK. It preserved source assets and existing edits and produced no ZIP.
