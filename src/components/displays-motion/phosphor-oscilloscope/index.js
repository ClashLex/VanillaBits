export const meta = {
  id: 'phosphor-oscilloscope',
  label: 'Phosphor Oscilloscope',
  category: 'displays-motion',
  keywords: 'buttoned phosphor oscilloscope crt waveform audio canvas synth monitor',
  filename: 'phosphor-oscilloscope.html',
};

export const template = `
<div class="doc-header">
  <h1>Phosphor Oscilloscope</h1>
  <p>Recessed CRT benchtop waveform monitor with DPR-scaled 2D canvas, etched coordinate graticule, glowing phosphor persistence decay, five synthesized signal modes, and damped audio transient pinging.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>

<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage" data-stage-theme="light">
      <div class="osc-chassis" id="osc-chassis" data-phosphor="green" data-frozen="false">
        <div class="osc-topbar">
          <span class="osc-brand"><i class="osc-led" aria-hidden="true"></i>VB-402 CRT SCOPE</span>
          <span class="osc-meta" id="osc-meta">SINE · 3.0 Hz · 68%</span>
        </div>
        <div class="osc-bezel">
          <div class="osc-screen">
            <canvas class="osc-canvas" id="osc-canvas" role="img" aria-label="Live phosphor oscilloscope waveform display"></canvas>
            <div class="osc-hud" id="osc-hud">CH1 · RUN</div>
            <div class="osc-glass" aria-hidden="true"></div>
          </div>
        </div>
        <div class="osc-keys">
          <button type="button" class="osc-key osc-key-hot" id="osc-ping">Ping Tone</button>
          <button type="button" class="osc-key" id="osc-hold" aria-pressed="false">Hold / Freeze</button>
          <button type="button" class="osc-key" id="osc-cycle">Next Wave</button>
        </div>
      </div>
      <div class="stage-foot">
        <span>Press Ping Tone to fire an audio burst onto the phosphor beam, or Hold to freeze.</span>
        <span class="stage-badge">Trace: <strong id="osc-readout">Sine · Live</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <button type="button" class="reset-btn" data-reset="phosphor-oscilloscope" disabled>Reset</button>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="osc-freq" label="Frequency" min="1" max="12" step="1" value="3" unit="Hz"></elastic-slider>
        <elastic-slider id="osc-amp" label="Amplitude" min="20" max="95" step="1" value="68" unit="%"></elastic-slider>
        <elastic-slider id="osc-persist" label="Persistence" min="0.05" max="0.35" step="0.01" value="0.14"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Waveform</span>
          <div class="pill-set" id="osc-wave">
            <button type="button" class="pill-opt active" data-wave="sine">Sine</button>
            <button type="button" class="pill-opt" data-wave="square">Square</button>
            <button type="button" class="pill-opt" data-wave="saw">Saw</button>
            <button type="button" class="pill-opt" data-wave="fm">FM</button>
            <button type="button" class="pill-opt" data-wave="lissajous">Lissajous</button>
          </div>
        </div>
        <div class="seg-ctrl">
          <span class="ctrl-label">Phosphor</span>
          <div class="pill-set" id="osc-phosphor">
            <button type="button" class="pill-opt active" data-ph="green">P31 Green</button>
            <button type="button" class="pill-opt" data-ph="amber">Amber</button>
            <button type="button" class="pill-opt" data-ph="vermilion">Vermilion</button>
          </div>
        </div>
        <label class="switch-ctrl">
          <input type="checkbox" id="osc-grat" checked>
          <span class="switch-track"></span>
          <span>Graticule</span>
        </label>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head"><h2>Props</h2></div>
    <div class="props-wrap">
      <table class="props-table">
        <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td class="prop-name">waveform</td><td class="prop-type">'sine' | 'square' | 'saw' | 'fm' | 'lissajous'</td><td class="prop-def">'sine'</td><td>Synthesized trace generator rendered on the CRT sweep buffer.</td></tr>
          <tr><td class="prop-name">phosphor</td><td class="prop-type">'green' | 'amber' | 'vermilion'</td><td class="prop-def">'green'</td><td>CRT phosphor coating emission palette and bloom color.</td></tr>
          <tr><td class="prop-name">frequency</td><td class="prop-type">number</td><td class="prop-def">3</td><td>Harmonic cycles displayed across the horizontal timebase (1 to 12).</td></tr>
          <tr><td class="prop-name">amplitude</td><td class="prop-type">number</td><td class="prop-def">68</td><td>Vertical deflection gain percentage of full CRT height (20 to 95%).</td></tr>
          <tr><td class="prop-name">persistence</td><td class="prop-type">number</td><td class="prop-def">0.14</td><td>Alpha decay per frame; lower values retain longer glowing afterglow trails.</td></tr>
          <tr><td class="prop-name">graticule</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Draws etched 8×6 coordinate divisions and center axis sub-ticks.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-oscilloscope">Copy code</button></div>
    <pre><code id="code-oscilloscope"></code></pre>
  </div>
</div>
`;

