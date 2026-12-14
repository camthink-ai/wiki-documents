---
description: "NeoMind 常见问题排查：服务启动失败、端口占用、Ollama 连接、MQTT 不通、多模态 400 错误、扩展崩溃、数据目录权限、日志位置等。"
keywords: [NeoMind, 故障排查, FAQ, Ollama, MQTT, 端口, 日志]
tags: [NeoMind, 用户指南]
sidebar_label: "Troubleshooting"
---

# 故障排查

本文汇总 NeoMind 常见问题的诊断与解决方法。按症状分类，每条给出排查命令与修复步骤。

## 诊断起点

遇到任何问题，先跑这三条命令收集信息：

```bash
# 1. 系统全貌（MQTT 状态、网络、webhook、设备数）
neomind system info

# 2. 服务健康
curl http://localhost:9375/api/health

# 3. systemd 状态（一键部署）
systemctl status neomind.service
```

## CLI / API Key

### CLI 命令报 `401 Unauthorized`

**原因**：CLI 无法向 Server 提供有效的 API Key。

**排查**：

```bash
# 1. 查看当前生效的 Key 来源与连通性
neomind whoami

# 2. 是否设了环境变量？（设了错误值也会导致 401——优先级高于 login 与 auto-auth）
echo $NEOMIND_API_KEY

# 3. CLI 能否定位到数据目录？
#    auto-auth 依次尝试：NEOMIND_DATA_DIR 指定目录 → 桌面端 / 平台用户数据目录
#    （存在 api_keys.redb 或 users.redb 时）→ server 部署目录
#    （systemd 单元 WorkingDirectory、/var/lib/neomind、/opt）→ 当前目录下的 data/（项目根兜底）
ls data/api_keys.redb
```

**按场景修复**：

| 场景 | 修复 |
|------|------|
| 设了错误的 `NEOMIND_API_KEY`（如文档占位符） | `unset NEOMIND_API_KEY`，然后在项目根目录运行（或 `neomind login`） |
| 不在项目根目录 | `cd /path/to/neomind && neomind device list`，或设 `NEOMIND_DATA_DIR` 指向数据目录，或在本机先执行 `neomind login` 保存凭据 |
| 需要跨目录使用 | 从 Server 启动输出获取真实 Key，`export NEOMIND_API_KEY=nmk_真实Key` |
| 远程连接另一台 Server | 同时设置 `NEOMIND_API_BASE=http://<ServerIP>:9375/api` 与 `NEOMIND_API_KEY=nmk_真实Key` |
| auto-auth 之前能用，突然 401 | **重启 Server**：CLI 直接操作 `api_keys.redb` 可能导致 redb 锁冲突 |

:::warning 关键
`NEOMIND_API_KEY` 一旦设置（即使是占位符），auto-auth 就被完全跳过。先 `unset` 再试。

不要在 Server 运行时执行 `neomind api-key create`——会与 Server 的 redb 锁冲突。如需重建 Key，先停 Server，再创建，再启动。
:::

> 完整 API Key 配置流程见 [CLI 与 API Key](./11-cli-api-keys.md)。

### 写操作返回 `403` 或 `viewer` 账号无法使用 AI Chat

**原因**：用户角色为 `viewer`（只读权限）。`viewer` 账号的所有修改与设备控制请求（`PUT`/`PATCH`/`DELETE` 及变更类 `POST`）都会被拦截并返回 `403 Forbidden`，同时 AI Chat WebSocket 与 Agent 执行对 `viewer` 禁用。

**修复**：由管理员通过 `PUT /api/users/:id/role` 或在服务器上运行 CLI 调整角色：

```bash
neomind user set-role <用户名> user
```

## 服务启动

### `neomind serve` 启动报 "address already in use"

**原因**：9375 端口被占用。

**排查**：

```bash
# 看谁占了 9375
lsof -i :9375        # macOS / Linux
netstat -ano | findstr 9375   # Windows
```

