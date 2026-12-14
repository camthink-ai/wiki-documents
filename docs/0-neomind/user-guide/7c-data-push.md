---
description: "NeoMind 数据推送使用指南：将设备、系统与 AI 指标及设备连通性事件（online/offline/transport）实时或定时推送到外部 Webhook 或 MQTT Broker，含五组数据源、搜索与 Admin RBAC、CLI 简写与投递日志。"
keywords: [NeoMind, 数据推送, data push, webhook, MQTT, device_online, device_transport_online, ai, 实时推送]
tags: [NeoMind, 用户指南]
sidebar_label: "Data Push"
sidebar_position: 7.75
---

# 数据推送

数据推送（Data Push）将 NeoMind 的遥测指标与连通性事件**自动推送到外部系统**——当设备发布新数据、上下线切换或按固定间隔，将数据发送到你配置的 Webhook 端点或 MQTT Broker。典型用途：

- 将传感器数据转发到企业内部的数据平台 / 数据湖
- 实时同步设备在线/传输状态到第三方监控系统（如 Grafana、ThingsBoard）
- 将 AI Agent 发布的 `ai:*` 推理结果推送到业务系统触发后续流程
- 桥接 NeoMind 到另一个 IoT 平台

> 数据推送位于 **Data Explorer** 页面的 **Data Push** 标签下，与 [规则](./7-automation-rules.md)（条件触发动作）和 [数据转换](./7b-data-transforms.md)（实时数据加工）互补。**权限说明**：创建、修改、启停、测试与删除推送目标需要 **Admin** 权限（查看列表、日志与统计支持只读账号）。

## 界面概览

进入左侧导航的 **Data Explorer**（数据库图标），切换到 **Data Push** 页签：

<img src="https://resources.camthink.ai/NeoMind/v150/data-push-list.png" alt="数据推送列表 — 搜索框、推送目标、类型、状态、调度方式与数据源" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

列表顶部提供**即时搜索框**按名称或类型筛选，表格每行包含：

| 列 | 说明 |
|------|------|
| **名称** | 推送目标的显示名称 |
| **类型** | Webhook / MQTT |
| **状态** | 运行中 / 已停止 |
| **调度方式** | Event Driven（事件驱动）/ Interval（定时间隔） |
| **数据源** | 匹配的数据源模式（如 `device:sensor-01:*`） |
| **更新时间** | 最后修改时间 |
| **操作** | 编辑、删除、测试、查看日志 |

## 创建推送目标

点击 **Create Target** 按钮，打开居中双栏配置对话框——左侧配置 **Target & Connection** 与 **Trigger & Delivery**，右侧为固定可见的 **Data Source Selection** 面板（支持分组检索、多选与已选标签预览）：

<img src="https://resources.camthink.ai/NeoMind/v150/data-push-dialog.png" alt="推送目标配置对话框 — 左侧连接与投递配置，右侧固定数据源选择树与高级模式" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### 1. 基本信息

| 字段 | 说明 |
|------|------|
| **Name（名称）** | 推送目标的标识名 |
| **Target Type（目标类型）** | `Webhook` — HTTP POST 到指定 URL；`MQTT` — 发布到 MQTT Broker |

### 2. 目标配置

**Webhook 类型**：

| 字段 | 说明 |
|------|------|
| **URL** | 接收数据的 HTTP 端点（如 `https://api.example.com/ingest`） |
| **Authentication** | 鉴权方式下拉：`None` / `Bearer Token` / `Basic Auth`（选择后出现 Token 或 Username / Password 输入框） |

> 对话框默认使用 `POST`；后端同样支持 `PUT`（通过 API `config.method` 配置），自定义请求头（`config.headers`）与 `only_changes` 等高级字段在控制台编辑保存时会自动保留。

**MQTT 类型**：

先在顶部下拉选择 Broker 来源（**Select broker** 从 Device Connections 选择或 **Manual input** 手动填写），然后填写 **Broker / Port**（默认 `1883`）、可选 **Username / Password**、**Topic** 与 **QoS**（`QoS 0` / `QoS 1` / `QoS 2`，默认 `QoS 1`）。

### 3. 调度方式与事件类型

| 调度类型 | 说明 | 适用场景 |
|---------|------|---------|
| **Event Driven（事件驱动）** | 匹配事件发生时立即推送 | 实时同步、上下线状态通知 |
| **Interval（定时间隔）** | 每隔 N 秒批量推送一次 | 减少请求频率、定期聚合同步 |

**事件驱动支持的事件类型（`event_types`）**：

| 事件类型 | 说明 |
|---------|------|
| `device_metric` | 设备上报或 AI 写回新指标 |
| `extension_output` | 已安装扩展输出新指标 |
| `device_online` | 设备状态变为在线（Online） |
| `device_offline` | 设备状态变为离线（Offline） |
| `device_transport_online` | 设备 MQTT 传输连接上线 |
| `device_transport_offline` | 设备 MQTT 传输连接断开 |
| `alert_created` | 生成新告警消息 |

