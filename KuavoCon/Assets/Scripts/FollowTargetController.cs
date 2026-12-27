using UnityEngine;

public class FollowTargetController : MonoBehaviour
{
    // Start is called before the first frame update
    //[SerializeField]
    //private Transform target; // 要跟随的目标
    //private Vector3 positionOffset = new Vector3(0f, 0f, 1f); // UI 相对目标的偏移量
    //private float fixedRotationX = 0f; // 固定的 X 轴旋转
    //private float fixedRotationZ = 0f; // 固定的 Z 轴旋转

    //void Update()
    //{
    //    if (target == null)
    //    {
    //        Debug.LogWarning("Target is not assigned!");
    //        return;
    //    }

    //    // 1. 更新位置，保持相对偏移
    //    Vector3 targetPosition = target.position + target.forward;
    //    transform.position = targetPosition;
    //    //transform.position = target.position + positionOffset;

    //    // 2. 获取目标的旋转
    //    Vector3 targetEulerAngles = target.eulerAngles;

    //    // 3. 设置 UI 的旋转：锁定 X 和 Z 轴，Y 轴跟随目标
    //    transform.rotation = Quaternion.Euler(fixedRotationX, targetEulerAngles.y, fixedRotationZ);
    //}


    [SerializeField]
    private Transform target; // 要跟随的目标
    [SerializeField]
    private float distanceFromTarget = 1f; // UI 到目标的距离

    private Vector3 initialOffset; // UI 与目标的初始偏移量

    void Start()
    {
        if (target == null)
        {
            Debug.LogWarning("Target is not assigned!");
            return;
        }

        // 记录初始偏移，UI 和目标的相对位置
        //initialOffset = transform.position - target.position;
        initialOffset = new Vector3(0f, 0f, distanceFromTarget);
    }

    void Update()
    {
        if (target == null)
        {
            Debug.LogWarning("Target is not assigned!");
            return;
        }

        // 获取目标的旋转（绕 Y 轴旋转）
        Vector3 targetEulerAngles = target.eulerAngles;
        float targetYRotation = targetEulerAngles.y;

        // 计算目标位置和UI位置
        Vector3 targetPosition = target.position;//+ new Vector3(initialOffset.x, 0f, initialOffset.z);

        // 计算UI的旋转，保持绕 Y 轴旋转
        Quaternion targetRotation = Quaternion.Euler(0f, targetYRotation, 0f);

        // 1. UI 位置更新，保持相对目标的偏移
        transform.position = targetPosition + targetRotation * initialOffset;
        if (gameObject.name == "Sphere")
        {
            transform.position = new Vector3(transform.position.x,-2f,transform.position.z);
        }

        // 2. UI 旋转保持固定，绕 X 和 Z 轴不变，只改变 Y 轴
        transform.rotation = Quaternion.Euler(transform.rotation.eulerAngles.x, targetYRotation, transform.rotation.eulerAngles.z);
    }


}
