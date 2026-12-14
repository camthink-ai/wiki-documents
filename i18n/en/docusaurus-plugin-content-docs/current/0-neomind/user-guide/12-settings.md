---
description: "NeoMind system settings guide: full breakdown of all 11 settings panels across four groups (General, AI & Capabilities, Devices & Channels, System & Data)."
keywords: [NeoMind, settings, general, instances, agent & memory, web search, extensions, device policy, IM channels, data retention, backup schedule, diagnostic data, about]
tags: [NeoMind, Settings]
sidebar_label: "Settings"
---

# System Settings

Click **Settings** at the bottom of the sidebar to open the full-screen categorized settings panel (with `⌘K` instant search and live auto-save badges), organized into **4 groups and 11 items**:

- **General**: `General & Network`, `Instances`
- **AI & Capabilities**: `LLM Backends`, `Agent & Memory`, `Web Search`, `Extensions`
- **Devices & Channels**: `Device Connections`, `Device Policy`, `IM Channels`
- **System & Data**: `Data & Maintenance`, `About`

<span id="preferences" />

:::note Read-only hint for non-admins
System-wide settings (timezone, agent defaults, retention, backups, etc.) can only be changed by administrators. Non-admin accounts (`user` / `viewer`) see a read-only banner on restricted tabs, and **Web Search** as well as **Extension Marketplace Source** are hidden from non-admins. User accounts and roles are managed via `POST /api/users` or the `neomind user ...` CLI (there is no Users UI tab).
:::

---

## General

### General & Network

<img src="https://resources.camthink.ai/NeoMind/v150/settings-general.png" alt="System Settings — General & Network (Theme, Language, Time Format, System Timezone, Desktop LAN Access, and Onboarding Guide)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| Section | Setting | Description |
|---------|---------|-------------|
| **Appearance & Language** | **Theme** | Switch between `Light`, `Dark`, and `System` immediately |
| **Appearance & Language** | **Language** | `简体中文` / `English`, applies immediately |
| **Time & Timezone** | **Time Format** | `24h` / `12h` |
| **Time & Timezone** | **System Timezone** | Used for **cron scheduling and all time calculations**, with a live clock preview below (Admin-only) |
| **Desktop LAN Access** (Desktop only) | **Allow LAN devices to connect** | Controls whether the embedded HTTP server and MQTT broker bind `0.0.0.0` (reachable from LAN devices) or `127.0.0.1` (loopback only); shows the active effective status badge and prompts **Restart Now** after toggling |
| **Getting Started** | **Open Guide** | Re-opens the 4-step onboarding wizard anytime to finish LLM or device setup |

### Instances

<img src="https://resources.camthink.ai/NeoMind/v150/settings-instances.png" alt="System Settings — Instances (manage, test, and switch between local and remote NeoMind servers)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Manage both the local embedded instance and remote NeoMind servers from one UI:

- **Add / edit remote instances**: enter a Name, `URL` (`http://` or `https://`), and an optional `API Key` (validated live against `/api/auth/verify` before saving).
- **Connectivity test**: click the test icon on any remote card to probe latency and update its `online` / `offline` status dot.
- **Quick switch**: Click any instance card to switch the active server; the sidebar indicator updates live (editing the list locks while viewing a remote instance).

---

## AI & Capabilities

### LLM Backends

<img src="https://resources.camthink.ai/NeoMind/v150/settings-llm-list.png" alt="System Settings — LLM Backends (Built-in Model, Ollama, llama.cpp, and Cloud AI)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Manage built-in local models (`Spark-X2.6`, `LFM3`, `Qwen3.5`, `MiniCPM-V`, etc.), Ollama, self-hosted `llama.cpp`, Cloud AI providers, and runtime upgrades (`llama.cpp` / RKNN3 NPU). See **[Configure LLM Backend](./2-configure-llm.md)** for the complete setup guide and model catalog.

### Agent & Memory

