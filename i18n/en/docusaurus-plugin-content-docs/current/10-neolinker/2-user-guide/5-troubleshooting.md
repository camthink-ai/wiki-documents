---
description: NeoLinker troubleshooting — BLE device not found, unknown model shown, Bluetooth pairing failures, softAP connection problems, delivery error codes, missing WebView2, NE503 not showing up on the LAN, and issues on macOS, with symptoms, causes, and fixes — plus the known issues of released versions.
keywords: [NeoLinker, troubleshooting, FAQ, BLE, pairing, softAP, WebView2, error codes, macOS, EK410]
tags: [NeoLinker, Troubleshooting]
---

# Troubleshooting

Work through the scenarios below. If nothing helps, open an issue in the [NeoLinker repository](https://github.com/camthink-ai/NeoLinker/issues) with the exported session history and environment info (OS and version, NeoLinker version, Bluetooth adapter, …).

## Known issues in released versions (v0.3.0)

- **No Bluetooth adapter, or Bluetooth turned off: nothing shows up on any channel, and Rescan does nothing.** In this version the three scan channels start as one group, so when the BLE channel cannot start, the hotspot and LAN channels never start either. Turn system Bluetooth on, or plug in a USB Bluetooth adapter, then rescan. Later versions fix this: the other two channels keep scanning when Bluetooth is unavailable.
- **The MQTT form has no server-address field.** In this version only the port, username, password, etc. can be changed; to switch brokers, use the device's own configuration web page — later versions add the field.

## BLE scan finds nothing

**Symptom**: the BLE channel stays empty for a long time.

- Confirm the device is really in **configuration mode** (see the material shipped with the device);
- Confirm the self-check page shows **BLE available**: system Bluetooth on, adapter driver healthy; on desktop PCs use a USB Bluetooth adapter;
- **Move closer** — broadcasts may not be received at very low RSSI;
- Make sure no other host is configuring the device (a device broadcasting its BUSY flag is hard to spot);
- Mind the NE101 **configuration window**: a device stays configurable for about 60 s after power-on (LED flashing blue) and auto-sleeps after ~1 minute idle — press the config button to wake it and retry;
- NE301: a double click on the **capture button** opens the provisioning window (the LED blinks at 2 Hz) and the advertised name is `NE301-XXXXXX`; the window ends 30 minutes after the double click at the latest — double-click again afterwards;
- EK410: hold the **PAGE** key for about 2.5 s to open BLE provisioning (status LED flashing cyan); the advertised name is `EK410-XXXXXX`. SoftAP and BLE windows are mutually exclusive — while the hotspot is on, BLE does not show up; since firmware 1.3.11 a short press on MAIN leaves the current provisioning mode, after which PAGE can be held again for BLE provisioning;
- Cross-check with another device to isolate whether it is the device or the PC.

## The scan list shows an "unknown model"

**Symptom**: the device appears in the list, but the model column does not name a model.

- The app is too old to know this device: the released v0.3.0 supports NE101 / NE301 / NE503 only; EK410 support arrives in a later release. Update to the latest version from [GitHub Releases](https://github.com/camthink-ai/NeoLinker/releases/latest);
- The version is shown at the bottom of the app's sidebar. Note a known issue in the released v0.3.0: the sidebar and exported receipts show v0.2.0 — a display error, fixed in later versions.

## Bluetooth pairing fails / connect times out

**Symptom**: pairing fails after clicking Connect, or the connection hangs.

- Remove any existing pairing record in Windows Bluetooth settings (on macOS, in System Settings › Bluetooth), then reconnect from the scan page;
- The BLE link is encrypted — always confirm the pairing prompt (do not dismiss it);
- Mind distance and interference: keep away from microwaves / USB 3.0 hubs;
- For repeated failures, toggle the PC's Bluetooth off and on (airplane mode or restart the Bluetooth service) and retry.

## softAP will not connect

**Symptom**: the SSID is visible on the hotspot channel, but joining fails, or the device page does not open once joined.

- Clicking **Connect** first asks for confirmation ("Open web console"); only then does the app join the device hotspot (NE101 hotspots are named `<MODEL>_<MAC suffix>`, e.g. `NE101-P_BBC6DC`); your current Wi-Fi drops meanwhile and comes back after **Disconnect and restore Wi-Fi**;
- The EK410 hotspot is WPA2-protected and the app joins it itself; to join manually, the passphrase is `12345678` (shown on the device's setup screen) and the management address is `http://192.168.4.1`;
- If joining fails, manually disconnect the PC's other Wi-Fi networks and retry;
- If the device page does not open, click **Reopen**; a device left without access for a long time goes to sleep — wake it first. If the embedded browser will not start or fails to load, click **Open in browser**;
- If you access the device manually, see the address table in [Discover Devices](./2-discover-devices.md).

## Delivery fails (error codes)

**Symptom**: after clicking **Deliver config** the app stays on the config page and shows "Delivery rejected; your entries are preserved" with the error code; fix the input and deliver again.

Check against the error-code table in [Provision a Device](./3-provision-device.md):

- `INVALID_ARGUMENT` — fix per the form's validation hints;
- `SECTION_NOT_SUPPORTED` / `FIELD_NOT_SUPPORTED` — the model / module does not support this section or field; remove it and retry;
- `BUSY` — wait and retry; make sure no other host is configuring the same device;
- `STORAGE_FAILED` — retry; repeated occurrences point to a storage problem on the device.

## Missing WebView2 (Windows)

**Symptom**: a WebView2 prompt at startup or when opening a device web page (a hotspot device's configuration page, the NE503 management page).

Install the [WebView2 Evergreen runtime](https://developer.microsoft.com/microsoft-edge/webview2/) (x64) and restart the app. If the embedded browser fails to start, the panel lets you open the page in the system browser instead. See [Install & Setup](./1-install-setup.md).

## NE503 not discovered on the LAN

**Symptom**: both the device and the PC are on the network, but the LAN channel stays empty.

- Confirm both are on the **same subnet** (CT-Disc uses UDP multicast, which does not cross subnets by default);
- Check that switches / routers forward multicast;
- Wait a few seconds — the device announces `ct-announce` periodically;
- Confirm the device firmware supports CT-Disc;
- On macOS 15 and later, confirm NeoLinker is enabled under System Settings › Privacy & Security › Local Network: CT-Disc relies on UDP multicast, and receiving multicast needs this permission.

## Delivery succeeded, but the device never joins Wi-Fi

This is not a tool fault: NeoLinker only **writes and persists** the configuration; it does not verify runtime connectivity. Check:

- SSID and password (if the device only supports 2.4 GHz, make sure the router has that band enabled — follow the device manual);
- The device-side logs or local page for association status;
- Router-side MAC filtering / allow-lists.

## Issues on macOS

A few things work differently on macOS; the common ones are listed here.

- **The app will not open, with an "unidentified developer" warning**: the build is unsigned. Find the app in Finder, right-click it, choose "Open", and confirm once more;
- **The self-check shows the softAP channel unavailable**: make sure Wi-Fi is turned on. With Wi-Fi off, the scan page shows a limited state and offers an "Open Wi-Fi settings" button;
- **The self-check shows the AP channel as limited, with a location reason**: macOS only shows Wi-Fi network names to apps authorized for Location Services, and the app never reads your position. The first scan brings up the system prompt; choose "Allow" and the AP channel becomes available again shortly. If "Don't Allow" was chosen earlier, turn NeoLinker on under System Settings › Privacy & Security › Location Services, or use the "Open Location Services settings" button on the AP card's details. CI builds are unsigned, so a new build may make the system ask again;
- **The system asks for Local Network access**: this appears on macOS 15 and later. Choose "Allow": talking to devices on the LAN — the device page after joining a hotspot, CT-Disc discovery of an NE503 — depends on it;
- **Camera QR scanning unavailable**: make sure NeoLinker is allowed under System Settings › Privacy & Security › Camera; if it still fails, switch to image upload;
- **The embedded management page fails to load**: press "Retry" first; if it still fails, use the button on the failure panel to open the page in the system browser.

## Other

- **UI language / theme**: switch from the top-right corner or Settings — see [Install & Setup](./1-install-setup.md);
- **Build-from-source** problems: see the [NeoLinker repository README](https://github.com/camthink-ai/NeoLinker) and its CI configuration.
