---
description: "User guide for the NeoEyes NE301 PIR camera: hardware overview, mounting and detection range, motion tuning, day/night switching and IR night-vision firmware modes, IO triggering, AI capture filtering, sleep-wakeup capture parameters, and FAQ."
keywords: [NE301 PIR, user guide, PIR sensing, infrared night vision, IR-CUT, day/night switching, AI capture filtering, IO trigger, Type-C power tail]
tags: [NE301 PIR, user guide, motion detection, infrared night vision]
---

# User Guide

This guide covers the hardware overview, mounting and detection range, motion detection tuning, day/night switching and IR night-vision modes, IO triggering, AI capture filtering, sleep-wakeup capture parameters, and troubleshooting for **NeoEyes NE301 PIR** (firmware v4.3.2 or later). Every standard NE301 PIR unit integrates both PIR sensing and 850nm infrared night vision; networking, MQTT/Webhook reporting, and model training follow the same workflows as the standard NE301 in the [NE301 series documentation](../neoeyes-ne301-series/overview).

## 1. Hardware Overview

Built on the standard NE301 mainboard and modular communication platform, NE301 PIR integrates human-presence sensing and 850nm infrared night-vision optics into the front enclosure with **IP67** ingress protection (a white fill-light variant is available on custom request only). For board specifications, pinouts, and optical constraints, see [Components Overview](./3-hardware-guide/0-components-overview.md) and [Hardware Connection](./3-hardware-guide/1-hardware-connection.md).

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-version/ne301-pir-antenna-callouts.webp" alt="NeoEyes NE301 PIR camera with numbered callouts: 1 capture lens, 2 ambient light sensor and 850nm IR illuminator, 3 PIR dome, 4 button, 5 rain shield, 6 external antenna" width="28%" />
</div>

| No. | Component | Description |
|:---:|:---|:---|
| **①** | **Capture lens & IR-CUT** | Ships with an `88°` or `137°` lens (see [Product Information](./0-overview.md) for selection); paired with an IR-CUT dual filter that blocks infrared by day for accurate color and retracts at night for IR imaging |
| **②** | **Light sensor & IR illuminator** | Left: ambient light sensor (samples real-time illuminance for auto day/night switching); right: `850nm` IR LED (close-range night illumination) |
| **③** | **PIR dome & sensor** | Black IP67 waterproof Fresnel lens paired with an anti-interference PIR sensor, dividing the field into detection zones (farthest straight ahead, shorter to the sides and below) to wake the camera on thermal motion |
| **④** | **Side button** | Short press triggers a manual capture; press and hold for ~2 s to wake the camera and enable the configuration Wi-Fi hotspot |
| **⑤** | **Rain shield** | Standard top weather shield |
| **⑥** | **External antenna** | Fitted on 4G LTE Cat-1 / Wi-Fi HaLow SKUs (antenna appearance differs between the two modules; actual shipment prevails) |

:::note Usage Notes
- **Keep front optical windows clear**: Never block the black PIR dome, front-left light sensor, or front-right `850nm` IR LED. Dirt or obstacles over the PIR dome shorten detection reach, blocking the light sensor disables auto day/night switching, and blocking the IR LED results in black night images. PIR detection coverage is identical across `88°` and `137°` lenses.
- **No front LED & audible mechanical cue**: The front panel has no status indicator LED. The faint, crisp mechanical click produced by the IR-CUT actuator during boot or day/night switching is normal hardware operation and serves as a practical audible status cue.
:::

## 2. Mounting and Detection Range

### 2.1 Detection Range

The values below are nominal lens specifications. Actual range depends on ambient temperature, clothing, and direction of movement; range decreases in high ambient temperatures or when a person stands still.

![PIR detection range diagram (2 m wall mount and 3 m ceiling mount)](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-version/pir-detection-range.webp)

**Wall-mounted (2 m above ground)**

| Direction | Nominal Detection Distance |
|:---|:---|
| Straight ahead (±17°) | Approx. 10 m |
| 17°–37° to either side | Approx. 9 m |
| 37°–55° to either side | Approx. 8 m |
| 55°–60° to either side | Approx. 5 m |
| Directly below (within 1.4 m of wall) | Detection blind zone |

**Ceiling-mounted (3 m above ground)**

Covers the area directly beneath the mounting point with a detection radius of approximately 5 m.

### 2.2 Mounting Guidelines and Locations to Avoid

- **Orientation and crossing direction**: PIR sensing responds most strongly to lateral movement across the detection zone; walking straight toward or away from the lens produces a weaker signal and shorter range.
- **Mounting height**: Mount at 2 m above ground and keep targets within 10 m. Mounting higher pushes the detection zone outward and enlarges the blind zone directly below; verify coverage on site before final fixing.

