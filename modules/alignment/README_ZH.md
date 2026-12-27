# 空间对齐与配准

[English](README.md) | 简体中文 · [SymbioSim 首页](../../README.md) · [接入你的方法](../../README.md#6-接入你的方法--扩展指南)

**状态 — 集成中（In Integration）。** 此目录为独立配准工具箱占位。[KuavoCon](../../KuavoCon/README_ZH.md) 已实现头显锚点标定与恢复，EmbodiedAR 需要事先配准好的场景。

## 当前标定约定

S53 动作使用以米为单位、Z 轴向上的右手世界坐标系。场景应与实验室地面原点及 X 轴正方向一致。PICO 标定时，方向点应沿 +X 距原点至少 25 厘米。机器人编码器将世界位置 `[x, y, z]` 转为 Unity 的 `[-y, z, x]`，只转换一次。Web 场景保留世界坐标。

加载 3DGS `.ply` 场景前，可用 [SuperSplat Editor](https://superspl.at/editor) 在浏览器中清理、裁剪场景，通过平移、旋转和缩放完成预配准。请按[坐标系对齐流程](../../README.md#4-坐标系对齐与场景配准)完成标定，并在实验室中实测误差。

详见[锚点操作](../../KuavoCon/docs/spatial_anchor_guide.md)和[坐标转换](../../docs/communication_protocol.md)。

## [Planned / Example Interface] 规划接口示例

- **输入** — 重建结果、源坐标轴向与单位、场景和实验室的对应标记点，以及已知尺度。
- **输出** — 已配准的 PLY、含尺度和方向的源坐标系到世界坐标系变换、标定信息及以米为单位的残差。查看前将变换应用到导出的几何数据。
- **测试** — 核对原点和 +X 方向，用未参与拟合的标记点测量误差，再交给[评估模块](../evaluation/README_ZH.md)。

代码放在 `modules/alignment/<method>/`，附独立 README、可复现的标定示例和测试。说明变换顺序，以及尺度未知或标记点不足时的处理方式。
