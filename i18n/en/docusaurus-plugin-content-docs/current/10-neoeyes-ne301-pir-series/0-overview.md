---
description: "NeoEyes NE301 PIR series edge AI camera built on STM32N6 with built-in PIR human sensing and optional 850nm infrared night vision. Covers capabilities, model series, grouped specifications, SKU matrix, and applications."
keywords: [NeoEyes NE301 PIR, NE301 PIR+IR, edge AI camera, STM32N6, low power camera, PIR wake-up, infrared night vision, SKU selection]
tags: [NE301 PIR, AI Camera, Edge Computing, Product Overview, Model Selection]
---

import ApplicationScenarios from '@site/src/components/ApplicationScenarios';
import SupportGrid from '@site/src/components/SupportGrid';

# Product Information

## Overview

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/product/ne301-pir-with-antenna.webp" alt="NeoEyes NE301 PIR series camera (shown with external antenna)" width="24%" />
</div>

The NeoEyes NE301 PIR series is a dual-MCU edge AI camera built on the STM32N6 processor and STM32U0 low-power controller, delivering 0.6 TOPS of on-device AI compute. Compared with the standard NE301, this series integrates a passive infrared (PIR) sensor and a black waterproof Fresnel lens directly into the front enclosure, targeting **motion-triggered wake-up capture** and **close-range night illumination (with optional 850nm infrared night vision)**. All variants ship with a standard **rain shield**, support WiFi, 4G LTE Cat-1, and Wi-Fi HaLow connectivity, and offer battery-bay or USB-C power-tail (solar-ready) power options while sharing the same mainboard platform, firmware, and web console as the standard NE301.

### Key Capabilities

- **Low-power PIR wake-up**: Stays in deep sleep with only the built-in PIR sensor active; wakes the main controller upon human entry to capture, infer, report, and return to sleep.
- **On-device AI inference and filtering**: Powered by a 0.6 TOPS Neural-ART™ NPU running local object detection, pose estimation, and instance segmentation models so only matching frames are retained and uploaded.
- **Optional infrared night vision and auto day/night switch (PIR+IR)**: Integrates an ambient light sensor, IR-CUT dual filter, and 850nm IR LED to switch automatically to monochrome infrared imaging in the dark.
- **Flexible connectivity, power, and IP67 protection**: Sealed to IP67 with a standard rain shield, pairing WiFi, 4G LTE Cat-1, or Wi-Fi HaLow with a battery bay or USB-C power tail (solar-ready).
- **Web UI management and open ecosystem**: Browser-based preview, motion tuning, day/night configuration, MQTT/Webhook reporting, and hot-swappable models compatible with the standard NE301 toolchain.

### Model Series

The NE301 PIR series offers the **NE301 PIR** and **NE301 PIR+IR** models, sharing the same SoC, firmware architecture, and web console:

| Model | Human Sensing | Night Imaging | Documentation |
|:---|:---|:---|:---|
| **NE301 PIR** | Built-in PIR sensor (120° Fresnel lens) | White fill-light flash | [PIR Version Guide](./2-pir-version.md) |
| **NE301 PIR+IR** | Built-in PIR sensor (120° Fresnel lens) | 850nm infrared night vision (auto day/night switch) | [PIR+IR Version Guide](./3-pir-ir-version.md) |

## System Specifications

Key specifications of the NE301 PIR series are grouped below with shared specifications merged across both models. For full mainboard pinout and interface details, see the [NE301 series overview](../neoeyes-ne301-series/overview).