Avoid mounting in the following locations to prevent false triggers or missed detections:

| Location | Effect | Mitigation |
|:---|:---|:---|
| Opposite AC outlets, radiators, or heaters | Rapid temperature shifts cause false triggers | Relocate or reorient the camera |
| Direct sunlight, headlights, or streetlights on the lens | Thermal/radiant shifts cause false triggers | Add shading or adjust orientation and tilt |
| Behind glass, fog, or water film | Infrared radiation is blocked | Keep the lens clean and never mount behind glass |
| High-vibration surfaces (thin metal walls, next to fans) | Mechanical vibration causes false triggers | Add damping pads or mount on a rigid surface |
| Corrosive gas or heavy coastal salt spray | Accelerates sensor degradation | Add environmental protection |

## 3. Motion Detection Tuning

**Entry**: Top navigation **Function Debugging** → bottom of page **Wakeup Source Configuration** → **Motion Detection**. See [Quick Start](./1-quick-start.md) for initial setup and all four Quick Presets.

![Motion Detection tuning panel showing Quick Presets, Sensitivity SENS register, Anti-interference, and Ignore Time](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-version/motion-detection-config.png)

Below the Sensitivity slider, the UI displays the matched preset name and raw `SENS register` value (range `10–120`; **lower values mean higher sensitivity**). If you adjust parameters away from a preset, the preset label hides automatically. If saving reports a failure writing to the PIR sensor, see Section 8.

### 3.1 Too Many False Triggers

After confirming the mounting spot avoids interference sources listed in Section 2.2, adjust in this order:

1. Lower **Sensitivity** to shorten detection reach and ignore distant small animals or swaying foliage.
2. Increase the **pulse count** or shorten the **window time** to filter out isolated thermal transients.
3. Increase **Ignore Time** if consecutive captures continue after a person exits the frame.

### 3.2 Missed or Too Few Triggers

1. Raise **Sensitivity**.
2. Lower the **pulse count** or lengthen the **window time**.
3. Verify the PIR dome is clean and unobstructed, and confirm the camera faces across the primary walking path.

### 3.3 Ignore Time and Triggering During Preview

In sleep-wakeup operation, the camera returns to sleep immediately after each capture, so **Ignore Time** applies only while the device stays active or streams preview. Starting from firmware v4.3.2, "disable during preview" ships off by default, allowing PIR triggers even during live preview.

## 4. Day/Night Switching and Night-Vision Modes

**Entry**: Top navigation **Hardware Management → Image Management**. Firmware automatically detects the IR hardware and coordinates the IR-CUT dual filter and IR LED across four switch modes:

| Option | Imaging & Illumination Behavior | Best For |
|:---|:---|:---|
| `Always day (color)` | Always captures color images with the IR LED off (**factory default**) | Lit indoor sites or daytime-only deployments without IR |
| `Adaptive by brightness` | Samples real-time illuminance from the front-left light sensor and switches automatically (**recommended**) | General 24/7 indoor and outdoor unattended deployments |
| `Custom time range` | Uses night IR mode during the configured period and day color mode outside it | Fixed schedules or sites where nearby lights disturb the light sensor |
| `Always night (grayscale)` | Always captures infrared black-and-white images with the IR LED active | Pitch-dark enclosed cabinets, vaults, or underground passages |

> New devices ship set to `Always day (color)` and do not switch to infrared night vision after dark; follow Section 4.1 or Section 4.2 to enable night vision.

![Day/Night Switch Logic dropdown showing all four modes](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/image-management-daynight-modes.png)

### 4.1 Adaptive by Brightness (Recommended)

1. Set **Day/Night Switch Logic** to `Adaptive by brightness`.
2. Keep **Daytime Scene** at `Outdoor` (`Indoor` for indoor installs; adjusts daytime color rendering only and does not affect night IR imaging), with **Enter night threshold** at `20` and **Return to day threshold** at `80`.
3. Changes take effect immediately without saving. This mode reads the front-left **light sensor** directly for both live preview and sleep-wakeup captures; to verify, cover the left light sensor with your hand and confirm **Current brightness** drops below `20` and the preview switches to black-and-white within a few seconds alongside a faint IR-CUT click.

The gap between the two thresholds provides hysteresis (**Enter night threshold** must stay below **Return to day threshold**): the unit enters night mode at or below `20` and returns to day mode at or above `80`, requiring 3 consecutive confirmations and holding each state for at least 15 seconds to suppress transient light spikes.

![Image Management day/night switching configuration](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/image-management-daynight.png)

### 4.2 Custom Time Range