<img src="https://resources.camthink.ai/NeoMind/v150/settings-ai-memory.png" alt="System Settings — Agent & Memory (Chat History Depth, Turn Time Budget, Compaction Model, Memory, and Advanced Runtime Quotas)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Global defaults for AI Chat and newly created agents (individual agents can override these in the agent editor):

**1. Chat & Compaction**

| Setting | Default | Description |
|---------|---------|-------------|
| **Chat History Depth** | `50` | Number of recent conversation turns carried in AI Chat (`10 / 20 / 30 / 50 / 100 / 200`) |
| **Chat Turn Time Budget** | `30 min` (`1800 s`) | Wall-clock budget across all tool-call rounds in a single interactive chat turn (`5m / 10m / 20m / 30m / 1h / 2h`); exits cleanly into a forced summary when exhausted |
| **Default Thinking** | `Auto` | `Auto` (follow model capability) / `On` / `Off` |
| **Compaction Model** | `Session model` | LLM instance used to summarize conversation history as context fills up. "Session model" uses each conversation's own model; point it at a smaller, faster instance to avoid competing with the main model (falls back to the session model if unavailable) |

**2. Long-term Memory**

| Setting | Default | Description |
|---------|---------|-------------|
| **Enabled** | On | Toggle long-term memory storage and scheduled summaries; view and edit memory files under [AI Agent → Memory](./6-ai-agent.md) |
| **Summary LLM Backend** | `Active backend` | Backend used for periodic memory summaries (defaults to the active backend) |

**3. Advanced Runtime & Memory Quotas (Collapsible Drawer)**

Expand the drawer to fine-tune two lower-level groups:

- **Execution & Sampling**:
  - **Max Rounds**: `30` (`10 / 20 / 30 / 40 / 50` tool-call rounds per execution)
  - **Tool Concurrency**: `6` (backend default `6`, selectable `2 / 4 / 6 / 8 / 12 / 16`)
  - **Execution Timeout**: `300 s` (`5 min`, scheduled-agent execution timeout)
  - **Default Temperature / Top-P**: backend defaults `0.3` / `0.7` (adjustable in `0.1–1.0` / `0.5–1.0`; individual model backends also carry per-model sampling defaults)
- **Memory Quotas & Intervals**:
  - `USER.md` character limit: default `2000` (range `500–10000`)
  - `KNOWLEDGE.md` character limit: default `3000` (range `500–20000`)
  - `PROCEDURES.md` character limit: default `3000` (range `500–20000`)
  - **Temp File TTL**: default `7` days (range `1–30`)
  - **Refresh Interval**: resource inventory refresh interval, default `10 min` (`600 s`)
  - **Summary Interval**: periodic LLM summary interval, default `2 hours` (`7200 s`)

### Web Search (Admin-only)

<img src="https://resources.camthink.ai/NeoMind/v150/settings-web-search.png" alt="System Settings — Web Search (6 provider modes, encrypted API keys, and live Test Search)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Visible only to administrators to power web search for AI Chat and Agents:

- **6 provider modes**: `Auto`, `Bocha`, `Tavily`, `Brave Search`, `SearXNG`, `Disabled`.
- **Encrypted API keys**: Bocha (`sk-...`), Tavily (`tvly-...`), and Brave (`BSA...`) keys are stored encrypted at rest:
  - Collapsible rows show masked hints and status badges (`Configured` / `Unsaved` / `Will clear`).
  - Click **Clear** to remove a key, or **Undo Clear** before clicking **Save**.
- **SearXNG & SSRF guard**: Point to a self-hosted SearXNG URL (such as `http://127.0.0.1:8080` or a LAN host):
  - Requires `http` or `https` with no embedded credentials, query strings (`?`), or `#` fragments.
  - Blocks cloud metadata and link-local addresses (`169.254.169.254`, `fe80::`, `100.100.100.200`, `0.0.0.0`).
