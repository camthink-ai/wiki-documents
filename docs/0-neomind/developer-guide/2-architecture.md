---
description: "NeoMind 产品技术架构：crate 布局与依赖、主进程 + 扩展进程隔离模型、事件总线、扩展 FFI ABI、redb 存储层、Tokio 并发与信号量。"
keywords: [NeoMind, 架构, crate, 进程隔离, 事件总线, 存储, Tokio]
tags: [NeoMind, 开发指南]
sidebar_label: "Product Architecture"
---

# 产品架构

本文是 NeoMind 主项目（`camthink-ai/NeoMind`）的技术架构深度参考。读完后你应能定位任何功能在哪一层、哪个 crate，并理解进程与并发边界。

> 面向用户/决策者的非技术架构（产品由哪些部分组成、数据如何流动）见 [产品介绍 — 什么是 NeoMind](../product-overview/1-what-is-neomind.md)。

## 分层视图

```text
┌──────────────────────────────────────────────────────────────┐
│                  Desktop App / Web UI                        │
│                   React 18 + TypeScript                      │
├──────────────────────────────────────────────────────────────┤
│                   Tauri 2.x / Browser                        │
└────────────────────────┬─────────────────────────────────────┘
                         │ REST / WebSocket / SSE
                         ▼
┌──────────────────────────────────────────────────────────────┐
│                        API Gateway                           │
│                     Axum Web Server                          │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────┐ │
│  │ Auth   │ │Devices │ │Automate│ │Messages│ │ Extensions │ │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────────┘ │
└────────────────────────┬─────────────────────────────────────┘
                         │ EventBus (neomind_core::eventbus)
       ┌─────────────────┼─────────────────┬──────────────────┐
       ▼                 ▼                 ▼                  ▼
┌──────────────┐  ┌──────────┐      ┌──────────┐      ┌────────────┐
│ Agent / Chat │  │ Devices  │      │  Rules   │      │ Extensions │
│ (ai-agent +  │  │ (MQTT /  │      │ (JSON)   │      │ (Isolated  │
│  llm-loop)   │  │ Webhook) │      └────┬─────┘      │  Process)  │
└──────┬───────┘  └────┬─────┘           │            └─────┬──────┘
       │               │                 │                  │
       └───────────────┴────────┬────────┴──────────────────┘
                                ▼
                     ┌──────────────────────┐
                     │     redb Storage     │
                     │ (telemetry.redb +    │
                     │  telemetry_shards/)  │
                     └──────────────────────┘
```

## Crate 布局

NeoMind 是一个 Rust workspace（共 **14 个发布 crate**，另加测试 fixture）。每个 crate 有清晰单一的责任：

| Crate | 职责 |
|-------|------|
| **neomind-core** | 核心 trait 与类型：`EventBus`、`DataSourceId`、`LLM` trait、能力探测 |
| **neomind-api** | Axum Web 服务器，HTTP / WebSocket / SSE handler，路由定义集中在 `src/server/router.rs`，并托管 `HostedAiAgentRuntime` |
| **neomind-ai-agent** | V2 自主 Agent 运行时：定时 / 事件驱动的自主 Agent 执行（由 `neomind-api` 中的 `HostedAiAgentRuntime` 托管）、输入采集、持久化与记忆 |
| **neomind-llm-loop** | 共享 LLM 决策与工具调用循环原语（tokenizer、narration guard、文本协议解析） |
| **neomind-agent** | 交互式 AI Chat 与工具层：Chat 会话流式循环（`process_message`）、LLM 后端、工具调用、记忆系统、技能系统 |
| **neomind-devices** | 设备管理：MQTT / Webhook / BLE 适配器、设备注册、命令队列、草稿审批 |
| **neomind-storage** | redb 嵌入式存储：所有 `*.redb` 表与按周遥测分片的 schema 与访问层 |
| **neomind-messages** | 消息通知：7 种外部渠道（webhook/email/telegram/wecom/dingtalk/slack/feishu）+ 应用内消息中心 |
| **neomind-rules** | JSON 规则引擎：解析、执行、事件触发 |
| **neomind-extension-sdk** | 扩展 SDK：`neomind_export!` 宏、capability、动态指标与 `testkit`（公开 API） |
| **neomind-extension-runner** | 扩展进程宿主：独立子进程、FFI 桥、崩溃循环保护与资源限制 |
| **neomind-data-push** | 数据推送：把遥测数据转发到外部 Webhook / MQTT |
| **neomind-cli** | 命令行入口（`neomind` 二进制） |
| **neomind-cli-ops** | CLI 命令实现：每个领域（device/rule/agent/...）一个模块，进程内分发 |

