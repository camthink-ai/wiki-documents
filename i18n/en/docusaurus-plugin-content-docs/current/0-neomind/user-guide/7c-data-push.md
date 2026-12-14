---
description: "NeoMind Data Push guide: forward device, system, and AI metrics plus device connectivity events (online/offline/transport) to external Webhooks or MQTT Brokers, with 5 data source groups, search & Admin RBAC, CLI shorthands, and delivery logs."
keywords: [NeoMind, data push, webhook, MQTT, device_online, device_transport_online, ai, real-time push]
tags: [NeoMind, User Guide]
sidebar_label: "Data Push"
sidebar_position: 7.75
---

# Data Push

Data Push automatically forwards NeoMind telemetry and connectivity events **to external systems** — either immediately when new data or state transitions occur, or on a fixed interval — to a Webhook endpoint or MQTT Broker. Typical uses:

- Forward sensor telemetry to an enterprise data platform or data lake
- Sync device online/transport states in real time to external monitors (Grafana, ThingsBoard)
- Push AI Agent `ai:*` inference outputs to downstream business workflows
- Bridge NeoMind to another IoT platform

> Data Push lives under the **Data Push** tab on the **Data Explorer** page, complementing [Rules](./7-automation-rules.md) and [Data Transforms](./7b-data-transforms.md). **RBAC note**: Creating, updating, starting, stopping, testing, and deleting push targets require **Admin** privileges (read-only listing, logs, and stats remain accessible to authenticated users).

## Interface Overview

Open **Data Explorer** (database icon) in the left nav and switch to the **Data Push** tab:

<img src="https://resources.camthink.ai/NeoMind/v150/data-push-list.png" alt="Data push list — search bar, target name, type, status, schedule, and data sources" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The list includes an instant **Search** box at the top, and each row shows:

| Column | Description |
|--------|-------------|
| **Name** | Display name of the push target |
| **Type** | Webhook / MQTT |
| **Status** | Running / Stopped |
| **Schedule** | Event Driven / Interval |
| **Data Sources** | Matched source patterns (e.g. `device:sensor-01:*`) |
| **Updated** | Last modified time |
| **Actions** | Edit, delete, test, view logs |

## Creating a Push Target

Click **Create Target** to open the centered two-column configuration dialog — the left column configures **Target & Connection** and **Trigger & Delivery**, while the sticky right column renders **Data Source Selection** with search, grouped checkboxes, selected source chips, and **Advanced** pattern matching:

<img src="https://resources.camthink.ai/NeoMind/v150/data-push-dialog.png" alt="Push target configuration dialog — left connection & delivery sections paired with sticky right-hand Data Source Selection" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### 1. Basic Info

| Field | Description |
|-------|-------------|
| **Name** | Identifier for the push target |
| **Target Type** | `Webhook` — HTTP POST to a URL; `MQTT` — publish to an MQTT Broker |

### 2. Target Configuration

**Webhook type**:

| Field | Description |
|-------|-------------|
| **URL** | HTTP endpoint receiving data (e.g. `https://api.example.com/ingest`) |
| **Authentication** | `None` / `Bearer Token` / `Basic Auth` |

> The UI defaults to `POST`; the backend supports both `POST` and `PUT` (via API `config.method`). Custom `config.headers`, `method`, and `data_filter.only_changes` configured via API or CLI are automatically preserved when editing targets in the UI.

**MQTT type**:

Pick **Select broker** (from Device Connections) or **Manual input**, then enter **Broker / Port** (default `1883`), optional **Username / Password**, **Topic**, and **QoS** (`0` / `1` / `2`, default `1`).

### 3. Schedule & Event Types

| Schedule type | Description | Use case |
|---------------|-------------|----------|
| **Event Driven** | Push immediately when matching events fire | Real-time sync, online/offline notifications |
| **Interval** | Batch push every N seconds | Reduce request frequency, periodic sync |

**Supported `event_types` for Event Driven targets**:

| Event Type | Meaning |
|------------|---------|
| `device_metric` | Device-reported or AI-written metric update |
| `extension_output` | New metric emitted by an installed extension |
| `device_online` | Device transitioned to Online |
| `device_offline` | Device transitioned to Offline |
| `device_transport_online` | Device MQTT transport connected |
| `device_transport_offline` | Device MQTT transport disconnected |
| `alert_created` | New alert message created |

### 4. Data Source Selection (5 Source Groups)

The source picker tree is organized into **5 groups**: **Device**, **Extension**, **Transform**, **System** (`system:*`), and **AI** (`ai:*`, from Agents with platform data publishing enabled), with search and per-group select-all toggles.

For custom prefix rules, expand **Advanced** and enter comma-separated patterns:

| Setting | Description |
|---------|-------------|
| **Source Patterns** | Prefix-matched against `DataSourceId`: `*` matches all; `device:sensor-01:*` or `device:sensor-01:` matches all metrics for `sensor-01`; `ai:patrol-01:*` matches all published fields from an Agent. Note: mid-pattern `*` (`device:*:temperature`) is not supported — list each device explicitly |
| **Only Changes** | Push only when values change, skipping duplicates (`data_filter.only_changes` in API or `--only-changes` in CLI) |

### 5. Batch Aggregation & Retry Policy

- **Batch Aggregation (`batch_config`, configurable in UI)**:
  - Choose `Immediate` (default `batch_size: 1`) or `Batched` (`batch_size` + `batch_interval_ms`)
  - Supports `Flat` or `Nested` payload format
- **Retry Policy (`retry_config`, configured via REST API / CLI)**:
  - Defaults to `Max Retries: 3`, initial backoff `5s`, and max backoff `300s` (exponential backoff, up to 4 total attempts)
  - Honors `Retry-After` on HTTP `429` / `503` or waits `60s` when omitted
  - **Delivery semantics**: Unflushed batch buffers and retry queues live in memory, so service restarts do not replay in-flight buffers (at-most-once semantics across restarts)

Click **Save** when done.

## Complete Lifecycle Example: Webhook from Creation to Verification

**Step 1 · Create the push target**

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

**Step 2 · Start and send a test payload**

```bash
curl -X POST http://localhost:9375/api/data-push/<id>/start -H "Authorization: Bearer <ADMIN_JWT>"
curl -X POST http://localhost:9375/api/data-push/<id>/test  -H "Authorization: Bearer <ADMIN_JWT>"
```

**Step 3 · Confirm default payload**

The default payload always has three fields: `source_id`, `value`, and `timestamp` (Unix seconds). For custom shapes, set a Handlebars `template` (`{{json value}}` and `{{timestamp_format …}}` helpers supported).

**Step 4 · Check delivery logs and stats**

```bash
curl http://localhost:9375/api/data-push/<id>/logs -H "Authorization: Bearer <JWT>"
curl http://localhost:9375/api/data-push/stats     -H "Authorization: Bearer <JWT>"
```

## Push Target Actions & Delivery Logs

Each target supports **Start / Stop**, **Test**, **Logs**, **Edit**, and **Delete**. Delivery logs (`GET /api/data-push/<id>/logs`) record `id`, `target_id`, `status` (`pending` / `success` / `failed` / `retrying`), `data_source_id`, `payload_sent`, `response`, `attempts`, `created_at` / `completed_at`, and `error`.

## MQTT Target Differences

| Dimension | Webhook | MQTT |
|-----------|---------|------|
| **Target config** | `url` + `headers` | `broker` + `port` (default `1883`) + `topic` + optional `username` / `password` |
| **Extra parameters** | — | `qos` (default 1), `client_id` (default `neomind-push`) |
| **Delivery** | One HTTP POST per push | Publishes one message to the topic with the same payload/template support |
| **Connection model** | Stateless | Persistent connection to Broker; reconnects per retry policy |
| **Testing** | Test issues a real POST | Test actually publishes to the topic |

:::note Embedded broker loopback
Pointing an MQTT push target at a different topic on NeoMind's embedded broker creates a clean data loopback for external MQTT subscribers.
:::