The default window is `18:00–06:00` and supports overnight ranges (e.g., `20:00–06:00`); if start and end times are equal, the device never enters night mode.

![Custom time range settings in Image Management (18:00 to 06:00)](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/image-management-custom-time.png)

:::note Clock synchronization
Custom time ranges rely on the device clock. If the device lacks internet access for **System Settings → Device Configuration → NTP Time Sync**, sign in from a browser to sync the local clock so switch times stay accurate.
:::

### 4.3 Fixed Day and Fixed Night Modes

- **`Always day (color)`**: Ideal for well-lit indoor spaces where IR illumination is unnecessary, locking color output and avoiding unnecessary IR-CUT cycling and LED draw.
- **`Always night (grayscale)`**: Ideal for permanently dark enclosures with zero ambient light, locking IR monochrome imaging upon boot without waiting for light-sensor debounce.

## 5. IR Light Configuration and Effective Night Range

**Entry**: Top navigation **Hardware Management → Lighting Management**.

![Lighting Management IR light presets](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/light-management-ir.png)

### 5.1 Intensity Control and Quick Presets

The **IR Light Intensity** range is `0–100` (**factory default `50`**; `0` disables the IR illuminator). Intensity settings take effect in night mode only and apply immediately when adjusted, without manual saving or rebooting.

| Preset | Intensity | Typical Application & Tuning |
|:---|:---:|:---|
| **4m** | `20` | Close indoor scenes, entryways, or reflective foregrounds to prevent overexposure |
| **5.5m** | `40` | Standard near-field corridors or courtyard gates balancing clarity and battery life |
| **6.5m** | `60` | Outdoor mid-to-near monitoring for dark scenes or low-reflectivity targets |
| **9m** | `100` | Maximum output for pitch-dark close-range illumination; highest transient power draw |

:::note Deployment and Power Notes
- **Reference-only distance labels**: Preset labels (`4m`–`9m`) reflect internal brightness test benchmarks rather than guaranteed detection distances in all environments. Effective range depends on lens FOV, air visibility, and target reflectivity—step up gradually from a lower preset until subjects are clear without foreground washout.
- **Transient current and power selection**: Turning on the 850nm IR LED draws high transient current. On 4 AA batteries, choose the lowest intensity that clearly resolves targets; for frequent night triggers or sustained high-intensity IR operation, select the **Type-C power-tail version** (paired with an optional solar panel outdoors).
:::

### 5.2 Illumination Control Behavior

| Operating State | Day/Night Mode | IR Illuminator Behavior |
|:---|:---|:---|
| Live preview / active | Night | Continuous on; intensity updates apply immediately |
| Sleep-wakeup capture | Night | Pulsed on during capture exposure only, then immediately off to conserve power |
| Any state | Day (or intensity set to `0`) | Off |

### 5.3 Effective Night Range

Nighttime visibility depends on the overlap of the **PIR detection range**, **capture lens FOV**, and **IR illumination range**; because IR illumination has the shortest reach, **targets beyond IR range appear dark or black even when PIR triggers a capture**.

NE301 PIR provides **close-range 850nm IR illumination** (rather than long-range perimeter security):

- Under weak ambient lighting such as streetlights, full-speed video streaming achieves visibility **beyond 5 m**.
- In complete darkness (0 Lux), typical close-range monitoring covers **1–3 m** depending on lens, weather, and target reflectivity; confirm performance with night test captures on site.

## 6. IO Signal Trigger

To trigger captures from an external switch-contact signal such as a door sensor or relay, set **Device Type** under **Function Debugging → Wakeup Source Configuration → Motion Detection** to `IO`. The built-in PIR sensor is bypassed and Sensitivity, Anti-interference, and Ignore Time are disabled.

| Trigger Edge | Behavior |
|:---|:---|
| Rising edge | Triggers on a low-to-high transition (**recommended**) |
| Falling edge | Triggers on a high-to-low transition |

:::note Falling-edge notice
While the device is active or streaming preview, the trigger pin is internally weakly pulled down. Selecting `Falling edge` displays an advisory notice to prefer `Rising edge` or strengthen the external pull-up resistor; sleep-wakeup triggering is unaffected.
:::

## 7. AI Capture Filtering and Capture Parameters

### 7.1 AI Capture Filtering

With AI capture filtering enabled, the device runs local inference after each capture and only saves and uploads photos containing allowed target classes above the confidence threshold, suppressing false alerts caused by foliage, shadows, or small animals.

**Entry**: Top navigation **Capture Settings → Inference Configuration**.

