---
description: "Complete guide to onboarding devices into NeoMind via MQTT (embedded broker, auto-discovery), CamThink CT-Prov/1 BLE provisioning, HTTP webhook, manual registration, or an external broker. Includes ESP32/Python examples, conversational schema inference, command delivery ladder, and the draft approval flow."
keywords: [NeoMind, device onboarding, MQTT, BLE, CT-Prov, webhook, auto-discovery, ESP32, EK410, NE101, NE301, NE302, NE503]
tags: [NeoMind, User Guide]
sidebar_label: "Onboard a Device"
---

# Onboard a Device

NeoMind provides multiple ways to connect devices: **MQTT auto-discovery** (embedded broker — publish one message and the device is discovered automatically), **CamThink CT-Prov/1 BLE provisioning**, **HTTP webhook**, **manual registration**, and **external MQTT brokers**. **For first-time users, MQTT or CT-Prov/1 BLE provisioning is recommended.**

## Prerequisites

Before you start, confirm each item:

- [ ] NeoMind server is running (browser can open the Web UI)
- [ ] For MQTT onboarding, your device can reach NeoMind's **MQTT port (1883)** over the network
- [ ] You know the server's IP address (or domain name)

> **What does "can reach port 1883" mean?** It depends on your deployment:
>
> | Deployment | Device needs |
> |-----------|-------------|
> | **Local / Desktop app** | Device is on the same machine, use `localhost` |
> | **LAN server** | Device is on the same network, use the LAN IP (e.g. `192.168.1.100`) |
> | **Remote server / Cloud VM** | Device can reach the server's public IP, and firewall / security group allows **port 1883** |
> | **Docker** | Device can reach the host machine's IP on port 1883 (check Docker port mapping) |

:::tip Don't know the server IP?
Run this on the NeoMind machine:

```bash
neomind system info    # the "server_ip" field is what you need
```

Or find it manually:

```bash
# macOS / Linux (LAN IP)
ifconfig | grep 'inet ' | grep -v 127.0.0.1
# Windows
ipconfig
```

- LAN deployment: look for `192.168.x.x` / `10.x.x.x`
- Cloud server: use the public IP (check your cloud console, or run `curl ifconfig.me`)
- Same machine: use `localhost`
:::

## 30-Second Quick Test

Before writing any device code, verify MQTT connectivity with a single command.

```bash
# 1. Install mosquitto clients (if you don't have them)
#    macOS:   brew install mosquitto
#    Linux:   sudo apt install mosquitto-clients
#    Windows: https://mosquitto.org/download/

# 2. Send a test message (replace 192.168.1.100 with your server IP)
mosquitto_pub -h 192.168.1.100 -p 1883 -t "test/my-sensor" -m '{"temperature": 25.5}'
```

After sending, open **Devices → Pending Devices** in the Web UI:

<img src="https://resources.camthink.ai/NeoMind/v150/devices-pending.png" alt="Pending Devices tab — newly discovered draft device" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

If you see a new draft device, MQTT is working.

> Don't see a draft? Check each item:
> 1. Is NeoMind running? → `curl http://localhost:9375/api/health`
> 2. Is the IP correct? → Try `localhost` if you're on the same machine
> 3. Is port 1883 blocked by firewall? → `telnet <IP> 1883`
> 4. Is auto-discovery enabled? → `neomind device drafts config` (or check **Settings → Devices & Channels → Device Policy**)

## Full Onboarding Flow (MQTT)

> **What is MQTT?** Simply put, MQTT is an IoT communication protocol — think of it as "group chat for devices." NeoMind has a built-in **MQTT broker** (message relay server). Devices connect and exchange messages. A **Topic** is the channel name (e.g. `sensors/room1/temp`), and the **Payload** is the message content (usually JSON).

### Step 1: Get Connection Info

```bash
neomind system info
```

Note these key fields:

| Info | Example | What it's for |
|------|---------|---------------|
| **MQTT address** | `192.168.1.100` | Put this IP in your device code |
| **MQTT port** | `1883` | Default port, usually no change needed |
| **TLS** | `false` (default off) | If `true`, device must use `mqtts://` |
| **Auth** | `false` (default off) | If `true`, device needs username/password |

You can also check **Settings → Devices & Channels → Device Connections** in the Web UI:

<img src="https://resources.camthink.ai/NeoMind/v150/settings-device-connections.png" alt="Settings → Devices & Channels → Device Connections: embedded and external MQTT brokers" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### Step 2: Send Data from Your Device

Your device only needs to do three things: **connect → send data → stay connected**.

Choose your platform:

#### Python (Recommended — easiest to start)

> Prerequisite: `pip install paho-mqtt`

```python
import paho.mqtt.client as mqtt
import json, time, random

# ↓↓↓ Only change these two lines ↓↓↓
SERVER_IP = "192.168.1.100"   # Your NeoMind server IP
DEVICE_NAME = "my-python-sensor"
# ↑↑↑ That's it — run it ↑↑↑

client = mqtt.Client(DEVICE_NAME)
client.connect(SERVER_IP, 1883)

while True:
    # Simulated sensor data (replace with your real readings)
    data = {
        "temperature": round(random.uniform(20, 30), 1),
        "humidity": round(random.uniform(40, 70), 1)
    }
    # Publish to topic "sensors/<device-name>/data"
    client.publish(f"sensors/{DEVICE_NAME}/data", json.dumps(data))
    print(f"Sent: {data}")
    time.sleep(10)  # Send every 10 seconds
```

When running, you'll see `Sent: {'temperature': 25.3, 'humidity': 60.5}` repeating — data is flowing.

#### ESP32 + Arduino (C++)

```cpp
#include <WiFi.h>
#include <PubSubClient.h>

// ↓↓↓ Change to your actual values ↓↓↓
const char* ssid       = "YOUR_WIFI_NAME";       // WiFi name
const char* password   = "YOUR_WIFI_PASSWORD";    // WiFi password
const char* mqtt_server = "192.168.1.100";        // NeoMind server IP
// ↑↑↑ Flash after changing ↑↑↑

const int mqtt_port = 1883;
WiFiClient espClient;
PubSubClient client(espClient);

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  Serial.print("Connecting WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500); Serial.print(".");
  }
  Serial.println(" WiFi connected");

  client.setServer(mqtt_server, mqtt_port);
}

void loop() {
  if (!client.connected()) {
    Serial.println("Connecting to MQTT...");
    client.connect("esp32-sensor-01");
    delay(2000);
    return;
  }

  // Read sensor (using a placeholder — replace with your real sensor code)
  float temp = 25.0;  // ← Replace with your sensor reading

  // Send data
  char msg[64];
  snprintf(msg, 64, "{\"temperature\": %.1f}", temp);
  client.publish("sensors/esp32-01/data", msg);
  Serial.print("Sent: ");
  Serial.println(msg);

  delay(5000);  // Send every 5 seconds
}
```

#### Other Platforms

Any language/platform with MQTT support works. The core is just two steps:

```
1. Connect:  mqtt_connect("<SERVER_IP>", 1883)
2. Publish:  mqtt_publish("sensors/my-device/data", '{"value": 23.5}')
```

:::info MQTT Chunked Image Uploads
For camera devices (such as NE301 / NE302 / NE101) that publish large images as chunked JSON payloads over MQTT, the MQTT adapter transparently reassembles chunks into a complete image and extracts companion metrics without writing partial chunks into telemetry or polluting Pending Devices drafts.
:::

### Step 3: Approve the Device (in Web UI)

When a device sends data for the first time, it enters "Pending" status. This is NeoMind's security mechanism — preventing unknown devices from connecting without approval. You can configure auto-onboarding, max samples per draft, and the default offline timeout under **Settings → Devices & Channels → Device Policy**.

<img src="https://resources.camthink.ai/NeoMind/v150/settings-device-policy.png" alt="Settings → Devices & Channels → Device Policy: Auto-Onboarding and default offline timeout" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Approve the draft under **Devices → Pending Devices**:

1. Click **Actions → Process** at the end of the draft row to open the approval dialog. It places the **registration form first** and keeps review details collapsed below:

**① Registration Form** — fields to fill in:

| Field | Required | Description |
|-------|----------|-------------|
| **Device Name** | Yes | A recognizable name, e.g. "Living Room Sensor" |
| **Device Type** | Yes | Search existing types or create a new one (see below) |