- **Live Test Search**: Click **Test Search** to run a `"NeoMind"` query against your draft config and view the active engine, result count, latency, and sample titles.

### Extensions

<img src="https://resources.camthink.ai/NeoMind/v150/settings-extensions.png" alt="System Settings — Extensions (search, .nep upload, and marketplace)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Starting in `v1.5.0`, extension management lives under **Settings → AI & Capabilities → Extensions** (navigating directly to `/extensions` redirects here). Search installed extensions, refresh, **Upload** a `.nep` package, or install from the **Marketplace**. See **[Extension Management](./9-extensions.md)** for lifecycle details.

---

## Devices & Channels

### Device Connections

<img src="https://resources.camthink.ai/NeoMind/v150/settings-device-connections.png" alt="System Settings — Device Connections (embedded MQTT broker, external brokers, and webhooks)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Configure the embedded MQTT broker (port `1883`, TLS certificate download, authentication credentials), external MQTT brokers, and webhook endpoints. See **[Device Onboarding](./3-onboard-device.md)** for full onboarding workflows.

### Device Policy

<img src="https://resources.camthink.ai/NeoMind/v150/settings-device-policy.png" alt="System Settings — Device Policy (auto-onboarding, sample cap, draft retention, and offline timeout)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| Setting | Default | Range & Description |
|---------|---------|---------------------|
| **Auto-Onboarding** | Enabled | When enabled, payloads from unknown devices enter the **Pending** queue with an inferred device type suggestion; when disabled, unknown payloads are dropped (see [Device Onboarding](./3-onboard-device.md)) |
| **Max Samples** | `10` | `1–100`; maximum payloads collected per pending draft for schema inference |
| **Draft Retention** | `1 day` | `1h / 6h / 12h / 1d / 3d / 7d`; unapproved drafts older than this are pruned |
| **Default Offline Timeout** | `5 min` | `1m / 2m / 5m / 10m / 30m`; default silence window before new devices are marked offline (Admin-only) |

### IM Channels

<img src="https://resources.camthink.ai/NeoMind/v150/settings-im-channels.png" alt="System Settings — IM Channels (Telegram and Feishu bridge setup, invite codes, and session reset)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Connect messaging bots to NeoMind AI Chat across two supported platforms:

- **Telegram**: configure `bot_token` and an optional `api_base` proxy.
- **Feishu / Lark**: configure `app_id`, `app_secret`, and an optional `domain`.
- **Pairing & session controls** (inside each channel's detail view):
  - Generate invite codes or QR codes (`/start <code>`) to pair chats.
  - Manage the Connected Chats allowlist and reset individual sessions via **Reset Session**.
  - See **[AI Chat — IM Bridges](./5-ai-chat.md#chat-from-telegram--feishu-im-bridges)** for the full walkthrough.

---

## System & Data

### Data & Maintenance

<img src="https://resources.camthink.ai/NeoMind/v150/settings-data-maintenance.png" alt="System Settings — Data & Maintenance (data retention, telemetry storage, backup schedule, marketplace mirror, and diagnostic logs)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

#### Data Retention

| Setting | Default | Description |
|---------|---------|-------------|
| **Auto Cleanup** | Enabled | Automatically purge expired data on schedule |
| **Default Retention** | `30 days` | Numeric telemetry retention: `never` (forever) / `12h` / `1d` / `3d` / `7d` / `30d` / `90d` |
| **Image Retention** | `3 days` | Device image/binary retention (same options) |
| **Session Retention** | `never` (forever) | `session_retention_hours`; when set, prunes expired AI Chat sessions hourly so `sessions.redb` stays bounded on long-lived edge hosts |
| **System Metrics Retention** | `14 days` | Retention for the 30s host metrics sampler (`system:*`): `7d` / `14d` / `30d` / `never` / `Disabled` (`0`) |
| **Telemetry Storage** | Live telemetry stats | Real-time footprint across weekly shards (`telemetry_shards/YYYY-Www.redb` count, size, and week span) plus any remaining legacy `telemetry.redb` |
| **Cleanup Now** | — | Run retention cleanup immediately and refresh storage usage |

:::warning Retention means physical deletion
Once any retention window expires (including session retention), data is **physically deleted** and unrecoverable. Export important records or pair with scheduled backups below.
:::

#### Backup Schedule

| Setting | Default | Description |
|---------|---------|-------------|
| **Backup Enabled** | Enabled | Toggle automatic scheduled backups |
| **Interval** | `1 day` | `6h / 12h / 1d / 2d / 7d` (seedable via `NEOMIND_BACKUP_INTERVAL_SECS`) |
| **Keep** | `3` | `1 / 2 / 3 / 5 / 7 / 14` (seedable via `NEOMIND_BACKUP_KEEP`) |
| **Include telemetry** | **Off** | Excluded by default since `v1.4.8` to keep backups fast and compact; when enabled (`v1.5.0+`), incrementally backs up closed weekly shards under `telemetry_shards/` plus any legacy `telemetry.redb` while skipping the active current-week shard to avoid torn reads |
| **Last backup & Back up now** | — | Shows timestamp and size of the newest backup; admins can click **Back up now** anytime |

Backup layout and manual restore steps: **[Troubleshooting — Backup](./10-troubleshooting.md#backup)**.

#### Extension Marketplace Source

By default, the extension marketplace index is fetched from GitHub (`raw.githubusercontent.com`). Visible only to admins: switch to a mirror URL (e.g. `https://ghfast.top/https://raw.githubusercontent.com/camthink-ai/NeoMind-Extensions`) for restricted networks — takes effect on the next marketplace request with no restart; click **Reset** to restore the default.

Precedence: **saved UI setting &gt; `NEOMIND_EXTENSION_MARKET_URL` env var &gt; built-in default** — saving in the UI overrides the env var. SHA-256 package integrity verification still applies against the mirror's artifacts.

#### Diagnostic Data

Moved from **About** into **Data & Maintenance** in `v1.5.0`: choose a log time range (**Today** `1d` / **Last 3 days** `3d` / **Last 7 days** `7d`) and click **Download Logs** to export a `.zip` diagnostic bundle.

### About

<img src="https://resources.camthink.ai/NeoMind/v150/settings-about.png" alt="System Settings — About (version summary, Copy Info, Check for Updates, Host Resources, and NeoMind Runtime & Storage)" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **Hero Version Card & Self-Upgrade**:
  - Top summary card shows the active version badge, platform/architecture, and quick stats (`Platform` / `Uptime` / `CPU Cores` / `Memory`), with compact **Copy Info** and **Check for Updates** actions.
  - Desktop builds (Tauri) support built-in OTA upgrades; browser deployments (Admin-only) support one-click self-upgrade on **systemd** hosts (`scripts/install.sh`) and writable standalone Linux hosts (Buildroot, OpenRC, SysVinit); Docker deployments show the `docker compose pull && docker compose up -d` upgrade command.
- **Host Resources (refreshes every 5s)**: CPU (with temperature when available), Memory usage & availability, per-mount Disk progress bars, a aligned two-column **Network** card (IPs and live/cumulative RX/TX), and GPU VRAM details.
- **NeoMind Runtime & Storage**:
  - Tracks process resident memory (% of total), CPU (% of one core), thread count (Linux), and process uptime.
  - Shows **Data Directory** path and disk footprint (scanned once at startup; click **Refresh** to recalculate without background I/O polling).
- **Project Info**: Apache-2.0 license, GitHub repository, CamThink website, and online wiki documentation links.

---

## Next Steps

- [Troubleshooting](./10-troubleshooting.md) — start here when something breaks
- [CLI & API Keys](./11-cli-api-keys.md) — script the same capabilities

---

*Last updated: 2026-12-14*
