---
description: "Capability overview of NeoEyes NE301 PIR: STM32N6 AI compute, STM32U0 sleep, PIR and Fresnel range, 850nm IR optics, and wireless modules."
keywords: [NE301 PIR, components overview, hardware capabilities, PIR sensing, IR night vision, IR-CUT, Fresnel lens, wireless]
tags: [NE301 PIR, hardware components, hardware guide, capabilities]
---

# Components Overview

## Product Overview

NeoEyes NE301 PIR is a low-power edge AI camera built for motion-triggered capture and close-range night illumination. Combining an `STM32N6` edge-compute processor with an `STM32U0` ultra-low-power controller, it delivers `0.6 TOPS` of on-device AI compute, interference-immune passive infrared (PIR) wake-up, standard `850nm` infrared night vision, `IP67` weatherproofing with a standard rain shield, and modular Wi-Fi, 4G LTE Cat-1, and Wi-Fi HaLow connectivity.

## Main Board Overview

The mainboard adopts a dual-MCU low-power architecture integrating AI inference, wireless radios, local storage, night-vision optics drive, and modular sensor expansion interfaces:

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-mainboard-overview-annotated.png" alt="NE301 PIR mainboard functional zones: 1 STM32N6 AI MCU, 2 STM32U0 low-power controller, 3 Wi-Fi 6 / BLE radio, 4 64 MB PSRAM and 128 MB Flash, 5 LED_BOARD headers, 6 CMOS-SENSOR CSI-2 connector, 7 USB Type-C port, 8 MicroSD slot" width="70%" />
</div>

> **① Edge AI & Host MCU (`STM32N6`)**　**② Low-Power Sleep Controller (`STM32U0`)**　**③ `2.4 GHz` Wi-Fi 6 / BLE Radio**　**④ `64 MB` PSRAM & `128 MB` Flash**　**⑤ `LED_BOARD` IR/Light Sockets (`J7` / `J9`)**　**⑥ `CMOS-SENSOR` MIPI CSI-2 Interface**　**⑦ `Type-C` Power & Debug Port**　**⑧ `MicroSD` Card Slot**

* **Edge Compute & Low-Power Control** – `STM32N6` (Arm® Cortex®-M55 up to `800 MHz` with `1 GHz` Neural-ART™ NPU delivering `600 GOPS` / `0.6 TOPS` at `3 TOPS/W`) handles imaging and AI inference, while the dedicated `STM32U0` manages sleep power rails and PIR wake-up interrupts.
* **Memory & Local Storage** – `64 MB` external PSRAM and `128 MB` external Flash support model execution and firmware storage, paired with a `MicroSD` (TF) slot for local image caching.
* **Wireless Connectivity** – Built-in `2.4 GHz` Wi-Fi 6 (IEEE 802.11 b/g/n/ax) and Bluetooth 5.4, plus modular expansion for 4G LTE Cat-1 (Global / North America) or Wi-Fi HaLow with a compact `8 mm` stack height (`~6 mm` lower than standard NE301) and external antennas.
* **Imaging & Night Vision** – Supports a `4 MP` low-power CMOS camera over MIPI CSI-2 paired with a `20 mm` pitch IR-CUT actuator and high-BFL filterless lenses (`137°` / `88°`); a front-mounted `850nm` IR lamp and ambient light board handles night illumination and auto day/night switching (no front indicator LED).
* **PIR Wake-Up Sensing** – Front-mounted PIR sensor and black waterproof Fresnel lens monitor human thermal motion during deep sleep and trigger immediate wake-up via `STM32U0`.
* **Control & Debug** – Side snapshot/wake-up button, reset button, USB Type-C power/debug port, `UART`, `ST-Link` debug interfaces, and a battery kill slide switch.
* **Enclosure & Audio** – Redesigned front cover with standard rain shield achieves `IP67` ingress protection; microphone and speaker are omitted to prioritize low-power sealing and reliability.

## PIR Sensor Module Specifications

NE301 PIR pairs a dedicated low-power PIR board with a custom black waterproof Fresnel lens, supporting Web UI tuning of sensitivity, anti-interference pulse windows, and ignore time.

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-sensor-board-annotated.png" alt="NE301 PIR sensor small board capabilities: 1 digital dual-element RF-immune PIR sensor, 2 independent LDO and anti-interference RC filter, 3 4-pin low-power header, 4 coaxial front-cover mounting holes" width="76%" />
</div>

