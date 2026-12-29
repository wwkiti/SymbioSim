using System;
using System.Net;
using System.Net.Sockets;
using System.IO;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.XR;
using Unity.XR.PXR;

namespace PicoBodyStream
{
    [Serializable]
    public struct JointPacket
    {
        public int role;
        public int action;
        public double time;
        public Vector3 position;
        public Quaternion rotation;
        public Vector3 velocity;
        public Vector3 acceleration;
        public Vector3 angularVelocity;
        public Vector3 angularAcceleration;
    }

    [Serializable]
    public class BodyFramePacket
    {
        public int frame;
        public int tracking_space_epoch;
        public long timestampUtcTicks;
        public int jointCount;
        public JointPacket[] joints;
    }

    public enum BodyStreamState { Stopped, Starting, WaitingForAnchor, WaitingForCalibration, Invalid, Valid, Error }

    [DisallowMultipleComponent]
    public sealed class BodyTrackingUdpStreamer : MonoBehaviour
    {
        [Header("PICO body tracking")]
        public BodyJointSet jointSet = BodyJointSet.BODY_JOINT_SET_BODY_FULL_START;
        public bool startCalibrationApp = false;
        public bool simulateInEditor = true;

        [Header("UDP destination")]
        public string targetIp = "192.168.31.230";
        public int targetPort = 10086;
        [Range(1, 120)] public int sendRate = 60;
        public bool sendJson = false;
        public bool logStatus = true;

        private UdpClient udp;
        private IPEndPoint endpoint;
        private BodyTrackingData bodyData;
        private BodyTrackingStatus trackingStatus;
        private bool isTracking;
        private bool trackingStarted;
        private int frame;
        private float nextSend;
        private float nextStatusLog;
        private float retryAt;
        private float nextSocketRetry;
        private float rateStart;
        private int successfulFrames;
        private bool paused;
        private bool calibrationRequested;
        private float inactiveSince = -1;
        private bool epochChangePending = true;
        private bool sentAlignedFrame;
        private bool Simulated => Application.isEditor && simulateInEditor;
        public BodyStreamState TrackingState { get; private set; }
        public float LastSuccessfulSendTime { get; private set; } = -1f;
        public float SentFramesPerSecond { get; private set; }
        public int CurrentEpoch { get; private set; }

        private bool hasTrackingOriginMode;
        private TrackingOriginModeFlags lastTrackingOriginMode;
        private readonly List<XRInputSubsystem> inputSubsystems = new List<XRInputSubsystem>();

        private const int FragmentMagic = 0x50425333; // PBS3
        private const int MaxUdpPayload = 1200;
        private const int FragmentHeaderSize = 26; // <IiqiHHH
        private const int JointPayloadSize = 92; // <iid3f4f12f

        public void ConfigureEndpoint(string ip, int port)
        {
            if (!IPAddress.TryParse(ip, out var address) || address.AddressFamily != AddressFamily.InterNetwork ||
                port < 1 || port > 65535) throw new ArgumentException("Invalid UDP endpoint.");
            if (targetIp == ip && targetPort == port) return;
            targetIp = ip;
            targetPort = port;
            LastSuccessfulSendTime = -1f;
            SentFramesPerSecond = successfulFrames = 0;
            rateStart = Time.unscaledTime;
            nextSocketRetry = 0;
            if (udp != null) RebuildUdpClient();
        }

        private void RebuildUdpClient()
        {
            udp?.Close();
            udp = null;
            try
            {
                endpoint = new IPEndPoint(IPAddress.Parse(targetIp), targetPort);
                udp = new UdpClient();
                udp.Client.SendTimeout = 100;
            }
            catch (Exception e) { SocketFailed(e); }
        }

        private void SocketFailed(Exception error)
        {
            udp?.Close();
            udp = null;
            nextSocketRetry = Time.unscaledTime + 2f;
            ReportError(error.Message);
        }

        private void ReportError(string message)
        {
            TrackingState = BodyStreamState.Error;
            if (!logStatus || Time.unscaledTime < nextStatusLog) return;
            nextStatusLog = Time.unscaledTime + 5f;
            Debug.LogWarning("[PicoBodyStream] " + message);
        }

        private void OnEnable()
        {
            LabTrackingSpace.Invalidated += OnAlignmentLost;
            epochChangePending = true;
            rateStart = Time.unscaledTime;
            retryAt = nextSocketRetry = nextSend = 0;
        }

