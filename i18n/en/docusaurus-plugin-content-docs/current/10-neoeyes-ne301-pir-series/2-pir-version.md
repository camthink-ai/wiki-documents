---
description: "Guide for the NeoEyes NE301 PIR model: hardware makeup, mounting and detection area, motion detection configuration and tuning, fill-light settings for night capture, IO signal triggering, and troubleshooting."
keywords: [NE301 PIR, motion detection, sensitivity, anti-jamming, detection area, Fresnel lens, wake-up capture, fill light, IO trigger]
tags: [NE301 PIR, motion detection, installation, configuration guide]
---

# PIR Version

This page applies to the **NE301 PIR model** on firmware v4.3.2 or later. The PIR model has a built-in passive-infrared (PIR) sensor: the device sleeps by default and wakes up to capture only when someone enters the detection area.

This page covers what the PIR model adds over the standard NE301: where to mount it, how to configure motion detection, and how night capture works. Networking, upload, and model operations are the same as on the standard NE301.

## 1. Hardware Makeup

The PIR model adds two parts to the standard NE301; the main board and communication modules are unchanged:

| Part | Role |
|:---|:---|
| PIR sensor | Senses infrared radiation from the human body and outputs one trigger signal when someone enters the detection area |
| Fresnel lens | Divides the detection area into zones at different distances — farthest straight ahead, shorter to the sides and directly below |

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-version/ne301-pir-callouts.webp" alt="NeoEyes NE301 PIR series camera with numbered callouts: 1 capture lens, 2 two small windows, 3 PIR dome, 4 button, 5 rain shield" width="30%" />
</div>

> **① Capture lens** (88° or 137°)　**② Two small windows**: blue indicator, fill light　**③ PIR dome**　**④ Button**　**⑤ Rain shield**

The lens sits in the lower part of the front panel as a black hemispherical window. **This window must not be blocked** — rain shields, brackets, tape, insects, or dirt will shorten the detection distance or disable it entirely.

The capture lens comes in 88° and 137° variants; see the [Overview](./0-overview.md) for how to choose. The PIR detection area is identical for both lenses.

A full trigger-to-capture cycle works like this:

1. The device sleeps while the PIR sensor keeps watch on its own, drawing very little power.
2. Someone enters the detection area; the sensor outputs a trigger signal and wakes the main controller.
3. The device boots and captures; the photo is recognized on the device by the AI model.
4. Results that match the target are uploaded to the platform, and the device goes back to sleep.

The whole cycle runs automatically; nothing starts until somebody comes.

## 2. Mounting Position and Detection Area

The PIR detection area is set by the Fresnel lens, independent of the capture lens's field of view: 120° horizontal, up to 10 m straight ahead when wall-mounted at 2 m.

### 2.1 Detection area

The table below gives the nominal values from the lens datasheet. Actual distances vary with ambient temperature, clothing, and walking direction; distances shorten in cold conditions or when a person stands still.

**Wall-mounted, 2 m above the ground**

| Direction | Detection distance |
|:---|:---|
| Straight ahead (±17°) | About 10 m |
| 17°–37° to either side | About 9 m |
| 37°–55° to either side | About 8 m |
| 55°–60° to either side | About 5 m |
| Directly below, within 1.4 m of the wall | Not detected |

**Ceiling-mounted, 3 m above the ground**

The floor directly below the mounting point is covered, with a detection radius of about 5 m.

### 2.2 Two mounting rules

- **Face the direction people walk through.** PIR senses changes in infrared radiation: the signal is strongest when someone crosses the frame sideways, and noticeably weaker — with much shorter range — when someone walks straight toward or away from the device.
- **Keep targets within 10 m.** Above 2 m mounting height the detection area pushes farther out and leaves a blind zone nearby, so test on site.

### 2.3 Do not mount here

The following positions cause false triggers or failures:

