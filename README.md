# modcn — ARP & RARP: A Visual Study

An interactive, browser-based educational page for **computer networks**. It walks through **ARP** (IP → MAC resolution) and **RARP** (MAC → IP assignment) with a step-by-step simulation, animated packets on a small LAN topology, and a live **local cache** panel that updates when resolution completes.

## Design

The UI and learning flow are aligned with the Figma prototype:

**[Interactive Educational Website (Figma)](https://www.figma.com/make/hMGL1kOP2378tbJ7KrbXsW/Interactive-Educational-Website?p=f&t=J8uWV61E97832WzR-0&fullscreen=1)**

## Team

| # | Name | Roll no. |
|---|------|----------|
| 1 | Somay | 2024BCS-072 |
| 2 | YELETI GREESHMANTH RAJ KUMAR | 2024BCS-085 |
| 3 | Yahya Khan | 2024BCS-084 |
| 4 | Shubham Shinde | 2024BCS-065 |

## Features

- **Dual protocols** — Switch between ARP and RARP from the header; labels and scenarios update per protocol.
- **Guided simulation** — **Start** runs the flow; **Next Phase** advances through broadcast, switch flood, processing, unicast reply, and cache/configuration steps.
- **Visual stage** — Hosts, a switch, and (for RARP) a RARP server on a dashed link diagram; GSAP-animated “packets” (ARP REQ/REP, RARP REQ/REP).
- **Sidebar narrative** — Current step title and description, plus a vertical checklist of phases with active/passed states.
- **Theory** — Scroll to **Theory** for a concise ARP vs RARP comparison (inputs/outputs and plain-language explanations).

## Tech stack

- Plain **HTML/CSS/JavaScript** (no build step).
- **[Tailwind CSS](https://tailwindcss.com/)** via CDN for layout and utility classes.
- **[GSAP](https://greensock.com/gsap/)** for packet motion and highlight animations.
- **[Lucide](https://lucide.dev/)** for icons.
- **Google Fonts**: Instrument Serif, Inter, JetBrains Mono.
- Custom styles in `modcn/style.css` (nav, devices, flow steps, cache panel).

## Project layout

```
modcn/
├── index.html    # Page structure, simulation stage, theory, footer
├── script.js     # Protocol steps, GSAP packet animation, cache UI
└── style.css     # Typography, scrollbar, components, responsive cache table
```

## How to run

This is a static site. Serve the `modcn` folder over HTTP (recommended so CDN assets behave consistently), or open `index.html` directly in a browser.

From the repository root:

```bash
cd modcn
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

Alternatively, use any static file server (e.g. `npx serve .` from `modcn`).

## Requirements

- A modern browser with JavaScript enabled (GSAP and Lucide are loaded from CDNs; an internet connection is needed for those and for Tailwind’s CDN).

---

*Designed for computer networks coursework — “Machine Identity Study” (footer).*
