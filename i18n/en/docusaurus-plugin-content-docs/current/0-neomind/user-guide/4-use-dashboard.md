---
description: "NeoMind dashboard guide: Dashboard 2.0 (Host & System Monitor template and 27 built-in widgets), Edit Mode undo/redo & JSON export/import, system/AI data sources, headless snapshots & EK410 e-ink frame URLs, public sharing, and mobile responsiveness."
keywords: [NeoMind, dashboard, widget, system-health, snapshot, EK410, real-time, sharing]
tags: [NeoMind, User Guide]
sidebar_label: "Use Dashboards"
---

# Use Dashboards

The dashboard is NeoMind's core visualization surface. Launch a host and platform monitor in one click from a built-in template, or drag any of 27 built-in widgets plus extension/community widgets onto a responsive grid and bind them to device, system, transform, or AI data sources.

## Overview

A typical operations dashboard combines value cards, gauges, trend charts, live image feeds, and Agent execution monitoring on one screen:

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-overview.png" alt="Finished dashboard — value cards, trend charts, image feed, and agent monitoring" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

If you choose the built-in **Host & System Monitor** template, you can inspect host resources and NeoMind runtime health immediately with zero hardware setup:

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-system-monitor.png" alt="Host & System Monitor (system-health) template dashboard — host CPU/memory/GPU and NeoMind process metrics" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Each dashboard is a **responsive 12-column grid** with:

- **Real-time updates**: Data changes are pushed via WebSocket / SSE — widgets update within seconds
- **Responsive layout**: Drag-and-drop editing on desktop with 20-step undo/redo; auto-stacked single column on mobile
- **Sharing & headless snapshots**: Generate expiring public links or headless Chrome-rendered PNG / JPEG / EK410 e-ink snapshot URLs
- **Multi-instance**: Register and switch between multiple NeoMind backend instances under **Settings → General → Instances**

## Creating a Dashboard

Open **Visual Dashboard** in the left navigation and click the create button to open the full-screen **Create Dashboard** dialog:

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-create-dialog.png" alt="Create Dashboard dialog — Host & System Monitor, Blank Canvas, and Import JSON" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The dialog sidebar provides two modes:

| Mode | Description |
|------|-------------|
| **From Template** | Pick **Host & System Monitor** (`system-health`, pre-populated with host CPU/memory/GPU/disk/network and NeoMind service monitors) or **Blank Canvas**, then enter a dashboard name |
| **Import JSON** | Drag-and-drop or upload an exported `.json` dashboard file, or paste JSON directly (with an optional name override) |

You can also create dashboards via CLI:

```bash
# Create an empty custom dashboard (default)
neomind dashboard create --name "Production Overview"

# Create using the built-in host & system monitor template
neomind dashboard create --name "System Monitor" --template system-health
```

> When no dashboards exist yet, the empty canvas page also offers **Create Dashboard** and **Ask AI** (have AI build a dashboard from natural language) shortcuts.

## View Mode, Edit Toolbar & Screenshot Menu

Dashboards have two modes, toggled via the **gear / checkmark icon** in the toolbar:

| Mode | Description | Icon |
|------|-------------|------|
| **View Mode** (default) | Layout locked, shows real-time data only. This is what regular users and share-link visitors see | Gear icon |
| **Edit Mode** | Drag widgets to reposition/resize and add, delete, or configure widgets on a snap-to-align grid | Checkmark icon |

Entering Edit Mode reveals the full editing and export toolbar:

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-edit-toolbar.png" alt="Dashboard edit mode toolbar — Add Component, Undo/Redo, Export/Import JSON, and Screenshot menu" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| Toolbar Action | Description |
|----------------|-------------|
| **Add Component** | Open the component library sidebar to add built-in, extension, marketplace, or custom widgets |
| **Undo / Redo** | Step backward/forward across up to 20 layout and widget mutations (`Ctrl/⌘ + Z`, `Ctrl/⌘ + Shift + Z`) |
| **Density** | Switch grid spacing between `compact`, `normal`, and `spacious` |
| **Export / Import JSON** | Download the full dashboard definition as `.json` or import one from JSON |
| **Screenshot menu** | Click the camera button for three actions: **Download PNG** (save a live PNG immediately), **Copy Image URL** (copy a public headless snapshot URL), and **Send to AI** (attach the dashboard screenshot to AI Chat for analysis) |

