---
description: "Configure LLM backends in NeoMind: Built-in Model (6-model compiled-in catalog, one-click download, fully offline, vision companions), Ollama, llama.cpp, and Cloud AI (OpenAI/Anthropic/DeepSeek/Qwen/GLM/Kimi/MiniMax/Gemini), plus CLI & runtime upgrades."
keywords: [NeoMind, LLM, Ollama, llama.cpp, RKNN3, Spark-X2.6, qwen3.5, model config, multimodal, CLI]
tags: [NeoMind, User Guide]
sidebar_label: "Configure LLM Backend"
---

# Configure LLM Backend

NeoMind's AI Agent and AI Chat rely on an LLM backend to understand natural language and execute instructions. This guide covers configuring local or cloud LLMs via **Web UI** or **CLI**.

## Backend Overview

NeoMind supports local and cloud LLM backends across two deployment paths:

| Category | Backend / Preset | Default / Recommended Model | Notes |
|----------|-----------------|-----------------------------|-------|
| **Local (zero config)** | Built-in Model | `Spark-X2.6-1.7B` (6 compiled-in models) | No API key, fully offline — one-click download on the card, see [section below](#built-in-model-zero-config) |
| **Local** | Ollama | `qwen3.5:4b` | Fully offline via native `/api/chat` |
| **Local** | llama.cpp (self-hosted) | Loaded on `llama-server` | Self-hosted server with one-click Detect |
| **Cloud** | OpenAI | `gpt-4.1-mini` | OpenAI protocol, API key required |
| **Cloud** | Anthropic | `claude-sonnet-4-5` | Anthropic protocol, API key required |
| **Cloud** | DeepSeek | `deepseek-chat` | Dual-protocol (OpenAI & Anthropic) |
| **Cloud** | Qwen (Alibaba) | `qwen3.5-plus` | Dual-protocol (OpenAI & Anthropic) |
| **Cloud** | GLM (Zhipu) | `glm-5` | Dual-protocol (OpenAI & Anthropic) |
| **Cloud** | Kimi (Moonshot) | `kimi-k2.5` | Dual-protocol (OpenAI & Anthropic) |
| **Cloud** | MiniMax | `MiniMax-M2.5` | Dual-protocol (OpenAI & Anthropic) |
| **Cloud** | Gemini (Google) | `gemini-2.5-flash` | OpenAI-compatible endpoint, API key required |
| **Cloud** | Custom gateway | Any | Any OpenAI-compatible or Anthropic-compatible gateway |

> **Quick pick**: For zero-config local inference, start with **Spark-X2.6-1.7B** (Apache-2.0, 1.77 GB, 3 GB RAM floor, 64K default / 1M max context). With 4.8 GB+ RAM and a need for strong edge agents with built-in vision, choose **Qwen3.5-4B**; on Ollama, use `qwen3.5:4b`.

## Built-in Model (Zero Config)

The **Built-in Model** card at the top of **Settings → AI & Capabilities → LLM Backends** is the built-in backend: the platform ships a local inference runtime (`llama.cpp` `b12977` by default, or `neomind-rkllm-server` `v0.5.4` on Rockchip RKNPU3 hosts) and downloads models on demand — **no API key, no external dependencies, fully offline**.

### Compiled-In Model Catalog (6 Models)

When online, the catalog refreshes from a remote manifest (`models/catalog.json` in [camthink-ai/NeoMind-Runtimes](https://github.com/camthink-ai/NeoMind-Runtimes), overridable via `NEOMIND_CATALOG_URL`); offline, it falls back to the 6 compiled-in models:

| Model | Quant | Size | Min RAM | Context (Default / Max) | Role & Notes |
|-------|-------|------|---------|-------------------------|--------------|
| **Spark-X2.6-1.7B** | `q4_k_m` | 1.77 GB | 3 GB | 64K / 1M | **Default & recommended** — Apache-2.0 zh+en · hybrid attention · 64K Pareto default (73.9% v1.4.0 gate) |
| **Spark-X2.6-4B** | `q4_k_m` | 3.54 GB | 6 GB | 128K / 1M | Apache-2.0 zh+en · hybrid attention 1M max context · controllable thinking budget |
| **LFM3-1.7B** | `q4_k_m` | 1.10 GB | 3 GB | 128K / 128K | LiquidAI next-gen · integral thinking-first + tool calling |
| **Qwen3.5-4B** | `q4_k_m` | 2.74 GB (+672 MB mmproj) | 4.8 GB | 128K / 256K | Strong edge agent · **built-in vision** (`mmproj` downloaded alongside; degrades sharply at 8K) |
| **MiniCPM-V-4.7-1B** | `q4_k_m` | 0.67 GB (+901 MB mmproj) | 2.4 GB | 32K / 32K | **Vision companion (VLM)** — runs on its own port alongside the main model for `vision` tool & chat image delegation |
| **LFM3-VL-2B** | `q4_k_m` | 1.10 GB (+203 MB mmproj) | 3 GB | 32K / 32K | **Vision companion (VLM)** — thinking-first · 203 MB Q8 `mmproj` |

### Choosing a Model for Your Hardware

At startup, NeoMind automatically caps the context window to available RAM and KV-cache cost (`q8_0` KV quantization by default):

| Hardware / Scenario | Recommended Model | Key Notes |
|---------------------|-------------------|-----------|
| **3–4 GB RAM / Balanced default** | **Spark-X2.6-1.7B** / **LFM3-1.7B** | Start with Spark-X2.6-1.7B (1.77 GB, 3 GB min RAM, 64K / 1M context); pick LFM3-1.7B for thinking-first tool calling |
| **4.8 GB+ RAM / Edge agent + vision** | **Qwen3.5-4B** | 2.74 GB + 672 MB mmproj, 128K default context capped to RAM; never drop below 8K context |
| **6 GB+ RAM / Long-context reasoning** | **Spark-X2.6-4B** | 3.54 GB, 6 GB min RAM, 128K default / 1M native context, controllable thinking budget |
| **Lightweight vision companion** | **MiniCPM-V-4.7-1B** / **LFM3-VL-2B** | 2.4 GB / 3 GB min RAM; runs on a separate port for chat images and `vision` without replacing the main model |
| **Rockchip RKNPU3 hosts** | Any catalog model | Automatically uses the `neomind-rkllm-server` `v0.5.4` NPU runtime instead of CPU `llama.cpp` |

### Download, Switch & Activate (Web UI)

1. **Download (one click)** — Click Download on the Built-in Model card to fetch `Spark-X2.6-1.7B` with live progress and resume support.
2. **Switch Model** — Switch to any catalog model in the picker wizard, or import your own GGUF / RKNN3 file via streamed upload or server path (validated with SHA-256).
3. **Activate** — When **Running**, click Activate to set it as the default backend for AI Chat, Agents, and rules. Deactivating frees RAM while keeping files on disk.

### Vision (VLM)

- **Lightweight dedicated vision companion**: Install **MiniCPM-V-4.7-1B** or **LFM3-VL-2B**; NeoMind fetches `mmproj` and runs a separate vision instance.
- **Single model with native vision**: Choose **Qwen3.5-4B**, which downloads its 672 MB `mmproj-F16.gguf` automatically.

## Option 1: Web UI Setup (Recommended)

### Step 1: Prepare Ollama (if using an external local runner)

Install from [ollama.com](https://ollama.com) (listens on `http://localhost:11434` by default):

```bash
# Install Ollama (macOS / Linux)
curl -fsSL https://ollama.com/install.sh | sh

# Recommended model (4B; pair with >= 16K context)
ollama pull qwen3.5:4b

# Optional vision model
ollama pull minicpm-v   # or llava, etc.
```

> Skip this step if you are using Built-in Model or Cloud AI.

### Step 2: Open LLM Backend Settings

Navigate to **Settings → AI & Capabilities → LLM Backends**:

<img src="https://resources.camthink.ai/NeoMind/v150/settings-llm-list.png" alt="Settings — AI & Capabilities — LLM Backends list" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Backends are grouped by card (Built-in Model / Ollama / llama.cpp / Cloud AI). Click **Add Instance** on the target card to open its configuration dialog.

### Step 3: Configure Local or Cloud Backend

#### Local Backends (Ollama / Self-Hosted llama.cpp)

<img src="https://resources.camthink.ai/NeoMind/v150/settings-llm-local-dialog.png" alt="Local LLM configuration dialog — Ollama and llama.cpp instance settings" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The local LLM configuration dialog adapts to each runtime:

- **Ollama**:
  - **Endpoint**: Defaults to `http://localhost:11434` (or a remote IP); click refresh to verify connectivity (`Connected · N models` or `Server Unreachable`).
  - **Model & Instance Name**: Pick a pulled model from the dropdown (with model size) or enter one manually, then set the display name.
  - **Capabilities & Overrides**: Shows detected capabilities (Tools, Vision, Thinking, Context) with manual **Multimodal** and **Thinking Effort** overrides.
  - **Sampling Parameters (collapsible drawer)**: Tune `Temperature`, `Top-P`, and `Top-K`.
- **llama.cpp (self-hosted)**:
  - **Endpoint**: Defaults to `http://127.0.0.1:8080`; click **Detect** to probe model name, version, context window, slot count, and latency.
  - **Instance Name** & capability overrides.
  - **Advanced (collapsible drawer)**: Optional `API Key`, plus `Temperature`, `Top-P`, and `Top-K`.

#### Cloud AI

<img src="https://resources.camthink.ai/NeoMind/v150/settings-llm-cloud-dialog.png" alt="Cloud AI add dialog — dual-protocol toggle, vendor presets, and live capability preview" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

The Cloud AI add dialog uses a protocol-first layout:

1. **Provider preset pills**: 8 vendor quick-fill pills (`OpenAI`, `Anthropic`, `DeepSeek`, `Qwen`, `GLM`, `Kimi`, `MiniMax`, `Gemini`) plus `Custom`.
2. **Protocol toggle**: Switch between **OpenAI-compatible** and **Anthropic**:
   - Dual-protocol vendors (DeepSeek, Qwen, GLM, Kimi, MiniMax) switch their endpoint URL automatically when toggled.
   - Selecting Anthropic displays a `/v1 auto` path indicator.
3. **Name + Model with live preview**: Entering a model name queries capabilities automatically and displays **Detected** badges (context window, `Vision`, `Thinking`, `Tools`).
4. **Endpoint + API Key**: Confirm or customize the base URL and enter the API key (stored encrypted at rest).
5. **Advanced (collapsible drawer)**: Defaults to `Context: Auto`; expand to override the context window manually.

### Step 4: Set Default and Verify

Switch the active backend from the compact model picker in **AI Chat**. Each entry displays a **3-state live health dot**:
- **Green**: Online and healthy
- **Red + `Offline` badge**: Unreachable or unhealthy
- **Hollow muted ring**: Untested

<img src="https://resources.camthink.ai/NeoMind/v150/chat-model-picker.png" alt="AI Chat model picker — 3-state live health dots and quick switching" style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-200)'}} />

Send a test message in **AI Chat** to verify responses. If it fails to reply, verify Ollama is running, check your API key and network, or see [Troubleshooting](./10-troubleshooting.md).

## Option 2: CLI Setup

Prefer the terminal? These commands cover the full workflow from creation to activation.

### 1. List Existing Backends

```bash
neomind llm list
```

### 2. List Available Models (Ollama)

```bash
# List models pulled in Ollama
neomind llm models

# Or specify a remote Ollama
neomind llm models --endpoint http://192.168.1.100:11434
```

### 3. Create a Backend

```bash
# Ollama local
neomind llm create --name local --type ollama \
  --endpoint http://localhost:11434 --model qwen3.5:4b

# OpenAI cloud
neomind llm create --name openai --type openai \
  --endpoint https://api.openai.com/v1 \
  --model gpt-4.1-mini --api-key sk-xxxx

# GLM cloud (OpenAI-compatible)
neomind llm create --name glm --type openai \
  --endpoint https://open.bigmodel.cn/api/paas/v4 \
  --model glm-5 --api-key xxx.xxx.xxx

# Custom gateway (OpenRouter etc., via OpenAI-compatible protocol)
neomind llm create --name router --type openai \
  --endpoint https://openrouter.ai/api/v1 \
  --model anthropic/claude-3.5-sonnet --api-key sk-or-xxxx
```

A backend ID is returned on success (e.g. `local` or a generated ID).

### 4. Test the Connection

```bash
neomind llm test local
```

### 5. Activate as Default

```bash
neomind llm activate local
```

### 6. Other Common Commands

```bash
# View backend details (with capability tags)
neomind llm get local

# Update model or parameters
neomind llm update local --model qwen3.5:8b --temperature 0.5

# Delete a backend
neomind llm delete local
```

<details>
<summary>CLI Command Reference</summary>

| Command | Description | Key Flags |
|---------|-------------|-----------|
| `llm list` | List all backends | — |
| `llm get <id>` | View details | — |
| `llm models` | List available Ollama models | `--endpoint <url>` |
| `llm create` | Create a backend | `--name` `--type` `--endpoint` `--model` `--api-key` `--temperature` |
| `llm update <id>` | Update config | `--model` `--endpoint` `--api-key` `--temperature` |
| `llm test <id>` | Test connection | — |
| `llm activate <id>` | Set as default | — |
| `llm delete <id>` | Delete | — |

</details>

## Thinking Effort

For models that support reasoning, you can control the thinking effort uniformly in the backend configuration: **none / low / medium / high** (some backends offer finer levels). NeoMind maps this single setting to each backend's native parameter — Ollama's `think` levels, `reasoning_effort` for OpenAI / custom / GLM / Google, `thinking` for DeepSeek / Anthropic, and `enable_thinking` for Qwen. Backends without reasoning support show a read-only badge.

:::note Ollama endpoint
NeoMind calls Ollama's **native `/api/chat` endpoint** (not `/v1/chat/completions`) — which is why thinking chains (`thinking`), native multimodality, and Ollama's native streaming/tool-call protocol all work. For curl examples during self-testing and the common 404 troubleshoot, see [Troubleshooting — LLM / Ollama](./10-troubleshooting.md#llm--ollama).
:::

## Multimodal (Vision) Capability

NeoMind supports image input and visual analysis. Vision capability depends on the model:

- **Built-in Model**: Pick **Qwen3.5-4B** (built-in `mmproj`) or a vision companion (**MiniCPM-V-4.7-1B** / **LFM3-VL-2B**); see [Built-in Model](#built-in-model-zero-config)
- **Ollama**: Pull a vision model (e.g. `minicpm-v` / `llava`), then upload images in [AI Chat](./5-ai-chat.md)
- **Cloud**: `gpt-4o` / `gpt-4.1-mini` / `claude-sonnet-4-5` / `gemini-2.5-flash` / `qwen-vl` / `glm-4v` support vision (confirm the `Vision` tag in **Detected** preview)

NeoMind auto-detects multimodal capability (via capability registry + runtime probe + name heuristics). If auto-detection is inaccurate, manually toggle **Multimodal** in the backend edit dialog.

## Setting the Default Backend

A NeoMind instance can have **multiple LLM backends**, but only one is marked as **default**. The default backend is used for:

- Initial AI Chat conversations
- Scheduled Agent executions
- LLM analysis in the rule engine

:::tip Switching the default
- **Web UI**: model picker in AI Chat → select the backend to set as default
- **CLI**:

```bash
# List all backends and see which is default
neomind llm list

# Set a backend as default
neomind llm activate local
```
:::

## Runtime Upgrade & Management (llama.cpp / RKNN3 NPU)

You can upgrade the built-in model's inference runtime **independently of platform releases**. Below the engines list on the Built-in Model card sits a runtime status row showing the active hardware variant and baseline tag:

| Platform / Hardware | Runtime Service | `v1.5.0` Baseline | Notes |
|---------------------|-----------------|-------------------|-------|
| General CPU / CUDA / Vulkan / Jetson | `llama.cpp` | `b12977` | Auto-selects CUDA on Jetson / qualifying NVIDIA GPUs, CPU otherwise |
| Rockchip RKNPU3 (arm64) | `neomind-rkllm-server` | `v0.5.4` | Auto-enabled when `/dev/rknpu3` or RK1828 PCIe is detected |

An update badge appears when a newer runtime is available.

### Upgrade & Revert

1. Click the update badge or the row's gear icon to open the runtime dialog (admin required).
2. The dialog shows `current → recommended`; click **Upgrade to …** to download, install with live progress, and restart the built-in LLM service automatically.
3. **Revert**: Removes the latest upgrade and falls back to the previous version or the bundled binary.
4. **Variant override**: Switch between Auto / CPU / CUDA / Vulkan / Jetson / RKNN3 in the dialog, or set `NEOMIND_BUILTIN_RUNTIME_VARIANT`.

Recommendations come from the update channel (`runtimes.json` in [camthink-ai/NeoMind-Runtimes](https://github.com/camthink-ai/NeoMind-Runtimes)), with SHA-256 verification on self-hosted builds. Upgrades write only to a versioned cache under the data directory (`data/llama-server/<tag>/`) — no root or install-dir writes, identical across systemd, Docker, bare `neomind serve`, and desktop; broken caches are automatically ejected on startup with fallback.

## Restricted Networks (Mirrors & Offline Install)

Some networks cannot reach `huggingface.co` / `github.com` directly. All three download sources support mirror overrides (**Settings → AI & Capabilities → LLM Backends → Built-in Model → Runtime → Download sources**, or env vars):

| Source | Setting key | Env var | Mirror example |
|--------|-------------|---------|----------------|
| Model downloads (HuggingFace) | `llm_hf_base_url` | `NEOMIND_HF_BASE_URL` | `https://hf-mirror.com` |
| Model catalog | `llm_catalog_url` | `NEOMIND_CATALOG_URL` | any reachable `catalog.json` copy |
| Runtime update channel | `llm_runtime_channel_url` | `NEOMIND_RUNTIME_CHANNEL_URL` | any reachable `runtimes.json` copy |

Priority: **setting &gt; env &gt; default**; empty resets. Model downloads still verify SHA-256, so mirrors never weaken integrity. When the catalog is unreachable, the picker falls back to the compiled-in catalog.

**Fully offline**, the model wizard offers two offline install paths: **import a model file on the server** (absolute path) or **upload a model file** (streamed, up to 12 GB) — the platform parses headers, validates integrity, and rolls back on failure. `HTTP(S)_PROXY` is honored by all download paths too.

## Next Steps

- [Onboard a Device](./3-onboard-device.md) — Start receiving telemetry data
- [Use Dashboard](./4-use-dashboard.md) — Visualize your device data
- [AI Chat](./5-ai-chat.md) — Query device status in natural language

---

*Last updated: 2026-12-12*
