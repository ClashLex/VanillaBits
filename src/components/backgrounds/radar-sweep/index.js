export const meta = {
  id: 'radar-sweep',
  label: 'Radar Sweep',
  category: 'backgrounds',
  keywords: 'radar sweep phosphor sonar polar grid blips canvas background',
  filename: 'radar-sweep.html',
};

export const template = `
  <div class="doc-header">
    <h1>Radar Sweep</h1>
    <p>DPR-scaled polar radar screen with concentric range rings, exponential phosphor sweep decay, interactive tap-to-drop target blips, and optional Web Audio sonar ping.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>
  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="vb-rs-stage" id="rs-wrap" data-phosphor="emerald">
          <canvas class="vb-rs-canvas" id="rs-canvas" aria-hidden="true"></canvas>
          <div class="vb-rs-hud" aria-hidden="true">
            <div class="vb-rs-hud-row">
              <span class="vb-rs-pill"><span class="vb-rs-dot"></span><span id="rs-azm">AZM 000°</span></span>
              <span class="vb-rs-pill" id="rs-trk">TRK 07</span>
            </div>
            <div class="vb-rs-hud-row">
              <span id="rs-mode-label">P31 PHOSPHOR</span>
              <span>RNG 40NM</span>
            </div>
          </div>
          <div class="vb-rs-hint">Click or tap anywhere inside the scope to drop a target blip</div>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="radar-sweep" disabled>Reset</button></div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="rs-speed" label="Sweep Speed" min="0.2" max="1.6" step="0.05" value="0.65" unit="rps"></elastic-slider>
          <elastic-slider id="rs-blips" label="Target Blips" min="3" max="14" step="1" value="7"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Phosphor</span>
            <div class="pill-set" id="rs-phosphor">
              <button type="button" class="pill-opt active" data-phosphor="emerald">Emerald</button>
              <button type="button" class="pill-opt" data-phosphor="amber">Amber</button>
              <button type="button" class="pill-opt" data-phosphor="vermilion">Vermilion</button>
            </div>
          </div>
        </div>
        <div class="ctrl-row">
          <label class="switch-ctrl"><input type="checkbox" id="rs-rings" checked><span class="switch-track"></span><span>Range Rings</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="rs-audio"><span class="switch-track"></span><span>Sonar Audio</span></label>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">sweepSpeed</td><td class="prop-type">number</td><td class="prop-def">0.65</td><td>Beam rotation speed in revolutions per second (0.2–1.6 rps).</td></tr>
            <tr><td class="prop-name">phosphor</td><td class="prop-type">'emerald' | 'amber' | 'vermilion'</td><td class="prop-def">'emerald'</td><td>CRT phosphor tint with light-polarity contrast adaptation.</td></tr>
            <tr><td class="prop-name">blipCount</td><td class="prop-type">number</td><td class="prop-def">7</td><td>Initial synthetic targets on the scope; click to add custom blips.</td></tr>
            <tr><td class="prop-name">rangeRings / sonarAudio</td><td class="prop-type">boolean</td><td class="prop-def">true / false</td><td>Shows concentric range rings &amp; ticks, and enables Web Audio ping bursts.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>radar-sweep.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-radar-sweep">Copy code</button></div>
      <pre><code id="code-radar-sweep"></code></pre>
    </div>
  </div>
`;

const PHOSPHORS = {
  emerald: { label: 'P31 PHOSPHOR', dark: '52,211,153', light: '4,120,87' },
  amber: { label: 'P33 AMBER', dark: '245,166,35', light: '180,83,9' },
  vermilion: { label: 'TAC VERMILION', dark: '240,82,47', light: '194,65,12' },
};

