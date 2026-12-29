import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { PLYLoader } from "three/addons/loaders/PLYLoader.js";
import { createHumanMeshUpdater } from "./human-mesh.js";

const canvas = document.getElementById("scene");
const multiViewToggle = document.getElementById("multi-view-toggle");
let views = null;
let previewController = null;
const statusEl = document.getElementById("status");
const systemStatusEl = document.getElementById("system-status");
const errorMessageEl = document.getElementById("error-message");
const statusDotEl = document.getElementById("system-status-dot");
const errorRowEl = document.getElementById("error-row");
const connectDevicesBtn = document.getElementById("connect-devices");
const stopBtn = document.getElementById("stop");
const deviceStatusEl = document.getElementById("device-status");
const freeViewBtn = document.getElementById("free-view");
const sceneSelect = document.getElementById("scene-select");
const scenesRefreshBtn = document.getElementById("scenes-refresh");
const sceneMessageEl = document.getElementById("scene-message");
let sceneListLoading = false;
const robotViewBtn = document.getElementById("robot-view");
const smplViewBtn = document.getElementById("smpl-view");
const showRegisteredSceneToggle = document.getElementById("show-registered-scene");
const recordingStartBtn = document.getElementById("recording-start");
const recordingStopBtn = document.getElementById("recording-stop");
const recordingStatusEl = document.getElementById("recording-status");
const recordingSelect = document.getElementById("recording-select");
const recordingsRefreshBtn = document.getElementById("recordings-refresh");
const recordingDeleteBtn = document.getElementById("recording-delete");
const playbackLoadBtn = document.getElementById("playback-load");
const s53MotionLoadBtn = document.getElementById("s53-motion-load");
const s53MotionUnloadBtn = document.getElementById("s53-motion-unload");
let inference = null;
let inferenceError = "";
let lastInferenceDisplay = "";
const s53MotionSelect = document.getElementById("s53-motion-select");
const s53MotionToggleBtn = document.getElementById("s53-motion-toggle");
const s53MotionPlayIcon = s53MotionToggleBtn?.querySelector('[data-motion-icon="play"]');
const s53MotionPauseIcon = s53MotionToggleBtn?.querySelector('[data-motion-icon="pause"]');
const s53MotionRewindBtn = document.getElementById("s53-motion-rewind");
const s53MotionStopBtn = document.getElementById("s53-motion-stop");
const s53MotionProgress = document.getElementById("s53-motion-progress");
const s53MotionTimeEl = document.getElementById("s53-motion-time");
const s53MotionStatusEl = document.getElementById("s53-motion-status");
const s53MotionMessageEl = document.getElementById("s53-motion-message");
const s53MotionSpeedBtns = [...document.querySelectorAll("[data-motion-speed]")];
let s53MotionStatus = null;
let s53MotionActionPending = false;
let s53MotionRequestId = 0;
let s53MotionDragging = false;
let s53MotionsLoading = false;
let focusS53MotionPending = false;
let focusS53MotionOnPlay = false;
const playbackExitBtn = document.getElementById("playback-exit");
const playbackToggleBtn = document.getElementById("playback-toggle");
const playbackPlayIcon = playbackToggleBtn?.querySelector('[data-playback-icon="play"]');
const playbackPauseIcon = playbackToggleBtn?.querySelector('[data-playback-icon="pause"]');
const playbackRewindBtn = document.getElementById("playback-rewind");
const playbackStopBtn = document.getElementById("playback-stop");
const playbackSpeedBtns = [...document.querySelectorAll("[data-playback-speed]")];
const playbackProgress = document.getElementById("playback-progress");
const playbackTimeEl = document.getElementById("playback-time");
const playbackStatusEl = document.getElementById("playback-status");
const recordingPlaybackMessageEl = document.getElementById("recording-playback-message");
const recordingPlaybackDom = {
  recordingStartBtn,
  recordingStopBtn,
  recordingStatusEl,
  recordingSelect,
  recordingsRefreshBtn,
  recordingDeleteBtn,
  playbackLoadBtn,
  playbackExitBtn,
  playbackToggleBtn,
  playbackRewindBtn,
  playbackStopBtn,
  playbackProgress,
  playbackTimeEl,
  playbackStatusEl,
  recordingPlaybackMessageEl,
};
const missingRecordingPlaybackElements = Object.entries(recordingPlaybackDom)
  .filter(([, element]) => !element)
  .map(([name]) => name);
if (playbackSpeedBtns.length !== 3) {
  missingRecordingPlaybackElements.push(`playbackSpeedBtns (expected 3, found ${playbackSpeedBtns.length})`);
}
const recordingPlaybackUiEnabled = missingRecordingPlaybackElements.length === 0;
if (!recordingPlaybackUiEnabled) {
  console.error("[web-viewer] recording/playback UI disabled; missing DOM elements:", missingRecordingPlaybackElements);
}
let activeViewTarget = null;
let latestState = null;
let registeredSceneObject = null;
let registeredSceneLoadId = 0;
let sceneHeaderController = null;
let recordingStatus = null;
let playbackStatus = null;
let playbackSliderDragging = false;
let playbackSeekTimer = null;
let pendingSeekTime = null;
let playbackSeekInFlight = false;
let playbackSeekExactRequested = false;
let recordingPlaybackActionInFlight = false;
let playbackControlPending = false;
const STATE_POLL_TARGET_FPS = 60;
const STATE_POLL_INTERVAL_MS = 1000 / STATE_POLL_TARGET_FPS;
let nextStatePollDeadlineMs = performance.now();
let controlStatusRequestId = 0;
let controlPollTimer = null;
let recordingsRefreshInFlight = false;
let recordingWasSaving = false;
let controlStatusErrorActive = false;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0xe5f4ff, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe5f4ff);

// Load Spark only when a splat scene is selected so mesh scenes can be viewed
// without access to the external Spark module.
let sparkModulePromise = null;
let sparkSurface = null;
const splatSceneObjects = new WeakSet();
function loadSparkModule() {
  if (!sparkModulePromise) {
    sparkModulePromise = import("@sparkjsdev/spark").then((spark) => {
      sparkSurface = new spark.SparkRenderer({ renderer });
      scene.add(sparkSurface);
      return spark;
    }).catch((error) => {
      sparkModulePromise = null;
      throw error;
    });
  }
  return sparkModulePromise;
}
const registeredSceneGroup = new THREE.Group();
registeredSceneGroup.name = "registered-scene";
scene.add(registeredSceneGroup);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.01, 200);
camera.position.set(4.5, -6.5, 3.8);
camera.up.set(0, 0, 1);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 1.0);
controls.enableDamping = true;
const freePosition = camera.position.clone();
const freeTarget = controls.target.clone();

scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
dirLight.position.set(4, -3, 8);
scene.add(dirLight);

const grid = new THREE.GridHelper(20, 20, 0x4c6d57, 0x243429);
function applySceneTheme() {
  const style = getComputedStyle(document.documentElement);
  const color = style.getPropertyValue("--scene-background").trim() || "#f1f3f5";
  scene.background.set(color);
  renderer.setClearColor(color, 1);
  const palette = new THREE.GridHelper(20, 20,
    style.getPropertyValue("--scene-grid-center").trim() || "#b9c3ce",
    style.getPropertyValue("--scene-grid").trim() || "#d9dfe5");
  grid.geometry.dispose();
  grid.geometry = palette.geometry;
  palette.material.dispose();
}
window.addEventListener("embodiedar:theme", applySceneTheme);
applySceneTheme();
grid.rotation.x = Math.PI / 2;
scene.add(grid);

const axes = new THREE.AxesHelper(0.6);
scene.add(axes);

const robotMeshGroup = new THREE.Group();
scene.add(robotMeshGroup);
const stlLoader = new STLLoader();
const robotGeometryCache = new Map();
const robotVisualMeshes = new Map();
let activeRobotModelId = null;

