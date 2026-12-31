export const meta = {
  id: 'option-wheel',
  label: 'Option Wheel',
  category: 'buttons-controls',
  keywords: 'buttoned option wheel scrub dial knurled thumbwheel camera exposure detent',
  filename: 'option-wheel.html',
};

/* ---------------------------------------------------------------------------
 * Shared, self-contained helpers. Both are serialised verbatim into the Code
 * tab with Function.prototype.toString(), so the snippet is exactly what runs.
 * They must never reference anything outside their own body.
 * ------------------------------------------------------------------------- */

function createMiniAudio(isEnabled) {
  let ac, out, hiss;
  function getAudio() {
    if (isEnabled && !isEnabled()) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) {
        ac = new AC();
        out = ac.createGain();
        out.gain.value = 0.45;
        out.connect(ac.destination);
        hiss = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.1), ac.sampleRate);
        const d = hiss.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume().catch(function () {});
      return ac;
    } catch (e) {
      return null;
    }
  }
  function tick(at, vol, freq, len) {
    if (!getAudio()) return;
    at = at || 0; vol = vol == null ? 0.2 : vol; freq = freq || 2600; len = len || 0.018;
    const t = ac.currentTime + at;
    const src = ac.createBufferSource();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    src.buffer = hiss;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 1.6;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(out);
    src.start(t, Math.random() * 0.05, len + 0.01);
  }
  function tone(freq, o) {
    if (!getAudio()) return;
    o = o || {};
    const vol = o.vol == null ? 0.15 : o.vol, len = o.len || 0.2;
    const t = ac.currentTime + (o.at || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + len + 0.02);
  }
  return {
    tick: tick,
    tone: tone,
    key: function () { tick(0, 0.45, 1500, 0.03); tone(170, { vol: 0.2, len: 0.05, to: 90 }); },
    stamp: function () { tone(115, { vol: 0.48, len: 0.13, to: 52 }); tick(0, 0.58, 680, 0.055); tick(0.14, 0.14, 2600, 0.03); },
  };
}

