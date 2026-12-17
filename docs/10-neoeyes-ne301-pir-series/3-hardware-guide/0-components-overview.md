---
description: 本文档重点介绍 NeoEyes NE301 PIR 的核心硬件能力参数，涵盖计算与低功耗架构、PIR 人体感应与菲涅尔透镜、850nm 红外补光与 IR-CUT 光学能力、无线通信及扩展支持。
keywords: [NE301 PIR, 组件概述, 硬件能力, PIR感应, 红外夜视, IR-CUT, 菲涅尔透镜, 无线通信]
tags: [硬件组件, NE301 PIR, 硬件指南, 能力参数]
---

# Components Overview

## 产品概述

NeoEyes NE301 PIR 是面向事件触发抓拍与夜间近场补光的低功耗边缘 AI 智能相机。设备基于 `STM32N6` 边缘计算核心与 `STM32U0` 低功耗管理域构建，具备 `0.6 TOPS` 端侧 AI 算力、内置抗干扰被动红外（PIR）人体感应唤醒、标准 `850nm` 红外夜视及 `IP67` 全天候防护能力，并支持 Wi-Fi、4G LTE Cat-1 与 Wi-Fi HaLow 模块化扩展。

## 主板概述

主板采用双核异构低功耗架构，整合计算推理、无线通信、存储扩展、红外夜视控制与多模态传感扩展接口，具体能力特性如下：

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-mainboard-overview-annotated.png" alt="NE301 PIR 主板功能分区标注：1 STM32N6 AI 主控、2 STM32U0 低功耗管理、3 Wi-Fi 6 / BLE 无线模块、4 64 MB PSRAM 与 128 MB Flash、5 红外灯与光敏板接口 LED_BOARD、6 摄像头 CSI-2 接口、7 Type-C 供电与调试口、8 MicroSD 卡槽" width="70%" />
</div>

> **① 主控与 AI 算力（`STM32N6`）**　**② 低功耗电源与唤醒控制（`STM32U0`）**　**③ `2.4 GHz` Wi-Fi 6 / BLE 无线芯片**　**④ `64 MB` PSRAM 与 `128 MB` Flash**　**⑤ `LED_BOARD` 红外灯与光敏板插座（`J7` / `J9`）**　**⑥ `CMOS-SENSOR` MIPI CSI-2 摄像头接口**　**⑦ `Type-C` 供电与调试口**　**⑧ `MicroSD` 卡槽**

* **端侧计算与低功耗控制**：主控 `STM32N6`（Cortex-M55 @ 800 MHz，集成 Neural-ART™ NPU @ 1 GHz，`600 GOPS` / `0.6 TOPS`，能效 `3 TOPS/W`）负责图像采集与 AI 推理；独立 `STM32U0` 低功耗管理芯片负责休眠电源调度与 PIR 唤醒监听。
* **内存与本地存储**：板载 `64 MB` PSRAM 与 `128 MB` Flash 满足边缘视觉模型运行与系统固件存储，配备 `MicroSD`（TF）卡槽用于本地缓存抓拍图像。
* **无线连接能力**：板载 `2.4 GHz` Wi-Fi 6（IEEE 802.11 b/g/n/ax）与 Bluetooth 5.4；可通过模块化排针选配 4G LTE Cat-1（全球 / 北美）或 Wi-Fi HaLow，合高调整为 `8 mm`（较标准版降低约 `6 mm`）并统一采用外置天线。
* **成像与红外夜视**：标配 `4 MP` 低功耗 CMOS 图像传感器（MIPI CSI-2 通道），搭配 `20 mm` 孔距 IR-CUT 双滤光片与高后焦镜头（`137°` / `88°`）；前置独立红外灯与光敏板提供 `850nm` 近场补光与环境光自适应切换（前面板不设可见状态指示灯）。
* **PIR 人体感应唤醒**：独立 PIR 传感小板与黑色防水菲涅尔透镜固定于前盖，休眠期低功耗监听人员移动并经 `STM32U0` 实时唤醒抓拍。
* **交互与调试接口**：配备一键手动抓拍/唤醒按键、复位按键、Type-C 供电/调试口、`UART` 与 `ST-Link` 调试口，以及电池一键断电滑动开关。
* **防护与音频取舍**：前盖重开模并标配雨罩，整机达 `IP67` 防护等级；为聚焦低功耗户外抓拍与密封性能，PIR 系列取消麦克风与扬声器。

## PIR 传感模块参数

