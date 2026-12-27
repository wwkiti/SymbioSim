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

    /// <summary>Attach this component to one empty GameObject in the scene.</summary>
    public sealed class BodyTrackingUdpStreamer : MonoBehaviour
    {
        [Header("PICO body tracking")]
        public BodyJointSet jointSet = BodyJointSet.BODY_JOINT_SET_BODY_FULL_START;
        public bool startCalibrationApp = false;
        public bool simulateInEditor = true;

        [Header("UDP destination")]
        public string targetIp = "192.168.1.100";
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
        private float nextPoseLog;
        private float nextAlignmentLog;
        private int trackingSpaceEpoch = 1;
        private bool trackingOriginMonitoring;
        private bool hasTrackingOriginMode;
        private TrackingOriginModeFlags lastTrackingOriginMode;
        private readonly List<XRInputSubsystem> inputSubsystems = new List<XRInputSubsystem>();
        private bool sentAlignedFrame;
        private bool alignmentWasAvailable;

        private const int FragmentMagic = 0x50425333; // PBS3
        private const int MaxUdpPayload = 1200;
        private const int FragmentHeaderSize = 26; // <IiqiHHH
        private const int JointPayloadSize = 92; // <iid3f4f12f

        private void Start()
        {
            // Older scenes may have serialized the pre-BodyJointSet value 0.
            // It is not a valid BodyJointSet and makes the PICO runtime return
            // only the first 16 joints on some firmware versions.
            if (jointSet != BodyJointSet.BODY_JOINT_SET_BODY_START_WITHOUT_ARM &&
                jointSet != BodyJointSet.BODY_JOINT_SET_BODY_FULL_START)
            {
                Debug.LogWarning("[PicoBodyStream] Invalid joint set " + (int)jointSet +
                    "; using BODY_JOINT_SET_BODY_FULL_START (24 joints).");
                jointSet = BodyJointSet.BODY_JOINT_SET_BODY_FULL_START;
            }

            try
            {
                endpoint = new IPEndPoint(IPAddress.Parse(targetIp), targetPort);
                udp = new UdpClient();
                udp.Client.SendTimeout = 100;
            }
            catch (Exception e)
            {
                Debug.LogError("[PicoBodyStream] UDP configuration failed: " + e.Message);
                enabled = false;
                return;
            }

            if (Application.isEditor && simulateInEditor)
            {
                trackingStarted = true;
                Debug.Log("[PicoBodyStream] Editor simulation enabled.");
                return;
            }

            BeginTrackingSpaceMonitoring();

            bodyData = new BodyTrackingData
            {
                roleDatas = new BodyTrackingRoleData[(int)BodyTrackerRole.ROLE_NUM]
            };
            if (startCalibrationApp)
                PXR_MotionTracking.StartMotionTrackerCalibApp();

            var boneLength = new BodyTrackingBoneLength();
            int result = PXR_MotionTracking.StartBodyTracking(jointSet, boneLength);
            trackingStarted = result == 0;
            Debug.Log((trackingStarted ? "[PicoBodyStream] Body tracking started." :
                "[PicoBodyStream] Body tracking unavailable, result=" + result));
        }

        private void Update()
        {
            if (!trackingStarted || Time.unscaledTime < nextSend) return;
            if (!(Application.isEditor && simulateInEditor)) RefreshTrackingSpaceState();
            nextSend = Time.unscaledTime + 1f / Mathf.Max(1, sendRate);

            if (Application.isEditor && simulateInEditor)
            {
                Send(MakeSimulatedFrame());
                return;
            }

            if (!LabTrackingSpace.TryGetTrackingToLab(out Pose trackingToLab))
            {
                if (alignmentWasAvailable && sentAlignedFrame)
                    BumpTrackingSpaceEpoch("Laboratory anchor unavailable");
                alignmentWasAvailable = false;
                if (Time.unscaledTime >= nextAlignmentLog)
                {
                    nextAlignmentLog = Time.unscaledTime + 5f;
                    Debug.LogWarning("[PicoBodyStream] Laboratory anchor unavailable; pausing body frames.");
                }
                return;
            }

            alignmentWasAvailable = true;
            BodyFramePacket packet = ReadPicoFrame(trackingToLab);
            if (packet != null)
            {
                Send(packet);
                sentAlignedFrame = true;
            }
        }

        private BodyFramePacket ReadPicoFrame(Pose trackingToLab)
        {
            int stateResult = PXR_MotionTracking.GetBodyTrackingState(ref isTracking, ref trackingStatus);
            bool valid = stateResult == 0 && isTracking &&
                         trackingStatus.stateCode == BodyTrackingStatusCode.BT_VALID;
            if (!valid)
            {
                if (Time.unscaledTime >= nextStatusLog)
                {
                    nextStatusLog = Time.unscaledTime + 2f;
                    Debug.LogWarning("[PicoBodyStream] Body tracking not valid: " +
                        "stateResult=" + stateResult + ", isTracking=" + isTracking +
                        ", state=" + trackingStatus.stateCode +
                        ", message=" + trackingStatus.message);
                }
                return null;
            }

            var info = new BodyTrackingGetDataInfo { displayTime = 0 };
            if (PXR_MotionTracking.GetBodyTrackingData(ref info, ref bodyData) != 0) return null;

            if (bodyData.roleDatas != null && bodyData.roleDatas.Length > 0 &&
                Time.unscaledTime >= nextPoseLog)
            {
                nextPoseLog = Time.unscaledTime + 2f;
                var pelvis = bodyData.roleDatas[0];
                Debug.Log("[PicoBodyStream] Pelvis " +
                    "globalPos=(" + pelvis.globalPose.PosX + "," +
                        pelvis.globalPose.PosY + "," + pelvis.globalPose.PosZ + ") " +
                    "globalRot=(" + pelvis.globalPose.RotQx + "," +
                        pelvis.globalPose.RotQy + "," + pelvis.globalPose.RotQz + "," +
                        pelvis.globalPose.RotQw + ") " +
                    "localPos=(" + pelvis.localPose.PosX + "," +
                        pelvis.localPose.PosY + "," + pelvis.localPose.PosZ + ") " +
                    "localRot=(" + pelvis.localPose.RotQx + "," +
                        pelvis.localPose.RotQy + "," + pelvis.localPose.RotQz + "," +
                        pelvis.localPose.RotQw + ")");
            }

            if (bodyData.roleDatas == null) return null;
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
                    joints[i] = joint;
                }
            }
            return new BodyFramePacket { frame = frame++, tracking_space_epoch = trackingSpaceEpoch,
                timestampUtcTicks = DateTime.UtcNow.Ticks,
                jointCount = joints.Length, joints = joints };
        }

        private BodyFramePacket MakeSimulatedFrame()
        {
            int count = (int)BodyTrackerRole.ROLE_NUM;
            var joints = new JointPacket[count];
            for (int i = 0; i < count; i++)
            {
                float t = Time.unscaledTime + i * .17f;
                joints[i] = new JointPacket { role = i, action = 0, time = t,
                    position = new Vector3(Mathf.Sin(t) * .1f, 1f + i * .01f, Mathf.Cos(t) * .1f),
                    rotation = Quaternion.identity };
            }
            return new BodyFramePacket { frame = frame++, tracking_space_epoch = trackingSpaceEpoch,
                timestampUtcTicks = DateTime.UtcNow.Ticks,
                jointCount = count, joints = joints };
        }

        private void BeginTrackingSpaceMonitoring()
        {
            inputSubsystems.Clear();
            SubsystemManager.GetInstances(inputSubsystems);

            foreach (var subsystem in inputSubsystems)
            {
                if (subsystem == null || !subsystem.running) continue;
                subsystem.trackingOriginUpdated += OnTrackingOriginUpdated;
            }

            trackingOriginMonitoring = true;
        }

        private bool RefreshTrackingSpaceState()
        {
            if (!trackingOriginMonitoring) BeginTrackingSpaceMonitoring();

            bool hasRunningSubsystem = false;
            foreach (var subsystem in inputSubsystems)
            {
                if (subsystem != null && subsystem.running)
                {
                    hasRunningSubsystem = true;
                    break;
                }
            }
            if (!hasRunningSubsystem)
            {
                inputSubsystems.Clear();
                SubsystemManager.GetInstances(inputSubsystems);
                foreach (var subsystem in inputSubsystems)
                {
                    if (subsystem == null || !subsystem.running) continue;
                    subsystem.trackingOriginUpdated += OnTrackingOriginUpdated;
                }
            }

            bool foundRunningSubsystem = false;
            bool floorOrigin = false;
            foreach (var subsystem in inputSubsystems)
            {
                if (subsystem == null || !subsystem.running) continue;
                foundRunningSubsystem = true;
                var mode = subsystem.GetTrackingOriginMode();
                if (mode != TrackingOriginModeFlags.Unknown)
                {
                    if (!hasTrackingOriginMode)
                    {
                        lastTrackingOriginMode = mode;
                        hasTrackingOriginMode = true;
                    }
                    else if (lastTrackingOriginMode != mode)
                    {
                        lastTrackingOriginMode = mode;
                        LabTrackingSpace.Invalidate();
                        BumpTrackingSpaceEpoch("Tracking Origin mode changed");
                        return false;
                    }

                    if ((mode & TrackingOriginModeFlags.Floor) != 0) floorOrigin = true;
                }
            }

            if (!foundRunningSubsystem || !floorOrigin)
                return false;

            return true;
        }

        private void OnTrackingOriginUpdated(XRInputSubsystem subsystem)
        {
            LabTrackingSpace.Invalidate();
            BumpTrackingSpaceEpoch("XR tracking origin updated");
        }

        private void BumpTrackingSpaceEpoch(string reason)
        {
            trackingSpaceEpoch = trackingSpaceEpoch == int.MaxValue ? 1 : trackingSpaceEpoch + 1;
            Debug.LogWarning("[PicoBodyStream] Tracking space epoch changed to " +
                trackingSpaceEpoch + ": " + reason + ". Waiting for anchor alignment.");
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

        private void Send(BodyFramePacket packet)
        {
            try
            {
                if (sendJson)
                {
                    byte[] json = System.Text.Encoding.UTF8.GetBytes(JsonUtility.ToJson(packet));
                    if (json.Length > MaxUdpPayload)
                        Debug.LogWarning("[PicoBodyStream] JSON packet exceeds MTU; use binary mode for body frames.");
                    udp.Send(json, json.Length, endpoint);
                    return;
                }

                SendBinaryFrame(packet);
            }
            catch (Exception e) { Debug.LogWarning("[PicoBodyStream] UDP send failed: " + e.Message); }
        }

        private void SendBinaryFrame(BodyFramePacket packet)
        {
            int jointsPerFragment = Mathf.Max(1, (MaxUdpPayload - FragmentHeaderSize) / JointPayloadSize);
            int fragmentCount = Mathf.CeilToInt((float)packet.jointCount / jointsPerFragment);

            for (int fragmentIndex = 0; fragmentIndex < fragmentCount; fragmentIndex++)
            {
                int start = fragmentIndex * jointsPerFragment;
                int count = Mathf.Min(jointsPerFragment, packet.jointCount - start);
                byte[] bytes = PackFragment(packet, start, count, fragmentIndex, fragmentCount);
                udp.Send(bytes, bytes.Length, endpoint);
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

        private static byte[] Pack(BodyFramePacket packet)
        {
            using (var ms = new MemoryStream()) using (var bw = new BinaryWriter(ms))
            {
                bw.Write(0x50425331); // PBS1
                bw.Write(packet.frame); bw.Write(packet.timestampUtcTicks); bw.Write(packet.jointCount);
                foreach (var j in packet.joints)
                    WriteJoint(bw, j);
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

        private void OnDestroy()
        {
            if (trackingOriginMonitoring)
            {
                foreach (var subsystem in inputSubsystems)
                {
                    if (subsystem != null) subsystem.trackingOriginUpdated -= OnTrackingOriginUpdated;
                }
            }
            if (trackingStarted && !(Application.isEditor && simulateInEditor)) PXR_MotionTracking.StopBodyTracking();
            udp?.Close(); udp?.Dispose();
        }
    }
}
