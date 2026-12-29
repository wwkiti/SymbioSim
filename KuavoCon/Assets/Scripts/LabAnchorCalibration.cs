using System;
using System.Collections.Generic;
using TMPro;
using Unity.XR.PXR;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.SceneManagement;
using UnityEngine.XR;
using InputDevice = UnityEngine.XR.InputDevice;
using CommonUsages = UnityEngine.XR.CommonUsages;

/// <summary>Places the laboratory origin and forward direction using two floor points.</summary>
public sealed class LabAnchorCalibration : MonoBehaviour
{
    [SerializeField] private TMP_FontAsset font;
    [SerializeField] private Material pointerMaterial;
    [SerializeField] private Transform leftControllerPrefab;
    [SerializeField] private Transform rightControllerPrefab;
    private Transform leftModel, rightModel;
    private const float MinimumPointDistance = 0.25f;
    private const float MinimumDownwardRay = 0.1f;
    private const float MaximumRayDistance = 10f;
    private readonly List<XRInputSubsystem> subsystems = new List<XRInputSubsystem>();
    private readonly List<XRInputSubsystem> observedSubsystems = new List<XRInputSubsystem>();
    private Camera headsetCamera;
    private TextMeshPro prompt;
    private LineRenderer rayLine;
    private LineRenderer directionLine;
    private GameObject aimMarker;
    private GameObject originMarker;
    private Material rayMaterial;
    private Material aimMaterial;
    private Material originMaterial;
    private Vector3 origin;
    private bool hasOrigin;
    private bool busy;
    private bool previousButton;
    private bool previousResetButton;
    private bool previousCancelButton;
    private bool waitingForRelease = true;
    private bool canCancel;
    private int trackingEpoch;
    private string message = "将射线对准地面原点标记\n按右手柄 A 键确认";

    private void Start()
    {
        canCancel = Guid.TryParse(PlayerPrefs.GetString(LabAnchorStartup.AnchorUuidKey, ""), out _);
        var cameraObject = new GameObject("Calibration Camera");
        headsetCamera = cameraObject.AddComponent<Camera>();
        headsetCamera.tag = "MainCamera";
        headsetCamera.clearFlags = CameraClearFlags.SolidColor;
        headsetCamera.backgroundColor = Color.clear;
        headsetCamera.nearClipPlane = 0.05f;
        cameraObject.AddComponent<PXR_Manager>();
        cameraObject.AddComponent<EnableVideoSeeThrough>();

        var textObject = new GameObject("Calibration Instructions");
        textObject.transform.SetParent(cameraObject.transform, false);
        textObject.transform.localPosition = new Vector3(0f, 0.28f, 1.5f);
        textObject.transform.localScale = Vector3.one * 0.08f;
        prompt = textObject.AddComponent<TextMeshPro>();
        if (font != null) prompt.font = font;
        prompt.alignment = TextAlignmentOptions.Center;
        prompt.fontSize = 3.8f;
        prompt.enableWordWrapping = true;
        prompt.rectTransform.sizeDelta = new Vector2(18f, 8f);
        prompt.color = KuavoUi.RayStart;
        prompt.outlineColor = KuavoUi.Brand;
        prompt.outlineWidth = 0.18f;
        Show(message);

        leftModel = Instantiate(leftControllerPrefab, transform);
        rightModel = Instantiate(rightControllerPrefab, transform);
        // Serialized material keeps the unlit stereo shader in Android builds.
        rayMaterial = new Material(pointerMaterial) { color = Color.white };
        aimMaterial = new Material(pointerMaterial) { color = KuavoUi.Blue };
        originMaterial = new Material(pointerMaterial) { color = KuavoUi.Brand };
        rayLine = CreateLine("Controller floor ray", rayMaterial, 0.008f);
        rayLine.startColor = KuavoUi.RayStart;
        rayLine.endColor = KuavoUi.Blue;
        directionLine = CreateLine("Selected forward direction", rayMaterial, 0.012f);
        directionLine.startColor = KuavoUi.Brand;
        directionLine.endColor = KuavoUi.RayHighlight;
        aimMarker = CreateMarker("Floor selection", aimMaterial);
        originMarker = CreateMarker("Laboratory origin", originMaterial);
        originMarker.SetActive(false);
    }

