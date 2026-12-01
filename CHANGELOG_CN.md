[English Version](./CHANGELOG.md)

# 更新日志

所有关于 CamThink Wiki 文档的重要变更都将记录在此页面。格式方案基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)。

> 本更新日志自 **2025-12-23** 起开始记录，此前的历史变更未作追溯。

## [2026-12-01]

### 变更
- **NeoLinker 文档更新 macOS 真机状态**：「安装与环境」「故障排除」里"从未在真机上运行"的表述改为如实状态——发现设备热点、加入热点已在 macOS 26 真机上试过，其余功能仍以 CI 验证为主；待确认清单补上 CT-Disc 发现 NE503、拒绝定位授权、设置跳转、退出后恢复 Wi-Fi 等项。补充定位服务与本地网络两项系统权限的说明；故障排除重写 macOS 的 AP 受限条目（首次扫描弹出定位授权，AP 详情卡可跳转到设置），并在"NE503 在局域网里发现不到"里加入本地网络权限检查；「发现设备」softAP 一节补充各系统的前置条件（中英文）。

## [2026-11-30]

### 新增
- **文档识别解决方案**：新增边缘 AI 方案文档（方案说明 + 工程指南，中英文）——NE302 经 Web 升级 Docsnap 分支固件后，端侧模型识别到单据/面单即自动抓拍（DocAligner 模型，发布成功闪光提示），图像回传 NeoMind 由 PP-OCR 流水线产出文字虚拟指标并上板；覆盖 BOM、组网拓扑、固件/模型 Web 升级流程、四环联调、字段口径与真实抓拍示例，图片已发布至 CDN（中英文）。

## [2026-11-27]

### 新增
- **NeoLinker 配网工具文档（新小节）**：软件平台分类新增 `NeoLinker`（`docs/10-neolinker/`，中英文），共 7 页：概述（定位、工作原理、机型支持、系统要求）、五分钟上手、安装与环境、发现设备、配置设备、回执与历史、故障排除，并附 CT-Prov / CT-Disc 协议规范入口。截图暂为占位图，后续替换。

### 变更
- **NeoLinker 全站入口**：文档首页「最新文档」卡片、落地页软件卡片与最新文档区、Footer 软件平台列、侧栏「Software Platform」分组均新增 NeoLinker 入口，路径统一取自 `siteLinks.cjs`。
- **NE101 / NE301 / NE503 / EK410 快速上手补充 NeoLinker 提示**：在配网步骤处链接到 NeoLinker 文档（中英文）。
- **EK410 文档中的 NeoLinker 描述更正**：NeoLinker 是 Windows / macOS 桌面工具而非手机 App，BLE 与 SoftAP 两路均可用于 EK410（尚未真机验证）；链接改指向 NeoLinker 文档页（中英文）。
- **NeoLinker 文档补 EK410 与 macOS**：机型表、通道表、地址表加入 EK410（固件 1.3.10），并说明其 softAP 先试连后保存、Wi-Fi / MQTT 非原子保存等差异；新增 macOS（实验性）小节与对应的故障排除条目；注明已发布的 v0.3.0 及更早版本仅支持 Windows 与 NE101 / NE301 / NE503（中英文）。

## [2026-11-24]

