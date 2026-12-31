export const meta = {
  id: 'vu-meter',
  label: 'Analog VU Meter',
  category: 'displays-motion',
  keywords: 'buttoned analog vu meter needle gauge spring damped peak led audio',
  filename: 'analog-vu-meter.html',
};

const METER_SVG = `<svg class="bt-vu-scale" viewBox="0 0 280 148" aria-hidden="true">
  <!-- Main arc (-45 to +45 deg around pivot 140,152 radius 112) -->
  <path d="M 60.8 72.8 A 112 112 0 0 1 175.9 45.9" fill="none" stroke="currentColor" stroke-width="2" opacity="0.72"/>
  <path d="M 175.9 45.9 A 112 112 0 0 1 219.2 72.8" fill="none" stroke="#f0522f" stroke-width="3.6" stroke-linecap="round"/>
  <!-- Scale ticks & labels -->
  <g fill="currentColor" font-family="IBM Plex Mono, monospace" font-size="9" font-weight="600" text-anchor="middle">
    <text x="69" y="64">-20</text>
    <text x="95" y="45">-10</text>
    <text x="115" y="37">-7</text>
    <text x="140" y="32">-3</text>
    <text x="172" y="36" fill="#f0522f">0</text>
    <text x="206" y="56" fill="#f0522f">+3</text>
  </g>
  <text x="140" y="88" text-anchor="middle" fill="currentColor" font-family="Schibsted Grotesk, sans-serif" font-size="16" font-weight="700" letter-spacing="0.16em" opacity="0.82">VU</text>
  <text x="140" y="102" text-anchor="middle" fill="currentColor" font-family="IBM Plex Mono, monospace" font-size="7.5" letter-spacing="0.14em" opacity="0.5">IEC 60268-17 · BALLISTIC</text>
</svg>`;

