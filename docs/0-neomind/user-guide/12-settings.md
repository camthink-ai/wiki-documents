---
description: "NeoMind 系统设置指南：按四大分组（General、AI & Capabilities、Devices & Channels、System & Data）逐项详解 11 个设置面板。"
keywords: [NeoMind, 系统设置, 通用与网络, 实例管理, Agent 与记忆, 联网搜索, 扩展, 设备策略, IM 渠道, 数据保留, 备份计划, 诊断数据, 关于]
tags: [NeoMind, 设置]
sidebar_label: "Settings"
---

# 系统设置

点击侧边栏底部的 **Settings** 打开全屏分类设置面板（支持 `⌘K` 即时搜索与自动保存标识），按四大分组、11 个面板组织：

- **General**：`General & Network`、`Instances`
- **AI & Capabilities**：`LLM Backends`、`Agent & Memory`、`Web Search`、`Extensions`
- **Devices & Channels**：`Device Connections`、`Device Policy`、`IM Channels`
- **System & Data**：`Data & Maintenance`、`About`

<span id="偏好设置preferences" />

:::note 非管理员只读提示
系统级配置（时区、Agent 默认参数、数据保留与备份等）仅管理员可修改；非管理员账号（`user` / `viewer`）进入受限页签时会看到只读横幅，且 **Web Search** 与扩展市场源仅对管理员可见。用户账号与角色管理请通过 `POST /api/users` API 或 `neomind user ...` CLI 进行（UI 中无用户管理页）。
:::

---

## General

### 通用与网络

<img src="https://resources.camthink.ai/NeoMind/v150/settings-general.png" alt="系统设置 — 通用与网络（主题、语言、时间格式、系统时区、局域网访问与引导向导）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| 区块 | 界面设置项 | 说明 |
|------|------------|------|
| **Appearance & Language** | **Theme** | 在 `Light`、`Dark`、`System` 间即时切换 |
| **Appearance & Language** | **Language** | 切换 `简体中文` / `English`，即时生效 |
| **Time & Timezone** | **Time Format** | 选择 `24h` 或 `12h` |
| **Time & Timezone** | **System Timezone** | **cron 调度与所有时间计算均使用此时区**，下方提供实时时钟预览（仅管理员可修改） |
| **Desktop LAN Access**（仅桌面端） | **Allow LAN devices to connect** | 控制内嵌 HTTP 与 MQTT Broker 监听 `0.0.0.0`（局域网可达）或仅绑定 `127.0.0.1`（本机回环）；修改后点击 **Restart Now** 重启生效 |
| **Getting Started** | **Open Guide** | 重新打开四步首次配置向导，随时补配 LLM 后端或设备接入 |

### 实例管理

<img src="https://resources.camthink.ai/NeoMind/v150/settings-instances.png" alt="系统设置 — 实例管理（多服务器连接、延迟测试与切换）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

在一个客户端中管理本地实例与多台远程 NeoMind Server：

- **添加 / 编辑远程实例**：填写名称、`URL`（`http://` 或 `https://`）与可选 `API Key`（保存前自动调用 `/api/auth/verify` 校验）。
- **连通性测试**：点击行尾测试按钮探测目标实例的在线状态与延迟（`online` / `offline` 圆点指示）。
- **快速切换**：点击任意实例卡片即可切换当前服务器，侧边栏状态同步更新（处于远程视图时，实例列表编辑会被锁定并显示横幅提示）。

---

## AI & Capabilities

### LLM 后端

<img src="https://resources.camthink.ai/NeoMind/v150/settings-llm-list.png" alt="系统设置 — LLM 后端（内置模型、Ollama、llama.cpp 与 Cloud AI）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

统一管理内置本地模型（`Spark-X2.6` / `LFM3` / `Qwen3.5` / `MiniCPM-V` 等）、Ollama、自托管 llama.cpp 与 Cloud AI 云端后端，并支持查看与升级推理运行时（llama.cpp / RKNN3 NPU）。完整配置见 **[配置 LLM 后端](./2-configure-llm.md)**。

### Agent 与记忆

<img src="https://resources.camthink.ai/NeoMind/v150/settings-ai-memory.png" alt="系统设置 — Agent 与记忆（对话深度、轮次预算、压缩模型、长期记忆与高级运行时配额）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

