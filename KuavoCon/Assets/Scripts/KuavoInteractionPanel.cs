using System;
using PicoBodyStream;
using TMPro;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;

[DisallowMultipleComponent, RequireComponent(typeof(FixedSideControlsHeightFollower))]
public sealed class KuavoInteractionPanel : MonoBehaviour
{
    [SerializeField] private TMP_FontAsset font;
    [SerializeField] private KuavoNetworkSettings settings;
    [SerializeField] private EmbodiedARClient web;
    [SerializeField] private RobotController robot;
    [SerializeField] private BodyTrackingUdpStreamer body;
    [SerializeField] private S53PoseDriver driver;
    [SerializeField] private S53JsonMotionPlayer player;
    [SerializeField] private TextAsset localMotion;

    private FixedSideControlsHeightFollower placement;
    private Sprite rounded;
    private TMP_Text connections, activity;
    private Image connectionDot, activityDot;
    private RectTransform controls, picker, network;
    private Button toggle, start, vr, reset, stop, local;
    private TMP_Text selectedLabel, startLabel, vrLabel, endpoint, status, ipLabel, localLabel;
    private readonly Button[] choices = new Button[14];
    private readonly string[] actionNames = new string[14];
    private string selected = "Handshake";
    private string editing;
    private string localError;
    private bool explicitChoice;
    private float nextRefresh;

    private void Start()
    {
        placement = GetComponent<FixedSideControlsHeightFollower>();
        rounded = KuavoUi.RoundedSprite();
        toggle = Add(transform, "实时交互", 0, 0, 174, () => Show(controls), KuavoUi.Primary, 50, 25);
        controls = Page("S53   实时交互", "收起", () => Show(null));
        picker = Page("选择动作", "返回", () => Show(controls));
        network = Page("服务器 IPv4", "取消", () => Show(controls));

        var bar = Card(controls, "实时状态", 122, 444, 66, KuavoUi.Inset);
        connections = StatusRow(bar, 13, out connectionDot);
        activity = StatusRow(bar, -13, out activityDot);
        selectedLabel = Label(Add(controls, "选择动作", 0, 56, 444, OpenActions));
        start = Add(controls, "开始推理", -114, 2, 216, () => web.StartOrSwitch(selected), KuavoUi.Primary);
        startLabel = Label(start);
        reset = Add(controls, "新一轮", 114, 2, 216, web.ResetRound);
        stop = Add(controls, "停止推理", -114, -52, 216, web.StopInference, KuavoUi.Danger);
        vr = Add(controls, "VR 发送", 114, -52, 216, () => web.SetVrEnabled(!web.VrEnabled), KuavoUi.VrOff);
        vrLabel = Label(vr);
        endpoint = Label(Add(controls, "服务器", 0, -106, 444, OpenNetwork));
        local = Add(controls, "本地回放", -114, -160, 216, TogglePlayback);
        localLabel = Label(local);
        Add(controls, "返回实时", 114, -160, 216, () => { localError = null; player.ReturnToLive(); });
        status = KuavoUi.Text(controls, font, "", 0, -203, 444, 30, 17);

        for (int i = 0; i < choices.Length; i++)
        {
            int index = i;
            choices[i] = Add(picker, "动作 " + (i + 1), i % 2 == 0 ? -114 : 114,
                132 - i / 2 * 54, 216, () =>
                {
                    selected = actionNames[index];
                    explicitChoice = true;
                    Show(controls);
                });
        }
        BuildKeypad();
        Show(null);
        web.StateChanged += RequestRefresh;
    }

    private void OnDestroy()
    {
        if (web != null) web.StateChanged -= RequestRefresh;
        if (rounded == null) return;
        Destroy(rounded.texture);
        Destroy(rounded);
    }

    private RectTransform Page(string title, string back, UnityAction handler)
    {
        var page = Card(transform, title, 0, 480, 452, KuavoUi.Frost, 20);
        var heading = KuavoUi.Text(page, font, title, -103, 187, 226, 46, 25);
        heading.alignment = TextAlignmentOptions.MidlineLeft;
        heading.color = KuavoUi.Brand;
        Add(page, "居中", 68, 187, 96, placement.Recenter);
        Add(page, back, 174, 187, 96, handler);
        return page;
    }

