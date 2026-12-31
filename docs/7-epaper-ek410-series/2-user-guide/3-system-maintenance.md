---
id: ek410-system-maintenance
title: System Maintenance
sidebar_position: 3
description: 设备信息、改名、事件日志、OTA 升级、重启与恢复出厂的逐步操作。
keywords: [EK410, 系统维护, OTA, 固件升级, 恢复出厂]
tags: [EK410, 用户指南, 系统维护]
---

# System Maintenance

「系统」页集中：偏好、设备信息、安全配置、事件日志、危险操作、工作模式、名称与升级。工作模式详见[电源管理](./2-power-management.md)。

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1318/system.png" alt="系统页" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

---

## 查看设备信息

在 **设备信息** 卡片可读：

| 界面项 | 含义 |
| :--- | :--- |
| MAC | STA MAC |
| 固件 | 当前版本（本文档对应 **1.3.20**） |
| 分区 | 正在运行的 OTA 槽（`ota_0` / `ota_1`） |

更全的字段来自 `getDevInfo`（概览也会用）：`deviceId`、产线 `sn` / `hwVer` / `hwModel` / `country`、IP、Wi‑Fi/MQTT 状态、`authConfigured` / `lanHttpEnabled`、`batteryPercent`、`uptime_s`、`otaState`、`powerMode` / `sleepMin` / `wakeSec`、`softapUp` / `bleProvUp` 等。

---

## 安全配置：首次设密、改密、局域网 HTTP 开关与 SoftAP 密码

自固件 **1.3.15** 起，Web 控制台与 HTTP API 启用鉴权（不设默认出厂密码）：

1. **首次初始化账号密码（仅 SoftAP）**：出厂或恢复出厂后，必须连接设备热点 `http://192.168.4.1` 才能设置管理员用户名与密码（密码 8–64 位可打印 ASCII；用户名 1–32 位且不含空格与冒号）。未设密前通过 STA 局域网 IP 访问业务接口会返回 `403`。
2. **修改账号密码**：在 **System → Security**（系统 → 安全）中填写当前密码（`currentPassword`）及新用户名/密码保存即可。连续输错 5 次凭据会触发 10 秒 `429` 冷却。
3. **局域网 HTTP 开关（`lanHttpEnabled`）**：默认开启；关闭后设备将停止 STA 局域网 80 端口 HTTP 服务（**MQTT 不受任何影响**）。即使在 SoftAP 开启期间操作关闭，热点本身仍保持可用直至关闭热点；日后随时可长按 **MAIN** 约 2.5 秒重开 SoftAP 进行维护或重新开启局域网访问。
4. **SoftAP 热点密码自定义与重置（`1.3.18+`）**：出厂默认密码为 `12345678`，热点名保持固定 `EK410_<MAC6>`（不可修改）。在 **System → Security** 中可输入 **8–63 位可打印 ASCII** 新密码自定义，或点击恢复默认按钮还原为 `12345678`。若修改或重置时 SoftAP 正处于开启状态，页面会弹出确认提示并即时重载热点（使用旧密码的客户端会断开）；屏幕 SoftAP 引导页与串口 `AT+INFO` 会同步显示当前生效密码，固件事件日志永不记录明文热点密码。

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center', margin: '12px 0' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1318/system-security-softap.png" alt="System → Security：LAN HTTP 开关、管理员凭据与 SoftAP 热点密码设置" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/auth-setup.png" alt="SoftAP 首次初始化管理员账号密码" style={{ width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/auth-login.png" alt="局域网日常访问登录页" style={{ width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

---

## 修改设备名：步骤

1. 滚到 **名称与升级**。
2. 在 **设备名** 输入框修改（UTF‑8，**最长 32 字节**；过长会报错）。
3. 点 **保存**。
4. 概览标题与 MQTT 遥测中的 `devName` 会更新。

:::tip
输入过程中概览轮询**不会**把你正在改的名字冲掉。
:::

---

## 事件日志：步骤

1. 在 **事件日志** 看占用（例如上限约 48KB / 7 天）。
2. **下载日志**：保存为文本，便于排查配网 / Wi‑Fi / MQTT / 刷屏 / 休眠。
3. **清空**：擦除日志（失败时界面会提示）。

不要把含密码、完整 MAC 策略以外的敏感信息发到公开工单；发日志前自行脱敏。

---

## OTA 升级：两种方式

### 方式 A：上传本地固件包（推荐现场）

1. 准备发布产物 `ek410.bin`（或官方发布包）。
2. **名称与升级** → **选择文件**，选中 `.bin`。
3. 点 **上传升级**。
4. 看进度条；状态灯应为**紫色快闪**。
5. 设备重启后进新分区；若面板自检失败或设备不可达，bootloader 会回滚。

### 方式 B：HTTPS URL

1. 把固件放到可 HTTPS 访问的地址（**禁止 HTTP OTA**）。
2. 在 **OTA URL** 填入 `https://...`。
3. 点 **URL 升级**。
4. 接口可能在下载开始前就返回成功：请看页面状态或轮询 `otaState`：
   - `running`：进行中；
   - `failed`：看 `otaError`，网页会如实提示失败；
   - 成功：设备重启进新固件。

| 机制 | 说明 |
| :--- | :--- |
| 双分区 | `ota_0` / `ota_1` 各 3,520 KB（`0x370000`，8 MB 统一分区；早期 16 MB 分区表为 4 MB），失败不影响当前系统 |
| 确认条件 | 面板自检通过 **且** 设备可达（Web 起来或 STA 在线）后才确认 |
| MQTT | 大下载期间会暂停，结束后恢复 |

---

## 重启

1. **危险操作** → **重启设备**。
2. 配置保留；等设备重新出现在网络中再打开控制台。

---

## 恢复出厂：步骤与后果

恢复出厂会清除 Wi‑Fi、MQTT、电源等配置、**HTTP 管理员账号密码**（并将 `lanHttpEnabled` 恢复为开启）、**自定义 SoftAP 热点密码**（自动还原为默认 `12345678`，防止遗忘密码锁死）、**BLE 配对**与事件日志；**保留 `deviceId` 与产线烧录的 `sn`/硬件信息**（NeoMind 身份不变），然后重启。之后需重新在 SoftAP 设密并配网。

### 网页

1. **危险操作** → **恢复出厂**。
2. 按提示确认。
3. 等待重启后重新走 SoftAP 或 BLE。

### 按键（无法打开网页时）

| 方式 | 操作 |
| :--- | :--- |
| 关机 | **MAIN + PAGE** 按住约 **2.5 秒松手** → 深睡（仅 MAIN 可唤醒） |
| 出厂 | **MAIN + PAGE 同时持续按住约 6 秒**（覆盖关机；保留 `deviceId`） |
| 开机 BOOT | 开机约 50 ms 内 BOOT（GPIO9）为低 → 出厂；检修用。**复位全程按住 BOOT 会进 ROM 下载模式**，勿与出厂混淆 |

---

## 相关资料

- [电源管理](./2-power-management.md)
- [HTTP API](../4-software-guide/1-http-api.md)
- [开发环境](../4-software-guide/0-development-environment.md)
