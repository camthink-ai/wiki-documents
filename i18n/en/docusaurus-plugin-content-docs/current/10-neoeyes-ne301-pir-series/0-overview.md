---
description: "NeoEyes NE301 PIR series product overview: the PIR and PIR+IR models, how they differ from the standard NE301, the core value, how to choose a model, product specifications, and firmware requirements."
keywords: [NE301 PIR, NE301 PIR+IR, product overview, model selection, PIR wake-up, infrared night vision, edge AI camera, low power]
tags: [NE301 PIR, product overview, model selection]
---

import SupportGrid from '@site/src/components/SupportGrid';

# Overview

The NeoEyes NE301 PIR series is a low-power edge AI camera that **lets the site decide when to capture**. The device sleeps by default and only wakes up to capture when someone enters the detection area; recognition runs on the device and only the result is sent out. The PIR+IR model adds infrared night vision, so it can still capture clear images after dark.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/wiki/img/neoeyes-ne301-pir-series/overview/ne301-pir-close-up.webp" alt="NeoEyes NE301 PIR series camera" width="35%" />
</div>

The series has two models:

| Model | Human sensing | Night imaging | Best for |
|:---|:---|:---|:---|
| **PIR** | Built-in PIR | Fill-light flash | Daytime scenes, or sites with lighting |
| **PIR+IR** | Built-in PIR | Infrared night vision with automatic day/night switching | Clear captures of targets at night |

Both models use the same SoC, the same firmware, and the same web console as the standard NE301; the WiFi, Cat-1, and Wi-Fi HaLow communication options and the battery-bay, power-tail-plus-solar power options all apply to both models — the PIR series is not a new communication or power variant.

## Value and Applications

### 1. PIR-triggered capture extends battery life and cuts on-site battery swaps

The device sleeps by default — it does not capture, does not connect, and consumes as little power as possible. When someone walks into the detection area, the PIR wakes the device first; the device completes "capture → on-device recognition → upload the result" and goes back to sleep. If nobody comes, the device stays asleep. The standard NE301 captures at fixed intervals or on remote commands, so it boots, shoots, and transmits even when nothing happens — the same battery now lasts because all of that wasted work is gone.

### 2. On-device AI filtering keeps image analysis focused

Recognition runs on the device right after capture. With AI capture filtering enabled, only photos that detected the specified target with sufficient confidence are saved and uploaded; misses are discarded on the spot. Filtering happens locally, so it consumes no upload bandwidth or platform storage; every image that reaches the platform contains the target, and analysis turns from "scrolling through empty frames" into "reading results". Filtering by target type is supported for the three model tasks: object detection, pose, and instance segmentation.

### 3. IR delivers clear images at night (PIR+IR)

PIR finds the person; IR lights the person up. The light sensor measures ambient brightness in real time; after dark it automatically removes the IR-CUT filter, switches the 850nm IR illuminator on, and the image changes from color to infrared black-and-white — no site lighting and no manual action required. Infrared light is almost invisible to the human eye (only a faint red dot up close in the dark), so the illumination is hard to notice. See [PIR+IR Version](./3-pir-ir-version.md) for configuration.

### 4. From passive capture to active, precise capture

The standard NE301 captures passively: it shoots on schedule whether or not a target is there, most photos are empty, and analysis happens afterwards by manually scrolling through them. The PIR series turns that around: PIR decides "when to capture" and AI decides "whether the capture is useful" — only photos that pass both gates reach you. Capture stops producing raw data and starts producing usable results.

### Typical scenarios

| Scenario | Recommended model | Why |
|:---|:---|:---|
| Perimeter security, orchard anti-theft | PIR+IR | Incidents happen mostly at night |
| Server-room and cabinet tamper monitoring | PIR | Site is lit |
| Warehouse entrances | PIR | Indoors, lit during the day |
| Field ecology monitoring | Choose by whether night images are needed | Few triggers, suits battery power |

## Differences from the Standard NE301

The difference is who decides when to capture.

| | Standard NE301 | NE301 PIR series |
|:---|:---|:---|
| Trigger | Fixed interval, or remote command | Only when a person enters the detection area |
| When nothing happens | Still captures | Stays asleep, does not capture |
| Human sensing | Requires an external PIR module | Built-in, factory-tuned |
| Night | Fill light | PIR: fill light; PIR+IR: infrared night vision |

