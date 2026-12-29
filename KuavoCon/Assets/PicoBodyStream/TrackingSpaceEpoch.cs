using System;
using UnityEngine;

namespace PicoBodyStream
{
    public static class TrackingSpaceEpoch
    {
        private const string Key = "KuavoCon.PBS3.LastTrackingSpaceEpoch";
        private static readonly DateTime Origin = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc);

        // Main thread only. Never send a session that could reuse an older ID.
        public static int Allocate()
        {
            int persisted = PlayerPrefs.GetInt(Key, 0);
            long nowSeed = (long)(DateTime.UtcNow - Origin).TotalSeconds;
            long next = Math.Max((long)persisted + 1, Math.Max(1L, nowSeed));
            if (persisted < 0 || next > int.MaxValue)
                throw new InvalidOperationException("Invalid or exhausted PBS3 tracking space epoch.");
            PlayerPrefs.SetInt(Key, (int)next);
            PlayerPrefs.Save();
            return (int)next;
        }
    }
}
