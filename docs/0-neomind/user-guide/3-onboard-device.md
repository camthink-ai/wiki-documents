---
description: "将设备接入 NeoMind 的完整指南：通过 MQTT（内置 Broker，自动发现）、CamThink CT-Prov/1 蓝牙配网（BLE）、HTTP Webhook、手动注册或外部 Broker 接入，含 ESP32/Python 示例、对话式设备类型推断、指令送达阶梯与草稿审批流程。"
keywords: [NeoMind, 设备接入, onboarding, MQTT, BLE, CT-Prov, Webhook, 自动发现, ESP32, EK410, NE101, NE301, NE302, NE503]
tags: [NeoMind, 用户指南]
sidebar_label: "Onboard a Device"
---

# 接入设备

NeoMind 提供多种设备接入方式：**MQTT 自动发现**（内置 Broker，发一条消息即自动发现）、**CamThink CT-Prov/1 蓝牙配网（BLE）**、**HTTP Webhook**、**手动注册**以及**外部 MQTT Broker**。**首次使用推荐 MQTT 或 CT-Prov/1 BLE 配网**。

## 前置准备

开始前，请逐项确认：

- [ ] NeoMind 服务已启动（浏览器能打开 Web UI）
- [ ] 使用 MQTT 接入时，你的设备能通过网络访问 NeoMind 的 **MQTT 端口（1883）**
- [ ] 你知道 NeoMind 服务器的 IP 地址（或域名）

> **"能访问 1883 端口"是什么意思？** 取决于部署方式：
>
> | 部署方式 | 设备需要 |
> |---------|---------|
> | **本机 / 桌面应用** | 设备和 NeoMind 在同一台机器，用 `localhost` |
> | **局域网服务器** | 设备和服务器在同一网络，用内网 IP（如 `192.168.1.100`） |
> | **远程服务器 / 云主机** | 设备能访问服务器的公网 IP，且防火墙 / 安全组已放行 **1883** 端口 |
> | **Docker** | 设备能访问宿主机 IP 的 1883 端口（注意 Docker 端口映射） |

:::tip 不知道服务器 IP？
在 NeoMind 所在机器的终端运行：

```bash
neomind system info    # 输出中的 server_ip 就是
```

或手动查找：

```bash
# macOS / Linux（局域网 IP）
ifconfig | grep 'inet ' | grep -v 127.0.0.1
# Windows
ipconfig
```

- 局域网部署：找 `192.168.x.x` / `10.x.x.x` 地址
- 云服务器：使用公网 IP（在云控制台查看，或 `curl ifconfig.me`）
- 同一台机器：用 `localhost`
:::

## 30 秒快速验证

在写任何设备代码之前，先用一条命令验证 MQTT 连通性。

```bash
# 1. 安装 mosquitto 客户端（如果还没有）
#    macOS:   brew install mosquitto
#    Linux:   sudo apt install mosquitto-clients
#    Windows: https://mosquitto.org/download/

# 2. 发送一条测试数据（把 192.168.1.100 换成你的服务器 IP）
mosquitto_pub -h 192.168.1.100 -p 1883 -t "test/my-sensor" -m '{"temperature": 25.5}'
```

发送后，在 Web UI 中打开 **Devices → Pending Devices**：

<img src="https://resources.camthink.ai/NeoMind/v150/devices-pending.png" alt="Pending Devices 标签页 — 新发现的草稿设备" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

如果看到了新草稿设备，说明 MQTT 已经通了。

> 看不到草稿？逐项检查：
> 1. NeoMind 服务是否在运行？→ `curl http://localhost:9375/api/health`
> 2. IP 地址是否正确？→ 在 NeoMind 所在机器上用 `localhost` 试试
> 3. 端口 1883 是否被防火墙拦截？→ `telnet <IP> 1883`
> 4. 自动发现是否开启？→ `neomind device drafts config`（或前往 **Settings → Devices & Channels → Device Policy**）

## 完整接入流程（MQTT）

> **什么是 MQTT？** 简单理解，MQTT 是一种物联网通信协议，类似"设备群聊"。NeoMind 内置了一个 **MQTT Broker**（消息中转服务器），设备连上后就能收发消息。**Topic** 是消息的频道名（如 `sensors/room1/temp`），**Payload** 是消息内容（通常是 JSON 格式）。

