---
description: The NeoLinker provisioning session in detail — connect and pairing, capability readout, the seven config-section forms (Wi-Fi / cellular / HaLow / Ethernet / comm / MQTT / webhook), delivery preview, delivery semantics and per-model differences, error codes, and link-lost recovery (BLE channel).
keywords: [NeoLinker, provisioning session, CT-Prov, config sections, MQTT, webhook, Wi-Fi config, error codes]
tags: [NeoLinker, Device Provisioning]
---

# Provision a Device

Selecting a device found over the **BLE channel** in the list starts a **phase-driven provisioning session** (the device-hotspot channel does not go through it — see [Discover Devices](./2-discover-devices.md)):

```mermaid
flowchart LR
    A["Connect"] --> B["Read capabilities"] --> C["Fill in config"] --> D["Deliver"] --> E["Result receipt"]
```

One screen per phase. If the link drops unexpectedly, the app detects it and keeps what you entered; click **Reconnect** to **resume in place**, and late duplicate results are dropped idempotently.

## 1. Connect and pair

- The provisioning session currently runs over the **BLE channel** only, with an encrypted link: confirm the Windows pairing prompt when it appears — the bond it creates is the basis of link-layer encryption;
- The connect page works through four steps: system pairing, opening the GATT link, reading device info, reading capabilities.

Once connected, the app first reads **device info** (model, serial number, …), then the **capability report**.

## 2. Capability readout

The device reports which config modules it supports, with the fields and constraints of each. The config forms are generated entirely from this report — **modules the device does not support never appear, and supported modules come prefilled with current values**, so you only change what you want to change.

## 3. Config-section forms

CT-Prov/1 defines seven config sections. Which ones appear depends on the device model and its comm modules:

| Section | Purpose | Typical models |
| ------ | ------ | ------ |
| `wifi` | Wi-Fi access: SSID, password (can trigger a device-side scan to pick a network) | NE101 / NE301 / EK410 |
| `cellular` | Cellular (CAT1) dial-up: APN, etc. | NE101 / NE301 |
| `halow` | Wi-Fi HaLow low-power long-range access | NE301 |
| `ethernet` | Ethernet / PoE access: plug and play (DHCP), static IP configurable | NE301 |
| `comm` | Network selector: which uplink to prefer | NE301 only (NE101 auto-probes in firmware; the section never appears) |
| `mqtt` | MQTT service: broker address, port, topics, etc. | NE101 / NE301 / EK410 |
| `webhook` | Webhook push: URL, events, etc. | NE101 / NE301 |

Common form behavior:

- Modules are listed in groups (Connectivity, Servers and data upload); open a module to get its form — modules you never open keep the device's current settings;
- **Password fields** have a show/hide toggle — avoid typos on the production line;
- The **Delivery preview** in the right-hand column shows the exact JSON that will be delivered, with secrets masked and a toggle to show values;
- Switching modules within a session **keeps what you entered**; leaving the session discards anything not yet delivered — the app asks for confirmation first.

<img src="https://resources.camthink.ai/wiki/img/neolinker/user-guide/provision-device/config-modules-en.webp" alt="Config page — module list + delivery preview" />

## 4. Deliver

Click **Deliver config** and the app sends all filled sections in **one atomic request** — if any section fails validation the whole request is rejected and nothing is written. Delivery semantics worth knowing:

- **Whole-section overwrite** — each section is overwritten from this session's form; it is idempotent: delivering the same content twice has the same result;
- **Success means persisted** — a success response means the configuration is in non-volatile storage and survives reboot;
- **No connectivity verification** — the tool does not confirm the device can actually reach the Wi-Fi / broker; runtime outcomes are surfaced by device logs, the device's local page, or the platform side.

### EK410 differences

The EK410's save behaviour differs in the following ways; two of them depend on the firmware version:

- **Only the Wi-Fi and MQTT sections are supported**, and both may go in one request. Since firmware 1.3.12, when Wi-Fi and MQTT are delivered together and MQTT is not saved, the device also restores the previous Wi-Fi configuration instead of leaving half of it applied; 1.3.11 and earlier have no such protection and write the Wi-Fi first.
- **The provisioning window closes only after MQTT is saved** (since firmware 1.3.12): after a Wi-Fi-only delivery over BLE the window stays open so MQTT can follow; about 1.2 s after MQTT is saved it closes by itself — that is normal. 1.3.11 and earlier close the window as soon as Wi-Fi is saved.
- **A short press on MAIN leaves provisioning** (since firmware 1.3.11), for both BLE provisioning and the hotspot; earlier firmware has no such button action.
- On firmware 1.3.10, MQTT does not start again after leaving BLE provisioning until the device is rebooted; fixed in 1.3.11.

Configuring an EK410 over its hotspot does not go through NeoLinker's forms — see [Discover Devices](./2-discover-devices.md).

### Common error codes

| Code | Meaning | What to do |
| ------ | ------ | ------ |
| `INVALID_ARGUMENT` | Invalid argument type / range / combination | Fix per the form's validation hints and retry |
| `SECTION_NOT_SUPPORTED` | Section unsupported or not configurable | The model has no such module — drop the section and deliver again |
| `FIELD_NOT_SUPPORTED` | Request contains a field outside the capability report | Refresh capabilities and use the new form |
| `BUSY` | Device serving another connection or scan (an EK410 whose MQTT service does not stop in time answers `RESOURCE_BUSY` — retry later as well) | Wait and retry; make sure no other host is configuring it |
| `STORAGE_FAILED` | Persisting the configuration failed | Retry; if it persists check device storage health |
| `INVALID_MESSAGE` / `UNSUPPORTED_VERSION` / `UNSUPPORTED_OPERATION` / `INTERNAL_ERROR` | Message / version / operation mismatch, or internal error | Upgrade device firmware and the app, then retry |

## 5. Link lost and reconnect

If the link drops mid-session (device sleep, distance, …):

- The app detects the drop and shows "Link lost"; **everything you entered is kept**;
- Wake the device and click **Reconnect**: the app rebuilds the link the same way and returns to where you were editing. If the drop happened while delivering, the device may not have saved every change — reconnect and deliver once more; repeating the same delivery is safe;
- Results arriving after the session has ended are dropped idempotently — receipts stay clean.

---

On success the app moves to the result page — see [Receipts & History](./4-receipts-history.md).
