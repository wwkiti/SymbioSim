using System;
using System.Collections.Generic;
using UnityEngine;
using Stopwatch = System.Diagnostics.Stopwatch;

public enum S53PoseSource { None, Network, LocalPlayback, Holding }

[DisallowMultipleComponent, DefaultExecutionOrder(100)]
public sealed class S53PoseDriver : MonoBehaviour
{
    public static readonly string[] JointNames =
    {
        "leg_l1_joint", "leg_l2_joint", "leg_l3_joint", "leg_l4_joint", "leg_l5_joint", "leg_l6_joint",
        "leg_r1_joint", "leg_r2_joint", "leg_r3_joint", "leg_r4_joint", "leg_r5_joint", "leg_r6_joint",
        "waist_yaw_joint",
        "zarm_l1_joint", "zarm_l2_joint", "zarm_l3_joint", "zarm_l4_joint", "zarm_l5_joint", "zarm_l6_joint", "zarm_l7_joint",
        "zarm_r1_joint", "zarm_r2_joint", "zarm_r3_joint", "zarm_r4_joint", "zarm_r5_joint", "zarm_r6_joint", "zarm_r7_joint"
    };

    [SerializeField, Range(.06f, .1f)] private float interpolationSeconds = .08f;
    [SerializeField, Range(.15f, .25f)] private float recoverySeconds = .2f;
    [SerializeField, Min(.1f)] private float jumpDistance = 1.5f;

    private readonly ArticulationBody[] joints = new ArticulationBody[27];
    private ArticulationBody root;
    private Renderer[] renderers;
    private LabAnchorAlignment alignment;
    private float lostSince = -1;
    private float jumpUntil = -1;
    private bool hidden;
    private bool hasPose;
    private bool recovering;
    private float blendRemaining;
    private long acceptAfter;

    private Vector3 position, targetPosition;
    private Quaternion rotation, targetRotation;
    private readonly float[] angles = new float[27];
    private readonly float[] targetAngles = new float[27];

    public S53PoseSource Source { get; private set; }
    public bool ModelReady { get; private set; }
    public string ModelError { get; private set; }
    public bool AlignmentReady { get; private set; }
    public LabAlignmentState AlignmentState { get; private set; }
    public bool LocalMode { get; private set; }

    private void Awake()
    {
        renderers = GetComponentsInChildren<Renderer>(true);
    }

    private void Start()
    {
        try
        {
            var byName = new Dictionary<string, ArticulationBody>(StringComparer.Ordinal);
            foreach (var body in GetComponentsInChildren<ArticulationBody>())
            {
                if (body.isRoot) root = body;
                if (body.dofCount == 1) byName.Add(body.name, body);
                body.useGravity = false;
                body.jointFriction = 0;
            }
            for (int i = 0; i < JointNames.Length; i++)
            {
                string link = JointNames[i].Replace("_joint", "_link");
                if (!byName.TryGetValue(link, out joints[i]))
                    throw new InvalidOperationException("S53 模型缺少关节 " + link);
            }
            if (root == null) throw new InvalidOperationException("S53 模型缺少底座");
            foreach (var collider in GetComponentsInChildren<Collider>()) collider.enabled = false;
            root.immovable = true;
            Time.fixedDeltaTime = .02f;
            ModelReady = true;
            BindAlignment();
        }
        catch (Exception e)
        {
            ModelError = e.Message;
            Debug.LogError("[S53] " + ModelError, this);
        }
    }

    private void BindAlignment()
    {
        alignment = FindObjectOfType<LabAnchorAlignment>();
        if (alignment != null)
        {
            alignment.StateChanged += AlignmentChanged;
            AlignmentChanged(alignment.AlignmentState);
        }
#if UNITY_ANDROID && !UNITY_EDITOR
        else Invoke(nameof(BindAlignment), .5f); // XR Origin may activate after the robot.
#else
        else AlignmentChanged(LabAlignmentState.Aligned);
#endif
    }

    private void OnDestroy()
    {
        if (alignment != null) alignment.StateChanged -= AlignmentChanged;
    }

    private void AlignmentChanged(LabAlignmentState state)
    {
        bool wasReady = AlignmentReady;
        AlignmentState = state;
        AlignmentReady = state == LabAlignmentState.Aligned;
        if (AlignmentReady)
        {
            // Keep the fresh mailbox frame on first alignment. Only a real
            // tracking loss invalidates frames from an earlier tracking space.
            if (lostSince >= 0) acceptAfter = Stopwatch.GetTimestamp();
            lostSince = -1;
            RefreshVisibility();
            return;
        }
        if (wasReady) lostSince = Time.unscaledTime;
        HoldNetwork();
        RefreshVisibility();
    }

