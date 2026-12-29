using System;
using System.IO;
using System.Linq;
using PicoBodyStream;
using Unity.XR.PXR;
using UnityEditor;
using UnityEditor.Build.Player;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.XR.Interaction.Toolkit;
using UnityEngine.XR.Interaction.Toolkit.Inputs;
using UnityEngine.XR.Interaction.Toolkit.UI;

public static class KuavoBuild
{
    private static readonly string[] Scenes =
    {
        "Assets/Scenes/LabAnchorStartup.unity",
        "Assets/Scenes/AnchorCalibration.unity",
        "Assets/Scenes/RobotKuavoInteractor.unity"
    };

    private static void Validate()
    {
        if (Application.unityVersion != "2022.3.62f3")
            throw new InvalidOperationException("Use Unity 2022.3.62f3. Found " + Application.unityVersion);
        if (EditorUserBuildSettings.activeBuildTarget != BuildTarget.Android ||
            !BuildPipeline.IsBuildTargetSupported(BuildTargetGroup.Android, BuildTarget.Android))
            throw new InvalidOperationException("Install Android Build Support and pass -buildTarget Android.");
        if (PlayerSettings.insecureHttpOption != InsecureHttpOption.AlwaysAllowed)
            throw new InvalidOperationException("The lab HTTP controls require AlwaysAllowed.");
        var enabled = EditorBuildSettings.scenes.Where(scene => scene.enabled).Select(scene => scene.path);
        if (!enabled.SequenceEqual(Scenes) || !Scenes.All(File.Exists))
            throw new InvalidOperationException("Expected enabled scenes in order: " + string.Join(", ", Scenes));

        // PICO 3.4.0 can recreate this asset with defaults before a fresh project finishes importing.
        var pxr = AssetDatabase.LoadAssetAtPath<PXR_ProjectSetting>("Assets/Resources/PXR_ProjectSetting.asset");
        if (pxr == null) throw new InvalidOperationException("Missing PICO project settings.");
        if (!pxr.spatialAnchor || !pxr.bodyTracking || !pxr.handTracking || !pxr.adaptiveHand ||
            !pxr.videoSeeThrough || pxr.handTrackingSupportType != HandTrackingSupport.ControllersAndHands)
        {
            pxr.spatialAnchor = true;
            pxr.bodyTracking = true;
            pxr.handTracking = true;
            pxr.adaptiveHand = true;
            pxr.videoSeeThrough = true;
            pxr.handTrackingSupportType = HandTrackingSupport.ControllersAndHands;
            EditorUtility.SetDirty(pxr);
            AssetDatabase.SaveAssetIfDirty(pxr);
            Debug.Log("Restored PICO anchor, body, controllers, hands and passthrough settings.");
        }
        if (PXR_ProjectSetting.GetProjectConfig() != pxr)
            throw new InvalidOperationException("PICO SDK resolved a different project settings asset.");
        Debug.Log($"KUAVO_PXR_OK {pxr.handTrackingSupportType}, body={pxr.bodyTracking}, " +
                  $"anchor={pxr.spatialAnchor}, hands={pxr.handTracking}, adaptive={pxr.adaptiveHand}, VST={pxr.videoSeeThrough}");

        foreach (string path in Scenes)
        {
            Scene scene = SceneManager.GetSceneByPath(path);
            bool opened = !scene.isLoaded;
            if (opened) scene = EditorSceneManager.OpenScene(path, OpenSceneMode.Additive);
            try
            {
                GameObject[] roots = scene.GetRootGameObjects();
                foreach (Transform child in roots.SelectMany(root => root.GetComponentsInChildren<Transform>(true)))
                    if (GameObjectUtility.GetMonoBehavioursWithMissingScriptCount(child.gameObject) != 0)
                        throw new InvalidOperationException("Missing Script in " + path + " on " + child.name);
                if (path == Scenes[0]) Single<LabAnchorStartup>(roots);
                if (path == Scenes[1])
                {
                    var calibration = new SerializedObject(Single<LabAnchorCalibration>(roots));
                    foreach (var field in new[] { "pointerMaterial", "leftControllerPrefab", "rightControllerPrefab" })
                        if (calibration.FindProperty(field).objectReferenceValue == null)
                            throw new InvalidOperationException("Calibration missing " + field);
                }
                if (path == Scenes[2]) ValidateMain(roots);
                Debug.Log("KUAVO_SCENE_OK " + path);
            }
            finally
            {
                if (opened) EditorSceneManager.CloseScene(scene, true);
            }
        }
    }

    private static T Single<T>(GameObject[] roots) where T : MonoBehaviour
    {
        var components = roots.SelectMany(root => root.GetComponentsInChildren<T>(true)).ToArray();
        if (components.Length != 1 || !components[0].enabled || !components[0].gameObject.activeInHierarchy)
            throw new InvalidOperationException("Expected a single active " + typeof(T).Name);
        return components[0];
    }

