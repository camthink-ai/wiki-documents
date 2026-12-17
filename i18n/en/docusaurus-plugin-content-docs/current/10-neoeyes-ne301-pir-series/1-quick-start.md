---
description: "Quick start for the NeoEyes NE301 PIR camera: hardware setup, powering on, signing in to the web console, configuring motion detection, configuring day/night mode, and verifying the first capture."
keywords: [NE301 PIR, quick start, motion detection, infrared night vision, day/night mode, wake-up capture, Type-C power tail]
tags: [NE301 PIR, quick start, motion detection]
---

# Quick Start

Follow this workflow to complete the initial deployment verification for NeoEyes NE301 PIR: prepare hardware → power on → sign in to the web console → configure motion detection → configure day/night mode → verify a motion-triggered capture. For field tuning and advanced configuration, see the [User Guide](./2-user-guide.md).

## 1. Prepare Hardware

- One NE301 PIR camera (ships standard with built-in PIR + 850nm infrared night vision)
- 4 AA batteries (battery-bay variant) or a Type-C 5 V power adapter (Type-C power-tail variant)
- A Wi-Fi-enabled PC or mobile device
- A Phillips screwdriver (for removing and securing the rear battery cover on battery-bay units)

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/ne301-pir-antenna-callouts.webp" alt="NeoEyes NE301 PIR camera with numbered callouts: 1 capture lens, 2 ambient light sensor and 850nm IR illuminator, 3 PIR dome, 4 button, 5 rain shield, 6 external antenna" width="28%" />
</div>

| # | Part | Location | Notes |
|:---:|:---|:---|:---|
| ① | Capture lens | Upper-left of front panel | 88° or 137°, factory-installed |
| ② | Light sensor &amp; IR illuminator | Below capture lens | Left: ambient light sensor; right: 850nm IR LED (white fill LED on custom variants). **Keep unobstructed** |
| ③ | PIR dome | Black hemisphere on lower front panel | Passive infrared sensing window. **Keep unobstructed** |
| ④ | Button | Side of enclosure (camera icon) | Short press for manual capture; press and hold ~2 s to wake the device and enable the configuration hotspot |
| ⑤ | Rain shield | Top of enclosure | Rain and sun shield, factory-installed |
| ⑥ | External antenna | Top of enclosure | Included on 4G LTE Cat-1 / Wi-Fi HaLow models only (antenna appearance differs between modules—actual shipment prevails); Wi-Fi models have no external antenna |

## 2. Power On

- **Battery-bay variant**:
  1. Remove the rear cover with a Phillips screwdriver.
  2. Insert 4 AA batteries following the polarity markings in the battery bay; the device boots automatically.
  3. Reattach the rear cover and tighten the screws evenly to maintain IP67 waterproof sealing.
- **Type-C power-tail variant**: Connect a Type-C 5 V power supply directly to boot the device automatically (no cover disassembly required).

:::tip Audible Status Cue (IR-CUT Click)
The front panel has no status indicator LED. During power-on boot or IR-CUT day/night switching, the filter actuator emits a faint, crisp mechanical click. This is normal hardware operation and serves as a practical audible cue confirming the device is powered and active.
:::

## 3. Sign In to the Web Console

1. Press and hold the side button for ~2 seconds to wake the device and enable the Wi-Fi configuration hotspot.
2. On your PC or mobile device, connect to the open Wi-Fi hotspot (`NE301` followed by the last 6 MAC characters, no password).
3. Navigate to `http://192.168.10.10` in a browser.
4. Enter username `admin` and default password `hicamthink`, then click **login**.

![NE301 PIR login page](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/login.png)

After signing in, the **Function Debugging** page opens with a live preview confirming the connection is ready.

:::note Disconnection in low-power mode
In low-power mode, the device enters deep sleep and closes the hotspot connection after ~90 seconds of console inactivity. Press and hold the side button for ~2 seconds to wake the unit again and refresh the page, or switch **Power Mode** to `Full Speed Mode` on **Function Debugging** during configuration.
:::

### Hardware Version Identification

To verify the hardware variant after signing in, open **Device Information** and inspect **Hardware Version**: standard IR night-vision units carry an `IR` suffix (such as `1.3-ir`), while custom white fill-light units omit `-ir`.

![Device Information page showing Hardware Version 1.3-ir](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/device-information.png)

## 4. Enable and Configure Motion Detection

At the bottom of **Function Debugging**, **Wakeup Source Configuration** provides three independent wakeup sources (**Motion Detection**, **Remote Control**, and **Scheduled Capture**). For initial verification, enable **Motion Detection** so the device wakes automatically and captures when a person enters the detection zone.

![Motion Detection setting in Wakeup Source Configuration](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/motion-detection-config.png)

### Configuration Steps

