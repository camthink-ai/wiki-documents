---
description: "NeoMind 自动化规则引擎使用指南：规则结构、五类数据源（device/extension/transform/system/ai 与 __online 连通性虚拟指标）、条件与强类型参数表单、触发诊断面板、CLI 简写与部分更新、REST API 与导入导出。"
keywords: [NeoMind, 规则引擎, 自动化, JSON, __online, 触发诊断, system, ai, 条件, 动作, 定时, 告警]
tags: [NeoMind, 用户指南]
sidebar_label: "Automation Rules"
---

# 自动化规则

规则引擎让 NeoMind 在**无人值守**时自动响应：设备、系统或 AI 数据越过阈值或发生上下线切换 → 自动通知、下发指令、触发 AI Agent。规则以 JSON 格式定义，通过 Web UI、CLI、REST API 或 AI Chat 创建。

> NeoMind 的自动化页面包含两个页签：**Rules（规则）** 和 **Transforms（数据转换）**。本文档介绍 Rules，数据转换见 [数据转换](./7b-data-transforms.md)。

## 前置条件

- 已接入至少一台[设备](./3-onboard-device.md)（或配置了扩展 / `system:` / `ai:` 数据源）
- 已配置[通知渠道](./8-notifications.md)（如需 `notify` 动作）

## 界面概览

点击左侧导航的 **Automation**（分支图标）进入自动化页面，默认显示 **Rules** 页签：

<img src="https://resources.camthink.ai/NeoMind/v150/automation-rules.png" alt="自动化规则页面 — 状态筛选、即时搜索、More 导入导出、状态圆点、条件与动作摘要及快捷操作" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

页面采用简洁的 Linear 风格卡片列表展示所有规则，顶部提供**状态筛选下拉（All Status / Enabled / Disabled）**、**即时搜索框（Search rules...）** 与 **More（Import / Export）** 菜单，每行包含：

| 列 | 说明 |
|------|------|
| **规则名称与状态圆点** | 绿/灰状态圆点、名称与可选描述摘要 |
| **条件与动作摘要** | 规则条件代码片段（如 `temperature > 30`、`__online = 0`）与目标动作标签（Notify / Execute / Trigger Agent） |
| **时间与触发统计** | 最近触发时间与累计触发次数（未触发时显示创建时间） |
| **悬停快捷操作** | 悬停行显示 **立即执行（Execute）** 与 **执行历史（History）** 快捷按钮 |
| **状态开关** | 启用 / 禁用切换 |
| **操作菜单** | 查看详情与触发诊断、编辑、立即执行、导出、查看历史、删除 |

## 规则结构与数据源

一条规则由四部分组成——**名称**、**触发器**、**条件**、**动作**（可选持续时间 `for_duration` 与冷却 `cooldown`）：

```json
{
  "name": "高温告警",
  "trigger": { "trigger_type": "data_change" },
  "condition": {
    "condition_type": "comparison",
    "source": "device:sensor-01:temperature",
    "operator": "greater_than",
    "threshold": 30
  },
  "actions": [
    { "type": "notify", "message": "温度过高：{value}°C", "severity": "critical" }
  ]
}
```

### 支持的五类数据源与连通性虚拟指标

规则条件里的 `source` 使用统一的 DataSourceId 格式 `{type}:{id}:{field}`：

| 数据源前缀 | 示例 | 说明 |
|-----------|------|------|
| **`device`** | `device:sensor-01:temperature` | 设备上报指标或 AI 写回指标 |
| **`device` 连通性虚拟指标** | `device:cam-01:__online`、`device:cam-01:__transport_connected`、`device:cam-01:__last_seen_age_secs` | 设备在线状态（`1` 在线 / `0` 离线）、MQTT 传输连接状态（`1`/`0`）与距上次上报秒数 |
| **`extension`** | `extension:weather_cn:temperature`、`extension:yolo:__online` | 扩展输出指标及扩展进程在线状态（`1`/`0`） |
| **`transform`** | `transform:tf-01:converted.temp_f` | 数据转换生成的派生指标 |
| **`system`** | `system:host:cpu_usage`、`system:neomind:devices_offline` | 宿主机（`system:host:*`）与平台运行态（`system:neomind:*`）指标 |
| **`ai`** | `ai:patrol-01:anomaly_count` | 开启「发布为平台数据源」的 AI Agent 输出字段 |

