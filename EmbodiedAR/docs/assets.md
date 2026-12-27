# 资产准备

[中文首页](../README_ZH.md)

按[模型下载说明](../smpl/data/vibe_data/README_ZH.md)准备 SMPL 中性模型，并单独准备辅助回归器和 S53 机器人模型。下表中的路径均相对于 `EmbodiedAR/`。启动后可按[演示步骤](../README_ZH.md#实测演示)测试动作播放。

### 必需与可选文件

| 路径 | 用途 | 完整服务启动是否必需 |
| --- | --- | --- |
| `smpl/data/vibe_data/SMPL_NEUTRAL.pkl` | 默认中性 SMPL 人体模型 | 是 |
| `smpl/data/vibe_data/J_regressor_extra.npy` | SMPL 封装加载的辅助关节回归器 | 是 |
| `robot/kuavos53/urdf/biped_s53.urdf` | 机器人运动学与网格定义 | 是 |
| `robot/kuavos53/meshes/*.STL` | URDF 引用的全部机器人网格 | 是 |
| `scene/*` | 已配准的网格、点云或高斯场景 | 否，演示场景发布后可从 GitHub Releases 下载 |
| `kuavo_s53_data/*.json` | S53 实测动作 | 否，仓库自带 `sit_on_chair.json` |
| `visualization/recordings/*.json.gz` | 历史人体/机器人录制 | 否，录制时自动创建目录 |
| `kuavo_s53_data_video/*` | 配套视频 | 否，当前查看器不依赖此目录 |

SMPL 封装的模型根目录固定为 `smpl/data/vibe_data/`，目前相对进程工作目录解析。因此直接运行 Python 时需从项目根目录启动，或使用会自动切换目录的启动脚本。

完整启动会创建人体网格生成器和 S53 导出器，即使只计划查看场景或机器人，也需要上述必需资产。当前没有“缺少人体模型时自动降级”的模式。

### 放置方式

```text
smpl/data/vibe_data/
├── SMPL_NEUTRAL.pkl
└── J_regressor_extra.npy
robot/kuavos53/
├── urdf/biped_s53.urdf
└── meshes/                      # 文件名须与 URDF 一致
```

通过 [SMPL 官方网站](https://smpl.is.tue.mpg.de/) 了解模型获取和许可。辅助回归器与机器人资产的来源、版本及取得方式尚待维护者补充；源码包不包含下载脚本或可公开下载地址，也不能保证任意版本的同名文件兼容。

`SMPL_NEUTRAL.pkl`、`SMPL_MALE.pkl`、`SMPL_FEMALE.pkl`、模型导出文本、`smpl.obj`、未使用的回归器和人体分割数据已从当前目录删除。模型原目录保留下载说明，运行必需的 `J_regressor_extra.npy` 需另行准备。不要加载来源不可信的 pickle 模型文件。

### SMPL 下载说明

模型参数不随分发包提供。用户应前往 [SMPL 官方网站](https://smpl.is.tue.mpg.de/) 注册、接受相应许可后，从登录后的 Downloads 页面自行取得模型。请链接官方入口，不提供本项目网盘或镜像中的模型副本。[官方模型许可](https://smpl.is.tue.mpg.de/modellicense.html) 包含禁止再分发的条款；商用需另行确认授权。

将兼容的中性模型放到 `smpl/data/vibe_data/SMPL_NEUTRAL.pkl`。默认查看器使用中性模型；`SMPL_MALE.pkl`、`SMPL_FEMALE.pkl` 不是默认运行必需文件，可按使用需求准备。各下载版本的原始文件名可能不同，应核对模型类型及格式后再放置，不能仅通过改名假设兼容。当前版本与官方新下载文件的兼容性尚未验证。

仅有模型下载链接不足以补齐全部运行资产：`J_regressor_extra.npy` 需要另行准备，不能假设官方模型包已包含；S53 URDF/STL 也仍需另行准备。

### 场景与动作

- **动作**。Git 仓库已包含 `EmbodiedAR/kuavo_s53_data/sit_on_chair.json`（207 KB）。克隆仓库并配置好查看器后，即可测试动作播放，无需下载场景。
- **可选场景**。`3dgs_registered.ply` 约 393 MB，超过 GitHub 对 Git 仓库的 100 MB 单文件限制。场景发布后，请从 [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) 下载，保存到 `EmbodiedAR/scene/3dgs_registered.ply`。若 `scene/` 目录不存在，请先创建。

场景选择器扫描 `scene/`，支持 `.ply`、`.splat`、`.spz`、`.ksplat`、`.sog` 和 `.zip`。PLY 文件头包含三角面时按网格加载，否则交给 Spark。大场景可能占用大量浏览器内存，推荐使用简化场景。场景坐标直接取自文件，需自行处理尺度、原点与配准。

在“机器人动作”中加载 `sit_on_chair.json`，预览首帧后点击“播放”。动作字段及 VR 转换见[协议说明](../../docs/communication_protocol.md)。

### 故障定位

| 现象 | 检查项 |
| --- | --- |
| 启动时报 SMPL 文件不存在 | 工作目录、`SMPL_NEUTRAL.pkl` 路径与文件兼容性 |
| 缺少 `J_regressor_extra.npy` | 辅助回归器需单独准备，不应假设官方模型包已包含 |
| URDF 或 STL 加载失败 | `robot/kuavos53/` 布局及 URDF 引用的全部网格 |
| 场景列表为空 | 文件是否位于 `scene/` 顶层、后缀是否受支持 |
| 网页空白或脚本加载失败 | 是否通过 Python HTTP 服务打开、`ui-assets/` 是否完整 |
| Pico 没有有效帧 | UDP 目标地址/端口、epoch 字段、24 个关节及接收端防火墙 |
