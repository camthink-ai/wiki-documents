---
description: "NeoMind 桌面端与服务端部署的硬件、操作系统、网络端口与运行时依赖要求，含内置本地模型与 Ollama 等推荐配置。"
keywords: [NeoMind, 系统要求, 部署, 硬件需求, 内置模型, RKNN3, Ollama]
tags: [NeoMind, 产品介绍]
sidebar_label: "System Requirements"
---

# 系统要求

NeoMind 可在桌面（macOS / Windows / Linux）或服务器上运行。以下是各部署方式的具体要求。

## 包大小与资源占用

### 下载体积（GitHub Releases）

| 产物 | 大小 | 说明 |
|------|------|------|
| **服务器二进制** (tar.gz) | ~27–30 MB | 主程序与扩展运行器打包；按平台分发 |
| **Web 前端** (tar.gz) | ~4.4 MB | 静态资源（HTML/JS/CSS + 本地字体），由后端直接服务，零 CDN 依赖 |
| **macOS 桌面** (.dmg) | ~41 MB | Tauri 应用 — 内含后端 + 前端 + 系统 WebView |
| **Windows 桌面** (.msi) | ~42 MB | |
| **Linux 桌面** (.deb) | ~48 MB | |
| **Linux AppImage** | ~117 MB | 完全自包含 — 包含所有系统库 |

> **服务器总磁盘占用**：~35 MB（二进制 + Web 资源）。没有 Docker 镜像层，没有 pip/npm 运行时——一个静态编译二进制 + 一组静态文件。

### 运行时资源占用

主进程在单个二进制中内嵌 API 服务器、MQTT Broker、redb 存储和规则引擎。扩展运行在独立进程中。

| 组件 | 内存（典型） | 说明 |
|------|-------------|------|
| **主进程** | 50–150 MB | Axum + MQTT Broker + redb。随设备数量和遥测量增长。 |
| **扩展进程** | 每个扩展 10–50 MB | ML 模型延迟加载（首次命令 → 加载 → 常驻）。YOLOv8n 模型激活时增加 ~50 MB。 |
| **遥测存储** | 随数据量增长 | 新写入按 ISO 周落盘到紧凑二进制 v1 分片 `data/telemetry_shards/YYYY-Www.redb`（历史 `data/telemetry.redb` 保持只读直至过期清理）。保留时间可配置。 |

