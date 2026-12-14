---
description: "NeoMind system architecture overview: process model, data lifecycle, weekly-sharded storage, data transforms, extension mechanism, Agent V2 model, and notification system. Based on actual codebase, user-facing."
keywords: [NeoMind, core concepts, architecture, data flow, Agent V2, process model]
tags: [NeoMind, Concepts]
sidebar_label: "Core Concepts"
---

# Core Concepts

> **5-minute version**: devices connect via MQTT / Webhook → data lands in weekly-sharded embedded storage (Telemetry) → transforms create derived metrics → dashboards visualize, rules alert, AI Agent V2 analyzes, and notifications reach people. Extensions run as isolated processes adding vision / voice / protocol-bridge capabilities. Details below.

This page explains the NeoMind system from a user's perspective. If you're writing code, see the [Developer Architecture doc](../developer-guide/2-architecture.md).

> For term definitions, see the [Glossary](./1-glossary.md).

---

## System Overview

NeoMind is a **self-contained edge AI platform** — the API server, MQTT broker, time-series storage, and rule engine all run inside a single process. Start it up and everything works with zero external databases or message brokers, and all frontend static assets and fonts are bundled locally for true zero-CDN offline operation.

```mermaid
flowchart TB
    subgraph neo["NeoMind Single Process"]
        MQTT["MQTT Broker :1883<br/>Auto-Discovery"]:::core
        API["REST API :9375<br/>WebSocket · SSE"]:::core
        STORE[("Telemetry Store<br/>redb weekly shards")]:::store
        TRANSFORM["Transform<br/>JS → derived metrics"]:::pipeline
        RULE["Rule Engine<br/>Event-driven · JSON"]:::core
        AGENT["AI Agent V2<br/>Contracts · Think-Act-Observe"]:::ai
        WEBUI["Web UI (0-CDN Offline)<br/>Dashboard 2.0 · AI Chat"]:::consumer
        MSG["Notifications<br/>7 external channel types"]:::consumer

        MQTT ==> STORE
        API ==> STORE
        STORE -.->|"on write"| TRANSFORM
        TRANSFORM -.->|"write back"| STORE
        STORE -.-> RULE
        STORE -.-> AGENT
        RULE -.->|"notify"| MSG
        STORE -.->|"WebSocket push"| WEBUI
    end

    DEV["IoT Devices<br/>Sensors · Cameras · Controllers"]:::device
    LLM["LLM Backend<br/>Built-in (llama.cpp / RKNN3) · Ollama · Cloud"]:::external
    EXT["Extension Process (isolated)<br/>YOLO · OCR · Device Bridge"]:::extension
    TARGET["Notification Targets<br/>Email · Feishu · DingTalk · Slack · TG"]:::external

    DEV ==>|"MQTT"| MQTT
    DEV -.->|"Webhook"| API
    AGENT <-.->|"LLM inference"| LLM
    EXT <-.->|"FFI"| API
    MSG -.->|"dispatch"| TARGET

    classDef core fill:#d5e8d4,stroke:#82b366,color:#1f4d1f,font-weight:bold
    classDef store fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b,font-weight:bold
    classDef device fill:#f8cecc,stroke:#b85450,color:#6b1a1a
    classDef pipeline fill:#fff2cc,stroke:#d6b656,color:#7f6000
    classDef extension fill:#f5f5f5,stroke:#666,stroke-dasharray:6 3,color:#333
    classDef consumer fill:#e1d5e7,stroke:#9673a6,color:#3d1a4b
    classDef ai fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b,font-weight:bold
    classDef external fill:#fff,stroke:#999,stroke-dasharray:3 3,color:#666
```

### Core Components

| Component | Port | Implementation | Role |
|-----------|------|---------------|------|
| **REST API** | 9375 | Axum + WebSocket / SSE | Web UI hosting, REST endpoints, WebSocket live push (dashboards `/api/events/ws`, AI Chat `/api/chat`), plus SSE stream `/api/events/stream` |
| **MQTT Broker** | 1883 | Embedded rmqtt | Device communication hub, MQTT Auto-Discovery support |
| **Telemetry Store** | — | redb embedded (weekly shards) | Time-series data in compact binary v1 shards (`telemetry_shards/YYYY-Www.redb`), aggregation queries |
| **Transform** | — | JavaScript (Boa engine) pipeline | Raw data → derived metrics (unit conversion, aggregation, custom formulas), 3 scope levels |
| **Rule Engine** | — | Event-driven | Evaluates on data write or connectivity change (zero latency), pure JSON conditions + actions, incl. `__online` / `__transport_connected` virtual metrics |
| **AI Agent V2** | — | Execution contracts + in-process CLI | Declarative inputs/outputs, metric write-back, Tool Graph safety gates, Interval/Cron/Event/Manual scheduling |
| **Notifications** | — | 7 external channel types | Webhook · Email · Feishu · DingTalk · WeCom · Slack · Telegram (plus the in-app message center) |
| **Extension System** | — | Native process isolation + FFI | Vision AI (YOLO/OCR), device bridges (Modbus/OPC-UA); isolated processes keep the main service safe |