export const template = `
<div class="doc-header">
  <h1>Analog VU Meter</h1>
  <p>Recessed backlit studio instrument gauge with IEC 60268-17 second-order spring-damped needle ballistics, vermilion overload arc, peak-hold LED latch, and tactile signal triggers.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>

<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage" data-stage-theme="light">
      <div class="bt-vu-chassis" id="demo-vu" data-backlight="amber">
        <div class="bt-vu-bezel">
          <div class="bt-vu-face">
            ${METER_SVG}
            <div class="bt-vu-needle" id="vu-needle"></div>
            <div class="bt-vu-pivot" aria-hidden="true"></div>
            <div class="bt-vu-glass" aria-hidden="true"></div>
            <div class="bt-vu-peak" id="vu-peak" title="Peak Overload LED"><span>PEAK</span><i class="bt-vu-led"></i></div>
          </div>
        </div>
        <div class="bt-vu-keys">
          <button type="button" class="bt-key" data-vu-pulse="0.52">Kick</button>
          <button type="button" class="bt-key" data-vu-pulse="0.72">Snare</button>
          <button type="button" class="bt-key bt-key-hot" data-vu-pulse="0.96">Peak +3</button>
          <button type="button" class="bt-key" id="vu-groove-btn" aria-pressed="false">Groove</button>
        </div>
      </div>
      <div class="stage-foot">
        <span>Tap Kick, Snare, or Peak +3 to drive the ballistic needle, or toggle Groove.</span>
        <span class="stage-badge">Level: <strong id="vu-readout">-20.0 dB</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <button type="button" class="reset-btn" data-reset="vu-meter" disabled>Reset</button>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="vu-damp" label="Needle Damping (ζ)" min="0.45" max="1.10" step="0.05" value="0.80"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Backlight</span>
          <div class="pill-set" id="vu-backlight">
            <button type="button" class="pill-opt active" data-bg="amber">Warm Amber</button>
            <button type="button" class="pill-opt" data-bg="white">Studio White</button>
            <button type="button" class="pill-opt" data-bg="sage">Lab Green</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head"><h2>Props</h2></div>
    <div class="props-wrap">
      <table class="props-table">
        <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td class="prop-name">omega_n</td><td class="prop-type">number</td><td class="prop-def">14.5</td><td>Natural angular frequency (rad/s) for ~300ms IEC VU rise time.</td></tr>
          <tr><td class="prop-name">zeta</td><td class="prop-type">number</td><td class="prop-def">0.80</td><td>Damping ratio controlling needle overshoot (~1.1% at 0.80).</td></tr>
          <tr><td class="prop-name">peakHoldMs</td><td class="prop-type">number</td><td class="prop-def">950</td><td>Latch duration in ms for the vermilion 0 VU overload LED.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-vu">Copy code</button></div>
    <pre><code id="code-vu"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const chassis = root.querySelector('#demo-vu');
  const needle = root.querySelector('#vu-needle');
  const peakEl = root.querySelector('#vu-peak');
  const readout = root.querySelector('#vu-readout');
  const grooveBtn = root.querySelector('#vu-groove-btn');
  const dampSlider = root.querySelector('#vu-damp');
  const codeEl = root.querySelector('#code-vu');
  const resetBtn = root.querySelector('[data-reset="vu-meter"]');
  const bgButtons = Array.from(root.querySelectorAll('#vu-backlight .pill-opt'));
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const omega = 14.5;
  const peakHoldMs = 950;
  let x = 0;
  let v = 0;
  let target = 0;
  let lastT = 0;
  let raf = 0;
  let peakTimer = 0;
  let decayTimer = 0;
  let grooveTimer = 0;
  let bgMode = 'amber';

  function renderVu() {
    const deg = -45 + Math.max(0, Math.min(1.06, x)) * 90;
    needle.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    const ratio = Math.max(0.08, x * 1.4125);
    const db = Math.max(-20, Math.min(3, 20 * Math.log10(ratio)));
    readout.textContent = `${db >= 0 ? '+' : ''}${db.toFixed(1)} dB`;
    if (x >= 0.708) {
      peakEl.classList.add('lit');
      clearTimeout(peakTimer);
      peakTimer = setTimeout(() => peakEl.classList.remove('lit'), peakHoldMs);
    }
  }

  function step(now) {
    raf = 0;
    if (!ctx.isActive()) return;
    if (ctx.reducedMotion()) {
      x = target;
      v = 0;
      renderVu();
      return;
    }
    const frameDt = lastT ? Math.min(0.033, (now - lastT) / 1000) : 0.016;
    lastT = now;
    const zeta = parseFloat(dampSlider.value) || 0.8;
    const dt = frameDt / 4;
    for (let i = 0; i < 4; i++) {
      const a = omega * omega * (target - x) - 2 * zeta * omega * v;
      v += a * dt;
      x += v * dt;
    }
    renderVu();
    if (Math.abs(target - x) > 0.0008 || Math.abs(v) > 0.005) {
      raf = requestAnimationFrame(step);
    } else {
      x = target;
      v = 0;
      lastT = 0;
      renderVu();
    }
  }

  function wake() {
    if (!raf && ctx.isActive()) {
      lastT = 0;
      raf = requestAnimationFrame(step);
    }
  }

  function pulse(level, playSfx = true) {
    target = level;
    wake();
    clearTimeout(decayTimer);
    decayTimer = setTimeout(() => {
      target = 0;
      wake();
    }, 170);
    if (playSfx) {
      ctx.sfx.tone(level > 0.85 ? 140 : 105, { vol: 0.2, len: 0.12, to: 52 });
      ctx.sfx.tick(0, 0.18, 1600, 0.018);
    }
  }

  chassis.querySelectorAll('[data-vu-pulse]').forEach((btn) => {
    btn.addEventListener('pointerdown', () => pulse(parseFloat(btn.dataset.vuPulse), true));
  });

  function stopGroove() {
    clearInterval(grooveTimer);
    grooveTimer = 0;
    grooveBtn.setAttribute('aria-pressed', 'false');
  }

  grooveBtn.addEventListener('click', () => {
    ctx.sfx.key();
    if (grooveTimer) {
      stopGroove();
      return;
    }
    grooveBtn.setAttribute('aria-pressed', 'true');
    const pat = [0.64, 0.34, 0.78, 0.42, 0.68, 0.38, 0.94, 0.46];
    let stepIdx = 0;
    pulse(pat[stepIdx++ % pat.length], false);
    grooveTimer = setInterval(() => {
      if (!ctx.isActive()) {
        stopGroove();
        return;
      }
      pulse(pat[stepIdx++ % pat.length], false);
    }, 280);
  });

  function buildSnippet() {
    const zeta = (parseFloat(dampSlider.value) || 0.8).toFixed(2);
    return `<div class="bt-vu-chassis" id="demo-vu" data-backlight="${bgMode}">
  <div class="bt-vu-bezel">
    <div class="bt-vu-face">
      ${METER_SVG}
      <div class="bt-vu-needle" id="vu-needle"></div>
      <div class="bt-vu-pivot" aria-hidden="true"></div>
      <div class="bt-vu-glass" aria-hidden="true"></div>
      <div class="bt-vu-peak" id="vu-peak" title="Peak Overload LED"><span>PEAK</span><i class="bt-vu-led"></i></div>
    </div>
  </div>
  <div class="bt-vu-keys">
    <button type="button" class="bt-key" data-vu-pulse="0.52">Kick</button>
    <button type="button" class="bt-key" data-vu-pulse="0.72">Snare</button>
    <button type="button" class="bt-key bt-key-hot" data-vu-pulse="0.96">Peak +3</button>
    <button type="button" class="bt-key" id="vu-groove-btn" aria-pressed="false">Groove</button>
  </div>
