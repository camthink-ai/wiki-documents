---
description: "NeoMind is an edge-deployed AI platform for IoT that runs LLM-powered agents directly on your hardware, connects to devices via MQTT/BLE/Webhook, automates responses through a rule engine, and visualizes everything on real-time dashboards."
keywords: [NeoMind, edge AI, IoT platform, AI agent, device management, automation]
tags: [NeoMind, Product Overview]
sidebar_label: "What is NeoMind?"
---

# What is NeoMind?

NeoMind is an **edge-deployed AI platform** that brings intelligence to IoT. It runs LLM-powered agents directly on your hardware, connects to devices via MQTT / BLE / Webhook, automates responses through a rule engine, and visualizes everything on real-time dashboards — all without relying on cloud services (even UI fonts are bundled locally with zero external CDN dependencies).

**Key idea**: Talk to your devices in natural language. The AI understands your intent, queries device states, creates automation rules, and takes action autonomously.

## Product at a Glance

Three core surfaces of NeoMind — manage your devices, visualize your data, and drive everything through natural language.

<div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>

<img src="https://resources.camthink.ai/NeoMind/v150/devices-list.png" alt="Device management — unified MQTT/BLE/Webhook devices" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-overview.png" alt="Real-time Dashboard 2.0 — 27 built-in widgets, Host & System Monitor template, WebSocket live updates" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

<img src="https://resources.camthink.ai/NeoMind/v150/chat-conversation.png" alt="AI Chat — query devices, create automations, and invoke skills in natural language" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

</div>

---

## Product Architecture

NeoMind uses a **single-process, multi-layer** architecture — all core capabilities are packaged in one process, with no external database or message broker required. Built-in models are downloaded on demand with their inference servers spawned automatically by the platform (`llama.cpp` and Rockchip RKNN3 NPU runtimes), and extensions run in mutually isolated processes.

```mermaid
flowchart TB
    CLIENT["Web (0-CDN Offline) · Desktop · CLI · Mobile-adaptive"]
    IM["IM Bridges<br/>Telegram · Feishu"]
    CHAT["AI Chat<br/>conversational · /skill · @mentions"]
    AGENT["AI Agent V2<br/>Scheduled · Event · Structured"]
    LLM["LLM Backends<br/>Built-in (llama.cpp / RKNN3) · Ollama · Cloud"]
    MEM["Memory & Self-Evolving Skills"]
    DASH["Dashboard 2.0 · 27 Built-in Widgets"]

    API["REST API :9375"]
    MQTT["MQTT Broker :1883"]
    STORE[("Telemetry & Device Storage<br/>redb (weekly shards)")]
    AUTO["Rule Engine · Transforms<br/>Data Push · Notifications"]

    EXT["Extensions — Process Isolated<br/>Vision AI · OCR · Voice · Industrial Protocols"]
    DEV["IoT Devices<br/>Cameras · Sensors · Controllers"]

    CLIENT --> CHAT
    CLIENT --> AGENT
    CLIENT --> DASH
    IM <--> CHAT
    CHAT --> LLM
    AGENT --> LLM
    AGENT --> MEM
    CHAT -->|tool calls| API
    AGENT -->|metric write-back / structured output| STORE

    DEV -->|MQTT| MQTT
    DEV -.->|Webhook / BLE| API

    MQTT --> STORE
    API --> STORE
    API --> AUTO
    API --> DASH
    STORE --> DASH

    API -.->|isolated process · FFI| EXT

    classDef clientNode fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b
    classDef aiNode fill:#e1d5e7,stroke:#9673a6,color:#3d1a4b
    classDef coreNode fill:#d5e8d4,stroke:#82b366,stroke-width:2.5px,color:#1f4d1f
    classDef autoNode fill:#fff2cc,stroke:#d6b656,color:#7d6400
    classDef extNode fill:#f5f5f5,stroke:#666,stroke-dasharray:6 3,color:#333
    classDef devNode fill:#f8cecc,stroke:#b85450,color:#6b1a1a

    class CLIENT clientNode
    class IM,CHAT,AGENT,LLM,MEM aiNode
    class API,MQTT,STORE coreNode
    class AUTO,DASH autoNode
    class EXT extNode
    class DEV devNode
```

:::tip Four Design Philosophies

1. **Single-Process, Self-Contained** — The API server, MQTT broker, weekly-sharded storage, rule engine, and data push share one main process. Built-in inference (`llama.cpp` or Rockchip RKNN3) spawns on demand as a child process—no Docker Compose or external services needed.

2. **Edge-First, Cloud-Optional** — Built-in local models download with one click alongside locally bundled frontend assets (zero CDN), enabling 100% offline LAN operation. Switch to dual-protocol cloud models anytime you need extra power.

