# 三维环境重建

[English](README.md) | 简体中文 · [SymbioSim 首页](../../README_ZH.md) · [接入你的方法](../../README_ZH.md#6-接入你的方法--扩展指南)

**状态 — 占位（Placeholder）。** 此目录预留给重建方法，尚未提供训练、导出脚本或命令行工具。

## [Planned / Example Interface] 规划接口示例

| 阶段 | 数据 |
| --- | --- |
| 输入 | 图像或 RGB-D 帧、相机内参及可用的位姿。注明采集顺序、深度单位和位姿变换方向。 |
| 输出 | PLY 格式的三维高斯泼溅（3DGS）场景或三角网格，另附源坐标系、轴向、尺度和重建参数。 |
| 交接 | 将场景和元数据交给[空间配准模块](../alignment/README_ZH.md)。如果尺度未知，请在配准前明确标出。 |

## 贡献方法

代码放在 `modules/reconstruction/<method>/`。在独立 README 中写清依赖、复现步骤、可使用的小型测试输入和预期导出结果。用一段已知距离检查导出前后的尺度，并确认 PLY 文件头与几何类型一致。

重建可独立运行。如需查看配准后的结果，将 PLY 放在 `EmbodiedAR/scene/`，按[查看器说明](../../EmbodiedAR/visualization/frontend/web_viewer/README_ZH.md#场景文件)加载。查看器直接使用文件中的坐标。