| Setting | Range / Options | Default | Description |
|:---|:---|:---|:---|
| **Save Result Image** | On / Off | Off | Whether to also save an image annotated with bounding boxes |
| **Enable Filter** | On / Off | Off | Master switch for AI capture filtering; reveals filter options when on |
| **Confidence Threshold** | 1–100% | 50% | Minimum confidence score required to keep a capture |
| **Allowed Result Labels** | Multi-select from model labels | All | Leave empty to allow all classes in the current model |

Keep three rules in mind when using AI filtering:

1. **Filtered captures create no record**: Discarded captures are neither uploaded nor stored locally and produce no entry under **Records**. When troubleshooting "triggered with no records", check AI filtering first.
2. **Higher of the two thresholds applies**: The effective confidence threshold is the **higher** of this value and the inference confidence threshold set on the **Function Debugging** page.
3. **Supported model types**: Applies only to **object detection, pose estimation, and instance segmentation** models; other model types keep all captures.

### 7.2 Sleep-Wakeup Capture Parameters and Motion Blur Suppression

- **Sleep-wakeup capture parameters** (under **Capture Settings**): Configured independently from runtime capture parameters, including Resolution (`720P` / `1080P` / `4MP`, default `720P`), Skip Frames (`0–300`, default `10`), and JPEG Quality (`1–100`, default `60`).
  - To capture **4MP** images without degrading live preview or RTSP/RTMP streams, configure `4MP` under **Sleep-wakeup capture parameters**. Setting `4MP` under **Function Debugging → Runtime Capture Parameters** forces the live video stream down to the sub-stream (`256×256` on the default model).
- **Motion Blur Suppression** (under **Hardware Management → Image Management**, default Off): Caps auto-exposure at `10 ms` to reduce smear on fast-moving targets such as runners or vehicles, at the cost of higher dark-scene noise and larger files. This setting applies to live preview as well as **sleep-wakeup captures**.

## 8. FAQ

| Symptom | Cause & Resolution |
|:---|:---|
| **Faint clicking sound on boot or day/night change** | Normal **mechanical actuation sound from the IR-CUT dual filter**. Since the unit has no front status indicator LED, this click serves as an audible cue confirming the device has powered on or switched modes. |
| **Never triggers or produces no records** | 1) Confirm **Motion Detection** is on, **save** was clicked, and the PIR dome is free of dust, water film, or obstructions.<br />2) Allow ~30 s stabilization after power-on; **standing still** does not trigger PIR.<br />3) If **AI capture filtering** is enabled (**Capture Settings → Inference Configuration**), unmatched captures produce no records—disable **Enable Filter** temporarily to verify raw triggering, or raise Sensitivity / lower pulse count. |
| **Person cropped or missed directly below** | 1) The `88°` lens is narrower than the `120°` PIR cone, so edge entries may miss the frame (use `137°` for wider coverage).<br />2) Within `1.4 m` of the wall at `2 m` mounting height is a physical blind zone—reposition or adjust tilt. |
| **Stays color after dark, switches late, or oscillates** | 1) Confirm **Day/Night Switch Logic** is changed from default `Always day (color)` to `Adaptive by brightness` or `Custom time range`.<br />2) Verify the front-left light sensor is unobstructed and not hit directly by nearby lights.<br />3) 3-sample / ~15 s debounce is normal; widen the gap between **Enter night threshold** and **Return to day threshold** to stop oscillation. |
| **Night captures black, dark, or overexposed close up** | 1) Verify the lens and front-right IR LED are unobstructed and **IR Light Intensity** is above `0`.<br />2) Keep targets within close IR range (`1–3 m` dark / `5 m+` low light), adjust intensity up/down as needed, and turn off **Motion Blur Suppression** to reduce low-light noise.<br />3) A faint red dot on the LEDs at night is normal for 850nm IR. |
| **Frequent night triggers or rapid battery drain** | 1) Enable **Capture Settings → Inference Configuration → Enable Filter** (e.g., `person` only) and tune Sensitivity/pulse count per Section 3.1.<br />2) IR LED activation draws high transient current—use the lowest usable intensity on AA batteries, or select the **Type-C power-tail version** with a solar panel for frequent night triggers. |
| **Save reports PIR write failure** | Loose 4-pin cable between the PIR board and mainboard; power off and reseat the cable. Saved settings auto-retry on the next sleep cycle or reboot. |

<!-- Author notes (not published): see the Chinese page for full provenance. Key points: merged 2-pir-version.md and 3-pir-ir-version.md into unified 2-user-guide.md on 2026-12-17 per user confirmation (NE301 PIR ships standard with PIR + 850nm IR; white fill-light variant is custom-only); added Type-C power-tail naming, 4G/HaLow antenna difference note, and IR-CUT mechanical click as audible status cue. -->
