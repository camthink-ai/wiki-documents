---
sidebar_label: "Object Detection"
description: 基于 NeoMind 平台实现人物与目标识别及通知推送的完整方案，提供 YOLO Inference 扩展（边缘推理）和 AI Agent（LLM 智能分析）两种实现路径，支持 NE101/NE301 智能相机。
keywords: [NeoMind, YOLO, AI Agent, 人物识别, 目标检测, 通知推送, NE101, NE301, Ollama, Qwen]
tags: [NeoMind, 人物识别, YOLO, AI Agent, 通知推送]
---

# Object Detection with YOLO & AI Agent

> 两种实现路径——**YOLO Inference 扩展**（边缘推理，低延迟）与 **AI Agent**（LLM 智能分析，灵活），把 NE101/NE301 相机变成会主动报警的目视哨兵。

---

## 1. 方案概述

NeoMind 支持强大的 AI Agent 和丰富的扩展功能。本次案例将使用 **YOLO Inference 扩展** 和 **AI Agent** 两种功能来实现目标检测与分析，并推送通知。

### 方案架构

**数据流向**：

```
NE101/NE301 图像采集 → NeoMind 平台（含 MQTT Broker）→ 推理/分析 → 仪表板展示 + 通知推送
```

| 环节 | 说明 |
|------|------|
| 图像采集 | NE101/NE301 通过定时抓拍或事件触发获取图像 |
| MQTT 传输 | 设备通过 MQTT 协议将图像数据上报至 NeoMind 内置 Broker |
| 推理/分析 | YOLO 扩展进行 ONNX 推理，或 AI Agent 通过 LLM 进行智能分析 |
| 结果展示 | 仪表板实时展示检测结果和统计数据 |
| 通知推送 | 检测到目标后自动推送通知 |

### 两种方案介绍

NeoMind 提供两种途径实现目标检测与通知推送，可根据场景需求选择或组合使用：

| | 方案 A：YOLO Inference 扩展 | 方案 B：AI Agent |
|------|---------------------------|------------------|
| **工作原理** | 在本地运行 ONNX 模型进行目标检测，默认使用 YOLOv8n（COCO 80 类），支持替换自训练模型 | 接入视觉 LLM（内置 `Qwen3.5-4B`、Ollama 或云端模型），通过自然语言提示词与 `InputContract`/`OutputContract` 定义检测逻辑 |
| **通知机制** | 需在 **自动化 → 规则** 配置触发规则，经 **消息 → 渠道** 推送 | 内置三向 **`NotifyPolicy`**（`on_complete` / `on_alert` / `on_failure`），直接向已启用渠道推送 |
| **适合场景** | 固定目标检测、对响应速度有要求、批量部署 | 检测逻辑灵活多变、需要上下文理解、快速原型验证 |

