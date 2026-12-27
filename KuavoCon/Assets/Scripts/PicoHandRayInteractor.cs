using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;
using UnityEngine.XR.Interaction.Toolkit;

/// <summary>
/// Keeps hand-ray UI selection working across PICO runtimes that expose pinch
/// through button, analog, or pointer activation controls.
/// </summary>
public sealed class PicoHandRayInteractor : XRRayInteractor
{
    [SerializeField]
    private int handType;

    [SerializeField, Range(0.05f, 1f)]
    private float pinchThreshold = 0.5f;

    private ButtonControl pointerActivated;
    private ButtonControl pinchReady;
    private ButtonControl pinchTouched;
    private AxisControl pinchValue;
    private AxisControl pointerActivateValue;
    private float nextControlResolveTime;
    private ActionBasedController actionBasedController;

    private string HandPath
    {
        get { return handType == 0 ? "<HandInteraction>{LeftHand}" : "<HandInteraction>{RightHand}"; }
    }

    protected override void OnEnable()
    {
        base.OnEnable();
        actionBasedController = GetComponent<ActionBasedController>();
        InputSystem.onDeviceChange += OnDeviceChange;
        ResolveControls(true);
    }

    protected override void OnDisable()
    {
        InputSystem.onDeviceChange -= OnDeviceChange;
        actionBasedController = null;
        ClearControls();
        base.OnDisable();
    }

    protected override bool isUISelectActive
    {
        get { return base.isUISelectActive || IsPinchActive(); }
    }

    private bool IsPinchActive()
    {
        // Use the controller's configured action first. This preserves XRI's
        // Press interaction and frame-edge handling for the UI event module.
        var uiPressAction = actionBasedController != null
            ? actionBasedController.uiPressAction.action
            : null;
        if (uiPressAction != null && uiPressAction.IsPressed())
            return true;

        if (Time.unscaledTime >= nextControlResolveTime &&
            (pinchReady == null || pinchTouched == null || pinchValue == null || pointerActivateValue == null))
        {
            ResolveControls(false);
        }

        if (pointerActivated != null && pointerActivated.isPressed)
            return true;

        // PICO runtimes may expose a pinch as a button without updating the
        // analog pinch value. Both controls are valid press sources.
        if ((pinchReady != null && pinchReady.isPressed) ||
            (pinchTouched != null && pinchTouched.isPressed))
            return true;

        if (pinchValue != null && pinchValue.ReadValue() >= pinchThreshold)
            return true;

        return pointerActivateValue != null && pointerActivateValue.ReadValue() >= pinchThreshold;
    }

    private void ResolveControls(bool immediate)
    {
        nextControlResolveTime = Time.unscaledTime + (immediate ? 0.25f : 1f);
        string path = HandPath;
        pointerActivated = InputSystem.FindControl(path + "/pointerActivated") as ButtonControl;
        pinchReady = InputSystem.FindControl(path + "/pinchReady") as ButtonControl;
        pinchTouched = InputSystem.FindControl(path + "/pinchTouched") as ButtonControl;
        pinchValue = InputSystem.FindControl(path + "/pinchValue") as AxisControl;
        pointerActivateValue = InputSystem.FindControl(path + "/pointerActivateValue") as AxisControl;
    }

    private void ClearControls()
    {
        pointerActivated = null;
        pinchReady = null;
        pinchTouched = null;
        pinchValue = null;
        pointerActivateValue = null;
    }

    private void OnDeviceChange(InputDevice device, InputDeviceChange change)
    {
        if (change == InputDeviceChange.Added ||
            change == InputDeviceChange.Removed ||
            change == InputDeviceChange.Disconnected ||
            change == InputDeviceChange.Reconnected ||
            change == InputDeviceChange.UsageChanged)
        {
            ClearControls();
            nextControlResolveTime = 0f;
        }
    }
}
