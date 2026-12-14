---
description: "NeoMind REST API reference: OpenAPI spec and tooling (Scalar console / code generation / Apifox import), auth (JWT + API Key), unified response format, main endpoint groups (devices / dashboards / rules / agents / messages / extensions / data-push / LLM backends), public endpoints, error format."
keywords: [NeoMind, REST API, OpenAPI, Swagger, HTTP, JWT, API Key, code generation]
tags: [NeoMind, Developer Guide]
sidebar_label: "REST API Reference"
---

# REST API Reference

The NeoMind backend serves a REST API on Axum. This page is an **integrator's overview**: OpenAPI spec and tooling, base URL, auth, unified response format, and endpoint groups by business domain.

## Entry Points

| Item | Value |
|------|-------|
| Base URL | `http://<SERVER_IP>:9375/api` |
| Interactive API console | `http://<SERVER_IP>:9375/api/docs` (Scalar — browse and debug) |
| OpenAPI 3 spec | `GET /api/docs/openapi.json` (as of 1.5.0: `393` `paths()` operations / `384` `#[utoipa::path]` annotations across `306` unique paths, `149` schemas, `38` tags) |
| Machine-readable route list (with auth classes) | `GET /api/docs/routes.json` |
| Endpoint definitions (source) | `crates/neomind-api/src/server/router.rs` |
| Default port | 9375 (override with `--port` or the `NEOMIND_PORT` env var) |

> **Every endpoint path starts with `/api`.** The endpoint lists below omit the `/api` prefix.

## OpenAPI Spec & Tooling

As of **0.9.24** (the 0.9.x line is the legacy platform version line — the current line is 1.5.0; same for the version notes below) the OpenAPI 3.0 spec covers **every** REST operation — all non-wildcard operations carry full annotations (the other 4 are wildcard routes; see "Honest limits" below), all schemas are registered and every `$ref` resolves (as of 1.5.0: `393` `paths()` operations / `384` `#[utoipa::path]` annotations across `306` unique paths, `149` schemas). You can import the spec into any standards-compliant tool or generate a typed client directly.

### Download the spec

```bash
curl -o neomind-openapi.json http://<SERVER_IP>:9375/api/docs/openapi.json
```

~230 KB. A CI drift test guards it: every annotated path must actually exist in the router, so the spec cannot silently rot.

### The online console (Scalar)

Open `/api/docs` in a browser — nothing to install:

1. The left tree groups endpoints by domain tag (devices, rules, agents, dashboards … 38 groups); expand any endpoint to see its parameters, request-body schema and documented response codes;
2. Click an endpoint → **Try it out** → fill in parameters/body → **Execute**; the real response (headers and timing included) appears on the right;
3. **Auth**: the spec itself embeds no security definitions (auth classes are in the table below; the per-endpoint authority is `routes.json`). When debugging protected endpoints, add the header manually — in the console's parameter area add `X-API-Key: <your key>` (or `Authorization: Bearer <jwt>`) to the request;
4. The console's top-right corner exports the spec file (OpenAPI JSON).

### Import into Apifox / Postman

**Apifox**:

1. Project settings → **Import Data** → choose **OpenAPI/Swagger**;
2. Use URL mode with `http://<SERVER_IP>:9375/api/docs/openapi.json` (or the file downloaded above);
3. All endpoints, request-body structures and enums arrive ready; put `X-API-Key` into an Apifox environment variable for bulk auth.

**Postman**: Import → paste the URL or drop the file — same result.

### Generate a typed client

```bash
# Once
npm install @openapitools/openapi-generator-cli -g

# TypeScript + axios
openapi-generator-cli generate \
  -i neomind-openapi.json -g typescript-axios -o src/api-generated

# Python
openapi-generator-cli generate \
  -i neomind-openapi.json -g python -o ./neomind-client
```

