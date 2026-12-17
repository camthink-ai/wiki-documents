---
description: NeoLinker 是面向 CamThink 设备（NE 系列低功耗 AI 相机与 EK410 墨水屏）的桌面配置工具，可运行在 Windows 与 macOS 上，通过 BLE、设备 softAP 或局域网发现设备：经 BLE 在应用内走完连接 → 配置 → 下发 → 回执核对的配网流程，经设备 softAP 直达设备自己的配置网页，并为每次完成的配置生成可留存、可导出的回执。
keywords: [NeoLinker, 设备配网, BLE 配网, softAP, CT-Prov, CT-Disc, NE101, NE301, NE503, EK410, macOS, 桌面工具]
tags: [NeoLinker, 产品介绍, 设备配网]
sidebar_label: "What is NeoLinker?"
---

# 什么是 NeoLinker？

NeoLinker 是一款**免费开源**（Apache-2.0）的桌面配置工具，面向 **CamThink 设备**——NE 系列低功耗 AI 相机与 EK410 墨水屏。它通过蓝牙（BLE）、设备 softAP 或局域网发现设备。走蓝牙时，它带你完成 **连接 → 配置 → 下发 → 回执核对** 的完整配网流程，并在结束时为每台设备生成一份可留存、可导出的纯文本回执；走设备热点时，它替你连上热点并打开设备自己的配置网页。NeoLinker 可运行在 Windows 10/11 和 macOS（Apple 芯片）上，环境要求见[安装与环境](./2-user-guide/1-install-setup.md)。

它是**配套工具而非固件**：把设备置于配置模式，在 NeoLinker 中选中它——蓝牙通道由向导带着走完，热点通道则直接打开设备的配置网页。界面中英双语，支持亮 / 暗双主题。

<img src="https://resources.camthink.ai/wiki/img/neolinker/overview/overview-zh.webp" alt="NeoLinker 主界面：扫描设备页（深色主题）" />

## 核心特性

- **环境自检**——启动时逐路检查 BLE 适配器 / WLAN / LAN 的可用性，开工前先确认通道就绪。
- **三路发现**——BLE 广播扫描、softAP SSID 扫描、局域网发现（CT-Disc）；支持机型过滤、分页，以及扫码录入（扫描或上传设备随附的二维码图片）。
- **相位驱动的配置会话**（蓝牙通道）——连接 → 读能力 → 逐模块配置 → 下发 → 结果，一屏一相位；断链自动检测，一键原位重连后接着填，迟到的重复结果幂等丢弃。
- **能力驱动的配置表单**——设备上报自身支持的配置模块（Wi-Fi / 蜂窝 / MQTT / Webhook …），表单按上报生成并预填当前值，不问设备答不出的问题。
- **内嵌网页**——热点设备的配置网页和 NE503 的管理页都在应用内直接打开，无需浏览器，也可以改用系统浏览器。
- **回执与历史**——每次完成的会话写出按设备的纯文本回执；历史会话可列表、可导出。

## 工作原理

NeoLinker 用三路通道发现设备，之后按通道走两条不同的路。**蓝牙通道**是一条向导式的配置链路：建立会话、读取设备能力后，把本次填写的配置合并为**一次请求整体下发**（任一节校验失败则整单拒绝），设备持久化后返回结果，NeoLinker 生成回执。**设备热点通道**没有应用内的配置会话：NeoLinker 只负责连上热点、打开设备自己的配置网页，配置在网页里完成，不生成回执。

