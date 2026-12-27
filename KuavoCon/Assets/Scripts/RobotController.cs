using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Newtonsoft.Json;
using UnityEngine;

public class RobotController : MonoBehaviour
{
    private const string DefaultHost = "192.168.1.100";
    private const int DefaultPort = 10086;
    private const int ReadBufferSize = 4096;

    [Header("Robot TCP service")]
    [SerializeField] public string host = DefaultHost;
    [SerializeField] public int port = DefaultPort;
    [SerializeField] private float connectTimeoutSeconds = 5f;
    [SerializeField] private float reconnectDelaySeconds = 1f;
    [SerializeField] private bool autoReconnect = true;

    private TcpClient client;
    private NetworkStream stream;
    private readonly object connectionLock = new object();
    private Thread messageGettingThread;
    private bool networkStarted;
    private volatile bool isRunning;

    private string latestS53Message;
    private readonly ConcurrentQueue<string> statusMessages = new ConcurrentQueue<string>();

    private ArticulationBody[] joints;
    private ArticulationBody rootbody;

    /// <summary>
    /// Starts the TCP client when the robot is enabled.
    /// </summary>
    public void BeginConnection()
    {
        if (networkStarted)
            return;

        networkStarted = true;
        isRunning = true;
        messageGettingThread = new Thread(ReceiveDataLoop)
        {
            IsBackground = true,
            Name = "RobotController.TcpClient"
        };
        messageGettingThread.Start();
    }

    private void OnEnable()
    {
        BeginConnection();
    }

    private void Start()
    {
        BeginConnection();

        try
        {
            InitializeS53Model();
        }
        catch (Exception e)
        {
            // The TCP client has already started. Keep the connection alive and
            // expose the model-side error instead of silently losing the request.
            PublishStatus("机器人模型初始化失败: " + e.Message, true);
        }
    }

    private void InitializeS53Model()
    {
        var byName = new Dictionary<string, ArticulationBody>(StringComparer.Ordinal);
        foreach (ArticulationBody body in GetComponentsInChildren<ArticulationBody>())
        {
            if (body.isRoot) rootbody = body;
            if (body.dofCount == 1) byName.Add(body.name, body);
            body.useGravity = false;
            body.jointFriction = 0;
        }
        var mappedJoints = new ArticulationBody[S53JsonMotionPlayer.JointNames.Length];
        for (int i = 0; i < mappedJoints.Length; i++)
        {
            string linkName = S53JsonMotionPlayer.JointNames[i].Replace("_joint", "_link");
            if (!byName.TryGetValue(linkName, out mappedJoints[i]))
                throw new InvalidOperationException("S53 模型缺少可驱动关节：" + linkName);
        }
        if (rootbody == null || !rootbody.isRoot)
            throw new InvalidOperationException("S53 模型缺少底座。");
        foreach (Collider collider in GetComponentsInChildren<Collider>()) collider.enabled = false;
        rootbody.immovable = true;
        joints = mappedJoints;
        Time.fixedDeltaTime = 1.0f / 50.0f;
    }

    private void Update()
    {
        while (statusMessages.TryDequeue(out string status))
            Debug.Log(status);
    }

    private void ReceiveDataLoop()
    {
        while (isRunning)
        {
            TcpClient localClient = null;
            NetworkStream localStream = null;

            try
            {
                ValidateEndpoint();
                string endpoint = host.Trim() + ":" + port;
                PublishStatus("正在连接 TCP " + endpoint + " ...");

                localClient = new TcpClient();
                localClient.NoDelay = true;

                Task connectTask = localClient.ConnectAsync(host.Trim(), port);
                TimeSpan timeout = TimeSpan.FromSeconds(Math.Max(1.0, connectTimeoutSeconds));
                if (!connectTask.Wait(timeout))
                {
                    CloseConnection(localClient, null);
                    localClient = null;
                    throw new TimeoutException("连接超时（" + timeout.TotalSeconds.ToString("0.#", CultureInfo.InvariantCulture) + " 秒）");
                }

                if (connectTask.IsFaulted)
                    throw connectTask.Exception == null
                        ? new SocketException((int)SocketError.ConnectionRefused)
                        : connectTask.Exception.GetBaseException();

                if (!isRunning)
                    break;

                localStream = localClient.GetStream();
                // The server may spend several seconds preparing the first
                // inference frame. A short receive timeout would make Unity
                // close an otherwise healthy connection and cause BrokenPipe
                // on the server when it sends that first frame.
                SetActiveConnection(localClient, localStream);
                PublishStatus("TCP 已连接: " + endpoint);

                ReadMessages(localStream);

                if (isRunning)
                    PublishStatus("TCP 连接已断开，准备重连。", true);
            }
            catch (Exception e)
            {
                if (isRunning)
                    PublishStatus("TCP 连接失败 " + host + ":" + port + "：" + GetExceptionMessage(e), true);
            }
            finally
            {
                ClearActiveConnection(localClient, localStream);
                CloseConnection(localClient, localStream);
            }

            if (!isRunning || !autoReconnect)
                break;

            WaitBeforeReconnect();
        }
    }

    private void ValidateEndpoint()
    {
        if (string.IsNullOrWhiteSpace(host))
            throw new ArgumentException("服务器 IP 为空。", nameof(host));
        if (port < 1 || port > 65535)
            throw new ArgumentOutOfRangeException(nameof(port), port, "端口必须在 1~65535 范围内。 ");
    }