function createBlips(count) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2;
    const jitter = (Math.random() - 0.5) * (Math.PI * 1.1 / Math.max(2, count));
    const angle = (baseAngle + jitter + Math.PI * 2) % (Math.PI * 2);
    const dist = 0.18 + Math.random() * 0.72;
    arr.push({
      angle,
      dist,
      intensity: 0.25 + Math.random() * 0.45,
      ping: 0,
      user: false,
    });
  }
  return arr;
}

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const wrap = root.querySelector('#rs-wrap');
  const canvas = root.querySelector('#rs-canvas');
  const c = canvas.getContext('2d');
  const azmEl = root.querySelector('#rs-azm');
  const trkEl = root.querySelector('#rs-trk');
  const modeLabel = root.querySelector('#rs-mode-label');
  const codeEl = root.querySelector('#code-radar-sweep');
  const speedInput = root.querySelector('#rs-speed');
  const blipsInput = root.querySelector('#rs-blips');
  const phosphorSet = root.querySelector('#rs-phosphor');
  const ringsInput = root.querySelector('#rs-rings');
  const audioInput = root.querySelector('#rs-audio');
  const resetBtn = root.querySelector('[data-reset="radar-sweep"]');

  let phosphor = 'emerald';
  let sweepAngle = Math.PI * 1.75; // Resting bearing for reduced motion
  let blips = createBlips(Number(blipsInput.value));
  let width = 0;
  let height = 0;
  let cx = 0;
  let cy = 0;
  let radius = 0;
  let last = performance.now();
  let lastPingAt = 0;
  let raf = 0;

  function resizeRadar() {
    const r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = r.width;
    height = r.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = width * 0.5;
    cy = height * 0.5;
    radius = Math.max(60, Math.min(width, height) * 0.43);
  }

  function crossedAngle(prev, next, target) {
    const TWO_PI = Math.PI * 2;
    const p = ((prev % TWO_PI) + TWO_PI) % TWO_PI;
    const n = ((next % TWO_PI) + TWO_PI) % TWO_PI;
    const t = ((target % TWO_PI) + TWO_PI) % TWO_PI;
    if (p <= n) return t > p && t <= n;
    return t > p || t <= n;
  }

  function playSonarPing(dist) {
    if (!audioInput.checked) return;
    const now = performance.now();
    if (now - lastPingAt < 95) return;
    lastPingAt = now;
    const freq = 820 + (1 - dist) * 440;
    ctx.sfx.tone(freq, { vol: 0.045, len: 0.14, to: freq * 0.96, type: 'sine' });
  }

  function syncHud() {
    const deg = Math.round((((sweepAngle + Math.PI * 0.5) * 180) / Math.PI + 360) % 360);
    if (azmEl) azmEl.textContent = `AZM ${String(deg).padStart(3, '0')}°`;
    if (trkEl) trkEl.textContent = `TRK ${String(blips.length).padStart(2, '0')}`;
    if (modeLabel) modeLabel.textContent = PHOSPHORS[phosphor].label;
  }

  function drawRadar(dt) {
    if (!wrap.offsetParent || !width || !height) return;
    const reduced = ctx.reducedMotion();
    const isLight = wrap.closest('.stage')?.dataset.stageTheme === 'light';
    const rgb = isLight ? PHOSPHORS[phosphor].light : PHOSPHORS[phosphor].dark;
    const showRings = ringsInput.checked;
    const speed = Number(speedInput.value);
    const TWO_PI = Math.PI * 2;

    if (!reduced) {
      const prevAngle = sweepAngle;
      sweepAngle = (sweepAngle + speed * TWO_PI * dt) % TWO_PI;
      for (const b of blips) {
        if (crossedAngle(prevAngle, sweepAngle, b.angle)) {
          b.intensity = 1;
          b.ping = 1;
          playSonarPing(b.dist);
        }
      }
    }

    c.clearRect(0, 0, width, height);

    // Subtle polar backing disc
    c.fillStyle = isLight ? `rgba(${rgb},0.04)` : `rgba(${rgb},0.045)`;
    c.beginPath();
    c.arc(cx, cy, radius, 0, TWO_PI);
    c.fill();

    // Concentric range rings, crosshairs, degree ticks
    if (showRings) {
      for (let i = 1; i <= 4; i++) {
        const rr = (radius * i) / 4;
        c.strokeStyle = `rgba(${rgb},${(i === 4 ? 0.34 : 0.16).toFixed(2)})`;
        c.lineWidth = i === 4 ? 1.25 : 1;
        c.setLineDash(i < 4 ? [3, 5] : []);
        c.beginPath();
        c.arc(cx, cy, rr, 0, TWO_PI);
        c.stroke();
      }
      c.setLineDash([]);

      // Crosshairs
      c.strokeStyle = `rgba(${rgb},0.16)`;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(cx - radius, cy);
      c.lineTo(cx + radius, cy);
      c.moveTo(cx, cy - radius);
      c.lineTo(cx, cy + radius);
      c.stroke();

      // Diagonal faint axes
      c.strokeStyle = `rgba(${rgb},0.08)`;
      const diag = radius * Math.SQRT1_2;
      c.beginPath();
      c.moveTo(cx - diag, cy - diag);
      c.lineTo(cx + diag, cy + diag);
      c.moveTo(cx + diag, cy - diag);
      c.lineTo(cx - diag, cy + diag);
      c.stroke();

      // 72 compass ticks
      for (let t = 0; t < 72; t++) {
        const a = (t / 72) * TWO_PI;
        const major = t % 6 === 0;
        const inner = radius - (major ? 8 : 4);
        c.strokeStyle = `rgba(${rgb},${major ? 0.42 : 0.18})`;
        c.lineWidth = major ? 1.2 : 0.9;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        c.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        c.stroke();
      }

      // Cardinal bearing numerals
      c.font = '500 9px "IBM Plex Mono", ui-monospace, monospace';
      c.fillStyle = `rgba(${rgb},${isLight ? 0.72 : 0.56})`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('000', cx, cy - radius - 11);
      c.fillText('180', cx, cy + radius + 11);
      c.fillText('090', cx + radius + 16, cy);
      c.fillText('270', cx - radius - 16, cy);
    } else {
      // Minimal outer bezel ring even when range rings are hidden
      c.strokeStyle = `rgba(${rgb},0.28)`;
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(cx, cy, radius, 0, TWO_PI);
      c.stroke();
    }

    // Phosphor sweep wedge with exponential angular decay
    const trailSpan = 1.22; // ~70°
    const slices = 28;
    const step = trailSpan / slices;
    for (let s = 0; s < slices; s++) {
      const frac = 1 - s / slices;
      const a0 = sweepAngle - (s + 1) * step;
      const a1 = sweepAngle - s * step + 0.008;
      const alpha = Math.pow(frac, 2.35) * (isLight ? 0.2 : 0.3);
      c.fillStyle = `rgba(${rgb},${alpha.toFixed(4)})`;
      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, radius, a0, a1);
      c.closePath();
      c.fill();
    }

    // Crisp leading beam
    const bx = cx + Math.cos(sweepAngle) * radius;
    const by = cy + Math.sin(sweepAngle) * radius;
    c.strokeStyle = `rgba(${rgb},${isLight ? 0.88 : 0.96})`;
    c.lineWidth = 1.75;
    c.shadowColor = `rgba(${rgb},${isLight ? 0.25 : 0.75})`;
    c.shadowBlur = isLight ? 4 : 10;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(bx, by);
    c.stroke();
    c.shadowBlur = 0;

    // Target blips + expanding ping rings
    for (const b of blips) {
      if (!reduced) {
        b.intensity = Math.max(0.14, b.intensity * Math.exp(-0.78 * dt));
        if (b.ping > 0.01) b.ping *= Math.exp(-1.9 * dt);
        else b.ping = 0;
      }
      const px = cx + Math.cos(b.angle) * (b.dist * radius);
      const py = cy + Math.sin(b.angle) * (b.dist * radius);
      const glowAlpha = reduced ? 0.78 : b.intensity;

      if (b.ping > 0.02) {
        const pr = 5 + (1 - b.ping) * 26;
        c.strokeStyle = `rgba(${rgb},${(b.ping * 0.7).toFixed(3)})`;
        c.lineWidth = 1.25;
        c.beginPath();
        c.arc(px, py, pr, 0, TWO_PI);
        c.stroke();
      }

      // Outer phosphor bloom
      c.fillStyle = `rgba(${rgb},${(glowAlpha * (isLight ? 0.24 : 0.34)).toFixed(3)})`;
      c.beginPath();
      c.arc(px, py, b.user ? 8.5 : 7, 0, TWO_PI);
      c.fill();

      // Core dot
      c.fillStyle = b.user && !isLight
        ? `rgba(255,255,255,${Math.min(1, glowAlpha + 0.12).toFixed(3)})`
        : `rgba(${rgb},${Math.min(1, glowAlpha + 0.1).toFixed(3)})`;
      c.beginPath();
      c.arc(px, py, b.user ? 3.2 : 2.6, 0, TWO_PI);
      c.fill();
    }

    // Center pivot reticle
    c.fillStyle = `rgba(${rgb},0.95)`;
    c.beginPath();
    c.arc(cx, cy, 3, 0, TWO_PI);
    c.fill();

    syncHud();
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    drawRadar(dt);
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
    resizeRadar();
    if (!raf) drawRadar(0.016);
  });
  ro.observe(wrap);

  wrap.addEventListener('pointerdown', (e) => {
    if (!ctx.isActive() || !radius) return;
    const r = wrap.getBoundingClientRect();
    const dx = e.clientX - r.left - cx;
    const dy = e.clientY - r.top - cy;
    const d = Math.hypot(dx, dy) / radius;
    if (d > 0.96) return;
    const angle = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2);
    blips.push({
      angle,
      dist: Math.max(0.08, Math.min(0.92, d)),
      intensity: 1,
      ping: 1,
      user: true,
    });
    if (blips.length > 24) blips.shift();
    playSonarPing(Math.min(0.92, d));
    syncHud();
    if (!raf) drawRadar(0.016);
  });

  const stageEl = wrap.closest('.stage');
  const mo = stageEl ? new MutationObserver(() => {
    if (ctx.isActive() && !raf) drawRadar(0.016);
  }) : null;
  mo?.observe(stageEl, { attributes: true, attributeFilter: ['data-stage-theme'] });

  function buildSnippet(opts) {
    const ph = PHOSPHORS[opts.phosphor] || PHOSPHORS.emerald;
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Radar Sweep</title>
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
.vb-rs-stage { max-width: min(100%, 720px); }
</style>
</head>
<body>
<div class="vb-rs-stage" id="rs-wrap" data-phosphor="${opts.phosphor}">
  <canvas class="vb-rs-canvas" id="rs-canvas" aria-hidden="true"></canvas>
  <div class="vb-rs-hud" aria-hidden="true">
    <div class="vb-rs-hud-row">
      <span class="vb-rs-pill"><span class="vb-rs-dot"></span><span id="rs-azm">AZM 000°</span></span>
      <span class="vb-rs-pill" id="rs-trk">TRK ${String(opts.blipCount).padStart(2, '0')}</span>
    </div>
    <div class="vb-rs-hud-row">
      <span>${ph.label}</span>
      <span>RNG 40NM</span>
    </div>
  </div>
  <div class="vb-rs-hint">Click or tap anywhere inside the scope to drop a target blip</div>
</div>
<script>
const config = ${JSON.stringify(opts, null, 2)};
const PALETTE = ${JSON.stringify(PHOSPHORS)};
const wrap = document.getElementById('rs-wrap');
const canvas = document.getElementById('rs-canvas');
const azmEl = document.getElementById('rs-azm');
const trkEl = document.getElementById('rs-trk');
const ctx2d = canvas.getContext('2d');
const TWO_PI = Math.PI * 2;
let sweepAngle = Math.PI * 1.75;
let blips = Array.from({ length: config.blipCount }, (_, i) => ({
  angle: ((i / config.blipCount) * TWO_PI + (Math.random() - 0.5) * 0.45 + TWO_PI) % TWO_PI,
  dist: 0.18 + Math.random() * 0.72,
  intensity: 0.25 + Math.random() * 0.45,
  ping: 0,
  user: false,
}));
let width = 0, height = 0, cx = 0, cy = 0, radius = 0;
let last = performance.now(), lastPingAt = 0, raf = 0;
let audioCtx = null;

function pingTone(dist) {
  if (!config.sonarAudio) return;
  const now = performance.now();
  if (now - lastPingAt < 95) return;
  lastPingAt = now;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const freq = 820 + (1 - dist) * 440;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.14);
  gain.gain.setValueAtTime(0.04, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.15);
}