const humanMeshGeom = new THREE.BufferGeometry();
const humanMesh = new THREE.Mesh(
  humanMeshGeom,
  new THREE.MeshStandardMaterial({
    color: 0x77aaff,
    transparent: true,
    opacity: 0.78,
    metalness: 0.05,
    roughness: 0.8,
    side: THREE.DoubleSide,
  })
);
scene.add(humanMesh);
const updateHumanMesh = createHumanMeshUpdater(humanMesh, THREE);
const DEFAULT_CAMERA_FOV = 50;
const SUBJECT_VIEW_FOV = 100;
const ROBOT_EYE_OFFSET = new THREE.Vector3(0.0, 0.0, 0.6);
const ROBOT_EYE_FORWARD_OFFSET = 0.18;
const ROBOT_LOOK_DISTANCE = 4.0;
const ROBOT_LOOK_DOWN_OFFSET = 0.45;
const SMPL_HEAD_JOINT = 15;
const SMPL_NECK_JOINT = 12;
const SMPL_LEFT_SHOULDER_JOINT = 16;
const SMPL_RIGHT_SHOULDER_JOINT = 17;
const SMPL_HEAD_POSE_JOINT = 15;
const SMPL_FORWARD_SIGN = 1;
const SMPL_HEAD_YAW_OFFSET_DEG = 90;
const SMPL_EYE_HEIGHT = 1.62;
const SMPL_FACE_FORWARD_OFFSET = 0.15;
const SMPL_LOOK_DISTANCE = 3.5;
const SMPL_LOOK_DOWN_OFFSET = 0.05;
const DEFAULT_SCENE_FILENAME = "registered_scene2.ply";

const SYSTEM_STATUS_LABELS = {
  DISCONNECTED: "未连接",
  CONNECTING: "正在连接设备",
  READY: "PICO 与 VR 已就绪",
  WAITING_FOR_VR: "等待 VR 连接",
  RUNNING: "动作执行中",
  COMPLETED: "本次动作已完成，可选择下一动作",
  STOPPING: "正在停止系统",
  ERROR: "系统错误",
};

function formatSystemStatus(systemStatus) {
  return SYSTEM_STATUS_LABELS[systemStatus] ?? "未知状态";
}

const COMPONENT_STATUS_LABELS = {
  STOPPED: "未启动",
  STARTING: "启动中",
  LISTENING: "监听中",
  CONNECTED: "已连接",
  READY: "已就绪",
  WARMING_UP: "预热中",
  WAITING_FOR_CONNECTION: "等待连接",
  RUNNING: "运行中",
  COMPLETED: "已完成",
  IDLE: "空闲",
  FAILED: "失败",
};

function formatComponentStatus(status) {
  return COMPONENT_STATUS_LABELS[status] ?? status ?? "未知";
}

function formatRuntimeStatus(runtime) {
  if (!runtime) return "阶段：等待连接设备";
  const lines = [`阶段：${runtime.message || "运行中"}`];
  if (Number.isFinite(runtime.mocap_frames) && runtime.mocap_required_frames > 0) {
    lines.push(`人体预热：${runtime.mocap_frames}/${runtime.mocap_required_frames} 帧`);
  }
  return lines.join("\n");
}

function updateSystemStatusVisual(systemStatus, errorMessage) {
  if (statusDotEl) {
    statusDotEl.classList.remove("status-idle", "status-running", "status-connecting", "status-error");
    if (errorMessage) {
      statusDotEl.classList.add("status-error");
    } else if (["CONNECTING", "WAITING_FOR_VR", "STOPPING"].includes(systemStatus)) {
      statusDotEl.classList.add("status-connecting");
    } else if (["READY", "RUNNING", "COMPLETED"].includes(systemStatus)) {
      statusDotEl.classList.add("status-running");
    } else {
      statusDotEl.classList.add("status-idle");
    }
  }
  if (errorRowEl) {
    errorRowEl.hidden = !errorMessage;
  }
}

function formatBackendError(message) {
  if (!message) return "";
  const knownMessages = {
    "A recording is already active.": "已有录制任务正在进行。",
    "No recording is active.": "当前没有正在进行的录制。",
    "A previous recording is still being saved; wait for saving to finish.": "上一段录制仍在保存，请等待完成。",
    "Cannot load playback while recording is active or a recording is saving.": "录制或保存期间无法加载回放。",
    "Cannot start recording while playback mode is active. Exit playback first.": "回放模式下无法开始录制，请先退出回放。",
    "No recording is loaded.": "尚未加载录制文件。",
    "Playback is not active; load a recording before seeking.": "当前未处于回放模式，请先加载录制文件。",
    "Playback is not active; load a recording before controlling it.": "当前未处于回放模式，请先加载录制文件。",
    "Playback speed must be one of: 0.5, 1, 2.": "回放倍速仅支持 0.5、1 或 2 倍。",
    "Playback seek time must be a finite number of seconds.": "回放定位时间必须是有效数值。",
  };
  if (knownMessages[message]) return knownMessages[message];
  if (/^HTTP\s+\d+/.test(message)) return `网络请求异常（${message}）`;
  return String(message);
}

function formatRequestError(message) {
  const detail = formatBackendError(message);
  return detail.startsWith("请求失败：") ? detail : `请求失败：${detail}`;
}

// PLY is used for both triangle meshes and Gaussian splats. Inspect only the
// header: downloading a large scene just to determine its type is wasteful.
async function isTriangleMeshPly(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (!response.body) throw new Error("无法读取 PLY 文件头");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let header = "";
  try {
    while (header.length < 1024 * 1024) {
      const { value, done } = await reader.read();
      if (done) break;
      header += decoder.decode(value, { stream: true });
      const end = header.match(/(?:^|\r?\n)end_header(?:\r?\n|$)/);
      if (end) {
        const headerText = header.slice(0, end.index);
        if (!/^ply\r?\n/.test(headerText)) throw new Error("无效的 PLY 文件头");
        const face = headerText.match(/^element\s+face\s+(\d+)\s*$/m);
        return !!face && Number(face[1]) > 0;
      }
    }
    throw new Error("无法读取完整的 PLY 文件头");
  } finally {
    // The scene endpoint streams the whole file and does not require Range
    // support; cancel as soon as its header has been identified.
    reader.cancel().catch(() => {});
  }
}

function disposeSceneObject(object) {
  if (!object) return;
  if (!splatSceneObjects.has(object)) {
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) material.dispose();
  } else {
    object.dispose();
  }
}

async function loadScene(source) {
  const loadId = ++registeredSceneLoadId;
  sceneHeaderController?.abort();
  const headerController = new AbortController();
  sceneHeaderController = headerController;
  setSceneMessage(`正在加载 ${source.fileName}…`);
  let candidate;
  let needsSpark = false;
  try {
    const isMesh = /\.ply$/i.test(source.fileName) && await isTriangleMeshPly(source.url, headerController.signal);
    if (loadId !== registeredSceneLoadId) return;
    if (isMesh) {
      const geometry = await new PLYLoader().loadAsync(source.url);
      if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();
      const material = new THREE.MeshStandardMaterial({
        vertexColors: !!geometry.getAttribute("color"),
        color: 0xffffff,
        roughness: 0.85,
        side: THREE.DoubleSide,
      });
      candidate = new THREE.Mesh(geometry, material);
    } else {
      needsSpark = true;
      const { SplatMesh } = await loadSparkModule();
      if (loadId !== registeredSceneLoadId) return;
      candidate = new SplatMesh(source);
      splatSceneObjects.add(candidate);
      await candidate.initialized;
    }
    if (loadId !== registeredSceneLoadId) {
      disposeSceneObject(candidate);
      return;
    }
    if (registeredSceneObject) {
      registeredSceneGroup.remove(registeredSceneObject);
      disposeSceneObject(registeredSceneObject);
    }
    registeredSceneObject = candidate;
    registeredSceneGroup.add(candidate);
    registeredSceneGroup.visible = showRegisteredSceneToggle?.checked ?? true;
    setSceneMessage(`已加载：${source.fileName}`);
  } catch (error) {
    disposeSceneObject(candidate);
    if (loadId !== registeredSceneLoadId) return;
    console.error("[web-viewer] Failed to load scene", error);
    setSceneMessage(`场景加载失败：${source.fileName}。${registeredSceneObject ? "仍显示上一个场景。" : ""}${needsSpark ? "请检查场景文件及 Spark 组件的网络连接。" : "请确认文件是查看器支持的场景格式。"}`, true);
  } finally {
    if (sceneHeaderController === headerController) sceneHeaderController = null;
  }
}

