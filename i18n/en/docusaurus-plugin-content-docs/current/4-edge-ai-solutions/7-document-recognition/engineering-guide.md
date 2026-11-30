---
title: Engineering Guide
sidebar_label: "Engineering Guide"
sidebar_position: 2
description: "Engineering implementation of the document capture and recognition solution: solution firmware flashing, camera bring-up, NeoMind deployment, device access, the PP-OCR extension, dashboard pipeline, four-step verification, data integration and daily operations."
---

# Engineering Guide

This page is for implementation and integration engineers, covering the full engineering path from firmware, installation and configuration to data integration and daily operations. For the solution positioning and business value, see the [Solution Description](solution-description).

## 1. Scenarios

The core action is one gesture: **place the document in view, wait for the flash, pick it up.** Typical scenarios:

| Scenario | Objects | Typical use |
|---|---|---|
| Parcel stations / warehouse in-out | Shipping labels | Tracking numbers into the system, replacing per-parcel scanning |
| Finance / front desk | Expense forms, registration sheets, work orders | Archived images + searchable text |
| Archive rooms / gates | Certificates, tickets | Image trail + key-field extraction |

Not a fit for this solution: badly crumpled or torn paper, mixed handwriting requiring high-accuracy field-level extraction, high-speed continuous batch feeding (use a sheet-fed scanner instead).

### Placement

- **Framing**: shoot the drop zone top-down or level; the document should fill a good share of the frame (too small hurts on-device detection); avoid strong backlight and reflective desktops
- **Drop zone**: mark an area on the desk or tray — a document landing there gets captured; set the camera distance so all four edges of the document stay in frame
- **Power & network**: continuous USB Type-C power (or a USB power bank for temporary setups); Wi-Fi (incl. HaLow) / Cat-1 / Ethernet per site conditions
- **Verification**: before fixing the bracket, check framing in the camera web preview, then run one full "place → capture → flash" round

<!-- TODO(capture on site): placement photo — NE302 overlooking the drop zone with a shipping label in place -->

## 2. Components (BOM)

| # | Item | Model / Spec | Qty | Purpose |
|---|---|---|---|---|
| 1 | **NE302 camera** | 38 × 38 mm mini AI camera, white fill-light LED | 1 per point | On-device detection, auto capture, flash cue |
| 2 | Solution firmware | NE302 dedicated-branch firmware (see 4.1) | 1 set | Document-detection auto trigger |
| 3 | Power | USB Type-C adapter / USB power bank | 1 per point | Camera power |
| 4 | Network | Wi-Fi (incl. HaLow) / Cat-1 module / Ethernet | as needed | Image upload |
| 5 | NeoMind host | NG4500 AI Box / server / PC | 1 per site | Platform hosting |
| 6 | PP-OCR extension | paddle-ocr-v6 `.nep` | 1 set | Text detection + recognition |
| 7 | Dashboard component | NE Camera Panel ≥ 2.15.0 | 1 set | Visualization and pipeline config |

> Low-cost start: 1 × NE302 + solution firmware + NeoMind on an existing PC + the open-source extension and component covers one point; scale by adding cameras only.

## 3. Topology

```mermaid
flowchart LR
  subgraph Capture Point
    A[NE302<br/>solution firmware<br/>detect / capture / flash]
  end
  A -->|MQTT / MQTTS<br/>image upload| B
  subgraph Site Side
    B[NeoMind host<br/>device access - image storage]
    B --> C[PP-OCR pipeline<br/>Transform auto-triggered]
    C --> D[(Virtual metrics<br/>time-series store)]
    D --> E[Dashboard / Data Push / OpenAPI]
  end
```

General requirements:

- MQTT reachability between camera and NeoMind host; the broker can be NeoMind's built-in MQTT service or an external one (configured on the camera's Data Transmission page)
- Images above 1 MiB are chunked by the camera and reassembled by the platform — no extra setup
- While offline, uploads follow the device retry policy; reconcile each capture on the camera's Records page

## 4. Setup

Order: **flash solution firmware → camera bring-up → deploy NeoMind → register device → install extension → configure pipeline → verification**.

### 4.1 Flash the solution firmware (required)

> **Important**: the document-detection auto trigger (`ai_doc`) is provided by the **solution firmware (dedicated branch)**; the **standard firmware does not include it**. Without this step the camera will not capture when a document appears.

1. Obtain the solution firmware branch and its release notes (repository and version mapping below)
2. Flash it following the NE302 process in [NE302 Build & Flash](/docs/neoeyes-ne302-series/software-guide/ne302-build-and-flash)
3. Afterwards, on **Function Debug → Camera Settings**, confirm the **current model** is the document-detection model, e.g. `DocAligner Presence-Only 256` — for model upload and fixed-image validation see [NE302 AI Model Validation](/docs/neoeyes-ne302-series/user-guide/ne302-ai-model-validation)

> Reference version: the device validated for this solution runs Software Version **4.3.1.331** (Hardware V1.2) with `DocAligner Presence-Only 256 (lcnet050 cut)` loaded under Function Debug → Camera Settings; its Wakeup Source Configuration still lists only IO-PIR / Remote Control / Scheduled Capture — the `ai_doc` auto capture is performed at runtime by the firmware plus the document-detection model and does not occupy a wake-source slot.