:::info Why no external dependencies?
All core components share the embedded redb storage engine — data is written once and consumed by multiple readers. No PostgreSQL, Mosquitto, or Redis needed. The only optional external dependency is an LLM — built-in models download locally with one click (`llama.cpp` and Rockchip RKNN3 NPU supported, fully offline); Ollama and cloud APIs are also supported. Extensions run as separate processes, communicating with the main service via FFI.
:::

---

## Data Lifecycle

The full path of a data point from device to consumer:

```mermaid
flowchart LR
    DEV["Sensor<br/>temp 25.6°C"]:::device
    DEV -->|"MQTT / Webhook"| INGEST["Ingestion"]:::core
    INGEST --> STORE[("Telemetry<br/>redb shards")]:::store

    STORE -.->|on write| TRANSFORM["Transform<br/>JS Pipeline"]:::pipeline
    TRANSFORM -.->|derived metrics| STORE

    STORE -.->|WebSocket push| DASH["Dashboard 2.0<br/>live refresh"]:::consumer
    STORE -.->|event trigger| RULE["Rule Engine<br/>threshold & state check"]:::core
    RULE -.->|match| ACTION["Notify / Execute / Trigger Agent"]:::consumer
    STORE -.->|on-demand pull| AGENT["Agent V2<br/>context data"]:::ai

    classDef device fill:#f8cecc,stroke:#b85450,color:#6b1a1a
    classDef core fill:#d5e8d4,stroke:#82b366,color:#1f4d1f
    classDef store fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b
    classDef pipeline fill:#fff2cc,stroke:#d6b656,color:#7f6000
    classDef consumer fill:#e1d5e7,stroke:#9673a6,color:#3d1a4b
    classDef ai fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b,font-weight:bold
```

### Two Data Ingestion Methods

**MQTT (persistent connection)** — for sensors, controllers, and devices that maintain a long connection:

```
Uplink topic:  device/{device_type}/{device_id}/uplink
Downlink topic: device/{device_type}/{device_id}/downlink
Discovery topic: {discovery_prefix}/announce
```

