---
description: "NeoMind 核心术语表：Device、Device Type、Extension、Capability、Metric、DataSourceId、Agent V2（执行契约 / 受控动作 / 指标回写）、AI Chat、Memory、Skill、Transform、Rule、Cooldown、Dashboard 2.0、Widget、LLM Backend、MQTT Broker、Telemetry 分片存储、WebSocket 等概念的定义、关系与示例。"
keywords: [NeoMind, 术语表, 概念, glossary, Device, Extension, Agent V2, Rule]
tags: [NeoMind, 概念]
sidebar_label: "Glossary"
---

# 术语表

NeoMind 涉及的概念较多，本文是所有核心术语的集中定义。首次接触某个概念时可以先来这里查。

> 如果你要看系统整体架构和数据流（而非单个术语），直接跳到 [核心概念](./2-core-concepts.md)。

:::tip 怎么用这份术语表

- **初次浏览**：按下面的分类快速过一遍，建立整体印象
- **遇到陌生词**：用页面搜索（`Ctrl/Cmd + F`）直接查
- **想理解关系**：看末尾的 [概念关系图](#概念关系图)
  :::

---

## 概念分类速览

```mermaid
mindmap
  root((NeoMind))
    Device
      Device
      Device Type
      Auto-Discovery
      Draft
      Metric
      Command
    AI
      LLM Backend
      Built-in Model
      GGUF & RKNN3
      AI Chat
      IM Bridge
      Agent V2
      受控动作与指标回写
      Tool Graph
      Tool
      Memory
      MemorySnapshot
      Journal
      Knowledge Files
      Think-Act-Observe
      Skill
      Multimodal
      VLM
    Data Pipeline
      Transform
      DataSourceId
    Automation
      Rule
      Rule Engine
      Cooldown
      Message Channel
      Data Push
    Extension
      Extension
      Capability
      FFI
      .nep
      neomind_export!
      Process Isolation
      Lazy Load
    Infrastructure
      EventBus
      MQTT Broker
      mTLS
      Telemetry
      redb
      Webhook
      WebSocket
    Dashboard
      Dashboard
      Widget
```

---

## 设备相关

### Device（设备）

已接入 NeoMind 的物理或虚拟设备，用于上报遥测数据并接收控制指令。每个设备都有唯一 ID、所属设备类型、一组遥测指标（metrics）和可执行命令（commands）。

**例**：一台温湿度传感器，metrics 是 `temperature` / `humidity`，command 是 `reboot`。

:::info 设备的三个关键属性
1. **唯一 ID** — 用于在系统内引用（`sensor-01`）
2. **设备类型** — 决定有哪些 metrics / commands
3. **连接方式** — MQTT / Webhook / BLE 中的一种
:::

### Device Type（设备类型）

定义某类设备支持哪些指标、命令和连接参数的通用模板。设备类型使用 JSON 编写并存储在 [NeoMind-DeviceTypes](https://github.com/camthink-ai/NeoMind-DeviceTypes) 仓库，创建设备时选择对应类型即可自动生成指标与命令结构。

**示例** — 温湿度传感器类型：

```json
{
  "device_type": "dht22_sensor",
  "name": "Temperature & Humidity Sensor",
  "description": "DHT22-based ambient environment sensor",
  "categories": ["sensor", "environment"],
  "metrics": [
    { "name": "temperature", "display_name": "Temperature", "data_type": "float", "unit": "°C", "min": -40, "max": 80 },
    { "name": "humidity", "display_name": "Humidity", "data_type": "float", "unit": "%", "min": 0, "max": 100 }
  ],
  "commands": [
    { "name": "reboot", "display_name": "Reboot", "description": "Restart the sensor" }
  ]
}
```

:::info Device Type 的业务价值
Device Type 是硬件与平台之间的**契约**，在业务系统中承担三个角色：

1. **规范某一类设备** — 所有 DHT22 传感器共享同一个类型定义，无论来自哪个厂商。100 台同类型设备遵循相同的 metric / command schema。
2. **为 AI 提供设备标准** — Agent 直接读取 metric 定义来理解设备数据与操作，无需解析原始数据包。
3. **驱动下游配置** — 仪表板组件、自动化规则、数据推送配置都通过名称引用 metric，这些名称来自 Device Type 定义。
   :::

### 自动发现（Auto-Discovery）

自动识别首次上报数据的未知设备，并将其放入待审批队列的机制。当未注册设备通过 MQTT 约定主题或 Webhook 上报数据时，NeoMind 会收敛生成限流的 `DeviceDiscovered` 发现草稿并显示在 Web UI 的 **Devices → Pending Devices（待审批）** 列表中，未经管理员审批不会直接上线或写入遥测库。

**例**：新买的传感器第一次上报 `temperature`，打开 **Devices → Pending Devices** 就能看到它的草稿卡片，审批后正式成为设备。

:::tip 与 Draft 的关系
自动发现是"过程"，[Draft](#draft设备草稿) 是"结果"——发现未知设备后先生成草稿，等管理员审批。
:::

> 详见 [接入设备](../user-guide/3-onboard-device.md)。

### Draft（设备草稿）

未注册设备被自动发现后生成的待确认记录，经管理员审批后才会转为正式设备。只有审批通过后，该设备后续上报的遥测数据才会正式入库。

:::warning 为什么不自动接入？
这是安全与防注入机制——防止未授权或伪造设备通过轮换任意 ID 污染你的系统状态与存储。自动发现的设备只进限流草稿队列，你确认后才能正式上线。
:::

**例**：传感器第一次上报后，Web UI → **Devices → Pending Devices** 里出现草稿卡片，执行 `neomind device drafts approve <DRAFT_ID> --name "客厅传感器" --type temp_sensor` 审批后正式上线。

> 详见 [接入设备](../user-guide/3-onboard-device.md)。

### Metric（遥测指标）

设备或扩展按时间顺序上报的单个测量值或状态点。每个指标都包含名称、数据类型（Integer / Float / String / Boolean）和可选单位。

**例**：

| Metric 名 | 数据类型 | 单位 | 含义 |
|-----------|---------|------|------|
| `temperature` | Float | °C | 温度 |
| `humidity` | Float | % | 湿度 |
| `motion` | Boolean | — | 是否检测到移动 |
| `image_data` | String | — | base64 编码的图像 |

### Command（命令）

可下发给设备执行或向扩展发起调用的操作指令。每个命令都定义了名称与参数结构。

**例**：`set_temperature(target: Integer)`、`capture()`、`reboot()`。

### DataSourceId（数据源 ID）

在仪表板、规则和数据推送中统一引用任意数据点的三段式标识符，格式为 `{type}:{id}:{field}`：

| type | 含义 | 示例 |
|------|------|------|
| `device` | 设备遥测 | `device:sensor-01:temperature` |
| `extension` | 扩展指标 | `extension:weather-forecast:temperature` |
| `transform` | 数据转换输出 | `transform:temp-converter:temp_f` |
| `ai` | Agent 发布的输出字段 | `ai:analyzer:verdict` |
| `system` | 宿主机与平台系统指标 | `system:neomind:process_memory_mb` / `system:host:disk_usage_percent` |

:::tip 这是你最常碰到的格式
仪表板组件配置数据源、规则引擎定义触发条件、数据推送配置目标——全部用 DataSourceId。记住 `{type}:{id}:{field}` 这个三段式就行。
:::

---

## AI 相关

### LLM Backend（LLM 后端）

为 NeoMind 对话与智能体提供推理能力的大语言模型连接配置。支持多种本地与云端后端，包括内置模型（一键下载）、Ollama、llama.cpp，以及基于 OpenAI / Anthropic 双协议的 **8 个云端预设**（`OpenAI`、`Anthropic`、`DeepSeek`、`Qwen`、`GLM`、`Kimi`、`MiniMax`、`Gemini`）与任意兼容端点，并可配置多个按场景切换。

<div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', margin: '16px 0'}}>
  <span style={{background: '#e1d5e7', border: '1px solid #9673a6', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em', fontWeight: 600}}>Agent</span>
  <span style={{fontSize: '1.2em', color: '#999'}}>→</span>
  <span style={{background: '#d5e8d4', border: '1px solid #82b366', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>内置模型 <em>(本地)</em></span>
  <span style={{background: '#d5e8d4', border: '1px solid #82b366', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Ollama <em>(本地)</em></span>
  <span style={{background: '#d5e8d4', border: '1px solid #82b366', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>llama.cpp <em>(本地)</em></span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>OpenAI 协议</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Anthropic 协议</span>
</div>

:::info 本地 vs 云端
- **本地（内置模型 / Ollama / llama.cpp）**：零外网延迟、数据不出局域网、离线可用，受限于本地算力与内存
- **云端（OpenAI / Anthropic 双协议及 8 大厂商预设）**：模型更强，但需要网络、数据上云、按量计费
- 可以同时配多个，不同 Agent 或会话按需使用不同后端
  :::

> 详见 [配置 LLM 后端](../user-guide/2-configure-llm.md)。

### Built-in Model（内置模型）

NeoMind 自带的开箱即用本地大模型方案，无需 API Key 即可完全离线运行。平台自带 `llama.cpp` 运行时（Rockchip RKNPU3 平台自动搭配 RKNN3 NPU 运行时），内置 **6 款**精选模型一键下载，推理服务按需自动拉起，专用视觉伴侣模型可与主模型并行常驻。

| 模型 | 角色 | 下载体积 | 最低内存 | 上下文（默认 / 上限） | 说明 |
|------|------|---------|---------|----------------------|------|
| **`Spark-X2.6-1.7B`**（默认推荐） | 主对话模型 | 1.77 GB | 3 GB | 64K / 1M | Apache-2.0 开放许可，中英双语 |
| `Spark-X2.6-4B` | 主对话模型 | 3.54 GB | 6 GB | 128K / 1M | Apache-2.0，1M 上下文 |
| `LFM3-1.7B` | 主对话模型 | 1.10 GB | 3 GB | 128K / 128K | LiquidAI 新一代，思维优先 + 工具调用 |
| `Qwen3.5-4B` | 主对话（自带视觉） | 2.74 GB + 672 MB `mmproj` | 4.8 GB | 128K / 256K | 强力 4B 端侧 Agent，含 F16 视觉投影器 |
| `MiniCPM-V-4.7-1B` | VLM 视觉伴侣 | 672 MB + 901 MB `mmproj` | 2.4 GB | 32K / 32K | 视觉工具与聊天传图并行伴侣 |
| `LFM3-VL-2B` | VLM 视觉伴侣 | 1.10 GB + 203 MB `mmproj` | 3 GB | 32K / 32K | 思维优先视觉伴侣，配 Q8 投影器 |

**例**：全新安装后在 **设置 → AI 与能力 → LLM 后端** 点一次 **Download**，AI Chat 立即可用——零 API Key、数据不出本机。

> 详见 [配置 LLM 后端 — 内置模型](../user-guide/2-configure-llm.md#内置模型built-in-model零配置)。

### GGUF

用于本地大模型推理的单文件模型格式（`.gguf`），将权重和配置打包在一起，导入即可使用。NeoMind 内置模型向导提供「导入本地模型」入口，支持流式上传 `.gguf` 文件或填写服务器路径，自动解析名称、上下文与量化信息（目录下载带 SHA-256 校验，最高支持 1M 上下文，按设备内存自动封顶）；Rockchip RKNPU3 设备还支持导入多文件 **RKNN3** NPU 模型包（`.rknn` + `.weight` + `tokenizer.gguf` + `embed.bin`）。

**例**：把从 Hugging Face 下载的 `model-q4_k_m.gguf` 拖进向导，稍等片刻它就出现在 LLM Backend 的模型列表里，全程数据不出本机。

> 详见 [配置 LLM 后端](../user-guide/2-configure-llm.md)。

### Agent（AI 智能体）

能够理解自然语言目标、自主调用工具并从历史执行中学习的智能运行单元。Agent 可接收自然语言输入或按定时与事件触发，通过 LLM 调用设备控制、CLI 命令和扩展能力，并沉淀执行经验。

:::tip Agent ≠ ChatGPT
Agent 不只是聊天——它能**执行操作**。你问"温度超 30 度通知我"，它会真正创建规则、配置通知渠道、启动监控。背后是工具调用（Tool Use）能力。
:::

> 详见 [AI Chat](../user-guide/5-ai-chat.md) 和 [AI Agent](../user-guide/6-ai-agent.md)。

### Agent V2 执行契约与安全护栏

一套用于规范自主智能体如何读取数据、执行外部动作并安全回写结果的运行护栏。面向边缘本地小模型，NeoMind v1.5.0 提供四项核心机制：

- **统一执行规范**：定义触发方式、执行配额、授权输入、工具权限与通知策略：
  - 支持 `Cron` / 固定间隔 / 事件 / 手动触发，以及级联上游 `ai:{agent_id}:{field}` 输出
  - 支持执行前 **Dry-Run 试跑预览**，无副作用验证推理与动作
- **目标指标回写**：将校验通过的结构化输出字段直接写回指定设备的目标指标
- **受控外部动作**：为会修改外部状态的动作声明前置依赖与幂等属性
- **Tool Graph 安全门控**：执行前核验依赖顺序与人工确认门控，防止小模型幻觉误操作

> 详见 [AI Agent](../user-guide/6-ai-agent.md)。

### AI Chat（AI 对话）

用户通过自然语言与智能体实时交互、查询设备并执行操作的对话界面。系统按需调用工具并通过 WebSocket 流式回复，支持 `@` 引用设备/规则/仪表板上下文、`/` 快捷触发 Skill 以及上传图片分析，并结合对话历史与 MemorySnapshot 保持上下文连贯。

**例**：在对话框输入"统计这张车间照片里的人数"，Agent 当场调用视觉工具分析图片并流式给出答案。

> 详见 [AI Chat](../user-guide/5-ai-chat.md)；在 Telegram / 飞书里对话同一个 Agent 见 [IM 桥接](#im-桥接im-bridge)。

### IM 桥接（IM Bridge）

让你直接在 Telegram 或飞书里与同一个智能体双向对话的通信桥梁。你可以像在网页端 AI Chat 一样发送文字、上传图片并接收流式回复，而不只是单向接收告警。

:::info IM 桥接 ≠ 通知渠道
[消息渠道](#message-channel消息渠道)里的 Telegram / 飞书是**单向告警推送**；IM 桥接是**双向对话**。两者相互独立，可同时使用。
:::

**例**：出差时在 Telegram 里给 Agent 发"看一下仓库现在温湿度"，Agent 调用工具查询后把结果回在聊天里。

> 详见 [AI Chat](../user-guide/5-ai-chat.md)。

### Memory（记忆）

智能体在多次对话和定时执行之间持续积累并复用的历史经验。按运行模式分为两套存储结构：

| 模式 | 记忆结构 | 存储 | 作用 |
|------|---------|------|------|
| **AI Chat** | 对话历史 + MemorySnapshot | `USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md` | 跨会话记住用户偏好、关键事实与操作手册 |
| **AI Agent** | Journal + Knowledge Files | redb + Markdown 文件 | 跨执行积累经验：成功/失败、学到的规律、设备身份、任务使命 |

**Journal** 是每次 Agent 执行的结果摘要（做了什么、成功/失败、学到了什么）。**Knowledge Files** 是长期知识（设备身份、任务使命、资源清单、巡检规律）。

### MemorySnapshot / Journal / Knowledge Files（记忆内部结构）

支撑对话记忆与智能体长期经验存储的三类具体文件结构，共同构成 [Memory](#memory记忆) 体系：

| 结构 | 属于哪套模式 | 是什么 |
|------|------------|--------|
| **MemorySnapshot** | AI Chat | 对话记忆快照，落盘为 `USER.md`（用户偏好）、`KNOWLEDGE.md`（关键事实）与 `PROCEDURES.md`（操作手册），新会话开始时恢复上下文 |
| **Journal** | AI Agent | 执行日志：每次执行追加一条记录（触发方式、数据摘要、LLM 结论、动作、成功/失败），下次执行读取最近 N 条学习历史模式 |
| **Knowledge Files** | AI Agent | 长期知识文件（Markdown）：首次成功执行后自动初始化一份 `task-understanding`（含角色 / 使命 / 资源 / 计划四节），Agent 之后可通过 memory 工具自行创建更多知识文件，可在 Agent 详情 → Memory 面板手动编辑 |

**例**：Agent 对同一设备重复发送了两次告警，Journal 里留下失败记录后，下次执行会跳过已发送的告警并调整阈值——这就是"读 Journal → 改行为"的闭环。

> 详见 [AI Agent](../user-guide/6-ai-agent.md)。

### Think-Act-Observe（思考-执行-观察循环）

智能体反复分析当前状态、调用工具并读取结果直到完成任务的核心推理循环。单次任务默认最多执行 30 轮，全局超时 5 分钟。

### Skill（技能）

把特定场景的操作步骤、排障经验和最佳实践封装成可复用指令的知识文件（YAML 元数据 + Markdown 正文，保存在 `data/skills/`）。内置技能只读，用户技能支持自由维护；v1.5.0 提供完整的**自进化技能工作流**：

- **`/skill` 斜杠调用**：在 AI Chat 输入 `/` 可直接检索并触发技能
- **对话内技能沉淀**：可在对话中直接要求 AI 基于已验证步骤创建或更新 Skill（自动提炼操作轨迹，避开试错路径）
- **实时静态校验器**：检查正文深度、可发现性、CLI 语法与硬编码内网 IP，并拦截明文密钥泄漏（如 `--token`、`--api-key`、`sk-...`）
- **Match Tester 命中测试**：输入示例提示词，实时预览触发匹配与评分结果
- **导入/导出与使用计数**：支持 `.md` 与 `.zip` 导入导出；每次真实命中会将 `hit_count` 持久化到 `data/skills/.usage.json`

**例**：在 AI Chat 解决完一次相机排障流程后，直接让 AI 将已验证步骤整理保存为 Skill，通过 Match Tester 验证命中词，之后遇到同类任务时输入 `/skill` 或让 Agent 自动匹配即可复用最佳实践。

> 详见 [AI Agent](../user-guide/6-ai-agent.md)。

### Multimodal（多模态）

让 AI 不仅能读懂文字，还能直接理解和分析上传图片的能力。启用内置自带视觉的模型（**`Qwen3.5-4B`**）或专用 VLM 视觉伴侣（**`MiniCPM-V-4.7-1B`** / **`LFM3-VL-2B`**），或在 Ollama / 云端接入视觉模型后，即可在 AI Chat 中上传图片进行视觉分析。

### VLM（Vision-Language Model，视觉语言模型）

同时理解图像画面与文本语义，并输出自然语言描述的多模态模型。NeoMind 在内置 VLM 伴侣模型（`MiniCPM-V-4.7-1B` / `LFM3-VL-2B`）、仪表板的 **VLM 视觉组件**以及 `video-vlm` 实时视频分析扩展中广泛使用 VLM。

**例**：`video-vlm` 扩展接上 RTSP 摄像头后，VLM 输出"一名工人正在进入危险区域"这样的语义事件，可直接触发规则与通知。

> 详见 [使用仪表板](../user-guide/4-use-dashboard.md) 和 [扩展管理](../user-guide/9-extensions.md)。

### Tool（工具）

智能体在执行任务时可以调用的具体能力，例如管理设备、搜索网页或运行扩展。Agent 主要通过内置 `neomind` CLI 命令操作平台资源，并辅以 `web_search`、`web_fetch`、`shell`、视觉工具以及已安装扩展自动暴露的命令。

```
Agent
  └── neomind CLI & 内置工具
        ├── device 管理
        ├── rule 管理
        ├── dashboard 管理
        ├── web_search / web_fetch
        └── extension 调用
              ├── YOLO 检测
              ├── OCR 识别
              └── 天气预报
```

---

## 数据处理相关

### Transform（数据转换）

在遥测数据写入后自动运行的 JavaScript 加工管道，用来把原始数据算成更有用的派生指标。支持 **Global**（全局）、**Device Type**（设备类型）和 **Device**（单个设备）三级作用域。

**例**：原始数据 `{temperature: 25.6, humidity: 60}` → Transform 计算出 `dew_point: 16.7°C`（露点）和 `comfort: "humid"`（舒适度）。

派生指标以 `transform:{output_prefix}:{field}` 格式写入 Telemetry，和原始数据一样被仪表板、规则、Agent 消费。

> 详见 [核心概念 — Transform](./2-core-concepts.md#数据转换transform) 和 [自动化规则](../user-guide/7-automation-rules.md)。

---

## 自动化相关

### Rule（规则）

当设备数据或连接状态满足预设条件时自动触发动作的自动化逻辑。NeoMind 规则采用结构化 **JSON** 定义，由触发器、条件与动作三部分组成：

```json
{
  "name": "高温告警",
  "trigger": { "trigger_type": "data_change" },
  "condition": { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
  "actions": [ { "type": "notify", "message": "温度过高" } ],
  "cooldown": 60
}
```

规则除普通指标外，还支持引用连接生命周期**虚拟指标**：

- `device:<id>:__online` — 设备在线状态变更（`1` 在线 / `0` 离线）
- `device:<id>:__transport_connected` — 底层传输连接状态（`1` 已连接 / `0` 断开）
- `extension:<id>:__online` — 扩展进程在线状态（`1` 运行中 / `0` 离线）

规则由三部分组成：**触发器**（trigger，何时评估）、**条件**（condition，何时满足）、**动作**（actions，满足后做什么）。

> 详见 [自动化规则](../user-guide/7-automation-rules.md)。

### Cooldown（冷却时间）

规则触发后的一段静默抑制期（单位：秒），用来防止条件持续满足时产生告警风暴。例如 `cooldown: 60` 表示触发后 60 秒内不重复告警；针对边沿触发的 `__online` / `__transport_connected` 虚拟指标允许设为 `0`。

### Rule Engine（规则引擎）

负责在数据写入或设备/扩展状态切换时实时评估规则并触发动作的核心引擎。无需轮询即可在毫秒级完成条件匹配，并执行通知、下发命令或触发 Agent。

### Message Channel（消息渠道）

规则触发告警后，将通知发送到外部聊天工具或邮箱的投递通道。平台支持 **7 种渠道类型**（Webhook、邮件、Telegram、企业微信、钉钉、Slack、飞书），所有通知也会同步留存在应用内消息中心（Messages 页面）。

<div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', margin: '16px 0'}}>
  <span style={{background: '#ffe6cc', border: '1px solid #d79b00', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em', fontWeight: 600}}>Rule 触发</span>
  <span style={{fontSize: '1.2em', color: '#999'}}>→</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Webhook</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Email</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Telegram</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>企业微信</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>钉钉</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Slack</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>飞书</span>
</div>

> 详见 [消息通知](../user-guide/8-notifications.md)。

### Data Push（数据推送）

把平台采集到的遥测数据主动、定时转发给外部系统的集成机制（支持 Webhook 或 MQTT）。可按需配置推送频率、数据格式、目标地址以及 `__online` / `__transport_connected` 连接生命周期事件订阅。

:::tip Data Push vs Rule
- **Data Push** — 无条件推送原始数据（"每 10 秒把温度推给外部系统"）
- **Rule** — 条件触发动作（"温度超 30 度时发通知"）
  :::

**例**：把 `device:sensor-01:temperature` 每 10 秒推给运维平台的 HTTP 端点，供外部工单系统消费。

> 详见 [数据推送](../user-guide/7c-data-push.md)。

---

## 扩展相关

### Extension（扩展）

以独立进程运行的原生功能插件，用于为平台补充视觉 AI、协议桥接等额外能力。扩展使用 Rust 编写为原生动态库（`.dylib` / `.so` / `.dll`），通过 FFI 与主服务通信，互不影响。

扩展可以：
- 提供 metrics（数据流）
- 提供 commands（可调用操作）
- 加载 ML 模型（如 YOLO 目标检测）
- 处理流式数据（如视频帧）

<div style={{display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', margin: '16px 0'}}>
  <div style={{background: '#d5e8d4', border: '2px solid #82b366', borderRadius: '8px', padding: '12px 20px', fontWeight: 'bold', color: '#1f4d1f'}}>
    ExtensionRunner<br/><span style={{fontSize: '0.8em', fontWeight: 'normal'}}>(独立扩展进程)</span>
  </div>
  <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
    <div style={{background: '#f5f5f5', border: '1px dashed #666', borderRadius: '6px', padding: '8px 16px', fontSize: '0.9em'}}>
      YOLO 检测 <span style={{fontSize: '0.8em', color: '#888'}}>(独立进程 · FFI)</span>
    </div>
    <div style={{background: '#f5f5f5', border: '1px dashed #666', borderRadius: '6px', padding: '8px 16px', fontSize: '0.9em'}}>
      OCR 识别 <span style={{fontSize: '0.8em', color: '#888'}}>(独立进程 · FFI)</span>
    </div>
  </div>
</div>

:::warning 进程隔离的意义
扩展运行在独立进程中——如果 YOLO 扩展因为模型加载失败而崩溃，**主服务不受任何影响**。其他扩展也不会被波及。这是 NeoMind 稳定性的关键设计。
:::

> 详见 [Extension SDK](../developer-guide/3-extension-sdk.md)。

### Capability（能力）

扩展在启动时必须声明的细粒度权限，确保扩展只能访问授权的系统接口。内置 **20 种能力**（含对话流式系列），未声明的调用会被直接拒绝，完整清单见 [扩展 SDK](../developer-guide/3-extension-sdk.md)：

| 类别 | Capability | 含义 |
|------|-----------|------|
| 设备数据 | `device_metrics_read` / `device_metrics_write` | 读/写设备指标（含虚拟指标） |
| 设备控制 | `device_control` | 向设备下发命令 |
| 存储 | `storage_query` / `telemetry_history` / `metrics_aggregate` | 查询遥测历史与聚合 |
| 事件 | `event_publish` / `event_subscribe` | 发布/订阅系统事件 |
| 触发器 | `extension_call` / `agent_trigger` / `rule_trigger` | 调用扩展、触发 Agent/规则 |
| 设备管理 | `device_register` / `device_unregister` / `device_template_register` | 动态注册设备 |

也支持 `Custom(String)` 自定义能力。

:::info 安全模型
一个天气扩展只需要 `device_metrics_write` 能力。如果它试图控制设备，NeoMind 会直接拒绝。这样即使扩展有 bug 被攻击，影响范围也被限制在声明的权限内。
:::

### FFI（Foreign Function Interface，外部函数接口）

主服务与独立扩展进程之间传递调用请求和返回结果的跨进程通信机制。所有请求与响应均采用 JSON 序列化以便日志排查；NeoMind 采用**原生进程隔离扩展架构（已于 v1.2.0 移除 WASM）**，从而让扩展能够直接调用 GPU 和 ML 框架。

### .nep

NeoMind 扩展的标准化分发压缩包，内含多平台执行文件、元数据和可选模型。用户在 **设置 → AI 与能力 → 扩展** 一键安装时，系统会自动匹配当前操作系统与 CPU 架构，无需手动挑选平台包。

### neomind_export!

扩展开发 SDK 提供的导出宏，只需一行代码即可把 Rust 扩展注册给平台加载。开发者在代码末尾加入该宏即可自动生成 FFI 入口：

```rust
neomind_extension_sdk::neomind_export!(MyExtension);
```

### Process Isolation（进程隔离）

把每个扩展放在独立系统进程中运行的安全设计，避免单个扩展故障影响主服务。这既保证了扩展崩溃不会波及主服务或其他扩展，也让基于能力的权限边界更加清晰。

### Lazy Load（延迟加载）

仅在第一次实际调用扩展命令时才把机器学习模型载入内存的按需加载策略。模型加载后会常驻内存直至扩展进程退出，兼顾启动内存节省与后续推理速度。

:::tip 为什么不启动时就加载？
YOLOv8n 模型约 12 MB，加载需要 1–2 秒。如果扩展启动就加载，但用户可能几小时后才用——白白占用内存。延迟加载 = **按需占用，用完常驻**。
:::

---

## 基础设施相关

### 事件总线（EventBus）

让设备接入、规则引擎、仪表板和通知模块无需直接互相调用即可联动的核心消息骨干。基于内部发布/订阅机制，同一事件会并行扇出给多个订阅者，单个订阅者内部则保持串行处理：

| 事件源 | 事件 | 订阅者 |
|--------|------|--------|
| 设备数据写入（含 MQTT / Webhook / 扩展虚拟指标） | `DeviceMetric` | 规则引擎、数据推送、仪表板 WS |
| 规则触发 | `RuleTriggered` | 消息通知、Agent |
| Agent 完成 | `AgentExecutionCompleted` | 记忆系统、消息通知 |
| 扩展输出 | `ExtensionOutput` | 存储、仪表板 |

**例**：一条 MQTT 上报同时"点亮"仪表板曲线、命中高温规则、驱动数据推送——三类订阅者互不知晓，全靠事件总线扇出。

> 详见 [产品架构](../developer-guide/2-architecture.md) 中的"事件总线"一节。

### MQTT Broker

内置在 NeoMind 主服务中的消息代理（默认端口 `1883`），设备无需外部组件即可直接连接上报数据与接收指令。

:::info 零依赖
无需安装外部 Broker（如 Mosquitto）——NeoMind 自带一个完整的 MQTT 实现。启动即可用，设备直连 `localhost:1883`。
:::

### mTLS（双向 TLS）

让设备与服务端在建立 MQTT 连接时互相校验数字证书的传输安全机制（通常使用 `8883` 端口）。通过同时验证 CA 证书与客户端证书，既能加密链路防窃听，也能在握手阶段直接拦截未授权设备。

**例**：产线设备烧录客户端证书后才能连上 Broker——没有证书的仿冒设备在 TLS 握手阶段就被拒绝，根本到不了待审批那一步。

> 详见 [接入设备](../user-guide/3-onboard-device.md)。

### Telemetry（遥测存储）

NeoMind 用于持久化保存所有设备、扩展与派生指标历史数据的嵌入式时序库。新数据采用紧凑二进制 v1 编码按 ISO 周分片写入 **`data/telemetry_shards/YYYY-Www.redb`**，历史 **`data/telemetry.redb`** 在保留期内保持只读兼容，仪表板、规则和 Agent 均从中读取。

**例**：传感器每 10 秒上报一次 `temperature`，数据落进当周分片 `data/telemetry_shards/YYYY-Www.redb` 后，仪表板曲线、规则条件、Agent 查询读的都是同一份。

> 详见 [接入设备](../user-guide/3-onboard-device.md)。

### redb

NeoMind 内嵌的纯 Rust 键值存储引擎，无需安装外部数据库即可将数据直接落盘在 `data/` 目录。

:::info 为什么不用 SQLite / PostgreSQL？
redb 是纯 Rust 实现，与 NeoMind 的 Rust 技术栈完美融合——**零外部依赖、零跨语言开销、编译进同一个二进制**。配合按周分片与紧凑二进制 v1 编码，对时序数据（写多读少、按时间范围查询与保留清理）做了专门优化。
:::

### Webhook

让设备或外部系统通过简单的 HTTP POST 请求直接向 NeoMind 上报数据的回调接口。未注册设备的 Webhook 请求仅会触发限流 `DeviceDiscovered` 草稿，经管理员审批注册后才会正式写入 Telemetry。

```mermaid
sequenceDiagram
    participant D as 已注册设备
    participant N as NeoMind
    D->>N: POST /api/devices/xxx/webhook
    Note over N: 解析 JSON → 写入 Telemetry 分片
    N-->>D: success true
    Note over N: 触发仪表板 WS 更新 + 规则检查
```

**例**：没有 MQTT 客户端的小型单片机，在系统注册后直接向设备 webhook URL `POST` 一段 JSON 就能完成上报。

> 详见 [REST API 参考](../developer-guide/4-rest-api.md)。

### WebSocket（实时双向通信）

支持仪表板实时刷新曲线和 AI Chat 逐字流式回复的长连接通信协议。NeoMind 通过 WebSocket 驱动设备/仪表板事件流（`/api/events/ws`）与 AI 对话流（`/api/chat`），同时保留 `/api/events/stream` SSE 接口供外部只读订阅。

**例**：仪表板页面打开期间，新遥测数据毫秒级刷新曲线；AI Chat 的回答通过 WebSocket 逐字流式出现。

> 详见 [REST API 参考](../developer-guide/4-rest-api.md)。

---

## 仪表板相关

### Dashboard（仪表板）

由多种可视化组件自由编排而成的实时监控大屏与数据展示页面（Dashboard 2.0）。支持**主机与系统监控**开箱模板、带过期时间的公开分享、PNG 导出、**Send-to-AI** 分析、无头浏览器 Snapshot URL（`GET /api/dashboards/:id/snapshot`）以及移动端自适应。

### Widget（组件 / 部件）

放置在仪表板上用来展示单个指标、趋势图表、控制开关或视觉画面的独立功能块。常用内置类型如下：

| 类型 | 展示内容 | 典型场景 |
|------|---------|---------|
| **数值卡** | 单个数值 | 当前温度、湿度 |
| **折线图 / 柱状图 / 饼图 / 面积图** | 时序趋势与对比 | 24 小时温度变化 |
| **时钟横幅 / 开关 / 滑块** | 实时系统摘要与控制 | 大屏头部状态、设备调节 |
| **Markdown 展示** | 富文本内容 | 说明文字、备注 |
| **图片展示 / 图片历史** | 图像与快照记录 | 摄像头抓拍回看 |
| **视频展示** | 视频画面 | 监控画面嵌入 |
| **LED 指示灯 / 进度条 / 迷你曲线** | 状态与趋势速览 | 在线状态、用量 |

以上为部分常用内置类型（共 **27 种**，完整清单见[仪表板使用指南](../user-guide/4-use-dashboard.md)）。**VLM 视觉、流播放器**等组件由扩展提供（安装对应扩展后出现在组件列表）；另支持社区组件市场。

> 详见 [使用仪表板](../user-guide/4-use-dashboard.md)。

---

## 概念关系图

这些概念如何协作？下图展示从设备到可视化的完整数据流（原始数据写入后可先经 Transform 加工为派生指标，再被下游消费）：

<div style={{overflowX: 'auto', margin: '16px 0'}}>
  <table style={{borderCollapse: 'separate', borderSpacing: '4px', width: '100%', fontSize: '0.9em'}}>
    <thead>
      <tr>
        <th style={{background: '#f8cecc', color: '#6b1a1a', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #b85450'}}>数据来源</th>
        <th style={{background: '#ffe6cc', color: '#6b3d00', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #d79b00'}}>接入层</th>
        <th style={{background: '#d5e8d4', color: '#1f4d1f', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '2.5px solid #82b366', fontSize: '1.05em'}}>遥测存储</th>
        <th style={{background: '#fff2cc', color: '#5c4400', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #d6b656'}}>数据加工</th>
        <th style={{background: '#dae8fc', color: '#1a3d6b', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #6c8ebf'}}>消费者</th>
        <th style={{background: '#dae8fc', color: '#1a3d6b', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #6c8ebf'}}>输出</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          <strong>Device</strong><br/><span style={{fontSize: '0.85em', color: '#666'}}>相机 · 传感器 · 控制器</span><br/><hr style={{border: 'none', borderTop: '1px solid #ddd', margin: '8px 0'}}/>
          <strong>Extension</strong><br/><span style={{fontSize: '0.85em', color: '#666'}}>YOLO · OCR · 桥接器</span>
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          MQTT <code>:1883</code><br/><br/>Webhook<br/><br/>BLE
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px', fontWeight: 'bold'}}>
          <strong>redb</strong><br/><code style={{fontSize: '0.85em'}}>data/telemetry_shards/YYYY-Www.redb</code><br/><br/><span style={{fontSize: '0.8em', fontWeight: 'normal', color: '#666'}}>一次写入<br/>多路消费</span>
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          <strong>Transform</strong><br/><span style={{fontSize: '0.85em', color: '#666'}}>JavaScript 管道<br/>原始指标 → 派生指标<br/><code>transform:*</code></span>
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          <strong>Dashboard</strong> / Widget<br/><br/>规则引擎<br/><br/>Agent V2 (LLM)
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          实时界面<br/><span style={{fontSize: '0.85em', color: '#666'}}>(WebSocket 推送)</span><br/><br/>通知<br/><span style={{fontSize: '0.85em', color: '#666'}}>(7 种渠道)</span><br/><br/>AI 回答<br/><span style={{fontSize: '0.85em', color: '#666'}}>(自然语言)</span>
        </td>
      </tr>
    </tbody>
  </table>
</div>

<div style={{display: 'flex', justifyContent: 'center', gap: '4px', alignItems: 'center', fontSize: '1.5em', color: '#999', margin: '4px 0 16px'}}>
  <span>→</span><span>→</span><span>→</span><span>→</span><span>→</span><span>→</span>
</div>

---

*最后更新：2026-12-12*
