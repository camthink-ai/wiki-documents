---
description: "NeoMind developer guide overview: choose a learning path by role (extension dev / widget dev / device types / core contributor / integrator), four-repository map, tech stack summary, and entry points to all docs."
keywords: [NeoMind, developer guide, architecture, crate, repo, SDK]
tags: [NeoMind, Developer Guide]
sidebar_label: "Developer Guide Overview"
---

# Developer Guide Overview

NeoMind is a modular ecosystem split into four independent repositories organized by **development goal**. This page helps you pick the right repo to start from and points to the deeper doc for each path.

:::tip Recommended: AI-Assisted Development
The NeoMind codebase is purpose-built for AI coding tools like **Claude Code** — the project ships with a `CLAUDE.md` context file, a 33-section frontend design spec, and 27 reference extension implementations. **Whether you're building extensions, components, or contributing to the main project, we recommend starting with AI-assisted development.** See the [AI-Assisted Development Guide](./5-ai-assisted-development.md).
:::

## Path by Role

| You are… | Recommended Path | Estimated Effort |
|----------|------------------|------------------|
| **Extension Developer** (new protocols / AI models / 3rd-party systems) | [Extension SDK](./3-extension-sdk.md) → [Extension Development](./7-extension-development.md) → [Case Studies](./case-studies/0-overview.md) 1–5 | Several days |
| **Component Developer** (custom visualizations) | [Dashboard Component Dev](./8-dashboard-component-dev.md) → [Case 6: metric_card](./case-studies/6-metric-card-component.md) → [Case 7: NE101 Camera](./case-studies/7-ne101-camera-component/index.md) | 1–2 days |
| **Device Integrator** (new sensors / new device types) | [Device Type Development](./6-device-type-development.md) (pure JSON, lightest weight) | Half a day |
| **Core Contributor** | [Product Architecture](./2-architecture.md) → [AI-Assisted Development](./5-ai-assisted-development.md) → [Contributing](./9-contributing.md) | Ongoing |
| **Integrator / Ops** (connect NeoMind to existing systems) | [REST API](./4-rest-api.md) + [User Guide](../user-guide/1-install-setup.md) | As needed |

> Prerequisite: Haven't installed NeoMind yet? Walk through the [Five-Minute Quick Start](../quick-start/1-five-minute-guide.md) first; check the [Glossary](../concepts/1-glossary.md) whenever a term is unfamiliar.

## First Question: What Are You Building?

```text
What do you want to do?
│
├─ Add a new device type / sensor metric to NeoMind
│   → Repo: camthink-ai/NeoMind-DeviceTypes (JSON)
│   → See: Device Type Development (./6-device-type-development.md)
│
├─ Add a new capability (AI model / vision algo / 3rd-party integration)
│   → Repo: camthink-ai/NeoMind-Extensions (Rust, built on the Extension SDK)
│   → See: Extension SDK (./3-extension-sdk.md) and Extension Development (./7-extension-development.md)
│
├─ Build a dashboard widget (chart / gauge / custom visualization)
│   → Repo: camthink-ai/NeoMind-Dashboard-Components (JS / React)
│   → See: Dashboard Component Development (./8-dashboard-component-dev.md)
│
└─ Contribute to the main project / fix a bug / wire up a new backend API
    → Repo: camthink-ai/NeoMind (Rust + React)
    → See: Product Architecture (./2-architecture.md), REST API (./4-rest-api.md), and Contributing (./9-contributing.md)
```

## Repository Map