The output includes per-endpoint functions and full request/response typings (enums and required constraints included). React projects can use [orval](https://orval.dev/) (`npx orval --input neomind-openapi.json --output src/api.ts --client axios`) to generate React Query hooks.

### Auth-class quick reference (from routes.json)

| Class | Meaning | Header |
|-------|---------|--------|
| `public` | No auth | none |
| `jwt-or-api-key` | Web session **or** API Key | `X-API-Key: <key>` or `Authorization: Bearer <jwt>` |
| `jwt-only` | Admin JWT only — **API Keys not accepted** | `Authorization: Bearer <jwt>` |
| `webhook` / `ws` / `debug` | Special channels (signature check / WebSocket upgrade) | see the endpoint |

Unsure about an endpoint? Every entry in `GET /api/docs/routes.json` carries `method`, `path` and `auth`.

### Honest limits (what the spec does not contain)

- **4 wildcard routes** (`GET /api/images/*path`, `GET /api/docs/*rest`, `GET /api/extensions/:id/assets/*asset_path`, `ANY /api/share/:token/proxy/*path`) cannot be expressed as OpenAPI path templates — they exist only in `routes.json`;
- **Auth metadata** is not embedded in the spec (use the table above);
- **Long-running endpoints** (`builtin-llm/download`, `upload-model`, `import-local`) can hold a connection for minutes to tens of minutes — give generated clients a dedicated timeout.

## Authentication

Two schemes:

### 1. JWT (User Session)

Default for the Web UI:

```
POST /api/auth/login    { "username": "...", "password": "..." }
→ returns a JWT
Subsequent requests add the header:
  Authorization: Bearer <jwt>
```

### 2. API Key (Programmatic)

For scripts / 3rd-party integrations:

- Generate a key under **Settings → API Keys**
- Send the header on every request:

```
X-API-Key: <key>
```

API Keys are independent of user sessions and can be scoped and set to expire.

### 3-Role RBAC Model (`Admin` / `User` / `Viewer`)

NeoMind enforces three access tiers in `crates/neomind-api/src/server/router.rs`:

- **`Admin`**: full access; exclusively owns high-privilege routes (extension install/uninstall/config, LLM backend mutations & activation, built-in LLM model/runtime control, system self-upgrade, retention mutation, skill writes, IM bridges, user admin, etc.); API keys must carry wildcard `*`
- **`User`**: standard operational read/write & execution (devices, dashboards, rules, agents, messages, chat sessions, read-only skill matching, etc.)
- **`Viewer`**: read-only access to protected resources; mutations and device actuation are blocked, while read-only `POST` validation/preview endpoints (`/agents/plan-preview`, `/agents/validate-cron`, `/agents/validate-llm`, `/skills/match`, `/skills/validate`, `/mentions/resolve`, and `/agents/:id/executions/details`) remain allowed

### Public Endpoints (No Auth)

A handful of endpoints are open:

- `/api/health` / `/health/status` / `/health/live` / `/health/ready`
- `/api/metrics` (Prometheus text-format runtime metrics: HTTP request counters, EventBus dropped events, uptime and version — point a Prometheus scraper at it)
- `/api/system/network-info`
- `/api/auth/status` / `/auth/verify`
- `/api/auth/login` / `/auth/register`
- `/api/setup/*` (first-run wizard)
- `/api/llm-backends/types`
- `/api/messages/channels/types`
- `/api/extensions`
- `/api/capabilities` / `/capabilities/:name`
- `/api/tools`

## Unified Response Format

### Success

```json
{
  "success": true,
  "data": { /* business payload */ },
  "meta": { /* optional: pagination / count / timestamps */ }
}
```

**Integration note**: the CLI wraps an extra `data` layer — integrators extracting from `data.data` should be aware. The raw HTTP response is as shown above.

### Failure

```json
{
  "success": false,
  "error": {
    "code": "DEVICE_NOT_FOUND",
    "message": "Device with id 'xxx' not found"
  }
}
```

HTTP status codes follow convention: 4xx client errors, 5xx server errors. Pull the human-readable text from `error.message`.

> **Unified error envelope since 0.9.24**: Auth failures (401/403) and rate-limiting (429) previously returned a different shape (`error` as a plain string without `success`); they now match the envelope above with `code` set to `UNAUTHORIZED`, `FORBIDDEN`, or `RATE_LIMITED`. A single deserializer handles every error path. Rate-limited responses also include a `Retry-After` header.

## Field Naming Convention

> **Important gotcha**: the backend returns **snake_case** (e.g. `data_source`), the frontend uses **camelCase** (e.g. `dataSource`). The frontend converts dashboard API responses via `web/src/store/persistence/types.ts::fromDashboardDTO()`. When you parse the JSON yourself as an integrator, trust the backend's snake_case.

> This page targets integrators and script authors. UI-level operations live in the [User Guide](../user-guide/1-install-setup.md).

## Main Endpoint Groups

### Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/login` | Login, get JWT |
| POST | `/auth/register` | Self-service registration (disabled by default; an admin can enable it in settings. Registrants get the regular user role — the first admin is created via `/setup/initialize`) |
| GET | `/auth/status` | Current auth status |
| GET | `/auth/verify` | Verify JWT validity |

### Devices

| Method | Path | Description |
|--------|------|-------------|
| GET | `/devices` | List devices |
| POST | `/devices` | Create device (requires `connection_config: {}` even if empty). **Note upsert semantics**: if `device_id` already exists, its name and config are **replaced**, and the response includes `updated_existing: true` to indicate an overwrite |
| GET | `/devices/:id` | Device detail (metrics + commands; `status` is **four-state**: `online` / `connectedIdle` / `offline` / `disconnected`, alongside an independent `transport_connected` boolean) |
| GET | `/devices/:id/current` | Current values for all device metrics |
| PUT | `/devices/:id` | Update device. `offline_timeout_secs` tri-state: **absent** = keep current, `null` = clear override (fall back to template/global), number = set (30–86400 seconds) |
| DELETE | `/devices/:id` | Delete device |
| GET | `/devices/:id/telemetry` | Device telemetry history — see [Telemetry query contract](#telemetry-query-contract) |
| GET | `/telemetry` | Cross-device telemetry query (`?source=&metric=&start=&end=&limit=&offset=`; `offset` skips the newest N items for server-side pagination; the response carries an exact `total_count`) |
| POST | `/devices/:id/command/:command` | Send command (body is the params object, e.g. `{"offset": 1}`) |
| POST | `/devices/:id/webhook` | Push data via webhook (no auth) |
| GET | `/device-types` | List device types |
| POST | `/device-types` | Create device type |
| GET | `/devices/drafts` | Pending drafts (auto-discovered) |
| POST | `/devices/drafts/:id/approve` | Approve a draft |

### Telemetry query contract

Query parameters for `GET /devices/:id/telemetry` (timestamps are always **Unix seconds**):

| Parameter | Semantics |
|-----------|------------|
| `metric` | A specific metric; omit for all metrics of the device |
| `start` / `end` | Time window (seconds). **`hours=N`** (1–720) derives the window when `start` is absent (honored since 0.9.24; previously ignored) |
| `aggregate` | `avg` / `min` / `max` / `sum` / `last` — **the `value` field reflects the requested function** (since 0.9.24; previously always avg); unknown values return 400; the raw fields (min/max/sum/count) always ride along |
| `limit` | Points per page, 1–5000, default 100 |
| `offset` | Skip the newest N points (offset pagination) |
| `cursor` | Cursor pagination: the previous page's oldest timestamp; the next page returns **strictly older** points (no boundary duplicates). `pagination.next_cursor` being `null` in the response means last page (short-page signal) — stop paginating |
| `history=true` | Access to a **deleted device's** archived data — an unknown device 404s here (consistent with `/devices/:id`); this flag reads the archive |
| `bucketed` | Server-side downsampling; returns at most `limit` evenly-spaced points for charts |

> **Polling note for integrators**: when a device is deleted by another client (CLI, second session), this endpoint changes from 200+empty to 404 — pollers should handle 404 and stop polling that device, or switch to `history=true` for the archive.

`GET /telemetry` (cross-device) additionally supports `count` for `aggregate`; unknown values are likewise a 400.

### Dashboards

| Method | Path | Description |
|--------|------|-------------|
| GET | `/dashboards` | List dashboards |
| POST | `/dashboards` | Create dashboard |
| GET | `/dashboards/:id` | Dashboard detail |
| PUT | `/dashboards/:id` | Update dashboard (including layout) |
| DELETE | `/dashboards/:id` | Delete dashboard |
| GET | `/dashboards/:id/snapshot` | Get a dashboard data snapshot |
| POST | `/dashboards/:id/share` | Generate a share link (with expiration) |
| GET | `/share/:token` | Access a shared dashboard (no auth) |
| GET | `/share/:token/snapshot` | Get a shared dashboard data snapshot (no auth) |

### Rules

| Method | Path | Description |
|--------|------|-------------|
| GET | `/rules` | List rules |
| POST | `/rules` | Create rule — **JSON body** (name / trigger / condition / actions) |
| GET | `/rules/:id` | Rule detail |
| PUT | `/rules/:id` | Update rule |
| DELETE | `/rules/:id` | Delete rule |
| POST | `/rules/:id/test` | Dry-run the rule (no real action) |

> **Rules use JSON format** (not a DSL string). Example POST body:

```json
{
  "name": "High Temp Alert",
  "trigger": { "trigger_type": "data_change" },
  "condition": { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
  "actions": [ { "type": "notify", "message": "Too hot" } ]
}
```

Condition types: `comparison` / `range` / `logical`. Action types: `notify` / `execute` / `trigger_agent`. Trigger types: `data_change` / `schedule` / `manual`.

### Agents (V2)

| Method | Path | Description |
|--------|------|-------------|
| GET / POST | `/agents` | List / create agents |
| GET / PUT / DELETE | `/agents/:id` | Get / update / delete an agent |
| GET | `/agents/tools` | List tools available to agents |
| GET | `/agents/schema` | Get agent configuration schema |
| POST | `/agents/plan-preview` / `/agents/test-preview` | Preview execution plan / test-run preview before creation |
| POST | `/agents/validate-cron` / `/agents/validate-llm` | Validate cron expression / LLM backend availability |
| POST | `/agents/:id/status` | Control execution (body `{"status": "active"}` / `"paused"`) |
| POST | `/agents/:id/execute` / `/agents/:id/invoke` | Trigger execution / synchronous invoke |
| POST | `/agents/:id/dry-run` / `/agents/:id/test` | Dry-run (no persisted side effects) / test run |
| GET | `/agents/:id/explain-last` / `/agents/:id/latest-execution` | Explain last decision / fetch latest execution summary |
| GET | `/agents/:id/executions` / `/agents/:id/executions/:eid` | Execution history list / single execution detail |
| POST | `/agents/:id/executions/details` | Batch fetch execution details |
| GET / DELETE | `/agents/:id/memory` | Read / clear agent memory |
| GET | `/agents/:id/stats` / `/agents/:id/available-resources` | Run statistics / bindable resources |
| GET / POST / DELETE | `/agents/:id/messages` (and `DELETE /agents/:id/messages/:message_id`) | Read / send / clear user messages to an agent |

> **Required fields for create**: `user_prompt` (required), `schedule: {"schedule_type": "..."}` (required). When no resources are bound, also set `execution_mode: "free"`. **Structured output** is supported: pass `output_schema` (a JSON Schema) at creation time and the agent's execution result is constrained to it; `operator_config` configures the execution policy for operator-style agents.

### Skills

| Method | Path | Description |
|--------|------|-------------|
| GET | `/skills` | List built-in and user skills |
| GET | `/skills/:id` | Get skill detail |
| POST | `/skills` | Create a user skill (admin) |
| PUT / DELETE | `/skills/:id` | Update / delete a user skill (admin) |
| POST | `/skills/match` | Match relevant skills against input text |
| POST | `/skills/validate` | Validate skill Markdown and frontmatter |
| POST | `/skills/reload` | Reload skills from `data/skills/` (admin) |

### Builtin LLM

Management endpoints for the platform's built-in (local-model and standalone llama.cpp runtime) LLM service, all under the `/builtin-llm` prefix (**15 endpoints**):

| Method | Path | Description |
|--------|------|-------------|
| GET | `/builtin-llm/status` | Built-in LLM runtime status |
| GET | `/builtin-llm/models` | List available built-in models |
| GET | `/builtin-llm/runtime` | Inspect standalone llama.cpp runtime version and hardware variant |
| DELETE | `/builtin-llm/model` | Delete the current model |
| POST | `/builtin-llm/download` | Download a model (**long task**, see "Honest limits") |
| POST | `/builtin-llm/download/cancel` | Cancel an in-flight download |
| POST | `/builtin-llm/import-local` | Import a local model file (**long task**) |
| POST | `/builtin-llm/upload-model` | Upload a model file (**long task**) |
| POST | `/builtin-llm/activate` | Activate a specific model |
| POST | `/builtin-llm/restart` / `/builtin-llm/stop` | Restart / stop the built-in LLM runtime |
| POST | `/builtin-llm/runtime/check` | Check for standalone llama.cpp runtime updates |
| POST | `/builtin-llm/runtime/variant` | Switch hardware acceleration variant (`cpu` / `cuda` / `vulkan` / `jetson`) |
| POST | `/builtin-llm/runtime/upgrade` / `/builtin-llm/runtime/revert` | Upgrade / revert the standalone llama.cpp runtime |

### LLM Backends

| Method | Path | Description |
|--------|------|-------------|
| GET | `/llm-backends` | List backends |
| POST | `/llm-backends` | Add backend (Ollama / OpenAI / Anthropic / …) |
| GET | `/llm-backends/:id` | Backend detail (includes probed capabilities) |
| PUT / DELETE | `/llm-backends/:id` | Update / delete backend |
| POST | `/llm-backends/:id/activate` / `/llm-backends/:id/test` | Activate backend / test connectivity |
| PATCH | `/llm-backends/:id/capabilities` | Manually override capability (body `{"multimodal": true}` / `false` / `null`, null clears) |
| GET | `/llm-backends/model-capabilities` | Query LiteLLM model capability registry |
| GET | `/llm-backends/ollama/models` | List available models from local Ollama |
| GET | `/llm-backends/llamacpp/server-info` | Inspect external llama.cpp server info |
| POST | `/llm/generate` | One-shot LLM generation (no chat session created) |

### Sessions (Chat)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/sessions/:id/history` | Session history messages, paginated (contract below) |
| POST | `/sessions/:id/compact` | Compact the session's context immediately (bypasses the 60% auto threshold — force semantics). Returns `{summarizedMessages, newUpToIndex, fallbackUsed}`; if the summary model is unavailable a deterministic fallback digest is written rather than failing |
| POST | `/sessions/:id/clear` | Clear the session's history and reset any stored summary (the session itself is kept). "Start over" without deleting the session |

> **History pagination contract (0.9.24+)**: page backwards with `?limit=N&before=<cursor>`, where `before` is the raw index of the oldest record of the previous page; responses include `total` and `has_more`. Page boundaries are fragment-guarded — the start of each page walks back to the last `user` message, so one turn (1 user + 3 assistant records) is never split mid-turn. Omitting the params returns the full history; old clients need no changes.

> **Compaction config (1.1.1+)**: `GET/PUT /api/settings/agent` gains a `summary_instance_id` field — the LLM instance ID used for conversation compaction; `null` (or omitted) means each session's own model. On PUT, sending `null` clears it explicitly; omitting the field leaves it unchanged.

### Messages

| Method | Path | Description |
|--------|------|-------------|
| GET | `/messages` | Message list |
| GET | `/messages/channels` | List notification channels |
| POST | `/messages/channels` | Add a channel (webhook/email/telegram/wecom/dingtalk/slack/feishu) |
| PUT | `/messages/channels/:name` | Update channel |
| DELETE | `/messages/channels/:name` | Delete channel |
| POST | `/messages/channels/:name/test` | Test channel delivery |
| POST | `/messages` | Send a message manually |

### Extensions

| Method | Path | Description |
|--------|------|-------------|
| GET | `/extensions` | List installed extensions |
| GET | `/extensions/types` | Enumerate extension types |
| POST | `/extensions/sync` | Scan the extensions directory and install (sync) |
| GET | `/extensions/:id` | Extension detail |
| GET | `/extensions/:id/health` | Health check |
| GET | `/extensions/:id/commands` | List extension commands |
| POST | `/extensions/:id/command` | Execute an extension command |
| GET | `/extensions/:id/components` | Dashboard components provided by the extension |
| GET / WS | `/extensions/:id/stream` | Extension stream session (Push-mode real-time frames; see [Realtime API](#realtime-api)) |

> **Marketplace component install** (`POST /frontend-components/market/install`, since 0.9.24): failures return real 4xx/5xx (component not found, marketplace unreachable, …) instead of HTTP 200 wrapping `success:false` — clients branching on status codes are now reliable.

### IM Bridges

| Method | Path | Description |
|--------|------|-------------|
| GET / POST | `/im-bridges` | List / create IM bridge configurations (admin) |
| DELETE | `/im-bridges/:id` | Delete an IM bridge (admin) |
| GET / POST | `/im-bridges/:id/invites` | List / create binding invite tokens (admin) |
| DELETE | `/im-bridges/:id/invites/:token` | Revoke an invite token (admin) |
| GET / DELETE | `/im-bridges/:id/allowlist` (and `DELETE /im-bridges/:id/allowlist/:chat_id`) | View / remove chat allowlist entries (admin) |
| GET | `/im-bridges/:id/sessions` | List bridge sessions (admin) |
| POST | `/im-bridges/:id/sessions/:chat_id/reset` | Reset a bridge session context (admin) |

### Mentions & Operations

| Method | Path | Description |
|--------|------|-------------|
| GET / POST | `/mentions/search` / `/mentions/resolve` | `@` mention search and entity resolution (devices / agents / extensions, etc.) |
| GET | `/operations` / `/operations/:id` (and `/v1/operations*`) | List async operations and inspect single operation progress/result |

### Data Push

| Method | Path | Description |
|--------|------|-------------|
| GET | `/data-push` | List push targets |
| POST | `/data-push` | Create a push target (Webhook or MQTT) |
| GET | `/data-push/:id` | Detail |
| PUT | `/data-push/:id` | Update |
| DELETE | `/data-push/:id` | Delete |
| POST | `/data-push/:id/test` | Push once as a test |
| POST | `/data-push/:id/start` | Start |
| POST | `/data-push/:id/stop` | Stop |
| GET | `/data-push/:id/logs` | Delivery logs |

### Settings, Retention Storage & System

| Method | Path | Description |
|--------|------|-------------|
| GET / PUT | `/settings/retention` | Query / update retention policy (includes `storage` shard and legacy byte usage breakdown) |
| POST | `/settings/retention/cleanup` | Trigger immediate retention cleanup of expired data and shards (admin) |
| GET / PUT | `/settings/web-search` | Read / update web search provider and encrypted API keys (admin) |
| POST | `/settings/web-search/test` | Probe live web search connectivity with saved settings (admin) |
| GET | `/stats/system` | System runtime and disk usage summary |
| POST | `/stats/data-dir/refresh` | Manually refresh `data/` directory byte usage |
| GET | `/telemetry/stats` | Telemetry storage statistics (shards and series overview) |
| GET | `/system/network-info` | Network info (MQTT / webhook endpoints) |
| GET / POST | `/system/upgrade/check` · `/system/upgrade` · `/system/upgrade/status` | Check for updates / start server self-upgrade / poll upgrade status (paired with `SystemUpgradeProgress` events) |
| GET | `/metrics` | Prometheus text metrics (public): HTTP request counters, uptime, event-bus drop counters |

## Realtime API

In addition to REST, NeoMind exposes:

- **WebSocket**: `ws://<host>:9375/api/events/ws` — dashboard live data, device state changes
- **SSE**: `GET /api/events/stream` (Server-Sent Events) — same event stream over plain HTTP
- **MQTT**: connect directly to `mqtt://<host>:1883` and subscribe to device topics

### Extension Stream (`/api/extensions/:id/stream`)

Push-mode extensions (video/audio and other continuous-frame outputs) establish a stream session through this WebSocket endpoint. Since **0.9.23**, optional **binary push frames** are supported:

1. The client opts in by sending `{"binary": true}` in the `init` config
2. The server confirms via `session_created.binary`; if unconfirmed, the legacy Text (JSON + base64) format is kept
3. Once enabled, `push_output` frames travel as WS Binary frames, avoiding double base64 encoding overhead. Frame format:

```
[kind u8=1][version u8=1][sequence u64 BE][meta_len u32 BE][meta JSON][payload bytes]
```

`meta` mirrors the Text envelope fields (minus `data`/`sequence`); control messages (`session_created`, `error`, etc.) always travel on Text frames — the WS frame type is the first-level discriminator. Any combination of old/new frontends and old/new servers degrades safely.

The canonical reference for the realtime protocol (WebSocket / SSE) is the frontend implementation: `web/src/lib/events.ts` and `web/src/lib/websocket.ts`. For a real-world Push frame case study, see [Case Study: yolo-video](./case-studies/3-yolo-video-v2.md).

## Related Pages

- [Onboard a Device](../user-guide/3-onboard-device.md) — Webhook ingestion and device model
- [Automation Rules](../user-guide/7-automation-rules.md) · [Data Push](../user-guide/7c-data-push.md) · [Notifications](../user-guide/8-notifications.md)
- [Extensions](../user-guide/9-extensions.md) · [Configure LLM Backends](../user-guide/2-configure-llm.md)
- [Device Type Development](./6-device-type-development.md) · [Extension Development](./7-extension-development.md)

## Error Handling Example

```python
import requests

resp = requests.post(
    "http://host:9375/api/devices",
    json={"name": "sensor", "device_type": "temp", "connection_config": {}},
    headers={"X-API-Key": KEY},
)
data = resp.json()
if not data.get("success"):
    err = data["error"]
    print(f"[{err['code']}] {err['message']}")
else:
    device = data["data"]
```

## Next Steps

- **Full endpoint list**: `crates/neomind-api/src/server/router.rs` — the authoritative route definitions (public / protected / admin)
- Adding a new endpoint → add a handler under `crates/neomind-api/src/`, follow the existing per-module pattern
- Realtime push → WebSocket / SSE (see `web/src/lib/websocket.ts`)

---

*Last updated: 2026-12-12*
