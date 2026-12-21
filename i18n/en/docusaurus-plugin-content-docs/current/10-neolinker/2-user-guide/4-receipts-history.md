---
description: NeoLinker receipts and history — every completed session writes a plain-text per-device receipt (stored sections, a stored count, and the completion time) that can be exported; past sessions are listed and browsable, and the result page loops straight to the next device.
keywords: [NeoLinker, receipts, history, export, production line, provisioning records]
tags: [NeoLinker, Receipts & History]
---

# Receipts & History

NeoLinker treats "what was configured, and when" as a first-class concern: **every completed session leaves a trace**.

## Device receipts

After a successful delivery, the result page shows the session's **plain-text receipt**, organized per device, including (only in-app sessions over BLE produce a receipt — a configuration completed on a hotspot device's own web page does not):

- Device identity (model / serial number, …);
- The list of config sections written in this session and the stored count;
- The session completion time.

<img src="https://resources.camthink.ai/wiki/img/neolinker/user-guide/receipts-history/receipt-en.webp" alt="Result page receipt card" />

The receipt can be **copied** or **exported** directly for archiving — a plain-text format that is easy to file with work orders or keep for audit trails.

## Session history

:::note Version note
Search, individual receipt details, and individual history-receipt exports described below are implemented in the latest source and will ship in a subsequent release. The v0.4.0 release supports the history list and whole-run export.
:::

The **Session history** page lists this launch's receipts newest first. Search by **serial number, device name, or model** using case-insensitive partial matches; clear the search field to restore the full list.

Click **View receipt** on a record to see its device identity, stored config sections, and full completion timestamp, then copy or export that receipt. **Export history** at the top exports all receipts from the current launch, regardless of the search filter. Records contain section names, not configuration field values such as SSIDs or passwords.

<img src="https://resources.camthink.ai/wiki/img/neolinker/user-guide/receipts-history/history-en.webp" alt="Session history page: the sessions recorded in this launch" />

:::tip History lives for this launch only
The history list holds only sessions from the current launch and is cleared when the app closes; export receipts per session for durable records.
:::

## The production-line loop

The result page has a **Provision next device** button: one click returns to the scan page for the next session. Repeat "scan / pick up the next unit → connect → deliver → receipt" — that loop is the main workflow NeoLinker is designed around.

---

Something went wrong? See [Troubleshooting](./5-troubleshooting.md).
