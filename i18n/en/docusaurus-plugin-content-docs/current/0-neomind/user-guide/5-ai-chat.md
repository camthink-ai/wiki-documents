---
description: "NeoMind AI Chat guide: Built-in Engine & compact model picker, @ mentions & / slash-skill workflow, 8-image multimodal & vision companion fallback, full toolset (including web_search and host file/image tools), RBAC, Side-Inspector v2, bulk-delete confirmation card, and Skills workflow."
keywords: [NeoMind, AI Chat, natural language, multimodal, Built-in Engine, model picker, "@mentions", "/skills", Side-Inspector, RBAC, Skills]
tags: [NeoMind, User Guide]
sidebar_label: "AI Chat"
---

# AI Chat

AI Chat is NeoMind's conversational interface — tell it what you want in natural language, and the LLM understands intent, calls tools, and returns results. It can query device state, create rules, build dashboards, read/write workspace files, edit images, and trigger notifications.

The problem it solves: **you don't need to memorize any CLI commands, API paths, or UI navigation**. A request like "check the machine-room temperature and create an alert rule if it exceeds 35°C" used to require visiting the Devices page and the Rules page separately — now it's one sentence, because Chat is wired to the exact same toolset as the CLI and API (see [Built-in Tools Reference](#built-in-tools-reference)).

## Prerequisites

- At least one [LLM backend](./2-configure-llm.md) configured (NeoMind Built-in Engine, Ollama / llama.cpp, or cloud provider)
- At least one [device](./3-onboard-device.md) onboarded (otherwise Chat is limited to general Q&A and host workspace tasks)
- Account role **User** or **Admin**:
  - `Viewer` accounts cannot send chat messages or open chat WebSockets
  - Host tools (`shell`, `file_*`, `image_edit`) require **Admin**

## Interface Overview

Click **AI Chat** (chat icon) in the left nav to open the conversation view:

<img src="https://resources.camthink.ai/NeoMind/v150/chat-empty-guide.png" alt="AI Chat main interface — session list, welcome page, suggested questions, input box" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The interface has three areas:

| Area | Description |
|------|-------------|
| **Left · Session List** | Manage multiple sessions (create / switch / search / rename / delete). Each session has independent context |
| **Center · Conversation** | Displays messages, collapsible round-based execution timeline, structured reply attachments, and AI replies (clicking an attachment opens the split side-inspector on desktop) |
| **Bottom · Input Area** | Image upload (up to 8 images), `@` inline mentions & `/` slash-skills, compact model picker, truthful context usage ring, and send button |

A new session initially shows **suggested questions** (e.g. "Check current online device status") — click to quickly start a conversation without typing.

## Collapsible Execution Timeline & Tool Call Mechanism

When you send a message, the AI doesn't answer blindly — it **understands intent → selects tools → executes → synthesizes results**, rendered as a **collapsible round-based execution timeline**:

<img src="https://resources.camthink.ai/NeoMind/v150/chat-conversation.png" alt="AI Chat conversation — collapsible execution timeline and structured response" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

1. **Understand intent & Thinking process**: A collapsible "Thinking process" summary above the reply lets you inspect reasoning steps on demand.
2. **Collapsible execution timeline**: Each tool call round (such as `device list`) appears as a compact timeline item with status (green ✓ on success, red on error). Click to expand arguments and output summaries without cluttering the prose.
3. **Synthesize answer & structured attachments**: The final response summarizes findings in natural language and attaches **Structured Reply Attachments** underneath (see [Structured Reply Attachments & Side-Inspector v2](#structured-reply-attachments--side-inspector-v2)).

:::note Multi-round tool call cap
Complex requests may chain multiple tool call rounds (default cap 30 rounds per turn; timeouts and defaults are configurable in **Settings → AI & Capabilities → Agent & Memory**).
:::

## `@` Inline Mentions & `/` Slash-Skill Single-Shot Workflow

The composer provides two fast inline triggers (also clickable directly via the `@` and `/` toolbar buttons):

<img src="https://resources.camthink.ai/NeoMind/v150/chat-mentions-skills.png" alt="AI Chat composer — @ inline mentions and / slash-skill picker" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### `@` Inline Entity Mentions

Type `@` (or click the `@` button) to open the mention picker and filter across devices, extensions, rules, transforms, agents, dashboards, and more. Selecting an entry embeds a rich chip inline, and the backend resolves exact entity IDs on send — preventing duplicate-name ambiguity.

### `/` Slash-Skill Single-Shot Workflow

Type `/` (or click the `/` button) to open the Skill selector with **All / User / Builtin** filter tabs (plus a shortcut to create a new Skill). Picking a Skill attaches it as a **single-shot chip** above the composer:

- Its instructions guide that request when sent
- It clears automatically afterward so unrelated follow-up turns stay unaffected

## Structured Reply Attachments & Side-Inspector v2

Whenever the AI inspects, creates, or modifies a device, rule, dashboard, agent, skill, or workspace file, tiered **Structured Reply Attachments** appear beneath the assistant message:

- **Entity cards**: Show kind accent, label, action badge (`Created`, `Updated`, `Inspected`, etc.), and a quick **Mention (`@`)** button.
- **Desktop Side-Inspector v2**: Click any attachment to slide open a split pane beside the chat thread (full-screen dialog on `< 768px` mobile) and inspect live metrics, rules, or agents.
- **Workspace file preview & download (Admin-only)**: `file_read`, `file_write`, `file_edit`, and `image_edit` attachments support text preview, copy, and download.

## Interactive Bulk-Delete Confirmation Card

When you ask the AI to delete multiple resources at once (e.g. "delete all test devices" or "remove these 5 old rules"), the safety guardrail renders an interactive **Bulk-Delete Confirmation Card** above the composer:

- Lists every target resource scheduled for removal
- Lets you explicitly confirm or cancel in one click to prevent accidental deletions

## Built-in Tools Reference

Tools callable from AI Chat fall into three groups: **domain tools** (covering NeoMind modules), **general built-in tools** (memory, skills, vision, web search, and host file/image tools), and **extension tools** (registered by installed extensions).

| Tool | Group | RBAC | What it does | Typical arguments / notes |
|------|-------|------|--------------|---------------------------|
| `device` | Domain | User / Admin | List devices, read latest telemetry, query history, send control commands, write metrics | `{"action":"latest","device_id":"sensor-01"}`, `control`, `history` |
| `rule` | Domain | User / Admin | Create / enable / disable / explain / delete automation rules | `{"action":"create","json":"<rule JSON>"}` |
| `agent` | Domain | User / Admin | Preview plan / create / inspect / dry-run / invoke AI Agents | `{"action":"list"}`, `plan-preview`, `invoke` |
| `message` | Domain | User / Admin | Send in-app messages / alerts, manage notification channels | `{"action":"send","title":"High temp","content":"Machine #3 at 38°C"}` |
| `transform` | Domain | User / Admin | Create / test / manage data transforms | `{"action":"list"}`, `{"action":"create","js_code":"..."}` |
| `push` / `dashboard` / `extension` / `system` | Domain | User / Admin (some config is Admin) | Data push targets, dashboards & snapshots, extension management, system info | By action + parameters |
| `shell` | Built-in host | **Admin only** | Run any `neomind <domain> <action>` CLI command directly | `{"command":"neomind device list"}` |
| `file_read` | Built-in host | **Admin only** | Windowed/searched reads of regular text files and directories (enforces secret denylist; also reads `$cached:` digests) | `path`, `query`, `offset` |
| `file_write` | Built-in host | **Admin only** | Write text files inside allowed workspace directories (rejects binary images; supports `expected` staleness guard) | `path`, `content` |
| `file_edit` | Built-in host | **Admin only** | Targeted string replacement in text files (with `expected` staleness guard) | `path`, `old_string`, `new_string` |
| `image_edit` | Built-in host | **Admin only** | Crop, annotate boxes/text, and process images, returning `/api/images/...` outputs | `image`, `operations` |
| `web_search` | Built-in | User / Admin | Search the web via the provider configured in **Settings → AI & Capabilities → Web Search** (Bocha / Tavily / Brave / SearXNG) | `query` |
| `web_fetch` | Built-in | User / Admin | Fetch external web pages as grounding for answers | `url` |
| `skill` | Built-in | User / Admin | Search / load operation guides on demand | `{"action":"search","query":"create rule"}` |
| `memory` | Built-in | User / Admin | Read and write cross-session memory (`USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md`) | `{"action":"add","target":"user","content":"Prefers Celsius"}` |
| `vision` | Built-in | User / Admin | Analyze images and locate pixel coordinates (requires vision model or companion VLM) | Triggered with uploaded or `$cached:` images |
| Extension tools (e.g. `yolo-video:detect`) | Extension | User / Admin | Call extension commands (YOLO detection, OCR, weather, etc.) | Per extension definition |

:::info Domain Tools, `shell`, and RBAC Enforcement
- **Domain tools match CLI**: Domain tools convert internally into `neomind <domain> <action>` commands, giving Chat and CLI exact parity.
- **RBAC guards**:
  - `Viewer` accounts are read-only and blocked from Chat (HTTP send and WebSocket)
  - `User` accounts can run domain tools, memory, skills, and `web_search`
  - Host tools (`shell`, `file_read`, `file_write`, `file_edit`, `image_edit`) are **Admin only**
:::

## Compact Model Picker & Multi-Backend Switching (Including Built-in Engine)

Use the model picker in the composer toolbar to switch the active LLM backend for the current session:

<img src="https://resources.camthink.ai/NeoMind/v150/chat-model-picker.png" alt="Compact model picker — 3-state health dots, 0ms hover header, vision badge" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **Built-in Engine**: NeoMind's integrated local inference engine (llama.cpp / RKLLM runtime) works out of the box with zero external setup — see [Configure LLM Backend](./2-configure-llm.md)
- **Ollama / llama.cpp & Cloud models**: Local models like `qwen3.5:4b`, or cloud providers such as DeepSeek, Qwen Cloud, OpenAI, and Anthropic
- **Compact desktop picker highlights**:
  - **3-state health dots**: Green (healthy), red (offline/unhealthy), or neutral (unknown) indicators on both the trigger and every option
  - **0ms hover header**: Hovering any backend option immediately updates the picker header with live status and latency details
  - **Vision capability badge**: Multimodal-capable models display a Vision icon; on mobile, tapping the selector opens a full-height bottom sheet

## Multimodal (Up to 8 Images & Companion VLM Fallback)

Click the **image upload** button (or paste / drag-and-drop images) in the composer to ask questions about images:

- **8-image attachment cap**: Supports PNG / JPG / JPEG / WebP (backend also accepts GIF / BMP / TIFF), up to **8 images** per message
- **Vision Companion fallback**: Even with a text-only chat model (like `qwen3.5:4b` or DeepSeek-V3), image uploads stay active whenever a local **Vision Companion VLM** is running:
  - NeoMind delegates visual inspection to the companion VLM
  - Its findings are passed back to your primary model to compose the answer

:::warning When no vision model is available
If neither the active model nor a running companion VLM supports vision, the upload button is disabled with a hint to configure or pull a vision model (e.g. `qwen3-vl` or `llava` in Ollama).
:::

Typical use cases:

| Upload Content | How to Ask | Backend Call |
|----------------|------------|--------------|
| Field photo | "What objects are in this image?" | Vision model / companion VLM or YOLO extension |
| Camera snapshot | "Read the digits on this meter and highlight them" | Vision locate + `image_edit` / OCR extension |
| Surveillance frame | "Identify the faces in this frame" | Face recognition extension |

## Chat vs Agent: Two Modes

NeoMind's AI has two runtime shapes — easy to confuse at first:

| Dimension | **AI Chat (this doc)** | **AI Agent (autonomous)** |
|-----------|------------------------|---------------------------|
| Trigger | You send a message, real-time | Scheduled (Cron / Interval) or event-driven |
| Context | Conversation history + cross-session memory | Bound Agent data inputs/outputs + memory system |
| Best for | Ad-hoc queries, debugging, troubleshooting | Long-running monitoring, AI metric write-backs, event response |
| Configured in | Just open Chat | Create from the Agents tab |

For detailed agent configuration, see [AI Agent](./6-ai-agent.md). For automation rules, see [Automation Rules](./7-automation-rules.md).

## Session Management & Cross-Session Memory

- **Multiple sessions**: Each has independent context. Switch, rename, or delete sessions from the left sidebar.
- **Cross-session memory**: After each substantive exchange, NeoMind runs a background LLM pass to extract **up to 3** reusable facts into disk-backed markdown files:
  - `[user]` facts (preferences, habits, identity) → `data/memory/USER.md` (2000-char limit by default)
  - `[knowledge]` facts (device aliases, locations, naming conventions) → `data/memory/KNOWLEDGE.md` (3000-char limit by default)
  - `[procedures]` facts (SOPs, playbooks, troubleshooting notes) → `data/memory/PROCEDURES.md` (3000-char limit by default)

  Inspect limits and contents in **Settings → AI & Capabilities → Agent & Memory** (and **Agents → Memory**).
- **History persistence**: Sessions persist in `sessions.redb` across restarts; long threads load the latest page first and fetch older pages on scroll.

## Truthful Context Ring & Auto-Resume Compaction

The **context usage ring** beside the composer tracks how much of the model's context window is occupied:

- **Honest breakdown**: Hover to see token usage across system prompt, tool definitions, and history (labeled as estimated if exact counts are pending); turns amber at 70% and red at 90%.
- **Auto-compaction & auto-resume**:
  - The backend automatically compacts earlier turns past 60% usage while keeping your most recent messages verbatim
  - If compaction runs in the background or the page reconnects mid-compaction, the UI stays synchronized and resumes once complete
- **Manual controls**: The hover card provides **Compact** and **Clear** buttons for immediate manual control.

## Mobile Experience (2-Line Compact Composer)

<img src="https://resources.camthink.ai/NeoMind/v150/chat-mobile.png" alt="AI Chat on mobile — full-screen conversation and 2-line compact composer" style={{width: '50%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

On mobile (`< 768px`), AI Chat switches to full-screen conversation mode:

- The session list opens from the top-left menu drawer
- The bottom bar collapses into a **2-line mobile composer** keeping image upload, `@` mentions, `/` skills, model picker, and send ergonomic without crowding the viewport
- Tapping an attachment opens a full-screen detail dialog

## Chat from Telegram / Feishu (IM Bridges)

Beyond the web UI, NeoMind can connect to **Telegram** or **Feishu** so you can chat with the AI right inside your IM — device queries and control work just like the web app.

**Step 1: create bot credentials**

- **Telegram**: find [@BotFather](https://t.me/BotFather) → `/newbot` → copy the Bot Token (e.g. `123456789:AAxxx…`)
- **Feishu**: create a custom app on the [Feishu Open Platform](https://open.feishu.cn/), grab the `App ID` and `App Secret`, and enable "receive messages"

**Step 2: add the bridge in NeoMind**

Go to **Settings → Devices & Channels → IM Channels**, pick the platform, and fill in the credentials:

| Platform | Required fields |
|----------|-----------------|
| Telegram | Bot Token (optional custom API Base for proxy / private gateway) |
| Feishu | App ID + App Secret (for international Lark switch domain to `open.larksuite.com`) |

The bridge starts automatically once saved.

**Step 3: pair via invite & manage**

IM bridges are **invite-only** — send `/start <pairing token>` to your bot from Telegram/Feishu (get the token from IM Channels). Manage allowlists and reset chat session contexts (`POST /api/im-bridges/:id/sessions/:chat_id/reset`) in **IM Channels**; bridge system notices (pairing feedback, queued/processing status, and session reset confirmation) automatically match the chat's language (English or Chinese).

:::note Not the same as notification channels
The Telegram / Feishu entries in [Notification Channels](./8-notifications.md) are **one-way alert delivery**; an IM bridge is **two-way conversation**. Both are independent and can be used together.
:::

## Authoring Skills from Chat & Live Linter (`v1.5.0+`) {#distill-sessions-into-skills--live-linter-v150}

- **LLM-authored Skills from Chat**: After resolving a workflow or troubleshooting session in Chat, ask the assistant directly to save the verified steps as a reusable Skill. NeoMind extracts the successful tool trajectory (pruning failed retries across context compaction) so the LLM authors a clean, credential-safe `.md` guide.
  - Quality depends on the model's multi-step summarization: 1.7B-class local models succeed only sometimes, so prefer `Spark-X2.6-4B` / `Qwen3.5-4B` or a cloud model, and review lint results in the Skills panel before saving
- **Live Linter, Match Tester, Usage Hits & Import/Export**: Manage skills in [AI Agent → Skills](./6-ai-agent.md#skills-management-agents--skills):
  - **Live static check**: The editor validates via `POST /api/skills/validate`, blocking plaintext credential leaks while surfacing discoverability and CLI syntax hints
  - **Usage hits**: The list shows per-skill hit counts and last-used timestamps (persisted in `data/skills/.usage.json`)
  - **Match Tester & Import/Export**: **More (`⋯`) → Match Tester** previews ranking scores, matched keywords/phrases, and `anti_triggers` exclusions, with `.md` / `.zip` bulk import/export

## Next Steps

- [AI Agent](./6-ai-agent.md) — Upgrade from interactive chat to autonomous AI Agents and Skills management
- [Automation Rules](./7-automation-rules.md) — Create rules via Chat and inspect trigger explanations
- [Extensions](./9-extensions.md) — Add vision / OCR capabilities to AI

---

*Last updated: 2026-12-14*