> **Tauri crate 在 workspace 外**：`web/src-tauri/` 是独立 Cargo 项目，通过 `edge_api::start_server()` 调用 neomind-api。改 neomind-api 的 re-export 时要同步检查 Tauri 是否还在用。

## 进程模型

NeoMind 运行时由**两类进程**组成：

### 1. 主进程（`neomind serve`）

唯一进程，承载所有核心功能：

- Axum HTTP / WS / SSE 服务（端口 9375）
- MQTT Broker（端口 1883，内嵌）
- 事件总线
- Agent 执行池
- 规则引擎
- 存储（redb）

### 2. 扩展进程（每个扩展一个）

由 `neomind-extension-runner` 启动并监管：

- 每个扩展独立 OS 进程，进程级隔离
- 扩展动态库（`.so` / `.dylib` / `.dll`）由 runner 进程经 FFI（C ABI）在进程内加载，runner 再通过 stdin/stdout 的 JSON IPC 与主进程通信
- **崩溃不影响主进程**：runner 有崩溃循环保护（自动重启 + 最大重试次数 + 冷却期），达到重试上限后不再自动重启
- Capability 受控：扩展通过 SDK 的 `ExtensionCapability`（含 `Custom` 自定义名）声明所需能力，未声明的能力调用会被拒绝；runner 另对扩展进程施加资源限制（内存 / CPU）

```text
┌─────────────────────────────┐         ┌──────────────────────────────────────┐
│       主进程 (neomind)      │         │   独立子进程 (neomind-extension-runner) │
│  ┌───────────────────────┐  │ stdin/  │                                      │
│  │ IsolatedExtension     │  │ stdout  │  ┌────────────┐   FFI (C ABI)        │
│  │ Manager / Proxy       │◄─┼────────►┼─►│ Runner 桥  ├──────────────► .so / │
│  └───────────────────────┘  │ JSON    │  └────────────┘                .dylib│
│                             │ IPC     │  • Process A (weather)         / .dll│
│                             │         │  • Process B (yolo-video)            │
└─────────────────────────────┘         └──────────────────────────────────────┘
```

## 事件总线

`neomind_core::eventbus` 是组件解耦的神经系统。所有跨模块通信走事件，不直接 import 对方。事件枚举 `NeoMindEvent`（`crates/neomind-core/src/event.rs`）共 **43 个变体**，按域分组：

| 域 | 事件（`NeoMindEvent` 变体） | 典型订阅者 |
|----|------|--------|
| 设备 | `DeviceOnline` / `DeviceOffline` / `DeviceTransportOnline` / `DeviceTransportOffline` / **`DeviceMetric`** / `DeviceCommandResult` / `DeviceDiscovered` | 规则引擎、数据推送、仪表板 WS、自动接入 |
| 规则 | `RuleEvaluated` / `RuleTriggered` / `RuleExecuted` | 消息通知、审计 |
| 告警与消息 | `AlertCreated` / `AlertAcknowledged` / `MessageCreated` / `MessageAcknowledged` / `MessageResolved` | 应用内消息中心、通知渠道、Agent |
| IM | `ImMessageReceived` | IM 桥接会话 |
| Agent | `AgentExecutionStarted` / `AgentThinking` / `AgentDecision` / `AgentProgress` / `AgentExecutionCompleted` / `AgentMemoryUpdated` / `AgentStreamChunk` / `AgentStreamEnd` | 记忆系统、消息通知、Chat SSE |
| LLM 决策回路 | `PeriodicReviewTriggered` / `LlmDecisionProposed` / `LlmDecisionExecuted` | Agent 决策执行 |
| 工具 | `ToolExecutionStart` / `ToolExecutionSuccess` / `ToolExecutionFailure` | Agent 过程展示 |
| 扩展 | `ExtensionOutput` / `ExtensionLifecycle` / `ExtensionCommandStarted` / `ExtensionCommandCompleted` / `ExtensionCommandFailed` | 存储、仪表板 |
| 系统 | `ModelDownloadProgress` / `SystemUpgradeProgress` / `RuntimeUpgradeProgress` / `DashboardUpdated` / `DataChanged` / `UserMessage` / `LlmResponse` / `Custom` | 前端事件流（SSE/WS） |