**修复**：
- 杀掉占用进程：`kill <PID>`
- 或换端口启动：`neomind serve --port 9376`
- 一键部署换端口：重新运行安装脚本并以 `PORT=xxxx` 指定（端口写入 systemd 单元的 `--port` 参数）

### 启动报 "permission denied" 写 `data/`

**原因**：数据目录权限不对（常见于手动安装或换了 `DATA_DIR`）。

**修复**：

```bash
# 把数据目录 owner 改成运行 neomind 的用户
sudo chown -R $USER:$USER /var/lib/neomind
# 或放宽权限
sudo chmod -R u+rwX /var/lib/neomind
```

### 启动日志出现 DATA-DIR SPLIT 横幅

**原因**：`NEOMIND_DATA_DIR` 指向的目录与工作目录下的旧版 `data/` 同时存在，部分存储文件落在了旧位置——数据"分裂"在两棵目录树里，横幅会列出受影响的存储文件。

**修复**：

1. 停止服务，把横幅列出的旧 `data/` 中的 `.redb` 文件移入 `NEOMIND_DATA_DIR`（纯文件搬移，无需转换）；
2. 重启并确认横幅消失；
3. 容器、多实例与测试环境建议常设 `NEOMIND_STRICT_DATA_DIR`，彻底禁用旧目录回退探测，数据位置完全确定。

## LLM / Ollama

> 相关页面：[配置 LLM 后端](./2-configure-llm.md)（后端类型、内置模型、思考力度）。

### AI Chat 不响应 / 一直转圈

**原因**：LLM 后端没配好或连不上。

**排查**：

```bash
# 1. Ollama 是否在跑
ollama list               # 应列出已拉取模型
curl http://localhost:11434/api/tags   # 应返回 JSON

# 2. 模型名是否一致
# Settings → AI & Capabilities → LLM Backends 里的模型名必须和 `ollama list` 完全一致（含 tag）

# 3. 在 NeoMind 里看后端能力
# 后端列表会显示是否探测成功（Tools / Multimodal / Context）
```

**修复**：
- 启动 Ollama：`ollama serve`
- 拉取模型：`ollama pull qwen3.5:4b`
- 模型名拼写错误 → 在 Settings 里改成与 `ollama list` 一致

### 调用 Ollama 返回 404 / `not found`

**原因**：调用了错误的 API 端点。NeoMind 必须用 **`/api/chat`**（Ollama 原生），不是 `/v1/chat/completions`（OpenAI 兼容）。

**说明**：NeoMind 内部已正确写死 `/api/chat`，你不需要手动改。如果你在用 `curl` 自测或写第三方集成，请用：

```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen3.5:4b",
  "messages": [{"role":"user","content":"hi"}],
  "stream": false
}'
```

### 上传图片后 AI 回复"我看不到图"或报 `unknown variant image_url`

**原因**：当前 LLM 后端**不支持多模态**，或 NeoMind 误判了能力。

**修复**：
1. 确认模型本身支持视觉（如内置 `Qwen3.5-4B` / `MiniCPM-V-4.7-1B` / `LFM3-VL-2B`，或 Ollama `minicpm-v` / `llava`，而非纯文本的 `qwen3.5:4b`）
2. 若使用 Ollama，先 `ollama pull` 视觉模型
3. 前往 **Settings → AI & Capabilities → LLM Backends** → 该后端编辑对话框，手动打开 **Multimodal** 开关（覆盖自动探测）
4. 重新发起对话

### 云端后端报 `unknown variant image_url, expected text`

**原因**：用纯文本云端模型（如 DeepSeek-V3、Qwen 文本版）发图。NeoMind 会按能力开关决定是否发图，但若自动探测误判，仍可能出错。

**修复**：在后端编辑弹窗**关闭** Multimodal 开关，或换用支持视觉的云端模型（`gpt-4o` / `claude-sonnet-4-5` / `gemini-2.5-flash` / `qwen-vl` / `glm-4v`）。

### 内置模型（Built-in LLM）无法启动或上下文被缩减 / RKNN3 NPU 报错

