---
description: "NeoMind extension management guide: Settings → AI & Capabilities → Extensions, install/uninstall (.nep), official marketplace, weekly telemetry_shards storage, Agent V2 & extension:<id>:__online integration, Admin RBAC, CLI (with extension logs), and REST API."
keywords: [NeoMind, extension, install, marketplace, telemetry_shards, extension __online, process isolation, crash protection]
tags: [NeoMind, User Guide]
sidebar_label: "Extension Management"
---

# Extension Management

Extensions are NeoMind's **pluggable capability modules** — vision AI, OCR, weather forecasts, industrial protocol bridges, and custom data sources all run as extensions. Each extension executes in an **isolated process** over FFI, so a crash in one extension never brings down the main NeoMind server.

:::tip Navigation & Permissions
- **UI Location**: Starting in v1.5.0, manage extensions under **Settings → AI & Capabilities → Extensions** (legacy `/extensions` and `/plugins` routes redirect here).
- **RBAC**: Installing, uploading `.nep` files, uninstalling, starting/stopping, reloading, and editing config require **Admin** access (regular users are read-only).
:::

## What Are Extensions?

Extensions provide three capability types:

| Capability | Description | Data form | Example |
|------------|-------------|-----------|---------|
| **Metric** | Time-series data written into weekly shards `data/telemetry_shards/YYYY-Www.redb` (with legacy `telemetry.redb` fallback) | Time series | `temperature` from a weather extension |
| **Command** | Callable operations invoked by AI Chat / Agent V2 / API / rules | Input params → JSON output | `detect` from a YOLO extension |
| **Component** | Custom dashboard widgets, or device onboarding tabs contributed via `nav_section: "add-device"` | Rendered in Dashboard or Add Device | Live annotated video player, protocol onboarding tab |

A single extension can declare multiple capabilities (for example, `yolo-video` provides metrics, commands, and a live video widget).

## Official Extensions

The [NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions) repository ships official extensions installable in one click from the built-in marketplace (currently at **2.14.0**, 26 extensions, updated with each repo release):

| Extension ID | Category | Description |
|--------------|----------|-------------|
| `yolo-video` | Vision AI | YOLOv11 real-time object detection on video streams (RTSP/camera), ROI stats & line-crossing |
| `yolo-device-inference` | Vision AI | Automatic YOLOv8 detection bound to NE101/NE301 image streams |
| `image-analyzer` | Vision AI | Image understanding and analysis (lazy-loaded ML models) |
| `face-recognition` | Vision AI | Face detection and recognition |
| `locate-anything` | Vision AI | LocateAnything visual grounding: object detection, phrase & visual grounding |
| `video-vlm` | Vision AI | Real-time VLM semantic understanding of video streams (on-device LFM2.5-VL) |
| `ocr-device-inference` | OCR | Automatic OCR bound to device image streams (SVTR model) |
| `paddle-ocr-v6` | OCR | PP-OCRv6 native ONNX inference (tiny/small/medium tiers) |
| `paddle-ocr-vl` | OCR | PaddleOCR-VL multilingual OCR, table recognition, and key-info extraction |
| `voice-assistant` | Voice | Real-time voice assistant: mic → VAD → ASR → LLM → TTS → speaker |
| `sensevoice-asr` | Voice | SenseVoice-Small speech recognition (ZH/EN/JA/KO/Yue) |
| `cosyvoice-3` | Voice | CosyVoice 3 streaming TTS |
| `moss-tts-nano` | Voice | MOSS-TTS-Nano voice-cloning TTS |
| `voice-edge-tts` | Voice | Edge TTS (sherpa-onnx ZipVoice, CPU streaming synthesis) |
| `stream-player` | Streaming | General video playback: RTSP / RTMP / HLS / local files (FFmpeg) |
| `deepstream` | Streaming | NVIDIA DeepStream bridge: remote video pipelines & event routing (NG4500) |
| `homeassistant-bridge` | Bridge | Home Assistant bridge: entity sync and control |
| `lorawan-bridge` | Bridge | LoRaWAN bridge: ChirpStack/TTN sensor integration with auto-discovery |
| `modbus-bridge` | Bridge | Modbus TCP/RTU: PLCs, power meters, industrial sensors |
| `opcua-bridge` | Bridge | OPC-UA: industrial servers, node browsing, subscriptions |
| `bacnet-bridge` | Bridge | BACnet/IP: building automation device discovery and control |
| `onvif-bridge` | Bridge | ONVIF cameras: IP camera discovery, RTSP streams, PTZ control |
| `uink-rms-bridge` | Bridge | Uink-RMS e-ink displays: registration, telemetry, display delivery |
| `weather-forecast` | Data Source | Real-time weather forecasts (multi-city, OpenWeatherMap) |
| `gym-tracker` | Industry | Gym operations suite: trajectories, heatmaps, member analytics |
| `laya-decision` | Utility | LAYA decision layer — ONNX decision runtime behind `/v1/systemone` sidecar protocol |

> The marketplace index refreshes with each extension repo **release**. For end-to-end walkthroughs, see [Use Cases](../use-cases/1-object-detection.md).

