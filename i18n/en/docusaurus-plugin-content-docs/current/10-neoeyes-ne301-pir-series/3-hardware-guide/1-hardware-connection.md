---
description: "NeoEyes NE301 PIR V1.3 mainboard interfaces, peripheral power control, J5 PIR, IR lamp and light sensor, J17 IR-CUT, and expansion pinouts."
keywords: [NE301 PIR, hardware connection, V1.3 mainboard, J5, J17, PIR header, IR lamp board, pinout, IR-CUT]
tags: [Hardware Guide, NE301 PIR, Pinout, Hardware Connection, Sensors]
---

# Hardware Connection

> **Hardware revision applicability:** Production NE301 PIR units use the `NE300-MB01` V1.3 mainboard. For shared mainboard pin tables covering PSRAM, Flash, Wi-Fi SPI4, TF card, `RS485`, `J11` / `J12` / `J15`, `BOOT`, and `ST-Link`, see [NE300-MB01 Hardware Connection](../../5-neoeyes-ne301-series/2-NE300-MB01-development-board/1-hardware-guide/1-hardware-connection.md). Verify the delivered interface configuration before wiring.

## Top-Side Interfaces

- USB Type-C connector for power and USB debug
- MicroSD card slot
- Reset button
- Snapshot / wake-up button
- UART debug header `J26` (STM32N6)
- `ST-Link` debug headers (`N6` / `U0`)
- `BOOT` mode selector switch
- `LED_BOARD` dual `1×2-pin` sockets (`J7` / `J9`, for front IR lamp and light sensor board)
- `CMOS-SENSOR` camera connector `J23` (for `4 MP` camera module)
- Wireless module stacking headers `J11` / `J15`
- Battery kill slide switch

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-board-front-annotated.png" alt="NE301 PIR top-side board and front sub-assembly callouts: 1 NE300-MB01 V1.3 mainboard, 2 front IR lamp and light sensor board, 3 CMOS-SENSOR connector, 4 standalone PIR sensor small board, 5 IR-CUT dual-filter module" width="82%" />
</div>

| No. | Module / Silkscreen | Routing and Function |
|:---:|:---|:---|
| **①** | Mainboard (`NE300-MB01` V1.3) | Houses the STM32N6 host MCU, STM32U0 low-power domain, and wireless sockets |
| **②** | Front IR Lamp &amp; Light Sensor Board | Plugs directly into front `LED_BOARD` sockets (`J7` / `J9`) via dual `1×2-pin` vertical standoff headers (left: light sensor; right: 850nm IR LED) |
| **③** | `CMOS-SENSOR` Connector (`J23`) | Connects the `4 MP` camera module (matching `20 mm` IR-CUT pitch) |
| **④** | Standalone PIR Sensor Small Board | Integrates digital dual-element PIR sensing and low-power LDO/RC filtering; links via 4-pin harness to rear header `J5` |
| **⑤** | `IR-CUT` Dual-Filter Module | Optical filter actuator wired via 2-pin red/black cable to rear header `J17` |

## Bottom-Side Interfaces

- `J5` (`PIR`) dedicated 4-pin wafer connector (for standalone PIR sensor small board)
- `J17` (`IR-CUT`) 2-pin driver connector (for `IR-CUT` dual-filter module)
- `J12` 16-pin expansion header (`RS485`, `SPI2`, `I2C2`, `LPUART1`, `3.3 V` out / `5 V` in)
- `POWER` (`J4`) battery input connector (for 4× AA battery bay)

<div align="center">
  <img src="https://resources.camthink.ai/wiki/img/neoeyes-ne301-pir-series/hardware/ne301-pir-board-rear-annotated.png" alt="NE301 PIR bottom-side headers and harness callouts: 1 J5 PIR header, 2 J17 IR-CUT header, 3 J12 expansion header, 4 POWER battery header, 5 IR-CUT rear view, 6 PIR small board rear view" width="82%" />
</div>

| No. | Connector / Component | Function |
|:---:|:---|:---|
| **①** | `J5` (`PIR`) 4-pin wafer header | Dedicated PIR header carrying power plus `U0-PA3` / `U0-PA1` signals |
| **②** | `J17` (`IR-CUT`) 2-pin header | V1.3 IR-CUT drive output (`PE9` logic control) |
| **③** | `J12` 16-pin expansion header | Standard low-speed peripheral expansion bus |
| **④** | `POWER` (`J4`) battery connector | Connects 4× AA battery input rail |
| **⑤** | `IR-CUT` module (rear) | Mounts between the lens barrel and camera sensor |
| **⑥** | Standalone PIR small board (rear) | Aligns with the front-enclosure lens ring and symmetrical mounting bosses |

## Interface Details

### Peripheral Power Control

Pull `CAM_PWR` high before accessing the camera sensor or front IR lamp and light sensor board; pull the corresponding control pins high for TF card, battery sensing, or USB data. The PIR standby sensing domain stays powered independently of the switched camera rail.