3. **Small-Model Execution Guardrails** — Explicit data inputs, upstream `ai:` chaining, metric write-back, dry-run previews, tool-graph safety gates, and circuit breakers keep unattended edge agents reliable.

4. **Crash-Isolated, Capability-Authorized Extensions** — Extensions load as native libraries in isolated processes and receive only declared permissions. If one extension crashes, the main server and all other extensions keep running.
   :::

> Want to go deeper into each layer's design? Read [Core Concepts](../concepts/2-core-concepts.md) — full breakdown of the data lifecycle, extension model, and agent execution loop.

---

## Why NeoMind?

| Feature | Description |
|---------|-------------|
| **Fully self-contained** | Embedded MQTT broker, weekly-sharded `redb` storage, locally bundled frontend fonts — no external database, broker, or CDN required |
| **Type-safe end-to-end** | Rust backend with compile-time guarantees; agent CLI commands dispatch in-process with structured data, no fragile string parsing |
| **Crash-proof extensions** | Native extensions run in isolated processes with capability-based permissions; a misbehaving extension never takes down the server |
| **Cloud-optional** | The default local LLM is the built-in model (one-click download, ready out of the box; Ollama / llama.cpp also supported) for 100% offline operation, or connect dual-protocol cloud models when you need more power |

## Core Capabilities

### AI Intelligence
- **Built-in local AI, zero setup** — Download from **6 curated local models** with one click (full catalog in [Configure LLM Backend](../user-guide/2-configure-llm.md)):
  - Primary chat: `Spark-X2.6-1.7B` (default, ~1.77 GB, Apache-2.0), `Spark-X2.6-4B`, `LFM3-1.7B`, and vision-capable `Qwen3.5-4B`
  - Vision companions & runtimes: `MiniCPM-V-4.7-1B`, `LFM3-VL-2B`; runs on `llama.cpp`, Rockchip RKNN3 NPU, or custom GGUF imports
- **Dual-protocol Cloud AI** — Native OpenAI and Anthropic support with **8 presets** (OpenAI, Anthropic, DeepSeek, Qwen, GLM, Kimi, MiniMax, Gemini) and compatible endpoints
- **Natural Language Chat & Web Search** — Query and control devices with `@` mentions, `/` skill shortcuts, and web search (`Auto`, Bocha, Tavily, Brave, SearXNG)
- **AI Agent V2** — Runs on scheduled, event, structured, or manual triggers with small-model guardrails:
  - Declarative metric write-back and upstream `ai:` chaining for multi-stage workflows
  - Pre-run dry-run previews and Tool Graph safety gates before external actions
- **Memory System** — Cross-session memory (`USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md` plus Agent Journals and Knowledge Files), extracted automatically after conversations
- **Self-Evolving Skill Workflow** — YAML + Markdown skill files for repeatable operations:
  - Supports `/skill` invocation, AI-authored skills from chat workflows, and a built-in Match Tester
  - Includes a live static linter that blocks leaked secrets, `.md`/`.zip` import-export, and persisted usage hit counts
- **Multimodal** — Upload images for visual analysis via built-in `Qwen3.5-4B`, VLM companions (`MiniCPM-V-4.7-1B` / `LFM3-VL-2B`), Ollama, or cloud vision models

### Device Management
- **MQTT Protocol** — Primary device integration with embedded broker, mTLS, and CA certificate support
- **BLE Provisioning** — Zero-touch device setup via Bluetooth (Tauri native + Web Bluetooth)
- **HTTP / Webhook** — Flexible REST-based device adapter (unregistered webhooks emit throttled discovery drafts only until approved)
- **Auto-Discovery** — Automatic device detection, type registration, and AI-assisted onboarding
- **Command Queue** — Send control commands to devices with parameter validation and tracking
- **Custom Device Types** — Define device metrics and commands via JSON type definitions

### Automation
- **JSON Rule Engine** — Structured rule definitions supporting `__online` / `__transport_connected` virtual connectivity metrics:

```json
{"condition": {"condition_type": "comparison", "source": "device:sensor:temperature", "operator": "greater_than", "threshold": 30}}
```
- **Data Transforms** — JavaScript-based data transformation for creating derived virtual metrics
- **AI Agent Execution** — Rules can directly trigger agents, and structured agent outputs land as `ai:{agent_id}:{field}` metrics for dashboards and rules
- **Event Bus** — Pub/sub architecture for decoupled component communication

### Dashboard 2.0 & Visualization
- **Drag-and-Drop Builder & Templates** — Visual editor with a blank canvas and the **Host & System Monitor** template for zero-device host and NeoMind observability
- **27 Built-in Widgets** — Value cards, line/bar/pie/area charts, clock banner, LED indicators, progress bars, Markdown, and image/video display:
  - VLM Vision and Stream Player come from extensions, alongside a community component marketplace