function setSceneMessage(message, isError = false) {
  if (!sceneMessageEl) return;
  sceneMessageEl.textContent = message;
  sceneMessageEl.classList.toggle("is-error", isError);
}

async function refreshScenes(loadDefault = false) {
  if (!sceneSelect || sceneListLoading) return;
  sceneListLoading = true;
  sceneSelect.disabled = true;
  scenesRefreshBtn.disabled = true;
  try {
    const { filenames } = await apiJson("/api/scenes");
    const previous = sceneSelect.value;
    sceneSelect.replaceChildren(new Option(filenames.length ? "请选择场景文件" : "scene 目录中暂无场景文件", ""));
    for (const filename of filenames) sceneSelect.add(new Option(filename, filename));
    sceneSelect.value = filenames.includes(previous) ? previous : "";
    if (loadDefault && filenames.length) {
      sceneSelect.value = filenames.includes(DEFAULT_SCENE_FILENAME) ? DEFAULT_SCENE_FILENAME : filenames[0];
      loadSelectedScene(sceneSelect.value);
    }
    sceneSelect.title = sceneSelect.value;
    if (!filenames.length) setSceneMessage("请将场景文件放入 scene 目录，再刷新列表。");
  } catch (error) {
    setSceneMessage(`无法读取场景列表：${formatBackendError(error.message)}`, true);
  } finally {
    sceneListLoading = false;
    sceneSelect.disabled = sceneSelect.options.length <= 1;
    scenesRefreshBtn.disabled = false;
  }
}

function loadSelectedScene(filename) {
  if (!filename) return;
  sceneSelect.title = filename;
  return loadScene({ url: `/scene_assets/${encodeURIComponent(filename)}`, fileName: filename });
}

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  views?.resize();
}
window.addEventListener("resize", resize);

function getHumanTransVector(state) {
  const position = state?.human?.trans;
  if (Array.isArray(position) && position.length === 3) {
    return new THREE.Vector3(position[0], position[1], position[2]);
  }
  if (
    Array.isArray(position) &&
    position.length > 0 &&
    Array.isArray(position[0]) &&
    position[0].length === 3
  ) {
    return new THREE.Vector3(position[0][0], position[0][1], position[0][2]);
  }
  return null;
}

function getSmplJoints(state) {
  const joints = state?.human?.smpl_joints;
  if (!Array.isArray(joints) || joints.length < 24) {
    return null;
  }
  if (!Array.isArray(joints[0]) || joints[0].length !== 3) {
    return null;
  }
  return joints;
}

function getRobotForwardDirection(state) {
  const quaternionWxyz = state?.robot?.root?.quaternion_wxyz;
  if (!Array.isArray(quaternionWxyz) || quaternionWxyz.length !== 4) {
    return null;
  }

  const forward = new THREE.Vector3(1, 0, 0);
  forward.applyQuaternion(quaternionWxyzToThree(quaternionWxyz));
  if (forward.lengthSq() < 1e-8) {
    return null;
  }
  return forward.normalize();
}

function getSmplRootForwardFallback(state) {
  let pose = state?.human?.pose;
  if (!Array.isArray(pose)) {
    return null;
  }

  if (pose.length > 0 && Array.isArray(pose[0]) && pose[0].length > 0 && Array.isArray(pose[0][0])) {
    pose = pose[0];
  }

  const rootQuat = pose[0];
  if (!Array.isArray(rootQuat) || rootQuat.length !== 4) {
    return null;
  }

  const forward = new THREE.Vector3(0, 1, 0);
  forward.applyQuaternion(new THREE.Quaternion(rootQuat[0], rootQuat[1], rootQuat[2], rootQuat[3]));
  if (forward.lengthSq() < 1e-8) {
    return null;
  }
  return forward.normalize();
}

function getSmplPoseJoints(state) {
  let pose = state?.human?.pose;
  if (!Array.isArray(pose)) {
    return null;
  }

  if (pose.length > 0 && Array.isArray(pose[0]) && pose[0].length > 0 && Array.isArray(pose[0][0])) {
    pose = pose[0];
  }

  if (!Array.isArray(pose[0]) || pose[0].length !== 4) {
    return null;
  }

  return pose;
}

function getSmplHeadForwardFromPose(state) {
  const pose = getSmplPoseJoints(state);
  if (!pose || !Array.isArray(pose[SMPL_HEAD_POSE_JOINT]) || pose[SMPL_HEAD_POSE_JOINT].length !== 4) {
    return null;
  }

  const headQuat = pose[SMPL_HEAD_POSE_JOINT];
  const forward = new THREE.Vector3(0, 1, 0);
  forward.applyQuaternion(new THREE.Quaternion(headQuat[0], headQuat[1], headQuat[2], headQuat[3]));
  if (forward.lengthSq() < 1e-8) {
    return null;
  }
  forward.normalize();
  const yawOffsetRad = THREE.MathUtils.degToRad(SMPL_HEAD_YAW_OFFSET_DEG);
  if (Math.abs(yawOffsetRad) > 1e-8) {
    forward.applyAxisAngle(new THREE.Vector3(0, 0, 1), yawOffsetRad);
  }
  return forward.normalize().multiplyScalar(SMPL_FORWARD_SIGN);
}

function getSmplForwardDirection(state) {
  return getSmplHeadForwardFromPose(state);
}

function getViewPose(state, targetName) {
  if (targetName === "robot") {
    const rootPosition = state?.robot?.root?.position;
    if (!Array.isArray(rootPosition) || rootPosition.length !== 3) {
      return null;
    }

    const forward = getRobotForwardDirection(state);
    if (!forward) {
      return null;
    }

    const eyePosition = new THREE.Vector3(
      rootPosition[0],
      rootPosition[1],
      rootPosition[2],
    )
      .add(ROBOT_EYE_OFFSET)
      .add(forward.clone().multiplyScalar(ROBOT_EYE_FORWARD_OFFSET));
    const lookTarget = eyePosition.clone()
      .add(forward.clone().multiplyScalar(ROBOT_LOOK_DISTANCE))
      .add(new THREE.Vector3(0, 0, -ROBOT_LOOK_DOWN_OFFSET));
    return { eyePosition, lookTarget };
  }

  if (targetName === "smpl") {
    const rootPosition = getHumanTransVector(state);
    if (!rootPosition) {
      return null;
    }

    const forward = getSmplForwardDirection(state);
    if (!forward) return null;
    const joints = getSmplJoints(state);
    let eyePosition;
    if (joints) {
      const head = new THREE.Vector3(...joints[SMPL_HEAD_JOINT]);
      eyePosition = head.clone()
        .add(forward.clone().multiplyScalar(SMPL_FACE_FORWARD_OFFSET));
    } else {
      eyePosition = rootPosition.clone()
        .add(new THREE.Vector3(0, 0, SMPL_EYE_HEIGHT))
        .add(forward.clone().multiplyScalar(SMPL_FACE_FORWARD_OFFSET));
    }
    const lookTarget = eyePosition.clone()
      .add(forward.clone().multiplyScalar(SMPL_LOOK_DISTANCE))
      .add(new THREE.Vector3(0, 0, -SMPL_LOOK_DOWN_OFFSET));
    return { eyePosition, lookTarget };
  }

  return null;
}

