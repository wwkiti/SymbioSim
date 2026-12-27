using UnityEngine;

// The lab anchor defines the tracking-to-world transform. Recentring here would
// move that reference, so the previous startup recenter is replaced by alignment.
public class StartupTrackingRecenter : MonoBehaviour
{
    private void Awake()
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        if (GetComponent<LabAnchorAlignment>() == null)
            gameObject.AddComponent<LabAnchorAlignment>();
#endif
    }
}
