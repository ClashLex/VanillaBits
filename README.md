# VanillaBits

Buttoned tactile vanilla UI component library: **32 zero-dependency components** across 5 categories built with plain HTML, CSS, and native ES modules — no bundler, no framework, no build step.

## Categories

- **Buttons & Controls (8)** — Cat-Ear Buttons, Elastic Slider, Hold to Confirm, Magnetic Button, Mechanical Keys, Radial Launcher, Rotary Knob, Toggle Bank
- **Cards & Tactile (9)** — Border Beam, Brutal Deck, Evervault Card, Fridge Magnets, Linen Postcard, Postage Stamps, Scratch-Off Ticket, Spotlight Card, Tilted Card
- **Displays & Motion (8)** — Analog VU Meter, Dynamic Island, Flip-Dot Display, Glass Lens, Infinite Marquee, Magnification Dock, Split-Flap Board, Thermal Receipt
- **Text Animations (5)** — Count Up, Decrypted Text, Shiny Text, Split Text, Text Roll
- **Backgrounds (2)** — Flickering Grid, Meteors

## Architecture

Zero-build native ESM layout using strictly relative paths so root (`/`) and subpath (`/VanillaBits/`) hosting work identically:

```text
.
├── index.html                  # Lean semantic shell + dialogs + toast
├── styles/
│   ├── tokens.css              # Buttoned light theme tokens & typography
│   └── shell.css               # Shell layout, recessed bezel stage, HUD rail, breakpoints
└── src/
    ├── main.js                 # Entry point (registers <elastic-slider>, boots shell/HUD/palette)
    ├── core/
    │   ├── registry.js         # Single source of truth for categories & 32 components
    │   ├── shell.js            # Lazy view mounting, toolbar, favorites, search, routing
    │   ├── hud.js              # Stage telemetry rail, topbar HUD, keyboard shortcuts dialog
    │   ├── command-palette.js  # Cmd/Ctrl+K command palette and [ / ] pager shortcuts
    │   ├── code-panel.js       # Syntax highlighting, lazy highlight, cached asset loading
    │   ├── audio.js            # Synthesized Web Audio feedback & pointerdown delegation
    │   └── clipboard.js        # Clipboard copy helper & toast notifications
    └── components/
        └── <category>/<id>/    # Lazy-loaded index.js + style.css (+ optional element.js)
```

## Local Preview

Serve the repository over HTTP (ES modules and `fetch()` require HTTP rather than `file://`):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Verification

Run the automated verification suite (checks syntax, assets, routes, and interactive flows):

```bash
node scripts/verify.mjs
```

## GitHub Pages Hosting

Push to your GitHub Pages branch (`main` or configured Pages source). The included `.nojekyll` file ensures GitHub Pages serves every asset directly, and relative `./` / `import.meta.url` paths resolve identically under `/VanillaBits/` and `/`.