:::tip 在线/离线边沿规则记得设置 `cooldown: 0`
监听 `device:<id>:__online`、`__transport_connected` 或 `extension:<id>:__online` 做即时上下线通知时，如果希望「刚离线紧接着又上线」也能立即触发，可在规则中显式设置 `"cooldown": 0`。默认冷却时间用于防告警风暴，一般阈值规则建议保留。
:::

## 创建方式

### 方式一：Web UI

#### 步骤 1：打开规则构建器

在 Rules 页签点击 **Create** 按钮，打开全屏规则构建器：

<img src="https://resources.camthink.ai/NeoMind/v150/rule-builder.png" alt="规则构建器 — 分栏表单与 JSON 实时同步" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

构建器采用**分栏布局**，右上角可在 **表单（可视化）** 与 **JSON（代码）** 之间切换，表单配置会实时同步到 JSON 预览：

- **四步配置流程**：基础信息 → 触发条件 → 执行动作 → 预览确认
- **条件卡片类型**：支持简单条件（单指标阈值）、范围条件（介于 min / max）以及 AND / OR / NOT 逻辑组合（嵌套子条件）

#### 步骤 2：配置触发器

| 触发类型 | 说明 | 适用场景 |
|---------|------|---------|
| **Data Change** | 条件引用的指标有新数据时自动评估 | 实时告警、阈值监控、上下线通知 |
| **Schedule** | 按 cron 表达式定时触发 | 定时播报、周期性检查 |
| **Manual** | 仅手动触发（API / CLI / UI 按钮） | 调试、按需执行 |

> **Cron 表达式为 5 段**：`分 时 日 月 周`。`"*/5 * * * *"` = 每 5 分钟。（API 层也接受含秒的 6 段写法，会自动规整为 5 段语义；规则构建器 UI 按 5 段校验。）

`data_change` 触发器会自动从 `condition` 中提取引用的数据源，无需手动指定 `sources`。

#### 步骤 3：配置条件

条件决定规则何时触发。支持三种类型：

**比较条件（comparison）**——值与阈值比较：

| 运算符 | 含义 | 阈值字段 |
|--------|------|---------|
| `greater_than` | 大于 | `threshold`（数字） |
| `less_than` | 小于 | `threshold`（数字） |
| `greater_equal` | 大于等于 | `threshold`（数字） |
| `less_equal` | 小于等于 | `threshold`（数字） |
| `equal` | 等于 | `threshold`（数字/布尔） |
| `not_equal` | 不等于 | `threshold` |
| `contains` | 包含（字符串） | `threshold_value`（字符串） |
| `starts_with` | 前缀匹配 | `threshold_value` |
| `ends_with` | 后缀匹配 | `threshold_value` |
| `regex` | 正则匹配 | `threshold_value` |

**范围条件（range）**——值在某区间内时触发：

```json
{ "condition_type": "range", "source": "device:sensor-01:temperature", "min": 20, "max": 25 }
```

**逻辑组合（logical）**——AND / OR / NOT 嵌套多个子条件：

```json
{
  "condition_type": "logical",
  "operator": "and",
  "conditions": [
    { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
    { "condition_type": "comparison", "source": "device:sensor-01:humidity", "operator": "less_than", "threshold": 20 }
  ]
}
```

#### 步骤 4：配置动作（含强类型参数表单）

条件满足后执行的操作。一条规则可以有多个动作，按顺序执行：

| 动作 | type 值 | 说明 |
|------|---------|------|
| **发送通知** | `notify` | 消息模板支持 `{value}`、`{source_id}` 插值，可选 `info` / `warning` / `critical` / `emergency` |
| **执行指令** | `execute` | 下发控制指令到设备或扩展——界面根据设备类型指令定义自动渲染**强类型参数表单**，填写时自带类型与范围校验 |
| **触发 Agent** | `trigger_agent` | 调用 AI Agent 做深度分析，可选传 `input` 与 `data` 上下文 |
| **运行算子** | `run_operator` | 触发配置了数据输入与结构化输出的 [AI Agent](./6-ai-agent.md)，由其自动收集绑定数据源并生成结构化字段 |

