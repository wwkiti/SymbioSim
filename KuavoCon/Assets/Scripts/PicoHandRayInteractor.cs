using UnityEngine;
using UnityEngine.XR.Interaction.Toolkit;

/// <summary>Use the same tracked sample for XRI UI selection and the visible ray.</summary>
public sealed class PicoHandRayInteractor : XRRayInteractor
{
    private PicoOpenXRHandInput input;
    private XRInteractorLineVisual visual;
    private Gradient idle, hover, pressed;
    private bool showingPinch;

    protected override void Awake()
    {
        base.Awake();
        input = GetComponentInParent<PicoOpenXRHandInput>();
        visual = GetComponent<XRInteractorLineVisual>();
        idle = visual.invalidColorGradient;
        hover = visual.validColorGradient;
        pressed = new Gradient();
        pressed.SetKeys(new[] { new GradientColorKey(KuavoUi.Brand, 0f), new GradientColorKey(KuavoUi.RayHighlight, 1f) },
            new[] { new GradientAlphaKey(1f, 0f), new GradientAlphaKey(1f, 1f) });
    }

    // Do not OR in the shared controller action. A held trigger from the
    // previous mode must never click a button under a newly tracked hand.
    protected override bool isUISelectActive => input.IsTracked && input.Pinch;

    public void SetPinchFeedback(bool pinching)
    {
        if (showingPinch == pinching) return;
        showingPinch = pinching;
        visual.validColorGradient = pinching ? pressed : hover;
        visual.invalidColorGradient = pinching ? pressed : idle;
    }
}
