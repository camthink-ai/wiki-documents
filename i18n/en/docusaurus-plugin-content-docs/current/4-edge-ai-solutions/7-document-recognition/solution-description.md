---
title: Solution Description
sidebar_label: "Solution Description"
sidebar_position: 1
description: "Automated document capture and recognition with NeoEyes NE302 and NeoMind PP-OCR: a document or shipping label placed in view is detected by the on-device model, captured automatically, and acknowledged with a brief flash so the operator can move on; the image travels to NeoMind where PP-OCR extracts its text into structured metrics — all locally."
keywords: [NE302, NeoMind, PP-OCR, document recognition, auto capture, shipping label, OCR, edge AI]
tags: [NE302, PP-OCR, document recognition, NeoMind]
---

![NeoMind dashboard: NE302 auto-captures a DPD shipping label, PP-OCR text and confidence rendered in place](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/solution-description/dashboard-ocr-demo.png)

*NeoMind dashboard: the NE302 auto-captures a DPD shipping label; the PP-OCR pipeline renders recognized text, confidence and the captured frame on one screen*

## Background

Warehouses, parcel stations, finance desks and archive rooms still rely on manual entry for large volumes of documents: tracking numbers on shipping labels are keyed in or scanned one by one, expense forms and registration sheets are photographed and uploaded later. Phone cameras work, but unlock, focus, upload and rename each interrupt the task at hand; flatbed scanners tie people to a desk. What these scenarios share is one requirement: **the operator places the document, and the capture should take care of itself.**

## Solution

The idea: **put the document in view — the camera shoots, the platform reads.**

Place a CamThink **NeoEyes NE302** mini AI camera (38 × 38 mm, USB Type-C powered) at the capture point, after a **web upgrade to the Docsnap branch firmware**. The on-device model continuously checks the frame for a document: once one appears, the camera **captures automatically**, and once the photo publishes over MQTT the fill-light gives a **soft single flash** — "accepted, you can move on"; removing the document re-arms the camera for the next one. The image travels to the **NeoMind** platform, where the **PP-OCR pipeline** bound to that device runs text detection and recognition on every frame. Recognized text, coordinates and timing land as virtual metrics, shown on the dashboard next to the captured frame and available to business systems through the platform's Data Push capability; while offline, photos are kept locally and retransmitted automatically once the network returns.

> **Prerequisite**: the NE302 firmware must be web-upgraded to the **Docsnap branch firmware** (firmware package on the [Docsnap Beta Releases](https://github.com/camthink-ai/ne302/releases#release-docsnap-beta) page); for upgrade and verification steps see the [Engineering Guide](./engineering-guide).

The whole chain is three steps: **place → auto capture → auto recognize.** All recognition runs locally on the NeoMind host (PP-OCR local inference) — no image or text ever leaves the local network.

```mermaid
flowchart LR
  subgraph Capture Point
    A[NE302 solution firmware<br/>on-device document detection]
    A -->|document detected| B[auto capture<br/>fill-light flash]
  end
  B -->|MQTT image upload<br/>trigger_type=ai_doc| C
  subgraph Local Server / Desk Host
    C[NeoMind platform<br/>image storage]
    C --> D[PP-OCR pipeline<br/>paddle-ocr-v6 local inference]
    D --> E[Virtual metrics<br/>text / boxes / timing / timestamps]
  end
  E --> F[Dashboard<br/>frame + recognized text]
  E --> G[Data Push / Alerts]
```

## Components (BOM)

| # | Component | Model / Spec | Qty | Role |
|---|---|---|---|---|
| 1 | Edge AI camera | NeoEyes **NE302** (STM32N6, white fill-light LED, dual-color indicator) | 1 per point | On-device document detection, auto capture, flash cue |
| 2 | Solution firmware | NE302 **Docsnap branch firmware** ([download `ne302_App_signed_*_pkg.bin`](https://github.com/camthink-ai/ne302/releases#release-docsnap-beta), source branch [feature/docsnap](https://github.com/camthink-ai/ne302/tree/feature/docsnap)) | 1 set | On-device detection, auto capture and flash cue |
| 3 | Document-detection model | DocAligner model package (DocPresence v4.9.1.0, [download ne302_Model_v4.9.1.0_pkg.bin](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/ne302_Model_v4.9.1.0_pkg.bin)) | 1 set | Uploaded via the camera's "Function Debug → Camera Settings" |
| 4 | Power & mounting | USB Type-C adapter (or USB power bank) / magnetic mount & bracket | as needed | Deployment hardware |
| 5 | Network | Wi-Fi (incl. HaLow) / Cat-1 / Ethernet | as needed | Image upload |
| 6 | NeoMind host | **NG4500 AI Box** / server / PC running the NeoMind platform plus the **PP-OCR extension** (paddle-ocr-v6, open source) and the **NE Camera Panel** dashboard component (≥ 2.15.0, open source) | 1 per site | Device access, image storage, OCR pipeline, virtual metrics, dashboard |

Starter setup: **1 × NE302 (flashed with the Docsnap branch firmware + the DocAligner model package) + 1 × NeoMind host (including the PP-OCR extension and the NE Camera Panel component)** runs the full flow; scale by adding cameras only.

## Workflow

1. **On-device detection** — the NE302 model continuously checks the frame for a document
2. **Auto capture** — a detected document triggers a 1280 × 720 JPEG capture, no operator action; removing the document re-arms the camera, so continuous capture needs no reset
3. **Flash cue** — once the photo publishes, the fill-light gives a soft flash: "accepted, you can move on"; no screen-checking needed. While offline, photos are kept locally and retransmitted automatically on recovery
4. **Image upload** — the frame travels to NeoMind over MQTT (`trigger_type=ai_doc`) and is stored
5. **OCR** — the bound PP-OCR pipeline extracts text, boxes and timing automatically
6. **Metrics on dashboard** — results land as virtual metrics; the dashboard shows frame and text side by side, ready for business systems

## Key Features

- **Place and shoot**: a document in view is enough — no buttons, no workstation, capture fits into the existing task
- **Flash confirmation**: a soft flash means "accepted" (photo published); front-line staff know when to move on without looking at a screen — while offline, photos wait locally for automatic retransmission, so no progress is lost
- **Local recognition**: PP-OCR runs on the NeoMind host — images and text stay on-site, no per-call fees
- **Results are metrics**: recognized text becomes time-series virtual metrics; history, alerts and push channels are all built in
- **Full audit trail**: every result is bound to its captured frame and timestamp — disputes are traceable
- **Mini deployment**: 38 × 38 mm, magnetic/bracket mount, Type-C power — fits counters, gates and desks anywhere

## Results

- Document capture turns from scan-by-scan into place-and-done, without interrupting the primary task
- Recognized text lands automatically and shows on the dashboard — entry, review and filing on one screen
- Local inference and storage satisfy data-compliance requirements of intranet environments
- Accuracy depends on lighting, viewing angle, handwriting and print quality — validate on site during deployment

## Learn More

- [Engineering Guide: firmware / setup / verification / data integration / ops](engineering-guide)
- [NeoEyes NE302 Product Overview](/docs/neoeyes-ne302-series/ne302-overview)
- [NeoMind Use Case: Camera AI Pipeline & OCR](../../neomind/use-cases/camera-ocr)
- [NeoMind Platform Docs](../../neomind/product-overview/what-is-neomind)
- PP-OCR extension: [github.com/camthink-ai/NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions) · Dashboard component: [github.com/camthink-ai/NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components)
