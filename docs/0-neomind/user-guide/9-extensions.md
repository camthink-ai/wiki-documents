---
description: "NeoMind 扩展管理指南：Settings → AI & Capabilities → Extensions 入口、安装/卸载（.nep）、官方扩展市场、扩展详情页、按周分片存储（telemetry_shards）、Agent V2 与 extension:<id>:__online 联动、Admin RBAC 权限、CLI（含 extension logs）与 REST API。"
keywords: [NeoMind, 扩展, extension, 安装, 市场, telemetry_shards, extension __online, 进程隔离, 崩溃保护]
tags: [NeoMind, 用户指南]
sidebar_label: "Extension Management"
---

# 扩展管理

扩展（Extension）是 NeoMind 的**可插拔能力模块**——视觉 AI、OCR、天气预报、工业协议桥接、自定义数据源等，都以扩展形式接入。扩展运行在**独立进程**中，通过 FFI 通信，单个扩展崩溃不会影响主服务，实现了真正的故障隔离。

:::tip 入口与权限提示
- **界面入口**：v1.5.0 起，扩展管理统一位于 **Settings → AI & Capabilities → Extensions**（旧路径 `/extensions` 或 `/plugins` 会自动跳转）。
- **权限要求（RBAC）**：安装、上传 `.nep`、卸载、启停、重载与修改配置均需 **Admin** 权限；普通用户仅可只读查看并调用已授权能力。
:::

## 什么是扩展？

扩展为 NeoMind 提供三类能力：

| 能力 | 说明 | 数据形态 | 典型示例 |
|------|------|----------|----------|
| **指标（Metric）** | 扩展产出的时序数据，写入按周分片存储 `data/telemetry_shards/YYYY-Www.redb`（兼容历史 `telemetry.redb`），可在仪表板与规则中使用 | 按时间序列存储 | 天气扩展的 `temperature` 指标 |
| **命令（Command）** | 可被 AI Chat / Agent V2 / API / 规则调用的操作，支持参数与返回值 | 输入参数 → 执行 → 返回 JSON | YOLO 扩展的 `detect` 命令 |
| **组件（Component）** | 仪表板自定义可视化组件，或通过 `nav_section: "add-device"` 贡献的设备接入向导页签 | 在仪表板或 Add Device 中渲染 | 视频流组件、协议设备接入页签 |

一个扩展可以同时声明多种能力。例如 `yolo-video` 同时提供指标（检测统计）、命令（单帧检测）和组件（实时画框画面）。

## 官方扩展

[NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions) 仓库提供官方扩展，通过内置扩展市场一键安装（市场当前版本 **2.14.0**，共 26 个扩展，随扩展仓库发版更新）：

| 扩展 ID | 类别 | 说明 |
|---------|------|------|
| `yolo-video` | 视觉 AI | YOLOv11 实时视频流目标检测（RTSP/摄像头），ROI 统计与越线计数 |
| `yolo-device-inference` | 视觉 AI | 绑定 NE101/NE301 设备图像流的自动 YOLOv8 检测（ROI 监控、越线检测） |
| `image-analyzer` | 视觉 AI | 图像理解与分析（ML 模型懒加载） |
| `face-recognition` | 视觉 AI | 人脸检测与识别 |
| `locate-anything` | 视觉 AI | LocateAnything 视觉定位：目标检测、短语定位、视觉 grounding |
| `video-vlm` | 视觉 AI | 实时视频流 VLM 语义理解（RTSP/文件，板载 LFM2.5-VL） |
| `ocr-device-inference` | OCR | 绑定设备图像流的自动 OCR（SVTR 模型，输出带框结果） |
| `paddle-ocr-v6` | OCR | PP-OCRv6 原生 ONNX 推理（tiny/small/medium 多档模型） |
| `paddle-ocr-vl` | OCR | PaddleOCR-VL 高精度多语言 OCR、表格识别与关键信息抽取 |
| `voice-assistant` | 语音 | 实时语音助手编排：麦克风 → VAD → ASR → LLM → TTS → 扬声器 |
| `sensevoice-asr` | 语音 | SenseVoice-Small 语音识别（中/英/日/韩/粤） |
| `cosyvoice-3` | 语音 | CosyVoice 3 流式 TTS（本机播放 + 合成 wav） |
| `moss-tts-nano` | 语音 | MOSS-TTS-Nano 音色克隆 TTS |
| `voice-edge-tts` | 语音 | Edge TTS（sherpa-onnx ZipVoice，CPU 流式合成） |
| `stream-player` | 流媒体 | 通用视频播放：RTSP / RTMP / HLS / 本地文件（FFmpeg 转码） |
| `deepstream` | 流媒体 | NVIDIA DeepStream 桥接：远程视频管线与事件路由（NG4500） |
| `homeassistant-bridge` | 桥接 | Home Assistant 桥接：实体同步与控制 |
| `lorawan-bridge` | 桥接 | LoRaWAN 桥接：连接 ChirpStack/TTN 传感器，自动发现设备 |
| `modbus-bridge` | 桥接 | Modbus TCP/RTU：PLC、电表、工业传感器 |
| `opcua-bridge` | 桥接 | OPC-UA：连接工业服务器，浏览节点、订阅数据 |
| `bacnet-bridge` | 桥接 | BACnet/IP：楼宇自控设备发现与控制 |
| `onvif-bridge` | 桥接 | ONVIF 摄像头：发现 IP 摄像头、RTSP 取流、PTZ 控制 |
| `uink-rms-bridge` | 桥接 | Uink-RMS 墨水屏：设备注册、遥测采集、显示内容下发 |
| `weather-forecast` | 数据源 | 实时天气预报（多城市，OpenWeatherMap） |
| `gym-tracker` | 行业 | 健身房运营套件：运动轨迹/热力/成员分析（扩展 + 仪表板组件） |
| `laya-decision` | 工具 | LAYA 决策层：托管 `/v1/systemone` sidecar 协议背后的 ONNX 决策运行时，附产物/审计监控与仪表板状态卡 |