## Interface Overview

Open **Settings → AI & Capabilities → Extensions** to see all installed extensions rendered as clean monochrome Settings cards:

<img src="https://resources.camthink.ai/NeoMind/v150/settings-extensions.png" alt="Settings → AI & Capabilities → Extensions — search bar, monochrome cards, and actions" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The toolbar provides an instant **Search extensions and commands...** input plus three buttons:

| Button | Icon | Purpose |
|--------|------|---------|
| **Refresh** | `RefreshCw` | Re-fetch extension list and status |
| **Upload** | `Upload` | Upload and install a local `.nep` package (Admin only) |
| **Marketplace** | `Globe` | Browse and install official extensions in one click (Admin only) |

Each card shows its monochrome icon, name, version, status (`Running` / `Stopped` / `Error` / `Crashed`), and capability counts. **Click any card** to open its details dialog.

## Installing Extensions

### Method 1: Marketplace (Recommended)

Click **Marketplace** (globe icon) in the toolbar:

<img src="https://resources.camthink.ai/NeoMind/v150/extensions-marketplace.png" alt="Extension marketplace dialog — browse and install official extensions" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

1. Browse or search official extensions (name, version, description, size)
2. Click **Install** to download and install in one click
3. The extension appears in your list and starts automatically

:::tip Platform matching & mirror source
Official `.nep` packages are built per platform (e.g. `weather-forecast-2.14.0-linux_amd64.nep`). Marketplace installs automatically pick the package matching your host platform and ABI version. On restricted networks, switch the marketplace mirror under **Settings → System & Data → Data & Maintenance** (see [System Settings](./12-settings.md)) — takes effect on the next request with no restart.
:::

### Method 2: Web UI Upload

