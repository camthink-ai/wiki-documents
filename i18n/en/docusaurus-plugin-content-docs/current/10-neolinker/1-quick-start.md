---
description: "Get NeoLinker running in 5 minutes: download & unzip → self-check → scan → connect → configure Wi-Fi → deliver and check the receipt. NE101 over BLE as the main path, with checkpoints and troubleshooting tips."
keywords: [NeoLinker, quick start, 5 minutes, BLE provisioning, Wi-Fi config, NE101, device discovery]
tags: [NeoLinker, Quick Start]
sidebar_label: "Quick Start"
---

# 5-Minute Quick Start

Take one NE101 from configuration mode to a finished receipt over the **BLE channel**. Every step has a ✓ checkpoint; if you get stuck, check the tip or [Troubleshooting](./2-user-guide/5-troubleshooting.md).

**Prerequisites**:

- A Windows 10/11 x64 PC with a working Bluetooth adapter (this page uses the BLE channel; in the released v0.3.0 nothing shows up on any channel when Bluetooth is unavailable — see [Troubleshooting](./2-user-guide/5-troubleshooting.md)); for macOS see [Install & Setup](./2-user-guide/1-install-setup.md)
- One NE101 camera in configuration mode (see the material shipped with the device)
- A Wi-Fi router (the camera and the PC do not need to be on the same network; if the device only supports the 2.4 GHz band, follow its manual)

---

## 1. Download and run

Download the latest `NeoLinker_v*_windows_x64.zip` from [GitHub Releases](https://github.com/camthink-ai/NeoLinker/releases/latest), unzip it anywhere, and double-click `NeoLinker.exe`. No installer.

<img src="https://resources.camthink.ai/wiki/img/neolinker/quick-start/selfcheck-en.webp" alt="Self-check page" />

✓ **Checkpoint**: the app opens in English or 中文 (switch language and light/dark theme in the top-right corner).

:::tip WebView2 (Windows only)
If the app or a device web page (a hotspot device's configuration page, the NE503 management page) complains about a missing WebView2, install the [WebView2 Evergreen runtime](https://developer.microsoft.com/microsoft-edge/webview2/) and retry; if the embedded browser will not start, the panel lets you open the page in the system browser instead.
:::

## 2. Self-check

The app opens on the **self-check page**, which checks each transport — BLE adapter / WLAN / LAN. Continue once the BLE row shows **available**.

✓ **Checkpoint**: the BLE row shows green / available.

:::tip BLE unavailable
Make sure system Bluetooth is on and the adapter driver is healthy; on a desktop PC, use a USB Bluetooth adapter. Details in [Install & Setup](./2-user-guide/1-install-setup.md).
:::

## 3. Scan for devices

On the **scan page** the app scans all three channels (BLE advertisements / softAP SSIDs / LAN CT-Disc). Once the NE101 is in configuration mode it appears in the list within seconds, with model, channel, signal strength, and last-seen time.

- Filter by **model / channel**; the list is paginated;
- Or use **QR entry**: scan the code shipped with the device with your camera, or upload a photo of it.

<img src="https://resources.camthink.ai/wiki/img/neolinker/quick-start/scan-en.webp" alt="Scan page with device list and filters" />

✓ **Checkpoint**: your NE101 shows up (BLE channel) with a reasonable signal.

:::tip Nothing appears
For NE101: confirm the device is in configuration mode (within ~60 s of power-on, LED flashing blue) and not too far away; the device auto-sleeps after ~1 minute of inactivity — press the config button to wake it and retry. How other models enter configuration mode is covered in [Discover Devices](./2-user-guide/2-discover-devices.md).
:::

## 4. Connect

Select the device in the list and click **Connect**. The BLE channel uses an encrypted link — if Windows shows a Bluetooth pairing prompt, confirm it. After connecting, the app reads device info and capabilities (which config modules it supports).

✓ **Checkpoint**: the connect page works through "pair → open the GATT link → read device info → read capabilities", then the config page opens with the device info (model / firmware / serial number) on it.

:::tip Pairing failure or timeout
Go back to the scan page and retry; repeated failures → [Troubleshooting](./2-user-guide/5-troubleshooting.md).
:::

:::note Devices found over a hotspot take a different path
After you click **Connect**, confirm joining the device hotspot; the app joins it and opens the device's own configuration page. The configuration happens on that page — not in the forms below — and no receipt is produced. Click **Disconnect and restore Wi-Fi** when done.
:::

## 5. Configure Wi-Fi

On the config page, open the **Wi-Fi network** module under **Configuration**:

1. Pick the target network — let the device scan nearby Wi-Fi and choose, or type the SSID manually;
2. Enter the password (the field has a show/hide toggle for verification);
3. The **Delivery preview** on the right shows the JSON that will be delivered (secrets are masked; **Show values** reveals them).

Sections the device does not support simply do not appear — forms are generated entirely from the device's capability report.

<img src="https://resources.camthink.ai/wiki/img/neolinker/quick-start/config-wifi-en.webp" alt="Config page Wi-Fi form + delivery preview" />

✓ **Checkpoint**: the Wi-Fi form is complete with no red validation errors.

## 6. Deliver and check the receipt

Click **Deliver config**. The device writes and persists the configuration; on success the app moves to the **result page** with the session receipt — the stored sections, a stored count, and the session completion time.

✓ **Checkpoint**: the result page shows a successful delivery whose receipt matches what you entered.

:::note Delivered ≠ online
A successful delivery means the configuration is persisted on the device. The device then connects to Wi-Fi on its own; the runtime outcome is surfaced by device logs or the platform side, outside this tool's feedback scope.
:::

## 7. Wrap up

- Click **Provision next device** to return to the scan page (production-line loop);
- Or open the **Session history** page to browse / export past sessions;
- NE503 users: after LAN discovery, click **Connect** to open the device's management page inside the app.

---

## Next steps

- [Install & Setup](./2-user-guide/1-install-setup.md) — WebView2, the Bluetooth adapter, macOS, and other runtime details
- [Discover Devices](./2-user-guide/2-discover-devices.md) — the three channels, how each model enters configuration mode, filters, and QR entry
- [Provision a Device](./2-user-guide/3-provision-device.md) — the seven config sections, delivery semantics, and per-model differences
- [Receipts & History](./2-user-guide/4-receipts-history.md) — receipt export and the production-line loop
