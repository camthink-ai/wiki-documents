---
description: "NeoMind automation rules guide: rule structure, five data source groups (device/extension/transform/system/ai and __online connectivity virtual metrics), conditions & typed parameter forms, trigger diagnostics panel, CLI shorthands & partial updates, REST API, and import/export."
keywords: [NeoMind, rule engine, automation, JSON, __online, trigger diagnostics, system, ai, condition, action, schedule, alert]
tags: [NeoMind, User Guide]
sidebar_label: "Automation Rules"
---

# Automation Rules

The rule engine lets NeoMind respond automatically **without human intervention**: device, system, or AI data crosses a threshold or changes online state → auto-notify, send commands, or trigger an AI Agent. Rules are defined in JSON and created via Web UI, CLI, REST API, or AI Chat.

> The Automation page has two tabs: **Rules** and **Transforms**. This doc covers Rules; for data transforms see [Data Transforms](./7b-data-transforms.md).

## Prerequisites

- At least one [device](./3-onboard-device.md) onboarded (or extension / `system:` / `ai:` data sources available)
- [Notification channels](./8-notifications.md) configured (if using `notify` actions)

## Interface Overview

Click **Automation** (branch icon) in the left nav to open the automation page. The default tab is **Rules**:

<img src="https://resources.camthink.ai/NeoMind/v150/automation-rules.png" alt="Automation rules page — status filter, search bar, More menu (Import/Export), status dots, condition/action badges, and hover quick actions" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The page lists rules in a clean Linear-style card container with a **Status filter dropdown (`All Status` / `Enabled` / `Disabled`)**, an instant **Search rules...** bar, and a **More** menu (**Import / Export**) at the top:

| Element | Description |
|---------|-------------|
| **Name & Status Dot** | Green/muted status indicator, rule name, and optional description summary |
| **Condition & Actions** | Inline condition preview (e.g. `temperature > 30`, `__online = 0`) and action badges (Notify / Execute / Trigger Agent) |
| **Last Triggered / Created** | Latest trigger timestamp & execution count (or creation time when never triggered) |
| **Hover Quick Actions** | Inline **Execute** and **History** icon buttons revealed on row hover |
| **Status Toggle** | Enable / disable switch |
| **Actions Menu** | View details & explain diagnostics, edit, execute now, export, execution history, delete |

## Rule Structure & Data Sources

A rule has four parts — **name**, **trigger**, **condition**, and **actions** (plus optional `for_duration` and `cooldown`):

```json
{
  "name": "High Temperature Alert",
  "trigger": { "trigger_type": "data_change" },
  "condition": {
    "condition_type": "comparison",
    "source": "device:sensor-01:temperature",
    "operator": "greater_than",
    "threshold": 30
  },
  "actions": [
    { "type": "notify", "message": "Temperature too high: {value}°C", "severity": "critical" }
  ]
}
```

### Supported Data Sources & Connectivity Virtual Metrics

`source` uses the unified DataSourceId format `{type}:{id}:{field}`:

| Source Prefix | Example | Meaning |
|---------------|---------|---------|
| **`device`** | `device:sensor-01:temperature` | Device-reported telemetry or AI-written metric |
| **`device` connectivity virtual metrics** | `device:cam-01:__online`, `device:cam-01:__transport_connected`, `device:cam-01:__last_seen_age_secs` | Device online state (`1` online / `0` offline), MQTT transport link state (`1`/`0`), and seconds since last telemetry |
| **`extension`** | `extension:weather_cn:temperature`, `extension:yolo:__online` | Extension output metric or extension process online state (`1`/`0`) |
| **`transform`** | `transform:tf-01:converted.temp_f` | Transform-derived metric |
| **`system`** | `system:host:cpu_usage`, `system:neomind:devices_offline` | Host (`system:host:*`) and NeoMind runtime (`system:neomind:*`) metrics |
| **`ai`** | `ai:patrol-01:anomaly_count` | Output field published by an AI Agent with platform data publishing enabled |

:::tip Use `cooldown: 0` for online/offline transition rules
When watching `device:<id>:__online`, `__transport_connected`, or `extension:<id>:__online` for immediate alerts, set `"cooldown": 0` if rapid offline → online transitions should both trigger without waiting for the default cooldown window.
:::

## Creating Rules

### Option 1: Web UI

#### Step 1: Open the Rule Builder

In the Rules tab, click **Create** to open the full-screen rule builder:

<img src="https://resources.camthink.ai/NeoMind/v150/rule-builder.png" alt="Rule builder — split-pane visual form synced live with JSON preview" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The builder uses a **split-pane layout** with a **Form (visual) / JSON (code)** toggle in the top right — form changes sync live to the JSON preview:

- **Four-step flow**: Basic Info → Trigger Condition → Actions → Review
- **Condition cards**: Simple (single-metric threshold), Range (`[min, max]`), and logical `AND / OR / NOT` groups (nested sub-conditions)

#### Step 2: Configure the Trigger