    private static void ValidatePointers(GameObject[] roots, KuavoInteractionPanel panel)
    {
        var canvas = panel.GetComponent<Canvas>();
        var raycaster = panel.GetComponent<TrackedDeviceGraphicRaycaster>();
        if (canvas == null || canvas.renderMode != RenderMode.WorldSpace || canvas.worldCamera == null ||
            raycaster == null || !raycaster.enabled || !Single<XRUIInputModule>(roots).enableXRInput)
            throw new InvalidOperationException("Missing world-space XR UI input.");

        var rig = Single<InputActionManager>(roots);
        var material = AssetDatabase.LoadAssetAtPath<Material>("Assets/Materials/KuavoRay.mat");
        if (material == null || material.shader == null || material.shader.name != "Kuavo/XR Ray" ||
            ShaderUtil.ShaderHasError(material.shader))
            throw new InvalidOperationException("Missing or invalid Kuavo ray shader.");

        var hands = rig.GetComponentsInChildren<PicoOpenXRHandInput>(true);
        if (hands.Length != 2) throw new InvalidOperationException("Expected two hand input sources.");
        foreach (var hand in hands)
        {
            var fields = new SerializedObject(hand);
            string side = fields.FindProperty("handType").intValue == 0 ? "Left" : "Right";
            var controller = fields.FindProperty("controller").objectReferenceValue as ActionBasedController;
            var handRay = fields.FindProperty("handRay").objectReferenceValue as PicoHandRayInteractor;
            if (!hand.isActiveAndEnabled || hand.name != "Hand" + side || controller == null ||
                !controller.isActiveAndEnabled || controller.name != side + " Controller" ||
                controller.modelPrefab == null || controller.modelPrefab.GetComponent<PXR_ControllerLoader>() == null ||
                controller.positionAction.action == null || controller.rotationAction.action == null ||
                controller.uiPressAction.action == null ||
                !rig.actionAssets.Contains(controller.uiPressAction.action.actionMap.asset) ||
                !controller.uiPressAction.action.bindings.Any(binding => binding.path == $"<XRController>{{{side}Hand}}/triggerPressed") ||
                fields.FindProperty("handVisual").objectReferenceValue == null || handRay == null ||
                handRay.transform.parent != hand.transform || handRay.rayOriginTransform == null ||
                handRay.GetComponent<ActionBasedController>().enableInputTracking)
                throw new InvalidOperationException(side + " controller or hand input is incomplete.");

            var controllerRay = controller.GetComponentInChildren<XRRayInteractor>();
            foreach (var ray in new XRRayInteractor[] { controllerRay, handRay })
            {
                if (ray == null || !ray.enabled || !ray.enableUIInteraction ||
                    (ray.raycastMask.value & (1 << panel.gameObject.layer)) == 0 ||
                    !ray.TryGetComponent(out XRInteractorLineVisual visual) || !visual.enabled ||
                    visual.autoAdjustLineLength || visual.lineWidth <= 0f ||
                    !ray.TryGetComponent(out LineRenderer line) || line.sharedMaterial != material ||
                    (canvas.worldCamera.cullingMask & (1 << ray.gameObject.layer)) == 0)
                    throw new InvalidOperationException(side + " XR UI ray or line renderer is incomplete.");
            }
            Debug.Log($"KUAVO_POINTER_OK {side} {controller.modelPrefab.name} {material.shader.name}");
        }
    }

    private static void ValidatePanel(GameObject[] roots, KuavoInteractionPanel panel)
    {
        var follower = Single<FixedSideControlsHeightFollower>(roots);
        var rect = (RectTransform)panel.transform;
        var camera = panel.GetComponent<Canvas>().worldCamera;
        var head = new SerializedObject(follower).FindProperty("head").objectReferenceValue;
        var font = new SerializedObject(panel).FindProperty("font").objectReferenceValue as TMPro.TMP_FontAsset;
        if (follower.gameObject != panel.gameObject || head != camera.transform || rect.parent != null ||
            rect.name != "Fixed Side Controls Canvas" || rect.position != new Vector3(0, -.06f, 1.25f) ||
            rect.rotation != Quaternion.identity || rect.sizeDelta != new Vector2(480, 452) ||
            rect.localScale != Vector3.one * .00142f || (camera.cullingMask & (1 << panel.gameObject.layer)) == 0 ||
            font == null || !font.name.StartsWith("NotoSansSC") || font.atlasTexture == null ||
            !"实时交互居中收起锚点".All(c => font.HasCharacter(c)) ||
            roots.Any(root => root.name == "Canvas (2)" && root.activeSelf))
            throw new InvalidOperationException("Expected one centered SDF panel with no standalone HUD.");
        Debug.Log($"KUAVO_PANEL_OK {rect.name} {font.name} 480x452 world space, head={head.name}");
    }