### 第 1 步：获取连接信息

```bash
neomind system info
```

记下这几个关键信息：

| 信息 | 示例值 | 用途 |
|------|--------|------|
| **MQTT 地址** | `192.168.1.100` | 设备代码里填这个 IP |
| **MQTT 端口** | `1883` | 默认端口，一般不用改 |
| **TLS** | `false`（默认关闭） | 如果是 `true`，设备需用 `mqtts://` |
| **认证** | `false`（默认关闭） | 如果是 `true`，需要用户名密码 |

也可以在 Web UI 的 **Settings → Devices & Channels → Device Connections** 中查看：

<img src="https://resources.camthink.ai/NeoMind/v150/settings-device-connections.png" alt="Settings → Devices & Channels → Device Connections：内置与外部 MQTT Broker 管理" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### 第 2 步：让设备发送数据

设备只需要做三件事：**连上 → 发数据 → 保持连接**。

选择你的平台：

#### Python（推荐，最容易上手）

> 前置：`pip install paho-mqtt`

```python
import paho.mqtt.client as mqtt
import json, time, random

# ↓↓↓ 只需改这两行 ↓↓↓
SERVER_IP = "192.168.1.100"   # 改成你的服务器 IP
DEVICE_NAME = "my-python-sensor"
# ↑↑↑ 改完即可运行 ↑↑↑

client = mqtt.Client(DEVICE_NAME)
client.connect(SERVER_IP, 1883)

while True:
    # 模拟传感器数据（替换成你的真实读数）
    data = {
        "temperature": round(random.uniform(20, 30), 1),
        "humidity": round(random.uniform(40, 70), 1)
    }
    # 发送数据到 topic "sensors/<设备名>/data"
    client.publish(f"sensors/{DEVICE_NAME}/data", json.dumps(data))
    print(f"已发送: {data}")
    time.sleep(10)  # 每 10 秒发一次
```

运行后会持续输出 `已发送: {'temperature': 25.3, 'humidity': 60.5}`，说明数据正在发送。

#### ESP32 + Arduino（C++）

```cpp
#include <WiFi.h>
#include <PubSubClient.h>

// ↓↓↓ 改成你的实际值 ↓↓↓
const char* ssid       = "YOUR_WIFI_NAME";       // WiFi 名称
const char* password   = "YOUR_WIFI_PASSWORD";    // WiFi 密码
const char* mqtt_server = "192.168.1.100";        // NeoMind 服务器 IP
// ↑↑↑ 改完即可烧录 ↑↑↑

const int mqtt_port = 1883;
WiFiClient espClient;
PubSubClient client(espClient);

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  Serial.print("连接 WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500); Serial.print(".");
  }
  Serial.println(" WiFi 已连接");

  client.setServer(mqtt_server, mqtt_port);
}

void loop() {
  if (!client.connected()) {
    Serial.println("连接 MQTT...");
    client.connect("esp32-sensor-01");
    delay(2000);
    return;
  }

  // 读取传感器（这里用模拟值代替，换成你的真实传感器代码）
  float temp = 25.0;  // ← 改成你的传感器读数

  // 发送数据
  char msg[64];
  snprintf(msg, 64, "{\"temperature\": %.1f}", temp);
  client.publish("sensors/esp32-01/data", msg);
  Serial.print("已发送: ");
  Serial.println(msg);

  delay(5000);  // 每 5 秒发一次
}
```

#### 其他平台

任何支持 MQTT 的语言/平台都可以。核心就两步：

```
1. 连接:  mqtt_connect("<服务器IP>", 1883)
2. 发送:  mqtt_publish("sensors/my-device/data", '{"value": 23.5}')
```

:::info MQTT 分片图像上报
对于相机类设备（如 NE301 / NE302 / NE101），如果设备通过 MQTT 分片 JSON 上报大图，MQTT 适配器会自动在后台重组分片为完整图像并解析附加指标，不会把中间分片写入遥测或污染待审批草稿列表。
:::

### 第 3 步：审批设备（在 Web UI 中操作）