| Repo | Language | Purpose | Artifact |
|------|----------|---------|----------|
| **[NeoMind](https://github.com/camthink-ai/NeoMind)** | Rust + TypeScript | Core platform (backend + frontend + Tauri desktop) | `neomind` server, `neomind-extension-runner`, web frontend |
| **[NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions)** | Rust | Official extension marketplace (27 extensions: vision / speech / streaming / industrial bridges) | `.nep` extension packages |
| **[NeoMind-DeviceTypes](https://github.com/camthink-ai/NeoMind-DeviceTypes)** | JSON (+ metadata) | Device type definitions (131 type files, 130 indexed in `types/index.json`: metrics / commands / defaults) | JSON type files |
| **[NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components)** | TypeScript / React | Dashboard widget marketplace (6 widgets) | JS component packages |

## Tech Stack at a Glance

**Main project (NeoMind)**:

- Backend: Rust (edition 2021, toolchain 1.92.0), Tokio async runtime, Axum web framework, redb embedded storage, serde serialization
- Frontend: React 18 + TypeScript + Vite + Zustand + Radix UI + Tailwind CSS (self-hosted `@fontsource-variable/plus-jakarta-sans` offline fonts, on-demand lazy-loaded i18n, ESLint `--max-warnings 0` and `max-lines: 500` ratchet gate)
- Desktop: Tauri 2.x
- Protocols: REST + WebSocket + SSE + MQTT 3.1.1

**Extensions**: Rust, depend on the `neomind-extension-sdk` crate (0.8.x), export via the `neomind_export!` FFI macro, run in an isolated process provided by `neomind-extension-runner`.

**Device types**: declarative JSON, no runtime code — just describes the metrics, commands, and defaults (with `device_type` and `name` required). Loaded by NeoMind on the fly.

**Dashboard components**: React components implementing the Dashboard Component Registry protocol; dynamically injected into the dashboard canvas.

## Entry Points by Path

### Device Type Development — Lightest Integration

A device type is a JSON file declaring required `device_type` and `name` plus `metrics`, `commands`, and default settings; once your PR is merged, every user gets it out of the box.

```json
{
  "device_type": "temp_humidity_sensor",
  "name": "Temp/Humidity Sensor",
  "metrics": [
    {"name": "temperature", "display_name": "Temperature", "data_type": "Float", "unit": "°C"},
    {"name": "humidity", "display_name": "Humidity", "data_type": "Float", "unit": "%"}
  ],
  "commands": []
}
```

> Full field reference, `payload_template` command templates, and 131 existing type references → [Device Type Development](./6-device-type-development.md)

### Extension Development — Most Capable Integration

Flow: scaffold a crate from the SDK template → implement the `Extension` trait and export with `neomind_export!` → declare capabilities (21 built-in variants such as `device_metrics_read`, `event_publish`, `llm_complete`, or `Custom(String)`) → (optional) bundle ML models → pack into `.nep` and install.

> Prerequisite: [Extension SDK](./3-extension-sdk.md); full tutorial: [Extension Development](./7-extension-development.md); real engineering examples: [Case Studies](./case-studies/0-overview.md).

### Dashboard Component Development — Custom Visualization

React component + config schema, optionally bound to data sources and devices; use Recharts or hand-rolled SVG.

> Manifest fields, Props API, and install flow → [Dashboard Component Development](./8-dashboard-component-dev.md); advanced examples: [metric_card](./case-studies/6-metric-card-component.md) and [NE101 Camera](./case-studies/7-ne101-camera-component/index.md).

### Main Project Development

Typical work: fix bugs / add HTTP APIs ([REST API Reference](./4-rest-api.md)) / add LLM backends (`neomind-agent/src/llm_backends/backends/`) / modify the frontend (always read `web/DESIGN_SPEC.md` first).

**Build & Run**:

```bash
# Backend (port 9375)
cargo run -p neomind-cli -- serve

# Frontend dev server (port 5173)
cd web && npm install && npm run dev

# Desktop app
cd web && npm run tauri:dev
```

## Next Steps

- Not sure which repo fits your goal? Revisit [Path by Role](#path-by-role)
- Before writing code, read the [AI-Assisted Development Guide](./5-ai-assisted-development.md)
- Ready to contribute? Jump straight to [Contributing](./9-contributing.md)

---

*Last updated: 2026-12-12*
