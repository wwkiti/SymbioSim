#!/usr/bin/env python3
"""Offline structural checks for KuavoCon. Only Python's standard library is needed."""

import argparse
import ast
import json
from pathlib import Path
import re
import tarfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "Assets"
S53 = "b685bb44286101b41a71d3f515290935"
FONT = "20abc89ea6ef3704f86aad61c3d52bb6"
IP = "192.168.31.230"
SCENES = ["LabAnchorStartup", "AnchorCalibration", "RobotKuavoInteractor"]
GUID = re.compile(r"^guid: ([0-9a-f]{32})$", re.M)
HEADER = re.compile(r"^--- !u!(\d+) &(-?\d+)(?: stripped)?$", re.M)
SCRIPT = re.compile(r"m_Script: \{fileID: 11500000, guid: ([a-f0-9]{32}), type: 3\}")
EXTERNAL = re.compile(r"\{fileID: (-?\d+), guid: ([a-f0-9]{32}), type: \d+\}")


def check(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    return path.read_text(encoding="utf-8-sig", errors="replace")


def guid(path):
    match = GUID.search(read(Path(str(path) + ".meta")))
    check(match, f"Malformed GUID for {path}")
    return match[1]


def parse(path):
    text = read(path)
    parts = HEADER.split(text)
    blocks = {}
    for kind, key, block in zip(parts[1::3], parts[2::3], parts[3::3]):
        check(key not in blocks, f"Duplicate fileID {key} in {path}")
        blocks[key] = block
        if kind == "114" and "MonoBehaviour:" in block:
            check(SCRIPT.search(block), f"Invalid MonoScript on {key} in {path}")
    missing = set(re.findall(r"\{fileID: (-?\d+)\}", text)) - blocks.keys() - {"0"}
    check(blocks and not missing, f"Invalid local references {missing} in {path}")
    for key, block in blocks.items():
        for component in re.findall(r"component: \{fileID: (-?\d+)\}", block):
            check(f"m_GameObject: {{fileID: {key}}}" in blocks[component], f"Owner mismatch {component}")
    return text, blocks


def references(cache, texts, assets):
    # Validate the packaged URDF importer even on a clean checkout without Library/.
    with tarfile.open(next((ROOT / "UnityPackages").glob("urdf*.tgz"))) as archive:
        for member in archive:
            if not member.name.endswith(".cs.meta"):
                continue
            value = archive.extractfile(member).read().decode().replace("\r", "")
            assets[GUID.search(value)[1]] = Path(member.name[:-5])
    used = {g for text in texts for _, g in EXTERNAL.findall(text) if not g.startswith("0000000000000000")}
    missing = used - assets.keys()
    if cache:
        check(cache.is_dir(), f"Invalid package cache {cache}")
        for meta in cache.rglob("*.meta"):
            with meta.open("rb") as f:
                match = GUID.search(f.read(256).decode(errors="replace").replace("\r", ""))
            if match and match[1] in missing:
                assets[match[1]] = meta.with_suffix("")
                missing.remove(match[1])
        check(not missing, f"Unresolved external GUIDs: {missing}")
    elif missing:
        print(f"Package cache absent. {len(missing)} external GUIDs require --package-cache or Unity.")
    for text in texts:
        for key in SCRIPT.findall(text):
            if key in assets:
                check(assets[key].suffix == ".cs", f"Not a MonoScript: {key}")
    for fid, key in EXTERNAL.findall(texts[-2]):
        asset = assets.get(key)
        if asset and asset.suffix == ".prefab" and fid != "100100000":
            check(re.search(r"^--- !u!\d+ &" + fid + r"$", read(asset), re.M), f"{asset} lacks {fid}")


def check_pointers(blocks, startup, calibration, panel):
    """Follow serialized references even on Linux without Unity's package cache."""
    def ref(block, field):
        match = re.search(r"^  " + field + r": \{fileID: (-?\d+)\}$", block, re.M)
        check(match and match[1] in blocks, f"Missing pointer reference {field}")
        return match[1]

    def component(go, script):
        found = [blocks[key] for key in re.findall(r"component: \{fileID: (-?\d+)\}", blocks[go])
                 if script in blocks[key]]
        check(len(found) == 1 and "m_Enabled: 1" in found[0], f"Missing/disabled {script} on {go}")
        return found[0]

    def obj(name):
        found = [key for key, block in blocks.items() if f"  m_Name: {name}\n" in block]
        check(len(found) == 1 and "m_IsActive: 1" in blocks[found[0]], f"Missing/inactive {name}")
        return found[0]

    def gradient(block, name):
        section = block.split(name + ":", 1)[-1].split("ctime0:", 1)[0]
        keys = re.findall(r"key[01]: \{r: ([\d.]+), g: ([\d.]+), b: ([\d.]+), a: ([\d.]+)\}", section)
        return tuple(bytes(round(float(c) * 255) for c in rgba).hex() for rgba in keys)

    material = ASSETS / "Materials/KuavoRay.mat"
    shader = ASSETS / "Shader/KuavoRay.shader"
    check(guid(shader) in read(material) and "UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO" in read(shader),
          "Missing stereo pointer shader")
    check(guid(ASSETS / "Scripts/LabAnchorStartup.cs") in startup and
          guid(ASSETS / "Scripts/LabAnchorCalibration.cs") in calibration and guid(material) in calibration,
          "Anchor scene drivers or calibration material")
    action_path = ASSETS / "Samples/XR Interaction Toolkit/2.6.4/Starter Assets/XRI Default Input Actions.inputactions"
    maps = {item["name"]: item["bindings"] for item in json.loads(read(action_path))["maps"]}
    rig = obj("XR Origin (XR Rig)")
    check(guid(action_path) in component(rig, "017c5e3933235514c9520e1dace2a4b2"), "XR action manager")
    check("bodyTracking: 1" in component(rig, "fd9f82377aeb9704193bd866d119aaa5"), "PXR Manager")
    check("m_EnableXRInput: 1" in component(obj("EventSystem"), "ab68ce6587aab0146b8dabefbd806791"),
          "XR UI module")
    component(panel, "7951c64acb0fa62458bf30a60089fe2d")  # TrackedDeviceGraphicRaycaster
    canvas = component(panel, "Canvas:\n")
    check("m_RenderMode: 2" in canvas and ref(canvas, "m_Camera") in blocks, "World-space event camera")
    transforms = {ref(block, "m_GameObject"): key for key, block in blocks.items()
                  if block.lstrip().startswith("Transform:\n") and "m_GameObject: " in block}
    placement = component(panel, guid(ASSETS / "Scripts/FixedSideControlsHeightFollower.cs"))
    check(ref(placement, "head") == transforms[ref(blocks[ref(canvas, "m_Camera")], "m_GameObject")],
          "Panel must use the XR camera as its head reference")
    models = ["d792b21ba2f3e6e4ba026384d6d6536f", "94f7925a0585b274fbc5fe6b8f9b1f4e"]
    for index, side in enumerate(("Left", "Right")):
        hand = obj("Hand" + side)
        source = component(hand, guid(ASSETS / "Scripts/PicoOpenXRHandInput.cs"))
        controller = obj(side + " Controller")
        control = component(controller, "caff514de9b15ad48ab85dcff5508221")
        check(f"handType: {index}" in source and blocks[ref(source, "controller")] == control and
              ref(source, "handVisual") == obj(side + " Hand Interaction Visual") and
              models[index] in control and models[index] in calibration, f"{side} XR model or input wiring")
        component(hand, "b5b9cf54c47f40ee9c3eb30ea8eb89b9")  # XRHandTrackingEvents
        hand_ray = blocks[ref(source, "handRay")]
        hand_go = ref(hand_ray, "m_GameObject")
        component(hand_go, guid(ASSETS / "Scripts/PicoHandRayInteractor.cs"))
        hand_transform = transforms[hand]
        check(ref(blocks[ref(hand_ray, "m_RayOriginTransform")], "m_Father") ==
              ref(blocks[transforms[hand_go]], "m_Father") == hand_transform and
              "m_EnableInputTracking: 0" in component(hand_go, "caff514de9b15ad48ab85dcff5508221"),
              f"{side} aim pose must have one writer in the same tracking space")
        rays = [component(go, "6803edce0201f574f923fd9d10e5b30a") for go, transform in transforms.items()
                if "m_Name: Ray Interactor\n" in blocks[go] and
                ref(blocks[transform], "m_Father") == transforms[controller]]
        check(len(rays) == 1 and "m_IsActive: 1" in blocks[ref(rays[0], "m_GameObject")],
              f"{side} controller ray inactive")
        for ray in [hand_ray, *rays]:
            go = ref(ray, "m_GameObject")
            visual = component(go, "e988983f96fe1dd48800bcdfc82f23e9")
            line = component(go, "LineRenderer:\n")
            check("m_EnableUIInteraction: 1" in ray and "m_AutoAdjustLineLength: 0" in visual and
                  guid(material) in line, f"{side} ray visual or UI")
            idle = ("dbeafeff", "3b6ea5ff")
            selected = ("274e78ff", "6b9bd2ff")
            check("m_ApplyActiveColorSpace: 1" in line and "m_SetLineColorGradient: 1" in visual and
                  gradient(line, "colorGradient") == gradient(visual, "m_InvalidColorGradient") == idle and
                  gradient(visual, "m_ValidColorGradient") == (selected[::-1] if ray == hand_ray else selected) and
                  gradient(visual, "m_BlockedColorGradient") == selected, f"{side} Glacier ray on {go}")
        for suffix, action, path in [("", "Position", "devicePosition"), ("", "Rotation", "deviceRotation"),
                                     (" Interaction", "UI Press", "triggerPressed"),
                                     (" Interaction", "UI Press", "trigger")]:
            check(any(b["action"] == action and b["path"] == f"<XRController>{{{side}Hand}}/{path}"
                      for b in maps[f"XRI {side}Hand{suffix}"]), f"{side} {action} binding {path}")
    print("XR OK: two controller models, two native hand inputs, four stereo UI rays")


def check_scene(cache, assets):
    build = read(ROOT / "ProjectSettings/EditorBuildSettings.asset")
    enabled = re.findall(r"- enabled: 1\s+path: (.+)\s+guid: (\w+)", build)
    check([x[0] for x in enabled] == [f"Assets/Scenes/{name}.unity" for name in SCENES], "Build order")
    texts = []
    for path, key in enabled:
        check(guid(ROOT / path) == key, f"Build GUID mismatch: {path}")
        scene, blocks = parse(ROOT / path)
        texts.append(scene)
    prefab, links = parse(assets[S53])
    references(cache, texts + [prefab], assets)
    check(scene.count("m_SourcePrefab: {fileID: 100100000, guid: " + S53) == 1, "S53 instance count")
    font = read(assets[FONT])
    check("m_Name: NotoSansSC" in font and re.search(r"^--- !u!114 &11400000$", font, re.M), "Missing NotoSansSC")
    glyphs = {chr(int(value)) for value in re.findall(r"m_Unicode: (\d+)", font)}
    labels = "".join(read(ASSETS / f"Scripts/{name}.cs") for name in ("KuavoInteractionPanel", "EmbodiedARClient"))
    missing = set(re.findall(r"[\u4e00-\u9fff]", labels)) - glyphs
    check(not missing, f"Missing NotoSansSC glyphs: {missing}")
    components = {}
    for key, block in blocks.items():
        match = SCRIPT.search(block)
        if match and match[1] in assets:
            components.setdefault(assets[match[1]].stem, []).append(key)

    def one(name):
        ids = components.get(name, [])
        check(len(ids) == 1, f"{name}: expected one component, got {ids}")
        key = ids[0]
        check("m_Enabled: 1" in blocks[key], f"{name} disabled")
        return key

    def owner(key):
        return re.search(r"m_GameObject: \{fileID: (-?\d+)\}", blocks[key])[1]

    names = dict(robot="RobotController", body="BodyTrackingUdpStreamer", driver="S53PoseDriver",
                 player="S53JsonMotionPlayer", web="EmbodiedARClient", settings="KuavoNetworkSettings",
                 panel="KuavoInteractionPanel", placement="FixedSideControlsHeightFollower")
    ids = {field: one(name) for field, name in names.items()}
    check_pointers(blocks, texts[0], texts[1], owner(ids["panel"]))
    one("StartupTrackingRecenter")
    for name, fields in dict(robot="web", settings="robot body web", web="driver",
                             panel="settings web player robot body driver").items():
        for field in fields.split():
            check(f"  {field}: {{fileID: {ids[field]}}}" in blocks[ids[name]], f"Broken {name}.{field}")
    for name, obj in dict(placement="Fixed Side Controls Canvas", panel="Fixed Side Controls Canvas", body="PicoBodyStream",
                          settings="PicoBodyStream", web="PicoBodyStream").items():
        go = blocks[owner(ids[name])]
        check(f"m_Name: {obj}\n" in go and "m_IsActive: 1" in go and
              f"component: {{fileID: {ids[name]}}}" in go, f"Invalid {name} mounting")
    check(f"font: {{fileID: 11400000, guid: {FONT}, type: 2}}" in blocks[ids["panel"]], "Panel font")
    check("9eb4e384246a498f9a3abd866dce7057" not in scene and
          not any((ASSETS / "Scripts").glob("KuavoStatusHud.cs*")) and
          all("m_IsActive: 0" in block for block in blocks.values() if "m_Name: Canvas (2)\n" in block),
          "Standalone HUD still present")
    rect = next(block for block in blocks.values() if "RectTransform:\n" in block and
                f"m_GameObject: {{fileID: {owner(ids['panel'])}}}" in block)
    for field in ("m_Father: {fileID: 0}", "m_LocalRotation: {x: 0, y: 0, z: 0, w: 1}",
                  "m_LocalPosition: {x: 0, y: -0.06, z: 1.25}", "m_AnchoredPosition: {x: 0, y: -0.06}",
                  "m_LocalScale: {x: 0.00142, y: 0.00142, z: 0.00142}", "m_SizeDelta: {x: 480, y: 452}"):
        check(field in rect, f"Panel is not centered at its expected size: {field}")
    print("UI OK: centered 0.682 x 0.642 m panel, NotoSansSC glyphs, no standalone HUD")

    root = owner(ids["robot"])
    check(S53 in blocks[root], "Wrong S53 prefab root")
    instance = re.search(r"m_PrefabInstance: \{fileID: (\d+)\}", blocks[root])[1]
    root_id = EXTERNAL.search(blocks[root])[1]
    for name in ("robot", "driver", "player"):
        key = ids[name]
        binding = (r"targetCorrespondingSourceObject: \{fileID: " + root_id + ", guid: " + S53 +
                   r", type: 3\}\s+insertIndex: -1\s+addedObject: \{fileID: " + key + r"\}")
        check(owner(key) == root and re.search(binding, blocks[instance]), f"Invalid prefab override {name}")

    for name, fields in dict(robot=[f"host: {IP}", "port: 10086", "autoReconnect: 1"],
                             body=[f"targetIp: {IP}", "targetPort: 10086", "jointSet: 2", "sendJson: 0"],
                             settings=[f"serverIp: {IP}", "robotTcpPort: 10086", "bodyUdpPort: 10086",
                                       "webPort: 8081"]).items():
        for field in fields:
            check(f"  {field}\n" in blocks[ids[name]], f"Invalid {name}.{field}")
    moving = [re.search(r"m_Name: (\w+)", links[re.search(r"m_GameObject: \{fileID: (\d+)\}", b)[1]])[1]
              for b in links.values() if "m_ArticulationJointType: 2" in b]
    joints = re.findall(r'"(\w+)_joint"', read(ASSETS / "Scripts/S53PoseDriver.cs"))
    check(len(joints) == len(set(joints)) == 27 and sorted(moving) == sorted(n + "_link" for n in joints),
          "S53 movable link names")
    meshes = [block for block in links.values() if block.lstrip().startswith("MeshRenderer:\n")]
    check(len(meshes) == 37 and all("m_Enabled: 1" in block and "m_IsActive: 1" in
          links[re.search(r"m_GameObject: \{fileID: (\d+)\}", block)[1]] for block in meshes),
          "Disabled S53 meshes")
    materials = {key for block in meshes for fid, key in EXTERNAL.findall(block) if fid == "2100000"}
    check(len(materials) == 3 and all("m_Shader: {fileID: 46," in read(assets[key]) for key in materials),
          "Unexpected S53 material bindings")
    print(f"Scenes OK: {len(enabled)} scenes, {len(blocks)} main objects, {len(moving)} driven S53 links")


def check_code():
    scripts = list(ASSETS.rglob("*.cs"))
    for path in scripts:
        guid(path)
    paths = list(ASSETS.glob("Scripts/*.cs")) + list(ASSETS.glob("PicoBodyStream/*.cs")) + list(ASSETS.glob("Editor/*.cs"))
    sources = {path.stem: read(path) for path in paths}
    for path in paths:
        code = sources[path.stem]
        cleaned = re.sub(r'//[^\n]*|/\*.*?\*/|@"(?:""|[^"])*"|"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'', "", code, flags=re.S)
        stack = []
        for token in re.findall(r"[(){}\[\]]", cleaned):
            if token in "([{":
                stack.append(token)
            else:
                check(stack and stack.pop() == {")": "(", "]": "[", "}": "{"}[token], f"Unbalanced {path}")
        check(not stack, f"Unbalanced {path}")
        if path.parent.name == "PicoBodyStream":
            check("namespace PicoBodyStream" in code and not re.search(
                r"\b(KuavoNetworkSettings|RobotController|LabAnchorAlignment|S53PoseDriver|EmbodiedARClient)\b", cleaned),
                f"Assembly-CSharp dependency in {path}")
        elif path.stem != "S53PoseDriver":
            check(not re.search(r"\.TeleportRoot\(|\.(?:jointPosition|jointVelocity|xDrive)\s*=", cleaned),
                  f"Extra pose writer {path}")
    definitions = {guid(p): json.loads(read(p)) for p in ASSETS.rglob("*.asmdef")}
    graph = {d["name"]: [definitions.get(r[5:], {}).get("name", r) if r.startswith("GUID:") else r
                         for r in d.get("references", [])] for d in definitions.values()}
    check(graph["PicoBodyStream"] == ["Unity.XR.PICO"], "Unexpected PicoBodyStream dependencies")

    def visit(name, chain):
        check(name not in chain, f"Dependency cycle {chain} -> {name}")
        for dependency in graph.get(name, []):
            visit(dependency, chain + [name])

    for name in graph:
        visit(name, [])
    for name, methods in {
        "KuavoBuild": ["public static void CompileAndroidScripts()", "public static void BuildAndroidApk()",
                       "PlayerBuildInterface.CompilePlayerScripts(", "BuildPipeline.BuildPlayer(", "BuildResult.Succeeded"],
        "KuavoNetworkSettings": ["public void Load()", "public bool Apply(", "public void ResetToDefaults()",
                                 "event Action ConfigurationChanged"],
        "BodyTrackingUdpStreamer": ["public void ConfigureEndpoint(", "bool TryStartTracking()", "void StopTracking()",
                                    "bool TrySendFrame(", "void OnApplicationPause(bool ", "TrackingSpaceEpoch.Allocate()"],
        "RobotController": ["public void StopConnection()", "public void RestartConnection()", "64 * 1024",
                            "public void ConfigureEndpoint(", "driver.SubmitNetwork(",
                            "driver.ModelReady && driver.AlignmentReady ? connection.Latest"],
        "S53PoseDriver": ["now - lostSince > 2.5f", "LabAlignmentState.Recalibrating",
                          "renderer.forceRenderingOff = hide", "received < acceptAfter",
                          "if (lostSince >= 0) acceptAfter", "if (wasReady) lostSince"],
        "EmbodiedARClient": ['body["vr_enabled"] = true', "!switching && !vrDisabled",
                             'TimeoutSeconds => operation == "status" ? 2 : 4', "request.timeout = TimeoutSeconds",
                             "Time.unscaledTime - started < TimeoutSeconds", "StatusError = message",
                             "request.responseCode == 404", "PC 端服务版本较旧，请重启 Web 服务"],
        "FixedSideControlsHeightFollower": ["if (expanded || head == null) return", "Vector3.ProjectOnPlane(",
                                            "1.25f : 1.2f", "-.06f : -.24f", "<= 45f", ".8f * .8f", "Mathf.SmoothStep("],
        "KuavoInteractionPanel": ['"居中"', "placement.Recenter", "placement.SetExpanded(", "height = 46",
                                  "web.StatusError", "web.StateChanged += RequestRefresh", "label.color = Ink",
                                  "connections.text", "人体 UDP", "锚点", "activity.text", "VR 发送", "Image.Type.Sliced"],
        "S53JsonMotionPlayer": ["public void StopPlayback()", "public void ReturnToLive()", "driver.SubmitLocal("],
        "LabAnchorAlignment": ["event Action<LabAlignmentState> StateChanged", "queryGeneration"],
    }.items():
        for method in methods:
            check(method in sources[name], f"{name} lacks {method}")
    for name in ("KuavoNetworkSettings", "RobotController", "BodyTrackingUdpStreamer"):
        check(f'"{IP}"' in sources[name], f"Default IP mismatch in {name}")
    for field in ("frame_index", "root_position_unity", "root_rotation_unity_xyzw", "joint_angles_rad"):
        check(f'data["{field}"]' in sources["RobotController"], f"Missing TCP field {field}")
    check("ReadTimeout" not in sources["RobotController"], "TCP read timeout")
    driver = sources["S53PoseDriver"]
    check("Hide();" not in driver and "revealAt" not in driver and
          "RefreshVisibility();" in driver.split("private void Write(", 1)[1], "S53 visibility during startup/write")
    action_block = sources["EmbodiedARClient"].split("DefaultActions =", 1)[1].split("};", 1)[0]
    actions = re.findall(r'"([^"]+)"', action_block)
    check(len(set(actions)) == len(actions) == 14, "Expected 14 actions")
    backend = ROOT.parent / "EmbodiedAR/visualization/inference/initial_pose.py"
    if backend.exists():
        distance = next(node.value for node in ast.parse(read(backend)).body
                        if isinstance(node, ast.Assign) and getattr(node.targets[0], "id", "") == "ACTION_DISTANCES")
        check(set(ast.literal_eval(distance)) == set(actions), "Backend action mismatch")
    print(f"Code OK: {len(scripts)} script metas, {len(paths)} checked sources, {len(graph)} asmdefs, 14 actions")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package-cache", type=Path, help="Resolve all package GUIDs using a Unity PackageCache")
    options = parser.parse_args()
    cache = ROOT / "Library/PackageCache"
    assets = {}
    for path in ASSETS.rglob("*.meta"):
        key = guid(path.with_suffix(""))
        check(key not in assets, f"Duplicate GUID {key} in {path}")
        assets[key] = path.with_suffix("")
        check(assets[key].exists(), f"Orphan metadata {path}")
    check_code()
    check_scene(options.package_cache or (cache if cache.is_dir() else None), assets)
    loader = guid(ASSETS / "XR/Loaders/PXR_Loader.asset")
    settings = read(ASSETS / "XR/XRGeneralSettingsPerBuildTarget.asset")
    providers = settings.split("m_Name: Android Providers", 1)[1].split("---", 1)[0]
    check([key for _, key in EXTERNAL.findall(providers)] == [loader], "Android must use PXR_Loader")
    pxr = read(ASSETS / "Resources/PXR_ProjectSetting.asset")
    for feature in ("bodyTracking", "spatialAnchor", "handTracking", "adaptiveHand", "videoSeeThrough"):
        check(f"  {feature}: 1\n" in pxr, f"PICO {feature} disabled")
    check("  handTrackingSupportType: 0\n" in pxr, "PICO must support ControllersAndHands")
    check("insecureHttpOption: 2" in read(ROOT / "ProjectSettings/ProjectSettings.asset"), "HTTP policy")
    manifest = ET.parse(ASSETS / "Plugins/Android/AndroidManifest.xml")
    android = "{http://schemas.android.com/apk/res/android}"
    check(manifest.find("application").get(android + "usesCleartextTraffic") == "true", "HTTP manifest")
    permissions = {item.get(android + "name") for item in manifest.findall("uses-permission")}
    check({"android.permission.INTERNET", "com.picovr.permission.SPATIAL_DATA"} <= permissions, "Permissions")
    print("KUAVO_STATIC_OK")


if __name__ == "__main__":
    main()
