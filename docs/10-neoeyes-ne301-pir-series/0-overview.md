---
description: NeoEyes NE301 PIR 系列基于 STM32N6 边缘 AI 平台，内置 PIR 人体感应与可选 850nm 红外夜视能力。介绍核心能力、型号系列、合并式产品规格表、SKU 选型矩阵与应用场景。
keywords: [NeoEyes NE301 PIR, NE301 PIR+IR, 边缘AI相机, STM32N6, 低功耗相机, PIR唤醒, 红外夜视, SKU选型]
tags: [NE301 PIR, AI相机, 边缘计算, 产品概述, 型号选型]
---

import ApplicationScenarios from '@site/src/components/ApplicationScenarios';
import SupportGrid from '@site/src/components/SupportGrid';

# Product Information

## 基本介绍

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/product/ne301-pir-with-antenna.webp" alt="NE301 PIR 系列整机（图为选配外置天线形态）" width="24%" />
</div>

NeoEyes NE301 PIR 系列是基于 STM32N6 MCU 与 STM32U0 低功耗电源管理芯片的双核边缘 AI 智能相机，具备 0.6 TOPS 端侧算力。相比标准版 NE301，本系列在整机前盖出厂集成被动红外（PIR）传感器与黑色防水菲涅尔透镜，并针对**人体触发唤醒抓拍**与**夜间近场补光（可选 850nm 红外夜视）**进行专项设计；整机标配**雨罩**，支持 Wi-Fi、4G LTE Cat-1、Wi-Fi HaLow 通讯与电池仓 / USB-C 尾线（可搭配太阳能板）供电，主控、固件及 Web 控制台与 NE301 标准版保持一致。

### 核心能力

- **PIR 低功耗触发唤醒**：休眠期仅由内置 PIR 传感器独立值守，检测到人员进入后唤醒主控完成抓拍、AI 推理与上报，随即自动休眠。
- **端侧 AI 推理与抓拍过滤**：内置 0.6 TOPS Neural-ART™ NPU，支持本地运行目标检测、姿态估计与实例分割模型，仅保留并上传命中目标的图像。
- **可选红外夜视与自动昼夜切换（PIR+IR 版）**：集成光敏传感器、IR-CUT 双滤光片与 850nm 红外灯，暗光环境下自动切换为红外黑白成像。
- **多通讯、多供电与 IP67 防护**：整机标配雨罩并达到 IP67 防护等级，提供 Wi-Fi / 4G LTE Cat-1 / Wi-Fi HaLow 与电池仓 / USB-C 尾线（可搭配太阳能板）组合。
- **Web UI 管理与生态兼容**：通过浏览器完成实时预览、运动检测调参、昼夜切换、MQTT / Webhook 上报与模型热替换，软件与生态与标准版 NE301 通用。

### 型号系列

NE301 PIR 系列提供 **PIR 版**与 **PIR+IR 版**两款型号，共享同一主控、固件体系与 Web 控制台：

| 型号 | 人体感应 | 夜间成像 | 文档入口 |
|:---|:---|:---|:---|
| **NE301 PIR 版** | 内置 PIR 传感器（120° 菲涅尔透镜） | 白光补光灯闪光 | [PIR 版指南](./2-pir-version.md) |
| **NE301 PIR+IR 版** | 内置 PIR 传感器（120° 菲涅尔透镜） | 850nm 红外夜视（昼夜自动切换） | [PIR+IR 版指南](./3-pir-ir-version.md) |

## 产品规格

NE301 PIR 系列整机核心规格如下，共性规格已合并标注；主板级详尽接口参数见 [NE301 系列产品概述](../neoeyes-ne301-series/overview)。