        private void OnAlignmentLost()
        {
            if (sentAlignedFrame) epochChangePending = true;
        }

        private bool TryStartTracking()
        {
            if (trackingStarted) return true;
            if (Time.unscaledTime < retryAt) return false;
            retryAt = Time.unscaledTime + 2f;
            TrackingState = BodyStreamState.Starting;
            if (Simulated)
            {
                trackingStarted = true;
                return true;
            }
            try
            {
                bool supported = false;
                if (PXR_MotionTracking.GetBodyTrackingSupported(ref supported) != 0 || !supported)
                {
                    ReportError("Body tracking unavailable. Retrying.");
                    return false;
                }
                if (startCalibrationApp && !calibrationRequested)
                {
                    calibrationRequested = true;
                    PXR_MotionTracking.StartMotionTrackerCalibApp();
                }
                // Older scenes may still serialize an obsolete joint set.
                jointSet = BodyJointSet.BODY_JOINT_SET_BODY_FULL_START;
                bodyData = new BodyTrackingData
                {
                    roleDatas = new BodyTrackingRoleData[(int)BodyTrackerRole.ROLE_NUM]
                };
                int result = PXR_MotionTracking.StartBodyTracking(jointSet, new BodyTrackingBoneLength());
                trackingStarted = result == 0;
                if (!trackingStarted) ReportError("StartBodyTracking failed: " + result);
            }
            catch (Exception e) { ReportError(e.Message); }
            return trackingStarted;
        }

        private void Update()
        {
            if (paused) return;
            float now = Time.unscaledTime;
            if (now - rateStart >= 1f)
            {
                SentFramesPerSecond = successfulFrames / (now - rateStart);
                successfulFrames = 0;
                rateStart = now;
            }
            if (now < nextSend) return;
            float interval = 1f / Mathf.Clamp(sendRate, 1, 120);
            nextSend = Mathf.Max(nextSend + interval, now);
            if (sendJson)
            {
                ReportError("This receiver requires binary PBS3. Disable sendJson.");
                return;
            }
            if (!Simulated && !RefreshTrackingSpaceState())
            {
                LabTrackingSpace.Invalidate();
                TrackingState = BodyStreamState.WaitingForAnchor;
                return;
            }
            if (!TryStartTracking()) return;
            if (!LabTrackingSpace.TryGetTrackingToLab(out Pose trackingToLab))
            {
                TrackingState = BodyStreamState.WaitingForAnchor;
                return;
            }
            if (udp == null && now >= nextSocketRetry) RebuildUdpClient();
            if (udp == null) return;

            BodyFramePacket packet;
            try { packet = Simulated ? MakeSimulatedFrame(trackingToLab) : ReadPicoFrame(trackingToLab); }
            catch (Exception e)
            {
                RestartTracking(e.Message);
                return;
            }
            if (packet == null) return;
            if (epochChangePending)
            {
                try { CurrentEpoch = TrackingSpaceEpoch.Allocate(); }
                catch (Exception e)
                {
                    ReportError("Cannot persist PBS3 epoch: " + e.Message);
                    nextSend = now + 5f;
                    return;
                }
                epochChangePending = false;
                sentAlignedFrame = false;
                frame = 0;
            }
            packet.tracking_space_epoch = CurrentEpoch;
            packet.frame = frame++;
            if (frame == int.MaxValue) epochChangePending = true;
            if (!TrySendFrame(packet)) return;
            sentAlignedFrame = true;
            LastSuccessfulSendTime = now;
            successfulFrames++;
            TrackingState = BodyStreamState.Valid;
        }

        private void RestartTracking(string reason)
        {
            StopTracking();
            retryAt = Time.unscaledTime + 2f;
            ReportError(reason);
        }