### 4. 数据源选择（5 组数据源）

数据源选择树按 **5 大分组**组织：**Device**、**Extension**、**Transform**、**System**（`system:*`）与 **AI**（`ai:*`，来自开启发布的 AI Agent），支持搜索与整组全选/取消。

需要更灵活的匹配时，展开 **Advanced** 区域手工输入数据源模式（逗号分隔）：

| 配置 | 说明 |
|------|------|
| **Source Patterns（数据源模式）** | 按数据源 ID 前缀匹配：`*` 匹配全部；`device:sensor-01:*` 或 `device:sensor-01:` 匹配该设备全部指标；`ai:patrol-01:*` 匹配某 Agent 全部发布字段。**注意**：通配符 `*` 放在中间不生效（`device:*:temperature` 匹配不到任何数据） |
| **Only Changes（仅变化推送）** | 开启后只在数据值发生变化时推送，跳过重复值（通过 API `data_filter.only_changes` 或 CLI `--only-changes` 配置） |

### 5. 批量聚合与重试策略

- **批量聚合（`batch_config`，可在 UI 配置）**：
  - 支持 `Immediate`（默认 `batch_size: 1`）或 `Batched`（配置 Batch Size 与 Batch Interval ms）
  - 支持 `Flat` 或 `Nested` 两种输出格式
- **重试策略（`retry_config`，通过 REST API / CLI 配置）**：
  - 默认 `Max Retries: 3`、初始退避 `5s`、最大退避 `300s`（指数退避，加上首次发送最多尝试 4 次）
  - 遇到 `429` / `503` 时优先遵循 `Retry-After` 响应头，未携带时默认等待 `60s`
  - **投递语义说明**：尚未刷出的批量缓存与退避重试队列保存在内存中，若服务重启可能丢失未发送的在途缓冲（至多一次语义 / at-most-once）

配置完成后点击 **Save** 保存。

## 完整生命周期示例：Webhook 从创建到验证

**第 1 步 · 创建推送目标**

```bash
curl -X POST http://localhost:9375/api/data-push \
  -H "Authorization: Bearer <ADMIN_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Temperature to Local Receiver",
    "target_type": "webhook",
    "config": {"url": "http://192.168.1.50:9999/ingest", "method": "POST"},
    "schedule": {"type": "event_driven", "event_types": ["device_metric"]},
    "data_filter": {"source_patterns": ["device:sensor-01:*"], "only_changes": false},
    "enabled": true
  }'
```

**第 2 步 · 启动并发送测试数据**

```bash
curl -X POST http://localhost:9375/api/data-push/<id>/start -H "Authorization: Bearer <ADMIN_JWT>"
curl -X POST http://localhost:9375/api/data-push/<id>/test  -H "Authorization: Bearer <ADMIN_JWT>"
```

**第 3 步 · 确认对端收到的默认 Payload**

默认 payload 固定为三个字段：`source_id`、`value`、`timestamp`（Unix 秒）。如需自定义结构，可在 `template` 中编写 Handlebars 模板（支持 `{{json value}}` 与 `{{timestamp_format …}}` 助手）。

**第 4 步 · 查看投递日志与整体统计**

```bash
curl http://localhost:9375/api/data-push/<id>/logs -H "Authorization: Bearer <JWT>"
curl http://localhost:9375/api/data-push/stats     -H "Authorization: Bearer <JWT>"
```

## 推送目标操作与投递日志

每个推送目标支持 **Start / Stop**、**Test**、**Logs**、**Edit**、**Delete** 操作。投递日志（`GET /api/data-push/<id>/logs`）记录每条推送的 `id`、`target_id`、`status`（`pending` / `success` / `failed` / `retrying`）、`data_source_id`、`payload_sent`、`response`、`attempts`、`created_at` / `completed_at` 与 `error` 原因。

## MQTT 目标的差异点

| 维度 | Webhook | MQTT |
|------|---------|------|
| **目标配置** | `url` + `headers` | `broker` + `port`（默认 `1883`）+ `topic` + 可选 `username` / `password` |
| **额外参数** | — | `qos`（默认 1）、`client_id`（默认 `neomind-push`） |
| **投递方式** | 每次 HTTP POST 请求 | 向指定 topic 发布一条消息，payload 与 Webhook 相同（同样支持 `template`） |
| **连接模型** | 无状态 | 与 Broker 保持长连接，断连按重试策略重连 |
| **测试** | Test 会真实 POST 一次 | Test 会真实向 topic 发布一次 |

:::note 嵌入式 Broker 数据回流
把推送目标指向 NeoMind 自带嵌入式 Broker 的另一个 topic，可以实现内部指标流到 MQTT Topic 的回流。
:::

