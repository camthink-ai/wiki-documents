---
description: "NeoMind troubleshooting: service startup failures, port conflicts, Ollama connection, MQTT issues, multimodal 400 errors, extension crashes, data directory permissions, and log locations."
keywords: [NeoMind, troubleshooting, FAQ, Ollama, MQTT, port, logs]
tags: [NeoMind, User Guide]
---

# Troubleshooting

This page collects diagnostics and fixes for common NeoMind issues, grouped by symptom. Each entry gives you the probe commands and the fix.

## Diagnostic Starting Point

For any issue, run these three commands first to gather context:

```bash
# 1. System overview (MQTT status, network, webhook, device count)
neomind system info

# 2. Service health
curl http://localhost:9375/api/health

# 3. systemd status (one-line install)
systemctl status neomind.service
```

## CLI / API Key

### CLI commands return `401 Unauthorized`

**Cause**: The CLI can't provide a valid API key to the server.

**Diagnose**:

```bash
# 1. Check active key source and connectivity
neomind whoami

# 2. Is the env var set? (a WRONG value also causes 401 — it overrides login and auto-auth)
echo $NEOMIND_API_KEY

# 3. Can the CLI locate the data directory?
#    auto-auth tries, in order: NEOMIND_DATA_DIR → desktop / platform user data dir
#    (when it contains api_keys.redb or users.redb) → server deployment dirs
#    (systemd unit WorkingDirectory, /var/lib/neomind, /opt) → ./data under the current directory (project-root fallback)
ls data/api_keys.redb
```

**Fix by scenario**:

| Scenario | Fix |
|----------|-----|
| Set a wrong `NEOMIND_API_KEY` (e.g. doc placeholder) | `unset NEOMIND_API_KEY`, then run from project root (or `neomind login`) |
| Not in project root | `cd /path/to/neomind && neomind device list`, or set `NEOMIND_DATA_DIR` to the data dir, or run `neomind login` on that host first |
| Need cross-directory access | Get real key from server startup output, `export NEOMIND_API_KEY=nmk_REAL_KEY` |
| Connecting to remote server | Set both `NEOMIND_API_BASE=http://<ServerIP>:9375/api` and `NEOMIND_API_KEY=nmk_REAL_KEY` |
| Auto-auth worked before, suddenly 401 | **Restart the server**: CLI operations on `api_keys.redb` can cause redb lock conflicts |

:::warning Key points
- Once `NEOMIND_API_KEY` is set (even to a placeholder), auto-auth is completely skipped. Always `unset` it first.
- Do NOT run `neomind api-key create` while the server is running — it conflicts with the server's redb lock. Stop the server, create the key, then restart.
:::

> Full API key setup walkthrough: [CLI & API Keys](./11-cli-api-keys.md).

### Mutations return `403` or `viewer` cannot use AI Chat

**Cause**: The user holds the read-only `viewer` role. Mutating/actuation requests (`PUT`/`PATCH`/`DELETE` and state-changing `POST`) return `403 Forbidden`, and AI Chat WebSocket / agent execution is blocked for `viewer` accounts.

**Fix**: Have an administrator upgrade the role via `PUT /api/users/:id/role` or run the CLI on the server:

```bash
neomind user set-role <username> user
```

## Service Startup

### `neomind serve` fails with "address already in use"

**Cause**: port 9375 is occupied.

**Probe**:

```bash
# Who's holding 9375
lsof -i :9375        # macOS / Linux
netstat -ano | findstr 9375   # Windows
```