        private BodyFramePacket ReadPicoFrame(Pose trackingToLab)
        {
            int result = PXR_MotionTracking.GetBodyTrackingState(ref isTracking, ref trackingStatus);
            if (result != 0)
            {
                RestartTracking("GetBodyTrackingState failed: " + result);
                return null;
            }
            if (trackingStatus.stateCode != BodyTrackingStatusCode.BT_VALID &&
                trackingStatus.message == BodyTrackingMessage.BT_MESSAGE_TRACKER_NOT_CALIBRATED)
            {
                inactiveSince = -1;
                TrackingState = BodyStreamState.WaitingForCalibration;
                return null;
            }
            if (!isTracking || trackingStatus.stateCode != BodyTrackingStatusCode.BT_VALID)
            {
                TrackingState = BodyStreamState.Invalid;
                if (isTracking) inactiveSince = -1;
                else if (inactiveSince < 0) inactiveSince = Time.unscaledTime;
                else if (Time.unscaledTime - inactiveSince >= 3f) RestartTracking("Tracking service inactive.");
                return null;
            }
            inactiveSince = -1;
            var info = new BodyTrackingGetDataInfo { displayTime = 0 };
            if (PXR_MotionTracking.GetBodyTrackingData(ref info, ref bodyData) != 0 ||
                bodyData.roleDatas == null || bodyData.roleDatas.Length != 24)
            {
                RestartTracking("Expected a full 24-joint frame.");
                return null;
            }
            var joints = new JointPacket[bodyData.roleDatas.Length];
            unsafe
            {
                for (int i = 0; i < joints.Length; i++)
                {
                    var src = bodyData.roleDatas[i];
                    // Convert tracking-space poses and vectors into the fixed
                    // laboratory coordinate frame before serializing.
                    // The role field is not reliably populated on all SDK/runtime versions,
                    // so use the documented ROLE enum order from the array index.
                    joints[i] = MakeJoint((BodyTrackerRole)i, src.bodyAction, src.localPose,
                        new Vector3((float)src.velo[0], (float)src.velo[1], (float)src.velo[2]),
                        new Vector3((float)src.acce[0], (float)src.acce[1], (float)src.acce[2]),
                        new Vector3((float)src.wvelo[0], (float)src.wvelo[1], (float)src.wvelo[2]),
                        new Vector3((float)src.wacce[0], (float)src.wacce[1], (float)src.wacce[2]));
                    JointPacket joint = joints[i];
                    joint.position = trackingToLab.rotation * joint.position + trackingToLab.position;
                    joint.rotation = trackingToLab.rotation * joint.rotation;
                    joint.velocity = trackingToLab.rotation * joint.velocity;
                    joint.acceleration = trackingToLab.rotation * joint.acceleration;
                    joint.angularVelocity = trackingToLab.rotation * joint.angularVelocity;
                    joint.angularAcceleration = trackingToLab.rotation * joint.angularAcceleration;
                    if (!Finite(joint.position) || !Finite(joint.velocity) || !Finite(joint.acceleration) ||
                        !Finite(joint.angularVelocity) || !Finite(joint.angularAcceleration) ||
                        double.IsNaN(joint.time) || double.IsInfinity(joint.time) ||
                        !(Quaternion.Dot(joint.rotation, joint.rotation) > 1e-8f) ||
                        float.IsInfinity(Quaternion.Dot(joint.rotation, joint.rotation)))
                    {
                        TrackingState = BodyStreamState.Invalid;
                        return null;
                    }
                    joints[i] = joint;
                }
            }
            return new BodyFramePacket {
                timestampUtcTicks = DateTime.UtcNow.Ticks,
                jointCount = joints.Length, joints = joints };
        }

        private BodyFramePacket MakeSimulatedFrame(Pose trackingToLab)
        {
            int count = (int)BodyTrackerRole.ROLE_NUM;
            var joints = new JointPacket[count];
            for (int i = 0; i < count; i++)
            {
                float t = Time.unscaledTime + i * .17f;
                joints[i] = new JointPacket { role = i, action = 0, time = t,
                    position = trackingToLab.position + trackingToLab.rotation *
                        new Vector3(Mathf.Sin(t) * .1f, 1f + i * .01f, Mathf.Cos(t) * .1f),
                    rotation = trackingToLab.rotation };
            }
            return new BodyFramePacket {
                timestampUtcTicks = DateTime.UtcNow.Ticks,
                jointCount = count, joints = joints };
        }

        private static bool Finite(Vector3 v) => !float.IsNaN(v.sqrMagnitude) && !float.IsInfinity(v.sqrMagnitude);

        private bool RefreshTrackingSpaceState()
        {
            if (!inputSubsystems.Exists(s => s != null && s.running))
            {
                UnsubscribeOrigins();
                SubsystemManager.GetInstances(inputSubsystems);
                foreach (var subsystem in inputSubsystems)
                    if (subsystem != null) subsystem.trackingOriginUpdated += OnTrackingOriginUpdated;
            }
            foreach (var subsystem in inputSubsystems)
            {
                if (subsystem == null || !subsystem.running) continue;
                var mode = subsystem.GetTrackingOriginMode();
                if (hasTrackingOriginMode && mode != lastTrackingOriginMode)
                    OnTrackingOriginUpdated(subsystem);
                lastTrackingOriginMode = mode;
                hasTrackingOriginMode = true;
                return (mode & TrackingOriginModeFlags.Floor) != 0;
            }
            return false;
        }