## CLI 管理（含 `--url` 与 `"event"` 简写）

```bash
# 列出所有推送目标
neomind push list

# 简写方式创建 Webhook 推送（--url 自动选择 webhook 类型；--schedule 默认/支持 "event"）
neomind push create \
  --name "Temp & Online Push" \
  --url https://api.example.com/ingest \
  --schedule event \
  --event-types device_metric,device_online,device_offline \
  --sources "device:sensor-01:*"

# 完整 JSON 方式创建 MQTT 推送
neomind push create --name "EMQX Mirror" --type mqtt \
  --config '{"broker":"emqx.local","port":1883,"topic":"neomind/data"}' \
  --schedule interval

# 启用 / 禁用（推荐 enable / disable；兼容旧别名 start / stop）
neomind push enable <target_id>
neomind push disable <target_id>

# 测试推送、查看投递日志 / 统计、删除
neomind push test <target_id>
neomind push logs <target_id> --limit 20
neomind push stats
neomind push delete <target_id>
```

## REST API

```bash
# 创建推送目标（事件驱动必须带 event_types；间隔调度用 {"type": "interval", "interval_secs": 60}）
curl -X POST http://localhost:9375/api/data-push \
  -H "Authorization: Bearer <ADMIN_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Temperature to API",
    "target_type": "webhook",
    "config": {"url": "https://api.example.com/ingest", "method": "POST"},
    "schedule": {"type": "event_driven", "event_types": ["device_metric"]},
    "data_filter": {"source_patterns": ["device:sensor-01:temperature"], "only_changes": false},
    "enabled": true
  }'

# 列出推送目标（支持按 ?enabled=true|false 过滤）
curl "http://localhost:9375/api/data-push?enabled=true" -H "Authorization: Bearer <JWT>"

# 启动 / 测试 / 日志 / 统计
curl -X POST http://localhost:9375/api/data-push/<id>/start -H "Authorization: Bearer <ADMIN_JWT>"
curl -X POST http://localhost:9375/api/data-push/<id>/test  -H "Authorization: Bearer <ADMIN_JWT>"
curl http://localhost:9375/api/data-push/<id>/logs          -H "Authorization: Bearer <JWT>"
curl http://localhost:9375/api/data-push/stats              -H "Authorization: Bearer <JWT>"
```

## 典型场景

### 场景 1：实时推送温度数据到企业 API

- **类型**：Webhook
- **调度**：Event Driven（`event_types: ["device_metric"]`）
- **数据源**：`device:sensor-01:temperature`（逐台设备列出；前缀匹配不支持中缀通配）
- **Only Changes**：开启（避免重复值）

### 场景 2：实时或批量同步设备上下线与传输状态到 MQTT Broker

- **类型**：MQTT
- **方式 A（事件驱动实时同步，推荐）**：`--schedule event --event-types device_online,device_offline,device_transport_online,device_transport_offline`，按需过滤 `device:<id>:*`
- **方式 B（定时批量同步）**：`--schedule interval`（每 60 秒）配合数据源 `device:<id>:__online`（逐台列出）与 `Only Changes`

### 场景 3：推送 AI 推理与 Agent 分析结果到业务系统

- **类型**：Webhook
- **调度**：Event Driven（`event_types: ["extension_output", "device_metric"]`）
- **数据源**：`extension:yolo-video:detections` 或 `ai:patrol-01:*`

## 与其他模块联动

| 模块 | 说明 |
|------|------|
| [设备](./3-onboard-device.md) | 推送设备发布的原始遥测数据及 `device_online` / `device_offline` / `device_transport_*` 事件 |
| [数据转换](./7b-data-transforms.md) | 可推送 Transform 生成的派生指标 |
| [AI Agent](./6-ai-agent.md) | 可推送开启「发布为平台数据源」的 Agent 输出（`ai:<agent_id>:<field>`） |
| [扩展](./9-extensions.md) | 可推送扩展输出的指标 |
| [规则](./7-automation-rules.md) | 规则在内部评估数据；推送将数据输出到外部 |

## 最佳实践

- **善用连通性事件与 `__online`**：上下线同步优先使用 `device_online` / `device_offline` / `device_transport_*` 事件驱动，延迟最低
- **开启 Only Changes**：对于状态类数据开启后可大幅减少无效推送
- **合理设置批量与重试**：高频数据用 Interval + 批量推送，网络不稳定时保留 3 次指数退避
- **先 Test 再启用**：创建后先用 Test 验证连通性，并定期巡检投递日志

## 下一步

- [通知与消息](./8-notifications.md) — 数据推送负责数据流，消息系统负责告警流
- [自动化规则](./7-automation-rules.md) — 在平台内对数据做条件评估并触发动作
- [故障排查](./10-troubleshooting.md) — 推送不通时的通用排查方法

---

*最后更新：2026-12-14*
