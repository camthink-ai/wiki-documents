---
title: 方案说明
sidebar_label: "Solution Description"
sidebar_position: 1
description: "基于 NeoEyes NE302 与 NeoMind PP-OCR 的文档自动采集识别方案:文件/面单放入视野即被端侧模型识别并自动抓拍,补光灯闪烁提示即拍即走;图像回传 NeoMind 后由 PP-OCR 提取文字,识别结果成为仪表板与业务系统可直接消费的结构化指标,全程本地。"
keywords: [NE302, NeoMind, PP-OCR, 文档识别, 自动抓拍, 面单识别, OCR, 边缘AI]
tags: [NE302, PP-OCR, 文档识别, NeoMind]
---

![NeoMind 仪表板:NE302 抓拍 DPD 面单,PP-OCR 识别文字与置信度同屏呈现](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/solution-description/dashboard-ocr-demo.png)

*NeoMind 仪表板:NE302 自动抓拍 DPD 面单,PP-OCR 流水线识别的文字、置信度与抓拍原图同屏呈现*

## 方案背景

仓储出入库、快递驿站、财务报销、档案室……大量单据仍靠人工录入:面单上的运单号要手抄或逐件扫码,报销单、登记表要先拍照再回工位上传。手机拍照虽然可行,但解锁、对焦、上传、命名每一步都是打断;扫描仪又把人锁在工位上。这些场景的共同诉求是:**人只管把单据放过去,采集这件事最好自己完成。**

## 方案介绍

本方案的思路是:**文件放进视野,相机自己拍,平台自己认。**

在采集点位放一台 CamThink **NeoEyes NE302** 迷你 AI 相机(38 × 38 mm,USB Type-C 供电),通过 Web 升级 **Docsnap 分支固件**后,相机端侧模型持续判断画面中是否出现单据/文件:识别到即**自动抓拍**,照片经 MQTT 发布成功后补光灯**柔闪一次**,提示"已收录,可以拿走";移走文件后设备自动重武装,下一份直接开始。图像回传 **NeoMind 平台**,与设备绑定的 **PP-OCR 流水线**自动对每张图像做文字检测与识别,识别出的文字、坐标与耗时以虚拟指标写入平台,在仪表板上与抓拍原图同屏呈现,并可经平台的"数据推送"能力对接业务系统;断网时照片本地保留、恢复后自动补传。

