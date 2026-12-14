---
description: "NeoMind 数据转换使用指南：用 JavaScript 代码实时转换设备遥测数据、生成派生指标、调用扩展命令，含 Linear 搜索列表、五态诚实测试结论与 Dry-Run 纯净策略、CLI 名称/ID 通用解析与导入导出。"
keywords: [NeoMind, 数据转换, transform, JavaScript, 派生指标, 测试结论, unverified, dry-run]
tags: [NeoMind, 用户指南]
sidebar_label: "Data Transforms"
sidebar_position: 7.5
---

# 数据转换

数据转换（Transform）让 NeoMind 在**设备数据写入后**自动加工遥测数据（由写入事件触发，毫秒级）——用一段 JavaScript 函数将原始指标转换为派生指标。例如：

- 摄氏度 → 华氏度
- 原始电压 + 电流 → 计算功率
- 设备在线状态 → 人类可读的状态文本
- 调用扩展命令处理数据（如 YOLO 检测 → 提取置信度）

转换后的派生指标可以像普通设备指标一样用于[仪表板](./4-use-dashboard.md)、[规则](./7-automation-rules.md)和 [AI Agent](./6-ai-agent.md)。

## 与规则的区别

| 维度 | 规则（Rules） | 数据转换（Transforms） |
|------|--------------|----------------------|
| 目的 | 条件判断 → 执行动作 | 数据加工 → 生成新指标 |
| 输出 | 通知 / 指令 / Agent 调用 | 新的遥测指标（可绑定到仪表板/规则） |
| 逻辑 | JSON 条件 + 动作 | JavaScript 代码 |
| 实时性 | 条件满足时触发 | 每条数据实时转换 |

## 界面概览

在自动化页面切换到 **Transforms Data** 页签：

<img src="https://resources.camthink.ai/NeoMind/v150/automation-transforms.png" alt="数据转换页面 — 状态筛选、搜索框、More 导入导出、作用域、输出前缀与代码摘要" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

页面采用简洁的 Linear 风格卡片列表展示所有转换，顶部提供**状态筛选下拉（All Status / Enabled / Disabled）**、**即时搜索框（Search transforms...）** 与 **More（Import / Export）** 菜单，每行包含：

| 列 | 说明 |
|------|------|
| **名称与状态圆点** | 绿/灰状态圆点、转换名称与描述/意图摘要 |
| **作用域与输出前缀** | Global / Device Type / Device 徽标，以及派生的 `→ output_prefix.*` 标签、JavaScript 代码或扩展操作摘要 |
| **时间与执行统计** | 最近执行时间与执行次数（未执行时显示创建时间） |
| **悬停快捷操作** | 悬停行显示 **编辑（Edit）** 与 **导出（Export）** 快捷按钮 |
| **状态开关** | 启用 / 禁用切换 |
| **操作菜单** | 编辑、导出、删除 |

## 通过 Web UI 创建转换

### 步骤 1：打开转换构建器

在 Transforms 页签点击 **Create** 按钮，打开全屏构建器：

<img src="https://resources.camthink.ai/NeoMind/v150/transform-builder.png" alt="转换构建器 — 左侧配置栏（名称、作用域、输出前缀），右侧代码编辑器与测试栏" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

构建器采用**左右分栏**布局：

| 区域 | 说明 |
|------|------|
| **左侧 · 配置栏** | 名称、描述、作用域、输出前缀 |
| **右侧 · 代码工作区** | JavaScript 代码编辑器 + 变量面板 + 测试栏 |

### 步骤 2：填写基本信息

| 字段 | 说明 |
|------|------|
| **Name（名称）** | 转换的显示名称 |
| **Description（描述）** | 可选，说明转换用途 |
| **Output Prefix（输出前缀）** | 派生指标的命名前缀。如设为 `converted`，输出的指标名为 `converted.temp_f` |

:::note 复杂度无需手填
Complexity（复杂度，1–5，用于执行顺序排序）不再作为表单字段——保存时按代码行数自动推导：超过 10 行记 3，否则记 2，低复杂度先执行。
:::

### 步骤 3：选择作用域

作用域决定转换处理哪些设备的数据：