设备第一次发送数据后，会进入「待审批」。这是 NeoMind 的安全机制——防止未知设备随意接入。你可以在 **Settings → Devices & Channels → Device Policy** 中调整自动发现开关、每台草稿设备最多采集的样本数以及默认离线超时时间。

<img src="https://resources.camthink.ai/NeoMind/v150/settings-device-policy.png" alt="Settings → Devices & Channels → Device Policy：自动接入与默认离线超时" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

在 **Devices → Pending Devices** 中审批：

1. 找到新设备后，点击行尾的 **Actions → Process**，打开审批对话框。对话框将**注册表单置顶**，参考信息默认折叠在下方：

**① 注册表单** — 必填与选填项：

| 字段 | 必填 | 说明 |
|------|------|------|
| **Device Name**（设备名称） | 是 | 给设备起个易识别的名字，如"客厅温湿度传感器" |
| **Device Type**（设备类型） | 是 | 搜索已有类型或创建新类型（见下方说明） |

> **如何选择设备类型？**
>
> 输入框支持按名称 / ID / 描述实时过滤，并可使用键盘操作（↑↓ 选择、Enter 确认、Esc 关闭），每项推荐都会显示**匹配度评分**：
>
> - **使用已有类型**：从推荐列表中选择，适用于标准设备（如 `ne101_camera`、`temp_sensor`）。
> - **创建新类型**：若无匹配项，直接输入新类型 ID 并选择"创建新类型"，补充 **Type Name**（必填）和 **Description**（选填），NeoMind 会根据检测到的指标自动生成字段定义。

**② 设备信息** — 显示草稿的基本信息（Device ID、数据来源 MQTT/Webhook、已采集样本数如 `3 / 10`）。

**③ 检测到的指标（Metrics，默认折叠）** — 展示系统从样本中自动解析的指标（Path、Display Name、Data Type、Unit）作为选型参考。注册后如需调整，可在 **Devices → Device Types** 中编辑该类型。

**④ 原始数据（Original Data，默认折叠）** — 展示设备实际发送的 JSON 样本（最多 5 条），支持按时间切换与一键复制。

2. 填写完毕后点击 **Confirm Register**，结果面板将展示设备 ID、设备类型、可复制的 MQTT Topic 与类型编辑入口。

待注册列表的每一行也提供 **Register / Reject** 快捷按钮，无需先打开对话框即可快速处理。

也可以用 CLI 审批与分析草稿：

```bash
# 查看待审批列表
neomind device drafts list

# 对草稿样本重新分析结构与指标
neomind device drafts analyze <DRAFT_ID>

# 获取匹配的已有设备类型推荐
neomind device drafts suggest-types <DRAFT_ID>

# 审批并命名
neomind device drafts approve <DRAFT_ID> --name "客厅温湿度传感器" --type temp_sensor
```

审批后，设备会出现在 **Devices → Device List** 中，支持右上角**卡片 / 列表视图切换**以及按名称、类型或适配器即时搜索：

<img src="https://resources.camthink.ai/NeoMind/v150/devices-list.png" alt="Device List 标签页 — 搜索栏与卡片/列表视图切换" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

:::tip 觉得手动审批太麻烦？
在 **Settings → Devices & Channels → Device Policy** 中开启或配置自动发现策略，或在终端运行：

```bash
neomind device drafts config --enabled true --max-samples 10
```
:::

### 第 4 步：验证数据

```bash
# 查看设备列表
neomind device list

# 查看具体设备的最新数据（支持 --metric 筛选或 --commands 只看指令）
neomind device get <DEVICE_ID>
```

也可以在 **Devices → Device List** 中点击任意设备进入详情页，查看实时指标、历史趋势曲线、AI/虚拟派生指标（带 `AI` / `Virtual` 标识）以及指令控制面板：

<img src="https://resources.camthink.ai/NeoMind/v150/device-detail.png" alt="设备详情页 — 实时遥测、历史曲线与指令控制面板" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

---

## 其他接入方式

打开 **Devices → Device List**，点击右上角 **Add Device**。左侧栏包含内置接入方式以及由已安装扩展提供的接入页签：

