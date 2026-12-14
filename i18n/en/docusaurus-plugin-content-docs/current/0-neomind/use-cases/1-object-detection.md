---
sidebar_label: "Object Detection"
description: A complete solution for person and object detection with notification push using the NeoMind platform, offering two implementation paths — YOLO Inference extension (edge inference) and AI Agent (LLM-powered analysis) — supporting NE101/NE301 smart cameras.
keywords: [NeoMind, YOLO, AI Agent, person detection, object detection, notification push, NE101, NE301, Ollama, Qwen]
tags: [NeoMind, person detection, YOLO, AI Agent, notification push]
---

# Object Detection with YOLO & AI Agent

> Two implementation paths — the **YOLO Inference extension** (edge inference, low latency) and the **AI Agent** (LLM-powered analysis) — turning NE101/NE301 cameras into proactive visual sentinels.

---

## 1. Solution Overview

NeoMind supports powerful AI Agents and a rich extension ecosystem. This guide demonstrates object detection and analysis with notification push using both the **YOLO Inference Extension** and **AI Agent**.

### Solution Architecture

**Data Flow**:

```
NE101/NE301 Image Capture → NeoMind Platform (with MQTT Broker) → Inference/Analysis → Dashboard Display + Notification Push
```

| Stage | Description |
|------|------|
| Image Capture | NE101/NE301 captures images via timed snapshots or event triggers |
| MQTT Transport | Devices report image data to NeoMind's built-in MQTT Broker via MQTT protocol |
| Inference/Analysis | YOLO extension performs ONNX inference, or AI Agent performs intelligent analysis via LLM |
| Result Display | Dashboard displays detection results and statistics in real time |
| Notification Push | Automatic notifications when targets are detected |

### Two Approaches

NeoMind offers two approaches for object detection and notification push. Choose one or combine both based on your scenario:

| | Approach A: YOLO Inference Extension | Approach B: AI Agent |
|------|---------------------------|------------------|
| **How It Works** | Runs ONNX models locally for object detection. Default: YOLOv8n (COCO 80 classes), supports custom trained models | Connects to a vision LLM (built-in `Qwen3.5-4B`, Ollama, or cloud model), defining detection logic via prompts plus `InputContract`/`OutputContract` |
| **Notification** | Requires trigger rules in **Automation → Rules**, delivered via **Messages → Channels** | Built-in 3-way **`NotifyPolicy`** (`on_complete` / `on_alert` / `on_failure`) delivers directly to enabled channels |
| **Best For** | Fixed object detection, latency-sensitive scenarios, batch deployment | Flexible detection logic, contextual understanding, rapid prototyping |