| 作用域 | 说明 | 适用场景 |
|--------|------|---------|
| **Global（全局）** | 处理所有设备的数据 | 通用转换（如单位换算） |
| **Device Type（设备类型）** | 仅处理指定设备类型的数据 | 同类设备的批量转换 |
| **Device（指定设备）** | 仅处理单个设备的数据 | 特定设备的定制转换 |

### 步骤 4：编写转换代码

代码编辑器中使用 JavaScript 编写转换函数。**`input` 变量代表输入值**——单键指标对象（如 `{"temperature": 25}`）会自动解包为标量，可直接参与运算；完整输入对象用 `input_raw` 访问。`return` 一个对象作为输出：

```javascript
// 摄氏度转华氏度
return {
  temp_f: input * 9/5 + 32
}
```

**可用变量**：

| 变量 | 说明 |
|------|------|
| `input` | 输入数据：单键指标对象（如 `{"temperature": 25}`）会自动解包为标量，可直接参与运算 |
| `input_raw` | 完整的输入数据对象（不做自动解包） |
| `extensions.invoke(ext_id, command, params)` | 调用扩展命令，返回扩展执行结果 |

**`input` 自动解包规则**：

| 设备数据形态 | `input` 的值 | `input_raw` 的值 | 代码写法 |
|-------------|-------------|------------------|---------|
| 标量（如 `25`） | `25` | `25` | `input * 9/5 + 32` |
| 单键对象 `{"temperature": 25}` | `25`（自动解包） | `{"temperature": 25}` | 直接 `input * 9/5 + 32`；要键名时用 `input_raw.temperature` |
| 多键对象 `{"temperature": 25, "humidity": 60}` | 原样对象 | 同 `input` | `input.temperature * 9/5 + 32` |

:::warning 单键 vs 多键，代码不通用
同一段 `input * 9/5 + 32`：
- 在 `{"temperature": 25}`（单键，自动解包）下正常
- 在 `{"temperature": 25, "humidity": 60}`（多键）下会得到 `NaN`

如果转换要跨设备类型复用、输入形态不确定，建议使用防御性写法：`return { temp_f: (input_raw.temperature ?? input) * 9/5 + 32 }`。
:::

**变量面板**：编辑器右侧的变量面板可一键插入设备指标和扩展数据源。选择设备类型后列出该类型的所有指标，点击即可插入代码；也可从扩展面板选择命令生成调用代码。

### 步骤 5：测试转换（五态诚实测试结论与 Dry-Run 纯净策略）

构建器底部的测试栏可以用模拟数据验证转换效果：

1. 在测试输入框填入模拟值（如 `{"temperature": 25}`）
2. 点击 **Test** 按钮
3. 查看诚实测试结论徽章与输出结果

为了让测试结果如实反映实际情况而不制造「假绿色成功」，NeoMind 对测试接口（`POST /api/automations/transforms/test-code` 与 `POST /api/automations/transforms/:id/test`）实行 **五态诚实测试结论（5-state verdict）** 与 **Dry-Run 纯净策略（Dry-run Pure policy）**：

| 测试状态 | 判定条件 | 界面展示 |
|---------|---------|---------|
| **`verified_success`** | 产出了 ≥1 个指标，且 `warnings` 与 `unverified` 均为空 | 绿色成功徽章 |
| **`partial_success`** | 产出了 ≥1 个指标，但伴随 `warnings`（无 `unverified`） | 黄色部分成功，折叠展开警告明细 |
| **`unverified`** | 代码中存在未验证的依赖（例如 **Dry-run 纯净策略**拦截了未保存代码里的 `extensions.invoke(...)` 真实外部调用，写入 `unverified[]`） | 明确标识为「未验证（Unverified）」，**即使有部分 JS 指标返回也绝不显示普通绿色成功** |
| **`no_output`** | 产出 0 个指标，且无硬性失败错误 | 中性无输出提示 |
| **`failed`** | 代码执行失败（`codeSuccess === false`）或 `warnings` 中出现异常/错误 | 红色失败徽章与完整报错 |

:::info 什么是 Dry-Run 纯净策略？
在未保存的代码预览测试（`test-code` / `neomind transform test-code`）中，引擎会拦截 `extensions.invoke(...)` 调用，防止草稿代码在测试阶段产生外部副作用：