    private RectTransform Card(Transform parent, string title, float y, float w, float h,
                               Color fill, float radius = 10)
    {
        var card = Box(parent, title, 0, y, w, h, KuavoUi.Edge, radius);
        // Leave the center transparent behind the translucent world-space panel.
        card.GetComponent<Image>().fillCenter = false;
        Box(card, "背景", 0, 0, w - 4, h - 4, fill, radius - 2);
        return card;
    }

    private TMP_Text StatusRow(Transform parent, float y, out Image dot)
    {
        // Preserve text contrast even for amber loading and green running states.
        dot = Box(parent, "状态", -206, y, 10, 10, KuavoUi.Warning, 5).GetComponent<Image>();
        var label = KuavoUi.Text(parent, font, "", 8, y, 404, 26, 17);
        label.alignment = TextAlignmentOptions.MidlineLeft;
        return label;
    }

    private RectTransform Box(Transform parent, string title, float x, float y, float w, float h,
                              Color color, float radius = 10)
    {
        var rect = KuavoUi.Rect(parent, title, x, y, w, h);
        var image = rect.gameObject.AddComponent<Image>();
        image.sprite = rounded;
        image.type = Image.Type.Sliced;
        image.pixelsPerUnitMultiplier = rounded.border.x / radius;
        image.raycastTarget = false;
        image.color = color;
        return rect;
    }

    private static TMP_Text Label(Button button) => button.GetComponentInChildren<TMP_Text>(true);

    private Button Add(Transform parent, string title, float x, float y, float width,
                       UnityAction handler, KuavoUi.ButtonStyle style = null, float height = 46, float radius = 10)
    {
        var rect = Box(parent, title, x, y, width, height, KuavoUi.Edge, radius);
        rect.GetComponent<Image>().raycastTarget = true;
        // UGUI multiplies the target image by its ColorBlock. Tint only a white fill.
        var fill = Box(rect, "背景", 0, 0, width - 3, height - 3, Color.white, radius - 1.5f);
        var button = rect.gameObject.AddComponent<Button>();
        button.targetGraphic = fill.GetComponent<Image>();
        button.onClick.AddListener(handler);
        KuavoUi.Text(rect, font, title, 0, 0, width - 12, height - 4, 21);
        (style ?? KuavoUi.Secondary).Apply(button);
        return button;
    }

    private void Show(RectTransform page)
    {
        // Moving between pages must not move an open panel.
        if (page == null || toggle.gameObject.activeSelf) placement.SetExpanded(page != null);
        toggle.gameObject.SetActive(page == null);
        controls.gameObject.SetActive(page == controls);
        network.gameObject.SetActive(page == network);
        picker.gameObject.SetActive(page == picker);
        nextRefresh = 0;
    }

    private void OpenActions()
    {
        for (int i = 0; i < choices.Length; i++)
        {
            string action = web.Actions[i];
            actionNames[i] = action;
            Label(choices[i]).text = KuavoUi.ActionLabel(action);
            (selected == action ? KuavoUi.Primary : KuavoUi.Secondary).Apply(choices[i]);
        }
        Show(picker);
    }

