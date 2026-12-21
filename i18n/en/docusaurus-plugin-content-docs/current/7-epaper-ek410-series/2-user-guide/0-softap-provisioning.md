---
id: ek410-softap-provisioning
title: Provisioning and Connectivity
sidebar_position: 0
description: SoftAP / BLE provisioning, Wi-Fi try-then-save, MQTT / MQTTS fields, and common troubleshooting.
keywords: [EK410, SoftAP, BLE, NeoLinker, CT-Prov, provisioning, Wi-Fi, MQTT]
tags: [EK410, user guide, provisioning]
---

# Provisioning and Connectivity

This page explains what to click and what each field does. The full SoftAP path for first setup is in [Quick start](../1-quick-start.md).

The SoftAP and BLE provisioning windows are **one firmware, mutually exclusive at runtime**: starting one stops the other. SoftAP can be configured from a phone or computer browser, or with the desktop tool [NeoLinker](/docs/neolinker/overview); the BLE channel is used by NeoLinker.

## Entry: Network page

Click **Network** on the left. Three sections: **Wi‑Fi**, **MQTT**, **Provisioning**.

By default the nearby list is **collapsed** (only **Show networks** / **Refresh**):

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/network.png" alt="Network page default (list collapsed)" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

Click **Show networks** (or **Refresh** after a successful scan) to expand; **tap a row to fill SSID**:

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/network-scan-expanded.png" alt="Show networks expanded nearby AP list" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

---

## SoftAP hotspot (web provisioning)

### Open / close

| Method | Action |
| :--- | :--- |
| Button | **Long-press MAIN ~2.5 s** → blue blink; guide page on panel |
| Web | **Network** → provisioning method → **Open SoftAP** |
| Close hotspot | **Short-press MAIN**; or close on banner / provisioning section; or idle timeout |
| API | `POST /api/v1/network/openSoftAp` / `closeSoftAp` (may return before toggle completes—poll `getDevInfo.softapUp`) |

### Connection parameters (phone / PC)

| Item | Value |
| :--- | :--- |
| Hotspot name | `EK410_<MAC6>` (**STA / factory-burned MAC** last 3 bytes, uppercase hex; matches the panel, Overview `devMac`, and the back label) |
| Password | Default `12345678` (`v1.3.18+` supports custom 8–63 printable ASCII or one-click reset in **System → Security**; factory reset restores `12345678`) |
| Browser URL | `http://192.168.4.1` (not https) |
| Idle close | ~**2 minutes** no activity (HTTP access renews timer) |
| Hard cap | ~**15 minutes**, closes even with clients |

:::note SSID & MAC rule (v1.3.17+)
From firmware **v1.3.17**, both the SoftAP SSID (`EK410_<MAC6>`) and BLE advertise name (`EK410-<MAC6>`) directly use the last 3 bytes of the **STA / factory-burned MAC** (uppercase hex, **no `+1`**), matching `getDevInfo.devMac` and the back label 1:1. Only legacy firmware `≤ v1.3.16` used the ESP32 SoftAP MAC (usually `STA+1`). When in doubt, trust the on-screen setup guide or `softApSsid`.
:::

While provisioning the device is **APSTA**: hotspot and home Wi‑Fi can coexist, so you see **Save and connect** try results in the browser.

### First-time credential setup and LAN HTTP toggle (1.3.15+)

- **First-time admin setup**: no default password is shipped; out of the box or after a factory reset, credentials must be initialized over physical SoftAP (`http://192.168.4.1`). Until configured, business routes over the STA LAN IP return `403`.
- **Disabling LAN HTTP (`lanHttpEnabled`)**: if STA/LAN HTTP is disabled in **System → Security** or via MQTT `set_security`, port 80 HTTP opens only during physical SoftAP windows (**MQTT messaging and panel refreshes stay unaffected**); long-pressing **MAIN** still opens SoftAP anytime for maintenance.

### Panel after hotspot closes

- If the user never pushed a frame: CamThink logo returns;
- If `lastfrm` exists: last user image returns;
- Hardware **RESET**: exits SoftAP / BLE handoff and restores last frame.

---

## BLE CT-Prov (NeoLinker)

For provisioning with NeoLinker on a computer, without manually joining the hotspot. NeoLinker is a Windows / macOS desktop tool.

| Step | Action |
| :--- | :--- |
| 1 | **Long-press PAGE ~2.5 s** (or **Network** → **Open BLE (NeoLink)**) |
| 2 | LED **cyan blink**; SoftAP / web server stops |
| 3 | Open [NeoLinker](/docs/neolinker/overview) on your computer; look for advertise name **`EK410-XXXXXX`** (**hyphen** `-`, same last 3 bytes of STA / factory MAC with no `+1`, matching the SoftAP SSID — not the underscore SoftAP SSID) |
| 4 | Complete the CT-Prov/1 configuration as NeoLinker prompts |
| 5 | Exit: **short-press MAIN**, long-press PAGE again, ~2 min idle, `session.close`, or long-press MAIN for SoftAP |