function updateViewPoses(state) {
  for (const id of ["robot", "smpl"]) views.pose(id, getViewPose(state, id), SUBJECT_VIEW_FOV);
  if (!views.select(activeViewTarget ?? "free")) clearCameraViewLock();
}

async function toggleMultiView() {
  multiViewToggle.disabled = true;
  try {
    if (!views) {
      if (!previewController) {
        const { createViews } = await import("./multi-view.js");
        previewController = createViews(renderer, scene, camera, applyCameraView);
      }
      if (activeViewTarget) {
        camera.position.copy(freePosition);
        controls.target.copy(freeTarget);
        camera.fov = DEFAULT_CAMERA_FOV;
        camera.updateProjectionMatrix();
        controls.update();
      }
      views = previewController;
      views.show();
      updateViewPoses(latestState);
      controls.enabled = !activeViewTarget;
    } else {
      views.hide();
      views = null;
      resize();
      controls.enabled = true;
      if (activeViewTarget) {
        const selected = activeViewTarget;
        activeViewTarget = null;
        applyCameraView(selected);
      }
    }
    multiViewToggle.setAttribute("aria-pressed", String(!!views));
  } catch (error) {
    console.error("[web-viewer] Failed to switch views", error);
    statusEl.textContent = "当前无法切换三屏视图";
  } finally {
    multiViewToggle.disabled = false;
  }
}

function applyCameraView(targetName) {
  if (views && views.select(targetName ?? "free")) {
    activeViewTarget = targetName;
    controls.enabled = !targetName;
    updateCameraButtons();
    return;
  }
  const viewPose = getViewPose(latestState, targetName);
  if (!viewPose) {
    const targetLabel = targetName === "robot" ? "机器人" : targetName === "smpl" ? "SMPL 人体" : targetName;
    statusEl.textContent = `当前无法切换到${targetLabel}视角`;
    return;
  }

  if (!activeViewTarget) {
    freePosition.copy(camera.position);
    freeTarget.copy(controls.target);
  }
  activeViewTarget = targetName;
  updateCameraButtons();
  camera.fov = SUBJECT_VIEW_FOV;
  camera.updateProjectionMatrix();
  camera.position.copy(viewPose.eyePosition);
  controls.target.copy(viewPose.lookTarget);
  controls.update();
}

function updateCameraButtons() {
  for (const [button, target] of [[freeViewBtn, null], [robotViewBtn, "robot"], [smplViewBtn, "smpl"]]) {
    button?.setAttribute("aria-pressed", String(activeViewTarget === target));
  }
}

function clearCameraViewLock() {
  if (views) return applyCameraView(null);
  activeViewTarget = null;
  updateCameraButtons();
  camera.fov = DEFAULT_CAMERA_FOV;
  camera.updateProjectionMatrix();
  controls.update();
}

function quaternionWxyzToThree(quaternionWxyz) {
  const [w, x, y, z] = quaternionWxyz;
  return new THREE.Quaternion(x, y, z, w);
}

function composeMatrix(position, quaternionWxyz, scale = [1, 1, 1]) {
  const matrix = new THREE.Matrix4();
  matrix.compose(
    new THREE.Vector3(position[0], position[1], position[2]),
    quaternionWxyzToThree(quaternionWxyz),
    new THREE.Vector3(scale[0], scale[1], scale[2]),
  );
  return matrix;
}

function clearRobotMeshes() {
  for (const mesh of robotVisualMeshes.values()) {
    robotMeshGroup.remove(mesh);
  }
  robotVisualMeshes.clear();
}

function loadRobotGeometry(url) {
  if (!robotGeometryCache.has(url)) {
    robotGeometryCache.set(url, new Promise((resolve, reject) => {
      stlLoader.load(url, resolve, undefined, reject);
    }));
  }
  return robotGeometryCache.get(url);
}

function ensureRobotModel(model) {
  if (!model || !Array.isArray(model.visuals)) {
    return;
  }
  if (model.id === activeRobotModelId) {
    return;
  }

  clearRobotMeshes();
  activeRobotModelId = model.id;

  for (const visual of model.visuals) {
    if (visual?.format !== "stl" || !visual.url || !visual.link_name) {
      continue;
    }

    const visualName = visual.name;
    loadRobotGeometry(visual.url)
      .then((geometry) => {
        if (activeRobotModelId !== model.id || robotVisualMeshes.has(visualName)) {
          return;
        }

        const color = Array.isArray(visual.color_rgba) ? visual.color_rgba : [0.82, 0.84, 0.88, 1.0];
        const material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(color[0], color[1], color[2]),
          transparent: color[3] < 0.999,
          opacity: color[3],
          metalness: 0.08,
          roughness: 0.72,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.matrixAutoUpdate = false;
        mesh.userData.linkName = visual.link_name;
        mesh.userData.localMatrix = composeMatrix(
          visual.position ?? [0, 0, 0],
          visual.quaternion_wxyz ?? [1, 0, 0, 0],
          visual.scale ?? [1, 1, 1],
        );
        robotVisualMeshes.set(visualName, mesh);
        robotMeshGroup.add(mesh);
      })
      .catch((err) => {
        console.error("[web-viewer] failed to load robot STL", visual.url, err);
      });
  }
}

function updateRobotMeshes(robotState) {
  const links = robotState?.links ?? null;
  const model = robotState?.model ?? null;
  ensureRobotModel(model);

  if (!links || typeof links !== "object") {
    for (const mesh of robotVisualMeshes.values()) {
      mesh.visible = false;
    }
    return;
  }

  for (const mesh of robotVisualMeshes.values()) {
    const linkState = links[mesh.userData.linkName];
    if (!linkState?.position || !linkState?.quaternion_wxyz) {
      mesh.visible = false;
      continue;
    }

    const linkMatrix = composeMatrix(linkState.position, linkState.quaternion_wxyz);
    mesh.matrix.copy(linkMatrix).multiply(mesh.userData.localMatrix);
    mesh.visible = true;
  }
}

function updateScene(state) {
  latestState = state;
  if (!s53MotionActionPending && state.inference) inference = state.inference;
  if (!s53MotionActionPending && state.robot_motion) s53MotionStatus = state.robot_motion;
  if (focusS53MotionPending && state.robot?.source === "s53_motion" && state.robot?.root?.position) {
    focusS53MotionPending = false;
    clearCameraViewLock();
    const root = new THREE.Vector3(...state.robot.root.position);
    controls.target.copy(root);
    camera.position.copy(root).add(new THREE.Vector3(3, -3, 1.8));
    controls.update();
  }
  const systemStatus = state.system_status ?? "DISCONNECTED";
  const errorMessage = state.error_message ?? "";

  if (views) updateViewPoses(state);
  const activeViewPose = !views && getViewPose(state, activeViewTarget);
  if (activeViewPose) {
    camera.fov = SUBJECT_VIEW_FOV;
    camera.updateProjectionMatrix();
    camera.position.copy(activeViewPose.eyePosition);
    controls.target.copy(activeViewPose.lookTarget);
  }

  updateRobotMeshes(state.robot);

  updateHumanMesh(state.human);

  const inferring = inference?.active && !s53MotionStatus?.loaded && playbackStatus?.mode !== "playback";
  systemStatusEl.textContent = inferring ? `实时推理 · ${inference.action}` : formatSystemStatus(systemStatus);
  if (deviceStatusEl) {
    const components = state.components ?? {};
    const componentLines = [
      `设备：${formatComponentStatus(components.pico)}`,
      `mocap：${formatComponentStatus(components.mocap)}`,
      `VR：${formatComponentStatus(components.vr)}`,
      `动作：${s53MotionStatus?.loaded ? (s53MotionStatus.playing ? "正在播放" : (s53MotionStatus.vr_status === "prepared" ? "已加载" : "已暂停")) : "未加载"}`,
    ];
    deviceStatusEl.textContent = `${componentLines.join("\n")}\n${formatRuntimeStatus(state.runtime)}`;
  }
  errorMessageEl.textContent = errorMessage ? formatBackendError(errorMessage) : "-";
  updateSystemStatusVisual(inferring ? "RUNNING" : systemStatus, errorMessage);
  updateControlState(systemStatus);
}

