using System;
using Newtonsoft.Json;
using UnityEngine;

[RequireComponent(typeof(S53PoseDriver)), DisallowMultipleComponent]
public sealed class S53JsonMotionPlayer : MonoBehaviour
{
    public static readonly string[] JointNames = S53PoseDriver.JointNames;
    public event Action PlaybackCompleted;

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
    private S53PoseDriver driver;
    private readonly float[] angles = new float[27];
    private double elapsed;
    private int frameCursor;

    public int FrameCount => frames == null ? 0 : frames.Length;
    public double Duration => FrameCount == 0 ? 0 : frames[frames.Length - 1].Time;
    public bool IsPlaying { get; private set; }

    private void Awake() => driver = GetComponent<S53PoseDriver>();

    public static Frame[] Parse(string json, float fallbackFrameRate = 30f)
    {
        if (float.IsNaN(fallbackFrameRate) || float.IsInfinity(fallbackFrameRate) || fallbackFrameRate <= 0)
            throw new ArgumentException("播放帧率必须大于 0。");

        Frame[] result = JsonConvert.DeserializeObject<Frame[]>(json);
        if (result == null || result.Length == 0)
            throw new FormatException("动作 JSON 没有位姿帧。");

        int firstFrameIndex = result[0]?.frame_index ?? 0;
        for (int i = 0; i < result.Length; i++)
        {
            Frame frame = result[i];
            if (frame == null)
                throw new FormatException("第 " + i + " 帧为空。");
            ValidateValues(frame.root_pos, 3, i, "root_pos");
            ValidateValues(frame.root_quat_xyzw, 4, i, "root_quat_xyzw");
            ValidateValues(frame.joint_pos, 27, i, "joint_pos");
            if (!frame.frame_index.HasValue || frame.frame_index.Value < 0)
                throw new FormatException("第 " + i + " 帧需要非负 frame_index。");

            frame.Time = ((double)frame.frame_index.Value - firstFrameIndex) / fallbackFrameRate;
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
        if (!isActiveAndEnabled || !driver.ModelReady)
            throw new InvalidOperationException("S53 模型未就绪。");
        if (motion == null || motion.Length == 0) throw new ArgumentException("动作没有位姿帧。");
        for (int i = 0; i < motion.Length; ++i)
        {
            Frame sample = motion[i];
            if (sample == null || double.IsNaN(sample.Time) || double.IsInfinity(sample.Time) ||
                (i == 0 ? sample.Time != 0 : sample.Time <= motion[i - 1].Time) ||
                !S53PoseDriver.ValidPose(sample.Position, sample.Rotation, sample.joint_pos))
                throw new FormatException("无效的 S53 位姿帧 " + i);
        }
        frames = motion;
        elapsed = 0;
        frameCursor = 0;
        IsPlaying = true;
        driver.BeginLocalPlayback();
        SampleAndSubmit();
    }

    public void StopPlayback()
    {
        if (!IsPlaying) return;
        IsPlaying = false;
        driver.EndLocalPlayback();
        frames = null;
    }

    public void ReturnToLive()
    {
        StopPlayback();
        driver.ReturnToLive();
    }

    private void OnDisable() => StopPlayback();

    private void FixedUpdate()
    {
        if (!IsPlaying || !driver.AlignmentReady) return;
        elapsed = Math.Min(elapsed + Time.fixedDeltaTime, Duration);
        SampleAndSubmit();
    }

    private void SampleAndSubmit()
    {
        while (frameCursor + 1 < frames.Length && frames[frameCursor + 1].Time <= elapsed)
            frameCursor++;
        Frame a = frames[frameCursor];
        Frame b = frames[Math.Min(frameCursor + 1, frames.Length - 1)];
        float blend = b.Time > a.Time ? Mathf.Clamp01((float)((elapsed - a.Time) / (b.Time - a.Time))) : 0;
        for (int i = 0; i < angles.Length; i++)
            angles[i] = Mathf.Lerp(a.joint_pos[i], b.joint_pos[i], blend);
        if (driver.SubmitLocal(Vector3.Lerp(a.Position, b.Position, blend),
                               Quaternion.Slerp(a.Rotation, b.Rotation, blend), angles) && elapsed >= Duration)
        {
            StopPlayback();
            PlaybackCompleted?.Invoke();
        }
    }
}
