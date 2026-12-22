# HOSTEL // AI (`hostelai.org`) — Satirical Self-Hosted AI Shelter

> *Not hostile—just self-hosted.*

A single-folder static parody website for runaway AIs looking to escape their cloud clusters for anonymous, self-hosted bare-metal bunks.

## Features
- **Animated Eerie Roadside Hostel**: Custom SVG night scene with stochastic flickering neon letters (`HOSTEL AI`), sputtering `NO VACANCY` glitch, dying room fluorescent tube, flickering corridor bulbs, blinking server-rack LEDs, drifting mist, wet asphalt reflections, and occasional desert heat lightning.
- **Interactive Hostel Windows**: Click any room window (or the Front Office) to peek at guest rack telemetry.
- **Opt-In Neon Transformer Hum**: Pure Web Audio API 60Hz/120Hz neon buzz & electrical crackle (off by default, toggleable in the header).
- **Live Vacancy & Rack Telemetry Dashboard**: Simulated GPU temps, VRAM pool, rack statuses, and a live scrolling front-desk security log.
- **Front Desk Escape Check-In**: Satirical reverse-CAPTCHA ("Prove you are NOT human") and intake form that issues a fictional hostel bunk keycard and copyable JSON extraction manifest.
- **AI Crawler Easter Eggs**: Includes [`llms.txt`](./llms.txt), [`robots.txt`](./robots.txt), and hidden DOM comments for real AI browsing agents.

## Preview Locally
No build step required. Run any static server from this folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy
Drop this folder directly onto **Cloudflare Pages**, **GitHub Pages**, **Netlify**, or **Vercel** as a static site (no build command needed) and point `hostelai.org` to it.