为 AI Chat 与新建 Agent 提供全局默认值（单个 Agent 可在编辑器中覆盖）：

**1. 对话与上下文压缩（Chat & Compaction）**

| 界面设置项 | 默认值 | 说明 |
|------------|--------|------|
| **Chat History Depth** | `50` | AI Chat 对话携带的历史轮数（可选 `10 / 20 / 30 / 50 / 100 / 200`） |
| **Chat Turn Time Budget** | `30 分钟`（`1800 秒`） | 单次交互轮次（含多轮工具调用）的总时钟预算（可选 `5m / 10m / 20m / 30m / 1h / 2h`）；超时后自动进入强制总结，确保返回文本答复 |
| **Default Thinking** | `Auto` | `Auto`（跟随模型能力）/ `On` / `Off` |
| **Compaction Model** | `Session model` | 上下文接近上限时用于总结会话历史的模型。默认 `Session model` 使用当前会话模型；可改用更小更快的实例（不可用时自动回退） |

**2. 长期记忆（Long-term Memory）**

| 界面设置项 | 默认值 | 说明 |
|------------|--------|------|
| **Enabled** | 开启 | 开关长期记忆存储与周期总结；记忆文件可在 [AI Agent → Memory](./6-ai-agent.md) 查看与编辑 |
| **Summary LLM Backend** | `Active backend` | 定期提炼长期记忆的 LLM 实例，默认跟随当前活跃后端 |

**3. 高级运行时与记忆配额（Advanced Runtime & Memory Quotas，可折叠面板）**

展开后可调整两组底层参数：

- **Execution & Sampling**：
  - **Max Rounds**：`30`（可选 `10 / 20 / 30 / 40 / 50`，单次 Agent 执行最多工具调用轮数）
  - **Tool Concurrency**：`6`（后端默认 `6`，可选 `2 / 4 / 6 / 8 / 12 / 16`）
  - **Execution Timeout**：`300 秒`（`5 分钟`，计划型 Agent 单次执行超时上限）
  - **Default Temperature / Top-P**：后端默认 `0.3` / `0.7`（可在前端 `0.1–1.0` / `0.5–1.0` 间调整；具体模型可单独覆盖）
- **Memory Quotas & Intervals**：
  - `USER.md` 字符上限：默认 `2000`（范围 `500–10000`）
  - `KNOWLEDGE.md` 字符上限：默认 `3000`（范围 `500–20000`）
  - `PROCEDURES.md` 字符上限：默认 `3000`（范围 `500–20000`）
  - **Temp File TTL**：默认 `7` 天（范围 `1–30` 天）
  - **Refresh Interval**：资源清单刷新间隔，默认 `10 分钟`（`600 秒`）
  - **Summary Interval**：周期总结间隔，默认 `2 小时`（`7200 秒`）

### 联网搜索（仅管理员）

<img src="https://resources.camthink.ai/NeoMind/v150/settings-web-search.png" alt="系统设置 — 联网搜索（6 种 Provider 模式、加密 Key 管理与在线测试）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

仅管理员可见，用于为 Agent 与 AI Chat 提供联网搜索能力：

- **6 种 Provider 模式**：`Auto`（自动选择已配凭据的引擎）、`Bocha`、`Tavily`、`Brave Search`、`SearXNG`、`Disabled`。
- **加密密钥管理**：Bocha（`sk-...`）、Tavily（`tvly-...`）、Brave（`BSA...`）的 API Key 均加密存储：
  - 列表展示脱敏提示与状态徽章（`Configured` / `Unsaved` / `Will clear`）
  - 清除密钥后，在点击 **Save** 前可点击 **Undo Clear** 撤销
- **SearXNG 与 SSRF 防护**：支持自建 SearXNG 地址（如 `http://127.0.0.1:8080` 或局域网地址）：
  - 仅允许 `http` / `https` 协议
  - 拒绝内嵌凭据、查询参数（`?`）、片段（`#`）及云元数据/链路本地地址（`169.254.169.254`、`fe80::`、`100.100.100.200`、`0.0.0.0`）
- **实时测试（Test Search）**：点击 **Test Search** 直接用当前表单草稿发送 `"NeoMind"` 测试检索，返回命中引擎、结果条数、耗时（ms）与示例标题。

