export const meta = {
  id: 'fridge-magnets',
  label: 'Fridge Magnets',
  category: 'cards-tactile',
  keywords: 'buttoned fridge magnets draggable glossy pills steel',
  filename: 'fridge-magnets.html',
};

const MAGNETS_MARKUP = `
              <span class="bt-magnet bt-lang" style="--r:-2.4deg">TypeScript</span>
              <span class="bt-magnet bt-ai" style="--r:1.8deg">WebGL2</span>
              <span class="bt-magnet bt-ai" style="--r:-1.4deg">WebGPU</span>
              <span class="bt-magnet bt-web" style="--r:2.5deg">Vanilla JS</span>
              <span class="bt-magnet bt-ops" style="--r:-2.1deg">Zero Deps</span>
              <span class="bt-magnet bt-web" style="--r:1.3deg">SVG Craft</span>
              <span class="bt-magnet bt-lang" style="--r:-2.8deg">Shaders</span>
              <span class="bt-magnet bt-ops" style="--r:2.2deg">60 FPS</span>`;

export const template = `
      <div class="doc-header">
        <h1>Fridge Magnets</h1>
        <p>Brushed-steel board holding pointer-draggable glossy pills that lift while held, clamp inside the frame, randomize tilt on release, and clink with synthesized Web Audio.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage" data-stage-theme="light">
            <div class="bt-fridge" id="demo-fridge">${MAGNETS_MARKUP}
            </div>
            <div class="stage-foot">
              <span>Drag magnets anywhere on the steel panel. They clink when dropped.</span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="fridge-magnets" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="fm-jitter" label="Drop Tilt Jitter" min="0" max="14" step="1" value="6" unit="°"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <button type="button" class="docs-btn" id="fm-reset-pos">Reset Magnet Positions</button>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">--c</td><td class="prop-type">CSS color</td><td class="prop-def">category</td><td>Base enamel pigment layered under top specular gloss gradient.</td></tr>
                <tr><td class="prop-name">jitterDeg</td><td class="prop-type">number</td><td class="prop-def">6</td><td>Maximum random rotation angle (±deg) applied when a magnet lands.</td></tr>
                <tr><td class="prop-name">bounds</td><td class="prop-type">auto</td><td class="prop-def">container</td><td>Clamps drag translation strictly inside the parent steel panel with 8px padding.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>fridge-magnets.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-magnets">Copy code</button></div>
          <pre><code id="code-magnets"></code></pre>
        </div>
      </div>`;

const STANDALONE_TOKENS = `* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f6f6f6; font-family: system-ui, -apple-system, sans-serif; }`;

