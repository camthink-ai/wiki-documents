---
description: "Guide for the NeoEyes NE301 PIR model: hardware overview, mounting and detection range, motion detection setup and tuning, night fill-light settings, IO signal triggering, AI capture filtering, sleep-wakeup capture parameters, and troubleshooting."
keywords: [NE301 PIR, motion detection, detection range, AI capture filtering, fill light, IO trigger, sleep-wakeup capture]
tags: [NE301 PIR, motion detection, installation, configuration guide]
---

# PIR Version

This guide covers the hardware overview, mounting and detection range, motion detection tuning, night fill light, IO signal triggering, AI capture filtering, and troubleshooting for the **NE301 PIR model** (firmware v4.3.2 or later). Networking, MQTT/Webhook upload, and model training follow the same workflows as the standard NE301; see the [NE301 series documentation](../neoeyes-ne301-series/overview).

## 1. Hardware Overview

The NE301 PIR model integrates human-presence sensing components onto the standard NE301 mainboard and communication architecture, with **IP67** ingress protection.

| Component | Role |
|:---|:---|
| PIR sensor | Anti-interference passive infrared sensor that detects human thermal changes and outputs a wake-up signal |
| Fresnel lens | Black waterproof lens (IP67 sealed) dividing the field into detection zones—farthest straight ahead, shorter to the sides and directly below |

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-version/ne301-pir-antenna-callouts.webp" alt="NeoEyes NE301 PIR series camera with numbered callouts: 1 capture lens, 2 ambient light sensor and white fill LED, 3 PIR dome, 4 button, 5 rain shield, 6 external antenna" width="28%" />
</div>

> **① Capture lens** (88° or 137°)　**② Light sensor & fill LED** (left: ambient light sensor, right: white fill LED)　**③ PIR dome**　**④ Button**　**⑤ Rain shield**　**⑥ External antenna** (4G LTE Cat-1 / Wi-Fi HaLow models)

**Keep the black PIR dome unobstructed**—brackets, tape, dirt, or insects reduce detection distance or prevent triggering. For capture lens selection (88° vs. 137°), see [Product Information](./0-overview.md); the PIR detection area is identical across both lenses.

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

Below the Sensitivity slider, the UI displays the matched preset name and raw `SENS register` value (range `10–120`; **lower values mean higher sensitivity**). If you adjust parameters away from a preset, the preset label hides automatically. If saving reports a failure writing to the PIR sensor, see Section 7.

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

In sleep-wakeup operation, the camera returns to sleep immediately after each capture, so **Ignore Time** applies only while the device stays awake or streams preview. Starting from firmware v4.3.2, "disable during preview" ships disabled by default, allowing PIR triggers even during live preview.

## 4. Night Fill-Light Settings

The PIR model uses a white fill light at night that flashes during each wake-up capture.

**Entry**: Top navigation **Hardware Management** → **Lighting Management** → **Fill Light (Flash)**.

| Mode | Behavior | Best For |
|:---|:---|:---|
| Always off | Does not flash (**factory default**) | Daytime use or sites with ambient lighting |
| Always on | Flashes on every wake-up capture (including daytime) | Unconditional fill light without time schedules |
| Custom | Flashes only during the configured time window (default `18:00–06:00`) | Night illumination without daytime flashes |

When `Always on` or `Custom` is selected, adjust **Flash Brightness** (`0–100`) below; higher values illuminate farther at higher power consumption. Enabling **Use as fill light while awake** keeps the fill light on continuously while the device is active or streaming preview (active captures no longer flash, while sleep-wakeup captures still flash).

## 5. IO Signal Trigger

To trigger captures from an external switch-contact signal such as a door sensor or relay, set **Device Type** under **Function Debugging → Wakeup Source Configuration → Motion Detection** to `IO`. The built-in PIR sensor is bypassed and Sensitivity, Anti-interference, and Ignore Time are disabled.

| Trigger Edge | Behavior |
|:---|:---|
| Rising edge | Triggers on a low-to-high transition (**recommended**) |
| Falling edge | Triggers on a high-to-low transition |

:::note Falling-edge notice
While the device is awake, the trigger pin is internally weakly pulled down. Selecting `Falling edge` displays an advisory notice to prefer `Rising edge` or strengthen the external pull-up resistor; sleep-wakeup triggering is unaffected.
:::

## 6. AI Capture Filtering and Capture Parameters

### 6.1 AI Capture Filtering

With AI capture filtering enabled, the device runs local inference after each capture and only saves and uploads photos containing allowed target classes above the confidence threshold, suppressing false alerts caused by foliage, shadows, or small animals.

**Entry**: Top navigation **Capture Settings** → **Inference Configuration**.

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

### 6.2 Sleep-Wakeup Capture Parameters and Motion Blur Suppression

- **Sleep-wakeup capture parameters** (under **Capture Settings**): Configured independently from runtime capture parameters, including Resolution (`720P` / `1080P` / `4MP`, default `720P`), Skip Frames (`0–300`, default `10`), and JPEG Quality (`1–100`, default `60`).
  - To capture **4MP** images without degrading live preview or RTSP/RTMP streams, configure `4MP` under **Sleep-wakeup capture parameters**. Setting `4MP` under **Function Debugging → Runtime Capture Parameters** forces the live video stream down to the sub-stream (`256×256` on the default model).
- **Motion Blur Suppression** (under **Hardware Management → Image Management**, default Off): Caps auto-exposure at `10 ms` to reduce smear on fast-moving targets such as runners or vehicles, at the cost of higher dark-scene noise and larger files. This setting applies to live preview as well as **sleep-wakeup captures**.

## 7. FAQ

| Symptom | Cause & Resolution |
|:---|:---|
| **Never triggers or produces no records** | 1) Confirm **Motion Detection** is on, **save** was clicked, and the dome is free of dust, water film, or obstructions.<br />2) Allow ~30 s stabilization after power-on; **standing still** does not trigger PIR.<br />3) If **AI capture filtering** is enabled (**Capture Settings → Inference Configuration**), unmatched captures produce no records—disable **Enable Filter** temporarily to verify raw triggering, or raise Sensitivity / lower pulse count. |
| **Person cropped or missed directly below** | 1) The `88°` lens is narrower than the `120°` PIR cone, so edge entries may miss the frame (use `137°` for wider coverage).<br />2) Within `1.4 m` of the wall at `2 m` mounting height is a physical blind zone—reposition or adjust tilt. |
| **Night photos are black** | Fill light is off by default; go to **Hardware Management → Lighting Management**, set **Fill Light** to `Custom` or `Always on`, and raise **Flash Brightness**. |
| **Frequent night triggers with empty frames** | Turn on **Enable Filter** under **Capture Settings → Inference Configuration** and select target classes only (e.g., `person`), then tune Sensitivity and pulse count per Section 3.1 if needed. |
| **Save reports PIR write failure** | Loose 4-pin cable between the PIR board and mainboard; power off and reseat the cable. Saved settings auto-retry on the next sleep cycle or reboot. |

<!-- Author notes (not published): see the Chinese page for full provenance. Key points: restructured to CamThink engineering style on 2026-12-17; confirmed front windows are left=light sensor, right=white fill light; fixed AI capture filter entry to Capture Settings -> Inference Configuration; added Section 7 covering AI filtering, sleep-wakeup capture parameters (with 4MP stream pitfall), and Motion Blur Suppression; English labels for white fill light remain provisional pending a PIR-only unit. -->
