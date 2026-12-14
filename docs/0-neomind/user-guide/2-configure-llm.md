---
description: "在 NeoMind 中配置 LLM 后端：内置模型（Built-in Model，6 款编译内建目录、一键下载、完全离线、含视觉款）、Ollama、llama.cpp 与云端模型（OpenAI/Anthropic/DeepSeek/Qwen/GLM/Kimi/MiniMax/Gemini）的配置步骤、CLI 命令与运行时管理。"
keywords: [NeoMind, LLM, Ollama, llama.cpp, RKNN3, Spark-X2.6, qwen3.5, 模型配置, 多模态, CLI]
tags: [NeoMind, 用户指南]
sidebar_label: "Configure LLM Backend"
---

# 配置 LLM 后端

NeoMind 的 AI Agent 与 AI Chat 依赖 LLM 后端理解自然语言并执行指令。本文介绍如何通过 **Web UI** 或 **CLI** 配置本地或云端 LLM。

## 后端总览

NeoMind 支持本地与云端两大类 LLM 后端：

| 类别 | 后端 / 预设 | 默认 / 推荐模型 | 备注 |
|------|-------------|-----------------|------|
| **本地（零配置）** | 内置模型（Built-in Model） | `Spark-X2.6-1.7B`（共 6 款内置目录） | 无需 API Key、完全离线，卡片内一键下载，见[下节](#内置模型built-in-model零配置) |
| **本地** | Ollama | `qwen3.5:4b` | 完全离线，通过 `/api/chat` 原生协议接入 |
| **本地** | llama.cpp（自托管） | 服务端加载模型 | 自行运行 `llama-server`，支持一键探测 |
| **云端** | OpenAI | `gpt-4.1-mini` | OpenAI 协议，需 API Key |
| **云端** | Anthropic | `claude-sonnet-4-5` | Anthropic 协议，需 API Key |
| **云端** | DeepSeek | `deepseek-chat` | 支持 OpenAI / Anthropic 双协议 |
| **云端** | Qwen（阿里） | `qwen3.5-plus` | 支持 OpenAI / Anthropic 双协议 |
| **云端** | GLM（智谱） | `glm-5` | 支持 OpenAI / Anthropic 双协议 |
| **云端** | Kimi（月之暗面） | `kimi-k2.5` | 支持 OpenAI / Anthropic 双协议 |
| **云端** | MiniMax | `MiniMax-M2.5` | 支持 OpenAI / Anthropic 双协议 |
| **云端** | Gemini（Google） | `gemini-2.5-flash` | OpenAI 兼容端点，需 API Key |
| **云端** | Custom（自定义网关） | 任意 | 任意 OpenAI 兼容或 Anthropic 兼容端点 |

> **快速选型**：本地零配置首选 **Spark-X2.6-1.7B**（Apache-2.0，1.77 GB，最低 3 GB 内存，64K 默认 / 1M 最大上下文）。内存充裕（4.8 GB+）且需要强端侧 Agent 与原生视觉时选 **Qwen3.5-4B**；使用 Ollama 时推荐 `qwen3.5:4b`。

## 内置模型（Built-in Model，零配置）

**Settings → AI & Capabilities → LLM Backends** 顶部的 **Built-in Model** 卡片就是内置模型：平台自带推理运行时（默认 `llama.cpp` `b12977`，Rockchip RKNPU3 平台自动启用 `neomind-rkllm-server` `v0.5.4`），模型从官方目录按需下载——**无需 API Key、无外部依赖、完全离线**，下载完成即可作为系统默认后端使用。

### 编译内建模型目录（6 款）

在线时目录可从远程清单（[camthink-ai/NeoMind-Runtimes](https://github.com/camthink-ai/NeoMind-Runtimes) 的 `models/catalog.json`，可通过 `NEOMIND_CATALOG_URL` 覆盖）动态获取；离线时自动回退到编译期内置的 6 款精选模型：

| 模型 | 量化 | 体积 | 最低内存 | 上下文（默认 / 最大） | 角色与说明 |
|------|------|------|---------|----------------------|------------|
| **Spark-X2.6-1.7B** | `q4_k_m` | 1.77 GB | 3 GB | 64K / 1M | **默认推荐**——Apache-2.0 中英双语 · 混合注意力 · 64K Pareto 默认窗（73.9% v1.4.0 门控基准） |
| **Spark-X2.6-4B** | `q4_k_m` | 3.54 GB | 6 GB | 128K / 1M | Apache-2.0 中英双语 · 混合注意力原生 1M 上下文 · 可控思考预算 |
| **LFM3-1.7B** | `q4_k_m` | 1.10 GB | 3 GB | 128K / 128K | LiquidAI 新一代 · 思考优先（内置不可关）+ 工具调用 |
| **Qwen3.5-4B** | `q4_k_m` | 2.74 GB（+672 MB mmproj） | 4.8 GB | 128K / 256K | 端侧强 Agent · **自带视觉**（`mmproj` 随模型自动下载；8K 下退化明显） |
| **MiniCPM-V-4.7-1B** | `q4_k_m` | 0.67 GB（+901 MB mmproj） | 2.4 GB | 32K / 32K | **视觉伴侣（VLM）**——独立端口与主模型并行，专责 `vision` 工具与聊天看图委托 |
| **LFM3-VL-2B** | `q4_k_m` | 1.10 GB（+203 MB mmproj） | 3 GB | 32K / 32K | **视觉伴侣（VLM）**——思考优先 · 配 Q8 `mmproj`（203 MB） |

### 如何按内存与设备选型

启动时上下文窗口会根据主机可用内存与 KV 成本自动封顶（默认采用 `q8_0` KV 缓存量化）：

| 硬件 / 场景 | 推荐模型 | 关键说明 |
|-------------|---------|---------|
| **3–4 GB 内存 / 默认均衡** | **Spark-X2.6-1.7B** / **LFM3-1.7B** | 首选 Spark-X2.6-1.7B（1.77 GB，最低 3 GB，64K 默认 / 1M 上下文）；偏好思考+工具可选 LFM3-1.7B |
| **4.8 GB+ 内存 / Agent + 视觉** | **Qwen3.5-4B** | 2.74 GB + 672 MB mmproj，128K 默认上下文按内存封顶；勿设到 8K 以下 |
| **6 GB+ 内存 / 长上下文强推理** | **Spark-X2.6-4B** | 3.54 GB，最低 6 GB 内存，128K 默认 / 1M 原生上下文，支持可控思考预算 |
| **轻量独立视觉伴侣** | **MiniCPM-V-4.7-1B** / **LFM3-VL-2B** | 分别仅需 2.4 GB / 3 GB 内存，在独立端口并行服务看图与 `vision` 工具，不顶替主模型 |
| **Rockchip RKNPU3 硬件** | 按模型选型即可 | 自动启用 `neomind-rkllm-server` `v0.5.4` NPU 服务；其余平台使用 `llama.cpp` `b12977` |

### 下载、切换与激活（Web UI）

1. **Download（一键下载）** — 未安装模型时点击下载即可获取推荐模型（`Spark-X2.6-1.7B`），支持进度实时推送与断点续传。
2. **Switch Model（切换模型）** — 可在向导中切换目录模型，或导入本地 GGUF / RKNN3 文件（上传或路径导入，自动校验 SHA-256）。
3. **Activate（设为默认）** — 引擎 **Running** 时点击设为默认后端（供 AI Chat、Agent 与规则使用）；停用释放内存但保留模型文件。

### 视觉理解（VLM）

- **轻量纯视觉伴侣**：安装 **MiniCPM-V-4.7-1B** 或 **LFM3-VL-2B**：
  - 平台自动拉取 `mmproj` 并在独立端口启动视觉实例，供聊天看图与 `vision` 工具调用。
- **单模型兼顾推理与视觉**：直接选择 **Qwen3.5-4B**，安装时会自动附带 672 MB `mmproj-F16.gguf` 文件。

## 方式一：Web UI 配置（推荐）

### Step 1：准备 Ollama（如使用本地外置后端）

按 [ollama.com](https://ollama.com) 指引安装并拉取模型（默认监听 `http://localhost:11434`）：

```bash
# 安装 Ollama（macOS / Linux）
curl -fsSL https://ollama.com/install.sh | sh

# 推荐模型（4B；建议配合 16K 以上上下文）
ollama pull qwen3.5:4b

# 如需视觉能力，可拉取视觉模型
ollama pull minicpm-v   # 或 llava 等
```

> 如果只使用内置模型或云端后端，可跳过此步。

### Step 2：进入 LLM 后端设置

打开 **Settings → AI & Capabilities → LLM Backends**：

<img src="https://resources.camthink.ai/NeoMind/v150/settings-llm-list.png" alt="Settings — AI & Capabilities — LLM Backends 后端管理列表" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

页面按后端类型呈现卡片（Built-in Model / Ollama / llama.cpp / Cloud AI），点击对应卡片中的 **Add Instance** 打开配置对话框。

### Step 3：配置本地或云端后端

#### 本地后端（Ollama / 自托管 llama.cpp）

<img src="https://resources.camthink.ai/NeoMind/v150/settings-llm-local-dialog.png" alt="本地 LLM 配置对话框 — Ollama 与 llama.cpp 实例配置" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

本地 LLM 配置对话框针对两种运行时提供专门表单：

- **Ollama**：
  - **Endpoint**：默认 `http://localhost:11434`（远程填实际 IP），点刷新探测连通性。
  - **Model & Instance Name**：从已拉取模型下拉选择（含模型体积）或手动输入，并填写实例名称。
  - **能力标签与覆盖**：显示自动探测的工具调用、视觉、上下文与思考能力，支持手动调整 **Multimodal** 开关与 **Thinking Effort**。
  - **Sampling Parameters（可折叠抽屉）**：调整 `Temperature`、`Top-P`、`Top-K`。
- **llama.cpp（自托管）**：
  - **Endpoint**：默认 `http://127.0.0.1:8080`，点击 **Detect** 自动探测模型名称、版本、上下文长度、槽位数与延迟。
  - **Instance Name** 与能力标签/覆盖。
  - **Advanced（可折叠抽屉）**：可选 `API Key`，以及 `Temperature`、`Top-P`、`Top-K`。

#### 云端后端（Cloud AI）

<img src="https://resources.camthink.ai/NeoMind/v150/settings-llm-cloud-dialog.png" alt="云端 AI 添加对话框 — 双协议切换、厂商快捷预设与实时能力预览" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

云端 AI 添加对话框采用协议优先（Protocol-first）设计：

1. **厂商快捷预设**：提供 `OpenAI`、`Anthropic`、`DeepSeek`、`Qwen`、`GLM`、`Kimi`、`MiniMax`、`Gemini` 及 `Custom`，点击自动填充。
2. **协议切换（Protocol）**：支持在 **OpenAI-compatible（OpenAI 兼容）** 与 **Anthropic** 之间一键切换：
   - 对支持双协议的 DeepSeek / Qwen / GLM / Kimi / MiniMax，切换协议时会自动更新对应端点。
   - 选择 Anthropic 协议时，右侧会显示 `/v1 auto` 自动补全提示。
3. **Name + Model 与能力预览**：输入模型名自动查询能力目录，下方展示 **Detected** 预览（上下文、`Vision`、`Thinking`、`Tools`）。
4. **Endpoint + API Key**：确认或自定义网关地址，并填写加密保存的 API Key。
5. **Advanced（可折叠抽屉）**：默认 `Context: Auto`（自动使用探测到的上下文窗口），需要时可手动覆盖上下文长度。

### Step 4：设为默认并验证

在 **AI Chat** 顶部的紧凑模型选择器中切换默认后端，每个实例左侧都会显示三态实时健康圆点：
- **绿色**：在线可用
- **红色 + `Offline` 徽章**：离线不可达
- **空心灰圈**：尚未探测

<img src="https://resources.camthink.ai/NeoMind/v150/chat-model-picker.png" alt="AI Chat 模型选择器 — 三态健康指示圆点与快速切换" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

发送一句问候验证回复；如无响应，请核对 Ollama 是否运行、API Key 是否有效，或查阅 [故障排查](./10-troubleshooting.md)。

## 方式二：CLI 配置

不想点界面？以下命令完成从创建到激活的全流程。

### 1. 查看现有后端

```bash
neomind llm list
```

### 2. 查看可用模型（Ollama）

```bash
# 列出 Ollama 已拉取的模型
neomind llm models

# 或指定远程 Ollama
neomind llm models --endpoint http://192.168.1.100:11434
```

### 3. 创建后端

```bash
# Ollama 本地
neomind llm create --name local --type ollama \
  --endpoint http://localhost:11434 --model qwen3.5:4b

# OpenAI 云端
neomind llm create --name openai --type openai \
  --endpoint https://api.openai.com/v1 \
  --model gpt-4.1-mini --api-key sk-xxxx

# GLM 云端（OpenAI 兼容）
neomind llm create --name glm --type openai \
  --endpoint https://open.bigmodel.cn/api/paas/v4 \
  --model glm-5 --api-key xxx.xxx.xxx

# 自定义网关（OpenRouter 等，走 OpenAI 兼容协议）
neomind llm create --name router --type openai \
  --endpoint https://openrouter.ai/api/v1 \
  --model anthropic/claude-3.5-sonnet --api-key sk-or-xxxx
```

创建成功会返回后端 ID（如 `local` 或随机 ID）。

### 4. 测试连接

```bash
neomind llm test local
```

### 5. 设为默认

```bash
neomind llm activate local
```

### 6. 其他常用命令

```bash
# 查看后端详情（含能力标签）
neomind llm get local

# 更新模型或参数
neomind llm update local --model qwen3.5:8b --temperature 0.5

# 删除后端
neomind llm delete local
```

<details>
<summary>CLI 参数速查</summary>

| 命令 | 说明 | 关键参数 |
|------|------|---------|
| `llm list` | 列出所有后端 | — |
| `llm get <id>` | 查看详情 | — |
| `llm models` | 列出 Ollama 可用模型 | `--endpoint <url>` |
| `llm create` | 创建后端 | `--name` `--type` `--endpoint` `--model` `--api-key` `--temperature` |
| `llm update <id>` | 更新配置 | `--model` `--endpoint` `--api-key` `--temperature` |
| `llm test <id>` | 测试连接 | — |
| `llm activate <id>` | 设为默认 | — |
| `llm delete <id>` | 删除 | — |

</details>

## 思考力度（Thinking Effort）

对支持推理的模型，可在后端详情或编辑对话框中统一控制思考力度：**none / low / medium / high**（部分后端支持更细档位）。NeoMind 将该开关自动映射到各后端原生参数——Ollama 的 `think` 级别、OpenAI / 自定义 / GLM / Google 的 `reasoning_effort`、DeepSeek / Anthropic 的 `thinking`、Qwen 的 `enable_thinking`；不支持推理的后端会显示为只读徽标。

:::note Ollama 端点
NeoMind 调用 Ollama 的**原生 `/api/chat` 端点**（不是 `/v1/chat/completions`）——因此支持思维链（`thinking`）、原生多模态与 Ollama 原生流式/工具调用协议。自测时的 curl 示例与常见 404 排查见 [故障排查 — LLM / Ollama](./10-troubleshooting.md#llm--ollama)。
:::

## 多模态（视觉）能力

NeoMind 支持图像输入与视觉分析。视觉能力的启用取决于模型：

- **内置模型**：选 **Qwen3.5-4B**，或加装 **MiniCPM-V-4.7-1B** / **LFM3-VL-2B**（见[内置模型](#内置模型built-in-model零配置)）
- **Ollama**：拉取视觉模型（如 `minicpm-v` / `llava`）后，即可在 [AI Chat](./5-ai-chat.md) 中上传图片提问
- **云端**：`gpt-4o`、`gpt-4.1-mini`、`claude-sonnet-4-5`、`gemini-2.5-flash`、`qwen-vl`、`glm-4v` 等（可在 **Detected** 确认 `Vision`）

NeoMind 会自动探测模型的多模态能力（通过能力注册表 + 运行时探测 + 名称匹配）。如果自动探测不准，可在后端编辑弹窗中手动覆盖 **Multimodal** 开关。

## 设置默认后端

一个 NeoMind 实例可配置**多个 LLM 后端**，但只有一个被标记为**默认**。默认后端用于：

- AI Chat 的初始对话
- 计划型 Agent 的执行
- 规则引擎中的 LLM 分析

:::tip 切换默认
- **Web UI**：AI Chat 模型选择器 → 点选要设为默认的后端
- **CLI**：

```bash
# 查看所有后端及当前默认
neomind llm list

# 将指定后端设为默认
neomind llm activate local
```
:::

## 运行时升级与管理（llama.cpp / RKNN3 NPU）

内置模型的推理引擎可**独立于平台版本升级**。内置卡片引擎列表下方有一行运行时状态，显示当前硬件变体与基线版本：

| 平台 / 硬件 | 运行时服务 | `v1.5.0` 内置基线 | 说明 |
|-------------|-----------|------------------|------|
| 通用 CPU / CUDA / Vulkan / Jetson | `llama.cpp` | `b12977` | 自动检测 NVIDIA GPU / Jetson 启用 CUDA，其余使用 CPU |
| Rockchip RKNPU3（arm64） | `neomind-rkllm-server` | `v0.5.4` | 检测到 `/dev/rknpu3` 或 RK1828 PCIe 时自动启用 |

有可用更新时，状态行会出现「可更新」徽章。

### 升级与回退

1. 点击「可更新」徽章或行尾设置图标打开运行时对话框（需管理员权限）。
2. 对话框显示 `当前版本 → 推荐版本`，点击 **升级到 xxx** 下载并安装（实时显示进度），完成后自动重启内置 LLM 服务。
3. **回退**：删除最近一次升级的运行时，回落到上一版或随平台安装的捆绑版本。
4. **变体覆盖**：可在界面手动切换（自动/CPU/CUDA/Vulkan/Jetson/RKNN3），或设 `NEOMIND_BUILTIN_RUNTIME_VARIANT`。

推荐版本来自更新通道（[camthink-ai/NeoMind-Runtimes](https://github.com/camthink-ai/NeoMind-Runtimes) 的 `runtimes.json`），所有自托管构建均带 SHA-256 校验。升级仅写入数据目录的版本化缓存（`data/llama-server/<版本>/`），无需 root、不改安装目录，systemd / Docker / 裸 `neomind serve` / 桌面端行为一致；损坏的缓存会在启动时自动剔除并回退。

## 受限网络（镜像与离线安装）

部分网络环境无法直连 `huggingface.co` / `github.com`。三个下载源均支持镜像覆盖（**Settings → AI & Capabilities → LLM Backends → 内置卡片 → 运行时 → 下载源**，或环境变量）：

| 源 | 设置键 | 环境变量 | 镜像示例 |
|----|--------|----------|----------|
| 模型下载（HuggingFace） | `llm_hf_base_url` | `NEOMIND_HF_BASE_URL` | `https://hf-mirror.com` |
| 模型目录 | `llm_catalog_url` | `NEOMIND_CATALOG_URL` | 任意可达的 `catalog.json` 副本 |
| 运行时更新通道 | `llm_runtime_channel_url` | `NEOMIND_RUNTIME_CHANNEL_URL` | 任意可达的 `runtimes.json` 副本 |

优先级：**设置 &gt; 环境变量 &gt; 默认**；留空恢复默认。模型下载仍执行 SHA-256 校验，镜像不会削弱完整性；目录不可达时模型列表会回退并提示「内置目录」。

**完全离线**时，模型向导提供两条离线安装路径：**导入服务器上的模型文件**（填绝对路径）或**上传模型文件**（流式上传，上限 12 GB）——平台解析模型头并做校验，失败时自动回滚。所有下载链路同样支持 `HTTP(S)_PROXY` 环境变量。

## 下一步

- [接入设备](./3-onboard-device.md) — 让 NeoMind 开始接收遥测数据
- [使用仪表板](./4-use-dashboard.md) — 可视化你的设备数据
- [AI Chat](./5-ai-chat.md) — 用自然语言查询设备状态

---

*最后更新：2026-12-12*
