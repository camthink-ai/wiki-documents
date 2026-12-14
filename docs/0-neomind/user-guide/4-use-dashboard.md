---
description: "NeoMind 仪表板使用指南：Dashboard 2.0（Host & System Monitor 模板与 27 种内置组件）、编辑模式撤销/重做与 JSON 导入导出、系统/AI 数据源绑定、无头截图与 EK410 墨水屏快照 URL、公开分享与移动端适配。"
keywords: [NeoMind, 仪表板, dashboard, 组件, widget, system-health, snapshot, EK410, 分享]
tags: [NeoMind, 用户指南]
sidebar_label: "Use Dashboards"
---

# 使用仪表板

仪表板（Dashboard）是 NeoMind 的核心可视化界面。你可以用官方模板一键生成主机与系统监控大屏，也可以将 27 种内置组件及社区/扩展组件拖拽到画布上，绑定设备、系统、转换或 AI 数据源，实时观察遥测数据、AI 推理结果与设备状态。

## 总览

一个典型的事业部仪表板长这样——数值卡片、仪表盘、趋势曲线、实时图像流与 Agent 执行监控同屏呈现：

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-overview.png" alt="成品仪表板 — 数值卡片、趋势曲线、图像流与 Agent 执行监控" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

如果你选用了内置的 **Host & System Monitor（主机与系统监控）** 模板，无需手动配置任何传感器即可直接监测宿主机与 NeoMind 自身运行状态：

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-system-monitor.png" alt="Host & System Monitor（system-health）模板仪表板 — 宿主机 CPU/内存/GPU 与 NeoMind 运行监控" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

每个仪表板是一个**响应式 12 列网格**，具备以下特性：

- **实时更新**：通过 WebSocket / SSE 推送，数据变化秒级反映到组件
- **响应式布局**：桌面端拖拽编辑，支持最多 20 步撤销/重做；移动端自动堆叠为单列
- **可分享与无头快照**：生成带过期时间的公开链接，或直接生成无头浏览器渲染的 PNG / JPEG / EK410 墨水屏快照 URL
- **多实例**：在 **Settings → General → Instances** 注册并在侧边栏一键切换多个 NeoMind 后端实例

## 创建仪表板

点击左侧导航栏的 **Visual Dashboard（可视化仪表板）** 进入仪表板页面，点击新建按钮打开全屏的 **Create Dashboard（创建仪表板）** 对话框：

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-create-dialog.png" alt="Create Dashboard 对话框 — 模板选择（Host & System Monitor / Blank Canvas）与 Import JSON" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

对话框左侧栏提供两种创建模式：

| 模式 | 说明 |
|------|------|
| **From Template（从模板创建）** | 可选择 **Host & System Monitor**（模板 ID：`system-health`，预置宿主机 CPU/内存/GPU/磁盘/网络/设备与服务监控面板）或 **Blank Canvas**（空白画布），输入仪表板名称即可创建 |
| **Import JSON（导入 JSON）** | 拖拽或上传此前导出的 `.json` 仪表板配置文件，或直接粘贴 JSON 文本（支持自定义导入后的名称） |

也可以通过 CLI 创建：

```bash
# 创建空白自定义仪表板（默认）
neomind dashboard create --name "产线总览"

# 使用内置主机与系统监控模板创建
neomind dashboard create --name "System Monitor" --template system-health
```

> 当系统中还没有任何仪表板时，空画布页还会提供 **Create Dashboard** 与 **Ask AI**（用自然语言让 AI 代为搭建）两个快捷入口。

## 查看模式、编辑工具栏与快照菜单

仪表板有两种模式，通过顶部工具栏的 **齿轮 / 对勾图标** 切换：

| 模式 | 说明 | 图标 |
|------|------|------|
| **查看模式**（默认） | 锁定布局，仅展示实时数据。普通用户和分享链接访客看到的就是这个模式 | 齿轮图标 |
| **编辑模式** | 可拖拽组件位置与大小、添加/删除/修改组件，支持网格磁吸对齐 | 对勾图标 |

进入编辑模式后，工具栏会展开完整编辑与导出能力：

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-edit-toolbar.png" alt="仪表板编辑模式工具栏 — Add Component、撤销/重做、Export/Import JSON 与截图菜单" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| 工具栏功能 | 说明 |
|-----------|------|
| **Add Component（添加组件）** | 打开组件库侧边栏添加内置、扩展、市场或自定义组件 |
| **Undo / Redo（撤销 / 重做）** | 支持多达 20 步的画布布局与组件增删改撤销/重做（支持快捷键 `Ctrl/⌘ + Z`、`Ctrl/⌘ + Shift + Z`） |
| **Density（密度）** | 在 `compact`、`normal`、`spacious` 之间调整网格间距 |
| **Export / Import JSON** | 将当前仪表板完整配置导出为 `.json` 文件，或从 JSON 导入 |
| **Screenshot（截图菜单）** | 点击相机图标弹出三项快捷操作：**Download PNG**（直接下载当前画布 PNG）、**Copy Image URL**（复制公开无头快照 URL）、**Send to AI**（将当前仪表板截图发送给 AI Chat 进行分析） |