</div>
<p style="text-align:center;font:500 12px/1.4 'IBM Plex Mono',ui-monospace,monospace;color:#5d6068">Level: <strong id="vu-readout">-20.0 dB</strong></p>

<style>
${standaloneCss.trim()}
</style>

<script>
(() => {
  const chassis = document.getElementById('demo-vu');
  const needle = document.getElementById('vu-needle');
  const peakEl = document.getElementById('vu-peak');
  const readout = document.getElementById('vu-readout');
  const grooveBtn = document.getElementById('vu-groove-btn');
  const omega = ${omega};
  const zeta = ${zeta};
  const peakHoldMs = ${peakHoldMs};
  let x = 0, v = 0, target = 0, lastT = 0, raf = 0, peakTimer = 0, decayTimer = 0, grooveTimer = 0;

  function renderVu() {
    const deg = -45 + Math.max(0, Math.min(1.06, x)) * 90;
    needle.style.transform = \`rotate(\${deg.toFixed(2)}deg)\`;
    const ratio = Math.max(0.08, x * 1.4125);
    const db = Math.max(-20, Math.min(3, 20 * Math.log10(ratio)));
    readout.textContent = \`\${db >= 0 ? '+' : ''}\${db.toFixed(1)} dB\`;
    if (x >= 0.708) {
      peakEl.classList.add('lit');
      clearTimeout(peakTimer);
      peakTimer = setTimeout(() => peakEl.classList.remove('lit'), peakHoldMs);
    }
  }

  function step(now) {
    raf = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      x = target; v = 0; renderVu(); return;
    }
    const frameDt = lastT ? Math.min(0.033, (now - lastT) / 1000) : 0.016;
    lastT = now;
    const dt = frameDt / 4;
    for (let i = 0; i < 4; i++) {
      const a = omega * omega * (target - x) - 2 * zeta * omega * v;
      v += a * dt;
      x += v * dt;
    }
    renderVu();
    if (Math.abs(target - x) > 0.0008 || Math.abs(v) > 0.005) {
      raf = requestAnimationFrame(step);
    } else {
      x = target; v = 0; lastT = 0; renderVu();
    }
  }

  function pulse(level) {
    target = level;
    if (!raf) { lastT = 0; raf = requestAnimationFrame(step); }
    clearTimeout(decayTimer);
    decayTimer = setTimeout(() => {
      target = 0;
      if (!raf) { lastT = 0; raf = requestAnimationFrame(step); }
    }, 170);
  }

  chassis.querySelectorAll('[data-vu-pulse]').forEach((btn) => {
    btn.addEventListener('pointerdown', () => pulse(parseFloat(btn.dataset.vuPulse)));
  });

  grooveBtn.addEventListener('click', () => {
    if (grooveTimer) {
      clearInterval(grooveTimer); grooveTimer = 0;
      grooveBtn.setAttribute('aria-pressed', 'false');
      return;
    }
    grooveBtn.setAttribute('aria-pressed', 'true');
    const pat = [0.64, 0.34, 0.78, 0.42, 0.68, 0.38, 0.94, 0.46];
    let idx = 0;
    pulse(pat[idx++ % pat.length]);
    grooveTimer = setInterval(() => pulse(pat[idx++ % pat.length]), 280);
  });

  renderVu();
})();
<\/script>`;
  }

  function updateVu() {
    chassis.dataset.backlight = bgMode;
    ctx.setReset(Math.abs((parseFloat(dampSlider.value) || 0.8) - 0.8) > 0.001 || bgMode !== 'amber');
    ctx.setCode(codeEl, buildSnippet());
  }

  dampSlider.addEventListener('input', updateVu);
  bgButtons.forEach((b) => {
    b.addEventListener('click', () => {
      bgButtons.forEach((btn) => btn.classList.toggle('active', btn === b));
      bgMode = b.dataset.bg;
      updateVu();
    });
  });
  resetBtn.addEventListener('click', () => {
    dampSlider.value = 0.8;
    bgMode = 'amber';
    stopGroove();
    bgButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.bg === 'amber'));
    updateVu();
  });

  renderVu();
  updateVu();

  return {
    onActivate() {
      renderVu();
    },
    onDeactivate() {
      stopGroove();
      clearTimeout(decayTimer);
      decayTimer = 0;
      clearTimeout(peakTimer);
      peakTimer = 0;
      peakEl.classList.remove('lit');
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      lastT = 0;
      target = 0;
      x = 0;
      v = 0;
      renderVu();
    },
  };
}
