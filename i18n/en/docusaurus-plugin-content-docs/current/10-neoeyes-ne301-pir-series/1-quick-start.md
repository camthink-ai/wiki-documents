---
description: "Quick start for the NeoEyes NE301 PIR and PIR+IR models: from inserting batteries, waking the device, and signing in to the web page, to enabling motion detection, choosing a preset, and verifying the first person-triggered capture, in about 20 minutes."
keywords: [NE301 PIR, quick start, PIR+IR, motion detection, wake-up capture, Web UI, first use]
tags: [NE301 PIR, quick start, motion detection]
---

# Quick Start

This guide gets your **NE301 PIR or PIR+IR model** through its first successful use in about 20 minutes: set up the device, sign in to the web page, enable motion detection, and verify that a person walking by triggers a capture. Each step lists only the entry point, the action, and the pass criterion; parameter meanings and tuning are covered in [PIR Version](./2-pir-version.md).

## Overview

### What you should see when done

- The web page signs in and the live preview shows an image.
- Motion detection is enabled and a preset is saved.
- After someone walks past the device, a new photo appears in the capture records.

### Prerequisites

- **Hardware**: one NE301 PIR or PIR+IR camera; 4 AA batteries, or a connected Type-C power tail.
- **Host**: a laptop or phone with WiFi.
- **Tools**: a Phillips screwdriver (to open the back cover when inserting batteries).

## 1. Get to Know the Device

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/ne301-pir-callouts.webp" alt="NeoEyes NE301 PIR series camera with numbered callouts: 1 capture lens, 2 two small windows, 3 PIR dome, 4 button, 5 rain shield" width="30%" />
</div>

| # | Part | Location | Notes |
|:---:|:---|:---|:---|
| ① | Capture lens | Upper-left of the front panel | 88° or 137°, installed at the factory |
| ② | Two small windows | Below the capture lens | PIR model: blue indicator and fill light; PIR+IR model: light sensor and IR light. **Do not block** |
| ③ | PIR dome | Black hemisphere in the lower part of the panel | Senses the human body. **Do not block** |
| ④ | Button | On the side, marked with a camera icon | Short press to capture; hold 2 s to wake the hotspot |
| ⑤ | Rain shield | On top | Blocks sun and rain, installed at the factory |

:::warning Do not hold the button longer than 10 seconds
Holding the button for 10 seconds performs a factory reset.
:::

## 2. Power On

1. Remove the back cover with the screwdriver.
2. Insert 4 AA batteries following the polarity marks in the battery bay. If you use the power tail, just connect it to power.
3. The device boots. On the PIR model the blue indicator on the front lights up; the PIR+IR model has no front indicator — continue to the next step once the batteries are in.
4. Refit the back cover. For outdoor installation make sure it is screwed down tight to keep the seal.

## 3. Connect and Sign In

1. **Hold the button for about 2 seconds** — the device opens a WiFi hotspot. On the PIR model the blue indicator lights up at the same time.
2. On your computer or phone, join the hotspot from the WiFi list. Its name is `NE301` plus the last six digits of the MAC address; there is no password.
3. Open `192.168.10.10` in a browser.
4. Sign in with username `admin` and the default password `hicamthink`.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/login.png" alt="Device login page with username and password fields and a login button" width="60%" />
</div>

**Pass criterion**: after signing in you land on the **Feature Debugging** page and the live preview shows an image.

:::note If the page disconnects
In low-power mode the device goes to sleep after the web page has been idle for 90 seconds and the page disconnects. Hold the button for 2 seconds to wake it again, then refresh the page.
:::

If you do not want the device falling asleep repeatedly while you configure it, set **Power Mode** to `Full Speed Mode` on the **Feature Debugging** page.

## 4. Enable Motion Detection

1. On the **Feature Debugging** page, scroll down to **Wakeup Source Configuration**.
2. Turn on the **Motion Detection** switch.
3. Leave **Device Type** as `PIR (passive infrared)`.
4. In **Quick Presets**, choose **Outdoor Anti-jam**.
5. Click **save**.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/motion-detection-config.png" alt="Wakeup Source Configuration with Motion Detection on, Device Type PIR, Quick Presets Outdoor Anti-jam, Sensitivity 40%, Ignore Time 4.0s" width="75%" />
</div>

**Pass criterion**: saving reports no error and **Sensitivity** shows 40%.

## 5. Set the Day/Night Mode (PIR+IR only)

Skip this step on the PIR model.

1. Open **Hardware Management** in the top navigation and stay on the **Image Management** tab.
2. Change **Day/Night Switch Logic** from `Always day (color)` to `Adaptive by brightness`.
3. Leave everything else at the defaults.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/image-management-daynight.png" alt="Image Management tab: Day/Night Switch Logic set to Adaptive by brightness, Daytime Scene Outdoor, thresholds 20 and 80" width="75%" />
</div>

**Pass criterion**: the dropdown now shows `Adaptive by brightness`. The change takes effect immediately; there is nothing to save.

## 6. Verify the First Capture

1. Open **Capture Settings** in the top navigation and switch to the **Records** tab; note the current record count.
2. Walk sideways past the device, **3–5 m in front of the dome**.
3. Wait about 10 seconds, then refresh **Records**.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/quick-start/capture-records.png" alt="Capture Settings Records tab: Sent list entries with timestamps and Trigger: pir" width="75%" />
</div>

**Pass criterion**: the record count increases and the new record is a photo with a visible image.

### Check the Results

Confirm at least these two:

- The live preview shows an image — capture works.
- A new photo is in the records — PIR triggering works.

If AI capture filtering is on, only photos with a recognized target are kept.

### If It Did Not Pass

| Symptom | Check first | Fix |
|:---|:---|:---|
| Device hotspot not found | Did you hold the button the full 2 seconds | Hold again for 2 s; search only after the blue indicator lights up |
| Web page does not open | Is the computer or phone connected to the device hotspot | Rejoin the hotspot; the address is `192.168.10.10` |
| No new record after walking past | Is the dome window blocked; was motion detection saved | Clear the obstruction; repeat step 4 and save |
| Records exist but photos are black | Fill light (PIR) or day/night mode (PIR+IR) | See the next two rows |
| PIR: photos black at night | **Hardware Management → Lighting Management** | Change the flash from `Always off` to `Custom` |
| PIR+IR: photos black at night | **Hardware Management → Image Management** | Set Day/Night Switch Logic to `Adaptive by brightness` |
| Photos black during the day | Anything in front of the lens | Clear the view and capture again |

## 7. Next Steps

First use is complete. Continue by goal:

- **Tune trigger distance and false-trigger immunity**: [PIR Version](./2-pir-version.md) covers mounting, parameters, and troubleshooting.
- **Use infrared night vision**: [PIR+IR Version](./3-pir-ir-version.md) covers day/night switching, the IR light, and night range.
- **Integrate your own platform or train models**: both models use the same firmware and tools as the standard NE301 — see the [NE301 Series](../neoeyes-ne301-series/overview).

<!-- Author notes (not published): see the Chinese page for the full provenance list. Key points: the callout image is shared with the model pages (numbers are language-neutral); front-panel part positions corrected against the render; the PIR+IR model has no front indicator per rc1 misc.c (not verified on a unit); the four UI screenshots were taken from the PIR+IR unit (App 4.3.2.47, pre-release firmware) in English UI, read-only; they show the device's current state, not factory defaults; re-shoot after firmware finalization. -->