        private void OnTrackingOriginUpdated(XRInputSubsystem subsystem)
        {
            epochChangePending = true;
            LabTrackingSpace.Invalidate();
        }

        private void UnsubscribeOrigins()
        {
            foreach (var subsystem in inputSubsystems)
                if (subsystem != null) subsystem.trackingOriginUpdated -= OnTrackingOriginUpdated;
            inputSubsystems.Clear();
            hasTrackingOriginMode = false;
        }

        private static JointPacket MakeJoint(BodyTrackerRole role, BodyActionList action,
            BodyTrackerTransPose pose, Vector3 velocity, Vector3 acceleration,
            Vector3 angularVelocity, Vector3 angularAcceleration)
        {
            return new JointPacket { role = (int)role, action = (int)action, time = pose.TimeStamp,
                position = new Vector3((float)pose.PosX, (float)pose.PosY, (float)pose.PosZ),
                rotation = new Quaternion((float)pose.RotQx, (float)pose.RotQy, (float)pose.RotQz, (float)pose.RotQw),
                velocity = velocity, acceleration = acceleration, angularVelocity = angularVelocity,
                angularAcceleration = angularAcceleration };
        }

        private bool TrySendFrame(BodyFramePacket packet)
        {
            try
            {
                const int perFragment = (MaxUdpPayload - FragmentHeaderSize) / JointPayloadSize;
                const int fragments = 2;
                if (packet.jointCount != fragments * perFragment) return false;
                for (int i = 0; i < fragments; i++)
                {
                    byte[] bytes = PackFragment(packet, i * perFragment, perFragment, i, fragments);
                    if (udp.Send(bytes, bytes.Length, endpoint) != bytes.Length)
                        throw new IOException("Incomplete PBS3 datagram.");
                }
                return true;
            }
            catch (Exception e)
            {
                SocketFailed(e);
                return false;
            }
        }

        private static byte[] PackFragment(BodyFramePacket packet, int start, int count,
            int fragmentIndex, int fragmentCount)
        {
            using (var ms = new MemoryStream()) using (var bw = new BinaryWriter(ms))
            {
                bw.Write(FragmentMagic);
                bw.Write(packet.frame);
                bw.Write(packet.timestampUtcTicks);
                bw.Write(packet.tracking_space_epoch);
                bw.Write((ushort)fragmentIndex);
                bw.Write((ushort)fragmentCount);
                bw.Write((ushort)count);

                for (int i = start; i < start + count; i++)
                    WriteJoint(bw, packet.joints[i]);

                return ms.ToArray();
            }
        }

        private static void WriteJoint(BinaryWriter bw, JointPacket j)
        {
            bw.Write(j.role); bw.Write(j.action); bw.Write(j.time);
            Write(bw, j.position); Write(bw, j.rotation); Write(bw, j.velocity);
            Write(bw, j.acceleration); Write(bw, j.angularVelocity); Write(bw, j.angularAcceleration);
        }

        private static void Write(BinaryWriter bw, Vector3 v) { bw.Write(v.x); bw.Write(v.y); bw.Write(v.z); }
        private static void Write(BinaryWriter bw, Quaternion q) { bw.Write(q.x); bw.Write(q.y); bw.Write(q.z); bw.Write(q.w); }

        private void StopTracking()
        {
            UnsubscribeOrigins();
            if (trackingStarted && !Simulated)
            {
                try { PXR_MotionTracking.StopBodyTracking(); }
                catch (Exception e) { ReportError(e.Message); }
            }
            inactiveSince = -1;
            trackingStarted = false;
            TrackingState = BodyStreamState.Stopped;
        }

        private void Shutdown()
        {
            StopTracking();
            udp?.Close();
            udp = null;
            SentFramesPerSecond = successfulFrames = 0;
        }

        private void OnApplicationPause(bool pause)
        {
            if (paused == pause) return;
            paused = pause;
            epochChangePending = true;
            LabTrackingSpace.Invalidate();
            if (pause) Shutdown();
            else
            {
                rateStart = Time.unscaledTime;
                nextSend = retryAt = nextSocketRetry = 0;
            }
        }

        private void OnDisable()
        {
            LabTrackingSpace.Invalidated -= OnAlignmentLost;
            Shutdown();
        }
    }
}