For detailed performance comparison and selection guidance, see [Section 8](#8-comparison-and-selection-guide).

---

## 2. Bill of Materials (BOM)

| Item | Specification | Qty | Purpose | Required |
|------|----------|------|------|------|
| **Smart Camera** | NE101 or NE301 | 1+ | Image capture | ✅ |
| **NeoMind Platform** | v0.9.0+ | 1 | Edge AI management | [Download](https://github.com/camthink-ai/NeoMind/releases/latest) ✅ |
| **LLM Runtime** | Built-in local LLM (`llama.cpp` `b12977`, e.g., `Qwen3.5-4B`) / Ollama / OpenAI / Anthropic etc. | 1 | AI Agent backend | Approach B |
| **Solar Power Kit** | 10W panel + 7AH rechargeable battery | 1 | Outdoor long-term deployment | Optional |

> Approach A requires only the first two items; Approach B additionally needs an LLM runtime.

---

## 3. Prerequisites

### 3.1 NeoMind Installation and Configuration

Complete the NeoMind installation, registration, and basic configuration first. For detailed steps, refer to [NeoMind Quick Start](../user-guide/1-install-setup.md).

### 3.2 LLM Backend Configuration (Required for Approach B)

If you choose Approach B (AI Agent), configure a vision-capable LLM backend. Three options are available:

**Option 1: NeoMind Built-in Local LLM (Recommended, Zero External Install)**

NeoMind v1.5.0 ships with a built-in `llama.cpp` (`b12977`) runtime — no external Ollama installation required. Go to **Settings → AI & Capabilities → LLM Backends** and download a model in one click on the **Built-in Model** card:

- **`Spark-X2.6-1.7B`**: Default model for text and tool calling, lightweight and fast
- **`Qwen3.5-4B`**: Native vision support (automatically includes `mmproj`), ideal for analyzing camera images directly in Approach B
- **VLM Companions**: Or pair **`MiniCPM-V-4.7-1B`** / **`LFM3-VL-2B`** to run alongside your main chat model on a separate port for vision tasks

**Option 2: Local Ollama Deployment**

```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Pull the Qwen3.5-4B model
ollama pull qwen3.5:4b
```

**Verify the model installation**:

```bash
ollama list
# Confirm the output includes qwen3.5:4b
```

Then add an Ollama backend in NeoMind's **Settings → AI & Capabilities → LLM Backends**, with the endpoint `http://localhost:11434`, and select the `qwen3.5:4b` model.

**Option 3: Cloud LLM API**

Add the corresponding cloud backend in NeoMind's **Settings → AI & Capabilities → LLM Backends**:

- **OpenAI**: Enter your API Key and select a model (e.g., `gpt-4`)
- **Anthropic**: Enter your API Key and select a model (e.g., `claude-sonnet-4-6`)
- Other services compatible with the OpenAI API

### 3.3 Device Onboarding

Register your NE101 or NE301 to the NeoMind platform:

**Steps**:

1. Navigate to the **Device Management** page in NeoMind
2. Click **Add Device** and select the device type (NE101 or NE301)
3. Enter the Device ID (matching the device side) and MQTT topic (MQTT Broker must be configured in advance)
4. Save and wait for the device to come online

![Device online and listed](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/device-1.png)

> For detailed device onboarding steps, refer to [NeoMind Quick Start - Device Management](../user-guide/3-onboard-device.md).

---

## 4. Approach A: YOLO Inference Extension

The YOLO Inference extension uses ONNX models for local object detection inference with fast response, supporting COCO pre-trained categories and custom model replacement.

### 4.1 Install the YOLO Extension

**Step 1**: Navigate to **Settings → AI & Capabilities → Extensions**

![Extensions management page in Settings](https://resources.camthink.ai/NeoMind/v150/settings-extensions.png)

**Step 2**: Find the **Yolo Device Inference** extension and click Install

<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/extension-page-2.png" style={{width: '50%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/extension-page-3.png" style={{width: '50%'}} />
</div>

**Step 3**: After installation, enable the extension

![Extension installed and enabled](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/extension-page-4.png)

### 4.2 Verify Inference Results

Once the extension is enabled and bound to a device, it will automatically perform inference when the device captures an image. Add a Yolo Device Inference panel to the dashboard and bind the device to view inference history and captured images in the device details:

<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/device-2.png" style={{width: '50%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/device-3.png" style={{width: '50%'}} />
</div>

### 4.3 Custom Model Replacement

This example uses the official YOLOv8 pre-trained model (yolov8n.onnx), which detects COCO 80 common object categories (people, vehicles, animals, etc.).

To detect specific targets (e.g., industrial defects, specific products, safety helmet compliance), you can train and replace the model:

**Model file path**:

```
~/Library/Application Support/com.neomind.neomind/data/extensions/yolo-device-inference/models/yolov8n.onnx
```

**Replacement steps**:

1. Train a custom model using the YOLOv8 framework and export it to ONNX format
2. Replace `yolov8n.onnx` in the path above with your trained ONNX model file
3. Restart the NeoMind application

> **Note**: The replacement model must be in ONNX format with input/output formats compatible with YOLOv8.

---

## 5. Approach B: AI Agent (V2)

AI Agent uses a vision LLM to intelligently analyze images. In the V2 contract-driven editor (`BuilderShell`), you define detection logic, input/output contracts, and trigger/notification policies, making it ideal for complex and flexible analysis scenarios.

### 5.1 Create an AI Agent

**Step 1**: Navigate to **Agents** in the left navigation

![AI Agents list page](https://resources.camthink.ai/NeoMind/v150/agents-list.png)

**Step 2**: Click **Create AI Agent** to open the 3-step **`BuilderShell`** workspace. In the left config rail, fill in basic info and select a vision-capable model (such as built-in `Qwen3.5-4B` or a backend with a VLM companion), or pick the `vision` / `event_review` task template:

- **Name**: e.g., "Person Detection & Notification Agent"
- **Description**: Detect people in images and send notifications

### 5.2 Configure 3-Step Contracts and Trigger Rules

Agent V2 separates analysis logic, tool permissions, structured output, and trigger/notification delivery into a clean 3-step workspace:

![Agent V2 Editor Step 1: Mission and InputContract](https://resources.camthink.ai/NeoMind/v150/agent-editor-step1.png)

![Agent V2 Editor Steps 2 and 3: Actions, OutputContract, Schedule, Guardrails, and Notifications](https://resources.camthink.ai/NeoMind/v150/agent-editor-step2-3.png)

**Configuration steps**:

1. **Step 1 — Mission & Data Sources**:
   - Enter **`user_prompt`**: Define the Agent's image analysis logic and alert criteria

   **Prompt example**:

   ```
   Detect objects in images, identify people and their characteristics,
   count total people. Report structured detection results, total person count,
   and each person's characteristics, and mark alert criteria as met when people are detected.
   ```

   - Configure **`InputContract`** (`input.requirements[]`): Bind the target camera device's image metric (`device_metric` or `whole_device`), along with `freshness` and `on_missing` policies.

2. **Step 2 — Actions & Output**:
   - **`ToolPolicy`**: Choose `disabled` (single-pass reasoning directly on the image fetched by `InputContract`), `scoped` (allowlisted tools), or `unrestricted`.
   - **`ControlledAction[]`**: Optionally declare device commands gated by input evidence freshness.
   - **`OutputContract`**: Define structured output fields (e.g., `person_count`, `summary`, `alert_triggered`), optionally set `write_targets[]` to write AI metrics back to the camera device, or `publish` as `ai:{agent_id}:{field}`.

3. **Step 3 — Schedule, Guardrails & Notifications**:
   - **`TriggerSpec`**: Select **`event`** and bind the target camera device so incoming image data automatically triggers the Agent.
   - **`PacingPolicy`**: Configure `burst_merge_secs`, `min_interval_secs`, `max_runs_per_day`, and `failure_threshold` to guard against bursty captures.
   - **3-Way `NotifyPolicy`**: Enable **`on_complete`**, **`on_alert`** (notifies only when alert criteria are met with valid evidence), or **`on_failure`**, and select target channels.

**Prompt writing tips**:

| Element | Description | Example |
|------|------|------|
| **Detection target** | Specify the objects to detect | "identify people and their characteristics" |
| **Counting** | Request a count | "count total people" |
| **Alert criteria** | Works with `on_alert` to decide when to notify | "mark alert criteria as met when people are detected" |
| **Output content** | Maps to `OutputContract` fields | "detection results, person count, characteristics" |

> **Tip**: Prompts support natural language descriptions and can be flexibly adjusted for your business needs. For example, adding "wearing safety helmet" detects helmet compliance, and "entering restricted area" detects zone intrusion.

### 5.3 Dry Run and Verify Agent Operation

1. Before saving, click **`Dry run`** at the bottom of `BuilderShell` to execute a read-only trial: the runtime fetches real camera inputs and runs LLM reasoning while blocking side-effect actions, skipping formal history persistence, and sending zero external notifications.
2. Once saved and enabled, whenever new image data arrives from the bound camera, the event trigger executes the Agent and dispatches alerts per **`NotifyPolicy`**.
3. Open the **Agent detail page** (**Execution Evidence Panel**) to inspect run logs, collected inputs, and alert verdicts, and view pushed alerts on the **Messages** page.

---

## 6. Dashboard Configuration

The dashboard can display inference results from both approaches simultaneously for easy comparison.

### 6.1 Create a Dashboard

Navigate to the **Dashboard** management page and click **Create Dashboard**:

![Create Dashboard dialog](https://resources.camthink.ai/NeoMind/v150/dashboard-create-dialog.png)

### 6.2 Add YOLO Inference Panel

In the dashboard, click **Add Panel**, select the **Yolo Device Inference** extension type, and bind the device:

<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-12.png" style={{width: '50%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-13.png" style={{width: '50%'}} />
</div>

Once the device is bound, the YOLO extension automatically performs inference when images are captured and displays detection results in the panel, including annotated images and detected object types and counts:
![YOLO panel live detection results](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-3.png)

### 6.3 Add AI Agent Panel

Add an **AI Agent** panel to the dashboard and select the created AI Agent. When images arrive at NeoMind, the LLM is automatically triggered to analyze them according to the prompt and return results:
<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-8.png" style={{width: '33%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-9.png" style={{width: '33%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-10.png" style={{width: '33%'}} />
</div>

### 6.4 View Combined Results
![Combined detection results view](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-1.png)

The completed dashboard displays detection results from both the YOLO extension and AI Agent for easy comparison:
<div style={{display: 'flex', gap: '8px'}}>
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-6.png" style={{width: '50%'}} />
  <img src="https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/dashboard-3.png" style={{width: '50%'}} />
</div>

---

## 7. Notification Push

### 7.1 In-App Notifications

When the AI Agent sends notifications via `NotifyPolicy` or an automation rule runs a `notify` action, NeoMind automatically displays them in the in-app notification center. Click a notification tag to view details and associated detection info:

![App notification details](https://resources.camthink.ai/wiki/img/ai-application/neomind/ai-agent-and-extension-solutions/notification-1.png)

![Messages list](https://resources.camthink.ai/NeoMind/v150/messages-list.png)

### 7.2 Email Notifications and Rule Triggers (Optional)

To receive notifications via email or trigger alerts from Approach A (YOLO extension) virtual metrics:

**Step 1**: Navigate to **Messages → Channels**, create an **Email** channel, and configure the SMTP server (server address, port, username, password, from address, etc.). After saving, open the action menu and click **Manage Recipients** to add recipient addresses, and optionally use **Configure Filter** to filter deliveries by source type, category, or minimum severity.

**Step 2**: For Approach A, create a notification rule under **Automation → Rules** (see [Automation Rules](../user-guide/7-automation-rules.md)) with a trigger condition (e.g., when YOLO detects a person) and a `notify` action. For Approach B, select the channel directly in Agent V2's **`NotifyPolicy`** — no separate rule is needed.

---

## 8. Comparison and Selection Guide

### Detailed Comparison

| Dimension | Approach A: YOLO Inference Extension | Approach B: AI Agent |
|------|---------------------------|------------------|
| **Detection Accuracy** | High (specialized detection model) | Medium (depends on vision LLM scene understanding) |
| **Response Speed** | Millisecond-level | Second-level |
| **Deployment Difficulty** | Low (one-click extension install) | Medium (requires LLM backend configuration) |
| **Hardware Requirements** | Low | Higher (GPU or large memory for LLM) |
| **Flexibility** | Adjustable parameters, supports custom models | Freely define detection logic via prompts |
| **Notification Method** | Requires trigger rules in **Automation → Rules** | Driven directly by 3-way `NotifyPolicy` + `OutputContract` |
| **Extensibility** | Supports ONNX model replacement | Supports prompt modification and LLM switching |

### Selection Guide

**Choose Approach A (YOLO Extension)**:

- **Fixed target detection**: Supports COCO 80 common categories (people, vehicles, animals, etc.), or replace with a custom model for specific targets
- **High real-time requirements**: Millisecond-level response, ideal for latency-sensitive scenarios
- **Limited resources**: No LLM environment needed, low resource consumption
- **Batch deployment**: Unified detection logic across multiple devices, simple configuration

**Choose Approach B (AI Agent)**:

- **Flexible analysis needs**: Detection logic changes frequently — adjust via prompts without retraining
- **Complex scene description**: Requires understanding contextual relationships in images (e.g., human behavior, scene description)
- **Custom notification content**: Notifications need to include rich analytical information
- **Rapid prototyping**: Validate detection approaches via prompts without model training

**Combined use**: Both approaches can run simultaneously. For example, the YOLO extension handles fast real-time detection while the AI Agent performs deep analysis and anomalous behavior understanding — complementing each other.

## 9. Related Docs

- [Extension Management](../user-guide/9-extensions.md) — YOLO extension install and command calls
- [Using Dashboards](../user-guide/4-use-dashboard.md) — componentizing detection results
- [Notification Channels](../user-guide/8-notifications.md) — alert delivery setup
- [Configure LLM Backend](../user-guide/2-configure-llm.md) — required by path B (AI Agent)
- [NE101 Camera OCR](./4-camera-ocr.md) — OCR solution for the same camera
- [LocateAnything Grounding](./6-locate-anything-v2.md) — open-vocabulary grounding/counting

---

*Last updated: 2026-12-12*