| 症状 | 原因 | 修复 |
|------|------|------|
| **内存不足导致降窗或启动失败** | 启动前按空闲内存与 KV 成本自动封顶上下文（`Spark-X2.6-1.7B` 需 3 GB 可用内存，`Qwen3.5-4B` 需 4.8 GB） | 换用轻量模型、调低 `NEOMIND_BUILTIN_LLM_CTX`（保持默认 `q8_0` KV 量化），或在 **Settings → AI & Capabilities → LLM Backends** 查看运行时状态 |
| **Rockchip RKNN3 NPU 报错（`neomind-rkllm-server` `v0.5.4`）** | 无法访问 `/dev/rknpu3`（或 RK1828 PCIe 设备）/`librknn3_api.so`，或主机 CMA/NPU 内存不足 | 确认设备节点与库权限正常、释放 CMA/NPU 内存；若自动探测异常，可用 `NEOMIND_BUILTIN_RUNTIME_VARIANT=cpu` 临时回退验证 |

### 联网搜索测试失败或 SearXNG 地址被拒绝

- **排查**：在 **Settings → AI & Capabilities → Web Search** 点击 **Test Search**，可在保存前验证当前草稿 Key 或 SearXNG 连通性。
- **原因**：保存 SearXNG 地址被拒绝时，通常是触发了内置 SSRF 校验规则。
- **修复**：请填写标准 `http` / `https` 地址（如 `http://127.0.0.1:8080` 或 `http://192.168.1.50:8888/searx`），并确保不包含：
  - 内嵌用户名密码、查询参数（`?`）或锚点（`#`）
  - 云元数据与链路本地地址（`169.254.169.254`、`fe80::`、`100.100.100.200`、`0.0.0.0`）

## 设备 / MQTT

> 相关页面：[设备接入](./3-onboard-device.md)（接入方式、审批流程、外部 Broker）。

### 设备发送了数据，但 NeoMind 里看不到

**排查步骤**：

```bash
# 1. MQTT broker 是否连上
neomind system info | grep -A3 mqtt
# 关注 mqtt.connected 是否 true

# 2. 设备发的 topic 是否被订阅
neomind connector subscriptions

# 3. 是否进了"待审批"草稿（自动发现）
neomind device drafts list

# 4. 设备是否连对了 broker IP
# 设备代码里的 broker 地址必须是 NeoMind 所在机器的 IP
```

**常见原因**：
- `mqtt.connected: false` → 服务端 MQTT 模块未起，重启服务
- 设备连到了 `localhost` 而非服务器 IP → 改设备代码
- 网络不通 → `ping <SERVER_IP>` / `telnet <SERVER_IP> 1883` 验证

### `Connection refused` 连不上 MQTT

| 可能原因 | 修复 |
|----------|------|
| 服务未运行 | 执行 `systemctl status neomind` 检查并启动服务 |
| 防火墙拦截 1883 端口 | 执行 `sudo ufw allow 1883`（或放行对应云安全组） |
| 端口被其他进程占用 | 执行 `lsof -i :1883` 排查冲突进程 |

### `Auth failed / Not authorized`

**原因**：MQTT 启用了认证。

**修复**：

```bash
neomind system info
# 看 mqtt.auth_enabled 与 mqtt.credentials
```

把凭据配置到设备代码里：`client.connect(client_id, username, password)`。

### `TLS handshake failed` / `Received corrupt message`

**原因**：MQTT 启用了 TLS（`mqtts://`），但设备用了明文连接。

**修复**：
- 设备改用 `mqtts://` + 信任 CA 证书（从 **Settings → Devices & Channels → Device Connections** → 内置 Broker 配置对话框下载）
- 或在 NeoMind 关闭 TLS（仅内网/测试环境推荐）

## 扩展

> 相关页面：[扩展管理](./9-extensions.md)（安装方式、状态生命周期、扩展级故障排查表）。

### 扩展安装后状态显示 `Crashed` / 循环重启

**说明**：NeoMind 有**崩溃循环保护**——扩展连续崩溃会被自动禁用，避免拖垮服务端。

**排查**：

