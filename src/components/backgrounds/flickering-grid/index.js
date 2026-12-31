export const meta = {
  id: 'flickering-grid',
  label: 'Flickering Grid',
  category: 'backgrounds',
  keywords: 'flickering grid canvas hover matrix background',
  filename: 'flickering-grid.html',
};

export const template = `
  <div class="doc-header">
    <h1>Flickering Grid</h1>
    <p>DPR-scaled HTML5 Canvas grid backed by a flat Float32Array with ambient stochastic flickering, optional pointer hover trails, and radial edge masking.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>
  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="vb-fgrid-stage" id="demo-fgrid-wrap" data-mask="true">
          <canvas class="vb-fgrid-canvas" id="demo-fgrid" aria-hidden="true"></canvas>
          <div class="vb-bg-copy">
            <strong>Flickering Canvas Grid</strong>
            <span>Move pointer over the surface to leave a decaying light trail</span>
          </div>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="flickering-grid" disabled>Reset</button></div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="fg-size" label="Square Size" min="3" max="14" step="1" value="5" unit="px"></elastic-slider>
          <elastic-slider id="fg-gap" label="Grid Gap" min="3" max="12" step="1" value="6" unit="px"></elastic-slider>
          <elastic-slider id="fg-chance" label="Flicker Rate" min="0.05" max="0.8" step="0.05" value="0.25"></elastic-slider>
          <elastic-slider id="fg-op" label="Max Opacity" min="0.1" max="0.7" step="0.02" value="0.24"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <label class="switch-ctrl"><input type="checkbox" id="fg-hover" checked><span class="switch-track"></span><span>Hover Trail</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="fg-mask" checked><span class="switch-track"></span><span>Radial Mask</span></label>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">squareSize / gridGap</td><td class="prop-type">number</td><td class="prop-def">5 / 6</td><td>Cell size and spacing in CSS pixels.</td></tr>
            <tr><td class="prop-name">flickerChance</td><td class="prop-type">number</td><td class="prop-def">0.25</td><td>Probability per second that a cell re-rolls opacity.</td></tr>
            <tr><td class="prop-name">hoverTrail / radialMask</td><td class="prop-type">boolean</td><td class="prop-def">true / true</td><td>Pointer light trail decay and radial center vignette mask.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>flickering-grid.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-fgrid">Copy code</button></div>
      <pre><code id="code-fgrid"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const fgWrap = root.querySelector('#demo-fgrid-wrap');
  const fgCanvas = root.querySelector('#demo-fgrid');
  const fgCtx = fgCanvas.getContext('2d');
  const fgCode = root.querySelector('#code-fgrid');
  const fgSize = root.querySelector('#fg-size');
  const fgGap = root.querySelector('#fg-gap');
  const fgChance = root.querySelector('#fg-chance');
  const fgOp = root.querySelector('#fg-op');
  const fgHover = root.querySelector('#fg-hover');
  const fgMask = root.querySelector('#fg-mask');

  let fgCols = 0;
  let fgRows = 0;
  let fgCells = new Float32Array(0);
  let fgTarget = new Float32Array(0);
  let fgTrail = new Float32Array(0);
  let fgLast = performance.now();
  let fgRaf = 0;

  function resizeFGrid() {
    const r = fgWrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fgCanvas.width = Math.round(r.width * dpr);
    fgCanvas.height = Math.round(r.height * dpr);
    fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sq = Number(fgSize.value);
    const gap = Number(fgGap.value);
    const maxO = Number(fgOp.value);
    const step = sq + gap;
    const cols = Math.ceil(r.width / step);
    const rows = Math.ceil(r.height / step);
    if (cols !== fgCols || rows !== fgRows) {
      fgCols = cols;
      fgRows = rows;
      fgCells = new Float32Array(cols * rows);
      fgTarget = new Float32Array(cols * rows);
      fgTrail = new Float32Array(cols * rows);
      for (let i = 0; i < fgCells.length; i++) {
        const v = 0.02 + Math.random() * maxO;
        fgCells[i] = v;
        fgTarget[i] = v;
      }
    }
  }

  function drawFGrid(dt) {
    if (!fgWrap.offsetParent || fgCols <= 0) return;
    const w = fgWrap.clientWidth;
    const h = fgWrap.clientHeight;
    const sq = Number(fgSize.value);
    const gap = Number(fgGap.value);
    const step = sq + gap;
    const chance = Number(fgChance.value) * dt;
    const maxO = Number(fgOp.value);
    const isLight = fgWrap.closest('.stage')?.dataset.stageTheme === 'light';
    const rgb = isLight ? '9,9,11' : '255,255,255';
    const reduced = ctx.reducedMotion();
    const lerp = Math.min(1, dt * 6);
    fgCtx.clearRect(0, 0, w, h);
    for (let r = 0; r < fgRows; r++) {
      for (let c = 0; c < fgCols; c++) {
        const i = r * fgCols + c;
        if (!reduced && Math.random() < chance) fgTarget[i] = 0.02 + Math.random() * maxO;
        fgCells[i] += (fgTarget[i] - fgCells[i]) * lerp;
        if (fgTrail[i] > 0.01) fgTrail[i] *= Math.exp(-2.4 * dt);
        else fgTrail[i] = 0;
        const a = Math.min(isLight ? 0.65 : 0.92, fgCells[i] + fgTrail[i]);
        if (a > 0.015) {
          fgCtx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
          fgCtx.fillRect(c * step, r * step, sq, sq);
        }
      }
    }
  }

  function tickFGrid(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - fgLast) / 1000));
    fgLast = now;
    drawFGrid(dt);
    if (ctx.isActive()) {
      fgRaf = requestAnimationFrame(tickFGrid);
    } else {
      fgRaf = 0;
    }
  }

  function startLoop() {
    if (!ctx.isActive() || fgRaf) return;
    fgLast = performance.now();
    fgRaf = requestAnimationFrame(tickFGrid);
  }

  function stopLoop() {
    if (fgRaf) {
      cancelAnimationFrame(fgRaf);
      fgRaf = 0;
    }
  }

  const ro = new ResizeObserver(() => {
    if (!ctx.isActive()) return;
    resizeFGrid();
    if (!fgRaf) drawFGrid(0.016);
  });
  ro.observe(fgWrap);

  fgWrap.addEventListener('pointermove', (e) => {
    if (!fgHover.checked || !ctx.isActive()) return;
    const r = fgWrap.getBoundingClientRect();
    const step = Number(fgSize.value) + Number(fgGap.value);
    const cx = (e.clientX - r.left) / step;
    const cy = (e.clientY - r.top) / step;
    const rad = 3.2;
    const r0 = Math.max(0, Math.floor(cy - rad));
    const r1 = Math.min(fgRows - 1, Math.ceil(cy + rad));
    const c0 = Math.max(0, Math.floor(cx - rad));
    const c1 = Math.min(fgCols - 1, Math.ceil(cx + rad));
    for (let row = r0; row <= r1; row++) {
      for (let col = c0; col <= c1; col++) {
        const dist = Math.hypot(col - cx, row - cy);
        if (dist < rad) {
          const boost = Math.pow(1 - dist / rad, 2) * 0.78;
          const idx = row * fgCols + col;
          if (boost > fgTrail[idx]) fgTrail[idx] = boost;
        }
      }
    }
  });

  function buildSnippet(opts) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Flickering Grid</title>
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
</style>
</head>
<body>
<div class="vb-fgrid-stage" id="demo-fgrid-wrap" data-mask="${opts.radialMask}">
  <canvas class="vb-fgrid-canvas" id="demo-fgrid" aria-hidden="true"></canvas>
  <div class="vb-bg-copy">
    <strong>Flickering Canvas Grid</strong>
    <span>Move pointer over the surface to leave a decaying light trail</span>
  </div>
</div>
<script>
const config = ${JSON.stringify(opts, null, 2)};
const wrap = document.getElementById('demo-fgrid-wrap');
const canvas = document.getElementById('demo-fgrid');
const ctx2d = canvas.getContext('2d');
let cols = 0;
let rows = 0;
let cells = new Float32Array(0);
let target = new Float32Array(0);
let trail = new Float32Array(0);
let last = performance.now();
let raf = 0;

function resize() {
  const r = wrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  const step = config.squareSize + config.gridGap;
  const nextCols = Math.ceil(r.width / step);
  const nextRows = Math.ceil(r.height / step);
  if (nextCols !== cols || nextRows !== rows) {
    cols = nextCols;
    rows = nextRows;
    cells = new Float32Array(cols * rows);
    target = new Float32Array(cols * rows);
    trail = new Float32Array(cols * rows);
    for (let i = 0; i < cells.length; i++) {
      const v = 0.02 + Math.random() * config.maxOpacity;
      cells[i] = v;
      target[i] = v;
    }
  }
}

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  const w = wrap.clientWidth;
  const h = wrap.clientHeight;
  const step = config.squareSize + config.gridGap;
  const chance = config.flickerChance * dt;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = Math.min(1, dt * 6);
  ctx2d.clearRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (!reduced && Math.random() < chance) target[i] = 0.02 + Math.random() * config.maxOpacity;
      cells[i] += (target[i] - cells[i]) * lerp;
      if (trail[i] > 0.01) trail[i] *= Math.exp(-2.4 * dt);
      else trail[i] = 0;
      const a = Math.min(0.92, cells[i] + trail[i]);
      if (a > 0.015) {
        ctx2d.fillStyle = \`rgba(255,255,255,\${a.toFixed(3)})\`;
        ctx2d.fillRect(c * step, r * step, config.squareSize, config.squareSize);
      }
    }
  }
  if (!document.hidden) raf = requestAnimationFrame(tick);
  else raf = 0;
}

wrap.addEventListener('pointermove', (e) => {
  if (!config.hoverTrail) return;
  const r = wrap.getBoundingClientRect();
  const step = config.squareSize + config.gridGap;
  const cx = (e.clientX - r.left) / step;
  const cy = (e.clientY - r.top) / step;
  const rad = 3.2;
  const r0 = Math.max(0, Math.floor(cy - rad));
  const r1 = Math.min(rows - 1, Math.ceil(cy + rad));
  const c0 = Math.max(0, Math.floor(cx - rad));
  const c1 = Math.min(cols - 1, Math.ceil(cx + rad));
  for (let row = r0; row <= r1; row++) {
    for (let col = c0; col <= c1; col++) {
      const dist = Math.hypot(col - cx, row - cy);
      if (dist < rad) {
        const boost = Math.pow(1 - dist / rad, 2) * 0.78;
        const idx = row * cols + col;
        if (boost > trail[idx]) trail[idx] = boost;
      }
    }
  }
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

  function updateFGrid() {
    const opts = {
      squareSize: Number(fgSize.value),
      gridGap: Number(fgGap.value),
      flickerChance: Number(fgChance.value),
      maxOpacity: Number(fgOp.value),
      hoverTrail: fgHover.checked,
      radialMask: fgMask.checked,
    };
    fgWrap.dataset.mask = String(opts.radialMask);
    if (ctx.isActive()) {
      resizeFGrid();
      if (!fgRaf) drawFGrid(0.016);
    }
    ctx.setReset(
      opts.squareSize !== 5 ||
      opts.gridGap !== 6 ||
      opts.flickerChance !== 0.25 ||
      opts.maxOpacity !== 0.24 ||
      !opts.hoverTrail ||
      !opts.radialMask
    );
    ctx.setCode(fgCode, buildSnippet(opts));
  }

  [fgSize, fgGap, fgChance, fgOp].forEach((el) => el.addEventListener('input', updateFGrid));
  [fgHover, fgMask].forEach((el) => el.addEventListener('change', updateFGrid));
  root.querySelector('[data-reset]').addEventListener('click', () => {
    fgSize.value = 5;
    fgGap.value = 6;
    fgChance.value = 0.25;
    fgOp.value = 0.24;
    fgHover.checked = true;
    fgMask.checked = true;
    updateFGrid();
  });

  updateFGrid();

  return {
    onActivate() {
      resizeFGrid();
      drawFGrid(0.016);
      startLoop();
    },
    onDeactivate() {
      stopLoop();
    },
  };
}
