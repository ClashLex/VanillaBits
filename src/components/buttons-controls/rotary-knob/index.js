export const meta = {
  id: 'rotary-knob',
  label: 'Rotary Knob',
  category: 'buttons-controls',
  keywords: 'buttoned rotary detent knob dial encoder aluminum led arc audio',
  filename: 'rotary-knob.html',
};

export const template = `
  <div class="doc-header">
    <h1>Rotary Knob</h1>
    <p>Precision machined aluminum encoder dial seated in a recessed well with radial tick marks, 270° vermilion LED progress arc, detent hysteresis, wheel/keyboard support, and crisp detent ticks.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage" data-stage-theme="light">
        <div class="bt-knob-unit" id="demo-knob-unit" data-finish="aluminum" data-arc="true">
          <div class="bt-knob-ring">
            <svg class="bt-knob-svg" viewBox="0 0 144 144" aria-hidden="true">
              <g id="knob-ticks"></g>
              <circle class="bt-knob-track" cx="72" cy="72" r="56" transform="rotate(135 72 72)"/>
              <circle class="bt-knob-arc" id="knob-arc" cx="72" cy="72" r="56" transform="rotate(135 72 72)"/>
            </svg>
            <div class="bt-knob-well">
              <button type="button" class="bt-knob-dial" id="demo-knob" role="slider" aria-label="Master Gain Rotary Knob" aria-valuemin="0" aria-valuemax="10" aria-valuenow="6">
                <span class="bt-knob-notch" aria-hidden="true"></span>
              </button>
            </div>
          </div>
          <div class="bt-knob-meta">
            <span class="bt-knob-label">MASTER GAIN</span>
            <strong class="bt-knob-val" id="knob-val">60%</strong>
          </div>
        </div>
        <div class="stage-foot">
          <span>Drag circularly or vertically, scroll wheel, or use Arrow keys for detent steps.</span>
          <span class="stage-badge">Detent: <strong id="knob-step">6 / 10</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="rotary-knob" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="rk-steps" label="Detent Steps" min="6" max="20" step="2" value="10"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Dial Finish</span>
            <div class="pill-set" id="rk-finish">
              <button type="button" class="pill-opt active" data-finish="aluminum">Aluminum</button>
              <button type="button" class="pill-opt" data-finish="charcoal">Charcoal</button>
              <button type="button" class="pill-opt" data-finish="cream">Cream</button>
            </div>
          </div>
          <label class="switch-ctrl">
            <input type="checkbox" id="rk-arc" checked>
            <span class="switch-track"></span>
            <span>Vermilion LED Arc</span>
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
            <tr><td class="prop-name">steps</td><td class="prop-type">number</td><td class="prop-def">10</td><td>Quantized detent notches across the 270° sweep (-135° to +135°).</td></tr>
            <tr><td class="prop-name">hysteresis</td><td class="prop-type">number</td><td class="prop-def">0.54</td><td>Threshold preventing boundary jitter between adjacent detents.</td></tr>
            <tr><td class="prop-name">data-finish</td><td class="prop-type">'aluminum' | 'charcoal' | 'cream'</td><td class="prop-def">'aluminum'</td><td>Machined conic-gradient metal or matte polymer cap material.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>rotary-knob.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-knob">Copy code</button></div>
      <pre><code id="code-knob"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const unit = root.querySelector('#demo-knob-unit');
  const dial = root.querySelector('#demo-knob');
  const arc = root.querySelector('#knob-arc');
  const ticksG = root.querySelector('#knob-ticks');
  const valEl = root.querySelector('#knob-val');
  const stepEl = root.querySelector('#knob-step');
  const stepsSlider = root.querySelector('#rk-steps');
  const arcChk = root.querySelector('#rk-arc');
  const codeEl = root.querySelector('#code-knob');
  const finishBtns = [...root.querySelectorAll('#rk-finish .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="rotary-knob"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const ARC_LEN = 263.89;
  let steps = 10, cur = 6, finish = 'aluminum', drag = null;

  function buildTicks() {
    ticksG.innerHTML = '';
    for (let i = 0; i <= steps; i++) {
      const deg = -135 + (i / steps) * 270 - 90;
      const rad = deg * Math.PI / 180;
      const major = i === 0 || i === steps || i === Math.round(steps / 2);
      const r1 = 62, r2 = major ? 69 : 66.5;
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', (72 + Math.cos(rad) * r1).toFixed(1));
      l.setAttribute('y1', (72 + Math.sin(rad) * r1).toFixed(1));
      l.setAttribute('x2', (72 + Math.cos(rad) * r2).toFixed(1));
      l.setAttribute('y2', (72 + Math.sin(rad) * r2).toFixed(1));
      l.setAttribute('stroke', major ? '#1b1c1f' : '#9ea2aa');
      l.setAttribute('stroke-width', major ? '1.8' : '1.2');
      l.setAttribute('stroke-linecap', 'round');
      ticksG.appendChild(l);
    }
  }

  function renderCode() {
    const u = cur / steps;
    const deg = (-135 + u * 270).toFixed(1);
    const offset = (ARC_LEN * (1 - u)).toFixed(2);
    const raw = `<div class="bt-knob-unit" data-finish="${finish}" data-arc="${arcChk.checked}">
  <div class="bt-knob-ring">
    <svg class="bt-knob-svg" viewBox="0 0 144 144" aria-hidden="true">
      <g class="bt-knob-ticks"></g>
      <circle class="bt-knob-track" cx="72" cy="72" r="56" transform="rotate(135 72 72)"/>
      <circle class="bt-knob-arc" cx="72" cy="72" r="56" transform="rotate(135 72 72)" style="stroke-dashoffset:${offset}"/>
    </svg>
    <div class="bt-knob-well">
      <button type="button" class="bt-knob-dial" role="slider" aria-label="Master Gain Rotary Knob" aria-valuemin="0" aria-valuemax="${steps}" aria-valuenow="${cur}" style="--deg:${deg}deg">
        <span class="bt-knob-notch" aria-hidden="true"></span>
      </button>
    </div>
  </div>
  <div class="bt-knob-meta">
    <span class="bt-knob-label">MASTER GAIN</span>
    <strong class="bt-knob-val">${Math.round(u * 100)}%</strong>
  </div>