<table>
  <thead>
    <tr>
      <th>Category</th>
      <th>Item</th>
      <th>NE301 PIR</th>
      <th>NE301 PIR+IR</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td rowSpan="5">Core Platform</td>
      <td>MCU</td>
      <td colSpan="2">STM32N6 (Cortex-M55 @ 800 MHz, Arm Helium) + STM32U0 low-power controller</td>
    </tr>
    <tr>
      <td>AI Compute</td>
      <td colSpan="2">Neural-ART™ accelerator @ 1 GHz, 600 GOPS (0.6 TOPS), 3 TOPS/W efficiency</td>
    </tr>
    <tr>
      <td>Memory &amp; Storage</td>
      <td colSpan="2">4.2 MB SRAM / 64 MB PSRAM / 128 MB HyperFlash; Micro SD (TF) card expansion</td>
    </tr>
    <tr>
      <td>Video Codec</td>
      <td colSpan="2">Hardware H.264 and JPEG encoders, up to 1080p@30 fps</td>
    </tr>
    <tr>
      <td>Firmware Requirement</td>
      <td colSpan="2">v4.3.2 or later (factory preinstalled)</td>
    </tr>
    <tr>
      <td rowSpan="4">Sensing &amp; Imaging</td>
      <td>Human Sensing (PIR)</td>
      <td colSpan="2">Built-in anti-interference passive infrared sensor + black waterproof Fresnel lens; sensitivity levels 1–100, 4 scene presets</td>
    </tr>
    <tr>
      <td>PIR Detection Range</td>
      <td colSpan="2">120° horizontal; approx. 10 m straight ahead at 2 m wall mount, approx. 5 m radius at 3 m ceiling mount (see <a href="./pir-version">PIR Version Guide</a>)</td>
    </tr>
    <tr>
      <td>Capture Lens</td>
      <td>137° (WiFi) / 88° (4G LTE Cat-1, Wi-Fi HaLow)</td>
      <td>To be confirmed</td>
    </tr>
    <tr>
      <td>Night Imaging</td>
      <td>White fill-light flash (Always off / Always on / Custom schedule; brightness 0–100)</td>
      <td>850nm infrared night vision + IR-CUT dual filter + light-sensor auto day/night switch (IR intensity 0–100, default 50; 1–5 m close range)</td>
    </tr>
    <tr>
      <td rowSpan="3">Connectivity &amp; Power</td>
      <td>Wireless</td>
      <td colSpan="2">WiFi 6 / BLE; optional 4G LTE Cat-1 (Global / North America) or Wi-Fi HaLow (802.11ah)</td>
    </tr>
    <tr>
      <td>Power Options</td>
      <td colSpan="2">Battery bay (4× AA batteries, no cable) or USB-C power tail (DC 5 V; solar panel recommended for high-frequency outdoor use)</td>
    </tr>
    <tr>
      <td>Audio</td>
      <td colSpan="2">Not supported (no microphone or speaker)</td>
    </tr>
    <tr>
      <td rowSpan="3">Mechanical &amp; Environmental</td>
      <td>Form Factor</td>
      <td colSpan="2">Rain shield included across all SKUs; external antenna included on 4G LTE Cat-1 and Wi-Fi HaLow SKUs</td>
    </tr>
    <tr>
      <td>Ingress Protection</td>
      <td colSpan="2">IP67</td>
    </tr>
    <tr>
      <td>Dimensions / Weight / Temp</td>
      <td colSpan="2">Subject to final datasheet</td>
    </tr>
  </tbody>
</table>

> Check the firmware version in the web console under **System Settings → Firmware Upgrade**. For complete mainboard headers and peripheral interfaces, see the [NE301 series overview](../neoeyes-ne301-series/overview).

## Performance & Edge AI

### Low-Power PIR Wake-Up

During idle periods, the main controller, camera sensor, and wireless radio stay powered down while only the STM32U0 low-power domain and built-in PIR sensor monitor for thermal motion; IO level, scheduled, and remote wake-up triggers are also supported. For complex outdoor sites, the sensor offers configurable anti-interference pulse windows (2–8 s / 1–4 pulses) and ignore time (0.5–8 s), and firmware v4.3.2 allows triggers during live preview by default; see the [PIR Version Guide](./2-pir-version.md) for tuning details.

### Edge AI Compute & Filtering

The device ships with YOLOv8 Nano (COCO 80 classes) preloaded and supports hot-swapping custom models via the web console. Using **AI capture filtering** (**Capture Settings → Inference Configuration**, introduced in v4.3.2), object detection, pose estimation, and instance segmentation models filter captures by allowed labels and confidence threshold—discarding unmatched frames with no record—before uploading hits via MQTT/MQTTS/Webhook or buffering to a Micro SD card.

## Hardware & Selection

The NE301 PIR series inherits the compact housing and modular communication platform of the standard NE301, adding factory-sealed front PIR optics and a standard rain shield across all configurations.

### SKU Selection Matrix (NE301 PIR)

The NE301 PIR model ships in **8 SKUs** (4 connectivity options × 2 power configurations), all with a **standard rain shield**:

<table>
  <thead>
    <tr>
      <th>Scenario</th>
      <th>Connectivity</th>
      <th>Lens &amp; Antenna</th>
      <th>Power Options</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Indoor &amp; Near-Field</td>
      <td>WiFi</td>
      <td>137° · Internal</td>
      <td>Battery bay (low/medium, wire-free)<br />USB-C power tail (high frequency)</td>
    </tr>
    <tr>
      <td rowSpan="3">Outdoor &amp; Mid/Far-Field</td>
      <td>4G LTE Cat-1 (Global)</td>
      <td rowSpan="3">88° · External antenna</td>
      <td rowSpan="3">Battery bay (low/medium)<br />USB-C power tail (high frequency, solar-ready)</td>
    </tr>
    <tr>
      <td>4G LTE Cat-1 (North America)</td>
    </tr>
    <tr>
      <td>Wi-Fi HaLow</td>
    </tr>
  </tbody>
</table>

