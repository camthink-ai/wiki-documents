---
description: "Guide for the NeoEyes NE301 PIR+IR model: infrared night-vision hardware, day/night switching configuration, IR intensity presets, effective night range, and troubleshooting."
keywords: [NE301 PIR+IR, infrared night vision, IR-CUT, day/night switching, light sensor, IR light, night capture]
tags: [NE301 PIR, infrared night vision, day/night switching, configuration guide]
---

# PIR+IR Version

This guide covers the infrared night-vision hardware, day/night switching, IR light tuning, effective night range, and troubleshooting for the **NE301 PIR+IR model** (firmware v4.3.2 or later). Motion detection setup, mounting rules, and AI capture filtering are shared with the PIR model; see [PIR Version](./2-pir-version.md).

## 1. Infrared Night-Vision Hardware

The PIR+IR model replaces the PIR model's white fill light with an infrared light board while keeping the rest of the hardware and features unchanged.

| Component | Role |
|:---|:---|
| IR light | Emits 850nm infrared light at night for illumination |
| Photoresistor (light sensor) | Measures ambient brightness in real time for automatic day/night switching |
| IR-CUT dual filter | Blocks infrared during the day for accurate color and retracts at night to pass infrared light |

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/ne301-pir-antenna-callouts.webp" alt="NeoEyes NE301 PIR series camera with numbered callouts: 1 capture lens, 2 ambient light sensor and IR illuminator, 3 PIR dome, 4 button, 5 rain shield, 6 external antenna" width="28%" />
</div>

> **① Capture lens**　**② Light sensor & IR illuminator** (left: ambient light sensor, right: 850nm IR LED)　**③ PIR dome**　**④ Button**　**⑤ Rain shield**　**⑥ External antenna** (4G LTE Cat-1 / Wi-Fi HaLow models)

**Keep the front-left ambient light sensor and front-right 850nm IR LED unobstructed**: blocking the light sensor disables automatic day/night switching, and blocking the IR LED causes black night captures; the PIR+IR model has no front status indicator. Firmware automatically detects the IR board and switches the IR-CUT filter and IR LED together in night mode without a manual hardware toggle.

## 2. Day/Night Switching Configuration

**Entry**: Top navigation **Hardware Management** → **Image Management** tab.

**Day/Night Switch Logic** provides four modes:

| Option | Behavior |
|:---|:---|
| Always day (color) | Always outputs color images (**factory default**) |
| Always night (grayscale) | Always outputs infrared black-and-white images with the IR light enabled |
| Custom time range | Uses night mode during the configured period and day mode outside it |
| Adaptive by brightness | Switches automatically based on the configured brightness detection source |

> The factory default is `Always day (color)`, which does not switch to infrared night vision after dark; follow Section 2.1 or Section 2.2 to enable night vision.

### 2.1 Adaptive by Brightness (Recommended)

1. Set **Day/Night Switch Logic** to `Adaptive by brightness`.
2. Keep **Daytime Scene** at `Outdoor` (`Indoor` for indoor installs; affects daytime color rendering only), with **Enter night threshold** at `20` and **Return to day threshold** at `80`.
3. Changes take effect immediately without saving. This mode reads the front-left **light sensor** directly for both live preview and sleep-wakeup captures; to verify, cover the left light sensor with your hand and confirm **Current brightness** drops below `20` and the preview turns black-and-white within a few seconds.

The gap between the two thresholds provides hysteresis (**Enter night threshold** must stay below **Return to day threshold**): the unit enters night mode at or below `20` and returns to day mode at or above `80`, requiring 3 consecutive confirmations and holding each state for at least 15 seconds to suppress transient light spikes.

:::note HTTP API note
If configuring `Adaptive by brightness` via the HTTP API (`/api/v1/device/day-night/config`), keep the light sensor as the brightness source rather than switching to `ISP statistics`, which fails to evaluate ambient brightness during sleep-wakeup captures and falls back to day mode.
:::

![Image Management day/night switching configuration](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/image-management-daynight.png)

### 2.2 Custom Time Range

Suitable when lighting changes follow a fixed schedule or when artificial lights might disturb the light sensor. The default window is `18:00–06:00` and supports overnight ranges (e.g., `20:00–06:00`); if start and end times are equal, the device never enters night mode.

:::note Clock synchronization
Custom time ranges rely on the device clock. If the device lacks internet access for **System Settings → Device Configuration → NTP Time Sync**, sign in from a browser to sync the local clock so switch times stay accurate.
:::

## 3. IR Light Configuration

