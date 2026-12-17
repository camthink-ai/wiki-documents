---
id: ek410-display-panel
title: Display Panel Characteristics
sidebar_position: 1
description: EK410 的 Spectra 6 面板特性、六色色码、原生帧格式、刷新行为与图片适配建议。
keywords: [EK410, Spectra 6, 六色电子纸, 帧格式, 刷新]
tags: [EK410, 硬件指南, 显示]
---

# Display Panel Characteristics

本页说明 EK410 所用 7.09″ E Ink Spectra 6 面板的显示特性，以及固件层面的帧格式约定，供内容制作与二次开发参考。

## 面板特性

| 项目 | 规格 |
| :--- | :--- |
| 技术 | E Ink Spectra 6 六色电子纸 |
| 尺寸 | 7.09″ |
| 原生分辨率 | 1200 × 1600（竖向），双驱动 IC 左右分布 |
| 逻辑分辨率 | 1600 × 1200（横向，固件统一以此坐标处理） |
| 可显色 | 黑 / 白 / 黄 / 红 / 蓝 / 绿 |
| 驱动接口 | 标准 SPI，双片选（CS0 / CS1 各驱动半幅） |

## 六色色码

帧缓冲中每像素 4bpp，每字节 2 像素（高半字节在前）。色码约定：

| 颜色 | 色码（低 4 位） |
| :--- | :--- |
| 黑 | `0` |
| 白 | `1` |
| 黄 | `2` |
| 红 | `3` |
| 蓝 | `5` |
| 绿 | `6` |

例如全屏白色对应的填充值为 `0x11`；一个字节的合法组合为上表中任意两个色码的拼接。

## 原生帧格式

`uploadFrame` / `lastFrame` 使用同一布局：

- 总长 **960000 字节**（1600 × 1200 × 0.5 字节）。
- 面板物理为竖向 1200×1600、双 IC（CS0 / CS1）各写半幅；固件在写入前做 **90° 旋转与半幅拆分**。
- 上层应用按逻辑画布 **1600 宽 × 1200 高、逐行、4bpp** 组织即可；手工组帧请用仓库 `tools/frame_convert.py`（真实 CS0/CS1 布局），不要假设「纯横向缓冲直接写屏」。

## 刷新行为

- **全刷**：每次内容更新都是一次全板刷新，约 20–40 秒；刷新由显示任务异步执行，期间新请求返回 `render busy` / `panel busy`，MQTT 也会暂停。
- **画面保持**：刷新完成后断电画面依然保持，静态显示不耗电。
- **事件驱动**：没有连续刷新或局部"播放"概念；更新频率由内容来源（网页操作、URL 刷屏、定时唤醒、MQTT 指令）决定。
- 快照机制：成功的用户刷屏会把原生帧写入 `lastfrm` 分区，供 Web 控制台预览与 API 读取。

## 图片适配建议

- 固件 / MQTT / URL 路径按 **1600 × 1200** 横向逻辑画布；SoftAP 网页还可切到 **1200 × 1600** 竖屏（浏览器侧，推屏走 `uploadFrame`）。
- 照片 / 渐变交给 Web 控制台（支持 OKLab 感知色板、Floyd–Steinberg / Atkinson 抖动与 Natural / Vivid / Crisp 色调预设），避免手工做色块化。
- 文字与细线条建议使用编辑器模式（设备内嵌比例 **Inter Medium** 西欧字库 + GB2312 中文，小字用原生点阵、大字用 SDF 插值），比位图缩放更锐利。
- 设备侧拉图支持 **≤ 700 KB** 的 **baseline 彩色** JPEG / PNG 与 960000 B 原生帧；渐进式拒绝为 `progressive JPEG not supported`，灰度拒绝为 `grayscale JPEG not supported`；JPEG EXIF Orientation 会转正。WebP 需在平台侧预先转换。体积与跳转限制见[内容显示](../2-user-guide/1-display-content.md)。

## 相关资料

- [内容显示](../2-user-guide/1-display-content.md)：三类内容工作流与量化说明。
- [规格与接口](./0-specifications.md)：整表规格与分区表。
- [HTTP API 参考](../4-software-guide/1-http-api.md)：`uploadFrame` 与快照接口。
