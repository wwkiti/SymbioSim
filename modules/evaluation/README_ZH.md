# 评估与反馈报告

[English](README.md) | 简体中文 · [SymbioSim 首页](../../README_ZH.md) · [接入你的方法](../../README_ZH.md#6-接入你的方法--扩展指南)

**状态 — 占位（Placeholder）。** [EmbodiedAR](../../EmbodiedAR/README_ZH.md#使用流程) 已支持可视化检查、录制和回放。自动评分和报告生成仍在规划中，尚无评估命令行工具。

## [Planned / Example Interface] 规划接口示例

- **输入** — 运行编号、方法版本与配置、场景和标定编号、轨迹或录制文件，以及任务所需的参考数据，例如实测标记点。
- **输出** — 结构化报告，包含指标定义、单位、数值、失败案例和证据链接。缺失观测与零误差要分开记录。
- **对比** — 各次运行保持输入和指标定义一致。检查误差最大的案例，修改一个参数后重跑，与基线报告对比。

下面用虚构数值演示未参与拟合的标记点误差。报告格式尚待确定，示例不代表项目实测结果。

```json
{
  "run_id": "example-02",
  "method": "example-registration",
  "scene_id": "chair",
  "calibration_id": "cal-01",
  "metric": "landmark_distance",
  "unit": "m",
  "value": 0.04,
  "threshold": 0.03,
  "failed_case": "chair-back",
  "feedback": "Check scene scale and the positive X marker."
}
```

## 贡献指标

代码放在 `modules/evaluation/<method>/`。在独立 README 中说明参考数据、公式、聚合方式、阈值和可复现的测试。距离指标可测试两点重合、已知位移和缺失参考点三种情况。附一份小型预期报告，方便他人无需头显即可检查改动。