> **How to choose a device type?**
>
> The input filters by name, ID, and description as you type and supports keyboard navigation (↑↓ to move, Enter to select, Esc to close). Each suggestion shows a **match score** badge:
>
> - **Use existing type**: Pick from the recommendations — works for standard devices (e.g. `ne101_camera`, `temp_sensor`).
> - **Create new type**: If nothing matches, enter a new type ID and select "create new type". Fill in **Type Name** (required) and **Description** (optional) — NeoMind auto-generates the metric fields from the detected payload.

**② Device Info** — basic metadata about the draft (Device ID, Source MQTT/Webhook, Samples collected such as `3 / 10`).

**③ Detected Metrics (collapsed by default)** — metrics auto-parsed from the sample data (Path, Display Name, Data Type, Unit) to guide type selection. You can refine them later under **Devices → Device Types**.

**④ Original Data (collapsed by default)** — raw JSON samples sent by the device (up to 5) with timestamps and one-click copy.

2. Click **Confirm Register**. The result panel displays the device ID, device type, copyable MQTT topic, and an "Edit Device Type" shortcut.

Each row in the pending list also includes **Register / Reject** quick actions so you can approve without opening the dialog.

You can also inspect, analyze, and approve drafts via CLI:

```bash
# List pending drafts
neomind device drafts list

# Analyze a draft's raw samples to infer metrics and schema
neomind device drafts analyze <DRAFT_ID>

# Suggest matching existing device types for a draft
neomind device drafts suggest-types <DRAFT_ID>

# Approve and name
neomind device drafts approve <DRAFT_ID> --name "Living Room Sensor" --type temp_sensor
```

After approval, the device appears in **Devices → Device List**, with a **card / list view toggle** and **instant search** by name, type, or adapter:

<img src="https://resources.camthink.ai/NeoMind/v150/devices-list.png" alt="Device List tab — search bar and card/list view toggle" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

:::tip Manual approval too tedious?
Adjust the auto-discovery policy in **Settings → Devices & Channels → Device Policy**, or via CLI:

```bash
neomind device drafts config --enabled true --max-samples 10
```
:::

### Step 4: Verify Data

```bash
# List devices
neomind device list

# Check latest data for a specific device (supports --metric filter or --commands)
neomind device get <DEVICE_ID>
```

You can also click any device in **Devices → Device List** to open its detail page, showing live metrics, historical trend charts, AI/virtual derived metrics (`AI` / `Virtual` badges), and the command control panel:

<img src="https://resources.camthink.ai/NeoMind/v150/device-detail.png" alt="Device detail page — live telemetry, history charts, and command panel" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

---

## Other Connection Methods

Open **Devices → Device List** and click **Add Device** in the top right. The left sidebar lists built-in onboarding tabs plus any tabs added by installed extensions:

| Tab | Purpose |
|-----|---------|
| **BLE Provision** | Provision CamThink hardware over **CamThink CT-Prov/1** Bluetooth |
| **Manual Add** | Fill in device details manually (MQTT or Webhook) |
| **Auto Discovery** | View auto-discovery instructions for embedded MQTT & Webhook |
| **Extension tabs** (if installed) | Installed extensions that support device onboarding automatically contribute their own tab here |

### CamThink CT-Prov/1 BLE Provisioning

Best for: Zero-touch provisioning of CamThink hardware (**NE101**, **NE301**, **NE302**, **NE503**, **EK410**) over Bluetooth — configuring Wi-Fi / Wi-Fi HaLow and MQTT broker credentials and registering the device in NeoMind in one flow.

:::warning Firmware Requirement (`v1.3.0+` Hard Cut)
Starting in NeoMind v1.3.0, BLE provisioning requires **CamThink CT-Prov/1** firmware. Older JSON-on-GATT BLE firmwares are no longer supported. In browsers, use a Web Bluetooth-capable desktop browser (Chrome / Edge); the Tauri desktop app uses native BLE directly.
:::

<img src="https://resources.camthink.ai/NeoMind/v150/device-add-ble.png" alt="Add Device dialog — CamThink CT-Prov/1 BLE Provision scan view" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

#### Provisioning Flow

