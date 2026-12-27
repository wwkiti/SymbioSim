Shader "Custom/tmp"
{
    Properties
    {
        // _Color ("Color", Color) = (1,1,1,1)
        _MainTex ("Albedo (RGB)", 2D) = "white" {}
        // _Glossiness ("Smoothness", Range(0,1)) = 0.5
        // _Metallic ("Metallic", Range(0,1)) = 0.0
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"

            struct appdata
            {
                float4 vertex : POSITION;
            };

            struct v2f
            {
                float4 pos : SV_POSITION;
                float4 screenPos : TEXCOORD0;
            };
            v2f vert(appdata v)
            {
                v2f o;
                o.pos = UnityObjectToClipPos(v.vertex);
                o.screenPos = ComputeScreenPos(o.pos);
                return o;
            }

            sampler2D _CameraDepthTexture;

            fixed4 frag(v2f i) : SV_Target
            {
                // 计算屏幕空间UV
                float2 uv = i.screenPos.xy / i.screenPos.w;

                // 从深度纹理中读取深度值
                float depth = SAMPLE_DEPTH_TEXTURE(_CameraDepthTexture, uv);
                // 将深度值转换为线性深度
                depth = Linear01Depth(depth);

                // 输出深度值（灰度图）
                return fixed4(depth, depth, depth, 1);
            }
            ENDCG
        }
    }
    FallBack "Diffuse"
}