## CLI Management (With `--url` & `"event"` Shorthands)

```bash
# List all push targets
neomind push list

# Shorthand Webhook create (--url auto-selects webhook; --schedule accepts "event")
neomind push create \
  --name "Temp & Online Push" \
  --url https://api.example.com/ingest \
  --schedule event \
  --event-types device_metric,device_online,device_offline \
  --sources "device:sensor-01:*"

# Full config MQTT create
neomind push create --name "EMQX Mirror" --type mqtt \
  --config '{"broker":"emqx.local","port":1883,"topic":"neomind/data"}' \
  --schedule interval

# Enable / disable (preferred over legacy start / stop aliases)
neomind push enable <target_id>
neomind push disable <target_id>

# Test, view logs / stats, delete
neomind push test <target_id>
neomind push logs <target_id> --limit 20
neomind push stats
neomind push delete <target_id>
```

## REST API

```bash
# Create push target (event_driven requires event_types; interval uses {"type": "interval", "interval_secs": 60})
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

# List push targets (supports ?enabled=true|false filtering)
curl "http://localhost:9375/api/data-push?enabled=true" -H "Authorization: Bearer <JWT>"

# Start / test / logs / stats
curl -X POST http://localhost:9375/api/data-push/<id>/start -H "Authorization: Bearer <ADMIN_JWT>"
curl -X POST http://localhost:9375/api/data-push/<id>/test  -H "Authorization: Bearer <ADMIN_JWT>"
curl http://localhost:9375/api/data-push/<id>/logs          -H "Authorization: Bearer <JWT>"
curl http://localhost:9375/api/data-push/stats              -H "Authorization: Bearer <JWT>"
```

## Typical Scenarios

### Scenario 1: Real-time Temperature Push to Enterprise API

- **Type**: Webhook
- **Schedule**: Event Driven (`event_types: ["device_metric"]`)
- **Source**: `device:sensor-01:temperature` (list per device; mid-pattern `*` is unsupported)
- **Only Changes**: enabled

### Scenario 2: Sync Device Online & Transport State to MQTT Broker

- **Type**: MQTT
- **Option A (Event-driven real-time sync, recommended)**: `--schedule event --event-types device_online,device_offline,device_transport_online,device_transport_offline` scoped to `device:<id>:*`
- **Option B (Interval batch sync)**: `--schedule interval` (every 60s) with `device:<id>:__online` (listed per device) and `Only Changes` enabled

### Scenario 3: Push AI Inference & Agent Outputs to Business Systems

- **Type**: Webhook
- **Schedule**: Event Driven (`event_types: ["extension_output", "device_metric"]`)
- **Source**: `extension:yolo-video:detections` or `ai:patrol-01:*`

## Integration with Other Modules

| Module | Description |
|--------|-------------|
| [Devices](./3-onboard-device.md) | Push device telemetry and `device_online` / `device_offline` / `device_transport_*` events |
| [Data Transforms](./7b-data-transforms.md) | Push derived metrics generated by Transforms |
| [AI Agent](./6-ai-agent.md) | Push `ai:<agent_id>:<field>` outputs published by Agents |
| [Extensions](./9-extensions.md) | Push metrics emitted by extensions |
| [Rules](./7-automation-rules.md) | Rules evaluate data internally; Push sends data externally |

## Best Practices

- **Use connectivity events or `__online`**: Prefer event-driven `device_online` / `device_offline` / `device_transport_*` for instant state sync
- **Enable Only Changes**: Cuts duplicate pushes for slowly changing state metrics
- **Batch & retry wisely**: Pair Interval + batching for high-rate metrics; keep 3-attempt exponential backoff for transient outages
- **Test before enabling**: Always run Test and inspect delivery logs after creation

## Next Steps

- [Notifications & Messages](./8-notifications.md) — Data Push handles data streams; the message system handles alert streams
- [Automation Rules](./7-automation-rules.md) — Evaluate data in-platform and trigger actions
- [Troubleshooting](./10-troubleshooting.md) — General debugging steps when pushes fail

---

*Last updated: 2026-12-14*
