---
title: 方案说明
sidebar_label: "Solution Description"
sidebar_position: 1
description: "基于 NE302 与 NeoMind AI Agent 的面单字段提取方案:面单进入视野自动抓拍,MiniCPM-V 视觉语言模型按事件识别并逐字段写回设备虚拟指标,设备详情页、仪表板字段卡片与 Webhook 三处同步消费,字段清单可自定义,全程本地推理、平台内闭环。"
keywords: [NE302, NeoMind, AI Agent, MiniCPM, 面单识别, 结构化提取, 字段提取, Webhook, 边缘AI]
tags: [NE302, AI Agent, MiniCPM, 面单字段提取]
---

![NE302-Waybill-OCR 仪表板:12 个字段卡片与抓拍原图同屏呈现](https://resources.camthink.ai/wiki/img/edge-ai-solutions/waybill-field-extraction/solution-description/dashboard-overview.png)

*NE302-Waybill-OCR 仪表板:左侧 12 张字段卡片(运单号、承运商、收件人、联系电话等)与右侧最新抓拍原图同屏,字段值随每次抓拍自动更新*

## 方案背景

快递、仓储、代收场景里,面单照片往往只是"留档"——业务系统真正需要的是能直接入库的字段:运单号、承运商、服务类型、收件人、联系电话。人工看图录入慢且易错;[文档识别方案](../7-document-recognition/solution-description)能把面单全文识别成文字清单,但业务系统还要自己从文字堆里抽字段。很多系统的诉求其实更直接:**图片进去,字段出来。**

这条捷径如今在本地硬件上就能走通:OpenBMB(面壁智能与清华大学共同建设的开源组织)开源的 **MiniCPM** 端侧模型系列,以小参数量提供了不错的图像文字识别(OCR)与文档理解能力,其中多模态分支 **MiniCPM-V** 无需任何云 API 即可读懂面单与单据(见 [OpenBMB/MiniCPM](https://github.com/OpenBMB/MiniCPM))。本方案正是基于它:运行在 NeoMind 内的 MiniCPM-V 模型,把每张抓拍面单直接变成业务字段。

## 方案介绍

本方案的思路是:**抓拍一张面单,直接得到可入库的业务字段。**

在采集点位放一台 CamThink **NeoEyes NE302**(Docsnap 分支固件),面单进入视野即自动抓拍,图像经 MQTT 回传 NeoMind。平台上一个 **AI Agent** 监听该设备的图像指标,事件触发后调用内置的 **MiniCPM-V-4.7-1B 视觉语言模型**,按提示词从面单中抽取字段,并逐项写回设备虚拟指标(`virtual.ocr.*`):设备详情页、仪表板字段卡片、Webhook 推送三处同步可见。识别哪些字段由提示词与字段清单决定——**字段完全自定义**,改字段不改代码。

> **前置条件**:NE302 使用与[文档识别方案](../7-document-recognition/engineering-guide)相同的 Docsnap 分支固件(含端侧文档检测模型,实现"放入即拍");NeoMind 主机需预留 GPU 显存运行 MiniCPM 视觉模型(内置模型,首次使用自动下载)。

整个链路只有三步:**放入 → 自动抓拍 → 字段入库**。识别在 NeoMind 主机本地完成(MiniCPM 本地推理),图像与字段数据不出内网。

```mermaid
flowchart LR
  subgraph 采集点位
    A[NE302<br/>Docsnap 分支固件<br/>检出即拍]
  end
  A -->|MQTT 图像上报<br/>image_data 更新| B
  subgraph NeoMind 主机
    B[设备 image_data<br/>事件触发]
    B --> C[AI Agent<br/>MiniCPM-V-4.7-1B<br/>按提示词抽取字段]
    C -->|逐字段写回| D[(virtual.ocr.*<br/>自定义字段指标)]
  end
  D --> E[设备详情页<br/>原生指标展示]
  D --> F[仪表板<br/>字段卡片]
  D --> G[数据推送<br/>Webhook 事件订阅]
```

## 方案组成(BOM)

| # | 组成 | 型号 / 规格 | 数量 | 职责 |
|---|---|---|---|---|
| 1 | 边缘 AI 相机 | NeoEyes **NE302**(STM32N6,白光补光 LED) | 每点位 1 台 | 面单抓拍、图像上报 |
| 2 | 方案固件 | NE302 **Docsnap 分支固件**([下载固件包 `ne302_App_signed_*_pkg.bin`](https://github.com/camthink-ai/ne302/releases#release-docsnap-beta)) + DocAligner 模型包([下载](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/ne302_Model_v4.9.1.0_pkg.bin)) | 1 套 | 端侧单据检出,"放入即拍" |
| 3 | NeoMind 主机 | NG4500 AI Box / 服务器 / 个人电脑,**预留 GPU 显存**运行 MiniCPM-V-4.7-1B(内置模型目录,首次使用自动下载) | 1 套 | 设备接入、Agent 识别、字段写回、仪表板、Webhook |

> 与[文档识别方案](../7-document-recognition/solution-description)共用同一台 NE302 与同一套固件/模型包即可,两个方案互不冲突:一个出全文文字与坐标框,一个出结构化业务字段。

起步配置:**1 台 NE302(Docsnap 固件 + DocAligner 模型包)+ 1 台带 GPU 的 NeoMind 主机**;Agent、仪表板、Webhook 全部在平台界面配置,不引入外部脚本。

## 工作流程

1. **自动抓拍** — 面单进入视野,端侧文档检测模型触发抓拍(与文档识别方案相同的"放入即拍"体验)
2. **事件触发** — 设备 `image_data` 指标更新即触发 AI Agent,无需人工
3. **视觉识别** — Agent 调用 MiniCPM-V-4.7-1B 按提示词抽取字段,内置自查规则纠正常见误读(Track/Ref 混读、占位数字、地址截断)
4. **字段写回** — Agent 逐字段把识别值写入设备虚拟指标 `virtual.ocr.*`
5. **三处消费** — 设备详情页、仪表板 12 张字段卡片、Webhook 事件推送同步可见
6. **业务入库** — 业务系统从 Webhook 直接获得结构化字段,无需二次解析

## 核心特点

- **字段自定义,返回结构化 JSON**:要抽哪些字段由你定义——把字段清单写进提示词送入 OCR 视觉模型,模型返回完整 JSON;样例配置中的 12 个面单字段(运单号/承运商/收件人/联系电话…)只是其中一种,换单据类型只需改提示词与字段清单
- **全自动闭环**:抓拍 → 事件触发识别 → 字段写回 → Webhook 推送一条链,无人工触发与转录;执行失败自动通知
- **一处产出、三处消费**:设备详情页、仪表板卡片、Webhook 读同一批设备虚拟指标,天然一致
- **本地推理**:MiniCPM-V 在 NeoMind 主机本地运行(llama.cpp),图像与字段数据不出内网
- **平台内闭环**:不引入 Paddle、不引入外部脚本;Agent/仪表板/推送全部界面配置

## 方案效果

- 面单录入从"看图手抄"变为"放上面单,字段自动落库",录入、复核、归档在同一屏完成
- 全链路在验证环境中自动跑通;字段识别精度受图像质量与版面影响——密集数字区(如分段运单号)是小参数量视觉模型的已知弱项,关键字段建议部署前用真实单据实测,并保留人工复核通道
- 全程本地推理与存储,满足内网场景数据合规要求

## 了解更多

- [工程指南:模型启用 / Agent 配置 / 仪表板 / Webhook / 运维](engineering-guide)
- [文档识别方案:面单全文识别与文字坐标(与本方案互补)](../7-document-recognition/solution-description)
- [NeoEyes NE302 产品概述](/docs/neoeyes-ne302-series/ne302-overview)
- [NeoMind 平台文档](../../neomind/product-overview/what-is-neomind)
