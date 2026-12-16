---
description: "Guide for the NeoEyes NE301 PIR+IR model: the added infrared night-vision hardware, day/night switching configuration, IR light brightness and presets, effective night range, and troubleshooting night imaging."
keywords: [NE301 PIR+IR, infrared night vision, IR-CUT, day/night switching, IR light, brightness threshold, night capture, infrared illumination]
tags: [NE301 PIR, infrared night vision, day/night switching, configuration guide]
---

# PIR+IR Version

This page applies to the **NE301 PIR+IR model** on firmware v4.3.2 or later. The PIR+IR model adds infrared night vision on top of the PIR model: color images by day, automatic switching to infrared black-and-white after dark, with no dependence on site lighting.

This page covers only what the PIR+IR model adds over the PIR model. Motion detection, mounting and detection area, and trigger troubleshooting are identical to the PIR model — see [PIR Version](./2-pir-version.md).

## 1. Added Hardware

The PIR+IR model replaces the PIR model's fill light with an IR light board; everything else is the same as the PIR model.

| Part | Role |
|:---|:---|
| IR light | Illuminates with 850nm infrared at night — barely visible to the human eye, but captured by the camera |
| Photoresistor (light sensor) | Senses ambient brightness to tell day from night automatically |
| IR-CUT dual filter | Blocks infrared by day for accurate color; moves out of the way at night to let infrared in |

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/ne301-pir-callouts.webp" alt="NeoEyes NE301 PIR series camera with numbered callouts: 1 capture lens, 2 two small windows, 3 PIR dome, 4 button, 5 rain shield" width="30%" />
</div>

> **① Capture lens**　**② Two small windows**: light sensor, IR light　**③ PIR dome**　**④ Button**　**⑤ Rain shield**

The IR light and the light sensor both sit on the front panel, in the two small windows below the capture lens. **Do not block either window**: if the light sensor is covered, automatic switching fails; if the IR light is covered, night images are black.

The PIR+IR model has no blue indicator on the front — that position holds the light sensor.

The firmware detects the IR light board automatically; no manual setup is needed. On the **Device Information** page, the PIR+IR model's **Hardware Version** carries an `IR` tag (for example `1.3-ir`); the PIR model's does not.

A night capture proceeds like this:

1. The sleeping device is woken by a PIR trigger.
2. The device reads the light sensor to tell day from night.
3. In night mode: the IR-CUT filter moves aside, the IR light switches on at the configured intensity for the capture, and the image is infrared black-and-white. In day mode: no light, color image.
4. The photo is recognized on the device by the AI model; matches are uploaded to the platform and the device goes back to sleep.

Both the day/night decision and the IR intensity are configured in the next two sections; set them once and they keep working.

## 2. Configure Day/Night Switching

Day/night switching decides when the image is color and when it is infrared black-and-white.

**Entry**: top navigation **Hardware Management** → **Image Management** tab.

**Day/Night Switch Logic** on this page has four options:

| Option | Behavior |
|:---|:---|
| Always day (color) | Always color. **Factory default** |
| Always night (grayscale) | Always infrared black-and-white, with the IR light on continuously at the intensity below |
| Custom time range | Night mode within the configured time range, day mode outside it |
| Adaptive by brightness | The light sensor decides automatically from ambient brightness |

:::warning The factory default is Always day
Out of the box the device stays in day mode and will not switch to infrared night vision after dark. If you need night vision, follow the steps below to change it to "Adaptive by brightness".
:::

### 2.1 Switch to automatic (recommended)

1. Set **Day/Night Switch Logic** to `Adaptive by brightness`.
2. Keep **Daytime Scene** as `Outdoor` (choose `Indoor` for indoor installs).
3. Set the two brightness thresholds; the defaults work as-is: **Enter night threshold** 20, **Return to day threshold** 80.
4. Changes take effect immediately — nothing to save, no reboot needed.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/image-management-daynight.png" alt="Image Management tab: Day/Night Switch Logic Adaptive by brightness, Daytime Scene Outdoor, Current brightness 95%, thresholds 20 and 80" width="75%" />
</div>

**Current brightness** at the top of the page is the light sensor's live reading and can be used to verify: cover the sensor with your hand and the reading should drop below 20, with the image switching to black-and-white a few seconds later.

### 2.2 The two brightness thresholds

| Threshold | Default | Meaning |
|:---|:---|:---|
| Enter night threshold | 20 | Switches to night mode when ambient brightness falls to or below this value |
| Return to day threshold | 80 | In night mode, switches back to day when brightness rises to or above this value |

Between the two thresholds the current mode is held, preventing flip-flopping around dawn and dusk. The enter-night threshold must be lower than the return-to-day threshold.

Switching is not instantaneous: after brightness crosses a threshold the reading must confirm it 3 times in a row, and each state is held for at least 15 seconds.

### 2.3 Daytime scene

| Option | For |
|:---|:---|
| Outdoor | Default. Outdoors or in bright light during the day |
| Indoor | Indoors during the day, warmer or dimmer light |

This is a daytime image-quality preset; it affects only the color image and has no effect at night.

### 2.4 Custom time range