| Pin | Signal | MCU Pin | Type | Default State | Notes |
| --- | --- | --- | --- | --- | --- |
| T2 | `CAM_PWR` | `PF9` (N6) | I/O | Pulldown `100 kΩ` | Enables camera sensor and IR LED power (`3V3_DOVDD` / `VCC_LED`) |
| W12 | `TF_PWR_ON` | `PA1` (N6) | I/O | Pulldown `100 kΩ` | Enables MicroSD card slot power |
| T8 | `BAT_DET_ON` | `PA11` (N6) | I/O | Pulldown `100 kΩ` | Enables battery voltage divider (V1.1–V1.3) |
| W11 | `PWR_USB_3.3V` | `PG13` (N6) | I/O | — | Enables USB data interface |
| 11 | `U0_PWR_3V3` | `PA5` (U0) | I/O | Pulldown `100 kΩ` | Controls `3V3` system rail |

### PIR Sensor Interface

On the mainboard side, the 4-pin wafer header routes directly to the STM32U0 low-power domain. Pin assignments across hardware revisions are compared below:

| Hardware Revision | Connector | Pin 1 | Pin 2 | Pin 3 (`Serial_In` / `DIN`) | Pin 4 (`INT/Dout` / `DOUT`) | Compatibility &amp; Multiplexing Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `NE301 PIR` (V1.3 Mainboard) | `J5` | `VCC_IN` / `3V3_U0` | `GND` | `U0-PA3` | `U0-PA1` | Dedicated 4-pin PIR header, physically separated from `J10`; supply rail and signal routing depend on PCBA resistor stuffing—verify against the delivered board before wiring |
| `NE300-MB01 V1.2` | `J10` | `3V3` / `VCC_IN` | `GND` | `U0-PA3` | `U0-PA1` | Multiplexed with ISP/USB on the same 4-pin header (defaults to ISP/USB at factory; applies only after PIR resistor rework—do not wire directly per V1.3 `J5`) |
| `NE101 Mainboard` | `J21` | `3V3` | `GND` | `IO41` | `IO2` | Conflicts with `IO41` interrupt on NE101 Wi-Fi HaLow: initialize PIR at power-up before sharing HaLow IRQ, or release `IO41` after configuration |

> When stacking the optional Integrated Multi-Sensor Extension Board via `J1` / `J2` (below), PIR signals map to `U0-PA2` (`DOUT`) and `U0-PB0` (`S_IN`) instead.

### IR Lamp and Light Sensor Interface

The front IR lamp and light sensor board plugs straight into the front `LED_BOARD` sockets (`J7` / `J9`) via dual `1×2-pin` vertical standoff headers. Pull `CAM_PWR` (`PF9`) high before driving the IR emitter; ambient light sampling runs on the `3V3` system rail (`U0_PWR_3V3`).

| Signal | Hardware Pin / Net | Circuit &amp; Design Notes |
| --- | --- | --- |
| `PWM_LED` | `PF7` (`TIM3_CH3`, pulldown `100 kΩ`) | Drives the `850nm` IR LED via PWM; activation draws high transient current, so size intensity appropriately when running on `4× AA` batteries |
| `LIGHT_RESISTOR` | `PF3` (`ADC` illuminance sampling) | Samples ambient illuminance via the front-left light sensor for firmware hysteresis and day/night switching |

The front enclosure omits any visible status indicator LED; the faint mechanical click emitted during boot or `IR-CUT` switching serves as the normal hardware state cue.

### IR-CUT Driver Interface

`J17` is the dedicated 2-pin IR-CUT drive header introduced on V1.3 mainboards. Pair with compliant camera board and lens optics as follows:

| Header / Signal | Revision &amp; Pitch | Optical &amp; ISP Constraints |
| --- | --- | --- |
| `J17` (`IR_CUTP` / `IR_CUTN`) | `V1.3` only, driven by `PE9` logic levels; `20 mm` IR-CUT hole pitch | Requires a camera module board matching `20 mm` pitch and filterless lenses with `BFL > 4 mm` (clears IR-CUT shutter and front housing); re-tune daytime RGB `CCM` for the red-band cutoff filter and disable `AWB` / `CCM` in Monochrome night mode |

### Integrated Multi-Sensor Extension Board Interfaces

The stackable Integrated Multi-Sensor Extension Board reference design mates via dual-row headers `J1` and `J2`, supporting PIR, `850nm` IR LED drive, ambient light sensing, and optional IR thermopile / mmWave radar interfaces on a single board.

> **Reference design note:** This expansion architecture differs in header orientation and population options from the modular production kit. Contact technical support if sanitized hardware reference files or custom integration support are required, and verify against the delivered configuration.