```mermaid
flowchart TB
    NL["NeoLinker 桌面端<br/>Windows 10/11 x64 · macOS（Apple 芯片）"]

    subgraph CH ["三路发现通道"]
        BLE["BLE 广播扫描<br/>CT-Prov/1 over GATT"]
        AP["设备热点扫描"]
        LAN["局域网发现<br/>CT-Disc UDP 组播"]
    end

    SESS["应用内配置会话<br/>连接 → 读能力 → 填写配置 → 整体下发 → 结果"]
    RCT["回执<br/>纯文本 · 可导出"]
    WEB["设备自己的网页<br/>热点设备的配置页 · NE503 管理页<br/>在应用内打开，不生成回执"]

    NL --> BLE & AP & LAN
    BLE -->|"NE101 · NE301 · EK410"| SESS
    AP  -->|"NE101 · NE301 · EK410"| WEB
    LAN -->|"NE503"| WEB
    SESS --> RCT

    classDef toolNode fill:#dae8fc,stroke:#6c8ebf,color:#1a3d6b
    classDef chanNode fill:#d5e8d4,stroke:#82b366,color:#1f4d1f
    classDef flowNode fill:#fff2cc,stroke:#d6b656,color:#7d6400
    class NL toolNode
    class BLE,AP,LAN chanNode
    class SESS,RCT,WEB flowNode
```

## 机型支持

| 机型 | BLE（应用内配置） | 设备热点（打开设备网页） | LAN（CT-Disc） | 备注 |
| ---- | :---: | :---: | :---: | ---- |
| NE101 | ✅ | ✅ | — | 主目标机型 |
| NE301 | ✅ | ✅ | — | 通讯模块配置（Wi-Fi / 蜂窝 / MQTT / Webhook） |
| NE503 | — | — | ✅ | 局域网发现 + 内嵌管理页 |
| EK410 | ✅ | ✅ | — | 墨水屏终端；BLE 通道可配 Wi-Fi 与 MQTT |

各机型进入配网模式的方式见[发现设备](./2-user-guide/2-discover-devices.md)，EK410 的保存行为见[配置设备](./2-user-guide/3-provision-device.md)。

## 系统要求与下载

| 项目 | 要求 |
| ---- | ---- |
| 操作系统 | Windows 10/11 x64、macOS（Apple 芯片），详见[安装与环境](./2-user-guide/1-install-setup.md) |
| 运行时 | 仅 Windows 需要 WebView2 Evergreen 运行时（Windows 11 及多数已更新的 Windows 10 自带），应用内打开设备网页时使用 |
| 蓝牙 | BLE 通道需要蓝牙适配器（已发布的 v0.3.0 在蓝牙不可用时无法扫描，见[故障排除](./2-user-guide/5-troubleshooting.md)） |
| 安装方式 | 免安装——解压即用 |

从 [GitHub 最新版本](https://github.com/camthink-ai/NeoLinker/releases/latest) 选择对应平台的安装包。此链接固定不变，发布新版本后会自动指向最新版。

| 平台 | 安装包 | 运行方式 |
| ---- | ---- | ---- |
| Windows x64 | `NeoLinker_v*_windows_x64.zip` | 解压后运行 `NeoLinker.exe` |
| macOS（Apple 芯片） | `NeoLinker_v*_macos_arm64.zip` | 解压后打开 `NeoLinker.app`；首次打开见[安装与环境](./2-user-guide/1-install-setup.md) |

:::note 版本说明
EK410 支持、NE301 蓝牙配网和 macOS 版本在 v0.3.0 之后的版本里提供。已发布的 v0.3.0 及更早版本仅支持 Windows，机型为 NE101 / NE301 / NE503，并有两个已知问题（见[故障排除](./2-user-guide/5-troubleshooting.md)）。
:::

:::tip 五分钟上手
下载解压 → 环境自检 → 扫描发现 → 连接 → 配 Wi-Fi → 交付核对回执，完整走一遍见 [快速上手](./1-quick-start.md)。
:::

## 相关协议规范

NeoLinker 实现的线上协议在 [NeoLinker 仓库](https://github.com/camthink-ai/NeoLinker)中以英文规范维护：

- [CT-Prov/1 通讯配置协议](https://github.com/camthink-ai/NeoLinker/blob/main/docs/ct-prov-protocol.md)——BLE GATT 与 softAP HTTP 两种绑定
- [CT-Prov/1 配置节定义](https://github.com/camthink-ai/NeoLinker/blob/main/docs/ct-config-schema.md)——各配置节的字段定义
- [CT-Disc 设备发现与管理协议](https://github.com/camthink-ai/NeoLinker/blob/main/docs/ct-disc-protocol.md)——UDP 组播 + MQTT

## 许可

Apache-2.0，免费开源。Copyright 2026 CamThink Team.
