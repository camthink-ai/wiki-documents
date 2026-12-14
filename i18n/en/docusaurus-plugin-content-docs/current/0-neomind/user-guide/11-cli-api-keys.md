---
description: "NeoMind CLI and API key configuration: auto-auth resolution, neomind login / whoami / logout, credential precedence, retrieving your API key, and connecting to remote servers."
keywords: [NeoMind, CLI, API Key, NEOMIND_API_KEY, NEOMIND_API_BASE, neomind login, neomind whoami, authentication]
tags: [NeoMind, CLI, API Key]
sidebar_label: "CLI & API Keys"
---

# CLI & API Keys

Every `neomind` CLI command calls the NeoMind Server REST API and authenticates with an **API key** (format `nmk_xxx`, auto-generated on first server start). This page covers retrieving, configuring, persisting, and verifying that key.

:::tip Local Development: Zero Config Needed
When running CLI commands from the **project root** (the directory containing `data/`), the CLI auto-reads and decrypts the default key from `data/api_keys.redb` (auto-auth) — no manual setup required.

```bash
cd /path/to/neomind    # cd to project root
neomind device list     # just works
```

Auto-auth searches for the data directory in this order:
1. `NEOMIND_DATA_DIR` environment variable
2. Desktop / platform user data directory (when `api_keys.redb` or `users.redb` exists)
3. Server deployment directories (systemd `WorkingDirectory`, `/var/lib/neomind`, `/opt`)
4. Relative `./data` (project-root fallback)
:::

## Credential Resolution Precedence

The CLI resolves its API key in this exact order (highest to lowest):

1. **`NEOMIND_API_KEY` environment variable** (takes precedence over both the saved `neomind login` credential file and auto-auth)
2. **Local credential file saved by `neomind login`** (`{config_dir}/api_key` with `0600` permissions; override base dir via `NEOMIND_CONFIG_DIR`)
3. **Local `api_keys.redb` auto-auth** (resolved from the local data directory)

> If a loopback request (`localhost` / `127.0.0.1`) returns `401` without an explicit key, the CLI skips stale credential files and re-reads `api_keys.redb` once. Remote hosts never fall back to local credentials.

## When You Need a Manual Key

| Scenario | Manual Key Needed? |
|----------|-------------------|
| Local dev, running CLI from project root | No (auto-auth) |
| `neomind login` already run on this host, or `NEOMIND_DATA_DIR` set | No (works from any directory) |
| Cross-directory local use without `neomind login` | Yes (`NEOMIND_API_KEY`) |
| Connecting to a remote server | Yes (`NEOMIND_API_BASE` + `NEOMIND_API_KEY`) |
| Desktop app's embedded CLI | No (auto-configured) |

## Getting Your Real API Key

:::warning Documentation Keys Are Placeholders
All `nmk_xxx` values in this documentation are **placeholders** — they will not work. Your real key is printed to terminal **stdout** on initial server setup and is **not written to log files**. `neomind api-key list` never echoes any key value (only ID / name / active status / creation time).
:::

The server prints a banner with the key on first initialization:

```
╔═══════════════════════════════════════════════╗
║ ⚠ DEFAULT API KEY GENERATED                    ║
╠═══════════════════════════════════════════════╣
║ Key: nmk_a1b2c3d4....(your real key)           ║
║ Name: Default API Key                          ║
╚═══════════════════════════════════════════════╝
```

Missed the startup output? Find it by deployment type:

| Deployment | How to Find |
|------------|-------------|
| **Dev mode** (`neomind serve`) | Scroll up in the terminal where you started the server |
| **Linux systemd** | `journalctl -u neomind.service \| grep 'nmk_'` |
| **Docker** | `docker logs neomind 2>&1 \| grep 'nmk_'` |
| **Manual / nohup** | `grep 'nmk_' /path/to/neomind.log` (only if output was redirected) |
| **Can't find it** | On the same host, run `neomind login` to bootstrap from the local database, or stop the server and create a new key |

## Local Login & Identity Check: `login` / `whoami` / `logout`

`neomind login` is a **local-only** credential bootstrap: it reads the default API key from the local server's `api_keys.redb` and saves it into the CLI config directory (`0600` permissions) so subsequent commands work from any working directory.

```bash
# Auto-detect the local server data directory and save the credential
neomind login

# Specify the server data directory explicitly, or refresh an existing credential
neomind login --data-dir /var/lib/neomind --force

# Show the active key preview, source, target server URL, and verify connectivity
neomind whoami

# Remove the locally saved credential file
neomind logout
```

:::note `neomind login` does not take a server URL
`neomind login` works against a local data directory only. To point the CLI at a remote server, use `NEOMIND_API_BASE` and `NEOMIND_API_KEY` below.
:::

## Set the Environment Variable (Cross-Directory or Remote)

Once you have the real key, set `NEOMIND_API_KEY` for cross-directory or remote use:

```bash
# Temporary (current session)
export NEOMIND_API_KEY=nmk_YOUR_REAL_KEY

# Permanent (add to shell config)
echo 'export NEOMIND_API_KEY=nmk_YOUR_REAL_KEY' >> ~/.zshrc   # macOS
source ~/.zshrc
```

:::warning Wrong Key Is Worse Than No Key
Because `NEOMIND_API_KEY` takes top precedence, setting it (even to a wrong value or placeholder) overrides both `neomind login` and auto-auth and produces `401`. Clear it before falling back:

```bash
unset NEOMIND_API_KEY
```
:::

## Remote Server: Point the CLI at It

For remote servers, set both the server API base URL and that server's API key:

```bash
export NEOMIND_API_BASE=http://<server-IP>:9375/api
export NEOMIND_API_KEY=nmk_YOUR_REAL_KEY

# Verify key and server connectivity
neomind whoami
neomind device list
```

> A valid key with the wrong URL still fails with connection errors or `401` — verify `curl http://<server-IP>:9375/api/health` first. If you get `401`, see [Troubleshooting → CLI 401](./10-troubleshooting.md#cli-commands-return-401-unauthorized).

---

*Last updated: 2026-12-12*
