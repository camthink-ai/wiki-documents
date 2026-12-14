---
description: "NeoMind data transforms guide: transform device telemetry in real time with JavaScript, generate derived metrics, invoke extension commands, with Linear search table, 5-state honest Test verdicts & Dry-run Pure policy, CLI ID/name resolution, and import/export."
keywords: [NeoMind, data transform, JavaScript, derived metrics, test verdict, unverified, dry-run]
tags: [NeoMind, User Guide]
sidebar_label: "Data Transforms"
sidebar_position: 7.5
---

# Data Transforms

Data Transforms let NeoMind automatically process telemetry **after device data is written to Telemetry** (triggered by the write event, millisecond-scale) — using a JavaScript function to turn raw metrics into derived metrics. For example:

- Celsius → Fahrenheit
- Raw voltage + current → computed power
- Device online state → human-readable status text
- Invoke extension commands to process data (e.g. YOLO detection → extract confidence)

Derived metrics from transforms can be used just like regular device metrics in [dashboards](./4-use-dashboard.md), [rules](./7-automation-rules.md), and [AI Agents](./6-ai-agent.md).

## Rules vs Transforms

| Dimension | Rules | Transforms |
|-----------|-------|-----------|
| Purpose | Condition evaluation → execute actions | Data processing → generate new metrics |
| Output | Notifications / commands / Agent calls | New telemetry metrics (bindable to dashboards/rules) |
| Logic | JSON conditions + actions | JavaScript code |
| Timing | Fires when condition is met | Real-time transform per data point |

## Interface Overview

Switch to the **Transforms Data** tab on the Automation page:

<img src="https://resources.camthink.ai/NeoMind/v150/automation-transforms.png" alt="Data transforms page — status filter, search bar, More menu, scope, output prefix, and code summary pills" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The page lists transforms in a clean Linear-style card container with a **Status filter dropdown (`All Status` / `Enabled` / `Disabled`)**, an instant **Search transforms...** box, and a **More** menu (**Import / Export**) at the top:

| Element | Description |
|---------|-------------|
| **Name & Status Dot** | Green/muted status indicator, transform display name, and description summary |
| **Scope, Prefix & Code** | Global / Device Type / Device badge, derived `→ output_prefix.*` pill, and JavaScript / extension summary |
| **Last Executed / Created** | Latest execution timestamp & execution count (or creation time when never executed) |
| **Hover Quick Actions** | Inline **Edit** and **Export** icon buttons revealed on row hover |
| **Status Toggle** | Enable / disable switch |
| **Actions Menu** | Edit, export, delete |

## Creating a Transform via Web UI

### Step 1: Open the Transform Builder

In the Transforms tab, click **Create** to open the full-screen builder:

<img src="https://resources.camthink.ai/NeoMind/v150/transform-builder.png" alt="Transform builder — left config rail (name, scope, output prefix), right code workspace and test strip" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The builder uses a **split-pane** layout:

| Area | Description |
|------|-------------|
| **Left · Config Rail** | Name, description, scope, output prefix |
| **Right · Code Workspace** | JavaScript code editor + variables panel + test strip |

### Step 2: Fill in Basic Info

| Field | Description |
|-------|-------------|
| **Name** | Transform display name |
| **Description** | Optional, explains the transform's purpose |
| **Output Prefix** | Naming prefix for derived metrics. If set to `converted`, output metrics are named `converted.temp_f` |

:::note Complexity needs no manual input
Complexity (1–5, used for execution ordering) is no longer a form field — it is derived automatically from code length on save: over 10 lines scores 3, otherwise 2. Lower complexity executes first.
:::

### Step 3: Select Scope

| Scope | Description | Use Case |
|-------|-------------|----------|
| **Global** | Processes all devices' data | Universal transforms (e.g. unit conversion) |
| **Device Type** | Only processes data from a specified device type | Batch transforms for similar devices |
| **Device** | Only processes a single device's data | Custom transforms for a specific device |

### Step 4: Write the Transform Code

Write the transform function in JavaScript. The **`input`** variable holds the input value — single-key metric objects (e.g. `{"temperature": 25}`) are auto-unwrapped to the scalar so arithmetic works directly; access the raw object via `input_raw`:

```javascript
// Celsius to Fahrenheit
return {
  temp_f: input * 9/5 + 32
}
```

**Available variables**:

| Variable | Description |
|----------|-------------|
| `input` | Input data — single-key metric objects (e.g. `{"temperature": 25}`) are auto-unwrapped to the scalar |
| `input_raw` | Full input data object (no auto-unwrap) |
| `extensions.invoke(ext_id, command, params)` | Invoke an extension command; returns the extension's result |

**`input` auto-unwrap rules**:

| Device data shape | Value of `input` | Value of `input_raw` | How to write code |
|-------------------|------------------|----------------------|-------------------|
| Scalar (e.g. `25`) | `25` | `25` | `input * 9/5 + 32` |
| Single-key object `{"temperature": 25}` | `25` (auto-unwrapped) | `{"temperature": 25}` | `input * 9/5 + 32` (or `input_raw.temperature` if you need the key) |
| Multi-key object `{"temperature": 25, "humidity": 60}` | Object as-is | Same as `input` | `input.temperature * 9/5 + 32` |

:::warning Single-key vs multi-key — code is not interchangeable
`input * 9/5 + 32` behaves differently by payload shape:
- Works for `{"temperature": 25}` (single key, auto-unwrapped)
- Returns `NaN` for `{"temperature": 25, "humidity": 60}` (multi-key)

For reusable transforms across uncertain payload shapes, write defensively: `return { temp_f: (input_raw.temperature ?? input) * 9/5 + 32 }`.
:::

**Variables panel**: The right-side panel inserts device metrics (by device type) and extension invocation snippets with one click.

### Step 5: Test the Transform (5-State Honest Verdicts & Dry-Run Pure Policy)

Use the test strip at the bottom of the builder:

1. Enter mock input JSON (e.g. `{"temperature": 25}`)
2. Click **Test**
3. Inspect the verdict badge and produced metrics

To ensure test runs never paint a misleading green success over blocked or partial runs, the UI and test endpoints (`POST /api/automations/transforms/test-code` and `POST /api/automations/transforms/:id/test`) surface **5 honest test verdicts** under the **Dry-run Pure policy**:

| Verdict | When It Triggers | UI Treatment |
|---------|------------------|--------------|
| **`verified_success`** | `>= 1` metric produced with zero `warnings` and zero `unverified` items | Green success badge |
| **`partial_success`** | `>= 1` metric produced, but `warnings` is non-empty (no `unverified` items) | Amber warning with expandable warnings list |
| **`unverified`** | Unverified dependencies exist — e.g. under the **Dry-run Pure policy**, unsaved code dry-runs (`test-code`) block `extensions.invoke(...)` calls and return them in `unverified[]` | Explicit **Unverified** badge — **never shows green success even if pure-JS metrics were produced** |
| **`no_output`** | Zero metrics produced and no failure warnings | Neutral "no output" notice |
| **`failed`** | Code execution failed (`codeSuccess === false`) or warnings contain hard error/failure messages | Red failure badge with diagnostics |

:::info What is the Dry-run Pure Policy?
During unsaved code dry-runs (`POST /api/automations/transforms/test-code` or `neomind transform test-code`), `extensions.invoke(...)` calls are blocked to prevent side effects:

- The server records `"extension invocation blocked in dry-run; extension-dependent behavior unverified"` in `unverified[]` instead of mocking fake success
- Save the transform and test via `POST /api/automations/transforms/:id/test` to verify real extension calls
:::

Click **Save** once tested.

## How Transforms Work

```mermaid
flowchart LR
    A[Device data written to Telemetry] --> B{Matches scope?}
    B -- Yes --> C[Execute JS transform code]
    B -- No --> A
    C --> D[Output derived metrics]
    D --> E[Write to time-series DB]
    E --> F[Available for dashboards/rules/agents]
```

Derived metrics are registered as `transform:<transform_id>:<prefix>.<field>` (e.g. `transform:9a1b2c3d…:converted.temp_f`) and can be:
- Bound as data sources in dashboards
- Referenced in rule conditions
- Bound as [AI Agent](./6-ai-agent.md) data inputs (via device metrics, whole-device snapshots, or transform-derived metrics)

## Transform Examples

### 1. Celsius to Fahrenheit

```javascript
return {
  temp_f: input * 9 / 5 + 32
}
```

Output metric: `converted.temp_f`

### 2. Compute Power (Voltage × Current)

```javascript
return {
  power: input.voltage * input.current,
  power_kw: (input.voltage * input.current) / 1000
}
```

### 3. Device Status Text

```javascript
return {
  status_text: input === 1 ? "Online" : "Offline",
  is_online: input === 1
}
```

### 4. Invoke Extension to Process Image

```javascript
const result = extensions.invoke('yolo-video', 'detect', {
  data: input
})

return {
  detections: result.detections,
  object_count: result.detections.length,
  has_person: result.detections.some(d => d.class === 'person')
}
```

### 5. Call an Extension for External Data (`extensions.invoke`)

```javascript
// Fetch current weather in Beijing (use extension ID & command from Extensions settings)
const weather = extensions.invoke('weather.ext', 'get_current', { location: 'Beijing' })

return {
  temp_f: input * 9/5 + 32,
  outdoor_temp: weather.temp_f || 0
}
```

:::note Execution mechanism
Before running your code, the transform engine scans it for `extensions.invoke(...)` calls, executes those extension commands asynchronously **first**, and injects the results into the code context — so reads are synchronous with no `await` needed. Missing extensions or failed invocations appear in execution `warnings`.
:::

### 6. Numeric Range Classification

```javascript
let level = 'normal'
if (input > 80) level = 'critical'
else if (input > 60) level = 'warning'
else if (input > 40) level = 'notice'

return {
  level: level,
  level_value: { normal: 0, notice: 1, warning: 2, critical: 3 }[level]
}
```