**Fix**:
- Kill the holder: `kill <PID>`
- Or run on a different port: `neomind serve --port 9376`
- One-click deployment: re-run the install script with `PORT=xxxx` (the port is written into the systemd unit's `--port` argument)

### Startup fails with "permission denied" writing `data/`

**Cause**: wrong ownership on the data dir (common after a manual install or a custom `DATA_DIR`).

**Fix**:

```bash
# chown to the user running neomind
sudo chown -R $USER:$USER /var/lib/neomind
# or loosen perms
sudo chmod -R u+rwX /var/lib/neomind
```

### Startup log shows a DATA-DIR SPLIT banner

**Cause**: both the `NEOMIND_DATA_DIR` location and a legacy cwd `data/` exist, and some store files ended up in the legacy spot — data is split across two directory trees. The banner lists the affected stores.

**Fix**:

1. Stop the server and move the `.redb` files the banner lists from the old `data/` into `NEOMIND_DATA_DIR` (a plain file move, no conversion);
2. Restart and confirm the banner is gone;
3. For containers, multi-instance, and test setups, set `NEOMIND_STRICT_DATA_DIR` permanently — it disables the legacy fallback probe entirely.

## LLM / Ollama

> Related: [Configure LLM Backend](./2-configure-llm.md) (backend types, built-in models, thinking effort).

### AI Chat doesn't respond / spinner forever

**Cause**: the LLM backend is misconfigured or unreachable.

**Probe**:

```bash
# 1. Is Ollama running
ollama list               # should list pulled models
curl http://localhost:11434/api/tags   # should return JSON

# 2. Model name match
# Settings → AI & Capabilities → LLM Backends must match `ollama list` exactly (including tag)

# 3. Backend capability in NeoMind
# The backend list shows whether the probe succeeded (Tools / Multimodal / Context)
```

**Fix**:
- Start Ollama: `ollama serve`
- Pull the model: `ollama pull qwen3.5:4b`
- Model name typo → fix in Settings to match `ollama list`

### Calling Ollama returns 404 / `not found`

**Cause**: wrong API endpoint. NeoMind must use **`/api/chat`** (Ollama native), not `/v1/chat/completions` (OpenAI-compat).

**Note**: NeoMind hard-codes `/api/chat` internally — you don't need to change this. If you're testing with `curl` or writing a 3rd-party integration, use:

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen3.5:4b",
  "messages": [{"role":"user","content":"hi"}],
  "stream": false
}'
```

### Image upload: AI says "I can't see the image" or returns `unknown variant image_url`

**Cause**: the current LLM backend **doesn't support multimodal**, or NeoMind misdetects capability.

**Fix**:
1. Confirm the model itself supports vision (built-in `Qwen3.5-4B` / `MiniCPM-V-4.7-1B` / `LFM3-VL-2B`, or Ollama `minicpm-v` / `llava`, not text-only `qwen3.5:4b`)
2. If using Ollama, `ollama pull` the vision model
3. Go to **Settings → AI & Capabilities → LLM Backends** → that backend's edit dialog → manually toggle **Multimodal** on (override auto-detect)
4. Retry the conversation

### Cloud backend returns `unknown variant image_url, expected text`

**Cause**: sending an image to a text-only cloud model (DeepSeek-V3, Qwen text tiers). NeoMind gates image sending on the capability toggle, but auto-detect mistakes can still cause this.

**Fix**: turn **off** the Multimodal toggle in that backend's edit dialog, or switch to a vision-capable cloud model (`gpt-4o` / `claude-sonnet-4-5` / `gemini-2.5-flash` / `qwen-vl` / `glm-4v`).

### Built-in LLM fails to start or shrinks context / RKNN3 NPU errors

| Symptom | Cause | Fix |
|---------|-------|-----|
| **Context shrunk or startup fails (OOM)** | The built-in runtime caps context before launch using free RAM and KV cost (`Spark-X2.6-1.7B` needs 3 GB RAM; `Qwen3.5-4B` needs 4.8 GB) | Switch to a lighter model, lower `NEOMIND_BUILTIN_LLM_CTX` (keeping default `q8_0` KV cache), or check runtime health under **Settings → AI & Capabilities → LLM Backends** |
| **Rockchip RKNN3 NPU errors (`neomind-rkllm-server` `v0.5.4`)** | `/dev/rknpu3` (or RK1828 PCIe device) / `librknn3_api.so` is inaccessible, or CMA / NPU memory is low | Verify device node and library permissions and free CMA / NPU memory; set `NEOMIND_BUILTIN_RUNTIME_VARIANT=cpu` temporarily to isolate driver issues |

### Web Search test fails or SearXNG URL is rejected

- **Probe**: Click **Test Search** under **Settings → AI & Capabilities → Web Search** to verify draft API keys or SearXNG connectivity before saving.
- **Cause**: A rejected SearXNG URL usually fails built-in SSRF validation.
- **Fix**: Use a clean `http` / `https` URL (such as `http://127.0.0.1:8080` or `http://192.168.1.50:8888/searx`) and strip:
  - Embedded credentials, query strings (`?`), or `#` fragments
  - Cloud metadata or link-local addresses (`169.254.169.254`, `fe80::`, `100.100.100.200`, `0.0.0.0`)

## Devices / MQTT

> Related: [Device Onboarding](./3-onboard-device.md) (connection modes, pending approval, external brokers).

### Device sent data but NeoMind shows nothing

**Probe**:

