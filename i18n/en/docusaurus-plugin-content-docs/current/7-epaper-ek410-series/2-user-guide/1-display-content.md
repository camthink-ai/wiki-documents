---
id: ek410-display-content
title: Displaying Content
sidebar_position: 1
description: Full Image / Editor / Markdown mode guide—controls, steps, preview, and push cautions.
keywords: [EK410, display content, image upload, canvas editor, Markdown, Spectra 6, Push to screen]
tags: [EK410, user guide, display]
---

# Displaying Content

The **Display** page has three **mutually exclusive** mode tabs. All three end the same way:

**Build a Spectra 6 six-color frame (in the browser or on-device) → Push to screen → full refresh ~20–40 s.**

| Mode | Best for | On-device path |
| :--- | :--- | :--- |
| **Image** | Full-screen photo / poster | Browser quantize → `uploadFrame` |
| **Editor** | Doorplates / signs: text + boxes + QR + partial images | `renderCanvas` |
| **Markdown** | Notices and bullet lists | Parse to canvas, then refresh |

Screenshots and control names below follow the **English** UI (**System → Preferences → Language** can switch to 中文). Mobile layout is usually canvas on top, controls below; desktop is canvas left/center with controls on the right.

---

## Shared top bar (all three modes)

| Control | Role | Tip |
| :--- | :--- | :--- |
| **Land / Port** | Canvas orientation; shared by all three modes and Overview | Default landscape; stored in browser `localStorage` |
| **Original** | Source / design colors — **not** final ink look | Compare only |
| **E-ink 6** | Browser OKLab perceptual palette + Spectra 6 preview (Floyd–Steinberg / Atkinson) | **Always check before Push** |
| **Layout guides** | Safe area, midlines, resolution badge | Use while composing |
| **Push to screen** | Refresh the panel with the **current** mode’s preview; shows **Pushing…** and stays disabled until done | No power-off mid-refresh; wait for this push to finish |

Panel palette: **black / white / yellow / red / blue / green** only. Web canvas defaults to **1600×1200** landscape; portrait is **1200×1600**. Firmware coordinates, MQTT `render_canvas`, and on-device URL fetches stay landscape-logical. Portrait push uses `uploadFrame`. Trust **E-ink 6** for photos, gradients, and fine text.

:::warning During a full refresh
The device answers immediately with `panel busy` / render busy; MQTT is paused for the ~20–40 s DRF. Extra clicks do nothing useful. Check **System → Event log** on failure.
:::

---

## Image mode

### What the page looks like

Top tab **Image**. Center: **Content preview**. Right: **Image source**.

First open may show a sample gradient (*Sample · replace by upload*) — it is **not** pushed until you upload / load preview and Push.

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/display-image.png" alt="Display · Image: Content preview + Image source" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

### Controls

| Control | Notes |
| :--- | :--- |
| **Upload image** | Dashed **Click or drop** — **JPG / PNG / WebP** |
| **URL** | Reachable image URL (device needs Internet) |
| **Load preview** | Device fetches via STA (`proxyImage`). On SoftAP the phone often has no Internet — **must use device fetch** |
| **Fit → Cover** | Fill the current canvas (1600×1200 land / 1200×1600 port), may crop |
| **Fit → Contain** | Entire image, may letterbox — **best first choice** |
| **Fit → Stretch** | Force fill, may distort |
| **Dither / Tone** | Algorithm (**Floyd–Steinberg** / **Atkinson**) and tone preset (**Natural / Vivid / Crisp**) |
| **Load from panel** | Pull Flash `lastfrm` into the preview for edit-and-push |

### Steps

1. Open **Display**, select **Image**.
2. Either upload a local JPG / PNG / WebP, **or** paste a URL → **Load preview** (home Wi‑Fi required for URL).
3. Choose **Fit** (start with **Contain**).
4. Switch to **E-ink 6**; enable **Layout guides** if useful.
5. **Push to screen**; wait **~25–35 s** (up to ~40 s on some units).
6. Panel shows your image; Overview **Current panel** should show a snapshot (**Refresh** if needed).
7. (Optional later) **Load from panel** → adjust Fit / replace → Push again.

### Troubleshooting