    private static LineRenderer CreateLine(string name, Material material, float width)
    {
        var line = new GameObject(name).AddComponent<LineRenderer>();
        line.useWorldSpace = true;
        line.positionCount = 2;
        line.startWidth = width;
        line.endWidth = width;
        line.material = material;
        line.enabled = false;
        return line;
    }

    private static GameObject CreateMarker(string name, Material material)
    {
        var marker = GameObject.CreatePrimitive(PrimitiveType.Sphere);
        marker.name = name;
        marker.transform.localScale = Vector3.one * 0.035f;
        Destroy(marker.GetComponent<Collider>());
        marker.GetComponent<Renderer>().material = material;
        marker.SetActive(false);
        return marker;
    }

    private void Update()
    {
        var head = InputDevices.GetDeviceAtXRNode(XRNode.Head);
        bool headTracked = IsTracked(head);
        if (headTracked && head.TryGetFeatureValue(CommonUsages.devicePosition, out Vector3 headPosition) &&
            head.TryGetFeatureValue(CommonUsages.deviceRotation, out Quaternion headRotation))
            headsetCamera.transform.SetPositionAndRotation(headPosition, headRotation);

        bool floorReady = IsFloorTracking();
        var right = InputDevices.GetDeviceAtXRNode(XRNode.RightHand);
        var left = InputDevices.GetDeviceAtXRNode(XRNode.LeftHand);
        bool controllers = PXR_HandTracking.GetActiveInputDevice() != ActiveInputDevice.HandTrackingActive;
        UpdateModel(leftModel, left, controllers && IsTracked(left));
        bool rightTracked = controllers && IsTracked(right);
        UpdateModel(rightModel, right, rightTracked);
        Vector3 controllerPosition = default;
        Vector3 floorPoint = default;
        bool hasPoint = floorReady && rightTracked && TryGetFloorPoint(right, out controllerPosition, out floorPoint);
        if (hasPoint)
        {
            rayLine.enabled = true;
            rayLine.SetPosition(0, controllerPosition);
            rayLine.SetPosition(1, floorPoint);
            aimMarker.transform.position = floorPoint + Vector3.up * 0.01f;
            aimMarker.SetActive(true);
            directionLine.enabled = hasOrigin;
            if (hasOrigin)
            {
                directionLine.SetPosition(0, origin + Vector3.up * 0.01f);
                directionLine.SetPosition(1, floorPoint + Vector3.up * 0.01f);
            }
        }
        else
        {
            rayLine.enabled = false;
            aimMarker.SetActive(false);
            directionLine.enabled = false;
        }

        bool pressed = right.isValid && right.TryGetFeatureValue(CommonUsages.primaryButton, out bool primary) && primary;
        if (pressed != previousButton)
        {
            rayLine.startColor = pressed ? KuavoUi.Brand : KuavoUi.RayStart;
            rayLine.endColor = pressed ? KuavoUi.RayHighlight : KuavoUi.Blue;
        }
        bool resetPressed = right.isValid && right.TryGetFeatureValue(CommonUsages.secondaryButton, out bool secondary) && secondary;
        bool cancelPressed = left.isValid && left.TryGetFeatureValue(CommonUsages.secondaryButton, out bool cancel) && cancel;
        // The shortcut/failed-startup entry buttons must be released before
        // accepting selections in this scene.
        if (waitingForRelease)
        {
            if (!pressed && !resetPressed && !cancelPressed) waitingForRelease = false;
            previousButton = pressed;
            previousResetButton = resetPressed;
            previousCancelButton = cancelPressed;
            return;
        }
        if (!busy && canCancel && cancelPressed && !previousCancelButton)
        {
            SceneManager.LoadScene("LabAnchorStartup");
            return;
        }
        if (!busy && resetPressed && !previousResetButton) ResetSelection();
        if (!busy && pressed && !previousButton)
        {
            if (!headTracked || !floorReady || !rightTracked)
                Show("正在等待头显、手柄和地面定位\n请稍后按 A 键重试");
            else if (!hasPoint)
                Show("请将手柄射线朝向附近地面\n再按 A 键确认");
            else if (!hasOrigin)
            {
                origin = floorPoint;
                hasOrigin = true;
                originMarker.transform.position = origin + Vector3.up * 0.01f;
                originMarker.SetActive(true);
                Show("原点已确认\n请对准重建场景 X 轴正方向标记，按 A 键\n按 B 键重新选择原点");
            }
            else if ((floorPoint - origin).sqrMagnitude < MinimumPointDistance * MinimumPointDistance)
                Show("方向点离原点太近\n请至少间隔 25 厘米，按 A 键确认\n按 B 键重新选择原点");
            else
                SaveAnchor(floorPoint);
        }
        previousButton = pressed;
        previousResetButton = resetPressed;
        previousCancelButton = cancelPressed;
    }