> **前置条件**:NE302 固件需通过 Web 升级为 **Docsnap 分支固件**(固件包下载:[Docsnap Beta Releases](https://github.com/camthink-ai/ne302/releases#release-docsnap-beta));升级与验证步骤见[工程指南](./engineering-guide)。

整个链路只有三步:**放入 → 自动拍 → 自动认**。识别全程在 NeoMind 主机上本地完成(PP-OCR 本地推理),原始图像与文字数据不出本地网络。

```mermaid
flowchart LR
  subgraph 采集点位
    A[NE302 方案固件<br/>端侧单据检测]
    A -->|识别到单据| B[自动抓拍<br/>补光灯闪烁提示]
  end
  B -->|MQTT 图像上报<br/>trigger_type=ai_doc| C
  subgraph 本地机房 / 工位主机
    C[NeoMind 平台<br/>图像落盘]
    C --> D[PP-OCR 流水线<br/>paddle-ocr-v6 本地推理]
    D --> E[虚拟指标<br/>文字 / 坐标 / 耗时 / 时间戳]
  end
  E --> F[仪表板实时展示<br/>抓拍图 + 识别文字]
  E --> G[数据推送 / 告警]
```

## 方案组成(BOM)

| # | 组成 | 型号 / 规格 | 数量 | 职责 |
|---|---|---|---|---|
| 1 | 边缘 AI 相机 | NeoEyes **NE302**(STM32N6,白光补光 LED,双色指示灯) | 每点位 1 台 | 端侧单据检测、自动抓拍、闪光提示 |
| 2 | 方案固件 | NE302 **Docsnap 分支固件**([下载固件包 `ne302_App_signed_*_pkg.bin`](https://github.com/camthink-ai/ne302/releases#release-docsnap-beta),源码分支 [feature/docsnap](https://github.com/camthink-ai/ne302/tree/feature/docsnap)) | 1 套 | 端侧识别、自动抓拍与闪光提示 |
| 3 | 文档检测模型 | DocAligner 模型包(DocPresence v4.9.1.0,[下载 ne302_Model_v4.9.1.0_pkg.bin](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/ne302_Model_v4.9.1.0_pkg.bin)) | 1 套 | 经相机"功能调试 → 相机设置"上传 |
| 4 | 供电与安装附件 | USB Type-C 电源(或 USB 电池组)/ 磁吸与支架 | 按需 | 相机部署配套 |
| 5 | 网络 | Wi-Fi(含 HaLow)/ Cat-1 / 以太网 | 按需 | 图像回传 |
| 6 | NeoMind 主机 | **NG4500 AI Box** / 服务器 / 个人电脑,安装 NeoMind 平台与 **PP-OCR 扩展**(paddle-ocr-v6,开源)、**NE Camera Panel** 仪表板组件(≥2.15.0,开源) | 每站点 1 台 | 设备接入、图像落盘、OCR 流水线、虚拟指标、仪表板 |

起步配置:**1 台 NE302(刷 Docsnap 分支固件 + DocAligner 模型包)+ 1 台 NeoMind 主机(含 PP-OCR 扩展与 NE Camera Panel 组件)**即可完整跑通;多点位只扩相机。

## 工作流程

1. **端侧识别** — NE302 端侧模型持续判断画面中是否出现单据/文件
2. **自动抓拍** — 识别到即自动抓拍(1280×720 JPEG),无需任何人工触发;移走文件后自动重武装,连续采集无需复位
3. **闪光提示** — 照片发布成功后补光灯柔闪一次,提示"已收录,可以拿走",操作者无需看屏幕确认;断网时照片本地保留、恢复后自动补传
4. **图像上报** — 图像经 MQTT 回传 NeoMind(`trigger_type=ai_doc`),平台落盘存储
5. **OCR 识别** — 绑定的 PP-OCR 流水线自动识别文字,产出文字内容、坐标框与耗时
6. **指标上板** — 结果以虚拟指标入库,仪表板同屏展示抓拍图与识别文字,并可推送业务系统

## 核心特点

- **即放即拍**:文件放进视野就拍,零按键、零工位,采集动作融入现有作业
- **闪光确认**:柔闪即"已收录"(照片发布成功),一线人员不看屏幕也知道何时可以翻下一张;断网时照片本地保留待补传,不丢进度
- **识别在本地**:PP-OCR 在 NeoMind 主机本地推理,图像与文字不出场,无按次计费
- **结果即指标**:识别文字直接成为时序虚拟指标,历史追溯、同环比、告警、推送全部现成
- **全量留痕**:每条识别结果绑定抓拍原图与时间戳,录入争议可回溯
- **迷你部署**:38 × 38 mm、磁吸/支架安装、Type-C 供电,柜台、闸口、工位随处可放

## 方案效果

- 单据采集从"逐件扫码/手抄"变为"放入即完成",采集动作不再打断主作业
- 识别文字自动入库并实时上板,录入、复核、归档在同一屏完成
- 全程本地推理与存储,满足内网场景的数据合规要求
- 识别精度受光照、拍摄角度、字迹与印刷质量影响,部署时以现场标定实测为准

## 了解更多

- [工程指南:固件 / 搭建 / 联调 / 数据对接 / 运维](engineering-guide)
- [NeoEyes NE302 产品概述](/docs/neoeyes-ne302-series/ne302-overview)
- [NeoMind 用例:相机 AI 流水线与 OCR](../../neomind/use-cases/camera-ocr)
- [NeoMind 平台文档](../../neomind/product-overview/what-is-neomind)
- PP-OCR 扩展开源仓库:[github.com/camthink-ai/NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions) · 仪表板组件:[github.com/camthink-ai/NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components)
