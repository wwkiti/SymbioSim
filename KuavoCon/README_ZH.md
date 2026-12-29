# KuavoCon · PICO VR 客户端

[English](README.md) | 简体中文

[SymbioSim 首页](../README.md) · [两端共同的 IP 与连接配置](../docs/vr_pc_setup_zh.md)

KuavoCon 是 EmbodiedAR 的 Unity VR 客户端，面向 PICO 4 Ultra：接收 Web 端的 S53 机器人动作，在头显显示机器人；通过空间锚点建立实验室坐标系，并将人体骨骼通过 UDP 发送给 Python 接收端。

项目许可证待定。源码、模型、字体、材质和第三方包的公开授权需分别核对，见 [第三方与发布说明](THIRD_PARTY_NOTICES.md)。最终由维护者手动压缩目录，不自动生成 ZIP。

## 设备兼容性

此前版本已在 PICO 真机验收，本次实时交互改动还需重新验收。 KuavoCon 面向 PICO 4 Ultra，未设置型号或设备序列号白名单。请根据下表核对所用头显的兼容性。

| 项目 | 要求与限制 |
| --- | --- |
| PICO 4 Ultra 系列 | 官方 SDK 系统要求为 PICO OS 5.14.0 及以上 |
| PICO 4 系列 | 官方 SDK 系统要求列为 PICO OS 5.13.0；SDK 3.4.0 已加入该系列的空间锚点支持，但本工程尚未验证其完整流程，不保证直接兼容 |
| Neo3 及其他型号 | 未验证，不列为本工程已支持设备 |
| 空间锚点 | 必须支持当前 PICO 空间锚点 API，并允许空间数据权限；启动流程依赖锚点标定/恢复，没有不支持锚点时自动跳过的降级模式 |
| 人体动捕配件 | 需要 PICO Motion Tracker 完成配对和标定，设备返回有效身体追踪状态后才发送人体数据 |
| 骨骼模式 | 使用 24 关节全身模式；当前 Python 接收端不接受半身骨骼 |
| 操作与网络 | 首次锚点标定按现有流程使用手柄；头显和电脑需处于可互通的局域网 |