### 变更
- **Wiki Hub 开源资源**：新增 [camthink-ai/EK410](https://github.com/camthink-ai/EK410)；产品信息 / 硬件规格 / 开发环境页补充固件仓库链接（中英文）。
- **E-Paper EK410 文档对齐固件 1.3.10 审计**：SoftAP SSID = SoftAP MAC（区别于 STA `devMac`）；BLE 广播名 `EK410-XXXXXX`；`getDiag`；baseline JPEG / PSRAM `max block` / 5 次跳转；短按重布防在线窗；`evtlog` 分区；QA 工具（`run_host_tests` / `fix_verification` / `qa_gate`）（中英文）。
- **E-Paper EK410 系列命名**：侧栏 / i18n 分类由 `E-ink EK410 Series` 更名为 `E-Paper EK410 Series`；文档目录与 URL 同步改为 `7-epaper-ek410-series` / `epaper-ek410-series`。
- **E-Paper EK410 产品图**：产品信息页接入渲染图（正面 / 斜视 / 背面）与屏幕效果图（六色样张、场景示意），资源位于 `static/img/epaper-ek410-series/overview/`（中英文）。
- **E-Paper EK410 Web 截图重拍**：操作截图改为桌面英文界面，预览区按 1600×1200（4:3）取景；站点默认语言顺序调整为 English 优先。
- **首页 EK410 入口**：产品网格与 Footer 硬件列表新增 EK410；修复「找到你的产品」点击图片时 medium-zoom 与路由跳转冲突（跳转后图片卡住需刷新）——收窄 zoom 选择器并为首页图加 `no-zoom`。
- **E-Paper EK410 对齐产品画册**：产品信息 / 硬件规格补齐标牌定位、有效区 108×144 mm、282 PPI、25–35 s 全刷、5000 mAh / 约 6 个月续航、外形 185×149×14 mm、包装清单与商用场景表述（中英文）。
- **E-Paper EK410 系列对齐固件 v1.3.10**：热点 SSID 更正为 `EK410_<MAC6>`，空闲约 2 分钟 / 最长约 15 分钟；补充与 SoftAP 互斥的 BLE CT-Prov（NeoLinker）；电源模式写清可配置 `wakeSec`（默认 120）、MAIN/PAGE 唤醒与完整指示灯；出厂重置改为 MAIN+PAGE 持续 6 秒 / 开机 BOOT；OTA 轮询 `otaState`/`otaError`；HTTP/MQTT 对齐 `hasPassword`、`openBleProv`、`/ctprov`、事件日志与无鉴权说明（中英文完整支持）。
- **E-Paper EK410 操作截图**：新增 Web 控制台截图（概览 / 网络 / 显示·图片·编辑器·Markdown / 系统）至 `static/img/epaper-ek410-series/`，并嵌入快速入门与用户指南（中英文）。来自局域网实机；SoftAP 下界面相同。
- **E-Paper EK410 逐步操作文档**：快速入门与用户指南扩写为逐步点击说明（字段表、指示灯、Wi‑Fi 试连 / MQTT / 三种推屏 / 电源模式 / OTA 与出厂）（中英文完整支持）。
- **E-Paper EK410 去掉文档导读**：系列页 `Documentation Guide` 与快速入门重叠，已删除（中英文）。
- **首页产品网格**：六款硬件改为桌面 3×2（原一行六列过挤），产品图区略增高、操作链可换行。

## [2026-11-16]

### 新增
- **E-Paper EK410 系列（新产品）**：硬件产品分类新增 `E-Paper EK410 Series`（`docs/7-epaper-ek410-series/`），覆盖 CamThink 7.09″ 六色电子墨水屏（ESP32-C61，设备类型 `ek410_Eink`）的产品信息、快速入门、用户指南、硬件指南与软件指南；已写入侧栏（中英文完整支持）。后续已对齐固件 v1.3.10（见 2026-11-24）。

### 变更
- **NE301/NE302 烧录文档 STM32CubeProgrammer 钉死 v2.19.0**:全面审计烧录相关文档,版本要求统一改为明确且一致——必须为 `2.19.0`,更高版本不兼容、可能导致烧录失败。补上 NE301 英文系统烧录指南缺失的版本警示(与中文页一致),NE301 Windows + WSL 指南工具条目标注 `(v2.19.0)`(中英),纠正 NE302 环境配置页错误的「2.19.0 或更高」表述为钉死版本,并在 NE302 构建烧录页加入同样的明确版本要求;另补全 NE301 开发环境 stedgeai 要求(v2.2 / v3.0 / v4.0,须与 `STEDGEAI_VARIANT` 匹配),与上游 README 对齐(中英文完整支持)。

## [2026-11-04]

### 变更
- **电池选型指南:Wi-Fi HaLow 不再是 NE101 专属**:删除 §3.3 过时的「NE101 专属 / 仅 NE101 支持」表述——NE101、NE301(v4.3.1 固件起)、NE302 均提供 Wi-Fi HaLow 选配,硬件形态不同(内置模块 / 选配模组 / HaLow 接口板);本节数据仍为基于 NE101 协议特性的估算(中英文完整支持)。
- **NeoEyes NE302 支持 Wi-Fi HaLow**:四篇指南覆盖新增 HaLow 变体——产品信息(核心能力与规格表加入选配 Wi-Fi HaLow 802.11ah 868/915 MHz Sub-GHz、交付物表区分 Wi-Fi HaLow 接口板、版本说明由"后续兼容"改为已支持)、快速指南(准备硬件注明 HaLow 专用天线)、系统维护(新增「网络连接」一节:Wi-Fi / Wi-Fi HaLow 通信方式、法规区域、网络扫描、IP 设置、射频参数,其余章节重编号)、硬件组成(新增「Wi-Fi HaLow 接口板」小节:正反面标注图与组件表)。overview 首图换为交付形态产品图;5 张截图/素材上 CDN(中英文完整支持)。
- **NeoEyes NE503 文档同步 NeoRuntime v1.2.0（OS 1.13.0）**: 快速指南结尾新增版本标注(含 `neoruntime-hailo15-<版本>.tar.gz` 固件命名与 Releases 链接)。视频与图像:码流设置补充 H.264/H.265 编码与 I 帧间隔（GOP）,注明浏览器不支持 H.265 时仅预览不可用、配置与 RTSP 拉流不受影响;ISP 设置新增 Noise Reduction(0–100,持久化)。应用与模型:导入向导补充解析阶段 TOPS/内存估算、表单悬停提示与解码变体自动匹配,应用管理注明 OS 升级兼容性接管页,新增「事件中心」一节(主题、通配符订阅、JSON 发布、实时事件流)。设备维护:新增蜂窝网络(选配 4G 模块,纯文字)与 `aipc-cli device rtc`(MCU 时钟偏差诊断);3 张截图上 CDN(含覆盖旧图的导入向导截图)(中英文完整支持)。

## [2026-11-03]

### 变更
- **NeoEyes NE301 文档升级固件 v4.3.1**: 快速指南按 v4.3.1 八模块固件重构——新增抓拍设置模块(上传模式、Flash 记录上限),固件升级中心重写(六组件,高级选项含 Full Bundle 一键升级包,配置导入合并语义,正文浓缩精要),热点固定开放,RTMP 开关与上电自动推流,Wi-Fi HaLow 配置(实扫截图)。产品概览新增 Wi-Fi HaLow 支持、雨罩默认产品形态与选配 HaLow/传感器扩展板(中英文完整支持)。
- **文档中心首页**: Edge AI 方案区新增人数统计卡片并置 NEW 徽标(中英文完整支持)。
- **NeoEyes NE101 概览图**: 首图替换为交付形态的天线+雨罩产品图(仅图片变更,中英文完整支持)。

## [2026-10-29]

### 变更
- **NeoMind 模型表**: 支持模型表新增 LFM3 与 Spark-1.7B,并标注默认推荐(中英文完整支持)。

## [2026-11-02]

### 新增
- **人数统计解决方案(过线统计)**:Edge AI Solution Cases 下新增方案组,含方案说明(灵活部署 / 自定义端侧模型 / 低成本)与工程指南(场景、BOM、组网、经 ne30x-app Releases 安装应用、画线配置、跟踪参数、模型替换与目标类别切换、MQTT/Webhook 数据对接含 v4.2.8 line_counting 窗口报告字段表与 JSON 示例、联调验证、日常运维)。内容经运行 v4.2.8 应用与 app-host 固件的 NE301 实机核查,5 张实机截图/动图已上 CDN(中英文完整支持)。

## [2026-09-30]

### 变更
- **NeoEyes NE503 文档同步 NeoRuntime v1.1.0（应用与模型）**: 应用安装向导按 v1.1.0 分区导航结构（Registry Image / Basic Info / Resources / Models / Permissions / Advanced，Form/YAML 切换）重写，新增模型依赖区说明（别名注入 `AIPC_MODEL_<别名>`、QPS/并发上限、动态模型注册）；模型导入改为 Upload → Parse → Configure 三步向导，支持 AMPK `.bin` 包元数据预填，并注明后处理配置错误不再静默忽略、注册失败自动回滚；CPU 配额支持 `0.5` / `50%` 两种输入格式（中英文完整支持）。
- **NeoEyes NE503 文档同步 NeoRuntime v1.1.0（视频与图像）**: 修正「不提供 ONVIF 自动发现」的过时表述——设备内置 ONVIF Profile S 服务，全新设备默认关闭、按需 `systemctl enable --now onvif-device` 启用，升级设备保留原启用状态；新增昼夜模式（Auto/Day/Night 阈值）章节和镜头预置位（Presets）说明，注明 IR-Cut 随昼夜模式自动切换（中英文完整支持）。
- **NeoEyes NE503 软件部署页**: 发布包名由 `aipc-hailo15-` 修正为 `neoruntime-hailo15-`（v1.0.2 起实际命名），补充发布包 OS 兼容范围核对（v1.1.0 要求 OS 1.12.0）及 /data 空间占用说明（硬链接降低峰值但不自动清理历史文件）（中英文完整支持）。
- **NeoEyes NE503 安全加固页**: 端口表新增按需暴露的 ONVIF 端口（TCP 8081 / UDP 3702）；应用权限表按 v1.1.0 向导结构重写（模型权限移至 Models 区、设备控制配置暂隐藏）（中英文完整支持）。
- **NeoEyes NE503 用户手册配图**: 应用管理、Media、Overlay、改密对话框等 4 张历史截图与向导、模型列表、昼夜模式、镜头控制、权限区等 7 张新功能截图全部在 v1.1.0 实机（Build 20260929）重新采集并上传 CDN（中英文完整支持）。

## [2026-09-09]

### 变更
- **NeoEyes NE503 AI 体验演示下载**: Model Showcase 安装包由 `.tar.gz` 改为 `.neoapp` 分发。快速入门、Resources 和 Parking Lot 实录的下载链接已指向 `neoruntime-apps` 当前 release 资产，安装步骤改为在 Import → Upload Package 中直接上传 `.neoapp` 文件，无需手动解压（中英文完整支持）。
- **NeoEyes NE302 接口板图片**: 产品概述、硬件组成、硬件连接、构建烧录和快速入门五处的接口板配图更换为最新版板卡照片（编程/存储标注图与双板组装图），正文连接器命名与新图标注对齐（`N6_UART`、`N6_STLINK`），并补充 IR-CUT 插座行、注明其控制路径未核验的使用边界（中英文完整支持）。

## [2026-09-01]

### 变更
- **NeoEyes NE101 硬件接线**: 将版本差异直接整合到受影响的接口表中。供电控制、PIR 和 V2.0 RTC 表现已标明适用主板版本与 GPIO 分配，覆盖 V2.0 TF 卡/模组供电共用约束及 RTC 与摄像头 I2C 共用关系（中英文完整支持）。
- **NeoEyes NE301 硬件文档**: 在产品概述、组件概览和硬件连接指南中补充 V1.0–V1.3 的版本化接线信息，明确 WiFi/J12 SPI 映射、电池与 WiFi 供电控制 GPIO、U0 可用性、UART VCC_IN 兼容、PIR/ISP 接线以及 V1.3 IR-CUT 接口（中英文完整支持）。

## [2026-08-26]

### 新增
- **NE503 Resources**: 新增应用指南入口页，集中提供 NeoRuntime 平台、SDK、示例应用、API、Event Bus 协议和预构建应用的 GitHub 链接。

### 变更
- **NE503 应用开发文档结构调整**: 删除 `1-app-development/` 子目录，将 Hello World、AI 辅助开发和 HEF 模型编译文档移至应用指南根目录。

### 移除
- **NE503 应用指南 Reference 文档**: 删除 `4-application-guide/3-reference/` 下原有的 App、SDK、示例、REST API 和事件集成参考文档；相关材料通过 Resources 入口访问。
- **NE503 SDK Workflow**: 删除应用开发下的 SDK Workflow 页面；SDK、API、示例和事件协议资料通过 Resources 入口访问。
- **NE503 版本兼容性矩阵**: 删除软件指南中的版本基线与兼容性矩阵页面；当前版本与兼容性资料以对应 GitHub 仓库和发布记录为准。

## [2026-08-19]

### 变更
- **NeoEyes NE503 应用指南结构重排**: `4-application-guide/` 重组为三板块：`1-app-development`（只教如何开发 app，person-detection 移出）、`2-cookbook`（真实应用项目实录，七要素模板）、`3-reference`（查表型参考，合并原 `reference/` 的 App/SDK/示例三篇与原 `2-3rd-party-integration` 的 REST/视频/事件三篇）。原 `2-3rd-party-integration/` 与 `1-app-development/reference/` 目录删除；person-detection 从教学教程改写为 Cookbook 七要素实录风格（目标/模型与数据链路/配置文件/核心代码/部署步骤/验证方法/常见错误，补验证记录块）；parking-lot 改名 `0-` 并修正最后更新日期。文档导读（0.5）集成商/开发者角色路径同步更新。批次① Cookbook 新篇（区域入侵/人流统计/安全帽/RTSP→NVR/事件→云端）仅在规划预留，不创建空文件。

### 新增
- **NeoEyes NE503 故障排查 FAQ**: 产品根新篇，合并重组原三处排障文档（software-guide 的 Troubleshooting Guide 379 行、app-development 的应用排障 224 行、user-guide 的 CLI 与排障 92 行）为**单一按症状组织的入口**——8 个症状域（设备与网络 / 视频与流 / AI 与模型 / 应用与容器 / 事件与集成 / 存储与磁盘 / 烧录与外设 / 系统与服务），每条按「现象 → 原因 → 快速修复」起步、深挖诊断命令随后；烧录故障以入口条目 + 锚点链接 System Flashing §8（不复制正文）；附录收错误码表（含「DELETE 模型连带删文件」高危提示）与诊断命令速查。aipc-cli 命令速查归入平台服务总览的 CLI 工具节（中英文完整支持）。

### 变更
- **NE503 aipc-cli 命令速查迁移**: 平台服务总览（software-guide）的 CLI 工具节由一句话概述扩充为完整命令速查表（system / app / device / stream / model 五模块 + 输出格式说明），成为命令参考的唯一主归属；部署与运维篇（user-guide）保留一行导航链接。


### 变更（续）
- **NE503 模型生命周期打包侧/订阅侧拆分完善**: 模型训练篇新增「HEF 来源三渠道」表（设备预置 / 自训 / 第三方）与 384×640 匹配约束、HEF 命名规范（文件名即 model_id 的注册约定）、§7 API 部署正路（scp → `POST /ai/models/scan` → `POST /ai/models/{id}/load`）、附录「torch surgery 裁剪类别」进阶小节（多类裁单类免重训，真机验证）；SDK 参考的 `subscribe` 新增 `raw_output_only` 与自训模型小节（B-path 原因 + NMS 自解码最小示例），模型训练篇原有两处 raw_output_only 重复解释收敛为链接（中英文完整支持）。
- **NE503 系统管理与部署运维建议去重**: 时区/静态 IP/MAC 绑定/改 IP 后对接更新等生产建议，主归属统一为部署与运维篇；系统管理篇对应位置压缩为单行链接（操作警告保留原地）。

### 移除
- **NE503 三处旧排障文档下架**: `3-software-guide/4-reference/1-troubleshooting.md`、`4-application-guide/1-app-development/reference/troubleshooting.md`、`2-user-guide/5-cli-and-troubleshooting.md` 已删除，全部内容（含去重）并入新的故障排查 FAQ；全库入链（quick-start / developer-guide / video-integration / sdk-workflow / sdk-examples / parking-lot / deployment-and-ops / platform-services 共 8 处中英文）已改指新篇锚点。

## [2026-08-17]

### 新增 (Added)
- **NeoEyes NE503 Cookbook：Parking Lot**: Cookbook 首篇——基于 `neoruntime-apps` 停车场 showcase 的多模型应用完整实录：四模型清单（`yolov5m_vehicles` / `scdepthv3` / `license_plate_det` / `plate_recognition`）与动态注册（`allow_register_model`）、`sub.raw` 取流权限与「视频→事件」数据链路、模型注册与事件发布的核心 SDK 代码、bundle 安装与启动步骤、三路验证（MJPEG 实时页面、Event Bus WebSocket、应用日志）和「现象→原因→修复」常见错误表；包含出货固件 HD 预览黑屏所需的 `HD_PREVIEW_ENABLED=0` 规避说明（platform-api 仅回环监听）。2026-08 真机验证：约 22 FPS 检测到车辆、4 模型全部注册；车牌识别如实标注本次画面未触发（中英文完整支持）。
- **NeoEyes NE503 版本兼容性矩阵**: software-guide 参考篇新增——组件版本对照（OS 1.12.0 / 平台服务 v1.0.0 / SDK 0.3.0 / MCU 0.1.7.0 / board_tools 1.10.1，经 2026-08 固件真机核对）、OS 升级六道兼容关卡（machine / product / hardware-compatibility / aipc-compat-level / data-schema / min-recovery-version）、出厂预置 14 个模型与 model-showcase 预装清单（VLM 默认不内置）、DFC 与 HEF 兼容说明（中英文完整支持）。
- **NeoEyes NE503 部署与运维指南**: user-guide 新增——首次部署 10 项检查清单、静态 IP 与 NTP 规划、日志三渠道采集（Web / API / SSH）与磁盘空间实测规划（root 3.3G / data 54G / 模型库 / 应用镜像 / 日志清理）、固件双层升级与回滚恢复（deploy.sh --rollback、A/B 双拷贝、MCU OTA；当前固件无一键恢复出厂，重刷即恢复）（中英文完整支持）。
- **NeoEyes NE503 安全加固指南**: user-guide 新增——出厂默认凭据清单（Web/API、SSH、无认证 RTSP、静态 Token）与首改动作、三面端口暴露与防护原则、凭据管理、容器权限最小化与镜像可信、外网远程访问的中转方案；基于 2026-08 真机实测（RTSP 无认证、无强制改密均为实测现状并如实标注）（中英文完整支持）。
- **NeoEyes NE503 整机接线与供电指南**: user-guide 新增——PoE 与 DC 供电选择标准、报警输入（1 路）与 Wiegand / RS-485 扩展接口说明、音频接口、调试接口入口（UART 恢复模式拨码、ST-LINK / SWD、串口日志，链接系统烧录的图示）；接线实拍照片将随后续批次补充（中英文完整支持）。

### 变更 (Changed)
- **NE503 快速入门新增角色阅读路径**: §7 改造为「角色→路径」矩阵（试机用户 / 应用开发者 / 集成商 / 模型工程师 / 平台开发者），平台开发者路径首次桥接开源仓 neoruntime 设计文档。
- **NE503 系统架构新增端到端数据链路**: 架构页新增 §2——传感器→ISP→三路码流的编码与 AI 推理链路图、三路流分工表、检测结果与帧 / 事件 / Overlay 的对齐机制（frame_sequence + stream_map）、应用容器五层沙箱隔离概览，后续章节顺延重编号。

### 修复 (Fixed)
- **NE503 全系对外访问协议修正**: `http://<设备IP>:8080` → `https://<设备IP>`（nginx 对外仅 443，8080 为内部回环）、`ws://` → `wss://`、curl 示例统一加 `-k`（设备自签证书）、wscat 加 `--no-check`，涉及 10 篇文档中英文同步。
- **NE503 源码仓库迁移与安装路径修正**: 已失效的 `camthink-ai/ne503` 仓库改为 `neoruntime-sdks` + `neoruntime-apps` 双仓同级 clone，示例构建入口统一为 `scripts/build_app.sh`；`/opt/aipc` 统一修正为设备实际部署根 `/data/aipc`（平台自动重映射旧前缀的兼容说明保留）；烧录工具版本 1.9.0 → 1.10.1。
- **NE503 主码流分辨率修正**: 主码流按出厂实际修正为 3840×2160@30（4K），涉及系统架构与视频集成两篇（仓库默认配置的 1080p 与出厂配置不符）。
- **NE503 Wiegand 与报警输入事实修正（用户指南评审）**: 源码核实（neoruntime + MCU 固件）后修正——Wiegand CH0/CH1 为纯输出通道（继电器 + 电平），删除「接入读卡器 / 刷卡数据上 Event Bus」的错误描述；报警输入的信号上报（事件总线 / API）在当前固件尚未开放，触发电平选项暂未生效，均已如实标注；「AI 检测→报警输出」确认为非内置联动。
- **NE503 API 认证模型修正**: 登录返回的 Token 更正为会话凭据（每次登录随机发放，改密或服务重启后失效，脚本需处理 401 重新登录）；明确另一把内置静态集成密钥（X-API-Key / Bearer 均可）不随改密变化且出厂默认值已随开源仓库公开，生产部署前必须更换；改密操作仅需有效登录会话、无需旧密码。涉及 REST API 参考与安全加固两篇（真机实测验证）。
- **NE503 用户指南过期表述清理**: 删除「清理录像 / 录像文件命名」等与「本机无录像存储」实测结论冲突的表述（Dashboard / 系统管理 / 故障排查）；主码流分辨率建议从 1080p 对齐到出厂 4K（视频与成像）；忘记密码指引修正为真实可用路径（aipc-cli 无密码重置命令）；整机接线篇 tags 随板块迁移更正为用户指南。
- **NE503 用户指南链接卫生**: 删除部署与运维、整机接线两篇中与正文链接完全重复的「相关文档」小节及安全加固篇的重复条目；补齐「故障排查」缺失链接；80% 存储清理建议统一口径并指向部署与运维篇的磁盘规划。

## [2026-08-14]

### 新增 (Added)
- **NeoEyes NE302 文档**: 新增面向紧凑型 STM32N6 AI 相机的 10 篇文档，覆盖产品信息、快速指南、抓拍与存储、数据传输、AI 模型验证、系统维护、硬件组成与连接、开发环境配置，以及构建和烧录流程。图片已迁移至 CDN，中英文完整支持。

## [2026-08-12]

### 新增 (Added)
- **NeoEyes NE503 用户手册**: NE503 下新增 6 页 Web 控制台用户手册——Dashboard（总览与导航）、Video and Imaging（实时预览、图像质量、叠加与图像控制、VLC RTSP 验证）、AI Apps and Models（应用管理、AI 模型市场、安装向导）、Peripherals（外设）、System Management（设备信息、时间、网络、存储、日志、文件管理器、终端、进程管理器）、Troubleshooting（CLI 命令参考与故障排查）。每页均配真机截图（已上传 CDN），完整覆盖 NE503 Web 控制台各项功能（中英文完整支持）。

## [2026-07-21]

### 新增 (Added)
- **NeoEyes NE503 模型训练与 HEF 转换教程**: 应用开发系列新增一篇——在 NVIDIA CUDA 环境下从零训练 YOLOv8n 检测模型并编译为 Hailo HEF 部署到 NE503 的完整教程。覆盖 Roboflow 数据集准备、Hailo-15H 反向约束（640×384 锁定/NMS-baked/校准集 ≥1024）、ultralytics 矩形训练、静态 shape ONNX 导出、Hailo DFC 三步编译（parser/optimize/compiler）与 FineTune 修 NMS 全零，安全帽检测为载体，val mAP50 ≈ 0.93（中英文完整支持）。
- **NeoEyes NE503 Verified Apps 新增 Safety Helmet Detection**: 应用指南「已验证应用」页面新增安全帽合规检测应用一行——基于自训 `safety_helmet_yolov8n_384_640`（2 类 Helmet / No Helmet）HEF，实时识别画面中戴/未戴安全帽的人员并在未戴时告警，已在真机验证（9 人 = 6 戴帽 + 3 未戴）。同步更新模型预加载说明，区分出厂 yolov8n 与自训 HEF 两种模型导入路径，并补充两张真机效果预览图（中英文完整支持）。

## [2026-07-16]

### 新增 (Added)
- **NeoEyes NE503 Verified Apps**: 应用指南新增「已验证应用」页面，集中展示经过实际设备验证的容器应用用例（Hello World、Person Detection、Lingering Detection）。每个应用提供效果预览图、验证详情（固件版本、推理模型、检测阈值、实测结果）与可直接部署的预编译包下载链接，帮助用户在下载前快速阅览效果，并一键获取 app 包部署到设备（中英文完整支持）。

## [2026-07-13]

### 新增 (Added)
- **NeoEyes NE503 三方集成指南**: 应用指南新增「三方集成」子目录，3 篇面向第三方系统对接的开发者文档——RESTful API 完整参考（145 个端点，照真机 OpenAPI spec 重建）、RTSP 视频流对接实战（FFmpeg / GStreamer / NVR）、事件总线对接（Topic 协议、MQTT 桥接、WebSocket 实时订阅）。全部内容经真机自动化验证（curl 全端点 + ffprobe 三路流 + SSH 抓事件帧 + 拉取 OpenAPI 规格），逐条核对并修正了认证默认值、错误响应格式、设备事件枚举、码流参数等偏差（中英文完整支持）。

## [2026-06-22]

### 新增 (Added)
- **NeoEyes NE503 AI 辅助开发教程**: 应用开发系列新增一篇——用 Claude Code 配合 `ne503-dev` skill，一句话描述需求，Claude 自动写出应用代码（业务逻辑 + 清单）、构建镜像、部署到设备并端到端验收，全程不敲命令。以一个 docs 里没有的新应用"停留告警"（人在画面连续停留 10 秒触发告警、走开重置）做完整真机演示，含停留状态机、可调环境变量、事件总线输出与控制台实时日志（中英文完整支持）。

## [2026-06-16]

### 新增 (Added)
- **NeoMind 文档 Phase 1 — 开发者指南扩展**: 新增面向开发者的页面——AI 辅助开发、设备类型开发、仪表盘组件开发、贡献指南——内含基于生产级扩展的真实代码范式（中英文完整支持）。
- **首页加入 NeoMind**: 在 ProductCarousel 中新增 NeoMind 作为第 4 张幻灯片（带 NEW 角标），含 4 个入口链接（产品概览 / 快速开始 / 用户指南 / 开发者指南），i18n/en/code.json 同步英文翻译。

### 更新 (Updated)
- **NeoMind 文档 Phase 1 — 内容充实**: 完整重写用户指南章节（扩展、通知、自动化规则、数据推送、数据转换），加入真实截图与故障排查步骤。刷新 concepts / product-overview / quick-start / use-cases 的示例并修正技术细节——包括 crash-loop 阈值（50s 窗口、3 次重试）、移除过时版本字符串。所有 24 个变更文档中英文同步。
- **NeoMind 图片迁移**: 102 张 NeoMind 图片迁移至 `https://resources.camthink.ai/NeoMind/`。删除本地 `static/img/neomind/` 目录；24 个文档中共 136 处图片引用改为远程 URL（中英文完整支持）。

## [2026-06-17]

### 新增 (Added)
- **NeoEyes NE503 应用开发指南**: 新增应用开发系列教程——SDK 工作流（hailo_ipc_sdk 嵌入与调用范式）、Hello World（构建→Web 部署→启动→验收最小闭环）、Person Detection（真实 AI 推理应用：SDK 订阅、模型/视频流发现、权限配置、事件发布与灯控联动），含 Python SDK 参考、示例与故障排查（中英文完整支持）。
- **首页 Hero 改版**: 替换 hero 背景图为全新设计的 product-matrix 视觉，完整呈现 CamThink Edge AI 产品矩阵（NG4500 / NE503 / NE301 / NE101 + NeoMind / AI ToolStack 软件）。Hero 文字样式不再跟随明暗主题切换——白色标题带暗色光晕、白色副标题、不透明白底橙字 pill 标签、半透明黑色 GitHub Star 按钮（含背景模糊），明暗模式下对比度始终一致。

### 更新 (Changed)
- **架构图交互化**: 平台层的 NeoMind 与 AI ToolStack 卡片改为可点击链接——NeoMind 跳转其产品概览页，AI ToolStack 跳转 NE301 AI ToolStack 应用指南。去除左侧装饰条；卡片保留圆角悬浮样式及 hover 抬升效果；所有链接状态均抑制下划线。
- **平台层卡片样式**: 14px 圆角、标题前圆点装饰、chip 改为 pill 形状并在 hover 时填充主题色。
- **页脚**: 强制纯黑背景 `#000`（覆盖 Docusaurus 默认深色样式，明暗主题统一）；删除 Wiki 列中冗余的 `Home` 链接。
- **首页文案**: "应用工具及平台" → "应用配套"（英文同步：Application Tools & Platform → Application Suite）；hero 副标题去除结尾句号（中英文同步）。

### 修复 (Fixed)
- **图标集**: 用 Lucide 标准路径替换畸形的 SVG 图标——应用层（Building / Sprout / ScanLine / Shapes，分别对应智能楼宇 / 智慧农业 / 视觉分析 / 其它领域）、图标库（`Hardware` 改服务器机箱、`Connectivity` 改 Wi-Fi 信号弧、`Overview` 改文件图标）、轮播资源链接（`Quickstart` 改火箭、`DevGuide` 改代码尖括号 `<>`）。

### 更新 (Updated)
- **NeoEyes NE503 系统烧录**: 以操作员可读性为目标重组——新增流程概览与路径判断、拨码开关速查表、§1 各子节服务对象标注；合并 §3.3/§5.1 重复的 U-Boot 流程，§7 故障排查按真实操作顺序重排；§1.2 将 macOS 提升为与 Ubuntu 并列的一等支持平台；18 张截图迁移至 CDN；精简 §2.3 SPI Flash 日志呈现并改用并排截图（中英文完整支持）。

## [2026-06-08]

### 新增 (Added)
- **NeoEyes NE503 完整技术文档**: 全平台文档覆盖软件平台（架构、应用开发、SDK 参考、SDK 示例、CLI 工具、RESTful API）、服务参考（AI Runtime、App Manager、Event Bus、流媒体、设备控制、设备发现、Web 控制台）、平台开发（开发指南、贡献指南、测试环境、部署、HAL 移植）和高级参考（故障排查、配置参考、FAQ、基准测试），经源码与设备双重验证的全面质量审查（中英文完整支持）。

## [2026-06-02]

### 更新 (Updated)
- **NE301 已验证模型**: 新增 YOLOv8n Pose int8 量化模型（`_ui`）和 YOLOv8n Seg 实例分割模型（`_ui`），新增实例分割类别支持像素级掩码输出（中英文完整支持）。

## [2026-05-28]

### 新增 (Added)
- **NeoEyes NE503 硬件指南**: 完整硬件接口文档，涵盖核心处理板（Hailo15H）与 AI-PC 接口板（STM32G0B0RET6）引脚定义、芯片规格参数及硬件设计框图（中英文完整支持）。

### 更新 (Updated)
- **NE301 Verified Models**: 更新已验证模型列表，新增仪表读数检测模型，修正表格格式，更新部署说明（中英文完整支持）。

## [2026-05-08]

### 新增 (Added)
- **NeoEyes NE503 快速入门指南**: 从开箱到部署的完整操作指南，涵盖设备安装、首次连接与初始配置、摄像头验证、AI 应用部署（NX Witness 示例）、AI 模型管理、系统集成、设备管理与维护（中英文完整支持）。

## [2026-05-07]

### 新增 (Added)
- **NeoEyes NE503 产品概述**: 基于 Hailo-15H SoC 的边缘 AI 智能相机文档，搭载 20 TOPS NPU，涵盖产品规格、AI 推理管线、成像系统、硬件架构、软件栈及智能安防、工业检测、AIoT 等应用场景（中英文完整支持）。

## [2026-04-23]

### 新增 (Added)
- **人脸识别方案**: NeoMind Face Recognition 插件实现人脸检测与身份识别，涵盖插件安装、仪表板配置、人脸注册、识别测试、历史记录查看和 AI Chat 自然语言查询，支持 NE101/NE301 智能相机（中英文完整支持）。

## [2026-04-22]

### 新增 (Added)
- **NE101 WiFi HaLow 解决方案**: HaLowLink 网关配置、WiFi HaLow 联网、MQTT 图像数据对接及平台验证（中英文完整支持）。

## [2026-04-21]

### 新增 (Added)
- **硬件变更历史**: NE101（V1.0–V2.0）、NE301（V1.0–V1.3）、NG4500（V1.0–V1.1）主板 PCB 修订记录（中英文完整支持）。

### 变更 (Changed)
- **固件发布说明**: 页面结构重组，新增 NE101 Arduino Camera Web Server 用户案例，修正 AWS S3 案例产品归属（中英文完整支持）。

## [2026-04-20]

### 新增 (Added)
- **发布说明页面**: 新增"What's new"页面，汇总 CamThink 全产品线（NE101、NE301、NeoMind）的固件版本发布历史、下载资源及社区开发案例，提供 GitHub Release 页面和源码下载链接（中英文完整支持）。

### 优化 (Improved)
- **4G Cat.1 模块**: 通讯接口从 UART 升级为 USB，传输速率从 0.5 Mbps 提升至 2.5-3.17 Mbps，满足视频传输需求，保留旧版 UART 引脚定义（中英文完整支持）。

## [2026-04-17]

### 新增 (Added)
- **OCR 通用文字识别方案**: NeoMind OCR 插件实现图像文字提取，涵盖插件安装、仪表板配置、触发测试和 AI Chat 自然语言查询，支持 NE101/NE301（中英文完整支持）。

## [2026-04-16]

### 新增 (Added)
- **AI Agent 与插件解决方案**: YOLO Inference 插件（边缘 ONNX 推理）和 AI Agent（LLM 智能分析）两种目标检测与通知推送方案，支持 NE101/NE301 智能相机（中英文完整支持）。

## [2026-04-13]

### 新增 (Added)
- **NE101/NE301 太阳能供电持续抓拍方案**: 太阳能电池板 + 7AH 电池套件实现全天候无限续航，涵盖物料清单、硬件连接、功耗分析及高频抓拍场景（中英文完整支持）。

## [2026-04-10]

### 变更 (Changed)
- **NE301 产品概述**: 重构文档结构，精简介绍段落，提炼 8 项核心能力，合并安装与部署章节，优化图片展示布局，修复失效图片路径（中英文同步）。

## [2026-04-08]

### 新增 (Added)
- **NE301 PoE 快速入门指南**: 新增 NE301 PoE 版本快速入门指南，涵盖 PoE 模块硬件介绍及核心接口（PoE/Type-C/Alarm/RS485）、供电要求、硬件连接、Web UI 登录、PoE 网络管理（状态查看、IP 配置）、典型应用场景及故障排查（中英文完整支持）。
- **硬件开发资源 — 9 款传感器/组件文档**: 新增 PIR 传感器、毫米波雷达、ToF 激光测距、热成像阵列、温湿度传感器、六轴加速度计陀螺仪、麦克风、显示屏、扬声器文档，涵盖产品概述、规格参数、引脚定义及 NE301 应用场景（中英文完整支持）。

### 变更 (Changed)
- **硬件开发资源**: 重新编号全部 21 篇文档以优化侧边栏排序，并同步更新英文翻译。

### 修正 (Fixed)
- **显示屏**: 修复第三张图片 URL 缺少 `display-screen/` 路径段导致 404 的问题。
- **NG4500 组件概览**: 修复文档重编号后 4G/5G 模组链接失效。
- **AI Tool Stack 指南**: 修复锚点链接大小写不匹配问题。
- **ToF 激光 / 温湿度传感器**: 转义 MDX 表格中的 `<` 和 `>` 特殊字符。
- **串口通信模块**: 修复 keywords 中 CP2101→CP2102 笔误。

## [2026-04-07]

### 新增 (Added)
- **电池选型指南**: 新增 NE101/NE301 电池选型指南，涵盖电池基础知识（类型、参数、内阻）、设备兼容性分析、不同通信模式（WiFi、Cat-1、WiFi HaLow）下的放电能力要求，以及按使用场景和环境条件的选型建议（中英文完整支持）。

## [2026-04-02]

### 新增 (Added)
- **NE301 PIR 传感器接入指南**: 新增 PIR 人体感应传感器接入指南，涵盖硬件连接、PIR 参数配置、MQTT 数据转发、NeoMind 平台对接及故障排查（中英文完整支持）。

## [2026-03-31]

### 新增 (Added)
- **NE300-MB01 传感器扩展板**: 新增传感器扩展板使用指南，涵盖温湿度、环境光、6轴IMU、ToF测距、激光测距和红外热成像 6 种传感器的快速验证与 TFT 显示屏数据查看。

## [2026-03-30]

### 新增 (Added)
- **NE301 RTMP 推流指南**: 新增 NE301 RTMP 视频推流完整教程，涵盖 Nginx-RTMP 服务器搭建、NE301 推流配置、VLC 播放验证及录制管理（中英文完整支持）。

## [2026-03-25]

### 新增 (Added)
- **NeoMind 快速入门**: 发布 NeoMind 快速入门指南（中英文完整版），提供完整的安装配置流程、设备管理、仪表板配置、AI 聊天助手、高级功能和插件系统使用说明。

## [2026-03-23]

### 新增 (Added)
- **NE301 系列**: 新增"NE301 电池续航信息"完整文档，详细分析 WiFi 和 Cat-1 通信模式的功耗特性，提供续航计算公式、温度影响表格及实际应用案例（中英文完整支持）。
- **自动化工具**: 新增自动图片上传脚本，支持延时功能和批量处理，优化图片上传流程。

## [2026-03-11]

### 修正 (Fixed)
- **模型支持**: 修复内置 YOLO 视觉模型相关的若干已知问题。

## [2026-03-10]

### 新增 (Added)
- **文档**: AI Tool Stack 教程中新增了关于 NE301 集成的详细操作指引与配图。

### 优化 (Improved)
- **文档**: 补充更新并完善了 NE301 快速上手指南中的模型导入/导出 (import/export) 章节。

## [2026-03-02]

### 优化 (Improved)
- **文档**: NE301 指南中，更新了模型构建命令 (model build command) 及其说明，并将目标输出路径修正为 `pkg-model`。

## [2026-02-28]

### 优化 (Improved)
- **文档**: 标准化并统一了 AI Tool Stack 相关文档中的 CamThink 品牌名称与产品型号命名。

### 更新维护 (Maintenance)
- **代码仓储**: 删除了错误提交的 `.vscode` 及 `__pycache__` 等本地环境与缓存目录。

## [2026-02-09]

### 新增 (Added)
- **NE301 快速开始**: 新增 PIR、RTMP、PoE 功能说明（中英文同步）。

### 优化 (Improved)
- **案例应用**: 连锁餐厅捕虫箱监测同步中文文档内容。

### 修正 (Fixed)
- **案例应用**: 修正连锁餐厅捕虫箱监测文档侧边栏配置。


## [2026-01-30]

### 新增 (Added)
- **文档**: NE301 城市垃圾桶满溢监测应用案例。

### 变更 (Changed)
- **CI/CD**: 暂时禁用内网测试服务器的自动部署。

## [2026-01-23]

### 新增 (Added)
- **文档**: NE101 Arduino 开发教程。
- **文档**: NE301 WiFi 固件烧录指南。

### 优化 (Improved)
- **文档**：NE301 系统烧录指南。

### 修正 (Fixed)
- **文档**：NE101 Alarm 触发软件开发教程。


## [2026-01-16]

### 新增 (Added)
- **首页**: 新增“视频演示”和“精选短视频”交互组件。
- **NE301 系列**: NE301 仓库货架监测应用案例。

### 优化 (Improved)
- **国际化**: 同步更新主页及英文文档。

### 修正 (Fixed)
- **文档**: 修复仓库货架监测指南中的图片排版问题。

## [2026-01-12]

### 修正 (Fixed)
- **首页 UI**: 动态UI优化。
- **国际化**: 优化视觉布局。

## [2026-01-09]

### 新增 (Added)
- **NE301 系列**: 
    - 增加 NE301 冰箱库存监测应用案例。

- **首页与Welcome页**: 
    - 内容重构，完善平台功能展示。

### 修正 (Fixed)
- **NE301 系列**: 修复已知问题。

### 优化 (Improved)
- **国际化与首页重构**: 完成 Welcome 及文档首页的中英双语页面初版样式重构。
- **文档体验**:
    - 规范化 NE301 “冰箱库存监测” 文档与图片格式，并上线配套英文版。
    - 修正 NE301 模型训练、NE101 低功耗应用等关键文档的链接跳转与元数据配置。

## [2025-12-29]

### 修正 (Fixed)
- **NE301 系列**: 修复快速入门指南已知问题。
- **NE300-MB01**: 纠正摄像头模组参数描述，将镜头视场角从 `HFOV` 修正为更准确的 `DFOV`（59°/97°/165°）。

## [2025-12-26]

### 新增 (Added)
- **硬件开发资源**: 
    - 增加串口通讯模块文档介绍。
    - 增加 NE301 相关参考。
- **国际化 (i18n)**: 完整同步并上线“串口通讯模块”英文版文档。

### 优化 (Improved)
- **串口通讯模块**: 优化图片展示布局，实现引脚定义图与连接示例图的横向并排显示。
- **全局**: 进一步优化页面图片间距，优化显示效果。

## [2025-12-23]

### 新增 (Added)
- **NE301 系列**: 创建并上线 NE301 开发套件安装指南（Dev Kit Installation Guide）的英文翻译版。

### 优化 (Improved)
- **NE301 系列**: 
    - 同步并完善中英文版本的“整机配件清单”（合并重复行、修正螺丝数量及备注信息）。
    - 统一全站图片显示样式，提升视觉专业感。