- **Lens & FOV**: The 88° lens (4G LTE Cat-1 / Wi-Fi HaLow) delivers sharper mid- and far-field detail, though it is narrower than the 120° PIR cone (triggers at the far edges may fall outside the camera frame); the 137° lens (WiFi) covers the entire 120° PIR zone.
- **Connectivity & power**: 4G LTE Cat-1 omits the internal PCB antenna in favor of the external antenna, while Wi-Fi HaLow requires a HaLow gateway. The **USB-C power tail is exclusive to NE301 PIR**; pairing it with an optional solar panel is recommended for high-frequency outdoor sites.
- **Model scope**: The matrix above covers the NE301 PIR model; official SKU combinations for the PIR+IR model will be added once finalized.

## Applications

Combining low-power PIR sensing with on-device AI filtering, the NeoEyes NE301 PIR series fits event-driven visual monitoring in off-grid and bandwidth-constrained environments.

### Outdoor Security & Field Monitoring

<div className="scenario-overview" style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "20px", flexWrap: "wrap" }}>
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-outdoor-overview.webp" alt="Outdoor security and field monitoring overview" style={{ width: "260px", maxWidth: "100%", borderRadius: "8px" }} />
  <p style={{ flex: "1", margin: 0, lineHeight: 1.6 }}>
    Built for off-grid outdoor sites without AC power or wired backhaul, the camera remains in deep sleep until motion triggers capture, pairing optional IR night vision with cellular or HaLow uplink for unattended operation.
  </p>
</div>

<ApplicationScenarios
  imagePosition="left"
  maxDescriptionLines={8}
  categories={[
    {
      title: "Use Cases",
      items: [
        {
          title: "Perimeter & Orchard Security",
          description: "Activates 850nm infrared night vision in dark perimeters and filters out foliage or small-animal triggers on device to deliver reliable intrusion alerts.",
          image: "https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-perimeter-orchard.webp",
          imageAlt: "Perimeter and orchard security illustration"
        },
        {
          title: "Wildlife & Field Ecology",
          description: "Designed for sparse outdoor events, extending battery life in remote habitats while filtering captures locally to upload only target observations.",
          image: "https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-wildlife-field.webp",
          imageAlt: "Wildlife and field ecology illustration"
        }
      ]
    }
  ]}
/>

### Indoor Access & Asset Protection

<div className="scenario-overview" style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "20px", flexWrap: "wrap" }}>
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-indoor-overview.webp" alt="Indoor access and asset protection overview" style={{ width: "260px", maxWidth: "100%", borderRadius: "8px" }} />
  <p style={{ flex: "1", margin: 0, lineHeight: 1.6 }}>
    Adds wire-free, motion-triggered visual monitoring to indoor spaces with wide-angle coverage, delivering instant event alerts to backend platforms without cabling modifications.
  </p>
</div>

<ApplicationScenarios
  imagePosition="left"
  maxDescriptionLines={8}
  categories={[
    {
      title: "Use Cases",
      items: [
        {
          title: "Server Room & Cabinet Security",
          description: "Mounts without cabling inside server rooms and equipment closets, waking immediately on approach to capture and push MQTT or Webhook tamper alerts.",
          image: "https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-server-room.webp",
          imageAlt: "Server room and cabinet security illustration"
        },
        {
          title: "Warehouse & Corridor Entryways",
          description: "Monitors storage aisles, doorways, and loading access points with accurate motion-triggered capture, supporting wired power for high-traffic entryways.",
          image: "https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-warehouse-corridor.webp",
          imageAlt: "Warehouse and corridor entryway illustration"
        }
      ]
    }
  ]}
/>

## Product Resources

### Tutorials

- [Quick Start](./1-quick-start.md): Power-up, web console login, motion detection setup, and first capture verification in ~20 minutes.
- [PIR Version Guide](./2-pir-version.md): Mounting rules, detection range tables, motion tuning, fill light, IO triggering, and AI capture filtering.
- [PIR+IR Version Guide](./3-pir-ir-version.md): Infrared night-vision hardware, light-sensor day/night switching, IR presets, and effective night range.
- [NE301 series overview](../neoeyes-ne301-series/overview): Mainboard specifications, swappable modules, mounting brackets, and developer resources.
- [NE301 Quick Start](../neoeyes-ne301-series/quick-start): Full walkthrough of the eight Web UI modules, MQTT/Webhook reporting, and OTA upgrades.

## Technical Support

<SupportGrid />

<!-- Author notes (not published): see the Chinese page for full provenance. Key points: restructured on 2026-12-17 to match docs/5-neoeyes-ne301-series/0-overview.md layout and engineering tone, with grouped HTML tables using rowSpan/colSpan to merge identical cells across models and SKUs; 8-SKU matrix sourced from user's SKU optimization doc; PIR+IR lens FOV, SKUs, and dimensions/weight/temp remain pending final datasheet. -->
