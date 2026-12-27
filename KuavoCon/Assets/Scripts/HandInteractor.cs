using System.Collections.Concurrent;
using TMPro;
using UnityEngine;

public class HandInteractor : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField]
    private PicoOpenXRHandInput mHand;

    [SerializeField]
    private TextMeshProUGUI testMesh;

    [SerializeField]
    private Transform holder;

    private TankSelectBehavior tank;
    private bool isTankInHand = false;
    private bool pinch = false;
    private static ConcurrentQueue<string> boxParams = new ConcurrentQueue<string>();


    void Start()
    {
        Time.fixedDeltaTime = 1f / 50f;
    }
    private void FixedUpdate()
    {
        if (tank != null)
        {
            Vector3 boxPos = tank.gameObject.transform.position;
            Quaternion boxRot = tank.gameObject.transform.rotation;
            string message = boxPos.ToString() + boxRot.ToString();
            //boxParams.Enqueue(message);
            
        }
    }
    // Update is called once per frame
    void Update()
    {
        pinch = mHand != null && (mHand.Pinch || mHand.PinchStrength > 0);

        if(!pinch && isTankInHand)
        {
            if (testMesh != null) testMesh.text = "Realease Tank";
            if(tank != null)
            {
                isTankInHand = false;
                tank.transform.parent = holder;
                tank.setHolder(holder);
                tank.SelectExited();
            }
        }


    }

    private void OnTriggerEnter(Collider other)
    {
        tank = other.GetComponent<TankSelectBehavior>();
        
    }

    private void OnTriggerStay(Collider other)
    {
        if(mHand != null)
        {
            if (mHand.Pinch && !isTankInHand)
            {
                tank = other.GetComponent<TankSelectBehavior>();
                if (tank != null)
                {
                    if (testMesh != null) testMesh.text = "Grab Tank";

                    tank.transform.parent = transform;
                    //tank.transform.localPosition = Vector3.zero;
                    //tank.transform.localRotation = Quaternion.identity;
                    isTankInHand = true;
                    tank.SelectEntered();
                }

            }
            else
            {
                tank = other.GetComponent<TankSelectBehavior>();
                if (tank != null)
                { 
                    tank.setHolder(holder);
                    tank.SelectExited();
                    tank.transform.parent = holder;
                    isTankInHand = false;
                    tank = null;
                }
            }
        }

        if (testMesh != null)
        {
            testMesh.text = System.DateTime.Now.ToString() + " Pinch " +
                (mHand != null && mHand.Pinch) + " isTankInhand " + isTankInHand;
        }
    }

    private void OnTriggerExit(Collider other)
    {
        if (tank == null) return;
        tank.setHolder(holder);
        tank.SelectExited();
        tank.transform.parent = holder;
        isTankInHand = false;
        tank = null;
    }
}