- **Real-time Updates & Snapshot Sharing** — Live WebSocket push with flexible sharing and analysis:
  - Expiring public share links, one-click PNG export, and **Send-to-AI** chat analysis
  - Headless browser Snapshot URLs (`GET /api/dashboards/:id/snapshot`)

### Voice & Multimodal
- **Real-time voice assistant** — mic → VAD → ASR → LLM → TTS, fully local end-to-end
- **ASR / TTS** — SenseVoice 5-language ASR; three interchangeable TTS engines incl. voice cloning
- **Vision AI extensions** — object detection, OCR, face recognition, visual grounding, video VLM

### Industry & Protocol Integrations
- **Industrial protocols** — Modbus / OPC-UA / BACnet bridges for PLCs, meters, and BACnet controllers
- **LoRaWAN** — ChirpStack / TTN sensor auto-discovery with downlink control
- **Home Assistant** — two-way sync with 3000+ smart-home entities

### Notification & Data Push
- **7 Notification Channels** — Webhook, Email, Telegram, WeCom, DingTalk, Slack, Feishu, plus the in-app notification center
- **IM Bridges** — Chat with AI agents directly in Telegram / Feishu (independent from the notification channels)
- **Data Push** — Forward telemetry data to external systems via Webhook or MQTT
- **Delivery Tracking** (Data Push) — Exponential backoff retry, delivery history, and log management
- **Message Deduplication** — Prevent notification storms from high-frequency triggers

### Platform
- **Clean Navigation & Settings IA** — Desktop sidebar streamlined to **7 primary items** (AI Chat, Agents, Devices, Dashboards, Automation, Data, Messages):
  - Extensions live inside Settings, organized into **4 groups / 11 items** (General, AI & Capabilities, Devices & Channels, System & Data)
- **True Offline Frontend & Weekly Sharded Storage** — Static assets and fonts bundle locally (zero CDN); telemetry writes to `data/telemetry_shards/YYYY-Www.redb`
- **RBAC** — Role-based access control (`Admin` / `User` / `Viewer`)
- **Extension System** — Native process-isolated extensions (WASM removed in v1.2.0) with capability-based permissions
- **Multi-Instance & Cross-Platform Desktop** — Manage multiple NeoMind backends from one UI via native macOS, Windows, and Linux Tauri apps or the responsive Web UI
- **i18n & Themes** — English and Chinese, system-aware dark/light themes, API key auth, and full CLI tooling

## Ecosystem

NeoMind is a modular ecosystem with specialized repositories for each concern:

| Repository | Purpose |
|------------|---------|
| **[NeoMind](https://github.com/camthink-ai/NeoMind)** | Core platform — backend, frontend, desktop app |
| **[NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions)** | Official extension marketplace — weather, YOLO detection, OCR, face recognition, streaming |
| **[NeoMind-DeviceTypes](https://github.com/camthink-ai/NeoMind-DeviceTypes)** | Device type definitions — standardized metrics and commands for IoT hardware |
| **[NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components)** | Dashboard widget marketplace — community-contributed React components |

## Who It's For

- **IoT integrators / solution engineers** — Need to rapidly build edge intelligent solutions connecting cameras, sensors, and controllers with automation
- **Industrial / campus / retail operators** — Want to manage devices, configure alerts, and visualize data in natural language
- **Secondary developers** — Extend the platform via the Extension SDK, custom device types, or dashboard components
- **AI application engineers** — Run multimodal LLM agents at the edge, connected to real physical devices

## Next Steps

- [5-Minute Quick Start](../quick-start/1-five-minute-guide.md) — Experience the core loop in record time
- [Core Concepts](../concepts/2-core-concepts.md) — Understand the system overview and data flow
- [Glossary](../concepts/1-glossary.md) — Central definitions for all core terminology
- [Install & Setup](../user-guide/1-install-setup.md) — Get NeoMind running on desktop or server
- [Configure LLM Backend](../user-guide/2-configure-llm.md) — Set up built-in models, Ollama, or cloud models
- [Onboard a Device](../user-guide/3-onboard-device.md) — Use the onboarding wizard
- [AI Agent](../user-guide/6-ai-agent.md) — Create autonomous agents
- [Automation Rules](../user-guide/7-automation-rules.md) — JSON rule engine
- [Extensions](../user-guide/9-extensions.md) — Install vision AI / OCR extensions in Settings
- [Developer Guide Overview](../developer-guide/1-overview.md) — Start from one of four dimensions: device types / extensions / dashboard components / main project
- [Use Cases](../use-cases/1-object-detection.md) — End-to-end scenario examples

---

*Applies to: v1.5.0 (Dec 2026)*

*Last updated: 2026-12-12*