```bash
# 看扩展日志
ls data/logs/                # 服务端日志；扩展实时日志在「扩展详情页 → Logs」标签查看
neomind extension list       # 看扩展状态
neomind extension info <ID>   # 看具体扩展的最近错误
```

**修复**：
- 扩展二进制与平台不匹配（如 arm64 上跑了 x86_64）→ 重新安装对应平台版本
- 扩展依赖的模型未拉取 → 按扩展文档拉取
- 扩展配置错误 → 在 **Settings → AI & Capabilities → Extensions** 修改配置后重启扩展

### 扩展加载后没有数据

| 可能原因 | 修复 |
|----------|------|
| DataSourceId 拼写错误 | 确认格式为 `extension:<id>:<metric>` |
| command / metric 未声明 | 检查扩展 `manifest` 中的能力声明 |
| 进程运行中但未上报 | 查看扩展日志排查采集逻辑 |

扩展级故障排查对照表（安装失败、Crash Loop、超时等）见 [扩展管理 — 故障排查](./9-extensions.md#故障排查)。

## 仪表板 / 前端

> 相关页面：[使用仪表板](./4-use-dashboard.md)（组件库、分享、移动端）。

### 仪表板组件一直转圈、不显示数据

| 可能原因 | 修复 |
|----------|------|
| 数据源选择错误 | 编辑组件，确认 Device 与 Metric 匹配 |
| 设备尚未上报数据 | 执行 `neomind device get <ID>` 检查 `latest` 字段 |
| WebSocket 连接断开 | 刷新页面；确认反向代理透传 `Upgrade` / `Connection` 头 |

### 分享链接打不开 / 404

| 可能原因 | 修复 |
|----------|------|
| 分享链接已过期 | 重新生成分享链接 |
| 反向代理未转发 `/share/` | 检查 nginx `location /` 配置（`try_files $uri $uri/ /index.html;`） |

### 仪表板服务端截图（`/api/dashboards/:id/snapshot`）返回 `503`

**原因**：服务端通过宿主机的 Chrome / Chromium / Edge / Brave（CDP 协议）实时渲染仪表板截图与 EK410 墨水屏帧，镜像内不捆绑浏览器，也无降级渲染器。

**排查与修复**：
- `503 HEADLESS_BROWSER_UNAVAILABLE`：宿主机未找到兼容浏览器 → 安装 Chromium / Google Chrome，或通过 `NEOMIND_CHROME_PATH` 环境变量显式指定可执行文件路径。
- `503 SNAPSHOT_BUSY`：并发渲染槽位暂时占满（响应带 `Retry-After: 2`）→ 稍后重试即可。

## 数据与存储

### 数据目录在哪里？

一键部署在 `/var/lib/neomind`（数据位于其 `data/` 子目录）；开发 / 手动模式默认在项目根 `data/`。可用 `NEOMIND_DATA_DIR` 环境变量覆盖为自定义目录。

主要文件：

| 文件 | 用途 |
|------|------|
| `telemetry_shards/YYYY-Www.redb` | `v1.5.0+` 按周分片的时序遥测存储（自动清理可直接整片删除） |
| `telemetry.redb` | 历史单库遥测数据（`v1.5.0` 升级时保留不删） |
| `devices.redb` / `dashboards.redb` / `rules.redb` | 业务数据 |
| `sessions.redb` | 会话 |
| `backups/` | 定时/手动备份目录 |
| `skills/` | 已安装与自定义 Agent Skills |
| `logs/` | 运行日志 |

:::note 跨 `v1.5.0` 回滚到 `v1.4.9` 的注意
自 `v1.5.0` 起新写入的遥测按周落入 `telemetry_shards/YYYY-Www.redb`；旧 `telemetry.redb` 不会被删除。若从 `v1.5.0` 紧急回滚到 `v1.4.9`，`telemetry_shards/` 目录仍保留在磁盘上不会被覆盖，但 `v1.4.9` 仅能读取升级前留在 `telemetry.redb` 中的历史数据。
:::

### 数据能否迁移？

可以。停掉服务，把整个数据目录拷到新机器相同路径，重启即可。redb 是嵌入式数据库，无需 dump/restore。

### 如何备份？

**内置备份（推荐）**——计划与保留份数在 **[Settings → System & Data → Data & Maintenance](./12-settings.md#备份计划)** 中配置；平台默认备份全部状态/业务 redb 数据库与密钥文件到 `data/backups/backup-<时间戳>/`，每个副本都经过可打开性校验：

- **遥测默认不备份**（`v1.4.8+`，`include_telemetry: false`），确保备份快速轻量。
  - 如需一并备份，在 UI 中开启 **Include telemetry**（`v1.5.0+` 增量备份已封存的 `telemetry_shards/` 周分片与 `telemetry.redb`，跳过当前活跃周分片）。
- **计划与手动触发**：在 **Data & Maintenance → 备份计划** 中配置定时开关、间隔（6 小时～7 天）与保留份数，或点击 **Back up now** 立即备份。
- **API**：`POST /api/settings/backup`（立即备份）、`GET /api/settings/backups`（列出备份）。
- **恢复方式**：手动停服 → 用备份目录覆盖数据文件 → 重启服务。

```bash
# 无内置备份的老版本：停服 + 复制目录
sudo systemctl stop neomind
sudo tar czf neomind-backup-$(date +%F).tar.gz /var/lib/neomind
sudo systemctl start neomind
```

## 日志位置

> 可直接在 Web UI 的 **Settings → System & Data → Data & Maintenance → Diagnostic Data（诊断数据）** 中选择时间范围（Today / Last 3 days / Last 7 days）并一键打包下载运行日志 `.zip`。

| 部署方式 | 位置 |
|---------|------|
| 一键部署（systemd） | `journalctl -u neomind.service -f` |
| 手动 / Docker | `<DATA_DIR>/logs/` 目录 |
| 开发模式（cargo run） | 终端 stdout |

常用排查：

```bash
# 实时跟随日志
journalctl -u neomind.service -f

# 只看错误
journalctl -u neomind.service -p err

# 搜多模态 / 视觉相关
journalctl -u neomind.service | grep -i "vision\|multimodal\|image"
```

## 崩溃与性能分析

Linux 服务器主包为了控制体积不携带 DWARF 调试信息，但保留了函数符号表，所以常规排查（看日志里的 panic 栈、`perf report` 看热点函数）**不需要任何额外文件**。需要**源码行号**信息时——perf 火焰图精确到行、gdb 解析 core dump、`addr2line`——下载同版本的可选符号包，解压到二进制旁边：

```bash
VERSION=1.5.0    # 与正在运行的版本保持一致（neomind --version 查看）
ARCH=amd64       # 按平台调整，arm64 设备改为 arm64

wget https://github.com/camthink-ai/NeoMind/releases/download/v${VERSION}/neomind-server-linux-${ARCH}-debug-symbols.tar.gz

# 解压到二进制同目录：二进制内嵌 .gnu_debuglink，perf/gdb 会自动关联同目录的 .debug 文件
sudo tar xzf neomind-server-linux-${ARCH}-debug-symbols.tar.gz -C /usr/local/bin/

# 验证：火焰图/报告现在能给出文件名与行号
perf record -g -p $(pidof neomind) -- sleep 10
perf report
```

:::info
- 符号包只影响**离线分析**：DWARF 不会被加载进内存，装不装、装完后何时删，服务行为完全一致。
- 主服务 `neomind` 与独立扩展子进程二进制的符号在同一个符号包里。
- macOS 服务器包没有对应符号包——macOS 二进制本就不内嵌 DWARF，无需额外文件。
- 若 Release 资产列表里找不到该文件，说明所用版本早于符号包引入（2026-09），升级后即可获得。
:::

## 还没解决？

- 查 [GitHub Issues](https://github.com/camthink-ai/NeoMind/issues) 搜同款问题
- 社区求助：[Discord](https://discord.com/invite/6TZb2Y8WKx)
- 提新 issue 时附上：NeoMind 版本（`neomind --version`）、`neomind system info` 输出、相关日志片段

---

*最后更新：2026-12-12*
