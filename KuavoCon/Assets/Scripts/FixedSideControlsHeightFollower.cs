using UnityEngine;

[DisallowMultipleComponent]
public sealed class FixedSideControlsHeightFollower : MonoBehaviour
{
    [SerializeField] private Transform head;

    private bool expanded;
    private Vector3 headAtPlacement, forward;
    private Vector3 fromPosition, targetPosition;
    private Quaternion fromRotation, targetRotation;
    private float followProgress = 1f;

    public void SetExpanded(bool value)
    {
        expanded = value;
        Recenter();
    }

    private Vector3 FlatForward()
    {
        Vector3 flatForward = Vector3.ProjectOnPlane(head.forward, Vector3.up);
        // Yaw becomes ambiguous when looking straight up or down.
        if (flatForward.sqrMagnitude < .0001f)
            flatForward = forward == Vector3.zero ? Vector3.forward : forward;
        return flatForward.normalized;
    }

    private void CaptureTarget()
    {
        headAtPlacement = head.position;
        forward = FlatForward();
        targetPosition = headAtPlacement + forward * (expanded ? 1.25f : 1.2f)
                                  + Vector3.up * (expanded ? -.06f : -.24f);
        targetRotation = Quaternion.LookRotation(forward, Vector3.up);
    }

    public void Recenter()
    {
        if (head == null) return;
        CaptureTarget();
        followProgress = 1f;
        transform.SetPositionAndRotation(targetPosition, targetRotation);
    }

    private void LateUpdate()
    {
        if (expanded || head == null) return;
        if (followProgress >= 1f)
        {
            if (Vector3.Angle(forward, FlatForward()) <= 45f &&
                (head.position - headAtPlacement).sqrMagnitude <= .8f * .8f) return;
            // Latch one new target. Small head movements never move the button.
            fromPosition = transform.position;
            fromRotation = transform.rotation;
            CaptureTarget();
            followProgress = 0f;
        }
        followProgress = Mathf.Min(1f, followProgress + Time.unscaledDeltaTime / .55f);
        float t = Mathf.SmoothStep(0f, 1f, followProgress);
        transform.SetPositionAndRotation(Vector3.Lerp(fromPosition, targetPosition, t),
                                         Quaternion.Slerp(fromRotation, targetRotation, t));
    }
}
