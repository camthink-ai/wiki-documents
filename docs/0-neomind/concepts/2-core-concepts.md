---
description: "NeoMind 系统架构概览：进程模型、数据生命周期、按周分片存储、数据转换、扩展机制、Agent V2 模型与通知系统。基于实际代码，面向用户理解。"
keywords: [NeoMind, 核心概念, 架构概览, 数据流, Agent V2, 进程模型]
tags: [NeoMind, 概念]
sidebar_label: "Core Concepts"
---

# 核心概念

> **5 分钟版**：设备通过 MQTT / Webhook 把数据接入 → 写入按周分片的嵌入式存储（Telemetry）→ 数据转换生成派生指标 → 仪表板可视化、规则告警、AI Agent V2 分析，通知触达人员。扩展以独立进程提供额外能力（视觉 / 语音 / 协议桥接）。下面逐层展开。

本文用面向用户的视角解释 NeoMind 的系统全貌。如果你要写代码，请看 [开发者架构文档](../developer-guide/2-architecture.md)。

> 术语定义见 [术语表](./1-glossary.md)。

---

## 系统全景

NeoMind 是一个**自包含的边缘 AI 平台**——API 服务、MQTT Broker、时序存储、规则引擎全部打包在一个进程里，启动即可用，不依赖任何外部数据库或消息代理，连前端静态资源与字体也全部本地打包，实现零 CDN 依赖的真离线运行。

```mermaid
flowchart TB
    subgraph neo["NeoMind 单进程"]
        MQTT["MQTT Broker :1883<br/>Auto-Discovery"]:::core
        API["REST API :9375<br/>WebSocket · SSE"]:::core
        STORE[("Telemetry Store<br/>redb 按周分片")]:::store
        TRANSFORM["Transform<br/>JS → 派生指标"]:::pipeline
        RULE["规则引擎<br/>事件驱动 · JSON"]:::core
        AGENT["AI Agent V2<br/>执行契约 · Think-Act-Observe"]:::ai
        WEBUI["Web UI（零 CDN 离线）<br/>仪表板 2.0 · AI Chat"]:::consumer
        MSG["通知系统<br/>7 类外部渠道"]:::consumer

        MQTT ==> STORE
        API ==> STORE
        STORE -.->|"写入触发"| TRANSFORM
        TRANSFORM -.->|"回写指标"| STORE
        STORE -.-> RULE
        STORE -.-> AGENT
        RULE -.->|"notify"| MSG
        STORE -.->|"WebSocket 推送"| WEBUI
    end

    DEV["IoT 设备<br/>传感器 · 摄像头 · 控制器"]:::device
    LLM["LLM 后端<br/>内置模型(llama.cpp / RKNN3) · Ollama · 云端"]:::external
    EXT["扩展进程（隔离）<br/>YOLO · OCR · 设备桥接"]:::extension
    TARGET["通知目标<br/>邮件 · 飞书 · 钉钉 · Slack · TG"]:::external

    DEV ==>|"MQTT"| MQTT
    DEV -.->|"Webhook"| API
    AGENT <-.->|"LLM 推理"| LLM
    EXT <-.->|"FFI"| API
    MSG -.->|"推送"| TARGET

    classDef core fill:#d5e8d4,stroke:#82b366,color:#1f4d1f,font-weight:bold
    classDef store fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b,font-weight:bold
    classDef device fill:#f8cecc,stroke:#b85450,color:#6b1a1a
    classDef pipeline fill:#fff2cc,stroke:#d6b656,color:#7f6000
    classDef extension fill:#f5f5f5,stroke:#666,stroke-dasharray:6 3,color:#333
    classDef consumer fill:#e1d5e7,stroke:#9673a6,color:#3d1a4b
    classDef ai fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b,font-weight:bold
    classDef external fill:#fff,stroke:#999,stroke-dasharray:3 3,color:#666
```

### 核心组件