export async function init(root, ctx) {
  const fridge = root.querySelector('#demo-fridge');
  const magnets = [...fridge.querySelectorAll('.bt-magnet')];
  const jitterSlider = root.querySelector('#fm-jitter');
  const resetPosBtn = root.querySelector('#fm-reset-pos');
  const resetBtn = root.querySelector('[data-reset="fridge-magnets"]');
  const codeEl = root.querySelector('#code-magnets');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const state = new Map();

  magnets.forEach((m) => {
    const s = { p: null, x: 0, y: 0 };
    state.set(m, s);
    m.addEventListener('pointerdown', (e) => {
      const a = m.getBoundingClientRect();
      const b = fridge.getBoundingClientRect();
      s.p = {
        x: e.clientX - s.x,
        y: e.clientY - s.y,
        minX: s.x + b.left - a.left + 8,
        maxX: s.x + b.right - a.right - 8,
        minY: s.y + b.top - a.top + 8,
        maxY: s.y + b.bottom - a.bottom - 8,
      };
      try { m.setPointerCapture(e.pointerId); } catch {}
      m.classList.add('held');
      if (e.pointerType === 'mouse') ctx.sfx?.tick?.(0, 0.2, 1800, 0.02);
    });
    m.addEventListener('pointermove', (e) => {
      if (!s.p) return;
      s.x = Math.min(s.p.maxX, Math.max(s.p.minX, e.clientX - s.p.x));
      s.y = Math.min(s.p.maxY, Math.max(s.p.minY, e.clientY - s.p.y));
      m.style.setProperty('--dx', `${s.x}px`);
      m.style.setProperty('--dy', `${s.y}px`);
    });
    const drop = () => {
      if (!s.p) return;
      s.p = null;
      m.classList.remove('held');
      const j = Number(jitterSlider.value);
      m.style.setProperty('--r', `${(Math.random() * j * 2 - j).toFixed(1)}deg`);
      ctx.sfx?.clink?.();
    };
    m.addEventListener('pointerup', drop);
    m.addEventListener('pointercancel', () => {
      s.p = null;
      m.classList.remove('held');
    });
  });

  function resetPositions(quiet = false) {
    magnets.forEach((m) => {
      const s = state.get(m);
      s.x = 0;
      s.y = 0;
      m.style.setProperty('--dx', '0px');
      m.style.setProperty('--dy', '0px');
    });
    if (!quiet) ctx.sfx?.clink?.();
  }

  const ro = new ResizeObserver(() => {
    if (!ctx.isActive()) return;
    const b = fridge.getBoundingClientRect();
    if (!b.width) return;
    magnets.forEach((m) => {
      const s = state.get(m);
      if (!s || (s.x === 0 && s.y === 0)) return;
      const a = m.getBoundingClientRect();
      if (a.left < b.left + 4 || a.right > b.right - 4 || a.top < b.top + 4 || a.bottom > b.bottom - 4) {
        s.x = 0;
        s.y = 0;
        m.style.setProperty('--dx', '0px');
        m.style.setProperty('--dy', '0px');
      }
    });
  });

  function updateMagnets() {
    const jitter = Number(jitterSlider.value);
    ctx.setReset(jitter !== 6);
    const raw = `<div class="bt-fridge">
  <span class="bt-magnet bt-lang" style="--r:-2.4deg">TypeScript</span>
  <span class="bt-magnet bt-ai" style="--r:1.8deg">WebGL2</span>
  <span class="bt-magnet bt-ai" style="--r:-1.4deg">WebGPU</span>
  <span class="bt-magnet bt-web" style="--r:2.5deg">Vanilla JS</span>
  <span class="bt-magnet bt-ops" style="--r:-2.1deg">Zero Deps</span>
  <span class="bt-magnet bt-web" style="--r:1.3deg">SVG Craft</span>
  <span class="bt-magnet bt-lang" style="--r:-2.8deg">Shaders</span>
  <span class="bt-magnet bt-ops" style="--r:2.2deg">60 FPS</span>
</div>

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
const jitterDeg = ${jitter};
const fridge = document.querySelector('.bt-fridge');
const magnets = [...fridge.querySelectorAll('.bt-magnet')];
const state = new Map();

let ac, out, hiss;
function clink() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ac) {
    ac = new AC();
    out = ac.createGain();
    out.gain.value = 0.4;
    out.connect(ac.destination);
    hiss = ac.createBuffer(1, ac.sampleRate * 0.08, ac.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
  const t = ac.currentTime;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = hiss; f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = 1.6;
  g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
  s.connect(f).connect(g).connect(out); s.start(t, 0, 0.03);
  const o = ac.createOscillator(), og = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(1250, t);
  og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.06, t + 0.005); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  o.connect(og).connect(out); o.start(t); o.stop(t + 0.09);
}

magnets.forEach((m) => {
  const s = { p: null, x: 0, y: 0 };
  state.set(m, s);
  m.addEventListener('pointerdown', (e) => {
    const a = m.getBoundingClientRect(), b = fridge.getBoundingClientRect();
    s.p = {
      x: e.clientX - s.x,
      y: e.clientY - s.y,
      minX: s.x + b.left - a.left + 8,
      maxX: s.x + b.right - a.right - 8,
      minY: s.y + b.top - a.top + 8,
      maxY: s.y + b.bottom - a.bottom - 8,
    };
    try { m.setPointerCapture(e.pointerId); } catch {}
    m.classList.add('held');
  });
  m.addEventListener('pointermove', (e) => {
    if (!s.p) return;
    s.x = Math.min(s.p.maxX, Math.max(s.p.minX, e.clientX - s.p.x));
    s.y = Math.min(s.p.maxY, Math.max(s.p.minY, e.clientY - s.p.y));
    m.style.setProperty('--dx', s.x + 'px');
    m.style.setProperty('--dy', s.y + 'px');
  });
  const drop = () => {
    if (!s.p) return;
    s.p = null;
    m.classList.remove('held');
    m.style.setProperty('--r', (Math.random() * jitterDeg * 2 - jitterDeg).toFixed(1) + 'deg');
    clink();
  };
  m.addEventListener('pointerup', drop);
  m.addEventListener('pointercancel', () => { s.p = null; m.classList.remove('held'); });
});

new ResizeObserver(() => {
  const b = fridge.getBoundingClientRect();
  if (!b.width) return;
  magnets.forEach((m) => {
    const s = state.get(m);
    if (!s || (s.x === 0 && s.y === 0)) return;
    const a = m.getBoundingClientRect();
    if (a.left < b.left + 4 || a.right > b.right - 4 || a.top < b.top + 4 || a.bottom > b.bottom - 4) {
      s.x = 0; s.y = 0;
      m.style.setProperty('--dx', '0px');
      m.style.setProperty('--dy', '0px');
    }
  });
}).observe(fridge);
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  resetPosBtn.addEventListener('click', () => resetPositions(false));
  jitterSlider.addEventListener('input', updateMagnets);
  resetBtn.addEventListener('click', () => {
    jitterSlider.value = 6;
    resetPositions(false);
    updateMagnets();
  });

  updateMagnets();
  return {
    onActivate() { ro.observe(fridge); },
    onDeactivate() { ro.disconnect(); },
  };
}
