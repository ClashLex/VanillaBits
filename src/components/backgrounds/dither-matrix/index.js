export const meta = {
  id: 'dither-matrix',
  label: 'Dither Matrix',
  category: 'backgrounds',
  keywords: 'dither matrix bayer ordered retro hardware halftone canvas background',
  filename: 'dither-matrix.html',
};

export const template = `
  <div class="doc-header">
    <h1>Dither Matrix</h1>
    <p>Pure 2D canvas ordered Bayer 4×4 / 8×8 dithering engine rendering smooth interference waves and pointer ripples as crisp retro-hardware halftone cells.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>
  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="vb-dm-stage" id="dm-wrap" data-palette="eink">
          <canvas class="vb-dm-canvas" id="dm-canvas" aria-hidden="true"></canvas>
          <div class="vb-dm-copy">
            <span class="vb-dm-tag" id="dm-tag">BAYER 4×4 · E-INK</span>
            <strong>Ordered Halftone Field</strong>
            <span>Pure 2D Canvas quantization — zero WebGL shaders</span>
          </div>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="dither-matrix" disabled>Reset</button></div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="dm-cell" label="Cell Size" min="4" max="12" step="1" value="6" unit="px"></elastic-slider>
          <elastic-slider id="dm-speed" label="Wave Speed" min="0.2" max="2.0" step="0.1" value="0.8"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Palette</span>
            <div class="pill-set" id="dm-palette">
              <button type="button" class="pill-opt active" data-palette="eink">E-Ink</button>
              <button type="button" class="pill-opt" data-palette="amber">Amber CRT</button>
              <button type="button" class="pill-opt" data-palette="vermilion">Vermilion</button>
              <button type="button" class="pill-opt" data-palette="phosphor">Phosphor</button>
            </div>
          </div>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Matrix</span>
            <div class="pill-set" id="dm-matrix">
              <button type="button" class="pill-opt active" data-matrix="4">Bayer 4×4</button>
              <button type="button" class="pill-opt" data-matrix="8">Bayer 8×8</button>
            </div>
          </div>
          <label class="switch-ctrl"><input type="checkbox" id="dm-ripple" checked><span class="switch-track"></span><span>Pointer Ripple</span></label>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">palette</td><td class="prop-type">'eink' | 'amber' | 'vermilion' | 'phosphor'</td><td class="prop-def">'eink'</td><td>Four-band hardware color ramp for quantized halftone cells.</td></tr>
            <tr><td class="prop-name">matrixSize</td><td class="prop-type">4 | 8</td><td class="prop-def">4</td><td>Ordered Bayer threshold matrix dimension (16 vs 64 levels).</td></tr>
            <tr><td class="prop-name">cellSize</td><td class="prop-type">number</td><td class="prop-def">6</td><td>Hardware pixel cell dimension in CSS pixels (4–12px).</td></tr>
            <tr><td class="prop-name">waveSpeed / pointerRipple</td><td class="prop-type">number / boolean</td><td class="prop-def">0.8 / true</td><td>Interference phase rate and interactive pointer ripple field.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>dither-matrix.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-dither-matrix">Copy code</button></div>
      <pre><code id="code-dither-matrix"></code></pre>
    </div>
  </div>
`;

const PALETTES = {
  eink: {
    label: 'E-INK',
    dark: ['#0a0a0b', '#26262a', '#6e6e77', '#e7e7ea'],
    light: ['#f2f1ec', '#d0cec6', '#696862', '#17171a'],
  },
  amber: {
    label: 'AMBER CRT',
    dark: ['#0b0704', '#3b1f06', '#a85109', '#f5a623'],
    light: ['#f7efe2', '#e4caa0', '#b45309', '#4f2205'],
  },
  vermilion: {
    label: 'VERMILION',
    dark: ['#0a0504', '#38120c', '#9e2a16', '#f0522f'],
    light: ['#f8ece8', '#e8c0b6', '#c2410c', '#54140a'],
  },
  phosphor: {
    label: 'PHOSPHOR',
    dark: ['#040a07', '#0d2e1e', '#117a4d', '#34d399'],
    light: ['#eaf4ef', '#b4d9c7', '#047857', '#063324'],
  },
};

function buildBayer(size) {
  let m = [0];
  let n = 1;
  while (n < size) {
    const next = new Array(n * n * 4);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = m[y * n + x] * 4;
        next[y * 2 * n + x] = v;
        next[y * 2 * n + x + n] = v + 2;
        next[(y + n) * 2 * n + x] = v + 3;
        next[(y + n) * 2 * n + x + n] = v + 1;
      }
    }
    m = next;
    n *= 2;
  }
  const denom = size * size;
  const norm = new Float32Array(denom);
  for (let i = 0; i < denom; i++) norm[i] = (m[i] + 0.5) / denom;
  return norm;
}