| 组件 | 端口 | 实现方式 | 职责 |
|------|------|---------|------|
| **REST API** | 9375 | Axum + WebSocket / SSE | Web UI 托管、REST 接口、WebSocket 实时推送（仪表板 `/api/events/ws`、AI Chat `/api/chat`），另提供 SSE 事件流 `/api/events/stream` |
| **MQTT Broker** | 1883 | 内嵌 rmqtt | 设备通信枢纽，支持 MQTT Auto-Discovery 自动注册 |
| **Telemetry 存储** | — | redb 嵌入式（按周分片） | 时序遥测数据，紧凑二进制 v1 按周落盘 `telemetry_shards/YYYY-Www.redb`，支持聚合查询 |
| **数据转换 (Transform)** | — | JavaScript (Boa 引擎) 管道 | 原始数据 → 派生指标（单位换算、聚合、自定义公式），三级作用域 |
| **规则引擎** | — | 事件驱动 | 数据写入或状态切换即评估（零延迟），纯 JSON 定义条件 + 动作，支持 `__online` / `__transport_connected` 虚拟指标 |
| **AI Agent V2** | — | 执行契约 + 进程内 CLI 工具链 | 声明式输入/输出、目标指标回写、Tool Graph 安全门控、定时/Cron/事件/手动多种调度 |
| **通知系统** | — | 7 种外部渠道路由 | Webhook · 邮件 · 飞书 · 钉钉 · 企业微信 · Slack · Telegram（另置应用内消息中心） |
| **扩展系统 (Extension)** | — | 原生隔离进程 + FFI | 视觉 AI (YOLO/OCR)、设备桥接 (Modbus/OPC-UA)，独立进程不影响主服务 |

:::info 为什么不用外部依赖？
所有核心组件共享嵌入式 redb 存储引擎，数据写入一次，多路消费——不需要 PostgreSQL、Mosquitto 或 Redis。唯一可选的外部依赖是 LLM——内置模型本地一键下载（支持 `llama.cpp` 与 Rockchip RKNN3 NPU，完全离线），也可接 Ollama 或云端 API。扩展系统以独立进程运行，通过 FFI 与主服务通信。
:::

---

## 数据生命周期

一条数据从设备产生到被消费的完整路径：

```mermaid
flowchart LR
    DEV["传感器<br/>温度 25.6°C"]:::device
    DEV -->|"MQTT / Webhook"| INGEST["数据接入"]:::core
    INGEST --> STORE[("Telemetry<br/>redb 分片")]:::store

    STORE -.->|写入触发| TRANSFORM["数据转换<br/>JS 管道"]:::pipeline
    TRANSFORM -.->|派生指标| STORE

    STORE -.->|WebSocket 推送| DASH["仪表板 2.0<br/>实时刷新"]:::consumer
    STORE -.->|事件触发| RULE["规则引擎<br/>阈值与状态检查"]:::core
    RULE -.->|匹配| ACTION["通知 / 执行 / 触发 Agent"]:::consumer
    STORE -.->|按需拉取| AGENT["Agent V2<br/>数据源上下文"]:::ai

    classDef device fill:#f8cecc,stroke:#b85450,color:#6b1a1a
    classDef core fill:#d5e8d4,stroke:#82b366,color:#1f4d1f
    classDef store fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b
    classDef pipeline fill:#fff2cc,stroke:#d6b656,color:#7f6000
    classDef consumer fill:#e1d5e7,stroke:#9673a6,color:#3d1a4b
    classDef ai fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b,font-weight:bold
```

### 两种数据接入方式

**MQTT（持续连接）** — 适合传感器、控制器等需要长连接的设备：

```
上行 topic：device/{device_type}/{device_id}/uplink
下行 topic：device/{device_type}/{device_id}/downlink
发现 topic：{discovery_prefix}/announce
```

