using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using TMPro;
using Unity.XR.PXR;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.XR;

// Checks the saved laboratory anchor before loading the main scene.
public sealed class LabAnchorStartup : MonoBehaviour
{
    public const string AnchorUuidKey = "LabAnchor.Uuid";
    public const string MainSceneName = "RobotKuavoInteractor";
    public const string CalibrationSceneName = "AnchorCalibration";
    private const float RestoreTimeoutSeconds = 20f;
    private const int RetryDelayMs = 1000;
    public static bool ProviderReady { get; private set; }

    [SerializeField] private TMP_FontAsset font;
    private readonly List<XRInputSubsystem> subsystems = new List<XRInputSubsystem>();
    private Task<PxrResult> pendingProvider;
    private Task<(PxrResult result, List<ulong> anchorHandleList)> pendingQuery;
    private Camera errorCamera;
    private TextMeshPro errorText;
    private bool waitingForChoice;
    private bool previousRetry;
    private bool previousCalibrate;
    private bool running;
    private bool cleanupAttempted;

    private async void Start()
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        await StartRestoreAsync();
#else
        Debug.LogWarning("[LabAnchorStartup] Spatial anchors require a PICO device.");
        await Task.CompletedTask;
#endif
    }

    private async Task StartRestoreAsync()
    {
        if (running) return;
        running = true;
        waitingForChoice = false;
        if (errorCamera != null) errorCamera.gameObject.SetActive(false);
        try
        {
            await RestoreAsync();
        }
        catch (Exception exception)
        {
            Debug.LogException(exception);
            ShowFailure("空间锚点恢复失败");
        }
        finally { running = false; }
    }

    private async Task RestoreAsync()
    {
        float deadline = Time.realtimeSinceStartup + RestoreTimeoutSeconds;
        while (this != null && Time.realtimeSinceStartup < deadline)
        {
            subsystems.Clear();
            SubsystemManager.GetInstances(subsystems);
            if (subsystems.Exists(subsystem => subsystem.running)) break;
            await Task.Delay(250);
        }
        if (this == null) return;
        if (!subsystems.Exists(subsystem => subsystem.running))
        {
            ShowFailure("头显定位未就绪");
            return;
        }

        if (!ProviderReady)
        {
            var status = PXR_MixedReality.GetSenseDataProviderState(
                PxrSenseDataProviderType.SpatialAnchor, out var state);
            if (status == PxrResult.SUCCESS && state == PxrSenseDataProviderState.Running)
                ProviderReady = true;
            else
            {
                if (pendingProvider == null)
                    pendingProvider = PXR_MixedReality.StartSenseDataProvider(PxrSenseDataProviderType.SpatialAnchor);
                if (!await CompletedBeforeDeadline(pendingProvider, deadline))
                {
                    ShowFailure("空间定位服务未就绪，请检查空间数据权限");
                    return;
                }
                var finishedProvider = pendingProvider;
                pendingProvider = null;
                var result = await finishedProvider;
                if (result != PxrResult.SUCCESS)
                {
                    Debug.LogWarning("[LabAnchorStartup] Provider unavailable: " + result);
                    ShowFailure("空间定位服务未就绪，请检查空间数据权限");
                    return;
                }
                ProviderReady = true;
            }
        }

        string storedId = PlayerPrefs.GetString(AnchorUuidKey, string.Empty);
        if (!string.IsNullOrEmpty(storedId) && !Guid.TryParse(storedId, out _))
        {
            ShowFailure("已保存的锚点编号无效");
            return;
        }

        // Query failure or a temporarily undiscovered saved anchor is never a
        // reason to overwrite the saved identifier or create a new anchor.
        deadline = Time.realtimeSinceStartup + RestoreTimeoutSeconds;
        do
        {
            if (pendingQuery == null) pendingQuery = PXR_MixedReality.QuerySpatialAnchorAsync();
            if (!await CompletedBeforeDeadline(pendingQuery, deadline))
            {
                ShowFailure("空间锚点恢复超时");
                return;
            }
            var finishedQuery = pendingQuery;
            pendingQuery = null;
            var query = await finishedQuery;
            if (query.result != PxrResult.SUCCESS || query.anchorHandleList == null)
            {
                Debug.LogWarning("[LabAnchorStartup] Anchor query failed: " + query.result);
                await Task.Delay(RetryDelayMs);
                continue;
            }
            if (!cleanupAttempted)
            {
                cleanupAttempted = true;
                try { await LabAnchorRetiredCleanup.TryCleanupFromHandlesAsync(query.anchorHandleList); }
                catch (Exception e) { Debug.LogWarning("[LabAnchorStartup] Old anchor cleanup failed: " + e); }
            }
            if (string.IsNullOrEmpty(storedId))
            {
                bool none = query.anchorHandleList.Count == 0;
                ReleaseQueryHandles(query.anchorHandleList);
                if (none) SceneManager.LoadScene(CalibrationSceneName);
                else ShowFailure("发现旧锚点，但缺少当前锚点记录");
                return;
            }

            bool found = false;
            Guid savedUuid = new Guid(storedId);
            foreach (ulong handle in query.anchorHandleList)
            {
                if (PXR_MixedReality.GetAnchorUuid(handle, out var id) == PxrResult.SUCCESS && id == savedUuid &&
                    PXR_MixedReality.LocateAnchor(handle, out _, out _) == PxrResult.SUCCESS)
                {
                    found = true;
                    break;
                }
            }
            ReleaseQueryHandles(query.anchorHandleList);
            if (found)
            {
                SceneManager.LoadScene(MainSceneName);
                return;
            }
            await Task.Delay(RetryDelayMs);
        } while (this != null && Time.realtimeSinceStartup < deadline);
        if (this != null) ShowFailure("暂时无法恢复空间锚点");
    }

    private static async Task<bool> CompletedBeforeDeadline(Task task, float deadline)
    {
        int remainingMs = Mathf.Max(1, Mathf.CeilToInt((deadline - Time.realtimeSinceStartup) * 1000f));
        return await Task.WhenAny(task, Task.Delay(remainingMs)) == task;
    }

    private void ShowFailure(string reason)
    {
        if (this == null) return;
        if (errorCamera == null) CreateFailureDisplay();
        errorCamera.gameObject.SetActive(true);
        errorText.text = reason + "\n请环顾周围环境后按 A 键重试\n" +
            (ProviderReady ? "按 B 键重新标定" : "请先开启空间数据权限");
        waitingForChoice = true;
    }

    private void CreateFailureDisplay()
    {
        var cameraObject = new GameObject("Anchor Recovery Camera");
        errorCamera = cameraObject.AddComponent<Camera>();
        errorCamera.tag = "MainCamera";
        errorCamera.clearFlags = CameraClearFlags.SolidColor;
        errorCamera.backgroundColor = Color.clear;
        errorCamera.nearClipPlane = 0.05f;
        cameraObject.AddComponent<PXR_Manager>();
        cameraObject.AddComponent<EnableVideoSeeThrough>();
        var textObject = new GameObject("Anchor Recovery Instructions");
        textObject.transform.SetParent(cameraObject.transform, false);
        textObject.transform.localPosition = new Vector3(0f, 0.28f, 1.5f);
        textObject.transform.localScale = Vector3.one * 0.08f;
        errorText = textObject.AddComponent<TextMeshPro>();
        if (font != null) errorText.font = font;
        errorText.alignment = TextAlignmentOptions.Center;
        errorText.fontSize = 3.8f;
        errorText.enableWordWrapping = true;
        errorText.rectTransform.sizeDelta = new Vector2(18f, 8f);
        errorText.color = Color.white;
    }

    private void Update()
    {
        if (!waitingForChoice) return;
        var head = InputDevices.GetDeviceAtXRNode(XRNode.Head);
        if (head.isValid && head.TryGetFeatureValue(CommonUsages.isTracked, out bool tracked) && tracked &&
            head.TryGetFeatureValue(CommonUsages.devicePosition, out Vector3 position) &&
            head.TryGetFeatureValue(CommonUsages.deviceRotation, out Quaternion rotation))
            errorCamera.transform.SetPositionAndRotation(position, rotation);
        var right = InputDevices.GetDeviceAtXRNode(XRNode.RightHand);
        bool retry = right.isValid && right.TryGetFeatureValue(CommonUsages.primaryButton, out bool a) && a;
        bool calibrate = right.isValid && right.TryGetFeatureValue(CommonUsages.secondaryButton, out bool b) && b;
        if (retry && !previousRetry) _ = StartRestoreAsync();
        if (calibrate && !previousCalibrate && ProviderReady && !running)
            _ = EnterCalibrationAsync();
        previousRetry = retry;
        previousCalibrate = calibrate;
    }

    private async Task EnterCalibrationAsync()
    {
        // A timed-out SDK query may still be running. Do not start calibration
        // cleanup queries until it has finished and its handles are released.
        if (pendingQuery != null)
        {
            if (!pendingQuery.IsCompleted)
            {
                errorText.text = "正在结束锚点查询，请稍后按 B 键";
                return;
            }
            var finishedQuery = pendingQuery;
            pendingQuery = null;
            try
            {
                var query = await finishedQuery;
                if (query.anchorHandleList != null) ReleaseQueryHandles(query.anchorHandleList);
            }
            catch (Exception e) { Debug.LogWarning("[LabAnchorStartup] Pending query failed: " + e); }
        }
        waitingForChoice = false;
        SceneManager.LoadScene(CalibrationSceneName);
    }

    private static void ReleaseQueryHandles(List<ulong> handles)
    {
        foreach (ulong handle in handles) PXR_MixedReality.DestroyAnchor(handle);
    }
}