1. **BLE Scan (30-second window)**: Start scanning to see advertising CT-Prov devices in a live 30s list (name, model, MAC suffix, and RSSI signal).
2. **Connect & 4-Step Wizard (`Info → Capabilities → Edit → Apply`)**:
   - **Info / Capabilities**: Connects over BLE and reads device identity plus supported network and transport capabilities (`wifi`, `halow`, `cellular`, `mqtt`, `webhook`).
   - **Edit (Network & MQTT)**:
     - **Network**: Scan nearby **Wi-Fi** or **Wi-Fi HaLow** networks from the device or enter SSID/password manually; configure cellular APN if supported.
     - **MQTT Broker**: Pick **Embedded Broker**, an **External Broker**, or **Custom** (`host`, `port`, `client_id`, `username`, `password`, `tls`, `topic`, `qos`).
   - **Apply (Two-Phase Provisioning, Admin required)**:
     - Resolves MQTT credentials and writes network/broker config over BLE.
     - Once confirmed, registers the device and clears leftover discovery drafts.

---

### Manual Registration (Manual Add)

Best for: You already know the device details and want to skip auto-discovery, or you need to use a custom device type.

#### Steps

1. Open the **Add Device** dialog and select **Manual Add**:

<img src="https://resources.camthink.ai/NeoMind/v150/device-add-mqtt.png" alt="Manual Add dialog — MQTT mode: device type, ID, name, connection settings" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

#### Field Reference

**Device Information**:

| Field | Required | Description |
|-------|----------|-------------|
| **Device Type** | Yes | Select a device type template from the dropdown. Determines what metrics the device reports and what commands it supports |
| **Device ID** | Auto-generated | A 10-character random ID is auto-generated. Click refresh to regenerate, or edit manually |
| **Device Name** | Optional | A human-readable name. Defaults to the Device ID if left blank |

**Connection Settings** — choose how the device communicates:

| Option | Best for |
|--------|----------|
| **MQTT** (default) | Bidirectional — can send and receive. Best for IoT sensors and embedded devices |
| **Webhook** | Receive only (one-way). For devices that can only make HTTP POST requests |

- **MQTT**: Shows embedded broker details (address, port, protocol, auth) and auto-generated topics (`uplink` / `downlink`), with optional external broker binding.
- **Webhook**: Displays the device's dedicated Webhook URL and optional Token (see [Webhook onboarding](#http-webhook-for-http-only-devices)).

> **Why is device type selection required?**
>
> The device type is a "template" that defines:
> - **Metrics**: What data the device reports (e.g. `temperature`, `humidity`), including field names, data types, and units
> - **Commands**: What control commands the device supports (e.g. `power_on`, `set_mode`) and their parameter definitions
>
> When NeoMind receives data from a device, it uses the type template to **parse and store** the data. Without a type, the system wouldn't know that `{ "t": 25.3 }` means temperature — and couldn't display it correctly on dashboards.

2. **Click Add** to create the device. Its status will be **Disconnected** until it starts sending data, then it automatically becomes Online.

#### Via CLI (Including Conversational / Sample-Based Type Creation)

```bash
# List available device types
neomind device types list

# Option A: Auto-infer metrics, data types, and units from a real uplink JSON sample
neomind device types create --id custom_env --name "Env Probe" \
  --sample '{"temp_c":24.5,"humidity_pct":60}'

# Option B: Create a type with concise --metric / --command shorthands
neomind device types create --id smart_pump --name "Smart Pump" \
  --metric temp_c:float:°C --metric running:bool \
  --command stop --command set_speed:speed=float

# Incrementally update an existing device type without wiping existing fields
neomind device types update smart_pump --add-metric current_a:float:A --add-command calibrate

# Option C: One-step infer custom type + create a virtual/webhook device
neomind device create --name "WeatherSim" --id weather-01 --adapter-type webhook \
  --sample '{"temperature":30,"humidity":60}'

# Option D: Create an MQTT device using an existing type
neomind device create --name "My Sensor" --device-type temp_sensor --adapter-type mqtt
```

---

### HTTP Webhook (For HTTP-Only Devices)

:::note Difference from MQTT
Webhook is one-way — devices can only send data to NeoMind, **not receive commands**. If your device supports MQTT, use MQTT instead.
:::

