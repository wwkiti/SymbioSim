# 贡献指南

[中文首页](README_ZH.md)

项目许可证和对外反馈渠道仍待维护者确认。正式接受外部贡献前应先明确贡献代码的授权方式。目前可根据下列流程进行本地开发和审阅。

### 开发

1. 阅读 README 和资产准备说明，建立 Python 环境。参考版本取自现有环境；新环境安装需要另行验证。
2. 安装 `requirements-dev.txt`。前端修改先在 `visualization/frontend/web_viewer/` 中执行 `npm ci`。
3. 将本地模型、场景和实测数据留在资产目录；用于展示格式的示例优先使用合成数据。
4. 保持设备接入、坐标变换、播放时钟和界面职责清晰。涉及坐标变换时同步更新中文协议文档。

### 验证

```bash
# 完整 Python 测试，包含 unittest 用例和 pytest 函数用例
python -m pytest pico_tracker/test_smpl_conversion.py visualization/backend/test -q

# 没有 pytest 时可运行 unittest 部分，但不包含所有测试
python -m unittest discover -s visualization/backend/test -v

# 前端
cd visualization/frontend/web_viewer
npm run typecheck
npm run build
npx playwright install chromium
npm run test:browser
```

TCP 测试需要系统允许本机 socket。协议和网格 HTTP 响应测试使用合成样本；动作预处理测试由 `synthetic_robot.py` 生成简化的 27 关节 URDF，不依赖私有模型。它只验证播放与运动学数据流，不能代替 S53 真实几何及设备的集成验证。浏览器测试使用模拟 API，不启动真实设备；构建后的 `ui-assets/` 供 Python 服务直接提供，应与前端源码一同更新。

播放器、录制和坐标变换修改应验证其实际行为及原有约束；纯文档改动检查命令、路径和中文内容是否一致即可。

### 问题与变更说明

反馈时提供操作系统、Python/Node 版本、启动方式、复现步骤、预期/实际行为以及去除敏感信息后的错误日志。说明所用资产版本，但不要附带未获公开授权的模型、原始录制或人员画面。

提交审阅材料时写明改动目的、验证结果和仍存在的限制。第三方代码需保留来源及许可证；不得将第三方许可覆盖为项目自身许可。对外反馈和非公开安全问题的具体联系方式由维护者在发布前补充。
