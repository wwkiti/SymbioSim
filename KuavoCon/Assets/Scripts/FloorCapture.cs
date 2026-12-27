using System;
using TMPro;
using Unity.XR.PXR;
using UnityEngine;

public class FloorCapture : MonoBehaviour
{
    [SerializeField]
    private TextMeshProUGUI textMesh;
    
    // Start is called before the first frame update
    void Start()
    {
        GetStarted();
    }

    private async void GetStarted()
    {
        var startRes = await PXR_MixedReality.StartSenseDataProvider(PxrSenseDataProviderType.SceneCapture);
        textMesh.text = "startSceneDataProvider: " + (startRes == PxrResult.SUCCESS).ToString() + "\n";
        if (startRes == PxrResult.SUCCESS)
        {
            OnBtnPressedLoadSceneData();
        }

    }

    // Update is called once per frame
    //void Update()
    //{

    //}

    private async void OnBtnPressedLoadSceneData()
    {
        var result = await PXR_MixedReality.QuerySceneAnchorAsync(null);
        textMesh.text += "queryAnchor: " + result.result.ToString() + "\n";
        if (result.result == PxrResult.SUCCESS)
        {
            textMesh.text += "anchorCount: " + result.anchorHandleList.Count.ToString() + "\n";
            if (result.anchorHandleList.Count > 0)
            {
                foreach (var item in result.anchorHandleList)
                {
                    var result1 = PXR_MixedReality.GetSceneSemanticLabel(item, out var label);
                    if (result1 == PxrResult.SUCCESS)
                    {
                        DrawSceneModel(item, label);
                    }
                }
            }
            else
            {
                var startSceneCapture = await PXR_MixedReality.StartSceneCaptureAsync();
                if (startSceneCapture == PxrResult.SUCCESS)
                {
                    textMesh.text += "##startCaptureScene##";


                }


            }



        }

    }

    // 画出对应的物体
    private void DrawSceneModel(ulong anchorHandle, PxrSemanticLabel label)
    {
        /*
         * UnKnown0,
           Floor-------Polygon
           Ceiling,----Polygon
           Wall,-------Box2D
           Door,-------Box2D
           Window,-----Box2D
           Opening,----Box2D
           Table,------Box3D
           Sofa,-------Box3D
           Chair,------Box3D
         */

        switch (label)
        {
            case PxrSemanticLabel.Unknown:
                break;
            case PxrSemanticLabel.Ceiling:
                break;
            case PxrSemanticLabel.Floor:
                {
                    var result = PXR_MixedReality.GetScenePolygonData(anchorHandle, out var vertices);
                    if (result == PxrResult.SUCCESS)
                    {
                        var verVector3S = Array.ConvertAll(vertices, v2 => new Vector3(v2.x, v2.y, 0f));

                        var sceneAnchor = new GameObject(anchorHandle.ToString());
                        var polygon = new GameObject();
                        var lineRenderer = polygon.AddComponent<LineRenderer>();
                        lineRenderer.startColor = Color.red;
                        lineRenderer.endColor = Color.red;
                        lineRenderer.startWidth = 0.05f;
                        lineRenderer.positionCount = verVector3S.Length;
                        lineRenderer.loop = true;
                        lineRenderer.useWorldSpace = false;
                        lineRenderer.endWidth = 0.1f;
                        lineRenderer.material = new Material(Shader.Find("Sprites/Default"));
                        lineRenderer.SetPositions(verVector3S);
                        polygon.transform.SetParent(sceneAnchor.transform);
                        PXR_MixedReality.LocateAnchor(anchorHandle, out var anchorPosition, out var anchorRotation);
                        sceneAnchor.transform.rotation = anchorRotation;
                        sceneAnchor.transform.position = anchorPosition;
                        textMesh.text += "floorAnchorPosition: " + anchorPosition.ToString() + "\n";
                    }
                    //else
                    //{
                    //    // 日志
                    //}
                }
                break;
            case PxrSemanticLabel.Wall:
            case PxrSemanticLabel.Door:
            case PxrSemanticLabel.Window:
            case PxrSemanticLabel.Opening:
            case PxrSemanticLabel.VirtualWall:
                //{
                //    var result = PXR_MixedReality.GetSceneBox2DData(anchorHandle, out var offset, out var extent);
                //    if (result == PxrResult.SUCCESS)
                //    {
                //        // (暂不支持 Offset)
                //        var sceneAnchor = new GameObject(anchorHandle.ToString());
                //        var box2D = GameObject.CreatePrimitive(PrimitiveType.Cube);
                //        box2D.transform.localScale = new Vector3(extent.x, 0, extent.y);
                //        box2D.transform.localEulerAngles = new Vector3(90f, 0, 0);
                //        PXR_MixedReality.LocateAnchor(anchorHandle, out var anchorPosition, out var anchorRotation);
                //        box2D.transform.SetParent(sceneAnchor.transform);
                //        sceneAnchor.transform.rotation = anchorRotation;
                //        sceneAnchor.transform.position = anchorPosition;
                //    }
                //    else
                //    {
                //        // 日志
                //    }
                //}
                break;
            case PxrSemanticLabel.Table:
            case PxrSemanticLabel.Sofa:
            case PxrSemanticLabel.Chair:
                {
                    var result = PXR_MixedReality.GetSceneBox3DData(anchorHandle, out var position, out var rotation, out var extent);
                    if (result == PxrResult.SUCCESS)
                    {
                        var sceneAnchor = new GameObject(anchorHandle.ToString());
                        var box3D = GameObject.CreatePrimitive(PrimitiveType.Cube);
                        // (暂不支持 Rotation)
                        box3D.transform.localPosition = position;
                        box3D.transform.localScale = extent;
                        PXR_MixedReality.LocateAnchor(anchorHandle, out var anchorPosition, out var anchorRotation);
                        box3D.transform.SetParent(sceneAnchor.transform);
                        sceneAnchor.transform.rotation = anchorRotation;
                        sceneAnchor.transform.position = anchorPosition;
                    }
                    else
                    {
                        // 日志
                    }
                }
                break;
        }
    }

}