| Position | Consequence | Fix |
|:---|:---|:---|
| Opposite AC outlets, radiators, or heaters | Rapid temperature changes cause false triggers | Move the device |
| Where sunlight hits the lens directly | False triggers | Shade it or move it |
| Where car headlights or streetlights sweep the lens | False triggers | Change the facing |
| Glass, fog, or water film in front of the lens | Infrared is blocked; nothing is detected | Keep the lens clean, never mount behind glass |
| Strong vibration (thin sheet-metal walls, next to fans) | False triggers | Add damping or move the device |
| Corrosive gas or coastal salt fog | Shortens sensor life | Add protection |

## 3. Configure Motion Detection

Motion detection decides when the device wakes up to capture.

**Entry**: top navigation **Feature Debugging** → bottom of the page **Wakeup Source Configuration** → **Motion Detection**.

### 3.1 Quick setup

1. Turn on the **Motion Detection** switch.
2. Leave **Device Type** as `PIR (passive infrared)`.
3. Pick a **Quick Preset**. When unsure, choose **Outdoor Anti-jam**.
4. Click **save**.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-version/motion-detection-config.png" alt="Motion Detection card in Wakeup Source Configuration: Device Type PIR, Quick Presets Outdoor Anti-jam, Sensitivity 40% (SENS register 77), Anti-interference 2 within 4 s, Ignore Time 4.0s" width="75%" />
</div>

Saving writes the parameters to the PIR sensor immediately. If the page reports "configuration saved but writing to the PIR sensor failed", the sensor wiring has a problem — see section 7.

### 3.2 Device type

| Option | When to choose it |
|:---|:---|
| `PIR (passive infrared)` | The built-in PIR, or an external PIR module with its own signal-processing chip. Sensitivity, anti-interference, and ignore time are available |
| `IO (level signal)` | An external plain switch signal (door contact, relay, other sensor). Only the trigger edge is selectable; the other three parameters are disabled |

The PIR model uses the built-in sensor, so keep `PIR (passive infrared)`.

### 3.3 Quick presets

Presets fill in a recommended set of values per scenario. Clicking a preset only fills the fields — click **save** to apply them.

| Preset | Sensitivity | Anti-interference | Ignore time | Estimated range | For |
|:---|:---|:---|:---|:---|:---|
| Indoor Standard | 75% | 2 within 4 s | 5 s | About 8 m | Indoors, little interference |
| Outdoor Anti-jam | 40% | 2 within 4 s | 4 s | About 5 m | Outdoors, **factory default** |
| Fast Capture | 50% | 2 within 4 s | 3.5 s | About 6 m | Capturing as fast as possible |
| Power Saving | 35% | 2 within 6 s | 8 s | About 5 m | When triggers fire too often |

The estimated ranges are rough references; judge by field behavior. If the device triggers too often or too rarely, tune manually as in section 4.

### 3.4 The readout below Sensitivity

Below the sensitivity slider the page shows two readouts: the name of the preset currently matched, and a string like `SENS register: 77`. The register value is the raw number written to the sensor, in the range 10–120 — **smaller means more sensitive**. Once the parameters differ from every preset, the preset name disappears.

## 4. How to Tune the Parameters

Three parameters decide when the PIR counts as "having detected a person".

| Parameter | Meaning | Range |
|:---|:---|:---|
| **Sensitivity** | Signal strength required to trigger | 1–100% |
| **Anti-interference** | The required number of valid signals must be detected within the window before it triggers | Window 2–8 s; pulses 1–4 |
| **Ignore time** | After a trigger, how long new triggers are ignored | 0.5–8 s |

On the page, **Anti-interference** reads as one sentence: "2 valid signals within 4 s are required to trigger".

### 4.1 Too many triggers

First rule out mounting position (section 2.3), then tune in this order:

1. Lower **Sensitivity**. The detection distance shortens; distant small animals and swaying leaves stop triggering.
2. Raise the **pulse count** or shorten the **window time**. Isolated one-off signals stop triggering.
3. If captures continue after the person leaves, raise **Ignore time**.

### 4.2 Too few triggers

1. Raise **Sensitivity**.
2. Lower the **pulse count** or lengthen the **window time**.
3. Check whether the lens is blocked and whether the device faces the approach direction.

### 4.3 Ignore time

