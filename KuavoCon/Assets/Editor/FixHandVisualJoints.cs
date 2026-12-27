using System.Collections.Generic;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.XR.Hands;

/// <summary>
/// Wires up the standard XR Hands skeleton driver on the HandLeft/HandRight
/// rigs so the visible hand mesh follows tracked joint poses. The rigs already
/// contain correctly named joint Transforms (left_wrist, left_thumb_tip, ...);
/// this only adds/binds the driver components, it does not touch the mesh or
/// the existing PicoOpenXRHandInput pinch-detection component.
/// </summary>
public static class FixHandVisualJoints
{
    static readonly (XRHandJointID id, string suffix)[] JointMap =
    {
        (XRHandJointID.Wrist, "wrist"),
        (XRHandJointID.Palm, "palm"),
        (XRHandJointID.ThumbMetacarpal, "thumb_metacarpal"),
        (XRHandJointID.ThumbProximal, "thumb_proximal"),
        (XRHandJointID.ThumbDistal, "thumb_distal"),
        (XRHandJointID.ThumbTip, "thumb_tip"),
        (XRHandJointID.IndexMetacarpal, "index_metacarpal"),
        (XRHandJointID.IndexProximal, "index_proximal"),
        (XRHandJointID.IndexIntermediate, "index_intermediate"),
        (XRHandJointID.IndexDistal, "index_distal"),
        (XRHandJointID.IndexTip, "index_tip"),
        (XRHandJointID.MiddleMetacarpal, "middle_metacarpal"),
        (XRHandJointID.MiddleProximal, "middle_proximal"),
        (XRHandJointID.MiddleIntermediate, "middle_intermediate"),
        (XRHandJointID.MiddleDistal, "middle_distal"),
        (XRHandJointID.MiddleTip, "middle_tip"),
        (XRHandJointID.RingMetacarpal, "ring_metacarpal"),
        (XRHandJointID.RingProximal, "ring_proximal"),
        (XRHandJointID.RingIntermediate, "ring_intermediate"),
        (XRHandJointID.RingDistal, "ring_distal"),
        (XRHandJointID.RingTip, "ring_tip"),
        (XRHandJointID.LittleMetacarpal, "little_metacarpal"),
        (XRHandJointID.LittleProximal, "little_proximal"),
        (XRHandJointID.LittleIntermediate, "little_intermediate"),
        (XRHandJointID.LittleDistal, "little_distal"),
        (XRHandJointID.LittleTip, "little_tip"),
    };

    [MenuItem("Tools/Pico/Fix Hand Visual Joint Bindings")]
    static void Fix()
    {
        int fixedCount = 0;
        fixedCount += FixHand("HandLeft", Handedness.Left, "left_");
        fixedCount += FixHand("HandRight", Handedness.Right, "right_");

        if (fixedCount > 0)
        {
            EditorSceneManager.MarkSceneDirty(EditorSceneManager.GetActiveScene());
            Debug.Log($"[FixHandVisualJoints] Done. {fixedCount} hand(s) updated. Save the scene (Ctrl+S) to keep the change.");
        }
        else
        {
            Debug.LogWarning("[FixHandVisualJoints] Nothing was fixed. Make sure the scene with HandLeft/HandRight is open and active.");
        }
    }

    static int FixHand(string rootName, Handedness handedness, string prefix)
    {
        var root = GameObject.Find(rootName);
        if (root == null)
        {
            Debug.LogWarning($"[FixHandVisualJoints] Could not find a GameObject named '{rootName}' in the active scene.");
            return 0;
        }

        var wristTransform = FindDescendant(root.transform, prefix + "wrist");
        if (wristTransform == null)
        {
            Debug.LogWarning($"[FixHandVisualJoints] Could not find '{prefix}wrist' under '{rootName}'.");
            return 0;
        }

        var trackingEvents = root.GetComponent<XRHandTrackingEvents>();
        if (trackingEvents == null)
            trackingEvents = Undo.AddComponent<XRHandTrackingEvents>(root);
        trackingEvents.handedness = handedness;
        trackingEvents.updateType = XRHandTrackingEvents.UpdateTypes.BeforeRender;

        var driver = root.GetComponent<XRHandSkeletonDriver>();
        if (driver == null)
            driver = Undo.AddComponent<XRHandSkeletonDriver>(root);

        driver.handTrackingEvents = trackingEvents;
        driver.rootTransform = wristTransform;

        var references = new List<UnityEngine.XR.Hands.JointToTransformReference>();
        int foundJoints = 0;
        foreach (var (id, suffix) in JointMap)
        {
            var jointTransform = FindDescendant(root.transform, prefix + suffix);
            if (jointTransform == null)
            {
                Debug.LogWarning($"[FixHandVisualJoints] Could not find joint '{prefix}{suffix}' under '{rootName}'.");
                continue;
            }

            references.Add(new UnityEngine.XR.Hands.JointToTransformReference
            {
                xrHandJointID = id,
                jointTransform = jointTransform
            });
            foundJoints++;
        }

        driver.jointTransformReferences = references;

        EditorUtility.SetDirty(trackingEvents);
        EditorUtility.SetDirty(driver);

        Debug.Log($"[FixHandVisualJoints] {rootName}: bound {foundJoints}/{JointMap.Length} joints.");
        return 1;
    }

    static Transform FindDescendant(Transform parent, string exactName)
    {
        foreach (Transform child in parent)
        {
            if (child.name == exactName)
                return child;

            var found = FindDescendant(child, exactName);
            if (found != null)
                return found;
        }

        return null;
    }
}
