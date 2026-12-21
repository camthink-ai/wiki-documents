---
description: NeoLinker is a free, open-source desktop tool for CamThink devices — NE-series low-power AI cameras and the EK410 e-paper display — that runs on Windows and macOS; it discovers devices over BLE, the device's own softAP, or the local network — over BLE it walks through connect → configure → deliver → receipt check inside the app, over softAP it opens the device's own configuration page — and keeps an exportable receipt for every completed configuration.
keywords: [NeoLinker, device provisioning, BLE provisioning, softAP, CT-Prov, CT-Disc, NE101, NE301, NE503, EK410, macOS, desktop tool]
tags: [NeoLinker, Product Overview]
---

# What is NeoLinker?

NeoLinker is a **free and open-source** (Apache-2.0) desktop tool for **CamThink devices** — NE-series low-power AI cameras and the EK410 e-paper display. It discovers devices over Bluetooth LE, the device's own softAP, or the local network. Over Bluetooth it walks you through **connect → configure → deliver → receipt check** and finishes with a plain-text receipt per device that you can keep or export; over the device hotspot it joins the hotspot for you and opens the device's own configuration page. NeoLinker runs on Windows 10/11 and macOS (Apple Silicon) — see [Install & Setup](./2-user-guide/1-install-setup.md).

It is a **companion tool, not firmware**: put a device into configuration mode and pick it up in NeoLinker — over BLE the wizard takes it from there; over the device hotspot NeoLinker simply opens the device's configuration page. The UI is bilingual (English / 中文) with light and dark themes.

<img src="https://resources.camthink.ai/wiki/img/neolinker/overview/overview-en.webp" alt="NeoLinker main window: the device scan page in the dark theme" />

## Key Features

- **Environment self-check** — on launch the app checks each transport (BLE adapter / WLAN / LAN) so you know every channel's readiness before you start.
- **Multi-channel discovery** — BLE advertisement scan, softAP SSID scan, and LAN discovery (CT-Disc), with model filtering, pagination, and QR-code entry (scan or upload the code printed with the device).
- **Phase-driven provisioning** (BLE channel) — connect → read capabilities → configure per module → deliver → result, one screen per phase; a dropped link is detected automatically and one click resumes in place, and late duplicate results are dropped idempotently.
- **Capability-driven forms** — the device reports the config modules it supports (Wi-Fi / cellular / MQTT / webhook, …); forms are built from that report and prefilled with current values — the app never asks a device something it cannot answer.
- **Embedded web pages** — hotspot devices' configuration pages and the NE503 management page open inside the app, no browser needed (the system browser remains an option).
- **Receipts & history** — every completed session writes a plain-text receipt per device; past sessions are listed and exportable.

## How It Works

NeoLinker discovers devices over three channels, and what happens next depends on the channel. Over **BLE** there is **one wizard-style provisioning link**: the desktop opens a session, reads capabilities, then delivers all filled configuration in one atomic request (any validation failure rejects the whole request); the device persists it and reports back, and NeoLinker writes a receipt. The **device-hotspot channel** has no in-app provisioning session: NeoLinker only joins the hotspot and opens the device's own configuration page, where the configuration is done — no receipt is produced.

```mermaid
flowchart TB
    NL["NeoLinker desktop<br/>Windows 10/11 x64 · macOS (Apple Silicon)"]

    subgraph CH ["Discovery channels"]
        BLE["BLE advertisement scan<br/>CT-Prov/1 over GATT"]
        AP["Device hotspot scan"]
        LAN["LAN discovery<br/>CT-Disc UDP multicast"]
    end

    SESS["In-app provisioning session<br/>connect → read capabilities → fill config → deliver all at once → result"]
    RCT["Receipt<br/>plain text · exportable"]
    WEB["The device's own web page<br/>hotspot device's config page · NE503 management page<br/>opened inside the app, no receipt"]

    NL --> BLE & AP & LAN
    BLE -->|"NE101 · NE301 · EK410"| SESS
    AP  -->|"NE101 · NE301 · EK410"| WEB
    LAN -->|"NE503"| WEB
    SESS --> RCT

    classDef toolNode fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b
    classDef chanNode fill:#d5e8d4,stroke:#82b366,color:#1f4d1f
    classDef flowNode fill:#fff2cc,stroke:#d6b656,color:#7d6400
    class NL toolNode
    class BLE,AP,LAN chanNode
    class SESS,RCT,WEB flowNode
```

## Device Support

| Device | BLE (configure in the app) | Device hotspot (opens the device web page) | LAN (CT-Disc) | Notes |
| ------ | :---: | :---: | :---: | ----- |
| NE101 | ✅ | ✅ | — | Primary target |
| NE301 | ✅ | ✅ | — | Comm-module configuration (Wi-Fi / cellular / MQTT / webhook) |
| NE503 | — | — | ✅ | LAN discovery + embedded management page |
| EK410 | ✅ | ✅ | — | E-paper display terminal; Wi-Fi and MQTT configuration over BLE |

How to put each model into provisioning mode is covered in [Discover Devices](./2-user-guide/2-discover-devices.md); the EK410's save behaviour is covered in [Provision a Device](./2-user-guide/3-provision-device.md).

## Requirements & Download

| Item | Requirement |
| ---- | ---- |
| OS | Windows 10/11 x64 and macOS (Apple Silicon) — see [Install & Setup](./2-user-guide/1-install-setup.md) |
| Runtime | WebView2 Evergreen, Windows only (preinstalled on Windows 11 and most updated Windows 10); used for device web pages opened inside the app |
| Bluetooth | A Bluetooth adapter is required for the BLE channel (the released v0.3.0 cannot scan at all when Bluetooth is unavailable — see [Troubleshooting](./2-user-guide/5-troubleshooting.md)) |
| Install | None — unzip and run |

Choose the package for your platform from the [latest GitHub release](https://github.com/camthink-ai/NeoLinker/releases/latest). This permanent link automatically points to the newest release as versions are published.

| Platform | Package | Run |
| ---- | ---- | ---- |
| Windows x64 | `NeoLinker_v*_windows_x64.zip` | Unzip and run `NeoLinker.exe` |
| macOS (Apple Silicon) | `NeoLinker_v*_macos_arm64.zip` | Unzip and open `NeoLinker.app`; see [Install & Setup](./2-user-guide/1-install-setup.md) for the first launch |

:::note Version note
EK410 support, NE301 Bluetooth provisioning, and the macOS build arrive in versions after v0.3.0. v0.3.0 and earlier are Windows-only, support NE101 / NE301 / NE503, and have two known issues — see [Troubleshooting](./2-user-guide/5-troubleshooting.md).
:::

:::tip Five minutes to first receipt
Download & unzip → self-check → scan → connect → configure Wi-Fi → deliver and check the receipt — see [Quick Start](./1-quick-start.md).
:::

## Protocol References

The wire protocols NeoLinker implements are maintained (in English) in the [NeoLinker repository](https://github.com/camthink-ai/NeoLinker):

- [CT-Prov/1 — Communication Provisioning Protocol](https://github.com/camthink-ai/NeoLinker/blob/main/docs/ct-prov-protocol.md) (BLE GATT + softAP HTTP bindings)
- [CT-Prov/1 — Configuration Schema](https://github.com/camthink-ai/NeoLinker/blob/main/docs/ct-config-schema.md) (fields of every config section)
- [CT-Disc — Device Discovery & Management Protocol](https://github.com/camthink-ai/NeoLinker/blob/main/docs/ct-disc-protocol.md) (UDP multicast + MQTT)

## License

Apache-2.0, free and open source. Copyright 2026 CamThink Team.