:::tip 无外部依赖
NeoMind **不需要** PostgreSQL、Mosquitto、Redis 或任何其他外部服务。唯一可选的外部依赖是 LLM——内置模型本地一键下载（完全离线），也可接 [Ollama](https://ollama.ai) 或云端 API Key。
:::

## 桌面应用（推荐入门）

通过 [GitHub Releases](https://github.com/camthink-ai/NeoMind/releases/latest) 下载安装包。

| 操作系统 | 架构 | 安装包格式 |
|----------|------|-----------|
| macOS | Apple Silicon（arm64） | `.dmg` |
| Windows | x86_64 | `.msi` / `.exe` |
| Linux | x86_64 / arm64 | `.AppImage` / `.deb` / `.rpm` |

> 官方仅提供上述架构的预编译包。如需其他平台（如 macOS Intel / Windows ARM），可[从源码构建](../user-guide/1-install-setup.md#从源码构建开发)。

**最低硬件**：

- CPU：2 核以上（建议 4 核）
- 内存：**4 GB** 起步；若运行本地 LLM 推荐 **8 GB 及以上**
- 磁盘：1 GB 安装空间 + 数据存储（见下文）

## 服务器部署

### 支持的操作系统

- **Linux**（x86_64 / arm64）：需 glibc ≥ 2.35
  - 原生支持：Ubuntu 22.04+、Debian 12+、openEuler 24.03+、Deepin 23+、UOS V25+
  - 更早发行版（CentOS 7/8、麒麟 V10、UOS V20、Alpine）请用 [Docker 部署](../user-guide/1-install-setup.md#docker-部署)
- **边缘设备（arm64）**：提供服务端与扩展的 arm64 预编译包
  - 支持 NVIDIA Jetson（Orin 系列，CUDA 运行时自动引导安装）
  - 支持 Rockchip RKNPU3 / RK1828（驱动多文件 NPU 模型包）、RK3576 等 aarch64 SBC
- **macOS**：12 Monterey 及以上（开发或小规模部署）
- **Windows**：Windows 10/Server 2019 及以上（通过 WSL2 或原生）

### 硬件建议

| 场景 | CPU | 内存 | 磁盘 | 说明 |
|------|-----|------|------|------|
| 轻量（仅规则 / 云端 LLM） | 2 核 | 2 GB | 10 GB | 不跑本地模型 |
| **推荐（本地 LLM）** | 4 核 | **8 GB** | 20 GB+ SSD | 可运行 `Spark-X2.6-4B` / `Qwen3.5-4B` 等 4B 模型；**3 GB 内存起即可运行默认内置模型 `Spark-X2.6-1.7B`（1.77 GB，Apache-2.0 开放许可）或 `LFM3-1.7B`（1.10 GB）** |
| 多设备 / 视觉管线 | 8 核 | 16 GB | 50 GB+ SSD | 多路视频流 + YOLO/OCR 扩展 |

> **GPU / NPU**：非必需。本地 LLM 与视觉推理主推**内置模型（支持 `llama.cpp` 与 Rockchip RKNN3 NPU 运行时）**——纯 CPU 即可运行，有 GPU（CUDA / Metal / Vulkan）或 Rockchip NPU 时自动加速；可选的 Ollama 路线行为相同（CPU 可跑、GPU 自动加速）。详细模型与内存要求见[本地 LLM 与视觉推理要求](#本地-llm-与视觉推理要求)。

### 网络端口

| 端口 | 协议 | 用途 | 可配置 |
|------|------|------|--------|
| **9375** | HTTP | 后端 API + Web UI（开发模式 `neomind serve` 默认端口） | `--port` / `PORT` 环境变量 |
| **1883** | MQTT | 内置 MQTT Broker（设备接入） | 配置文件 |
| 29375 | HTTP | 内置模型推理服务（`neomind-llama-server` / `neomind-rkllm-server`，仅本机回环 127.0.0.1） | 配置文件 |
| 80 / 443 | HTTP(S) | 反向代理（可选，nginx） | nginx 配置 |

> 生产部署建议用 nginx 反向代理，对外只暴露 80/443，将 9375 / 1883 限制在内网。

### 运行时依赖

服务器部署**无需手动安装额外依赖**——安装脚本会下载静态编译的二进制。可选组件：

- **Docker 镜像内置（默认）**：官方镜像 `camthink/neomind` 内置 `llama.cpp` 运行时，可在设置中按需下载模型（见下方 Docker 要求）
- **主机浏览器（可选，用于服务端仪表板快照）**：使用无头截图端点（`GET /api/dashboards/:id/snapshot`）或公开分享快照时需要
  - 宿主机需安装 **Chromium / Google Chrome / Microsoft Edge / Brave**（可用 `NEOMIND_CHROME_PATH` 指定路径）
  - 平台不内置浏览器二进制，无可用浏览器时该端点返回 `503`
- **Ollama**（可选）：已有 Ollama 时可用于本地推理，安装见 [ollama.com](https://ollama.com)；首次使用需拉取模型（如 `ollama pull qwen3.5:4b`）
- **Docker**（可选）：`docker compose up -d` 一键部署
- **nginx**（可选）：生产环境反向代理 + 静态前端托管

### Docker 部署要求

| 项 | 要求 |
|----|------|
| 镜像 | `camthink/neomind:latest`（多架构 amd64 + arm64，基于 Ubuntu 22.04 / glibc 2.35，随发版构建） |
| 端口 | `9375`（HTTP API + Web UI）、`1883`（MQTT） |
| 数据持久化 | volume `neomind-data`（挂载至容器 `/app/data`） |
| 本地 LLM | 镜像已内置 `llama.cpp` 运行时并开箱即用；启动后可在 **设置 → AI 与能力 → LLM 后端** 按需选择并下载内置模型（推荐预留 4–8 GB 磁盘与内存）。使用命名 volume `neomind-data` 挂载 `/app/data` 可完整持久化配置与已下载模型 |

详见 [安装与配置 — Docker 部署](../user-guide/1-install-setup.md#docker-部署)。

### 边缘设备说明

- **NG4500 AI Box**：官方推荐边缘主机，开箱即用，见 [NG4500 系列文档](../../neoedge-ng4500-series/overview)
- **NVIDIA Jetson**（Orin 系列）：CUDA 运行时自动引导安装，视觉管线（YOLO / DeepStream）建议 8 GB+ 显存预算
- **Rockchip RKNPU3 / RK1828**：安装脚本检测到 RKNPU3 硬件时会自动配置 `neomind-rkllm-server` 多文件 NPU 运行时
- **RK3576 / 树莓派 5 等 aarch64 SBC**：提供服务端与扩展的 arm64 构建（Ubuntu / Debian 系，glibc ≥ 2.35）
  - **主要门槛是内存**：3 GB 起可纯 CPU 跑 1.7B 模型，8 GB 机型可跑 4B 模型
  - 视觉推理建议选用轻量 VLM 伴侣模型
- 内存紧张的设备建议：本地 LLM 用 1.7B 档模型，视觉推理与 LLM 分机部署

## 本地 LLM 与视觉推理要求

NeoMind 的本地推理由**内置模型**承担：平台自带 `llama.cpp` 推理运行时（Rockchip RKNPU3 平台自动搭配 RKNN3 NPU 运行时），模型从目录按需下载，推理服务自动拉起——**CPU 即可运行，有 GPU（CUDA / Metal / Vulkan）或 NPU 时自动加速**。

**运行时兼容性**

| 运行时 | 版本 | 适用硬件与加速 | 说明 |
|--------|------|---------------|------|
| `llama.cpp` | `b12977` | x86_64 / arm64（CPU、CUDA、Metal、Vulkan） | 默认 GGUF 推理运行时 |
| `RKNN3` | `v0.5.4` | Rockchip RKNPU3 / RK1828 | 多文件 NPU 推理运行时 |

**编译内置目录（6 款精选模型）**

| 模型 | 角色 | 下载体积 | 最低内存 | 上下文（默认 / 上限） | 说明 |
|------|------|---------|---------|----------------------|------|
| **`Spark-X2.6-1.7B`**（默认推荐） | 主对话模型 | 1.77 GB | 3 GB | 64K / 1M | Apache-2.0 中英双语；混合注意力，64K 帕累托默认 |
| `Spark-X2.6-4B` | 主对话模型 | 3.54 GB | 6 GB | 128K / 1M | Apache-2.0 中英双语；1M 上下文与思维预算 |
| `LFM3-1.7B` | 主对话模型 | 1.10 GB | 3 GB | 128K / 128K | LiquidAI 新一代模型；思维优先 + 工具调用 |
| `Qwen3.5-4B` | 主对话模型（自带视觉） | 2.74 GB + 672 MB `mmproj` | 4.8 GB | 128K / 256K | 4B 级端侧强 Agent；自带 F16 视觉投影器 |
| `MiniCPM-V-4.7-1B` | VLM 视觉伴侣 | 672 MB + 901 MB `mmproj` | 2.4 GB | 32K / 32K | 与主模型并行常驻，负责视觉工具与传图委托 |
| `LFM3-VL-2B` | VLM 视觉伴侣 | 1.10 GB + 203 MB `mmproj` | 3 GB | 32K / 32K | 思维优先视觉伴侣，配 Q8 投影器 |

- 磁盘预留 4–8 GB（模型 + KV 缓存）；平台在启动推理服务时按设备可用内存自动封顶上下文窗口，长会话建议保持 ≥ 32K
- 模型可在 **设置 → AI 与能力 → LLM 后端** 卡片随时切换，也支持导入自己的 GGUF 或 RKNN3 多文件 NPU 模型包
- 专用 VLM 视觉伴侣模型（`MiniCPM-V-4.7-1B` / `LFM3-VL-2B`）与主对话模型**相互独立、按需拉起**；不使用视觉功能时不占任何资源

> 可选的 Ollama 路线行为相同：CPU 可跑、GPU 自动加速；模型生态更广，但需自行管理安装与许可。

## 数据存储

NeoMind 使用嵌入式存储，**无需外部数据库**。数据目录默认在 `data/`，包含：

| 文件 / 目录 | 用途 |
|------------|------|
| `telemetry_shards/YYYY-Www.redb` | 按 ISO 周分片的时序遥测存储（紧凑二进制 v1 编码，所有新写入落盘于此） |
| `telemetry.redb` | 历史时序存储（保留期只读兼容，待老数据过期清理后释放） |
| `sessions.redb` | 用户会话 |
| `devices.redb` / `dashboards.redb` / `rules.redb` / `agents.redb` | 各业务域主数据 |
| `messages.redb` | 通知消息投递记录 |
| `memory/` | Agent 记忆文件（Markdown） |
| `skills/` | 技能定义（YAML + Markdown）及 `.usage.json`（使用命中计数） |
| `backups/` | 自动与手动配置备份快照（`backup-<YYYYMMDD-HHMMSSmmm>/`） |
| `extensions/` | 扩展二进制与配置 |
| `logs/` | 运行日志 |

可通过环境变量或安装脚本参数自定义数据目录（见 [安装与配置](../user-guide/1-install-setup.md)）。

## 开发环境

从源码构建需要：

| 工具 | 版本 | 用途 |
|------|------|------|
| **Rust** | 1.85+（工具链锁定 1.92.0） | 后端编译 |
| **Node.js** | 20+ | 前端构建 |
| **Ollama**（可选） | 任意 | 本地 LLM（也可用内置模型或接入云端模型） |

```bash
# 后端
cargo build && cargo test && cargo run -p neomind-cli -- serve

# 桌面 / 前端
cd web && npm install && npm run tauri:dev
```

详见 [开发指南](../developer-guide/1-overview.md)。

## LLM 后端要求

NeoMind 支持四类 LLM 后端，按部署形态选择：

- **内置模型（推荐）**：无需安装 Ollama 或 Docker，向导内一键下载即可。模型选型、内存与磁盘要求见[本地 LLM 与视觉推理要求](#本地-llm-与视觉推理要求)。
- **Ollama**（可选）：已有 Ollama 环境时使用（默认模型 `qwen3.5:4b`）。需要宿主机有足够内存加载模型。
- **llama.cpp**（可选）：自带 llama.cpp server 或直接使用内置运行时，适合自带 GGUF 模型的场景。
- **云端**：支持 **OpenAI / Anthropic 双协议**与 **8 个厂商预设**（OpenAI、Anthropic、DeepSeek、Qwen、GLM、Kimi、MiniMax、Gemini），仅需 API Key 与网络

配置方法见 [配置 LLM 后端](../user-guide/2-configure-llm.md)。

---

*最后更新：2026-12-12*