```bash
# 1. Is the MQTT broker connected
neomind system info | grep -A3 mqtt
# check mqtt.connected == true

# 2. Is the topic actually subscribed
neomind connector subscriptions

# 3. Did it land in "Pending" drafts (auto-discovery)
neomind device drafts list

# 4. Did the device hit the right broker IP
# the broker address in device code must be the NeoMind host's IP
```

**Common causes**:
- `mqtt.connected: false` → MQTT module down; restart the server
- Device connects to `localhost` instead of the server IP → fix device code
- Network issue → `ping <SERVER_IP>` / `telnet <SERVER_IP> 1883`

### `Connection refused` on MQTT

| Possible cause | Fix |
|----------------|-----|
| Service not running | Run `systemctl status neomind` and start the service |
| Firewall blocks port 1883 | Run `sudo ufw allow 1883` (or open the port in your cloud security group) |
| Port held by another process | Run `lsof -i :1883` to identify the conflicting process |

### `Auth failed / Not authorized`

**Cause**: MQTT auth is on.

**Fix**:

```bash
neomind system info
# read mqtt.auth_enabled and mqtt.credentials
```

Pass the credentials into device code: `client.connect(client_id, username, password)`.

### `TLS handshake failed` / `Received corrupt message`

**Cause**: MQTT TLS is on (`mqtts://`) but the device connected in plaintext.

**Fix**:
- Switch device to `mqtts://` + trust the CA cert (download from **Settings → Devices & Channels → Device Connections** → embedded broker configuration dialog)
- Or turn TLS off in NeoMind (recommended only for isolated/test networks)

## Extensions

> Related: [Extension Management](./9-extensions.md) (install methods, lifecycle states, extension-level troubleshooting table).

### Extension shows `Crashed` / boot-loops after install

**Note**: NeoMind has **crash-loop protection** — an extension that crashes repeatedly is auto-disabled to protect the server.

**Probe**:

```bash
# Find extension logs
ls data/logs/                # server logs; live extension logs are in the extension detail page → Logs tab
neomind extension list       # status overview
neomind extension info <ID>   # recent error for a specific extension
```

**Fix**:
- Arch mismatch (e.g. x86_64 binary on arm64) → reinstall the right platform build
- Required model not pulled → pull per the extension's docs
- Bad config → edit in **Settings → AI & Capabilities → Extensions**, then restart the extension

### Extension loaded but no data

| Possible cause | Fix |
|----------------|-----|
| DataSourceId typo | Verify format is `extension:<id>:<metric>` |
| Command or metric not declared | Check the extension's manifest declarations |
| Process running without publishing | Inspect the extension logs for collection errors |

