using TMPro;
using UnityEngine;

public class ShowAxisInfo : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField]
    private GameObject xrOrign;

    [SerializeField]
    private GameObject cube;

    [SerializeField]
    private TextMeshProUGUI textMesh;
    void Start()
    {
        
    }

    // Update is called once per frame
    void Update()
    {
        textMesh.text = "positon: " + xrOrign.transform.position + "\n" + "rotation: " + xrOrign.transform.rotation.eulerAngles + "\n"
                       + "cubepositon: " + cube.transform.position + "\n" + "cuberotation: " + cube.transform.rotation.eulerAngles + "\n";
    }
}
