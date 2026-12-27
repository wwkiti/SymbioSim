# EmbodiedAR Web UI

English | [简体中文](README_ZH.md)

[EmbodiedAR home](../../../README.md)

The EmbodiedAR interface uses local shadcn/ui (New York) source, Lucide React icons and Motion animations. It defaults to the light theme and saves the theme preference in the browser. The Python service and the project's 3D model interfaces retain their existing entry points.

The control page handles device connections, S53 JSON motion loading and playback, and scene selection. Loading preprocesses the motion and previews the first frame. Click Play to start playback and send the motion to VR if connected. Motion playback has its own pause, resume, seek and speed controls, separate from recording replay.

The web service no longer provides PHC robot interaction or its legacy APIs. Pico motion capture, recording replay and S53 JSON playback remain available. New recordings use the prefix `Recording-` followed by a timestamp.

## Build

Start in `EmbodiedAR/` and run the following commands with Node.js installed (22 or 24).

```sh
cd visualization/frontend/web_viewer
npm ci
npm run build
```

The Python HTTP service serves the build output in `ui-assets/` directly. Distribute these files and their accompanying license files with the source. Normal use requires no Node.js, npm or separate development server. Prepare the [licensed model assets](../../../docs/assets.md) (Chinese) for the full backend. From the frontend directory, return to the project root and start the viewer.

```sh
cd ../../..
bash start_web_viewer.sh
```

## Scene files

Place files in `scene/` under the EmbodiedAR project root. Refresh the list in **场景与显示** (Scene and display) and select a file. The PLY header determines the loader. Three.js handles meshes with triangular faces. Spark handles other PLY files as Gaussian scenes or point clouds and also loads `.splat`, `.spz`, `.ksplat`, `.sog` and `.zip` files. Meshes support vertex colors and the viewer computes missing normals.

The viewer uses the file's coordinates directly. Register the scene with the robot and human coordinate systems in advance. Large meshes need more browser memory and time to load, so prefer simplified versions. If a scene change fails, the previous successfully loaded scene stays visible.

The viewer's third-party libraries live in `vendor/`. Three.js 0.180.0 add-ons are in `vendor/three/addons/`. The viewer loads Spark 2.1.0 locally on demand when you select a Gaussian scene.

## Component responsibilities

- `ui/app.tsx` implements the React UI with shadcn/ui. TabsContent stays mounted so switching tabs preserves recording files, progress and the existing controller's DOM references.
- `ui/components/ui/` contains components from the official shadcn/ui New York source with the MIT license retained. Local changes adapt import paths and standardize animations with Motion. Themes use CSS variables.
- `control-panel.js` handles expansion at the screen edge, automatic collapse, keyboard input and touch. Motion animates only the transform.
- `main.js` handles 3D and HTTP control logic, including high-frequency human and robot data outside React. It also maintains status text, button disabled states and native select options. These nodes stay mounted.
- Switch and Slider use hidden native inputs to preserve the existing change/input interfaces. The `embodiedar:controls` event synchronizes slider values, durations and availability for S53 playback and recording replay.
- The 3D module loads independently from local `vendor/` libraries after the UI mounts. Tabs, the panel and themes remain usable if 3D assets fail to load. The UI reports loading errors and avoids reporting success for unavailable actions.
- Motion handles UI animation. Reduced motion disables displacement. Switching themes takes effect immediately and leaves the scene and model materials unchanged.

## Opening handshake

The opening runs on the first visit in each tab session. Completing or skipping it sets a flag in `sessionStorage` so refreshing the tab does not replay it. If storage is unavailable, you can still complete or skip the handshake. With reduced motion enabled, the page opens directly in the workspace.

- `ui/assets/opening-characters.svg` contains independently editable, layered SVG characters. Theme variables control their colors.
- `ui/components/opening-experience.tsx` combines Motion spring tracking with a fixed-length, two-joint arm solver. Hold the pointer near the robot's palm for 200 ms to shake hands. On touchscreens, start dragging from the person's palm. Canceling the touch will not trigger a handshake.
- The palms close, respond gently and release. The arms retract as the characters move apart and fade out. The 3D module loads in parallel, so the opening proceeds without waiting for external models or devices.
- `ui/components/opening-background.tsx` draws a low-contrast perspective grid, radial glows on both sides and four groups of short lines connecting 14 particles. Motion adds subtle drift and pointer parallax. Touchscreens hide two groups. The opening uses no additional 3D renderer or live scene as a background.
- The title fades in one character at a time. The prompt pulses gently, then changes on contact as a halo appears. The background fades on exit and its animations stop when the opening closes.
- The opening manages focus as a modal. The **握手进入** (Enter with a handshake) action supports keyboard input. Use **跳过** (Skip) in the lower right or press `Esc` to exit at any time. Timers, subscriptions and animations are cleaned up on exit.

To replay the opening, type the viewer address directly into a new tab. A normal refresh in the same tab preserves session state.

## Verification

Run these commands from the frontend directory.

```sh
npm run build
npm run typecheck
npx playwright install chromium
npm run test:browser
```

Browser tests use mock APIs to check navigation, light and dark themes, control compatibility and panel behavior. Opening tests cover pointer-driven joint movement, handshake exit, touch dragging and cancellation, keyboard skip, session memory and reduced motion. They do not start the radar or control a physical robot.

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an existing Chromium installation. Browser tests require permission to listen for HTTP connections locally. See [third-party notices](../../../THIRD_PARTY_NOTICES.md) (Chinese) for sources and pending license checks.