**订阅语义**：发布订阅模型，多订阅者并行触发，单订阅者内串行处理；订阅者处理过慢时事件会被丢弃（丢弃计数可通过 `/api/metrics` 的 `neomind_eventbus_dropped_total` 观测）——所以订阅者里不要做慢操作，慢活先 `spawn`。

**最核心的一条**：`DeviceMetric` 是"主事件"——设备数据写入（含 MQTT / Webhook / 扩展虚拟指标）都会发布它，规则引擎、数据推送、仪表板 WS 都由它驱动。

<details>
<summary>完整枚举定义</summary>

```rust
// crates/neomind-core/src/event.rs
pub enum NeoMindEvent { /* 43 个变体，见上表；serde 按变体名序列化 */ }
```

以变体名为准：新增事件时同步更新本表。
</details>

## 一次数据写入的生命周期

以「LoRaWAN 温度传感器上报 23.5°C」为例，穿越整个架构的完整路径：

```text
MQTT 消息到达 (rmqtt, :1883)
  → neomind-devices 适配器解析 + 设备匹配（未知设备 → 草稿/自动接入）
  → 写入 neomind-storage（telemetry_shards/YYYY-Www.redb + 兼容 telemetry.redb，秒级时间戳）
  → 发布 NeoMindEvent::DeviceMetric 到事件总线
      ├→ neomind-rules：立即评估所有匹配规则（>30°C → notify 动作）
      ├→ 数据转换（neomind-api automation）：input 解包 → JS 管道 → 派生指标再入库
      ├→ neomind-data-push：匹配推送目标 → 外部 Webhook / MQTT
      └→ 仪表板 WebSocket：实时推送到订阅的图表
```

理解这条路径就能解释大部分行为：为什么规则是"写入即评估"（事件驱动）、为什么转换读的是已入库数据、为什么仪表板不需要轮询。

## 扩展加载时序

`.nep` 从安装到可用的完整序列（`neomind-core/src/extension/loader/isolated.rs`）：

```text
安装：上传/市场下载 → 解包校验（zip 结构 + ABI 3 + 平台二进制）→ 落盘 extensions/<id>/
启动：API spawn → neomind-extension-runner 子进程
  → runner dlopen 平台二进制 → 校验 neomind_extension_abi_version() == 3
  → JSON 桥握手（hello → capabilities → descriptor）
  → 主进程注册扩展指标/命令/组件 → 状态 Running
崩溃：进程退出/挂起（liveness Ping 超时）→ 自动重启（最多 3 次，间隔 5s）
  → 超限 → 状态 Crashed，停止自动重启并经通知渠道告警
```

## 扩展 ABI

扩展用 Rust 写，但**编译产物与主进程是两个二进制**，靠 FFI 桥接：

- `neomind_export!` 宏（在 SDK 里）：把 `Extension` trait impl 自动导出为 C ABI 入口（`extern "C"` 函数，如 `neomind_extension_abi_version` / `neomind_extension_metadata` / `neomind_extension_execute_command_json`）
- 主进程的 isolated loader 启动 `neomind-extension-runner` 子进程 → runner 经 FFI 加载扩展动态库并调用约定入口 → 主进程用 `IsolatedExtensionProxy`（`neomind_core::extension::proxy`）通过 stdin/stdout JSON IPC 包装与扩展进程的全部通信
- 数据用 serde JSON 序列化跨 FFI / IPC 边界（metric、command、配置）

**Capability 系统**：扩展通过 SDK 的 `ExtensionCapability` 枚举声明所需能力（内置 **21 种**，含 `llm_complete` + `Custom(String)` 自定义约定名，如 `network` / `filesystem:read` / `ml-model`），平台在运行时校验每次能力调用，未声明的能力调用会被拒；runner 另对扩展进程施加资源限制（内存上限 / CPU 亲和 / nice 值，见 runner 的 `resource_limits.rs`）。

详细 macro 用法与生命周期见 [Extension SDK](./3-extension-sdk.md)。

## 存储层