function updateControlState(systemStatus) {
  connectDevicesBtn.disabled = !["DISCONNECTED", "ERROR"].includes(systemStatus);
  stopBtn.disabled = (systemStatus === "DISCONNECTED" && !s53MotionStatus?.playing) || systemStatus === "STOPPING";
  updateRecordingPlaybackControls();
}

function formatPlaybackTime(seconds) {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds - minutes * 60;
  return `${minutes}:${remainder.toFixed(1).padStart(4, "0")}`;
}

function setRecordingPlaybackMessage(message = "", isError = false) {
  if (!recordingPlaybackMessageEl) return;
  recordingPlaybackMessageEl.textContent = message;
  recordingPlaybackMessageEl.classList.toggle("is-error", isError);
}

function setS53MotionMessage(message = "", isError = false) {
  if (!s53MotionMessageEl) return;
  s53MotionMessageEl.textContent = message;
  s53MotionMessageEl.classList.toggle("is-error", isError);
}

function updateS53MotionControls() {
  const loaded = s53MotionStatus?.loaded === true;
  const playing = s53MotionStatus?.playing === true;
  const blocked = s53MotionActionPending || playbackStatus?.mode === "playback";
  if (s53MotionSelect) s53MotionSelect.disabled = blocked || s53MotionsLoading || !s53MotionSelect.value;
  if (s53MotionLoadBtn) s53MotionLoadBtn.disabled = blocked || s53MotionsLoading || s53MotionStatus === null || !s53MotionSelect?.value;
  if (s53MotionUnloadBtn) s53MotionUnloadBtn.disabled = blocked || !loaded;
  const detail = { actions: [], ...inference, pending: s53MotionActionPending, fileLoaded: loaded,
    playback: playbackStatus?.mode === "playback", error: inferenceError || inference?.error };
  const display = JSON.stringify(detail);
  if (display !== lastInferenceDisplay) {
    lastInferenceDisplay = display;
    window.dispatchEvent(new CustomEvent("embodiedar:inference", { detail }));
  }
  if (s53MotionToggleBtn) {
    s53MotionToggleBtn.disabled = blocked || !loaded;
    const label = playing ? "暂停动作" : "播放动作";
    s53MotionToggleBtn.setAttribute("aria-label", label);
    s53MotionToggleBtn.title = label;
  }
  if (s53MotionPlayIcon) s53MotionPlayIcon.hidden = playing;
  if (s53MotionPauseIcon) s53MotionPauseIcon.hidden = !playing;
  if (s53MotionRewindBtn) s53MotionRewindBtn.disabled = blocked || !loaded;
  if (s53MotionStopBtn) s53MotionStopBtn.disabled = blocked || !loaded;
  for (const button of s53MotionSpeedBtns) {
    button.disabled = blocked || !loaded;
    button.classList.toggle("is-active", Number(button.dataset.motionSpeed) === s53MotionStatus?.speed);
  }
  const duration = s53MotionStatus?.duration_seconds ?? 0;
  const position = s53MotionStatus?.position_seconds ?? 0;
  if (s53MotionProgress) {
    s53MotionProgress.disabled = blocked || !loaded;
    s53MotionProgress.max = String(duration);
    if (!s53MotionDragging && !s53MotionActionPending) s53MotionProgress.value = String(position);
  }
  if (s53MotionTimeEl && !s53MotionDragging) {
    s53MotionTimeEl.textContent = `${formatPlaybackTime(position)} / ${formatPlaybackTime(duration)}`;
  }
  if (s53MotionStatusEl) {
    const phase = playing ? "正在播放" : (s53MotionStatus?.vr_status === "prepared" ? "已加载，等待播放" : (position >= duration && duration > 0 ? "播放完成" : "已暂停"));
    const vrLabels = {
      prepared: "数据已准备，尚未发送", sending: "同步发送中", preview: "仅网页播放（VR 未连接）",
      paused: "已暂停，保留播放进度", positioned: "已定位", stopped: "已停止发送",
      disconnected: "连接断开，已暂停；重连后点击播放", completed: "末帧已提交",
    };
    const transport = s53MotionStatus?.vr_transport;
    const vrLine = vrLabels[s53MotionStatus?.vr_status] ?? "等待播放";
    s53MotionStatusEl.textContent = loaded
      ? `${phase} · ${s53MotionStatus.filename}\n第 ${s53MotionStatus.frame_index ?? 0} 帧 / 共 ${s53MotionStatus.robot_frame_count} 帧 · ${s53MotionStatus.fps ?? 30} FPS\nVR：${vrLine}${transport ? `\nVR 已发送 ${transport.sent_frames} 帧` : ""}`
      : "尚未加载机器人动作";
  }
  window.dispatchEvent(new Event("embodiedar:controls"));
}

async function performS53MotionAction(operation, payload = {}, infer = false) {
  if (s53MotionActionPending) return null;
  s53MotionActionPending = true;
  s53MotionRequestId += 1;
  const label = document.getElementById("s53-motion-load-label");
  if (operation === "load" && label) label.textContent = "正在加载…";
  updateS53MotionControls();
  try {
    const data = await apiJson(`/api/${infer ? "inference" : "robot-motion"}/${operation}`, "POST", payload);
    if (data.inference) inference = data.inference;
    if (data.robot_motion) s53MotionStatus = data.robot_motion;
    if (infer) inferenceError = "";
    if (!s53MotionStatus?.loaded) focusS53MotionPending = focusS53MotionOnPlay = false;
    if (!infer || !s53MotionStatus?.loaded) setS53MotionMessage("");
    return data;
  } catch (error) {
    if (infer) inferenceError = formatRequestError(error.message);
    else setS53MotionMessage(formatRequestError(error.message), true);
    return null;
  } finally {
    s53MotionActionPending = false;
    s53MotionRequestId += 1;
    if (label) label.textContent = "加载";
    updateS53MotionControls();
  }
}

function finishS53MotionSeek() {
  if (!s53MotionDragging) return;
  s53MotionDragging = false;
  performS53MotionAction("seek", { time: Number(s53MotionProgress.value) });
}