<table>
  <thead>
    <tr>
      <th>分类</th>
      <th>项目</th>
      <th>NE301 PIR 版</th>
      <th>NE301 PIR+IR 版</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td rowSpan="5">核心平台</td>
      <td>主控 / MCU</td>
      <td colSpan="2">STM32N6（Cortex-M55 @ 800 MHz，Arm Helium）+ STM32U0 低功耗电源管理</td>
    </tr>
    <tr>
      <td>AI 算力</td>
      <td colSpan="2">Neural-ART™ 加速器 @ 1 GHz，600 GOPS（0.6 TOPS），能效 3 TOPS/W</td>
    </tr>
    <tr>
      <td>内存与存储</td>
      <td colSpan="2">4.2 MB SRAM / 64 MB PSRAM / 128 MB HyperFlash；支持 Micro SD（TF）卡扩展</td>
    </tr>
    <tr>
      <td>视频编码</td>
      <td colSpan="2">H.264 与 JPEG 硬件编码，最高支持 1080p@30 fps</td>
    </tr>
    <tr>
      <td>固件要求</td>
      <td colSpan="2">v4.3.2 及以上（出厂预装）</td>
    </tr>
    <tr>
      <td rowSpan="4">传感与成像</td>
      <td>人体感应（PIR）</td>
      <td colSpan="2">内置抗干扰型被动红外传感器 + 黑色防水菲涅尔透镜；灵敏度 1–100%，4 个场景预设</td>
    </tr>
    <tr>
      <td>PIR 探测范围</td>
      <td colSpan="2">水平 120°，壁挂 2 m 正前方约 10 m，吸顶 3 m 半径约 5 m（详表见 <a href="./pir-version">PIR 版指南</a>）</td>
    </tr>
    <tr>
      <td>图像传感器与镜头</td>
      <td colSpan="2">OS04C10（4MP）；137°（Wi-Fi 版）/ 88°（4G LTE Cat-1、Wi-Fi HaLow 版）</td>
    </tr>
    <tr>
      <td>夜间成像</td>
      <td>白光补光灯闪光（常关 / 常开 / 自定义时段，亮度 0–100 可调）</td>
      <td>850nm 红外夜视 + IR-CUT 双滤光片 + 光敏自动昼夜切换（红外强度 0–100，默认 50；全黑 1–3 m / 弱光 5 m+）</td>
    </tr>
    <tr>
      <td rowSpan="2">通讯与供电</td>
      <td>无线通讯</td>
      <td colSpan="2">Wi-Fi 6 / BLE；可选配 4G LTE Cat-1（全球 / 北美）或 Wi-Fi HaLow（802.11ah）</td>
    </tr>
    <tr>
      <td>供电方案</td>
      <td colSpan="2">电池仓版（4 节 AA 电池，无尾线）或 USB-C 尾线版（DC 5 V，室外高频推荐搭配太阳能板）</td>
    </tr>
    <tr>
      <td rowSpan="4">硬件与环境</td>
      <td>外壳形态</td>
      <td colSpan="2">全系标配雨罩；4G LTE Cat-1 与 Wi-Fi HaLow 版本标配外置天线</td>
    </tr>
    <tr>
      <td>音频</td>
      <td colSpan="2">不支持（无麦克风与扬声器）</td>
    </tr>
    <tr>
      <td>防护等级</td>
      <td colSpan="2">IP67</td>
    </tr>
    <tr>
      <td>尺寸 / 重量 / 工作温度</td>
      <td colSpan="2">以正式数据手册为准</td>
    </tr>
  </tbody>
</table>

> 固件版本可在设备 Web 控制台 **系统设置 → 固件升级** 查看；主板管脚与扩展接口完整规格请参阅 [NE301 系列产品概述](../neoeyes-ne301-series/overview)。

## 性能与边缘 AI

### PIR 低功耗唤醒

设备平时关闭主控、相机与无线链路，仅由 STM32U0 低功耗域协同内置 PIR 传感器监听人体热源变化；亦支持 IO 电平、定时或远程控制唤醒。为适应室外复杂环境，系统提供抗干扰脉冲窗口（2–8 秒 / 1–4 次）与忽略时间（0.5–8 秒）调节，且 v4.3.2 起默认允许实时预览期间触发抓拍，完整调参方法见 [PIR 版指南](./2-pir-version.md)。