    private void BuildKeypad()
    {
        var field = Card(network, "IPv4", 127, 444, 48, KuavoUi.Inset);
        ipLabel = KuavoUi.Text(field, font, "", 0, 0, 432, 44, 24);
        string[] keys = { "1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "退格" };
        for (int i = 0; i < keys.Length; i++)
        {
            string key = keys[i];
            Add(network, key, i % 3 * 152 - 152, 70 - i / 3 * 54, 140, () =>
            {
                if (key == "退格") editing = editing.Substring(0, Math.Max(0, editing.Length - 1));
                else if (editing.Length < 15) editing += key;
                RefreshIp();
            });
        }
        Add(network, "清空", -152, -146, 140, () => { editing = ""; RefreshIp(); }, KuavoUi.Danger);
        Add(network, "恢复默认", 0, -146, 140, () => { settings.ResetToDefaults(); Show(controls); });
        Add(network, "应用", 152, -146, 140, () =>
        {
            if (settings.Apply(editing)) Show(controls);
            else ipLabel.text = "请输入有效 IPv4 地址";
        }, KuavoUi.Primary);
        KuavoUi.Text(network, font, "应用后同步切换 TCP、UDP 和 HTTP", 0, -199, 444, 32, 17).color = KuavoUi.Sub;
    }

    private void OpenNetwork()
    {
        editing = settings.ServerIp;
        RefreshIp();
        Show(network);
    }

    private void RefreshIp()
    {
        ipLabel.text = editing + "_";
        ipLabel.color = KuavoNetworkSettings.ValidIp(editing) ? KuavoUi.Brand : KuavoUi.Error;
    }

    private void TogglePlayback()
    {
        localError = null;
        if (player.IsPlaying) player.StopPlayback();
        else if (localMotion != null)
        {
            try { player.Play(S53JsonMotionPlayer.Parse(localMotion.text)); }
            catch (Exception e) { localError = e.Message; }
        }
    }

    private void RequestRefresh() => nextRefresh = 0;

    // HTTP completion runs in Update. Render the reply this frame, after Busy clears.
    private void LateUpdate()
    {
        if (!controls.gameObject.activeSelf || Time.unscaledTime < nextRefresh) return;
        nextRefresh = Time.unscaledTime + .2f;
        if (!explicitChoice && web.HasStatus && Array.IndexOf(web.Actions, web.ActionName) >= 0)
            selected = web.ActionName;
        selectedLabel.text = $"{KuavoUi.ActionLabel(selected)}   {selected}   ↓";
        startLabel.text = web.HasStatus && web.InferenceEnabled ? "切换动作" : "开始推理";
        KuavoUi.Primary.Apply(start, !web.Busy);
        KuavoUi.Danger.Apply(stop, !web.Busy);
        KuavoUi.Secondary.Apply(reset, !web.Busy);
        (web.VrEnabled ? KuavoUi.VrOn : KuavoUi.VrOff).Apply(vr, web.HasStatus && !web.Busy);
        vrLabel.text = !web.HasStatus ? "VR 发送" : web.VrEnabled ? "关闭 VR 发送" : "开启 VR 发送";
        endpoint.text = $"服务器   {settings.ServerIp}    修改";
        KuavoUi.Secondary.Apply(local, player.IsPlaying || localMotion != null);
        localLabel.text = player.IsPlaying ? "停止本地回放" : "本地回放";
        RefreshStatus();
    }

    private void RefreshStatus()
    {
        string tcp = !robot.IsTcpConnected ? "断开" :
            robot.DataState == RobotDataState.WaitingFirstFrame ? "等首帧" :
            robot.DataState == RobotDataState.Holding ? "保持" :
            robot.DataState == RobotDataState.Stalled ? "断流" :
            robot.DataState == RobotDataState.InvalidFrame ? "错帧" : $"{robot.ReceivedFramesPerSecond:0} Hz";
        string human;
        switch (body.TrackingState)
        {
            case BodyStreamState.Valid: human = $"{body.SentFramesPerSecond:0} Hz"; break;
            case BodyStreamState.WaitingForAnchor: human = "等锚点"; break;
            case BodyStreamState.WaitingForCalibration: human = "待标定"; break;
            case BodyStreamState.Invalid: human = "无效"; break;
            case BodyStreamState.Error: human = "失败"; break;
            default: human = "等待"; break;
        }
        string anchor;
        switch (driver.AlignmentState)
        {
            case LabAlignmentState.Aligned: anchor = "已对齐"; break;
            case LabAlignmentState.WaitingForFloor: anchor = "等地面"; break;
            case LabAlignmentState.QueryingAnchor: anchor = "查找中"; break;
            case LabAlignmentState.InvalidHandle: anchor = "失效"; break;
            case LabAlignmentState.Recalibrating: anchor = "标定中"; break;
            case LabAlignmentState.Lost: anchor = "丢失"; break;
            case LabAlignmentState.Failed: anchor = "失败"; break;
            default: anchor = "等待"; break;
        }
        connections.text = $"TCP {tcp}   人体 UDP {human}   锚点 {anchor}";
        bool disconnected = !robot.IsTcpConnected || robot.DataState == RobotDataState.Stalled ||
            robot.DataState == RobotDataState.InvalidFrame || body.TrackingState == BodyStreamState.Error ||
            body.TrackingState == BodyStreamState.Invalid || driver.AlignmentState == LabAlignmentState.Failed ||
            driver.AlignmentState == LabAlignmentState.Lost || driver.AlignmentState == LabAlignmentState.InvalidHandle;
        connectionDot.color = disconnected ? KuavoUi.Error :
            robot.DataState != RobotDataState.WaitingFirstFrame && body.TrackingState == BodyStreamState.Valid &&
            driver.AlignmentReady ? KuavoUi.Running : KuavoUi.Warning;
        activity.text = web.HasStatus
            ? $"{KuavoUi.ActionLabel(web.ActionName)}   {KuavoUi.Phase(web.Phase)}   {web.Fps:0.#} FPS   VR 发送 {(web.VrEnabled ? "开" : "关")}"
            : $"正在连接   {settings.ServerIp}:{settings.WebPort}";
        activityDot.color = !web.HasStatus
            ? (web.StatusError != null || web.CommandError != null ? KuavoUi.Error : KuavoUi.Warning)
            : KuavoUi.PhaseColor(web.Phase);

        string error = (!web.HasStatus ? web.StatusError : null) ?? web.CommandError ?? localError;
        if (string.IsNullOrEmpty(error) && web.HasStatus) error = web.Error;
        if (string.IsNullOrEmpty(error) && !robot.ModelReady) error = "模型未就绪  " + robot.LastError;
        if (string.IsNullOrEmpty(error) && driver.AlignmentState == LabAlignmentState.Failed)
            error = "请长按 X+A 重新标定锚点";
        status.color = string.IsNullOrEmpty(error) ? KuavoUi.Sub : KuavoUi.Error;
        if (!string.IsNullOrEmpty(error)) status.text = error;
        else if (driver.LocalMode) status.text = player.IsPlaying ? "本地回放中" : "保持本地末帧，请点击返回实时";
        else if (!web.HasStatus) status.text = web.Busy ? "正在发送命令" : "正在获取推理状态";
        else if (robot.DataState == RobotDataState.Stalled) status.text = "机器人断流，请检查 VR 发送";
        else if (driver.AlignmentState == LabAlignmentState.Lost) status.text = "定位丢失，请环顾周围";
        else
        {
            string age = web.HumanAgeMs.HasValue ? $"{web.HumanAgeMs:0} ms" : "等待人体";
            string mode = web.Mode == "model_fallback" ? "模型回退" : web.Mode == "fixed" ? "固定轨迹" : "模型";
            status.text = $"{mode}   Epoch {body.CurrentEpoch}   服务端 {age}";
        }
    }
}

internal static class KuavoUi
{
    // SymbioSim .radix-themes.light, authored in sRGB.
    internal static readonly Color Frost = new Color32(250, 252, 255, 242);
    internal static readonly Color Edge = new Color32(220, 228, 238, 255);
    internal static readonly Color Inset = new Color32(245, 248, 252, 255);
    internal static readonly Color Brand = new Color32(39, 78, 120, 255);
    internal static readonly Color Blue = new Color32(59, 110, 165, 255);
    internal static readonly Color RayStart = new Color32(219, 234, 254, 255);
    internal static readonly Color RayHighlight = new Color32(107, 155, 210, 255);
    internal static readonly Color Ink = new Color32(32, 54, 78, 255);
    internal static readonly Color Sub = new Color32(82, 104, 127, 255);
    internal static readonly Color Running = new Color32(5, 150, 105, 255);
    internal static readonly Color Warning = new Color32(217, 119, 6, 255);
    internal static readonly Color Error = new Color32(220, 38, 38, 255);
    private static readonly Color Disabled = new Color32(148, 163, 184, 255);
    private static readonly Color Pale = new Color32(238, 244, 250, 255);
    private static readonly Color PaleHover = new Color32(225, 236, 247, 255);
    private static readonly Color PalePressed = new Color32(212, 226, 241, 255);
    private static readonly Color PaleEdge = new Color32(197, 215, 234, 255);