If you have a `.nep` file (custom-built or from [Releases](https://github.com/camthink-ai/NeoMind-Extensions/releases)):

<img src="https://resources.camthink.ai/NeoMind/v150/extensions-upload.png" alt="Upload installation dialog — drag or select a .nep package" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

1. Click **Upload** in the toolbar
2. Drag-and-drop or choose a `.nep` file
3. NeoMind validates manifest, platform binary, and ABI compatibility, then unpacks and starts the extension

### Method 3: CLI

```bash
# Install a local .nep package
neomind extension install /path/to/weather-forecast.nep

# Install from URL
neomind extension install https://github.com/camthink-ai/NeoMind-Extensions/releases/download/v2.14.0/weather-forecast-2.14.0-linux_amd64.nep

# List installed extensions
neomind extension list
```

### Method 4: AI Chat

Ask [AI Chat](./5-ai-chat.md): "Help me install the weather extension" — the LLM guides you through uploading a `.nep` or installing from the marketplace.

## Extension Details & Configuration

**Click any extension card** to open the 5-tab details dialog:

1. **Overview**: Extension ID, version, runtime status (`Running` / `Stopped` / `Error` / `Warning` / `Crashed`), capability counts, description, and ABI version.
2. **Configuration**: Schema-driven inputs (text, password, enum, number, boolean). **Save** validates and hot-reloads; run `neomind extension reload <id>` if startup-only.
3. **Commands**: Inspect exposed commands, fill typed parameter forms, and run test invocations with JSON output.
4. **Metrics**: Query historical trends (`1h` / `24h` / `7d` / `30d`) and live values (`extension:<extension_id>:<metric_name>`).
5. **Logs**: Auto-refreshing (every 3s) process stdout/stderr viewer (2,000-line retention with `ERROR` / `WARN` highlighting).

## Extension Status & Crash Protection

| Status | Icon | Meaning | Trigger |
|--------|------|---------|---------|
| **Running** | Green dot | Running normally | Installed / started / recovered |
| **Stopped** | Gray dot | Stopped | Manual stop / restarting |
| **Error** | Red dot | Crash or load failure | Abnormal exit / init error |
| **Warning** | Yellow dot | Health check warning | Degraded without crashing |
| **Crashed** | Red badge | Auto-restart suspended by crash-loop guard (hover for reason & count) | ≥ 3 consecutive crashes within **50s** cooldown window |

NeoMind isolates every extension in its own process with **auto-restart** (up to 3 attempts, 5s apart), **30s liveness pings** (restarting hung processes), **crash-loop circuit breaking**, and **in-app alerts**. After a crash-loop stop:

```bash
# Inspect crash reason and status
neomind extension info <extension_id>

# Inspect recent process logs
neomind extension logs <extension_id> --lines 100

# Reload after fixing the root cause (missing model, bad API key, port conflict)
neomind extension reload <extension_id>
```

## Using Extension Data

### In Dashboards

- DataSourceId format: `extension:<extension_id>:<metric_name>` (e.g. `extension:weather-forecast:temperature`)
- Extensions shipping dashboard widgets appear under the **Extensions** tab in the component library

### In AI Chat

Ask [AI Chat](./5-ai-chat.md) directly: "Call the weather extension and check if it will rain in Beijing tomorrow."

### In AI Agent V2

In [AI Agent (V2)](./6-ai-agent.md), integrate extensions in two ways:
- **Agent data inputs (Step 1)**: Add an `extension_instance` input (extension ID, operation, params) to fetch data reliably before reasoning, even when tools are `disabled`.
- **Agent tool permissions (Step 2)**: Allow extension commands under `scoped` or `unrestricted` permissions for multi-round tool calls.

### In Automation Rules (Including `extension:<id>:__online`)

[Automation Rules](./7-automation-rules.md) can evaluate extension metrics or monitor **`extension:<id>:__online`** (`1` online / `0` offline) to alert immediately if an extension goes down:

```json
{
  "name": "High-temperature alert",
  "trigger": { "trigger_type": "schedule", "cron": "0 18 * * *" },
  "condition": {
    "condition_type": "comparison",
    "source": "extension:weather-forecast:tomorrow_temp",
    "operator": "greater_than",
    "threshold": 35
  },
  "actions": [
    { "type": "notify", "message": "High-temperature alert tomorrow — prepare for heat" }
  ]
}
```

## Install Integrity & `.nep` Format

- **Marketplace integrity**: Installs verify release SHA-256 checksums; set `NEOMIND_STRICT_PACKAGE_SHA256=1` to reject unsigned packages.
- **Local `.nep` safety**: Local installs block path traversal, zip bombs, and unsafe symlinks.
- **ABI version**: Extensions must match the server **ABI version** (currently v3). See [Extension Development](../developer-guide/7-extension-development.md) for `.nep` packaging.

## CLI Reference

```bash
# Listing & marketplace
neomind extension list                              # List installed extensions
neomind extension list -v                           # Detailed metrics / commands
neomind extension market-list [search]              # Search marketplace extensions
neomind extension market-install <extension_id>     # Install from marketplace

# Install / uninstall / validate
neomind extension validate ./my-ext.nep -v          # Validate .nep before installing
neomind extension install <path-or-url>             # Install local path or URL
neomind extension uninstall <extension_id> --yes    # Uninstall

# Details, status, logs, and commands
neomind extension info <extension_id>               # Metadata, metrics, commands, config
neomind extension status <extension_id>             # Process uptime, last error, resources
neomind extension logs <extension_id> --lines 50    # Recent process log output
neomind extension commands <extension_id>           # Structured command schemas (supports --search "<task>")
neomind extension invoke <ext_id> <cmd> --params '{}' # Invoke a command directly

# Lifecycle & config
neomind extension reload <extension_id>             # Reload extension process
neomind extension config <extension_id>             # View config
neomind extension config <extension_id> --set '{"city":"Beijing"}'
```

## REST API

```bash
# List & inspect
curl -H "X-API-Key: $NEOMIND_API_KEY" http://localhost:9375/api/extensions
curl -H "X-API-Key: $NEOMIND_API_KEY" http://localhost:9375/api/extensions/<extension_id>

# Start / stop / reload (Admin required)
curl -X POST -H "Authorization: Bearer <ADMIN_JWT>" http://localhost:9375/api/extensions/<extension_id>/start
curl -X POST -H "Authorization: Bearer <ADMIN_JWT>" http://localhost:9375/api/extensions/<extension_id>/stop
curl -X POST -H "Authorization: Bearer <ADMIN_JWT>" http://localhost:9375/api/extensions/<extension_id>/reload

# Invoke command
curl -X POST -H "X-API-Key: $NEOMIND_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"command":"detect","args":{"image_url":"https://example.com/test.jpg"}}' \
     http://localhost:9375/api/extensions/<extension_id>/command
```

## Troubleshooting

```bash
# 1. Check all extension statuses
neomind extension list

# 2. View metadata and recent error summary
neomind extension info <extension_id>

# 3. View extension process logs
neomind extension logs <extension_id> --lines 100

# 4. Check extension entries in the main service log
journalctl -u neomind.service | grep -i extension
```

| Problem | Possible cause | Solution |
|---------|----------------|----------|
| Extension shows **Error** | ABI mismatch / missing binary | Upgrade to ABI v3-compatible package; ensure `.nep` contains your host platform directory |
| Crash-loop (**Crashed**) | Missing model / bad API key / port conflict | Check `neomind extension logs <id>` or Logs tab, fix root cause, then `reload` |
| Metrics missing on dashboard | Unconfigured extension / DataSourceId typo | Confirm format `extension:<id>:<metric>` and verify exact names in Details → Metrics |
| Marketplace install fails | Network restriction or mirror needed | Switch marketplace mirror in **Settings → System & Data → Data & Maintenance**, or install offline via CLI |

More tips in [Troubleshooting](./10-troubleshooting.md).

## Next Steps

- **[Use Cases](../use-cases/1-object-detection.md)** — End-to-end object detection / OCR / face recognition walkthroughs
- **[Dashboard](./4-use-dashboard.md)** — Display extension metrics and widgets on dashboards
- **[AI Agent](./6-ai-agent.md)** — Bind `extension_instance` inputs and tools in Agent V2
- **[Automation Rules](./7-automation-rules.md)** — Trigger rules on extension metrics or `extension:<id>:__online`

---

*Last updated: 2026-12-12*
