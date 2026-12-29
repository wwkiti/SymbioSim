using System;
using System.Collections.Generic;
using PicoBodyStream;
using Unity.XR.PXR;
using UnityEngine;
using UnityEngine.XR;

public enum LabAlignmentState
{
    WaitingForTracking, WaitingForFloor, QueryingAnchor, Aligned, Lost, InvalidHandle, Failed, Recalibrating
}

// The inverse of the tracking-space anchor is both the XR Origin world pose
// and the transform used by the body streamer.
[DefaultExecutionOrder(-1000)]
public sealed class LabAnchorAlignment : MonoBehaviour
{
    private readonly List<XRInputSubsystem> subsystems = new List<XRInputSubsystem>();
    private ulong anchorHandle;
    private float nextLocate;
    private bool trackingReady;
    private int queryGeneration;
    private bool paused;
    private bool recalibrating;
    public static bool AnchorQueryInProgress { get; private set; }
    public LabAlignmentState AlignmentState { get; private set; } = LabAlignmentState.WaitingForTracking;
    public string LastError { get; private set; } = "";
    public float LastSuccessfulLocateTime { get; private set; } = -1f;
    public event Action<LabAlignmentState> StateChanged;

    private void SetState(LabAlignmentState state, string error = "")
    {
        LastError = error;
        bool changed = state != AlignmentState;
        AlignmentState = state;
        if (state != LabAlignmentState.Aligned) LabTrackingSpace.Invalidate();
        if (changed) StateChanged?.Invoke(state);
    }

    private void OnEnable()
    {
        LabTrackingSpace.Invalidated += OnSpaceInvalidated;
        recalibrating = false;
        ResetTracking();
        RefreshSubsystems();
    }

    // The body subsystem can detect an origin mode change before the XR callback.
    private void OnSpaceInvalidated()
    {
        if (AlignmentState == LabAlignmentState.Aligned) ResetTracking();
    }

    private void ResetTracking()
    {
        ++queryGeneration;
        trackingReady = false;
        nextLocate = 0;
        SetState(recalibrating ? LabAlignmentState.Recalibrating : LabAlignmentState.WaitingForTracking);
    }

    public void BeginRecalibration()
    {
        recalibrating = true;
        ResetTracking();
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

    private void OnTrackingOriginUpdated(XRInputSubsystem subsystem) => ResetTracking();

    private void OnApplicationPause(bool pause)
    {
        if (paused == pause) return;
        paused = pause;
        ResetTracking();
    }

    private void Update()
    {
        if (paused || recalibrating) return;
        if (!subsystems.Exists(s => s != null && s.running)) RefreshSubsystems();
        var head = InputDevices.GetDeviceAtXRNode(XRNode.Head);
        bool headTracked = head.isValid && head.TryGetFeatureValue(CommonUsages.isTracked, out bool tracked) && tracked;
        bool floorTracked = subsystems.Exists(s => s != null && s.running &&
            (s.GetTrackingOriginMode() & TrackingOriginModeFlags.Floor) != 0);
        if (!headTracked || !floorTracked)
        {
            if (trackingReady) ++queryGeneration;
            trackingReady = false;
            SetState(!headTracked ? LabAlignmentState.WaitingForTracking : LabAlignmentState.WaitingForFloor);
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
            if (!AnchorQueryInProgress) FindAnchor();
            return;
        }

        var result = PXR_MixedReality.LocateAnchor(anchorHandle, out var position, out var rotation);
        if (result != PxrResult.SUCCESS || !ValidPose(position, rotation))
        {
            if (result == PxrResult.ERROR_HANDLE_INVALID)
            {
                SetState(LabAlignmentState.InvalidHandle, result.ToString());
                PXR_MixedReality.DestroyAnchor(anchorHandle);
                anchorHandle = 0;
            }
            else SetState(LabAlignmentState.Lost, result == PxrResult.SUCCESS ? "Invalid anchor pose" : result.ToString());
            return;
        }

        Quaternion inverse = Quaternion.Inverse(rotation.normalized);
        Vector3 translation = -(inverse * position);
        transform.SetPositionAndRotation(translation, inverse);
        LabTrackingSpace.SetTrackingToLab(new Pose(translation, inverse));
        LastSuccessfulLocateTime = Time.unscaledTime;
        SetState(LabAlignmentState.Aligned);
    }

    private static bool ValidPose(Vector3 position, Quaternion rotation)
    {
        float norm = Quaternion.Dot(rotation, rotation);
        return !float.IsInfinity(position.sqrMagnitude) && !float.IsNaN(position.sqrMagnitude) &&
               norm > 0.5f && !float.IsInfinity(norm);
    }

    private async void FindAnchor()
    {
        if (!Guid.TryParse(PlayerPrefs.GetString(LabAnchorStartup.AnchorUuidKey, ""), out var uuid))
        {
            SetState(LabAlignmentState.Failed, "Invalid anchor UUID");
            return;
        }
        int generation = ++queryGeneration;
        AnchorQueryInProgress = true;
        SetState(LabAlignmentState.QueryingAnchor);
        try
        {
            var query = await PXR_MixedReality.QuerySpatialAnchorAsync(new[] { uuid });
            bool current = this != null && isActiveAndEnabled && generation == queryGeneration;
            if (query.anchorHandleList != null)
            {
                foreach (ulong handle in query.anchorHandleList)
                {
                    if (current && query.result == PxrResult.SUCCESS && anchorHandle == 0 &&
                        PXR_MixedReality.GetAnchorUuid(handle, out var found) == PxrResult.SUCCESS && found == uuid)
                        anchorHandle = handle;
                    else
                        PXR_MixedReality.DestroyAnchor(handle);
                }
            }
            if (!current) return;
            if (anchorHandle == 0) SetState(LabAlignmentState.Failed, "Anchor not found: " + query.result);
            else nextLocate = 0;
        }
        catch (Exception e)
        {
            if (this != null && generation == queryGeneration) SetState(LabAlignmentState.Failed, e.Message);
        }
        // Keep the SDK's single query slot until even an obsolete query has drained.
        finally { AnchorQueryInProgress = false; }
    }

    private void OnDisable()
    {
        LabTrackingSpace.Invalidated -= OnSpaceInvalidated;
        ResetTracking();
        foreach (var subsystem in subsystems)
            if (subsystem != null) subsystem.trackingOriginUpdated -= OnTrackingOriginUpdated;
        subsystems.Clear();
        if (anchorHandle != 0) PXR_MixedReality.DestroyAnchor(anchorHandle);
        anchorHandle = 0;
    }
}