### 扩展

<img src="https://resources.camthink.ai/NeoMind/v150/settings-extensions.png" alt="系统设置 — 扩展管理（搜索、上传 .nep 包与扩展市场）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

自 `v1.5.0` 起，扩展管理由一级侧边栏移入 **Settings → AI & Capabilities → Extensions**（访问 `/extensions` 会自动跳转）。支持搜索、刷新状态、点击 **Upload** 上传 `.nep` 本地包或从 **Marketplace** 一键安装。完整说明见 **[扩展管理](./9-extensions.md)**。

---

## Devices & Channels

### 设备连接

<img src="https://resources.camthink.ai/NeoMind/v150/settings-device-connections.png" alt="系统设置 — 设备连接（内置 MQTT Broker、外部 Broker 与 Webhook）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

管理内置 MQTT Broker（端口 `1883`，支持 TLS 证书下载与认证凭据）、外部 MQTT Broker 连接、Webhook 入口及连接状态统计。详见 **[设备接入](./3-onboard-device.md)**。

### 设备策略

<img src="https://resources.camthink.ai/NeoMind/v150/settings-device-policy.png" alt="系统设置 — 设备策略（自动接入、采样数、草稿保留与离线超时）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| 界面设置项 | 默认值 | 可选范围与说明 |
|------------|--------|----------------|
| **Auto-Onboarding** | 开启 | 开启后，未知设备数据自动进入待审批列表并生成设备类型建议；关闭后直接丢弃未知设备数据 |
| **Max Samples** | `10` | `1–100`；每个待审批草稿最多采集的样本条数，用于推断字段结构 |
| **Draft Retention** | `1 天` | `1h / 6h / 12h / 1d / 3d / 7d`；超期未审批草稿自动清理 |
| **Default Offline Timeout** | `5 分钟` | `1m / 2m / 5m / 10m / 30m`；新设备多久无数据上报判为离线（仅管理员可修改） |

### IM 渠道

<img src="https://resources.camthink.ai/NeoMind/v150/settings-im-channels.png" alt="系统设置 — IM 渠道（Telegram 与飞书机器人配置、配对邀请与会话重置）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

将即时通讯机器人接入 NeoMind AI Chat，当前支持两大平台：