- 响应 `unverified` 字段会显式记录 `"extension invocation blocked in dry-run; extension-dependent behavior unverified"`，不用假成功掩盖未验证的扩展行为
- 保存后对已存在转换运行 `POST /api/automations/transforms/:id/test`，才会真实调用扩展完成端到端验证
:::

测试通过后点击 **Save** 保存转换。

## 转换的工作原理

```mermaid
flowchart LR
    A[设备数据写入 Telemetry] --> B{匹配作用域?}
    B -- 是 --> C[执行 JS 转换代码]
    B -- 否 --> A
    C --> D[输出派生指标]
    D --> E[写入时序数据库]
    E --> F[可用于仪表板/规则/Agent]
```

转换输出的派生指标以 DataSourceId 格式 `transform:<transform_id>:<前缀>.<字段>` 注册（如 `transform:9a1b2c3d…:converted.temp_f`），在数据源选择器中按 Transform 类型分组显示。这些指标可以：
- 在仪表板中绑定为数据源
- 在规则条件中引用
- 作为 [AI Agent](./6-ai-agent.md) 的数据输入（绑定设备指标、整机快照或转换派生指标）

## 转换示例

### 1. 摄氏度转华氏度

```javascript
return {
  temp_f: input * 9 / 5 + 32
}
```

输出指标：`converted.temp_f`

### 2. 计算功率（电压 × 电流）

```javascript
// 假设输入包含 voltage 和 current
return {
  power: input.voltage * input.current,
  power_kw: (input.voltage * input.current) / 1000
}
```

### 3. 设备状态文本化

```javascript
return {
  status_text: input === 1 ? "在线" : "离线",
  is_online: input === 1
}
```

### 4. 调用扩展处理图像

```javascript
// 调用 YOLO 扩展做目标检测
const result = extensions.invoke('yolo-video', 'detect', {
  data: input
})

return {
  detections: result.detections,
  object_count: result.detections.length,
  has_person: result.detections.some(d => d.class === 'person')
}
```

### 5. 调用扩展查询外部数据（`extensions.invoke`）

`extensions.invoke(扩展ID, 命令, 参数)` 不限于图像——任何已安装扩展的命令都能调。比如用天气扩展给温度数据补充北京当前室外温度：

```javascript
// 拉取北京当前天气（扩展 ID 与命令名以扩展管理页为准）
const weather = extensions.invoke('weather.ext', 'get_current', { location: 'Beijing' })

return {
  temp_f: input * 9/5 + 32,
  outdoor_temp: weather.temp_f || 0
}
```

:::note 执行机制
转换引擎会在运行你的代码**之前**扫描代码中的 `extensions.invoke(...)` 调用、先异步执行扩展命令，再把结果注入代码上下文——所以上面写法是同步取值，无需 await。扩展不存在或执行失败会记录在执行记录的 `warnings` 里。
:::

### 6. 数值区间分类

```javascript
let level = 'normal'
if (input > 80) level = 'critical'
else if (input > 60) level = 'warning'
else if (input > 40) level = 'notice'

return {
  level: level,
  level_value: { normal: 0, notice: 1, warning: 2, critical: 3 }[level]
}
```

## 完整生命周期示例：从创建到仪表板

**第 1 步 · 用 CLI 创建转换**

```bash
# （可选）先验证代码逻辑，不落库
neomind transform test-code \
  --code 'return { temp_f: input * 9/5 + 32 }' \
  --input '{"temperature": 25}'

# 创建并启用
neomind transform create \
  --name "Fahrenheit Converter" \
  --scope global \
  --code 'return { temp_f: input * 9/5 + 32 }' \
  --output-prefix converted \
  --enabled true
```

**第 2 步 · 设备数据到达，转换自动执行**

当 sensor-01 发布 `{"temperature": 25}` 时，转换引擎按作用域匹配、毫秒级执行代码，输出派生指标 `converted.temp_f = 77` 并写入时序库（标识 `transform:<transform_id>:converted.temp_f`）。

**第 3 步 · 确认执行结果**

```bash
# <ID|NAME> 均支持：既可传 UUID，也可直接传唯一转换名称
neomind transform executions "Fahrenheit Converter" --limit 20
```

**第 4 步 · 绑定到仪表板或规则**