NE301 PIR 通过独立 PIR 传感小板与定制黑色防水菲涅尔透镜实现超低功耗人体移动检测，支持在 Web 控制台调节灵敏度、抗干扰脉冲窗口及忽略时间。

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-sensor-board-annotated.png" alt="NE301 PIR 传感小板能力标注：1 数字双元抗干扰 PIR 传感器、2 独立稳压与抗干扰滤波电路、3 4-pin 低功耗接口、4 前盖同轴固定孔" width="76%" />
</div>

> **① 数字双元抗干扰 PIR 传感器**　**② 低功耗稳压与抗干扰滤波电路**　**③ `4-pin` 低功耗连接接口（接主板 `J5`）**　**④ 前盖同轴定位安装孔**

<div
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '20px',
    margin: '20px 0'
  }}
>
  <div>
    <h4 style={{ margin: '0 0 12px' }}>PIR 传感能力</h4>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        <tr>
          <th style={{ width: '40%', background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>感应类型</th>
          <td style={{ padding: '6px 8px' }}>数字双元被动红外（抗射频干扰）</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>待机功耗</th>
          <td style={{ padding: '6px 8px' }}>典型 3 µA（最大 5 µA，工作电压 1.6–3.6 V）</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>信号精度</th>
          <td style={{ padding: '6px 8px' }}>内置 14-bit ADC 与 25-bit 可配置寄存器</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>抗干扰滤波</th>
          <td style={{ padding: '6px 8px' }}>独立稳压及多级 RC 滤波，抑制无线发射纹波干扰</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>软件调优能力</th>
          <td style={{ padding: '6px 8px' }}>灵敏度 1–100%，脉冲窗口 2–8 秒 / 1–4 次，4 组场景预设</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div>
    <h4 style={{ margin: '0 0 12px' }}>防水菲涅尔透镜能力</h4>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        <tr>
          <th style={{ width: '40%', background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>光学特性</th>
          <td style={{ padding: '6px 8px' }}>黑色防水红外光学透镜</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>水平视场角</th>
          <td style={{ padding: '6px 8px' }}>120° 扇区覆盖</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>壁挂探测范围</th>
          <td style={{ padding: '6px 8px' }}>离地 2 m 安装，正前方标称约 10 m</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>吸顶探测范围</th>
          <td style={{ padding: '6px 8px' }}>离地 3 m 安装，覆盖半径约 5 m</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>防护等级</th>
          <td style={{ padding: '6px 8px' }}>帽/座结构防水固定，整机达 IP67</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

![NE301 PIR 探测范围示意图（壁挂 2 m 与吸顶 3 m）](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-version/pir-detection-range.webp)

## 红外灯板与光学模组参数

前置红外灯与光敏板通过增高立式插针紧贴前盖窗口，协调 `IR-CUT` 双滤光片与高后焦拍摄镜头实现全天候白天彩色与夜间 `850nm` 红外成像自动切换。

<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', margin: '20px 0' }}>
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-ir-lamp-board-annotated.png" alt="红外灯与光敏板能力标注：1 环境光敏传感器、2 大功率 850nm 红外灯珠、3 散热优化灯板、4 立式板间增高插针" style={{ width: '100%', borderRadius: '8px' }} />
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-ircut-module-annotated.png" alt="IR-CUT 双滤光片模组能力标注：1 20 mm 孔距安装耳、2 昼夜双滤光光学窗口、3 电磁切换机构、4 驱动控制线缆" style={{ width: '100%', borderRadius: '8px' }} />
</div>

- **红外灯与光敏板（左图）**：**①** 环境光敏传感器（前左窗口）　**②** 大功率 `850nm` 红外补光灯珠（前右窗口）　**③** 散热强化灯板　**④** `8.65 mm` 立式板间增高插针（直插 `LED_BOARD`）
- **`IR-CUT` 模组（右图）**：**①** `20 mm` 孔距安装耳　**②** 双滤光片光学窗口　**③** 电磁切换驱动机构　**④** 驱动线缆（接主板 `J17`）

<div
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '20px',
    margin: '20px 0'
  }}
>
  <div>
    <h4 style={{ margin: '0 0 12px' }}>850nm 红外补光与光敏能力</h4>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        <tr>
          <th style={{ width: '40%', background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>补光光源</th>
          <td style={{ padding: '6px 8px' }}>大功率 850nm 红外补光 LED（大面积铺铜散热）</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>亮度调节与覆盖</th>
          <td style={{ padding: '6px 8px' }}>PWM 0–100 档可调（默认 50）；全黑近场 1–3 m / 弱光 5 m+</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>光敏自适应</th>
          <td style={{ padding: '6px 8px' }}>实时环境照度采样 + 迟滞防抖，支持控制台阈值微调</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>状态反馈设计</th>
          <td style={{ padding: '6px 8px' }}>前面板无状态指示灯，以 IR-CUT 切换清脆机械声作听觉提示</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>瞬态供电特性</th>
          <td style={{ padding: '6px 8px' }}>红外开启存在瞬态大电流，电池供电建议按需选用最低够用档位</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div>
    <h4 style={{ margin: '0 0 12px' }}>成像与 IR-CUT 光学能力</h4>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        <tr>
          <th style={{ width: '40%', background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>图像分辨率</th>
          <td style={{ padding: '6px 8px' }}>4 MP CMOS 传感器（最高 2688×1520，1080p@30 fps 编码）</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>镜头视场角</th>
          <td style={{ padding: '6px 8px' }}>137°（Wi-Fi 版）/ 88°（4G LTE Cat-1、Wi-Fi HaLow 版）</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>IR-CUT 安装与后焦</th>
          <td style={{ padding: '6px 8px' }}>20 mm 安装孔距；镜头须无内置滤光片且后焦 BFL &gt; 4 mm</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>昼夜切换逻辑</th>
          <td style={{ padding: '6px 8px' }}>支持常白天、光敏自适应、自定义时间段与常黑夜四种模式</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>ISP 色彩管道</th>
          <td style={{ padding: '6px 8px' }}>白天 RGB（按红片与镜头标定 CCM）；夜间黑白（关闭 AWB/CCM）</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

## 通信模组参数

NE301 PIR 沿用模块化通讯底板扩展架构，排针合高调整为 `8 mm`（较标准版降低约 `6 mm`），并在蜂窝与 Sub-GHz 版本统一配备外置天线以保障室外传输稳定性。

全球版本（除北美）采用 4G LTE Cat-1 模组，通过 UART 与主板通信：

| 项次 | 能力规格 |
| --- | --- |
| LTE-FDD | B1/ 2/ 3/ 4/ 5/ 7/ 8/ 12/ 13/ 17/ 18/ 19/ 20/ 25/ 26/ 28/ 66 |
| LTE-TDD | B34/ 38/ 39/ 40/ 41 |
| GSM | B2/ 3/ 5/ 8 |
| 天线形态 | 外置天线（取消内置 PCB 天线；与 HaLow 天线外观不同） |
| 接口与堆叠高度 | UART / 排针与主板合高 8 mm |
| 供电与工作温度 | 4–6 V / -20–60 °C（存储 -40–85 °C） |
| 认证 | CE |

北美版本采用 4G LTE Cat-1 模组，通过 UART 与主板通信：

| 项次 | 能力规格 |
| --- | --- |
| LTE-FDD | B2/B4/B5/B12/B13/B14/B66/B71 |
| 天线形态 | 外置天线（取消内置 PCB 天线；与 HaLow 天线外观不同） |
| 接口与堆叠高度 | UART / 排针与主板合高 8 mm |
| 供电与工作温度 | 4–6 V / -20–60 °C（存储 -40–85 °C） |
| 认证 | FCC |

Wi-Fi HaLow 版本采用 Sub-GHz 模组，通过 SPI 与主板通信：

| 项次 | 能力规格 |
| --- | --- |
| 协议与频段 | IEEE 802.11ah（Sub-1 GHz：850–950 MHz，1/2/4/8 MHz 信道带宽） |
| 天线形态 | 外置天线（与 Cat-1 天线外观不同，以实际出货为准） |
| 接口与堆叠高度 | SPI / 排针与主板合高 8 mm |
| 供电与工作温度 | 4–6 V / -20–60 °C（存储 -40–85 °C） |
| 认证 | CE / FCC |

## 配件和扩展

### 多模态传感器扩展参考设计

除量产标配的独立 PIR 与红外灯板外，CamThink 提供基于双排板间排针堆叠的集成多传感器扩展前板参考设计。该板卡具备独立超低静态功耗供电（`2 µA` LDO 与多路滤波隔离），在同一 PCB 上兼容 PIR 人体感应、红外热电堆阵列与 `24 GHz` 毫米波雷达接口（前盖结构已预留对应安装孔位）。

- 接口定义见 [硬件连接](./1-hardware-connection.md)；如需脱敏后的硬件参考资料或项目定制支持，请联系技术支持。

### 外壳、供电与支架配件

- **外壳与定制补光**：全系标配雨罩与 `IP67` 防水前盖；如特定项目需要白光补光版本，可按需提供定制。
- **供电形态**：提供 4 节 AA 电池仓（中低频触发免布线）与 `Type-C` 尾线（`Type-C 5 V`，室外高频触发推荐搭配太阳能板）两种形态；完整选型与连接定义见 [产品概述](../0-overview.md) 与 [硬件连接](./1-hardware-connection.md)。