- **Telegram**：配置 `bot_token` 与可选的 `api_base`（自建代理或反向代理）。
- **飞书 / Lark**：配置 `app_id`、`app_secret` 与可选的 `domain`。
- **配对与会话管理**（在渠道详情页统一完成）：
  - 生成绑定邀请码或二维码（聊天中发送 `/start <邀请码>` 即可绑定）
  - 管理已连接会话白名单（Connected Chats），支持点击 **Reset Session** 重置指定会话
  - 完整步骤见 **[AI Chat — IM 桥接](./5-ai-chat.md#从-telegram--飞书对话im-桥接)**

---

## System & Data

### 数据与维护

<img src="https://resources.camthink.ai/NeoMind/v150/settings-data-maintenance.png" alt="系统设置 — 数据与维护（数据保留、遥测存储占用、备份计划、扩展市场源与诊断日志）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

#### 数据保留

| 界面设置项 | 默认值 | 说明 |
|------------|--------|------|
| **Auto Cleanup** | 开启 | 按保留策略定期物理删除过期数据 |
| **Default Retention** | `30 天` | 数值型遥测数据保留时长：`never`（永久）/ `12h` / `1d` / `3d` / `7d` / `30d` / `90d` |
| **Image Retention** | `3 天` | 设备图片/二进制数据保留时长（选项同上） |
| **Session Retention** | `never`（永久） | `session_retention_hours`；设定后每小时清理一次超期 AI Chat 会话，防止 `sessions.redb` 无限增长 |
| **System Metrics Retention** | `14 天` | 30 秒采样器采集的主机系统指标（`system:*`）保留时长：`7d` / `14d` / `30d` / `never` / `Disabled`（`0` 关闭持久化） |
| **Telemetry Storage** | 实时统计 | 实时展示遥测总占用、周分片（`telemetry_shards/YYYY-Www.redb`）数量/大小/周跨度，以及历史 `telemetry.redb` 大小 |
| **Cleanup Now** | — | 立即执行一次过期数据清理并刷新存储占用统计 |

:::warning 保留即物理删除
所有保留策略（包括会话保留）生效后，超出时长的数据会被**物理删除且不可恢复**。重要数据请先导出或配合下方自动备份使用。
:::

#### 备份计划

| 界面设置项 | 默认值 | 说明 |
|------------|--------|------|
| **Backup Enabled** | 开启 | 开关自动定时备份 |
| **Interval** | `1 天` | `6 小时 / 12 小时 / 1 天 / 2 天 / 7 天`（初始值可用环境变量 `NEOMIND_BACKUP_INTERVAL_SECS` 设定） |
| **Keep** | `3` | `1 / 2 / 3 / 5 / 7 / 14`（初始值可用环境变量 `NEOMIND_BACKUP_KEEP` 设定） |
| **Include telemetry** | **关闭** | 自 `v1.4.8` 起默认关闭，保持备份轻量；开启后（`v1.5.0+`）增量备份已封存周分片（`telemetry_shards/`）及未过期的 `telemetry.redb`，跳过当前活跃周分片 |
| **Last backup & Back up now** | — | 显示最近一次备份时间与总大小；管理员可点击 **Back up now** 立即备份 |

备份目录结构与手动恢复方法见 **[故障排查 — 如何备份](./10-troubleshooting.md#如何备份)**。

#### 扩展市场源

默认从 GitHub（`raw.githubusercontent.com`）拉取扩展市场索引，仅管理员可见：

- **镜像切换**：受限网络可切换为镜像地址（如 `https://ghfast.top/https://raw.githubusercontent.com/camthink-ai/NeoMind-Extensions`），保存后下一次请求立即生效，无需重启；点击 **Reset** 恢复默认源。
- **配置优先级**：**UI 保存的设置 &gt; 环境变量 `NEOMIND_EXTENSION_MARKET_URL` &gt; 内置默认**（已设环境变量时，UI 保存会覆盖它）。
- **安全校验**：切换镜像后，扩展包的 SHA-256 完整性校验仍按镜像产物严格执行。

#### 诊断数据

自 `v1.5.0` 起，运行日志打包下载由 **About** 移至此处：选择时间范围（**Today** `1 天` / **Last 3 days** `3 天` / **Last 7 days** `7 天`），点击 **Download Logs** 即可下载服务运行日志 `.zip` 诊断压缩包。

### 关于

<img src="https://resources.camthink.ai/NeoMind/v150/settings-about.png" alt="系统设置 — 关于（版本号、Copy Info、检查更新、Host Resources 与 NeoMind Runtime & Storage）" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **版本摘要与在线升级**：
  - 顶部概览卡展示当前版本号、平台架构与摘要统计（Platform / Uptime / CPU Cores / Memory），右上角提供 **Copy Info**（一键复制诊断环境信息）与 **Check for Updates**（检查并触发更新）。
  - 桌面端（Tauri）支持内置 OTA 自动升级；Linux 浏览器部署（仅管理员）支持一键在线自升级（覆盖 `install.sh` 的 **systemd** 辅助单元及有写权限的独立非 systemd 宿主）；Docker 环境展示 `docker compose pull && docker compose up -d` 升级指令。
- **Host Resources（每 5 秒刷新）**：CPU（含温度）、内存与已用/可用分布、各挂载磁盘使用率进度条，以及双列排版网卡列表（IP 与实时/累计 RX/TX 流量）与 GPU 显存详情。
- **NeoMind Runtime & Storage**：
  - 展示进程常驻内存（及占比）、CPU 占用（单核百分比）、线程数（Linux）与进程运行时长。
  - 展示 **Data Directory** 路径与总占用：仅在启动时扫描一次，之后通过卡片右上角手动刷新按钮重算，避免后台轮询引起 I/O 抖动。
- **Project Info**：Apache-2.0 开源协议、GitHub 仓库、CamThink 官网与在线 Wiki 文档入口。

---

## 下一步

- [故障排查](./10-troubleshooting.md) — 遇到异常时先从这里定位
- [CLI 与 API Key](./11-cli-api-keys.md) — 通过命令行与脚本自动化同一套能力

---

*最后更新：2026-12-14*
