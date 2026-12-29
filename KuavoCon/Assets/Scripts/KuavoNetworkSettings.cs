using System;
using System.Globalization;
using PicoBodyStream;
using UnityEngine;

[DefaultExecutionOrder(-2000), DisallowMultipleComponent]
public sealed class KuavoNetworkSettings : MonoBehaviour
{
    private const string Prefix = "KuavoCon.Network.";
    private const string DefaultIp = "192.168.31.230";
    [SerializeField] private string serverIp = DefaultIp;
    [SerializeField] private int robotTcpPort = 10086;
    [SerializeField] private int bodyUdpPort = 10086;
    [SerializeField] private int webPort = 8081;
    [SerializeField] private RobotController robot;
    [SerializeField] private BodyTrackingUdpStreamer body;
    [SerializeField] private EmbodiedARClient web;

    public string ServerIp => serverIp;
    public int RobotTcpPort => robotTcpPort;
    public int BodyUdpPort => bodyUdpPort;
    public int WebPort => webPort;
    public event Action ConfigurationChanged;

    public static bool ValidIp(string ip)
    {
        if (string.IsNullOrEmpty(ip)) return false;
        string[] fields = ip.Split('.');
        if (fields.Length != 4) return false;
        foreach (string field in fields)
        {
            if (!byte.TryParse(field, NumberStyles.None, CultureInfo.InvariantCulture, out var value) ||
                value.ToString(CultureInfo.InvariantCulture) != field) return false;
        }
        int first = int.Parse(fields[0], CultureInfo.InvariantCulture);
        return first > 0 && first < 224 && (Application.isEditor || first != 127);
    }

    public static bool ValidPort(int port) => port >= 1 && port <= 65535;

    private void Awake() => Load();

    private static int LoadPort(string key, int scenePort, int fallback)
    {
        int saved = PlayerPrefs.GetInt(Prefix + key, 0);
        return ValidPort(saved) ? saved : ValidPort(scenePort) ? scenePort : fallback;
    }

    public void Load()
    {
        string saved = PlayerPrefs.GetString(Prefix + "ServerIp", "");
        Apply(ValidIp(saved) ? saved : ValidIp(serverIp) ? serverIp : DefaultIp,
            LoadPort("RobotTcp", robotTcpPort, 10086), LoadPort("BodyUdp", bodyUdpPort, 10086),
            LoadPort("Web", webPort, 8081), false);
    }

    public bool Apply() => Apply(serverIp, robotTcpPort, bodyUdpPort, webPort);

    public bool Apply(string ip) => Apply(ip, robotTcpPort, bodyUdpPort, webPort);

    public bool Apply(string ip, int tcp, int udp, int http, bool persist = true)
    {
        ip = ip?.Trim();
        if (!ValidIp(ip) || !ValidPort(tcp) || !ValidPort(udp) || !ValidPort(http)) return false;
        serverIp = ip;
        robotTcpPort = tcp;
        bodyUdpPort = udp;
        webPort = http;
        robot.ConfigureEndpoint(serverIp, robotTcpPort);
        body.ConfigureEndpoint(serverIp, bodyUdpPort);
        web.ConfigureEndpoint(serverIp, webPort);
        if (persist)
        {
            PlayerPrefs.SetString(Prefix + "ServerIp", serverIp);
            PlayerPrefs.SetInt(Prefix + "RobotTcp", robotTcpPort);
            PlayerPrefs.SetInt(Prefix + "BodyUdp", bodyUdpPort);
            PlayerPrefs.SetInt(Prefix + "Web", webPort);
            PlayerPrefs.Save();
        }
        ConfigurationChanged?.Invoke();
        return true;
    }

    public void ResetToDefaults() => Apply(DefaultIp, 10086, 10086, 8081);
}
