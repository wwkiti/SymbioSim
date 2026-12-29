using System;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using Newtonsoft.Json.Linq;
using UnityEngine;
using Stopwatch = System.Diagnostics.Stopwatch;

public enum RobotDataState { Idle, WaitingFirstFrame, Receiving, Stalled, Holding, InvalidFrame }

[RequireComponent(typeof(S53PoseDriver)), DisallowMultipleComponent]
public sealed class RobotController : MonoBehaviour
{
    private const string DefaultHost = "192.168.31.230";
    private const int MaxLineBytes = 64 * 1024;
    public string host = DefaultHost;
    public int port = 10086;
    [SerializeField] private float connectTimeoutSeconds = 5f;
    [SerializeField] private float reconnectDelaySeconds = 1f;
    [SerializeField] private bool autoReconnect = true;
    [SerializeField, Min(.1f)] private float holdSeconds = .5f;
    [SerializeField, Min(.5f)] private float stallSeconds = 2f;
    [SerializeField] private EmbodiedARClient web;

    private S53PoseDriver driver;
    private Connection current;
    private bool paused;
    private double rateStart;
    private int applied, previousReceived;
    private double lastAppliedTime = -1;

    public RobotDataState DataState { get; private set; }
    public bool IsTcpConnected => current != null && current.Connected;
    public double LastValidFrameTime { get; private set; } = -1;
    public int LastAppliedFrameIndex { get; private set; } = -1;
    public float ReceivedFramesPerSecond { get; private set; }
    public float AppliedFramesPerSecond { get; private set; }
    public int InvalidFrameCount { get; private set; }
    public string LastError => driver != null && driver.ModelError != null ? driver.ModelError : current?.Error ?? "";
    public bool ModelReady => driver != null && driver.ModelReady;

    private static double Now => Stopwatch.GetTimestamp() / (double)Stopwatch.Frequency;

    // One isolated mailbox per connection generation. A retired thread has no
    // reference to the controller or the replacement generation's state.
    private sealed class Connection
    {
        internal readonly string Host;
        internal readonly int Port;
        internal readonly TimeSpan Timeout;
        internal readonly int DelayMs;
        internal readonly bool Reconnect;
        internal volatile bool Stopped, Finished, Connected;
        internal volatile string Error = "";
        internal TcpClient Socket;
        internal Frame Latest;
        internal int Valid, Invalid;
        internal double ConnectedAt, LastValid = -1, LastInvalid = -1;

        internal Connection(string host, int port, float timeout, float delay, bool reconnect)
        {
            Host = host;
            Port = port;
            Timeout = TimeSpan.FromSeconds(Math.Max(1, timeout));
            DelayMs = (int)Math.Max(100, delay * 1000);
            Reconnect = reconnect;
        }
    }

    private sealed class Frame
    {
        public int Index;
        public Vector3 Position;
        public Quaternion Rotation;
        public float[] Angles;
        public long Received;
    }

    public void ConfigureEndpoint(string ip, int tcpPort)
    {
        if (!KuavoNetworkSettings.ValidIp(ip) || !KuavoNetworkSettings.ValidPort(tcpPort))
            throw new ArgumentException("Invalid TCP endpoint.");
        if (host == ip && port == tcpPort) return;
        host = ip;
        port = tcpPort;
        if (current != null) RestartConnection();
    }

    private void Awake() => driver = GetComponent<S53PoseDriver>();
    private void OnEnable() => BeginConnection();
    private void OnDisable() => StopConnection();
    private void OnDestroy() => StopConnection();

    private void OnApplicationPause(bool pause)
    {
        paused = pause;
        if (pause) StopConnection();
        else BeginConnection();
    }

