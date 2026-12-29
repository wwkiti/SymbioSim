using System;
using System.Text;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;
using UnityEngine.Networking;

[DisallowMultipleComponent]
public sealed class EmbodiedARClient : MonoBehaviour
{
    public static readonly string[] DefaultActions =
    {
        "Handshake", "Push", "Be pushed", "Hug", "Wave", "Bend", "Link arms",
        "High-five", "Touch head", "Be touched on the head", "Block", "Be blocked", "Pull", "Be pulled"
    };

    [SerializeField] private S53PoseDriver driver;
    [SerializeField, Range(.5f, 1f)] private float pollInterval = .75f;

    private string endpoint;
    private int webPort;
    private UnityWebRequest request;
    private string operation;
    private int TimeoutSeconds => operation == "status" ? 2 : 4;
    private string TimeoutMessage => $"HTTP {webPort} 超时，请检查网络或防火墙";
    private long requestTime;
    private bool vrDisabled;
    private const string OldServer = "PC 端服务版本较旧，请重启 Web 服务";
    private float nextPoll, started, lastStatus = -10;
    private bool paused;
    private long? generation;
    private float commandErrorUntil;
    private string commandError;

    public bool HasStatus => Time.unscaledTime - lastStatus < 3f;
    public bool Busy => request != null && operation != "status";
    public string[] Actions { get; private set; } = DefaultActions;
    public bool VrEnabled { get; private set; }
    public bool InferenceEnabled { get; private set; }
    public bool ExpectingFrames { get; private set; }
    public string Phase { get; private set; }
    public string ActionName { get; private set; }
    public string Mode { get; private set; }
    public float Fps { get; private set; }
    public int? HumanEpoch { get; private set; }
    public float? HumanAgeMs { get; private set; }
    public string Error { get; private set; }
    public string StatusError { get; private set; }
    public string CommandError => Time.unscaledTime < commandErrorUntil ? commandError : null;
    public event Action StateChanged;

    public void ConfigureEndpoint(string ip, int port)
    {
        string url = $"http://{ip}:{port}/api/inference/";
        if (endpoint == url) return;
        Cancel();
        endpoint = url;
        webPort = port;
        generation = null;
        vrDisabled = false;
        HumanEpoch = null;
        HumanAgeMs = null;
        Actions = DefaultActions;
        commandErrorUntil = 0;
    }

    private void Cancel()
    {
        if (request != null)
        {
            request.Abort();
            request.Dispose();
            request = null;
        }
        lastStatus = -10;
        StatusError = null;
        ExpectingFrames = false;
        nextPoll = 0;
    }

    private void OnDisable() => Cancel();

    private void OnApplicationPause(bool pause)
    {
        paused = pause;
        if (pause) Cancel();
    }

    private void Update()
    {
        if (paused || endpoint == null) return;
        if (!HasStatus) ExpectingFrames = false;
        if (request == null)
        {
            if (Time.unscaledTime >= nextPoll) Send("status", null);
            return;
        }
        if (!request.isDone && Time.unscaledTime - started < TimeoutSeconds) return;
        try
        {
            if (!request.isDone)
            {
                request.Abort();
                throw new TimeoutException(TimeoutMessage);
            }
            ReadStatus(ReadResponse());
            StatusError = null;
        }
        catch (Exception e) { Failed(e.Message); }
        finally
        {
            request.Dispose();
            request = null;
            nextPoll = operation == "status" ? started + pollInterval : 0;
            StateChanged?.Invoke();
        }
    }

    private JObject ReadResponse()
    {
        // Older Python servers return an HTML error page for the status poll.
        if (request.responseCode == 404) throw new InvalidOperationException(OldServer);
        if (request.result == UnityWebRequest.Result.ConnectionError)
        {
            string reason = request.error ?? "";
            if (reason.IndexOf("timeout", StringComparison.OrdinalIgnoreCase) >= 0 ||
                reason.IndexOf("timed out", StringComparison.OrdinalIgnoreCase) >= 0 ||
                Time.unscaledTime - started >= TimeoutSeconds)
                throw new TimeoutException(TimeoutMessage);
            throw new InvalidOperationException($"HTTP {webPort} 连接失败 {reason}".TrimEnd());
        }

        string code = $"HTTP {request.responseCode}";
        JObject result;
        try { result = JObject.Parse(request.downloadHandler?.text ?? ""); }
        catch (JsonException)
        {
            // A proxy can return an HTML error instead of the server's JSON.
            throw new FormatException(request.result == UnityWebRequest.Result.ProtocolError
                ? $"{code} 服务错误" : $"{code} 服务响应无效");
        }
        if (request.result != UnityWebRequest.Result.Success || (bool?)result["ok"] != true)
        {
            string reason = (string)result["error_message"] ?? (string)result["error"] ?? (string)result["message"];
            if (string.IsNullOrWhiteSpace(reason)) reason = request.error ?? "服务不可用";
            throw new InvalidOperationException($"{code} {reason}");
        }
        return result;
    }

