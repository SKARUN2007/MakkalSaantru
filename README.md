<div align="center">

<img src="client/public/logo.svg" alt="MakkalSaantru Crest" width="96" height="96" />

# MakkalSaantru &bull; மக்கள்சான்று

**Citizen-Powered Public Works Transparency, Geospatial Civic Intelligence & Field Verification Platform for Tamil Nadu**

[![CI Build & Test](https://github.com/SKARUN2007/MakkalSaantru/actions/workflows/ci.yml/badge.svg)](https://github.com/SKARUN2007/MakkalSaantru/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js + Express](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tests](https://img.shields.io/badge/Backend%20Tests-94%2F94%20Passing-10B981?logo=jest&logoColor=white)](#-testing--quality)
[![License: MIT](https://img.shields.io/badge/License-MIT-FBBF24.svg)](LICENSE)

[Live Features](#-key-capabilities) &bull; [Screenshots](#-interface-showcase) &bull; [Architecture](#-system-architecture) &bull; [Quick Start](#-quick-start) &bull; [Deployment](#-production-deployment)

</div>

---

## Why MakkalSaantru?

Public infrastructure projects often suffer from an **accountability gap** between paper milestone claims and on-ground reality. **MakkalSaantru** (*"People's Proof"*) bridges citizens, contractors, municipal inspectors, and administrators in a single bilingual (**English + தமிழ்**) Digital Public Infrastructure platform:

- **Three-Source Evidence Corroboration** — Compares contractor milestone claims, GPS-tagged citizen ground photos, and AI visual observations before **human inspectors** make the final sign-off.
- **Live Geospatial Civic Intelligence** — Aggregates citizen observations into 250m ward hotspot clusters with Dark, Street, and Satellite map layers plus automated inspection route planning.
- **Open Civic Transparency Ledger** — Tracks public budgets across sectors, ranks Tamil Nadu districts on a live **District Transparency Leaderboard**, exports CSV reports, and verifies official document authenticity.
- **Bilingual AI Civic Helper** — Floating Tamil + English conversational assistant with Web Speech voice input to track codes (`MS-ROAD-001`), search district works, or guide issue reporting.

---

## Interface Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/overview.png" alt="MakkalSaantru Overview" />
      <br /><strong>Dark Cinematic Tamil Nadu Portal & Quick-Track Console</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/civic-map.png" alt="Civic Intelligence Heatmap" />
      <br /><strong>Geospatial Civic Heatmap, Hotspots & Dark/Street/Satellite Switcher</strong>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/open-ledger.png" alt="Open Transparency Ledger" />
      <br /><strong>Open Spend Ledger, Sector Donut Chart & District Leaderboard</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/qr-signboard.png" alt="Official QR Site Signboard" />
      <br /><strong>Printable Bilingual QR Project Signboard & Verification Code</strong>
    </td>
  </tr>
</table>

---

## Key Capabilities

| Module | Capabilities |
| :--- | :--- |
| **Citizen Portal (`/citizen`, `/citizen/report`)** | GPS-tagged civic issue reporting, photo & voice observations, interactive List/Map explorer, offline queue support, and instant bilingual PDF receipts. |
| **Public Case Tracker (`/track`)** | Zero-login live tracking by verification code (`MS-ROAD-001`, `MS-CIV-2026-...`) showing 4-stage resolution timelines, before/after comparison slider, and verification seals. |
| **Civic Intelligence Map (`/authority/civic-map`)** | Heatmap intensity, 250m hotspot clusters, area zones, accessible table view, Dark/Street/Satellite tile switcher, and smooth `flyTo` hotspot beacons. |
| **Authority & Route Planner (`/authority`, `/authority/inspection-routes`)** | Action priority queues, cross-department coordination, optimized multi-stop inspector field routes, and human milestone verdict controls. |
| **Open Ledger & Leaderboard (`/transparency`)** | Sector budget breakdown, interactive **Tamil Nadu District Transparency Leaderboard**, 1-click CSV export, and client-side document authenticity check. |
| **Admin & Security Console (`/admin`)** | Printable QR site signboards, department routing directory, tamper-evident audit logs, and live security event monitoring. |

---

## System Architecture

```mermaid
flowchart LR
  subgraph Client["React 18 + Vite + TypeScript (Bilingual EN / தமிழ்)"]
    UI["Dark/Light Glass UI\n& AI Civic Helper"]
    MAP["Leaflet Geospatial\nHeatmap & Route Map"]
    PDF["Bilingual PDF Receipts\n& QR Site Signboards"]
  end

  subgraph Server["Node.js + Express + TypeScript API"]
    AUTH["Role-Based Auth\n(Citizen / Contractor / Inspector / Admin)"]
    CIVIC["Civic Reporting,\nPriority & Hotspot Engine"]
    VERIFY["Evidence Integrity &\nAI Vision Assistance"]
    LEDGER["Open Transparency\n& Audit Trail"]
  end

  subgraph Data["Persistence & Storage"]
    DB[("Prisma ORM\nPostgreSQL / SQLite")]
    FILES["Verified Evidence\nUploads"]
  end

  UI --> AUTH
  MAP --> CIVIC
  PDF --> VERIFY
  AUTH --> DB
  CIVIC --> DB
  VERIFY --> FILES
  LEDGER --> DB
```

---

## Quick Start

### Prerequisites
- **Node.js 20+** and **npm 10+**

### 1. Clone & Install
```bash
git clone https://github.com/SKARUN2007/MakkalSaantru.git
cd MakkalSaantru
npm install
npm install --prefix server
npm install --prefix client
```

### 2. Configure Environment
```bash
cp .env.example server/.env
```

### 3. Run Locally
```bash
# Terminal 1 — Express API (http://localhost:5005)
npm run dev:server

# Terminal 2 — Vite React Client (http://localhost:5173)
npm run dev:client
```

### Role Portals
Use the **Sign In** page (`/login`) or press `⌘K` / `Ctrl+K` anywhere to switch between **Citizen**, **Contractor**, **Municipal Inspector**, and **Administrator** workspaces.

---

## Testing & Quality

```bash
# TypeScript type-check & production build (Server + Client)
npm run build

# Run full 13-suite, 94-test backend verification suite
npm test --prefix server
```

All builds and tests run automatically on every push and pull request via [GitHub Actions CI](.github/workflows/ci.yml).

---

## Production Deployment

### Docker (Single-Command Full Stack)
```bash
docker compose up --build -d
# App & API available on http://localhost:5005 with /api/health check
```

### Vercel (Frontend)
The `client/` directory includes [`client/vercel.json`](client/vercel.json) with SPA rewrites, API proxying, and security headers ready for instant deployment on Vercel.

---

## Contributing & Governance

- [Contributing Guide](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [MIT License](LICENSE)

<div align="center">
  <sub>Built with care for transparent civic governance across Tamil Nadu &bull; <strong>MakkalSaantru</strong></sub>
</div>