## Models and Selection

### Which model to choose

Answer three questions:

1. **Do you need clear images of targets at night?** Yes — choose PIR+IR. No, or the site is lit — choose PIR.
2. **How often will triggers fire?** Rarely — use the battery-bay model. Often — use the power-tail model with a solar panel.
3. **Is there network coverage on site?** Short range — WiFi. Long range or many obstacles — Wi-Fi HaLow. No gateway — Cat-1.

Models with the Wi-Fi HaLow or Cat-1 communication module come with an external antenna:

<div align="center">
  <img src="https://resources.camthink.ai/wiki/wiki/img/neoeyes-ne301-pir-series/overview/ne301-pir-with-antenna.webp" alt="NeoEyes NE301 PIR series camera, antenna form of the Wi-Fi HaLow / Cat-1 models" width="36%" />
</div>

### The two PIR lenses

The PIR model's capture lens comes in two SKUs; the PIR detection area is the same:

| Lens | Horizontal FOV | Best for |
|:---|:---|:---|
| 88° | 88° | Watching one corridor or doorway, need to see farther |
| 137° | 137° | Watching an open area, need to see wider |

The PIR detection area is 120° horizontal — wider than the 88° lens's field of view: targets on both sides can trigger a capture but may be outside the frame; the 137° lens covers the whole detection area horizontally. See [PIR Version](./2-pir-version.md) for detection distances and mounting.

### How to confirm your model

Open the device web page, go to **Device Information**, and check the **Hardware Version** row:

| Hardware Version | Model |
|:---|:---|
| Contains `IR`, e.g. `1.3-ir` | PIR+IR |
| No `IR` | PIR |

See [Quick Start](./1-quick-start.md) for how to open the web page.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/wiki/img/neoeyes-ne301-pir-series/overview/device-information.png" alt="Device Information page showing Hardware Version 1.3-ir" width="60%" />
</div>

## Product Specifications

The SoC, storage, communication, and power of the PIR series are identical to the standard NE301; see the [NE301 series overview](../neoeyes-ne301-series/overview) for the full specifications. The table below lists only what is specific to the PIR series:

| Item | PIR | PIR+IR |
|:---|:---|:---|
| Human sensing | Passive infrared (PIR), built-in; sensitivity in 1–100 levels, 4 scene presets | Same as PIR |
| Detection area | 120° horizontal; about 10 m straight ahead when wall-mounted at 2 m ([direction table in PIR Version](./2-pir-version.md)) | Same as PIR |
| Night imaging | Fill-light flash: off / always on / custom time range, adjustable brightness | Infrared night vision (850nm): automatic day/night switching, adjustable IR intensity |
| Capture lens | 88° or 137° | To be confirmed |

:::note Specifications to be completed
Dimensions, weight, ingress protection, and operating temperature of the PIR series will follow the official datasheet and are not listed here yet.
:::

Firmware **v4.3.2 or later** is required (APP 4.3.2, Web 1.5.1.0, WiFi 2.17.6.83, WakeCore 0.2.7.6); new devices ship with it preinstalled. Check the firmware version under **System Settings → Firmware Upgrade**.

## Documentation Guide

| I want to... | Go to |
|:---|:---|
| Power up and configure for the first time | [Quick Start](./1-quick-start.md) |
| Tune trigger distance, avoid false triggers, choose a mounting spot | [PIR Version](./2-pir-version.md) |
| Use infrared night vision, day/night switching, and the IR light | [PIR+IR Version](./3-pir-ir-version.md) |
| Networking, firmware upgrade, MQTT, model training | [NE301 series documentation](../neoeyes-ne301-series/overview) |

## Support and Community

<SupportGrid />

<!-- Author notes (not published): see the Chinese page for the full provenance list. Key points: section order set by the user (value before differences); the four value headings are the user's own wording, do not rewrite; the PIR+IR lens SKU (88°/137°) is unconfirmed; typical-scenario table pending marketing confirmation; device screenshot taken from the PIR+IR unit (App 4.3.2.47, pre-release firmware) in English UI, read-only, MAC/SN cropped; re-shoot after firmware finalization. -->