    private static void ValidateRenderers(RobotController robot, Camera camera)
    {
        var meshes = robot.GetComponentsInChildren<MeshRenderer>(true);
        if (meshes.Length != 37 || meshes.Any(r => !r.gameObject.activeInHierarchy || !r.enabled ||
            r.forceRenderingOff || (camera.cullingMask & (1 << r.gameObject.layer)) == 0 ||
            !r.TryGetComponent(out MeshFilter filter) || filter.sharedMesh == null || r.sharedMaterials.Length == 0))
            throw new InvalidOperationException("S53 must be visible before its first TCP frame.");
        var materials = meshes.SelectMany(r => r.sharedMaterials).Distinct().ToArray();
        if (materials.Any(m => m == null || m.shader == null || m.shader.name != "Standard" ||
            ShaderUtil.ShaderHasError(m.shader) || m.color.a <= 0))
            throw new InvalidOperationException("Invalid S53 material or shader.");
        Debug.Log($"KUAVO_S53_OK {meshes.Length} visible meshes, {materials.Length} Standard materials");
    }

    private static void ValidateMain(GameObject[] roots)
    {
        var robot = Single<RobotController>(roots);
        var driver = Single<S53PoseDriver>(roots);
        var player = Single<S53JsonMotionPlayer>(roots);
        var body = Single<BodyTrackingUdpStreamer>(roots);
        var network = Single<KuavoNetworkSettings>(roots);
        var web = Single<EmbodiedARClient>(roots);
        var panel = Single<KuavoInteractionPanel>(roots);
        ValidatePointers(roots, panel);
        ValidatePanel(roots, panel);
        ValidateRenderers(robot, panel.GetComponent<Canvas>().worldCamera);
        const string prefab = "b685bb44286101b41a71d3f515290935";
        string source = PrefabUtility.GetPrefabAssetPathOfNearestInstanceRoot(robot.gameObject);
        int instances = roots.SelectMany(r => r.GetComponentsInChildren<Transform>(true))
            .Count(t => PrefabUtility.IsAnyPrefabInstanceRoot(t.gameObject) &&
                        PrefabUtility.GetPrefabAssetPathOfNearestInstanceRoot(t.gameObject) == source);
        if (instances != 1 || AssetDatabase.AssetPathToGUID(source) != prefab || player.gameObject != robot.gameObject ||
            driver.gameObject != robot.gameObject || body.sendJson ||
            robot.host != network.ServerIp || body.targetIp != network.ServerIp ||
            robot.port != network.RobotTcpPort || body.targetPort != network.BodyUdpPort ||
            !KuavoNetworkSettings.ValidIp(network.ServerIp) || !KuavoNetworkSettings.ValidPort(network.WebPort) ||
            !KuavoNetworkSettings.ValidPort(robot.port) || !KuavoNetworkSettings.ValidPort(body.targetPort))
            throw new InvalidOperationException("Invalid S53, PBS3 or network configuration.");

        foreach (var owner in new MonoBehaviour[] { network, robot, web, panel })
        {
            var serialized = new SerializedObject(owner);
            var field = serialized.GetIterator();
            if (!field.NextVisible(true)) continue;
            do
            {
                if (field.propertyType != SerializedPropertyType.ObjectReference || field.name == "localMotion") continue;
                if (field.objectReferenceValue == null)
                    throw new InvalidOperationException(owner.GetType().Name + " missing " + field.name);
            } while (field.NextVisible(false));
        }
    }

    public static void CompileAndroidScripts()
    {
        Validate();
        string output = "Temp/KuavoCompile-" + Guid.NewGuid().ToString("N");
        Directory.CreateDirectory(output);
        var result = PlayerBuildInterface.CompilePlayerScripts(new ScriptCompilationSettings
        {
            target = BuildTarget.Android,
            group = BuildTargetGroup.Android
        }, output);
        if (result.assemblies.Count == 0 || !File.Exists(Path.Combine(output, "Assembly-CSharp.dll")) ||
            !File.Exists(Path.Combine(output, "PicoBodyStream.dll")))
            throw new InvalidOperationException("Android player script compilation failed.");
        Debug.Log("KUAVO_COMPILE_OK");
    }

    public static void BuildAndroidApk()
    {
        Validate();
        string[] args = Environment.GetCommandLineArgs();
        int index = Array.IndexOf(args, "-apkPath");
        string path = index < 0 ? "Builds/KuavoCon.apk" : args.ElementAtOrDefault(index + 1);
        if (string.IsNullOrWhiteSpace(path) || !path.EndsWith(".apk", StringComparison.OrdinalIgnoreCase))
            throw new ArgumentException("-apkPath requires an APK file name.");
        path = Path.GetFullPath(path);
        Directory.CreateDirectory(Path.GetDirectoryName(path));
        EditorUserBuildSettings.buildAppBundle = false;
        EditorUserBuildSettings.exportAsGoogleAndroidProject = false;
        BuildReport report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
        {
            scenes = Scenes,
            locationPathName = path,
            target = BuildTarget.Android,
            options = BuildOptions.None
        });
        if (report != null)
            Debug.Log($"Build completed with a result of '{report.summary.result}' " +
                      $"({report.summary.totalErrors} errors, {report.summary.totalWarnings} warnings).");
        if (report == null || report.summary.result != BuildResult.Succeeded || !File.Exists(path))
            throw new InvalidOperationException("Android APK build failed. See the Unity build log.");
        Debug.Log("KUAVO_APK_OK " + path);
    }
}
