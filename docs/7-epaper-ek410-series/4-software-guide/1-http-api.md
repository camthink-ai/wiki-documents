---
id: ek410-http-api
title: HTTP API Reference
sidebar_position: 1
description: EK410 的 SoftAP / 局域网 HTTP API 参考：设备信息、网络配置、显示刷新、电源管理与 CT-Prov。
keywords: [EK410, HTTP API, REST, uploadFrame, getDevInfo, CT-Prov]
tags: [EK410, 软件指南, API]
---

# HTTP API Reference

EK410 在 SoftAP 与局域网（STA IP）提供同一套 HTTP API。基址：

- SoftAP 模式：`http://192.168.4.1`
- STA 模式：`http://{设备IP}`

约定：

- 多数接口返回扁平 JSON 对象；错误格式统一为 `{"code":1,"msg":"..."}`。
- **鉴权与局域网开关（1.3.15+）**：
  - 首次初始化管理员账号密码（`POST /api/v1/system/setAuth`）仅允许在物理 SoftAP（`192.168.4.1`，经网卡地址判定）调用。未设密前，STA 局域网业务接口一律返回 `403`，SoftAP 仅放行 `authStatus`、`setAuth`、`/api/v1/ctprov`、`getDevInfo` 与产线 `setFactoryInfo`。
  - 设密后，除 `GET /`、`GET /api/v1/system/authStatus` 与 SoftAP 下的 `POST /api/v1/ctprov` 外，其余接口均需携带 HTTP `Authorization: Basic <base64(user:password)>`；连续失败 5 次触发 10 秒 `429` 冷却。
  - `lanHttpEnabled`（默认 `true`）控制是否在 STA 局域网暴露 80 端口 HTTP；设为 `false` 时仅在物理开启 SoftAP 期间提供 HTTP 服务，**不影响 MQTT**。安全细节见固件仓 [`docs/security.md`](https://github.com/camthink-ai/EK410/blob/main/docs/security.md)。
- JSON 请求体 ≤ 16 KB、嵌套 ≤ 8 层（超限在解析前拒绝）；CT-Prov 请求体 ≤ 4 KB。
- 未列出的根路径 `GET /` 返回内嵌 Web 控制台页面。

完整字段说明以固件仓 [`docs/api.md`](https://github.com/camthink-ai/EK410/blob/main/docs/api.md) / [`docs/zh/api.md`](https://github.com/camthink-ai/EK410/blob/main/docs/zh/api.md) 为准；本页覆盖集成常用接口。

## 设备信息

### `GET /api/v1/system/getDevInfo`

返回设备全量状态，Web 控制台概览页即基于此接口：

| 字段 | 类型 | 含义 |
| :--- | :--- | :--- |
| `devName` | string | 设备名（≤ 32 字节 UTF‑8） |
| `deviceId` | string | 8 位十六进制设备编号 |
| `devMac` | string | **STA** MAC（`v1.3.17+` 起与 SoftAP SSID `EK410_<MAC6>` 后缀一致；旧版 `≤ 1.3.16` 末字节通常差 1） |
| `sn` / `hwVer` / `hwModel` / `country` | string | 产线烧录信息（恢复出厂仍保留；未写入时为空串） |
| `softApSsid` / `softApPass` | string | 热点名称 / 密码（热点开启时；`v1.3.17+` SSID 基于 STA / 出厂 MAC；`softApPass` 返回当前生效的默认或自定义密码） |
| `fwVersion` / `panel` | string | 固件版本 / 面板型号 |
| `ip` | string | STA IP |
| `wifiConnected` / `wifiState` / `wifiSsid` | bool / string / string | Wi-Fi 状态 |
| `mqttConnected` / `mqttStarted` / `mqttReason` / `mqttLastError` | bool / … | MQTT 状态与失败原因 |
| `httpServerUp` / `softapUp` / `bleProvUp` / `provisioned` | bool | HTTP / SoftAP / BLE / 是否已配网 |
| `authConfigured` / `lanHttpEnabled` | bool | 是否已设管理员密码 / 是否开放 STA 局域网 HTTP |
| `panelOk` / `displayBusy` | bool | 面板自检 / 刷新忙 |
| `uptime_s` | number | 运行秒数 |
| `batterySense` / `batteryMv` / `batteryPercent` | number | 电池采样与百分比 |
| `otaPartition` / `otaPendingVerify` | string / bool | 当前 OTA 分区 / 待验证标志 |
| `otaState` / `otaError` | string | `idle` \| `running` \| `failed`；失败时带错误 |
| `powerMode` / `sleepMin` / `wakeSec` | string / number / number | 电源模式 / 周期分钟 / 在线窗秒数 |

## 系统

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/v1/system/authStatus` | 开放状态探测：`{configured,authenticated,softap,lanHttpEnabled,rateLimited,username?}` |
| POST | `/api/v1/system/setAuth` | 首次设密（仅 SoftAP）或改密：`{username?,password,currentPassword?}`（密码 8–64 位可打印 ASCII；用户名 1–32 位，无空格与 `:`） |
| GET / POST | `/api/v1/system/getSecurityParam` / `setSecurityParam` | 查询返回 `{lanHttpEnabled,softApSsid,softApPassCustom}`（永不回传明文热点密码）；设置支持 `{lanHttpEnabled?,softApPass?,resetSoftApPass?}`（`softApPass` 为 8–63 位可打印 ASCII，`resetSoftApPass:true` 恢复 `12345678`，响应含 `softApPassCustom` 与 `softApReloading`；关闭 STA HTTP 时若在 SoftAP 中会延后至热点关闭生效） |
| POST | `/api/v1/system/setDevInfo` | 修改设备名 `{"devName":"..."}`（1–32 字节 UTF‑8） |
| POST | `/api/v1/system/setFactoryInfo` | 产线烧录 `sn` / `hwVer` / `hwModel` / `country`（恢复出厂保留）；`sn` 仅写一次，返修改写需 `overwrite:true` 且在 SoftAP 下 |
| POST | `/api/v1/system/setDevReset` | 重启 |
| POST | `/api/v1/system/setDevFactory` | 恢复出厂（清 Wi‑Fi/MQTT/电源/BLE 配对/事件日志与 HTTP 凭据，恢复 `lanHttpEnabled=true` 与默认 SoftAP 密码 `12345678`；保留 `deviceId` 与产线信息）后重启 |
| POST | `/api/v1/system/setDevUpgrade` | HTTPS OTA `{"url":"https://..."}`；下载前即返回，轮询 `otaState` |
| POST | `/api/v1/system/uploadFirmware` | 原始 `application/octet-stream` 镜像，200 KB–3,520 KB（旧 16 MB 分区表上限 4 MB），需 `Content-Length` |
| GET / POST | `/api/v1/system/getEventLogMeta` / `eventLog` / `clearEventLog` | 事件日志元信息、下载、清空 |
| GET / POST | `/api/v1/system/getPowerParam` / `setPowerParam` | 电源：`mode` / `sleepMin` / `wakeSec` / `wakeUrl` / `imageQuality`；只改请求体中出现的字段 |
| POST | `/api/v1/system/sleepNow` | 立即深睡；SoftAP 开启时拒绝 |
| GET | `/api/v1/system/getDiag` | 诊断：`heap`（内部 / PSRAM 空闲与最大块）与各任务 `stackMin`（最小剩余栈，字节） |

`setPowerParam`：`wakeSec` 为 30–600（默认 120）；`sleepMin` 在 cycle 下为 1–525600；可能返回 `sleepArmed` 与 `sleepDeferred`（`"softap"` / `"no_sta"`）。详见[电源管理](../2-user-guide/2-power-management.md)。

:::caution `getDiag` 不要当状态轮询
概览用的是 `getDevInfo`。高频轮询会留下 TCP 控制块、切割 PSRAM 连续块，大图 URL / 原生帧更容易 `need …KB, max block …KB`。排障时偶发调用即可。
:::

## 网络

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET / POST | `/api/v1/network/getWifiParam` / `setWifiParam` | Wi-Fi；密码永不回传（`hasPassword`）；`setWifiParam` 先试连、成功才保存 |
| GET | `/api/v1/network/scanWifi` | 扫描 AP 列表 |
| GET / POST | `/api/v1/network/getMqttParam` / `setMqttParam` | MQTT；密码永不回传（`hasPassword`）；换 host/用户名时空密码不沿用 |
| POST | `/api/v1/network/testMqtt` | 探测 MQTT（`connected` 需 STA 在线） |
| POST | `/api/v1/network/openSoftAp` / `closeSoftAp` | SoftAP 开关（完成后轮询 `softapUp`） |
| POST | `/api/v1/network/openBleProv` / `closeBleProv` | BLE CT-Prov 开关；可选 `{idleSec}` |
| POST | `/api/v1/ctprov` | NeoLinker **CT-Prov/1** JSON 信封（SoftAP 下免鉴权以兼容 NeoLinker；STA 上设密后需 Basic Auth） |

配网行为见[配网与连接](../2-user-guide/0-softap-provisioning.md)。

## 显示

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| POST | `/api/v1/display/renderText` | 全屏文字 `{text,color,bg,scale}`（`scale` 1–13；比例 **Inter Medium** 西欧 Latin-1 + GB2312 中文） |
| POST | `/api/v1/display/renderCanvas` | 画布 `{bg,items[]}`（≤ 48 项，≤ 2 个二维码；同样支持比例 Inter + GB2312 混排） |
| POST | `/api/v1/display/uploadFrame` | 上传 960000 字节原生 4bpp 帧并全刷；面板忙时立刻 `panel busy` 并丢弃正文 |
| POST | `/api/v1/display/displayUrl` | 设备拉取 URL（960000 B 原生帧 / ≤ 700 KB JPEG / PNG；http 与 https；支持内网私网地址；JPEG 认 EXIF；渐进 / 灰度按名拒绝） |
| POST | `/api/v1/display/proxyImage` | 设备代拉图片字节供浏览器预览（JPEG / PNG 上限 700 KB，原生帧 960000 B，支持内网地址） |
| GET | `/api/v1/display/getLastFrameMeta` | 快照元信息 |
| GET | `/api/v1/display/lastFrame` | 读取 960000 字节原生帧 |
| POST | `/api/v1/display/testPattern` | 六色测试图案 |

### 推荐推图路径

- **Web 控制台（SoftAP / 浏览器）**：`proxyImage`（或本地上传 / `lastFrame`）→ 浏览器 OKLab + Spectra 6 抖动量化 → `uploadFrame`。
- **平台 / 唤醒路径**：MQTT `display_url` 或电源 `wakeUrl` → 设备 `displayUrl`。设备侧不支持 WebP；JPEG / PNG 上限 **700 KB**，**仅 baseline 彩色 JPEG**（认 EXIF Orientation）；960000 B `image/x-ek410-raw` 原生帧可分段流式读取；支持局域网（RFC1918 / CGNAT / IPv6 ULA）地址，环回、链路本地与云元数据仍被拦截；URL 最多 5 跳；详情见[内容显示](../2-user-guide/1-display-content.md)。

### 屏幕快照与并发

成功的用户刷屏会把原生帧写入 `lastfrm`（画面未变时跳过擦写）。全刷约 20–40 秒，同一时刻仅一个刷新任务；忙时 `uploadFrame` 立刻 `panel busy`（丢弃未读正文），其它路径多为 `render busy`。全刷期间 MQTT 暂停。

## 调用示例

```bash
# 鉴权状态探测（免认证）
curl http://192.168.4.1/api/v1/system/authStatus

# 首次在 SoftAP 初始化管理员密码
curl -X POST http://192.168.4.1/api/v1/system/setAuth \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"your-strong-password"}'

# 设备信息（设密后携带 Basic Auth）
curl -u admin:your-strong-password http://192.168.4.1/api/v1/system/getDevInfo

# 全屏文字（支持比例 Inter Medium 与西欧/中文字符）
curl -u admin:your-strong-password -X POST http://192.168.4.1/api/v1/display/renderText \
  -H 'Content-Type: application/json' \
  -d '{"text":"Sala Ágora · 24.5°C","scale":4}'

# 关闭局域网 HTTP 入口（SoftAP 与 MQTT 不受影响）
curl -u admin:your-strong-password -X POST http://192.168.4.1/api/v1/system/setSecurityParam \
  -H 'Content-Type: application/json' \
  -d '{"lanHttpEnabled":false}'

# 自定义 SoftAP 热点密码（8–63 位可打印 ASCII；热点开启时会重载）
curl -u admin:your-strong-password -X POST http://192.168.4.1/api/v1/system/setSecurityParam \
  -H 'Content-Type: application/json' \
  -d '{"softApPass":"MyStrongApPass123"}'

# 恢复默认 SoftAP 热点密码（12345678）
curl -u admin:your-strong-password -X POST http://192.168.4.1/api/v1/system/setSecurityParam \
  -H 'Content-Type: application/json' \
  -d '{"resetSoftApPass":true}'
```

## 相关资料

- [MQTT 协议](./2-mqtt-protocol.md)：平台侧等效指令。
- [屏幕与显示特性](../3-hardware-guide/1-display-panel.md)：原生帧与色码格式。
- [开发环境](./0-development-environment.md)：自行编译固件。