#### 步骤 5：持续时间与冷却

| 字段 | 说明 |
|------|------|
| **For Duration（持续时间）** | 条件必须持续满足该时长后才触发，避免传感器抖动误报（JSON 单位为毫秒，如 5 分钟 = `300000`；界面支持选择秒 / 分钟 / 小时） |
| **Cooldown（冷却时间）** | 两次触发之间的最小间隔，JSON 单位为毫秒，默认 `60000`（60 秒）；需要即刻响应上下线切换时可设为 `0` |

配置完成后点击 **Save** 保存规则。

### 方式二：CLI（支持简写与部分更新）

CLI 提供无 JSON 快速路径与常见运算符别名（如 `gt` / `>` → `greater_than`，`gte` → `greater_equal`，`lt` / `lte` / `eq` / `ne`）：

```bash
# 快速路径创建单指标阈值规则（支持 gt / gte 等别名与负数阈值）
neomind rule create \
  --name "高温告警" \
  --trigger-device sensor-01 \
  --metric temperature \
  --operator gt \
  --threshold 30 \
  --notify "温度过高：{value}°C" \
  --severity critical

# 非设备数据源（如 system / ai / extension / transform）使用 --source
neomind rule create \
  --name "主机 CPU 过载" \
  --source system:host:cpu_usage \
  --operator gte \
  --threshold 90 \
  --notify "CPU 使用率达到 {value}%"

# 部分更新：只改阈值或消息，其余条件与动作自动保留
neomind rule update <rule_id> --threshold 35
neomind rule update <rule_id> --notify "机房高温：{value}°C" --severity emergency

# 列出 / 启用 / 禁用 / 诊断规则
neomind rule list
neomind rule enable <rule_id>
neomind rule disable <rule_id>
neomind rule explain <rule_id>

# 模拟评估与删除
neomind rule test <rule_id> --input '{"temperature": 35}'
neomind rule delete <rule_id>
```

### 方式三：REST API

```bash
# 创建规则（JSON body）
curl -X POST http://localhost:9375/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "高温告警",
    "trigger": { "trigger_type": "data_change" },
    "condition": { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
    "actions": [ { "type": "notify", "message": "温度过高" } ]
  }'

# 查看执行历史与实时解释状态
curl http://localhost:9375/api/rules/<rule_id>/history
curl http://localhost:9375/api/rules/<rule_id>/explain
```

### 方式四：AI Chat

直接对 [AI Chat](./5-ai-chat.md) 说：

> 「温度超过 30 度时给我发邮件」

LLM 会自动生成规则并创建。

## 为什么规则没有触发？（触发诊断面板）

在 Rules 列表中点击任意规则打开详情弹窗，即可查看只读的**触发状态诊断面板**（底层调用 `GET /api/rules/:id/explain`）：

<img src="https://resources.camthink.ai/NeoMind/v150/rule-explain.png" alt="规则详情弹窗中的触发状态诊断面板 — 阻塞原因、各条件叶节点当前值与数据年龄" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

面板不会执行任何动作，而是基于当前真实内存状态告诉你：

1. **主阻塞原因（Primary Blocker）**：
   - `disabled`（规则已禁用）
   - `cooldown`（仍在冷却期，显示剩余秒数）
   - `condition_false`（条件当前为假）
   - `condition_unknown`（缺少数据或尚未收到上报，明确标注为 `unknown`）
   - `for_duration`（条件已为真，正在等待持续时间达标及当前进度）
   - `ready`（所有条件与窗口已就绪）
2. **条件叶节点明细表**：逐条列出每个条件的 `source`、当前 `value`、`value_age_secs`（数据距今多久）与求值结果（`true` / `false` / `unknown`）。
3. **CLI 等价命令**：`neomind rule explain <rule_id>`。

## 导入 / 导出

Rules 页签右上角的 **Import / Export** 按钮支持批量管理：
- **Export**：导出所有规则为 JSON 文件（`neomind-rules-YYYY-MM-DD.json`）
- **Import**：上传 JSON 文件批量导入规则；格式错误等无法导入的规则会计入「跳过」并在结果中报告