| 标签 | 用途 |
|------|------|
| **BLE Provision** | 通过 **CamThink CT-Prov/1** 蓝牙协议为 CamThink 硬件配网 |
| **Manual Add** | 手动填写设备信息并选择 MQTT / Webhook |
| **Auto Discovery** | 查看自动发现的内置 Broker 与 Webhook 接入说明 |
| **扩展接入页签**（如有） | 支持设备接入的已安装扩展会自动在此处提供专属接入页签 |

### CamThink CT-Prov/1 蓝牙配网（BLE Provision）

适合场景：为全新的 CamThink 硬件（**NE101**、**NE301**、**NE302**、**NE503**、**EK410**）零接触配置 Wi-Fi / Wi-Fi HaLow 与 MQTT 参数，并自动注册到 NeoMind。

:::warning 固件版本要求（`v1.3.0+` 硬切换）
自 NeoMind v1.3.0 起，BLE 配网仅支持 **CamThink CT-Prov/1** 协议固件；旧版 JSON-on-GATT 蓝牙固件已不再支持。浏览器端需使用支持 Web Bluetooth 的桌面浏览器（如 Chrome / Edge），桌面端 Tauri 应用则直接调用系统原生 BLE。
:::

<img src="https://resources.camthink.ai/NeoMind/v150/device-add-ble.png" alt="Add Device 对话框 — CamThink CT-Prov/1 BLE Provision 蓝牙扫描界面" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

#### 配网流程

1. **蓝牙扫描（30 秒窗口）**：点击开始扫描，界面在 30 秒内实时列出广播中的 CT-Prov 设备（显示名称、型号、MAC 后缀与 RSSI 信号强度）。
2. **连接设备并进入 4 步向导（Info → Capabilities → Edit → Apply）**：
   - **Info / Capabilities**：连接蓝牙并读取设备基本信息与支持的通道（如 `wifi`、`halow`、`cellular`、`mqtt`、`webhook`）。
   - **Edit（配置网络与 MQTT）**：
     - **网络**：支持扫描并选择 **Wi-Fi** / **Wi-Fi HaLow** 热点（或手动填 SSID/密码），支持蜂窝的设备可配 APN。
     - **MQTT Broker**：可选**内置 Broker**、已配置的**外部 Broker**，或选 **Custom** 手动填写参数：
       - 支持配置 `host`、`port`、`client_id`、`username`、`password`、`tls`、`topic`、`qos`
   - **Apply（两阶段写入，需 Admin 权限）**：先解析 MQTT 凭据并通过蓝牙写入设备；写入成功后正式注册设备并清理同名草稿。

---

### 手动注册（Manual Add）

适合场景：已有明确的设备信息，想跳过自动发现直接注册；或者需要使用自定义设备类型。

#### 操作步骤

1. 打开 **Add Device** 对话框并切换到 **Manual Add**：

<img src="https://resources.camthink.ai/NeoMind/v150/device-add-mqtt.png" alt="Manual Add 对话框 — MQTT 模式：设备类型、ID、名称、连接设置" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

#### 字段说明

**设备信息区域**：

| 字段 | 必填 | 说明 |
|------|------|------|
| **Device Type**（设备类型） | 是 | 选择设备的模板类型（下拉列表）。决定设备上报哪些指标、支持哪些指令。详见下方解释 |
| **Device ID**（设备 ID） | 自动生成 | 系统自动生成 10 位随机 ID，可点刷新按钮重新生成，也可手动修改 |
| **Device Name**（设备名称） | 选填 | 给设备起个好认的名字。不填则默认用 Device ID |

**连接设置区域**——选择设备的通信方式：

| 选项 | 适用场景 |
|------|---------|
| **MQTT**（默认） | 支持双向通信，可收可发。IoT 传感器、嵌入式设备首选 |
| **Webhook** | 仅接收数据（单向）。只能发 HTTP POST 的设备用这个 |

