export const meta = {
  id: 'magnet-lines',
  label: 'Magnet Lines',
  category: 'backgrounds',
  keywords: 'magnet lines compass needles iron filings vector field canvas background',
  filename: 'magnet-lines.html',
};

export const template = `
  <div class="doc-header">
    <h1>Magnet Lines</h1>
    <p>DPR-scaled 2D canvas field of precision metallic compass needles driven by angular spring damping toward the pointer or a smooth ambient orbit attractor.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>
  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="vb-ml-stage" id="ml-wrap">
          <canvas class="vb-ml-canvas" id="ml-canvas" aria-hidden="true"></canvas>
          <div class="vb-ml-copy">
            <span class="vb-ml-eyebrow">Vector Field</span>
            <strong>Magnetic Needle Array</strong>
            <span>Sweep across the field to pull, repel, or swirl the compass array</span>
          </div>
          <div class="vb-ml-readout" id="ml-readout" aria-hidden="true">ATTRACT · 13×7</div>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="magnet-lines" disabled>Reset</button></div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="ml-cols" label="Columns" min="8" max="20" step="1" value="13"></elastic-slider>
          <elastic-slider id="ml-len" label="Needle Length" min="10" max="28" step="1" value="18" unit="px"></elastic-slider>
          <elastic-slider id="ml-damp" label="Spring Damping" min="0.08" max="0.35" step="0.01" value="0.18"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Mode</span>
            <div class="pill-set" id="ml-mode">
              <button type="button" class="pill-opt active" data-mode="attract">Attract</button>
              <button type="button" class="pill-opt" data-mode="repel">Repel</button>
              <button type="button" class="pill-opt" data-mode="tangent">Tangent</button>
            </div>
          </div>
        </div>
        <div class="ctrl-row">
          <label class="switch-ctrl"><input type="checkbox" id="ml-tip" checked><span class="switch-track"></span><span>Tip Accent</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="ml-orbit" checked><span class="switch-track"></span><span>Ambient Orbit</span></label>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">columns</td><td class="prop-type">number</td><td class="prop-def">13</td><td>Horizontal needle count; rows scale automatically to keep square cells.</td></tr>
            <tr><td class="prop-name">needleLength</td><td class="prop-type">number</td><td class="prop-def">18</td><td>Full compass needle length in CSS pixels.</td></tr>
            <tr><td class="prop-name">damping</td><td class="prop-type">number</td><td class="prop-def">0.18</td><td>Angular spring tracking stiffness/damping response (0.08–0.35).</td></tr>
            <tr><td class="prop-name">mode</td><td class="prop-type">'attract' | 'repel' | 'tangent'</td><td class="prop-def">'attract'</td><td>Vector field orientation relative to the active attractor.</td></tr>
            <tr><td class="prop-name">tipAccent / ambientOrbit</td><td class="prop-type">boolean</td><td class="prop-def">true / true</td><td>Highlights north tips in vermilion and orbits automatically when idle.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>magnet-lines.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-magnet-lines">Copy code</button></div>
      <pre><code id="code-magnet-lines"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const wrap = root.querySelector('#ml-wrap');
  const canvas = root.querySelector('#ml-canvas');
  const c = canvas.getContext('2d');
  const readout = root.querySelector('#ml-readout');
  const codeEl = root.querySelector('#code-magnet-lines');
  const colsInput = root.querySelector('#ml-cols');
  const lenInput = root.querySelector('#ml-len');
  const dampInput = root.querySelector('#ml-damp');
  const modeSet = root.querySelector('#ml-mode');
  const tipInput = root.querySelector('#ml-tip');
  const orbitInput = root.querySelector('#ml-orbit');
  const resetBtn = root.querySelector('[data-reset="magnet-lines"]');

  let mode = 'attract';
  let cols = 0;
  let rows = 0;
  let width = 0;
  let height = 0;
  let angles = new Float32Array(0);
  let angVel = new Float32Array(0);
  let pointerX = 0;
  let pointerY = 0;
  let pointerActive = false;
  let orbitTime = 0.6;
  let last = performance.now();
  let raf = 0;

  function resizeField() {
    const r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = r.width;
    height = r.height;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nextCols = Number(colsInput.value);
    const padX = Math.max(20, Math.min(34, width * 0.05));
    const padY = Math.max(18, Math.min(28, height * 0.07));
    const usableW = Math.max(60, width - padX * 2);
    const usableH = Math.max(60, height - padY * 2);
    const cellW = usableW / Math.max(1, nextCols - 1);
    const nextRows = Math.max(4, Math.round(usableH / cellW) + 1);

    if (nextCols !== cols || nextRows !== rows) {
      cols = nextCols;
      rows = nextRows;
      const total = cols * rows;
      angles = new Float32Array(total);
      angVel = new Float32Array(total);
      for (let i = 0; i < total; i++) {
        angles[i] = -Math.PI * 0.25;
      }
    }
    if (readout) {
      readout.textContent = `${mode.toUpperCase()} · ${cols}×${rows}`;
    }
  }

  function drawField(dt) {
    if (!wrap.offsetParent || !width || !height || cols <= 0 || rows <= 0) return;
    const reduced = ctx.reducedMotion();
    const isLight = wrap.closest('.stage')?.dataset.stageTheme === 'light';
    const needleLen = Number(lenInput.value);
    const damp = Number(dampInput.value);
    const showTip = tipInput.checked;
    const doOrbit = orbitInput.checked && !reduced;

    if (!reduced) orbitTime += dt;

    let ax = width * 0.5;
    let ay = height * 0.5;
    let hasAttractor = false;
    if (pointerActive) {
      ax = pointerX;
      ay = pointerY;
      hasAttractor = true;
    } else if (doOrbit) {
      ax = width * 0.5 + Math.sin(orbitTime * 0.68) * width * 0.32;
      ay = height * 0.5 + Math.sin(orbitTime * 1.12 + 0.4) * height * 0.26;
      hasAttractor = true;
    }

    const padX = Math.max(20, Math.min(34, width * 0.05));
    const padY = Math.max(18, Math.min(28, height * 0.07));
    const stepX = cols > 1 ? (width - padX * 2) / (cols - 1) : 0;
    const stepY = rows > 1 ? (height - padY * 2) / (rows - 1) : 0;
    const maxDist = Math.hypot(width, height) * 0.48;
    const halfLen = needleLen * 0.5;
    const tipFrac = showTip ? 0.3 : 0;
    const dtScale = Math.min(2.2, dt * 60);
    const stiffness = damp * 0.52;
    const friction = Math.pow(Math.max(0.58, 0.88 - damp * 0.48), dtScale);

    c.clearRect(0, 0, width, height);

    if (hasAttractor) {
      const halo = c.createRadialGradient(ax, ay, 0, ax, ay, Math.min(130, width * 0.28));
      halo.addColorStop(0, isLight ? 'rgba(240,82,47,0.09)' : 'rgba(240,82,47,0.14)');
      halo.addColorStop(0.5, isLight ? 'rgba(240,82,47,0.025)' : 'rgba(240,82,47,0.04)');
      halo.addColorStop(1, 'rgba(240,82,47,0)');
      c.fillStyle = halo;
      c.beginPath();
      c.arc(ax, ay, Math.min(130, width * 0.28), 0, Math.PI * 2);
      c.fill();
    }

    c.lineCap = 'round';
    const baseRgb = isLight ? '20,22,28' : '232,235,242';
    const tipRgb = isLight ? '217,65,32' : '240,82,47';

    for (let r = 0; r < rows; r++) {
      const py = padY + r * stepY;
      for (let col = 0; col < cols; col++) {
        const idx = r * cols + col;
        const px = padX + col * stepX;

        let target = -Math.PI * 0.25;
        let prox = 0.22;
        if (hasAttractor) {
          const dx = ax - px;
          const dy = ay - py;
          const d = Math.hypot(dx, dy);
          prox = Math.max(0, 1 - d / maxDist);
          const base = Math.atan2(dy, dx);
          if (mode === 'repel') target = base + Math.PI;
          else if (mode === 'tangent') target = base + Math.PI * 0.5;
          else target = base;
        }

        if (reduced) {
          angles[idx] = target;
          angVel[idx] = 0;
        } else {
          const diff = Math.atan2(Math.sin(target - angles[idx]), Math.cos(target - angles[idx]));
          angVel[idx] = (angVel[idx] + diff * stiffness * dtScale) * friction;
          angles[idx] += angVel[idx];
        }

        const a = angles[idx];
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const boost = prox * prox;
        const len = halfLen * (0.82 + boost * 0.28);
        const bodyAlpha = (isLight ? 0.2 : 0.16) + boost * (isLight ? 0.62 : 0.72);
        const lw = 1.15 + boost * 1.1;

        const x0 = px - cos * len;
        const y0 = py - sin * len;
        const x1 = px + cos * len;
        const y1 = py + sin * len;

        if (showTip) {
          const tx = px + cos * (len * (1 - tipFrac * 2));
          const ty = py + sin * (len * (1 - tipFrac * 2));
          c.strokeStyle = `rgba(${baseRgb},${bodyAlpha.toFixed(3)})`;
          c.lineWidth = lw;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(tx, ty);
          c.stroke();

          const tipAlpha = (isLight ? 0.34 : 0.32) + boost * 0.68;
          c.strokeStyle = `rgba(${tipRgb},${tipAlpha.toFixed(3)})`;
          c.lineWidth = lw + 0.25;
          c.beginPath();
          c.moveTo(tx, ty);
          c.lineTo(x1, y1);
          c.stroke();
        } else {
          c.strokeStyle = `rgba(${baseRgb},${bodyAlpha.toFixed(3)})`;
          c.lineWidth = lw;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(x1, y1);
          c.stroke();
        }

        c.fillStyle = isLight
          ? `rgba(15,17,22,${(0.16 + boost * 0.25).toFixed(3)})`
          : `rgba(255,255,255,${(0.14 + boost * 0.3).toFixed(3)})`;
        c.beginPath();
        c.arc(px, py, 1, 0, Math.PI * 2);
        c.fill();
      }
    }

    if (pointerActive) {
      c.strokeStyle = isLight ? 'rgba(217,65,32,0.45)' : 'rgba(240,82,47,0.55)';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(ax, ay, 7, 0, Math.PI * 2);
      c.stroke();
    }
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    drawField(dt);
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
    resizeField();
    if (!raf) drawField(0.016);
  });
  ro.observe(wrap);

  wrap.addEventListener('pointermove', (e) => {
    if (!ctx.isActive()) return;
    const r = wrap.getBoundingClientRect();
    pointerX = e.clientX - r.left;
    pointerY = e.clientY - r.top;
    pointerActive = true;
    if (!raf) drawField(0.016);
  });

  wrap.addEventListener('pointerleave', () => {
    pointerActive = false;
    if (ctx.isActive() && !raf) drawField(0.016);
  });

  const stageEl = wrap.closest('.stage');
  const mo = stageEl ? new MutationObserver(() => {
    if (ctx.isActive() && !raf) drawField(0.016);
  }) : null;
  mo?.observe(stageEl, { attributes: true, attributeFilter: ['data-stage-theme'] });

  function buildSnippet(opts) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Magnet Lines</title>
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
.vb-ml-stage { max-width: min(100%, 720px); }
</style>
</head>
<body>
<div class="vb-ml-stage" id="ml-wrap">
  <canvas class="vb-ml-canvas" id="ml-canvas" aria-hidden="true"></canvas>
  <div class="vb-ml-copy">
    <span class="vb-ml-eyebrow">Vector Field</span>
    <strong>Magnetic Needle Array</strong>
    <span>Sweep across the field to pull, repel, or swirl the compass array</span>
  </div>
  <div class="vb-ml-readout" id="ml-readout" aria-hidden="true">${opts.mode.toUpperCase()}</div>
</div>
<script>
const config = ${JSON.stringify(opts, null, 2)};
const wrap = document.getElementById('ml-wrap');
const canvas = document.getElementById('ml-canvas');
const readout = document.getElementById('ml-readout');
const ctx2d = canvas.getContext('2d');
let cols = 0;
let rows = 0;
let width = 0;
let height = 0;
let angles = new Float32Array(0);
let angVel = new Float32Array(0);
let pointerX = 0;
let pointerY = 0;
let pointerActive = false;
let orbitTime = 0.6;
let last = performance.now();
let raf = 0;

function resize() {
  const r = wrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = r.width;
  height = r.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

  const padX = Math.max(20, Math.min(34, width * 0.05));
  const padY = Math.max(18, Math.min(28, height * 0.07));
  const cellW = Math.max(60, width - padX * 2) / Math.max(1, config.columns - 1);
  const nextRows = Math.max(4, Math.round(Math.max(60, height - padY * 2) / cellW) + 1);
  if (config.columns !== cols || nextRows !== rows) {
    cols = config.columns;
    rows = nextRows;
    angles = new Float32Array(cols * rows).fill(-Math.PI * 0.25);
    angVel = new Float32Array(cols * rows);
  }
  if (readout) readout.textContent = config.mode.toUpperCase() + ' · ' + cols + '×' + rows;
}

function draw(dt) {
  if (!width || !height || cols <= 0 || rows <= 0) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) orbitTime += dt;

  let ax = width * 0.5;
  let ay = height * 0.5;
  let hasAttractor = false;
  if (pointerActive) {
    ax = pointerX;
    ay = pointerY;
    hasAttractor = true;
  } else if (config.ambientOrbit && !reduced) {
    ax = width * 0.5 + Math.sin(orbitTime * 0.68) * width * 0.32;
    ay = height * 0.5 + Math.sin(orbitTime * 1.12 + 0.4) * height * 0.26;
    hasAttractor = true;
  }

  const padX = Math.max(20, Math.min(34, width * 0.05));
  const padY = Math.max(18, Math.min(28, height * 0.07));
  const stepX = cols > 1 ? (width - padX * 2) / (cols - 1) : 0;
  const stepY = rows > 1 ? (height - padY * 2) / (rows - 1) : 0;
  const maxDist = Math.hypot(width, height) * 0.48;
  const halfLen = config.needleLength * 0.5;
  const dtScale = Math.min(2.2, dt * 60);
  const stiffness = config.damping * 0.52;
  const friction = Math.pow(Math.max(0.58, 0.88 - config.damping * 0.48), dtScale);

  ctx2d.clearRect(0, 0, width, height);
  if (hasAttractor) {
    const rad = Math.min(130, width * 0.28);
    const halo = ctx2d.createRadialGradient(ax, ay, 0, ax, ay, rad);
    halo.addColorStop(0, 'rgba(240,82,47,0.14)');
    halo.addColorStop(0.5, 'rgba(240,82,47,0.04)');
    halo.addColorStop(1, 'rgba(240,82,47,0)');
    ctx2d.fillStyle = halo;
    ctx2d.beginPath();
    ctx2d.arc(ax, ay, rad, 0, Math.PI * 2);
    ctx2d.fill();
  }

  ctx2d.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const py = padY + r * stepY;
    for (let col = 0; col < cols; col++) {
      const idx = r * cols + col;
      const px = padX + col * stepX;
      let target = -Math.PI * 0.25;
      let prox = 0.22;
      if (hasAttractor) {
        const dx = ax - px;
        const dy = ay - py;
        prox = Math.max(0, 1 - Math.hypot(dx, dy) / maxDist);
        const base = Math.atan2(dy, dx);
        target = config.mode === 'repel' ? base + Math.PI : config.mode === 'tangent' ? base + Math.PI * 0.5 : base;
      }
      if (reduced) {
        angles[idx] = target;
        angVel[idx] = 0;
      } else {
        const diff = Math.atan2(Math.sin(target - angles[idx]), Math.cos(target - angles[idx]));
        angVel[idx] = (angVel[idx] + diff * stiffness * dtScale) * friction;
        angles[idx] += angVel[idx];
      }
      const a = angles[idx];
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const boost = prox * prox;
      const len = halfLen * (0.82 + boost * 0.28);
      const lw = 1.15 + boost * 1.1;
      const x0 = px - cos * len;
      const y0 = py - sin * len;
      const x1 = px + cos * len;
      const y1 = py + sin * len;

      if (config.tipAccent) {
        const tx = px + cos * (len * 0.4);
        const ty = py + sin * (len * 0.4);
        ctx2d.strokeStyle = 'rgba(232,235,242,' + (0.16 + boost * 0.72).toFixed(3) + ')';
        ctx2d.lineWidth = lw;
        ctx2d.beginPath();
        ctx2d.moveTo(x0, y0);
        ctx2d.lineTo(tx, ty);
        ctx2d.stroke();

        ctx2d.strokeStyle = 'rgba(240,82,47,' + (0.32 + boost * 0.68).toFixed(3) + ')';
        ctx2d.lineWidth = lw + 0.25;
        ctx2d.beginPath();
        ctx2d.moveTo(tx, ty);
        ctx2d.lineTo(x1, y1);
        ctx2d.stroke();
      } else {
        ctx2d.strokeStyle = 'rgba(232,235,242,' + (0.16 + boost * 0.72).toFixed(3) + ')';
        ctx2d.lineWidth = lw;
        ctx2d.beginPath();
        ctx2d.moveTo(x0, y0);
        ctx2d.lineTo(x1, y1);
        ctx2d.stroke();
      }

      ctx2d.fillStyle = 'rgba(255,255,255,' + (0.14 + boost * 0.3).toFixed(3) + ')';
      ctx2d.beginPath();
      ctx2d.arc(px, py, 1, 0, Math.PI * 2);
      ctx2d.fill();
    }
  }
  if (pointerActive) {
    ctx2d.strokeStyle = 'rgba(240,82,47,0.55)';
    ctx2d.lineWidth = 1;
    ctx2d.beginPath();
    ctx2d.arc(ax, ay, 7, 0, Math.PI * 2);
    ctx2d.stroke();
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
  const r = wrap.getBoundingClientRect();
  pointerX = e.clientX - r.left;
  pointerY = e.clientY - r.top;
  pointerActive = true;
});
wrap.addEventListener('pointerleave', () => { pointerActive = false; });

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
      columns: Number(colsInput.value),
      needleLength: Number(lenInput.value),
      damping: Number(dampInput.value),
      mode,
      tipAccent: tipInput.checked,
      ambientOrbit: orbitInput.checked,
    };
    if (ctx.isActive()) {
      resizeField();
      if (!raf) drawField(0.016);
    } else if (readout) {
      readout.textContent = `${mode.toUpperCase()} · ${cols || opts.columns}×${rows || 7}`;
    }
    ctx.setReset(
      opts.columns !== 13 ||
      opts.needleLength !== 18 ||
      opts.damping !== 0.18 ||
      opts.mode !== 'attract' ||
      !opts.tipAccent ||
      !opts.ambientOrbit
    );
    ctx.setCode(codeEl, buildSnippet(opts));
  }

  modeSet.querySelectorAll('.pill-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      modeSet.querySelectorAll('.pill-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      update();
    });
  });

  [colsInput, lenInput, dampInput].forEach((el) => el.addEventListener('input', update));
  [tipInput, orbitInput].forEach((el) => el.addEventListener('change', update));
  resetBtn.addEventListener('click', () => {
    colsInput.value = 13;
    lenInput.value = 18;
    dampInput.value = 0.18;
    mode = 'attract';
    modeSet.querySelectorAll('.pill-opt').forEach((b) => b.classList.toggle('active', b.dataset.mode === 'attract'));
    tipInput.checked = true;
    orbitInput.checked = true;
    update();
  });

  update();

  return {
    onActivate() {
      resizeField();
      drawField(0.016);
      startLoop();
    },
    onDeactivate() {
      stopLoop();
    },
  };
}