`openBleProv` may pass `{idleSec}` (CI). Max window same as SoftAP, ~15 minutes. From firmware **1.3.15**, BLE CT-Prov uses dedicated model code `0x04` (distinct from NE503) and **non-bonding ephemeral LE Secure Connections** — preserving GATT link encryption while eliminating OS Bluetooth bond out-of-sync errors after factory reset or switching hosts. Protocol: [`docs/ct_prov.md`](https://github.com/camthink-ai/EK410/blob/main/docs/ct_prov.md); HTTP can also POST JSON to `/api/v1/ctprov` (open on SoftAP for NeoLinker compatibility; requires Basic Auth on STA IP once configured).

:::tip Using NeoLinker over SoftAP
After long-pressing MAIN to open SoftAP, NeoLinker can also join the `EK410_<MAC6>` hotspot automatically and open the device's configuration page, where the same Wi-Fi / MQTT configuration is done, so there is no need to type the hotspot password. See the [NeoLinker docs](/docs/neolinker/overview).
:::

---

## Wi‑Fi: steps and fields

### Recommended sequence

1. **Network** → Wi‑Fi card.
2. **Refresh**, pick SSID from list (fills input).
3. Enter password; **Show** to verify.
4. **Save and connect**, watch card header.
5. Success: green “Connected” + SSID + IP; failure: fix password (old good config not wiped).

### Field reference

| Field / control | Required | Notes |
| :--- | :--- | :--- |
| Nearby networks | — | Refresh to scan; expand/collapse |
| SSID | Yes | 2.4 GHz; manual entry OK |
| Password | Encrypted nets | **Never returned on read**; empty on same SSID keeps stored password |
| Save and connect | — | **~20 s try-first, NVS only on success**; no reboot |

### Connection state (Overview / `wifiState`)

| State | Meaning | Action |
| :--- | :--- | :--- |
| Disconnected / idle | No creds or not connecting | Save Wi‑Fi |
| Connecting | Try in progress | Wait |
| Connected | Has IP | MQTT, push images |
| Reconnecting | Was up, dropped; backoff 1s→60s | Check signal/password; save again |

---

## MQTT: steps and fields

### Recommended sequence

1. Wi‑Fi must be **Connected** (test needs STA).
2. **Protocol**: MQTT or MQTTS (match platform; **not** auto from port).
3. **Server**, **port** (MQTT 1883, MQTTS 8883 typical).
4. MQTTS: **Verify certificate** default **on** (system CA); lab self-signed—off or paste custom CA PEM.
5. **Client ID** read-only (`ek410-{deviceId}`)—do not edit.
6. **QoS** usually 1.
7. Username / password per platform.
8. Expand **View MQTT topics**, check uplink / downlink.
9. **Test connection**, then **Save**.
10. Approve device in NeoMind device list.

### Field reference

| Field | Notes |
| :--- | :--- |
| Protocol | Explicit `MQTT` / `MQTTS` |
| Verify certificate | MQTTS default on; off for internal lab only |
| Custom CA | Optional PEM; empty = system CA bundle |
| Server / port | Required |
| Client ID | Read-only `ek410-{deviceId}` |
| QoS | 0 / 1 / 2 |
| Username / password | Optional; password **never read back** (`hasPassword`). Empty only if **host and username unchanged**; changing either clears stored password and may show `warn` |
| Uplink / downlink topics | Read-only: `device/ek410_Eink/{deviceId}/uplink\|downlink` |

### MQTT test on SoftAP

- Must be on home Wi‑Fi (APSTA).
- Page may freeze briefly on save/test—normal; then Overview MQTT badge or `mqttConnected`.
- On SoftAP prefer save + poll Overview over repeated test clicks.

Command/report formats: [MQTT protocol](../4-software-guide/2-mqtt-protocol.md).

---

## FAQ

| Symptom | Check | Fix |
| :--- | :--- | :--- |
| Hotspot not found | MAIN ≥2.5 s, blue LED? 15 min auto-close? | Long-press MAIN; `v1.3.17+` matches the STA MAC suffix exactly (legacy `≤ 1.3.16` used `STA+1`) — check the panel / `softApSsid` |
| 192.168.4.1 no response | Still on device hotspot? Phone on cellular? | Disable mobile data; exit BLE if just opened |
| Wi‑Fi keeps reconnecting | Password, 2.4 GHz, signal, AP isolation | **Save and connect** again (~**20 s** try-connect) |
| MQTT fails | Protocol/port, certs, password cleared on host change | Test; re-enter password after host/user change |
| BLE fails | Cyan LED? SoftAP still on? Looking for underscore name? | Close SoftAP; search **`EK410-XXXXXX`** (hyphen); reopen BLE after idle |

---

## Related

- [Quick start](../1-quick-start.md)
- [NeoLinker provisioning tool](/docs/neolinker/overview)
- [HTTP API](../4-software-guide/1-http-api.md)
- [MQTT protocol](../4-software-guide/2-mqtt-protocol.md)
- [System maintenance](./3-system-maintenance.md) (factory reset requires re-provision)