| Symptom | Fix |
| :--- | :--- |
| URL preview fails on SoftAP | Join home Wi‑Fi first, or upload locally |
| Panel colors differ from the browser | Did you check **E-ink 6** before Push? |
| Cropped / too much letterbox | Try another **Fit** |
| Push busy / error | Wait for the previous refresh; check Event log |
| Upload does nothing | Confirm JPG / PNG / WebP; try a smaller file |

---

## Editor mode

### Best for

Layered layouts on a solid background: titles, body text, color bars, QR codes, small logos — **not** a full-screen photo swap (use **Image** for that).

### What the page looks like

Top tab **Editor**. Center: **Layout preview** (draggable). Left tool strip; right **Quick add / Canvas / Layers / Properties**.

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/display-editor-v2.png" alt="Display · Editor: tools + Layers + Properties" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

On phones, **Add / Layers** bottom sheets replace the right rail — same concepts.

### Regions

| Region | Role |
| :--- | :--- |
| Left tools / **Quick add** | **Text**, **Image** (layer), **Box**, **QR code** |
| **Canvas → Background** | Page fill (one of six colors) |
| **Layers** | Select; **Up / Down / Delete** |
| **Properties** | Edit the **selected** layer (*Select a layer to edit* when none) |
| Drag on canvas | Reposition selection (*Drag to place*) |

### Layer types and properties

| Type | How to add | Typical Properties |
| :--- | :--- | :--- |
| **Text** | **T** / **Text** | **Content**, **Color**, **X / Y**, **Scale** (size multiplier; ZH UI may say 字号) |
| **Box** | **Box** | **Color**, **X / Y**, size sliders (bars / dividers) |
| **QR code** | **QR** | **URL** (link or text), **X / Y**, **Scale / Size** |
| **Image** (layer) | **Image** | Upload / **Replace image**, **Cover / Contain / Fill**, per-layer Dither/Tone (keeps overlaid text/QR/shapes crisp) — a **partial** paste, not Image-mode full-screen |

Starter sample layers (*CamThink EK410*, *Hello, world*, swatch, QR) can be edited or deleted.

### Steps (doorplate example)

1. Switch to **Editor**.
2. **Canvas → Background** → **White** (or another six-color fill).
3. Add **Text** for the title → edit **Content / Color / Scale**; drag on canvas.
4. Add body **Text** for subtitle / time.
5. Add a **Box** color bar if needed (brand orange often maps near red on ink — trust **E-ink 6**).
6. Add **QR** and set **URL**.
7. Reorder in **Layers** so text is not covered.
8. Check **E-ink 6** + **Layout guides**.
9. **Push to screen** and wait for the full refresh.

### Limits

| Item | Notes |
| :--- | :--- |
| Canvas | Follows top-bar **Land / Port** (default 1600×1200); WYSIWYG after quantize. Portrait push uses `uploadFrame` |
| Elements | Prefer **≤ 48**; QR prefer **≤ 2** |
| Font | Proportional **Inter Medium** (ASCII + Latin-1 Western European `á é í ó ú ñ ¡ ¿ ° € ± × ÷ ·` + `– — ‘ ’ “ ” • … ™ ← ↑ → ↓`; native bitmaps for `scale` 1–4, anti-aliased SDF for 5–13) + GB2312 CJK; no color emoji (replaced with text symbols) |
| Push path | Layer JSON → device `renderCanvas` → full refresh |
| vs Image mode | Switching tabs does **not** convert a full-screen photo into layers; mode state is independent |

---

## Markdown mode

### Best for

Notices, agendas, bullet lists. Mapped to a canvas layout then pushed. Not for pixel-perfect posters (use **Editor** or **Image**).

### What the page looks like

Top tab **Markdown**. Left: **Write Markdown**. Right: **Layout preview** (badge like *Markdown → canvas · E-ink 6*).

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1315/display-markdown.png" alt="Display · Markdown: editor + Layout preview" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

:::important Not Word-style live WYSIWYG
Editing the left pane does **not** continuously equal the final layout. Click **Generate preview**, trust the **right** preview, then **Push to screen**.
:::

### Controls

| Control | Notes |
| :--- | :--- |
| **Background** | Page fill (six colors) |
| **Text** | Default text color (six colors) |
| Editor | Type / paste Markdown; sample text may appear on first open |
| **Open file** | Load a local `.md` file |
| **Paste** | Paste sample / clipboard (toast confirms) |
| **Generate preview** | Map Markdown → layout (H1→large, paragraphs→body, lists→lines) |

