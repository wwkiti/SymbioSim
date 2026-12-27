using UnityEngine;

public class TankSelectBehavior : MonoBehaviour
{
    
    private Transform holder;

    [SerializeField]
    private Material normalMaterial;
    [SerializeField]
    private Material chosenMaterial;

    
    public void setHolder(Transform h)
    {
        holder = h;
    }
    public void SelectEntered()
    {
        Renderer re = FindRendererInHierarchy(gameObject);
        if (re != null)
        {
            re.material = chosenMaterial;
        }
    }

    public void SelectExited()
    {
        ResetTank();
        Renderer re = FindRendererInHierarchy(gameObject);
        if (re != null)
        {
            re.material = normalMaterial;
        }

    }

    public void ResetTank()
    {
        transform.parent = holder;
    }

    Renderer FindRendererInHierarchy(GameObject obj)
    {
        // 检查当前物体是否有 Renderer 组件
        Renderer renderer = obj.GetComponent<Renderer>();
        if (renderer != null)
        {
            return renderer;
        }

        // 遍历子物体
        foreach (Transform child in obj.transform)
        {
            Renderer childRenderer = FindRendererInHierarchy(child.gameObject);
            if (childRenderer != null)
            {
                return childRenderer;
            }
        }

        // 当前物体及其子物体都没有 Renderer
        return null;
    }
}
