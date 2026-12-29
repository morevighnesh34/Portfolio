# Vighnesh More — Interactive Portfolio

Personal engineering portfolio styled as an industrial drafting console with interactive ASCII schematics, live project simulators, real DSA telemetry, an algorithm sandbox, and an embedded terminal shell.

**Live site:** https://morevighnesh34.github.io/Portfolio/

## Highlights

- **Interactive Hero Schematics:** `TOPOLOGY` packet map, `MUMBAI_LINE` transit schematic, and pointer-reactive pure-ASCII 3D wireframe mesh (`no WebGL`).
- **5 Shipped Project Dossiers with Live Simulators:**
  - **HandSign** — 4-state confidence gate fader + sentence buffer & Web Speech TTS.
  - **ReelPilot** — `AccessibilityService` binding state machine + voice-command swipe viewport.
  - **API Rate-Limiter & Monitor** — working sliding-window HTTP `200`/`429` limiter with live `Retry-After` countdown and unblock control.
  - **QueryBee** — embed-to-Dialogflow request trace console.
  - **CPU Process Scheduler** — interactive Gantt chart simulator for FCFS (`ArrayDeque`), Non-preemptive Priority (`PriorityQueue`), and Round Robin (`CircularQueue`).
- **DSA Telemetry & Algorithm Lab:**
  - Verified LeetCode (`Vighnesh1234`) stats, real 58-day activity heatmap, filterable topic bars, and recent accepted submissions.
  - Verified Codeforces (`iLikeBiryani`) log with live API sync button and tag filtering.
  - Interactive **Algorithm Lab**: Binary Search stepper, clickable BFS shortest-path maze, and Lomuto Quicksort visualizer.
- **Interactive Shell (`~/vighnesh`) & `Ctrl+K` Command Palette:** `Tab` autocomplete, `↑↓` history, theme switching (`Console Dark` / `Blueprint Paper`), tactile Web Audio switch clicks, and clean PDF/TXT resume export.

## Local Development

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run build
npm run lint
```

## Deployment

Automatically built and deployed to GitHub Pages via `.github/workflows/deploy.yml` on every push to `main`.