    private void ReadStatus(JObject result)
    {
        var inference = result["inference"] as JObject;
        if (inference == null || inference["vr_enabled"]?.Type != JTokenType.Boolean ||
            inference["status"]?.Type != JTokenType.String) throw new FormatException("推理状态无效");

        long? nextGeneration = (long?)inference["generation"];
        bool playback = (bool?)result["playback_active"] == true;
        bool file = (bool?)result["robot_motion"]?["loaded"] == true;
        bool changed = generation.HasValue && nextGeneration.HasValue && nextGeneration != generation;
        if (!file && !playback && (changed || operation == "start" || operation == "switch" ||
                                   operation == "reset" || operation == "stop"))
            // TCP can deliver the first valid frame before the HTTP reply arrives.
            driver.AwaitNewRound(requestTime);
        generation = nextGeneration;
        VrEnabled = (bool)inference["vr_enabled"];
        vrDisabled = !VrEnabled;
        if (commandError == OldServer) commandErrorUntil = 0;
        InferenceEnabled = (bool?)inference["enabled"] == true;
        Phase = (string)inference["status"];
        ActionName = (string)inference["action"];
        Mode = (string)inference["mode"];
        Fps = (float?)inference["fps"] ?? 0;
        Error = (string)inference["error"];
        ExpectingFrames = !playback && (file ? (bool?)result["robot_motion"]?["playing"] == true :
            VrEnabled && (bool?)inference["active"] == true);
        if (operation == "status")
        {
            HumanEpoch = (int?)result["human"]?["tracking_space_epoch"];
            HumanAgeMs = (float?)result["human"]?["last_frame_age_ms"];
        }
        if (inference["actions"] is JArray names && names.Count == DefaultActions.Length)
        {
            var actions = new string[names.Count];
            for (int i = 0; i < names.Count; ++i)
            {
                string name = (string)names[i];
                if (Array.IndexOf(DefaultActions, name) < 0 || Array.IndexOf(actions, name) >= 0)
                    throw new FormatException("动作列表无效");
                actions[i] = name;
            }
            Actions = actions;
        }
        lastStatus = Time.unscaledTime;
    }

    private void Failed(string message)
    {
        lastStatus = -10;
        ExpectingFrames = false;
        if (operation == "status")
        {
            StatusError = message;
            if (message != OldServer) return;
        }
        commandError = message;
        commandErrorUntil = Time.unscaledTime + 5f;
    }

    // A command preempts a poll. Single ownership also fences off responses
    // from a previous endpoint or an earlier application lifecycle.
    private void Send(string name, JObject body)
    {
        if (!isActiveAndEnabled || paused || Busy || endpoint == null) return;
        if (request != null)
        {
            request.Abort();
            request.Dispose();
            request = null;
        }
        operation = name;
        requestTime = System.Diagnostics.Stopwatch.GetTimestamp();
        started = Time.unscaledTime;
        try
        {
            if (body == null) request = UnityWebRequest.Get(endpoint + name);
            else
            {
                commandErrorUntil = 0;
                request = new UnityWebRequest(endpoint + name, "POST");
                request.downloadHandler = new DownloadHandlerBuffer();
                request.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(body.ToString(Formatting.None)));
                request.SetRequestHeader("Content-Type", "application/json");
            }
            request.timeout = TimeoutSeconds;
            request.redirectLimit = 0;
            request.SendWebRequest();
        }
        catch (Exception e)
        {
            request?.Dispose();
            request = null;
            nextPoll = started + pollInterval;
            Failed(e.Message);
        }
        if (body != null || request == null) StateChanged?.Invoke();
    }

    public void StartOrSwitch(string action)
    {
        if (Array.IndexOf(Actions, action) < 0) throw new ArgumentException("Unknown action.");
        bool switching = HasStatus && InferenceEnabled;
        var body = new JObject { ["action"] = action };
        // An omitted value preserves an opt-out made on either client.
        if (!switching && !vrDisabled) body["vr_enabled"] = true;
        Send(switching ? "switch" : "start", body);
    }

    public void ResetRound() => Send("reset", new JObject());
    public void StopInference() => Send("stop", new JObject());
    public void SetVrEnabled(bool enabled) => Send("vr", new JObject { ["vr_enabled"] = enabled });
}
