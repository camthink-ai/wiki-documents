---
description: "NeoMind AI Agent 使用指南：三步统一工作区、10 个内置模板与实时执行计划预览、数据来源绑定与指标写回、工具权限与受控动作、节流熔断与三向通知、Dry Run 试跑与执行证据面板、REST API 与 CLI 以及 Skills 技能管理。"
keywords: [NeoMind, AI Agent, 自主智能体, 任务模板, 数据来源, 工具权限, 受控动作, 三向通知, 执行证据, Skills, 技能匹配]
tags: [NeoMind, 用户指南]
sidebar_label: "AI Agent"
---

# AI Agent 自主智能体（V2）

AI Agent 是 NeoMind 的**自主执行模式**——你定义任务目标、绑定需要读取的数据来源、设置调度或事件触发条件，Agent 便会按计划或数据驱动自动运行。与 [AI Chat](./5-ai-chat.md) 在交互方式、上下文与适用场景上的对比见 [Chat vs Agent](./5-ai-chat.md#chat-vs-agent两种模式)。

自 V2 起，Agent 采用**统一的三步向导工作区**：创建前即可实时预览授权读取范围，运行前支持只读 **试跑（Dry Run）** 验证效果，正式执行后可在**执行证据面板**中逐项溯源。

## 前置条件

- 已配置至少一个 [LLM 后端](./2-configure-llm.md)（支持多模态视觉的后端可处理图像输入）
- 已接入[设备](./3-onboard-device.md)或安装[扩展](./9-extensions.md)（如无需设备，也可纯用扩展或外部触发传入的数据运行简报/问答任务）

## 界面概览

点击左侧导航的 **Agents**（机器人图标）进入 Agent 管理页面：

<img src="https://resources.camthink.ai/NeoMind/v150/agents-list.png" alt="AI Agent 列表 — 卡片式展示所有 Agent、状态、调度方式与执行统计" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

页面顶部包含四个页签：

- **Agents**：智能体列表与统一编辑器入口
- **Memory**：跨会话记忆（`USER.md` / `KNOWLEDGE.md` / `PROCEDURES.md`）
- **Skills**：面向场景的可复用操作指南管理
- **Tools**：平台可用工具目录

每张 Agent 卡片展示以下信息：

- **名称与状态徽章**：`Active`（激活）/ `Paused`（暂停）/ `Executing`（执行中）/ `Error`（错误）/ `Completed`（手动任务就绪）
- **触发器摘要与模型**：Cron / 固定间隔 / 事件驱动 / 手动触发，以及绑定的 LLM 后端
- **执行统计**：总次数、成功与失败计数、最近一次执行摘要

## 统一三步向导与三栏工作区

点击右上角 **Create AI Agent** 打开全屏编辑器。工作区采用三栏布局：

- **左侧配置栏**：设置名称、模型与快速任务模板
- **中间三步配置**：依次完成任务与数据来源、动作与输出、触发与通知
- **右侧实时执行计划预览**：同步展示将要读取的数据源、工具权限、通知策略与潜在告警

<img src="https://resources.camthink.ai/NeoMind/v150/agent-editor-step1.png" alt="Agent 编辑器 — 左侧配置栏（模型与 10 个模板）、步骤 1 任务目标与数据来源、右侧实时执行计划预览" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### 左侧配置栏：身份、模型与 10 个任务模板

- **名称（Name）**：1–120 字符的 Agent 标识
- **模型选择器（Model）**：留空跟随全局默认后端，或为该 Agent 单独指定实例；候选模型旁标注 **Vision**、**Tools**、**Thinking** 能力标签
- **10 个快速任务模板**：选用模板会预填安全默认值（默认关闭写工具、设置合理节流与输出结构），随时可自由调整：

| 模板 | 典型场景 |
|------|---------|
| `vision` | 定时视觉巡检：读取摄像头图像输出状态与视觉摘要 |
| `metric_writeback` | 事件驱动图像或数据解析，并把结果写回触发设备的 AI 指标 |
| `daily_brief` | 每日定时简报（如汇总天气与分时电价） |
| `meter_inspect` | 多数据源表计或设备周期核查，统计异常项 |
| `event_review` | 数据变更事件实时复核与告警判定 |
| `weekly` | 每周汇总报告（每周一 Cron 定时） |
| `shift` | 短周期变化巡检（仅关注相比上次的变化量） |
| `patrol` | 每小时例行巡检 |
| `qa` | 按需手动数据问答（允许联网搜索与网页抓取） |
| `custom` | 空白自定义任务 |

---

### 步骤 1：任务目标与数据来源

在第一步填写**任务说明（Mission）**，并点击 **添加数据源（Add Data Source）** 绑定 Agent 运行时需要读取的数据：

- **五类数据来源**：
  - **设备指标**：读取指定设备的单个指标（如温度、湿度）
  - **整机快照**：读取整台设备的最新完整状态与全部当前指标（含图像）
  - **扩展操作**：调用已安装扩展的指定操作并传入参数（如获取天气或执行识别）
  - **上游 Agent 输出**：订阅其他 Agent 发布的 `ai:{agent_id}:{field}` 字段，实现**多 Agent 级联**
  - **外部触发传入数据**：接收规则引擎或外部调用触发时附带的文本或 JSON 数据
- **新鲜度与缺失策略**：可为每条数据源单独配置有效期与异常处理方式：
  - **新鲜度**：支持同批次上报、有效期内最新（N 秒内）、回看时间窗（秒数与最大点数）或任意最新值
  - **缺失策略**：数据缺失或过期时，可选标为未定（Undetermined）、报告过期（Report stale）、跳过本轮运行（Skip）或忽略（Ignore）

:::info 确定性数据预取
即使你在步骤 2 将工具权限设为**禁用**（纯分析模式），平台仍会在模型推理前自动抓取并校验你在步骤 1 中绑定的每一项数据——**既保证关键证据必达，又避免小模型在多轮工具循环中走偏**。
:::

---

### 步骤 2：工具权限、受控动作与结构化输出

<img src="https://resources.camthink.ai/NeoMind/v150/agent-editor-step2-3.png" alt="Agent 编辑器 — 步骤 2 工具权限、受控动作与结构化输出，步骤 3 触发方式、节流熔断与三向通知" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

#### 工具权限模式

| 模式 | 说明 |
|------|------|
| **禁用（Disabled）** | 纯推理分析：禁止调用工具，仅基于步骤 1 预取的数据作答（速度最快、最省 Token） |
| **白名单（Scoped）** | 受限白名单：仅允许调用勾选的工具或命令，多轮工具调用上限为 **12 轮** |
| **不限制（Unrestricted）** | 全部工具：允许调用目录中的全部可用工具（上限同样为 **12 轮**） |

#### 受控动作（Controlled Actions）

除了让模型自由调用工具外，还可以把设备控制指令声明为**受控动作**：

- 绑定目标设备与控制指令（可配置参数与「幂等执行」开关）
- 指定该动作依赖的输入数据键
- **证据校验门控**：只有当所有依赖的输入证据**新鲜且完整**时，动作才会被放行执行；否则系统会自动门控跳过并记录原因，避免依据过期数据下发指令

#### 结构化输出、指标写回与发布

- **结构化输出字段**：默认输出自由文本结论；添加结构化字段后，可定义字段名、含义说明与依赖的输入键，供下游系统精确消费
- **指标写回设备**：可将任意输出字段写回为设备的虚拟 AI 指标
  - 支持指定具体目标设备或自动回写到**触发源设备**
  - 可自定义指标名称与单位（例如将视觉识别出的 `person_count` 写回相机设备，随即在设备详情页与仪表板上显示）
- **发布为平台数据源**：开启后，所有输出字段会自动以 **`ai:{agent_id}:{field}`** 形式发布到平台，供下游 Agent、仪表板、自动化规则与数据推送使用

---

### 步骤 3：触发方式、节流熔断与三向通知

#### 触发方式

| 类型 | 说明 |
|------|------|
| **Cron 定时** | 支持每天、每周快捷设置或自定义 5 字段 Cron 表达式，并可指定独立 IANA 时区 |
| **固定间隔** | 按固定秒数周期运行（如每 300 秒巡检一次） |
| **事件驱动** | 监听设备、扩展、数据转换、AI 或系统事件，支持任意设备上报或勾选指定触发源 |
| **手动按需** | 仅由用户在界面点击、自动化规则或外部 API 调用触发 |

#### 节流与熔断护栏

- **突发事件合并窗口**：合并短时间内连续到达的多条事件，防止高频上报引发重复执行
- **最小冷却间隔**：限制两次执行之间的最短间隔秒数
- **每日执行上限**：设定每天最大运行次数及配额重置时区
- **连续失败熔断**：连续失败达到阈值（默认 `3` 次）后自动暂停触发并保护系统

#### 三向通知策略

编辑器将通知拆分为三个独立开关，并在旁实时显示所选通知渠道的就绪状态：

- **每次完成时通知**：每次执行完成均发送结果
- **满足告警条件时通知**：仅当判定满足告警条件（且所选依赖输入证据有效）时通知
- **执行失败时通知**：任务执行出错时通知

---

### 实时执行计划预览与试跑（Dry Run）

- **右侧实时执行计划预览**：编辑过程中面板会零副作用地实时刷新预览，集中展示触发条件摘要、授权读取的数据来源清单、工具权限、受控动作、通知配置以及潜在配置警告
- **底部试跑（Dry run）**：点击 **Dry run** 按钮执行一次**只读试跑**：
  - 真实抓取已绑定的输入数据并运行模型推理
  - 拦截一切副作用动作、不写入正式执行历史、不发送外部通知
  - 直接在页面顶部展开试跑结论、调用工具次数、输入证据摘要与通知预览

## Agent 详情与执行证据面板

在列表中点击任意 Agent 进入详情面板（移动端为全屏详情弹窗）：

<img src="https://resources.camthink.ai/NeoMind/v150/agent-detail.png" alt="Agent 详情面板 — 运行态势、生效配置摘要、执行证据面板与最近执行说明" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **运行态势与生效配置**：集中展示触发器与护栏、模型与工具策略、数据来源、结构化输出、三向通知以及最近一次执行的可读说明
- **执行证据面板**：将每次执行的核心证据直观呈现，数据缺失明确标注为未知（`unknown`），绝不编造成功结论：
  - 失败节点诊断与错误定位
  - 已采集的每条输入数据及其采样时间与新鲜度状态
  - 结构化输出与告警判定状态（条件满足 / 条件未满足 / 证据不足）
  - 受控动作的放行与送达回执
- **历史、记忆与指导消息**：在详情页中可浏览时间线执行记录、查看或清理该 Agent 的运行日志（Journal）与知识文件（Knowledge），或发送内联纠偏指导消息

## REST API 与 CLI

以下参考适用于自动化脚本与外部系统集成。

### 创建 Agent（`POST /api/agents`）

请求体提交完整的 Agent 配置 JSON：

```json
{
  "name": "daily-brief",
  "description": "Zero-device weather + tariff daily brief",
  "user_prompt": "Summarize today's weather and time-of-use electricity price for the operator.",
  "llm_backend_id": "ollama-default",
  "preset": "daily_brief",
  "trigger": {
    "kind": "cron",
    "expr": "0 9 * * *",
    "timezone": "Asia/Shanghai"
  },
  "pacing": {
    "burst_merge_secs": 0,
    "failure_threshold": 3
  },
  "input": {
    "requirements": [
      {
        "key": "weather_now",
        "source": { "kind": "extension_instance", "id": "weather_cn" },
        "operation": "current",
        "params": { "city": "Shanghai" },
        "timeout_secs": 10,
        "result_type": "structured_json",
        "freshness": { "kind": "latest_within", "max_age_secs": 3600 },
        "on_missing": "report_stale"
      }
    ]
  },
  "tool_policy": "disabled",
  "output": {
    "fields": [
      {
        "name": "brief",
        "depends_on": ["weather_now"],
        "description": "Human-readable daily brief"
      }
    ],
    "write_targets": [],
    "publish": true
  },
  "notify": {
    "channels": ["ops-feishu"],
    "on_complete": true,
    "on_alert": false,
    "alert_depends_on": [],
    "on_failure": true,
    "pending_confirmation": false
  },
  "controlled_actions": []
}
```

创建与更新接口统一返回四元信封（含 `agent`、`effective_plan`、`warnings`、`channel_readiness`）：

```json
{
  "agent": { "id": "...", "config_version": 1, "..." : "..." },
  "effective_plan": { "trigger_summary": "...", "authorized_reads": [], "external_read_counts": { "weather": 0, "tariff": 0, "other": 0 } },
  "warnings": [],
  "channel_readiness": [{ "channel": "ops-feishu", "ready": true }]
}
```

说明：
- 事件或规则调用时，可通过 `input.requirements` 中的 `caller_payload` 来源接收运行时传入数据。
- `output.write_targets` 支持将输出字段写入指定设备或 `trigger_device`；`pacing.burst_merge_secs` 控制突发事件合并窗口（秒）。

### 部分更新与显式 `null` 清空语义（`PUT /api/agents/:id`）

- **省略字段**：保持原有值不变
- **传入具体值**：更新为新值
- **显式传入 `null`**（如 `{"llm_backend_id": null, "description": null, "preset": null}`）：**清空该可选字段**（例如将固定模型重置为跟随全局默认后端）

### 关键接口速查

| 接口 | 用途 |
|------|------|
| `POST /api/agents/plan-preview` | 静态生成 `effective_plan` 预览（零外部读取、零副作用） |
| `POST /api/agents/:id/dry-run` | 对已保存 Agent 执行受授权只读试跑 |
| `POST /api/agents/:id/invoke` | 正式触发执行（可传单次 `input` / `data`，或设 `dry_run: true`） |
| `POST /api/agents/:id/test` | 试运行兼容入口 |
| `GET /api/agents/:id/latest-execution` | 获取最近一次正式执行的完整记录与 `structured_result` |
| `GET /api/agents/:id/explain-last` | 获取人类可读的最近一次执行说明 |
| `GET /api/agents/:id/stats` | 获取 Agent 执行统计指标 |
| `GET /api/agents/schema` | 获取编辑器与 CLI 结构描述符 |
| `GET /api/agents/tools` | 获取可用于 `tool_policy` 的工具目录 |

### CLI 管理

```bash
# 1. 提交草稿先静态预览执行计划（零外部读取）
neomind agent plan-preview --draft '{"name":"daily-brief","user_prompt":"...","trigger":{"kind":"manual"},"input":{"requirements":[]},"tool_policy":"disabled"}'

# 2. 创建 Agent（支持 --tool-policy、--input-requirements 与三向 --notify）
neomind agent create \
  --name "温度巡检" \
  --prompt "检查 sensor-01 温度，超过 35°C 给出告警结论" \
  --every 5m \
  --tool-policy disabled \
  --input-requirements '[{"key":"temp","source":{"kind":"device_metric","device_id":"sensor-01","field":"temperature"},"timeout_secs":10,"result_type":"metric","freshness":{"kind":"latest_within","max_age_secs":600},"on_missing":"report_stale"}]' \
  --notify '{"channels":["ops-feishu"],"on_complete":false,"on_alert":true,"on_failure":true}'

# 3. 只读试跑（不进正式历史、不发通知）
neomind agent invoke "温度巡检" --dry-run
# 或：neomind agent test <AGENT_ID>

# 4. 正式手动触发并查看最近结果
neomind agent invoke <AGENT_ID>
neomind agent latest-execution <AGENT_ID>
neomind agent executions <AGENT_ID> --limit 10

# 5. 查看记忆与发送内联纠偏消息
neomind agent memory <AGENT_ID>
neomind agent send-message <AGENT_ID> "阈值调整为 38°C" --message-type correction
```

---

## Skills 技能管理（Agents → Skills）

在 **Agents → Skills** 页签中，你可以管理面向场景的可复用操作指南（内置技能只读，用户技能支持完整增删改与导入导出）。顶部工具栏提供主按钮 **`+ Add Skill`**，以及旁边的 **`More`（`⋯`）** 菜单（内含 **`Match Tester`**、**`Import`**、**`Export All`**）：

<img src="https://resources.camthink.ai/NeoMind/v150/agents-skills-list.png" alt="Agents → Skills 页签 — 技能列表、Hits 命中次数、Last Used 与 + Add Skill / More 菜单" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

### 命中统计与使用追踪

列表会展示每条 Skill 的 **`Hits`（命中次数）** 与 **`Last Used`（最近使用时间）**，统计数据持久化在 `data/skills/.usage.json`，方便评估哪些领域技能真正在生产中被检索使用。

### 技能编辑器与实时静态校验

点击 **`+ Add Skill`** 或编辑已有用户 Skill 会打开全屏 Markdown 代码编辑器：

<img src="https://resources.camthink.ai/NeoMind/v150/agents-skill-editor.png" alt="技能编辑器 — Markdown 编辑与实时静态校验 Diagnostics" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

编辑器在输入时自动防抖调用 **`POST /api/skills/validate`** 进行静态校验：

- **阻断错误（禁止保存）**：YAML frontmatter 解析失败，或检测到明文密钥/令牌泄漏（如明文 API Key、Password、Token）时直接拦截保存
- **质量建议（Warnings / Hints）**：提示优化触发词可发现性、补充反触发词（`anti_triggers` / `not_for`）或修正 CLI 命令语法

### 匹配测试器（Match Tester）

通过右上角 **`More`（`⋯`） → `Match Tester`** 打开匹配测试器（调用 **`POST /api/skills/match`**）：

<img src="https://resources.camthink.ai/NeoMind/v150/agents-skill-match-tester.png" alt="匹配测试器 — 输入模拟用户提示词并预览命中得分与反触发排除明细" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

输入任意模拟提示词，即可实时查看被命中的 Skill 排序列表、最终得分、命中的关键词/短语，以及哪些 Skill 因反触发词（`anti_triggers`）被排除，便于精准调优技能触发边界。

### 批量导入导出与对话沉淀

- **导入 / 导出**：通过 **`More`（`⋯`） → `Import`** 导入 `.md` 技能文件（自动静态校验）；**`Export All`** 将全部用户技能打包为 `.zip`，单条支持下载 `.md`
- **从对话整理为 Skill**：在 [AI Chat — 在对话中整理 Skill](./5-ai-chat.md#从会话沉淀-skill-与静态校验v150) 中解决完问题后，可直接让 AI 助手基于本轮已验证的操作轨迹生成并保存可复用 Skill

## 移动端

<img src="https://resources.camthink.ai/NeoMind/v150/agents-mobile.png" alt="AI Agent 移动端 — 单列卡片、全屏详情弹窗与标签页导航" style={{width: '50%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

移动端自动切换为单列布局：

- 可浏览 Agent 卡片、查看执行证据与记忆、触发手动执行
- 可切换查看 Skills 与 Tools 页签
- 复杂的多步骤编排与提示词调试建议在桌面端完成

## 下一步

- [自动化规则](./7-automation-rules.md) — 用 `trigger_agent` 动作把规则告警与 Agent 深度诊断联动
- [通知](./8-notifications.md) — 配置与三向通知策略配合使用的通知渠道
- [使用仪表板](./4-use-dashboard.md) — 用 Agent 监控组件关注运行状态，或展示 `ai:{agent_id}:{field}` 指标

---

*最后更新：2026-12-12*