在[仪表板](./4-use-dashboard.md)或[自动化规则](./7-automation-rules.md)的数据源选择器中找到 **Transform** 分组，选中 `converted.temp_f` 即可使用。

## CLI 管理（支持 `<ID|NAME>` 自动解析）

`neomind transform` 的 `get`、`update`、`enable`、`disable`、`delete`、`executions` 和 `test-code` 子命令均支持传入**转换 ID 或唯一名称（`<ID|NAME>`）**：

```bash
# 创建转换
neomind transform create \
  --name "Fahrenheit Converter" \
  --scope global \
  --code 'return { temp_f: input * 9/5 + 32 }' \
  --output-prefix converted \
  --enabled true

# 列出所有转换 / 查看详情（支持传 ID 或名称）
neomind transform list
neomind transform get "Fahrenheit Converter"

# 使用已有转换的已保存代码进行测试
neomind transform test-code "Fahrenheit Converter" --input '{"temperature": 25}'

# 查看最近执行记录
neomind transform executions "Fahrenheit Converter" --limit 20

# 启用 / 禁用 / 更新 / 删除
neomind transform enable "Fahrenheit Converter"
neomind transform disable "Fahrenheit Converter"
neomind transform update "Fahrenheit Converter" --code 'return { temp_f: input * 1.8 + 32 }'
neomind transform delete "Fahrenheit Converter"
```

## REST API

```bash
# 创建转换
curl -X POST http://localhost:9375/api/automations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Fahrenheit Converter",
    "description": "Convert Celsius to Fahrenheit",
    "type": "transform",
    "enabled": true,
    "definition": {
      "scope": "global",
      "js_code": "return { temp_f: input * 9/5 + 32 }",
      "output_prefix": "converted",
      "complexity": 2
    }
  }'

# 测试未保存代码（Dry-Run 纯净策略）
curl -X POST http://localhost:9375/api/automations/transforms/test-code \
  -H "Content-Type: application/json" \
  -d '{"code": "return { temp_f: input * 9/5 + 32 }", "input": {"temperature": 25}}'

# 测试已保存转换
curl -X POST http://localhost:9375/api/automations/transforms/<transform_id>/test \
  -H "Content-Type: application/json" \
  -d '{"device_id": "sensor-01", "data": {"temperature": 25}}'
```

## 导入 / 导出

Transforms 页签右上角的 **Import / Export** 按钮支持批量导入导出（格式为 `neomind-transforms-YYYY-MM-DD.json`）。也可以在单个转换的操作菜单中选择 **Export** 导出单个转换。

## 与其他模块联动

| 模块 | 说明 |
|------|------|
| [仪表板](./4-use-dashboard.md) | 转换输出的派生指标可绑定为仪表板组件数据源 |
| [自动化规则](./7-automation-rules.md) | 规则条件可引用转换输出的 `transform:<prefix>:<field>` 指标 |
| [AI Agent](./6-ai-agent.md) | Agent 数据输入可订阅设备和转换生成的指标 |
| [设备](./3-onboard-device.md) | 转换处理设备发布的原始遥测数据 |
| [扩展](./9-extensions.md) | 转换代码可调用 `extensions.invoke()` 执行扩展命令 |

## 最佳实践

- **善用 Output Prefix**：为不同转换设置不同前缀（如 `converted`、`status`、`aggregated`），避免指标名冲突
- **读懂测试结论**：出现 `unverified` 时先保存再用 `/transforms/:id/test` 做真实扩展端到端验证
- **执行顺序**：复杂度按代码行数自动推导（`>10` 行 → `3`，否则 `2`）——依赖其他转换输出的转换保持结构清晰即可
- **作用域最小化**：能用 Device Type 就不用 Global，减少不必要的转换开销
- **代码简洁**：转换对每条数据执行，保持代码轻量（避免复杂循环/递归）

## 下一步

- [自动化规则](./7-automation-rules.md) — 在规则条件中引用转换输出的派生指标
- [使用仪表板](./4-use-dashboard.md) — 把派生指标绑定为仪表板组件数据源
- [扩展管理](./9-extensions.md) — 在转换中用 `extensions.invoke()` 调用扩展命令

---

*最后更新：2026-12-14*
