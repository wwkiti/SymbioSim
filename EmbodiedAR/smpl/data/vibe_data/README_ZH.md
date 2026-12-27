# SMPL 模型下载与放置

[English](README.md) | 简体中文

[SMPL 代码与模型](../../README_ZH.md) · [EmbodiedAR 安装说明](../../../README_ZH.md#安装与启动)

模型参数已从当前项目移除。请在此目录放置自行取得授权的兼容模型。

1. 打开 [SMPL 官方网站](https://smpl.is.tue.mpg.de/)，注册并登录。
2. 阅读并接受适用的 [官方模型许可](https://smpl.is.tue.mpg.de/modellicense.html)，进入登录后的 Downloads 页面下载 SMPL 模型。
3. 核对类型及格式，将兼容的中性模型放在本文件同目录，最终路径为 `smpl/data/vibe_data/SMPL_NEUTRAL.pkl`。当前尚未验证最新官方下载版本的兼容性，不能仅靠改名假设兼容。

| 文件 | 要求 |
| --- | --- |
| `SMPL_NEUTRAL.pkl` | 默认查看器必需，从官方自行取得 |
| `SMPL_MALE.pkl`、`SMPL_FEMALE.pkl` | 可选，默认查看器不使用 |
| `J_regressor_extra.npy` | 项目封装必需，需在本地另行准备。Git 仓库不包含该文件。其来源及分发许可仍需维护者核对，不应假设官方模型包包含它 |

官方下载需要用户自行注册及接受许可，此处提供官方入口，不提供模型镜像或绕过登录的直链。不要把下载后的 SMPL 参数文件加入公开分发包。其他运行资产见 [资产说明](../../../docs/assets.md)。