    private static void UpdateModel(Transform model, InputDevice device, bool tracked)
    {
        if (tracked && device.TryGetFeatureValue(CommonUsages.devicePosition, out Vector3 position) &&
            device.TryGetFeatureValue(CommonUsages.deviceRotation, out Quaternion rotation))
        {
            model.SetPositionAndRotation(position, rotation);
            if (!model.gameObject.activeSelf) model.gameObject.SetActive(true);
        }
        else if (model.gameObject.activeSelf) model.gameObject.SetActive(false);
    }

    private static bool IsTracked(InputDevice device)
    {
        return device.isValid && device.TryGetFeatureValue(CommonUsages.isTracked, out bool tracked) && tracked;
    }

    private static bool TryGetFloorPoint(InputDevice controller, out Vector3 position, out Vector3 point)
    {
        point = default;
        position = default;
        Quaternion rotation;
        // PICO's pointer controls expose the aim pose used by the project's XR rays.
        // Older runtimes may expose only the grip/device pose; the displayed ray
        // remains the authoritative indication of the selected floor point.
        var aimPosition = InputSystem.FindControl("<XRController>{RightHand}/pointerPosition") as Vector3Control;
        var aimRotation = InputSystem.FindControl("<XRController>{RightHand}/pointerRotation") as QuaternionControl;
        if (aimPosition != null && aimRotation != null && aimPosition.device == aimRotation.device)
        {
            position = aimPosition.ReadValue();
            rotation = aimRotation.ReadValue();
        }
        else if (!controller.TryGetFeatureValue(CommonUsages.devicePosition, out position) ||
                 !controller.TryGetFeatureValue(CommonUsages.deviceRotation, out rotation)) return false;
        Vector3 direction = rotation * Vector3.forward;
        if (direction.y > -MinimumDownwardRay) return false;
        float distance = -position.y / direction.y;
        if (distance <= 0f || distance > MaximumRayDistance) return false;
        point = position + direction * distance;
        point.y = 0f;
        return true;
    }

    private bool IsFloorTracking()
    {
        subsystems.Clear();
        SubsystemManager.GetInstances(subsystems);
        bool floorReady = false;
        foreach (var subsystem in subsystems)
        {
            if (!subsystem.running) continue;
            if (!observedSubsystems.Contains(subsystem))
            {
                subsystem.trackingOriginUpdated += OnTrackingOriginUpdated;
                observedSubsystems.Add(subsystem);
            }
            if ((subsystem.GetTrackingOriginMode() & TrackingOriginModeFlags.Floor) != 0) floorReady = true;
            else subsystem.TrySetTrackingOriginMode(TrackingOriginModeFlags.Floor);
        }
        return floorReady;
    }

    private void OnTrackingOriginUpdated(XRInputSubsystem subsystem)
    {
        trackingEpoch++;
        if (!busy && hasOrigin)
        {
            ResetSelection();
            Show("定位坐标已变化，请重新选择原点");
        }
    }