| Trigger Type | Description | Use Case |
|--------------|-------------|----------|
| **Data Change** | Auto-evaluates when referenced metrics have new data | Real-time alerts, threshold monitoring, online/offline transitions |
| **Schedule** | Triggers on a cron expression | Scheduled reports, periodic checks |
| **Manual** | Only triggered manually (API / CLI / UI button) | Debugging, on-demand execution |

> **Cron uses 5-field format**: `min hour day month weekday`. `"*/5 * * * *"` = every 5 minutes. (The API also accepts a 6-field form with seconds and normalizes it automatically; the rule builder UI validates 5 fields.)

The `data_change` trigger automatically extracts referenced data sources from `condition` — no need to specify `sources` manually.

#### Step 3: Configure the Condition

Three condition types are supported:

**Comparison condition** — compares a value to a threshold:

| Operator | Meaning | Threshold Field |
|----------|---------|-----------------|
| `greater_than` | Greater than | `threshold` (number) |
| `less_than` | Less than | `threshold` (number) |
| `greater_equal` | Greater than or equal | `threshold` (number) |
| `less_equal` | Less than or equal | `threshold` (number) |
| `equal` | Equal | `threshold` (number/boolean) |
| `not_equal` | Not equal | `threshold` |
| `contains` | Contains (string) | `threshold_value` (string) |
| `starts_with` | Prefix match | `threshold_value` |
| `ends_with` | Suffix match | `threshold_value` |
| `regex` | Regex match | `threshold_value` |

**Range condition** — fires when value is within `[min, max]`:

```json
{ "condition_type": "range", "source": "device:sensor-01:temperature", "min": 20, "max": 25 }
```

**Logical condition** — AND / OR / NOT nesting multiple sub-conditions:

```json
{
  "condition_type": "logical",
  "operator": "and",
  "conditions": [
    { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
    { "condition_type": "comparison", "source": "device:sensor-01:humidity", "operator": "less_than", "threshold": 20 }
  ]
}
```

#### Step 4: Configure Actions (With Typed Parameter Form)

Actions execute in order when the condition is met:

| Action | `type` value | Description |
|--------|--------------|-------------|
| **Send notification** | `notify` | Message template supports `{value}`, `{source_id}` interpolation; severity `info` / `warning` / `critical` / `emergency` |
| **Execute command** | `execute` | Send a control command to a device or extension — the UI renders a **typed parameter form** from the device type's command schema with bounds validation |
| **Trigger Agent** | `trigger_agent` | Call an AI Agent with optional `input` text and `data` context |
| **Run operator** | `run_operator` | Invoke an [AI Agent](./6-ai-agent.md) so it gathers its bound data sources and produces structured output fields |

#### Step 5: Duration and Cooldown

| Field | Description |
|-------|-------------|
| **For Duration** | Condition must stay continuously true for this long before firing, filtering out jitter (in ms in JSON, e.g. 5 min = `300000`; UI supports seconds / minutes / hours) |
| **Cooldown** | Minimum interval between triggers in ms (default `60000` = 60s; set `0` for instant state-transition alerts) |

Click **Save** to save the rule.

### Option 2: CLI (With Operator Shorthands & Partial Updates)

The CLI provides a JSON-free fast path and common operator aliases (`gt` / `>` → `greater_than`, `gte` → `greater_equal`, `lt`, `lte`, `eq`, `ne`):

```bash
# Fast-path single-metric rule (supports gt / gte aliases and negative thresholds)
neomind rule create \
  --name "High Temp Alert" \
  --trigger-device sensor-01 \
  --metric temperature \
  --operator gt \
  --threshold 30 \
  --notify "Temperature too high: {value}°C" \
  --severity critical

# Non-device data sources (system / ai / extension / transform) use --source
neomind rule create \
  --name "Host CPU High" \
  --source system:host:cpu_usage \
  --operator gte \
  --threshold 90 \
  --notify "CPU usage reached {value}%"

# Partial update: patch only threshold or notify without rewriting the whole rule
neomind rule update <rule_id> --threshold 35
neomind rule update <rule_id> --notify "Room hot: {value}°C" --severity emergency

# List / enable / disable / explain
neomind rule list
neomind rule enable <rule_id>
neomind rule disable <rule_id>
neomind rule explain <rule_id>

# Dry-run evaluate & delete
neomind rule test <rule_id> --input '{"temperature": 35}'
neomind rule delete <rule_id>
```

### Option 3: REST API

```bash
# Create rule (JSON body)
curl -X POST http://localhost:9375/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "High Temp",
    "trigger": { "trigger_type": "data_change" },
    "condition": { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
    "actions": [ { "type": "notify", "message": "Too hot" } ]
  }'

# View execution history and read-only live explanation
curl http://localhost:9375/api/rules/<rule_id>/history
curl http://localhost:9375/api/rules/<rule_id>/explain
```

### Option 4: AI Chat

Just tell [AI Chat](./5-ai-chat.md):

> "Email me when the temperature goes above 30 degrees"

The LLM auto-generates and creates the rule.

## Why Didn't My Rule Trigger? (Trigger Diagnostics)

Click any rule row in the Rules tab to open its detail dialog and inspect the read-only **Why Not Triggered** diagnostics panel (backed by **`GET /api/rules/:id/explain`**):