:::warning Unregistered Webhook Behavior (`v1.4.0+`)
Posting to a webhook URL for an **unregistered** device ID (when Auto-Onboard is enabled) **only creates a rate-limited discovery draft** for admin approval — it does **not** write telemetry to time-series storage, emit metric or online events, or register the device until approved.
:::

#### Steps

1. **Create a Webhook device**: In the Manual Add dialog, select **Webhook** in Connection Settings:

<img src="https://resources.camthink.ai/NeoMind/v150/device-add-webhook.png" alt="Manual Add dialog — Webhook mode: Webhook URL and Token" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

   When creating a Webhook device via the Web UI, `POST /api/devices`, or CLI, the response automatically includes its dedicated **`webhook_url`** (format: `http://<SERVER_IP>:9375/api/devices/<DEVICE_ID>/webhook`).

2. **(Optional) Generate a Webhook Token**: Click the key icon next to Token to create a `whk_` token that devices must send for authentication.

3. **Click Add to create the device**, then have your device send HTTP POST requests to the URL:

```bash
curl -X POST http://192.168.1.100:9375/api/devices/<DEVICE_ID>/webhook \
  -H 'Content-Type: application/json' \
  -d '{"data": {"temperature": 23.5, "humidity": 65}}'
```

#### Payload Format

The webhook parser is tolerant: if a JSON body already includes `data`, it uses that envelope; if you POST flat JSON (e.g. `{"temperature": 23.5}`), the server wraps it under `data` automatically. Raw binary images (`image/jpeg`, `image/png`, etc.) and `multipart/form-data` are also supported.

```json
{
  "data": {
    "temperature": 23.5,
    "humidity": 65
  },
  "timestamp": 1718534400,
  "quality": 1.0
}
```

#### Authentication (Optional)

If you set a Token when creating the device, include it in requests:

```bash
# Method 1: Authorization header (recommended)
curl -X POST http://<SERVER>:9375/api/devices/<DEVICE_ID>/webhook \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer whk_yourToken' \
  -d '{"data": {"temperature": 23.5}}'

# Method 2: URL query parameter
curl -X POST 'http://<SERVER>:9375/api/devices/<DEVICE_ID>/webhook?token=whk_yourToken' \
  -H 'Content-Type: application/json' \
  -d '{"data": {"temperature": 23.5}}'
```

#### CLI Shortcut

```bash
# 1. Create the device (response automatically includes webhook_url)
neomind device create --name "Weather Station" --device-type weather-station --adapter-type webhook

# 2. Get the webhook URL anytime
neomind device webhook-url <DEVICE_ID>
# Output: POST http://<SERVER_IP>:9375/api/devices/<DEVICE_ID>/webhook
```

---

### External MQTT Broker (Existing EMQX / Mosquitto)

If you already run an external MQTT broker (e.g. an EMQX cluster in your factory), NeoMind can subscribe to it — no need to point devices at the built-in broker.

#### Web UI

1. **Open Broker Management**: Go to **Settings → Devices & Channels → Device Connections**. This page lists the embedded broker and all external MQTT broker connections.

2. **Add an External Broker**: Click **Add Connection** to open the configuration dialog:

<img src="https://resources.camthink.ai/NeoMind/v150/settings-broker-add.png" alt="Add external broker dialog — name, address, port, authentication, topics" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

   | Field | Required | Description |
   |-------|----------|-------------|
   | **Instance Name** | Yes | A name for this broker connection, e.g. "Plant EMQX" |
   | **Broker Address** | Yes | The external broker's IP or hostname, e.g. `emqx.local` |
   | **Port** | Yes | Default `1883`. TLS typically uses `8883` |
   | **Username** | Optional | Username if the broker requires authentication |
   | **Password** | Optional | The corresponding password |
   | **Client ID** | Optional | NeoMind's client identifier — auto-generated if left blank |

3. **Test after saving**: The broker connects automatically once saved. Check the connection status on the card, or click **Test Connection** to verify manually.

#### CLI

```bash
# 1. Create an external broker connection
neomind connector create --name "Plant EMQX" --host emqx.local --port 1883

# 2. Check connection status
neomind connector list

# 3. Test the connection (real MQTT handshake)
neomind connector test <ID>

# 4. View connection details and subscribed topics
neomind connector get <ID>
neomind connector subscriptions
```

