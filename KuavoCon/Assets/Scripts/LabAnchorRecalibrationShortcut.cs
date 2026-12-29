using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.XR;

// This is available only in the main scene, so the ordinary UI remains unchanged.
public sealed class LabAnchorRecalibrationShortcut : MonoBehaviour
{
    private const float HoldSeconds = 5f;
    private float heldFor;
    private bool triggered;

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
    private static void InstallSceneListener()
    {
        SceneManager.sceneLoaded -= OnSceneLoaded;
        SceneManager.sceneLoaded += OnSceneLoaded;
    }

    private static void OnSceneLoaded(Scene scene, LoadSceneMode mode)
    {
        if (scene.name != LabAnchorStartup.MainSceneName ||
            FindObjectOfType<LabAnchorRecalibrationShortcut>() != null) return;
        new GameObject("Lab Anchor Recalibration Shortcut").AddComponent<LabAnchorRecalibrationShortcut>();
    }

    private void Update()
    {
        var left = InputDevices.GetDeviceAtXRNode(XRNode.LeftHand);
        var right = InputDevices.GetDeviceAtXRNode(XRNode.RightHand);
        bool leftX = left.isValid && left.TryGetFeatureValue(CommonUsages.primaryButton, out bool x) && x;
        bool rightA = right.isValid && right.TryGetFeatureValue(CommonUsages.primaryButton, out bool a) && a;
        if (!leftX || !rightA)
        {
            heldFor = 0f;
            return;
        }
        heldFor += Time.unscaledDeltaTime;
        // The PICO SDK permits only one anchor query at a time. Do not leave
        // the main scene while its alignment query is still running.
        if (heldFor < HoldSeconds || triggered || LabAnchorAlignment.AnchorQueryInProgress) return;
        triggered = true;
        FindObjectOfType<LabAnchorAlignment>()?.BeginRecalibration();
        SceneManager.LoadScene(LabAnchorStartup.CalibrationSceneName);
    }
}
