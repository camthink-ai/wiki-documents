---
description: Discovering devices with NeoLinker — the three channels (BLE advertisement scan, softAP SSID scan, LAN CT-Disc), model and channel filters, QR-code entry, how each model enters configuration mode, how hotspot devices open their configuration page, and the embedded NE503 management page.
keywords: [NeoLinker, device discovery, BLE scan, softAP, CT-Disc, QR entry, RSSI, EK410]
tags: [NeoLinker, Device Discovery]
---

# Discover Devices

The scan page runs **three discovery channels** at once; which one a device shows up on depends on its model and current state. The unified list shows model, channel, signal strength (RSSI), and last-seen time, with pagination and filters.

| Channel | Models | Prerequisite | Best for |
| ------ | ------ | ------ | ------ |
| **BLE advertisement scan** | NE101, NE301, EK410 | Bluetooth adapter available | Production-line / field batch provisioning — devices need no network |
| **softAP SSID scan** | NE101, NE301, EK410 | WLAN adapter in the PC | Join the device hotspot and open the device's own configuration page |
| **LAN discovery (CT-Disc)** | NE503 | PC and device on the same subnet | Management entry for networked devices |

## BLE advertisement scan

A device in configuration mode advertises itself over BLE (model code, address suffix, and a provisionable flag). NeoLinker scans continuously and aggregates:

- **Signal strength (RSSI)** helps you judge distance — closer is more stable;
- The **BUSY / provisionable flags** from the advertisement are reflected in the list state (a device being configured elsewhere shows busy);
- After a device goes offline its row dims and is marked "signal lost", keeping the **last-seen** time, and is removed once it times out;
- Mind the **configuration window** (NE101): a device stays configurable for about 60 s after power-on (LED flashing blue) and auto-sleeps after ~1 minute idle — press the config button to wake it and retry;
- NE301: a double click on the **capture button** opens the provisioning window (the LED blinks at 2 Hz) and the advertised name is `NE301-XXXXXX` (hyphen). The window lasts 5 minutes, stays open while a session is live, ends 30 minutes after the double click at the latest, and another double click closes it;
- EK410: hold the **PAGE** key for about 2.5 s; the status LED flashes cyan and the advertised name is `EK410-XXXXXX` (hyphen). The window closes by itself after about 2 minutes idle or about 15 minutes at most (since firmware 1.3.11 a short press on **MAIN** also leaves it). SoftAP and BLE windows are mutually exclusive — while the hotspot is on, BLE does not show up. See the [EK410 docs](/docs/epaper-ek410-series/ek410-quick-start).

## softAP SSID scan

In configuration mode a device opens a hotspot. NeoLinker recognizes two kinds of hotspot name: the protocol's `CT-AP-<address suffix>`, and a model prefix followed by the address suffix — `<MODEL>_<MAC suffix>` on the NE101 (e.g. `NE101-P_BBC6DC`) and `EK410_<MAC suffix>` on the EK410. NeoLinker scans the WLAN for such SSIDs and lists them.

The hotspot channel has **no in-app provisioning session**. After you pick a device and click **Connect**, the app says it will join the device hotspot (your current Wi-Fi drops meanwhile; the EK410 hotspot is WPA2-protected and the app supplies the passphrase). Once confirmed it joins the hotspot and opens the device's own configuration page inside the app; the panel can also open it in the system browser. The configuration happens on that page — NeoLinker's forms and delivery are not involved and no receipt is produced. Click **Disconnect and restore Wi-Fi** when done to return the PC to its previous network. The in-app session (connect → capabilities → forms → deliver → receipt) runs over the BLE channel — see [Provision a Device](./3-provision-device.md).

The prerequisites differ by system: hotspot enumeration needs administrator rights on Windows, and Location Services authorization on macOS (asked for at the first scan; without it the AP channel shows as limited) — see [Install & Setup](./1-install-setup.md).

Default softAP addresses by model:

| Model | Default softAP address |
| ------ | ------ |
| NE101 | `192.168.1.1` |
| NE301 | `192.168.10.10` |
| NE503 | — (NeoLinker finds an NE503 on the LAN and never joins its hotspot) |
| EK410 | `192.168.4.1` (hotspot passphrase `12345678`, shown on the device's setup screen) |

## LAN discovery (CT-Disc)

Once an NE503 is on the network, it multicasts `ct-announce` (serial number, IP, port, capabilities) every few seconds. As long as the PC is on the **same subnet**, the LAN channel lists it. From there you can open the device's management page inside the app (NE503 has no in-app provisioning session).

## Filters and QR entry

- **Model / channel filters**: narrow the list from the top of the page — on a production line, show only the target model;
- **QR entry**: open the QR entry point and scan the code shipped with the device using the PC camera, or upload a photo of the code, to jump straight to that device.

<img src="https://resources.camthink.ai/wiki/img/neolinker/user-guide/discover-devices/scan-en.webp" alt="Scan page — filters + device list" />

## Embedded NE503 management page

For an NE503 discovered over LAN the row's button is **Connect** as well; clicking it opens the device's management page (`https://<device IP>/`) in a window inside the app — no browser, no typing IP addresses. If the device cannot be reached, the window offers a retry and a way to open the page in the system browser.

---

Next: pick a device found over BLE and continue with [Provision a Device](./3-provision-device.md).
