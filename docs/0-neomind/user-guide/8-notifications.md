---
description: "NeoMind 通知与消息完整指南：Messages 与 Channels 双页签实时消息中心（WebSocket 自动刷新）、7 个外部通知渠道、渠道过滤器、Agent V2 三向通知策略联动、CLI（channel-enable/filter/recipients/--url/--param）与 REST API。"
keywords: [NeoMind, 通知, 消息, 消息渠道, webhook, 邮件, telegram, 钉钉, 飞书, 企业微信, slack, 渠道过滤, 通知策略]
tags: [NeoMind, 用户指南]
sidebar_label: "Notifications & Messages"
sidebar_position: 8
---

# 通知与消息

NeoMind 通过**消息系统**把设备告警、规则触发、AI Agent 分析结果、系统事件统一推送到你配置的渠道。所有消息都会先进入**应用内消息中心**，再转发到启用的外部渠道。支持 **7 个外部消息渠道**（Webhook、邮件、Telegram、企业微信、钉钉、Slack、飞书），可同时多渠道分发，并对每个渠道单独配置消息过滤规则。

> 消息系统位于左侧导航的 **Messages**（铃铛图标），包含两个页签：**Messages**（消息中心，浏览并处置历史告警）和 **Channels**（7 类通知渠道配置）。
> 双向对话的 **IM 桥接会话（IM Channels）** 已迁至 **Settings → Devices & Channels → IM Channels**，见 [AI Chat — IM 桥接](./5-ai-chat.md#从-telegram--飞书对话im-桥接)。

## 支持的渠道

| 渠道 | 类型 | 用途 | 鉴权方式 | 可禁用 |
|------|------|------|---------|--------|
| **Webhook** | 通用 HTTP | 转发到任意 HTTP 端点（自建系统、IFTTT、n8n、AlertManager），UI 支持为端点配置鉴权头 | URL + 5 种鉴权（UI 侧配置，转为请求头） | 是 |
| **Email（邮件）** | SMTP | 标准邮件通知 | SMTP 用户名 / 密码 | 是 |
| **Telegram** | Bot API | 海外团队即时通知 | Bot Token | 是 |
| **企业微信（WeCom）** | 群机器人 | 国内企业协作 | 群机器人 Webhook Key | 是 |
| **钉钉（DingTalk）** | 自定义机器人 | 国内企业协作 | Access Token + 加签 | 是 |
| **Slack** | Incoming Webhook | 国际团队协作 | Webhook URL | 是 |
| **飞书（Feishu）** | 自定义机器人 | 国内企业协作 | Hook ID + 加签 | 是 |

:::note
NeoMind **不支持短信（SMS）**。需要短信告警请用 Webhook 渠道对接第三方短信网关（如 Twilio、阿里云短信）。
:::

## 界面概览

### Messages 页签（消息中心，WebSocket 实时刷新）

进入 **Messages** 页面，默认显示消息中心：

<img src="https://resources.camthink.ai/NeoMind/v150/messages-list.png" alt="消息中心列表 — 严重度、状态、分类、来源、实时刷新与操作" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **WebSocket 实时刷新**：后端生成新消息时，列表会自动节流刷新，同时保留当前的筛选条件、页码与展开状态，无需手动刷新浏览器。
- **多维筛选**：点击右上角 **Filter** 打开筛选面板，支持按严重度、状态、分类多选过滤，已激活条件以标签显示在工具栏。

每条消息展示以下核心字段（点击行可查看正文详情与消息链路）：
- **严重度**：`info` / `warning` / `critical` / `emergency`
- **分类**：`alert` / `system` / `business` / `notification`
- **来源**：`device` / `rule` / `telemetry` / `schedule` / `llm` / `system`
- **状态**：`active` / `acknowledged` / `resolved` / `archived` / `false_positive`

### Channels 页签（渠道管理）

切换到 **Channels** 页签查看所有通知渠道：

<img src="https://resources.camthink.ai/NeoMind/v150/messages-channels.png" alt="渠道列表 — 渠道名、类型、状态、统计卡片与操作" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

页面顶部显示统计卡片（总渠道数 / 启用数 / 渠道类型数），下方列出每个渠道，提供 **启用开关**、内联 **Test** 测试按钮，以及操作菜单（View / Edit / Configure Filter / Manage Recipients [仅 Email] / Enable \| Disable / Delete）。

## 配置渠道

点击 **Create** 按钮打开全屏渠道编辑器：

<img src="https://resources.camthink.ai/NeoMind/v150/messages-channel-create.png" alt="渠道编辑器 — 左侧 7 种渠道类型选择，右侧对应配置表单" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

编辑器采用**左右分栏**布局：左侧边栏列出 **7 种渠道类型**点击切换，右侧表单显示当前选中类型的配置字段（所有渠道共用唯一标识符 **Name** 与 **Enabled** 开关）。

> 渠道只负责**外部转发**；无论是否配置外部渠道，所有消息都会保存在应用内消息中心（Messages 页签），可在 Web UI 右上角铃铛查看。

### 各渠道配置字段要点

| 渠道 | 关键配置字段 | 说明 |
|------|-------------|------|
| **Webhook** | `URL`、`Authentication`（`none` / `bearer` / `basic` / `apikey` / `custom`）、`Headers`、`Timeout (secs)` | 以 `POST` 推送；UI 鉴权选项在保存时自动转为 HTTP 请求头 |
| **Email** | `SMTP Server`、`SMTP Port`（默认 `587` STARTTLS / `465` SSL）、`Username`、`Password`、`From Address` | 保存后通过操作菜单 **Manage Recipients**（或 `neomind message channel-recipients`）单独增删收件人 |
| **Telegram** | `Bot Token`（来自 `@BotFather`）、`Chat ID` | 私聊为纯数字用户 ID，群组通常以 `-` 开头（如 `-1001234567890`） |
| **企业微信（WeCom）** | `Key` | 群机器人 Webhook URL 中 `key=` 后的参数值（**非完整 URL**） |
| **钉钉（DingTalk）** | `Access Token`、可选 `Secret`（加签密钥） | 强烈建议启用加签，NeoMind 按钉钉协议追加 `timestamp` 与 `sign` |
| **Slack** | `Webhook URL` | 形如 `https://hooks.slack.com/services/T000/B000/XXXX` 的完整地址 |
| **飞书（Feishu）** | `Hook ID`、可选 `Secret`（签名校验密钥） | `open.feishu.cn/open-apis/bot/v2/hook/` 后的 UUID（**非完整 URL**） |

### 测试渠道

保存后在渠道列表点击 **Test**，NeoMind 会发送测试消息并做**语义错误检测**（如检查飞书/钉钉 `code != 0`、Telegram `ok: false`），内联显示成功或具体失败原因。

## 渠道过滤器

在渠道操作菜单点击 **Configure Filter**，可按三组条件过滤转发到该渠道的消息（均留空表示接收全部）：

1. **Source Types（来源类型）**：`device`、`rule`、`telemetry`、`schedule`、`llm`、`system`
2. **Categories（分类）**：`alert`、`system`、`business`、`notification`（及扩展自定义分类）
3. **Minimum Severity（最低严重度）**：`info` / `warning` / `critical` / `emergency`

:::warning 未配置过滤器 = 接收所有消息
新建规则的通知默认会进入所有已启用的渠道，建议为邮箱、企业群等人工渠道设置 `min_severity` 做分级路由。
:::

## 触发通知的方式

### 1. 规则引擎触发（最常用）

在 [自动化规则](./7-automation-rules.md) 中配置 `notify` 动作：

```json
{ "type": "notify", "message": "sensor-01 温度 {value}°C 已超过阈值 30°C", "severity": "critical" }
```

### 2. AI Agent V2 三向通知策略

在 [AI Agent（V2）](./6-ai-agent.md) 编辑器第 3 步中，通过 Agent 的通知策略绑定目标渠道并精确控制触发时机（编辑器会同步展示各渠道的就绪状态）：

- **`on_complete`**：每次运行完成均通知
- **`on_alert`**：仅当判定满足告警条件（且关联的输入证据充分）时通知
- **`on_failure`**：运行失败时通知

此外，当 Agent 的工具权限开启了 `message` 或 `shell` 工具时，Agent 也可以在推理过程中主动调用消息工具发送通知。

### 3. AI Chat 手动触发

直接在 [AI Chat](./5-ai-chat.md) 中说「发一条飞书消息告诉组里 3 号机离线了」，LLM 会调用消息工具。

### 4. 系统事件

设备掉线、扩展崩溃循环保护停止、存储告警等系统级事件会自动进入消息中心并按渠道过滤器转发。

## 消息生命周期

消息包含 4 个主流程状态及误报标记：

```
active → acknowledged → resolved → archived
```

| 状态 | 说明 | 操作 |
|------|------|------|
| **Active（活动）** | 新消息，待处理 | 自动进入 |
| **Acknowledged（已确认）** | 运维人员已知悉，正在处理 | 点 **Acknowledge** |
| **Resolved（已解决）** | 问题已修复 | 点 **Resolve** |
| **Archived（已归档）** | 归档保留，不再活跃 | 点 **Archive** |
| **False Positive（误报）** | 告警质量标注（不在主流程内） | 点 **标记误报**（`POST /api/messages/{id}/false-positive`） |

## CLI 管理

NeoMind CLI 提供完整的 `message` 子命令管理消息、渠道、过滤器与邮件收件人：

```bash
# 列出最近 20 条消息（支持 --severity / --status 过滤）
neomind message list --limit 20
neomind message get <message_id>

# 发送系统消息 / 确认已读 / 删除
neomind message send --title "测试告警" --body "手动创建的测试消息" --severity warning
neomind message read <message_id>
neomind message delete <message_id>

# 查看渠道与各类型 schema
neomind message channel-list
neomind message channel-types
neomind message channel-type-schema feishu

# 创建渠道方式 A：--url 简写自动选为 webhook 类型
neomind message channel-create --name ops-hook --url https://api.example.com/alerts

# 创建渠道方式 B：可重复 --param k=v（免去 shell JSON 引号转义）
neomind message channel-create --name ops-tg --type telegram \
  --param token=123456:ABCdef --param chat_id=-1001234567890

# 创建渠道方式 C：完整 --config JSON
neomind message channel-create --name ops-feishu --type feishu \
  --config '{"hook_id":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx","secret":"secxxxxxxxx"}'

# 更新渠道（支持位置参数或 --name，与 --param k=v / --config）
neomind message channel-update ops-hook --param timeout_secs=15

# 单独启停渠道
neomind message channel-enable ops-feishu
neomind message channel-disable ops-feishu

# 查看或配置渠道过滤器
neomind message channel-filter ops-feishu
neomind message channel-filter ops-feishu --min-severity critical --source-types rule,agent
neomind message channel-filter ops-feishu --clear

# 管理 Email 渠道收件人
neomind message channel-recipients ops-email
neomind message channel-recipients ops-email --add oncall@example.com --remove old@example.com

# 测试 / 删除渠道
neomind message channel-test ops-feishu
neomind message channel-delete ops-feishu
```

## REST API

所有功能均可通过 HTTP API 调用（默认端口 9375）：

<details>
<summary>REST API 完整示例</summary>

```bash
# 列出 / 创建消息
curl http://localhost:9375/api/messages?limit=20 -H "X-API-Key: $NEOMIND_API_KEY"
curl -X POST http://localhost:9375/api/messages \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" \
  -d '{"title":"高温告警","message":"sensor-01 温度 35°C 超阈值","severity":"critical","category":"alert","source_type":"rule"}'

# 列出 / 创建渠道
curl http://localhost:9375/api/messages/channels -H "X-API-Key: $NEOMIND_API_KEY"
curl -X POST http://localhost:9375/api/messages/channels \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" \
  -d '{"name":"ops-webhook","channel_type":"webhook","url":"https://api.example.com/alerts","headers":{"Authorization":"Bearer xxx"},"timeout_secs":30,"enabled":true}'

# 启用 / 禁用 / 测试 / 过滤 / 收件人
curl -X PUT http://localhost:9375/api/messages/channels/ops-webhook/enabled \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" -d '{"enabled": false}'
curl -X POST http://localhost:9375/api/messages/channels/ops-webhook/test -H "X-API-Key: $NEOMIND_API_KEY"
curl -X PUT http://localhost:9375/api/messages/channels/ops-webhook/filter \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" \
  -d '{"source_types":["rule"],"categories":["alert"],"min_severity":"warning"}'
curl -X POST http://localhost:9375/api/messages/channels/ops-email/recipients \
  -H "X-API-Key: $NEOMIND_API_KEY" -H "Content-Type: application/json" -d '{"email":"ops@example.com"}'
curl -X DELETE http://localhost:9375/api/messages/channels/ops-email/recipients/ops@example.com -H "X-API-Key: $NEOMIND_API_KEY"

# 确认消息 / 删除渠道
curl -X POST http://localhost:9375/api/messages/<message_id>/acknowledge -H "X-API-Key: $NEOMIND_API_KEY"
curl -X DELETE http://localhost:9375/api/messages/channels/ops-webhook -H "X-API-Key: $NEOMIND_API_KEY"
```

</details>

## 发送与去重

消息创建后即固定保存在消息中心；随后对**每个启用的渠道**发送一次（先过该渠道过滤器）：
- **有限重试**：渠道发送失败会自动重试最多 **3 次**（1s / 2s 短退避）；需要完整指数退避与投递日志的数据转发请用[数据推送](./7c-data-push.md)。
- **60 秒去重窗口**：规则触发消息以「规则身份 + 严重度」为去重键，其余消息以「标题 + 来源 + 严重度」在 60 秒内去重，避免刷屏。
- **语义错误检测**：自动校验目标响应体，HTTP 200 但语义失败同样判为失败。
- **渠道原生富文本排版（`v1.5.0+`）**：飞书自动渲染交互式 Markdown 卡片（含主题色状态栏与元信息脚标），Slack 输出 Block Kit 结构化区块，Email 输出样式化 HTML，Telegram / 企微 / 钉钉输出精简后的 Markdown/结构化文本，不再夹杂冗长固定系统前缀。

## 典型场景

### 场景 1：关键告警多渠道冗余

- **邮件渠道**：`min_severity = critical`，收件人 `oncall@example.com`
- **飞书渠道**：`min_severity = critical`，加签启用
- **Webhook 渠道**：转发到 AlertManager 做二次路由

### 场景 2：分级通知

| 渠道 | 过滤器 | 用途 |
|------|--------|------|
| 邮件 | `min_severity = warning` | 运维邮件列表 |
| 飞书 | `min_severity = critical` | 24/7 运维群 |
| Slack | `source_types = ["llm"]` | Agent 分析结果频道 |
| Webhook | `categories = ["alert"]` | 转发到监控大盘 |

### 场景 3：仅应用内通知

不创建任何外部渠道，所有消息保存在应用内消息中心，通过右上角铃铛与 Messages 页签查看。

## 与其他模块联动

| 模块 | 说明 |
|------|------|
| [自动化规则](./7-automation-rules.md) | `notify` 动作触发消息，按渠道过滤器路由 |
| [AI Agent](./6-ai-agent.md) | Agent V2 通过通知策略（`on_complete` / `on_alert` / `on_failure`）绑定通知渠道 |
| [AI Chat（IM 桥接）](./5-ai-chat.md#从-telegram--飞书对话im-桥接) | 双向 IM 对话桥接在 **Settings → Devices & Channels → IM Channels** 配置 |
| [设备管理](./3-onboard-device.md) | 设备上线 / 离线 / 数据异常自动触发消息 |
| [扩展管理](./9-extensions.md) | 扩展崩溃等系统事件进消息中心 |
| [数据推送](./7c-data-push.md) | 数据推送负责数据流；消息系统负责告警流 |

---

*最后更新：2026-12-14*
