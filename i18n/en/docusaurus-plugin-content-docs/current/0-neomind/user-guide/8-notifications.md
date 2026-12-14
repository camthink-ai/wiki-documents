---
description: "NeoMind notifications and messages complete guide: 2-tab live center (Messages & Channels with WebSocket live-refetch), 7 external channels, channel filters, Agent V2 3-way notification policy integration, CLI (channel-enable/filter/recipients/--url/--param), and REST API."
keywords: [NeoMind, notification, message, message channel, webhook, email, telegram, dingtalk, feishu, wecom, slack, channel filter, notification policy]
tags: [NeoMind, User Guide]
sidebar_label: "Notifications & Messages"
sidebar_position: 8
---

# Notifications & Messages

NeoMind's **message system** routes device alerts, rule triggers, AI Agent outputs, and system events to your configured channels. Every message lands in the **in-app notification center** first, then fans out to enabled external channels. It supports **7 external message channels** (Webhook, Email, Telegram, WeCom, DingTalk, Slack, Feishu) with simultaneous fan-out and per-channel filters.

> Open **Messages** (bell icon) in the left navigation. The page has **2 tabs**: **Messages** (live notification center) and **Channels** (7 external delivery channels).
> Two-way **IM Bridges** (Telegram / Feishu chat sessions) are configured under **Settings → Devices & Channels → IM Channels** — see [AI Chat — IM Bridges](./5-ai-chat.md#chat-from-telegram--feishu-im-bridges).

## Supported Channels

| Channel | Type | Use Case | Auth | Disable |
|---------|------|----------|------|---------|
| **Webhook** | Generic HTTP | Forward to any HTTP endpoint (custom systems, IFTTT, n8n, AlertManager) | URL + 5 auth modes (converted to headers) | Yes |
| **Email** | SMTP | Standard email notifications | SMTP username / password | Yes |
| **Telegram** | Bot API | Real-time alerts for global teams | Bot Token | Yes |
| **WeCom** | Group Bot | China enterprise collaboration | Group Bot Webhook Key | Yes |
| **DingTalk** | Custom Bot | China enterprise collaboration | Access Token + signing | Yes |
| **Slack** | Incoming Webhook | International team collaboration | Webhook URL | Yes |
| **Feishu** | Custom Bot | China enterprise collaboration | Hook ID + signing | Yes |

:::note
NeoMind **does not support SMS**. For SMS alerts, use a Webhook channel to bridge to a third-party SMS gateway (e.g. Twilio, Alibaba Cloud SMS).
:::

## Interface Overview

### Messages Tab (Live Notification Center via WebSocket)

The default view on **Messages** is the notification center:

<img src="https://resources.camthink.ai/NeoMind/v150/messages-list.png" alt="Messages list — severity, status, category, source, live WebSocket refresh, and actions" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **WebSocket live refresh**: New backend messages trigger a coalesced refresh while keeping your active filters, page, and selection intact.
- **Filtering**: Click **Filter** in the toolbar to multi-select by severity, status, and category; active filters appear as chips.

Each row shows the **Title**, **Body** (click a row for details and delivery trace), and **Actions**, along with:
- **Severity**: `info` / `warning` / `critical` / `emergency`
- **Category**: `alert` / `system` / `business` / `notification`
- **Source**: `device` / `rule` / `telemetry` / `schedule` / `llm` / `system`
- **Status**: `active` / `acknowledged` / `resolved` / `archived` / `false_positive`

### Channels Tab (Channel Management)

Switch to the **Channels** tab to manage delivery channels:

<img src="https://resources.camthink.ai/NeoMind/v150/messages-channels.png" alt="Channels list — summary stats, channel cards, enable toggles, test, and actions" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Summary cards at the top show Total / Enabled / Types; each channel row provides an **enable switch**, inline **Test** button, and action menu (View / Edit / Configure Filter / Manage Recipients [Email only] / Enable \| Disable / Delete).

## Configuring a Channel

Click **Create** to open the full-screen channel editor:

<img src="https://resources.camthink.ai/NeoMind/v150/messages-channel-create.png" alt="Channel editor — left sidebar with 7 channel types, right configuration form" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The split-pane editor lists all **7 channel types** on the left and the selected type's configuration fields on the right (all channels share a unique **Name** and **Enabled** toggle).

> Channels only handle **external forwarding** — every message is always stored in the in-app notification center (Messages tab / top-right bell).

### Channel Field Summary

| Channel | Key Fields | Notes |
|---------|------------|-------|
| **Webhook** | `URL`, `Authentication` (`none` / `bearer` / `basic` / `apikey` / `custom`), `Headers`, `Timeout (secs)` | Sends HTTP `POST`; UI auth options compile to HTTP headers on save |
| **Email** | `SMTP Server`, `SMTP Port` (default `587` STARTTLS / `465` SSL), `Username`, `Password`, `From Address` | Manage recipient addresses separately via **Manage Recipients** (or `neomind message channel-recipients`) |
| **Telegram** | `Bot Token` (from `@BotFather`), `Chat ID` | Numeric user ID for DMs; negative ID (e.g. `-1001234567890`) for groups |
| **WeCom** | `Key` | Only the `key=` parameter value from the group bot URL (**not the full URL**) |
| **DingTalk** | `Access Token`, optional `Secret` (signing) | Signing strongly recommended — appends HMAC-SHA256 `timestamp` & `sign` |
| **Slack** | `Webhook URL` | Full Incoming Webhook URL (`https://hooks.slack.com/services/...`) |
| **Feishu** | `Hook ID`, optional `Secret` (signature verification) | Only the UUID after `open.feishu.cn/open-apis/bot/v2/hook/` (**not the full URL**) |

### Testing a Channel

Click **Test** on any channel. NeoMind performs **semantic error detection** (catching payloads like Feishu/DingTalk `code != 0` or Telegram `ok: false` even on HTTP 200) and displays the inline result.

## Channel Filters

Click **Configure Filter** in a channel's action menu (empty = receive all):

1. **Source Types**: `device`, `rule`, `telemetry`, `schedule`, `llm`, `system`
2. **Categories**: `alert`, `system`, `business`, `notification` (plus custom categories)
3. **Minimum Severity**: `info` / `warning` / `critical` / `emergency`

:::warning No filter configured = receive all messages
Rule notifications enter all enabled channels by default; set `min_severity` on human-facing channels (Email, Feishu, etc.) for tiered routing.
:::

## Triggering Notifications

### 1. Rule Engine (Most Common)

Configure a `notify` action in [Automation Rules](./7-automation-rules.md):

```json
{ "type": "notify", "message": "sensor-01 temperature {value}°C exceeded threshold 30°C", "severity": "critical" }
```

### 2. AI Agent V2 (3-Way Notification Policy)

In Step 3 of the [AI Agent (V2)](./6-ai-agent.md) editor, bind target channels using the Agent's 3-way notification policy (with live channel readiness checks):

- **`on_complete`**: Notify after every completed run
- **`on_alert`**: Notify only when alert criteria are met (and supporting input evidence is valid)
- **`on_failure`**: Notify when an execution fails

Agents with `message` or `shell` enabled in their tool permissions can also invoke the message tool directly during execution.

### 3. AI Chat (Manual)

Say in [AI Chat](./5-ai-chat.md): "Send a Feishu message telling the team machine #3 is offline" — the LLM calls the message tool.

### 4. System Events

System events (device offline, extension crash-loop suspension, storage warnings) enter the notification center automatically and obey channel filters.

## Message Lifecycle

Messages follow a 4-stage workflow plus a false-positive flag:

```
active → acknowledged → resolved → archived
```

| Status | Meaning | Action |
|--------|---------|--------|
| **Active** | New message, pending handling | Automatic |
| **Acknowledged** | Ops team has seen and is working on it | Click **Acknowledge** |
| **Resolved** | Issue resolved | Click **Resolve** |
| **Archived** | Archived, no longer active | Click **Archive** |
| **False Positive** | Alert quality verdict (outside main flow) | Click **Mark as false positive** (`POST /api/messages/{id}/false-positive`) |

## CLI Management

The NeoMind CLI provides `message` subcommands for messages, channels, filters, and email recipients:

```bash
# List / inspect recent messages (--severity / --status filters)
neomind message list --limit 20
neomind message get <message_id>

# Send a system message / acknowledge / delete
neomind message send --title "Test Alert" --body "Manual test message" --severity warning
neomind message read <message_id>
neomind message delete <message_id>

# List channels & inspect schemas
neomind message channel-list
neomind message channel-types
neomind message channel-type-schema feishu

# Create Option A: --url shorthand (auto-selects webhook type)
neomind message channel-create --name ops-hook --url https://api.example.com/alerts

# Create Option B: repeatable --param k=v (avoids JSON quoting)
neomind message channel-create --name ops-tg --type telegram \
  --param token=123456:ABCdef --param chat_id=-1001234567890

# Create Option C: full --config JSON
neomind message channel-create --name ops-feishu --type feishu \
  --config '{"hook_id":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx","secret":"secxxxxxxxx"}'

# Update channel (positional name or --name, with --param k=v or --config)
neomind message channel-update ops-hook --param timeout_secs=15

# Enable / disable channel independently
neomind message channel-enable ops-feishu
neomind message channel-disable ops-feishu

# View or configure channel filters
neomind message channel-filter ops-feishu
neomind message channel-filter ops-feishu --min-severity critical --source-types rule,agent
neomind message channel-filter ops-feishu --clear

# Manage Email channel recipients
neomind message channel-recipients ops-email
neomind message channel-recipients ops-email --add oncall@example.com --remove old@example.com

# Test / delete channel
neomind message channel-test ops-feishu
neomind message channel-delete ops-feishu
```

## REST API

All capabilities are exposed via HTTP API (default port 9375):

<details>
<summary>Full REST API examples</summary>

```bash
# List / create messages
curl http://localhost:9375/api/messages?limit=20 -H "X-API-Key: $NEOMIND_API_KEY"
curl -X POST http://localhost:9375/api/messages \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" \
  -d '{"title":"High Temp Alert","message":"sensor-01 temperature 35°C exceeded threshold","severity":"critical","category":"alert","source_type":"rule"}'

# List / create channels
curl http://localhost:9375/api/messages/channels -H "X-API-Key: $NEOMIND_API_KEY"
curl -X POST http://localhost:9375/api/messages/channels \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" \
  -d '{"name":"ops-webhook","channel_type":"webhook","url":"https://api.example.com/alerts","headers":{"Authorization":"Bearer xxx"},"timeout_secs":30,"enabled":true}'

# Enable / disable / test / filter / recipients
curl -X PUT http://localhost:9375/api/messages/channels/ops-webhook/enabled \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" -d '{"enabled": false}'
curl -X POST http://localhost:9375/api/messages/channels/ops-webhook/test -H "X-API-Key: $NEOMIND_API_KEY"
curl -X PUT http://localhost:9375/api/messages/channels/ops-webhook/filter \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" \
  -d '{"source_types":["rule"],"categories":["alert"],"min_severity":"warning"}'
curl -X POST http://localhost:9375/api/messages/channels/ops-email/recipients \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" -d '{"email":"ops@example.com"}'
curl -X DELETE http://localhost:9375/api/messages/channels/ops-email/recipients/ops@example.com -H "X-API-Key: $NEOMIND_API_KEY"

# Acknowledge message / delete channel
curl -X POST http://localhost:9375/api/messages/<message_id>/acknowledge -H "X-API-Key: $NEOMIND_API_KEY"
curl -X DELETE http://localhost:9375/api/messages/channels/ops-webhook -H "X-API-Key: $NEOMIND_API_KEY"
```

</details>

## Sending & Dedup

Once created, a message persists in the notification center and is sent **once to each enabled channel** whose filter matches:
- **Bounded retry**: Failed sends retry up to **3 times** (1s / 2s backoff) without a delivery log. For exponential backoff and full logs, use [Data Push](./7c-data-push.md).
- **60-second dedup window**: Rule-triggered messages dedupe by rule identity + severity; others fall back to (title, source, severity) per 60s window.
- **Semantic error detection**: Channel tests inspect response payloads (`code != 0`, `ok: false`, etc.) even on HTTP 200.
- **Channel-native rich formatting (`v1.5.0+`)**: Feishu delivers interactive Markdown cards, Slack uses Block Kit blocks, Email sends styled HTML, and Telegram / WeCom / DingTalk render clean Markdown or structured text without raw internal metadata prefixes.

## Typical Scenarios

### Scenario 1: Multi-Channel Redundancy for Critical Alerts

- **Email channel**: `min_severity = critical`, recipient `oncall@example.com`
- **Feishu channel**: `min_severity = critical`, signing enabled
- **Webhook channel**: forward to AlertManager for secondary routing

### Scenario 2: Tiered Notifications

| Channel | Filter | Use Case |
|---------|--------|----------|
| Email | `min_severity = warning` | Ops mailing list |
| Feishu | `min_severity = critical` | 24/7 ops group |
| Slack | `source_types = ["llm"]` | Agent analysis channel |
| Webhook | `categories = ["alert"]` | Forward to monitoring dashboard |

### Scenario 3: In-App Only (Silent)

Create no external channels; all messages remain in the in-app notification center (Messages tab / top-right bell).

## Integration with Other Modules

| Module | Description |
|--------|-------------|
| [Automation Rules](./7-automation-rules.md) | `notify` action triggers messages routed by channel filters |
| [AI Agent](./6-ai-agent.md) | Agent V2 binds notification channels via its notification policy (`on_complete` / `on_alert` / `on_failure`) |
| [AI Chat (IM Bridges)](./5-ai-chat.md#chat-from-telegram--feishu-im-bridges) | Two-way IM conversations are configured in **Settings → Devices & Channels → IM Channels** |
| [Device Management](./3-onboard-device.md) | Device online / offline / data anomalies trigger messages automatically |
| [Extensions](./9-extensions.md) | Extension crashes and system events enter the notification center |
| [Data Push](./7c-data-push.md) | Data Push handles data streams; the message system handles alert streams |

---

*Last updated: 2026-12-14*