function resize() {
  const r = wrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = r.width;
  height = r.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx = width * 0.5;
  cy = height * 0.5;
  radius = Math.max(60, Math.min(width, height) * 0.43);
}

function crossed(p, n, t) {
  return p <= n ? t > p && t <= n : t > p || t <= n;
}

function draw(dt) {
  if (!width || !height) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rgb = (PALETTE[config.phosphor] || PALETTE.emerald).dark;

  if (!reduced) {
    const prev = sweepAngle;
    sweepAngle = (sweepAngle + config.sweepSpeed * TWO_PI * dt) % TWO_PI;
    for (const b of blips) {
      if (crossed(prev, sweepAngle, b.angle)) {
        b.intensity = 1;
        b.ping = 1;
        pingTone(b.dist);
      }
    }
  }

  ctx2d.clearRect(0, 0, width, height);
  ctx2d.fillStyle = 'rgba(' + rgb + ',0.045)';
  ctx2d.beginPath();
  ctx2d.arc(cx, cy, radius, 0, TWO_PI);
  ctx2d.fill();

  if (config.rangeRings) {
    for (let i = 1; i <= 4; i++) {
      ctx2d.strokeStyle = 'rgba(' + rgb + ',' + (i === 4 ? 0.34 : 0.16) + ')';
      ctx2d.lineWidth = i === 4 ? 1.25 : 1;
      ctx2d.setLineDash(i < 4 ? [3, 5] : []);
      ctx2d.beginPath();
      ctx2d.arc(cx, cy, (radius * i) / 4, 0, TWO_PI);
      ctx2d.stroke();
    }
    ctx2d.setLineDash([]);
    ctx2d.strokeStyle = 'rgba(' + rgb + ',0.16)';
    ctx2d.lineWidth = 1;
    ctx2d.beginPath();
    ctx2d.moveTo(cx - radius, cy);
    ctx2d.lineTo(cx + radius, cy);
    ctx2d.moveTo(cx, cy - radius);
    ctx2d.lineTo(cx, cy + radius);
    ctx2d.stroke();
    for (let t = 0; t < 72; t++) {
      const a = (t / 72) * TWO_PI;
      const major = t % 6 === 0;
      const inner = radius - (major ? 8 : 4);
      ctx2d.strokeStyle = 'rgba(' + rgb + ',' + (major ? 0.42 : 0.18) + ')';
      ctx2d.lineWidth = major ? 1.2 : 0.9;
      ctx2d.beginPath();
      ctx2d.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx2d.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx2d.stroke();
    }
  } else {
    ctx2d.strokeStyle = 'rgba(' + rgb + ',0.28)';
    ctx2d.lineWidth = 1.2;
    ctx2d.beginPath();
    ctx2d.arc(cx, cy, radius, 0, TWO_PI);
    ctx2d.stroke();
  }

  const slices = 28;
  const step = 1.22 / slices;
  for (let s = 0; s < slices; s++) {
    const frac = 1 - s / slices;
    ctx2d.fillStyle = 'rgba(' + rgb + ',' + (Math.pow(frac, 2.35) * 0.3).toFixed(4) + ')';
    ctx2d.beginPath();
    ctx2d.moveTo(cx, cy);
    ctx2d.arc(cx, cy, radius, sweepAngle - (s + 1) * step, sweepAngle - s * step + 0.008);
    ctx2d.closePath();
    ctx2d.fill();
  }

  ctx2d.strokeStyle = 'rgba(' + rgb + ',0.96)';
  ctx2d.lineWidth = 1.75;
  ctx2d.shadowColor = 'rgba(' + rgb + ',0.75)';
  ctx2d.shadowBlur = 10;
  ctx2d.beginPath();
  ctx2d.moveTo(cx, cy);
  ctx2d.lineTo(cx + Math.cos(sweepAngle) * radius, cy + Math.sin(sweepAngle) * radius);
  ctx2d.stroke();
  ctx2d.shadowBlur = 0;

  for (const b of blips) {
    if (!reduced) {
      b.intensity = Math.max(0.14, b.intensity * Math.exp(-0.78 * dt));
      b.ping = b.ping > 0.01 ? b.ping * Math.exp(-1.9 * dt) : 0;
    }
    const px = cx + Math.cos(b.angle) * (b.dist * radius);
    const py = cy + Math.sin(b.angle) * (b.dist * radius);
    const g = reduced ? 0.78 : b.intensity;
    if (b.ping > 0.02) {
      ctx2d.strokeStyle = 'rgba(' + rgb + ',' + (b.ping * 0.7).toFixed(3) + ')';
      ctx2d.lineWidth = 1.25;
      ctx2d.beginPath();
      ctx2d.arc(px, py, 5 + (1 - b.ping) * 26, 0, TWO_PI);
      ctx2d.stroke();
    }
    ctx2d.fillStyle = 'rgba(' + rgb + ',' + (g * 0.34).toFixed(3) + ')';
    ctx2d.beginPath();
    ctx2d.arc(px, py, b.user ? 8.5 : 7, 0, TWO_PI);
    ctx2d.fill();
    ctx2d.fillStyle = b.user ? 'rgba(255,255,255,' + Math.min(1, g + 0.12).toFixed(3) + ')' : 'rgba(' + rgb + ',' + Math.min(1, g + 0.1).toFixed(3) + ')';
    ctx2d.beginPath();
    ctx2d.arc(px, py, b.user ? 3.2 : 2.6, 0, TWO_PI);
    ctx2d.fill();
  }

  ctx2d.fillStyle = 'rgba(' + rgb + ',0.95)';
  ctx2d.beginPath();
  ctx2d.arc(cx, cy, 3, 0, TWO_PI);
  ctx2d.fill();

  const deg = Math.round((((sweepAngle + Math.PI * 0.5) * 180) / Math.PI + 360) % 360);
  if (azmEl) azmEl.textContent = 'AZM ' + String(deg).padStart(3, '0') + '°';
  if (trkEl) trkEl.textContent = 'TRK ' + String(blips.length).padStart(2, '0');
}

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  draw(dt);
  if (!document.hidden) raf = requestAnimationFrame(tick);
  else raf = 0;
}