    public void BeginConnection()
    {
        if (paused || !isActiveAndEnabled || (current != null && !current.Finished)) return;
        if (!KuavoNetworkSettings.ValidIp(host) || !KuavoNetworkSettings.ValidPort(port))
            throw new ArgumentException("Invalid TCP endpoint.");
        var connection = new Connection(host, port, connectTimeoutSeconds, reconnectDelaySeconds, autoReconnect);
        current = connection;
        rateStart = Now;
        previousReceived = applied = 0;
        new Thread(() => ReceiveDataLoop(connection))
        {
            IsBackground = true,
            Name = "RobotController.TcpClient"
        }.Start();
    }

    public void StopConnection()
    {
        var old = current;
        current = null;
        if (old != null)
        {
            TcpClient socket;
            lock (old)
            {
                old.Stopped = true;
                old.Latest = null;
                socket = old.Socket;
                Monitor.PulseAll(old);
            }
            socket?.Close(); // Also interrupts a blocking Read or a pending connect.
        }
        if (driver != null) driver.HoldNetwork();
        DataState = RobotDataState.Idle;
        LastValidFrameTime = lastAppliedTime = -1;
        LastAppliedFrameIndex = -1;
        InvalidFrameCount = 0;
        ReceivedFramesPerSecond = AppliedFramesPerSecond = 0;
    }

    public void RestartConnection()
    {
        StopConnection();
        BeginConnection();
    }

    private static void ReceiveDataLoop(Connection connection)
    {
        try
        {
            while (!connection.Stopped)
            {
                try
                {
                    using (var client = new TcpClient { NoDelay = true })
                    {
                        lock (connection)
                        {
                            if (connection.Stopped) return;
                            connection.Socket = client;
                        }
                        if (!client.ConnectAsync(connection.Host, connection.Port).Wait(connection.Timeout))
                            throw new TimeoutException("TCP 连接超时");
                        lock (connection)
                        {
                            if (connection.Stopped) return;
                            connection.ConnectedAt = Now;
                            connection.LastValid = connection.LastInvalid = -1;
                            connection.Error = "";
                            connection.Connected = true;
                        }
                        ReadMessages(connection, client.GetStream());
                        connection.Error = "TCP 已断开";
                    }
                }
                catch (Exception e) { connection.Error = e.GetBaseException().Message; }
                finally
                {
                    lock (connection)
                    {
                        connection.Connected = false;
                        connection.Socket = null;
                        connection.Latest = null;
                    }
                }
                if (!connection.Reconnect) break;
                lock (connection)
                    if (!connection.Stopped) Monitor.Wait(connection, connection.DelayMs);
            }
        }
        finally { connection.Finished = true; }
    }

    private static void ReadMessages(Connection connection, NetworkStream stream)
    {
        // Model warm-up and VR-off periods may be silent indefinitely.
        var buffer = new byte[4096];
        var line = new byte[MaxLineBytes];
        var utf8 = new UTF8Encoding(false, true);
        int length = 0;
        bool discard = false;
        while (!connection.Stopped)
        {
            int count = stream.Read(buffer, 0, buffer.Length);
            if (count == 0) return;
            for (int i = 0; i < count && !connection.Stopped; i++)
            {
                if (buffer[i] != (byte)'\n')
                {
                    if (discard) continue;
                    if (length == line.Length)
                    {
                        discard = true;
                        Invalid(connection, "JSONL 超过 64 KiB");
                    }
                    else line[length++] = buffer[i];
                    continue;
                }
                if (!discard && length != 0)
                {
                    try
                    {
                        long received = Stopwatch.GetTimestamp();
                        var frame = Parse(utf8.GetString(line, 0, length));
                        frame.Received = received;
                        lock (connection)
                        {
                            if (connection.Stopped) return;
                            connection.Latest = frame;
                            connection.Valid++;
                            connection.LastValid = received / (double)Stopwatch.Frequency;
                            connection.Error = "";
                        }
                    }
                    catch (Exception e) { Invalid(connection, e.Message); }
                }
                discard = false;
                length = 0;
            }
        }
    }

