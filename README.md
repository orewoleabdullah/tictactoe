# Tic-Tac-Toe — Bold Neo-Brutalist Edition

A self-contained, single-file Neo-Brutalist Tic-Tac-Toe web application featuring **Cross-Device Online Multiplayer (PeerJS / WebRTC)**, **Alpha-Beta Minimax AI**, **1080×1350 Live Match Screenshot Export**, geometric canvas confetti, and a procedural Web Audio soundtrack.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vanilla JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111)
![PeerJS WebRTC](https://img.shields.io/badge/PeerJS-WebRTC_P2P-0055FF?style=for-the-badge&labelColor=111111)
![Web Audio API](https://img.shields.io/badge/Web_Audio-Synthesized-2CEAA3?style=for-the-badge&labelColor=111111)
![License: MIT](https://img.shields.io/badge/License-MIT-FFD60A?style=for-the-badge&labelColor=111111)

---

## Overview & Visual Aesthetic

Designed strictly around **Modern Neo-Brutalism**—zero gradients, zero glassmorphism, and zero blur effects—the interface pairs high-contrast flat fills with crisp vector geometry and tactile micro-interactions:

- **Canvas Backdrop:** Solid warm yellow (`#FFD60A`) accented with a repeating geometric SVG dot pattern (`#E5BE00`).
- **Board & Cards:** Crisp off-white (`#FAF9F6`) board and pure white (`#FFFFFF`) panels/score cards framed by thick jet-black borders (`4px` / `3px solid #111111`) and hard, unblurred offset drop shadows (`8px 8px 0px #111111`, `6px 6px 0px #111111`, and `4px 4px 0px #111111`).
- **Player Palette:** Electric Cobalt Blue (`#0055FF`) for **X**, Coral Red (`#FF3B30`) for **O**, Mint Green (`#2CEAA3`) for winning highlights and primary actions, and warm cream (`#FFF5B8`) for hover previews.
- **Typography:** [`Bricolage Grotesque`](https://fonts.google.com/specimen/Bricolage+Grotesque) for bold geometric UI text and [`JetBrains Mono`](https://fonts.google.com/specimen/JetBrains+Mono) with `tabular-nums` for room codes and score counters (with system font fallbacks).

![Game Preview](./public/og-image.png)

---

## Key Features

### 1. Game Modes
- **PvP (Local):** Classic 2-player pass-and-play on a single device with active turn highlighting.
- **AI (Easy):** Opportunistic opponent with a `320ms` response delay—takes immediate wins ~70% of the time, blocks immediate threats ~45% of the time, and otherwise chooses a valid square at random.
- **AI (Unbeatable):** Powered by **Minimax with alpha-beta pruning**, depth-weighted evaluation (`10 - depth` / `depth - 10`), an instant center-square opening heuristic, and a `400ms` simulated thinking delay (`AI is thinking...`).
- **Online PvP (Cross-Device WebRTC):** Serverless peer-to-peer multiplayer over WebRTC using **PeerJS (`v1.5.4`)** and Google/Twilio STUN servers—no backend database or login required:
  - **Host Room (`X`):** Generates a collision-namespaced (`tttnb-v1-`) 5-character uppercase room code (e.g., `YEL42`) with **Copy Code** and **Copy Invite Link** (`?room=CODE`) buttons.
  - **Join Room (`O`):** Enter a 5-character room code (auto-uppercased) or open a shared `?room=CODE` link to switch into **Online PvP** and connect automatically.
  - **Turn Locking & Real-Time Sync:** Host is locked to `X` and Guest to `O`. Board clicks and hover ghost previews are disabled while waiting (`"Opponent's Turn..."`). Moves, alternating-starter **New Round** resets, **Reset Scores**, and clean departures sync via JSON DataConnections.
  - **Quick Emotes:** Connected players can send `👏`, `🔥`, or `😅` reactions, popping a crisp side-by-side Neo-Brutalist badge (`Opponent 🔥`) next to the status indicator.
  - **Resilient Fallback:** Handles invalid/expired room codes, opponent disconnects, and offline environments gracefully so local PvP and AI modes always remain playable.

### 2. Live Match Screenshot Export (`1080×1350` PNG)
- **`📸 Save Screenshot` Button:** Sits alongside **New Round** and **Reset Scores**, and expands prominently across the action row whenever a match ends in victory or draw.
- **Pixel-Accurate Canvas Render (`captureGameScreenshot()`):** Generates a crisp `1080×1350` `.png` (`tic-tac-toe-match-[timestamp].png`) directly from the live game state—zero external libraries—capturing:
  1. Solid `#FFD60A` background with `#E5BE00` geometric dot pattern.
  2. `"TIC-TAC-TOE"` header and active mode pill (`PVP (LOCAL)`, `VS AI (EASY)`, `VS AI (UNBEATABLE)`, or `ONLINE PVP • ROOM: CODE`).
  3. Live turn or match outcome status pill in its active Cobalt Blue, Coral Red, Mint Green, or White theme.
  4. Exact `3×3` board state with all placed `X` and `O` marks, winning `#2CEAA3` cell highlights, dimmed non-winning pieces, and the thick `#111111` winning strike-through bar.
  5. Live `X WINS`, `DRAWS`, and `O WINS` scoreboard cards.
  6. Crisp monospace footer watermark (`PLAYED ON TIC-TAC-TOE`).
- **Tactile Feedback:** Triggers a synthesized camera-shutter sound effect (respecting SFX mute) and flashes `"Saved!"` on the button.

### 3. Procedural Web Audio Engine
All sound effects and background music are synthesized live in the browser via the native `AudioContext` API—no `.mp3` or `.wav` assets required:

- **Arcade Sound Effects:**
  - **X Placement:** Crisp square-wave pop (`620Hz → 940Hz`).
  - **O Placement:** Deeper triangle-wave thud (`260Hz → 115Hz`).
  - **Victory:** 4-note retro square-wave arpeggio (`C5 → E5 → G5 → C6`).
  - **Draw:** Low double-tone triangle cue (`220Hz → 196Hz`, `174.61Hz → 146.83Hz`).
  - **UI Click & Camera Shutter:** Crisp square click (`500Hz → 620Hz`) and dual-burst mechanical shutter synth (`1450Hz → 380Hz`, `920Hz → 240Hz`).
- **Procedural Lo-Fi Background Music:**
  - Relaxed **88 BPM** lookahead-scheduled 4-bar chord loop (`Fmaj7 → Em7 → Dm7 → Cmaj7`).
  - **Layered Synthesis:** Warm sine + triangle Rhodes pad (`800Hz` low-pass `BiquadFilterNode`), sparse triangle pluck melody (`1450Hz` low-pass filter with alternate-loop variation), and soft sine sub-bass pulse (`F2 → E2 → D2 → C2`) on beat 1 of each bar.
  - **Mixing & Ducking:** Runs at `15%` (`0.15`) master gain, unlocks cleanly on the first user interaction for autoplay compliance, and automatically ducks by `50%` (`0.075`) for `1.5s` during the victory fanfare.
- **Independent Controls & Keyboard Shortcuts:** Corner toggles for **Music (`M`)** with `300ms` fade-in/out and **SFX (`S`)**, plus **`R`** to start a new round.

### 4. Juice, Accessibility & Social Metadata
- **Animated SVG Marks:** Sequential `stroke-dashoffset` line drawing on **X** (`cubic-bezier(0.34, 1.56, 0.64, 1)` spring ease) and smooth circular drawing on **O**, honoring `prefers-reduced-motion`.
- **Ghost Hover Previews:** Hovering or focusing an interactive empty cell tints it `#FFF5B8` and previews the current player's symbol.
- **Victory Celebration:** Highlights winning squares in `#2CEAA3`, strikes a `14px` `#111111` SVG line across the win, dims non-winning pieces, and bursts flat geometric confetti (`#111111`, `#FFFFFF`, `#0055FF`, `#FF3B30`) onto a full-screen `<canvas>`.
- **SEO, Favicon & Open Graph Assets:** Includes an inline `64×64` SVG favicon, dynamically generated `180×180` Apple Touch Icon, `1200×630` Open Graph / Twitter Card image (`public/og-image.png` + `generateOgImageDataUrl()` with `?og=1` preview modal), `public/robots.txt`, and Schema.org `WebApplication` JSON-LD.

---

## Tech Stack & Architecture

The playable application lives inside a self-contained `index.html` organized into modular IIFE subsystems, backed by pure TypeScript unit tests in `src/game/`:

| Module | Responsibility |
| :--- | :--- |
| **CSS Design Tokens** | Flat Neo-Brutalist palette, hard borders/shadows, responsive layout (`1440px` desktop & `390px` mobile), and `@keyframes` SVG animations |
| **`AudioEngine`** | Shared `AudioContext`, 88 BPM lookahead scheduler, pad/pluck/sub-bass voices, move/win/draw/click/shutter SFX, 300ms fades, and victory ducking |
| **`ConfettiSystem`** | Full-viewport 2D `<canvas>` particle emitter for flat geometric victory confetti |
| **`GameEngine`** | Pure win/draw evaluation, `chooseEasyMove()`, and alpha-beta `minimax()` solver (`chooseUnbeatableMove()`) |
| **`OnlineManager`** | PeerJS WebRTC room lifecycle (`createRoom`, `joinRoom`, `leaveRoom`), `?room=CODE` auto-join, JSON message handling, and offline resilience |
| **DOM Renderer & State** | Accessible `<button>` grid (`aria-label`, `aria-pressed`, `role="status"`), score tracking, quick emotes, and keyboard shortcuts (`M`, `S`, `R`) |
| **`BrandAssets`** | Offscreen `<canvas>` generators for `180×180` Apple Touch Icon, `1200×630` OG share PNG, and `1080×1350` live `captureGameScreenshot()` export |

---

## Getting Started, Testing & Deployment

### Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Run Unit Tests & Build Checks

```bash
npm test          # Runs Node test suite via tsx (src/game/engine.test.ts)
npm run lint      # Type-checks TypeScript sources (tsc --noEmit)
npm run build     # Builds production bundle into dist/
```

### Deploy to Vercel

Import the repository in Vercel. The included `vercel.json` and Vite build plugin (`inject-og-origin`) handle framework configuration and production OG origin injection automatically (`SITE_URL` / `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`):

- Build command: `npm run build`
- Output directory: `dist`
- Framework: Vite

You can also deploy from the CLI:

```bash
npm install -g vercel
vercel
vercel --prod
```

---

## Project Structure & Customization

### Project Structure
```text
.
├── index.html               # Complete single-file web app (HTML, CSS, JS, PeerJS, Web Audio, Canvas tools)
├── public/
│   ├── og-image.png         # Static 1200x630 Open Graph / Twitter Card image
│   └── robots.txt           # Search crawler directives
├── src/game/
│   ├── engine.ts            # Extracted pure game rules, Minimax AI, and online state helpers
│   └── engine.test.ts       # Node unit tests (node:test) for rules, AI, and online validation
├── package.json             # Dev/build/test scripts
├── vite.config.ts           # Vite config + production OG origin injector
├── vercel.json              # Vercel deployment & security headers config
└── README.md                # Project documentation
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
- **Online Room Namespace** — Customize the PeerJS ID prefix inside `index.html` and `src/game/engine.ts`:
  ```js
  const ROOM_NAMESPACE = 'tttnb-v1-';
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