**Entry**: Top navigation **Hardware Management → Lighting Management** (the PIR+IR model displays 850nm IR illuminator settings only and hides white fill-light options).

![Lighting Management IR light presets](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/light-management-ir.png)

### 3.1 Intensity Control and Quick Presets

The **IR Light Intensity** range is `0–100` (**factory default `50`**; `0` disables the IR illuminator). Intensity settings take effect in night mode only and apply immediately when adjusted, without manual saving or rebooting.

Four distance-labeled presets are provided to match common field illumination requirements:

| Preset | Intensity | Typical Application & Tuning |
|:---|:---:|:---|
| **4m** | `20` | Close indoor scenes, entryways, or reflective foregrounds to prevent overexposure |
| **5.5m** | `40` | Standard near-field corridors or courtyard gates balancing clarity and battery life |
| **6.5m** | `60` | Outdoor mid-to-near monitoring for dark scenes or low-reflectivity targets |
| **9m** | `100` | Maximum output for pitch-dark close-range illumination; highest transient power draw |

:::note Deployment and Power Notes
- **Reference-only distance labels**: Preset labels (`4m`–`9m`) reflect internal brightness test benchmarks rather than guaranteed detection distances in all environments. Effective range depends on lens FOV, air visibility, and target reflectivity—step up gradually from a lower preset until subjects are clear without foreground washout.
- **Transient current and power selection**: Turning on the 850nm IR LED draws high transient current. On 4 AA batteries, choose the lowest intensity that clearly resolves targets; for frequent night triggers or sustained high-intensity IR operation, select the **USB-C power-tail version** (paired with an optional solar panel outdoors).
:::

### 3.2 Illumination Control Behavior

| Operating State | Day/Night Mode | IR Illuminator Behavior |
|:---|:---|:---|
| Live preview / active | Night | Continuous on; intensity updates apply immediately |
| Sleep-wakeup capture | Night | Pulsed on during capture exposure only, then immediately off to conserve power |
| Any state | Day (or intensity set to `0`) | Off |

## 4. Effective Night Range

Nighttime visibility depends on the overlap of the **PIR detection range**, **capture lens FOV**, and **IR illumination range**; because IR illumination has the shortest reach, **targets beyond IR range appear dark or black even when PIR triggers a capture**.

The PIR+IR model is designed for **close-range infrared illumination** (typically 1–5 m, rather than long-range perimeter security):

- Under weak ambient lighting such as streetlights, full-speed video streaming achieves visibility beyond 5 m.
- In complete darkness (0 Lux), typical close-range monitoring covers 1–3 m depending on lens, weather, and target reflectivity; confirm performance with night test captures on site.

## 5. FAQ

| Symptom | Cause & Resolution |
|:---|:---|
| **Stays color after dark, switches late, or oscillates** | 1) Confirm **Day/Night Switch Logic** is changed from default `Always day (color)` to `Adaptive by brightness` or `Custom time range`.<br />2) Verify the front-left ambient light sensor is unobstructed and not hit directly by nearby lights.<br />3) 3-sample / ~15 s debounce is normal; widen the gap between **Enter night threshold** and **Return to day threshold** to stop oscillation. |
| **Night captures are black, dark, or noisy** | 1) Verify **Device Information → Hardware Version** contains `IR`, day/night mode is active, the lens/IR LED are unobstructed, and **IR Light Intensity** is above `0`.<br />2) Keep targets within close IR range and raise intensity.<br />3) Disable **Motion Blur Suppression** (see [PIR Version](./2-pir-version.md)) to restore normal exposure and cut dark noise. |
| **Near objects wash out white** | Lower **IR Light Intensity** or increase distance between the camera and foreground objects. |
| **Faint red glow on LEDs at night** | Normal physical behavior of 850nm infrared illumination; mount out of direct close-up view where discretion matters. |
| **Battery drains noticeably faster at night** | IR LED activation draws high transient current; use the lowest usable intensity on batteries, or switch to the **USB-C power-tail version** (with a solar panel outdoors). |

<!-- Author notes (not published): see the Chinese page for full provenance. Key points: restructured to CamThink engineering style on 2026-12-17; confirmed front windows are left=light sensor, right=850nm IR light; Adaptive by brightness uses the light sensor directly in Web UI (API note retained for ISP statistics); added default IR intensity 50, overnight custom range & NTP sync notes, close-range IR positioning (1-3 m dark / 5 m+ low-light), and battery transient-current advice; UI screenshots from App 4.3.2.47 show non-default 9m/100 state and must be re-shot after firmware finalization. -->