Useful when brightness changes on a regular schedule, or the light sensor may be blocked. Once selected, set start and end times; night mode applies within the range, 18:00–06:00 by default.

:::note The device needs the correct time
The custom time range depends on the device clock. Without network time synchronization the switch times will drift.
:::

### 2.5 Motion blur suppression

The **Image Management** tab also has a **Motion Blur Suppression** switch, independent of day/night switching.

| | Notes |
|:---|:---|
| Effect | Caps exposure time at 10 ms, reducing motion smear |
| Cost | More noise in the dark; larger files |
| Advice | Enable for fast-moving targets (vehicles, runners); disable when night image quality matters more |

Takes effect immediately and survives reboots.

## 3. Configure the IR Light

**Entry**: top navigation **Hardware Management** → **Lighting Management** tab. On the PIR+IR model this page has only the IR light — there is no white fill-light option as on the PIR model.

### 3.1 Intensity

The **IR Light Intensity** slider runs 0–100. Higher values mean a brighter IR light, longer reach, and higher power draw. At 0 the IR light is off.

The IR light only turns on in night mode. Intensity changes apply immediately while night mode is active.

### 3.2 Quick presets

Four presets are labelled by capture distance: **4m, 5.5m, 6.5m, 9m**.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-ir-version/light-management-ir.png" alt="Lighting Management tab: IR Light quick presets 4m, 5.5m, 6.5m, 9m with 9m selected and IR Light Intensity 100" width="75%" />
</div>

| Preset | Intensity actually set |
|:---|:---|
| 4m | 20 |
| 5.5m | 40 |
| 6.5m | 60 |
| 9m | 100 |

:::warning The labelled distances are not guarantees
These four presets are four brightness levels; the numbers are reference distances from in-house testing. Real reach depends on the lens, weather, and target reflectivity — judge by results on site.
:::

**How to tune**: start from a low preset. Step up when the image is too dark; step down when nearby targets wash out.

### 3.3 When the IR light is on

| State | IR light |
|:---|:---|
| Device awake, night mode active | On continuously |
| Device awake, day mode active | Off |
| Woken from sleep by a PIR trigger | On only for the instant of the capture, off immediately after |

## 4. Effective Night Range

Whether people can be captured at night is decided by the overlap of three ranges:

| Range | Set by | Typical value |
|:---|:---|:---|
| Detection area | PIR dome | 120° horizontal; 10 m straight ahead at 2 m wall height |
| Field of view | Capture lens | 88° or 137° |
| IR illumination range | IR intensity and distance | See below |

The IR illumination range is the smallest of the three. **Where the IR light does not reach, the image is black even when the PIR fires.**

The IR light's effective distance depends on intensity, lens, and environment. Current test status:

- In low light such as under streetlights, full-speed video streaming is effective beyond 5 m.
- The effective distance in complete darkness is still being tested; no specific figure is given here yet.

When installing, keep the targets you need to monitor within the IR light's reach, and confirm the result with night captures on site.

## 5. Troubleshooting

### It got dark but the image did not switch to black-and-white

The factory default is Always day. Follow section 2.1 to set **Day/Night Switch Logic** to `Adaptive by brightness`.

### Switches to night too late, or back to day too late

- Watch the **Current brightness** reading. If it does not react to the environment, the light sensor is blocked or the ambient light never reaches it.
- The enter-night threshold is set too low, or the return-to-day threshold too high.
- Automatic switching has latency; allow a few seconds to over ten seconds.

### The image flips back and forth

The two thresholds are too close together. Lower the **Enter night threshold** or raise the **Return to day threshold** to widen the gap.

### Night images are too dark

- Raise **IR Light Intensity**, or switch to a higher distance preset.
- The target is outside the IR light's reach.
- Turn off **Motion Blur Suppression** — it increases noise in the dark.

### Near targets wash out, far targets too dark

IR intensity is too high. Lower the intensity, or move the device back so targets are farther from the lens.

### A faint red dot is visible on the LEDs at night

This is normal. The IR light's wavelength is 850nm; the human eye can see a faint red dot up close in the dark. It is not a fault. Where discretion matters, mount the device where people cannot easily approach it.

### Night images are black

- Is night mode active? If the hardware version carries `IR` but the image is still color, check whether **Day/Night Switch Logic** is still at the factory default `Always day (color)`.
- Is anything in front of the lens?
- Is **IR Light Intensity** 0? At 0 the IR light is off.

### Battery drains noticeably faster at night

The IR light only works in night mode and is one of the main power consumers on this model. On battery power, set **IR Light Intensity** to the lowest level that still works.

<!-- Author notes (not published): see the Chinese page for the full provenance list. Key points: the "beyond 5 m under streetlights" figure comes from the R&D progress document (2026-11-12, full-speed video streaming), not from sleep-wake captures; full-dark range and whether sleep-wake night capture is fixed are unconfirmed, so no numbers are given; night sample photos pending; the callout image cannot be attributed to a specific model (the two share the same shell); screenshots from the test unit show Adaptive by brightness and the 9m/100 preset — the device's current state, not factory defaults; the live preview area of the Image Management page was cropped out. -->