详细的性能对比与选型建议，请参见 [第 8 节](#8-方案对比与选型建议)。

---

## 2. 物料清单（BOM）

| 物料 | 型号/规格 | 数量 | 用途 | 必需 |
|------|----------|------|------|------|
| **智能相机** | NE101 或 NE301 | 1+ | 图像采集 | ✅ |
| **NeoMind 平台** | v0.9.0+ | 1 | 边缘 AI 管理 | [下载](https://github.com/camthink-ai/NeoMind/releases/latest) ✅ |
| **LLM 推理环境** | 内置本地 LLM（`llama.cpp` `b12977`，如 `Qwen3.5-4B`）/ Ollama / OpenAI / Anthropic 等 | 1 | AI Agent 后端 | 方案 B |
| **太阳能供电套件** | 10W 光伏板 + 7AH 可充电电池 | 1 | 户外长期部署 | 可选 |

> 方案 A 仅需前两项；方案 B 额外需要 LLM 推理环境。

---

## 3. 前置准备

### 3.1 NeoMind 安装与配置

请先完成 NeoMind 的安装、注册和基本配置，详细步骤请参考 [NeoMind 快速入门](../user-guide/1-install-setup.md)。

### 3.2 LLM 后端配置（方案 B 必需）

如果选择方案 B（AI Agent），需要配置具备视觉能力的 LLM 后端。支持以下三种方式：

**方式一：NeoMind 内置本地 LLM（推荐，零外置安装）**

NeoMind v1.5.0 内置 `llama.cpp`（`b12977`）推理运行时，无需单独安装 Ollama。进入 **设置 → AI 与能力 → LLM 后端**，在顶部的 **Built-in Model** 卡片中可一键下载模型：

- **`Spark-X2.6-1.7B`**：默认文本与工具调用模型，轻量高效
- **`Qwen3.5-4B`**：原生自带视觉能力（自动附带 `mmproj`），适合方案 B 直接分析相机图像
- **VLM 视觉伴侣**：也可搭配 **`MiniCPM-V-4.7-1B`** 或 **`LFM3-VL-2B`**，在独立端口与主聊天模型并行处理视觉任务

**方式二：本地部署 Ollama**

```bash
# 安装 Ollama
curl -fsSL https://ollama.com/install.sh | sh

# 拉取 Qwen3.5-4B 模型
ollama pull qwen3.5:4b
```

**验证模型安装**：

```bash
ollama list
# 确认输出中包含 qwen3.5:4b
```

然后在 NeoMind 的 **设置 → AI 与能力 → LLM 后端** 中添加 Ollama 后端，端点地址为 `http://localhost:11434`，选择 `qwen3.5:4b` 模型。

**方式三：调用云端 LLM API**

在 NeoMind 的 **设置 → AI 与能力 → LLM 后端** 中添加对应的云端后端：

- **OpenAI**：填写 API Key，选择模型（如 `gpt-4`）
- **Anthropic**：填写 API Key，选择模型（如 `claude-sonnet-4-6`）
- 其他兼容 OpenAI 接口的服务

### 3.3 设备接入

将 NE101 或 NE301 注册到 NeoMind 平台：

**步骤**：

1. 在 NeoMind 中进入 **设备管理** 页面
2. 点击 **添加设备**，选择对应的设备类型（NE101 或 NE301）
3. 填写设备 ID（与设备端一致）和 MQTT 主题（需要提前配置好 MQTT Broker）
4. 保存并等待设备上线

![设备上线并出现在设备列表](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/device-1.png)

> 详细的设备接入步骤请参考 [NeoMind 快速入门 - 设备管理](../user-guide/3-onboard-device.md)。

---

## 4. 方案 A：YOLO Inference 扩展

YOLO Inference 扩展使用 ONNX 模型在本地进行目标检测推理，响应速度快，支持 COCO 预训练类别和自定义模型替换。

### 4.1 安装 YOLO 扩展

**步骤 1**：进入 **设置 → AI 与能力 → 扩展** 管理页面

![设置中的扩展管理页面](https://resources.camthink.ai/NeoMind/v150/settings-extensions.png)

**步骤 2**：找到 **Yolo Device Inference** 扩展，点击安装

<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/extension-page-2.png" style={{width: '50%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/extension-page-3.png" style={{width: '50%'}} />
</div>

**步骤 3**：安装完成后，启用扩展

![扩展安装完成并启用](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/extension-page-4.png)

### 4.2 验证推理结果

扩展启用并绑定设备后，当设备采集到图像时，YOLO 扩展会自动进行推理。在仪表板中添加 Yolo Device Inference 面板并绑定设备，即可在设备详情中查看推理的历史结果和历史图片：

<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/device-2.png" style={{width: '50%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/device-3.png" style={{width: '50%'}} />
</div>

### 4.3 自定义模型替换

本次案例使用的是官方 YOLOv8 预训练模型（yolov8n.onnx），可检测 COCO 80 类常见目标（人、车、动物等）。

如果用户需要识别特定场景的目标（如工业缺陷、特定商品、安全帽佩戴等），可以自行训练模型后替换：

**模型文件路径**：

```
~/Library/Application Support/com.neomind.neomind/data/extensions/yolo-device-inference/models/yolov8n.onnx
```

**替换步骤**：

1. 使用 YOLOv8 框架训练自定义模型，导出为 ONNX 格式
2. 将训练好的 ONNX 模型文件替换上述路径中的 `yolov8n.onnx`
3. 重启 NeoMind 应用

> **注意**：替换的模型必须是 ONNX 格式，且输入输出格式需与 YOLOv8 兼容。

---

## 5. 方案 B：AI Agent（V2）

AI Agent 通过视觉 LLM 对图像进行智能分析，在 V2 契约式编辑器（`BuilderShell`）中通过自然语言提示词、输入/输出契约和触发策略定义检测与通知行为，适合复杂灵活的分析场景。

### 5.1 创建 AI Agent

**步骤 1**：在左侧导航进入 **Agents** 管理页面

![AI Agent 管理页面](https://resources.camthink.ai/NeoMind/v150/agents-list.png)

**步骤 2**：点击右上角 **Create AI Agent** 打开三步 **`BuilderShell`** 编辑器，在左侧配置导轨填写基本信息并选择视觉模型（如内置 `Qwen3.5-4B` 或配备 VLM 伴侣的后端），也可直接选用 `vision` / `event_review` 任务模板：

- **Name（名称）**：例如 "人物识别与通知智能体"
- **Description（描述）**：检测图像中的人物并触发告警通知

### 5.2 配置三步契约与触发规则

Agent V2 将分析逻辑、工具权限、结构化输出与触发通知拆分为清晰的三步工作区：

![Agent V2 编辑器步骤 1：任务目标与 InputContract](https://resources.camthink.ai/NeoMind/v150/agent-editor-step1.png)

![Agent V2 编辑器步骤 2 与步骤 3：动作输出契约、调度护栏与三向通知](https://resources.camthink.ai/NeoMind/v150/agent-editor-step2-3.png)

**配置步骤**：

1. **步骤 1 — 任务目标与数据源（Mission & Data Sources）**：
   - 输入 **`user_prompt`**：定义 Agent 的图像分析逻辑与告警判定标准

   **提示词示例**：

   ```
   Detect objects in images, identify people and their characteristics,
   count total people. Report structured detection results, total person count,
   and each person's characteristics, and mark alert criteria as met when people are detected.
   ```

   - 配置 **`InputContract`**（`input.requirements[]`）：绑定目标相机设备的图像指标（`device_metric` 或 `whole_device`），设置新鲜度（`freshness`）与缺失处理策略（`on_missing`）。

2. **步骤 2 — 动作与输出契约（Actions & Output）**：
   - **`ToolPolicy`**：按需选择 `disabled`（纯单轮推理，直接基于 `InputContract` 抓取的图像分析）、`scoped`（受限白名单工具）或 `unrestricted`。
   - **`ControlledAction[]`**：如需在满足条件时安全下发设备控制指令，可声明受输入证据新鲜度门控的受控动作。
   - **`OutputContract`**：定义结构化输出字段（如 `person_count`、`summary`、`alert_triggered`），并可配置 `write_targets[]` 将 AI 推理结果写回相机虚拟指标或发布为 `ai:{agent_id}:{field}`。

3. **步骤 3 — 调度、护栏与三向通知（Schedule, Guardrails & Notifications）**：
   - **`TriggerSpec`**：选择 **`event`**（事件驱动），绑定目标相机设备，当新图像数据到达时自动触发执行。
   - **`PacingPolicy`**：设置 `burst_merge_secs`、`min_interval_secs`、`max_runs_per_day` 与 `failure_threshold`，防止高频抓拍导致连续重复触发。
   - **三向 `NotifyPolicy`**：勾选 **`on_complete`**、**`on_alert`**（仅在满足告警条件且证据充分时通知）或 **`on_failure`**，并选择目标消息渠道。

**提示词编写要点**：

| 要素 | 说明 | 示例 |
|------|------|------|
| **检测目标** | 明确要检测的对象 | "identify people and their characteristics" |
| **数量统计** | 要求计数 | "count total people" |
| **告警判定标准** | 配合 `on_alert` 决定何时告警 | "mark alert criteria as met when people are detected" |
| **输出内容** | 对应 `OutputContract` 字段 | "detection results, person count, characteristics" |

> **提示**：提示词支持自然语言描述，可以根据业务需求灵活调整。例如加入 "wearing safety helmet" 可以检测是否佩戴安全帽，加入 "entering restricted area" 可以检测闯入禁区。

### 5.3 试跑与验证 Agent 运行

1. 保存前可点击编辑器底部的 **`Dry run`** 按钮执行只读试跑：系统会实际抓取相机图像并调用 LLM 推理，但拦截副作用动作、不写入正式执行历史、不发送外部通知，方便快速调优提示词。
2. 保存并启用 Agent 后，每当绑定相机有新图像到达时，事件触发器会自动驱动推理并按 **`NotifyPolicy`** 发送通知。
3. 在 **Agent 详情页**（**执行证据面板**）可查看每次运行的完整日志、采集到的输入图像/指标、告警判定结论与回执；同时可在左侧 **Messages（消息）** 页面查看推送记录。

---

## 6. 仪表板配置

在仪表板中可以同时展示两种方案的推理结果，直观对比 YOLO 扩展和 AI Agent 的检测效果。

### 6.1 创建仪表板

进入 **Dashboard（仪表板）** 管理页面，点击 **创建仪表板**：

![创建仪表板对话框](https://resources.camthink.ai/NeoMind/v150/dashboard-create-dialog.png)



### 6.2 添加 YOLO Inference 面板

在仪表板中点击 **添加面板**，选择 **Yolo Device Inference** 扩展类型，并绑定设备：

<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-12.png" style={{width: '50%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-13.png" style={{width: '50%'}} />
</div>

绑定设备后，当设备采集到图像时，YOLO 扩展会自动推理并在面板中展示检测结果，包括标注后的图像和检测到的目标类型、数量：
![YOLO 面板实时检测结果](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-3.png)

### 6.3 添加 AI Agent 面板

在仪表板中添加 **AI Agent** 面板，选择已创建的 AI Agent。当图片到达 NeoMind 时，会自动触发 LLM 根据提示词要求进行分析，并返回结果：
<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-8.png" style={{width: '33%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-9.png" style={{width: '33%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-10.png" style={{width: '33%'}} />
</div>

### 6.4 查看综合结果
![检测结果综合查看](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-1.png)

完成后的仪表板可以同时展示 YOLO 扩展和 AI Agent 两种方案的检测结果，方便对比：
<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-6.png" style={{width: '50%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-3.png" style={{width: '50%'}} />
</div>

---

## 7. 通知推送

### 7.1 应用内通知

当 AI Agent 按 `NotifyPolicy` 触发通知或自动化规则执行 `notify` 动作时，NeoMind 会自动在应用内消息中心显示通知。点击通知标签可查看具体详情及关联的检测信息：

![App 通知详情](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/notification-1.png)

![消息中心列表](https://resources.camthink.ai/NeoMind/v150/messages-list.png)

### 7.2 邮件通知与规则联动（可选）

如果需要通过邮件接收通知，或在方案 A（YOLO 扩展）中按指标阈值触发通知：

**步骤 1**：进入 **消息 → 渠道**（**`Messages → Channels`**），新建 **Email** 渠道并配置 SMTP 服务器信息（服务器地址、端口、用户名、密码、发件地址等）；保存后在操作菜单点击 **Manage Recipients** 添加收件人，并可通过 **Configure Filter** 按来源类型、分类或最低严重度过滤转发范围。

**步骤 2**：方案 A 需在 **自动化 → 规则**（详见 [自动化规则](../user-guide/7-automation-rules.md)）中创建规则，设置触发条件（如 YOLO 检测到人物时触发）并添加 `notify` 动作；方案 B 可直接在 Agent V2 的 **`NotifyPolicy`** 中勾选该渠道，无需额外建规则。

---

## 8. 方案对比与选型建议

### 详细对比

| 维度 | 方案 A：YOLO Inference 扩展 | 方案 B：AI Agent |
|------|---------------------------|------------------|
| **检测精度** | 高（专业检测模型） | 中（依赖视觉大模型场景理解能力） |
| **响应速度** | 毫秒级 | 秒级 |
| **部署难度** | 低（一键安装扩展） | 中（需配置 LLM 后端） |
| **硬件要求** | 低 | 较高（需要 GPU 或大内存支持 LLM） |
| **灵活度** | 参数可调，支持替换自定义模型 | 提示词可自由定义检测逻辑 |
| **通知方式** | 需在 **自动化 → 规则** 配置触发规则 | 三向 `NotifyPolicy` + `OutputContract` 直接驱动 |
| **可扩展性** | 支持替换 ONNX 模型 | 支持修改提示词和切换 LLM |

### 选型建议

**选择方案 A（YOLO 扩展）**：

- **固定目标检测**：支持 COCO 80 类常见目标（人、车、动物等），也可替换自训练模型检测特定目标
- **实时性要求高**：毫秒级响应，适合对延迟敏感的场景
- **资源有限**：不需要 LLM 环境，资源占用低
- **批量部署**：多台设备统一检测逻辑，配置简单

**选择方案 B（AI Agent）**：

- **灵活的分析需求**：检测逻辑经常变化，通过修改提示词即可调整
- **复杂场景描述**：需要理解图像中的上下文关系（如人员行为、场景描述）
- **自定义通知内容**：通知内容需要包含丰富的分析信息
- **快速原型验证**：无需训练模型，通过提示词快速验证检测方案

**组合使用**：两种方案可以同时运行。例如，YOLO 扩展负责实时快速检测，AI Agent 负责深度分析和异常行为理解，两者互为补充。

## 9. 相关文档

- [扩展管理](../user-guide/9-extensions.md) — YOLO 扩展安装与命令调用
- [使用仪表板](../user-guide/4-use-dashboard.md) — 检测结果的组件化展示
- [通知渠道](../user-guide/8-notifications.md) — 告警推送配置
- [配置 LLM 后端](../user-guide/2-configure-llm.md) — 方案 B 的 AI Agent 依赖
- [NE101 摄像头 OCR 应用案例](./4-camera-ocr.md) — 同一相机的 OCR 方案
- [LocateAnything 视觉定位](./6-locate-anything-v2.md) — 开放词汇的定位/计数方案

---

*最后更新：2026-12-12*
