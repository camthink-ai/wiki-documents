---
id: ek410-mqtt-protocol
title: MQTT Protocol and NeoMind
sidebar_position: 2
description: EK410 NeoMind MQTT — connection parameters, topics, uplink formats and downlink commands.
keywords: [EK410, MQTT, NeoMind, protocol, commands]
tags: [EK410, software guide, MQTT]
---

# MQTT Protocol and NeoMind

EK410 joins NeoMind over MQTT as device type `ek410_Eink`. After Wi-Fi and MQTT are configured it appears pending approval; once approved, rules and agents can drive the device.

## Connection Parameters

| Item | Value |
| :--- | :--- |
| Device type | `ek410_Eink` |
| Client ID | `ek410-{deviceId}` |
| Uplink | `device/ek410_Eink/{deviceId}/uplink` |
| Downlink | `device/ek410_Eink/{deviceId}/downlink` |
| Transport | `mqtt` (TCP, default 1883) / `mqtts` (TLS; `tlsVerify` default true, optional custom CA) |
| Keepalive | 30 s (application telemetry heartbeat every 30 s) |
| Credentials | `getMqttParam` **never returns the password** — only `hasPassword`; re-enter the password after changing broker or username |

Topics are generated from `deviceId` and are read-only in the Web console. LWT publishes to the uplink topic (`type=status`, retain).

**From 1.3.11**: ordinary heartbeats are lean (tens to a hundred-odd bytes) and omit the ~160 KB `frame_preview_b64`; a preview is attached only after a frame change (and once after boot when `lastfrm` is restored). MQTT is paused for the ~20–40 s full refresh, then resumed.

## Uplink Messages

Flat JSON with a `type` discriminator:

### Telemetry (`telemetry`, every 30 s)

Lean heartbeat example (no preview):

```json
{
  "type": "telemetry",
  "devName": "EK410-A1B2C3D4",
  "deviceId": "a1b2c3d4",
  "clientId": "ek410-a1b2c3d4",
  "rssi_dbm": -58,
  "heap_free": 120000,
  "uptime_s": 3600,
  "fwVersion": "1.3.15",
  "panel": "EK410 7.09\" 1600x1200 6c",
  "battery_percent": 85,
  "battery_mv": 4000,
  "ip": "192.168.31.236",
  "httpServerUp": true,
  "lanHttpEnabled": true,
  "authConfigured": true,
  "hb": 1,
  "online": true,
  "ts": 3600
}
```

When a factory serial number is burned on the line, telemetry also includes `sn`. After a frame change the telemetry also carries `frame_preview_b64` / `frame_preview_mime` / `frame_preview_w` / `frame_preview_h` (~161 KB base64 preview) for NeoMind device type `ek410_Eink`.

### Status (`status`)

Online / offline (including LWT):

```json
{"type": "status", "state": "online", "clientId": "ek410-a1b2c3d4", "deviceId": "a1b2c3d4", "ts": 0}
```

### Command Ack (`cmd_ack`, emitted per downlink command)

Accept ack:

```json
{"type": "cmd_ack", "last_cmd": "render_text", "cmd_status": "queued", "detail": "queued", "deviceId": "a1b2c3d4", "ts": 42}
```

Completion ack (reliably flushed after reconnect from **1.3.15**):

```json
{"type": "cmd_ack", "last_cmd": "render_text", "cmd_status": "ok", "detail": "displayed", "deviceId": "a1b2c3d4", "ts": 85}
```

Display commands (`render_text`, `render_canvas`, `display_url`, `clear`) ack `queued` when accepted, then emit a completion `cmd_ack` (`ok`/`displayed` or `error` with reason). Because MQTT pauses briefly during the ~20–40 s full refresh or URL TLS download, firmware 1.3.15 adds a **bounded 4-slot offline completion ACK queue** (300 s TTL, drop-oldest on overflow, cleared on broker change) that flushes pending completion ACKs right after `MQTT_EVENT_CONNECTED` subscribes and publishes `online`; in `cycle` mode the device waits up to 10 s before deep sleep so pending ACKs drain cleanly. Sleep that cannot start gets an `error` `cmd_ack` (timer-driven sleep does not ack).

## Downlink Commands

JSON with `cmd` and optional `params` (or flat on the root). Every command gets a `cmd_ack`. Max command size 8192 bytes (auto reassembly); queue depth 4.

### Display

| `cmd` | Params | Behavior |
| :--- | :--- | :--- |
| `render_text` | `text` (word-wrap & auto-fit scale, up to 24 lines), `color`, `bg`, `scale` (1–13, default 3) | Full-screen proportional **Inter Medium** + GB2312 CJK text then refresh |
| `render_canvas` | Canvas JSON (same as HTTP `{bg, items[]}`) | Compose then refresh |
| `display_url` | `url` (≤511; 960000 B native / ≤ 700 KB JPEG / PNG, no WebP; LAN URLs allowed) | Fetch, decode, refresh |
| `clear` | `color` (optional, default white) | Solid fill then refresh |

### Device Management

| `cmd` | Params | Behavior |
| :--- | :--- | :--- |
| `ping` / `heartbeat` | — | Telemetry + `cmd_ack` (`pong`) |
| `reboot` | — | Ack then reboot |
| `sleep_now` / `sleep` | — | Ack then deep sleep (may fail with SoftAP up) |
| `set_power` | `mode` / `sleepMin` / `wakeSec` / `wakeUrl` / `imageQuality` (all optional) | Update power; only present fields change |
| `set_security` | `lanHttpEnabled` (bool) | Toggle STA/LAN HTTP server remotely without affecting MQTT (deferred until SoftAP closes if SoftAP is active) |

`mode`: `always` / `cycle` / `hibernate`; `wakeSec` 30–600 (default 120); `imageQuality`: `quality` / `speed`. See [Power Management](../2-user-guide/2-power-management.md).

### Example

Push a generic PNG image when content changes:

```json
{"cmd": "display_url", "params": {"url": "https://example.com/frames/1600x1200.png"}}
```

Or use a NeoMind v1.5.0 headless dashboard native-frame snapshot (`ek410-frame`, `Content-Length: 960000`, `Content-Type: image/x-ek410-raw`) for zero-decode direct rendering:

```json
{"cmd": "display_url", "params": {"url": "http://<neomind-host>:9375/api/share/<token>/snapshot?format=ek410-frame"}}
```

For scheduled frames: set `cycle` with `sleepMin` and `wakeUrl` (which can likewise point to the `ek410-frame` snapshot URL; optionally tune `wakeSec`).

For MQTT-only deployments, disable the STA/LAN HTTP server remotely (hardware SoftAP remains available for maintenance):

```json
{"cmd": "set_security", "params": {"lanHttpEnabled": false}}
```

## Refresh and Queue Limits

- Full refresh ~20–40 s; mid-refresh commands ack `error` / `render busy`, and MQTT itself is paused for that window.
- Full queue → `device busy`.
- MQTT may pause during OTA / large URL downloads and resume after; leaving BLE provisioning rebuilds Wi‑Fi / MQTT (do not reuse a stale session).
- MQTT does not drive the status LED; online presence is telemetry + LWT.

## Related Pages

- [HTTP API Reference](./1-http-api.md)
- [Provisioning and Connectivity](../2-user-guide/0-softap-provisioning.md)
- [Power Management](../2-user-guide/2-power-management.md)
- [NeoMind Device Onboarding](../../0-neomind/user-guide/3-onboard-device.md)
- [NeoMind Use Dashboards](../../0-neomind/user-guide/4-use-dashboard.md)