JSON published by a registered device to the uplink topic is automatically parsed into telemetry data and stored. An **unregistered** device never writes telemetry or comes online directly — it enters the **Pending Devices** list as a draft and is registered only after admin approval. Supports [MQTT Auto-Discovery](https://www.home-assistant.io/docs/mqtt/discovery/) — a device publishes an announce message to enter the discovery queue.

**Webhook (stateless)** — for one-off pushes or devices that can't run an MQTT client:

```bash
curl -X POST http://localhost:9375/api/devices/<DEVICE_ID>/webhook \
  -H 'Content-Type: application/json' \
  -d '{"temperature": 25.6, "humidity": 60}'
```

When an **unregistered device** pushes to a Webhook, NeoMind emits **only** a source-IP-throttled `DeviceDiscovered` discovery draft so the device appears in the **Pending Devices** list — it does **not** write to Telemetry storage and does **not** publish `DeviceMetric` or `DeviceOnline` events (preventing unbounded storage injection via rotating arbitrary IDs). Telemetry is ingested only after an admin approves and registers the device.

### Data Structure

Each telemetry data point contains:

| Field | Type | Description |
|-------|------|-------------|
| `timestamp` | Unix ms | Data collection time |
| `value` | JSON Value | Number / string / boolean / JSON object |
| `quality` | float (0-1) | Optional data quality flag |
| `metadata` | JSON | Optional additional metadata |

:::tip Extensions are data sources too
Extensions write computation results into Telemetry via the `device_metrics_write` capability — people detected by YOLO, text extracted by OCR, temperature fetched from a weather API all look the same as sensor data. This means extensions can act as **device bridges**, connecting Modbus, OPC-UA, REST APIs, serial sensors, and other external systems, injecting their data as virtual metrics.
:::

### Data Query & Aggregation

Stored data is queried via REST API — dashboards, rules, and agents all use the same query endpoint (transparently querying across weekly shards and legacy `telemetry.redb`):

```bash
# Query temperature data for the specified time range (start/end in Unix seconds)
curl "http://localhost:9375/api/telemetry?source=device:demo-sensor&metric=temperature&start=1788768000&end=1788854400"

# Aggregate by time buckets (aggregate=avg/min/max/sum/count, with bucketed)
curl "http://localhost:9375/api/telemetry?source=device:demo-sensor&metric=temperature&start=1788768000&end=1788854400&aggregate=avg&bucketed=true"
```

| Parameter | Description |
|-----------|-------------|
| `source` | Data source (`{type}:{id}`, e.g. `device:demo-sensor` or `system:host`) |
| `metric` | Metric name (required together with `source`) |
| `start` / `end` | Time range (Unix seconds) |
| `aggregate` | Aggregation function (`avg` / `min` / `max` / `sum` / `count`) |
| `bucketed` | Return aggregation results in time buckets |
| `offset` | Skip the newest N records (server-side pagination) |
| `limit` | Max data points returned, paginated |

### Data Retention & Cleanup

Telemetry ships with **auto-cleanup enabled by default**: device metrics are kept for **30 days**, **System Metrics Retention** (`system:*`) defaults to **14 days**, image-like data for **3 days**, and sessions **forever** — adjust or disable under **Settings → System & Data → Data & Maintenance**:

- **By duration**: A background job periodically (default hourly) prunes expired records per category without blocking real-time writes
- **Weekly shard reclamation**: New writes land in `data/telemetry_shards/YYYY-Www.redb`; expired shards are reclaimed cleanly (legacy `data/telemetry.redb` stays readable until expiry)

---

## Transform

Raw device data often can't be used directly — you need unit conversions, derived calculations, or noise filtering. NeoMind's **Transform** pipeline automatically executes JavaScript code after data is written to Telemetry, converting raw metrics into more meaningful derived metrics.

```mermaid
flowchart LR
    RAW["Raw Data<br/>temperature: 25.6°C<br/>humidity: 60%"]:::raw
    RAW -->|on write| JS["JavaScript Pipeline<br/>f(input) → output"]:::pipeline
    JS --> DERIVED["Derived Metrics<br/>dew_point: 16.7°C<br/>comfort_index: 0.72"]:::derived
    DERIVED -.->|write to Telemetry| STORE[("redb shards")]:::store

    classDef raw fill:#f8cecc,stroke:#b85450,color:#6b1a1a
    classDef pipeline fill:#fff2cc,stroke:#d6b656,color:#7f6000,font-weight:bold
    classDef derived fill:#d5e8d4,stroke:#82b366,color:#1f4d1f
    classDef store fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b
```

### Three Scope Levels

| Scope | Format | Applies to |
|-------|--------|-----------|
| **Global** | `global` | All device data passes through this transform |
| **Device Type** | `device_type:TH_Sensor` | A class of devices (e.g. all temp/humidity sensors) |
| **Device** | `device:dev-001` | A single specific device |

### Typical Use Cases

```javascript
// Example: temperature unit conversion + dew point calculation
// input = { temperature: 25.6, humidity: 60 }
// Just write statements (use return for the result); single-key objects
// (e.g. {"value": 42}) are auto-unwrapped — the full raw input stays
// available as input_raw
const temp = input.temperature;
const humidity = input.humidity;
// Dew point formula
const dewPoint = temp - (100 - humidity) / 5;
return {
  temperature_f: temp * 9 / 5 + 32,   // Fahrenheit
  dew_point: Math.round(dewPoint * 10) / 10,
  comfort: humidity < 50 ? "dry" : humidity < 70 ? "comfortable" : "humid"
};
```

Derived metrics are written to Telemetry in `transform:{output_prefix}:{field}` format, consumable by dashboards, rules, and agents just like raw device data.

> See [Automation Rules — Transforms](../user-guide/7-automation-rules.md) for details.

---

## Extension Model

Extensions are NeoMind's plugin mechanism — written in Rust as native dynamic libraries, running in **isolated processes**, and communicating with the main process over FFI.

```mermaid
flowchart LR
    MAIN["Main Process<br/>Extension Manager"]:::core
    MAIN -.->|"spawn process"| PROC["Extension Process<br/>neomind_export!()"]:::extension
    PROC -.->|"FFI / serde JSON"| MAIN
    PROC --> MODEL["ML Model<br/>lazy-loaded on first call"]:::extension
    PROC --> CAPS["Capability Request<br/>read data / write metrics / control devices"]:::extension

    CAPS -.->|"permission check"| MAIN

    classDef core fill:#d5e8d4,stroke:#82b366,color:#1f4d1f,font-weight:bold
    classDef extension fill:#f5f5f5,stroke:#666,stroke-dasharray:6 3,color:#333
```

### Four Design Principles

**1. Process Isolation** — extension crashes don't affect the main service

If a YOLO extension panics during model loading, the main service and other extensions keep running unaffected. The extension runner detects crashes and restarts according to policy, tripping a circuit breaker on repeated failures.

**2. Capability Declaration** — declared at startup, denied if undeclared

Extensions declare required Capabilities in their metadata, validated item-by-item at runtime. There are **20 built-ins**: the 14 base capabilities in the table below plus a 6-member chat-streaming family (`chat_stream`, `chat_stream_cancel`, `chat_stream_cancel_turn`, `chat_session_open`, `chat_session_send`, `chat_session_close`). The authoritative list lives in the [Extension SDK](../developer-guide/3-extension-sdk.md): event pub/sub, agent/rule triggers, and more:

| Category | Capability | Description |
|----------|-----------|-------------|
| Device Data | `device_metrics_read` / `device_metrics_write` | Read/write device metrics (incl. virtual) |
| Device Control | `device_control` | Send commands to devices |
| Storage | `storage_query` / `telemetry_history` / `metrics_aggregate` | Query stored telemetry |
| Events | `event_publish` / `event_subscribe` | Publish/subscribe system events |
| Triggers | `extension_call` / `agent_trigger` / `rule_trigger` | Call extensions, trigger agents/rules |
| Device Mgmt | `device_register` / `device_unregister` / `device_template_register` | Dynamic device registration |

Also supports `Custom(String)` for custom capabilities.

**3. Lazy Loading** — ML models load on first call, then stay resident

A ~12 MB YOLOv8n model doesn't occupy memory at startup — it loads into memory on the first detection command, then stays resident for subsequent calls.

**4. Cross-Process Communication** — serde JSON serialization, debug-friendly

No custom binary protocol. All requests and responses between extensions and the main process are JSON — readable in logs, easy to troubleshoot.

:::note Why not WASM or Docker?
- **vs WASM** — WASM can't directly call GPU/ML frameworks, while NeoMind extensions focus on vision inference (YOLO, OCR); WASM was removed in v1.2.0 in favor of native process isolation
- **vs Docker** — containers start slowly (seconds), have high overhead, and aren't suited for "one main process managing dozens of lightweight extensions"
- **Process + FFI** achieves the best balance of performance, isolation, and developer experience
:::

> For the full extension development workflow, see [Extension Development](../developer-guide/7-extension-development.md).

---

## Agent Model (Agent V2)

Agents are NeoMind's "brain" — they receive natural language instructions or structured contracts, understand intent, execute operations through tool calls, and under **Agent V2** provide verifiable, safety-gated autonomous execution.

```mermaid
flowchart TB
    CHAT["User Message<br/>(AI Chat)"]:::chat
    SCHED["Timer / Event<br/>(AI Agent V2)"]:::agent

    CHAT --> COLLECT["Collect Context<br/>Authorized inputs + memory + skills"]:::process
    SCHED --> COLLECT

    COLLECT --> LLM["LLM Inference<br/>select tools / structured output"]:::process
    LLM --> GATE["Tool Graph Safety Gates<br/>check dependencies & confirmations"]:::process
    GATE --> EXEC["Execute Tools / Controlled Actions<br/>neomind CLI · metric write-back"]:::process
    EXEC --> OBSERVE["Observe Results"]:::process
    OBSERVE --> DONE{"Task done?"}:::decision
    DONE -->|no| LLM

    DONE -->|yes| CHAT_OUT["WebSocket Stream<br/>to User"]:::chat
    DONE -->|yes| AGENT_OUT["Update Journal + Knowledge<br/>emit ai:* & write back metrics"]:::agent

    classDef chat fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b,font-weight:bold
    classDef agent fill:#d5e8d4,stroke:#82b366,color:#1f4d1f,font-weight:bold
    classDef process fill:#e1d5e7,stroke:#9673a6,color:#3d1a4b
    classDef decision fill:#fff2cc,stroke:#d6b656,color:#7f6000
```

### Two Interaction Modes & Agent V2 Contracts

NeoMind's AI shares the same Think-Act-Observe loop, but runs in two modes:

| Mode | Trigger | Context Memory | Response | Typical Scenario |
|------|---------|----------------|----------|------------------|
| **AI Chat** | User types a message | Conversation history + MemorySnapshot | Real-time WebSocket streaming | "Check sensor status" / "Identify objects in this image" |
| **AI Agent V2** | Timer / Event | Journal + Knowledge Files | Background, silent + contract outputs | "Patrol devices every 5 min" / "Analyze on temperature spike" |

**AI Chat** is interactive — ask questions with `@` entity mentions and `/skill` shortcuts, watch tool calls stream in real time, and upload images for multimodal analysis. **AI Agent V2** runs autonomously in the background with structured guardrails designed for small local models:

- **Upstream `ai:` chaining**: Declare an upstream agent's `ai:{agent_id}:{field}` output as an authorized input to build multi-stage agent pipelines
- **Declarative outputs & metric write-back**: Besides publishing `ai:{agent_id}:{field}` virtual metrics, validated structured outputs can write directly back to target device metrics
- **Controlled actions & Tool Graph safety gates**: External actions declare prerequisites and idempotency, passing dependency and confirmation checks before execution
- **Dry-run preview**: Run a read-only trial directly against the agent configuration to inspect its reasoning path and output with zero side effects

See [AI Agent](../user-guide/6-ai-agent.md) for details.

### Scheduling Modes (AI Agent only)

AI Agents support three automatic scheduling triggers, plus a Manual mode:

| Mode | Trigger | Typical Scenario |
|------|---------|-----------------|
| **Interval** | Fixed interval (e.g. every 5 min) | "Patrol device status periodically" |
| **Cron** | Cron expression (e.g. `0 0 9 * * 1-5`) | "Generate daily report every weekday at 9 AM" |
| **Event** | Data event (rule match / metric change) | "Analyze immediately when temperature spikes" |
| **Manual** | Manual invocation (invoke / delegation from another agent), never auto-scheduled | "One-off analysis tasks run on demand" |

### CLI-First Architecture

Agents operate everything through `neomind` CLI commands — manage devices, create rules, configure dashboards, invoke extensions. CLI commands are dispatched **in-process** (no subprocess overhead), so response latency is minimal.

Installed extension commands are **automatically exposed** to the LLM:

- Install the YOLO extension → the agent can call object detection
- Install the weather extension → the agent can check weather
- Install the OCR extension → the agent can extract text

No manual tool list configuration needed.

### Memory System

Each mode has its own memory system:

| Mode | Memory Structure | Purpose |
|------|-----------------|---------|
| **AI Chat** | Conversation history + MemorySnapshot (`USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md`) | Remembers user preferences, key facts, and operating procedures across sessions |
| **AI Agent** | Journal (redb) + Knowledge Files (Markdown) | Accumulates experience across executions: success/failure, learned patterns, device identity, mission, patrol routines |

<details>
<summary>Deep Dive: Execution Loop Details</summary>

The agent core is a **Think-Act-Observe loop**, max 30 rounds (configurable):

```
1. Think  — LLM analyzes current state (data + memory + previous result), decides next step
2. Act    — validates via Tool Graph safety gates and calls a tool (e.g. `neomind device list`)
3. Observe — reads the tool result
4. Repeat 1-3 until done or round limit reached
5. Respond — reports results in natural language (or commits structured outputs and metric write-backs), updates memory
```

**Safety mechanisms**:
- Global timeout: 5 minutes (300s) forced termination
- Tool timeouts: Shell defaults to 90s (max 600s), web search 30s (15s per HTTP request), `web_fetch` 15s, extensions 300s
- Concurrency: 10 global parallel executions, 2 per LLM backend
- Context compaction: compresses history by priority when exceeding window size (system prompt never dropped)

</details>

> See [AI Chat](../user-guide/5-ai-chat.md) and [AI Agent](../user-guide/6-ai-agent.md) for details.

---

## Rules & Notifications

The rule engine evaluates conditions **immediately** when data is written to Telemetry or when device/extension connectivity changes — no polling, zero-latency triggers.

### Rule Structure (Pure JSON)

```json
{
  "name": "High Temperature Alert",
  "trigger": { "trigger_type": "data_change" },
  "condition": {
    "condition_type": "comparison",
    "source": "device:demo-sensor:temperature",
    "operator": "greater_than",
    "threshold": 30.0
  },
  "actions": [
    { "type": "notify", "message": "Temperature exceeds 30°C!", "severity": "critical" },
    { "type": "trigger_agent", "agent_id": "analyzer" }
  ]
}
```

| Condition Type | Description | Example |
|---------------|-------------|---------|
| **Comparison** | Single value comparison | temp `>` 30, status `=` "online" |
| **Range** | Range check | humidity between 40-60 |
| **Logical** | Logical combination | (temp `>` 30) AND (humidity `<` 50) |

Beyond regular device metrics, rules can watch **connectivity lifecycle virtual metrics** (edge-triggered, allowing `cooldown: 0`):

- `device:<id>:__online` — device online/offline transitions (`1` = online, `0` = offline)
- `device:<id>:__transport_connected` — underlying transport connection transitions (`1` = connected, `0` = disconnected)
- `extension:<id>:__online` — extension process online/offline transitions (`1` = running, `0` = offline)

### Notification Channel Routing

A rule's `Notify` action creates a message, which the notification system dispatches to configured channels:

| Channel | Configuration |
|---------|--------------|
| **Webhook** | HTTP POST to a URL |
| **Email** | SMTP delivery |
| **Feishu** | Bot Webhook |
| **DingTalk** | Bot Webhook |
| **WeCom** | Bot Webhook |
| **Slack** | Incoming Webhook |
| **Telegram** | Bot API |

:::tip Default: deliver to all
Create a message channel + create a rule with a `Notify` action = automatic delivery. By default, all channels receive the message. To filter (e.g. "only Critical"), configure via Channel Filter.
:::

> See [Automation Rules](../user-guide/7-automation-rules.md) and [Notifications](../user-guide/8-notifications.md) for details.

---

## Data Storage Overview

NeoMind uses an embedded redb database. The data directory defaults to `data/`:

| File / Dir | Purpose |
|------------|---------|
| `telemetry_shards/YYYY-Www.redb` | Weekly ISO-week sharded time-series telemetry (compact binary v1 encoding; all new writes land here) |
| `telemetry.redb` | Legacy time-series database (remains readable until aged out by retention) |
| `sessions.redb` | User sessions |
| `devices.redb` / `dashboards.redb` / `rules.redb` / `agents.redb` | Per-domain primary data |
| `messages.redb` | Notification delivery records |
| `memory/` | Agent memory files (Markdown) |
| `skills/` | Skill definitions (YAML + Markdown) and `.usage.json` (usage hit counters) |
| `backups/` | Automatic and manual configuration backups (`backup-<YYYYMMDD-HHMMSSmmm>/`) |
| `extensions/` | Extension binaries and config |
| `logs/` | Runtime logs |

Data retention is configurable under **Settings → System & Data → Data & Maintenance** (auto-cleanup is enabled by default: device metrics 30 days, system metrics 14 days, images 3 days, sessions forever). Old data is auto-cleaned per policy.

> See [System Requirements — Data Storage](../product-overview/4-system-requirements.md#data-storage) for details.

---

## Edge First

NeoMind's core philosophy is **edge first**:

| Dimension | Cloud Solutions | NeoMind (Edge) |
|-----------|----------------|----------------|
| **Latency** | 100-500ms (network round-trip) | `<10ms` (local inference) |
| **Privacy** | Data leaves the device | Stays on the local network |
| **Offline** | Fails without internet | 100% true offline (built-in `llama.cpp` / RKNN3 models + zero-CDN UI fonts) |
| **Cost** | Ongoing API billing | One-time hardware cost |

:::tip Cloud is optional, not excluded
NeoMind also supports dual-protocol cloud LLMs (OpenAI / Anthropic protocols with presets for DeepSeek / Qwen / GLM / Kimi / MiniMax / Gemini, etc.). The core idea isn't "reject the cloud" — it's "**edge by default, cloud on demand**". Handle what you can locally without network hassle; switch to cloud when you need more power.
:::

---

## Next Steps

| I want to... | Go to |
|--------------|-------|
| Try it hands-on | [5-Minute Quick Start](../quick-start/1-five-minute-guide.md) |
| Look up terms | [Glossary](./1-glossary.md) |
| Configure LLM | [Configure LLM Backend](../user-guide/2-configure-llm.md) |
| Connect devices | [Onboard a Device](../user-guide/3-onboard-device.md) |
| See API docs | [REST API Reference](../developer-guide/4-rest-api.md) |
| Write extensions | [Extension Development](../developer-guide/7-extension-development.md) |
| See real-world examples | [Object Detection Solution](../use-cases/1-object-detection.md) |

---

*Last updated: 2026-12-12*