    private void ReadMessages(NetworkStream localStream)
    {
        byte[] buffer = new byte[ReadBufferSize];
        StringBuilder pending = new StringBuilder();

        while (isRunning)
        {
            int bytesRead;
            try
            {
                // Read() is used directly. DataAvailable is only a snapshot and
                // can race with the remote sender, causing needless polling.
                bytesRead = localStream.Read(buffer, 0, buffer.Length);
            }
            catch (IOException e)
            {
                if (!isRunning)
                    return;

                SocketException socketException = e.InnerException as SocketException;
                if (socketException != null && socketException.SocketErrorCode == SocketError.TimedOut)
                    continue;
                throw;
            }

            if (bytesRead <= 0)
                return;

            pending.Append(Encoding.UTF8.GetString(buffer, 0, bytesRead));
            while (TryExtractMessage(pending, out string message))
            {
                if (message.Length == 0)
                    continue;

                Interlocked.Exchange(ref latestS53Message, message);
            }
        }
    }

    private static bool TryExtractMessage(StringBuilder pending, out string message)
    {
        message = null;
        if (pending.Length == 0)
            return false;

        string content = pending.ToString();
        int newlineIndex = content.IndexOf('\n');
        if (newlineIndex < 0) return false;
        int endIndex = newlineIndex + 1;

        message = content.Substring(0, endIndex).Trim();
        pending.Remove(0, endIndex);
        return true;
    }

    private void SetActiveConnection(TcpClient activeClient, NetworkStream activeStream)
    {
        lock (connectionLock)
        {
            client = activeClient;
            stream = activeStream;
            Interlocked.Exchange(ref latestS53Message, null);
        }
    }

    private void ClearActiveConnection(TcpClient activeClient, NetworkStream activeStream)
    {
        lock (connectionLock)
        {
            if (ReferenceEquals(client, activeClient))
            {
                client = null;
                stream = null;
            }
        }
    }

    private void CloseActiveConnection()
    {
        TcpClient activeClient;
        NetworkStream activeStream;
        lock (connectionLock)
        {
            activeClient = client;
            activeStream = stream;
            client = null;
            stream = null;
        }

        CloseConnection(activeClient, activeStream);
    }

    private static void CloseConnection(TcpClient tcpClient, NetworkStream networkStream)
    {
        try { networkStream?.Close(); } catch { }
        try { tcpClient?.Close(); } catch { }
    }

    private void WaitBeforeReconnect()
    {
        int remainingMilliseconds = (int)Math.Max(100.0, reconnectDelaySeconds * 1000.0);
        while (isRunning && remainingMilliseconds > 0)
        {
            int sleepMilliseconds = Math.Min(remainingMilliseconds, 100);
            Thread.Sleep(sleepMilliseconds);
            remainingMilliseconds -= sleepMilliseconds;
        }
    }

    private static string GetExceptionMessage(Exception exception)
    {
        Exception current = exception;
        while (current.InnerException != null)
            current = current.InnerException;
        return current.Message;
    }

    private void PublishStatus(string message, bool isError = false)
    {
        statusMessages.Enqueue((isError ? "[错误] " : "") + message);
    }

    private void FixedUpdate()
    {
        if (joints == null || rootbody == null) return;
        string latest = Interlocked.Exchange(ref latestS53Message, null);
        if (latest == null) return;
        try { ApplyS53Message(latest); }
        catch (Exception e) { PublishStatus("机器人数据解析失败: " + e.Message, true); }
    }

    [Serializable]
    private sealed class S53Frame
    {
        public int? frame_index;
        public float[] root_position_unity;
        public float[] root_rotation_unity_xyzw;
        public float[] joint_angles_rad;
    }

    private static void ValidateS53Values(float[] values, int length, string name)
    {
        if (values == null || values.Length != length)
            throw new FormatException(name + " 长度必须为 " + length);
        foreach (float value in values)
            if (float.IsNaN(value) || float.IsInfinity(value))
                throw new FormatException(name + " 包含无效数值");
    }

    private void ApplyS53Message(string message)
    {
        S53Frame frame = JsonConvert.DeserializeObject<S53Frame>(message);
        if (frame == null || !frame.frame_index.HasValue || frame.frame_index.Value < 0)
            throw new FormatException("frame_index 必须是非负整数");
        ValidateS53Values(frame.root_position_unity, 3, "root_position_unity");
        ValidateS53Values(frame.root_rotation_unity_xyzw, 4, "root_rotation_unity_xyzw");
        ValidateS53Values(frame.joint_angles_rad, joints.Length, "joint_angles_rad");
        float[] q = frame.root_rotation_unity_xyzw;
        Quaternion rotation = new Quaternion(q[0], q[1], q[2], q[3]);
        float norm = Mathf.Sqrt(Quaternion.Dot(rotation, rotation));
        if (norm < 0.000001f || float.IsInfinity(norm))
            throw new FormatException("底座四元数无效");
        rotation = new Quaternion(q[0] / norm, q[1] / norm, q[2] / norm, q[3] / norm);

        for (int i = 0; i < joints.Length; i++)
        {
            float angle = frame.joint_angles_rad[i];
            ArticulationDrive drive = joints[i].xDrive;
            drive.target = angle * Mathf.Rad2Deg;
            drive.targetVelocity = 0;
            joints[i].xDrive = drive;
            joints[i].jointPosition = new ArticulationReducedSpace(angle);
            joints[i].jointVelocity = new ArticulationReducedSpace(0);
        }
        float[] p = frame.root_position_unity;
        rootbody.TeleportRoot(new Vector3(p[0], p[1], p[2]), rotation);
        rootbody.velocity = Vector3.zero;
        rootbody.angularVelocity = Vector3.zero;
    }

    private void OnDestroy()
    {
        isRunning = false;
        CloseActiveConnection();

        if (messageGettingThread != null && messageGettingThread != Thread.CurrentThread)
        {
            messageGettingThread.Join(1000);
            messageGettingThread = null;
        }
    }

}