## Complete Lifecycle Example: From Creation to Dashboard

**Step 1 · Create the transform via CLI**

```bash
# (Optional) validate code logic first — pure dry-run, nothing persisted
neomind transform test-code \
  --code 'return { temp_f: input * 9/5 + 32 }' \
  --input '{"temperature": 25}'

# Create and enable
neomind transform create \
  --name "Fahrenheit Converter" \
  --scope global \
  --code 'return { temp_f: input * 9/5 + 32 }' \
  --output-prefix converted \
  --enabled true
```

**Step 2 · Device data arrives; transform runs automatically**

When `sensor-01` publishes `{"temperature": 25}`, the transform engine runs within milliseconds and stores `converted.temp_f = 77` (`transform:<transform_id>:converted.temp_f`).

**Step 3 · Confirm the execution**

```bash
# <ID|NAME> works across transform subcommands — pass either UUID or unique name
neomind transform executions "Fahrenheit Converter" --limit 20
```

**Step 4 · Bind it on a dashboard or rule**

Pick `converted.temp_f` under the **Transform** group in [Dashboards](./4-use-dashboard.md) or [Automation Rules](./7-automation-rules.md).

## CLI Management (With `<ID|NAME>` Resolution)

`get`, `update`, `enable`, `disable`, `delete`, `executions`, and `test-code` accept either a transform ID or its unique name (`<ID|NAME>`):

```bash
# Create a transform
neomind transform create \
  --name "Fahrenheit Converter" \
  --scope global \
  --code 'return { temp_f: input * 9/5 + 32 }' \
  --output-prefix converted \
  --enabled true

# List / get details (by ID or name)
neomind transform list
neomind transform get "Fahrenheit Converter"

# Test saved transform code by ID or name
neomind transform test-code "Fahrenheit Converter" --input '{"temperature": 25}'

# View recent executions
neomind transform executions "Fahrenheit Converter" --limit 20

# Enable / disable / update / delete
neomind transform enable "Fahrenheit Converter"
neomind transform disable "Fahrenheit Converter"
neomind transform update "Fahrenheit Converter" --code 'return { temp_f: input * 1.8 + 32 }'
neomind transform delete "Fahrenheit Converter"
```

## REST API

```bash
# Create transform
curl -X POST http://localhost:9375/api/automations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Fahrenheit Converter",
    "description": "Convert Celsius to Fahrenheit",
    "type": "transform",
    "enabled": true,
    "definition": {
      "scope": "global",
      "js_code": "return { temp_f: input * 9/5 + 32 }",
      "output_prefix": "converted",
      "complexity": 2
    }
  }'

# Dry-run unsaved code (Dry-run Pure policy)
curl -X POST http://localhost:9375/api/automations/transforms/test-code \
  -H "Content-Type: application/json" \
  -d '{"code": "return { temp_f: input * 9/5 + 32 }", "input": {"temperature": 25}}'

# Test a saved transform
curl -X POST http://localhost:9375/api/automations/transforms/<transform_id>/test \
  -H "Content-Type: application/json" \
  -d '{"device_id": "sensor-01", "data": {"temperature": 25}}'
```

## Import / Export

The **Import / Export** button in the Transforms tab supports bulk import/export (`neomind-transforms-YYYY-MM-DD.json`), and individual transforms can be exported from their row menu.

## Integration with Other Modules

| Module | Description |
|--------|-------------|
| [Dashboards](./4-use-dashboard.md) | Transform output metrics can be bound as dashboard widget data sources |
| [Automation Rules](./7-automation-rules.md) | Rule conditions can reference transform output `transform:<prefix>:<field>` metrics |
| [AI Agent](./6-ai-agent.md) | Agent data inputs can consume device and transform-derived metrics |
| [Devices](./3-onboard-device.md) | Transforms process raw telemetry published by devices |
| [Extensions](./9-extensions.md) | Transform code can call `extensions.invoke()` to execute extension commands |

## Best Practices

- **Use Output Prefixes wisely**: Set distinct prefixes (`converted`, `status`, `aggregated`) to avoid collisions
- **Read Test verdicts carefully**: When `unverified` appears during `test-code`, save the transform and verify extension calls via `/transforms/:id/test`
- **Execution ordering**: Complexity is auto-derived from line count (`>10` lines → `3`, else `2`)
- **Minimize scope**: Prefer `device_type` or `device` over `global` when possible
- **Keep code lightweight**: Transforms run on every matching data point — avoid heavy loops or recursion

## Next Steps

- [Automation Rules](./7-automation-rules.md) — Reference transform-derived metrics in rule conditions
- [Use Dashboards](./4-use-dashboard.md) — Bind derived metrics as dashboard widget data sources
- [Extensions](./9-extensions.md) — Call extension commands from transforms via `extensions.invoke()`

---

*Last updated: 2026-12-14*