- **MQTT**：显示内置 Broker 信息（地址、端口、协议、认证）及自动生成的遥测/指令 Topic，也可绑定外部 Broker。
- **Webhook**：显示设备专属的 Webhook URL 和可选 Token（详见[下文](#http-webhook适合只能发-http-的设备)）。

> **为什么必须选择设备类型？**
>
> 设备类型是设备的"模板"，它定义了：
> - **指标（Metrics）**：设备会上报哪些数据（如 `temperature`、`humidity`），包括字段名、数据类型、单位
> - **指令（Commands）**：设备支持哪些控制命令（如 `power_on`、`set_mode`）及参数定义
>
> NeoMind 收到设备数据后，需要根据类型模板来**解析和存储**数据。没有类型，系统就不知道 `{ "t": 25.3 }` 里的 `t` 代表什么，也就无法在仪表板上正确展示。

2. **填写完毕后点击 Add**，设备创建完成。此时设备状态为 **Disconnected**（未连接），等设备开始发数据后会自动变为 Online。

#### CLI 方式（含对话式 / 样本自动建型）

```bash
# 查看可用设备类型
neomind device types list

# 方式 A：直接从一条真实上行 JSON 样本自动推断指标、类型与单位并建型
neomind device types create --id custom_env --name "Env Probe" \
  --sample '{"temp_c":24.5,"humidity_pct":60}'

# 方式 B：使用简洁的 --metric / --command 参数建型
neomind device types create --id smart_pump --name "Smart Pump" \
  --metric temp_c:float:°C --metric running:bool \
  --command stop --command set_speed:speed=float

# 增量更新已有设备类型（不覆盖原有指标/指令）
neomind device types update smart_pump --add-metric current_a:float:A --add-command calibrate

# 方式 C：一步完成建型 + 注册虚拟/Webhook 设备
neomind device create --name "WeatherSim" --id weather-01 --adapter-type webhook \
  --sample '{"temperature":30,"humidity":60}'

# 方式 D：使用已有类型创建 MQTT 设备
neomind device create --name "我的传感器" --device-type temp_sensor --adapter-type mqtt
```

---

### HTTP Webhook（适合只能发 HTTP 的设备）

:::note 与 MQTT 的区别
Webhook 是单向的——设备只能向 NeoMind 发数据，**不能接收指令**。如果你的设备支持 MQTT，优先用 MQTT。
:::

:::warning 未注册设备的 Webhook 行为（`v1.4.0+`）
向未注册设备 ID 发送 Webhook POST 时（若开启了 Auto-Onboard），NeoMind **仅会生成受限流保护的自动发现草稿**供管理员审批——**不会**直接写入遥测时序库、不会触发指标或上线事件，也不会绕过审批自动注册设备。
:::

#### 操作步骤

1. **创建 Webhook 设备**：在 Manual Add 对话框的连接设置中选择 **Webhook**：

<img src="https://resources.camthink.ai/NeoMind/v150/device-add-webhook.png" alt="Manual Add 对话框 — Webhook 模式：Webhook URL 和 Token" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

   通过 Web UI、`POST /api/devices` 或 CLI 创建 Webhook 设备时，返回结果中会**自动附带该设备专属的 `webhook_url`**（格式：`http://<服务器IP>:9375/api/devices/<设备ID>/webhook`）。

2. **（可选）生成 Webhook Token**：点击 Token 旁边的钥匙图标自动生成 `whk_` 开头的令牌。如果设置了 Token，设备发数据时必须携带它用于身份验证。

3. **点击 Add 创建设备**，然后让设备向该 URL 发送 HTTP POST 请求：

```bash
curl -X POST http://192.168.1.100:9375/api/devices/<DEVICE_ID>/webhook \
  -H 'Content-Type: application/json' \
  -d '{"data": {"temperature": 23.5, "humidity": 65}}'
```

#### 数据格式

Webhook 支持容错解析：若 JSON 顶层已包含 `data` 字段则直接按标准信封解析；若直接上传扁平 JSON（如 `{"temperature": 23.5}`），服务端也会自动将其包装为 `data` 并完成解析。也支持直接 `POST` 图像二进制（`image/jpeg`、`image/png` 等）或 `multipart/form-data`。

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

#### 身份验证（可选）

如果创建设备时设置了 Token，请求时需要携带：

```bash
# 方式 1：Authorization 头（推荐）
curl -X POST http://<SERVER>:9375/api/devices/<DEVICE_ID>/webhook \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer whk_你的Token' \
  -d '{"data": {"temperature": 23.5}}'

# 方式 2：URL 查询参数
curl -X POST 'http://<SERVER>:9375/api/devices/<DEVICE_ID>/webhook?token=whk_你的Token' \
  -H 'Content-Type: application/json' \
  -d '{"data": {"temperature": 23.5}}'
```

#### CLI 快捷方式

```bash
# 1. 创建设备（返回结果自动包含 webhook_url）
neomind device create --name "气象站" --device-type weather-station --adapter-type webhook

# 2. 随时查看 webhook URL
neomind device webhook-url <DEVICE_ID>
# 输出：POST http://<SERVER_IP>:9375/api/devices/<DEVICE_ID>/webhook
```

---

### 外部 MQTT Broker（已有 EMQX / Mosquitto）

如果你已有外部 MQTT Broker（如厂房里的 EMQX 集群），可以让 NeoMind 订阅它，无需让设备改连 NeoMind 内置 Broker。

#### Web UI 操作

1. **进入 Broker 管理**：在 **Settings → Devices & Channels → Device Connections** 管理内置与外部 Broker。

2. **添加外部 Broker**：点击 **Add Connection** 按钮，弹出配置对话框：

<img src="https://resources.camthink.ai/NeoMind/v150/settings-broker-add.png" alt="添加外部 Broker 对话框 — 名称、地址、端口、认证与订阅 Topic" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

   | 字段 | 必填 | 说明 |
   |------|------|------|
   | **Instance Name**（实例名称） | 是 | 给这个 Broker 连接起个名字，如"厂房EMQX" |
   | **Broker Address**（Broker 地址） | 是 | 外部 Broker 的 IP 或域名，如 `emqx.local` |
   | **Port**（端口） | 是 | 默认 `1883`，TLS 加密通常用 `8883` |
   | **Username**（用户名） | 选填 | 如果 Broker 启用了认证，填写用户名 |
   | **Password**（密码） | 选填 | 对应的密码 |
   | **Client ID**（客户端 ID） | 选填 | NeoMind 连接 Broker 的标识，留空自动生成 |

3. **保存后测试**：添加后会自动尝试连接。在连接卡片上可以看到连接状态，也可以点 **Test Connection** 按钮手动测试。

#### CLI 操作

```bash
# 1. 创建外部 Broker 连接
neomind connector create --name "厂房EMQX" --host emqx.local --port 1883

# 2. 查看连接状态
neomind connector list

# 3. 测试连接（真实 MQTT 握手）
neomind connector test <ID>

# 4. 查看连接详情与订阅的 topic
neomind connector get <ID>
neomind connector subscriptions
```

连接成功后，NeoMind 默认订阅外部 Broker 上的**所有 topic（`#`）**——任意 topic 的数据都会被自动接收并触发设备发现，未知设备进入 Pending 审批流程。

:::info MQTT 生命周期与状态主题过滤规则（`v1.4.8+`）
为了避免把设备遗嘱或心跳当成业务设备误建草稿，系统会自动过滤掉纯粹的**生命周期/遗嘱末级主题**——即末级段为 `offline`、`online`、`lwt`、`will`、`availability`、`available`、`heartbeat`、`birth`（或路径中含 `lwt` / `availability` 分段）的 Topic；而像 `<id>/status`（例如 `shellies/shelly1-abc/status`）这类常承载真实状态 JSON 的 Topic **自 v1.4.8 起会保留为可自动发现**，不再误滤。
:::

## 向设备下发指令与 AI/虚拟指标

### 下发指令与强类型参数表单

MQTT 方式接入的设备支持双向通信——可以远程控制：

- **Web UI**：在设备详情页控制面板中，系统会根据指令定义自动渲染**强类型参数表单**（支持范围限制、枚举下拉、布尔开关、必填校验），无需手写 JSON。
- **CLI**：支持可重复的 `--param key=value` 简写，或 `--params '<JSON>'`：

```bash
# 使用 --param k=v 简写（推荐，免去 shell 引号嵌套）
neomind device control ac-01 power_on --param mode=cool --param temp=24

# 或使用完整 JSON
neomind device control ac-01 power_on --params '{"mode": "cool", "temp": 24}'
```

指令通过 MQTT 发送到设备的下行 Topic（默认 `device/{类型}/{ID}/downlink`），设备订阅该 topic 即可接收。

### 指令送达阶梯（Command Delivery Ladder）

下发指令后，Web UI 与 API 会诚实展示四级**指令送达阶梯**，明确区分「平台已发出」与「设备已确认/产生物理效果」：

| 阶梯等级 | API 值 | 含义 |
|---------|--------|------|
| **Adapter Received** | `adapter_accepted` | 平台已将指令投递给 MQTT / 传输适配器 |
| **Extension Received** | `extension_accepted` | 扩展已接收指令（扩展托管设备） |
| **Device ACK** | `device_acknowledged` | 收到设备明确回执（ACK） |
| **Physical Effect** | `physical_effect_verified` | 已通过设备反馈验证实际物理状态变更 |

### 写入 AI / 虚拟设备指标

除设备自身上报的遥测外，AI Agent 写回的虚拟指标或脚本写入的分析结果，都会以 `AI` / `Virtual` 标签展示在设备详情页中，并可直接用于仪表板与自动化规则：

```bash
# 写入单个派生 AI 指标（支持负数与单位）
neomind device write-metric cam-01 --metric person_count --value 3 --source ai --unit 人

# 批量写入 JSON 遥测并立即将虚拟/模拟设备置为在线
neomind device write-metric weather-01 --data '{"temperature":30,"humidity":60}'
```

## 设备状态说明

NeoMind 中设备会经历不同的生命周期阶段，每个阶段对应不同状态。

### 设备生命周期

```
新设备发送数据 → [Waiting Processing] → 审批通过 → [Online / 连接中·待机 / Offline] → 可下发指令
                                         ↓
                                    审批拒绝 → 设备被丢弃
```

### 草稿状态（审批前）

设备第一次发送数据后、尚未审批时处于草稿阶段：

| 状态 | 含义 | 颜色标识 |
|------|------|---------|
| **Waiting Processing**（等待处理） | 设备已被自动发现，等待管理员审批 | 蓝色 |

> 草稿设备不会出现在 Device List 中，只有在 **Pending Devices** 标签页可见。审批通过后才会正式注册为设备。

### 设备状态（审批后）

审批通过后，设备正式注册。NeoMind 用两个独立信号判断设备状态：**是否有新数据**（默认 5 分钟 / 300 秒内有无上报，可在设备编辑页或 Device Policy 中按设备覆盖为 30–86400 秒）和 **MQTT 传输是否在线**，组合成四种状态：

| 状态 | 含义 | 触发条件 | 颜色 |
|------|------|---------|------|
| **Online**（在线） | 设备已连接，正在正常发送数据 | 超时窗口内有数据上报 | 绿色 |
| **Connected·Standby**（连接中·待机） | MQTT 连接还在，但没有新数据 | 曾上报过数据且传输连接在线，但超过超时窗口未收到新数据 | 蓝色 |
| **Offline**（离线） | 设备曾经连过，当前连接已断开且超时 | 曾经上报过数据，超时窗口内未收到新数据，且传输连接已断开 | 黄色 |
| **Disconnected**（未连接） | 设备从未发送过数据 | 通过手动注册或 CLI 创建，但设备从未上线 | 灰色 |

> **注意**：通过外部 MQTT Broker 接入的设备，如果外部 Broker 未开启 `$SYS` 客户端在线状态通知，UI 可能会退回三态显示（Online / Offline / Disconnected）。

### 指令执行状态

通过 `neomind device control` 下发指令后，每条指令在指令历史中记录其执行状态：

| 状态 | 含义 |
|------|------|
| **Pending**（排队中） | 指令已发出，等待设备响应 |
| **Executing**（执行中） | 指令正在发送给设备 |
| **Success**（成功） | 设备已确认执行 |
| **Failed**（失败） | 执行失败（设备拒绝或参数错误） |
| **Timeout**（超时） | 设备未在规定时间内响应 |

## 支持的设备类型

NeoMind 内置 **5 种** CamThink 硬件设备类型。在 **Devices → Device Types** 中可查看和管理所有内置与自定义类型（支持从 GitHub 云端库一键导入或上传 JSON）：

<img src="https://resources.camthink.ai/NeoMind/v150/device-types.png" alt="设备类型管理页 — 5 种内置 CamThink 类型与自定义类型" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| 类型 ID | 名称 | 特点 |
|---------|------|------|
| `ne101_camera` | **CamThink NE101 感知相机** | 低功耗电池供电、按键抓拍、图像 + 环境传感 |
| `ne301_camera` | **CamThink NE301 边缘 AI 相机** | 内置 YOLOv8 Nano 目标检测（80 类识别）、Wi-Fi + 电池供电、支持分片图像上报 |
| `ne302_camera` | **CamThink NE302 边缘 AI 相机** | 内置目标检测、Wi-Fi HaLow 远距离连接与外接供电、数据协议与 NE301 兼容 |
| `ne503_camera` | **CamThink NE503 相机** | 支持 CT-Prov SoftAP/BLE 配网（SoftAP 网关 `10.0.0.1`），指标与指令对齐 NE301 系列 |
| `ek410_Eink` | **CamThink EK410 六色墨水屏** | 7.09 英寸六色 Spectra 电子墨水屏（1600×1200），支持原生 960 KB 仪表板快照直刷（`ek410-frame`） |

完整设备类型定义见 [NeoMind-DeviceTypes](https://github.com/camthink-ai/NeoMind-DeviceTypes)。

## 概念速查

> 完整术语定义见 [术语表](../concepts/1-glossary.md)。

| 术语 | 通俗解释 |
|------|---------|
| **MQTT** | 物联网通信协议，类似"设备群聊" |
| **Broker** | 消息中转服务器。NeoMind 内置了一个，不用额外安装 |
| **Topic** | 消息频道名，如 `sensors/temp`。设备发数据时自己定 |
| **Payload** | 消息内容，通常是 JSON 格式（如 `{"temp": 25}`） |
| **Draft（草稿）** | 设备首次发数据后进入的状态，需要人工审批才正式接入 |
| **Adapter** | 设备的连接方式：MQTT（双向）或 Webhook（仅接收） |
| **CT-Prov/1** | CamThink 设备蓝牙 / SoftAP 统一配网协议 |
| **遥测（Telemetry）** | 设备上报的传感器数据（温度、湿度等） |
| **下行指令** | NeoMind 发给设备的控制命令（开关、调节参数等） |

## 常见问题

| 现象 | 可能原因 | 解决方法 |
|------|---------|---------|
| 设备发了数据但 Pending 里没出现 | MQTT 没连上或被过滤 | 1. 确认 IP 和端口（1883）  2. `neomind system info` 检查 MQTT 状态  3. 检查 Device Policy 是否开启自动接入且 Topic 末级不是 `online`/`offline`/`lwt` 等生命周期词 |
| BLE 扫描不到设备 | 固件非 CT-Prov/1 或浏览器不支持 | 确认设备刷写了 CT-Prov/1 固件；使用 Chrome/Edge 或桌面端应用，确保设备处于配网广播模式 |
| `Connection refused` | 服务未运行或端口被拦 | 检查 NeoMind 是否在运行，防火墙是否放行 1883 |
| `Auth failed` | 启用了认证 | `neomind system info` 查看凭据，填入设备代码 |
| `TLS handshake failed` | 启用了 TLS | 设备改用 `mqtts://` 并信任 CA 证书 |
| 设备数据有但不显示曲线 | 设备类型不匹配 | 审批时选择正确的设备类型，或用 `device types create --sample` 重新生成匹配类型 |
| 审批后设备变 Offline | 设备断开了连接 | 检查设备是否还在运行、网络是否通，或在设备编辑页适当调大离线超时秒数 |

更多见 [故障排查](./10-troubleshooting.md)。

## 下一步

- [使用仪表板](./4-use-dashboard.md) — 将设备数据与 EK410 墨水屏快照可视化
- [AI Chat](./5-ai-chat.md) — 用自然语言查询、接入与控制设备
- [自动化规则](./7-automation-rules.md) — 设定阈值告警与设备在离线联动

---

*最后更新：2026-12-12*