1. Scroll down to **Wakeup Source Configuration** on **Function Debugging** and toggle **Motion Detection** on to expand the configuration panel.
2. Keep **Device Type** set to `PIR (passive infrared)` for the built-in PIR sensor (switch to `IO (level signal)` only when connecting an external switch-contact input such as a door contact or relay).
3. Under **Quick Presets**, choose a preset matching your environment (selecting a preset populates the fields below without writing to hardware registers yet):

   | Quick Preset | Sensitivity | Anti-interference (Window / Count) | Ignore Time | Est. Range | Recommended Application |
   |:---|:---:|:---|:---:|:---:|:---|
   | **Outdoor Anti-jam** (default) | 40% | 2 valid signals within 4 s | 4.0 s | ~5 m | General outdoor deployments balancing foliage rejection and human detection |
   | **Indoor Standard** | 75% | 2 valid signals within 4 s | 5.0 s | ~8 m | Low-interference indoor environments (offices, warehouses, server rooms) |
   | **Fast Capture** | 50% | 2 valid signals within 4 s | 3.5 s | ~6 m | Corridors or fast pass-through entryways |
   | **Power Saving** | 35% | 2 valid signals within 6 s | 8.0 s | ~5 m | High-traffic areas prioritizing battery life |

4. Verify the populated fields (retain preset defaults for initial verification) and click **save** to write them to the built-in PIR sensor. Confirm no error prompt appears and **Sensitivity** displays the selected preset (e.g., `40%`, `SENS reg: 77` for **Outdoor Anti-jam**).

### Parameter Reference

| Parameter | Range | Description |
|:---|:---|:---|
| **Sensitivity** | 1–100% | Sets the trigger signal threshold and detection reach; the matched preset, estimated range, and underlying `SENS` register value are shown below the slider. For indoor bench testing, **Indoor Standard** (`75%`) provides higher trigger responsiveness |
| **Anti-interference** | Window 2–8 s; count 1–4 | Requires the specified number of valid PIR pulses within the time window before triggering to suppress transient disturbances |
| **Ignore Time** | 0.5–8.0 s | Applies only while awake or streaming live preview to set the cooldown between consecutive triggers; **does not affect sleep-wakeup captures** |
| **Advanced Options** | — | Includes options such as disabling PIR triggers during live preview (off by default in v4.3.2, allowing triggers during live preview); leave at default for initial verification |

For field distance tuning, false-trigger suppression, IO level triggering, and AI capture filtering, see the [User Guide](./2-user-guide.md).

## 5. Configure Day/Night Mode

1. Open **Hardware Management** from the top navigation bar and select the **Image Management** tab.
2. Change **Day/Night Switch Logic** from `Always Day (Color)` to `Adaptive by brightness`.
3. Leave remaining parameters at default. This mode samples ambient illuminance directly from the front-left **light sensor** for both live preview and sleep-wakeup captures and takes effect immediately without manual saving. The firmware also supports `Custom time range`, `Always day (color)`, and `Always night (grayscale)`; see the [User Guide](./2-user-guide.md) for all modes and IR intensity settings.

![Day/Night Mode setting in Image Management](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/image-management-daynight.png)

## 6. Trigger a Capture and Verify Records

1. Open **Capture Settings → Records** and note the current record count.
2. Walk laterally across the detection zone 3–5 m in front of the camera.
3. Wait ~10 seconds and refresh the **Records** page.

![Capture Settings Records page](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/capture-records.png)

A newly added, clearly exposed entry with a timestamp and `pir` trigger tag confirms initial verification. When AI capture filtering is enabled under **Capture Settings → Inference Configuration**, only captures matching allowed target classes are retained; unmatched frames are discarded without creating a record.

### Troubleshooting

| Symptom | Check & Action |
|:---|:---|
| Configuration hotspot unavailable or console unreachable | Press and hold the side button for ~2 s to wake the device, ensure Wi-Fi is connected to `NE301` + the last 6 MAC characters (open network, no password), and open `http://192.168.10.10` |
| No capture record generated after motion event | Verify the PIR dome and capture lens are unobstructed and **save** was clicked in Section 4; if AI capture filtering is enabled under **Capture Settings → Inference Configuration**, temporarily disable **Enable Filter** to verify raw PIR triggering |
| Night captures appear completely black | Set **Day/Night Switch Logic** to `Adaptive by brightness` (with the front-left light sensor unobstructed) or `Custom time range` under **Hardware Management → Image Management**, and verify **IR Light Intensity** is above `0` under **Lighting Management** (for custom white fill-light variants, enable Fill Light instead) |

## 7. Next Steps

- [User Guide](./2-user-guide.md): Mounting rules, detection range, motion tuning, day/night switching and IR firmware modes, IO triggering, AI capture filtering, and FAQ.
- [NE301 series documentation](../neoeyes-ne301-series/overview): Network upload (MQTT / Webhook), firmware upgrades, and model training/deployment.

<!-- Author notes (not published): see the Chinese page for full provenance. Key points: confirmed front windows are left=light sensor, right=fill light (PIR) or 850nm IR light (PIR+IR), with no front indicator; Adaptive by brightness uses the light sensor directly in Web UI; updated AI filter path to Capture Settings -> Inference Configuration; UI screenshots taken from PIR+IR unit (App 4.3.2.47), re-shoot after firmware finalization. -->