</div>

<style>
:root {
  --hot: #f0522f;
  --ink: #1b1c1f;
  --muted: #5d6068;
  --font-sans: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
${standaloneCss}
</style>

<script>
(() => {
  const unit = document.querySelector('.bt-knob-unit');
  const dial = unit.querySelector('.bt-knob-dial');
  const arc = unit.querySelector('.bt-knob-arc');
  const ticksG = unit.querySelector('.bt-knob-ticks');
  const valEl = unit.querySelector('.bt-knob-val');
  const ARC_LEN = 263.89;
  const steps = ${steps};
  let cur = ${cur}, drag = null, ac, out, hiss;

  function getAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) {
        ac = new AC(); out = ac.createGain(); out.gain.value = 0.45; out.connect(ac.destination);
        hiss = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
        const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch { return null; }
  }
  function tick(vol, freq, len) {
    if (!getAudio()) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = hiss; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.6;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.05, len + 0.01);
  }
  function tone(freq, { vol = 0.15, len = 0.04, type = 'sine', to } = {}) {
    if (!getAudio()) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }

  for (let i = 0; i <= steps; i++) {
    const rad = (-135 + (i / steps) * 270 - 90) * Math.PI / 180;
    const major = i === 0 || i === steps || i === Math.round(steps / 2);
    const r1 = 62, r2 = major ? 69 : 66.5;
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', (72 + Math.cos(rad) * r1).toFixed(1));
    l.setAttribute('y1', (72 + Math.sin(rad) * r1).toFixed(1));
    l.setAttribute('x2', (72 + Math.cos(rad) * r2).toFixed(1));
    l.setAttribute('y2', (72 + Math.sin(rad) * r2).toFixed(1));
    l.setAttribute('stroke', major ? '#1b1c1f' : '#9ea2aa');
    l.setAttribute('stroke-width', major ? '1.8' : '1.2');
    l.setAttribute('stroke-linecap', 'round');
    ticksG.appendChild(l);
  }

  function setStep(next, sound = true) {
    const clamped = Math.max(0, Math.min(steps, next));
    if (clamped === cur && sound) {
      if (next < 0 || next > steps) tone(92, { vol: 0.14, len: 0.045, to: 52 });
      return;
    }
    cur = clamped;
    const u = cur / steps;
    dial.style.setProperty('--deg', \`\${(-135 + u * 270).toFixed(1)}deg\`);
    arc.style.strokeDashoffset = (ARC_LEN * (1 - u)).toFixed(2);
    dial.setAttribute('aria-valuenow', String(cur));
    valEl.textContent = \`\${Math.round(u * 100)}%\`;
    if (sound) {
      tick(0.16, 2800 + cur * 90, 0.012);
      tone(210 + cur * 8, { vol: 0.07, len: 0.018, to: 110, type: 'triangle' });
    }
  }

  dial.addEventListener('pointerdown', e => {
    const r = dial.getBoundingClientRect();
    drag = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, startY: e.clientY, startDeg: -135 + (cur / steps) * 270 };
    try { dial.setPointerCapture(e.pointerId); } catch {}
  });
  dial.addEventListener('pointermove', e => {
    if (!drag) return;
    let deg = Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) < 18
      ? drag.startDeg + (drag.startY - e.clientY) * 1.8
      : Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) * 180 / Math.PI + 90;
    if (deg > 180) deg -= 360;
    deg = Math.max(-135, Math.min(135, deg));
    const raw = ((deg + 135) / 270) * steps;
    if (Math.abs(raw - cur) >= 0.54) setStep(Math.round(raw), true);
  });
  ['pointerup', 'pointercancel'].forEach(ev => dial.addEventListener(ev, () => { drag = null; }));
  dial.addEventListener('wheel', e => { e.preventDefault(); setStep(cur + (e.deltaY < 0 ? 1 : -1), true); }, { passive: false });
  dial.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); setStep(cur + 1, true); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); setStep(cur - 1, true); }
    else if (e.key === 'Home') { e.preventDefault(); setStep(0, true); }
    else if (e.key === 'End') { e.preventDefault(); setStep(steps, true); }
  });
  setStep(cur, false);
})();
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  function setStep(next, sound = true) {
    const clamped = Math.max(0, Math.min(steps, next));
    if (clamped === cur && sound) {
      if (next < 0 || next > steps) ctx.sfx.tone(92, { vol: 0.14, len: 0.045, to: 52 });
      return;
    }
    cur = clamped;
    const u = cur / steps;
    const deg = -135 + u * 270;
    dial.style.setProperty('--deg', `${deg.toFixed(1)}deg`);
    arc.style.strokeDashoffset = (ARC_LEN * (1 - u)).toFixed(2);
    dial.setAttribute('aria-valuemax', String(steps));
    dial.setAttribute('aria-valuenow', String(cur));
    valEl.textContent = `${Math.round(u * 100)}%`;
    stepEl.textContent = `${cur} / ${steps}`;
    if (sound) {
      ctx.sfx.tick(0, 0.16, 2800 + cur * 90, 0.012);
      ctx.sfx.tone(210 + cur * 8, { vol: 0.07, len: 0.018, to: 110, type: 'triangle' });
    }
  }

  dial.addEventListener('pointerdown', e => {
    const r = dial.getBoundingClientRect();
    drag = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, startY: e.clientY, startDeg: -135 + (cur / steps) * 270 };
    try { dial.setPointerCapture(e.pointerId); } catch {}
  });
  dial.addEventListener('pointermove', e => {
    if (!drag) return;
    let deg;
    if (Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) < 18) {
      deg = drag.startDeg + (drag.startY - e.clientY) * 1.8;
    } else {
      deg = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) * 180 / Math.PI + 90;
      if (deg > 180) deg -= 360;
    }
    deg = Math.max(-135, Math.min(135, deg));
    const raw = ((deg + 135) / 270) * steps;
    if (Math.abs(raw - cur) >= 0.54) setStep(Math.round(raw), true);
  });
  ['pointerup', 'pointercancel'].forEach(ev => dial.addEventListener(ev, () => {
    if (!drag) return;
    drag = null;
    renderCode();
  }));
  dial.addEventListener('wheel', e => {
    e.preventDefault();
    setStep(cur + (e.deltaY < 0 ? 1 : -1), true);
    renderCode();
  }, { passive: false });
  dial.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); setStep(cur + 1, true); renderCode(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); setStep(cur - 1, true); renderCode(); }
    else if (e.key === 'Home') { e.preventDefault(); setStep(0, true); renderCode(); }
    else if (e.key === 'End') { e.preventDefault(); setStep(steps, true); renderCode(); }
  });

  function updateKnob() {
    steps = parseInt(stepsSlider.value, 10) || 10;
    if (cur > steps) cur = steps;
    unit.dataset.finish = finish;
    unit.dataset.arc = String(arcChk.checked);
    buildTicks();
    setStep(cur, false);
    ctx.setReset(steps !== 10 || finish !== 'aluminum' || !arcChk.checked);
    renderCode();
  }

  stepsSlider.addEventListener('input', updateKnob);
  arcChk.addEventListener('change', updateKnob);
  finishBtns.forEach(b => b.addEventListener('click', () => {
    finishBtns.forEach(x => x.classList.toggle('active', x === b));
    finish = b.dataset.finish;
    updateKnob();
  }));
  resetBtn.addEventListener('click', () => {
    stepsSlider.value = 10;
    finish = 'aluminum';
    arcChk.checked = true;
    cur = 6;
    finishBtns.forEach(x => x.classList.toggle('active', x.dataset.finish === 'aluminum'));
    updateKnob();
  });
  updateKnob();

  return {
    onActivate() {},
    onDeactivate() {
      drag = null;
    },
  };
}