In sleep-wake operation the device goes back to sleep after each capture, so ignore time barely matters there. It mainly affects the trigger rate while the device is awake (for example during a live preview).

## 5. Night Capture

The PIR model lights the target with its fill light, which flashes once per capture.

### 5.1 Three modes

**Entry**: top navigation **Hardware Management** → **Lighting Management** tab → **Fill light (flash)**.

| Mode | Behavior | For |
|:---|:---|:---|
| Always off | No flash. **Factory default** | Daytime use, or lit sites |
| Always on | Flashes on every wake-up capture, **including in daytime** | Night imaging needed, or you don't want to set a time range |
| Custom | Flashes only within the configured time range, 18:00–06:00 by default | Night imaging needed without daytime flashes |

Always-on and Custom flash with the same brightness and the same night effect; the only difference is when.

### 5.2 Flash brightness

Once Always on or Custom is selected, a **flash brightness** slider appears below, 0–100. Higher values reach farther but consume more power.

### 5.3 Use as fill light while awake

When enabled, the fill light stays on at the configured setting while the device is awake, and captures taken while awake no longer flash. Sleep-wake captures are unaffected and still flash.

## 6. Triggering with an IO Signal

The PIR input can also be driven by a plain switch signal such as a door contact or relay. In that case set **Device Type** in motion detection to `IO (level signal)`.

With IO triggering, the PIR sensor no longer participates, and sensitivity, anti-interference, and ignore time are disabled.

### 6.1 Choosing the trigger edge

| Trigger edge | When to use it |
|:---|:---|
| Rising edge | Triggers at the low-to-high transition. **Recommended** |
| Falling edge | Triggers at the high-to-low transition |

### 6.2 Watch out with the falling edge

After choosing the falling edge the page shows an orange notice: while running, the trigger pin is weakly pulled down, so a falling edge may conflict with the internal pull-down — prefer the rising edge or strengthen the external pull-up. Sleep-wake triggering is unaffected by this notice.

## 7. Troubleshooting

### It never triggers

- Confirm the **Motion Detection** switch is on and you clicked **save**.
- Check that the dome window is not blocked.
- Someone must move within the detection area — **standing still does not trigger**.
- Raise **Sensitivity** and lower the **pulse count**.
- Within the first 30 seconds after power-up the sensor is still settling and may miss or misfire.

### Someone walked past but nothing was captured

- Check the capture lens's field of view. The 88° lens is narrower than the PIR's 120° detection area — targets at the sides can trigger a capture but fall outside the frame.
- Check for obstructions in front of the capture lens.

### People directly below the camera are not detected

This is normal. Wall-mounted at 2 m, everything within 1.4 m of the wall is a detection blind zone. Mount the device farther from the target path, or adjust the tilt angle.

### Photos are black at night

The fill light ships set to Always off.

1. Open **Hardware Management → Lighting Management**.
2. Change the **flash** from `Always off` to `Always on`, or to `Custom` with a time range covering the night.
3. Raise the **flash brightness**.

### Frequent triggers at night but nothing useful captured

Small animals and swaying leaves also trigger the PIR. Turn on AI capture filtering so the device keeps only photos that recognized the specified target (for example a person): **Capture Settings → Smart Recognition → keep only matched captures**.

### Frequent false triggers

Tune in the order of section 4.1.

### Saving reports a failure writing to the PIR sensor

The sensor wiring is faulty. Check that the 4-pin cable between the PIR board and the main board is seated firmly. The configuration is saved; once the cable is reconnected the device retries automatically at the next sleep or reboot.

<!-- Author notes (not published): see the Chinese page for the full provenance list. Key points: preset values verified against Web source (trigger-config.tsx) and the device; estimated ranges are the UI's own wording; night behavior of the fill light is not verified on a PIR unit (screenshots impossible — the test unit is PIR+IR), so section 5 describes operations only; detection-area table read from lens drawing TY160801 (vector), 1.4 m blind zone not field-measured; English labels of the white-light UI are provisional translations (the test unit's Lighting Management page only exposes the IR light) — align with the real English console once a PIR unit is available. -->