> 市场索引随扩展仓库**发版**刷新。若你在市场里看到的扩展少于上表，说明平台加载的是上一版发布的索引，等下一次发布即可。

详细的端到端示例见 [应用案例](../use-cases/1-object-detection.md)。

## 界面总览

打开 **Settings → AI & Capabilities → Extensions**，可以看到当前已安装的全部扩展（采用统一的单色极简 Settings 卡片风格）：

<img src="https://resources.camthink.ai/NeoMind/v150/settings-extensions.png" alt="Settings → AI & Capabilities → Extensions — 搜索栏、单色极简扩展卡片与操作按钮" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

页面顶部工具栏提供**即时搜索框（Search extensions and commands...）**以及三个操作按钮：

| 按钮 | 图标 | 作用 |
|------|------|------|
| **刷新** | `RefreshCw` | 重新拉取扩展列表，查看最新状态 |
| **上传安装** | `Upload` | 打开本地 `.nep` 包安装对话框（仅 Admin） |
| **扩展市场** | `Globe` | 打开官方扩展市场，一键下载安装（仅 Admin） |

每张扩展卡片展示：单色扩展图标、名称、版本号、当前状态（Running / Stopped / Error / Crashed）及能力计数。**点击卡片任意区域**即可进入扩展详情页。

## 安装扩展

NeoMind 提供四种安装方式，按推荐度排序：

### 方式一：扩展市场（推荐）

点击工具栏的 **Marketplace（地球图标）** 打开扩展市场对话框，NeoMind 会从官方仓库拉取可用的扩展列表：

<img src="https://resources.camthink.ai/NeoMind/v150/extensions-marketplace.png" alt="扩展市场对话框 — 浏览并一键安装官方扩展" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

1. 浏览或搜索可用的官方扩展（含名称、版本、简介、大小）
2. 点击 **Install** 一键下载并安装
3. 安装完成后扩展自动出现在列表中并启动

:::tip 市场匹配与镜像源切换
官方 `.nep` 包按平台分发（如 `weather-forecast-2.14.0-linux_amd64.nep`）。市场安装会自动匹配当前主服务的平台与 ABI 版本，无需手动挑选。若处于受限网络，可在 **Settings → System & Data → Data & Maintenance**（参见 [系统设置](./12-settings.md)）中切换扩展市场镜像源，下一次请求立即生效、无需重启。
:::

### 方式二：Web UI 上传