function updateRecordingPlaybackControls() {
  updateS53MotionControls();
  if (!recordingPlaybackUiEnabled) return;
  const recordingActive = recordingStatus?.active === true;
  const recordingSaving = recordingStatus?.state === "saving" || (recordingStatus?.saving?.length ?? 0) > 0;
  const playbackActive = playbackStatus?.mode === "playback";
  const playbackLoaded = playbackStatus?.loaded === true;
  const playbackPlaying = playbackStatus?.playing === true;
  const recordingBusy = recordingActive || recordingSaving;
  const statusesReady = recordingStatus !== null && playbackStatus !== null;
  const actionLocked = recordingPlaybackActionInFlight || playbackControlPending;

  recordingStartBtn.disabled = !statusesReady || actionLocked || playbackActive || recordingBusy;
  recordingStopBtn.disabled = !statusesReady || actionLocked || !recordingActive;
  recordingsRefreshBtn.disabled = actionLocked || recordingsRefreshInFlight;
  // A loaded playback may be paused and remain active.  Require Exit Playback
  // before picking/loading another recording, avoiding accidental replacement.
  recordingSelect.disabled = actionLocked || recordingBusy || playbackActive;
  recordingDeleteBtn.disabled = actionLocked || recordingBusy || playbackActive || !recordingSelect.value;
  playbackLoadBtn.disabled = actionLocked || recordingBusy || playbackActive || !recordingSelect.value;
  playbackExitBtn.disabled = actionLocked || recordingBusy || !playbackActive;
  playbackToggleBtn.disabled = actionLocked || recordingBusy || !playbackActive;
  const playbackToggleLabel = playbackPlaying ? "暂停回放" : "播放回放";
  playbackToggleBtn.setAttribute("aria-label", playbackToggleLabel);
  playbackToggleBtn.title = playbackToggleLabel;
  if (playbackPlayIcon) playbackPlayIcon.hidden = playbackPlaying;
  if (playbackPauseIcon) playbackPauseIcon.hidden = !playbackPlaying;
  playbackRewindBtn.disabled = actionLocked || recordingBusy || !playbackActive || !playbackLoaded;
  playbackStopBtn.disabled = actionLocked || recordingBusy || !playbackActive;
  playbackProgress.disabled = actionLocked || recordingBusy || !playbackActive || !playbackLoaded;
  for (const button of playbackSpeedBtns) {
    button.disabled = actionLocked || recordingBusy || !playbackActive;
    button.classList.toggle("is-active", Number(button.dataset.playbackSpeed) === playbackStatus?.speed);
  }

  if (recordingStatusEl) {
    const formatRecordingStats = (stats) => {
      if (!stats) return [];
      const lines = [];
      if (Number.isFinite(stats.actual_fps)) lines.push(`实际保存：${stats.actual_fps.toFixed(1)} FPS`);
      if (Number.isFinite(stats.smpl_generation_fps)) lines.push(`网格生成：${stats.smpl_generation_fps.toFixed(1)} FPS`);
      if (Number.isFinite(stats.dropped_frames) && stats.dropped_frames > 0) {
        lines.push(`丢帧：${stats.dropped_frames}`);
      }
      if (Number.isFinite(stats.mesh_missing_frames) && stats.mesh_missing_frames > 0) {
        lines.push(`缺少网格：${stats.mesh_missing_frames} 帧`);
      }
      return lines;
    };
    if (recordingActive) {
      const lines = [
        "正在录制",
        `人体：${recordingStatus.human_frame_count ?? 0} 帧`,
        `机器人：${recordingStatus.robot_frame_count ?? 0} 帧`,
        ...formatRecordingStats(recordingStatus.recording_stats),
      ];
      if (recordingStatus.last_error) lines.push(`提示：${formatBackendError(recordingStatus.last_error)}`);
      recordingStatusEl.textContent = lines.join("\n");
    } else if (recordingSaving) {
      const saving = recordingStatus?.saving ?? [];
      const item = saving[0];
      recordingStatusEl.textContent = [
        "正在保存录制文件…",
        `人体：${item?.human_frame_count ?? 0} 帧`,
        `机器人：${item?.robot_frame_count ?? 0} 帧`,
        ...formatRecordingStats(item?.recording_stats),
      ].join("\n");
    } else {
      if (recordingStatus?.last_error) {
        recordingStatusEl.textContent = `录制错误：${formatBackendError(recordingStatus.last_error)}`;
      } else if (recordingStatus?.last_saved) {
        const item = recordingStatus.last_saved;
        recordingStatusEl.textContent = [
          `最近保存：${item.filename ?? "录制文件"}`,
          `人体：${item.human_frame_count ?? 0} 帧`,
          `机器人：${item.robot_frame_count ?? 0} 帧`,
          ...formatRecordingStats(item.recording_stats),
        ].join("\n");
      } else {
        recordingStatusEl.textContent = "可以开始录制";
      }
    }
  }

  if (playbackStatusEl) {
    if (!playbackLoaded) {
      playbackStatusEl.textContent = "尚未加载录制文件";
    } else {
      const mode = playbackActive ? (playbackPlaying ? "正在播放" : "已暂停") : "实时模式";
      playbackStatusEl.textContent = `${mode}\n${playbackStatus.filename ?? ""}\n动作：${playbackStatus.human_action_frame_count ?? 0}，网格：${playbackStatus.human_mesh_frame_count ?? 0}，机器人：${playbackStatus.robot_frame_count ?? 0}`;
    }
  }

  const duration = Number(playbackStatus?.duration_seconds) || 0;
  const position = Number(playbackStatus?.position_seconds) || 0;
  if (playbackProgress) {
    playbackProgress.max = String(duration);
    if (!playbackSliderDragging && !playbackSeekInFlight && pendingSeekTime === null) {
      playbackProgress.value = String(Math.min(position, duration));
    }
  }
  if (playbackTimeEl) {
    const displayedPosition = (playbackSliderDragging || playbackSeekInFlight || pendingSeekTime !== null) && playbackProgress
      ? Number(playbackProgress.value)
      : position;
    playbackTimeEl.textContent = `${formatPlaybackTime(displayedPosition)} / ${formatPlaybackTime(duration)}`;
  }
  window.dispatchEvent(new Event("embodiedar:controls"));
}

async function apiJson(path, method = "GET", payload = null) {
  const options = { method, cache: "no-store" };
  if (payload !== null) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(payload);
  }
  const response = await fetch(path, options);
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`服务器返回了无效 JSON（HTTP ${response.status}）`);
  }
  if (!response.ok || !data.ok) {
    throw new Error(data.error_message || `HTTP ${response.status}`);
  }
  return data;
}

async function refreshS53Motions() {
  if (!s53MotionSelect || s53MotionsLoading) return;
  s53MotionsLoading = true;
  updateS53MotionControls();
  try {
    const data = await apiJson("/api/s53-motions");
    const selected = s53MotionSelect.value;
    s53MotionSelect.replaceChildren();
    for (const filename of data.filenames) {
      s53MotionSelect.add(new Option(filename, filename));
    }
    if (data.filenames.includes(selected)) s53MotionSelect.value = selected;
    if (!data.filenames.length) s53MotionSelect.add(new Option("目录中暂无 JSON 动作", ""));
    s53MotionSelect.title = s53MotionSelect.value;
  } catch (error) {
    s53MotionSelect.replaceChildren(new Option("动作列表加载失败", ""));
    setS53MotionMessage(`无法读取 S53 动作列表：${formatBackendError(error.message)}`, true);
  } finally {
    s53MotionsLoading = false;
    updateS53MotionControls();
  }
}

async function refreshRecordings() {
  if (!recordingPlaybackUiEnabled) return;
  if (recordingsRefreshInFlight) return;
  recordingsRefreshInFlight = true;
  updateRecordingPlaybackControls();
  try {
    const data = await apiJson("/api/recordings");
    const selected = recordingSelect.value;
    recordingSelect.replaceChildren();
    const placeholder = new Option(data.recordings.length ? "请选择录制文件" : "暂无已保存的录制文件", "");
    recordingSelect.add(placeholder);
    for (const recording of data.recordings) {
      const duration = formatPlaybackTime(recording.duration_seconds);
      const label = `${recording.filename}（${duration}，人体 ${recording.human_frame_count ?? 0} 帧，机器人 ${recording.robot_frame_count ?? 0} 帧）`;
      recordingSelect.add(new Option(label, recording.filename));
    }
    if ([...recordingSelect.options].some((option) => option.value === selected)) {
      recordingSelect.value = selected;
    }
  } catch (error) {
    setRecordingPlaybackMessage(`无法刷新录制列表：${formatBackendError(error.message)}`, true);
  } finally {
    recordingsRefreshInFlight = false;
    updateRecordingPlaybackControls();
  }
}

async function deleteSelectedRecording() {
  if (!recordingSelect.value || recordingPlaybackActionInFlight) return;
  const filename = recordingSelect.value;
  const confirmed = await new Promise(resolve => {
    window.dispatchEvent(new CustomEvent("embodiedar:confirm-delete", { detail: { filename, resolve } }));
  });
  if (!confirmed) return;

  const result = await performRecordingPlaybackAction("/api/recordings/delete", { filename });
  if (result) {
    setRecordingPlaybackMessage(`已删除：${filename}`);
    await refreshRecordings();
  }
}

