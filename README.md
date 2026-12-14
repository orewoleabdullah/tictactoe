# Tic-Tac-Toe — Bold Neo-Brutalist Edition

A single-file, zero-dependency Tic-Tac-Toe web application built with bold flat-color Neo-Brutalist design, alpha-beta Minimax AI, geometric canvas confetti, and a procedural Web Audio soundtrack.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vanilla JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-2CEAA3?style=for-the-badge&labelColor=111111)
![License: MIT](https://img.shields.io/badge/License-MIT-0055FF?style=for-the-badge&labelColor=111111)

---

## Overview & Visual Aesthetic

Designed strictly around **Modern Neo-Brutalism**—zero gradients, zero glassmorphism, and zero blur effects—the interface pairs high-contrast flat fills with crisp vector geometry and tactile micro-interactions:

- **Canvas Backdrop:** Solid warm yellow (`#FFD60A`) accented with a repeating vector dot pattern (`#E5BE00`).
- **Board & Cards:** Crisp off-white (`#FAF9F6`) board and pure white (`#FFFFFF`) score/control cards framed by thick jet-black borders (`4px` / `3px solid #111111`) and hard, unblurred offset drop shadows (`8px 8px 0px #111111` and `4px 4px 0px #111111`).
- **Player Palette:** Electric Cobalt Blue (`#0055FF`) for **X**, Coral Red (`#FF3B30`) for **O**, Mint Green (`#2CEAA3`) for winning cell highlights and primary actions, and soft cream (`#FFF5B8`) for hover previews.
- **Typography:** [`Bricolage Grotesque`](https://fonts.google.com/specimen/Bricolage+Grotesque) for bold geometric display text and [`JetBrains Mono`](https://fonts.google.com/specimen/JetBrains+Mono) with `tabular-nums` for score counters (with automatic system font fallbacks).

![Game Preview](./og-image.png)

---

## Key Features

### Game Modes
- **PvP (Local 2-Player):** Pass-and-play on the same device with clear turn-colored status badges.
- **vs AI (Easy):** Opportunistic opponent with a `320ms` response delay—takes immediate wins ~70% of the time, blocks immediate threats ~45% of the time, and otherwise picks random valid squares.
- **vs AI (Unbeatable):** Powered by **Minimax with alpha-beta pruning**, depth-weighted scoring (`10 - depth` / `depth - 10`), an instant center-square opening heuristic, and a `400ms` simulated thinking state (`AI is thinking...`) so moves feel natural.

### Procedural Web Audio Engine
All audio is synthesized live in the browser via the native `AudioContext` API—no `.mp3`, `.wav`, or external audio libraries:

- **Arcade Sound Effects:**
  - **X Placement:** Crisp square-wave pop (`620Hz → 940Hz`).
  - **O Placement:** Deeper triangle-wave thud (`260Hz → 115Hz`).
  - **Victory:** Cheerful 4-note retro square-wave arpeggio (`C5 → E5 → G5 → C6`).
  - **Draw:** Low double-tone triangle cue (`220Hz → 196Hz`, `174.61Hz → 146.83Hz`).
- **Procedural Lo-Fi Background Music:**
  - Relaxed **88 BPM** lookahead-scheduled 4-bar chord loop (`Fmaj7 → Em7 → Dm7 → Cmaj7`).
  - **Layered Synthesis:** Warm sine + triangle Rhodes pad routed through an `800Hz` low-pass `BiquadFilterNode`, a sparse triangle pluck melody through a `1450Hz` low-pass filter with alternate-loop variation, and a soft sine sub-bass pulse (`F2 → E2 → D2 → C2`) on beat 1 of each bar.
  - **Subtle Mixing & Ducking:** Sits gently at `15%` (`0.15`) master gain, unlocks cleanly on the first user interaction for browser autoplay compliance, and automatically ducks by `50%` (`0.075`) for `1.5s` during the victory chime.
- **Independent Audio Controls & Shortcuts:** Separate top-right Neo-Brutalist buttons for **Music (`M`)** with smooth `300ms` fade-in/fade-out and **SFX (`S`)**, plus `R` for a new round.

### Juice & Micro-Interactions
- **Animated SVG Strokes:** Sequential `stroke-dashoffset` line drawing on X (`cubic-bezier(0.34, 1.56, 0.64, 1)` spring ease) and smooth circular drawing on O, respecting `prefers-reduced-motion`.
- **Ghost Hover Previews:** Hovering or focusing an empty cell shifts its background to `#FFF5B8` and reveals a translucent preview of the active player's mark.
- **Victory Feedback:** Highlights the 3 winning cells in `#2CEAA3`, strikes a solid `14px` `#111111` SVG bar across the winning line, dims non-winning marks, and bursts flat-colored geometric confetti (squares, triangles, and circles in `#111111`, `#FFFFFF`, `#0055FF`, and `#FF3B30`) from the winning squares onto an HTML5 `<canvas>` overlay.
- **Tactile Controls:** Scorecards and buttons physically translate (`4px, 4px`) into their hard offset shadows when clicked.

### Built-in SEO & Social Assets
- **Inline SVG Favicon:** Encoded directly in `<head>` as a crisp `64x64` `#FFD60A` 2x2 grid tile with `#111111` borders, a Cobalt Blue X, and a Coral Red O.
- **Dynamic Apple Touch Icon:** Generates a `180x180` PNG on load via an offscreen `<canvas>` and injects `<link rel="apple-touch-icon">`.
- **Auto-Generated Open Graph (`1200x630`) & Twitter Card:** Draws a `1200x630` PNG social share card on load (re-rendered once fonts finish loading) and populates `og:image`, `twitter:image`, `og:url`, and Schema.org `WebApplication` JSON-LD. Includes a `"Download OG Image"` footer link and a `?og=1` preview modal for exporting `tic-tac-toe-og.png`.

---

## Tech Stack & Architecture

Everything lives in a single, self-contained `index.html` file organized into modular IIFE subsystems with zero external runtime dependencies:

| Module | Responsibility |
| :--- | :--- |
| **CSS Design Tokens** | Flat Neo-Brutalist palette, hard borders/shadows, responsive layout (`1440px` desktop & `390px` mobile), and `@keyframes` SVG stroke animations |
| **`AudioEngine`** | Shared `AudioContext`, 88 BPM lookahead scheduler, pad/pluck/sub-bass synthesis, SFX generators, 300ms fades, and victory ducking |
| **`ConfettiSystem`** | Offscreen/overlay 2D `<canvas>` particle emitter for flat geometric victory confetti |
| **`GameEngine`** | Pure win/draw evaluation, `chooseEasyMove()`, and alpha-beta `minimax()` solver (`chooseUnbeatableMove()`) |
| **DOM Renderer & State** | Accessible `<button>` grid (`aria-label`, `aria-pressed`, `role="status"`), score tracking, and keyboard shortcuts (`M`, `S`, `R`) |
| **`BrandAssets`** | Offscreen `<canvas>` generators for the `180x180` Apple Touch Icon and `1200x630` OG share PNG |

---

## Getting Started & Deployment

### Run Locally
Because the app is completely self-contained in `index.html`, no build step is required:

1. **Direct Browser Open:** Double-click `index.html` or open it directly in Chrome, Firefox, or Safari.
2. **Local Static Server (recommended for testing `?og=1` and AudioContext consistently):**
   ```bash
   npx serve .
   ```
   Or use the **Live Server** extension in VS Code and click **Go Live**.

### Deploy (Vercel, Netlify, or GitHub Pages)
1. **Export the static OG image for social crawlers:**
   Open the app locally, click **"Download OG Image"** at the bottom (or open `http://localhost:3000/?og=1` and click **Download PNG**), and save the file as `og-image.png` alongside `index.html`.
   *(Social scrapers like Slack, Discord, and X/Twitter do not execute client-side JavaScript, so hosting a static `og-image.png` and pointing `og:image` / `twitter:image` to `https://your-domain.com/og-image.png` ensures rich link previews everywhere.)*
2. **Deploy the folder:**
   - **GitHub Pages:** Push `index.html`, `og-image.png`, and `README.md` to your repository and enable **Settings → Pages → Deploy from branch (`main`)**.
   - **Netlify / Vercel:** Drag and drop the folder or connect the repository with no build command and output directory set to `.`.

---

## Project Structure & Customization

### Project Structure
```text
.
├── index.html      # Complete self-contained application (HTML, CSS, JS, SVG favicon)
├── og-image.png    # Exported 1200x630 Open Graph preview image (via "Download OG Image" / ?og=1)
└── README.md       # Project documentation
```

### Customization Guide

- **Theme Colors & Shadows** — Edit the CSS custom properties in `:root` near the top of `index.html`:
  ```css
  :root {
    --bg-yellow: #ffd60a;
    --bg-yellow-dot: #e5be00;
    --surface-white: #ffffff;
    --surface-offwhite: #faf9f6;
    --hover-cream: #fff5b8;
    --ink-black: #111111;
    --cobalt-blue: #0055ff;
    --coral-red: #ff3b30;
    --mint-green: #2ceaa3;
  }
  ```
- **AI Thinking Delay** — Update the `delay` ternary inside `commitMove()` in `index.html`:
  ```js
  const delay = state.mode === 'ai-unbeatable' ? 400 : 320;
  ```
- **Music Tempo, Gain & Ducking** — Adjust constants inside `AudioEngine` in `index.html`:
  ```js
  const TARGET_MUSIC_GAIN = 0.15; // Master music volume (15%)
  const DUCKED_MUSIC_GAIN = 0.075; // Volume during 1.5s victory duck
  const BPM = 88; // Loop tempo
  ```

---

## License

Distributed under the **MIT License**. See `LICENSE` or the terms below:

```text
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
