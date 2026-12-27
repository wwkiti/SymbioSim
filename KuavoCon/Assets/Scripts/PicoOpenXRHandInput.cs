using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.Controls;

/// <summary>
/// Reads PICO OpenXR hand pinch input through the Input System.
/// The serialized handType value is kept compatible with the old PXR_Hand scenes:
/// 0 = left hand, 1 = right hand.
/// </summary>
public sealed class PicoOpenXRHandInput : MonoBehaviour
{
    [SerializeField]
    private int handType;

    [SerializeField, Range(0.05f, 1f)]
    private float pinchThreshold = 0.5f;

    public bool Pinch { get; private set; }
    public float PinchStrength { get; private set; }
    public bool IsTracked { get; private set; }

    private ButtonControl pinchReady;
    private ButtonControl pinchTouched;
    private AxisControl pinchValue;
    private ButtonControl isTracked;
    private float nextControlResolveTime;

    private string HandPath
    {
        get { return handType == 0 ? "<HandInteraction>{LeftHand}" : "<HandInteraction>{RightHand}"; }
    }

    private void OnEnable()
    {
        InputSystem.onDeviceChange += OnDeviceChange;
        ResolveControls(true);
    }

    private void OnDisable()
    {
        InputSystem.onDeviceChange -= OnDeviceChange;
        ClearControls();
        Pinch = false;
        PinchStrength = 0f;
        IsTracked = false;
    }

    private void Update()
    {
        if (Time.unscaledTime >= nextControlResolveTime &&
            (pinchReady == null || pinchValue == null))
        {
            ResolveControls(false);
        }

        float strength = pinchValue == null ? 0f : Mathf.Clamp01(pinchValue.ReadValue());
        bool ready = pinchReady != null && pinchReady.isPressed;
        bool touched = pinchTouched != null && pinchTouched.isPressed;

        PinchStrength = strength;
        Pinch = ready || touched || strength >= pinchThreshold;
        IsTracked = isTracked == null || isTracked.isPressed;
    }

    private void ResolveControls(bool immediate)
    {
        nextControlResolveTime = Time.unscaledTime + (immediate ? 0.25f : 1f);
        string path = HandPath;
        pinchReady = InputSystem.FindControl(path + "/pinchReady") as ButtonControl;
        pinchTouched = InputSystem.FindControl(path + "/pinchTouched") as ButtonControl;
        pinchValue = InputSystem.FindControl(path + "/pinchValue") as AxisControl;
        isTracked = InputSystem.FindControl(path + "/isTracked") as ButtonControl;
    }

    private void ClearControls()
    {
        pinchReady = null;
        pinchTouched = null;
        pinchValue = null;
        isTracked = null;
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