const BAYER_4 = buildBayer(4);
const BAYER_8 = buildBayer(8);

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const wrap = root.querySelector('#dm-wrap');
  const canvas = root.querySelector('#dm-canvas');
  const c = canvas.getContext('2d');
  const tagEl = root.querySelector('#dm-tag');
  const codeEl = root.querySelector('#code-dither-matrix');
  const cellInput = root.querySelector('#dm-cell');
  const speedInput = root.querySelector('#dm-speed');
  const paletteSet = root.querySelector('#dm-palette');
  const matrixSet = root.querySelector('#dm-matrix');
  const rippleInput = root.querySelector('#dm-ripple');
  const resetBtn = root.querySelector('[data-reset="dither-matrix"]');

  let palette = 'eink';
  let matrixSize = 4;
  let width = 0;
  let height = 0;
  let phase = 1.4;
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerInside = false;
  let rippleStrength = 0;
  let pulseX = 0;
  let pulseY = 0;
  let pulseAge = 10;
  let last = performance.now();
  let raf = 0;

  function resizeMatrix() {
    const r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = r.width;
    height = r.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateTag() {
    if (tagEl) tagEl.textContent = `BAYER ${matrixSize}×${matrixSize} · ${PALETTES[palette].label}`;
  }

  function drawMatrix(dt) {
    if (!wrap.offsetParent || !width || !height) return;
    const reduced = ctx.reducedMotion();
    const isLight = wrap.closest('.stage')?.dataset.stageTheme === 'light';
    const cell = Number(cellInput.value);
    const speed = Number(speedInput.value);
    const useRipple = rippleInput.checked;
    const bayer = matrixSize === 8 ? BAYER_8 : BAYER_4;
    const mask = matrixSize - 1;
    const ramp = isLight ? PALETTES[palette].light : PALETTES[palette].dark;
    const levels = ramp.length - 1;

    if (!reduced) {
      phase += dt * speed;
      pulseAge += dt;
    }
    const targetRip = useRipple && pointerInside ? 1 : 0;
    rippleStrength += (targetRip - rippleStrength) * Math.min(1, dt * 8);

    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const gap = cell >= 5 ? 1 : 0;
    const drawSize = cell - gap;
    const invW = 1 / Math.max(1, width);
    const invH = 1 / Math.max(1, height);

    // Fill background color (band 0) once for crisp hardware matrix gaps
    c.fillStyle = ramp[0];
    c.fillRect(0, 0, width, height);

    // Group rect draws by palette band to minimize fillStyle state changes
    for (let band = 1; band <= levels; band++) {
      c.fillStyle = ramp[band];
      c.beginPath();
      for (let ry = 0; ry < rows; ry++) {
        const py = ry * cell;
        const ny = (py + cell * 0.5) * invH - 0.5;
        const rowOffset = (ry & mask) * matrixSize;
        for (let rx = 0; rx < cols; rx++) {
          const px = rx * cell;
          const nx = (px + cell * 0.5) * invW - 0.5;

          // Smooth multi-wave interference luminance field
          const w1 = Math.sin(nx * 6.4 + ny * 3.1 + phase * 1.15);
          const w2 = Math.cos(nx * 3.8 - ny * 7.2 - phase * 0.85);
          const rad = Math.hypot(nx * 1.35, ny);
          const w3 = Math.sin(rad * 11.5 - phase * 1.45);
          let lum = 0.46 + (w1 * 0.19 + w2 * 0.15 + w3 * 0.16);

          // Pointer proximity ripple
          if (useRipple && rippleStrength > 0.01) {
            const d = Math.hypot(px + cell * 0.5 - pointerX, py + cell * 0.5 - pointerY);
            if (d < 150) {
              const env = Math.pow(1 - d / 150, 1.7) * rippleStrength;
              lum += Math.sin(d * 0.14 - phase * 5.2) * 0.34 * env + env * 0.18;
            }
          }

          // Click shockwave ripple
          if (useRipple && pulseAge < 2.2) {
            const d = Math.hypot(px + cell * 0.5 - pulseX, py + cell * 0.5 - pulseY);
            const ringR = pulseAge * 175;
            const ring = Math.exp(-Math.pow((d - ringR) / 28, 2)) * (1 - pulseAge / 2.2);
            lum += ring * 0.42;
          }

          const clamped = lum < 0 ? 0 : lum > 1 ? 1 : lum;
          const threshold = bayer[rowOffset + (rx & mask)];
          const scaled = clamped * levels;
          const q = Math.floor(scaled + threshold);
          const finalBand = q > levels ? levels : q;
          if (finalBand === band) {
            c.rect(px, py, drawSize, drawSize);
          }
        }
      }
      c.fill();
    }
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    drawMatrix(dt);
    if (ctx.isActive()) raf = requestAnimationFrame(tick);
    else raf = 0;
  }

  function startLoop() {
    if (!ctx.isActive() || raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  const ro = new ResizeObserver(() => {
    if (!ctx.isActive()) return;
    resizeMatrix();
    if (!raf) drawMatrix(0.016);
  });
  ro.observe(wrap);

  wrap.addEventListener('pointermove', (e) => {
    if (!ctx.isActive() || !rippleInput.checked) return;
    const r = wrap.getBoundingClientRect();
    pointerX = e.clientX - r.left;
    pointerY = e.clientY - r.top;
    pointerInside = true;
    if (!raf) drawMatrix(0.016);
  });

  wrap.addEventListener('pointerleave', () => {
    pointerInside = false;
  });

  wrap.addEventListener('pointerdown', (e) => {
    if (!ctx.isActive() || !rippleInput.checked) return;
    const r = wrap.getBoundingClientRect();
    pulseX = e.clientX - r.left;
    pulseY = e.clientY - r.top;
    pulseAge = 0;
    if (!raf) drawMatrix(0.016);
  });

  const stageEl = wrap.closest('.stage');
  const mo = stageEl ? new MutationObserver(() => {
    if (ctx.isActive() && !raf) drawMatrix(0.016);
  }) : null;
  mo?.observe(stageEl, { attributes: true, attributeFilter: ['data-stage-theme'] });

  function buildSnippet(opts) {
    const pal = PALETTES[opts.palette] || PALETTES.eink;
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dither Matrix</title>
<style>
:root {
  color-scheme: dark;
  --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --border: rgba(255, 255, 255, 0.09);
  --ink: #fafafa;
  --muted: #a1a1aa;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #040404; color: var(--ink); font-family: "Schibsted Grotesk", system-ui, sans-serif; }
${standaloneCss.trim()}
.vb-dm-stage { max-width: min(100%, 720px); }
</style>
</head>
<body>
<div class="vb-dm-stage" id="dm-wrap" data-palette="${opts.palette}">
  <canvas class="vb-dm-canvas" id="dm-canvas" aria-hidden="true"></canvas>
  <div class="vb-dm-copy">
    <span class="vb-dm-tag">BAYER ${opts.matrixSize}×${opts.matrixSize} · ${pal.label}</span>
    <strong>Ordered Halftone Field</strong>
    <span>Pure 2D Canvas quantization — zero WebGL shaders</span>
  </div>
</div>
<script>
const config = ${JSON.stringify(opts, null, 2)};
const PALETTES = ${JSON.stringify(PALETTES)};
${buildBayer.toString()}
const bayer = buildBayer(config.matrixSize);
const mask = config.matrixSize - 1;
const ramp = (PALETTES[config.palette] || PALETTES.eink).dark;
const levels = ramp.length - 1;

const wrap = document.getElementById('dm-wrap');
const canvas = document.getElementById('dm-canvas');
const ctx2d = canvas.getContext('2d');
let width = 0, height = 0, phase = 1.4;
let pointerX = -9999, pointerY = -9999, pointerInside = false, rippleStrength = 0;
let pulseX = 0, pulseY = 0, pulseAge = 10;
let last = performance.now(), raf = 0;

function resize() {
  const r = wrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = r.width;
  height = r.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function draw(dt) {
  if (!width || !height) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    phase += dt * config.waveSpeed;
    pulseAge += dt;
  }
  const targetRip = config.pointerRipple && pointerInside ? 1 : 0;
  rippleStrength += (targetRip - rippleStrength) * Math.min(1, dt * 8);

  const cell = config.cellSize;
  const gap = cell >= 5 ? 1 : 0;
  const drawSize = cell - gap;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const invW = 1 / Math.max(1, width);
  const invH = 1 / Math.max(1, height);

  ctx2d.fillStyle = ramp[0];
  ctx2d.fillRect(0, 0, width, height);

  for (let band = 1; band <= levels; band++) {
    ctx2d.fillStyle = ramp[band];
    ctx2d.beginPath();
    for (let ry = 0; ry < rows; ry++) {
      const py = ry * cell;
      const ny = (py + cell * 0.5) * invH - 0.5;
      const rowOffset = (ry & mask) * config.matrixSize;
      for (let rx = 0; rx < cols; rx++) {
        const px = rx * cell;
        const nx = (px + cell * 0.5) * invW - 0.5;
        const w1 = Math.sin(nx * 6.4 + ny * 3.1 + phase * 1.15);
        const w2 = Math.cos(nx * 3.8 - ny * 7.2 - phase * 0.85);
        const w3 = Math.sin(Math.hypot(nx * 1.35, ny) * 11.5 - phase * 1.45);
        let lum = 0.46 + (w1 * 0.19 + w2 * 0.15 + w3 * 0.16);
        if (config.pointerRipple && rippleStrength > 0.01) {
          const d = Math.hypot(px + cell * 0.5 - pointerX, py + cell * 0.5 - pointerY);
          if (d < 150) {
            const env = Math.pow(1 - d / 150, 1.7) * rippleStrength;
            lum += Math.sin(d * 0.14 - phase * 5.2) * 0.34 * env + env * 0.18;
          }
        }
        if (config.pointerRipple && pulseAge < 2.2) {
          const d = Math.hypot(px + cell * 0.5 - pulseX, py + cell * 0.5 - pulseY);
          lum += Math.exp(-Math.pow((d - pulseAge * 175) / 28, 2)) * (1 - pulseAge / 2.2) * 0.42;
        }
        const c = lum < 0 ? 0 : lum > 1 ? 1 : lum;
        const q = Math.floor(c * levels + bayer[rowOffset + (rx & mask)]);
        if ((q > levels ? levels : q) === band) ctx2d.rect(px, py, drawSize, drawSize);
      }
    }
    ctx2d.fill();
  }
}

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  draw(dt);
  if (!document.hidden) raf = requestAnimationFrame(tick);
  else raf = 0;
}

wrap.addEventListener('pointermove', (e) => {
  if (!config.pointerRipple) return;
  const r = wrap.getBoundingClientRect();
  pointerX = e.clientX - r.left;
  pointerY = e.clientY - r.top;
  pointerInside = true;
});
wrap.addEventListener('pointerleave', () => { pointerInside = false; });
wrap.addEventListener('pointerdown', (e) => {
  if (!config.pointerRipple) return;
  const r = wrap.getBoundingClientRect();
  pulseX = e.clientX - r.left;
  pulseY = e.clientY - r.top;
  pulseAge = 0;
});

new ResizeObserver(resize).observe(wrap);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(raf);
    raf = 0;
  } else if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
});
resize();
raf = requestAnimationFrame(tick);
<\/script>
</body>
</html>`;
  }

  function update() {
    const opts = {
      palette,
      matrixSize,
      cellSize: Number(cellInput.value),
      waveSpeed: Number(speedInput.value),
      pointerRipple: rippleInput.checked,
    };
    wrap.dataset.palette = opts.palette;
    updateTag();
    if (ctx.isActive() && !raf) drawMatrix(0.016);
    ctx.setReset(
      opts.palette !== 'eink' ||
      opts.matrixSize !== 4 ||
      opts.cellSize !== 6 ||
      opts.waveSpeed !== 0.8 ||
      !opts.pointerRipple
    );
    ctx.setCode(codeEl, buildSnippet(opts));
  }

  paletteSet.querySelectorAll('.pill-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      paletteSet.querySelectorAll('.pill-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      palette = btn.dataset.palette;
      update();
    });
  });

  matrixSet.querySelectorAll('.pill-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      matrixSet.querySelectorAll('.pill-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      matrixSize = Number(btn.dataset.matrix);
      update();
    });
  });

  [cellInput, speedInput].forEach((el) => el.addEventListener('input', update));
  rippleInput.addEventListener('change', update);
  resetBtn.addEventListener('click', () => {
    palette = 'eink';
    matrixSize = 4;
    cellInput.value = 6;
    speedInput.value = 0.8;
    rippleInput.checked = true;
    paletteSet.querySelectorAll('.pill-opt').forEach((b) => b.classList.toggle('active', b.dataset.palette === 'eink'));
    matrixSet.querySelectorAll('.pill-opt').forEach((b) => b.classList.toggle('active', b.dataset.matrix === '4'));
    update();
  });

  update();

  return {
    onActivate() {
      resizeMatrix();
      drawMatrix(0.016);
      startLoop();
    },
    onDeactivate() {
      stopLoop();
    },
  };
}
