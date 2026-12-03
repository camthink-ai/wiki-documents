---
description: NE503 平台软件安装与升级指南，包含网页升级、SSH 部署、版本验证和回滚。
keywords: [NE503, 平台软件, 网页升级, OTA, deploy.sh, 发布包]
tags: [应用指南, NE503, 软件部署, 运维]
---

# Software Deployment

本页用于安装或升级 NE503 平台软件发布包（`.tar.gz`）。系统 OS 使用 `.swu` 包。

## 1. 准备发布包

从 [neoruntime Releases](https://github.com/camthink-ai/neoruntime/releases) 下载 `neoruntime-hailo15-<version>.tar.gz`。

开始前确认：

- 目标设备为 NE503，Web 控制台或 SSH 可用。
- 网页升级使用管理员账号；SSH 部署需要 `root` 权限。
- 发布包内置 OS 兼容范围（如 v1.2.0 要求 OS 1.13.0，v1.1.0 要求 OS 1.12.0），在 `Settings → Device Info` 核对 `System OS Version` 是否匹配。
- `/data` 可写且空间足够：`df -h /data`。发布包解压、部署暂存和回滚备份都会占用空间；v1.1.0 起部署对不可变发布文件改用硬链接，降低升级期间的峰值占用，但不会自动清理历史升级文件。
- 记录当前 `Firmware Version`，升级期间保持供电和网络稳定。

## 2. 升级注意事项

**v1.2.0 仅支持 OS 1.13.0**，OS 1.12.0 的设备需先升级 OS。升级顺序与旧版本相反：**先升 OS，再升 aipc 固件**（应用包，对应 Device Info 中的 `Firmware Version`）。

| 组件 | 升级路径 |
|:---|:---|
| OS | 1.10.0 / 1.11.0 → 1.12.0 → 1.13.0 |
| aipc 固件 | 旧版本 → 1.0.0 / 1.1.0 → 1.1.1 → 1.2.0 |

- **标准流程**：aipc 固件升到 **v1.1.1** → OS 升到 **1.13.0** → aipc 固件升到 **1.2.0**。OS 1.13.0 + aipc v1.1.1 可直接升级 v1.2.0。
- **回退限制**：升到 OS 1.13.0 + aipc v1.2.0 后，不支持 OTA 回退到 OS 1.12.0 / aipc v1.1.1；回退 v1.1.1 或更早须同时把 OS 降回 1.12.0。
- **MCU**：设备启动时自动升级（仅低于 v0.1.9 时）；应用回滚不会降级 MCU。
- **升级前**：备份配置；确认 `/data` 空间充足；同时下载 `.tar.gz` 与 `.sha256` 并用 `sha256sum --check` 校验。

## 3. 通过网页升级

适用于已运行且可以访问 Web 控制台的设备。

1. 打开 `https://<device-ip>`，登录管理员账号。
2. 进入 `Settings → Device Info`。
3. 在 `Firmware & Hardware` 中找到 `Firmware Version`，点击对应的 `Update`。不要点击 `System OS Version` 的 `Update`。

   ![平台软件升级窗口](https://resources.camthink.ai/wiki/img/neoeyes-ne503-series/software-guide/software-deployment/software-upgrade.jpg)

4. 上传一个 `neoruntime-hailo15-<version>.tar.gz` 文件。
5. 确认供电稳定，勾选 `I understand and wish to continue with the upgrade`，点击 `Confirm Update`。
6. 等待上传、写入和重启完成。期间不要刷新页面、重复点击或断电。
7. 设备重新上线后重新登录，在 `Firmware Version` 中确认目标版本。

**成功：**设备重新上线，可以重新登录，且 `Firmware Version` 显示目标版本。出现 `Device offline` 时，检查供电和网络，再点击 `Re-detect`。

## 4. 通过 SSH 安装或升级

网页不可用或需要命令行部署时，执行 `deploy.sh`：

```bash
scp build/release/neoruntime-hailo15-<version>.tar.gz root@<device-ip>:/data/
ssh root@<device-ip>
cd /data
tar xzf neoruntime-hailo15-<version>.tar.gz
cd neoruntime-hailo15-<version>
./deploy.sh
```

出现 `Proceed with deployment? [y/N]` 时确认并输入 `y`。成功时包含：

```text
[deploy]   Deploy successful!
[deploy]   Version: <version>
```

安装路径为 `/data/aipc`。版本或兼容性不匹配时，脚本不会停止现有服务。

常用参数：

| 参数 | 作用 |
|:---|:---|
| `--no-config` | 保留设备现有配置 |
| `--status` | 查看当前版本和备份信息 |
| `--rollback` | 从最近备份恢复上一版本 |

## 5. 升级后验证与回滚

网页重新登录后，在 `Settings → Device Info` 确认 `Firmware Version` 已更新。

升级 firmware 时会自动升级 MCU。如需查询 MCU 版本，执行：

```bash
aipc-cli device status
```

在输出的 `MCU` 部分确认 `Version`：

```text
MCU:
  Version:      0.1.9.0
```

SSH 验证版本：

```bash
cat /data/aipc/VERSION
```

**成功：**输出完整 `VERSION` 内容，版本与目标版本一致。需要回退时，在发布包目录执行：

```bash
./deploy.sh --rollback
```

回滚需要设备上存在可用备份。

## 6. 相关文档

- [故障排查](../5-troubleshooting.md) — 服务、网络和存储问题
- [NeoRuntime deployment guide](https://github.com/camthink-ai/neoruntime/blob/main/docs/deployment/DEPLOYMENT.md) — `deploy.sh` 说明