async function refreshRecordingPlaybackStatus() {
  if (!recordingPlaybackUiEnabled) return;
  if (recordingPlaybackActionInFlight) {
    if (controlPollTimer === null) {
      controlPollTimer = setTimeout(() => {
        controlPollTimer = null;
        refreshRecordingPlaybackStatus();
      }, 150);
    }
    return;
  }
  const requestId = ++controlStatusRequestId;
  try {
    const [recordingData, playbackData] = await Promise.all([
      apiJson("/api/recording/status"),
      apiJson("/api/playback/status"),
    ]);
    // Do not let a response started before/during an action overwrite the
    // action response. A post-action forced refresh will provide fresh state.
    if (recordingPlaybackActionInFlight || requestId !== controlStatusRequestId) return;
    recordingStatus = recordingData.recording;
    playbackStatus = playbackData.playback;
    const recordingSaving = recordingStatus?.state === "saving" || (recordingStatus?.saving?.length ?? 0) > 0;
    if (recordingWasSaving && !recordingSaving) {
      refreshRecordings();
    }
    recordingWasSaving = recordingSaving;
    updateRecordingPlaybackControls();
    if (controlStatusErrorActive) {
      controlStatusErrorActive = false;
      setRecordingPlaybackMessage("");
    }
  } catch (error) {
    if (!recordingPlaybackActionInFlight && requestId === controlStatusRequestId) {
      controlStatusErrorActive = true;
      setRecordingPlaybackMessage(`控制状态暂时不可用：${formatBackendError(error.message)}`, true);
    }
  } finally {
    if (controlPollTimer === null) {
      controlPollTimer = setTimeout(() => {
        controlPollTimer = null;
        refreshRecordingPlaybackStatus();
      }, 300);
    }
  }
}

async function performRecordingPlaybackAction(path, payload = {}, { useActionLock = true } = {}) {
  if (!recordingPlaybackUiEnabled || (useActionLock && recordingPlaybackActionInFlight)) return null;
  const controlStatusVersionAtRequest = controlStatusRequestId;
  if (useActionLock) {
    recordingPlaybackActionInFlight = true;
    // Invalidate all older polling responses before the control request starts.
    controlStatusRequestId += 1;
    updateRecordingPlaybackControls();
  }
  try {
    const data = await apiJson(path, "POST", payload);
    // A pending seek must not overwrite a normal control operation that began
    // after the seek request was sent (for example, Pause after a drag).
    if (!useActionLock && (recordingPlaybackActionInFlight || controlStatusVersionAtRequest !== controlStatusRequestId)) {
      return data;
    }
    if (data.recording) recordingStatus = data.recording;
    if (data.playback) playbackStatus = data.playback;
    controlStatusErrorActive = false;
    setRecordingPlaybackMessage("");
    return data;
  } catch (error) {
    controlStatusErrorActive = false;
    setRecordingPlaybackMessage(formatRequestError(error.message), true);
    return null;
  } finally {
    if (useActionLock) {
      recordingPlaybackActionInFlight = false;
      updateRecordingPlaybackControls();
      // Refresh immediately after the action, rather than accepting stale
      // polling data that could have been sent before the action completed.
      refreshRecordingPlaybackStatus();
    }
  }
}

function sanitizePlaybackSeekTime(value) {
  const numeric = Number(value);
  const duration = Number(playbackStatus?.duration_seconds);
  if (!Number.isFinite(numeric) || !Number.isFinite(duration) || duration < 0) return null;
  return Math.min(Math.max(numeric, 0), duration);
}

function queuePlaybackSeek(exact = false) {
  if (!playbackProgress || !playbackStatus || playbackStatus.mode !== "playback") return;
  const seekTime = sanitizePlaybackSeekTime(playbackProgress.value);
  if (seekTime === null) {
    setRecordingPlaybackMessage("回放定位时间无效。", true);
    return;
  }
  pendingSeekTime = seekTime;
  if (exact) {
    playbackSeekExactRequested = true;
    if (playbackSeekTimer !== null) {
      clearTimeout(playbackSeekTimer);
      playbackSeekTimer = null;
    }
    flushPlaybackSeek();
  } else if (playbackSeekTimer === null) {
    playbackSeekTimer = setTimeout(() => {
      playbackSeekTimer = null;
      flushPlaybackSeek();
    }, 120);
  }
}

async function flushPlaybackSeek() {
  if (playbackSeekInFlight || pendingSeekTime === null) return;
  const seekTime = pendingSeekTime;
  pendingSeekTime = null;
  const wasExact = playbackSeekExactRequested;
  playbackSeekExactRequested = false;
  if (sanitizePlaybackSeekTime(seekTime) === null) return;
  playbackSeekInFlight = true;
  updateRecordingPlaybackControls();
  try {
    const result = await performRecordingPlaybackAction("/api/playback/seek", { time: seekTime }, { useActionLock: false });
    if (result === null) {
      refreshRecordingPlaybackStatus();
    }
  } finally {
    playbackSeekInFlight = false;
    updateRecordingPlaybackControls();
    // A pointer release may have arrived while a throttled seek was in flight.
    // Send the latest value afterwards, never concurrently, so it wins.
    if (pendingSeekTime !== null) {
      if (wasExact || playbackSeekExactRequested) {
        flushPlaybackSeek();
      } else if (playbackSeekTimer === null) {
        playbackSeekTimer = setTimeout(() => {
          playbackSeekTimer = null;
          flushPlaybackSeek();
        }, 120);
      }
    }
  }
}

async function drainPlaybackSeekQueue() {
  if (!recordingPlaybackUiEnabled) return;
  if (playbackSeekTimer !== null) {
    clearTimeout(playbackSeekTimer);
    playbackSeekTimer = null;
  }
  // Promote the latest drag value to an immediate, final seek before a
  // normal playback control is sent. This establishes API ordering.
  if (pendingSeekTime !== null) {
    playbackSeekExactRequested = true;
    flushPlaybackSeek();
  }
  while (playbackSeekInFlight || pendingSeekTime !== null || playbackSeekTimer !== null) {
    if (!playbackSeekInFlight && pendingSeekTime !== null) {
      playbackSeekExactRequested = true;
      flushPlaybackSeek();
    }
    await new Promise((resolve) => setTimeout(resolve, 8));
  }
}

async function performPlaybackControlAction(path, payload = {}) {
  if (playbackControlPending || recordingPlaybackActionInFlight) return null;
  playbackControlPending = true;
  updateRecordingPlaybackControls();
  try {
    await drainPlaybackSeekQueue();
    return await performRecordingPlaybackAction(path, payload);
  } finally {
    playbackControlPending = false;
    updateRecordingPlaybackControls();
  }
}

function finishPlaybackSliderDrag() {
  if (!playbackSliderDragging) return;
  playbackSliderDragging = false;
  queuePlaybackSeek(true);
  updateRecordingPlaybackControls();
}

async function postAction(path) {
  statusEl.textContent = "正在发送控制请求…";
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error_message || `HTTP ${res.status}`);
    }
    statusEl.textContent = "操作已完成";
  } catch (err) {
    console.error("[web-viewer] POST failed", path, err);
    statusEl.textContent = `操作失败：${formatBackendError(err.message)}`;
  }
}

