using System;
using System.Collections.Generic;
using Newtonsoft.Json;
using UnityEngine;

/// <summary>Plays recorded S53 poses locally, without a TCP connection.</summary>
public sealed class S53JsonMotionPlayer : MonoBehaviour
{
    public static readonly string[] JointNames =
    {
        "leg_l1_joint", "leg_l2_joint", "leg_l3_joint", "leg_l4_joint", "leg_l5_joint", "leg_l6_joint",
        "leg_r1_joint", "leg_r2_joint", "leg_r3_joint", "leg_r4_joint", "leg_r5_joint", "leg_r6_joint",
        "waist_yaw_joint",
        "zarm_l1_joint", "zarm_l2_joint", "zarm_l3_joint", "zarm_l4_joint", "zarm_l5_joint", "zarm_l6_joint", "zarm_l7_joint",
        "zarm_r1_joint", "zarm_r2_joint", "zarm_r3_joint", "zarm_r4_joint", "zarm_r5_joint", "zarm_r6_joint", "zarm_r7_joint"
    };

    [Serializable]
    public sealed class Frame
    {
        public int? frame_index;
        public float[] root_pos;
        public float[] root_quat_xyzw;
        public float[] joint_pos;

        [JsonIgnore] public double Time;
        [JsonIgnore] public Vector3 Position;
        [JsonIgnore] public Quaternion Rotation;
    }

    private Frame[] frames;
    private ArticulationBody rootBody;
    private readonly ArticulationBody[] joints = new ArticulationBody[27];
    private double elapsed;
    private int frameCursor;

    public int FrameCount => frames == null ? 0 : frames.Length;
    public double Duration => FrameCount == 0 ? 0 : frames[frames.Length - 1].Time;
    public bool IsPlaying => frames != null && elapsed < Duration;

    public static Frame[] Parse(string json, float fallbackFrameRate)
    {
        if (float.IsNaN(fallbackFrameRate) || float.IsInfinity(fallbackFrameRate) || fallbackFrameRate <= 0)
            throw new ArgumentException("播放帧率必须大于 0。");

        Frame[] result = JsonConvert.DeserializeObject<Frame[]>(json);
        if (result == null || result.Length == 0)
            throw new FormatException("动作 JSON 没有位姿帧。");

        for (int i = 0; i < result.Length; i++)
        {
            Frame frame = result[i];
            if (frame == null)
                throw new FormatException("第 " + i + " 帧为空。");
            ValidateValues(frame.root_pos, 3, i, "root_pos");
            ValidateValues(frame.root_quat_xyzw, 4, i, "root_quat_xyzw");
            ValidateValues(frame.joint_pos, 27, i, "joint_pos");
            if (!frame.frame_index.HasValue)
                throw new FormatException("第 " + i + " 帧缺少 frame_index。");

            frame.Time = (double)frame.frame_index.Value / fallbackFrameRate;
            if (double.IsNaN(frame.Time) || double.IsInfinity(frame.Time) || frame.Time < 0
                || (i > 0 && frame.Time <= result[i - 1].Time))
                throw new FormatException("第 " + i + " 帧的时间必须严格递增。");

            // The URDF importer maps ROS right-handed Z-up to Unity Y-up.
            frame.Position = new Vector3(-frame.root_pos[1], frame.root_pos[2], frame.root_pos[0]);
            float[] q = frame.root_quat_xyzw;
            Quaternion rotation = new Quaternion(q[1], -q[2], -q[0], q[3]);
            float norm = Mathf.Sqrt(Quaternion.Dot(rotation, rotation));
            if (norm < 0.000001f || float.IsInfinity(norm))
                throw new FormatException("第 " + i + " 帧的底座四元数无效。");
            frame.Rotation = new Quaternion(rotation.x / norm, rotation.y / norm, rotation.z / norm, rotation.w / norm);
        }
        return result;
    }

    private static void ValidateValues(float[] values, int count, int frame, string field)
    {
        if (values == null || values.Length != count)
            throw new FormatException("第 " + frame + " 帧的 " + field + " 必须包含 " + count + " 个数值。");
        foreach (float value in values)
            if (float.IsNaN(value) || float.IsInfinity(value))
                throw new FormatException("第 " + frame + " 帧的 " + field + " 包含无效数值。");
    }

    public void Play(Frame[] motion)
    {
        var byName = new Dictionary<string, ArticulationBody>(StringComparer.Ordinal);
        // The imported prefab already contains the URDF link names and physics
        // joints. The importer assembly itself is unavailable in Android builds.
        foreach (ArticulationBody body in GetComponentsInChildren<ArticulationBody>())
        {
            if (body.dofCount == 1)
                byName.Add(body.name, body);
        }
        for (int i = 0; i < JointNames.Length; i++)
        {
            string linkName = JointNames[i].Replace("_joint", "_link");
            if (!byName.TryGetValue(linkName, out joints[i]))
                throw new InvalidOperationException("S53 模型缺少可驱动关节：" + JointNames[i]);
        }

        foreach (ArticulationBody body in GetComponentsInChildren<ArticulationBody>())
        {
            if (body.isRoot)
                rootBody = body;
            body.useGravity = false;
            body.jointFriction = 0;
        }
        if (rootBody == null)
            throw new InvalidOperationException("S53 模型缺少底座。");

        // Recorded poses are a visualization: contacts must not push the model away.
        foreach (Collider collider in GetComponentsInChildren<Collider>())
            collider.enabled = false;
        rootBody.immovable = true;

        frames = motion;
        elapsed = 0;
        frameCursor = 0;
        ApplyPose(0);
        Debug.Log("S53 本地动作已加载：" + FrameCount + " 帧，" + Duration.ToString("0.00") + " 秒。", this);
    }

    private void FixedUpdate()
    {
        if (frames == null)
            return;
        elapsed = Math.Min(elapsed + Time.fixedDeltaTime, Duration);
        ApplyPose(elapsed);
    }

    private void ApplyPose(double time)
    {
        while (frameCursor + 1 < frames.Length && frames[frameCursor + 1].Time <= time)
            frameCursor++;
        Frame a = frames[frameCursor];
        Frame b = frames[Math.Min(frameCursor + 1, frames.Length - 1)];
        float blend = b.Time > a.Time ? Mathf.Clamp01((float)((time - a.Time) / (b.Time - a.Time))) : 0;
        for (int i = 0; i < joints.Length; i++)
        {
            float angle = Mathf.Lerp(a.joint_pos[i], b.joint_pos[i], blend);
            ArticulationDrive drive = joints[i].xDrive;
            drive.target = angle * Mathf.Rad2Deg;
            drive.targetVelocity = 0;
            joints[i].xDrive = drive;
            joints[i].jointPosition = new ArticulationReducedSpace(angle);
            joints[i].jointVelocity = new ArticulationReducedSpace(0);
        }

        Vector3 position = Vector3.Lerp(a.Position, b.Position, blend);
        Quaternion rotation = Quaternion.Slerp(a.Rotation, b.Rotation, blend);
        // These are world poses after coordinate conversion, with no camera offset.
        rootBody.TeleportRoot(position, rotation);
        rootBody.velocity = Vector3.zero;
        rootBody.angularVelocity = Vector3.zero;
    }
}
