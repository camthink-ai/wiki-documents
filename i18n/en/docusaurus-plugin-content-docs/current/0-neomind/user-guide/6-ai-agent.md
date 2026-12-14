---
description: "Complete NeoMind AI Agent V2 guide: unified 3-step workspace, 10 task templates & live execution plan preview, data sources & AI metric write-backs, tool permissions & controlled actions, pacing guardrails & 3-way notifications, Dry Run & Execution Evidence Panel, REST API & CLI, and Skills management."
keywords: [NeoMind, AI Agent, Agent V2, task templates, data sources, tool permissions, controlled actions, notifications, Execution Evidence, Skills, Match Tester]
tags: [NeoMind, User Guide]
sidebar_label: "AI Agent"
---

# AI Agent (V2)

AI Agent is NeoMind's **autonomous execution mode** — you define a mission, bind the data sources it reads, and configure a schedule or event trigger so the agent runs unattended. To see how Agents compare with interactive [AI Chat](./5-ai-chat.md), read [Chat vs Agent](./5-ai-chat.md#chat-vs-agent-two-modes).

In V2, Agents use a **unified 3-step wizard workspace**: preview authorized data reads before saving, verify behavior with a read-only **Dry run** in the editor, and trace every step afterward in the **Execution Evidence Panel**.

## Prerequisites

- At least one [LLM backend](./2-configure-llm.md) configured (vision-capable backends can analyze image inputs)
- [Devices](./3-onboard-device.md) onboarded or [extensions](./9-extensions.md) installed (briefing or Q&A agents can also run purely on extensions or data passed at trigger time)

## Interface Overview

Click **Agents** (bot icon) in the left navigation to open the Agents workspace:

<img src="https://resources.camthink.ai/NeoMind/v150/agents-list.png" alt="AI Agent list — cards with status, trigger summary, and execution stats" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Four tabs sit at the top:

- **Agents**: Agent cards and the unified editor
- **Memory**: Cross-session memory (`USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md`)
- **Skills**: Reusable scenario-specific operational guides
- **Tools**: Catalog of available platform tools

Each Agent card displays:

- **Name & status badge**: `Active` / `Paused` / `Executing` / `Error` / `Completed` (manual task ready)
- **Trigger summary & model**: Cron / Interval / Event / Manual plus the bound LLM backend
- **Execution stats**: total runs, success/error counts, and latest run summary

## Unified 3-Step Workspace

Click **Create AI Agent** in the top right to open the full-screen editor, organized into three coordinated panes:

- **Left Config Rail**: Set the agent name, model, and task template
- **Center 3-Step Flow**: Configure mission & data sources, actions & output, and schedule & notifications
- **Right Live Plan Preview**: Displays a real-time summary of authorized data reads, tool permissions, notifications, and potential warnings

<img src="https://resources.camthink.ai/NeoMind/v150/agent-editor-step1.png" alt="Agent V2 Editor — left config rail (model & 10 templates), Step 1 Mission & Data Sources, right live plan preview" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### Left Config Rail: Identity, Model & 10 Task Templates

- **Name**: Agent identifier (1–120 characters)
- **Model**: Leave on the global default backend or pin a specific instance; each candidate displays capability pills for **Vision**, **Tools**, and **Thinking**
- **10 Task Templates**: Picking a template seeds safe defaults (write tools disabled or scoped, sensible pacing, and starter output fields) that you can customize freely:

| Template | Typical Use |
|----------|-------------|
| `vision` | Periodic camera inspection outputting visual status and summary |
| `metric_writeback` | Event-driven image or data extraction written back as AI device metrics |
| `daily_brief` | Scheduled daily summary (e.g. weather + electricity tariff extensions) |
| `meter_inspect` | Multi-source meter or device inspection tracking anomaly counts |
| `event_review` | Real-time review and alert verdict on incoming data events |
| `weekly` | Weekly summary report (Monday Cron schedule) |
| `shift` | Short-interval delta check (reports only what changed since last run) |
| `patrol` | Hourly routine patrol |
| `qa` | On-demand Q&A (allows web search and web fetch) |
| `custom` | Blank custom agent |

---

### Step 1: Mission & Data Sources

Write the agent's **Mission** instructions and click **Add Data Source** to bind what it reads at runtime:

