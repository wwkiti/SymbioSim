using UnityEngine;

[DisallowMultipleComponent]
public class FixedSideControlsHeightFollower : MonoBehaviour
{
    [SerializeField] private Transform head;
    [SerializeField] private float verticalOffset = 0f;

    private Vector3 localPositionOffset;
    private Quaternion relativeRotation;

    private void Awake()
    {
        if (head == null)
        {
            localPositionOffset = Vector3.zero;
            relativeRotation = transform.rotation;
            return;
        }

        localPositionOffset = Quaternion.Inverse(head.rotation) * (transform.position - head.position);
        relativeRotation = Quaternion.Inverse(head.rotation) * transform.rotation;
    }

    private void LateUpdate()
    {
        if (head == null)
        {
            return;
        }

        transform.position = head.position + head.rotation * localPositionOffset + Vector3.up * verticalOffset;

        transform.rotation = head.rotation * relativeRotation;
    }
}
