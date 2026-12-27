# SymbioSim · Connecting EmbodiedAR and KuavoCon

English | [简体中文](vr_pc_setup_zh.md) · [SymbioSim Home](../README_EN.md)

SymbioSim connects two projects over a local network. This guide uses `SymbioSim/` for the repository root. Your local folder may have a different name, such as `Kuavo/`.

```text
SymbioSim/
├── docs/vr_pc_setup.md             # English connection and setup guide
├── docs/vr_pc_setup_zh.md          # Simplified Chinese connection and setup guide
├── docs/communication_protocol.md  # Shared data protocol
├── EmbodiedAR/                     # Python and web services on the computer
└── KuavoCon/                       # Unity project for the PICO headset
```

**Set both VR destinations to the LAN IPv4 address of the computer running EmbodiedAR.** The web service listens for connections and needs no headset address. Replace the example `192.168.1.100` throughout this guide with your computer's address.

The AR client has been verified on physical PICO hardware. Check [headset compatibility](../KuavoCon/README.md#device-compatibility) before setup. The full workflow requires PICO spatial anchors. Body capture also requires PICO Motion Tracker and 24-joint full-body tracking.

## 1. Find the computer's LAN address

Connect the computer and the PICO headset to a network where they can reach each other. Using the same router is usually simplest. Guest Wi-Fi or access point isolation can block traffic between devices.

On Linux, run these commands on the computer hosting the web service.

```bash
# Find the IPv4 address of the Wi-Fi or Ethernet interface
ip -4 addr
# List local addresses
hostname -I
```

On Windows, run `ipconfig`. On macOS, check the active connection in Network settings. If several addresses appear, choose the Wi-Fi or Ethernet interface on the headset's network. Avoid Docker, virtual adapters and VPN addresses the headset cannot reach.

| Address | Meaning |
| --- | --- |
| `192.168.1.100` | Example computer address. Substitute your LAN IPv4 address. |
| `127.0.0.1` / `localhost` | The device itself. Use it in a browser on the host computer. On the headset it points back to the headset. |
| `0.0.0.0` | The server listens on all local IPv4 interfaces. Never enter this as a VR destination. |

If the computer's IP changes, update both VR settings, rebuild the APK and reinstall it. A DHCP reservation on the router can keep the computer's address stable.

## 2. Check the defaults

| Purpose | EmbodiedAR on the computer | KuavoCon on the headset |
| --- | --- | --- |
| Web UI and HTTP API | Listens on `0.0.0.0:8081` | Robot and body frames use separate channels from HTTP. |
| Robot motion | Listens on TCP `0.0.0.0:10086` and sends motion to VR during playback | Connects to `RobotController.host=192.168.1.100`, `port=10086` |
| Body capture | Receives UDP on `0.0.0.0:10086` | Sends to `BodyTrackingUdpStreamer.targetIp=192.168.1.100`, `targetPort=10086` |
| Body data format | Receives PBS3 fragments | `sendJson=false` |

TCP and UDP can both use port 10086. The headset opens the TCP connection and the computer sends robot motion over it. Both channels use the same computer IP.

## 3. Configure the headset in Unity

Open `KuavoCon/` in **Unity 2022.3.62f3**. Wait for Unity to resolve packages and import assets. Keep the custom URDF importer in `UnityPackages/`.

Open the main scene at the following path.

```text
KuavoCon/Assets/Scenes/RobotKuavoInteractor.unity
```

### Body tracking over UDP

Select **PicoBodyStream** in the Hierarchy. In the Inspector, set these fields on **Body Tracking Udp Streamer**.

| Inspector field | Example value |
| --- | --- |
| Target Ip | `192.168.1.100` |
| Target Port | `10086` |
| Send Rate | `60` (target rate in the current scene) |
| Send Json | **Unchecked** to use the default PBS3 binary format |

### Robot motion over TCP

Select the S53 robot object with the **Robot Controller** component in the scene.

| Inspector field | Example value |
| --- | --- |
| Host | `192.168.1.100` |
| Port | `10086` |
| Auto Reconnect | Keep enabled |

The component is attached to the S53 prefab instance in the main scene. Find it there and verify the scene settings even if you edited the prefab file.

**Save the scene, rebuild the APK and install it on the headset to apply the settings.** This review did not confirm an in-app IP editor on the headset. Saved Inspector values take precedence over C# defaults. Editing `DefaultHost` or the `targetIp` default alone leaves existing serialized scene values unchanged.

## 4. Start EmbodiedAR

Follow the [installation instructions](../EmbodiedAR/README.md#installation-and-startup) and the [model download guide](../EmbodiedAR/smpl/data/vibe_data/README.md). The full service loads the neutral SMPL model, the auxiliary regressor and the S53 robot assets at startup.

The Git repository includes the [demo motion](../EmbodiedAR/README.md#motion-demo) at `EmbodiedAR/kuavo_s53_data/sit_on_chair.json` (207 KB). You can test playback after setup without a scene. Once the optional room scene is published, download `3dgs_registered.ply` from [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) and save it as `EmbodiedAR/scene/3dgs_registered.ply`. At about 393 MB, it exceeds GitHub’s 100 MB per-file limit for Git repositories.

From the repository root, run the following commands.

```bash
cd EmbodiedAR
bash start_web_viewer.sh
# Alternatively, use the current Python environment directly
# python visualization/run_web_viewer_only.py
```

Open [http://127.0.0.1:8081](http://127.0.0.1:8081) on the computer. Other devices on the LAN can use `http://192.168.1.100:8081` with the computer's actual IP.

**Click 连接设备 (Connect devices) in the web UI to start the robot TCP and body UDP listeners.** Starting Python alone leaves port 10086 inactive. A working page on port 8081 confirms only that the HTTP service is reachable.

## 5. Build the VR app and play a motion

1. Switch Unity to Android. Keep the scenes in this order, `LabAnchorStartup` → `AnchorCalibration` → `RobotKuavoInteractor`. Follow the [VR build instructions](../KuavoCon/README.md#open-and-build-the-project) to install the app.
2. Keep EmbodiedAR running with device listeners enabled. Start the VR app and create or restore the laboratory anchor from the startup scene before entering the main scene.
3. For initial calibration, press **A** on the right controller to confirm the floor origin and then the direction marker. Place the marker at least **25 cm** from the origin along the reconstructed scene's positive X axis. See the [spatial anchor guide](../KuavoCon/docs/spatial_anchor_guide.md) (Chinese) for calibration and recovery.
4. Wait for the robot TCP connection. Body streaming over UDP also requires a valid anchor and body tracking state. Robot TCP can connect while body tracking is still unavailable.
5. In the web UI, select `3dgs_registered.ply` if you downloaded it. Load `sit_on_chair.json` to preview the first frame. Click **Play** to send robot motion to the headset.
6. If you started playback offline and then connected VR, pause and resume playback. Click Play again after a disconnect and reconnect.

## 6. Change ports if needed

Start with the defaults. If you need another port, update both ends as shown below. The current startup script has no `--host` or `--port` command-line options.

| Port | Computer | Headset |
| --- | --- | --- |
| Pico UDP 10086 | Set `PICO_TRACKER_PORT` and restart the Python service | Update Target Port in the Inspector |
| Robot TCP 10086 | Change `VR_TCP_PORT` in `EmbodiedAR/visualization/backend/web_viewer_server.py` and restart | Update Port in the Inspector |
| HTTP 8081 | Change `web_port=8081` in `EmbodiedAR/visualization/run_web_viewer_only.py` | No VR change. Use the new port in the browser. |

For example, to move body tracking alone to UDP 10087, run this in Bash.

```bash
# Run from EmbodiedAR/
PICO_TRACKER_PORT=10087 bash start_web_viewer.sh
```

Set **Target Port** on the headset side to `10087`, save the scene and rebuild. Leave the robot TCP **Port** at `10086`. The environment variable affects only body UDP reception. TCP and HTTP keep their current ports.

## 7. Troubleshoot the connection

| Symptom | What to check first |
| --- | --- |
| The web page will not open | Python startup logs, dependencies, required models, browser URL and port 8081 |
| The headset cannot connect over TCP | Both IP settings, the Connect devices button, TCP Port and the computer's firewall |
| TCP is connected but the robot is still | Load and play a motion. Check VR model and joint initialization errors. Pause and resume if VR connected mid-playback. |
| The robot works but the body is missing | UDP Target Ip and Target Port, Send Json unchecked, anchor recovery and tracking state |
| Both streams work but positions are offset | Laboratory origin, direction marker and scene registration. Network connectivity alone cannot establish spatial alignment. |
| The connection fails after switching networks | Check for a changed computer IP and an old IP in the installed APK. |

On Linux, check the listeners and status endpoints after clicking **连接设备**.

```bash
ss -ltnp    # TCP 8081 and 10086
ss -lunp    # UDP 10086 or your configured port
curl http://127.0.0.1:8081/api/vr/status
curl http://127.0.0.1:8081/state
```

The `vr` field in `/api/vr/status` reports TCP connection and transfer diagnostics. Check `/state` for body data. UDP has no TCP-style handshake, so a listening socket alone cannot confirm receipt of valid body frames.

Allow inbound **TCP 10086** and **UDP 10086** on the computer from the headset's network, using your configured ports if different. Allow TCP 8081 if other devices need the web page. Keep the firewall enabled and the ports off the public internet. When diagnosing with a standalone Pico receiver, avoid binding it and the web service to the same UDP port at the same time.

## Further reading and verification limits

- [EmbodiedAR web viewer](../EmbodiedAR/README.md)
- [KuavoCon VR client](../KuavoCon/README.md)
- [Protocol and coordinate conventions](communication_protocol.md) (Chinese)
- [Web architecture](../EmbodiedAR/docs/architecture.md) (Chinese)
- [VR architecture](../KuavoCon/docs/architecture.md) (Chinese)

After connecting, follow the [coordinate system alignment workflow](../README_EN.md#4-coordinate-system-alignment--scene-registration) to check the scene scale, floor origin and heading in your lab.
