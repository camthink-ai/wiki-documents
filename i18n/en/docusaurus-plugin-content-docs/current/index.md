---
title: Documentation Hub
sidebar_label: "Documentation Hub"
description: "The CamThink Wiki documentation hub: quick starts for AI cameras and gateways, the NeoMind edge AI platform, the AI Tool Stack and ready-to-deploy Edge AI solution cases."
keywords: [CamThink, edge intelligence, AIoT, developer community, edge computing, technical documentation, visual perception, edge AI]
tags: [Getting Started, Edge AI, Hardware Guide, Developer Resources]
hide_table_of_contents: true
pagination_next: null
pagination_prev: null
slug: /
---

import Link from '@docusaurus/Link';

import '@site/src/css/docs-home.css';
import VideoModal from '@site/src/components/VideoModal';
import VideoCarousel from '@site/src/components/VideoCarousel';

<div className="docs-home-container">

  {/* ================= Hero ================= */}
  <div className="docs-hero">
    <h1>CamThink Wiki Center</h1>
    <p>From device quick starts to shipping Edge AI solutions — docs, examples and tools, all in one place.</p>
  </div>

  {/* ================= Build Path ================= */}
  <h2 className="docs-section-title">From Unboxing to First Deployment</h2>
  <div className="build-path-grid">
    <a href="#solutions" className="build-step">
      <h3>Solutions</h3>
      <p>Find a complete reference for your scenario — architecture, BOM and build steps included.</p>
      <span className="step-link">Browse solutions →</span>
    </a>
    <a href="#products" className="build-step">
      <h3>Hardware</h3>
      <p>AI cameras, an edge host, and e-paper signage — selection, specs and quick starts.</p>
      <span className="step-link">See products →</span>
    </a>
    <a href="#oss" className="build-step">
      <h3>Firmware &amp; SDKs</h3>
      <p>Open-source firmware, SDKs, schematics and datasheets — downloadable per product.</p>
      <span className="step-link">Get the resources →</span>
    </a>
    <Link to="/docs/neomind/quick-start/five-minute-guide" className="build-step">
      <h3>NeoMind</h3>
      <p>Built-in local LLMs — install the platform, onboard devices, and run AI Agents in 5 minutes.</p>
      <span className="step-link">NeoMind in 5 minutes →</span>
    </Link>
    <Link to="/docs/neolinker/quick-start" className="build-step">
      <h3>Device Provisioning</h3>
      <p>Provision NE-series cameras with the NeoLinker desktop tool: QR entry, capability-driven forms, per-device receipts.</p>
      <span className="step-link">NeoLinker quick start →</span>
    </Link>
  </div>

  {/* ================= Edge AI Solutions ================= */}
  <h2 className="docs-section-title" id="solutions">Edge AI Solutions</h2>
  <div className="solution-grid">
    <Link to="/docs/edge-ai-solutions/waybill-field-extraction/solution-description" className="solution-card">
      <img className="no-zoom" src="https://resources.camthink.ai/wiki/img/edge-ai-solutions/waybill-field-extraction/solution-description/dashboard-overview.png" alt="Waybill Field Extraction solution" loading="lazy" />
      <div className="sol-body">
        <div className="sol-title">Waybill Field Extraction <span className="update-badge">NEW</span></div>
        <div className="sol-desc">NE302 auto-capture + NeoMind Agent with MiniCPM-V: extract custom JSON fields locally into dashboards and Webhooks.</div>
      </div>
    </Link>
    <Link to="/docs/edge-ai-solutions/document-recognition/solution-description" className="solution-card">
      <img className="no-zoom" src="https://resources.camthink.ai/wiki/img/edge-ai-solutions/document-recognition-solution/solution-description/dashboard-ocr-demo.png" alt="Document Recognition solution" loading="lazy" />
      <div className="sol-body">
        <div className="sol-title">Document Recognition <span className="update-badge">NEW</span></div>
        <div className="sol-desc">NE302 drop-in doc detection + NeoMind local PP-OCR: extract full text & coordinates into time-series metrics.</div>
      </div>
    </Link>
    <Link to="/docs/edge-ai-solutions/face-recognition/solution-description" className="solution-card">
      <img className="no-zoom" src="/img/solutions/face-recognition/overview-demo.webp" alt="Edge Face Recognition solution" loading="lazy" />
      <div className="sol-body">
        <div className="sol-title">Edge Face Recognition <span className="update-badge">NEW</span></div>
        <div className="sol-desc">NE302 on-device YuNet detection, tracking & mosaic privacy masking with cropped backend recognition overlay.</div>
      </div>
    </Link>
    <Link to="/docs/edge-ai-solutions/water-meter-recognition/solution-description" className="solution-card">
      <img className="no-zoom" src="https://resources.camthink.ai/wiki/img/edge-ai-solutions/water-meter-recognition/index/water-meter-demo.webp" alt="Automated water meter reading" />
      <div className="sol-body">
        <div className="sol-title">Water Meter Reading</div>
        <div className="sol-desc">NE101 + NeoMind local OCR: keep existing meters, auto-ingest readings, full photo audit trail.</div>
      </div>
    </Link>
    <Link to="/docs/edge-ai-solutions/smart-gym/solution-description" className="solution-card">
      <img className="no-zoom" src="/img/solutions/smart-gym/dashboard-demo.webp" alt="Smart Gym solution" />
      <div className="sol-body">
        <div className="sol-title">Smart Gym</div>
        <div className="sol-desc">NE503 passive recognition + local analytics: equipment occupancy and training reports, data stays on-premises.</div>
      </div>
    </Link>
    <Link to="/docs/edge-ai-solutions/vision-scene-understanding/solution-description" className="solution-card">
      <img className="no-zoom" src="https://resources.camthink.ai/NeoMind/llm-image-solution/site-demo-v7.gif" alt="Vision LLM Scene Understanding" loading="lazy" />
      <div className="sol-body">
        <div className="sol-title">Vision LLM Scene Understanding</div>
        <div className="sol-desc">NeoEyes cameras + a vision LLM + NeoMind Agents: define tasks by prompt, turn footage into structured metrics — data stays on-prem.</div>
      </div>
    </Link>
    <Link to="/docs/edge-ai-solutions/people-counting/solution-description" className="solution-card">
      <img className="no-zoom" src="https://resources.camthink.ai/wiki/img/edge-ai-solutions/people-counting/index/people-counting-card.png" alt="People Counting solution" />
      <div className="sol-body">
        <div className="sol-title">People Counting</div>
        <div className="sol-desc">NE301 line-crossing counting: draw a line to count bidirectional traffic, customizable detection models, results pushed straight to your business system via MQTT/Webhook.</div>
      </div>
    </Link>
  </div>

  {/* ================= Products ================= */}
  <h2 className="docs-section-title" id="products">Product Quick Access</h2>
  <div className="doc-categories-grid">
    {/* NE101 */}
    <div className="category-card">
      <Link to="/docs/neoeyes-ne101-series/overview" className="cat-header">
        <img src="https://resources.camthink.ai/official-site/dev-center/neoeyes-ne101.png" style={{height: '80px', pointerEvents: 'none'}} alt="NE101" />
      </Link>
      <div className="cat-body">
        <div className="cat-title">NeoEyes NE101</div>
        <div className="cat-desc">Low-power AI camera: battery powered with scheduled capture, built for offline spots without mains power.</div>
        <div className="chip-row">
          <span className="chip">ESP32-S3</span>
          <span className="chip">IP67</span>
          <span className="chip">Battery powered</span>
          <span className="chip">Open-source firmware</span>
        </div>
        <div className="cat-links">
          <Link to="/docs/neoeyes-ne101-series/overview" className="cat-link-item">Overview</Link>
          <Link to="/docs/neoeyes-ne101-series/quick-start" className="cat-link-item">Quick Start</Link>
          <Link to="/docs/neoeyes-ne101-series/ne100-mb01-development-board/dev-guide" className="cat-link-item">Dev Guide</Link>
          <Link to="/docs/neoeyes-ne101-series/application-guide/low-power-image-acquisition" className="cat-link-item">Low-power Apps</Link>
        </div>
      </div>
    </div>

    {/* NE301 */}
    <div className="category-card">
      <Link to="/docs/neoeyes-ne301-series/overview" className="cat-header">
        <img src="https://resources.camthink.ai/official-site/dev-center/neoeyes-ne301.png" style={{height: '80px', pointerEvents: 'none'}} alt="NE301" />
      </Link>
      <div className="cat-body">
        <div className="cat-title">NeoEyes NE301</div>
        <div className="cat-desc">STM32N6 edge AI camera with Cortex-M55 + NPU for efficient inference; industrial-grade housing.</div>
        <div className="chip-row">
          <span className="chip">Onboard NPU</span>
          <span className="chip">RTSP / ONVIF</span>
          <span className="chip">IP67</span>
          <span className="chip">PoE option</span>
        </div>
        <div className="cat-links">
          <Link to="/docs/neoeyes-ne301-series/overview" className="cat-link-item">Overview</Link>
          <Link to="/docs/neoeyes-ne301-series/quick-start" className="cat-link-item">Quick Start</Link>
          <Link to="/docs/neoeyes-ne301-series/NE300-MB01-development-board/dev-guide" className="cat-link-item">Dev Guide</Link>
          <Link to="/docs/neoeyes-ne301-series/application-guide/model-training" className="cat-link-item">Model Training</Link>
        </div>
      </div>
    </div>

    {/* NE301 PIR */}
    <div className="category-card">
      <Link to="/docs/neoeyes-ne301-pir-series/overview" className="cat-header">
        <img src="/img/home/hw/ne301-pir.webp" style={{height: '80px', pointerEvents: 'none'}} alt="NE301 PIR" />
      </Link>
      <div className="cat-body">
        <div className="cat-title">NeoEyes NE301 PIR</div>
        <div className="cat-desc">Low-power edge AI camera with built-in PIR motion sensing and optional 850nm infrared night vision for event-triggered capture.</div>
        <div className="chip-row">
          <span className="chip">Built-in PIR</span>
          <span className="chip">850nm IR</span>
          <span className="chip">IP67</span>
          <span className="chip">Battery / Solar</span>
        </div>
        <div className="cat-links">
          <Link to="/docs/neoeyes-ne301-pir-series/overview" className="cat-link-item">Overview</Link>
          <Link to="/docs/neoeyes-ne301-pir-series/quick-start" className="cat-link-item">Quick Start</Link>
          <Link to="/docs/neoeyes-ne301-pir-series/pir-version" className="cat-link-item">PIR Version</Link>
          <Link to="/docs/neoeyes-ne301-pir-series/pir-ir-version" className="cat-link-item">PIR+IR Version</Link>
        </div>
      </div>
    </div>

    {/* NE302 */}
    <div className="category-card">
      <Link to="/docs/neoeyes-ne302-series/ne302-overview" className="cat-header">
        <img src="/img/home/hw/ne302.webp" style={{height: '80px', pointerEvents: 'none'}} alt="NE302" />
      </Link>
      <div className="cat-body">
        <div className="cat-title">NeoEyes NE302</div>
        <div className="cat-desc">Miniature AI vision camera, STM32N6 + 4 MP, made for device integration.</div>
        <div className="chip-row">
          <span className="chip">STM32N6</span>
          <span className="chip">4 MP</span>
          <span className="chip">38×38 mm</span>
        </div>
        <div className="cat-links">
          <Link to="/docs/neoeyes-ne302-series/ne302-overview" className="cat-link-item">Overview</Link>
          <Link to="/docs/neoeyes-ne302-series/ne302-quick-start" className="cat-link-item">Quick Start</Link>
          <Link to="/docs/neoeyes-ne302-series/hardware-guide/ne302-components-overview" className="cat-link-item">Hardware Guide</Link>
          <Link to="/docs/neoeyes-ne302-series/software-guide/ne302-development-environment" className="cat-link-item">Software Guide</Link>
        </div>
      </div>
    </div>

    {/* NE503 */}
    <div className="category-card">
      <Link to="/docs/neoeyes-ne503-series/overview" className="cat-header">
        <img src="/img/home/hw/ne503.webp" style={{height: '80px', padding: '18px', boxSizing: 'border-box', pointerEvents: 'none'}} alt="NE503" />
      </Link>
      <div className="cat-body">
        <div className="cat-title">NeoEyes NE503</div>
        <div className="cat-desc">Hailo-15H AI camera with 4K imaging and high-performance local inference.</div>
        <div className="chip-row">
          <span className="chip">Hailo-15H</span>
          <span className="chip">20 TOPS</span>
          <span className="chip">4K</span>
        </div>
        <div className="cat-links">
          <Link to="/docs/neoeyes-ne503-series/overview" className="cat-link-item">Overview</Link>
          <Link to="/docs/neoeyes-ne503-series/quick-start" className="cat-link-item">Quick Start</Link>
          <Link to="/docs/neoeyes-ne503-series/hardware-guide/specifications" className="cat-link-item">Hardware Guide</Link>
          <Link to="/docs/neoeyes-ne503-series/software-guide/system-architecture" className="cat-link-item">Software Guide</Link>
        </div>
      </div>
    </div>

    {/* NG4500 */}
    <div className="category-card">
      <Link to="/docs/neoedge-ng4500-series/overview" className="cat-header">
        <img src="https://resources.camthink.ai/official-site/dev-center/neoedge-ai-box.png" style={{height: '80px', pointerEvents: 'none'}} alt="NG4500" />
      </Link>
      <div className="cat-body">
        <div className="cat-title">NeoEdge NG4500</div>
        <div className="cat-desc">NVIDIA Jetson edge computing host with multi-stream video, 21–100 TOPS.</div>
        <div className="chip-row">
          <span className="chip">JetPack</span>
          <span className="chip">Docker</span>
          <span className="chip">CUDA</span>
          <span className="chip">Fanless</span>
        </div>
        <div className="cat-links">
          <Link to="/docs/neoedge-ng4500-series/overview" className="cat-link-item">Overview</Link>
          <Link to="/docs/neoedge-ng4500-series/quick-start" className="cat-link-item">Quick Start</Link>
          <Link to="/docs/neoedge-ng4500-series/ng4500-cb01-development-board/dev-guide" className="cat-link-item">Hardware Guide</Link>
          <Link to="/docs/neoedge-ng4500-series/application-guide/deepseek-r1" className="cat-link-item">LLM Deployment</Link>
        </div>
      </div>
    </div>

    {/* EK410 */}
    <div className="category-card">
      <Link to="/docs/epaper-ek410-series/ek410-overview" className="cat-header">
        <img src="/img/home/hw/ek410.webp" style={{height: '80px', pointerEvents: 'none'}} alt="EK410" />
      </Link>
      <div className="cat-body">
        <div className="cat-title">E-Paper EK410 <span className="update-badge">NEW</span></div>
        <div className="cat-desc">7.09″ Spectra 6 six-color e-paper signage: SoftAP / BLE provisioning, browser push, NeoMind-ready.</div>
        <div className="chip-row">
          <span className="chip">ESP32-C61</span>
          <span className="chip">Spectra 6</span>
          <span className="chip">Wi‑Fi / BLE</span>
          <span className="chip">Battery</span>
        </div>
        <div className="cat-links">
          <Link to="/docs/epaper-ek410-series/ek410-overview" className="cat-link-item">Overview</Link>
          <Link to="/docs/epaper-ek410-series/ek410-quick-start" className="cat-link-item">Quick Start</Link>
          <Link to="/docs/epaper-ek410-series/user-guide/ek410-display-content" className="cat-link-item">Display Content</Link>
          <Link to="/docs/epaper-ek410-series/hardware-guide/ek410-specifications" className="cat-link-item">Hardware Specs</Link>
        </div>
      </div>
    </div>
  </div>

  {/* ================= Open-Source Resources ================= */}
  <h2 className="docs-section-title" id="oss">Open-Source Resources (Firmware &amp; SDKs)</h2>
  <div className="oss-grid">
    <div className="oss-card">
      <h3>NE101 <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/lowpower_camera" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">lowpower_camera</span><span className="repo-desc">camera firmware</span></a>
      </div>
    </div>
    <div className="oss-card">
      <h3>NE301 <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/ne301" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">ne301</span><span className="repo-desc">camera firmware</span></a>
      </div>
    </div>
    <div className="oss-card">
      <h3>NE302 <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/ne302" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">ne302</span><span className="repo-desc">embedded firmware</span></a>
      </div>
    </div>
    <div className="oss-card">
      <h3>EK410 <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/EK410" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">EK410</span><span className="repo-desc">e-paper signage firmware</span></a>
      </div>
    </div>
    <div className="oss-card">
      <h3>NE503 <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/meta-hailo-os" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">meta-hailo-os</span><span className="repo-desc">OS build layer</span></a>
      </div>
    </div>
    <div className="oss-card">
      <h3>NG4500 <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/jetson-containers" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">jetson-containers</span><span className="repo-desc">ML containers</span></a>
      </div>
    </div>
    <div className="oss-card">
      <h3>NeoRuntime <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/neoruntime-sdks" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">neoruntime-sdks</span><span className="repo-desc">NE503 platform SDKs</span></a>
      </div>
    </div>
    <div className="oss-card">
      <h3>NeoMind <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/NeoMind" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">NeoMind</span><span className="repo-desc">edge AI Agent platform</span></a>
      <a href="https://github.com/camthink-ai/NeoMind-Extensions" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">NeoMind-Extensions</span><span className="repo-desc">official extensions</span></a>
      </div>
    </div>
    <div className="oss-card">
      <h3>NeoLinker <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></h3>
      <div className="oss-links">
      <a href="https://github.com/camthink-ai/NeoLinker" target="_blank" rel="noopener noreferrer" className="oss-link"><span className="repo">NeoLinker</span><span className="repo-desc">desktop provisioning tool</span></a>
      </div>
    </div>
  </div>

  {/* ================= Software Platforms ================= */}
  <h2 className="docs-section-title">Software Platforms</h2>
  <div className="platform-grid">
    <Link to="/docs/neomind/product-overview/what-is-neomind" className="platform-card">
      <img src="https://resources.camthink.ai/official-site/dev-center/neomind-edge-ai-agent.png" alt="NeoMind" />
      <div>
        <h3>NeoMind Edge AI Platform (v1.5.0)</h3>
        <p>Built-in local LLMs &amp; vision extensions, device onboarding, dashboards, rules/transforms, Data Push, and AI Agents with Skills — fully offline.</p>
        <div className="chip-row">
          <span className="chip">Built-in LLM</span>
          <span className="chip">AI Agent &amp; Skills</span>
          <span className="chip">Rules / Data Push</span>
          <span className="chip">MQTT / BLE</span>
        </div>
      </div>
    </Link>
    <Link to="/docs/software/ai-tool-stack/overview" className="platform-card">
      <img src="https://resources.camthink.ai/official-site/dev-center/ai-tool-stack-model-training.png" alt="AI Tool Stack" />
      <div>
        <h3>AI Tool Stack</h3>
        <p>A one-stop model toolchain: annotate data, train models (YOLOv8), quantize and deploy to the edge.</p>
        <div className="chip-row">
          <span className="chip">Annotation</span>
          <span className="chip">YOLOv8</span>
          <span className="chip">Quantization</span>
          <span className="chip">Edge deployment</span>
        </div>
      </div>
    </Link>
    <Link to="/docs/neolinker/overview" className="platform-card">
      <img src="/img/home/neolinker.png" alt="NeoLinker" />
      <div>
        <h3>NeoLinker Provisioning Tool</h3>
        <p>A Windows desktop tool: discover NE-series cameras over BLE / softAP / LAN, provision them wizard-style, and keep exportable per-device receipts.</p>
        <div className="chip-row">
          <span className="chip">Multi-channel discovery</span>
          <span className="chip">Capability-driven forms</span>
          <span className="chip">Receipt export</span>
          <span className="chip">Bilingual UI</span>
        </div>
      </div>
    </Link>
  </div>

  {/* ================= Latest Updates ================= */}
  <h2 className="docs-section-title">Latest Docs</h2>
  <div className="latest-docs-grid">
    <Link to="/docs/neoeyes-ne301-pir-series/overview" className="update-card">
      <span className="update-badge">NEW</span>
      <div className="update-title">NeoEyes NE301 PIR Series</div>
      <div className="update-meta"><span>Hardware</span></div>
    </Link>
    <Link to="/docs/neomind/product-overview/release-notes" className="update-card">
      <span className="update-badge">NEW</span>
      <div className="update-title">NeoMind v1.5.0 Release &amp; Docs</div>
      <div className="update-meta"><span>Software Platform</span></div>
    </Link>
    <Link to="/docs/edge-ai-solutions/waybill-field-extraction/solution-description" className="update-card">
      <span className="update-badge">NEW</span>
      <div className="update-title">Waybill Field Extraction Solution</div>
      <div className="update-meta"><span>Solution</span></div>
    </Link>
    <Link to="/docs/edge-ai-solutions/document-recognition/solution-description" className="update-card">
      <div className="update-title">Document Recognition Solution</div>
      <div className="update-meta"><span>Solution</span></div>
    </Link>
    <Link to="/docs/epaper-ek410-series/ek410-overview" className="update-card">
      <div className="update-title">E-Paper EK410 Series Docs</div>
      <div className="update-meta"><span>Hardware</span></div>
    </Link>
    <Link to="/docs/neolinker/overview" className="update-card">
      <span className="update-badge">NEW</span>
      <div className="update-title">NeoLinker Provisioning Tool</div>
      <div className="update-meta"><span>Software Platform</span></div>
    </Link>
    <Link to="/docs/edge-ai-solutions/people-counting/solution-description" className="update-card">
      <div className="update-title">People Counting Solution</div>
      <div className="update-meta"><span>Solution</span></div>
    </Link>
  </div>

  {/* ================= Videos ================= */}
  <h2 className="docs-section-title">Video Demos</h2>
  <div className="videos-grid">
    <VideoModal
      videoId="GH0RVLQjGeY"
      title="NeoEyes NE101 Firmware Flash & First Run"
      description="A full walkthrough of flashing and features"
      coverImage="https://img.youtube.com/vi/GH0RVLQjGeY/maxresdefault.jpg"
    />
    <VideoModal
      videoId="OsPkVlqArXs"
      title="NeoEyes NE301 Assembly"
      description="From dev board to finished camera"
      coverImage="https://img.youtube.com/vi/OsPkVlqArXs/maxresdefault.jpg"
    />
  </div>

  <h2 className="docs-section-title" style={{marginTop: '3rem'}}>Featured Shorts</h2>
  <VideoCarousel videos={[
    { videoId: 'mLg4TQ-i5KU', title: 'Start Exploring' },
    { videoId: 'n8zZIutqi3Q', title: 'AI Camera' },
    { videoId: 'a9JdVw-2k4o', title: 'Firmware Update' },
    { videoId: '4XtHxtbsD-0', title: 'Cat-1 Module' },
    { videoId: 'aaZQw551gAE', title: 'Unboxing' },
  ]} />

  {/* ================= Community ================= */}
  <h2 className="docs-section-title" style={{marginTop: '4rem'}}>Resources &amp; Community</h2>
  <div className="community-grid">
    <a href="https://www.camthink.ai/developer-center/" target="_blank" rel="noopener noreferrer" className="hub-community-card">
      <span className="cc-icon" style={{background: 'rgba(13,148,136,0.10)', color: '#0D9488'}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6l-5 6 5 6M16 6l5 6-5 6"/></svg></span>
      <h3>Developer Center</h3>
      <p>Firmware, schematics, datasheets and developer resources in one place.</p>
    </a>
    <a href="https://discord.gg/a8NbPGAJw9" target="_blank" rel="noopener noreferrer" className="hub-community-card">
      <span className="cc-icon" style={{background: 'rgba(88,101,242,0.12)', color: '#5865F2'}}><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2z"/><circle cx="9" cy="10.5" r="1.4" fill="#fff"/><circle cx="15" cy="10.5" r="1.4" fill="#fff"/></svg></span>
      <h3>Discord</h3>
      <p>Chat with developers and get technical support.</p>
    </a>
    <a href="https://github.com/camthink-ai" target="_blank" rel="noopener noreferrer" className="hub-community-card">
      <span className="cc-icon" style={{background: 'rgba(24,23,23,0.08)', color: '#24292f'}}><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></span>
      <h3>GitHub</h3>
      <p>Open-source firmware, sample code and issue tracking.</p>
    </a>
    <a href="https://www.camthink.ai/developer-center/models/" target="_blank" rel="noopener noreferrer" className="hub-community-card">
      <span className="cc-icon" style={{background: 'rgba(124,58,237,0.10)', color: '#7C3AED'}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7l9-5z"/><path d="M12 22V12M3.5 7.2 12 12l8.5-4.8"/></svg></span>
      <h3>AI Model Zoo</h3>
      <p>128+ curated, scenario-tuned vision models — PT / ONNX / TFLite, ready to deploy.</p>
    </a>
  </div>


</div>