wrap.addEventListener('pointerdown', (e) => {
  if (!radius) return;
  const r = wrap.getBoundingClientRect();
  const dx = e.clientX - r.left - cx;
  const dy = e.clientY - r.top - cy;
  const d = Math.hypot(dx, dy) / radius;
  if (d > 0.96) return;
  blips.push({ angle: (Math.atan2(dy, dx) + TWO_PI) % TWO_PI, dist: Math.max(0.08, Math.min(0.92, d)), intensity: 1, ping: 1, user: true });
  if (blips.length > 24) blips.shift();
  pingTone(Math.min(0.92, d));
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

  function update(rebuildBlips = false) {
    const count = Number(blipsInput.value);
    if (rebuildBlips) blips = createBlips(count);
    const opts = {
      sweepSpeed: Number(speedInput.value),
      phosphor,
      blipCount: count,
      rangeRings: ringsInput.checked,
      sonarAudio: audioInput.checked,
    };
    wrap.dataset.phosphor = opts.phosphor;
    syncHud();
    if (ctx.isActive() && !raf) drawRadar(0.016);
    ctx.setReset(
      opts.sweepSpeed !== 0.65 ||
      opts.phosphor !== 'emerald' ||
      opts.blipCount !== 7 ||
      !opts.rangeRings ||
      opts.sonarAudio
    );
    ctx.setCode(codeEl, buildSnippet(opts));
  }

  phosphorSet.querySelectorAll('.pill-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      phosphorSet.querySelectorAll('.pill-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      phosphor = btn.dataset.phosphor;
      update(false);
    });
  });

  speedInput.addEventListener('input', () => update(false));
  blipsInput.addEventListener('input', () => update(true));
  ringsInput.addEventListener('change', () => update(false));
  audioInput.addEventListener('change', () => {
    if (audioInput.checked) {
      ctx.sfx.tone(980, { vol: 0.045, len: 0.11, to: 940, type: 'sine' });
    }
    update(false);
  });

  resetBtn.addEventListener('click', () => {
    speedInput.value = 0.65;
    blipsInput.value = 7;
    phosphor = 'emerald';
    phosphorSet.querySelectorAll('.pill-opt').forEach((b) => b.classList.toggle('active', b.dataset.phosphor === 'emerald'));
    ringsInput.checked = true;
    audioInput.checked = false;
    update(true);
  });

  update(false);

  return {
    onActivate() {
      resizeRadar();
      drawRadar(0.016);
      startLoop();
    },
    onDeactivate() {
      stopLoop();
    },
  };
}
