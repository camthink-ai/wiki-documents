---
id: ek410-http-api
title: HTTP API Reference
sidebar_position: 1
description: EK410 SoftAP / LAN HTTP API — device info, network, display, power and CT-Prov.
keywords: [EK410, HTTP API, REST, uploadFrame, getDevInfo, CT-Prov]
tags: [EK410, software guide, API]
---

# HTTP API Reference

The same HTTP API is served on SoftAP and on the STA IP:

- SoftAP: `http://192.168.4.1`
- STA: `http://{deviceIP}`

Conventions:

- Most handlers return a flat JSON object; errors are `{"code":1,"msg":"..."}`.
- **Authentication and LAN toggle (1.3.15+)**:
  - First-time admin credential setup (`POST /api/v1/system/setAuth`) is restricted to the physical SoftAP interface (`192.168.4.1`, verified via socket interface address). Before credentials are set, STA/LAN business routes return `403`, while SoftAP permits `authStatus`, `setAuth`, `/api/v1/ctprov`, `getDevInfo`, and line `setFactoryInfo`.
  - Once configured, every route except `GET /`, `GET /api/v1/system/authStatus`, and SoftAP `POST /api/v1/ctprov` requires HTTP `Authorization: Basic <base64(user:password)>`; 5 consecutive failures trigger a 10 s `429` lockout.
  - `lanHttpEnabled` (default `true`) controls whether port 80 HTTP is exposed on STA/LAN; when `false`, HTTP runs only during physical SoftAP windows (**MQTT is unaffected**). See [`docs/security.md`](https://github.com/camthink-ai/EK410/blob/main/docs/security.md).
- JSON bodies ≤ 16 KB and ≤ 8 nesting levels (rejected before parse); CT-Prov bodies ≤ 4 KB.
- `GET /` serves the embedded Web console.

Authoritative field lists live in [`docs/api.md`](https://github.com/camthink-ai/EK410/blob/main/docs/api.md); this page covers integration-facing routes.

## Device Info

### `GET /api/v1/system/getDevInfo`

Full device status used by the Overview page:

| Field | Type | Meaning |
| :--- | :--- | :--- |
| `devName` | string | Device name (≤ 32 bytes UTF‑8) |
| `deviceId` | string | 8-hex id |
| `devMac` | string | **STA** MAC (`v1.3.17+` matches the `EK410_<MAC6>` SoftAP SSID suffix 1:1; legacy `≤ 1.3.16` typically differed by `+1`) |
| `sn` / `hwVer` / `hwModel` / `country` | string | Line-burned factory info (survives factory reset; empty string when unset) |
| `softApSsid` / `softApPass` | string | Hotspot SSID / password while SoftAP is up (`v1.3.17+` SSID based on STA / factory MAC; `softApPass` returns the active default or custom password) |
| `fwVersion` / `panel` | string | Firmware / panel |
| `ip` | string | STA IP |
| `wifiConnected` / `wifiState` / `wifiSsid` | bool / string / string | Wi-Fi |
| `mqttConnected` / `mqttStarted` / `mqttReason` / `mqttLastError` | bool / … | MQTT |
| `httpServerUp` / `softapUp` / `bleProvUp` / `provisioned` | bool | HTTP / SoftAP / BLE / provisioned |
| `authConfigured` / `lanHttpEnabled` | bool | Admin credentials configured / STA LAN HTTP enabled |
| `panelOk` / `displayBusy` | bool | Panel probe / refresh busy |
| `uptime_s` | number | Uptime seconds |
| `batterySense` / `batteryMv` / `batteryPercent` | number | Battery |
| `otaPartition` / `otaPendingVerify` | string / bool | OTA slot / pending verify |
| `otaState` / `otaError` | string | `idle` \| `running` \| `failed` (+ error) |
| `powerMode` / `sleepMin` / `wakeSec` | string / number / number | Power mode / cycle min / online window |

## System

| Method | Path | Notes |
| :--- | :--- | :--- |
| GET | `/api/v1/system/authStatus` | Open probe: `{configured,authenticated,softap,lanHttpEnabled,rateLimited,username?}` |
| POST | `/api/v1/system/setAuth` | First-time setup (SoftAP only) or change password: `{username?,password,currentPassword?}` (password 8–64 printable ASCII; username 1–32 chars, no spaces/`:`) |
| GET / POST | `/api/v1/system/getSecurityParam` / `setSecurityParam` | Query returns `{lanHttpEnabled,softApSsid,softApPassCustom}` (never returns plaintext SoftAP password); POST accepts `{lanHttpEnabled?,softApPass?,resetSoftApPass?}` (`softApPass`: 8–63 printable ASCII; `resetSoftApPass:true` restores `12345678`; response includes `softApPassCustom` and `softApReloading`; disabling STA HTTP while SoftAP is up takes effect after SoftAP closes) |
| POST | `/api/v1/system/setDevInfo` | `{"devName":"..."}` (1–32 bytes UTF‑8) |
| POST | `/api/v1/system/setFactoryInfo` | Line-burned `sn` / `hwVer` / `hwModel` / `country` (survives factory reset); `sn` is write-once unless `overwrite:true` on SoftAP |
| POST | `/api/v1/system/setDevReset` | Reboot |
| POST | `/api/v1/system/setDevFactory` | Factory reset (clears Wi‑Fi, MQTT, power, BLE bonds, event log, and HTTP credentials; resets `lanHttpEnabled=true` and default SoftAP password `12345678`; keeps `deviceId` and factory info) then reboot |
| POST | `/api/v1/system/setDevUpgrade` | HTTPS OTA `{"url":"https://..."}`; returns before download — poll `otaState` |
| POST | `/api/v1/system/uploadFirmware` | Raw `application/octet-stream` app image, 200 KB–3,520 KB (up to 4 MB on legacy 16 MB tables), `Content-Length` required |
| GET / POST | `/api/v1/system/getEventLogMeta` / `eventLog` / `clearEventLog` | Event log meta, download, clear |
| GET / POST | `/api/v1/system/getPowerParam` / `setPowerParam` | `mode` / `sleepMin` / `wakeSec` / `wakeUrl` / `imageQuality`; only fields present change |
| POST | `/api/v1/system/sleepNow` | Deep sleep now; refused while SoftAP is up |
| GET | `/api/v1/system/getDiag` | Diagnostics: `heap` (internal / PSRAM free + largest block) and per-task `stackMin` (bytes) |

`setPowerParam`: `wakeSec` 30–600 (default 120); `sleepMin` 1–525600 for cycle; may return `sleepArmed` and `sleepDeferred` (`"softap"` / `"no_sta"`). See [Power Management](../2-user-guide/2-power-management.md).

:::caution Do not poll `getDiag` as status
Overview uses `getDevInfo`. Frequent polls leave TCP control blocks that fragment PSRAM and make large URL / native frames fail with `need …KB, max block …KB`. Call occasionally when debugging.
:::

## Network

| Method | Path | Notes |
| :--- | :--- | :--- |
| GET / POST | `/api/v1/network/getWifiParam` / `setWifiParam` | Password never returned (`hasPassword`); try-connect before NVS write |
| GET | `/api/v1/network/scanWifi` | AP scan |
| GET / POST | `/api/v1/network/getMqttParam` / `setMqttParam` | Password never returned; blank password keeps stored one only if host + username unchanged |
| POST | `/api/v1/network/testMqtt` | Connect probe (`connected` needs STA) |
| POST | `/api/v1/network/openSoftAp` / `closeSoftAp` | SoftAP; poll `softapUp` |
| POST | `/api/v1/network/openBleProv` / `closeBleProv` | BLE CT-Prov; optional `{idleSec}` |
| POST | `/api/v1/ctprov` | NeoLinker **CT-Prov/1** JSON envelope (open on SoftAP for NeoLinker compatibility; on STA IP requires Basic Auth once configured) |

See [Provisioning and Connectivity](../2-user-guide/0-softap-provisioning.md).

## Display

| Method | Path | Notes |
| :--- | :--- | :--- |
| POST | `/api/v1/display/renderText` | Full-screen text `{text,color,bg,scale}` (`scale` 1–13; proportional **Inter Medium** Western European Latin-1 + GB2312 CJK) |
| POST | `/api/v1/display/renderCanvas` | Canvas `{bg,items[]}` (≤ 48 items, ≤ 2 QR; proportional Inter + GB2312 CJK) |
| POST | `/api/v1/display/uploadFrame` | 960000-byte native 4bpp frame + full refresh; immediate `panel busy` (body discarded) if the panel is busy |
| POST | `/api/v1/display/displayUrl` | Device fetch URL (960000 B native frame / ≤ 700 KB JPEG / PNG; http and https; LAN URLs allowed; EXIF applied; progressive / grayscale refused by name) |
| POST | `/api/v1/display/proxyImage` | Device fetch image bytes for browser preview (JPEG / PNG ≤ 700 KB, 960000 B raw frames, LAN URLs allowed) |
| GET | `/api/v1/display/getLastFrameMeta` | Snapshot meta |
| GET | `/api/v1/display/lastFrame` | Raw 960000-byte native frame |
| POST | `/api/v1/display/testPattern` | Six-color test pattern |

### Recommended Push Paths

- **Web console (SoftAP / browser)**: `proxyImage` (or local / `lastFrame`) → browser OKLab + Spectra 6 quantize → `uploadFrame`.
- **Platform / wake**: MQTT `display_url` or power `wakeUrl` → device `displayUrl`. No WebP on-device; JPEG / PNG max **700 KB**, **baseline colour JPEG only** (EXIF Orientation applied); 960000 B `image/x-ek410-raw` native frames stream in chunks; intranet/LAN URLs (RFC1918 / CGNAT / IPv6 ULA) are allowed while loopback, link-local, metadata, and HTTP OTA remain blocked; ≤5 redirects — see [Displaying content](../2-user-guide/1-display-content.md).

### Snapshot and Concurrency

Successful user refreshes write `lastfrm` (erase skipped if unchanged). Full refresh ~20–40 s; one refresh at a time — `uploadFrame` answers `panel busy` immediately (unread body discarded); other paths mostly `render busy`. MQTT is paused during the refresh.

## Examples

```bash
# Open auth probe (no credentials needed)
curl http://192.168.4.1/api/v1/system/authStatus

# First-time admin setup on SoftAP
curl -X POST http://192.168.4.1/api/v1/system/setAuth \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"your-strong-password"}'

# Device info (with Basic Auth once configured)
curl -u admin:your-strong-password http://192.168.4.1/api/v1/system/getDevInfo

# Full-screen text (proportional Inter Medium + European / CJK glyphs)
curl -u admin:your-strong-password -X POST http://192.168.4.1/api/v1/display/renderText \
  -H 'Content-Type: application/json' \
  -d '{"text":"Sala Ágora · 24.5°C","scale":4}'

# Disable STA/LAN HTTP access (SoftAP & MQTT unaffected)
curl -u admin:your-strong-password -X POST http://192.168.4.1/api/v1/system/setSecurityParam \
  -H 'Content-Type: application/json' \
  -d '{"lanHttpEnabled":false}'

# Set a custom SoftAP Wi-Fi password (8–63 printable ASCII; reloads SoftAP if active)
curl -u admin:your-strong-password -X POST http://192.168.4.1/api/v1/system/setSecurityParam \
  -H 'Content-Type: application/json' \
  -d '{"softApPass":"MyStrongApPass123"}'

# Reset the SoftAP Wi-Fi password back to default (12345678)
curl -u admin:your-strong-password -X POST http://192.168.4.1/api/v1/system/setSecurityParam \
  -H 'Content-Type: application/json' \
  -d '{"resetSoftApPass":true}'
```

## Related Pages

- [MQTT Protocol](./2-mqtt-protocol.md)
- [Display Panel Characteristics](../3-hardware-guide/1-display-panel.md)
- [Development Environment](./0-development-environment.md)
