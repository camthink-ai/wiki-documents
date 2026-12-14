---
description: "NeoMind CLI 与 API Key 配置指南：auto-auth 机制、neomind login / whoami / logout、密钥解析优先级、获取真实 API Key 与远程服务器连接配置。"
keywords: [NeoMind, CLI, API Key, NEOMIND_API_KEY, NEOMIND_API_BASE, neomind login, neomind whoami, 认证]
tags: [NeoMind, CLI, API Key]
sidebar_label: "CLI & API Keys"
---

# CLI 与 API Key

`neomind` CLI 的所有命令都需要调用 NeoMind Server 的 REST API，认证使用 **API Key**（格式 `nmk_xxx`）。本页覆盖 Key 的获取、配置、本地凭据持久化与远程调用。

:::tip 本地开发：无需任何配置
在**项目根目录**（即 `data/` 所在目录）运行 CLI 时，CLI 会自动从 `data/api_keys.redb` 读取默认 Key（auto-auth），无需手动获取或设置任何变量。

```bash
cd /path/to/neomind    # 切到项目根目录
neomind device list     # 直接可用
```

auto-auth 按以下顺序探测数据目录：
1. `NEOMIND_DATA_DIR` 环境变量
2. 桌面端 / 平台用户数据目录（存在 `api_keys.redb` 或 `users.redb` 时）
3. 服务端部署目录（systemd `WorkingDirectory`、`/var/lib/neomind`、`/opt` 等）
4. 当前工作目录下的 `data/`（项目根兜底）
:::

## 认证解析优先级

CLI 解析 API Key 的实际顺序（由高到低）：

1. **`NEOMIND_API_KEY` 环境变量**（最高优先级，会覆盖本地凭据文件与 auto-auth）
2. **`neomind login` 保存的本地凭据文件**（`{config_dir}/api_key`，权限 `0600`，可用 `NEOMIND_CONFIG_DIR` 覆盖目录）
3. **本地 `api_keys.redb` auto-auth**（通过上述数据目录解析顺序自动读取解密）

> 对本机回环地址（`localhost` / `127.0.0.1`）请求返回 `401` 且未显式指定 Key 时，CLI 会跳过过期凭据文件并尝试直接从本地 `api_keys.redb` 刷新一次 Key；对非本机远程地址绝不回退读取本地库。

## 何时需要手动配置 Key

| 场景 | 是否需要手动 Key |
|------|-----------------|
| 本地开发，从项目根运行 CLI | 不需要（auto-auth） |
| 已在本机执行 `neomind login` 或设了 `NEOMIND_DATA_DIR` | 不需要（任意目录可用） |
| 仅跨目录运行且不想使用 `neomind login` | 需要（设置 `NEOMIND_API_KEY`） |
| 远程连接另一台机器上的 Server | 需要（`NEOMIND_API_BASE` + `NEOMIND_API_KEY`） |
| 桌面应用内嵌 CLI | 不需要（自动配置） |

## 获取真实 API Key

:::warning 文档中的 Key 是占位符
本文所有 `nmk_xxx` 均为**示例占位符**，不可直接使用。你的真实 Key **仅在 Server 首次初始化时输出到终端 stdout**，不会写入日志文件。`neomind api-key list` 不回显完整 Key 值（仅显示 ID / 名称 / 激活状态 / 创建时间）。
:::

Server 首次启动时在终端打印包含 Key 的 banner：

```
╔═══════════════════════════════════════════════╗
║ ⚠ DEFAULT API KEY GENERATED                    ║
╠═══════════════════════════════════════════════╣
║ Key: nmk_a1b2c3d4....(your real key)           ║
║ Name: Default API Key                          ║
╚═══════════════════════════════════════════════╝
```

错过了启动输出？按部署方式找回：

| 部署方式 | 查找方法 |
|---------|---------|
| **开发模式**（`neomind serve`） | 在启动 Server 的终端窗口往上滚动 |
| **Linux systemd** | `journalctl -u neomind.service \| grep 'nmk_'` |
| **Docker** | `docker logs neomind 2>&1 \| grep 'nmk_'` |
| **手动 / nohup** | `grep 'nmk_' /path/to/neomind.log`（需启动时重定向了输出） |
| **找不到** | 本机可直接运行 `neomind login` 从数据库同步凭据，或停服后重建 Key |

## 本地登录与身份检查：`login` / `whoami` / `logout`

`neomind login` 是**纯本地**凭据引导命令：从本机服务端数据目录的 `api_keys.redb` 中读取默认 API Key 并持久化到 CLI 配置目录（`0600` 权限），之后即可在任意工作目录免环境变量运行 CLI。

```bash
# 自动探测本地数据目录并保存凭据
neomind login

# 手动指定服务端数据目录，或强制刷新已有凭据
neomind login --data-dir /var/lib/neomind --force

# 查看当前生效的 API Key 来源、脱敏预览与目标服务器，并校验连通性
neomind whoami

# 删除本地保存的凭据文件（退出登录）
neomind logout
```

:::note `neomind login` 不接受远程 URL
`neomind login` 只用于本机数据目录；如需连接远程服务器，请使用下方 `NEOMIND_API_BASE` + `NEOMIND_API_KEY` 环境变量。
:::

## 设置环境变量（跨目录或远程）

获取真实 Key 后，设为环境变量即可在任意目录或脚本中使用 CLI：

```bash
# 临时（当前终端会话）
export NEOMIND_API_KEY=nmk_你的真实Key

# 永久（写入 shell 配置）
echo 'export NEOMIND_API_KEY=nmk_你的真实Key' >> ~/.zshrc   # macOS
source ~/.zshrc
```

:::warning 设错比不设更糟
`NEOMIND_API_KEY` 一旦设置（即使是错误值或占位符），由于其优先级高于 `neomind login` 凭据与 auto-auth，CLI 会直接用该错误 Key 请求并返回 `401`。如果之前设了错误的值，必须先清除：

```bash
unset NEOMIND_API_KEY
```
:::

## 远程 Server：连接另一台主机

连接远程 NeoMind Server 时，需同时指定服务端 API 地址与该服务器上的 API Key：

```bash
export NEOMIND_API_BASE=http://<服务器IP>:9375/api
export NEOMIND_API_KEY=nmk_你的真实Key

# 校验连接与 Key 是否有效
neomind whoami
neomind device list
```

> Key 正确但地址不对同样会报连接失败或 `401`——先确认 `curl http://<服务器IP>:9375/api/health` 可达。若遇到 `401`，见 [故障排查 → CLI 命令报 401](./10-troubleshooting.md#cli-命令报-401-unauthorized)。

---

*最后更新：2026-12-12*