### 边缘 AI 计算与过滤

设备出厂预置 YOLOv8 Nano（COCO 80 类目标检测），并支持通过 Web 控制台热替换自定义模型。配合 v4.3.2 新增的 **AI 抓拍过滤**（**抓拍设置 → 推理配置**），设备可对目标检测、姿态估计、实例分割三类模型按指定标签与置信度阈值进行筛选，未命中目标的抓拍直接丢弃且不产生记录，命中结果通过 MQTT / MQTTS / Webhook 上报或缓存至 Micro SD 卡。

## 硬件与选型

NE301 PIR 系列沿用标准版紧凑壳体与模块化通讯平台，出厂统一配备雨罩与前置 PIR 光学组件，并按部署环境划分 SKU。

### SKU 选型矩阵

**NE301 PIR 版**与 **NE301 PIR+IR 版**采用相同的 **8 款 SKU 组合**（4 种通讯方案 × 2 种供电形态），**全系标配雨罩**：

<table>
  <thead>
    <tr>
      <th>部署场景</th>
      <th>通讯方案</th>
      <th>镜头与天线</th>
      <th>可选供电版本</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>室内与近场</td>
      <td>Wi-Fi</td>
      <td>137° · 无外置天线</td>
      <td>电池仓版（中低频、无布线）<br />USB-C 尾线版（高频触发）</td>
    </tr>
    <tr>
      <td rowSpan="3">室外与中远场</td>
      <td>4G LTE Cat-1（全球）</td>
      <td rowSpan="3">88° · 外置天线</td>
      <td rowSpan="3">电池仓版（中低频）<br />USB-C 尾线版（高频，推荐搭太阳能板）</td>
    </tr>
    <tr>
      <td>4G LTE Cat-1（北美）</td>
    </tr>
    <tr>
      <td>Wi-Fi HaLow</td>
    </tr>
  </tbody>
</table>

- **镜头与视场**：88° 镜头（4G LTE Cat-1 / Wi-Fi HaLow）中远距离成像更清晰，但水平视角窄于 120° PIR 探测角，极边缘触发的目标可能不在画面内；137° 镜头（Wi-Fi）可完整覆盖 120° PIR 区域。
- **通讯与供电**：4G LTE Cat-1 取消内置 PCB 天线并标配外置天线，Wi-Fi HaLow 需配合 HaLow 网关使用；**USB-C 尾线为 NE301 PIR 系列专属选项**，室外高频触发点位推荐搭配太阳能板供电。

## 产品应用

NeoEyes NE301 PIR 系列结合低功耗人体感应与端侧 AI 过滤，适用于无市电或低带宽条件下的事件触发视觉监测。

### 户外安防与野外监测

<div className="scenario-overview" style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "20px", flexWrap: "wrap" }}>
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-outdoor-overview.webp" alt="户外安防与野外监测应用概述" style={{ width: "260px", maxWidth: "100%", borderRadius: "8px" }} />
  <p style={{ flex: "1", margin: 0, lineHeight: 1.6 }}>
    面向无市电与无有线网络的户外点位，设备平时深度休眠、仅在目标触发时唤醒抓拍，结合可选红外夜视与蜂窝/HaLow 回传实现长期无人值守。
  </p>
</div>

<ApplicationScenarios
  imagePosition="left"
  maxDescriptionLines={8}
  categories={[
    {
      title: "应用示例",
      items: [
        {
          title: "园区周界与果园防盗",
          description: "暗光环境下自动启用 850nm 红外夜视，通过端侧人形过滤屏蔽枝叶与小动物误报，即时推送异常入侵告警。",
          image: "https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-perimeter-orchard.webp",
          imageAlt: "园区周界与果园防盗示意"
        },
        {
          title: "野外生态与农林监测",
          description: "针对稀疏触发的林地与农田，依托长续航电池值守与本地目标过滤，仅上传有效观测画面，显著降低空拍与流量消耗。",
          image: "https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-wildlife-field.webp",
          imageAlt: "野外生态与农林监测示意"
        }
      ]
    }
  ]}