<!-- TODO(to be added): repository/branch/version of the solution firmware and flashing notes — to be supplied by the project team -->

### 4.2 Camera bring-up and capture self-check

1. Assemble, power and connect the NE302 following [NE302 Quick Start](/docs/neoeyes-ne302-series/ne302-quick-start)
2. Open the camera web UI and log in
3. Adjust framing and fill light under **Hardware Management**; for dim points trigger once for real and check the result on the Records page (preview alone is not enough to judge fill light)
4. **Keep the flash cue working**: on "Hardware Management → Lighting Management" leave **Use as fill light while working** **off** (default) — each capture then flashes the fill light once as the "captured" cue; once enabled, the light runs continuously per the Flash Light setting and **captures no longer flash**; Flash Light itself offers Always Off / Always On / Custom, and sleep-wakeup captures flash regardless of these settings
5. Place a test document in view, open **Capture Settings → Records**: a record at the matching time with trigger type `ai_doc` should appear, and the fill light flashes once
6. Records stay "pending" until 4.4 configures upload; for pure local validation you may pick "store only" for now

### 4.3 Deploy NeoMind

1. Install NeoMind on the NG4500 AI Box / server / PC, see the [5-Minute Quick Start](../../neomind/quick-start/five-minute-guide)
2. Log in and confirm the **Devices**, **Extensions** and **Dashboard** sections are available

### 4.4 Register the NE302 device

1. On the camera's Data Transmission page configure MQTT/MQTTS: server pointing to the NeoMind host (built-in broker, default port 1883), and fill in the **data reception** and **data upload** topics; see [NE302 Data Transmission](/docs/neoeyes-ne302-series/user-guide/ne302-data-transmission)
2. Add the device in NeoMind: device type `ne302_camera`, device ID matching the camera, adapter MQTT, upload topic equal to the camera's "data upload topic"
3. Trigger one capture and check the device detail in NeoMind: the device is online, `image_data` shows an `/api/images/<device>/image_data/...` path, and `metadata.trigger_type` is `ai_doc`

### 4.5 Install the PP-OCR extension

1. Install **paddle-ocr-v6** on the Extensions page (marketplace, or upload the `.nep` per the use-case page); installation and verification: [NeoMind Use Case: Camera AI Pipeline](../../neomind/use-cases/camera-ocr)
2. Confirm the extension is running; the model tier defaults to `tiny` (bundled, CPU-only friendly); switch to `small`/`medium` in the extension config for text-dense scenes (downloaded automatically on first switch)

### 4.6 Configure the dashboard pipeline

1. Add **NE Camera Panel** from "Dashboard → Component Library → Custom" (≥ 2.15.0; open source, repository linked at the end)
2. Edit the component and pick the NE302 device under **Device Binding**; the card should show the NE302 chip and the latest capture
3. Switch to **Advanced**: enable **Enable AI Processing**, set AI Extension to **PaddleOCR-v6**, Working Mode **PP-OCRv6** (text detection); to restrict recognition to a fixed area, enable ROI and draw it on the preview (Count Only / Inside Only / Outside Only)
4. **Save**: the platform creates a Transform named `ne302-<device-id>-paddle_ocr_v6-text_detection` scoped to this device; the card shows **Pipeline Active**
5. Every new capture is now processed automatically; turning processing off deletes the Transform, re-binding the card re-points it — no manual cleanup

### 4.7 Verification (four checks)

1. **Trigger**: place and remove documents several times; Records entries must match one-to-one, each with a flash
2. **Platform storage**: after each trigger the device's `image_data` path updates with `trigger_type=ai_doc`
3. **OCR pipeline**: text boxes and labels appear on the card image, with an "N detected" summary, recognized texts and timing; `virtual.paddle_ocr_v6.texts` metrics appear on the device
4. **Exit**: if business integration is required, configure Data Push / OpenAPI (see 4.9) and confirm delivery

All four checks passing completes site acceptance.

### 4.8 Storage and display

- Captured frames: `data/images/<device>/image_data/<timestamp>_<md5>.jpg`, served via REST `/api/images/...`
- Recognition results: virtual metrics in the device time-series store, queryable from dashboard history and AI Chat
- Dashboard: frame, text-box overlay, "N detected" summary and recognized-text chips on one screen

### 4.9 Data forwarding (optional)

Business systems integrate through NeoMind's standard exits, decoupled from this solution:

- **Data Push**: push virtual metrics and image URLs to a business webhook on events
- **OpenAPI**: poll/pull the latest device metrics and images
- Field semantics are covered in section 5

## 5. Data Integration

### 5.1 Device report structure

Each capture produces one JSON report on the camera's "data upload topic"; key fields:

| Field | Type | Notes |
|---|---|---|
| `metadata.timestamp` | number | Capture time on the camera clock (seconds); camera clock skew does not affect result pairing (see 5.2) |
| `metadata.trigger_type` | string | This solution's trigger marker, always `ai_doc` |
| `metadata.width / height / size / quality` | number | 1280 × 720 image, byte size, JPEG quality |
| `device_info.device_name / power_supply_type / battery_percent` | — | Device name and power state (battery figure meaningless on external power) |
| `ai_result` | object/null | The solution firmware only decides the trigger and does **not** report on-device boxes; this field is empty |
| `image_data` | string | Image reference or chunks; after reassembly the platform stores it and the device detail shows an `/api/images/...` path |
| `encoding` | string | `base64` |

### 5.2 Virtual metric fields

The PP-OCR pipeline produces these virtual metrics per image (prefix `virtual.paddle_ocr_v6.`; the platform stores array/object metrics as JSON strings, parsed by the dashboard component since 2.15.0):

| Metric | Type | Notes |
|---|---|---|
| `detections` | JSON array | Per text region: `bbox` (normalized 0–1), `polygon`, `label` (recognized text), `confidence` |
| `texts` | JSON array | List of recognized strings (empty regions filtered out) |
| `inference_time_ms` | number | OCR duration for this frame |
| `source_ts` | number | Camera timestamp of the source image (`metadata.timestamp`), pairing results to frames |
| `roi_count` / `<region>_count` / `<region>_detections` | number/JSON | With ROI enabled: per-region counts and details |

Pairing rule: the dashboard renders results only when `source_ts` matches the displayed image's timestamp (15 s tolerance, covering OCR latency) — camera clock skew does not affect pairing.

### 5.3 Consumption example

Latest values from the device detail API (excerpt):

```json
{
  "image_data": "/api/images/NE302-20006C/image_data/1796018221_56b1.jpg",
  "metadata.trigger_type": "ai_doc",
  "metadata.timestamp": 1796018218,
  "virtual.paddle_ocr_v6.texts": ["SF1352646889190", "Guangzhou → Chengdu", "2026-11-30"],
  "virtual.paddle_ocr_v6.inference_time_ms": 1158,
  "virtual.paddle_ocr_v6.source_ts": 1796018218
}
```

### 5.4 Integration advice

- **Pairing**: align images and text via `source_ts` (camera time); do not infer capture order from server receive time
- **Empty results**: OCR occasionally misses regions — when `texts` is empty, fall back to the stored frame and keep a manual-review channel
- **Alerting**: to notify on each new document, configure automation rules on the device upload event instead of polling virtual metrics

## 6. Daily Operations

| Symptom / task | Handling |
|---|---|
| Placing a document does not trigger | Confirm the solution firmware is flashed (4.1); on Camera Settings confirm the model is loaded and the confidence threshold reasonable; check the document's share of the frame |
| Flash missing / too frequent | The cue is the fill light: each capture flashes it once by default; enabling Use as fill light while working (constant fill) stops the capture flash — dark-desk fill and the flash cue are mutually exclusive; sleep-wakeup captures always flash. Trigger frequency and detection threshold are adjusted in the solution firmware / model settings |
| Image on card but no text | Confirm Enable AI Processing is on and the extension is running; occasional empty results clear on the next frame; text-dense images take longer (see section 7) |
| Poor text quality | Improve lighting and placement first; handwriting and low-quality print are inherent OCR difficulty — evaluate on site; with a fixed layout, use ROI to focus key areas |
| OCR latency grew | Dense frames take longer by nature; if persistently slow, evaluate a larger model tier for the accuracy/latency trade-off, or reduce concurrent points |
| Device offline | Check power and network; failed entries on the Records page follow the device retry policy |
| Re-bind to another camera | Re-bind the component; the Transform re-points automatically; turning processing off deletes it |

## 7. Performance & Specs

| Metric | Value |
|---|---|
| Image | 1280 × 720 JPEG |
| On-device trigger | solution-firmware document-detection model, NPU inference; detection threshold configurable |
| OCR tiers | tiny (bundled, ~6 MB) / small (~18 MB) / medium; `auto` picks by host capability |
| OCR per-frame latency | Measured reference: ~0.8–1.4 s on a development host (typical labels); text-dense frames can reach several seconds |
| Result pairing window | 15 s (`source_ts` tolerance) |
| Data retention | Captured frames on disk + virtual metrics in the time-series store, all on the host |

OCR latency depends on host compute, model tier and text density; pace the drop rhythm to the per-frame latency — rapid consecutive drops queue up. Validate on site.

## 8. Support

- **Community**: [Discord](https://discord.gg/a8NbPGAJw9) / [GitHub Discussions](https://github.com/camthink-ai/community/discussions)
- **Customization & volume deployment**: [Contact us](https://www.camthink.ai/company/contact-us/), please include the site count and the business system to integrate

## Learn More

- [Solution Description](solution-description)
- [NeoEyes NE302 Product Overview](/docs/neoeyes-ne302-series/ne302-overview)
- [NeoMind Use Case: Camera AI Pipeline & OCR](../../neomind/use-cases/camera-ocr)
- PP-OCR extension: [github.com/camthink-ai/NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions) · Dashboard component: [github.com/camthink-ai/NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components)
