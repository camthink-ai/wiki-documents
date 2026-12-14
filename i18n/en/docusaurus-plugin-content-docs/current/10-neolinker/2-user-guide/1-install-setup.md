---
description: NeoLinker install and environment — unzip and run, the WebView2 Evergreen runtime, Bluetooth adapter requirements, language and theme settings, the macOS build and its permissions, and what each channel needs from your PC.
keywords: [NeoLinker, install, WebView2, Bluetooth adapter, system requirements, Windows, macOS]
tags: [NeoLinker, Install & Setup]
---

# Install & Setup

NeoLinker is a portable app: unzip and run. On Windows the environment requirements boil down to two things — the **WebView2 runtime** and a **Bluetooth adapter**; for macOS see the "macOS" section below.

## Download and run

1. Open the permanent [latest-release download page](https://github.com/camthink-ai/NeoLinker/releases/latest), which automatically points to the newest stable release;
2. Choose `NeoLinker_v*_windows_x64.zip` for Windows x64 or `NeoLinker_v*_macos_arm64.zip` for macOS (Apple Silicon);
3. Unzip to a writable folder, then run `NeoLinker.exe` on Windows or open `NeoLinker.app` on macOS (see the first-launch instructions below).

Runs with normal user rights, but **on Windows the softAP channel's hotspot enumeration needs administrator rights** — without elevation that channel degrades automatically (BLE / LAN are unaffected). Uninstall by deleting the folder.

## System requirements

| Item | Requirement | Notes |
| ---- | ---- | ---- |
| OS | Windows 10/11 x64 | Primary supported platform |
| OS | macOS (Apple Silicon) | The build is unsigned — right-click the app and choose "Open" the first time; see below |
| Runtime | WebView2 Evergreen | Windows only; preinstalled on Windows 11 and most updated Windows 10; the device web pages opened inside the app depend on it (a hotspot device's configuration page, the NE503 management page) |
| Bluetooth | A BLE-capable Bluetooth adapter | Only needed for the BLE channel; the hotspot / LAN channels work without it (the released v0.3.0 is the exception — see [Troubleshooting](./5-troubleshooting.md)) |
| Network | WLAN adapter / Ethernet | The softAP channel uses WLAN; the LAN channel (CT-Disc) uses Ethernet or same-subnet WLAN |

## WebView2 Evergreen runtime (Windows)

The embedded browser (hotspot devices' configuration pages, the NE503 management page) is based on WebView2. If the app complains about a missing runtime at startup or when opening a device page:

1. Open the [WebView2 download page](https://developer.microsoft.com/microsoft-edge/webview2/);
2. Download the **Evergreen Standalone** installer (x64) and run it;
3. Restart NeoLinker.

If the embedded browser fails to start, the panel lets you open the device page in the system browser instead.

## Bluetooth adapter (BLE channel)

- Laptops usually have Bluetooth built in — make sure the system switch is on;
- Desktop PCs can use any USB adapter that supports BLE (Bluetooth 4.0+);
- The **self-check page** at startup checks BLE / WLAN / LAN readiness — fix whichever row shows red.

## Language and theme

- The UI supports **English / 中文** and **light / dark** themes;
- Switch from the top-right corner or the **Settings page**; the choice is persisted across launches.

:::note macOS version note
The v0.4.0 macOS release does not persist language or theme across launches. This is fixed in the latest source and will ship in a subsequent release; Windows settings persistence is unaffected.
:::

## macOS

The macOS build supports Apple Silicon and shares the Windows feature set: BLE / device-hotspot / LAN discovery, provisioning, receipts, the self-check's Wi-Fi state, embedded device web pages, and camera QR scanning. Hotspot discovery and the hotspot join have been verified on a Mac running macOS 26.

Download `NeoLinker_v*_macos_arm64.zip` from the [latest-release download page](https://github.com/camthink-ai/NeoLinker/releases/latest), unzip it, and open `NeoLinker.app`. No CI run or Actions artifact is needed. The app is unsigned: right-click the app and choose "Open" the first time. Because it is unsigned, a new build may make the system ask for the two permissions below again.

Scanning for device hotspots needs **Location Services** authorization: macOS only shows Wi-Fi network names to apps that have it, and NeoLinker never reads your position. The first scan asks for it; while it is not granted the AP channel shows as limited, and the AP card's details offer a shortcut to the setting.

On macOS 15 and later the system also asks for **Local Network** access the first time the app reaches a device on the LAN. Allow it: the device page after joining a hotspot, and CT-Disc discovery of an NE503, both depend on it.

If the embedded management page cannot load, its failure panel can open the page in the system browser; if the camera cannot open, image upload still works.

## Build from source (optional)

NeoLinker is open source (Apache-2.0) and can be built with Flutter. The steps below are for Windows:

- Prerequisites: Windows 10/11 x64, Flutter 3.47.8 (pinned), Visual Studio 2022 Build Tools with the *Desktop development with C++* workload, and `nuget.exe` on `PATH`;
- Steps: clone the [NeoLinker repository](https://github.com/camthink-ai/NeoLinker), then in `apps/desktop_app` run `flutter pub get` → `flutter gen-l10n` → `flutter run -d windows` (or `flutter build windows --release`).

See the repository [README](https://github.com/camthink-ai/NeoLinker) for details.