For the extension-level troubleshooting table (install failures, Crash Loop, timeouts, etc.), see [Extension Management — Troubleshooting](./9-extensions.md#troubleshooting).

## Dashboard / Frontend

> Related: [Use Dashboard](./4-use-dashboard.md) (widget library, sharing, mobile).

### Dashboard widget spins forever, no data

| Possible cause | Fix |
|----------------|-----|
| Wrong data source | Edit the widget and confirm Device + Metric |
| Device has no data | Run `neomind device get <ID>` and inspect `latest` |
| WebSocket dropped | Refresh the page; check that your reverse proxy forwards `Upgrade` / `Connection` headers |

### Share link returns 404

| Possible cause | Fix |
|----------------|-----|
| Link expired | Generate a new share link |
| Reverse proxy drops `/share/` | Verify your nginx `location /` rule (`try_files $uri $uri/ /index.html;`) |

### Headless dashboard snapshot (`/api/dashboards/:id/snapshot`) returns `503`

**Cause**: NeoMind renders live snapshots and EK410 e-ink frames via CDP using a Chrome / Chromium / Edge / Brave browser installed on the host (no browser binary is bundled and there is no fallback renderer).

**Fix**:
- `503 HEADLESS_BROWSER_UNAVAILABLE`: install Chromium or Google Chrome on the host, or set `NEOMIND_CHROME_PATH` to the browser binary path.
- `503 SNAPSHOT_BUSY`: all render slots are temporarily occupied (`Retry-After: 2`) — retry shortly.

## Data & Storage

### Where is the data directory?

One-click install: `/var/lib/neomind` (data lives in its `data/` subdirectory); dev / manual mode: `data/` in the project root by default. Override with the `NEOMIND_DATA_DIR` env var to use a custom directory.

Key files:

| File | Purpose |
|------|---------|
| `telemetry_shards/YYYY-Www.redb` | `v1.5.0+` weekly time-series telemetry shards (O(1) file deletion on expiry) |
| `telemetry.redb` | Legacy single-file time-series telemetry (retained across `v1.5.0` upgrades) |
| `devices.redb` / `dashboards.redb` / `rules.redb` | Business data |
| `sessions.redb` | Sessions |
| `backups/` | Scheduled & manual backups |
| `skills/` | Installed & custom Agent Skills |
| `logs/` | Runtime logs |

:::note Rollback caveat (`v1.5.0` → `v1.4.9`)
Starting in `v1.5.0`, new telemetry points write to `telemetry_shards/YYYY-Www.redb` while keeping existing `telemetry.redb` intact. If you roll back from `v1.5.0` to `v1.4.9`, `telemetry_shards/` remains on disk without overwriting old files, and `v1.4.9` can only read pre-upgrade history in `telemetry.redb`.
:::

### Can I migrate data?

Yes. Stop the service, copy the entire data dir to the new host at the same path, restart. redb is an embedded database — no dump/restore needed.

### Backup

**Built-in backup (recommended)** — schedule and retention are configured in **[Settings → System & Data → Data & Maintenance](./12-settings.md#backup-schedule)**; the platform backs up state/business redb databases and secret files into `data/backups/backup-<timestamp>/`, verifying every copy before committing:

- **Telemetry excluded by default** (`v1.4.8+`, `include_telemetry: false`) to keep backups fast and compact.
  - Enable **Include telemetry** in the UI to back up closed weekly shards under `telemetry_shards/` and legacy `telemetry.redb` (the active week's shard is skipped).
- **Schedule & manual run**: Configure automatic backups under **Data & Maintenance → Backup Schedule** (on/off, 6h–7d interval, retention count), or click **Back up now**.
- **API**: `POST /api/settings/backup` (back up now), `GET /api/settings/backups` (list).
- **Restore**: Stop the server → copy backup files over the data directory → start the server.

```bash
# Older versions without built-in backup: stop + copy the directory
sudo systemctl stop neomind
sudo tar czf neomind-backup-$(date +%F).tar.gz /var/lib/neomind
sudo systemctl start neomind
```

## Log Locations

> You can also download a diagnostic log `.zip` bundle (Today / Last 3 days / Last 7 days) directly from **Settings → System & Data → Data & Maintenance → Diagnostic Data**.

| Deployment | Location |
|------------|----------|
| One-line (systemd) | `journalctl -u neomind.service -f` |
| Manual / Docker | `<DATA_DIR>/logs/` |
| Dev mode (cargo run) | terminal stdout |

Useful probes:

```bash
# Tail logs live
journalctl -u neomind.service -f

# Errors only
journalctl -u neomind.service -p err

# Search multimodal / vision issues
journalctl -u neomind.service | grep -i "vision\|multimodal\|image"
```

## Crash & Performance Analysis

The Linux server tarball omits DWARF debug info to keep the download small, but retains the function symbol table — so routine triage (panic backtraces in logs, hot functions in `perf report`) needs **no extra files**. When you need **source-line** information — line-accurate perf flame graphs, gdb on a core dump, `addr2line` — download the matching optional symbols package and extract it next to the binaries:

```bash
VERSION=1.5.0     # keep this identical to the running version (check with neomind --version)
ARCH=amd64       # adjust for your platform; use arm64 on ARM devices

wget https://github.com/camthink-ai/NeoMind/releases/download/v${VERSION}/neomind-server-linux-${ARCH}-debug-symbols.tar.gz

# Extract into the binaries' directory: each binary embeds a .gnu_debuglink,
# so perf/gdb automatically pick up the .debug file sitting next to it
sudo tar xzf neomind-server-linux-${ARCH}-debug-symbols.tar.gz -C /usr/local/bin/

# Verify: reports now show file names and line numbers
perf record -g -p $(pidof neomind) -- sleep 10
perf report
```

:::info
- The symbols package only affects **offline analysis**: DWARF is never loaded into memory — install it, delete it, whenever; the service behaves identically either way.
- Debug symbols for both `neomind` and the isolated extension worker process live in the same package.
- There is no macOS symbols package — darwin binaries never embed DWARF in the first place, so nothing extra is needed.
- If the Release assets list has no such file, your version predates the package (introduced 2026-09); upgrade to get it.
:::

## Still Stuck?

- Search [GitHub Issues](https://github.com/camthink-ai/NeoMind/issues) for the same symptom
- Ask the community: [Discord](https://discord.com/invite/6TZb2Y8WKx)
- When filing a new issue, attach: NeoMind version (`neomind --version`), `neomind system info` output, relevant log snippet

---

*Last updated: 2026-12-12*