> **① Digital Dual-Element RF-Immune PIR Sensor**　**② Low-Power LDO & RC Filtering**　**③ `4-Pin` Low-Power Header (to Mainboard `J5`)**　**④ Coaxial Mounting Holes**

<div
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '20px',
    margin: '20px 0'
  }}
>
  <div>
    <h4 style={{ margin: '0 0 12px' }}>PIR Sensing Capabilities</h4>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        <tr>
          <th style={{ width: '40%', background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Sensing Architecture</th>
          <td style={{ padding: '6px 8px' }}>Digital dual-element passive IR (RF-immune)</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Standby Current</th>
          <td style={{ padding: '6px 8px' }}>3 µA typ. (5 µA max, 1.6–3.6 V operating range)</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Signal Resolution</th>
          <td style={{ padding: '6px 8px' }}>Integrated 14-bit ADC and 25-bit configuration register</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Noise Immunity</th>
          <td style={{ padding: '6px 8px' }}>Dedicated LDO &amp; multi-stage RC filtering against RF burst noise</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Software Tuning</th>
          <td style={{ padding: '6px 8px' }}>1–100% sensitivity, 2–8 s / 1–4 pulse anti-jam, 4 presets</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div>
    <h4 style={{ margin: '0 0 12px' }}>Waterproof Fresnel Lens Capabilities</h4>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        <tr>
          <th style={{ width: '40%', background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Optical Type</th>
          <td style={{ padding: '6px 8px' }}>Black waterproof IR optical lens</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Horizontal FOV</th>
          <td style={{ padding: '6px 8px' }}>120° multi-zone fan coverage</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Wall-Mount Reach</th>
          <td style={{ padding: '6px 8px' }}>Approx. 10 m straight ahead at 2 m height</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Ceiling-Mount Reach</th>
          <td style={{ padding: '6px 8px' }}>Approx. 5 m radius at 3 m height</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Ingress Protection</th>
          <td style={{ padding: '6px 8px' }}>Cap-and-base IP67 waterproof assembly</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

![NE301 PIR detection range diagram (2 m wall mount and 3 m ceiling mount)](https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/pir-version/pir-detection-range.webp)

## IR Lamp Board and Optical Specifications

The front IR lamp and ambient light sensor board plugs vertically behind the optical windows, working with the `IR-CUT` dual-filter actuator and high-BFL lenses to deliver automatic daytime color and nighttime `850nm` infrared imaging.

<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', margin: '20px 0' }}>
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-ir-lamp-board-annotated.png" alt="IR lamp and light sensor board capabilities: 1 ambient light sensor, 2 high-power 850nm IR LED, 3 thermally enhanced PCB, 4 vertical standoff headers" style={{ width: '100%', borderRadius: '8px' }} />
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-ircut-module-annotated.png" alt="IR-CUT dual-filter module capabilities: 1 20 mm mounting ears, 2 day/night filter window, 3 electromagnetic actuator, 4 2-pin drive cable" style={{ width: '100%', borderRadius: '8px' }} />
</div>

- **IR Lamp & Light Sensor Board (Left)**: **①** Ambient light sensor (front-left window)　**②** High-power `850nm` IR LED (front-right window)　**③** Thermally enhanced lamp PCB　**④** `8.65 mm` vertical standoff headers (plug into `LED_BOARD`)
- **`IR-CUT` Module (Right)**: **①** `20 mm` pitch mounting ears　**②** Dual-filter optical window　**③** Electromagnetic switch actuator　**④** Drive cable (connects to `J17`)

<div
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '20px',
    margin: '20px 0'
  }}
>
  <div>
    <h4 style={{ margin: '0 0 12px' }}>850nm IR &amp; Light Sensing Capabilities</h4>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        <tr>
          <th style={{ width: '40%', background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>IR Emitter</th>
          <td style={{ padding: '6px 8px' }}>High-power 850nm IR LED with enlarged copper cooling</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Output &amp; Reach</th>
          <td style={{ padding: '6px 8px' }}>PWM 0–100 intensity (default 50); 1–3 m dark / 5 m+ low light</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Light Sensing</th>
          <td style={{ padding: '6px 8px' }}>Real-time illuminance sampling with hysteresis (tunable in Web UI)</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Status Feedback</th>
          <td style={{ padding: '6px 8px' }}>No front indicator LED; IR-CUT click gives audible state cue</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Transient Power</th>
          <td style={{ padding: '6px 8px' }}>High peak current on activation; size intensity for 4× AA batteries</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div>
    <h4 style={{ margin: '0 0 12px' }}>Imaging &amp; IR-CUT Optical Capabilities</h4>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        <tr>
          <th style={{ width: '40%', background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Imaging Resolution</th>
          <td style={{ padding: '6px 8px' }}>4 MP CMOS sensor (2688×1520 max, 1080p@30 fps video)</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Standard FOV</th>
          <td style={{ padding: '6px 8px' }}>137° (Wi-Fi) / 88° (4G LTE Cat-1, Wi-Fi HaLow)</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>IR-CUT &amp; Lens Clearance</th>
          <td style={{ padding: '6px 8px' }}>20 mm mounting pitch; filterless lens with BFL &gt; 4 mm</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>Day/Night Modes</th>
          <td style={{ padding: '6px 8px' }}>Always Day, Adaptive by Brightness, Custom Schedule, Always Night</td>
        </tr>
        <tr>
          <th style={{ background: 'var(--ifm-table-head-background-color, #d9e2ff)', color: 'var(--ifm-table-head-color, var(--ifm-font-color-base))', textAlign: 'left', padding: '6px 8px' }}>ISP Pipeline</th>
          <td style={{ padding: '6px 8px' }}>Day: RGB (filter-matched CCM); Night: Monochrome (AWB/CCM off)</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

## Communication Module Specifications

NE301 PIR uses modular wireless expansion cards with a lowered `8 mm` mated stack height (`~6 mm` height reduction vs. standard NE301) and external antennas across cellular and Sub-GHz SKUs.

The Global 4G LTE Cat-1 SKU (outside North America) operates over UART:

| Parameter | Capability Specification |
| --- | --- |
| LTE-FDD | B1/ 2/ 3/ 4/ 5/ 7/ 8/ 12/ 13/ 17/ 18/ 19/ 20/ 25/ 26/ 28/ 66 |
| LTE-TDD | B34/ 38/ 39/ 40/ 41 |
| GSM | B2/ 3/ 5/ 8 |
| Antenna | External antenna (onboard PCB antenna removed; differs from HaLow) |
| Interface / Stack Height | UART / 8 mm mated height with mainboard |
| Supply &amp; Temp | 4–6 V / -20–60 °C operating (-40–85 °C storage) |
| Certification | CE |

The North America 4G LTE Cat-1 SKU operates over UART:

| Parameter | Capability Specification |
| --- | --- |
| LTE-FDD | B2/B4/B5/B12/B13/B14/B66/B71 |
| Antenna | External antenna (onboard PCB antenna removed; differs from HaLow) |
| Interface / Stack Height | UART / 8 mm mated height with mainboard |
| Supply &amp; Temp | 4–6 V / -20–60 °C operating (-40–85 °C storage) |
| Certification | FCC |

The Wi-Fi HaLow SKU operates over SPI:

| Parameter | Capability Specification |
| --- | --- |
| Standard &amp; Band | IEEE 802.11ah (Sub-1 GHz: 850–950 MHz, 1/2/4/8 MHz channels) |
| Antenna | External antenna (appearance differs from Cat-1; actual shipment prevails) |
| Interface / Stack Height | SPI / 8 mm mated height with mainboard |
| Supply &amp; Temp | 4–6 V / -20–60 °C operating (-40–85 °C storage) |
| Certification | CE / FCC |

## Accessories and Expansion

### Multi-Modal Sensor Expansion Reference

Alongside the standard modular PIR and IR boards, CamThink provides a stackable front extension board reference featuring an independent `2 µA` quiescent-current LDO rail and multi-stage noise isolation, enabling hardware compatibility with PIR sensing, IR thermopile arrays, and `24 GHz` mmWave radar (matching reserved mounting holes in the front enclosure).

- See [Hardware Connection](./1-hardware-connection.md) for connector pinouts; contact technical support if sanitized hardware reference files or custom integration support are required.

### Enclosure, Power, and Mounting Accessories

- **Enclosure & Custom Lighting**: Ships standard with the rain shield and `IP67` front enclosure; a custom white fill-light variant is available on project request.
- **Power Options**: Offered in `4× AA` battery bay (wire-free low/medium-frequency triggers) and `Type-C` power tail (`Type-C 5 V`, solar-ready for high-frequency outdoor deployments). See [Product Information](../0-overview.md) and [Hardware Connection](./1-hardware-connection.md) for selection and wiring details.
