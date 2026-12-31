<p align="center">
  <a href="https://clashlex.github.io/VanillaBits/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./assets/logo.svg" />
      <img src="./assets/logo.svg" alt="VanillaBits logo" width="84" height="84" />
    </picture>
  </a>
</p>

<h1 align="center">VanillaBits</h1>

<p align="center">
  <strong>Buttoned tactile hardware craft for the open web.</strong><br />
  46 zero-dependency UI components built with plain HTML, CSS, and native ES modules — no framework, no bundler, no build step.
</p>

<p align="center">
  <a href="https://clashlex.github.io/VanillaBits/"><img src="https://img.shields.io/badge/Live_Demo-Launch_Playground-f0522f?style=flat-square&logoColor=white" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/Components-46-1b1c1f?style=flat-square" alt="46 Components" />
  <img src="https://img.shields.io/badge/Dependencies-0-1b1c1f?style=flat-square" alt="0 Dependencies" />
  <img src="https://img.shields.io/badge/Modules-Native_ESM-1b1c1f?style=flat-square" alt="Native ESM" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-1b1c1f?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://clashlex.github.io/VanillaBits/"><strong>Explore the Live Playground →</strong></a>
  &nbsp;·&nbsp;
  <a href="#why-vanillabits">Why VanillaBits</a>
  &nbsp;·&nbsp;
  <a href="#component-catalog">Component Catalog</a>
  &nbsp;·&nbsp;
  <a href="#local-development">Local Development</a>
  &nbsp;·&nbsp;
  <a href="#license">License</a>
</p>

<p align="center">
  <a href="https://clashlex.github.io/VanillaBits/"><img src="./assets/preview.svg" alt="VanillaBits interactive hardware component preview" width="840" /></a>
</p>

---

## Why VanillaBits

1. **Copy, Paste, Done — Even on Static HTML** — Drop a rotary knob, mechanical odometer, or radar sweep into WordPress, Django, Laravel, Go, or a plain `index.html` in 30 seconds. No `npm install`, no React, no Tailwind config, and no bundler required.
2. **Tactile & Multisensory Craft** — Most UI libraries stop at flat hover states. Every VanillaBits control pairs physical hardware aesthetics with a **procedural Web Audio API synthesizer** (zero `.mp3` downloads) and damped spring, pendulum, and canvas physics.
3. **Copy for AI & Open Standards** — Every playground view ships with a one-click **Copy for AI** snippet written in clean native HTML, CSS, and ES modules so LLMs can read, adapt, and integrate components cleanly without hallucinating outdated framework APIs.

---

## Highlights

- **Buttoned Tactile Craft** — Warm platinum and white machined surfaces, deep graphite ink, vermilion specular bevels, and precision hardware controls. Toggle dark/light stage polarity and cycle `Dots`, `Grid`, or `Solid` stage surfaces on any component.
- **Zero-Build Native ESM** — Pure standards-based HTML, CSS, and ES modules with zero runtime dependencies and zero build pipeline. Every component's JS module and stylesheet is lazy-loaded on demand via `import.meta.url`.
- **Procedural Web Audio Foley** — Synthesized keycap clicks, rotary detents, switch snaps, pull-cord rattles, and paper tears generated on the fly with the Web Audio API, paired with a global hardware `Sound` switch and live status LED.
- **Live Playground & Complete Copy-Pasteable Snippets** — Inspect every component at **Desktop**, **Tablet (`768px`)**, or **Mobile (`375px`)** stage widths, pop into fullscreen preview, tweak live interactive props, bookmark favorites, and copy standalone HTML/CSS/JS or a formatted **Copy for AI** bundle in one click.
- **Keyboard-First UX** — Navigate the entire library without leaving the keyboard:
  - <kbd>⌘K</kbd> / <kbd>Ctrl</kbd>+<kbd>K</kbd> — Open the Command Palette (jump to components or run stage/clipboard actions)
  - <kbd>/</kbd> — Focus sidebar search
  - <kbd>[</kbd> / <kbd>]</kbd> or <kbd>↑</kbd> / <kbd>↓</kbd> — Step through previous / next components
  - <kbd>?</kbd> — Toggle the keyboard shortcuts legend
  - <kbd>Esc</kbd> — Dismiss dialogs and mobile drawers
- **Responsive, Accessible & Reduced-Motion Aware** — Fluid mobile-to-desktop shell with CSS Container Queries inside the preview stage, semantic `<dialog>` modals, focus-visible outlines, ARIA live regions, and `prefers-reduced-motion` support.

---

## Component Catalog

