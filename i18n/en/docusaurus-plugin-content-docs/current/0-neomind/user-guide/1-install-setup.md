---
description: "Complete install flow for NeoMind on desktop (macOS/Windows/Linux) or server, covering one-line script, Docker, manual install, nginx reverse proxy, and development setup."
keywords: [NeoMind, install, deploy, Docker, one-line script, first-run setup]
tags: [NeoMind, User Guide]
sidebar_label: "Install & Setup"
---

# Install & Setup

NeoMind ships in three deployment modes: **Desktop App** (recommended for getting started), **Server one-line install**, and **Build from source**. None require an external database or message broker.

> For hardware requirements, package sizes, and runtime resource usage, see [System Requirements](../product-overview/4-system-requirements.md).

## Desktop App

### Download

Grab the installer for your platform from [GitHub Releases](https://github.com/camthink-ai/NeoMind/releases/latest):

| Platform | Architecture | Format |
|----------|-------------|--------|
| macOS | Apple Silicon (arm64) | `.dmg` |
| Windows | x86_64 | `.msi` / `.exe` |
| Linux | x86_64 / arm64 | `.AppImage` / `.deb` / `.rpm` |

> Official pre-built packages cover only the architectures above. For other platforms (e.g. macOS Intel / Windows ARM), [build from source](#build-from-source-development).

:::note macOS First Launch
NeoMind is not distributed via the Mac App Store, so Gatekeeper may block the first launch ("cannot be opened" or "from an unidentified developer"). Choose one of these methods to bypass:

```bash
# Option 1: Remove quarantine attribute via Terminal (recommended, fastest)
xattr -cr /Applications/NeoMind.app
```

```bash
# Option 2: System Settings → Privacy & Security → Open Anyway
# Double-click the app to trigger the block, then go to
# "System Settings → Privacy & Security" and click "Open Anyway"
```
:::

### First-Launch Wizard

On first launch, NeoMind runs a **setup wizard** with four steps (skippable at any point — you can finish the setup later in Settings):

1. **Welcome** — platform introduction and documentation links
2. **LLM Backend** — configure the AI model: **one-click download of built-in models** (no API key needed), connect a custom backend (OpenAI/Ollama, etc.), or quick setup via the CLI
3. **Devices** — connect/approve devices
4. **Done** — enter the main UI

<img src="https://resources.camthink.ai/NeoMind/v150/onboarding-wizard.png" alt="First-Launch Wizard — four-step initialization for LLM backend and devices" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

:::note Self-registration is off by default
`POST /api/auth/register` is closed by default for security (the server binds `0.0.0.0`, so open registration would let any device on the LAN create an account).

- There is no Users UI tab: an admin creates accounts via `POST /api/users` or `neomind user create`.
- If you truly need open self-registration, an admin can enable it with `PUT /api/settings/registration`.
:::

> Skipping LLM configuration is fine — the first time you use AI Chat or create an Agent, the system guides you through it again. For details on built-in local models, see [Configure LLM Backend](./2-configure-llm.md).

## Server One-Line Install (Linux / macOS)

The fastest server install:

```bash
curl -fsSL https://raw.githubusercontent.com/camthink-ai/NeoMind/main/scripts/install.sh | sh
```

The install script:

- Downloads the statically compiled `neomind` binary and isolated extension worker process binary to `/usr/local/bin`
- Deploys frontend static assets to `/var/www/neomind`
- Registers a systemd service (`neomind.service`) for auto-start on boot
- Listens on `http://your-server:9375` by default

After install, open `http://your-server:9375` in a browser and complete the first-run setup.

### Install Options (Environment Variables)

| Variable | Default | Description |
|----------|---------|-------------|
| `VERSION` | latest | Specific version, e.g. `1.5.0` |
| `INSTALL_DIR` | `/usr/local/bin` | Binary install directory |
| `DATA_DIR` | `/var/lib/neomind` | Data directory (database files, logs) |
| `WEB_DIR` | `/var/www/neomind` | Frontend static files |
| `PORT` | `9375` | Backend API port |
| `NO_WEB` | `false` | `true` = backend only, skip frontend |
| `NO_SERVICE` | `false` | `true` = skip systemd registration |
| `USE_NGINX` | `false` | `true` = auto-configure nginx reverse proxy on port 80 |

Examples:

```bash
# Pin a version
curl -fsSL https://raw.githubusercontent.com/camthink-ai/NeoMind/main/scripts/install.sh | VERSION=1.5.0 sh

# Custom directories
curl -fsSL https://raw.githubusercontent.com/camthink-ai/NeoMind/main/scripts/install.sh \
  | INSTALL_DIR=~/.local/bin DATA_DIR=~/.neomind sh

# Enable nginx reverse proxy (port 80)
curl -fsSL https://raw.githubusercontent.com/camthink-ai/NeoMind/main/scripts/install.sh \
  | USE_NGINX=true sh
```

### Upgrade

- **In-browser upgrade (recommended)**: Open **Settings → System & Data → About** (checks every 24h; an update icon appears top-right) and click to upgrade with no SSH needed:
  - **Verify & restart**: Downloads the release, verifies SHA-256 against `checksums.txt`, backs up the old binary, and restarts automatically.
  - **systemd Linux hosts**: Uses the helper systemd units (`neomind-upgrade-apply.service` / `.path`) deployed by `install.sh` (rerun `install.sh` once on older installs).
  - **Non-systemd Linux hosts (`v1.4.9+`)**: On Buildroot, BusyBox, OpenRC, or SysVinit with a writable install dir, stages the release and restarts via a detached upgrade process.
  - **Integrity policy**: Refuses unverified upgrades if `checksums.txt` is missing (`NEOMIND_ALLOW_UNVERIFIED_UPGRADE=1` is for local unsigned testing only).
- **Rerun the install script**: `VERSION=1.5.0 sh install.sh` reinstalls a pinned version.
- **Docker**: `docker compose pull && docker compose up -d`.

For automatic data-directory backups, see [Troubleshooting](./10-troubleshooting.md).

## Docker

The official multi-arch build image (amd64 + arm64, rebuilt on every release) is published on Docker Hub — **no repo clone, no Rust toolchain needed**:

```bash
docker run -d --name neomind \
  -p 9375:9375 -p 1883:1883 \
  -v neomind-data:/app/data \
  camthink/neomind:latest
```

Or use Docker Compose (pulls `camthink/neomind:latest` automatically):

```bash
mkdir neomind && cd neomind
curl -fsSLO https://raw.githubusercontent.com/camthink-ai/NeoMind/main/docker-compose.yml
docker compose up -d
```

Single-container deployment — the backend API, MQTT broker, and Web UI all run in one image, with data persisted in the `neomind-data` volume. The image ships the `llama.cpp` runtime and a pre-bundled local model that initializes automatically on the first named-volume run (v1.5.0 recommends **Spark-X2.6-1.7B**, Apache-2.0, switchable in the setup wizard; custom image builds accept `NEOMIND_BUNDLE_MODEL` values such as `sparkx2.6-1.7b`, `qwen3.5-4b`, or `none`).

> **Note**: Use a named volume for `/app/data`. Bind-mounting a host directory skips the pre-bundled model, so you will need to download a model from the UI or API.

| Image | Purpose |
|------|------|
| `camthink/neomind:latest` | Follows the latest release |
| `camthink/neomind:<version>` | Pin a version, e.g. `camthink/neomind:1.5.0` |

| Port | Purpose |
|------|---------|
| `9375` | HTTP API + Web UI + WebSocket |
| `1883` | MQTT broker (device connections) |

Customize ports and other parameters via `.env` ([`.env.example`](https://github.com/camthink-ai/NeoMind/blob/main/.env.example)):

```bash
cp .env.example .env
# Edit NEOMIND_HTTP_PORT / NEOMIND_MQTT_PORT / RUST_LOG / TZ, etc.
docker compose up -d
```

Visit `http://host:9375` after deploy.

## Manual Installation

For environments where the one-line script can't run (air-gapped servers, custom directory layouts):

```bash
VERSION=1.5.0  # Replace with your target version

# Pick your platform (amd64 or arm64)
ARCH=amd64  # Linux x86_64; use arm64 for ARM devices

# Download (include checksums.txt for SHA-256 verification)
wget https://github.com/camthink-ai/NeoMind/releases/download/v${VERSION}/neomind-server-linux-${ARCH}.tar.gz
wget https://github.com/camthink-ai/NeoMind/releases/download/v${VERSION}/neomind-web.tar.gz
wget https://github.com/camthink-ai/NeoMind/releases/download/v${VERSION}/checksums.txt
sha256sum -c --ignore-missing checksums.txt

# Install binaries
tar xzf neomind-server-linux-${ARCH}.tar.gz
sudo install -m 755 neomind /usr/local/bin/
sudo install -m 755 neomind-extension-runner /usr/local/bin/

# Deploy frontend
sudo mkdir -p /var/www/neomind
sudo tar xzf neomind-web.tar.gz -C /var/www/neomind

# Start
./neomind serve
```

:::note Debug symbols package (optional, Linux only)
The main tarball ships binaries only — no DWARF debug info, to keep the download compact — while retaining function symbols for everyday log triage. For **source-line-level** crash analysis (core dumps) or performance profiling (perf flame graphs), download the matching `neomind-server-linux-${ARCH}-debug-symbols.tar.gz` and extract it next to the binaries. See [Troubleshooting · Crash & Performance Analysis](./10-troubleshooting.md#crash--performance-analysis).
:::

### With nginx Reverse Proxy

Expose only port 80 externally; keep 9375 loopback-only:

```nginx
server {
    listen 80;
    root /var/www/neomind;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:9375/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## Build from Source (Development)

For contributors or custom builds.

**Prerequisites**: Rust 1.85+ (toolchain pinned to 1.92.0), Node.js 20+; for local LLM use the built-in model (no Ollama needed — or a cloud LLM API key).

```bash
# Clone
git clone https://github.com/camthink-ai/NeoMind.git
cd NeoMind

# Start backend (port 9375 by default)
cargo run -p neomind-cli -- serve

# Start frontend dev server (port 5173, hot reload)
cd web && npm install && npm run dev

# Build desktop app
cd web && npm run tauri:build
```

See [Developer Guide](../developer-guide/1-overview.md) for build/contribution details.

## First-Run Setup (All Modes)

Whichever installation you chose, the first visit to the web UI is the same: **create the admin account** (the first user automatically becomes admin; timezone is auto-detected) → then the [four-step setup wizard](#first-launch-wizard) (Welcome → LLM backend → Device connection → Done; every step is skippable).

Skipped items can be completed later: [Configure LLM Backend](./2-configure-llm.md), [Device Onboarding](./3-onboard-device.md). Then chat in [AI Chat](./5-ai-chat.md), build [dashboards](./4-use-dashboard.md), and create automation rules.

## Users & Roles

- **First admin**: Created during the first-launch wizard with full permissions.
- **Creating accounts**: Self-registration is off by default. Admins create accounts via `POST /api/users` or `neomind user ...`, or enable it via `PUT /api/settings/registration`.
- **Roles**:
  - `admin`: Full administrative and read/write permissions
  - `user`: Standard operational access (devices, rules, dashboards, AI Chat, etc.)
  - `viewer`: Read-only — mutations and device controls return `403`, and AI Chat / Agent execution are blocked
- **Offline recovery**: If an admin account's role is wrong, run `neomind user set-role <name> admin` on the server (no API required).
- **Session revocation**: Changing a password or deleting a user **immediately revokes** all active sessions for that user.

## Verify the Install

```bash
# Probe backend health
curl http://localhost:9375/api/health

# Verify the API is reachable
# Visit http://localhost:9375 in a browser to see the Web UI

# systemd status (one-line install)
systemctl status neomind.service
```

For common issues (port conflicts, LLM connection failures, MQTT unreachable), see [Troubleshooting](./10-troubleshooting.md).

## Data Backup & Restore

NeoMind includes scheduled backups under **Settings → System & Data → Data & Maintenance → Backup Schedule** ([details](./12-settings.md#backup-schedule)):

- **Schedule & retention**: Toggle automatic backups, set the interval (6h–weekly) and retention count (default 3), or click **Back up now** to run one immediately.
- **What's backed up**:
  - Includes state and business databases (devices, agents, dashboards, settings, etc.) plus key files.
  - Telemetry is **excluded by default** since `v1.4.8` (`include_telemetry: false`) to keep backups compact and fast.
  - Enable **Include telemetry** to back up closed `telemetry_shards/` weekly shards and legacy `telemetry.redb` incrementally (`v1.5.0+`), skipping the active week.
- **Location & verification**: Written to `data/backups/backup-<timestamp>/`. Every backup is verified as restorable; failed copies are discarded cleanly.
- **Seed env vars**: `NEOMIND_BACKUP_INTERVAL_SECS` (`0` disables), `NEOMIND_BACKUP_KEEP`, `NEOMIND_BACKUP_INCLUDE_TELEMETRY`.

**Restoring** (deliberately manual — an automated rollback could silently revert to stale data): stop the server → copy the files from a backup directory back into the data directory → start the server.

## Extension Marketplace Source

The default extension marketplace is hosted on GitHub (`raw.githubusercontent.com`), which some networks cannot reach directly.

- Switch to a mirror under **Settings → System & Data → Data & Maintenance → Extension Marketplace Source** ([details](./12-settings.md#extension-marketplace-source)) to apply immediately:
  - Example mirror: `https://ghfast.top/https://raw.githubusercontent.com/camthink-ai/NeoMind-Extensions`
- `NEOMIND_EXTENSION_MARKET_URL` sets the initial default.
- **Integrity check**: After switching, SHA-256 package verification runs against the mirror's artifacts.

## CLI API Key Setup

`neomind` CLI and external integrations authenticate to the Server API with an **API key** (auto-generated on first start, format `nmk_xxx`). When run from the project root, the CLI auto-authenticates with no setup.

For the full retrieval, configuration, and verification walkthrough see **[CLI & API Keys](./11-cli-api-keys.md)**.

## Environment Variable Reference

Commonly used runtime variables (grouped by purpose, all verified against source):

**Core paths & service**

| Variable | Description |
|------|------|
| `NEOMIND_DATA_DIR` | Data directory (database files, extensions, backups; default `./data` or platform data dir) |
| `NEOMIND_STRICT_DATA_DIR` | Any non-empty value disables the legacy working-dir `data/` fallback probe so location is controlled solely by `NEOMIND_DATA_DIR` (recommended for containers/multi-instance; see [Troubleshooting](./10-troubleshooting.md#startup-log-shows-a-data-dir-split-banner)) |
| `NEOMIND_PORT` / `--port` | HTTP API port (default 9375) |
| `NEOMIND_HOST` | Bind address (default 0.0.0.0) |
| `NEOMIND_WEB_DIR` | Frontend static directory (default `/var/www/neomind`) |
| `NEOMIND_TELEMETRY_CACHE_MB` | Telemetry redb page-cache cap (default 256 MB; lower it on small-memory devices) |
| `NEOMIND_COMPACT_TELEMETRY_ON_STARTUP` | Set to `1`/`true` to compact legacy `telemetry.redb` once on startup (off by default) |
| `NEOMIND_SYSTEM_METRICS_RETENTION_DAYS` | Seed retention in days for host system metrics (default 14; `0` disables persistence) |
| `NEOMIND_CHROME_PATH` | Path to Chrome/Chromium binary used for headless dashboard snapshots (`/api/dashboards/:id/snapshot`) |
| `NEOMIND_LOG_JSON` / `RUST_LOG` | Log format and level |

**Built-in HTTPS proxy (0.9.21+)**

Without nginx, NeoMind ships a rustls TLS front proxy that forwards to the plaintext listener:

| Variable | Description |
|------|------|
| `NEOMIND_TLS_PORT` | HTTPS listen port (default 9376) |
| `NEOMIND_TLS_CERT` / `NEOMIND_TLS_KEY` | PEM certificate and key paths |

:::note vs nginx
The built-in proxy suits single-box HTTPS enablement; all clients share one rate-limit bucket and the upstream assumes the default port. For multi-client production, prefer nginx with per-client limits.
:::

**LLM & models**

| Variable | Description |
|------|------|
| `NEOMIND_BUILTIN_LLM` / `NEOMIND_BUILTIN_MODEL_PATH` / `NEOMIND_BUILTIN_MODEL_NGL` | Built-in inference runtime and model path / GPU layer offload control |
| `NEOMIND_BUILTIN_RUNTIME_VARIANT` | Override runtime hardware variant: `auto` (hardware-detected) / `cpu` / `cuda` / `vulkan` / `jetson` / `rknn3` |
| `NEOMIND_BUILTIN_LLM_CTX` / `NEOMIND_BUILTIN_LLM_PORT` | Context length and listen port (default `29375`) |
| `NEOMIND_BUILTIN_LLM_KV` / `NEOMIND_BUILTIN_LLM_PARALLEL` | KV-cache quantization (default `q8_0`) and llama-server slot count (default `1`) |
| `NEOMIND_CATALOG_URL` / `NEOMIND_RUNTIME_CHANNEL_URL` | Built-in model catalog and runtime update channel URLs (default camthink-ai/NeoMind-Runtimes) |
| `NEOMIND_MAX_CONTEXT` | Override the default context length |
| `NEOMIND_TOOL_CONCURRENCY` | Tool-call concurrency |

**Extensions, backups, search & upgrade**

| Variable | Description |
|------|------|
| `NEOMIND_EXTENSION_MARKET_URL` / `NEOMIND_MARKET_URL` | Marketplace source override |
| `NEOMIND_STRICT_PACKAGE_SHA256` | Set to 1 to reject packages without a checksum |
| `NEOMIND_RUNNER_WORKERS` / `NEOMIND_FFI_TIMEOUT_SECS` | Extension process workers and FFI timeout |
| `NEOMIND_JWT_SECRET` / `NEOMIND_ENCRYPTION_KEY` | Session signing and at-rest encryption keys (auto-generated under data/ by default) |
| `NEOMIND_BACKUP_INTERVAL_SECS` / `NEOMIND_BACKUP_KEEP` / `NEOMIND_BACKUP_INCLUDE_TELEMETRY` | Backup schedule seeds and telemetry-inclusion seed (UI settings win once saved) |
| `NEOMIND_SEARXNG_URL` | Initial SearXNG endpoint URL (subject to SSRF validation) |
| `NEOMIND_ALLOW_UNVERIFIED_UPGRADE` | Set to `1` to bypass `checksums.txt` SHA-256 verification (**local unsigned testing only**; never set in production) |

> The full list is authoritative in the source (`grep -r 'env::var' crates/`); the main repo's [`docs/configuration.md`](https://github.com/camthink-ai/NeoMind/blob/main/docs/configuration.md) is the code-maintained mirror reference. The table above is the operations-relevant subset.

## Production Checklist

Before moving from trial to production, walk through:

- **[Backups](./12-settings.md#backup-schedule)** — Enable the automatic schedule in Settings → System & Data → Data & Maintenance and verify retention count
- **[Data retention](./12-settings.md#data-retention)** — Defaults to metrics 30d / system metrics 14d / images 3d / sessions forever; adjust durations as needed
- **[Users & roles](#users--roles)** — keep self-registration closed; create `user` / `viewer` accounts for operators and business users via `POST /api/users` or CLI
- **HTTPS** — front with an nginx reverse proxy and expose only 80/443 (keep 9375 / 1883 internal)
- **[Marketplace source](./12-settings.md#extension-marketplace-source)** — switch to a mirror if your network needs it
- **[Online upgrade](#upgrade)** — verify `install.sh`'s helper systemd units are present, or that the binary directory is writable on standalone Linux hosts
- **[Timezone](./12-settings.md#general--network)** — verify the system timezone (Settings → General & Network); rule cron schedules and data timestamps depend on it
- **Monitoring** — point Prometheus at `http://your-server:9375/metrics` (HTTP request counters, uptime, event-bus drop counters) instead of waiting for incidents

## Next Steps

NeoMind is running? Here's the recommended order:

1. **[Configure LLM Backend](./2-configure-llm.md)** — Download a built-in local model, or connect Ollama or a cloud provider
2. **[Onboard a Device](./3-onboard-device.md)** — Use the onboarding wizard to connect your first device
3. **[Use Dashboard](./4-use-dashboard.md)** — Visualize telemetry data
4. **[AI Chat](./5-ai-chat.md)** — Control the system with natural language

---

*Last updated: 2026-12-12*