## 添加与配置组件

### 组件库（Dashboard 2.0）

在编辑模式下点击 **Add Component**，打开组件库面板。面板分四个页签：

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-widget-library.png" alt="组件库 — 按类别分组的 Dashboard 2.0 内置组件" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

| 页签 | 内容 |
|------|------|
| **Components（组件）** | 平台内置的 **27** 种组件（涵盖 Dashboard 2.0 新增的 7 种组件） |
| **Extensions（扩展）** | 已安装扩展附带的仪表板组件（如视频流播放、检测画面），完整扩展目录见 [扩展管理](./9-extensions.md) |
| **Marketplace（市场）** | 从[社区组件仓库](https://github.com/camthink-ai/NeoMind-Dashboard-Components)在线安装 |
| **Custom（自定义）** | 导入你自己开发的 `.zip` / `.tar.gz` / `.tgz` 组件包或服务器路径组件 |

内置组件按类别分组（其中加注 `2.0 新增` 为 Dashboard 2.0 新增组件）：

#### 指标与指示器（Indicators）

| 组件 | 用途 | 典型场景 |
|------|------|---------|
| **Value Card**（数值卡） | 大字号展示单个数值，支持单位、阈值变色 | 温度、湿度、计数器 |
| **LED Indicator**（LED 指示灯） | 开/关状态指示灯 | 设备在线状态、阀门开关 |
| **Sparkline**（迷你折线图） | 小型趋势线，嵌入紧凑布局 | 实时趋势预览 |
| **Progress Bar**（进度条） | 水平/垂直进度条 | CPU 占用、存储使用率 |
| **Gauge**（仪表盘，`2.0 新增`） | 纯 SVG 弧形（240°）/ 半圆（180°）/ 环形（360°）仪表盘，支持阈值变色 | CPU 使用率、水压、电压 |
| **KPI Group**（多指标 KPI 组，`2.0 新增`） | 在单张卡片内展示多个指标（支持图标/分割/列表/主推等多种布局） | 机房总览、多路环境指标 |

#### 图表（Charts）

| 组件 | 用途 | 典型场景 |
|------|------|---------|
| **Line Chart**（折线图） | 时序数据折线趋势 | 温度历史曲线、流量趋势 |
| **Area Chart**（面积图） | 带填充的时序图 | 累积量、库存水位 |
| **Bar Chart**（柱状图） | 离散数据对比 | 各产线产量、周统计 |
| **Pie Chart**（饼图 / 环形图） | 占比分布 | 设备类型分布、告警分类 |

#### 控件（Controls）

| 组件 | 用途 | 典型场景 |
|------|------|---------|
| **Command Button**（指令按钮） | 弹出指令表单对话框，向设备或扩展发送指令 | 远程开关、参数下发 |

#### 业务组件（Business Components）

| 组件 | 用途 | 典型场景 |
|------|------|---------|
| **Agent Monitor Widget**（Agent 监控） | Agent 选择器、实时状态、统计与执行历史 | 巡检 Agent 监控 |
| **AI Analyst**（AI 分析师） | 对图像、指标、数据源做时间线式 AI 分析 | 数据解读、异常归因 |
| **Device Card**（设备卡片，`2.0 新增`） | 单设备综合摘要卡，集成在线状态徽章、关键指标与快捷指令 | 重点设备单卡监控 |
| **Alert Feed**（告警动态，`2.0 新增`） | 系统告警与规则触发消息的实时信息流，支持一键确认已读 | 运维中心告警面板 |

#### 展示与内容（Display & Content）

| 组件 | 用途 | 典型场景 |
|------|------|---------|
| **Image Display**（图像展示） | 显示最新一帧图像 + AI 标注框 | YOLO 检测结果、抓拍画面 |
| **Image History**（图像历史） | 按时间浏览历史图像 | 安防回放、事件追溯 |
| **Web Display**（网页嵌入） | iframe 嵌入外部网页 | 第三方监控面板、文档 |
| **Markdown Display**（Markdown 文本） | 富文本说明 | 仪表板标题说明、操作指南 |
| **Section Header**（分区标题，`2.0 新增`） | 分组横幅与视觉分隔线 | 划分子系统区域 |
| **Status Table**（状态表格，`2.0 新增`） | 高密度多指标或设备集群总览表 | 整站设备状态一览 |
| **Clock Banner**（时钟横幅，`2.0 新增`） | 实时数字时钟、日期与平台设备集群摘要横幅 | 大屏顶部页眉 |

#### 空间与媒体（Spatial & Media / Layout）

| 组件 | 用途 | 典型场景 |
|------|------|---------|
| **Map Display**（地图） | GPS 坐标标注 + 轨迹 | 车辆定位、资产分布 |
| **Video Display**（视频流） | RTSP / RTMP / HLS 实时视频流 | NE301/NE101 实时画面 |
| **Custom Layer**（自定义图层） | 自由容器，组合设备、指标与指令 | 组态图、平面图覆盖层 |

### 配置组件与数据源绑定

从组件库点击一个组件类型后，它会添加到画布上，同时弹出配置面板。

**① 数据源绑定（Data Source）**

NeoMind 支持五类统一数据源（配置时自动生成数据源标识）：

| 类型前缀 | 示例 | 含义 |
|----------|------|------|
| `device` | `device:esp32-01:temperature` | 设备上报或 AI 写回的指标 |
| `extension` | `extension:weather-forecast:temperature` | 已安装扩展提供的指标 |
| `transform` | `transform:tf-01:avg_temp` | 数据转换派生指标 |
| `system` | `system:host:cpu_usage` / `system:neomind:devices_online` | 宿主机（`system:host:*`）与 NeoMind 服务自身（`system:neomind:*`）的持久化指标 |
| `ai` | `ai:{agent_id}:{field}` | AI Agent 发布的**结构化输出字段**（开启发布开关后即可在仪表板绑定） |

:::tip 常用 `system:` 指标一览

| 命名空间 | 常用指标 |
|----------|---------|
| `system:host`（宿主机） | `cpu_usage`、`memory_percent`、`used_memory_gb`、`disk_usage_percent`、`net_rx_kbps`、`net_tx_kbps`、`cpu_temp_c`、`gpu_usage` 等 |
| `system:neomind`（平台） | `process_cpu_percent`、`process_memory_mb`、`data_dir_mb`、`uptime_secs`、`devices_total`、`devices_online`、`active_alerts` 等 |

:::

**② 显示与布局选项**

- **标题 / 单位 / 颜色阈值**：配置显示名称、单位以及超阈值变色规则
- **时间范围**：图表组件支持预设时间窗（最近 5 分钟 ~ 24 小时、今天 / 昨天 / 本周）或自定义
- **拖拽与缩放**：按住拖拽磁吸对齐，拖动右下角调整尺寸，选中后按 Delete 删除

## 实时数据流

NeoMind 通过 **WebSocket / SSE** 把数据推送到前端：

- 设备 / 扩展 / AI 数据变更 → 后端事件总线 → 前端订阅组件秒级刷新
- 断线时前端自动重连并补齐最近数据

## 数据浏览（Data Explorer）

**Data Explorer** 页面用于集中浏览平台上的所有数据源（`device` / `extension` / `transform` / `system` / `ai`），也是 [数据推送](./7c-data-push.md) 的管理入口（**Push** 标签）。

点击任意数据源进入**全屏详情视图**：

- **左栏（当前状态）** — 数值卡片与元信息；数值型指标附带 min / max / avg 统计网格
- **右栏（历史）** — 趋势图（数值型指标）+ 服务端分页历史表格（字符串 / 布尔 / 图像类指标仅展示表格）

## 分享仪表板与无头快照 URL

可以将仪表板生成**公开分享链接**或**无头服务端渲染快照图像 URL**（适合免登录屏显、CamThink EK410 墨水屏刷新与 AI 巡检）：

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-share-dialog.png" alt="分享对话框 — 公开分享链接与无头快照 URL 参数生成器" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

1. 在仪表板工具栏点击 **Share（分享）** 图标
2. 点击 **New Link（新建链接）**，选择过期时间（1 小时～30 天或永不过期）并决定是否开启**交互模式**（仅允许触发显式开放的指令，始终不可改布局）
3. 复制生成的分享链接（`https://your-host/share/<token>`）或下方的 **Snapshot Image URL（快照图像 URL）**

### 无头快照 URL 与 CLI 截图

后端通过宿主机安装的 Chrome / Edge / Chromium 无头渲染真实 Web 仪表板，确保 100% 还原 CSS 与图表：

- **公开分享快照接口**：`GET /api/share/{token}/snapshot`（免登录，受分享 Token 授权）
- **已鉴权实时快照接口**：`GET /api/dashboards/{id}/snapshot`（需 JWT 或 API Key）

常用参数与格式预设：

| 参数 | 可选值 / 示例 | 说明 |
|------|--------------|------|
| **分辨率预设** | `1920x1080`（默认）、`2560x1440`、`1440x900`、`1280x800`、`800x480`、`400x300`、`auto` | 指定渲染画布宽高 |
| **缩放适配** | `clip`（横屏裁剪）、`fit`（整板缩放适应）、`full`（长图完整截取） | 控制内容在目标分辨率中的裁切与缩放 |
| **输出格式** | `png`（默认）、`jpg`、`ek410-frame` | `ek410-frame` 输出 **960 KB** 原生 `1600×1200` Spectra 6 色 4bpp 帧，可直接供 EK410 墨水屏 `display_url` / `wakeUrl` 拉取 |
| **其他控制** | `max_kb`（如 `700` / `300`）、`theme`（`light` / `dark`）、`rotate`（`0` / `90` / `180` / `270`） | 限制文件体积、切换主题与旋转角度 |

也可以使用 CLI 截图或生成公开快照链接：

```bash
# 本地渲染并保存 1920x1080 PNG 快照
neomind dashboard snapshot dash-001

# 为 EK410 墨水屏或嵌入式屏幕生成 800x480 JPEG 并确保返回公开 snapshot_url
neomind dashboard snapshot dash-001 \
  --width 800 --height 480 --fit fit --image-format jpg --max-kb 700 --share-url

# 直接导出 EK410 原生 960 KB 四位色深帧
neomind dashboard snapshot dash-001 --image-format ek410-frame -o /tmp/ek410.bin
```

:::warning 分享链接不泄露敏感信息
分享链接与公开快照接口不会暴露 API Key 或其他未分享的仪表板；过期后链接与对应快照立即失效。
:::

## 移动端适配

<img src="https://resources.camthink.ai/NeoMind/v150/dashboard-mobile.png" alt="仪表板移动端 — 单列堆叠布局" style={{width: '50%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

- **响应式断点**：`< 768px` 自动切换为单列堆叠布局
- **编辑模式**：移动端默认禁用拖拽编辑，建议在桌面端完成编排
- **触摸交互**：图表支持双指缩放、滑动平移
- **移动 Web**：浏览器直接访问 `http://your-host:9375` 即可，无需安装 App

## 多实例仪表板

如果你管理多个 NeoMind 后端（如厂房的多台边缘服务器），可在 **Settings → General → Instances** 中注册并测试各个实例（或在侧边栏实例切换器中快速打开）。注册后可一键切换到对应实例——仪表板展示的是当前激活实例的设备与系统数据。

## 社区组件与自定义组件

内置的 27 种组件覆盖了常见可视化需求。如果需要更多组件，NeoMind 提供两种扩展方式：

### 方式一：从社区市场安装（Marketplace）

在组件库面板切换到 **Marketplace** 标签页，浏览并一键安装 [NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components) 社区仓库中的组件，安装后出现在 **Marketplace** 分类下。

### 方式二：导入本地组件包（`.zip` / `.tar.gz` / `.tgz` / 目录）

1. 切换到 **Custom** 标签页，点击 **Import Component** 按钮
2. 上传 **`.zip`**、**`.tar.gz`** 或 **`.tgz`** 格式的组件包，或在桌面/服务器部署下使用**服务器路径导入**
3. 组件包内必须包含 `manifest.json`（组件元数据）和 `bundle.js`（IIFE 格式组件代码）

也可以在终端中用 CLI 校验与安装组件：

```bash
# 列出所有可用组件（含内置 27 种、已安装自定义/市场组件与扩展组件）
neomind widget list

# 列出社区市场组件
neomind widget market-list

# 安装市场组件
neomind widget market-install <组件ID>

# 安装前先校验本地目录 / .zip / .tar.gz / .tgz 组件包
neomind widget validate ./my-widget.tgz

# 安装本地组件包（支持目录、.zip、.tar.gz / .tgz）
neomind widget install ./my-widget.tgz
```

### 自研组件

想开发自己的组件？NeoMind 组件本质是一个包含 `manifest.json` 和 IIFE 格式 `bundle.js` 的组件包（用 React 编写，可由 `neomind widget create` 生成脚手架）。完整开发流程见 [开发指南 — Dashboard 组件开发](../developer-guide/8-dashboard-component-dev.md)。

## 下一步

- [AI Chat](./5-ai-chat.md) — 用自然语言查询设备数据或分析仪表板截图
- [AI Agent](./6-ai-agent.md) — 定时/事件触发的自主巡检并将 AI 指标写回设备或仪表板
- [自动化规则](./7-automation-rules.md) — 数据越界自动告警

---

*最后更新：2026-12-12*