    internal sealed class ButtonStyle
    {
        private readonly ColorBlock colors;
        private readonly Color border, text;

        internal ButtonStyle(Color normal, Color hover, Color pressed, Color border, Color text)
        {
            colors = new ColorBlock
            {
                normalColor = normal, highlightedColor = hover, pressedColor = pressed,
                selectedColor = normal, disabledColor = Inset, colorMultiplier = 1f, fadeDuration = 0f
            };
            this.border = border;
            this.text = text;
        }

        internal void Apply(Button button, bool enabled = true)
        {
            button.colors = colors;
            button.interactable = enabled;
            button.GetComponent<Image>().color = enabled ? border : Edge;
            button.GetComponentInChildren<TMP_Text>(true).color = enabled ? text : Disabled;
        }
    }

    internal static readonly ButtonStyle Primary = new ButtonStyle(
        Blue, new Color32(47, 91, 139, 255), Brand, Blue, Color.white);
    internal static readonly ButtonStyle Secondary = new ButtonStyle(Pale, PaleHover, PalePressed, PaleEdge, Ink);
    internal static readonly ButtonStyle VrOff = new ButtonStyle(Pale, PaleHover, PalePressed, PaleEdge, Sub);
    internal static readonly ButtonStyle VrOn = new ButtonStyle(
        new Color32(232, 247, 241, 255), new Color32(209, 250, 229, 255), new Color32(167, 243, 208, 255),
        new Color32(167, 243, 208, 255), new Color32(4, 120, 87, 255));
    internal static readonly ButtonStyle Danger = new ButtonStyle(
        new Color32(254, 242, 242, 255), new Color32(254, 226, 226, 255), new Color32(254, 202, 202, 255),
        new Color32(254, 202, 202, 255), Error);