function createOptionWheel(unit, audio, opts) {
  const win = unit.querySelector('.ow-window');
  const strip = unit.querySelector('.ow-strip');
  const valEl = unit.querySelector('.ow-val');
  const unitEl = unit.querySelector('.ow-unit-lbl');
  const modeEl = unit.querySelector('.ow-mode');
  const subEl = unit.querySelector('.ow-sub');
  const FOCAL = [14, 16, 24, 28, 35, 50, 85, 105, 135, 200];
  const signed = function (v) { return (v > 0.001 ? '+' : v < -0.001 ? '-' : '') + Math.abs(v).toFixed(1); };
  const MODES = {
    exposure: {
      n: 19, def: 9, span: 1, label: 'EXPOSURE', unit: 'EV',
      text: function (i) { return signed(Math.round((i - 9) / 3 * 10) / 10); },
      sub: function () { return 'EXPOSURE COMP · ISO 200'; },
      major: function (i) { return i % 3 === 0; },
      tag: function (i) { const e = (i - 9) / 3; return (e > 0 ? '+' : '') + e; },
    },
    bpm: {
      n: 25, def: 12, span: 1, label: 'TEMPO', unit: 'BPM',
      text: function (i) { return String(60 + i * 5); },
      sub: function (i) {
        const b = 60 + i * 5;
        return (b < 66 ? 'LARGO' : b < 76 ? 'ADAGIO' : b < 108 ? 'ANDANTE' : b < 120 ? 'MODERATO' : b < 156 ? 'ALLEGRO' : b < 176 ? 'VIVACE' : 'PRESTO') + ' · 4/4';
      },
      major: function (i) { return i % 4 === 0; },
      tag: function (i) { return String(60 + i * 5); },
    },
    focal: {
      n: FOCAL.length, def: 5, span: 4, label: 'LENS', unit: 'MM',
      text: function (i) { return String(FOCAL[i]); },
      sub: function (i) { return (FOCAL[i] <= 28 ? 'WIDE ANGLE' : FOCAL[i] <= 58 ? 'NORMAL' : 'TELEPHOTO') + ' · FULL FRAME'; },
      major: function () { return true; },
      tag: function (i) { return String(FOCAL[i]); },
    },
  };
  const cfg = Object.assign({
    orientation: 'h', mode: 'exposure', sensitivity: 14, inertia: true, detentAudio: true, onChange: null,
    reduced: function () { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); },
  }, opts);
  const clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  let M = MODES[cfg.mode];
  let pos = M.def, vel = 0, target = null, drag = null, raf = 0, last = 0, running = true;
  let lastIdx = M.def, lastTickT = 0, wheelAcc = 0, edgeHit = false;

  function px() { return cfg.sensitivity * M.span; }

  function build() {
    M = MODES[cfg.mode] || MODES.exposure;
    let html = '';
    for (let i = 0; i < M.n; i++) {
      const major = M.major(i);
      html += '<i class="ow-mark' + (major ? ' major' : '') + '" style="--i:' + i + '">' + (major ? '<b>' + M.tag(i) + '</b>' : '') + '</i>';
    }
    strip.innerHTML = html;
    unit.style.setProperty('--ow-n', String(M.n));
    modeEl.textContent = M.label;
    unitEl.textContent = M.unit;
  }

  function readout() {
    const i = clamp(Math.round(pos), 0, M.n - 1);
    valEl.textContent = M.text(i);
    subEl.textContent = M.sub(i);
    win.setAttribute('aria-valuenow', String(i));
    win.setAttribute('aria-valuemax', String(M.n - 1));
    win.setAttribute('aria-valuetext', M.text(i) + ' ' + M.unit);
    return i;
  }

  function render() {
    const P = px();
    unit.dataset.orient = cfg.orientation;
    win.setAttribute('aria-orientation', cfg.orientation === 'v' ? 'vertical' : 'horizontal');
    unit.style.setProperty('--ow-pitch', P + 'px');
    if (cfg.orientation === 'v') {
      strip.style.transform = 'translate3d(0,' + ((pos - (M.n - 1)) * P).toFixed(2) + 'px,0)';
      unit.style.setProperty('--ow-bg', (pos * P).toFixed(2) + 'px');
    } else {
      strip.style.transform = 'translate3d(' + (-pos * P).toFixed(2) + 'px,0,0)';
      unit.style.setProperty('--ow-bg', (-pos * P).toFixed(2) + 'px');
    }
  }

  function detent(speed) {
    const i = readout();
    if (i === lastIdx) return;
    lastIdx = i;
    const now = performance.now();
    if (cfg.onChange) cfg.onChange(i, M.text(i), cfg.mode);
    if (!cfg.detentAudio || now - lastTickT < 14) return;
    lastTickT = now;
    const f = 2100 + (i / Math.max(1, M.n - 1)) * 1500;
    audio.tick(0, clamp(0.09 + speed / 400, 0.09, 0.2), f, 0.014);
    if (speed < 14) audio.tone(150 + i * 4, { vol: 0.04, len: 0.02, to: 90, type: 'triangle' });
  }

  function bump() {
    if (edgeHit) return;
    edgeHit = true;
    if (cfg.detentAudio) audio.tone(96, { vol: 0.12, len: 0.06, to: 56 });
  }

  function frame(now) {
    raf = 0;
    if (!running || drag) return;
    const dt = clamp((now - last) / 1000, 0.001, 0.033);
    last = now;
    const steps = Math.max(1, Math.ceil(dt * 240));
    const h = dt / steps;
    const quick = cfg.reduced();
    for (let s = 0; s < steps; s++) {
      let a;
      if (target !== null) {
        const k = 380;
        a = -k * (pos - target) - 2 * Math.sqrt(k) * vel;
      } else {
        const c = cfg.inertia && !quick ? 2.4 + 30 * Math.exp(-Math.abs(vel) / 3) : 34;
        a = -60 * Math.sin(2 * Math.PI * pos) - c * vel;
      }
      vel += a * h;
      pos += vel * h;
      if (pos < 0) { pos = 0; if (vel < 0) vel = -vel * 0.2; bump(); }
      else if (pos > M.n - 1) { pos = M.n - 1; if (vel > 0) vel = -vel * 0.2; bump(); }
      else edgeHit = false;
    }
    detent(Math.abs(vel));
    render();
    const settled = Math.abs(vel) < 0.05 && Math.abs(pos - Math.round(pos)) < 0.002 &&
      (target === null || Math.abs(pos - target) < 0.002);
    if (settled) {
      pos = clamp(Math.round(pos), 0, M.n - 1);
      vel = 0;
      target = null;
      edgeHit = false;
      detent(0);
      render();
    } else {
      raf = requestAnimationFrame(frame);
    }
  }

  function start() {
    if (raf || drag || !running) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function nudge(n) {
    const base = target !== null ? target : Math.round(pos);
    target = clamp(base + n, 0, M.n - 1);
    vel = 0;
    start();
  }

  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    target = null;
    vel = 0;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, sp: pos, t: performance.now(), pp: pos, ev: 0 };
    try { win.setPointerCapture(e.pointerId); } catch (err) {}
    win.focus({ preventScroll: true });
    e.preventDefault();
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - drag.t) / 1000);
    const d = cfg.orientation === 'v' ? e.clientY - drag.sy : -(e.clientX - drag.sx);
    const raw = drag.sp + d / px();
    pos = clamp(raw, 0, M.n - 1);
    if (pos !== raw) bump(); else edgeHit = false;
    drag.ev = 0.6 * drag.ev + 0.4 * ((pos - drag.pp) / dt);
    drag.pp = pos;
    drag.t = now;
    detent(Math.abs(drag.ev));
    render();
  }
  function onUp(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const stale = performance.now() - drag.t > 90;
    vel = cfg.inertia && !stale && !cfg.reduced() ? clamp(drag.ev, -60, 60) : 0;
    try { win.releasePointerCapture(drag.id); } catch (err) {}
    drag = null;
    start();
  }
  function onWheel(e) {
    e.preventDefault();
    wheelAcc += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
    if (Math.abs(wheelAcc) >= 40) {
      const n = Math.max(1, Math.round(Math.abs(wheelAcc) / 40)) * (wheelAcc > 0 ? 1 : -1);
      wheelAcc = 0;
      nudge(n);
    }
  }
  function onKey(e) {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowUp') nudge(1);
    else if (k === 'ArrowLeft' || k === 'ArrowDown') nudge(-1);
    else if (k === 'PageUp') nudge(5);
    else if (k === 'PageDown') nudge(-5);
    else if (k === 'Home') nudge(-M.n);
    else if (k === 'End') nudge(M.n);
    else return;
    e.preventDefault();
  }

  win.addEventListener('pointerdown', onDown);
  win.addEventListener('pointermove', onMove);
  win.addEventListener('pointerup', onUp);
  win.addEventListener('pointercancel', onUp);
  win.addEventListener('wheel', onWheel, { passive: false });
  win.addEventListener('keydown', onKey);

  build();
  readout();
  render();

  return {
    set: function (o) {
      const modeChanged = o.mode != null && o.mode !== cfg.mode;
      Object.assign(cfg, o);
      if (modeChanged) {
        build();
        pos = M.def; vel = 0; target = null; lastIdx = M.def;
      }
      readout();
      render();
    },
    reset: function () {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      drag = null; target = null; vel = 0;
      pos = M.def; lastIdx = M.def;
      readout();
      render();
    },
    pause: function () {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (drag) drag = null;
      vel = 0; target = null;
      pos = clamp(Math.round(pos), 0, M.n - 1);
      detent(0);
      render();
    },
    resume: function () { running = true; render(); },
    destroy: function () {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      win.removeEventListener('pointerdown', onDown);
      win.removeEventListener('pointermove', onMove);
      win.removeEventListener('pointerup', onUp);
      win.removeEventListener('pointercancel', onUp);
      win.removeEventListener('wheel', onWheel);
      win.removeEventListener('keydown', onKey);
    },
    index: function () { return clamp(Math.round(pos), 0, M.n - 1); },
  };
}