## 规则验证

创建规则时，NeoMind 会做**上下文感知验证**：
- 规则引用的设备/数据源是否存在、指标名是否合法
- 指令参数是否匹配设备类型定义
- 扩展与 Agent ID 做非空校验

## 完整示例

### 1. 温湿度联动告警

```json
{
  "name": "温湿度联动",
  "trigger": { "trigger_type": "data_change" },
  "condition": {
    "condition_type": "logical",
    "operator": "and",
    "conditions": [
      { "condition_type": "comparison", "source": "device:sensor-01:temperature", "operator": "greater_than", "threshold": 30 },
      { "condition_type": "comparison", "source": "device:sensor-01:humidity", "operator": "less_than", "threshold": 20 }
    ]
  },
  "actions": [
    { "type": "notify", "message": "高温低湿：{value}°C", "severity": "critical" },
    { "type": "execute", "target": "humidifier-01", "target_type": "device", "command": "power_on", "params": { "level": 3 } }
  ]
}
```

### 2. 定时能耗播报

```json
{
  "name": "每日能耗播报",
  "trigger": { "trigger_type": "schedule", "cron": "0 8 * * *" },
  "actions": [
    { "type": "trigger_agent", "agent_id": "energy-reporter", "input": "汇总昨日能耗并发送日报" }
  ]
}
```

### 3. 设备离线诊断（使用 `__online` 虚拟指标）

设备离线持续超过 10 分钟，触发通知与 Agent 诊断：

```json
{
  "name": "设备离线诊断",
  "trigger": { "trigger_type": "data_change" },
  "condition": { "condition_type": "comparison", "source": "device:sensor-03:__online", "operator": "equal", "threshold": 0 },
  "for_duration": 600000,
  "cooldown": 0,
  "actions": [
    { "type": "notify", "message": "sensor-03 已离线 10 分钟", "severity": "critical" },
    { "type": "trigger_agent", "agent_id": "diagnostic", "input": "sensor-03 离线，请诊断原因" }
  ]
}
```

- 如果只需要「一旦断开或上线就立刻告警」且不想等超时，可将 `source` 换为 `device:sensor-03:__transport_connected`。
- 如果想在长时间静默时直接按秒数告警，可使用 `device:sensor-03:__last_seen_age_secs` 配合 `greater_than`。

## 与其他模块联动

| 联动 | 说明 |
|------|------|
| [通知](./8-notifications.md) | `notify` 动作路由到已配置的通知渠道 |
| [AI Agent](./6-ai-agent.md) | `trigger_agent` / `run_operator` 动作调用 Agent 做深度分析 |
| [设备](./3-onboard-device.md) | `execute` 动作下发设备指令，`__online` / `__transport_connected` 监测在离线 |
| [数据转换](./7b-data-transforms.md) | 规则可引用 Transform 生成的派生指标 |
| [数据推送](./7c-data-push.md) | 规则在平台内评估数据并触发动作；数据推送把数据发送到平台外 |
| [AI Chat](./5-ai-chat.md) | 自然语言创建规则，LLM 自动生成 JSON |

## 最佳实践

- **加 `for_duration` 防抖**：传感器数据有噪声，用 `"for_duration": 120000`（2 分钟）过滤瞬时波动（单位为毫秒）
- **设 `cooldown` 防刷屏**：高频数值告警保留默认或适当增大冷却时间；但 `__online` / `__transport_connected` 状态切换规则建议设 `"cooldown": 0`
- **分级通知**：普通告警 `severity: "info"`，严重告警 `severity: "critical"`
- **优先用规则而非 Agent**：确定性逻辑用规则（毫秒级评估），模糊判断才用 Agent（秒级 LLM 分析）
- **善用 Explain 诊断**：规则不触发时先看详情里的 **Why Not Triggered** 或跑 `neomind rule explain <ID>`

## 下一步

- [数据推送](./7c-data-push.md) — 把平台内的数据实时推送到外部系统
- [通知](./8-notifications.md) — 为 `notify` 动作配置通知渠道与过滤器
- [AI Agent](./6-ai-agent.md) — 用 `trigger_agent` 动作让 Agent 做深度分析

---

*最后更新：2026-12-14*
