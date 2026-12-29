using Unity.XR.PXR;
using UnityEngine;
using UnityEngine.XR.Hands;
using UnityEngine.XR.Interaction.Toolkit;
using XRController = UnityEngine.InputSystem.XR.XRController;
#if UNITY_EDITOR || !UNITY_ANDROID || PICO_OPENXR_SDK
using UnityEngine.InputSystem;
using HandInteraction = UnityEngine.XR.OpenXR.Features.Interactions.HandInteractionProfile.HandInteraction;
#endif

/// <summary>
/// One always-active input source per side, under Camera Offset. Keep the original
/// component name and GUID for the existing scenes and HandInteractor references.
/// </summary>
[DefaultExecutionOrder(XRInteractionUpdateOrder.k_Controllers - 1)]
public sealed class PicoOpenXRHandInput : MonoBehaviour
{
    [SerializeField] private HandType handType;
    [SerializeField, Range(0.05f, 1f)] private float pinchThreshold = 0.5f;
    [SerializeField] private ActionBasedController controller;
    [SerializeField] private PicoHandRayInteractor handRay;
    [SerializeField] private GameObject handVisual;

    public bool Pinch { get; private set; }
    public float PinchStrength { get; private set; }
    public bool IsTracked { get; private set; }

    private XRHandTrackingEvents joints;
    private bool paused;

    private void Awake()
    {
        joints = GetComponent<XRHandTrackingEvents>();
#if UNITY_ANDROID && !UNITY_EDITOR && !PICO_OPENXR_SDK
        // The near interactors use OpenXR poke/pinch poses. A missing binding
        // would leave them registered at the tracking origin.
        GetComponentInChildren<XRPokeInteractor>(true).gameObject.SetActive(false);
        GetComponentInChildren<XRDirectInteractor>(true).gameObject.SetActive(false);
#endif
    }

    private void Update()
    {
        if (paused) return;
        var device = handType == HandType.HandLeft ? XRController.leftHand : XRController.rightHand;
        bool controllerTracked = device != null && device.isTracked.isPressed;
#if UNITY_ANDROID && !UNITY_EDITOR && !PICO_OPENXR_SDK
        bool hands = PXR_HandTracking.GetActiveInputDevice() == ActiveInputDevice.HandTrackingActive;
        SetVisible(controller.gameObject, !hands && controllerTracked);
        SetVisible(handVisual, hands && joints.handIsTracked);

        // The PXR loader's XR Hands provider publishes PicoAimHand, not the
        // OpenXR HandInteraction pointer. Use the same conversion as PXR_Hand.
        HandAimState aim = default;
        const HandAimStatus valid = HandAimStatus.AimComputed | HandAimStatus.AimRayValid;
        if (hands && PXR_HandTracking.GetAimState(handType, ref aim) && (aim.aimStatus & valid) == valid)
        {
            bool touched = (aim.aimStatus & (HandAimStatus.AimRayTouched | HandAimStatus.AimIndexPinching)) != 0;
            ApplyAim(aim.aimRayPose.Position.ToVector3(), aim.aimRayPose.Orientation.ToQuat(),
                touched, aim.touchStrengthRay);
            return;
        }
#else
        var usage = handType == HandType.HandLeft ? CommonUsages.LeftHand : CommonUsages.RightHand;
        var hand = InputSystem.GetDevice<HandInteraction>(usage);
        bool hands = hand != null && hand.isTracked.isPressed;
        SetVisible(controller.gameObject, !hands && controllerTracked && !(device is HandInteraction));
        SetVisible(handVisual, hands && joints.handIsTracked);
        if (hands && hand.pointer.isTracked.isPressed)
        {
            ApplyAim(hand.pointer.position.ReadValue(), hand.pointer.rotation.ReadValue(),
                hand.pointerActivated.isPressed || hand.pinchTouched.isPressed,
                Mathf.Max(hand.pointerActivateValue.ReadValue(), hand.pinchValue.ReadValue()));
            return;
        }
#endif
        ClearAim();
    }

    private void ApplyAim(Vector3 position, Quaternion rotation, bool touched, float strength)
    {
        // Reject zero, NaN and non-normalizable poses before moving the stabilizer.
        if (!(position.sqrMagnitude < float.PositiveInfinity) || !(Quaternion.Dot(rotation, rotation) > 0.5f))
        {
            ClearAim();
            return;
        }

        PinchStrength = Mathf.Clamp01(strength);
        float threshold = Pinch ? pinchThreshold * 0.75f : pinchThreshold;
        Pinch = touched || PinchStrength >= threshold;
        handRay.transform.SetLocalPositionAndRotation(position, rotation);
        if (!IsTracked)
        {
            // Reacquisition must not sweep the pointer across the last pose.
            handRay.rayOriginTransform.SetLocalPositionAndRotation(position, rotation);
            IsTracked = true;
            handRay.gameObject.SetActive(true);
        }
        handRay.SetPinchFeedback(Pinch);
    }

    private void ClearAim()
    {
        IsTracked = Pinch = false;
        PinchStrength = 0f;
        SetVisible(handRay.gameObject, false);
    }

    private static void SetVisible(GameObject target, bool visible)
    {
        if (target.activeSelf != visible) target.SetActive(visible);
    }

    private void OnApplicationPause(bool pause)
    {
        paused = pause;
        if (pause) HideInputs();
    }

    private void OnDisable()
    {
        HideInputs();
    }

    private void HideInputs()
    {
        if (handRay != null) ClearAim();
        if (controller != null) SetVisible(controller.gameObject, false);
        if (handVisual != null) SetVisible(handVisual, false);
    }
}
