using UnityEngine;
using Unity.XR.PXR;

public class EnableVideoSeeThrough : MonoBehaviour
{
    //[SerializeField]
    //private GameObject planePrefabe;
    //private float minY = float.MaxValue;
    // Start is called before the first frame update
    void Start()
    {
        PXR_Manager.EnableVideoSeeThrough = true;
       
        //Vector3[] points = PXR_Boundary.GetGeometry(BoundaryType.PlayArea);
       
        //foreach (var point in points)
        //{
        //    if (point.y < minY)
        //    {
        //        minY = point.y;
        //    }
        //}
        //Vector3 pos = new Vector3(0, minY, 0);
        //Instantiate(planePrefabe, pos, Quaternion.identity);
    }

    private void OnApplicationPause(bool pause)
    {
        if(!pause)
        {
            PXR_Manager.EnableVideoSeeThrough=true;
        }
    }
    // Update is called once per frame
    void Update()
    {

    }
}

