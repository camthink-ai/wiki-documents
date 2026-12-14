---
description: "Hardware, operating system, network port, and runtime requirements for NeoMind desktop and server deployment, including built-in local models and Ollama."
keywords: [NeoMind, system requirements, deployment, hardware, built-in model, RKNN3, Ollama]
tags: [NeoMind, Product Overview]
sidebar_label: "System Requirements"
---

# System Requirements

NeoMind runs on desktop (macOS / Windows / Linux) or servers. Below are the requirements for each deployment mode.

## Package Sizes & Resource Footprint

### Download Sizes (GitHub Releases)

| Artifact | Size | Notes |
|----------|------|-------|
| **Server binary** (tar.gz) | ~27–30 MB | Main server and extension runner binaries bundled; per-platform |
| **Web frontend** (tar.gz) | ~4.4 MB | Static assets (HTML/JS/CSS + locally bundled fonts), served by the backend, zero CDN deps |
| **macOS Desktop** (.dmg) | ~41 MB | Tauri app — bundles backend + frontend + system WebView |
| **Windows Desktop** (.msi) | ~42 MB | |
| **Linux Desktop** (.deb) | ~48 MB | |
| **Linux AppImage** | ~117 MB | Fully self-contained — includes all system libraries |

> **Total server footprint**: ~35 MB on disk (binary + web assets). No Docker layers, no pip/npm runtime — a single statically compiled binary plus static files.

### Runtime Resource Usage

The main process embeds the API server, MQTT broker, redb storage, and rule engine in one binary. Extensions run in separate processes.

| Component | RAM (typical) | Notes |
|-----------|---------------|-------|
| **Main process** | 50–150 MB | Axum + MQTT broker + redb. Scales with device count and telemetry volume. |
| **Extension runner** | 10–50 MB per extension | ML models are lazy-loaded (first command → load → stay resident). A YOLOv8n model adds ~50 MB when active. |
| **Telemetry storage** | grows with data | New writes land in weekly compact-binary v1 shards under `data/telemetry_shards/YYYY-Www.redb` (legacy `data/telemetry.redb` stays read-only until retention expiry). Retention is configurable. |