    private static void Invalid(Connection connection, string error)
    {
        lock (connection)
        {
            connection.Error = error;
            connection.Invalid++;
            connection.LastInvalid = Now;
        }
    }

    private static float[] Values(JToken token, int count)
    {
        if (!(token is JArray array) || array.Count != count) throw new FormatException("S53 数组长度错误");
        var result = new float[count];
        for (int i = 0; i < count; i++)
        {
            if (array[i].Type != JTokenType.Float && array[i].Type != JTokenType.Integer)
                throw new FormatException("S53 数组必须为数值");
            result[i] = (float)array[i];
        }
        return result;
    }

    // s53-unity-jsonl-v1 already contains the absolute Unity world pose.
    private static Frame Parse(string line)
    {
        var data = JObject.Parse(line, new JsonLoadSettings { DuplicatePropertyNameHandling = DuplicatePropertyNameHandling.Error });
        if (data.Count != 4 || data["frame_index"]?.Type != JTokenType.Integer || (int)data["frame_index"] < 0)
            throw new FormatException("S53 协议字段或帧号错误");
        var p = Values(data["root_position_unity"], 3);
        var q = Values(data["root_rotation_unity_xyzw"], 4);
        var frame = new Frame
        {
            Index = (int)data["frame_index"],
            Position = new Vector3(p[0], p[1], p[2]),
            Rotation = new Quaternion(q[0], q[1], q[2], q[3]),
            Angles = Values(data["joint_angles_rad"], S53PoseDriver.JointNames.Length)
        };
        if (!S53PoseDriver.ValidPose(frame.Position, frame.Rotation, frame.Angles))
            throw new FormatException("S53 含无效位姿");
        return frame;
    }

    private void FixedUpdate()
    {
        Connection connection = current;
        if (connection == null) return;
        Frame frame;
        double connectedAt, invalidAt;
        int received;
        bool connected;
        lock (connection)
        {
            // Leave the newest sample in the single-slot mailbox during startup.
            // The normal age and tracking-space checks still apply on delivery.
            frame = driver.ModelReady && driver.AlignmentReady ? connection.Latest : null;
            if (frame != null || driver.LocalMode) connection.Latest = null;
            connected = connection.Connected;
            connectedAt = connection.ConnectedAt;
            invalidAt = connection.LastInvalid;
            LastValidFrameTime = connection.LastValid;
            InvalidFrameCount = connection.Invalid;
            received = connection.Valid;
        }
        double now = Now;
        if (now - rateStart >= 1)
        {
            ReceivedFramesPerSecond = (float)((received - previousReceived) / (now - rateStart));
            AppliedFramesPerSecond = (float)(applied / (now - rateStart));
            rateStart = now;
            previousReceived = received;
            applied = 0;
        }
        double age = now - (LastValidFrameTime < 0 ? connectedAt : LastValidFrameTime);
        if (!connected || age > holdSeconds) driver.HoldNetwork();
        if (!connected) DataState = RobotDataState.Idle;
        else if (!driver.ModelReady || driver.LocalMode || !driver.AlignmentReady) DataState = RobotDataState.Holding;
        else if (invalidAt > LastValidFrameTime && now - invalidAt < holdSeconds) DataState = RobotDataState.InvalidFrame;
        else if (age > stallSeconds && web != null && web.ExpectingFrames) DataState = RobotDataState.Stalled;
        else if (LastValidFrameTime < 0) DataState = RobotDataState.WaitingFirstFrame;
        else DataState = age > holdSeconds ? RobotDataState.Holding : RobotDataState.Receiving;

        if (frame == null || !connected || age > holdSeconds) return;
        float interval = (float)(LastValidFrameTime - lastAppliedTime);
        if (driver.SubmitNetwork(frame.Position, frame.Rotation, frame.Angles, frame.Received,
                                 interval > holdSeconds, interval))
        {
            lastAppliedTime = LastValidFrameTime;
            LastAppliedFrameIndex = frame.Index;
            applied++;
        }
    }
}