    private void ResetSelection()
    {
        hasOrigin = false;
        originMarker.SetActive(false);
        directionLine.enabled = false;
        Show("将射线对准地面原点标记\n按右手柄 A 键确认");
    }

    private void Show(string text)
    {
        message = text;
        prompt.text = canCancel ? message + "\n按左手柄 Y 键取消标定" : message;
    }

    private async void SaveAnchor(Vector3 forwardPoint)
    {
        if (!LabAnchorStartup.ProviderReady)
        {
            Show("空间锚点服务未就绪，请重新启动程序");
            return;
        }
        busy = true;
        int epoch = trackingEpoch;
        Vector3 forward = forwardPoint - origin;
        Show("正在创建并保存空间锚点，请稍候");
        ulong handle = 0;
        bool persisted = false;
        bool committed = false;
        string previousId = PlayerPrefs.GetString(LabAnchorStartup.AnchorUuidKey, "");
        try
        {
            var created = await PXR_MixedReality.CreateSpatialAnchorAsync(origin, Quaternion.LookRotation(forward.normalized, Vector3.up));
            handle = created.anchorHandle;
            if (created.result != PxrResult.SUCCESS || created.uuid == Guid.Empty)
                throw new InvalidOperationException("Anchor creation failed: " + created.result);
            if (epoch != trackingEpoch)
                throw new InvalidOperationException("Tracking origin changed during anchor creation");
            var saved = await PXR_MixedReality.PersistSpatialAnchorAsync(handle);
            if (saved != PxrResult.SUCCESS)
                throw new InvalidOperationException("Anchor persistence failed: " + saved);
            persisted = true;
            if (epoch != trackingEpoch)
                throw new InvalidOperationException("Tracking origin changed during anchor persistence");
            string newId = created.uuid.ToString();
            LabAnchorRetiredCleanup.RecordReplacement(previousId, newId);
            PlayerPrefs.SetString(LabAnchorStartup.AnchorUuidKey, newId);
            PlayerPrefs.Save();
            committed = true;
            // Re-query and locate the committed anchor before entering the main scene.
            SceneManager.LoadScene("LabAnchorStartup");
        }
        catch (Exception e)
        {
            Debug.LogException(e);
            if (committed)
            {
                Show("锚点已保存，请重新启动程序");
                return;
            }
            // Preserve the previous selection if committing the new one failed.
            if (string.IsNullOrEmpty(previousId)) PlayerPrefs.DeleteKey(LabAnchorStartup.AnchorUuidKey);
            else PlayerPrefs.SetString(LabAnchorStartup.AnchorUuidKey, previousId);
            PlayerPrefs.Save();
            if (handle != 0)
            {
                if (persisted)
                {
                    try
                    {
                        var unpersisted = await PXR_MixedReality.UnPersistSpatialAnchorAsync(handle);
                        if (unpersisted != PxrResult.SUCCESS)
                            Debug.LogError("Failed to remove invalid anchor: " + unpersisted);
                    }
                    catch (Exception cleanupError)
                    {
                        Debug.LogException(cleanupError);
                    }
                }
                PXR_MixedReality.DestroyAnchor(handle);
            }
            busy = false;
            if (epoch != trackingEpoch)
            {
                ResetSelection();
                Show("定位坐标已变化，请重新选择原点");
            }
            else
                Show("保存失败，请按 A 键重试\n按 B 键重新选择原点");
        }
    }

    private void OnDestroy()
    {
        foreach (var subsystem in observedSubsystems)
            if (subsystem != null) subsystem.trackingOriginUpdated -= OnTrackingOriginUpdated;
        if (rayLine != null) Destroy(rayLine.gameObject);
        if (directionLine != null) Destroy(directionLine.gameObject);
        if (aimMarker != null) Destroy(aimMarker);
        if (originMarker != null) Destroy(originMarker);
        if (rayMaterial != null) Destroy(rayMaterial);
        if (aimMaterial != null) Destroy(aimMaterial);
        if (originMaterial != null) Destroy(originMaterial);
    }
}