function unitHtml(orient) {
  return `<div class="ow-unit" data-orient="${orient}">
  <div class="ow-screen" aria-hidden="true">
    <div class="ow-read"><span class="ow-val">0.0</span><span class="ow-unit-lbl">EV</span></div>
    <div class="ow-meta"><span class="ow-mode">EXPOSURE</span><span class="ow-sub">EXPOSURE COMP · ISO 200</span></div>
  </div>
  <div class="ow-bezel">
    <div class="ow-window" tabindex="0" role="slider" aria-label="Option wheel" aria-orientation="${orient === 'v' ? 'vertical' : 'horizontal'}" aria-valuemin="0" aria-valuemax="18" aria-valuenow="9">
      <div class="ow-face"><div class="ow-strip"></div></div>
      <div class="ow-knurl"></div>
      <div class="ow-shade"></div>
      <div class="ow-needle"></div>
    </div>
  </div>
</div>`;
}

export const template = `
  <div class="doc-header">
    <h1>Option Wheel</h1>
    <p>Leica-style knurled thumbwheel recessed in a machined bezel. Scrub with inertial momentum, snap to mechanical detents, and read the live value on the index screen.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage" data-stage-theme="light">
        ${unitHtml('h')}
        <div class="stage-foot">
          <span>Drag the wheel, scroll over it, or focus it and use the Arrow keys.</span>
          <span class="stage-badge">Detent: <strong id="ow-badge">9 / 18</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="option-wheel" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="ow-sens" label="Sensitivity" min="6" max="24" step="1" value="14" unit="px/step"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Orientation</span>
            <div class="pill-set" id="ow-orient">
              <button type="button" class="pill-opt active" data-orient="h">Horizontal</button>
              <button type="button" class="pill-opt" data-orient="v">Vertical</button>
            </div>
          </div>
          <div class="seg-ctrl">
            <span class="ctrl-label">Mode</span>
            <div class="pill-set" id="ow-mode">
              <button type="button" class="pill-opt active" data-mode="exposure">Exposure EV</button>
              <button type="button" class="pill-opt" data-mode="bpm">BPM Tempo</button>
              <button type="button" class="pill-opt" data-mode="focal">Lens Focal</button>
            </div>
          </div>
          <label class="switch-ctrl">
            <input type="checkbox" id="ow-inertia" checked>
            <span class="switch-track"></span>
            <span>Inertia</span>
          </label>
          <label class="switch-ctrl">
            <input type="checkbox" id="ow-audio" checked>
            <span class="switch-track"></span>
            <span>Detent Audio</span>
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
            <tr><td class="prop-name">orientation</td><td class="prop-type">'h' | 'v'</td><td class="prop-def">'h'</td><td>Scrub axis. The scale slides 1:1 under your finger along it.</td></tr>
            <tr><td class="prop-name">mode</td><td class="prop-type">'exposure' | 'bpm' | 'focal'</td><td class="prop-def">'exposure'</td><td>Scale and readout: ±3 EV in thirds, 60–180 BPM, or ten lens focal-length presets.</td></tr>
            <tr><td class="prop-name">sensitivity</td><td class="prop-type">number</td><td class="prop-def">14</td><td>Pixels of travel per detent step (6–24). Focal mode spaces presets four steps apart.</td></tr>
            <tr><td class="prop-name">inertia</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Coasts on release with momentum before settling into the nearest detent.</td></tr>
            <tr><td class="prop-name">detentAudio</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Mechanical tick on every notch crossed, pitch-shifted slightly by position.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>option-wheel.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-option-wheel">Copy code</button></div>
      <pre><code id="code-option-wheel"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const unit = root.querySelector('.ow-unit');
  const badge = root.querySelector('#ow-badge');
  const sensSl = root.querySelector('#ow-sens');
  const inertiaChk = root.querySelector('#ow-inertia');
  const audioChk = root.querySelector('#ow-audio');
  const orientBtns = [...root.querySelectorAll('#ow-orient .pill-opt')];
  const modeBtns = [...root.querySelectorAll('#ow-mode .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="option-wheel"]');
  const codeEl = root.querySelector('#code-option-wheel');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const DEF = { orientation: 'h', mode: 'exposure', sensitivity: 14, inertia: true, detentAudio: true };
  const COUNTS = { exposure: 18, bpm: 24, focal: 9 };
  let orientation = 'h';
  let mode = 'exposure';

  const read = () => {
    const s = parseFloat(sensSl.value);
    return {
      orientation,
      mode,
      sensitivity: Number.isFinite(s) ? Math.round(s) : DEF.sensitivity,
      inertia: inertiaChk.checked,
      detentAudio: audioChk.checked,
    };
  };

  const engine = createOptionWheel(unit, ctx.sfx, {
    ...read(),
    reduced: () => ctx.reducedMotion(),
    onChange(i, _text, m) { badge.textContent = `${i} / ${COUNTS[m]}`; },
  });

  function renderCode() {
    const o = read();
    const raw = `<!-- Option Wheel: drag, scroll, or focus it and use the Arrow keys. -->