Once connected, NeoMind subscribes to **all topics (`#`)** on the external broker by default — data published to any topic is automatically received and triggers device discovery, with unknown devices entering the Pending approval flow.

:::info MQTT Lifecycle Topic Filtering (`v1.4.8+`)
To prevent LWT or keepalive messages from creating phantom drafts, auto-discovery skips pure **lifecycle/LWT leaf topics** — specifically topics whose leaf segment is `offline`, `online`, `lwt`, `will`, `availability`, `available`, `heartbeat`, or `birth` (or containing `lwt` / `availability` segments). Meanwhile, `<id>/status` topics (such as `shellies/shelly1-abc/status`) **remain discoverable since v1.4.8** because many devices publish real JSON state on them.
:::

## Send Commands & Write AI/Virtual Metrics

### Commands & Typed Parameter Forms

MQTT-connected devices support bidirectional communication — you can control them remotely:

- **Web UI**: On the Device Detail page, NeoMind generates a **typed parameter form** from the command schema (bounds, dropdowns, booleans, required checks), avoiding raw JSON.
- **CLI**: Supports repeatable `--param key=value` flags (merged over `--params '<json>'`):

```bash
# Using --param key=value shorthands (recommended)
neomind device control ac-01 power_on --param mode=cool --param temp=24

# Or full JSON
neomind device control ac-01 power_on --params '{"mode": "cool", "temp": 24}'
```

Commands are delivered via MQTT to the device's downlink topic (default `device/{type}/{id}/downlink`) — the device subscribes to that topic to receive them.

### Command Delivery Ladder

When a command is sent, the UI and API report an honest 4-tier **Command Delivery Ladder** so "accepted by transport" is never confused with "acknowledged by device":

| Ladder Tier | API Value | Meaning |
|-------------|-----------|---------|
| **Adapter Received** | `adapter_accepted` | NeoMind handed the command off to the MQTT/transport adapter |
| **Extension Received** | `extension_accepted` | An extension accepted the command (for extension-managed devices) |
| **Device ACK** | `device_acknowledged` | Explicit acknowledgment received from the device |
| **Physical Effect** | `physical_effect_verified` | Physical state change verified via device feedback |

### Writing AI / Virtual Device Metrics

Beyond hardware-reported telemetry, metrics written back by AI Agents or scripts appear on the Device Detail page with `AI` or `Virtual` badges and work directly in dashboards and rules:

```bash
# Write a single derived AI metric (supports negative numbers and units)
neomind device write-metric cam-01 --metric person_count --value 3 --source ai --unit people

# Batch write JSON telemetry and immediately mark a virtual/simulated device online
neomind device write-metric weather-01 --data '{"temperature":30,"humidity":60}'
```

## Device Status Reference

Devices in NeoMind go through different lifecycle stages, each with its own status.

### Device Lifecycle

```
New device sends data → [Waiting Processing] → Approved → [Online / Connected·Standby / Offline] → Ready for commands
                                              ↓
                                         Rejected → Device discarded
```

### Draft Status (Before Approval)

When a device sends data for the first time, before it's been approved:

| Status | Meaning | Color |
|--------|---------|-------|
| **Waiting Processing** | Device auto-discovered, awaiting admin approval | Blue |

> Draft devices don't appear in the Device List — they're only visible in the **Pending Devices** tab. Only after approval are they formally registered.

### Device Status (After Approval)

Once approved, the device is registered. NeoMind derives the status from two independent signals — **whether fresh data has arrived** (within the offline timeout window, 300s by default or configurable per device from 30–86400s) and **whether the transport is connected** — combined into four states:

| Status | Meaning | Trigger | Color |
|--------|---------|---------|-------|
| **Online** | Device connected and actively sending data | Data received within the offline timeout window | Green |
| **Connected·Standby** | MQTT connection alive, but no fresh data | Has reported data before and transport is connected, but no new data within the timeout window | Blue |
| **Offline** | Device was connected, but the connection has dropped and it timed out | Has reported data before, no new data within the timeout window, and transport is disconnected | Yellow |
| **Disconnected** | Device has never sent data | Manually registered or created via CLI, but the device has never come online | Gray |

> **Note**: For devices onboarded through an external MQTT broker without `$SYS` client-presence telemetry, NeoMind may fall back to three states (Online / Offline / Disconnected).

