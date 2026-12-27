using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Unity.XR.PXR;
using UnityEngine;

// Retain identifiers until the old anchors can actually be found and removed.
public static class LabAnchorRetiredCleanup
{
    private const string RetiredKey = "LabAnchor.RetiredUuids";

    public static void RecordReplacement(string oldId, string newId)
    {
        if (!Guid.TryParse(oldId, out var oldUuid) ||
            !Guid.TryParse(newId, out var newUuid) || oldUuid == newUuid) return;
        var retired = ReadRetired();
        retired.Add(oldUuid);
        WriteRetired(retired);
    }

    // Reuse the startup query so no separate spatial-anchor query can overlap it.
    // The caller retains and releases all handles after this method returns.
    public static async Task TryCleanupFromHandlesAsync(List<ulong> handles)
    {
        var retired = ReadRetired();
        if (retired.Count == 0 || handles == null) return;
        if (Guid.TryParse(PlayerPrefs.GetString(LabAnchorStartup.AnchorUuidKey, ""), out var active))
            retired.Remove(active);
        try
        {
            foreach (ulong handle in handles)
            {
                if (PXR_MixedReality.GetAnchorUuid(handle, out var uuid) != PxrResult.SUCCESS ||
                    uuid == active || !retired.Contains(uuid)) continue;
                using (var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(3)))
                {
                    if (await PXR_MixedReality.UnPersistSpatialAnchorAsync(handle, timeout.Token) == PxrResult.SUCCESS)
                        retired.Remove(uuid);
                }
                WriteRetired(retired);
                PlayerPrefs.Save();
            }
            WriteRetired(retired);
            PlayerPrefs.Save();
        }
        catch (Exception exception)
        {
            Debug.LogWarning("[LabAnchor] Old anchor cleanup will be retried: " + exception.Message);
        }
    }

    private static HashSet<Guid> ReadRetired()
    {
        var result = new HashSet<Guid>();
        foreach (string item in PlayerPrefs.GetString(RetiredKey, "").Split(','))
            if (Guid.TryParse(item, out var id)) result.Add(id);
        return result;
    }

    private static void WriteRetired(HashSet<Guid> retired)
    {
        var values = new List<string>();
        foreach (Guid id in retired) values.Add(id.ToString());
        PlayerPrefs.SetString(RetiredKey, string.Join(",", values));
    }
}