## Adding & Configuring Widgets

### Component Library (Dashboard 2.0)

In edit mode, click **Add Component** to open the component library panel with four tabs:

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-widget-library.png" alt="Component library — Dashboard 2.0 built-in widgets organized by category" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| Tab | Contents |
|-----|----------|
| **Components** | Platform built-in widgets (**27** widget types, including 7 new Dashboard 2.0 widgets) |
| **Extensions** | Dashboard widgets bundled by installed extensions (e.g. video stream player, detection view) — see [Extension Management](./9-extensions.md) |
| **Marketplace** | Install online from the [community widget repository](https://github.com/camthink-ai/NeoMind-Dashboard-Components) |
| **Custom** | Import your own `.zip` / `.tar.gz` / `.tgz` widget packages or server-path widgets |

Built-in widgets by category (items marked `New in 2.0` were added in Dashboard 2.0):

#### Indicators

| Widget | Purpose | Typical Use |
|--------|---------|-------------|
| **Value Card** | Large-font single value display with unit and threshold coloring | Temperature, humidity, counters |
| **LED Indicator** | On/off status indicator light | Device online status, valve state |
| **Sparkline** | Mini trend line for compact layouts | Quick trend preview |
| **Progress Bar** | Horizontal/vertical progress bar | CPU usage, storage utilization |
| **Gauge** (`New in 2.0`) | Pure SVG arc (240°), semi-circle (180°), or ring (360°) gauge with thresholds | CPU load, pressure, voltage |
| **KPI Group** (`New in 2.0`) | Multi-metric KPI card with icon, divided, list, or featured layouts | Room summary, multi-channel readings |

#### Charts

| Widget | Purpose | Typical Use |
|--------|---------|-------------|
| **Line Chart** | Time-series line trend | Temperature history, flow trends |
| **Area Chart** | Filled time-series chart | Cumulative volume, inventory levels |
| **Bar Chart** | Discrete data comparison | Production output by line, weekly stats |
| **Pie Chart** | Proportion / donut distribution | Device type breakdown, alert categories |

#### Controls

| Widget | Purpose | Typical Use |
|--------|---------|-------------|
| **Command Button** | Opens a command form dialog to send commands to devices or extensions | Remote switching, parameter delivery |

#### Business Components

| Widget | Purpose | Typical Use |
|--------|---------|-------------|
| **Agent Monitor Widget** | Agent selector, real-time status, statistics, and execution history | Monitoring inspection agents |
| **AI Analyst** | Timeline-style AI analysis of images, metrics, and data sources | Data interpretation, anomaly attribution |
| **Device Card** (`New in 2.0`) | Single-device summary card with status badge, metrics, and quick commands | Key device spotlight card |
| **Alert Feed** (`New in 2.0`) | Live feed of system alerts and rule messages with acknowledge control | Operations alert console |

#### Display & Content

| Widget | Purpose | Typical Use |
|--------|---------|-------------|
| **Image Display** | Show latest image frame + AI annotation boxes | YOLO detection results, snapshots |
| **Image History** | Browse historical images by time | Security playback, event tracing |
| **Web Display** | Embed external webpage via iframe | Third-party panels, documentation |
| **Markdown Display** | Rich text notes | Dashboard title, instructions |
| **Section Header** (`New in 2.0`) | Visual divider and heading banner | Organizing dashboard sections |
| **Status Table** (`New in 2.0`) | Dense table for multi-metric monitoring or device fleet overview | Site-wide device status matrix |
| **Clock Banner** (`New in 2.0`) | Live digital clock and date banner with system fleet summary | Wallboard header strip |

#### Spatial & Media / Layout

| Widget | Purpose | Typical Use |
|--------|---------|-------------|
| **Map Display** | GPS coordinates + trajectory | Vehicle tracking, asset distribution |
| **Video Display** | RTSP / RTMP / HLS live video stream | NE301/NE101 live camera feed |
| **Custom Layer** | Free-form container for devices, metrics, and commands | Floor plans, SCADA-style overlays |

### Configuring Widgets & Data Source Binding

Click a widget in the library to add it to the canvas and open its configuration panel.

**① Data Source Binding**

NeoMind supports five unified data source namespaces (source IDs are generated automatically when binding):

| Source Prefix | Example | Meaning |
|---------------|---------|---------|
| `device` | `device:esp32-01:temperature` | Device-reported or AI-written metric |
| `extension` | `extension:weather-forecast:temperature` | Metric provided by an installed extension |
| `transform` | `transform:tf-01:avg_temp` | Transform-derived metric |
| `system` | `system:host:cpu_usage` / `system:neomind:devices_online` | Persistent host (`system:host:*`) and NeoMind runtime (`system:neomind:*`) metrics |
| `ai` | `ai:{agent_id}:{field}` | **AI Agent structured output fields** published for dashboards and rules |

:::tip Common `system:` Metrics

| Namespace | Example Metrics |
|-----------|----------------|
| `system:host` | `cpu_usage`, `memory_percent`, `used_memory_gb`, `disk_usage_percent`, `net_rx_kbps`, `net_tx_kbps`, `cpu_temp_c`, `gpu_usage`, etc. |
| `system:neomind` | `process_cpu_percent`, `process_memory_mb`, `data_dir_mb`, `uptime_secs`, `devices_total`, `devices_online`, `active_alerts`, etc. |

:::

**② Display & Layout Options**

- **Title / Unit / Thresholds**: Configure label, unit, and threshold color stops
- **Time Range**: Preset windows (last 5 minutes to 24 hours, today / yesterday / this week) or custom range
- **Drag & Resize**: Drag to snap onto the 12-column grid, drag bottom-right corner to resize, press Delete to remove

## Real-time Data Flow

NeoMind pushes updates to the frontend via **WebSocket / SSE**:

- Device / extension / AI updates → backend event bus → subscribed widgets refresh within seconds
- On disconnect, the frontend auto-reconnects and backfills recent data

## Data Explorer

The **Data Explorer** page lets you browse all data sources across `device`, `extension`, `transform`, `system`, and `ai` in one place, and also hosts the [Data Push](./7c-data-push.md) **Push** tab.

Click any data source to open a **fullscreen detail view**:

- **Left panel (Current State)** — Value card and metadata, plus a min / max / avg summary grid for numeric metrics.
- **Right panel (History)** — Trend chart (numeric metrics) plus a server-paginated history table (string, boolean, and image sources show the table only).

## Sharing Dashboards & Headless Snapshot URLs

You can generate **public share links** or **headless server-rendered snapshot URLs** (ideal for unauthenticated displays, CamThink EK410 e-ink refreshes, and AI inspection):

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-share-dialog.png" alt="Share dialog — public links and headless snapshot URL builder" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

1. Click **Share** in the dashboard toolbar
2. Click **New Link**, set an expiry (1h to 30d or never), and optionally enable **interactive mode** (allows exposed command buttons, never layout edits)
3. Copy the share link (`https://your-host/share/<token>`) or the **Snapshot Image URL** generated below

### Headless Snapshot Endpoints & CLI

The backend renders the real Web dashboard via host-installed Chrome, Edge, or Chromium for 100% CSS and chart fidelity:

- **Public shared snapshot**: `GET /api/share/{token}/snapshot` (no login required, authorized by share token)
- **Authenticated live snapshot**: `GET /api/dashboards/{id}/snapshot` (requires JWT or API key)

Common presets and query parameters:

| Parameter | Values / Examples | Description |
|-----------|-------------------|-------------|
| **Resolution presets** | `1920x1080` (default), `2560x1440`, `1440x900`, `1280x800`, `800x480`, `400x300`, `auto` | Target render dimensions |
| **Fit modes** | `clip` (landscape crop), `fit` (scale entire board to fit), `full` (tall full capture) | Controls scaling and cropping within the viewport |
| **Output formats** | `png` (default), `jpg`, `ek410-frame` | `ek410-frame` emits a native **960 KB** `1600×1200` Spectra 6 4bpp frame ready for EK410 `display_url` / `wakeUrl` |
| **Extra controls** | `max_kb` (e.g. `700` / `300`), `theme` (`light` / `dark`), `rotate` (`0` / `90` / `180` / `270`) | File size cap, color theme, and rotation |

You can also capture snapshots or mint a public `snapshot_url` via CLI:

```bash
# Render and save a 1920x1080 PNG snapshot locally
neomind dashboard snapshot dash-001

# Render an 800x480 JPEG under 700 KB and return a public live snapshot_url
neomind dashboard snapshot dash-001 \
  --width 800 --height 480 --fit fit --image-format jpg --max-kb 700 --share-url

# Export an EK410 native 960 KB 4bpp frame directly
neomind dashboard snapshot dash-001 --image-format ek410-frame -o /tmp/ek410.bin
```

:::warning Share links never expose sensitive data
Share links and snapshot endpoints never expose API keys or other dashboards; expired links and their snapshots stop working immediately.
:::

## Mobile Experience

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-mobile.png" alt="Dashboard on mobile — single-column stacked layout" style={{width: '50%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **Responsive breakpoint**: `< 768px` switches to a single-column stacked layout
- **Edit mode**: Drag-and-drop editing is disabled on mobile — edit on desktop
- **Touch interaction**: Charts support pinch-to-zoom and swipe-to-pan
- **Mobile web**: Access `http://your-host:9375` directly in your browser — no app install needed

## Multi-Instance Dashboards

If you manage multiple NeoMind backends (e.g. multiple edge servers in a factory), register and test them under **Settings → General → Instances** (or open them from the sidebar instance switcher). Once registered, switch instances in one click — dashboards show data from the currently active instance.

## Community & Custom Widgets

The 27 built-in widget types cover common visualization needs. For more widgets, NeoMind offers two options:

### Option 1: Install from Marketplace

Switch to the **Marketplace** tab in the component library to browse and install widgets from [NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components). Installed widgets appear under the **Marketplace** category.

### Option 2: Import Custom Packages (`.zip` / `.tar.gz` / `.tgz` / Directory)

1. Switch to the **Custom** tab and click **Import Component**
2. Upload a **`.zip`**, **`.tar.gz`**, or **`.tgz`** widget archive (or use **server-path import** on desktop/server deployments)
3. The package must contain `manifest.json` (metadata) and `bundle.js` (IIFE React bundle)

You can also validate and install widget packages via CLI:

```bash
# List all ready-to-use widgets (27 built-in types, installed custom/market, and extension widgets)
neomind widget list

# List installable marketplace widgets
neomind widget market-list

# Install a marketplace widget
neomind widget market-install <widget-id>

# Validate a local directory, .zip, or .tar.gz / .tgz package before installing
neomind widget validate ./my-widget.tgz

# Install from a local directory, .zip, or .tar.gz / .tgz archive
neomind widget install ./my-widget.tgz
```

### Building Custom Widgets

Want to build your own? A NeoMind widget is a React IIFE package (`manifest.json` + `bundle.js`, scaffoldable via `neomind widget create`). See [Developer Guide — Dashboard Component Development](../developer-guide/8-dashboard-component-dev.md) for the full workflow.

## Next Steps

- [AI Chat](./5-ai-chat.md) — Query device data or analyze dashboard screenshots in natural language
- [AI Agent](./6-ai-agent.md) — Scheduled / event-triggered autonomous monitoring and AI metric write-backs
- [Automation Rules](./7-automation-rules.md) — Automatic alerts when data crosses thresholds

---

*Last updated: 2026-12-12*
