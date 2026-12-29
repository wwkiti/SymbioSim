# 第三方代码与资产

[中文首页](README_ZH.md)

项目自身许可证待定。下表用于记录已识别的第三方来源，既不为整个项目指定许可证，也不授予本地模型或采集数据的公开权。

| 内容 | 来源与现有许可 | 整理结果 / 待办 |
| --- | --- | --- |
| `smpl/smpl.py` | 文件头声明借用并扩展自 [SPIN](https://github.com/nkolot/SPIN)；[上游 LICENSE](https://github.com/nkolot/SPIN/blob/master/LICENSE) | 保留注释，补充 [许可原文](licenses/SPIN-LICENSE.txt)；发布前核对具体版本和改动范围 |
| `vendor/three/` | Three.js；MIT | 保留目录内 [LICENSE](visualization/frontend/web_viewer/vendor/three/LICENSE)；现有前端文档标记版本 0.180.0 |
| `vendor/spark/spark.module.js` | Spark；上游 2.1.0 为 MIT | 补充该版本 [许可原文](licenses/Spark-2.1.0-LICENSE.txt)，发布前确认本地构建来源及版本 |
| `@radix-ui/themes` 3.3.0 | [Radix Themes](https://github.com/radix-ui/themes)（MIT，WorkOS） | 组件与样式随前端构建产物本地分发，包内的 MIT 许可原文已收入 [npm 许可材料](licenses/npm-dependencies.txt) |
| React、Radix UI、Motion、Lucide 等 npm 依赖 | 由 `package.json` 与 `package-lock.json` 记录 | 已汇总 87 个生产依赖包的 [许可材料](licenses/npm-dependencies.txt)；保留捆绑许可注释/伴随文件 |
| `react-remove-scroll-bar` 2.3.8 | npm 包声明 MIT，但未附许可文件 | 已保留 [当前上游许可参考](licenses/react-remove-scroll-bar-upstream-LICENSE.txt)；与安装版本的对应关系待核对 |
| SMPL 模型与相关数据 | [SMPL 官方网站](https://smpl.is.tue.mpg.de/)；按各文件来源及授权核对 | 留在本地，不进入源码包；模型、回归器和衍生数据需分别核对 |
| S53 URDF/STL、场景、动作、录制与视频 | 仓库中未找到足够的来源/授权材料 | 留在本地；具体发布范围及获取渠道待维护者确认 |
| 现有界面及开场素材 | 现有界面及开场素材的具体来源待核对 | 版权归属和公开授权待维护者确认 |

Python 包的版本见 `requirements.txt`。这些包通过安装获取，不随源码 ZIP 复制其安装目录；使用和再分发仍需遵守各自许可证。项目对第三方源码的修改不改变其原始许可要求。

若更新本地 vendor 库，应同时记录版本、来源、修改情况并更新许可。该清单是已识别内容的登记，不是完成全部版权审查的声明。

## 可选交互推理

`visualization/inference/` 适配自 VitaHome 的 traj_share_v2、交互初始化和实时推理流程。HumanML 特征处理沿用源项目注明的 [text-to-motion](https://github.com/EricGuo5513/text-to-motion) 来源，四元数实现保留原版权声明。源目录没有附带该声明引用的独立许可文本，发布前需确认相关授权。检查点、CLIP、分词器、SMPL 参数和训练数据不随代码分发。
