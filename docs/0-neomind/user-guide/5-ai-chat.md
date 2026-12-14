---
description: "NeoMind AI Chat 使用指南：内置引擎与紧凑模型选择器、@ 引用与 / 技能斜杠、8 图多模态与伴生 VLM 回退、全套工具（含 web_search 与文件/图像编辑）、RBAC 权限、结构化附件侧边检查器、批量删除确认卡与技能工作流。"
keywords: [NeoMind, AI Chat, 自然语言, 多模态, 内置引擎, 模型选择器, "@引用", "/技能", 侧边检查器, RBAC, Skills]
tags: [NeoMind, 用户指南]
sidebar_label: "AI Chat"
---

# AI Chat 对话

AI Chat 是 NeoMind 的会话式接口——你用自然语言告诉它想做什么，LLM 理解意图、调用工具、返回结果。它既能查询设备状态，也能创建规则、搭建仪表板、读写工作区文件、编辑图像与触发通知。

它解决的问题是：**你不需要记住任何 CLI 命令、API 路径或界面操作路径**。「查一下机房温度、超过 35 度建个告警规则」这样的需求，过去要分别去设备页、规则页操作，现在一句话即可——因为 Chat 背后接的是与 CLI、API 完全同一套工具体系（见[内置工具一览](#内置工具一览)）。

## 前置条件

- 已配置至少一个 [LLM 后端](./2-configure-llm.md)（NeoMind 内置引擎 Built-in Engine、Ollama / llama.cpp 或云端模型）
- 已接入至少一台 [设备](./3-onboard-device.md)（否则 Chat 只能做通用问答与主机工作区操作）
- 账号角色为 **User** 或 **Admin**：
  - `Viewer` 只读账号禁止发送消息或建立对话 WebSocket
  - `shell`、`file_*`、`image_edit` 等宿主机工具仅 **Admin** 可用

## 界面概览

点击左侧导航的 **AI Chat**（对话图标）进入会话界面：

<img src="https://resources.camthink.ai/NeoMind/v150/chat-empty-guide.png" alt="AI Chat 主界面 — 会话列表、欢迎页、推荐问题、输入框" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

界面分为三个区域：

| 区域 | 说明 |
|------|------|
| **左侧 · 会话列表** | 管理多个会话（新建 / 切换 / 搜索 / 重命名 / 删除）。每个会话独立上下文 |
| **中间 · 对话区** | 显示对话消息、可折叠轮次执行时间线、结构化回复附件、AI 回复（桌面端点击附件可展开右侧分栏检查器） |
| **底部 · 输入区** | 图片上传（最多 8 张）、`@` 实体引用与 `/` 技能调用、紧凑模型选择器、上下文用量环与发送按钮 |

新会话初始页面会显示**推荐问题**（如"Check current online device status"），点击即可快速发起对话，无需手打。

## 可折叠执行时间线与工具调用机制

当你发送消息后，AI 不是直接回答——它会**理解意图 → 选择工具 → 执行 → 整合结果**。整个过程以**按轮次组织的可折叠执行时间线**呈现：

<img src="https://resources.camthink.ai/NeoMind/v150/chat-conversation.png" alt="AI Chat 对话 — 可折叠执行时间线与结构化回复" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

1. **理解意图与思维链**：AI 回复上方会显示可折叠的「Thinking process」摘要，可按需展开查看推理轮次与细节。
2. **可折叠执行时间线**：每一轮工具调用（如执行 `device list`）都会以紧凑时间线条目呈现状态（成功绿色 ✓ / 失败红色），点击可展开查看调用参数与原始输出摘要，避免长工具输出淹没正文。
3. **整合回答与结构化附件**：基于工具返回的数据生成自然语言回复，并在回复下方挂载**结构化附件卡片**（见下文 [结构化附件与 Side-Inspector v2](#结构化回复附件与-side-inspector-v2)）。

:::note 多轮工具调用上限
复杂请求可能涉及多轮工具调用（默认上限 30 轮，超时可在 **Settings → AI & Capabilities → Agent & Memory** 中调整）。
:::

## `@` 内联引用与 `/` 斜杠技能工作流

在输入框中，NeoMind 提供两个高效率交互入口（也可直接点击工具栏上的 `@` / `/` 按钮触发）：

<img src="https://resources.camthink.ai/NeoMind/v150/chat-mentions-skills.png" alt="AI Chat 输入框 — @ 内联引用与 / 斜杠技能选择器" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### `@` 内联实体引用

输入 `@`（或点击 `@` 图标）弹出实体选择器，支持按类型过滤并搜索平台内的设备、扩展、规则、数据转换、Agent、仪表板等对象。选中后对象会以芯片形式嵌入句中（如 `检查 @客厅温湿度传感器 最近 24 小时峰值`），发送时后端自动解析准确 ID 与上下文，避免同名设备产生歧义。

### `/` 斜杠技能单次注入（Single-Shot Workflow）

输入 `/`（或点击 `/` 图标）打开技能面板（包含 **All / User / Builtin** 分类筛选以及「新建 Skill」直达入口）。选中某个 Skill 后，它会以单次激活标签附着在输入框上方：

- 发送该条消息时自动注入对应操作指引（SOP）与提示词
- 本轮对话结束后自动释放，不会影响后续无关对话

## 结构化回复附件与 Side-Inspector v2

当 AI 在回答中查询、创建或修改了设备、规则、仪表板、Agent、Skill 或工作区文件时，回复正文的下方会自动展示分层级的**结构化附件卡片（Structured Reply Attachments）**：

- **实体卡片**：显示实体类型徽章、名称、操作标签（已创建 / 已更新 / 已检查等）与一键**引用到聊天（`@`）**按钮
- **桌面端 Side-Inspector v2 分栏检查器**：点击任意附件卡片，对话页右侧滑入分栏检查器（移动端打开全屏弹窗），查看设备指标、规则条件或 Agent 状态
- **工作区文件预览与下载（仅 Admin）**：`file_read` / `file_write` / `file_edit` / `image_edit` 附件支持直接在检查器中预览文本、复制或下载文件

## 交互式批量删除确认卡

当你要求 AI 批量删除多个资源（例如「删除所有测试设备」或「清理这 5 条旧规则」）时，系统安全护栏会在对话区底部弹出**交互式批量删除确认卡**：

- 清晰列出待删除的每一项资源
- 由你手动点击**确认删除**或**取消**，防止 AI 误删重要资产

## 内置工具一览

AI Chat 可调用的工具分三类：**领域工具**（覆盖 NeoMind 各功能模块）、**通用内置工具**（含记忆 / 技能 / 视觉 / 搜索 / 宿主机文件与图像编辑）以及**扩展工具**（由已安装的扩展注册）。

| 工具 | 类别 | 权限要求 | 能做什么 | 典型参数 / 说明 |
|------|------|---------|---------|---------------|
| `device` | 领域工具 | User / Admin | 设备列表、查最新遥测、查历史、下发控制指令、写指标 | `{"action":"latest","device_id":"sensor-01"}`、`control`、`history` |
| `rule` | 领域工具 | User / Admin | 创建 / 启用 / 禁用 / 解释 / 删除自动化规则 | `{"action":"create","json":"<规则 JSON>"}` |
| `agent` | 领域工具 | User / Admin | 预览计划 / 创建 / 查看 / 试运行 / 触发 AI Agent | `{"action":"list"}`、`plan-preview`、`invoke` |
| `message` | 领域工具 | User / Admin | 发送站内消息 / 告警、管理通知渠道 | `{"action":"send","title":"高温告警","content":"3号机 38°C"}` |
| `transform` | 领域工具 | User / Admin | 创建 / 校验 / 管理数据转换 | `{"action":"list"}`、`{"action":"create","js_code":"..."}` |
| `push` / `dashboard` / `extension` / `system` | 领域工具 | User / Admin（部分配置仅 Admin） | 数据推送、仪表板与快照、扩展管理、系统信息等 | 按 action + 参数 |
| `shell` | 内置宿主机工具 | **仅 Admin** | 直接执行任意 `neomind <域> <动作>` CLI 命令 | `{"command":"neomind device list"}` |
| `file_read` | 内置宿主机工具 | **仅 Admin** | 分窗读取宿主机常规文本文件与目录（受敏感密钥黑名单保护，也支持读取 `$cached:` 大输出句柄） | `path`、`query`、`offset` |
| `file_write` | 内置宿主机工具 | **仅 Admin** | 在允许的工作区目录写入文本文件（禁止写入二进制图片，支持 `expected` 防并发覆盖） | `path`、`content` |
| `file_edit` | 内置宿主机工具 | **仅 Admin** | 对文本文件做精确字符串替换编辑（支持 `expected` 校验） | `path`、`old_string`、`new_string` |
| `image_edit` | 内置宿主机工具 | **仅 Admin** | 图像裁剪、标注框、文字叠加与格式处理，输出 `/api/images/...` 供预览或发给视觉模型 | `image`、`operations` |
| `web_search` | 内置工具 | User / Admin | 调用已在 **Settings → AI & Capabilities → Web Search** 配置的搜索引擎（Bocha / Tavily / Brave / SearXNG）联网检索 | `query` |
| `web_fetch` | 内置工具 | User / Admin | 抓取外部网页正文作为回答依据 | `url` |
| `skill` | 内置工具 | User / Admin | 按需搜索 / 加载操作指南（多步骤复杂操作前先查指南） | `{"action":"search","query":"创建规则"}` |
| `memory` | 内置工具 | User / Admin | 读写跨会话记忆（`USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md`） | `{"action":"add","target":"user","content":"偏好摄氏度"}` |
| `vision` | 内置工具 | User / Admin | 分析图片与定位像素坐标（需视觉模型或伴生 VLM） | 随图片上传或 `$cached:` 图像自动触发 |
| 扩展工具（如 `yolo-video:detect`） | 扩展注册 | User / Admin | 调用扩展命令（YOLO 检测、OCR、天气查询等） | 按扩展定义 |

:::info 领域工具、shell 与 RBAC 角色隔离
- **领域工具与 CLI 一致**：领域工具在内部转换为对应的 `neomind <域> <动作>` 执行，能力与 CLI 完全一致。
- **RBAC 权限隔离**：
  - `Viewer` 账号只读，无法使用 Chat
  - `User` 可使用领域工具、记忆、技能与联网搜索
  - 宿主机工具（`shell`、`file_read`、`file_write`、`file_edit`、`image_edit`）仅对 `Admin` 开放
:::

## 紧凑模型选择器与多后端切换（含内置引擎）

点击输入框工具栏中的模型选择器可以切换当前会话使用的 LLM 后端：

<img src="https://resources.camthink.ai/NeoMind/v150/chat-model-picker.png" alt="紧凑模型选择器 — 三态健康指示灯、0ms 悬停头部、视觉能力图标" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **内置引擎（Built-in Engine）**：支持 NeoMind 原生内置推理引擎（如本地 llama.cpp / RKLLM 运行时）免额外配置开箱即用，详见 [配置 LLM 后端](./2-configure-llm.md)
- **Ollama / llama.cpp 与云端模型**：如本地 `qwen3.5:4b`，或云端 DeepSeek、Qwen 云、OpenAI、Anthropic 等
- **桌面端紧凑选择器特性**：
  - **三态健康指示灯**：触发按钮与列表项显示绿（在线）/ 红（离线或异常）/ 灰（未知）状态圆点
  - **0ms 悬停头部（Hover Header）**：鼠标悬停在列表中任意模型条目上时，顶部信息栏即时展示该实例的延迟与健康状态
  - **视觉能力图标（Vision）**：支持多模态视觉的后端会明确标注视觉图标；移动端则自动切换为全屏底部抽屉（Sheet）选择模型

## 多模态（最多 8 张图与伴生 VLM 回退）

你可以在 Chat 中点击输入框底部的**图片上传**按钮（或直接粘贴 / 拖拽图片）上传图片提问：

- **单次上限 8 张**：支持 PNG / JPG / JPEG / WebP（后端另接受 GIF / BMP / TIFF），单条消息最多附加 **8 张**图片
- **伴生视觉模型回退（Vision Companion Fallback）**：当前对话选用纯文本模型（如 `qwen3.5:4b` 或 DeepSeek-V3）时，只要系统运行了支持视觉的本地**伴生 VLM**，图片上传仍可用：
  - NeoMind 会自动将视觉分析任务委托给伴生 VLM 完成
  - 再把视觉结论交回主模型整合回答

:::warning 未配置任何视觉模型时的提示
如果当前主模型不支持视觉、且系统中也没有正在运行的伴生 VLM，上传按钮会禁用并提示先配置或拉取视觉模型（如 Ollama 的 `qwen3-vl` 或 `llava`）。
:::

典型用法：

| 上传内容 | 问法 | 背后调用 |
|---------|------|---------|
| 现场照片 | 「这张图里有什么物体？」 | 视觉模型 / 伴生 VLM 或 YOLO 扩展 |
| 相机截图 | 「帮我读出表盘上的数字并标注位置」 | 视觉定位 + `image_edit` / OCR 扩展 |
| 监控帧 | 「识别画面中的人脸」 | 人脸识别扩展 |

## Chat vs Agent：两种模式

NeoMind 的 AI 有两种运行形态，初学者容易混淆：

| 维度 | **AI Chat（本文档）** | **AI Agent（自主智能体）** |
|------|----------------------|---------------------------|
| 触发方式 | 你发消息，实时交互 | 按 Cron / 间隔 / 事件自动触发 |
| 上下文 | 会话历史 + 跨会话记忆 | Agent 绑定数据输入与结构化输出 + 记忆系统 |
| 适用场景 | 临时查询、探索、调试、排障复盘 | 长期监控、定时巡检、写回 AI 指标、事件响应 |
| 配置入口 | 直接进 Chat 页 | Agents 页签新建 |

Agent 的详细配置见 [AI Agent](./6-ai-agent.md)，自动化规则见 [规则引擎](./7-automation-rules.md)。

## 会话管理与跨会话记忆

- **多会话**：每个会话独立上下文，互不干扰。左侧会话列表可切换 / 重命名 / 删除
- **跨会话记忆**：每轮实质性对话结束后，NeoMind 会在后台用 LLM 抽取**最多 3 条**可复用的事实，分三类写入磁盘记忆文件：
  - `[user]` 用户画像类（偏好、习惯、身份）→ `data/memory/USER.md`（默认上限 2000 字符）
  - `[knowledge]` 领域知识类（设备别名、位置、命名约定）→ `data/memory/KNOWLEDGE.md`（默认上限 3000 字符）
  - `[procedures]` 操作手册类（SOP、操作步骤、踩坑经验）→ `data/memory/PROCEDURES.md`（默认上限 3000 字符）

  可在 **Settings → AI & Capabilities → Agent & Memory**（以及 **Agents → Memory**）查看上限与内容。
- **历史回溯**：会话内容持久化在 `sessions.redb` 中，重启服务不丢失；长会话打开时只加载最近一页，向上滚动时按需翻页加载。

## 真实上下文用量环与自动压缩续跑

输入框旁的**上下文用量环（Context Usage Ring）**实时反映当前会话占用了多少模型上下文窗口：

- **精确分解**：悬停显示真实 Token 用量与占比（系统提示 / 工具定义 / 对话历史与消息条数；若暂无后端精确计数则明确标为估算值）；超过 70% 变黄、超过 90% 变红
- **自动压缩与自动续跑（Auto-Resume Compaction）**：
  - 后台在上下文用量超过 60% 时自动触发压缩（最近几轮保留原文，不被摘要改写）
  - 如果压缩在后台进行中或页面重连恢复，界面会自动同步状态并在压缩完成后继续会话，不会卡死输入
- **手动控制**：悬停卡片提供 **立即压缩（Compact）** 与 **清空对话（Clear）** 两个按钮，随时主动释放上下文

## 移动端体验（2 行紧凑输入栏）

<img src="https://resources.camthink.ai/NeoMind/v150/chat-mobile.png" alt="AI Chat 移动端 — 全屏对话与 2 行紧凑输入栏" style={{width: '50%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

在移动端（`< 768px`）自动切换为全屏对话模式：

- 会话列表通过左上角菜单抽屉展开
- 底部输入框自动收拢为紧凑的**两行式移动端输入栏**，排布图片上传、`@` 引用、`/` 技能、模型切换与发送按钮，避免挤占阅读空间
- 点击结构化附件卡片时打开全屏详情弹窗

## 从 Telegram / 飞书对话（IM 桥接）

除了网页端，还可以把 NeoMind 接入 **Telegram** 或**飞书**，在熟悉的 IM 里直接和 AI 对话——查询设备、执行控制都和网页端一致。

**第一步：创建机器人凭据**

- **Telegram**：在 Telegram 中找 [@BotFather](https://t.me/BotFather) → `/newbot` → 获取 Bot Token（形如 `123456789:AAxxx…`）
- **飞书**：在[飞书开放平台](https://open.feishu.cn/)创建企业自建应用，获取 `App ID` 与 `App Secret`，并开启「接收消息」能力

**第二步：在 NeoMind 中添加桥接**

进入 **Settings → Devices & Channels → IM Channels**，选择平台并填写凭据：

| 平台 | 必填字段 |
|------|---------|
| Telegram | Bot Token（可选自定义 API Base，用于代理/私有网关） |
| 飞书 | App ID + App Secret（国际版 Lark 需切换 domain 为 `open.larksuite.com`） |

保存后桥接自动启动并监听消息。

**第三步：邀请配对与管理**

IM 桥接采用**邀请制**——在 Telegram/飞书里对你的机器人发送 `/start <配对令牌>`（令牌来自 IM Channels 管理界面），该聊天即被加入白名单并绑定会话。白名单管理与会话上下文重置（`POST /api/im-bridges/:id/sessions/:chat_id/reset`）均在 IM Channels 中完成；桥接的系统提示词（如配对结果、排队等待与会话重置反馈）会根据会话语言自动切换中英文。

:::note 与通知渠道的区别
[通知渠道](./8-notifications.md)里的 Telegram / 飞书是**单向告警推送**（规则触发或 Agent 通知你）；IM 桥接是**双向对话**（你发指令，AI 执行并回复）。两者相互独立、可同时使用。
:::

## 在对话中整理 Skill 与静态校验（`v1.5.0+`） {#从会话沉淀-skill-与静态校验v150}

- **让 AI 从对话沉淀 Skill**：在当前排障或调试对话完成后，你可以直接让 AI 助手“把刚才验证过的步骤整理并保存为 Skill”。平台会自动提炼本会话中已成功执行的工具操作轨迹（自动跳过试错与失败重试），由 LLM 生成结构清晰、凭据脱敏的 `.md` 技能指南。
  - 该能力依赖模型的多步归纳能力：1.7B 级本地小模型成功率有限，建议使用 `Spark-X2.6-4B` / `Qwen3.5-4B` 或云端模型整理 Skill，保存前在 Skills 面板检查校验结果
- **在线校验、匹配测试、命中统计与导入导出**：前往 [AI Agent → Skills](./6-ai-agent.md#skills-技能管理agents--skills) 面板管理技能：
  - **实时静态体检**：新建或编辑时调用 `POST /api/skills/validate`，拦截明文密钥/令牌泄漏并检查 CLI 语法与可发现性
  - **命中统计**：列表展示每个技能的命中次数与最近使用时间（持久化于 `data/skills/.usage.json`）
  - **匹配测试与导入导出**：通过 **More (`⋯`) → Match Tester** 预览技能匹配得分与反触发（`anti_triggers`）排除明细，支持 `.md` / `.zip` 导入导出

## 下一步

- [AI Agent](./6-ai-agent.md) — 从交互对话升级为 AI Agent 自主巡检与 Skills 管理
- [自动化规则](./7-automation-rules.md) — 用 Chat 直接创建规则并诊断触发条件
- [扩展管理](./9-extensions.md) — 给 AI 增加视觉 / OCR 等能力

---

*最后更新：2026-12-14*