NeoMind 用 **redb**（纯 Rust 嵌入式 KV 数据库，类似 lmdb）。所有数据在 `data/` 目录下：

| 表 | 内容 |
|----|------|
| `telemetry.redb` + `telemetry_shards/` | **时序遥测**：兼容历史单库并透明路由按周切分片 `telemetry_shards/YYYY-Www.redb`（紧凑二进制 v1 编码与 Series 目录索引，`O(1)` 过期删片与可选备份） |
| `devices.redb` | 设备注册表（id、name、type、adapter、config） |
| `dashboards.redb` | 仪表板定义（布局、组件配置） |
| `rules.redb` / `rule_history.redb` | 规则定义（JSON 配置、启用状态）与触发历史 |
| `automations.redb` | 自动化定义、数据转换（Transform）与数据推送绑定 |
| `agents.redb` | Agent 定义、执行记录与记忆 |
| `messages.redb` / `channels.redb` | 消息投递记录、告警与通知渠道配置 |
| `sessions.redb` | AI Chat 会话历史 |
| `llm_backends.redb` | LLM 后端配置与活跃后端 |
| `settings.redb` | 系统设置 |
| `users.redb` / `api_keys.redb` | 用户与 API Key |
| `extensions.redb` | 已安装扩展清单 |
| `instances.redb` | 多实例后端注册 |
| `data-push.redb` | 数据推送目标配置与投递日志 |

**运行时子目录**（位于 `data/` 下）：`extensions/`（已安装 `.nep` 扩展包）、`frontend-components/`（社区 Dashboard 组件）、`memory/`（系统记忆 Markdown）、`skills/`（用户自定义技能）与 `logs/`（诊断日志）。

**无外部数据库**。备份 = 停服 + 拷贝 `data/` 目录。迁移到新机器相同路径即可。

存储访问全部经 `neomind-storage` crate 的 repository 模式，不允许其他 crate 直接打开 redb 表。

## 并发与线程模型

**Tokio 异步运行时**，多线程调度器。

**并发上限**（防止雪崩）：

| 信号量 | 上限 | 作用域 |
|--------|------|--------|
| 全局执行信号量 | 10 | 整个主进程同时运行的 Agent 执行数 |
| 每 LLM 后端信号量 | 2 | 同一后端并发请求数（防 429） |
| 工具并发信号量 | 6 | 同时运行的工具调用数 |

**Agent 执行保护（V2 `HostedAiAgentRuntime` / `neomind-ai-agent`）**：

- 执行期由取消/超时守卫（`track_run` / `cancel_guard`）与全局执行信号量保护，防止单次任务无限阻塞
- RAII 守卫：无论 panic / 超时 / drop，运行状态与并发追踪记录都会安全复位，防止 Agent 卡死在 `Executing`
- 调度器跳过的执行（并发上限内未抢到或上一次未完成）不推进 `next_execution`，下一 tick 重试

**WebSocket / SSE**：每个前端连接一个 task，订阅事件总线，断开后自动重连与补数据。

## 关键不变量（写代码时牢记）

- **后端 snake_case / 前端 camelCase**：所有**仪表板（Dashboard）** API 响应必须经 `fromDashboardDTO()`（`web/src/store/persistence/types.ts`）转换。新代码从 API 加载仪表板必须用这个函数。
- **Ollama 用 `/api/chat`**，不是 `/v1/chat/completions`。
- **DataSourceId 格式**：`{type}:{id}:{field}`，解析与生成都在 `neomind-core`。
- **多模态能力层次**：用户覆盖 > 运行时探测 > LiteLLM 注册表 > 启发式 > false（详见 memory 与 `crates/neomind-core/src/llm/registry.rs`）。
- **扩展组件渲染**：不要给 `ComponentRenderer` 加 `mountedRef` 模式（React 18 StrictMode 双挂载会断）；不要在 `renderDashboardComponent` 里包 ErrorBoundary。

## 下一步

- 写扩展 → [Extension SDK](./3-extension-sdk.md) + [扩展开发实战](./7-extension-development.md)
- 加 HTTP API → [REST API 参考](./4-rest-api.md)
- 调代码 → 仓库根目录 `CLAUDE.md`（全局不变量与真相源）与前端规范 `web/DESIGN_SPEC.md`

---

*最后更新：2026-12-12*