- **Five data source types**:
  - **Device Metric**: A single metric on a specific device (e.g. temperature or humidity)
  - **Whole Device**: Full latest status snapshot of a device, including all current metrics and images
  - **Extension**: Invoke a specific operation on an installed extension with parameters
  - **Upstream AI**: Subscribe to another agent's published `ai:{agent_id}:{field}` output for **multi-agent chaining**
  - **Caller Payload**: Text or JSON data passed in when triggered by an automation rule or external API call
- **Freshness & Missing Policies**: Configure validity and fallback behavior per data source:
  - **Freshness**: Same report batch, latest within N seconds, lookback window (seconds + max points), or any latest value
  - **On missing**: Mark as undetermined, report stale, skip the run, or ignore

:::info Deterministic Input Prefetch
Even when tool permissions are set to **Disabled** (analysis-only mode), the platform deterministically fetches and validates every bound data source before calling the LLM — ensuring required evidence arrives without risking tool-loop drift on smaller models.
:::

---

### Step 2: Actions & Output

<img src="https://resources.camthink.ai/NeoMind/v150/agent-editor-step2-3.png" alt="Agent V2 Editor — Step 2 Actions & Output, Step 3 Schedule, Guardrails & Notifications" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

#### Tool Permissions

| Mode | Behavior |
|------|----------|
| **Disabled** | Single-pass reasoning only — tools turned off; analyzes only Step 1 prefetched data (fastest, lowest token cost) |
| **Scoped** | Allowlist mode — permits only selected tools and commands; multi-round tool loop is capped at **12 rounds** |
| **Unrestricted** | Full tool access across the catalog (also capped at **12 rounds**) |

#### Controlled Actions

In addition to free-form tool calling, you can declare device commands as platform-gated **Controlled Actions**:

- Select the target device command, optional parameters, and whether the action is idempotent (safe to retry)
- Bind which input sources the action depends on
- **Evidence-gated dispatch**: Executes the controlled action only when all dependent inputs are fresh and valid; otherwise gates and logs it as skipped

#### Structured Output, Metric Write-Back & Publishing

- **Structured Output fields**: Outputs free-form text by default; add structured fields with names, descriptions, and input dependencies for downstream use
- **Write back to devices**: Write any output field onto a specific device or automatically onto the **Trigger device** as a virtual AI metric
  - Customize the metric name and unit (for example, writing `person_count` back to a camera so it appears on the Device Detail page and dashboards)
- **Publish as platform data sources**: When enabled, every output field is exposed as **`ai:{agent_id}:{field}`** for downstream agents, dashboards, automation rules, and Data Push

---

### Step 3: Schedule, Guardrails & Notifications

#### Trigger Modes

| Mode | Description |
|------|-------------|
| **Cron** | Daily/weekly presets or a custom 5-field Cron expression with an explicit IANA timezone |
| **Interval** | Fixed cycle in seconds (e.g. run every 300 seconds) |
| **Event** | Triggered by device, extension, transform, AI, or system updates (all devices or selected sources) |
| **Manual** | Runs only when invoked from the UI, an automation rule, or the API |

#### Pacing & Guardrails

- **Burst merge window**: Coalesces rapid bursts of incoming events within N seconds into a single run
- **Min interval**: Minimum cooldown in seconds between consecutive runs
- **Daily run cap**: Maximum runs per day with a configured rollover timezone
- **Failure breaker**: Consecutive failures before automatically pausing execution (default `3`)

#### 3-Way Notifications

Notifications are split into three explicit toggles alongside live channel readiness indicators:

- **On complete**: Notify after every completed run
- **On alert**: Notify only when alert criteria are met (and selected dependent inputs are valid)
- **On failure**: Notify when an execution fails

---

### Live Plan Preview & Dry Run

- **Right Live Plan Preview**: Updates live without external reads or side effects, showing trigger schedule, authorized data sources, tool permissions, controlled actions, notifications, and warnings
- **Footer Dry run button**: Runs an **authorized read-only trial** on the server:
  - Fetches bound data sources and executes LLM reasoning
  - Blocks all side-effect actions, saves no formal execution history, and sends zero notifications
  - Expands inline at the top with the conclusion, tool call count, input evidence summary, and notification preview

## Agent Detail & Execution Evidence Panel

Click any Agent in the list to open its detail view (full-screen dialog on mobile):