/>

### 室内通道与资产防护

<div className="scenario-overview" style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "20px", flexWrap: "wrap" }}>
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-indoor-overview.webp" alt="室内通道与资产防护应用概述" style={{ width: "260px", maxWidth: "100%", borderRadius: "8px" }} />
  <p style={{ flex: "1", margin: 0, lineHeight: 1.6 }}>
    无需额外布线改造，通过广角覆盖与内置 PIR 精准捕捉室内关键点位的人员活动，将有效事件实时上报至业务平台。
  </p>
</div>

<ApplicationScenarios
  imagePosition="left"
  maxDescriptionLines={8}
  categories={[
    {
      title: "应用示例",
      items: [
        {
          title: "机房与机柜防护",
          description: "免布线部署于机房与弱电间，人员靠近机柜时瞬间唤醒抓拍并经 MQTT / Webhook 推送告警，兼顾隐蔽与低带宽。",
          image: "https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-server-room.webp",
          imageAlt: "机房与机柜防护示意"
        },
        {
          title: "仓库与通道出入口",
          description: "覆盖仓库走廊、物资门禁与装卸通道，精准记录人员进出事件；高频通行点位可灵活选用有线持续供电。",
          image: "https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/applications/app-warehouse-corridor.webp",
          imageAlt: "仓库与通道出入口示意"
        }
      ]
    }
  ]}
/>

## 产品资源

### 产品教程

- [快速入门](./1-quick-start.md)：20 分钟完成开箱上电、登录 Web 控制台、开启运动检测与首次抓拍验证。
- [PIR 版指南](./2-pir-version.md)：安装位置、探测范围详表、运动检测调参、夜间补光、IO 触发与 AI 抓拍过滤。
- [PIR+IR 版指南](./3-pir-ir-version.md)：红外夜视硬件、光敏昼夜切换、红外灯预设、夜间有效范围与排查。
- [NE301 系列产品概述](../neoeyes-ne301-series/overview)：主板硬件规格、可换通讯模块、安装支架与开发者资源。
- [NE301 快速开始](../neoeyes-ne301-series/quick-start)：完整 Web UI 八大模块功能、MQTT / Webhook 上报与 OTA 升级说明。

## 技术支持

<SupportGrid />

<!-- 编写说明（不发布）：
1. 2026-12-17 按用户要求对齐 docs/5-neoeyes-ne301-series/0-overview.md 的整体章节结构与克制工程风格，并将「产品规格」与「SKU 选型矩阵」重构为带 rowSpan/colSpan 合并单元格的规范 HTML 表格，消除平铺重复。
2. 8 款 SKU 数据依据《独立站 SKU 管理优化与 NE301-PIR 导入说明》；硬件与固件基线依据《NE301 PIR 版本》《NE301 IR 版本定制需求》《NE101/NE301-PIR/PIR+IR 需求设计》《NE301 固件 v4.3.2 新功能使用指南》。
3. 内部板号、器件料号与电路信息（AM12-02-V1.3、ACS12-03-V1.1、ACS12-05-V1.0、NP624M-F、YY-023115-25 等）仅作编写溯源，不写入发布正文；PIR+IR 与 PIR 共用 137°/88° 镜头及 8 款 SKU 口径（按用户 2026-12-17 确认），仅整机尺寸/重量/工作温度以正式数据手册为准。
4. 首图来自 untitled.6449.png（ne301-pir-with-antenna.webp），设备信息截图来自 PIR+IR 真机 192.168.93.90（App 4.3.2.47），待固件定版后重截。
-->