<img src="https://resources.camthink.ai/NeoMind/v150/rule-explain.png" alt="Rule detail dialog showing Why Not Triggered diagnostics — blocking reason, condition leaf values, and age" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Without firing any side effects, the panel evaluates the current live state and shows:

1. **Primary Blocking Reason**:
   - `disabled` (rule is turned off)
   - `cooldown` (still inside cooldown window, with remaining seconds)
   - `condition_false` (condition currently evaluates to false)
   - `condition_unknown` (no data received yet or missing value — explicitly shown as `unknown`)
   - `for_duration` (condition is true, waiting for duration progress to complete)
   - `ready` (all conditions and timing gates are satisfied)
2. **Condition Leaf Breakdown**: Displays each leaf's `source`, current `value`, `value_age_secs`, and evaluation outcome (`true` / `false` / `unknown`).
3. **CLI equivalent**: `neomind rule explain <rule_id>`.

## Import / Export

The **Import / Export** button in the Rules tab supports bulk management:
- **Export**: Export all rules to JSON (`neomind-rules-YYYY-MM-DD.json`)
- **Import**: Upload JSON to bulk-import rules; invalid entries are counted as "skipped" and reported

## Rule Validation

When creating a rule, NeoMind performs **context-aware validation**:
- Referenced devices and data sources exist and metric names are valid
- Command parameters match the device type schema
- Extension and Agent IDs are checked to be non-empty

## Complete Examples

### 1. Temperature & Humidity Combined Alert

```json
{
  "name": "Temp-Humidity Combo",
  "trigger": { "trigger_type": "data_change" },
  "condition": {
    "condition_type": "logical",
    "operator": "and",
    "conditions": [
      { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
      { "condition_type": "comparison", "source": "device:sensor-01:humidity", "operator": "less_than", "threshold": 20 }
    ]
  },
  "actions": [
    { "type": "notify", "message": "High temp low humidity: {value}°C", "severity": "critical" },
    { "type": "execute", "target": "humidifier-01", "target_type": "device", "command": "power_on", "params": { "level": 3 } }
  ]
}
```

### 2. Scheduled Energy Report

```json
{
  "name": "Daily Energy Report",
  "trigger": { "trigger_type": "schedule", "cron": "0 8 * * *" },
  "actions": [
    { "type": "trigger_agent", "agent_id": "energy-reporter", "input": "Summarize yesterday energy data and send report" }
  ]
}
```

### 3. Device Offline Diagnosis (Using `__online` Virtual Metric)

Device offline for 10+ minutes triggers notification and diagnostic Agent:

```json
{
  "name": "Device Offline Diagnosis",
  "trigger": { "trigger_type": "data_change" },
  "condition": { "condition_type": "comparison", "source": "device:sensor-03:__online", "operator": "equal", "threshold": 0 },
  "for_duration": 600000,
  "cooldown": 0,
  "actions": [
    { "type": "notify", "message": "sensor-03 offline for 10 minutes", "severity": "critical" },
    { "type": "trigger_agent", "agent_id": "diagnostic", "input": "sensor-03 is offline, please diagnose" }
  ]
}
```

- For instant MQTT disconnect/reconnect alerts without waiting for a timeout, use `device:sensor-03:__transport_connected`.
- To alert based on silence duration in seconds, use `device:sensor-03:__last_seen_age_secs` with `greater_than`.

## Integration with Other Modules

| Module | Description |
|--------|-------------|
| [Notifications](./8-notifications.md) | `notify` action routes to configured notification channels |
| [AI Agent](./6-ai-agent.md) | `trigger_agent` / `run_operator` actions invoke Agents for deep analysis |
| [Devices](./3-onboard-device.md) | `execute` sends device commands; `__online` / `__transport_connected` track connectivity |
| [Data Transforms](./7b-data-transforms.md) | Rules can reference derived metrics from Transforms |
| [Data Push](./7c-data-push.md) | Rules evaluate data in-platform and trigger actions; Data Push sends data off-platform |
| [AI Chat](./5-ai-chat.md) | Create rules in natural language, LLM auto-generates JSON |

## Best Practices

- **Add `for_duration` for debounce**: Use `"for_duration": 120000` (2 minutes, in ms) to filter noisy spikes
- **Set `cooldown` appropriately**: Keep cooldown on high-frequency threshold rules to avoid alert storms, but set `"cooldown": 0` for `__online` / `__transport_connected` transition alerts
- **Tiered notifications**: Regular alerts `severity: "info"`, severe alerts `severity: "critical"`
- **Prefer rules over Agents**: Deterministic logic uses rules (millisecond evaluation); fuzzy judgment uses Agents
- **Use Explain diagnostics**: When a rule doesn't fire, check **Why Not Triggered** in the UI or run `neomind rule explain <ID>`

## Next Steps

- [Data Push](./7c-data-push.md) — Send in-platform data to external systems in real time
- [Notifications](./8-notifications.md) — Configure channels and filters for `notify` actions
- [AI Agent](./6-ai-agent.md) — Use `trigger_agent` actions for deep Agent analysis

---

*Last updated: 2026-12-14*