### Command Execution Status

When you send a command via `neomind device control`, each command entry in history tracks its execution status:

| Status | Meaning |
|--------|---------|
| **Pending** | Command queued, waiting for device |
| **Executing** | Command being sent to the device |
| **Success** | Device confirmed execution |
| **Failed** | Execution failed (device rejected or bad params) |
| **Timeout** | Device didn't respond in time |

## Supported Device Types

NeoMind ships with **5 built-in** device types for CamThink hardware. Open **Devices → Device Types** to view, import from GitHub, or manage custom types:

<img src="https://resources.camthink.ai/NeoMind/v150/device-types.png" alt="Device Types management page — 5 built-in CamThink types and custom types" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| Type ID | Name | Features |
|---------|------|----------|
| `ne101_camera` | **CamThink NE101 Sensing Camera** | Low-power battery operation, button-triggered capture, image + environmental sensing |
| `ne301_camera` | **CamThink NE301 Edge AI Camera** | Built-in YOLOv8 Nano object detection (80 classes), Wi-Fi + battery, chunked MQTT image uploads |
| `ne302_camera` | **CamThink NE302 Edge AI Camera** | Built-in object detection, Wi-Fi HaLow connectivity & external power, NE301-compatible protocol |
| `ne503_camera` | **CamThink NE503 Camera** | CamThink CT-Prov SoftAP/BLE provisioning (SoftAP gateway `10.0.0.1`), NE301-aligned metrics & commands |
| `ek410_Eink` | **CamThink EK410 E-Ink Display** | 7.09" 6-color Spectra e-ink (1600×1200), native 960 KB dashboard snapshot display (`ek410-frame`) |

Full definitions at [NeoMind-DeviceTypes](https://github.com/camthink-ai/NeoMind-DeviceTypes).

## Concept Reference

> Full term definitions live in the [Glossary](../concepts/1-glossary.md).

| Term | Plain English |
|------|--------------|
| **MQTT** | IoT communication protocol — like "group chat for devices" |
| **Broker** | Message relay server. NeoMind has one built in — no need to install |
| **Topic** | Message channel name, e.g. `sensors/temp`. You choose it when publishing |
| **Payload** | Message content, usually JSON (e.g. `{"temp": 25}`) |
| **Draft** | Status when a device first sends data — needs approval to be officially onboarded |
| **Adapter** | Connection method: MQTT (bidirectional) or Webhook (receive only) |
| **CT-Prov/1** | Unified BLE / SoftAP provisioning protocol for CamThink devices |
| **Telemetry** | Sensor data reported by devices (temperature, humidity, etc.) |
| **Command** | Control instruction sent from NeoMind to a device (turn on, adjust, etc.) |

## Common Issues

| Symptom | Likely Cause | Solution |
|---------|-------------|----------|
| Device sent data but nothing in Pending | MQTT not connected or filtered | 1. Verify IP and port (1883)  2. `neomind system info` check MQTT status  3. Confirm Auto-Onboarding is enabled in Device Policy and topic leaf isn't a lifecycle segment (`online`/`offline`/`lwt`, etc.) |
| BLE scan finds no devices | Non-CT-Prov/1 firmware or unsupported browser | Ensure the device runs CT-Prov/1 firmware, use Chrome/Edge or the desktop app, and keep the device in BLE advertising mode |
| `Connection refused` | Server not running or port blocked | Check if NeoMind is running, firewall allows 1883 |
| `Auth failed` | Authentication enabled | Get credentials from `neomind system info`, add to device code |
| `TLS handshake failed` | TLS enabled | Device must use `mqtts://` and trust the CA cert |
| Data exists but no charts | Device type mismatch | Select the correct device type during approval, or infer one with `device types create --sample` |
| Device shows Offline after approval | Device disconnected | Check if device is still running, network is OK, or raise per-device offline timeout |

More in [Troubleshooting](./10-troubleshooting.md).

## Next Steps

- [Use Dashboards](./4-use-dashboard.md) — Visualize device data and EK410 e-ink snapshots
- [AI Chat](./5-ai-chat.md) — Query, onboard, and control devices in natural language
- [Automation Rules](./7-automation-rules.md) — Set threshold alerts and online/offline triggers

---

*Last updated: 2026-12-12*
