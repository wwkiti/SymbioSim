using System;
using System.Collections.Generic;
using PicoBodyStream;
using Unity.XR.PXR;
using UnityEngine;
using UnityEngine.XR;

// The anchor pose is reported in tracking space. Its inverse maps tracked
// objects into the lab frame and is also the XR Origin's world pose.
[DefaultExecutionOrder(-1000)]
public sealed class LabAnchorAlignment : MonoBehaviour
{
    private readonly List<XRInputSubsystem> subsystems = new List<XRInputSubsystem>();
    private ulong anchorHandle;
    private float nextLocate;
    private bool trackingReady;
    public static bool AnchorQueryInProgress { get; private set; }
    private bool shuttingDown;

    private void OnEnable()
    {
        shuttingDown = false;
        LabTrackingSpace.Invalidate();
        RefreshSubsystems();
    }

    private void RefreshSubsystems()
    {
        var current = new List<XRInputSubsystem>();
        SubsystemManager.GetInstances(current);
        foreach (var subsystem in current)
        {
            if (subsystem == null || !subsystem.running || subsystems.Contains(subsystem)) continue;
            subsystem.trackingOriginUpdated += OnTrackingOriginUpdated;
            subsystems.Add(subsystem);
        }
    }

    private void OnTrackingOriginUpdated(XRInputSubsystem subsystem)
    {
        LabTrackingSpace.Invalidate();
        nextLocate = 0;
    }

    private void Update()
    {
        if (!subsystems.Exists(s => s != null && s.running)) RefreshSubsystems();
        var head = InputDevices.GetDeviceAtXRNode(XRNode.Head);
        bool headTracked = head.isValid && head.TryGetFeatureValue(CommonUsages.isTracked, out bool tracked) && tracked;
        bool floorTracked = subsystems.Exists(s => s != null && s.running &&
            (s.GetTrackingOriginMode() & TrackingOriginModeFlags.Floor) != 0);
        if (!headTracked || !floorTracked)
        {
            trackingReady = false;
            LabTrackingSpace.Invalidate();
            return;
        }
        if (!trackingReady)
        {
            trackingReady = true;
            nextLocate = 0;
        }
        if (Time.unscaledTime < nextLocate) return;
        nextLocate = Time.unscaledTime + 0.5f;
        RefreshSubsystems();
        if (anchorHandle == 0)
        {
            LabTrackingSpace.Invalidate();
            if (!AnchorQueryInProgress) FindAnchor();
            return;
        }

        var result = PXR_MixedReality.LocateAnchor(anchorHandle, out var position, out var rotation);
        if (result != PxrResult.SUCCESS || !ValidPose(position, rotation))
        {
            LabTrackingSpace.Invalidate();
            if (result == PxrResult.ERROR_HANDLE_INVALID)
            {
                PXR_MixedReality.DestroyAnchor(anchorHandle);
                anchorHandle = 0;
            }
            return;
        }

        Quaternion inverse = Quaternion.Inverse(rotation);
        Vector3 translation = -(inverse * position);
        transform.SetPositionAndRotation(translation, inverse);
        LabTrackingSpace.SetTrackingToLab(new Pose(translation, inverse));
    }

    private static bool ValidPose(Vector3 position, Quaternion rotation)
    {
        return IsFinite(position.x) && IsFinite(position.y) && IsFinite(position.z) &&
               IsFinite(rotation.x) && IsFinite(rotation.y) && IsFinite(rotation.z) && IsFinite(rotation.w) &&
               rotation.x * rotation.x + rotation.y * rotation.y + rotation.z * rotation.z + rotation.w * rotation.w > 0.5f;
    }

    private static bool IsFinite(float value) => !float.IsNaN(value) && !float.IsInfinity(value);

    private async void FindAnchor()
    {
        if (!Guid.TryParse(PlayerPrefs.GetString(LabAnchorStartup.AnchorUuidKey, string.Empty), out var uuid)) return;
        AnchorQueryInProgress = true;
        try
        {
            var query = await PXR_MixedReality.QuerySpatialAnchorAsync(new[] { uuid });
            if (query.anchorHandleList == null) return;
            foreach (ulong handle in query.anchorHandleList)
            {
                if (!shuttingDown && query.result == PxrResult.SUCCESS && anchorHandle == 0 &&
                    PXR_MixedReality.GetAnchorUuid(handle, out var found) == PxrResult.SUCCESS && found == uuid)
                    anchorHandle = handle;
                else
                    PXR_MixedReality.DestroyAnchor(handle);
            }
        }
        catch (Exception e)
        {
            Debug.LogWarning("[LabAnchorAlignment] Anchor query failed: " + e.Message);
        }
        finally { AnchorQueryInProgress = false; }
    }

    private void OnDisable()
    {
        shuttingDown = true;
        LabTrackingSpace.Invalidate();
        foreach (var subsystem in subsystems)
            if (subsystem != null) subsystem.trackingOriginUpdated -= OnTrackingOriginUpdated;
        subsystems.Clear();
        if (anchorHandle != 0) PXR_MixedReality.DestroyAnchor(anchorHandle);
        anchorHandle = 0;
    }
}