SDK 要求参考 [PICO 官方硬件和软件要求](https://developer-cn.picoxr.com/document/unity/hardware-and-software-requirements/)、[SDK 3.4.0 更新说明](https://github.com/Pico-Developer/PICO-Unity-Integration-SDK/releases/tag/release_3.4.0) 和 [身体追踪说明](https://developer.picoxr.com/document/unity/body-tracking/)。具体功能还取决于设备固件、权限与追踪状态；版本达到上述要求不等于本工程已经验证兼容。

按[坐标系对齐流程](../README.md#4-坐标系对齐与场景配准)设置实验室原点和朝向。标定后，请在自己的实验室中核对对齐效果。

## 环境与依赖

- Unity **2022.3.62f3**，以 `ProjectSettings/ProjectVersion.txt` 为准。
- 安装 Android Build Support 及配套 SDK、NDK、OpenJDK。当前配置为 ARM64、IL2CPP，最低 Android API 29。
- PICO SDK 的 Git 依赖固定为 `release_3.4.0`；OpenXR 1.14.3、XR Hands 1.4.3、XR Interaction Toolkit 的具体解析版本见 `Packages/packages-lock.json`。
- 保留 `Packages/manifest.json`、`packages-lock.json` 和 `UnityPackages/urdf-importer-0.5.2-android-safe-patched.tgz`。URDF 导入器是本地修改包，不能直接删除或替换为未核对的上游版本。
- 首次打开项目需通过 Unity Package Manager 获取依赖；`Library/` 会重新生成。Git 依赖需要可用的 Git 和网络。

## 打开与构建

1. 在 Unity Hub 中添加本目录，使用上述精确版本打开，等待导入和包解析完成。
2. 将构建平台切换到 Android，检查 PICO/OpenXR 设置及 Console 错误。
3. Build Settings 中保留并按顺序启用三个场景：`LabAnchorStartup` → `AnchorCalibration` → `RobotKuavoInteractor`。不要从主场景跳过锚点启动流程验证真机功能。
4. 核对下方网络配置，再 Build / Build And Run 安装到头显。当前包名为 `com.kuavo.kuavocon`。
5. PICO 平台 App ID、签名文件名和签名别名已清空，且当前未启用自定义签名。若使用需要 App ID 的平台服务，请配置自己的平台应用；正式发布时自行准备签名，密钥与口令不放入源码。

## 网络配置与实时交互

在主场景的 `PicoBodyStream` 对象上，`KuavoNetworkSettings` 管理三条链路。按用户保存值、场景值、代码默认值的优先级逐项加载。修改 Inspector 时以该组件为准，并保持接收器和推流器的序列化值一致。头显中可以直接改 IP，无需重新构建。

| 路径 | 默认目标 | 用途 |
| --- | --- | --- |
| TCP | `192.168.31.230:10086` | 接收 S53 世界位姿，连接超时 5 秒，断线间隔 1 秒重试 |
| UDP | `192.168.31.230:10086` | 发送 24 关节 PBS3，目标 60 Hz，保持 `sendJson=false`，端口匹配 `PICO_TRACKER_PORT` |
| HTTP | `http://192.168.31.230:8081` | 查询推理状态、选择动作和控制 VR 发送 |

1. 在电脑上按 [EmbodiedAR 推理说明](../EmbodiedAR/docs/live_interaction.md) 准备依赖和权重，在 EmbodiedAR 目录执行 `./start_web_viewer.sh --pico`。在网页点击“连接设备”，确认三个端口可从头显访问。也可加 `--infer Handshake --infer-vr` 直接启动握手并打开 VR 发送。
2. 从启动场景完成[空间标定或恢复](docs/spatial_anchor_guide.md)。使用手柄射线或捏合射线点击正前方偏下的“实时交互”。面板展开后固定在世界空间，转头可看清边缘按钮。点击“居中”移回当前视线前方。点击服务器地址，用数字键盘输入电脑的实际 IPv4，点击“应用”。三个端点同时切换，重启后保留设置。“恢复默认”会同时恢复表中的 IP 和三个端口，不影响空间锚点或 epoch。
3. 点击动作名称，从 14 个标签中选择动作，点击“开始推理”或“切换动作”。“新一轮”重置服务器当前动作。“停止推理”保留设备会话和末姿态。从头显或网页开始推理时默认开启 VR 发送。手动关闭后，切换、重置和重新开始都保留该选择。若网页有预测而头显没有动作，请确认面板上显示“VR 发送 开”。
4. 主面板顶部两行显示 TCP、人体 UDP、锚点、当前动作、推理状态和 VR 开关。绿色圆点表示正常，橙色表示等待或预热，红色表示异常。底部显示追踪代次、服务端帧龄或错误提示。状态查询超时为 2 秒，控制命令超时为 4 秒。若提示 HTTP 超时或连接失败，请检查服务器地址、端口和防火墙。若提示服务版本较旧，请在电脑端重启 `./start_web_viewer.sh`。状态恢复后查询错误自动清除。TCP、UDP 和锚点仍独立运行。模型预热、Wave 和 High-five 的起始等待期间不会因无首帧而重连。
5. 本地播放为可选入口。可在 `KuavoInteractionPanel.localMotion` 绑定有权使用的 S53 JSON TextAsset，或从代码调用 `Play(Parse(...))`。默认不内置动作文件。本地播放期间继续接收网络帧，播放结束或点击“停止本地回放”后保持末帧，点击“返回实时”后等待新到的有效帧。网页端文件回放由网页独立控制。

**仅限受信任的实验室局域网。** 工程为发布 APK 启用了明文 HTTP。Unity 2022.3 的 [InsecureHttpOption 枚举](https://github.com/Unity-Technologies/UnityCsReference/blob/2022.3/Editor/Mono/PlayerSettings.bindings.cs#L247-L252) 中 `AlwaysAllowed` 对应 `2`，`1` 仅适用于开发构建。自定义 Android Manifest 显式声明 INTERNET 和明文流量。仅向受信任设备开放上述端口，外网部署前应改用 HTTPS、限制访问并关闭明文策略。

## 离线检查和 Windows 构建

在 KuavoCon 根目录运行 `python3 tools/check_kuavo.py`，仅依赖 Python 标准库。已有 `Library/PackageCache` 时自动解析包 GUID，也可用 `--package-cache` 指定同版本包缓存。缺少包缓存时会报告尚待 Unity 解析的外部资源数量。静态检查不覆盖 Unity 导入、IL2CPP、设备权限或追踪效果。

在安装了上述 Unity 和 Android 模块的 Windows 电脑上关闭占用本工程的 Unity 实例。在 KuavoCon 根目录运行以下 PowerShell。首个命令编译 Android Player 脚本，第二个命令构建非 AAB、非 Gradle 导出的 APK。

```powershell
$Unity = 'C:\Program Files\Unity\Hub\Editor\2022.3.62f3\Editor\Unity.exe'
$Project = (Get-Location).Path
$Output = Join-Path $Project 'Builds'
New-Item -Path $Output -ItemType Directory -Force | Out-Null
$CompileLog = Join-Path $Output 'compile.log'
$BuildLog = Join-Path $Output 'build.log'
$Apk = Join-Path $Output 'KuavoCon.apk'
$Common = @('-batchmode', '-quit', '-buildTarget', 'Android', '-projectPath', "`"$Project`"")
$Compile = $Common + @('-nographics', '-executeMethod', 'KuavoBuild.CompileAndroidScripts', '-logFile', "`"$CompileLog`"")
$Process = Start-Process -FilePath $Unity -ArgumentList $Compile -Wait -PassThru
if ($Process.ExitCode -ne 0 -or !(Select-String -Quiet -Path $CompileLog -Pattern 'KUAVO_COMPILE_OK')) {
    throw "Unity compile failed. See $CompileLog"
}
$Build = $Common + @('-executeMethod', 'KuavoBuild.BuildAndroidApk', '-apkPath', "`"$Apk`"", '-logFile', "`"$BuildLog`"")
$Process = Start-Process -FilePath $Unity -ArgumentList $Build -Wait -PassThru
if ($Process.ExitCode -ne 0 -or !(Test-Path $Apk) -or !(Select-String -Quiet -Path $BuildLog -Pattern 'KUAVO_APK_OK')) {
    throw "APK build failed. See $BuildLog"
}
Get-Item $Apk
```

安装前检查合并后的 Android Manifest 中的 INTERNET、空间数据权限和明文策略，以及 PICO SDK 的人体、手部与透视元数据。保留 PXR Loader 和现有 XR 设置。安装后复测手势、面板居中及收起、14 类动作、VR 开关、切换 IP、Wi-Fi 中断、应用前后台及[锚点恢复](docs/spatial_anchor_guide.md)。正式的构建及真机表现以本次测试结果为准。

## 使用与文档

- [空间锚点使用说明](docs/spatial_anchor_guide.md)：两点标定、恢复、重新标定和手柄按键。
- [两端连接指南](../docs/vr_pc_setup_zh.md)：IP、端口、启动顺序与故障定位。
- [VR 客户端架构](docs/architecture.md)：模块、场景流程和线程数据流。
- [S53 / Web / VR 协议](../docs/communication_protocol.md)。

[Web 端演示](../EmbodiedAR/README_ZH.md#实测演示)在电脑上运行。Git 仓库已包含 `EmbodiedAR/kuavo_s53_data/sit_on_chair.json`（207 KB），克隆仓库并配置好 EmbodiedAR 后即可测试动作播放。如需查看重建的房间，请在场景发布后从 [GitHub Releases](https://github.com/wwkiti/SymbioSim/releases) 下载 `3dgs_registered.ply`，保存到 `EmbodiedAR/scene/3dgs_registered.ply`。场景文件约 393 MB，超过 GitHub 对 Git 仓库的 100 MB 单文件限制。

两个文件都留在电脑端，无需复制进 Unity。VR 端的机器人模型与关节绑定保存在场景和预制体中。两个应用通过网络通信，运行时不依赖相对目录。

## 目录与清理边界

```text
KuavoCon/
├── Assets/           # 场景、脚本、模型、字体及每个资源的 .meta
├── Packages/         # 包清单和锁文件
├── ProjectSettings/  # Unity 与 Android/XR 设置
├── UnityPackages/    # manifest 引用的定制 URDF 导入包
├── tools/            # 离线静态检查
└── docs/             # 使用及协议文档
```

保留全部 `Assets/` 与对应 `.meta`，不要凭文件大小删除模型、材质、示例依赖或字体。`Library/`、`Logs/`、`Temp/`、`UserSettings/`、IDE 文件和工具锁文件不属于源码，清理时先关闭 Unity。APK 是构建产物；是否随发布提供与源码分开决定。
