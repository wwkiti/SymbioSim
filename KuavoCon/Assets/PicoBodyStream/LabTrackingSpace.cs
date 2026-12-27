using UnityEngine;

namespace PicoBodyStream
{
    /// <summary>Current transform from PICO tracking space to the laboratory frame.</summary>
    public static class LabTrackingSpace
    {
        private static Pose trackingToLab;
        private static bool valid;

        public static void SetTrackingToLab(Pose pose)
        {
            trackingToLab = pose;
            valid = true;
        }

        public static void Invalidate()
        {
            valid = false;
        }

        public static bool TryGetTrackingToLab(out Pose pose)
        {
            pose = trackingToLab;
            return valid;
        }
    }
}