    private void Update()
    {
        if (hidden || lostSince >= 0) RefreshVisibility();
    }

    private void RefreshVisibility()
    {
        float now = Time.unscaledTime;
        bool hide = AlignmentState == LabAlignmentState.Recalibrating ||
                    (lostSince >= 0 && now - lostSince > 2.5f) || now < jumpUntil;
        if (hidden == hide) return;
        foreach (Renderer renderer in renderers) renderer.forceRenderingOff = hide;
        hidden = hide;
    }

    internal static bool ValidPose(Vector3 p, Quaternion q, float[] values)
    {
        float norm = Quaternion.Dot(q, q);
        if (!(norm > 1e-12f) || float.IsInfinity(norm) || float.IsInfinity(p.sqrMagnitude) ||
            float.IsNaN(p.sqrMagnitude) || values == null || values.Length != JointNames.Length) return false;
        foreach (float value in values)
            if (float.IsNaN(value) || float.IsInfinity(value * Mathf.Rad2Deg)) return false;
        return true;
    }

    public void HoldNetwork()
    {
        if (LocalMode) return;
        blendRemaining = 0;
        recovering = false;
        Source = hasPose ? S53PoseSource.Holding : S53PoseSource.None;
    }

    public void AwaitNewRound(long requestTime)
    {
        acceptAfter = Math.Max(acceptAfter, requestTime);
        HoldNetwork();
    }

    internal void BeginLocalPlayback()
    {
        HoldNetwork();
        LocalMode = true;
        Source = S53PoseSource.LocalPlayback;
    }

    internal void EndLocalPlayback()
    {
        if (LocalMode) Source = S53PoseSource.Holding;
    }

    internal void ReturnToLive()
    {
        LocalMode = false;
        AwaitNewRound(Stopwatch.GetTimestamp());
    }

    internal bool SubmitLocal(Vector3 p, Quaternion q, float[] values)
    {
        if (!ModelReady || !AlignmentReady || Source != S53PoseSource.LocalPlayback || !ValidPose(p, q, values))
            return false;
        Write(p, q.normalized, values);
        return true;
    }

    internal bool SubmitNetwork(Vector3 p, Quaternion q, float[] values, long received, bool resume, float interval)
    {
        if (!ModelReady || !AlignmentReady || LocalMode || received < acceptAfter || !ValidPose(p, q, values))
            return false;
        resume |= Source == S53PoseSource.Holding;
        Source = S53PoseSource.Network;
        targetPosition = p;
        targetRotation = q.normalized;
        Array.Copy(values, targetAngles, angles.Length);
        if (!hasPose || hidden || (p - position).sqrMagnitude > jumpDistance * jumpDistance)
        {
            blendRemaining = 0;
            recovering = false;
            Write(p, targetRotation, targetAngles);
            return true;
        }
        // Keep the recovery deadline as new 10 Hz targets arrive.
        if (resume)
        {
            recovering = true;
            blendRemaining = recoverySeconds;
        }
        else if (!recovering)
            blendRemaining = Mathf.Min(interpolationSeconds, Mathf.Max(interval, Time.fixedDeltaTime));
        return true;
    }

    private void FixedUpdate()
    {
        if (!AlignmentReady || Source != S53PoseSource.Network || blendRemaining <= 0) return;
        float fraction = Mathf.Min(1f, Time.fixedDeltaTime / blendRemaining);
        for (int i = 0; i < angles.Length; i++)
            angles[i] = Mathf.Lerp(angles[i], targetAngles[i], fraction);
        Write(Vector3.Lerp(position, targetPosition, fraction), Quaternion.Slerp(rotation, targetRotation, fraction), angles);
        blendRemaining -= Time.fixedDeltaTime;
        if (blendRemaining <= 0) recovering = false;
    }

    private void Write(Vector3 p, Quaternion q, float[] values)
    {
        if (hasPose && (p - position).sqrMagnitude > jumpDistance * jumpDistance)
            jumpUntil = Time.unscaledTime + .08f;
        position = p;
        rotation = q;
        if (values != angles) Array.Copy(values, angles, angles.Length);
        for (int i = 0; i < joints.Length; i++)
        {
            ArticulationDrive drive = joints[i].xDrive;
            drive.target = angles[i] * Mathf.Rad2Deg;
            drive.targetVelocity = 0;
            joints[i].xDrive = drive;
            joints[i].jointPosition = new ArticulationReducedSpace(angles[i]);
            joints[i].jointVelocity = new ArticulationReducedSpace(0);
        }
        root.TeleportRoot(position, rotation);
        root.velocity = Vector3.zero;
        root.angularVelocity = Vector3.zero;
        hasPose = true;
        RefreshVisibility();
    }
}