**Power Tree**: Draws always-on `VCC_IN` from `J1` Pins 2 and 4 (rather than the switched `3V3` rail on `J1` Pins 1 and 3 controlled by `U0-PA5` (`U0_PWR_3V3`)), feeding an ultra-low-quiescent-current LDO (`IQ = 2 µA`, `200 mA` max) that outputs an always-on `3V3_S` rail split across three filtered sensor domains:
- `3V3_PIR`: isolated low-noise supply for PIR motion sensing
- `3V3_IR`: isolated supply for optional IR thermopile arrays
- `3V3_R`: isolated supply for optional `24 GHz` mmWave radar modules

**Active Board-to-Board &amp; Peripheral Connector Pinouts** (when mating extension header `J1` onto mainboard `J11`, odd and even pin numbers mirror—e.g., `J1` Pins 2, 4 mate to mainboard `J11` Pins 1, 3; when mating `J2` onto mainboard `J15`, pin numbering is end-to-end reversed—e.g., `J2` Pin 11 mates to mainboard `J15` Pin 1; unlisted `J1` / `J2` pins are unused in these modes):

| Header | Pin(s) | Net Name | Signal Function |
| --- | --- | --- | --- |
| `J1` (`2×8P`, shared) | 1, 3 | `3V3` | Switched `3.3 V` rail (`NE101` always on; `NE301` controlled by `U0-PA5` (`U0_PWR_3V3`), not connected to always-on LDO) |
| `J1` (`2×8P`, shared) | 2, 4 | `VCC_IN` | Always-on power input (mates to mainboard `J11` Pins 1, 3) |
| `J1` (`2×8P`, shared) | 5, 14 | `GND` | Ground reference |
| `J1` (`2×8P`, shared) | 6 | `IO48_U0-PB0` | `PG8/U0-PB0` on `NE301` (PIR `S_IN`); `IO48` on `NE101` |
| `J1` (`2×8P`, shared) | 10 | `RX_N6` | `PG11/GP` on `NE301` (radar `TX`); `IO45` on `NE101` |
| `J1` (`2×8P`, shared) | 11 | `RX_SCL` | `PA4/GP` on `NE301`; `IO41` on `NE101` (radar multiplexing) |
| `J1` (`2×8P`, shared) | 12 | `TX_SDA` | `PA15/GP` on `NE301` (radar `RX`); `IO46` on `NE101` |
| `J1` (`2×8P`, shared) | 13 | `IO19_PB2` / `WIFI_WAKE` | `PB2/PD9/GP` on `NE301` (`PD9` on V1.3, `PB2` moved to `J2` Pin 2); `IO19` on `NE101` (PIR `DOUT` / radar `Out`) |
| `J2` (`2×6P`, `NE301` only) | 2 | `PB2/GP` | Multiplexed pin relocated from `J1` Pin 13 on V1.3 (paired with `J1` Pin 13 note) |
| `J2` (`2×6P`, `NE301` only) | 7 | `N6_SCL` (`PE5/GP`) | N6 `I2C` clock for optional thermopile array (mates to mainboard `J15` Pin 5) |
| `J2` (`2×6P`, `NE301` only) | 8 | `N6_SDA` (`PE6/GP`) | N6 `I2C` data for optional thermopile array (mates to mainboard `J15` Pin 6) |
| `J2` (`2×6P`, `NE301` only) | 9, 10 | `GND` | Signal ground (mates to mainboard `J15` Pins 3, 4) |
| `J2` (`2×6P`, `NE301` only) | 11 | `U0-PA2` (`CAT1_MAIN_IR`) | PIR `DOUT` or radar `Out` wake-up trigger (mates to mainboard `J15` Pin 1) |
| Ext. `J4` (`1×2P`, mates to `J9`) | 1 / 2 | `LED-` / `LED+` | `850nm` IR LED drive interface (`Pin 1 = LED-`, `Pin 2 = LED+`; pin order flips when mated to mainboard `J9`) |
| Ext. `J5` (`1×2P`, mates to `J7`) | 1 / 2 | `PR_N` / `PR_P` | Ambient light sensor sampling interface (`Pin 1 = PR_N`, `Pin 2 = PR_P`; pin order flips when mated to mainboard `J7`) |
| Ext. `J3` (`5-pin`, radar) | 1–5 | `Radar_Out` / `TX` / `RX` / `GND` / `3V3_R` | `24 GHz` mmWave radar interface (Pin 4 = `GND`, Pin 5 = `3V3_R`; `3.3–5 V`, `~100 µA` standby, `80 mA` peak pulse, Active High) |

**Multi-Mode Expansion Notes**: The expansion platform supports **PIR sensing**, **IR thermopile array**, or **24 GHz mmWave radar** configurations; active trigger routing and interface multiplexing are determined at factory assembly, so verify against the delivered configuration before integration.

### Other Mainboard Interfaces

- Complete CSI-2, TF card, `RS485`, `SPI4`, `ST-Link`, `BOOT`, and `J11` / `J12` / `J15` mainboard definitions: [NE300-MB01 Hardware Connection](../../5-neoeyes-ne301-series/2-NE300-MB01-development-board/1-hardware-guide/1-hardware-connection.md)
- NE301 PIR component capabilities and module specs: [Components Overview](./0-components-overview.md)
