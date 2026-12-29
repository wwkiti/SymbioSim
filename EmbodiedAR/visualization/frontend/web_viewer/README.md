# SymbioSim Web UI

English | [简体中文](README_ZH.md)

[EmbodiedAR home](../../../README.md)

SymbioSim uses React 19, `@radix-ui/themes` 3.3.0 (MIT), Lucide React icons and Motion. The Glacier Slate Blue palette covers the workbench, emblem and handshake point cloud. The light theme is the default. The browser remembers theme changes. The Python service and the project's 3D model interfaces retain their existing entry points.

The control page handles device connections, S53 JSON motion loading and playback, and scene selection. Loading preprocesses the motion and previews the first frame. Click Play to start playback and send the motion to VR if connected. Motion playback has its own pause, resume, seek and speed controls, separate from recording replay.

The web service no longer provides PHC robot interaction or its legacy APIs. Pico motion capture, recording replay and S53 JSON playback remain available. New recordings use the prefix `Recording-` followed by a timestamp.

## Spatio-temporal evaluation workbench

The top bar shows the loaded scene and track. **PC Web ⇄ PICO** reports the TCP robot stream and UDP body tracking separately and opens device controls. Switch cameras or themes here. Toggle **三屏** to show or hide two synchronized previews. Click a preview to make it the main view. Press **H** to hide the interface and press it again or click the corner button to restore it.

The bottom timeline follows recording replay while active, then returns to the loaded S53 motion when you exit replay. Drag to seek, press **Space** to play or pause, and use **←** or **→** to step by 1/30 second. The speed button cycles through 0.5×, 1× and 2×. Click the FPS readout for the frame-rate history, uptime and logs.

Press **M** or click **标记** to mark the current time. Click a diamond to jump back. Open **标记列表** to edit tags and notes, jump, delete or download **导出 JSON**. Marks are stored by track type and filename in this browser's local storage. The export includes the scene, track, time in seconds, frame, tag and note. Shortcuts pause while editing fields or using dialogs. **Esc** dismisses an open popover first. Press it again to collapse the control panel.

## Build

Start in `EmbodiedAR/` and run the following commands with Node.js installed (22 or 24).

```sh
cd visualization/frontend/web_viewer
npm ci
npm run build
```

Vite bundles `@radix-ui/themes/styles.css` and the workbench styles in `ui-assets/ui.css`. The Python HTTP service serves `ui-assets/` directly, with no runtime CDN requests. Distribute these files and their accompanying license files with the source. Normal use requires no Node.js, npm or separate development server. Prepare the [licensed model assets](../../../docs/assets.md) (Chinese) for the full backend. From the frontend directory, return to the project root and start the viewer.

```sh
cd ../../..
bash start_web_viewer.sh
```

## Scene files

Place files in `scene/` under the EmbodiedAR project root. Refresh the list in **场景与显示** (Scene and display) and select a file. The PLY header determines the loader. Three.js handles meshes with triangular faces. Spark handles other PLY files as Gaussian scenes or point clouds and also loads `.splat`, `.spz`, `.ksplat`, `.sog` and `.zip` files. Meshes support vertex colors and the viewer computes missing normals.

The viewer uses the file's coordinates directly. Register the scene with the robot and human coordinate systems in advance. Large meshes need more browser memory and time to load, so prefer simplified versions. If a scene change fails, the previous successfully loaded scene stays visible.

The viewer's third-party libraries live in `vendor/`. Three.js 0.180.0 add-ons are in `vendor/three/addons/`. The viewer loads Spark 2.1.0 locally on demand when you select a Gaussian scene.

## Component responsibilities

- `ui/app.tsx` synchronizes the Radix `Theme` appearance with the theme toggle. The root has `hasBackground={false}` and lets pointer events pass through to the WebGL canvas outside the controls. Both `Tabs.Content` panels use `forceMount` to preserve recording files, progress and controller references.
- `ui/styles.css` defines the light and dark accent scales, including portaled popovers and dialogs. The motion, scene, recording and bookmark category pickers are native `select` elements styled with Radix tokens. The controller populates the first three at runtime.
- `control-panel.js` handles edge hover, keyboard input and touch. Choose **控制** or **录制与回放** on the bottom bar to pin the selected tab. Click the same button, the close button or the scene, or press `Esc` to dismiss the panel.
- `ui/components/viewer-overlay.tsx` renders the workbench. `ui/track.ts` reads the existing controls and delegates actions to them. `ui/components/evaluation.tsx` manages local bookmarks and JSON export. `ui/presentation.ts` observes controller output and measures page FPS with `requestAnimationFrame`. The monitor keeps up to 60 seconds of samples and 80 log entries in memory.
- `main.js` handles 3D and HTTP control logic, including high-frequency human and robot data outside React. It also maintains status text, button disabled states and native select options. These nodes stay mounted.
- Switch and Slider use hidden native inputs to preserve the existing change/input interfaces. The `embodiedar:controls` event synchronizes slider values, durations and availability for S53 playback and recording replay.
- The 3D module loads independently from local `vendor/` libraries after the UI mounts. Tabs, the panel and themes remain usable if 3D assets fail to load. The UI reports loading errors and avoids reporting success for unavailable actions.
- Motion handles UI animation. Reduced motion disables displacement. Switching themes takes effect immediately and leaves the scene and model materials unchanged.

## Opening handshake

On the first visit in a tab, the opening pulls back from a handshake to show the person and the S53. Choose **跳过** at the top right or press `Esc` to skip. The animation ends automatically after four seconds. Reduced motion opens the workspace immediately. When available, session storage remembers the choice under `embodiedar-opening-seen`.

`ui/components/opening-cloud.ts` projects 51,000 points from `ui/assets/opening-pose.bin` onto a separate canvas. Vite embeds the pose in the lazy-loaded opening chunk. The viewer loads in parallel and remains usable if the opening fails. To preview the shell and opening after a build, run `npx vite preview`. Use the Python service for live data, scene files and recording.

## Verification

Run these commands from the frontend directory.

```sh
npm run build
npm run typecheck
node --test tests/human-mesh.test.js
npx playwright install chromium
npm run test:browser
```

Browser tests use mock APIs to check navigation, light and dark themes, control compatibility, panel behavior, track switching, frame stepping, pure view and bookmark export. Opening tests cover the point cloud, automatic exit, touch and keyboard skip, load failure, session memory and reduced motion. These tests run without physical devices.

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an existing Chromium installation. Browser tests require permission to listen for HTTP connections locally. See [third-party notices](../../../THIRD_PARTY_NOTICES.md) (Chinese) for sources and pending license checks.