:::tip No external dependencies
NeoMind does **not** require PostgreSQL, Mosquitto, Redis, or any other external service. The only optional external dependency is an LLM — the built-in model downloads locally with one click (fully offline); you can also use [Ollama](https://ollama.ai) or a cloud API key.
:::

## Desktop App (Recommended for Getting Started)

Download the installer from [GitHub Releases](https://github.com/camthink-ai/NeoMind/releases/latest).

| OS | Architecture | Format |
|----|--------------|--------|
| macOS | Apple Silicon (arm64) | `.dmg` |
| Windows | x86_64 | `.msi` / `.exe` |
| Linux | x86_64 / arm64 | `.AppImage` / `.deb` / `.rpm` |

> Official pre-built packages cover only the architectures above. For other platforms (e.g. macOS Intel / Windows ARM), [build from source](../user-guide/1-install-setup.md#build-from-source-development).

**Minimum hardware**:

- CPU: 2 cores (4 recommended)
- RAM: **4 GB** baseline; **8 GB+** recommended when running a local LLM
- Disk: 1 GB install + data storage (see below)

## Server Deployment

### Supported Operating Systems

- **Linux** (x86_64 / arm64): requires glibc ≥ 2.35
  - Native support: Ubuntu 22.04+, Debian 12+, openEuler 24.03+, Deepin 23+, UOS V25+
  - Older or unlisted distros (CentOS 7/8, Kylin V10, UOS V20, Alpine): use [Docker deployment](../user-guide/1-install-setup.md#docker)
- **Edge devices (arm64)**: pre-built arm64 binaries for both server and extensions
  - NVIDIA Jetson (Orin series, with automatic CUDA runtime bootstrap)
  - Rockchip RKNPU3 / RK1828 (multi-file NPU packages), RK3576, and other aarch64 SBCs
- **macOS**: 12 Monterey+ (development or small-scale deployment)
- **Windows**: Windows 10 / Server 2019+ (via WSL2 or native)

### Hardware Recommendations

| Scenario | CPU | RAM | Disk | Notes |
|----------|-----|-----|------|-------|
| Light (rules only / cloud LLM) | 2 cores | 2 GB | 10 GB | No local model |
| **Recommended (local LLM)** | 4 cores | **8 GB** | 20 GB+ SSD | Runs 4B models like `Spark-X2.6-4B` / `Qwen3.5-4B`; **3 GB RAM runs the default built-in model `Spark-X2.6-1.7B` (1.77 GB, Apache-2.0) or `LFM3-1.7B` (1.10 GB)** |
| Multi-device / vision pipeline | 8 cores | 16 GB | 50 GB+ SSD | Multi-stream video + YOLO/OCR extensions |

> **GPU / NPU**: Optional. Local LLM and vision inference run primarily on **built-in models (`llama.cpp` and Rockchip RKNN3 NPU runtimes)** — CPU-only works out of the box, and GPUs (CUDA / Metal / Vulkan) or Rockchip NPUs accelerate automatically. Ollama behaves identically. See [Local LLM and Vision Inference Requirements](#local-llm-and-vision-inference-requirements) for model and memory details.

### Network Ports

| Port | Protocol | Purpose | Configurable |
|------|----------|---------|--------------|
| **9375** | HTTP | Backend API + Web UI (default `neomind serve` port) | `--port` / `PORT` env var |
| **1883** | MQTT | Embedded MQTT broker (device onboarding) | Config file |
| 29375 | HTTP | Built-in model inference server (`neomind-llama-server` / `neomind-rkllm-server`, localhost 127.0.0.1 only) | Config file |
| 80 / 443 | HTTP(S) | Reverse proxy (optional, nginx) | nginx config |

> For production, use an nginx reverse proxy and expose only 80/443 externally; keep 9375 / 1883 on the internal network.

### Runtime Dependencies

Server deployment **requires no manual dependency installation** — the install script downloads statically compiled binaries. Optional components:

- **Pre-bundled in Docker (default)**: `camthink/neomind` includes the `llama.cpp` runtime ready out of the box; download built-in models in Settings after startup
- **Host browser (optional, for server-side Dashboard Snapshots)**: Required for headless dashboard rendering (`GET /api/dashboards/:id/snapshot`) and share snapshots
  - Uses an existing **Chromium / Google Chrome / Microsoft Edge / Brave** binary on the host (configurable via `NEOMIND_CHROME_PATH`)
  - No browser binaries are bundled; without one, the snapshot endpoint returns `503`
- **Ollama** (optional): Use an existing [Ollama](https://ollama.com) setup for local inference; pull a model first (e.g., `ollama pull qwen3.5:4b`)
- **Docker** (optional): one-line deploy via `docker compose up -d`
- **nginx** (optional): production reverse proxy + static frontend hosting

### Docker Deployment Requirements

| Item | Requirement |
|------|-------------|
| Image | `camthink/neomind:latest` (multi-arch amd64 + arm64, Ubuntu 22.04 / glibc 2.35 base, built per release) |
| Ports | `9375` (HTTP API + Web UI), `1883` (MQTT) |
| Data persistence | volume `neomind-data` (mounted at `/app/data`) |
| Local LLM | The image ships the `llama.cpp` runtime ready out of the box; select and download built-in models (such as the default `Spark-X2.6-1.7B`) in **Settings → AI & Capabilities → LLM Backends** (reserve 4–8 GB disk + RAM). Mount the named `neomind-data` volume at `/app/data` to persist models and configuration |

See [Install & Setup — Docker](../user-guide/1-install-setup.md#docker).

### Edge Devices

- **NG4500 AI Box**: the officially recommended edge host — deploy NeoMind and local models out of the box, see the [NG4500 series docs](../../neoedge-ng4500-series/overview)
- **NVIDIA Jetson** (Orin series): CUDA runtime auto-bootstrapped; budget 8 GB+ VRAM for vision pipelines (YOLO / DeepStream)
- **Rockchip RKNPU3 / RK1828**: `install.sh` detects RKNPU3 hardware and routes built-in models through the `neomind-rkllm-server` multi-file NPU runtime
- **aarch64 SBCs like RK3576 / Raspberry Pi 5**: arm64 builds ship for server and extensions (Ubuntu / Debian, glibc ≥ 2.35)
  - **Memory is the main constraint**: 3 GB runs `Spark-X2.6-1.7B` / `LFM3-1.7B` on CPU; 8 GB boards can run `Spark-X2.6-4B` or `Qwen3.5-4B`
  - For vision workflows, choose a lightweight VLM companion model
- Memory-constrained boxes: use a 1.7B local model and run vision inference on a separate machine

## Local LLM and Vision Inference Requirements

Local inference in NeoMind runs on **built-in models**: the platform ships the `llama.cpp` runtime (plus the RKNN3 NPU runtime on Rockchip RKNPU3 hosts), downloads curated models on demand, and manages the inference server automatically — **CPU-only works, and a GPU (CUDA / Metal / Vulkan) or Rockchip NPU accelerates automatically**.

**Runtime Compatibility**

| Runtime | Version | Hardware & Acceleration | Notes |
|---------|---------|-------------------------|-------|
| `llama.cpp` | `b12977` | x86_64 / arm64 (CPU, CUDA, Metal, Vulkan) | Default GGUF inference runtime |
| `RKNN3` | `v0.5.4` | Rockchip RKNPU3 / RK1828 | Multi-file NPU inference runtime |

**Compiled-in Catalog (6 Curated Models)**

| Model | Role | Download Size | Min RAM | Context (Default / Max) | Notes |
|-------|------|--------------|---------|------------------------|-------|
| **`Spark-X2.6-1.7B`** (default) | Primary chat | 1.77 GB | 3 GB | 64K / 1M | Apache-2.0 zh+en; hybrid attention, 64K Pareto default |
| `Spark-X2.6-4B` | Primary chat | 3.54 GB | 6 GB | 128K / 1M | Apache-2.0 bilingual; 1M ctx + thinking budget |
| `LFM3-1.7B` | Primary chat | 1.10 GB | 3 GB | 128K / 128K | LiquidAI next-gen; thinking-first + tool calling |
| `Qwen3.5-4B` | Primary chat (built-in vision) | 2.74 GB + 672 MB `mmproj` | 4.8 GB | 128K / 256K | Strong 4B edge agent; ships F16 vision projector |
| `MiniCPM-V-4.7-1B` | VLM companion | 672 MB + 901 MB `mmproj` | 2.4 GB | 32K / 32K | Runs alongside primary model for vision tools & image chat |
| `LFM3-VL-2B` | VLM companion | 1.10 GB + 203 MB `mmproj` | 3 GB | 32K / 32K | Thinking-first vision companion with Q8 projector |

- Reserve 4–8 GB of disk (model + KV cache); the spawn guard auto-caps context to available host RAM — keep ≥ 32K for long sessions
- Switch models anytime under **Settings → AI & Capabilities → LLM Backends**, or import your own GGUF or RKNN3 multi-file NPU package
- Dedicated VLM companions (`MiniCPM-V-4.7-1B` / `LFM3-VL-2B`) are **independent of the primary model and spawned on demand**; when vision is unused they consume zero resources

> The optional Ollama route behaves the same way: CPU-only works, GPUs accelerate automatically; a broader model ecosystem, but installation and licensing are self-managed.

## Data Storage

NeoMind uses embedded storage — **no external database** is needed. The data directory defaults to `data/` and contains:

| File / Dir | Purpose |
|------------|---------|
| `telemetry_shards/YYYY-Www.redb` | Weekly ISO-week sharded time-series telemetry (compact binary v1 encoding; all new writes land here) |
| `telemetry.redb` | Legacy time-series database (remains read-only until aged out by retention) |
| `sessions.redb` | User sessions |
| `devices.redb` / `dashboards.redb` / `rules.redb` / `agents.redb` | Per-domain primary data |
| `messages.redb` | Notification delivery records |
| `memory/` | Agent memory files (Markdown) |
| `skills/` | Skill definitions (YAML + Markdown) and `.usage.json` (usage hit counters) |
| `backups/` | Automatic and manual configuration backup snapshots (`backup-<YYYYMMDD-HHMMSSmmm>/`) |
| `extensions/` | Extension binaries and config |
| `logs/` | Runtime logs |

The data directory can be customized via env vars or install script params (see [Install & Setup](../user-guide/1-install-setup.md)).

## Development Environment

Building from source requires:

| Tool | Version | Purpose |
|------|---------|---------|
| **Rust** | 1.85+ (toolchain pinned to 1.92.0) | Backend |
| **Node.js** | 20+ | Frontend |
| **Ollama** (optional) | any | Local LLM (or use built-in models / connect a cloud model) |

```bash
# Backend
cargo build && cargo test && cargo run -p neomind-cli -- serve

# Desktop / frontend
cd web && npm install && npm run tauri:dev
```

See [Developer Guide](../developer-guide/1-overview.md) for details.

## LLM Backend Requirements

NeoMind supports four LLM backend categories — pick by deployment shape:

- **Built-in models (recommended)**: No Ollama or Docker needed — download in one click inside the setup wizard (see [Local LLM and Vision Inference Requirements](#local-llm-and-vision-inference-requirements))
- **Ollama** (optional): if you already run Ollama (default model `qwen3.5:4b`). The host needs enough RAM to load the model.
- **llama.cpp** (optional): bring your own llama.cpp server or use the built-in runtime — a good fit if you have your own GGUF models.
- **Cloud**: Dual **OpenAI & Anthropic** protocols with **8 presets** (OpenAI, Anthropic, DeepSeek, Qwen, GLM, Kimi, MiniMax, Gemini) and compatible endpoints; requires an API key and internet access

See [Configure LLM Backend](../user-guide/2-configure-llm.md) for setup.

---

*Last updated: 2026-12-12*