Every component has a permanent deep-link to its live interactive stage and copy-pasteable source on [GitHub Pages](https://clashlex.github.io/VanillaBits/):

### Buttons & Controls (12)

| Component | Description | Live Demo |
| :--- | :--- | :--- |
| **Cat-Ear Buttons** | Tactile cat-ear silhouettes with metallic rim glint and spring press physics | [`#cat-ear-buttons`](https://clashlex.github.io/VanillaBits/#cat-ear-buttons) |
| **Dropdown Menu** | Tactile popover dropdown with keyboard navigation, searchable filtering, and ARIA semantics | [`#dropdown`](https://clashlex.github.io/VanillaBits/#dropdown) |
| **Elastic Slider** | Custom `<elastic-slider>` web component with rubber overscroll stretch, tooltip readout, and click-to-jump | [`#elastic-slider`](https://clashlex.github.io/VanillaBits/#elastic-slider) |
| **Hold to Confirm** | Long-press destructive action button with radial/wipe progress fill | [`#hold-to-confirm`](https://clashlex.github.io/VanillaBits/#hold-to-confirm) |
| **Magnetic Button** | Pointer-attracted tactile button with damped return spring | [`#magnetic-button`](https://clashlex.github.io/VanillaBits/#magnetic-button) |
| **Mechanical Keys** | 3D sculpted hardware keycap deck with press travel and audio foley | [`#mechanical-keys`](https://clashlex.github.io/VanillaBits/#mechanical-keys) |
| **Option Wheel** | Knurled camera-exposure thumbwheel for scrubbing numbers or options with crisp tick detents | [`#option-wheel`](https://clashlex.github.io/VanillaBits/#option-wheel) |
| **Pull-Cord Switch** | Physical beaded cord with spring pendulum physics, metallic rattle foley, and state toggle | [`#pull-cord-switch`](https://clashlex.github.io/VanillaBits/#pull-cord-switch) |
| **Radial Launcher** | Custom `<radial-launcher>` circular pie menu with smooth sector tracking | [`#radial-launcher`](https://clashlex.github.io/VanillaBits/#radial-launcher) |
| **Rotary Knob** | Machined aluminum detent encoder with LED arc readout and tick audio | [`#rotary-knob`](https://clashlex.github.io/VanillaBits/#rotary-knob) |
| **Slide to Commit** | Machined horizontal track with a knurled drag thumb to confirm high-stakes actions | [`#slide-to-commit`](https://clashlex.github.io/VanillaBits/#slide-to-commit) |
| **Toggle Bank** | 4-rocker + 4-DIP switch hardware bank with live binary/hex LED telemetry | [`#toggle-bank`](https://clashlex.github.io/VanillaBits/#toggle-bank) |

### Cards & Tactile (12)

| Component | Description | Live Demo |
| :--- | :--- | :--- |
| **Border Beam** | Luminous perimeter light trace animating cleanly along card edges | [`#border-beam`](https://clashlex.github.io/VanillaBits/#border-beam) |
| **Brutal Deck** | Draggable stacked card deck with crisp spring flick and cycle physics | [`#brutal-deck`](https://clashlex.github.io/VanillaBits/#brutal-deck) |
| **Evervault Card** | Pointer-masked dynamic cipher matrix surface with radial reveal | [`#evervault-card`](https://clashlex.github.io/VanillaBits/#evervault-card) |
| **Fridge Magnets** | Draggable glossy magnet tiles on a brushed steel surface | [`#fridge-magnets`](https://clashlex.github.io/VanillaBits/#fridge-magnets) |
| **Ink Signature Pad** | Velocity-sensitive fountain-pen canvas pad with interactive drawing and self-drawing playback | [`#ink-signature-pad`](https://clashlex.github.io/VanillaBits/#ink-signature-pad) |
| **Linen Postcard** | Ruled cotton stationery card with interactive stamp and postmark seal | [`#linen-postcard`](https://clashlex.github.io/VanillaBits/#linen-postcard) |
| **Pin Screen** | Grid of metallic canvas pins rising in 3D relief to trace text or follow the pointer | [`#pin-screen`](https://clashlex.github.io/VanillaBits/#pin-screen) |
| **Postage Stamps** | Perforated scalloped philatelic cards with ink postmark detailing | [`#postage-stamps`](https://clashlex.github.io/VanillaBits/#postage-stamps) |
| **Scratch-Off Ticket** | Interactive canvas metallic foil scratch card with instant prize reveal | [`#scratch-ticket`](https://clashlex.github.io/VanillaBits/#scratch-ticket) |
| **Spotlight Card** | Proximity-tracked glow beam highlighting card borders and surfaces | [`#spotlight-card`](https://clashlex.github.io/VanillaBits/#spotlight-card) |
| **Tear-Off Ticket** | Perforated voucher stub dragged along its dotted line with synthesized paper-rip audio | [`#tear-off-ticket`](https://clashlex.github.io/VanillaBits/#tear-off-ticket) |
| **Tilted Card** | 3D perspective card with specular glare, depth shadow, and floating tooltip | [`#tilted-card`](https://clashlex.github.io/VanillaBits/#tilted-card) |

### Displays & Motion (12)

| Component | Description | Live Demo |
| :--- | :--- | :--- |
| **Analog VU Meter** | Spring-damped needle gauge with peak clip LED and Web Audio telemetry *(default view)* | [`#vu-meter`](https://clashlex.github.io/VanillaBits/#vu-meter) |
| **Comparison Slider** | Before-and-after split divider with a machined aluminum grip handle and tick audio | [`#comparison-slider`](https://clashlex.github.io/VanillaBits/#comparison-slider) |
| **Dynamic Island** | Fluid morphing pill surface expanding across compact and live activity states | [`#dynamic-island`](https://clashlex.github.io/VanillaBits/#dynamic-island) |
| **Flip-Dot Display** | Electromechanical canvas dot-matrix board supporting live drawing and waves | [`#flip-dot-display`](https://clashlex.github.io/VanillaBits/#flip-dot-display) |
| **Glass Lens** | Real-time optical refraction magnifier lens tracking pointer movement | [`#glass-lens`](https://clashlex.github.io/VanillaBits/#glass-lens) |
| **Infinite Marquee** | Seamless hardware-accelerated ticker loop with pause-on-hover control | [`#infinite-marquee`](https://clashlex.github.io/VanillaBits/#infinite-marquee) |
| **Magnification Dock** | Spring-physics icon dock with Hardware, Glass, and Obsidian surfaces and smooth cosine magnification | [`#magnification-dock`](https://clashlex.github.io/VanillaBits/#magnification-dock) |
| **Mechanical Odometer** | Rolling-drum / Nixie-inspired numeric counter with physical digit advance physics | [`#mechanical-odometer`](https://clashlex.github.io/VanillaBits/#mechanical-odometer) |
| **Phosphor Oscilloscope** | Glowing CRT-style canvas waveform monitor driven by live Web Audio synthesis | [`#phosphor-oscilloscope`](https://clashlex.github.io/VanillaBits/#phosphor-oscilloscope) |
| **Split-Flap Board** | Mechanical airport departure board with staggered character flap cycling | [`#split-flap`](https://clashlex.github.io/VanillaBits/#split-flap) |
| **Terminal Replay** | Scripted CLI playback console with typewriter motion and mechanical keycap foley | [`#terminal-replay`](https://clashlex.github.io/VanillaBits/#terminal-replay) |
| **Thermal Receipt** | Stepper-fed thermal receipt printer with serrated tear edge and barcode | [`#thermal-receipt`](https://clashlex.github.io/VanillaBits/#thermal-receipt) |

### Text Animations (5)

| Component | Description | Live Demo |
| :--- | :--- | :--- |
| **Count Up** | Smooth animated numeric counter with locale separators and easing | [`#count-up`](https://clashlex.github.io/VanillaBits/#count-up) |
| **Decrypted Text** | Sequential cipher scramble reveal resolving into crisp target copy | [`#decrypted-text`](https://clashlex.github.io/VanillaBits/#decrypted-text) |
| **Shiny Text** | Subtle metallic gradient shimmer sweep across headline typography | [`#shiny-text`](https://clashlex.github.io/VanillaBits/#shiny-text) |
| **Split Text** | Staggered character and word entrance transitions with blur/rise motion | [`#split-text`](https://clashlex.github.io/VanillaBits/#split-text) |
| **Text Roll** | 3D `rotateX` mechanical drum flip animation for cycling headlines | [`#text-roll`](https://clashlex.github.io/VanillaBits/#text-roll) |

### Backgrounds (5)

| Component | Description | Live Demo |
| :--- | :--- | :--- |
| **Dither Matrix** | Ordered Bayer retro-hardware halftone canvas backdrop reacting smoothly on hover | [`#dither-matrix`](https://clashlex.github.io/VanillaBits/#dither-matrix) |
| **Flickering Grid** | DPR-scaled canvas matrix background with ambient flicker and pointer hover | [`#flickering-grid`](https://clashlex.github.io/VanillaBits/#flickering-grid) |
| **Magnet Lines** | Compass-needle vector field canvas where iron-filing dashes rotate toward the cursor | [`#magnet-lines`](https://clashlex.github.io/VanillaBits/#magnet-lines) |
| **Meteors** | Lightweight diagonal shooting-star light streaks for atmospheric backdrops | [`#meteors`](https://clashlex.github.io/VanillaBits/#meteors) |
| **Radar Sweep** | Rotating phosphor sonar beam sweeping a polar coordinate grid with fading blips | [`#radar-sweep`](https://clashlex.github.io/VanillaBits/#radar-sweep) |

---

## Brand & Design System

- **Geometric Interlocking-V Mark** — Inspired by precision hardware craft and modern UI library marks, the VanillaBits symbol pairs two machined interlocking strokes (representing modular **Bits** forming a **V**) with a signature vermilion hardware detent dot (`#f0522f`) on a transparent `64×64` canvas.
- **Adaptive Assets** — Light (`assets/logo.svg`), dark (`assets/logo-dark.svg`), topbar/favicon (`assets/logo-mark.svg`), and the animated hardware deck preview (`assets/preview.svg`) use pure geometric SVG primitives with zero embedded fonts or external URLs.
- **Typography & Palette** — `Schibsted Grotesk` for UI headings, `IBM Plex Mono` for technical readouts, deep graphite `#1b1c1f`, crisp `#fafafa` light ink, and vermilion `#f0522f` tactile accents.

---

## Project Structure

Strictly relative `./` and `import.meta.url` paths ensure the app works identically at `/` and under subpaths like `/VanillaBits/`:

```text
.
├── LICENSE                     # MIT License (Copyright © 2026 ClashLex)
├── index.html                  # Semantic app shell, topbar, sidebar, dialogs & toast
├── .nojekyll                   # Disables Jekyll processing on GitHub Pages
├── assets/
│   ├── logo.svg                # Transparent 64×64 geometric mark (light background)
│   ├── logo-dark.svg           # Transparent 64×64 geometric mark (dark background)
│   ├── logo-mark.svg           # Transparent 64×64 app topbar mark & favicon
│   └── preview.svg             # Animated pure-vector 3-panel hardware preview deck
├── styles/
│   ├── tokens.css              # Buttoned light theme tokens, palette & typography
│   └── shell.css               # Shell layout, recessed stage bezel, HUD rail & breakpoints
├── scripts/
│   └── verify.mjs              # Static + headless Chrome CDP verification harness
└── src/
    ├── main.js                 # Bootstraps custom elements, shell, HUD & command palette
    ├── core/
    │   ├── registry.js         # Single source of truth for all 5 categories & 46 components
    │   ├── shell.js            # Lazy view mounting, toolbar, favorites, search & hash routing
    │   ├── hud.js              # Stage telemetry rail, topbar HUD & shortcuts dialog
    │   ├── command-palette.js  # ⌘K / Ctrl+K palette and [ / ] keyboard paging
    │   ├── code-panel.js       # Syntax highlighting & standalone snippet loading
    │   ├── audio.js            # Procedural Web Audio synthesizer & pointerdown foley
    │   └── clipboard.js        # Clipboard copy helper & toast notifications
    └── components/
        └── <category>/<id>/    # Lazy-loaded index.js + style.css (+ optional element.js)
```

---

## Local Development

Native ES modules and `fetch()` require an HTTP server rather than opening `index.html` over `file://`:

```bash
git clone https://github.com/ClashLex/VanillaBits.git
cd VanillaBits
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser (or use any static server such as `npx serve .` or `npx http-server`). Edit any component under `src/components/<category>/<id>/` and refresh — no build watcher required.

---

## Verification

Run the zero-dependency static + live headless Chrome CDP verification suite (requires Node.js 22+ and Chrome/Chromium):

```bash
node scripts/verify.mjs
```

The harness validates module syntax, asset integrity, brand/README completeness, subpath (`/VanillaBits/`) routing, all 46 component mounts with zero console/404 errors, mobile viewports (`320px`, `375px`, `412px`), desktop/mobile mode switching, and interactive UI flows.

---

## GitHub Pages Hosting

VanillaBits is deployed directly from the repository with zero build steps:

1. Push changes to `main` (or your configured GitHub Pages branch).
2. In **Settings → Pages**, set the source to **Deploy from a branch** (`main` / `/ (root)`).
3. The included `.nojekyll` file ensures all static modules, stylesheets, and SVG assets are served verbatim, and relative `./` + `import.meta.url` URLs resolve cleanly at [`https://clashlex.github.io/VanillaBits/`](https://clashlex.github.io/VanillaBits/).

---

## License

Released under the [MIT License](./LICENSE). Copy, modify, and ship VanillaBits components freely in personal and commercial projects.