${unitHtml(o.orientation)}

<style>
:root {
  --hot: #f0522f;
  --ink: #1b1c1f;
  --muted: #5d6068;
  --font-sans: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  box-sizing: border-box;
  background: #f4f4f1;
  font-family: var(--font-sans);
  color: var(--ink);
}
${standaloneCss}
</style>

<script>
${createMiniAudio.toString()}

${createOptionWheel.toString()}

createOptionWheel(document.querySelector('.ow-unit'), createMiniAudio(), {
  orientation: '${o.orientation}',
  mode: '${o.mode}',
  sensitivity: ${o.sensitivity},
  inertia: ${o.inertia},
  detentAudio: ${o.detentAudio},
  onChange: function (index, text) { console.log('wheel', index, text); },
});
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  function dirty() {
    const o = read();
    ctx.setReset(
      o.orientation !== DEF.orientation || o.mode !== DEF.mode || o.sensitivity !== DEF.sensitivity ||
      o.inertia !== DEF.inertia || o.detentAudio !== DEF.detentAudio
    );
  }

  function update() {
    engine.set(read());
    badge.textContent = `${engine.index()} / ${COUNTS[mode]}`;
    dirty();
    renderCode();
  }

  sensSl.addEventListener('input', update);
  [inertiaChk, audioChk].forEach((el) => el.addEventListener('change', update));
  orientBtns.forEach((b) => b.addEventListener('click', () => {
    orientBtns.forEach((x) => x.classList.toggle('active', x === b));
    orientation = b.dataset.orient;
    update();
  }));
  modeBtns.forEach((b) => b.addEventListener('click', () => {
    modeBtns.forEach((x) => x.classList.toggle('active', x === b));
    mode = b.dataset.mode;
    update();
  }));
  resetBtn.addEventListener('click', () => {
    sensSl.value = DEF.sensitivity;
    inertiaChk.checked = DEF.inertia;
    audioChk.checked = DEF.detentAudio;
    orientation = DEF.orientation;
    mode = DEF.mode;
    orientBtns.forEach((x) => x.classList.toggle('active', x.dataset.orient === DEF.orientation));
    modeBtns.forEach((x) => x.classList.toggle('active', x.dataset.mode === DEF.mode));
    engine.set(read());
    engine.reset();
    badge.textContent = `${engine.index()} / ${COUNTS[mode]}`;
    dirty();
    renderCode();
  });

  dirty();
  renderCode();

  return {
    onActivate() { engine.resume(); },
    onDeactivate() { engine.pause(); },
  };
}
