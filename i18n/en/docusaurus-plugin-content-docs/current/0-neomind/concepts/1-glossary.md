---
description: "NeoMind core glossary: definitions, relationships, and examples for Device, Device Type, Extension, Capability, Metric, DataSourceId, Agent V2 (execution contracts / controlled actions / metric write-back), AI Chat, Memory, Skill, Transform, Rule, Cooldown, Dashboard 2.0, Widget, LLM Backend, MQTT Broker, Telemetry sharding, WebSocket, and more."
keywords: [NeoMind, glossary, concepts, terminology, Device, Extension, Agent V2, Rule]
tags: [NeoMind, Concepts]
sidebar_label: "Glossary"
---

# Glossary

NeoMind introduces many concepts. This page is the central definition for all core terminology. When you encounter a new term for the first time, check here.

> If you want the overall system architecture and data flow (rather than individual terms), jump straight to [Core Concepts](./2-core-concepts.md).

:::tip How to use this glossary

- **First time browsing**: skim the categories below to build a mental model
- **Hit an unfamiliar word**: search the page (`Ctrl/Cmd + F`) directly
- **Want to see how things connect**: jump to the [Concept Relationship Map](#concept-relationship-map) at the end
  :::

---

## Quick Category Overview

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
      Controlled Actions & Write-back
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

## Device Related

### Device

A physical or virtual device connected to NeoMind that reports telemetry and accepts control commands. Each device has a unique ID, a device type, a set of metrics, and callable commands.

**Example**: A temperature/humidity sensor whose metrics are `temperature` / `humidity` and whose command is `reboot`.

:::info Three key attributes of a device
1. **Unique ID** — used to reference it in the system (`sensor-01`)
2. **Device Type** — determines which metrics / commands it has
3. **Connection method** — one of MQTT / Webhook / BLE
:::

### Device Type

A reusable template that defines the metrics, commands, and connection parameters for a class of devices. Device types are written in JSON in the [NeoMind-DeviceTypes](https://github.com/camthink-ai/NeoMind-DeviceTypes) repository, and selecting one when adding a device generates its default schema automatically.

**Example** — a temperature & humidity sensor type:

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

:::info Why Device Types matter
Device Type is the **contract** between hardware and the platform. It serves three roles:

1. **Standardizes a device class** — all DHT22 sensors share one type definition, regardless of manufacturer. 100 sensors of the same type all conform to the same metric / command schema.
2. **Gives the AI Agent a device standard** — Agents read metric definitions to understand device capabilities and query the right metric directly, without inspecting raw payloads.
3. **Drives downstream configuration** — dashboard widgets, automation rules, and data push configs all reference metrics by name. Those names originate from the Device Type definition.
   :::

### Auto-Discovery

The mechanism that detects unknown devices reporting for the first time and places them in a pending approval queue. When an unregistered device publishes over MQTT (the convention topic) or Webhook, NeoMind emits a rate-limited `DeviceDiscovered` draft under **Devices → Pending Devices** without writing telemetry until an admin approves it.

**Example**: A brand-new sensor publishes `temperature` for the first time; open **Devices → Pending Devices** and its draft card is already there. Approve it and it becomes an official device.

:::tip Relationship to Draft
Auto-discovery is the "process", [Draft](#draft) is the "result" — a discovered unknown device first becomes a draft and waits for admin approval.
:::

> See [Onboard a Device](../user-guide/3-onboard-device.md).

### Draft

A pending record created when an unregistered device is auto-discovered, waiting for admin approval before data is stored. Once approved, it becomes an official device and subsequent reports ingest normally.

:::warning Why not auto-join?
This is a safety and anti-injection mechanism — it prevents unauthorized or spoofed devices from polluting system state and storage by rotating arbitrary IDs. Auto-discovered devices only enter the rate-limited draft queue; they officially come online only after you confirm them.
:::

**Example**: After a sensor's first report, a draft card appears under Web UI → **Devices → Pending Devices**; run `neomind device drafts approve <DRAFT_ID> --name "Living Room Sensor" --type temp_sensor` to make it official.

> See [Onboard a Device](../user-guide/3-onboard-device.md).

### Metric

A time-series measurement or status point reported by a device or extension. Each metric has a name, a data type (Integer / Float / String / Boolean), and an optional unit.

**Examples**:

| Metric name | Data type | Unit | Meaning |
|-------------|-----------|------|---------|
| `temperature` | Float | °C | Temperature |
| `humidity` | Float | % | Humidity |
| `motion` | Boolean | — | Motion detected |
| `image_data` | String | — | Base64-encoded image |

### Command

A control instruction sent to a device or an operation invoked on an extension. Each command defines a name and an expected parameter schema.

**Examples**: `set_temperature(target: Integer)`, `capture()`, `reboot()`.

### DataSourceId

The unified three-part identifier (`{type}:{id}:{field}`) used across dashboards, rules, and data pushes to reference any data point.

| type | Meaning | Example |
|------|---------|---------|
| `device` | Device telemetry | `device:sensor-01:temperature` |
| `extension` | Extension metric | `extension:weather-forecast:temperature` |
| `transform` | Data transform output | `transform:temp-converter:temp_f` |
| `ai` | Fields published by an agent | `ai:analyzer:verdict` |
| `system` | Host & platform system metrics | `system:neomind:process_memory_mb` / `system:host:disk_usage_percent` |

:::tip This is the format you'll see most often
Dashboard widget data sources, rule trigger conditions, data push targets — all reference data via DataSourceId. Just remember the three-part pattern: `{type}:{id}:{field}`.
:::

---

## AI Related

### LLM Backend

A configured large language model connection—local or cloud—that powers NeoMind's chat and agents. You can configure multiple backends at once (built-in local models, Ollama, llama.cpp, or dual-protocol OpenAI/Anthropic clouds with **8 presets**: `OpenAI`, `Anthropic`, `DeepSeek`, `Qwen`, `GLM`, `Kimi`, `MiniMax`, `Gemini`) and switch per scenario.

<div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', margin: '16px 0'}}>
  <span style={{background: '#e1d5e7', border: '1px solid #9673a6', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em', fontWeight: 600}}>Agent</span>
  <span style={{fontSize: '1.2em', color: '#999'}}>→</span>
  <span style={{background: '#d5e8d4', border: '1px solid #82b366', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Built-in <em>(local)</em></span>
  <span style={{background: '#d5e8d4', border: '1px solid #82b366', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Ollama <em>(local)</em></span>
  <span style={{background: '#d5e8d4', border: '1px solid #82b366', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>llama.cpp <em>(local)</em></span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>OpenAI Protocol</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Anthropic Protocol</span>
</div>

:::info Local vs Cloud
- **Local (Built-in / Ollama / llama.cpp)**: zero internet latency, data never leaves the LAN, works offline — limited by local compute and RAM
- **Cloud (Dual OpenAI / Anthropic protocols & 8 presets)**: more powerful models, but needs network, data goes to cloud, usage-based billing
- You can configure several at once and use different backends for different agents or chats
  :::

> See [Configure LLM Backend](../user-guide/2-configure-llm.md).

### Built-in Model

NeoMind's ready-to-run local LLM option that works completely offline with zero API keys. The platform ships the `llama.cpp` runtime (plus the RKNN3 NPU runtime on Rockchip RKNPU3 hosts), offers **6 curated models** for one-click download, spawns inference servers automatically, and can run a dedicated VLM companion alongside the primary model.

| Model | Role | Download Size | Min RAM | Context (Default / Max) | Notes |
|-------|------|--------------|---------|------------------------|-------|
| **`Spark-X2.6-1.7B`** (default) | Primary chat | 1.77 GB | 3 GB | 64K / 1M | Apache-2.0 open license, bilingual zh+en |
| `Spark-X2.6-4B` | Primary chat | 3.54 GB | 6 GB | 128K / 1M | Apache-2.0, 1M context |
| `LFM3-1.7B` | Primary chat | 1.10 GB | 3 GB | 128K / 128K | LiquidAI next-gen, thinking-first + tool calling |
| `Qwen3.5-4B` | Primary chat (built-in vision) | 2.74 GB + 672 MB `mmproj` | 4.8 GB | 128K / 256K | Strong 4B edge agent with F16 projector |
| `MiniCPM-V-4.7-1B` | VLM companion | 672 MB + 901 MB `mmproj` | 2.4 GB | 32K / 32K | Parallel companion for vision tools & image chat |
| `LFM3-VL-2B` | VLM companion | 1.10 GB + 203 MB `mmproj` | 3 GB | 32K / 32K | Thinking-first vision companion with Q8 projector |

**Example**: on a fresh install, click **Download** once under **Settings → AI & Capabilities → LLM Backends** and AI Chat works immediately — zero API keys, data never leaves the machine.

> See [Configure LLM Backend — Built-in Model](../user-guide/2-configure-llm.md#built-in-model-zero-config).

### GGUF

A single-file model format (`.gguf`) for local LLM inference that bundles weights and metadata for drag-and-drop import. NeoMind's built-in model wizard lets you stream-upload `.gguf` files or point to a server path—automatically parsing name, context, and quantization (curated downloads include SHA-256 verification; imported models support up to **1M** context, auto-capped to available RAM), alongside multi-file **RKNN3** NPU packages on Rockchip RKNPU3 hosts.

**Example**: Drag a `model-q4_k_m.gguf` downloaded from Hugging Face into the wizard, and moments later it shows up in the LLM Backend model list — data never leaves the machine.

> See [Configure LLM Backend](../user-guide/2-configure-llm.md).

### Agent

An autonomous AI unit that understands goals, calls tools to act on your devices, and learns across runs. Agents accept natural-language requests or run on schedules and events, orchestrating CLI commands, device controls, and extensions.

:::tip Agent ≠ ChatGPT
An agent does more than chat — it **takes action**. When you ask "notify me when temperature exceeds 30", it actually creates a rule, configures a notification channel, and starts monitoring. This is powered by Tool Use.
:::

> See [AI Chat](../user-guide/5-ai-chat.md) and [AI Agent](../user-guide/6-ai-agent.md).

### Agent V2 Contracts & Safety Guardrails

A set of execution guardrails that governs how autonomous agents read inputs, trigger external actions, and write back results safely. Designed for small local models at the edge, NeoMind v1.5.0 includes four core safeguards:

- **Unified execution contract**: Defines triggers, pacing quotas, authorized inputs, tool permissions, outputs, and notification rules:
  - Supports `Cron`, interval, event, and manual triggers, plus upstream `ai:{agent_id}:{field}` chaining
  - Includes ephemeral **dry-run previews** to validate behavior with zero side effects
- **Declarative metric write-back**: Allows validated structured output fields to write directly back to target device metrics
- **Controlled external actions**: Marks side-effecting actions with explicit prerequisites and idempotency attributes
- **Tool Graph safety gates**: Verifies dependency ordering and confirmation gates before dispatching actions or commands, preventing hallucinated side effects

> See [AI Agent](../user-guide/6-ai-agent.md).

### AI Chat

The interactive chat surface where you query devices, run skills, and issue commands to an agent in real time. Responses stream over WebSocket with support for `@` entity mentions, `/` skill shortcuts, image uploads, and cross-session memory via MemorySnapshot.

**Example**: Type "count the people in this workshop photo" in the chat — the agent calls a vision tool on the spot and streams back the answer.

> See [AI Chat](../user-guide/5-ai-chat.md). To talk to the same agent from Telegram / Feishu, see [IM Bridge](#im-bridge).

### IM Bridge

A two-way messaging bridge that lets you chat with your NeoMind agent directly inside **Telegram** or **Feishu**. Send text, upload images, and receive streaming answers from your phone—not just one-way alerts.

:::info IM Bridge ≠ notification channels
Telegram / Feishu in [Message Channels](#message-channel) are **one-way alert pushes**; IM Bridge is a **two-way conversation**. The two are independent and can be used together.
:::

**Example**: While on a business trip, send "check the warehouse temperature and humidity" to your agent in Telegram — it queries via tools and replies right in the chat.

> See [AI Chat](../user-guide/5-ai-chat.md).

### Memory

Persistent experience that NeoMind accumulates and reuses across chat sessions and scheduled agent runs, split into two mode-specific systems:

| Mode | Memory Structure | Storage | Purpose |
|------|-----------------|---------|---------|
| **AI Chat** | Conversation history + MemorySnapshot | `USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md` | Remembers user preferences, key facts, and operating procedures across sessions |
| **AI Agent** | Journal + Knowledge Files | redb + Markdown files | Accumulates experience across executions: success/failure, learned patterns, device identity, mission |

**Journal** is a summary of each agent execution (what was done, success/failure, lessons learned). **Knowledge Files** are long-term knowledge (device identity, mission, resources, patrol patterns).

### MemorySnapshot / Journal / Knowledge Files

The three underlying storage formats that power conversational and autonomous [Memory](#memory):

| Structure | Mode | What it is |
|-----------|------|------------|
| **MemorySnapshot** | AI Chat | Conversation memory snapshot, persisted to `USER.md` (user preferences), `KNOWLEDGE.md` (key facts), and `PROCEDURES.md` (operating procedures), restored when a new session starts |
| **Journal** | AI Agent | Execution log: one entry appended per execution (trigger, data summary, LLM conclusion, action, success/failure); the next execution reads the recent N entries to learn from history |
| **Knowledge Files** | AI Agent | Long-term knowledge files (Markdown): a `task-understanding` file (role / mission / resources / schedule sections) is auto-initialized after the first successful execution; agents can create more knowledge files via the memory tool — editable in the Agent detail → Memory panel |

**Example**: After an agent sends the same alert to one device twice, the Journal holds the failed records — on the next execution it skips already-sent alerts and adjusts the threshold. That is the "read Journal → change behavior" loop.

> See [AI Agent](../user-guide/6-ai-agent.md).

### Think-Act-Observe

The core reasoning loop where an agent evaluates state, calls a tool, observes the result, and repeats until done. Runs default to a 30-round limit and a 5-minute global timeout.

### Skill

A reusable knowledge file that teaches agents step-by-step procedures and best practices for a specific task (YAML metadata + Markdown body under `data/skills/`). Built-in skills are read-only while user skills can be freely edited; v1.5.0 adds a complete **self-evolving Skill workflow**:

- **`/skill` invocation**: Type `/` in AI Chat to search and trigger saved skills directly
- **LLM-driven skill authoring**: Ask the AI in Chat to turn verified workflow steps into a reusable Skill (distilling successful tool trajectories without dead-end retries)
- **Live static linter**: Checks body depth, discoverability, CLI syntax, and hardcoded private IPs while blocking leaked secrets (`--token`, `--api-key`, `sk-...`)
- **Match Tester**: Test sample prompts to preview trigger matching and ranking scores
- **Import/Export & usage tracking**: Supports `.md` and `.zip` import/export; genuine hits persist `hit_count` in `data/skills/.usage.json`

**Example**: After troubleshooting a camera issue in AI Chat, ask the AI to save the verified steps as a Skill, verify its triggers in the Match Tester, and reuse it later via `/skill` or automatic matching.

> See [AI Agent](../user-guide/6-ai-agent.md).

### Multimodal

An AI model's ability to understand and analyze uploaded images alongside text. Enable a built-in vision model (**`Qwen3.5-4B`**) or VLM companion (**`MiniCPM-V-4.7-1B`** / **`LFM3-VL-2B`**), pull a vision model in Ollama, or connect a cloud vision model to upload images directly in AI Chat.

### VLM (Vision-Language Model)

A multimodal model that understands both images or video and text to produce natural-language descriptions. NeoMind uses VLMs across built-in VLM companions (`MiniCPM-V-4.7-1B` / `LFM3-VL-2B`), the dashboard's **VLM Vision widget**, and the `video-vlm` stream-analysis extension.

**Example**: Point the `video-vlm` extension at an RTSP camera and the VLM emits semantic events like "a worker is entering a hazardous area", which can directly trigger rules and notifications.

> See [Use Dashboard](../user-guide/4-use-dashboard.md) and [Extension Management](../user-guide/9-extensions.md).

### Tool

A concrete capability an agent can invoke during execution—such as managing devices, searching the web, or calling an extension. Agents operate primarily through in-process `neomind` CLI commands alongside built-in `web_search`, `web_fetch`, `shell`, vision tools, and commands exposed by installed extensions.

```
Agent
  └── neomind CLI & built-in tools
        ├── device management
        ├── rule management
        ├── dashboard management
        ├── web_search / web_fetch
        └── extension calls
              ├── YOLO detection
              ├── OCR recognition
              └── weather forecast
```

---

## Data Processing Related

### Transform

An automatic JavaScript pipeline that turns raw incoming telemetry into cleaner, derived metrics. Transforms run right after telemetry lands and support three scopes: **Global** (all devices), **Device Type** (a class of devices), and **Device** (a single device).

**Example**: Raw data `{temperature: 25.6, humidity: 60}` → Transform calculates `dew_point: 16.7°C` (dew point) and `comfort: "humid"` (comfort level).

Derived metrics are written to Telemetry in `transform:{output_prefix}:{field}` format, consumed by dashboards, rules, and agents just like raw data.

> See [Core Concepts — Transform](./2-core-concepts.md#transform) and [Automation Rules](../user-guide/7-automation-rules.md).

---

## Automation Related

### Rule

Event-driven automation logic that triggers actions automatically whenever telemetry or connectivity meets a condition. NeoMind rules are defined in structured **JSON** with a trigger, condition, and actions:

```json
{
  "name": "High Temp Alert",
  "trigger": { "trigger_type": "data_change" },
  "condition": { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
  "actions": [ { "type": "notify", "message": "Too hot" } ],
  "cooldown": 60
}
```

In addition to regular metrics, rules can target connectivity lifecycle **virtual metrics**:

- `device:<id>:__online` — device online/offline transitions (`1` online / `0` offline)
- `device:<id>:__transport_connected` — underlying transport connection state (`1` connected / `0` disconnected)
- `extension:<id>:__online` — extension process online/offline transitions (`1` running / `0` offline)

A rule has three parts: a **trigger** (when to evaluate), a **condition** (when it's met), and **actions** (what to do when met).

> See [Automation Rules](../user-guide/7-automation-rules.md).

### Cooldown

A suppression window (in seconds) after a rule fires that prevents duplicate alerts while a condition remains true. For example, `cooldown: 60` skips repeat triggers for 60 seconds, while edge-triggered virtual metrics like `__online` and `__transport_connected` allow `cooldown: 0`.

### Rule Engine

The built-in engine that evaluates rule conditions the instant telemetry arrives or device status changes. With zero polling delay, it matches conditions and dispatches notifications, commands, or agent triggers immediately.

### Message Channel

A configured delivery target—such as email, Webhook, Slack, Telegram, or Feishu—for rule-triggered alerts. NeoMind supports **7 external channel types**, while every notification is also recorded in the in-app Messages center automatically.

<div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', margin: '16px 0'}}>
  <span style={{background: '#ffe6cc', border: '1px solid #d79b00', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em', fontWeight: 600}}>Rule triggers</span>
  <span style={{fontSize: '1.2em', color: '#999'}}>→</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Webhook</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Email</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Telegram</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>WeCom</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>DingTalk</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Slack</span>
  <span style={{background: '#dae8fc', border: '1px solid #6c8ebf', borderRadius: '20px', padding: '6px 16px', fontSize: '0.9em'}}>Feishu</span>
</div>

> See [Notifications](../user-guide/8-notifications.md).

### Data Push

A mechanism that proactively forwards incoming telemetry to external systems over Webhook or MQTT. You can configure push intervals, payload formats, target endpoints, and opt-in subscriptions to `__online` / `__transport_connected` connectivity events.

:::tip Data Push vs Rule
- **Data Push** — pushes raw data unconditionally ("push temperature to an external system every 10 seconds")
- **Rule** — triggers an action on a condition ("send a notification when temperature exceeds 30")
  :::

**Example**: Push `device:sensor-01:temperature` to your ops platform's HTTP endpoint every 10 seconds, for an external ticketing system to consume.

> See [Data Push](../user-guide/7c-data-push.md).

---

## Extension Related

### Extension

A native plugin running in its own isolated process to add capabilities such as vision AI or industrial protocols. Extensions are written in Rust as native dynamic libraries (`.dylib` / `.so` / `.dll`) and communicate with NeoMind over FFI.

Extensions can:
- Provide metrics (data streams)
- Provide commands (callable operations)
- Load ML models (e.g. YOLO object detection)
- Process streaming data (e.g. video frames)

<div style={{display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', margin: '16px 0'}}>
  <div style={{background: '#d5e8d4', border: '2px solid #82b366', borderRadius: '8px', padding: '12px 20px', fontWeight: 'bold', color: '#1f4d1f'}}>
    ExtensionRunner<br/><span style={{fontSize: '0.8em', fontWeight: 'normal'}}>(isolated extension process)</span>
  </div>
  <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
    <div style={{background: '#f5f5f5', border: '1px dashed #666', borderRadius: '6px', padding: '8px 16px', fontSize: '0.9em'}}>
      YOLO detection <span style={{fontSize: '0.8em', color: '#888'}}>(isolated process · FFI)</span>
    </div>
    <div style={{background: '#f5f5f5', border: '1px dashed #666', borderRadius: '6px', padding: '8px 16px', fontSize: '0.9em'}}>
      OCR recognition <span style={{fontSize: '0.8em', color: '#888'}}>(isolated process · FFI)</span>
    </div>
  </div>
</div>

:::warning Why process isolation matters
Extensions run in separate processes — if the YOLO extension crashes because a model fails to load, **the main service is completely unaffected**. Other extensions are not impacted either. This is a key design for NeoMind's stability.
:::

> See the [Extension SDK](../developer-guide/3-extension-sdk.md).

### Capability

A fine-grained permission that an extension must declare at startup to access specific platform interfaces. NeoMind enforces **20 built-in capabilities** (including the chat streaming family) under the principle of least privilege—undeclared calls are denied outright (full list in the [Extension SDK](../developer-guide/3-extension-sdk.md)):

| Category | Capability | Description |
|----------|-----------|-------------|
| Device Data | `device_metrics_read` / `device_metrics_write` | Read/write device metrics (incl. virtual) |
| Device Control | `device_control` | Send commands to devices |
| Storage | `storage_query` / `telemetry_history` / `metrics_aggregate` | Query telemetry history and aggregation |
| Events | `event_publish` / `event_subscribe` | Publish/subscribe system events |
| Triggers | `extension_call` / `agent_trigger` / `rule_trigger` | Call extensions, trigger agents/rules |
| Device Mgmt | `device_register` / `device_unregister` / `device_template_register` | Dynamic device registration |

Also supports `Custom(String)` for custom capabilities.

:::info Security model
A weather extension only needs the `device_metrics_write` capability. If it tries to control a device, NeoMind denies it outright. This way, even if an extension has a bug and gets exploited, the blast radius is limited to its declared permissions.
:::

### FFI (Foreign Function Interface)

The cross-process communication interface between the main NeoMind service and isolated extension processes. Requests and responses use readable JSON serialization for straightforward debugging, and native process-isolated extensions (WASM was removed in v1.2.0) can call GPU and ML frameworks directly.

### .nep

The standard distribution package for NeoMind extensions, bundling multi-platform binaries, `metadata.json`, and optional models in a zip archive. Installing from **Settings → AI & Capabilities → Extensions** automatically selects the right binary for your OS and CPU architecture.

### neomind_export!

A one-line SDK macro that exposes a Rust extension implementation so NeoMind can load and run it via FFI. Add it at the end of your extension code:

```rust
neomind_extension_sdk::neomind_export!(MyExtension);
```

### Process Isolation

Running each extension in its own OS process so a plugin crash never affects the main server or other extensions. Isolation also keeps capability boundaries clean and easy to enforce.

### Lazy Load

Deferring ML model loading until the first command call so idle extensions consume minimal memory. Once loaded, the model stays resident until the extension process exits.

:::tip Why not load at startup?
A YOLOv8n model is about 12 MB and takes 1–2 seconds to load. If the extension loaded it at startup but the user might not use it for hours, that memory is wasted. Lazy loading = **occupy on demand, stay resident once loaded**.
:::

---

## Infrastructure Related

### EventBus

NeoMind's publish/subscribe backbone that decouples devices, rules, dashboards, and notifications through events. Subscribers never call each other directly; multiple subscribers fire in parallel while events within a single subscriber run sequentially:

| Event source | Event | Subscribers |
|--------------|-------|-------------|
| Device data write (MQTT / Webhook / extension virtual metrics) | `DeviceMetric` | Rule engine, data push, dashboard WS |
| Rule triggered | `RuleTriggered` | Notifications, Agent |
| Agent finished | `AgentExecutionCompleted` | Memory system, notifications |
| Extension output | `ExtensionOutput` | Storage, dashboard |

**Example**: A single MQTT report lights up the dashboard curve, hits the high-temperature rule, and drives data push at the same time — three kinds of subscribers unaware of each other, all fanned out by the event bus.

> See the "EventBus" section in [Product Architecture](../developer-guide/2-architecture.md).

### MQTT Broker

The built-in MQTT message broker (port `1883`) that lets devices connect, publish telemetry, and receive commands directly without external services.

:::info Zero dependencies
No external broker (such as Mosquitto) needs to be installed — NeoMind ships with a full MQTT implementation. It's ready the moment you start; devices connect directly to `localhost:1883`.
:::

### mTLS (mutual TLS)

A transport security mechanism where both the device and the MQTT broker verify each other's X.509 certificates (typically on port `8883`). Checking both CA and client certificates encrypts traffic and blocks spoofed devices during the TLS handshake.

**Example**: Production-line devices are flashed with a client certificate before they can connect to the broker — a spoofed device without one is rejected during the TLS handshake and never even reaches the Pending approval step.

> See [Onboard a Device](../user-guide/3-onboard-device.md).

### Telemetry

NeoMind's embedded time-series store (built on redb) for persisting device, extension, and derived metrics. New writes use compact binary v1 encoding in weekly ISO-week shards (`data/telemetry_shards/YYYY-Www.redb`), while legacy `data/telemetry.redb` remains readable until retention expires.

**Example**: A sensor reports `temperature` every 10 seconds; once the data lands in the current week's `data/telemetry_shards/YYYY-Www.redb` shard, dashboard curves, rule conditions, and agent queries all read the same copy.

> See [Onboard a Device](../user-guide/3-onboard-device.md).

### redb

The pure-Rust embedded key-value storage engine that NeoMind uses to persist data directly to disk in `data/` with zero external databases.

:::info Why not SQLite / PostgreSQL?
redb is a pure Rust implementation that integrates perfectly with NeoMind's Rust stack — **zero external dependencies, zero cross-language overhead, compiled into the same binary**. Combined with weekly sharding and compact binary v1 encoding, it is optimized for time-series writes, range queries, and clean retention pruning.
:::

### Webhook

An HTTP callback interface that lets devices or external services push JSON telemetry with a simple POST request. Unregistered webhook calls emit only rate-limited `DeviceDiscovered` drafts and do not ingest telemetry until approved.

```mermaid
sequenceDiagram
    participant D as Registered Device
    participant N as NeoMind
    D->>N: POST /api/devices/xxx/webhook
    Note over N: Parse JSON → write to Telemetry shard
    N-->>D: success true
    Note over N: Trigger dashboard WS update + rule check
```

**Example**: Once registered, a small microcontroller without an MQTT client can report with a single `POST` of JSON to its device webhook URL.

> See the [REST API Reference](../developer-guide/4-rest-api.md).

### WebSocket

A persistent, full-duplex protocol that powers live dashboard updates (`/api/events/ws`) and word-by-word AI Chat streaming (`/api/chat`) without frontend polling. An SSE endpoint (`/api/events/stream`) is also available for external read-only subscribers.

**Example**: While a dashboard page is open, new telemetry refreshes the curve within milliseconds; AI Chat answers stream word by word over WebSocket.

> See the [REST API Reference](../developer-guide/4-rest-api.md).

---

## Dashboard Related

### Dashboard

A customizable real-time monitoring page (Dashboard 2.0) composed of visual widgets, shareable links, and snapshot exports. You can start from the zero-device **Host & System Monitor** template, export PNGs or **Send-to-AI** for analysis, render headless **Snapshot URLs** (`GET /api/dashboards/:id/snapshot`), and view across desktop or mobile screens.

### Widget

An individual visual block on a dashboard—such as a value card, chart, control toggle, or video feed. Common built-in types include:

| Type | Shows | Typical use case |
|------|-------|------------------|
| **Value Card** | A single value | Current temperature, humidity |
| **Line / Bar / Pie / Area Chart** | Time-series trends and comparisons | 24-hour temperature change |
| **Clock Banner / Toggle / Slider** | Live header strip and controls | Wallboard header, device control |
| **Markdown Display** | Rich text content | Notes, descriptions |
| **Image Display / Image History** | Images and snapshot records | Camera capture review |
| **Video Display** | Video feed | Embedded monitoring view |
| **LED Indicator / Progress Bar / Sparkline** | At-a-glance status and trends | Online status, usage |

The above are some of the common built-in types (**27 in total** — see the [Dashboard guide](../user-guide/4-use-dashboard.md) for the complete list). **VLM Vision** and **Stream Player** widgets are provided by extensions (they appear in the widget list once the corresponding extension is installed); the community component marketplace is supported as well.

> See [Use Dashboard](../user-guide/4-use-dashboard.md).

---

## Concept Relationship Map

How do these concepts work together? The diagram below shows the full data flow from device to visualization (after data is written, raw metrics can first be processed by Transform into derived metrics before downstream consumption):

<div style={{overflowX: 'auto', margin: '16px 0'}}>
  <table style={{borderCollapse: 'separate', borderSpacing: '4px', width: '100%', fontSize: '0.9em'}}>
    <thead>
      <tr>
        <th style={{background: '#f8cecc', color: '#6b1a1a', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #b85450'}}>Data Sources</th>
        <th style={{background: '#ffe6cc', color: '#6b3d00', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #d79b00'}}>Ingestion</th>
        <th style={{background: '#d5e8d4', color: '#1f4d1f', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '2.5px solid #82b366', fontSize: '1.05em'}}>Telemetry Store</th>
        <th style={{background: '#fff2cc', color: '#5c4400', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #d6b656'}}>Processing</th>
        <th style={{background: '#dae8fc', color: '#1a3d6b', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #6c8ebf'}}>Consumers</th>
        <th style={{background: '#dae8fc', color: '#1a3d6b', padding: '10px 12px', textAlign: 'center', borderRadius: '8px', border: '1px solid #6c8ebf'}}>Outputs</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          <strong>Device</strong><br/><span style={{fontSize: '0.85em', color: '#666'}}>Camera · Sensor · Controller</span><br/><hr style={{border: 'none', borderTop: '1px solid #ddd', margin: '8px 0'}}/>
          <strong>Extension</strong><br/><span style={{fontSize: '0.85em', color: '#666'}}>YOLO · OCR · Bridge</span>
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          MQTT <code>:1883</code><br/><br/>Webhook<br/><br/>BLE
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px', fontWeight: 'bold'}}>
          <strong>redb</strong><br/><code style={{fontSize: '0.85em'}}>data/telemetry_shards/YYYY-Www.redb</code><br/><br/><span style={{fontSize: '0.8em', fontWeight: 'normal', color: '#666'}}>Written once<br/>consumed by many</span>
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          <strong>Transform</strong><br/><span style={{fontSize: '0.85em', color: '#666'}}>JavaScript pipeline<br/>raw → derived metrics<br/><code>transform:*</code></span>
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          <strong>Dashboard</strong> / Widget<br/><br/>Rule Engine<br/><br/>Agent V2 (LLM)
        </td>
        <td style={{textAlign: 'center', padding: '10px 8px'}}>
          Real-time UI<br/><span style={{fontSize: '0.85em', color: '#666'}}>(WebSocket push)</span><br/><br/>Notifications<br/><span style={{fontSize: '0.85em', color: '#666'}}>(7 channels)</span><br/><br/>AI Responses<br/><span style={{fontSize: '0.85em', color: '#666'}}>(natural language)</span>
        </td>
      </tr>
    </tbody>
  </table>
</div>

<div style={{display: 'flex', justifyContent: 'center', gap: '4px', alignItems: 'center', fontSize: '1.5em', color: '#999', margin: '4px 0 16px'}}>
  <span>→</span><span>→</span><span>→</span><span>→</span><span>→</span><span>→</span>
</div>

---

*Last updated: 2026-12-12*
