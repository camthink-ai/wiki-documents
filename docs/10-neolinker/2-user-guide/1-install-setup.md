---
description: NeoLinker 安装与环境说明：下载解压即用、WebView2 Evergreen 运行时、蓝牙适配器要求、语言与主题设置、macOS 的构建与权限，以及各通道对运行环境的要求。
keywords: [NeoLinker, 安装, WebView2, 蓝牙适配器, 系统要求, Windows, macOS]
tags: [NeoLinker, 安装配置]
sidebar_label: "Install & Setup"
---

# 安装与环境

NeoLinker 是免安装的绿色软件：解压即用。在 Windows 上，运行环境的要求集中在**WebView2 运行时**与**蓝牙适配器**两点；macOS 的要求见下文「macOS」一节。

## 下载与运行

1. 打开固定的[最新版本下载页](https://github.com/camthink-ai/NeoLinker/releases/latest)，此链接会自动指向最新正式版本；
2. Windows x64 选择 `NeoLinker_v*_windows_x64.zip`；macOS（Apple 芯片）选择 `NeoLinker_v*_macos_arm64.zip`；
3. 解压到有写权限的目录，Windows 运行 `NeoLinker.exe`，macOS 打开 `NeoLinker.app`（首次打开方式见下文）。

以普通权限即可运行；但在 **Windows 上，softAP 通道的热点枚举需要管理员权限**——未提权时该通道自动降级（BLE / LAN 通道不受影响）。卸载即删除目录。

## 系统要求

| 项目 | 要求 | 说明 |
| ---- | ---- | ---- |
| 操作系统 | Windows 10/11 x64 | 主支持平台 |
| 操作系统 | macOS（Apple 芯片） | 构建产物未签名，首次打开时需右键选择"打开"，见下文 |
| 运行时 | WebView2 Evergreen | 仅 Windows 需要；Windows 11 及多数已更新的 Windows 10 自带；应用内打开的设备网页依赖它（热点设备的配置页、NE503 管理页） |
| 蓝牙 | 支持 BLE 的蓝牙适配器 | 仅 BLE 通道需要；热点 / LAN 通道不需要（已发布的 v0.3.0 除外，见[故障排除](./5-troubleshooting.md)） |
| 网络 | WLAN 网卡 / 以太网 | softAP 通道用 WLAN；LAN 通道（CT-Disc）用以太网或同网段 WLAN |

## WebView2 Evergreen 运行时（Windows）

应用内嵌浏览器（热点设备的配置网页、NE503 管理页）基于 WebView2。若启动或打开设备网页时提示缺少运行时：

1. 打开 [WebView2 下载页](https://developer.microsoft.com/microsoft-edge/webview2/)；
2. 下载 **Evergreen Standalone** 安装包（x64）并安装；
3. 重启 NeoLinker。

内嵌浏览器启动失败时，面板上可以改用系统浏览器打开设备网页。

## 蓝牙适配器（BLE 通道）

- 笔记本通常自带蓝牙，确认系统蓝牙开关已打开；
- 台式机可使用任意支持 BLE（蓝牙 4.0+）的 USB 适配器；
- 应用启动时的**自检页**会逐路检查 BLE / WLAN / LAN 的可用性——哪一路报红就先解决哪一路。

## 语言与主题

- 界面支持**中文 / English** 双语与**亮 / 暗**双主题；
- 在应用右上角或**设置页**切换，选择会被持久化，下次启动保持。

:::note macOS 版本说明
v0.4.0 的 macOS 发布包尚不能跨启动保存语言和主题。最新源码已修复，此修复将在后续版本提供；Windows 的设置保存不受此问题影响。
:::

## macOS

macOS 版支持 Apple 芯片，功能与 Windows 一致：BLE / 设备热点 / 局域网发现、配网、回执、自检页的 Wi-Fi 状态、应用内设备网页和摄像头扫码。设备热点的发现与加入已在 macOS 26 的真机上验证过。

从[最新版本下载页](https://github.com/camthink-ai/NeoLinker/releases/latest) 获取 `NeoLinker_v*_macos_arm64.zip`，解压后打开 `NeoLinker.app`。无需运行 CI 或下载 Actions 产物。应用未签名：首次打开时在应用上右键选择"打开"。因为没有签名，换用新的构建后，系统可能会重新询问下面两项权限。

扫描设备热点需要**定位服务**授权：macOS 只把 Wi-Fi 网络名称提供给已获定位授权的应用，NeoLinker 不会读取你的位置。首次扫描时系统会询问；未授权时 AP 通道显示为受限，AP 详情卡提供跳转到该设置的入口。

macOS 15 及以后，应用首次访问局域网设备时系统还会询问**本地网络**权限，需要允许：加入热点后访问设备页面、以及经 CT-Disc 发现 NE503 都依赖它。

内嵌管理页加载失败时，失败面板可以转用系统浏览器打开；摄像头打不开时，上传图片识别仍然可用。

## 从源码构建（可选）

NeoLinker 开源（Apache-2.0），可用 Flutter 自行构建。以下步骤针对 Windows：

- 前置：Windows 10/11 x64、Flutter 3.47.8（钉版）、Visual Studio 2022 Build Tools（*使用 C++ 的桌面开发* 工作负载）、`PATH` 上的 `nuget.exe`；
- 步骤：克隆 [NeoLinker 仓库](https://github.com/camthink-ai/NeoLinker) 后，在 `apps/desktop_app` 下依次执行 `flutter pub get` → `flutter gen-l10n` → `flutter run -d windows`（或 `flutter build windows --release`）。

详见仓库 [README](https://github.com/camthink-ai/NeoLinker)。
