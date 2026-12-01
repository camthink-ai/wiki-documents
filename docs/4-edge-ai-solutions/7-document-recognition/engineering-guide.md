---
title: 工程指南
sidebar_label: "Engineering Guide"
sidebar_position: 2
description: "文档自动采集识别方案工程实施:固件与模型 Web 升级、相机上线、NeoMind 部署、设备接入、PP-OCR 扩展、仪表板流水线、四环联调、数据对接与日常运维。"
keywords: [NE302, NeoMind, PP-OCR, 文档识别, 工程实施, 自动抓拍, DocPresence, 数据推送]
tags: [NE302, PP-OCR, 文档识别, 工程实施]
---

# 工程指南

本页面向实施与集成工程师,覆盖文档自动采集识别方案从固件、安装、配置到数据对接与日常运维的完整工程过程。方案定位与业务价值见 [方案说明](solution-description)。

## 1. 方案场景

方案的核心动作只有一个:**把文件放进相机视野,等闪光亮起,拿走。** 典型场景:

| 场景 | 采集对象 | 典型用途 |
|---|---|---|
| 快递驿站 / 仓储出入库 | 面单 | 运单号自动入库,替代逐件扫码 |
| 财务 / 行政前台 | 报销单、登记表、工单 | 归档影像 + 文字检索 |
| 档案室 / 闸口 | 单证、票据 | 影像留痕 + 关键字段提取 |

不适用的场景:纸张褶皱/破损严重、字迹手写体混杂且要求高精度字段级提取、需要连续高速批量过纸(应选用馈纸式扫描设备)。

### 安装位置选择

- **取景**:相机俯拍或平拍单据放置区,单据在画面中占足够比例(过远过小影响端侧检出率);避免强逆光与反光桌面
- **放置区**:台面/托盘划出一块"投放区",单据落入即被抓拍;相机与台面距离以单据四边完整入画为准
- **供电与联网**:USB Type-C 持续供电(或 USB 电池组临时部署);Wi-Fi(含 HaLow)/ Cat-1 / 以太网按点位条件选择
- **安装验证**:固定支架前,先在相机 Web 预览确认取景,再实测一轮"放入 → 抓拍 → 闪光"确认检出与提示正常;文档检测模型对摆位较为敏感,安装后应以现场标定验证检出稳定(检出置信度阈值 0.30),必要时微调角度与距离

<!-- 安装位置物理照片可后续补拍;取景基线见 4.1 的实时取景截图 -->

## 2. 方案组成(BOM)