如果你已有 `.nep` 包（自己开发或从 [Releases](https://github.com/camthink-ai/NeoMind-Extensions/releases) 下载），可以使用上传安装：

<img src="https://resources.camthink.ai/NeoMind/v150/extensions-upload.png" alt="上传安装对话框 — 拖入或选择 .nep 扩展包" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

1. 点击工具栏的 **Upload** 按钮
2. 在弹出的对话框中拖入或选择 `.nep` 文件
3. NeoMind 自动校验包完整性（manifest / 格式 / 平台二进制）与 ABI 版本后解包、加载并启动

### 方式三：CLI

```bash
# 安装本地 .nep 包
neomind extension install /path/to/weather-forecast.nep

# 从 URL 安装（适合自动化部署，注意选择对应平台的包）
neomind extension install https://github.com/camthink-ai/NeoMind-Extensions/releases/download/v2.14.0/weather-forecast-2.14.0-linux_amd64.nep

# 列出已安装扩展
neomind extension list
```

### 方式四：AI Chat

直接对 [AI Chat](./5-ai-chat.md) 说：「帮我安装天气扩展」，LLM 会引导你提供 `.nep` 包或从市场安装。

## 扩展详情与配置

**点击任意扩展卡片**进入详情对话框，左侧提供五个功能区导航：

1. **Overview（总览）**：展示扩展 ID、版本、状态（Running / Stopped / Error / Warning / Crashed）、能力计数、描述与 ABI 版本。
2. **Configuration（配置）**：按 schema 自动渲染文本、密码、枚举、数字与布尔开关。点击 **Save** 先校验再热更新；若仅启动时读取配置，可执行 `neomind extension reload <id>`。
3. **Commands（命令）**：展示命令列表与参数表单，支持手动执行测试并查看返回的 JSON 结果。
4. **Metrics（指标）**：按 1h / 24h / 7d / 30d 查看指标趋势图与最新值，DataSourceId 格式为 `extension:<extension_id>:<metric_name>`。
5. **Logs（日志）**：每 3 秒自动刷新进程 stdout/stderr（保留最近 2000 行，`ERROR` / `WARN` 高亮）。

## 扩展状态与崩溃保护

| 状态 | 图标 | 说明 | 触发条件 |
|------|------|------|----------|
| **Running** | 绿色圆点 | 扩展正常运行中 | 安装完成 / 手动启动 / 自动恢复 |
| **Stopped** | 灰色圆点 | 扩展已停止 | 手动停止 / 配置变更重启中 |
| **Error** | 红色圆点 | 扩展崩溃或加载失败 | 进程异常退出 / 初始化失败 |
| **Warning** | 黄色圆点 | 扩展健康检查有告警 | 运行异常但未崩溃 |
| **Crashed** | 红色标签 | 因崩溃循环停止自动重启（悬停显示崩溃原因与次数） | **50 秒**窗口内连续崩溃 ≥ 3 次触发保护 |

NeoMind 通过**进程隔离**、**自动重启**（最多 3 次、间隔 5 秒）、**30 秒存活探测（Ping）**、**崩溃循环熔断**和**应用内通知**保障主服务稳定。触发熔断后请先检查日志并手动重载：

```bash
# 查看扩展崩溃原因与状态
neomind extension info <extension_id>

# 查看扩展进程最近日志
neomind extension logs <extension_id> --lines 100

# 修复原因（如模型文件、API Key、端口冲突）后重载
neomind extension reload <extension_id>
```

## 使用扩展数据

### 在仪表板中

- DataSourceId 格式：`extension:<extension_id>:<metric_name>`（如 `extension:weather-forecast:temperature`）
- 附带前端组件的扩展会自动出现在组件库的 **Extensions** 页签中

### 在 AI Chat 中

直接提问「调用天气扩展，查一下北京明天会下雨吗？」，LLM 会自动识别并调用对应扩展命令。

### 在 AI Agent V2 中

在 [AI Agent（V2）](./6-ai-agent.md) 中，扩展可通过两种方式接入：
- **Agent 的数据输入（步骤 1）**：添加 `extension_instance` 类型输入（指定扩展 ID、操作与参数），即使关闭工具权限也会在推理前稳定采集。
- **Agent 工具权限（步骤 2）**：在 `scoped` 白名单或 `unrestricted` 模式下允许 Agent 多轮调用扩展命令。

### 在自动化规则中（含 `extension:<id>:__online`）

[自动化规则](./7-automation-rules.md) 既可用扩展指标做条件，也支持监听内置的 **`extension:<id>:__online`** 虚拟指标（`1` 在线 / `0` 离线）在扩展异常掉线时立即告警：

```json
{
  "name": "高温预警",
  "trigger": { "trigger_type": "schedule", "cron": "0 18 * * *" },
  "condition": {
    "condition_type": "comparison",
    "source": "extension:weather-forecast:tomorrow_temp",
    "operator": "greater_than",
    "threshold": 35
  },
  "actions": [
    { "type": "notify", "message": "明日高温预警，请做好防暑准备" }
  ]
}
```

## 安全校验与 `.nep` 格式

- **市场完整性校验**：市场安装自动校验 SHA256；设置 `NEOMIND_STRICT_PACKAGE_SHA256=1` 可拒绝无校验和的包。
- **本地包安全防护**：本地 `.nep` 安装内置路径穿越、压缩炸弹与符号链接防护。
- **ABI 版本**：扩展须匹配主服务 ABI 版本（当前 v3），不匹配会报 `Incompatible version`。打包方法见[扩展开发](../developer-guide/7-extension-development.md)。

## CLI 参考

```bash
# 列表与市场
neomind extension list                              # 列出所有已安装扩展
neomind extension list -v                           # 详细输出（指标 / 命令信息）
neomind extension market-list [search]              # 搜索市场可用扩展
neomind extension market-install <extension_id>     # 从市场一键安装

# 安装 / 卸载 / 校验
neomind extension validate ./my-ext.nep -v          # 安装前校验 .nep 包
neomind extension install <path-or-url>             # 安装（本地路径或 URL）
neomind extension uninstall <extension_id> --yes    # 卸载

# 详情、状态、日志与命令发现
neomind extension info <extension_id>               # 查看元数据、指标、命令、配置参数
neomind extension status <extension_id>             # 查看运行状态（进程、uptime、最近错误、资源占用）
neomind extension logs <extension_id> --lines 50    # 查看扩展进程最近日志
neomind extension commands <extension_id>           # 查看结构化命令契约（支持 --search "<task>"）
neomind extension invoke <ext_id> <cmd> --params '{}' # 直接调用扩展命令

# 生命周期与配置
neomind extension reload <extension_id>             # 重载进程
neomind extension config <extension_id>             # 查看配置
neomind extension config <extension_id> --set '{"city":"Beijing"}'
```

## REST API

```bash
# 列出与查看详情
curl -H "X-API-Key: $NEOMIND_API_KEY" http://localhost:9375/api/extensions
curl -H "X-API-Key: $NEOMIND_API_KEY" http://localhost:9375/api/extensions/<extension_id>

# 启动 / 停止 / 重启（需 Admin）
curl -X POST -H "Authorization: Bearer <ADMIN_JWT>" http://localhost:9375/api/extensions/<extension_id>/start
curl -X POST -H "Authorization: Bearer <ADMIN_JWT>" http://localhost:9375/api/extensions/<extension_id>/stop
curl -X POST -H "Authorization: Bearer <ADMIN_JWT>" http://localhost:9375/api/extensions/<extension_id>/reload

# 调用扩展命令
curl -X POST -H "X-API-Key: $NEOMIND_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"command":"detect","args":{"image_url":"https://example.com/test.jpg"}}' \
     http://localhost:9375/api/extensions/<extension_id>/command
```

## 故障排查

```bash
# 1. 查看所有扩展状态
neomind extension list

# 2. 查看具体扩展的元数据和最近错误
neomind extension info <extension_id>

# 3. 查看扩展进程实时日志输出
neomind extension logs <extension_id> --lines 100

# 4. 查看主服务日志中的扩展相关条目
journalctl -u neomind.service | grep -i extension
```

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 安装后显示 **Error** | ABI 不匹配 / 平台二进制缺失 | 升级到与主服务匹配的 ABI v3 扩展；确认 `.nep` 含当前平台目录 |
| 因崩溃循环显示 **Crashed** | 模型文件缺失 / API Key 无效 / 端口冲突 | 用 `neomind extension logs <id>` 或 Logs 页签查根因，修复后 `reload` |
| 扩展指标在仪表板不显示 | 未配置或 DataSourceId 拼写错误 | 确认格式为 `extension:<id>:<metric>`，在详情页 Metrics 核对名称 |
| 市场安装失败 / 校验错误 | 网络受限或缓存异常 | 在 **Settings → System & Data → Data & Maintenance** 切换市场镜像源，或用 CLI 离线安装 |

更多见 [故障排查](./10-troubleshooting.md)。

## 下一步

- **[应用案例](../use-cases/1-object-detection.md)** — 目标检测 / OCR / 人脸识别端到端案例
- **[仪表板](./4-use-dashboard.md)** — 在仪表板上展示扩展指标与组件
- **[AI Agent](./6-ai-agent.md)** — 在 Agent V2 中绑定 `extension_instance` 输入与扩展工具
- **[自动化规则](./7-automation-rules.md)** — 使用扩展指标或 `extension:<id>:__online` 触发规则

---

*最后更新：2026-12-12*
