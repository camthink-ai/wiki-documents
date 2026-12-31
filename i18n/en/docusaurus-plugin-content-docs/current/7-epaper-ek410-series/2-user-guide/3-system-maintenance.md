---
id: ek410-system-maintenance
title: System Maintenance
sidebar_position: 3
description: Device info, rename, event log, OTA upgrade, reboot, and factory reset step by step.
keywords: [EK410, system maintenance, OTA, firmware upgrade, factory reset]
tags: [EK410, user guide, maintenance]
---

# System Maintenance

The **System** page covers: preferences, device info, security, event log, dangerous actions, work mode, name & upgrade. Work mode details: [Power management](./2-power-management.md).

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1318/system.png" alt="System page" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

---

## Device information

In **Device information**:

| UI item | Meaning |
| :--- | :--- |
| MAC | STA MAC |
| Firmware | Current version (this wiki targets **1.3.20**) |
| Partition | Active OTA slot (`ota_0` / `ota_1`) |

More from `getDevInfo` (Overview uses it): `deviceId`, line-burned `sn` / `hwVer` / `hwModel` / `country`, IP, Wi‑Fi/MQTT state, `authConfigured` / `lanHttpEnabled`, `batteryPercent`, `uptime_s`, `otaState`, `powerMode` / `sleepMin` / `wakeSec`, `softapUp` / `bleProvUp`, etc.

---

## Security: Initial Setup, Password, LAN HTTP Toggle & SoftAP Password

From firmware **1.3.15**, the Web console and HTTP API enforce authentication (no universal factory default password is shipped):

1. **First-time setup (SoftAP only)**: out of the box or after a factory reset, you must connect to SoftAP `http://192.168.4.1` to set the admin username and password (password 8–64 printable ASCII; username 1–32 chars, no spaces or `:`). Until configured, business routes over the STA LAN IP return `403`.
2. **Changing credentials**: in **System → Security**, enter the current password (`currentPassword`) and new credentials. Five consecutive auth failures trigger a 10 s `429` lockout.
3. **LAN HTTP toggle (`lanHttpEnabled`)**: enabled by default; turning it off closes port 80 HTTP on the STA LAN IP while **leaving MQTT unaffected**. If turned off during an active SoftAP window, SoftAP remains reachable until closed; you can always long-press **MAIN** (~2.5 s) later to reopen SoftAP for maintenance or to re-enable LAN HTTP.
4. **Custom SoftAP Wi-Fi password & reset (`1.3.18+`)**: the factory default password is `12345678`, and the SSID stays fixed at `EK410_<MAC6>` (cannot be renamed). In **System → Security**, enter a new password (**8–63 printable ASCII characters**) to customize, or click **Reset to default** to restore `12345678`. If SoftAP is active when saving or resetting, the UI prompts for confirmation and reloads SoftAP live (disconnecting clients using the old password); the on-screen SoftAP setup page and UART `AT+INFO` stay in sync with the active password, and firmware event logs never record plaintext SoftAP passwords.

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center', margin: '12px 0' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1318/system-security-softap.png" alt="System → Security: LAN HTTP toggle, admin credentials, and SoftAP Wi-Fi password" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/auth-setup.png" alt="First-time admin account setup over SoftAP" style={{ width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/auth-login.png" alt="LAN Web console sign-in gate" style={{ width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

---

## Rename device: steps

1. Scroll to **Name & upgrade**.
2. Edit **Device name** (UTF‑8, **max 32 bytes**; longer returns error).
3. **Save**.
4. Overview title and MQTT telemetry `devName` update.

:::tip
Overview polling **does not** overwrite a name you are still typing.
:::

---

## Event log: steps

1. **Event log** shows usage (e.g. cap ~48KB / 7 days).
2. **Download log**: text file for provision / Wi‑Fi / MQTT / display / sleep issues.
3. **Clear**: erase log (UI shows error on failure).

Do not post passwords or sensitive data in public tickets—redact before sharing.

---

## OTA upgrade: two methods

### Method A: upload local firmware (recommended on site)

1. Prepare release `ek410.bin` (or official package).
2. **Name & upgrade** → **Choose file**, select `.bin`.
3. **Upload upgrade**.
4. Watch progress; LED should be **magenta fast blink**.
5. Reboot into new slot; bootloader rolls back if panel self-test fails or device unreachable.

### Method B: HTTPS URL

1. Host firmware at HTTPS URL (**HTTP OTA forbidden**).
2. Enter `https://...` in **OTA URL**.
3. **URL upgrade**.
4. API may return success before download starts—watch page status or poll `otaState`:
   - `running`: in progress;
   - `failed`: see `otaError`, UI shows failure;
   - success: reboot into new firmware.

| Mechanism | Notes |
| :--- | :--- |
| Dual partition | `ota_0` / `ota_1` 3,520 KB each (`0x370000`, unified 8 MB layout; 4 MB on legacy 16 MB tables); failure keeps current system |
| Confirm | Panel self-test **and** device reachable (web up or STA online) before commit |
| MQTT | Pauses during large download, resumes after |

---

## Reboot

1. **Dangerous actions** → **Reboot device**.
2. Settings kept; wait for device on network before reopening console.

---

## Factory reset: steps and impact

Clears Wi‑Fi, MQTT, power settings, **HTTP admin credentials** (and restores `lanHttpEnabled = true`), any **custom SoftAP password** (restored to default `12345678` to prevent lockout), **BLE pairing**, and event log; **keeps `deviceId` and factory-burned `sn`/hardware metadata** (NeoMind identity unchanged), then reboots. SoftAP credential setup and re-provisioning are required afterward.

### Web

1. **Dangerous actions** → **Factory reset**.
2. Confirm per prompt.
3. After reboot, SoftAP or BLE again.

### Buttons (no web access)

| Method | Action |
| :--- | :--- |
| Power off | **MAIN + PAGE** hold ~**2.5 s then release** → deep sleep (MAIN wake only) |
| Factory | **Hold MAIN + PAGE together ~6 s** (overrides power-off; keeps `deviceId`) |
| Boot BOOT | Within ~50 ms of power-on, BOOT (GPIO9) low → factory; service use. **Holding BOOT through reset enters ROM download mode**—do not confuse with factory reset |

---

## Related

- [Power management](./2-power-management.md)
- [HTTP API](../4-software-guide/1-http-api.md)
- [Development environment](../4-software-guide/0-development-environment.md)