Hint text notes that color emoji are replaced with ASCII symbols.

### Syntax mapping

| Write | Typical preview |
| :--- | :--- |
| `# Heading` | Large H1 |
| `## Subheading` | H2 |
| Paragraphs | Body lines |
| `-` / `*` lists | Multi-line items |
| `![](https://…/a.png)` | Image pipeline (**device must reach the URL**; SoftAP-only often fails) |

If content is too long, the preview may **truncate** (toast like *Content truncated…*): shorten text or reduce mapped scale, then **Generate preview** again.

### Steps

1. Switch to **Markdown**.
2. Set **Background** / **Text**.
3. Replace the editor text, or **Open file** / **Paste**.
4. Click **Generate preview**; inspect **Layout preview**.
5. Edit → **Generate preview** again (required after every change).
6. Confirm with **E-ink 6**.
7. **Push to screen**; wait for full refresh.

### Troubleshooting

| Symptom | Fix |
| :--- | :--- |
| Text changed but panel/old preview | Did you **Generate preview** and **Push**? |
| Truncation toast / missing lines | Shorten; fewer huge headings |
| `![](url)` missing | Home Wi‑Fi up? URL publicly reachable? |
| Odd emoji glyphs | Expected — use plain text / symbols |

---

## Current panel (`lastfrm`)

- Each **successful user refresh** (Image upload, URL push, Editor, Markdown, …) writes Flash `lastfrm` (skipped if unchanged).
- SoftAP guide art and boot CamThink logo are **not** written.
- Overview shows a snapshot; Image **Load from panel** pulls it back for editing.
- Deep sleep / power loss keeps the last e-paper frame; the snapshot is for web preview and re-edit.

---

## Platform / wake images (not via Display tabs)

MQTT `display_url` and power **Wake image** (`wakeUrl`) decode on-device — **not** through Image / Editor / Markdown:

| Format | Notes |
| :--- | :--- |
| Native frame | 960000-byte `image/x-ek410-raw` 4bpp; streamed in chunks on both `displayUrl` and `proxyImage` (resilient to PSRAM fragmentation) |
| JPEG / PNG | On-device decode + OKLab dither; **max 700 KB**; **baseline colour JPEG only**. Progressive → `progressive JPEG not supported`; grayscale → `grayscale JPEG not supported`. Phone portraits with EXIF Orientation are upright before dither. Huge images may downscale in **Speed** mode |
| WebP | **Unsupported** (2MB PSRAM) — convert to JPEG / PNG first |

**System → Preferences → URL image: Quality / Speed** affects only this path — **not** browser Image-mode local upload.

Other on-device URL limits (`displayUrl` / `proxyImage` / `wakeUrl`, firmware **1.3.18**):

- JPEG / PNG limit **700 KB** (`image >700KB limit` above that); 960000-byte native frames bypass decode memory overhead; acceptance still depends on the largest free **PSRAM block**.
- Chunked / length-less transfers shrink the reservation to the bytes received before decode (avoids a smeared tiny decode).
- Intranet/LAN URLs (RFC1918 / CGNAT / IPv6 ULA, e.g. self-hosted NeoMind `format=ek410-frame` snapshots) are allowed, while loopback, link-local, and cloud metadata addresses stay blocked. HTTP(S) follows at most **5 redirects**; https never downgrades to http.
- If a URL fetch fails **before writing to the EPD panel** while valid user art is on screen, the existing bistable image is kept without burning a redundant ~46 s `lastfrm` replay.
- Frequent `getDevInfo` polls can leave TCP control blocks that shrink the free block — wait and retry, or use a native frame / smaller image.
- `GET /api/v1/system/getDiag` reports `heap` / `stackMin` — use for debugging, not as a status poll.

MQTT may pause during URL / OTA downloads **and during a full refresh**, then resume. Lean 30 s heartbeats omit the ~160 KB preview except after a frame change.

### Walkthrough: Displaying a NeoMind Dashboard on EK410 (End-to-End)

#### Prerequisites

- EK410 is joined to a Wi‑Fi network that can reach NeoMind (private LAN IPs such as `192.168.x.x` are supported).
- For MQTT push (Option A), the device is bound and approved in NeoMind.

#### Step 1: Get a native-frame snapshot URL from NeoMind (`format=ek410-frame`)

