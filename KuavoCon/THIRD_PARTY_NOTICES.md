# 第三方与发布说明

项目自身许可证与版权归属待维护者确认。本次整理不替项目指定许可证。

| 内容 | 处理方式 |
| --- | --- |
| Unity、XR Hands、OpenXR、XR Interaction Toolkit、TextMesh Pro 等 | 由包清单、锁文件及已有 Assets 示例记录；保留现有许可和版权说明，按各包条款分发 |
| PICO Integration SDK | Git 地址固定 `release_3.4.0`；保留包清单与锁定版本，许可遵循上游 |
| 定制 URDF Importer | 本地 TGZ 包含 LICENSE 和 UnityMeshImporter 的 LICENSE.md；保留整个 TGZ，修改内容/上游对应版本仍需进一步登记 |
| STL Git 包 | Git 来源和解析提交见 packages-lock.json；首次打开需获取依赖 |
| S53 模型、手模型、材质贴图和字体 | 运行资源保留，不据本地存在推断其公开权；来源及公开分发授权待维护者核对 |
| 原 APK | 已按维护者确认删除；后续二进制应从核对后的源码重新构建 |

没有在本次文件检查中发现 keystore/jks/pem 等私钥文件；基础模式扫描未发现密钥特征，这不等于完整安全审计。当前 `androidUseCustomKeystore=0`；PICO 平台 App ID、签名文件名与签名别名已清空，使用者按自己的平台应用和发布签名配置。

保留 `Assets/`、所有 `.meta`、`Packages/`、`ProjectSettings/`、`UnityPackages/` 和文档。Unity 缓存和用户设置应在编辑器关闭后清理。不要为了缩小包直接删除被场景引用的模型、材质、字体或导入样例。本次保留项目原有源码改动；已按维护者确认删除 Git 历史、APK、Library、Logs、UserSettings 和工具锁目录。