已注册设备发布到上行 topic 的 JSON 会被自动解析为遥测数据写入存储。**未注册**的设备不会直接写入遥测或标记在线，而是进入 **Pending Devices（待审批）列表**，审批注册后才正式上线并入库。支持 [MQTT Auto-Discovery](https://www.home-assistant.io/docs/mqtt/discovery/) 协议——设备发一条 announce 消息即可进入发现队列。

**Webhook（无状态）** — 适合一次性推送或不方便跑 MQTT 客户端的场景：

```bash
curl -X POST http://localhost:9375/api/devices/<DEVICE_ID>/webhook \
  -H 'Content-Type: application/json' \
  -d '{"temperature": 25.6, "humidity": 60}'
```

**未注册设备**向 Webhook 推送数据时，NeoMind **仅触发按来源 IP 限流的 `DeviceDiscovered` 发现草稿事件**，让其出现在 **Pending Devices（待审批）列表**——**不会**直接写入 Telemetry 存储，也**不会**触发 `DeviceMetric` 或 `DeviceOnline` 事件（防止未授权设备轮换任意 ID 注入存储）。只有管理员审批注册后，后续上报才会正常写入 Telemetry。

### 数据结构

每条遥测数据包含：

| 字段 | 类型 | 说明 |
|------|------|------|
| `timestamp` | Unix 毫秒 | 数据采集时间 |
| `value` | JSON Value | 数值 / 字符串 / 布尔 / JSON 对象 |
| `quality` | float (0-1) | 可选的数据质量标记 |
| `metadata` | JSON | 可选的附加元数据 |

:::tip 扩展也是数据源
扩展通过 `device_metrics_write` 能力将计算结果写入 Telemetry——YOLO 检测到的人数、OCR 提取的文字、天气 API 拉取的温度，都和传感器数据一样存储和消费。这意味着扩展可以作为**设备桥接器**，连接 Modbus、OPC-UA、REST API、串口传感器等外部系统，将它们的数据作为虚拟指标注入。
:::

### 数据查询与聚合

写入的数据可通过 REST API 查询，仪表板、规则、Agent 都走同一套查询接口（透明合并查询按周分片及历史 `telemetry.redb`）：

```bash
# 查询指定时间范围的温度数据（start/end 为 Unix 秒）
curl "http://localhost:9375/api/telemetry?source=device:demo-sensor&metric=temperature&start=1788768000&end=1788854400"

# 按时间桶聚合（aggregate=avg/min/max/sum/count，配合 bucketed）
curl "http://localhost:9375/api/telemetry?source=device:demo-sensor&metric=temperature&start=1788768000&end=1788854400&aggregate=avg&bucketed=true"
```

| 参数 | 说明 |
|------|------|
| `source` | 数据源（`{type}:{id}`，如 `device:demo-sensor` 或 `system:host`） |
| `metric` | 指标名（与 `source` 均为必填） |
| `start` / `end` | 时间范围（Unix 秒） |
| `aggregate` | 聚合函数（`avg` / `min` / `max` / `sum` / `count`） |
| `bucketed` | 是否按时间桶返回聚合结果 |
| `offset` | 跳过最新 N 条（服务端分页） |
| `limit` | 返回点数上限，分页 |

### 数据保留与清理

Telemetry **默认开启自动清理**：普通设备指标保留 **30 天**、**系统指标历史保留时间（System Metrics Retention）** 默认 **14 天**（`system:*`）、图像类数据 **3 天**、会话默认**永久保留**。可在 **设置 → 系统与数据 → 数据与维护** 中分别调整或设为关闭/永久：

- **按时长自动清理**：后台任务按配置周期（默认每小时）清理过期老数据，不影响实时写入性能
- **按周分片释放**：新写入落盘于 `data/telemetry_shards/YYYY-Www.redb`，旧分片整体过期后直接释放（历史 `data/telemetry.redb` 只读兼容）

---

## 数据转换（Transform）

原始设备数据往往不能直接使用——需要换算单位、计算派生值、过滤噪声。NeoMind 的 **Transform** 管道在数据写入 Telemetry 后自动执行 JavaScript 代码，将原始指标转换为更有意义的派生指标。

```mermaid
flowchart LR
    RAW["原始数据<br/>temperature: 25.6°C<br/>humidity: 60%"]:::raw
    RAW -->|写入触发| JS["JavaScript 管道<br/>f(input) → output"]:::pipeline
    JS --> DERIVED["派生指标<br/>dew_point: 16.7°C<br/>comfort_index: 0.72"]:::derived
    DERIVED -.->|写入 Telemetry| STORE[("redb 分片")]:::store

    classDef raw fill:#f8cecc,stroke:#b85450,color:#6b1a1a
    classDef pipeline fill:#fff2cc,stroke:#d6b656,color:#7f6000,font-weight:bold
    classDef derived fill:#d5e8d4,stroke:#82b366,color:#1f4d1f
    classDef store fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b
```

### 三层作用域

| 作用域 | 格式 | 适用场景 |
|--------|------|---------|
| **Global** | `global` | 所有设备的数据都经过此转换 |
| **Device Type** | `device_type:TH_Sensor` | 某类设备（如所有温湿度传感器） |
| **Device** | `device:dev-001` | 单个特定设备 |

### 典型用途

```javascript
// 示例：温度单位换算 + 露点计算
// input = { temperature: 25.6, humidity: 60 }
// 直接写语句即可（用 return 返回对象）；单键对象（如 {"value": 42}）会自动解包，
// 完整原始输入始终可通过 input_raw 访问
const temp = input.temperature;
const humidity = input.humidity;
// 露点温度公式
const dewPoint = temp - (100 - humidity) / 5;
return {
  temperature_f: temp * 9 / 5 + 32,   // 华氏温度
  dew_point: Math.round(dewPoint * 10) / 10,
  comfort: humidity < 50 ? "dry" : humidity < 70 ? "comfortable" : "humid"
};
```

转换后的派生指标以 `transform:{output_prefix}:{field}` 格式写入 Telemetry，和原始设备数据一样可以被仪表板、规则引擎和 Agent 消费。

> 详见 [自动化规则 — 数据转换](../user-guide/7-automation-rules.md)。

---

## 扩展模型

扩展是 NeoMind 的能力扩展机制——用 Rust 编写为原生动态库，运行在**独立进程**中，通过 FFI 与主进程通信。

```mermaid
flowchart LR
    MAIN["主进程<br/>扩展管理"]:::core
    MAIN -.->|"spawn 进程"| PROC["扩展进程<br/>neomind_export!()"]:::extension
    PROC -.->|"FFI / serde JSON"| MAIN
    PROC --> MODEL["ML 模型<br/>首次调用懒加载"]:::extension
    PROC --> CAPS["Capability 请求<br/>读数据 / 写指标 / 控制设备"]:::extension

    CAPS -.->|"权限检查"| MAIN

    classDef core fill:#d5e8d4,stroke:#82b366,color:#1f4d1f,font-weight:bold
    classDef extension fill:#f5f5f5,stroke:#666,stroke-dasharray:6 3,color:#333
```

### 四个设计原则

**1. 进程隔离** — 扩展崩溃不影响主服务

YOLO 扩展因模型加载失败 panic？主服务和其他扩展完全不受影响。扩展运行器会自动检测崩溃并按策略重启（连续崩溃触发熔断保护）。

**2. 能力声明（Capability）** — 启动时声明，未声明即拒绝

扩展在元数据中声明需要的 Capability，运行时由主进程逐项校验。内置共 **20 种**：下表 14 种基础能力，外加 6 个 chat 流式系列（`chat_stream` / `chat_stream_cancel` / `chat_stream_cancel_turn` / `chat_session_open` / `chat_session_send` / `chat_session_close`）。完整说明以 [Extension SDK](../developer-guide/3-extension-sdk.md) 为准：

| 类别 | Capability | 说明 |
|------|-----------|------|
| 设备数据 | `device_metrics_read` / `device_metrics_write` | 读取/写入设备指标（含虚拟指标） |
| 设备控制 | `device_control` | 向设备下发命令 |
| 存储查询 | `storage_query` / `telemetry_history` / `metrics_aggregate` | 查询存储的遥测数据 |
| 事件 | `event_publish` / `event_subscribe` | 发布/订阅系统事件 |
| 联动 | `extension_call` / `agent_trigger` / `rule_trigger` | 调用其他扩展、触发 Agent/规则 |
| 设备管理 | `device_register` / `device_unregister` / `device_template_register` | 动态注册设备 |

还支持 `Custom(String)` 自定义能力。

**3. 懒加载** — ML 模型首次调用才加载，加载后常驻

约 12 MB 的 YOLOv8n 模型不在启动时占内存——第一次执行检测命令时才加载到内存，之后常驻供后续调用使用。

**4. 跨进程通信** — 用 serde JSON 序列化，调试友好

无需自定义二进制协议。扩展与主进程之间的所有请求和响应都是 JSON，日志可读、易于排查。

:::note 为什么不用 WASM 或 Docker？
- **vs WASM** — WASM 无法直接调用 GPU/ML 框架（平台已于 v1.2.0 移除 WASM，统一采用原生进程隔离扩展）
- **vs Docker** — 容器启动慢（秒级）、资源开销大，不适合"一个主进程管几十个轻量扩展"
- **进程 + FFI** 在性能、隔离性、开发体验之间取得了最佳平衡
:::

> 写扩展的完整流程见 [扩展开发实战](../developer-guide/7-extension-development.md)。

---

## Agent 模型（Agent V2）

Agent 是 NeoMind 的"大脑"——接收自然语言指令或结构化契约，理解意图，通过工具调用执行操作，并在 v1.5.0 的 **Agent V2** 体系下提供可验证、受门控的自主执行能力。

```mermaid
flowchart TB
    CHAT["用户消息<br/>（AI Chat）"]:::chat
    SCHED["定时器 / 事件<br/>（AI Agent V2）"]:::agent

    CHAT --> COLLECT["收集上下文<br/>授权输入 + 记忆 + 技能"]:::process
    SCHED --> COLLECT

    COLLECT --> LLM["LLM 推理<br/>选择工具 / 生成结构化输出"]:::process
    LLM --> GATE["Tool Graph 安全门控<br/>校验依赖与确认策略"]:::process
    GATE --> EXEC["执行工具 / 受控动作<br/>neomind CLI · 指标回写"]:::process
    EXEC --> OBSERVE["观察结果"]:::process
    OBSERVE --> DONE{"任务完成?"}:::decision
    DONE -->|否| LLM

    DONE -->|是| CHAT_OUT["WebSocket 流式回复"]:::chat
    DONE -->|是| AGENT_OUT["更新 Journal + Knowledge<br/>发布 ai:* 与写回目标指标"]:::agent

    classDef chat fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b,font-weight:bold
    classDef agent fill:#d5e8d4,stroke:#82b366,color:#1f4d1f,font-weight:bold
    classDef process fill:#e1d5e7,stroke:#9673a6,color:#3d1a4b
    classDef decision fill:#fff2cc,stroke:#d6b656,color:#7f6000
```

### 两种交互模式与 Agent V2 契约

NeoMind 的 AI 共用同一个 Think-Act-Observe 循环，但有两种触发方式：

| 模式 | 触发 | 上下文记忆 | 响应方式 | 典型场景 |
|------|------|-----------|---------|---------|
| **AI Chat**（对话） | 用户输入消息 | 对话历史 + MemorySnapshot | WebSocket 实时流式输出 | "查一下传感器状态"、"把这张图里的物体识别出来" |
| **AI Agent V2**（自主） | 定时器 / 事件 | Journal + Knowledge Files | 后台静默执行 + 契约输出 | "每 5 分钟巡检设备"、"温度异常时立即分析" |

**AI Chat** 偏向交互——用户提问（支持 `@` 引用实体与 `/skill` 调用），AI 实时调用工具并流式回复，支持上传图片做多模态分析；**AI Agent V2** 面向后台自主执行，提供以下小模型安全护栏：

- **上游 `ai:` 级联输入**：可显式声明上游 Agent 发布的 `ai:{agent_id}:{field}` 输出作为本 Agent 的输入，构建多级智能体流水线
- **声明式输出与目标指标回写**：除自动发布 `ai:{agent_id}:{field}` 虚拟指标外，还可将校验后的结构化输出直接写回指定设备的目标指标
- **受控动作与 Tool Graph 安全门控**：外部动作声明前置依赖与幂等属性，执行前经过依赖与确认门控校验，防止小模型幻觉误触发副作用
- **Dry-Run 预览**：支持只读试运行，在不产生实际控制动作或写入副作用的情况下预览推理路径与输出

详见 [AI Agent](../user-guide/6-ai-agent.md)。

### 调度方式（仅 AI Agent）

AI Agent 支持三种自动调度触发，另有 Manual（手动调用）模式：

| 调度方式 | 触发条件 | 典型场景 |
|---------|---------|---------|
| **Interval** | 固定间隔（如每 5 分钟） | "每隔一段时间巡检设备状态" |
| **Cron** | Cron 表达式（如 `0 0 9 * * 1-5`） | "工作日每天早上 9 点生成日报" |
| **Event** | 数据事件触发（规则匹配/指标变化） | "温度骤升时立即分析原因" |
| **Manual** | 手动调用（invoke / 被其他 Agent 委托），不参与自动调度 | "按需执行的一次性分析任务" |

### CLI 优先架构

Agent 通过 `neomind` CLI 命令操作一切——管理设备、创建规则、配置仪表板、调用扩展。CLI 命令在进程内直接分发（无需启动子进程），响应延迟极低。

已安装扩展的 commands 会**自动暴露**给 LLM：

- 装了 YOLO 扩展 → Agent 自动能调用目标检测
- 装了天气扩展 → Agent 自动能查天气
- 装了 OCR 扩展 → Agent 自动能提取文字

不需要手动配置工具列表。

### 记忆系统

两种模式各有独立的记忆系统：

| 模式 | 记忆结构 | 作用 |
|------|---------|------|
| **AI Chat** | 对话历史 + MemorySnapshot（`USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md`） | 跨会话记住用户偏好、关键事实与操作手册 |
| **AI Agent** | Journal（redb）+ Knowledge Files（Markdown） | 跨执行积累经验：成功/失败、学到的规律、设备身份、任务使命、巡检模式 |

<details>
<summary>深入：执行循环细节</summary>

Agent 的核心是一个 **Think-Act-Observe 循环**，最多 30 轮（可配置）：

```
1. Think  — LLM 分析当前状态（数据 + 记忆 + 上一轮结果），决定下一步
2. Act    — 通过 Tool Graph 安全门控校验后调用工具（如 `neomind device list`）
3. Observe — 读取工具返回的结果
4. 重复 1-3，直到任务完成或达到轮数上限
5. Respond — 用自然语言汇报结果（或落盘结构化输出与目标指标回写），更新记忆
```

**保护机制**：
- 全局超时：5 分钟（300 秒）强制终止
- 工具超时：Shell 默认 90 秒（上限 600 秒）、Web 搜索 30 秒（HTTP 单次请求 15 秒）、`web_fetch` 15 秒、扩展调用 300 秒
- 并发控制：全局 10 个并行执行，每个 LLM 后端 2 个
- 上下文压缩：超过窗口大小时按优先级压缩历史消息（系统提示永不丢弃）

</details>

> 详见 [AI Chat](../user-guide/5-ai-chat.md) 和 [AI Agent](../user-guide/6-ai-agent.md)。

---

## 规则与通知

规则引擎在数据写入 Telemetry 或设备/扩展连接状态变化时**立即评估**——无需轮询，零延迟触发。

### 规则结构（纯 JSON）

```json
{
  "name": "高温告警",
  "trigger": { "trigger_type": "data_change" },
  "condition": {
    "condition_type": "comparison",
    "source": "device:demo-sensor:temperature",
    "operator": "greater_than",
    "threshold": 30.0
  },
  "actions": [
    { "type": "notify", "message": "温度超过 30°C！", "severity": "critical" },
    { "type": "trigger_agent", "agent_id": "analyzer" }
  ]
}
```

| 条件类型 | 说明 | 示例 |
|---------|------|------|
| **Comparison** | 单值比较 | 温度 `>` 30、状态 `=` "online" |
| **Range** | 范围判断 | 湿度在 40-60 之间 |
| **Logical** | 逻辑组合 | (温度 `>` 30) AND (湿度 `<` 50) |

除设备普通指标外，规则还可以直接监听**连接生命周期虚拟指标**（边沿触发，允许将 `cooldown` 设为 `0`）：

- `device:<id>:__online` — 设备在线状态变化（`1` = 在线，`0` = 离线）
- `device:<id>:__transport_connected` — 设备底层传输连接状态变化（`1` = 已连接，`0` = 断开）
- `extension:<id>:__online` — 扩展进程在线状态变化（`1` = 运行中，`0` = 离线）

### 通知渠道路由

规则的 `Notify` 动作创建一条消息，由通知系统分发到已配置的渠道：

| 渠道 | 配置方式 |
|------|---------|
| **Webhook** | HTTP POST 到指定 URL |
| **邮件** | SMTP 发送 |
| **飞书** | 机器人 Webhook |
| **钉钉** | 机器人 Webhook |
| **企业微信** | 机器人 Webhook |
| **Slack** | Incoming Webhook |
| **Telegram** | Bot API |

:::tip 默认全量分发
创建消息渠道 + 创建带 `Notify` 动作的规则 = 自动投递。默认所有渠道都收到消息。如需过滤（如"只收 Critical 级别"），可通过 Channel Filter 配置。
:::

> 详见 [自动化规则](../user-guide/7-automation-rules.md) 和 [通知](../user-guide/8-notifications.md)。

---

## 数据存储概览

NeoMind 使用嵌入式 redb 数据库，数据目录默认在 `data/`：

| 文件 / 目录 | 用途 |
|------------|------|
| `telemetry_shards/YYYY-Www.redb` | 按 ISO 周分片的时序遥测存储（紧凑二进制 v1 编码，所有新写入落盘于此） |
| `telemetry.redb` | 历史时序存储（只读兼容直至保留期过期） |
| `sessions.redb` | 用户会话 |
| `devices.redb` / `dashboards.redb` / `rules.redb` / `agents.redb` | 各业务域主数据 |
| `messages.redb` | 通知投递记录 |
| `memory/` | Agent 记忆文件（Markdown） |
| `skills/` | 技能定义（YAML + Markdown）及 `.usage.json`（使用命中计数） |
| `backups/` | 自动与手动配置备份目录（`backup-<YYYYMMDD-HHMMSSmmm>/`） |
| `extensions/` | 扩展二进制与配置 |
| `logs/` | 运行日志 |

数据保留时间可在 **设置 → 系统与数据 → 数据与维护** 配置（默认开启自动清理：设备指标 30 天、系统指标 14 天、图像 3 天、会话永久），老数据按策略自动清理。

> 详见 [系统要求 — 数据存储](../product-overview/4-system-requirements.md#数据存储)。

---

## 边缘优先

NeoMind 的核心理念是**边缘优先**：

| 维度 | 云端方案 | NeoMind（边缘） |
|------|---------|----------------|
| **延迟** | 100-500ms（网络往返） | `<10ms`（本地推理） |
| **隐私** | 数据离开设备 | 全程不出局域网 |
| **离线** | 断网即不可用 | 100% 真离线可用（内置 `llama.cpp` / RKNN3 模型 + 零 CDN 前端字体） |
| **成本** | 持续 API 计费 | 一次性硬件成本 |

:::tip 云可选，非排斥
NeoMind 也支持双协议云端 LLM（OpenAI / Anthropic 及 DeepSeek / Qwen / GLM / Kimi / MiniMax / Gemini 等预设）。核心理念不是"拒绝云端"，而是"**默认边缘、按需上云**"——本地能搞定的事不折腾网络，需要更强能力时灵活切换。
:::

---

## 下一步

| 我想... | 去哪里 |
|---------|--------|
| 动手试试 | [5 分钟快速上手](../quick-start/1-five-minute-guide.md) |
| 查术语 | [术语表](./1-glossary.md) |
| 配置 LLM | [配置 LLM 后端](../user-guide/2-configure-llm.md) |
| 接入设备 | [接入设备](../user-guide/3-onboard-device.md) |
| 看 API 文档 | [REST API 参考](../developer-guide/4-rest-api.md) |
| 写扩展 | [扩展开发实战](../developer-guide/7-extension-development.md) |
| 看实战案例 | [目标检测完整方案](../use-cases/1-object-detection.md) |

---

*最后更新：2026-12-12*