| # | 采购项 | 型号 / 规格 | 数量 | 用途 |
|---|---|---|---|---|
| 1 | **NE302 相机** | 38 × 38 mm 迷你 AI 相机,白光补光 LED | 每点位 1 台 | 端侧单据检测、自动抓拍、闪光提示 |
| 2 | 方案固件 | NE302 **Docsnap 分支固件**([下载固件包](https://github.com/camthink-ai/ne302/releases#release-docsnap-beta);升级见 4.1) | 1 套 | 文档检测自动触发 |
| 3 | 文档检测模型 | DocAligner 模型包(DocPresence v4.9.1.0,[下载](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/ne302_Model_v4.9.1.0_pkg.bin)) | 1 套 | 上传到相机(见 4.1 第 3 步) |
| 4 | 供电附件 | USB Type-C 电源 / USB 电池组 | 每点位 1 套 | 相机供电 |
| 5 | 网络附件 | Wi-Fi(含 HaLow)/ Cat-1 模组 / 以太网 | 按需 | 图像回传 |
| 6 | NeoMind 主机 | NG4500 AI Box / 服务器 / 个人电脑,安装 **PP-OCR 扩展**(paddle-ocr-v6 `.nep`)与 **NE Camera Panel** 组件(≥ 2.15.0) | 1 套 | 平台承载、OCR 流水线与可视化 |

> 低成本起步:1 台 NE302 + 方案固件 + 一台已有电脑装 NeoMind + 扩展与组件(均开源)即可完成一个点位;点位增加只加相机。

## 3. 组网拓扑

```mermaid
flowchart LR
  subgraph 现场点位
    A[NE302<br/>方案固件<br/>检测 / 抓拍 / 闪光]
  end
  A -->|MQTT / MQTTS<br/>图像上报| B
  subgraph 站点侧
    B[NeoMind 主机<br/>设备接入 - 图像落盘]
    B --> C[PP-OCR 流水线<br/>Transform 自动触发]
    C --> D[(虚拟指标<br/>时序存储)]
    D --> E[仪表板 / 数据推送]
  end
```

通用要求:

- 相机与 NeoMind 主机之间 MQTT 可达;Broker 可用 NeoMind 内置 MQTT 服务,也可对接外部 Broker(在设备"数据传输"页配置)
- 图像大于 1 MiB 时设备自动分片上报,平台自动重组,实施侧无需额外配置

## 4. 方案搭建

按以下顺序完成 7 步,对应小节 4.1–4.7:

1. 升级固件与模型(Web 升级)
2. 相机上线与抓拍自检
3. 部署 NeoMind
4. 接入 NE302 设备
5. 安装 PP-OCR 扩展
6. 配置仪表板流水线
7. 联调(四环验证)

### 4.1 升级固件并更换模型(Web 升级,必需)

> **重要**:固件与模型是本方案的必需前提,均通过相机 Web 页面上传,**无需 SWD 烧录**;固件须升级为 **Docsnap 分支固件**,否则放入文件不会自动抓拍。

**第 1 步 · 下载要升级的文件**(本方案只需要以下两个,Releases 页的其他文件与本方案无关):

| 升级文件 | 获取方式 |
|---|---|
| 固件 App 包:`ne302_App_signed_*_pkg.bin`(docsnap-beta 分区的最新版) | [Docsnap Beta Releases](https://github.com/camthink-ai/ne302/releases#release-docsnap-beta) |
| 文档检测模型包:`ne302_Model_v4.9.1.0_pkg.bin`(本方案专用) | [下载](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/ne302_Model_v4.9.1.0_pkg.bin) |

> 注意:Releases 页的 `ne302_Model_v4.0.0.0_pkg.bin` 是通用基础模型,**不是**本方案的文档检测模型,勿下载错;源码分支 [feature/docsnap](https://github.com/camthink-ai/ne302/tree/feature/docsnap) 仅供自行构建固件时使用。

**第 2 步 · Web 升级固件**:相机 Web 界面 → **系统设置 → 固件升级**,上传 `ne302_App_signed_*_pkg.bin`(应用程序导入框)并确认,等待设备自动重启;升级过程保持供电稳定,勿断电、勿刷新页面(升级说明见 [NE302 System Maintenance](/docs/neoeyes-ne302-series/user-guide/ne302-system-maintenance))

**第 3 步 · Web 上传模型**:**功能调试 → 相机设置** → Current Model → `upload`(上传),选择 DocAligner 模型包;上传校验完成后模型自动重载,界面显示串为 `DocAligner Presence-Only 256 (lcnet050 cut)`(即 DocPresence 的内部命名);固定图片验证方法见 [NE302 AI Model Validation](/docs/neoeyes-ne302-series/user-guide/ne302-ai-model-validation)

![相机 Web 界面:当前模型已加载 DocPresence,实时取景中面单位于投放区](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/engineering-guide/camera-live-view.png)

*功能调试页:当前模型 DocAligner Presence-Only 256(即 DocPresence),实时取景可见面单处于投放区*

> **版本说明**:设备 Web UI 显示的 Software Version 是固件自报串,可能与交付包版本号不一致——版本以 Docsnap 固件包为准。

升级完成后,设备端自动具备以下行为,无需任何额外配置:

- **单据检出即抓拍**:文档检测模型 **DocPresence**(Presence-Only 256 输入,v4.9.1.0,检出置信度阈值 0.30)识别到纸张/面单即自动抓拍
- **发布成功闪光提示**:照片经 MQTT 发布成功后,补光灯柔闪一次,提示"可以拿走"
- **不占唤醒源**:`ai_doc` 抓拍由固件与模型在运行时完成,不占用唤醒源配置项(唤醒源仍为 IO-PIR / 远程控制 / 定时抓拍)

以上行为已通过六天浸泡与四项真机验收。

### 4.2 相机上线与抓拍自检

1. 完成 NE302 组装、供电与联网,流程见 [NE302 快速入门](/docs/neoeyes-ne302-series/ne302-quick-start)
2. 浏览器访问相机 Web 界面并登录
3. 在**硬件管理**中调整取景与补光;低照度点位先执行一次真实触发,在"记录"页确认补光效果(仅看预览不足以判断)
4. **理解闪光提示**:闪灯(约 250 ms 柔闪)= **照片已发布成功**,而非仅"拍完";该行为固定、不可配置,与 Lighting Management 的补光设置无关。断网时不闪灯,照片本地保留、恢复后自动补传
5. 把一张测试单据放入视野,打开**抓拍设置 → 记录**:应出现对应时间的记录,触发类型为 `ai_doc`,同时补光灯闪烁一次
6. 记录状态为"已发送"前,先完成 4.4 的上报配置;本地验证可暂时选"仅存储"

### 4.3 部署 NeoMind

1. 在 NG4500 AI Box / 服务器 / 个人电脑上安装 NeoMind,见 [5 分钟快速上手](../../neomind/quick-start/five-minute-guide)
2. 登录平台,确认左侧导航出现**设备**、**扩展**、**可视化仪表板**

### 4.4 接入 NE302 设备

1. 在相机"数据传输"页配置 MQTT/MQTTS:服务器指向 NeoMind 主机(内置 Broker,默认端口 1883),分别填写**数据接收主题**与**数据上报主题**;配置方法见 [NE302 数据传输](/docs/neoeyes-ne302-series/user-guide/ne302-data-transmission)
2. NeoMind 侧添加设备:设备类型选 `ne302_camera`,设备 ID 与相机一致,接入方式 MQTT,上报主题与相机"数据上报主题"一致
3. 保存后触发一次抓拍,在 NeoMind"设备 → 设备详情"确认:设备上线,`image_data` 出现 `/api/images/<设备ID>/image_data/...` 路径,`metadata.trigger_type` 为 `ai_doc`

![NeoMind 设备列表:NE302-20006C 已接入,类型 ne302_camera,状态 Connected·Standby](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/engineering-guide/devices-list.png)

*设备管理页:NE302-20006C 已接入(mqtt 适配器,1 个 Transform,状态 Connected·Standby)*

### 4.5 安装 PP-OCR 扩展

1. 平台"扩展"页安装 **paddle-ocr-v6**(扩展市场,或按用例页上传 `.nep`),安装与验证见 [NeoMind 用例:相机 AI 流水线](../../neomind/use-cases/camera-ocr)
2. 确认扩展状态为运行中;模型档位默认 `tiny`(随包内置,纯 CPU 即可运行),文字密集场景可在扩展配置切换 `small`/`medium`(首次切换自动下载)

![NeoMind 扩展页:PaddleOCR-v6 处于 Active 状态](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/engineering-guide/extensions-paddle-ocr.png)

*扩展页:PaddleOCR-v6(PP-OCRv6 本地推理)为 Active,即可在仪表板流水线中选用*

### 4.6 配置仪表板流水线

1. "可视化仪表板 → 组件库 → 自定义"添加 **NE Camera Panel**(≥ 2.15.0;开源组件,见文末仓库)
2. 编辑组件,**设备绑定**选择 NE302 设备;卡片应显示 NE302 徽标与最新抓拍
3. 切到 **Advanced**:打开 **Enable AI Processing**,AI Extension 选 **PaddleOCR-v6**,Working Mode 为 **PP-OCRv6**(文字检测);需要只统计固定版面内的文字时,再打开 ROI 并在预览图上圈选区域(可选 Count Only / Inside Only / Outside Only)

![NE Camera Panel 的 Advanced 配置:Enable AI Processing、PaddleOCR-v6、PP-OCRv6 工作模式](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/engineering-guide/card-advanced-config.png)

*组件编辑弹窗 Advanced 页:启用 AI 处理,选择 PaddleOCR-v6 扩展与 PP-OCRv6 文字检测模式;左侧为组件实时预览*

4. **保存更改**:平台自动创建名为 `ne302-<设备ID>-paddle_ocr_v6-text_detection` 的 Transform(仅作用于该设备);卡片出现 **Pipeline Active**
5. 之后每张新抓拍都会自动送入 PP-OCR;关闭处理开关即自动删除 Transform,改绑设备会自动改指向,均无需手动清理

### 4.7 联调(四环验证)

1. **端侧触发**:连续放入/移走单据数次,"抓拍设置 → 记录"逐条对应,每次伴随补光灯闪烁;移走单据后设备自动重武装,无需任何复位操作
2. **平台落盘**:每次触发后 NeoMind 设备详情的 `image_data` 路径更新,`trigger_type=ai_doc`
3. **OCR 流水线**:卡片抓拍图上出现文字框与识别标签,摘要行显示"N detected"、识别文本与耗时;设备指标出现 `virtual.paddle_ocr_v6.texts` 等虚拟指标。要查看这一帧识别出的具体文字:设备详情页 **Real-time Metrics**(实时指标)区,点击 `virtual.paddle_ocr_v6.texts` 指标卡,在弹出的历史记录中点击某条记录的 **Click to view full data**(查看完整数据),该帧识别的全部文字即逐条展开

![NeoMind 设备详情:virtual.paddle_ocr_v6 系列虚拟指标(texts / detections / inference_time_ms / source_ts)](https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/engineering-guide/device-virtual-metrics.png)

*设备详情页:PP-OCR 流水线产出的虚拟指标与设备原生指标并列展示(texts、detections、inference_time_ms、source_ts 等,带 Virtual 标记)*

<div style={{ display: 'flex', justifyContent: 'center', gap: '12px', alignItems: 'flex-start' }}>

  <img src="https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/engineering-guide/device-metric-texts-list.png" alt="点击 virtual.paddle_ocr_v6.texts 弹出的历史记录列表" style={{ width: '50%', height: 'auto' }} />

  <img src="https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/engineering-guide/device-metric-texts-expanded.png" alt="点击 Click to view full data 后,该帧识别的全部文字逐条展开" style={{ width: '50%', height: 'auto' }} />

</div>

*左:点击 `virtual.paddle_ocr_v6.texts` 指标卡,弹出该指标的历史记录列表;右:继续点击某条记录的 **Click to view full data**,该帧 OCR 识别出的具体文字列表逐条展开(图中为一次真实抓拍的识别结果,文字框内可滚动查看全部)*

4. **出口**:如需对接业务系统,先按 4.9 在"数据浏览器 → 数据推送"页签创建推送目标,放入一份单据并确认业务侧收到识别字段

四项验证全部通过,点位交付验收即完成。

### 4.8 数据存储与展示

- 抓拍原图:设备详情页的 **Image Data** 卡片显示缩略图,点击可查看原图;仪表板卡片同步展示
- 识别结果:虚拟指标写入设备时序存储,仪表板历史趋势与 AI Chat 均可查询
- 仪表板:抓拍图、文字框叠加、"N detected" 摘要与识别文本标签同屏;历史卡片可回看

### 4.9 数据转发(可选)

业务系统对接通过平台的**数据推送**完成,全程界面配置、不写代码:

1. 进入**数据浏览器**页,切到**数据推送**页签,点击**创建目标**
2. 填写名称,目标类型选 **Webhook** 并填业务系统的 Webhook URL;调度方式选**事件驱动**(新指标产生即推送);数据范围按输入框占位示例填来源模式,如 `device:<设备ID>:`(识别结果以 `virtual.paddle_ocr_v6.*` 虚拟指标随设备数据一并推送)
3. 保存并**启动**,放入一份单据验证:业务 Webhook 应收到含识别字段的推送

推送状态、重试与**投递日志**在该页签的目标列表中查看;字段口径见第 5 节。

## 5. 数据对接

### 5.1 设备上报结构

NE302 每次抓拍上报一份 JSON,MQTT 主题即设备"数据上报主题";主要字段:

| 字段 | 类型 | 说明 |
|---|---|---|
| `metadata.timestamp` | number | 相机时钟的抓拍时间(秒);相机时钟偏差不影响结果配对(见 5.2) |
| `metadata.trigger_type` | string | 本方案的触发标识,固定 `ai_doc` |
| `metadata.width / height / size / quality` | number | 图像 1280×720、字节数与压缩质量 |
| `device_info.device_name / power_supply_type / battery_percent` | — | 设备名与电源状态(外接电源时电量字段无意义) |
| `ai_result` | object/null | 方案固件仅做触发判定,**不回传端侧检测框**,此字段为空 |
| `image_data` | string | 图像引用或分片;平台重组后落盘,设备详情中为 `/api/images/...` 路径 |
| `encoding` | string | `base64` |

### 5.2 虚拟指标字段

PP-OCR 流水线为每张图像产出以下虚拟指标(前缀 `virtual.paddle_ocr_v6.`,平台以 JSON 字符串存储数组/对象,2.15.0 起仪表板组件已做解析):

| 指标 | 类型 | 说明 |
|---|---|---|
| `detections` | JSON 数组 | 每个文字区域:`bbox`(归一化 0–1)、`polygon`、`label`(识别文本)、`confidence` |
| `texts` | JSON 数组 | 全部识别文本的字符串列表(空文本区域已过滤) |
| `inference_time_ms` | number | 本次 OCR 耗时 |
| `source_ts` | number | 所属图像的相机时间戳(`metadata.timestamp`),用于结果与图像配对 |
| `roi_count` / `<区域名>_count` / `<区域名>_detections` | number/JSON | 启用 ROI 时按区域输出计数与明细 |

配对规则:仪表板只在 `source_ts` 与当前展示图像时间戳一致(15 秒容差,容纳 OCR 耗时)时渲染结果——相机时钟与服务器有偏差不影响配对。

### 5.3 消费示例

设备详情页展示的最新值(节选):

```json
{
  "image_data": "/api/images/NE302-20006C/image_data/1796040725_41b3da108e8f5b2b812e0b60139845d4.jpg",
  "metadata.trigger_type": "ai_doc",
  "metadata.timestamp": 1796039902,
  "virtual.paddle_ocr_v6.texts": ["Neutral", "10f1", "CENTER", "DISTRIENTIONCENTER", "ZONFULFILLMENT", "towolght", "ADAVENT", "10kg", "UnitedKingdom", "OunE103359", "DPGROUPLTD", "NN118LR", "ROEBUCKLANE", "0C000000", "BIRMINGHAM", "1004919745", "Phone:0121002500", "3448226", "B661BY", "NEXTDAY", "155018049197451", "service", "GB-NN118LR", "0065", "812-GB-NN118LR", "21/08/1904:10Web4.3.3-apl", "NN118LR155018049"],
  "virtual.paddle_ocr_v6.inference_time_ms": 1853,
  "virtual.paddle_ocr_v6.source_ts": 1796039902
}
```

> 示例为验证环境中一次 `ai_doc` 触发的真实识别结果(与"方案说明"首图为同一帧),原样保留——包括 OCR 对小字与反光区域的误读(如 DISTRIENTIONCENTER、towolght);实际输出随每帧画面变化,部署时以实机为准。

### 5.4 业务侧消费建议

- **结果配对**:以 `source_ts`(相机时间)对齐图像与文字;不要用服务器接收时间推断抓拍顺序
- **空结果**:OCR 偶尔漏识个别区域属正常,`texts` 为空时以原图留痕兜底,业务侧保留人工复核通道
- **告警联动**:需要"出现新单据即通知"时,用 4.9 的数据推送(事件驱动 Webhook)对接业务侧通知,而不是轮询虚拟指标

## 6. 日常运维

| 现象 / 任务 | 处置 |
|---|---|
| 放入文件不触发 | 确认已 Web 升级 Docsnap 分支固件(4.1);"功能调试 → 相机设置"确认模型已加载、置信度阈值合理;检查取景中单据占比是否过小 |
| 放纸后不闪灯 | 闪灯 = 照片发布成功:先查 MQTT 链路(相机"应用管理"页连接状态、NeoMind Broker 可达),链路正常后放入即恢复闪灯。闪光提示为固件固定行为,与 Lighting Management 补光设置无关 |
| 断网期间的照片 | 自动本地保留并进入补传队列,网络恢复后补传(补传成功不补闪);以"抓拍设置 → 记录"核对补传结果 |
| 卡片有图无文字 | 确认 Advanced 页 Enable AI Processing 已开启、扩展运行中;OCR 偶发空结果重放下一帧即可;文字密集图像耗时变长属正常(见第 7 节) |
| 识别文字质量差 | 优先改善补光与摆放角度;字迹/低质印刷属于 OCR 固有难度,以现场实测评估;版面固定时用 ROI 聚焦关键区域 |
| OCR 耗时明显变长 | 文字密集画面单帧耗时上升属正常;持续偏长可切换更大模型档位评估精度/耗时取舍,或降低并发点位数 |
| 设备离线 | 查设备供电与网络;"抓拍设置 → 记录"中失败条目按设备重试策略补传 |
| 更换绑定设备 | 组件重新绑定即可,Transform 自动改指向;关闭处理开关会删除 Transform |

## 7. 性能与规格

| 指标 | 数值 |
|---|---|
| 图像 | 1280 × 720 JPEG(交付规格 q60) |
| 端侧触发 | Docsnap 文档检测模型 DocPresence(Presence-Only 256,v4.9.1.0),NPU 推理,检出置信度阈值 0.30;对摆位敏感,以现场标定为准 |
| 闪光提示 | 照片 MQTT 发布成功后补光灯柔闪一次(约 250 ms,不等 PUBACK;固件固定行为,不可配置);断网不闪、补传成功不补闪 |
| OCR 模型档位 | tiny(内置,~6 MB)/ small(~18 MB)/ medium,`auto` 按主机能力选择 |
| OCR 单帧耗时 | 实测参考:开发机本地推理约 0.8–1.4 s(常见面单);文字密集画面可达数秒 |
| 结果配对窗口 | 15 s(`source_ts` 容差) |
| 数据留存 | 抓拍原图落盘 + 虚拟指标时序库,均在本机 |

OCR 耗时与主机算力、模型档位、画面文字密度相关;投放节奏建议与单帧耗时匹配,连续快放会形成排队延迟。部署时以现场实测为准。

## 8. 技术支持

- **社区支持**:[Discord](https://discord.gg/a8NbPGAJw9) / [GitHub Discussions](https://github.com/camthink-ai/community/discussions)
- **方案定制与批量部署**:[联系我们](https://www.camthink.ai/company/contact-us/),请注明点位规模与现有业务系统对接方式

## 了解更多

- [方案说明](solution-description)
- [NeoEyes NE302 产品概述](/docs/neoeyes-ne302-series/ne302-overview)
- [NeoMind 用例:相机 AI 流水线与 OCR](../../neomind/use-cases/camera-ocr)
- PP-OCR 扩展开源仓库:[github.com/camthink-ai/NeoMind-Extensions](https://github.com/camthink-ai/NeoMind-Extensions) · 仪表板组件:[github.com/camthink-ai/NeoMind-Dashboard-Components](https://github.com/camthink-ai/NeoMind-Dashboard-Components)
