# Evaluation and feedback reports

English | [简体中文](README_ZH.md) · [SymbioSim Home](../../README_EN.md) · [Add Your Method](../../README_EN.md#6-add-your-method)

**Status — Placeholder.** [EmbodiedAR](../../EmbodiedAR/README.md#using-the-viewer) supports visual inspection, recording and replay. Automated scoring and report generation are planned. There is no evaluation CLI yet.

## [Planned / Example Interface]

- **Input** — Run ID, method version and configuration, scene and calibration IDs, trajectory or recording, plus task-specific references such as surveyed landmarks.
- **Output** — A structured report containing metric definitions, units, values, failed cases and links to evidence. Distinguish missing observations from zero error.
- **Comparison** — Keep inputs and metric definitions fixed across runs. Inspect the worst case, change one parameter and compare the new report with the baseline.

Illustrative report fragment with invented values for a held-out landmark test. This is a proposed schema, with no measured project results.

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

## Contribute a metric

Place code in `modules/evaluation/<method>/` with a README describing required references, formula, aggregation, thresholds and a reproducible test. For a distance metric, test coincident points, a known displacement and a missing reference. Include a small expected report so others can check changes without a headset.