- **Web UI**: Open your target dashboard in NeoMind → click the **Share** icon in the top-right dashboard toolbar (between `+` and the camera snapshot icon, highlighted below) → **New Link**, copy the public share token, and append `?format=ek410-frame` to the snapshot endpoint:

  ```text
  http(s)://<neomind-host>/api/share/<token>/snapshot?format=ek410-frame
  ```

  (Authenticated endpoint: `/api/dashboards/<id>/snapshot?format=ek410-frame`. Accepted aliases: `ek410-frame`, `ek410_frame`, `ek410`, `ek410-raw`. Returns an exact `960,000`-byte `image/x-ek410-raw` 1600×1200 Spectra 6 frame for zero-decode, lossless on-device rendering.)

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center', margin: '12px 0' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1318/neomind-dashboard-share-callout.png" alt="NeoMind Dashboard toolbar: Share button location between + and the camera icon" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
  <img src="https://resources.camthink.ai/NeoMind/v150/dashboard-share-dialog.png" alt="NeoMind Dashboard Share dialog: public link and headless snapshot URL generator" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

- **CLI (recommended for automation)**:

  ```bash
  neomind dashboard snapshot <DASHBOARD_ID> --image-format ek410-frame --share-url
  ```

  This outputs a public `snapshot_url` ready for EK410 to fetch (use `-o /tmp/ek410.bin` to export the 960,000-byte raw frame locally).

#### Step 2: Display it on EK410 (pick one mode)

- **Option A — On-demand / event-driven push (best for `always` mode)**:
  - Send a `display_url` command to EK410 via NeoMind Device Control, Automation Rules, AI Agent, or a Dashboard **Command Button**:

    ```json
    {"url": "http://<neomind-host>/api/share/<token>/snapshot?format=ek410-frame"}
    ```

  - Or submit the same URL directly via EK410 HTTP API `POST /api/v1/display/displayUrl`.
- **Option B — Scheduled refresh + deep sleep (best for battery-powered signage)**:
  - In the EK410 Web console under **System → Work mode**, select **Timed refresh (`cycle`)**, set the interval (`sleepMin`, e.g. 30 or 60 minutes), paste the `snapshot?format=ek410-frame` URL into **Wake image (`wakeUrl`)**, and save.
  - On each scheduled wake, the device fetches the latest dashboard frame, completes a full refresh (~20–40 s), and returns to deep sleep when the online window ends.

<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', justifyContent: 'center', margin: '12px 0' }}>
  <img src="https://resources.camthink.ai/wiki/img/epaper-ek410-series/v1318/system-workmode-wakeurl.png" alt="EK410 System → Work mode: Timed refresh and Wake image snapshot URL" style={{ maxWidth: '900px', width: '100%', height: 'auto', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }} />
</div>

#### Tips

- Prefer `format=ek410-frame` over PNG/JPEG: the 960 KB native frame streams in chunks without the 700 KB decode limit or PSRAM fragmentation constraints, delivering the cleanest color accuracy.
- Self-hosted LAN NeoMind instances (RFC1918 / CGNAT / IPv6 ULA) are reachable directly; do **not** use `127.0.0.1` / `localhost` (loopback addresses are blocked on-device — use the NeoMind host's LAN IP or DNS name).
- See [NeoMind Use Dashboards](../../0-neomind/user-guide/4-use-dashboard.md), [Power management](./2-power-management.md), and [MQTT protocol](../4-software-guide/2-mqtt-protocol.md).

---

## Refresh notes (all modes)

| Symptom | Notes |
| :--- | :--- |
| Full refresh 20–40 s | Normal; do not power off; button shows **Pushing…** |
| `panel busy` / render busy | Wait for the previous job; do not `uploadFrame` mid-refresh |
| Spam Push | No-ops or immediate busy |
| SoftAP URL / Markdown images fail | Join home Wi‑Fi so the device can fetch |
| Tab switch changes preview | Mode state is independent; Push uses the **active** tab only |
| Portrait looks sideways | Switch the web canvas to **Port** before Push; hang the panel to match |

---

## Related

- [Quick start](../1-quick-start.md)
- [Provisioning and connectivity](./0-softap-provisioning.md)
- [HTTP API](../4-software-guide/1-http-api.md)
- [Display panel characteristics](../3-hardware-guide/1-display-panel.md)