    internal static Color PhaseColor(string phase)
    {
        switch (phase)
        {
            case "unavailable": case "error": return Error;
            case "loading": case "warming_up": return Warning;
            case "ready": case "running": case "completed": return Running;
            default: return Sub;
        }
    }

    private static readonly string[] Labels =
    {
        "握手", "推", "被推", "拥抱", "挥手", "弯腰", "挽臂",
        "击掌", "摸头", "被摸头", "阻挡", "被阻挡", "拉", "被拉"
    };

    internal static string ActionLabel(string action)
    {
        int index = System.Array.IndexOf(EmbodiedARClient.DefaultActions, action);
        return index < 0 ? action : Labels[index];
    }

    internal static string Phase(string phase)
    {
        switch (phase)
        {
            case "disabled": return "未启动";
            case "unavailable": return "资源不可用";
            case "loading": return "加载中";
            case "warming_up": return "预热中";
            case "ready": return "就绪";
            case "running": return "运行中";
            case "completed": return "已完成";
            case "error": return "推理失败";
            default: return phase;
        }
    }

    internal static RectTransform Rect(Transform parent, string name, float x, float y, float w, float h)
    {
        var go = new GameObject(name, typeof(RectTransform)) { layer = parent.gameObject.layer };
        var rect = (RectTransform)go.transform;
        rect.SetParent(parent, false);
        rect.sizeDelta = new Vector2(w, h);
        rect.anchoredPosition = new Vector2(x, y);
        return rect;
    }

    // One anti-aliased nine-slice shared by the capsule, card and all buttons.
    internal static Sprite RoundedSprite()
    {
        const int size = 64;
        var texture = new Texture2D(size, size, TextureFormat.RGBA32, false) { wrapMode = TextureWrapMode.Clamp };
        for (int y = 0; y < size; y++)
        for (int x = 0; x < size; x++)
        {
            float distance = new Vector2(x - 31.5f, y - 31.5f).magnitude;
            texture.SetPixel(x, y, new Color(1, 1, 1, Mathf.Clamp01(32f - distance)));
        }
        texture.Apply(false, true);
        return Sprite.Create(texture, new UnityEngine.Rect(0, 0, size, size), Vector2.one * .5f, 100, 0,
                             SpriteMeshType.FullRect, Vector4.one * 31);
    }

    internal static TMP_Text Text(Transform parent, TMP_FontAsset font, string value,
                                  float x, float y, float w, float h, float size)
    {
        var label = Rect(parent, "Label", x, y, w, h).gameObject.AddComponent<TextMeshProUGUI>();
        label.font = font;
        label.text = value;
        label.color = Ink;
        label.richText = false;
        label.fontSize = size;
        label.alignment = TextAlignmentOptions.Center;
        label.enableWordWrapping = false;
        label.overflowMode = TextOverflowModes.Ellipsis;
        label.raycastTarget = false;
        return label;
    }
}