<img src="https://resources.camthink.ai/NeoMind/v150/agent-detail.png" alt="Agent detail panel — runtime posture, active configuration, Execution Evidence Panel, and last-run explanation" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **Runtime posture & configuration summary**: Shows trigger and guardrails, model and tool permissions, data sources, structured output, 3-way notifications, and a plain-language last-run explanation
- **Execution Evidence Panel**: Inspects verifiable evidence from every run, rendering missing data honestly as `unknown` instead of fabricating success:
  - Failure node diagnosis
  - Collected inputs with capture timestamps and freshness state
  - Structured output and alert verdict (`criteria_met` / `criteria_not_met` / `insufficient_evidence`)
  - Controlled action delivery receipts
- **History, Memory & User Messages**: Browse timeline runs, inspect or clear the agent's journal and knowledge files, or send inline corrective guidance

## REST API & CLI

Use the reference below for automation scripts and external integrations.

### Create Agent (`POST /api/agents`)

Send a complete JSON configuration payload:

```json
{
  "name": "daily-brief",
  "description": "Zero-device weather + tariff daily brief",
  "user_prompt": "Summarize today's weather and time-of-use electricity price for the operator.",
  "llm_backend_id": "ollama-default",
  "preset": "daily_brief",
  "trigger": {
    "kind": "cron",
    "expr": "0 9 * * *",
    "timezone": "Asia/Shanghai"
  },
  "pacing": {
    "burst_merge_secs": 0,
    "failure_threshold": 3
  },
  "input": {
    "requirements": [
      {
        "key": "weather_now",
        "source": { "kind": "extension_instance", "id": "weather_cn" },
        "operation": "current",
        "params": { "city": "Shanghai" },
        "timeout_secs": 10,
        "result_type": "structured_json",
        "freshness": { "kind": "latest_within", "max_age_secs": 3600 },
        "on_missing": "report_stale"
      }
    ]
  },
  "tool_policy": "disabled",
  "output": {
    "fields": [
      {
        "name": "brief",
        "depends_on": ["weather_now"],
        "description": "Human-readable daily brief"
      }
    ],
    "write_targets": [],
    "publish": true
  },
  "notify": {
    "channels": ["ops-feishu"],
    "on_complete": true,
    "on_alert": false,
    "alert_depends_on": [],
    "on_failure": true,
    "pending_confirmation": false
  },
  "controlled_actions": []
}
```

Create and update endpoints return `{ agent, effective_plan, warnings, channel_readiness }`:

```json
{
  "agent": { "id": "...", "config_version": 1 },
  "effective_plan": { "trigger_summary": "...", "authorized_reads": [], "external_read_counts": { "weather": 0, "tariff": 0, "other": 0 } },
  "warnings": [],
  "channel_readiness": [{ "channel": "ops-feishu", "ready": true }]
}
```

Notes:
- When invoked by a rule or API caller, runtime inputs can be bound via `caller_payload` inside `input.requirements`.
- `output.write_targets` writes output fields back to a specific device or `trigger_device`; `pacing.burst_merge_secs` sets the event-coalescing window in seconds.

### Partial Update & Null-Clearing Semantics (`PUT /api/agents/:id`)

- **Omitted field**: keeps the existing value
- **Explicit value**: updates to the new value
- **Explicit `null`** (e.g. `{"llm_backend_id": null, "description": null, "preset": null}`): **clears the optional field** (e.g. unpins `llm_backend_id` back to the global default backend)

### Key Endpoints Reference

| Endpoint | Purpose |
|----------|---------|
| `POST /api/agents/plan-preview` | Static `effective_plan` preview (zero external reads, zero side effects) |
| `POST /api/agents/:id/dry-run` | Execute an authorized read-only dry run for a saved agent |
| `POST /api/agents/:id/invoke` | Formal execution (supports per-run `input` / `data`, or `dry_run: true`) |
| `POST /api/agents/:id/test` | Dry-run / test compatibility endpoint |
| `GET /api/agents/:id/latest-execution` | Latest formal execution record including `structured_result` |
| `GET /api/agents/:id/explain-last` | Human-readable explanation of the last formal run |
| `GET /api/agents/:id/stats` | Execution statistics for the agent |
| `GET /api/agents/schema` | Schema descriptor for editor / CLI discovery |
| `GET /api/agents/tools` | Available tools catalog for `tool_policy` |

### CLI Management