async function pollState() {
  const motionRequestId = s53MotionRequestId;
  try {
    const res = await fetch("/state", { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const state = await res.json();
    if (motionRequestId !== s53MotionRequestId) {
      state.robot_motion = s53MotionStatus;
      state.inference = inference;
    }
    updateScene(state);
  } catch (err) {
    console.error("[web-viewer] pollState failed", err);
    statusEl.textContent = `状态获取失败：${formatBackendError(err.message)}`;
  } finally {
    // Schedule against an absolute performance-clock deadline rather than
    // chaining a fixed delay, which otherwise accumulates request latency as
    // drift and turns 30 FPS playback back into roughly 10 FPS updates.
    nextStatePollDeadlineMs += STATE_POLL_INTERVAL_MS;
    const now = performance.now();
    if (nextStatePollDeadlineMs <= now) {
      const skippedSlots = Math.floor((now - nextStatePollDeadlineMs) / STATE_POLL_INTERVAL_MS) + 1;
      nextStatePollDeadlineMs += skippedSlots * STATE_POLL_INTERVAL_MS;
    }
    setTimeout(pollState, Math.max(0, nextStatePollDeadlineMs - performance.now()));
  }
}

connectDevicesBtn.addEventListener("click", () => postAction("/api/connect_devices"));
stopBtn.addEventListener("click", () => postAction("/api/stop"));
window.addEventListener("embodiedar:infer", ({ detail }) => {
  performS53MotionAction(detail.operation, detail.payload, true);
});
s53MotionUnloadBtn?.addEventListener("click", () => performS53MotionAction("unload"));
s53MotionSelect?.addEventListener("change", () => {
  s53MotionSelect.title = s53MotionSelect.value;
  updateS53MotionControls();
});
s53MotionLoadBtn?.addEventListener("click", async () => {
  const filename = s53MotionSelect?.value;
  if (!filename) return;
  const result = await performS53MotionAction("load", { filename });
  if (result) {
    focusS53MotionPending = false;
    focusS53MotionOnPlay = true;
    setS53MotionMessage(`已加载 ${filename}，点击播放开始`);
  }
});
s53MotionToggleBtn?.addEventListener("click", async () => {
  const operation = s53MotionStatus?.playing ? "pause" : "play";
  const result = await performS53MotionAction(operation);
  if (operation === "play" && result && focusS53MotionOnPlay) {
    focusS53MotionPending = true;
    focusS53MotionOnPlay = false;
  }
});
s53MotionRewindBtn?.addEventListener("click", () => performS53MotionAction("seek", { time: 0 }));
s53MotionStopBtn?.addEventListener("click", () => performS53MotionAction("stop"));
for (const button of s53MotionSpeedBtns) {
  button.addEventListener("click", () => performS53MotionAction("speed", { speed: Number(button.dataset.motionSpeed) }));
}
s53MotionProgress?.addEventListener("input", () => {
  s53MotionDragging = true;
  s53MotionTimeEl.textContent = `${formatPlaybackTime(Number(s53MotionProgress.value))} / ${formatPlaybackTime(s53MotionStatus?.duration_seconds)}`;
});
s53MotionProgress?.addEventListener("change", finishS53MotionSeek);
s53MotionProgress?.addEventListener("pointerup", finishS53MotionSeek);
s53MotionProgress?.addEventListener("pointercancel", finishS53MotionSeek);
window.addEventListener("pointerup", finishS53MotionSeek);
window.addEventListener("pointercancel", finishS53MotionSeek);
refreshS53Motions();
if (recordingPlaybackUiEnabled) {
  recordingStartBtn.addEventListener("click", () => performRecordingPlaybackAction("/api/recording/start"));
  recordingStopBtn.addEventListener("click", async () => {
    const result = await performRecordingPlaybackAction("/api/recording/stop");
    if (result?.recording?.state === "saving") {
      recordingWasSaving = true;
    }
  });
  recordingsRefreshBtn.addEventListener("click", () => refreshRecordings());
  recordingDeleteBtn.addEventListener("click", () => deleteSelectedRecording());
  recordingSelect.addEventListener("change", () => updateRecordingPlaybackControls());
  playbackLoadBtn.addEventListener("click", () => {
    if (!recordingSelect.value) return;
    performRecordingPlaybackAction("/api/playback/load", { filename: recordingSelect.value });
  });
  playbackExitBtn.addEventListener("click", () => performPlaybackControlAction("/api/playback/exit"));
  playbackToggleBtn.addEventListener("click", () => {
    const operation = playbackStatus?.playing ? "pause" : "play";
    performPlaybackControlAction(`/api/playback/${operation}`);
  });
  playbackRewindBtn.addEventListener("click", () => performPlaybackControlAction("/api/playback/seek", { time: 0 }));
  playbackStopBtn.addEventListener("click", () => performPlaybackControlAction("/api/playback/stop"));
  for (const button of playbackSpeedBtns) {
    button.addEventListener("click", () => {
      const speed = Number(button.dataset.playbackSpeed);
      if (![0.5, 1, 2].includes(speed)) {
        setRecordingPlaybackMessage("不支持该回放倍速。", true);
        return;
      }
      performPlaybackControlAction("/api/playback/speed", { speed });
    });
  }
  playbackProgress.addEventListener("embodiedar:seek-start", () => {
    playbackSliderDragging = true;
    updateRecordingPlaybackControls();
  });
  playbackProgress.addEventListener("pointerdown", (event) => {
    playbackSliderDragging = true;
    try {
      playbackProgress.setPointerCapture(event.pointerId);
    } catch (error) {
      console.warn("[web-viewer] unable to capture playback slider pointer", error);
    }
    updateRecordingPlaybackControls();
  });
  playbackProgress.addEventListener("pointerup", (event) => {
    try {
      if (playbackProgress.hasPointerCapture(event.pointerId)) {
        playbackProgress.releasePointerCapture(event.pointerId);
      }
    } catch (error) {
      console.warn("[web-viewer] unable to release playback slider pointer", error);
    }
    finishPlaybackSliderDrag();
  });
  playbackProgress.addEventListener("pointercancel", finishPlaybackSliderDrag);
  // Pointer capture normally delivers pointerup to the slider even after the
  // pointer leaves it. The window fallback covers browsers where capture is
  // unavailable or cancelled by the OS.
  window.addEventListener("pointerup", finishPlaybackSliderDrag);
  window.addEventListener("pointercancel", finishPlaybackSliderDrag);
  playbackProgress.addEventListener("input", () => {
    if (playbackTimeEl) {
      const duration = Number(playbackStatus?.duration_seconds) || 0;
      playbackTimeEl.textContent = `${formatPlaybackTime(Number(playbackProgress.value))} / ${formatPlaybackTime(duration)}`;
    }
    queuePlaybackSeek(false);
  });
  playbackProgress.addEventListener("change", () => {
    // Keyboard and some touch-range implementations do not emit pointerup.
    if (playbackSliderDragging) {
      finishPlaybackSliderDrag();
    } else {
      queuePlaybackSeek(true);
    }
  });
}
if (multiViewToggle) {
  multiViewToggle.addEventListener("click", toggleMultiView);
  multiViewToggle.disabled = false;
  if (new URLSearchParams(location.search).get("views") === "3") toggleMultiView();
}
if (freeViewBtn) {
  freeViewBtn.addEventListener("click", () => clearCameraViewLock());
}
if (sceneSelect && scenesRefreshBtn) {
  sceneSelect.addEventListener("change", () => loadSelectedScene(sceneSelect.value));
  scenesRefreshBtn.addEventListener("click", () => refreshScenes());
}
if (robotViewBtn) {
  robotViewBtn.addEventListener("click", () => applyCameraView("robot"));
}
if (smplViewBtn) {
  smplViewBtn.addEventListener("click", () => applyCameraView("smpl"));
}
if (showRegisteredSceneToggle) {
  showRegisteredSceneToggle.addEventListener("change", (event) => {
    registeredSceneGroup.visible = event.target.checked;
  });
}
// The React panel owns tabs and sidebar interaction. Refresh the motion list
// when the control tab is selected without replacing mounted control nodes.
document.getElementById("controls-tab")?.addEventListener("click", refreshS53Motions);
for (const button of [freeViewBtn, robotViewBtn, smplViewBtn]) {
  if (button) button.disabled = false;
}
updateCameraButtons();

if (recordingPlaybackUiEnabled) {
  updateRecordingPlaybackControls();
  refreshRecordings();
  refreshRecordingPlaybackStatus();
}

function animate() {
  controls.update();
  if (sparkSurface) sparkSurface.visible = registeredSceneGroup.visible && splatSceneObjects.has(registeredSceneObject);
  if (views) views.render(sparkSurface?.visible ? sparkSurface : null);
  else renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

pollState();
refreshScenes(true);
animate();