const PHOSPHORS = {
  green: { bg: [6, 17, 11], core: '#a8ffcb', glow: '#26f07e', grid: 'rgba(62, 232, 134, 0.14)', axis: 'rgba(92, 255, 162, 0.28)' },
  amber: { bg: [18, 11, 5], core: '#ffe2a6', glow: '#ff9624', grid: 'rgba(255, 164, 62, 0.14)', axis: 'rgba(255, 186, 98, 0.28)' },
  vermilion: { bg: [19, 7, 6], core: '#ffd0c4', glow: '#f0522f', grid: 'rgba(240, 82, 47, 0.15)', axis: 'rgba(255, 116, 84, 0.3)' },
};

const WAVE_ORDER = ['sine', 'square', 'saw', 'fm', 'lissajous'];
const WAVE_NAMES = { sine: 'Sine', square: 'Square', saw: 'Saw', fm: 'FM Bell', lissajous: 'Lissajous' };

export async function init(root, ctx) {
  const chassis = root.querySelector('#osc-chassis');
  const canvas = root.querySelector('#osc-canvas');
  const c2d = canvas.getContext('2d');
  const metaEl = root.querySelector('#osc-meta');
  const hudEl = root.querySelector('#osc-hud');
  const readoutEl = root.querySelector('#osc-readout');
  const pingBtn = root.querySelector('#osc-ping');
  const holdBtn = root.querySelector('#osc-hold');
  const cycleBtn = root.querySelector('#osc-cycle');
  const waveBtns = Array.from(root.querySelectorAll('#osc-wave .pill-opt'));
  const phBtns = Array.from(root.querySelectorAll('#osc-phosphor .pill-opt'));
  const freqSlider = root.querySelector('#osc-freq');
  const ampSlider = root.querySelector('#osc-amp');
  const persistSlider = root.querySelector('#osc-persist');
  const gratChk = root.querySelector('#osc-grat');
  const resetBtn = root.querySelector('[data-reset="phosphor-oscilloscope"]');
  const codeEl = root.querySelector('#code-oscilloscope');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let wave = 'sine';
  let phosphor = 'green';
  let freq = 3;
  let amp = 68;
  let persistence = 0.14;
  let showGrat = true;
  let frozen = false;
  let raf = 0;
  let phase = 0;
  let burstEnv = 0;
  let burstPhase = 0;
  let lastT = 0;
  let width = 460;
  let height = 258;
  let ro = null;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width || 460));
    const h = Math.max(112, Math.round(rect.height || w * (9 / 16)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = w;
    height = h;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    clearScreen();
  }

  function clearScreen() {
    const p = PHOSPHORS[phosphor];
    c2d.fillStyle = `rgb(${p.bg[0]}, ${p.bg[1]}, ${p.bg[2]})`;
    c2d.fillRect(0, 0, width, height);
  }

  function drawGraticule(p) {
    if (!showGrat) return;
    const cols = 8;
    const rows = 6;
    c2d.save();
    c2d.lineWidth = 1;
    c2d.strokeStyle = p.grid;
    c2d.beginPath();
    for (let i = 1; i < cols; i++) {
      const x = Math.round((width / cols) * i) + 0.5;
      c2d.moveTo(x, 0);
      c2d.lineTo(x, height);
    }
    for (let j = 1; j < rows; j++) {
      const y = Math.round((height / rows) * j) + 0.5;
      c2d.moveTo(0, y);
      c2d.lineTo(width, y);
    }
    c2d.stroke();

    c2d.strokeStyle = p.axis;
    c2d.beginPath();
    const cx = Math.round(width / 2) + 0.5;
    const cy = Math.round(height / 2) + 0.5;
    c2d.moveTo(0, cy);
    c2d.lineTo(width, cy);
    c2d.moveTo(cx, 0);
    c2d.lineTo(cx, height);
    for (let i = 1; i < cols * 5; i++) {
      const tx = (width / (cols * 5)) * i;
      c2d.moveTo(tx, cy - 3);
      c2d.lineTo(tx, cy + 3);
    }
    for (let j = 1; j < rows * 5; j++) {
      const ty = (height / (rows * 5)) * j;
      c2d.moveTo(cx - 3, ty);
      c2d.lineTo(cx + 3, ty);
    }
    c2d.stroke();
    c2d.restore();
  }

  function sampleWave(u) {
    const theta = u * Math.PI * 2 * freq + phase;
    let y = 0;
    if (wave === 'sine') {
      y = Math.sin(theta);
    } else if (wave === 'square') {
      for (let h = 1; h <= 9; h += 2) {
        y += Math.sin(theta * h) / h;
      }
      y *= 1.18;
    } else if (wave === 'saw') {
      const cyc = ((u * freq + phase / (Math.PI * 2)) % 1 + 1) % 1;
      y = 2 * cyc - 1;
    } else if (wave === 'fm') {
      const modIndex = 2.4 + burstEnv * 2.2;
      y = Math.sin(theta + modIndex * Math.sin(theta * 1.5 - phase * 0.6));
    }
    if (burstEnv > 0.004) {
      const envBell = Math.sin(u * Math.PI);
      const transient = Math.sin(u * Math.PI * 2 * (freq * 3.5 + 7) + burstPhase) * burstEnv * 0.52 * envBell;
      y = y * (1 + burstEnv * 0.25) + transient;
    }
    return Math.max(-1.15, Math.min(1.15, y));
  }

  function drawFrame(clearFull = false) {
    const p = PHOSPHORS[phosphor];
    if (clearFull) {
      c2d.fillStyle = `rgb(${p.bg[0]}, ${p.bg[1]}, ${p.bg[2]})`;
    } else {
      c2d.fillStyle = `rgba(${p.bg[0]}, ${p.bg[1]}, ${p.bg[2]}, ${persistence})`;
    }
    c2d.fillRect(0, 0, width, height);
    drawGraticule(p);

    const midY = height / 2;
    const midX = width / 2;
    const gainY = (height * 0.44) * (amp / 100);
    const gainX = (width * 0.36) * (amp / 100);
    const samples = 240;

    const tracePath = () => {
      c2d.beginPath();
      if (wave === 'lissajous') {
        const a = Math.max(1, Math.round(freq));
        const b = a + 1;
        for (let i = 0; i <= samples; i++) {
          const t = (i / samples) * Math.PI * 2;
          const burst = burstEnv > 0.004 ? 1 + burstEnv * 0.16 * Math.sin(t * 7 + burstPhase) : 1;
          const x = midX + Math.sin(a * t + phase) * gainX * burst;
          const y = midY + Math.sin(b * t + phase * 0.35) * gainY * burst;
          if (i === 0) c2d.moveTo(x, y);
          else c2d.lineTo(x, y);
        }
      } else {
        for (let i = 0; i <= samples; i++) {
          const u = i / samples;
          const x = u * width;
          const y = midY - sampleWave(u) * gainY;
          if (i === 0) c2d.moveTo(x, y);
          else c2d.lineTo(x, y);
        }
      }
    };

    c2d.save();
    c2d.lineCap = 'round';
    c2d.lineJoin = 'round';

    // Outer phosphor bloom pass
    c2d.strokeStyle = p.glow;
    c2d.lineWidth = 4.6 + burstEnv * 2.2;
    c2d.globalAlpha = 0.36;
    c2d.shadowColor = p.glow;
    c2d.shadowBlur = 14 + burstEnv * 10;
    tracePath();
    c2d.stroke();

    // Hot electron beam core
    c2d.strokeStyle = p.core;
    c2d.lineWidth = 1.75;
    c2d.globalAlpha = 0.96;
    c2d.shadowColor = p.glow;
    c2d.shadowBlur = 6;
    tracePath();
    c2d.stroke();

    // Traveling beam spot for Lissajous or active transient
    if (wave === 'lissajous' || burstEnv > 0.02) {
      let bx;
      let by;
      if (wave === 'lissajous') {
        const a = Math.max(1, Math.round(freq));
        const b = a + 1;
        const tSpot = (phase * 1.4) % (Math.PI * 2);
        bx = midX + Math.sin(a * tSpot + phase) * gainX;
        by = midY + Math.sin(b * tSpot + phase * 0.35) * gainY;
      } else {
        const uSpot = ((phase * 0.35) % 1 + 1) % 1;
        bx = uSpot * width;
        by = midY - sampleWave(uSpot) * gainY;
      }
      c2d.fillStyle = '#ffffff';
      c2d.shadowColor = p.glow;
      c2d.shadowBlur = 14;
      c2d.beginPath();
      c2d.arc(bx, by, 2.8 + burstEnv * 1.6, 0, Math.PI * 2);
      c2d.fill();
    }
    c2d.restore();
  }

  function tick(now) {
    raf = 0;
    if (!ctx.isActive() || frozen) return;
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
    lastT = now;

    if (ctx.reducedMotion()) {
      burstEnv = 0;
      drawFrame(true);
      return;
    }

    phase += dt * (wave === 'lissajous' ? 1.35 : 3.2);
    if (burstEnv > 0.002) {
      burstEnv *= Math.exp(-dt * 3.4);
      burstPhase += dt * 34;
    } else {
      burstEnv = 0;
    }
    drawFrame(false);
    raf = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    lastT = 0;
  }

  function startLoop() {
    if (raf || frozen || !ctx.isActive()) return;
    if (ctx.reducedMotion()) {
      drawFrame(true);
      return;
    }
    lastT = 0;
    raf = requestAnimationFrame(tick);
  }

  function updateReadouts() {
    chassis.dataset.phosphor = phosphor;
    chassis.dataset.frozen = String(frozen);
    holdBtn.setAttribute('aria-pressed', String(frozen));
    holdBtn.textContent = frozen ? 'Resume' : 'Hold / Freeze';
    metaEl.textContent = `${WAVE_NAMES[wave].toUpperCase()} · ${freq}.0 Hz · ${amp}%`;
    hudEl.textContent = `CH1 · ${frozen ? 'HOLD' : 'RUN'}`;
    readoutEl.textContent = `${WAVE_NAMES[wave]} · ${frozen ? 'Frozen' : 'Live'}`;
    waveBtns.forEach((b) => b.classList.toggle('active', b.dataset.wave === wave));
    phBtns.forEach((b) => b.classList.toggle('active', b.dataset.ph === phosphor));
  }

  function buildSnippet() {
    return `<div class="osc-chassis" id="osc-chassis" data-phosphor="${phosphor}" data-frozen="false">
  <div class="osc-topbar">
    <span class="osc-brand"><i class="osc-led" aria-hidden="true"></i>VB-402 CRT SCOPE</span>
    <span class="osc-meta" id="osc-meta">${WAVE_NAMES[wave].toUpperCase()} · ${freq}.0 Hz · ${amp}%</span>
  </div>
  <div class="osc-bezel">
    <div class="osc-screen">
      <canvas class="osc-canvas" id="osc-canvas" role="img" aria-label="Live phosphor oscilloscope waveform display"></canvas>
      <div class="osc-hud" id="osc-hud">CH1 · RUN</div>
      <div class="osc-glass" aria-hidden="true"></div>
    </div>
  </div>
  <div class="osc-keys">
    <button type="button" class="osc-key osc-key-hot" id="osc-ping">Ping Tone</button>
    <button type="button" class="osc-key" id="osc-hold" aria-pressed="false">Hold / Freeze</button>
    <button type="button" class="osc-key" id="osc-cycle">Next Wave</button>
  </div>
</div>

<style>
${standaloneCss.trim()}
</style>

<script>
(() => {
  const chassis = document.getElementById('osc-chassis');
  const canvas = document.getElementById('osc-canvas');
  const c = canvas.getContext('2d');
  const metaEl = document.getElementById('osc-meta');
  const hudEl = document.getElementById('osc-hud');
  const pingBtn = document.getElementById('osc-ping');
  const holdBtn = document.getElementById('osc-hold');
  const cycleBtn = document.getElementById('osc-cycle');

  const PAL = {
    green: { bg: [6, 17, 11], core: '#a8ffcb', glow: '#26f07e', grid: 'rgba(62,232,134,0.14)', axis: 'rgba(92,255,162,0.28)' },
    amber: { bg: [18, 11, 5], core: '#ffe2a6', glow: '#ff9624', grid: 'rgba(255,164,62,0.14)', axis: 'rgba(255,186,98,0.28)' },
    vermilion: { bg: [19, 7, 6], core: '#ffd0c4', glow: '#f0522f', grid: 'rgba(240,82,47,0.15)', axis: 'rgba(255,116,84,0.3)' },
  };
  const WAVES = ['sine', 'square', 'saw', 'fm', 'lissajous'];
  let wave = '${wave}';
  const phosphor = '${phosphor}';
  const freq = ${freq};
  const amp = ${amp};
  const persistence = ${persistence.toFixed(2)};
  const showGrat = ${showGrat};
  let frozen = false, raf = 0, phase = 0, burstEnv = 0, burstPhase = 0, lastT = 0, width = 460, height = 258, ac;

  function playTone() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ac) ac = new AC();
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = wave === 'saw' ? 'sawtooth' : wave === 'square' ? 'square' : 'sine';
    osc.frequency.setValueAtTime(220 + freq * 44, t);
    osc.frequency.exponentialRampToValueAtTime(160 + freq * 28, t + 0.34);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.36);
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    width = Math.max(200, Math.round(r.width || 460));
    height = Math.max(112, Math.round(r.height || width * 9 / 16));
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function sample(u) {
    const th = u * Math.PI * 2 * freq + phase;
    let y = 0;
    if (wave === 'sine') y = Math.sin(th);
    else if (wave === 'square') { for (let h = 1; h <= 9; h += 2) y += Math.sin(th * h) / h; y *= 1.18; }
    else if (wave === 'saw') y = 2 * (((u * freq + phase / (Math.PI * 2)) % 1 + 1) % 1) - 1;
    else y = Math.sin(th + (2.4 + burstEnv * 2.2) * Math.sin(th * 1.5 - phase * 0.6));
    if (burstEnv > 0.004) y = y * (1 + burstEnv * 0.25) + Math.sin(u * Math.PI * 2 * (freq * 3.5 + 7) + burstPhase) * burstEnv * 0.52 * Math.sin(u * Math.PI);
    return Math.max(-1.15, Math.min(1.15, y));
  }

  function draw(clearFull) {
    const p = PAL[phosphor];
    c.fillStyle = clearFull ? \`rgb(\${p.bg.join(',')})\` : \`rgba(\${p.bg.join(',')},\${persistence})\`;
    c.fillRect(0, 0, width, height);
    if (showGrat) {
      c.strokeStyle = p.grid; c.lineWidth = 1; c.beginPath();
      for (let i = 1; i < 8; i++) { const x = Math.round(width * i / 8) + 0.5; c.moveTo(x, 0); c.lineTo(x, height); }
      for (let j = 1; j < 6; j++) { const y = Math.round(height * j / 6) + 0.5; c.moveTo(0, y); c.lineTo(width, y); }
      c.stroke();
      c.strokeStyle = p.axis; c.beginPath();
      c.moveTo(0, height / 2); c.lineTo(width, height / 2);
      c.moveTo(width / 2, 0); c.lineTo(width / 2, height);
      c.stroke();
    }
    const midX = width / 2, midY = height / 2, gY = height * 0.44 * (amp / 100), gX = width * 0.36 * (amp / 100);
    const trace = () => {
      c.beginPath();
      for (let i = 0; i <= 240; i++) {
        const u = i / 240;
        let x, y;
        if (wave === 'lissajous') {
          const t = u * Math.PI * 2;
          x = midX + Math.sin(freq * t + phase) * gX;
          y = midY + Math.sin((freq + 1) * t + phase * 0.35) * gY;
        } else {
          x = u * width;
          y = midY - sample(u) * gY;
        }
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
    };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = p.glow; c.lineWidth = 4.6 + burstEnv * 2.2; c.globalAlpha = 0.36; c.shadowColor = p.glow; c.shadowBlur = 14;
    trace(); c.stroke();
    c.strokeStyle = p.core; c.lineWidth = 1.75; c.globalAlpha = 0.96; c.shadowBlur = 6;
    trace(); c.stroke();
    c.restore();
  }

  function step(now) {
    raf = 0;
    if (frozen) return;
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
    lastT = now;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(true); return; }
    phase += dt * (wave === 'lissajous' ? 1.35 : 3.2);
    burstEnv = burstEnv > 0.002 ? burstEnv * Math.exp(-dt * 3.4) : 0;
    burstPhase += dt * 34;
    draw(false);
    raf = requestAnimationFrame(step);
  }

  pingBtn.addEventListener('click', () => {
    burstEnv = 1;
    playTone();
    if (frozen) draw(false);
  });
  holdBtn.addEventListener('click', () => {
    frozen = !frozen;
    chassis.dataset.frozen = String(frozen);
    holdBtn.setAttribute('aria-pressed', String(frozen));
    holdBtn.textContent = frozen ? 'Resume' : 'Hold / Freeze';
    hudEl.textContent = frozen ? 'CH1 · HOLD' : 'CH1 · RUN';
    if (frozen && raf) { cancelAnimationFrame(raf); raf = 0; }
    else if (!frozen && !raf) { lastT = 0; raf = requestAnimationFrame(step); }
  });
  cycleBtn.addEventListener('click', () => {
    wave = WAVES[(WAVES.indexOf(wave) + 1) % WAVES.length];
    metaEl.textContent = \`\${wave.toUpperCase()} · \${freq}.0 Hz · \${amp}%\`;
    draw(true);
  });

  resize();
  new ResizeObserver(() => { resize(); draw(true); }).observe(canvas);
  raf = requestAnimationFrame(step);
})();
<\/script>`;
  }

  function syncUi(clearFull = false) {
    updateReadouts();
    if (clearFull) drawFrame(true);
    const dirty =
      wave !== 'sine' ||
      phosphor !== 'green' ||
      freq !== 3 ||
      amp !== 68 ||
      Math.abs(persistence - 0.14) > 0.005 ||
      !showGrat;
    ctx.setReset(dirty);
    ctx.setCode(codeEl, buildSnippet());
  }

  pingBtn.addEventListener('click', () => {
    burstEnv = 1;
    const baseFreq = 220 + freq * 44;
    const oscType = wave === 'saw' ? 'sawtooth' : wave === 'square' ? 'square' : 'sine';
    ctx.sfx.tick(0, 0.2, 2600, 0.015);
    ctx.sfx.tone(baseFreq, { vol: 0.16, len: 0.34, type: oscType, to: Math.max(90, baseFreq * 0.72) });
    if (frozen || ctx.reducedMotion()) {
      drawFrame(false);
    } else {
      startLoop();
    }
  });

  holdBtn.addEventListener('click', () => {
    ctx.sfx.key();
    frozen = !frozen;
    updateReadouts();
    if (frozen) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  cycleBtn.addEventListener('click', () => {
    ctx.sfx.clink();
    wave = WAVE_ORDER[(WAVE_ORDER.indexOf(wave) + 1) % WAVE_ORDER.length];
    syncUi(true);
  });

  waveBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      wave = btn.dataset.wave;
      syncUi(true);
    });
  });

  phBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      phosphor = btn.dataset.ph;
      syncUi(true);
    });
  });

  freqSlider.addEventListener('input', () => {
    freq = Math.max(1, Math.min(12, Math.round(Number(freqSlider.value) || 3)));
    syncUi(false);
    if (frozen || ctx.reducedMotion()) drawFrame(true);
  });

  ampSlider.addEventListener('input', () => {
    amp = Math.max(20, Math.min(95, Math.round(Number(ampSlider.value) || 68)));
    syncUi(false);
    if (frozen || ctx.reducedMotion()) drawFrame(true);
  });

  persistSlider.addEventListener('input', () => {
    persistence = Math.max(0.05, Math.min(0.35, parseFloat(persistSlider.value) || 0.14));
    syncUi(false);
  });

  gratChk.addEventListener('change', () => {
    showGrat = gratChk.checked;
    ctx.sfx.clink();
    syncUi(true);
  });

  resetBtn.addEventListener('click', () => {
    wave = 'sine';
    phosphor = 'green';
    freq = 3;
    amp = 68;
    persistence = 0.14;
    showGrat = true;
    frozen = false;
    burstEnv = 0;
    freqSlider.value = 3;
    ampSlider.value = 68;
    persistSlider.value = 0.14;
    gratChk.checked = true;
    syncUi(true);
    startLoop();
  });

  resizeCanvas();
  syncUi(true);

  return {
    onActivate() {
      resizeCanvas();
      if (!ro && typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          if (!ctx.isActive()) return;
          resizeCanvas();
          drawFrame(true);
        });
        ro.observe(canvas);
      }
      drawFrame(true);
      startLoop();
    },
    onDeactivate() {
      stopLoop();
      if (ro) {
        ro.disconnect();
        ro = null;
      }
    },
  };
}