```bash
# 1. Static execution plan preview from a draft JSON (zero external reads)
neomind agent plan-preview --draft '{"name":"daily-brief","user_prompt":"...","trigger":{"kind":"manual"},"input":{"requirements":[]},"tool_policy":"disabled"}'

# 2. Create an Agent with --tool-policy, --input-requirements, and 3-way --notify
neomind agent create \
  --name "Temp Patrol" \
  --prompt "Inspect sensor-01 temperature and alert if above 35°C" \
  --every 5m \
  --tool-policy disabled \
  --input-requirements '[{"key":"temp","source":{"kind":"device_metric","device_id":"sensor-01","field":"temperature"},"timeout_secs":10,"result_type":"metric","freshness":{"kind":"latest_within","max_age_secs":600},"on_missing":"report_stale"}]' \
  --notify '{"channels":["ops-feishu"],"on_complete":false,"on_alert":true,"on_failure":true}'

# 3. Authorized read-only dry-run (no formal history, no notifications)
neomind agent invoke "Temp Patrol" --dry-run
# or: neomind agent test <AGENT_ID>

# 4. Formal invoke & inspect latest execution
neomind agent invoke <AGENT_ID>
neomind agent latest-execution <AGENT_ID>
neomind agent executions <AGENT_ID> --limit 10

# 5. Inspect memory & send inline guidance
neomind agent memory <AGENT_ID>
neomind agent send-message <AGENT_ID> "Raise alert threshold to 38°C" --message-type correction
```

---

## Skills Management (`Agents → Skills`)

Under **Agents → Skills**, manage scenario-specific operational guides (built-in skills are read-only; user skills support full CRUD and import/export). The top toolbar provides the primary **`+ Add Skill`** button alongside the **`More` (`⋯`)** overflow menu containing **`Match Tester`**, **`Import`**, and **`Export All`**:

<img src="https://resources.camthink.ai/NeoMind/v150/agents-skills-list.png" alt="Agents → Skills tab — Skill list with Hits, Last Used, + Add Skill, and More menu" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### Hit Tracking (`Hits` & `Last Used`)

The table displays per-skill **`Hits`** (`hit_count`) and **`Last Used`** (`last_used_at`) metrics persisted in `data/skills/.usage.json`, helping operators verify which domain playbooks are actively matched.

### Skill Editor & Live Linter

Clicking **`+ Add Skill`** or editing a user Skill opens the full-screen Markdown editor:

<img src="https://resources.camthink.ai/NeoMind/v150/agents-skill-editor.png" alt="Skill Editor — Markdown editor with live static validation diagnostics" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

As you edit, the editor runs live static checks via **`POST /api/skills/validate`**:

- **Blocking errors (prevents saving)**: Invalid frontmatter/parse errors or raw credential leaks (such as plaintext API keys, tokens, or passwords)
- **Advisory warnings/hints**: Suggestions to improve trigger discoverability, `anti_triggers`, or CLI command syntax

### Match Tester

Open **`More` (`⋯`) → `Match Tester`** (powered by **`POST /api/skills/match`**):

<img src="https://resources.camthink.ai/NeoMind/v150/agents-skill-match-tester.png" alt="Match Tester — test a prompt to inspect scores, matched keywords, and anti_triggers" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Type any sample user prompt to inspect which Skills match, their ranking scores, matched keywords/phrases, and which Skills were excluded by **`anti_triggers`**.

### Bulk Import/Export & Chat Authoring

- **Import / Export**: Use **`More` (`⋯`) → `Import`** to upload `.md` skill files (validated on save) and **`Export All`** to export user skills as `.zip` (or `.md` per skill)
- **Author Skills from Chat**: After solving a workflow in [AI Chat — Authoring Skills from Chat](./5-ai-chat.md#distill-sessions-into-skills--live-linter-v150), ask the assistant directly to save the verified tool trajectory as a reusable Skill

## Mobile

<img src="https://resources.camthink.ai/NeoMind/v150/agents-mobile.png" alt="AI Agent on mobile — single-column cards, full-screen detail dialog, and tab strip" style={{width: '50%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

On mobile, the interface switches to a single-column layout:

- Browse Agent cards, inspect Execution Evidence and Memory, and trigger manual runs
- Switch to the Skills and Tools tabs
- Build complex multi-step workflows and debug prompts on desktop

## Next Steps

- [Automation Rules](./7-automation-rules.md) — Trigger an Agent via `trigger_agent` and explain rule evaluations
- [Notifications](./8-notifications.md) — Configure notification channels used by 3-way Agent notifications
- [Use Dashboards](./4-use-dashboard.md) — Monitor Agents with the Agent Monitor widget or visualize `ai:{agent_id}:{field}` metrics

---

*Last updated: 2026-12-12*
