---
name: City Simulator Project Overview
description: Science museum interactive 3D city simulator - 24 variables across 3 engineering domains, offline kiosk deployment, Vite+React+Three.js stack
type: project
---

City Simulator is a science museum exhibition interactive 3D city simulator.

**Core concept**: Visitors manipulate 24 parameters (8 urban + 8 architecture + 8 environment engineering) via sliders/buttons and see real-time 3D city changes + KPI dashboard updates.

**Key constraints**:
- Offline-only (museum kiosk, no internet)
- Static SPA deployment (no server required)
- 60fps 3D, <50ms UI response, <200ms 3D response
- Bundle <5MB, 3D assets <30MB

**Tech stack decided (2026-03-30)**:
- Vite 6 + React 19 + TypeScript 5.7
- Three.js r170+ via React Three Fiber 9
- Zustand 5 for state management
- Chart.js 4 for dashboard
- Tailwind CSS 4 + shadcn/ui
- Web Worker for simulation engine separation

**Why:** Museum kiosk requires zero-server offline deployment. Next.js SSR overhead unnecessary. Zustand chosen over Redux (lighter) and Jotai (single store better for 24-variable simulation).

**How to apply:** All implementation should follow the static SPA pattern. No API calls, no server dependencies. Data in JSON files for easy maintenance by non-developers.
