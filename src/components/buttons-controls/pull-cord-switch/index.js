export const meta = {
  id: 'pull-cord-switch',
  label: 'Pull-Cord Switch',
  category: 'buttons-controls',
  keywords: 'buttoned pull cord switch chain lamp spring pendulum toggle rattle',
  filename: 'pull-cord-switch.html',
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

function createPullCord(unit, audio, opts) {
  const NS = 'http://www.w3.org/2000/svg';
  const L = 96, K = 420, G = 2200, FW = 32;
  const wire = unit.querySelector('.pcw-wire');
  const beadsG = unit.querySelector('.pcw-beads');
  const fob = unit.querySelector('.pcw-fob');
  const statusEl = unit.querySelector('.pcw-status');
  const countEl = unit.querySelector('.pcw-count');
  const hole = unit.querySelector('.pcw-hole');
  const cfg = Object.assign({
    threshold: 64, bounce: 0.55, beads: 10, finish: 'brass', on: false, onChange: null,
    reduced: function () { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); },
  }, opts);
  const restY = L + G / K;
  const clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  let ax = 140, ay = 68, maxX = 100;
  let x = 0, y = restY, vx = 0, vy = 0;
  let drag = null, raf = 0, last = 0, running = true, armed = true;
  let on = !!cfg.on, count = 0, lastD = restY, travel = 0, lastTick = 0;
  let cAx = 16, cTr = 2;
  let beads = [], lag = [], ro = null;

  function tune() {
    const zeta = cfg.reduced() ? 1.2 : clamp(1.05 - cfg.bounce, 0.15, 1);
    cAx = 2 * zeta * Math.sqrt(K);
    cTr = cfg.reduced() ? 9 : 0.9 + (1 - cfg.bounce) * 2.2;
  }

  function build() {
    beadsG.textContent = '';
    beads = [];
    lag = [];
    const n = Math.round(cfg.beads);
    const r = clamp(L / (n + 1) * 0.4, 2.3, 3.8);
    for (let i = 0; i < n; i++) {
      const g = document.createElementNS(NS, 'g');
      const body = document.createElementNS(NS, 'circle');
      const hi = document.createElementNS(NS, 'circle');
      body.setAttribute('class', 'pcw-bead');
      body.setAttribute('r', r.toFixed(2));
      hi.setAttribute('class', 'pcw-bead-hi');
      hi.setAttribute('r', (r * 0.36).toFixed(2));
      g.appendChild(body);
      g.appendChild(hi);
      beadsG.appendChild(g);
      beads.push({ body: body, hi: hi, r: r });
      lag.push(((i + 1) / (n + 1)) * x);
    }
  }

  function measure() {
    const u = unit.getBoundingClientRect();
    const h = hole.getBoundingClientRect();
    if (!u.width) return false;
    ax = h.left + h.width / 2 - u.left;
    ay = h.top + h.height / 2 - u.top;
    maxX = Math.max(40, u.width / 2 - FW / 2 - 8);
    return true;
  }

  function paint() {
    unit.dataset.on = String(on);
    unit.dataset.finish = cfg.finish;
    fob.setAttribute('aria-checked', String(on));
    statusEl.textContent = on ? 'LAMP ON' : 'LAMP OFF';
    countEl.textContent = 'PULLS ' + count;
  }

  function render() {
    const d = Math.hypot(x, y) || 1;
    const sag = 0.5 * Math.sqrt(Math.max(0, L * L - d * d));
    const side = x >= 0 ? -1 : 1;
    const n = beads.length;
    let p = 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1);
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / (n + 1);
      const bx = ax + lag[i] + side * sag * Math.sin(Math.PI * t);
      const by = ay + t * y;
      const b = beads[i];
      b.body.setAttribute('cx', bx.toFixed(1));
      b.body.setAttribute('cy', by.toFixed(1));
      b.hi.setAttribute('cx', (bx - b.r * 0.3).toFixed(1));
      b.hi.setAttribute('cy', (by - b.r * 0.3).toFixed(1));
      p += 'L' + bx.toFixed(1) + ' ' + by.toFixed(1);
    }
    p += 'L' + (ax + x).toFixed(1) + ' ' + (ay + y).toFixed(1);
    wire.setAttribute('d', p);
    const ang = -Math.atan2(x, y);
    fob.style.transform = 'translate(' + (ax + x - FW / 2).toFixed(1) + 'px,' + (ay + y - 6).toFixed(1) + 'px) rotate(' + ang.toFixed(4) + 'rad)';
  }

  function updateLag(dt) {
    const n = beads.length;
    let err = 0;
    const quick = cfg.reduced();
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / (n + 1);
      const target = t * x;
      const k = quick ? 1 : 1 - Math.exp(-dt * (10 + 80 * t * t));
      lag[i] += (target - lag[i]) * k;
      err = Math.max(err, Math.abs(target - lag[i]));
    }
    return err;
  }

  function fire() {
    armed = false;
    on = !on;
    count++;
    paint();
    audio.key();
    audio.tone(on ? 980 : 640, { vol: 0.07, len: 0.06, to: on ? 1400 : 380, type: 'triangle' });
    audio.tick(0.012, 0.3, 4200, 0.02);
    if (cfg.onChange) cfg.onChange(on, count);
  }

  function afterMove(dt) {
    const d = Math.hypot(x, y);
    const stretch = Math.max(0, d - L);
    const delta = Math.abs(d - lastD);
    const speed = delta / Math.max(dt, 0.001);
    lastD = d;
    travel += delta;
    if (travel >= 9) {
      const now = performance.now();
      if (now - lastTick > 26 && speed > 25) {
        lastTick = now;
        audio.tick(0, clamp(0.05 + speed / 6000, 0.05, 0.24), 2800 + Math.random() * 1800, 0.012);
      }
      travel = 0;
    }
    if (armed && stretch >= cfg.threshold) fire();
    else if (!armed && stretch < cfg.threshold * 0.35) armed = true;
  }

  function step(h) {
    const d = Math.hypot(x, y) || 1e-6;
    const ux = x / d, uy = y / d;
    let fx = 0, fy = G;
    if (d > L) {
      const f = -K * (d - L);
      fx += f * ux;
      fy += f * uy;
    }
    const vr = vx * ux + vy * uy;
    const tx = vx - vr * ux, ty = vy - vr * uy;
    const ca = d > L ? cAx : 0.6;
    fx += -ca * vr * ux - cTr * tx;
    fy += -ca * vr * uy - cTr * ty;
    vx += fx * h;
    vy += fy * h;
    x += vx * h;
    y += vy * h;
    if (x > maxX) { x = maxX; if (vx > 0) vx *= -0.2; }
    if (x < -maxX) { x = -maxX; if (vx < 0) vx *= -0.2; }
    if (y < 12) { y = 12; if (vy < 0) vy = 0; }
  }

  function frame(now) {
    raf = 0;
    if (!running || drag) return;
    const dt = clamp((now - last) / 1000, 0.001, 0.033);
    last = now;
    const steps = Math.max(1, Math.ceil(dt * 240));
    for (let i = 0; i < steps; i++) step(dt / steps);
    const err = updateLag(dt);
    afterMove(dt);
    render();
    const rest = Math.hypot(vx, vy) < 3 && Math.abs(x) < 0.25 && Math.abs(y - restY) < 0.25 && err < 0.25;
    if (rest) {
      x = 0; y = restY; vx = 0; vy = 0; lastD = restY;
      for (let i = 0; i < lag.length; i++) lag[i] = 0;
      armed = true;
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

  function constrain(px, py) {
    px = clamp(px, -maxX, maxX);
    py = Math.max(py, 14);
    let d = Math.hypot(px, py) || 1;
    if (d < L) { px *= L / d; py *= L / d; d = L; }
    const cap = cfg.threshold + 28;
    const raw = d - L;
    const shown = raw <= cap ? raw : cap + (raw - cap) * 0.22;
    const s = (L + shown) / d;
    return [clamp(px * s, -maxX, maxX), py * s];
  }

  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    measure();
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: x, by: y, t: performance.now(), evx: 0, evy: 0 };
    vx = 0; vy = 0;
    unit.dataset.drag = 'true';
    try { fob.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - drag.t) / 1000);
    const p = constrain(drag.bx + (e.clientX - drag.sx), drag.by + (e.clientY - drag.sy));
    drag.evx = 0.65 * drag.evx + 0.35 * ((p[0] - x) / dt);
    drag.evy = 0.65 * drag.evy + 0.35 * ((p[1] - y) / dt);
    drag.t = now;
    x = p[0];
    y = p[1];
    updateLag(dt);
    afterMove(dt);
    render();
  }
  function onUp(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const stale = performance.now() - drag.t > 80;
    vx = stale ? 0 : clamp(drag.evx, -1800, 1800);
    vy = stale ? 0 : clamp(drag.evy, -1800, 1800);
    try { fob.releasePointerCapture(drag.id); } catch (err) {}
    drag = null;
    delete unit.dataset.drag;
    start();
  }
  function onKey(e) {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    measure();
    vy += (cfg.threshold + 18) * Math.sqrt(K) * 1.1;
    vx += (Math.random() - 0.5) * 160;
    fire();
    start();
  }
  function onKeyUp(e) { if (e.key === ' ') e.preventDefault(); }

  fob.addEventListener('pointerdown', onDown);
  fob.addEventListener('pointermove', onMove);
  fob.addEventListener('pointerup', onUp);
  fob.addEventListener('pointercancel', onUp);
  fob.addEventListener('keydown', onKey);
  fob.addEventListener('keyup', onKeyUp);
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(function () { if (measure()) render(); });
    ro.observe(unit);
  }

  tune();
  build();
  measure();
  paint();
  render();

  return {
    set: function (o) {
      const rebuild = o.beads != null && o.beads !== cfg.beads;
      Object.assign(cfg, o);
      if (rebuild) build();
      tune();
      paint();
      render();
    },
    reset: function () {
      on = false; count = 0; armed = true;
      x = 0; y = restY; vx = 0; vy = 0; lastD = restY;
      for (let i = 0; i < lag.length; i++) lag[i] = 0;
      paint();
      render();
    },
    pause: function () {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (drag) onUp();
    },
    resume: function () {
      running = true;
      measure();
      render();
      if (Math.abs(x) > 0.25 || Math.abs(y - restY) > 0.25 || Math.hypot(vx, vy) > 3) start();
    },
    destroy: function () {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (ro) ro.disconnect();
      fob.removeEventListener('pointerdown', onDown);
      fob.removeEventListener('pointermove', onMove);
      fob.removeEventListener('pointerup', onUp);
      fob.removeEventListener('pointercancel', onUp);
      fob.removeEventListener('keydown', onKey);
      fob.removeEventListener('keyup', onKeyUp);
    },
    isOn: function () { return on; },
  };
}

function unitHtml(finish, on) {
  return `<div class="pcw-unit" data-finish="${finish}" data-on="${on}">
  <div class="pcw-beam" aria-hidden="true"></div>
  <div class="pcw-housing">
    <span class="pcw-screw pcw-screw-l" aria-hidden="true"></span>
    <span class="pcw-screw pcw-screw-r" aria-hidden="true"></span>
    <span class="pcw-bulb" aria-hidden="true"></span>
    <div class="pcw-legend">
      <span class="pcw-status" aria-live="polite">${on ? 'LAMP ON' : 'LAMP OFF'}</span>
      <span class="pcw-count">PULLS 0</span>
    </div>
    <span class="pcw-led" aria-hidden="true"></span>
    <span class="pcw-hole" aria-hidden="true"></span>
  </div>
  <svg class="pcw-svg" aria-hidden="true">
    <defs>
      <radialGradient id="pcw-bead-grad" cx="35%" cy="30%" r="75%">
        <stop class="pcw-s0" offset="0"/>
        <stop class="pcw-s1" offset="0.55"/>
        <stop class="pcw-s2" offset="1"/>
      </radialGradient>
    </defs>
    <path class="pcw-wire" d=""/>
    <g class="pcw-beads"></g>
  </svg>
  <button type="button" class="pcw-fob" role="switch" aria-checked="${on}" aria-label="Pull-cord lamp switch. Drag down, or press Space or Enter, to toggle.">
    <span class="pcw-fob-cap" aria-hidden="true"></span>
    <span class="pcw-fob-body" aria-hidden="true"></span>
  </button>
</div>`;
}

export const template = `
  <div class="doc-header">
    <h1>Pull-Cord Switch</h1>
    <p>Beaded metal pull-chain on a damped spring-pendulum. Drag the acorn fob down (or off-axis) past the threshold to snap the latch, light the lamp, and let the chain rattle and sway back to rest.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage" data-stage-theme="light">
        ${unitHtml('brass', false)}
        <div class="stage-foot">
          <span>Drag the fob down at any angle, or focus it and press Space / Enter.</span>
          <span class="stage-badge">Lamp: <strong id="pcw-badge">OFF</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="pull-cord-switch" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="pcw-thr" label="Threshold" min="40" max="100" step="1" value="64" unit="px"></elastic-slider>
          <elastic-slider id="pcw-bounce" label="Spring Bounce" min="0.2" max="0.85" step="0.05" value="0.55"></elastic-slider>
          <elastic-slider id="pcw-beads" label="Bead Count" min="6" max="14" step="1" value="10"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Finish</span>
            <div class="pill-set" id="pcw-finish">
              <button type="button" class="pill-opt active" data-finish="brass">Brass</button>
              <button type="button" class="pill-opt" data-finish="vermilion">Vermilion</button>
              <button type="button" class="pill-opt" data-finish="graphite">Graphite</button>
            </div>
          </div>
          <label class="switch-ctrl">
            <input type="checkbox" id="pcw-sound" checked>
            <span class="switch-track"></span>
            <span>Sound FX</span>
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
            <tr><td class="prop-name">threshold</td><td class="prop-type">number</td><td class="prop-def">64</td><td>Cord stretch in px beyond rest length that snaps the latch (40–100).</td></tr>
            <tr><td class="prop-name">bounce</td><td class="prop-type">number</td><td class="prop-def">0.55</td><td>Spring-pendulum elasticity; higher values recoil and sway for longer (0.2–0.85).</td></tr>
            <tr><td class="prop-name">beads</td><td class="prop-type">number</td><td class="prop-def">10</td><td>Number of metal beads articulated along the chain (6–14).</td></tr>
            <tr><td class="prop-name">data-finish</td><td class="prop-type">'brass' | 'vermilion' | 'graphite'</td><td class="prop-def">'brass'</td><td>Bead and acorn-fob metal finish.</td></tr>
            <tr><td class="prop-name">data-on</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Latched lamp state; mirrored to <code>aria-checked</code> on the fob.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>pull-cord-switch.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-pull-cord">Copy code</button></div>
      <pre><code id="code-pull-cord"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const unit = root.querySelector('.pcw-unit');
  const badge = root.querySelector('#pcw-badge');
  const thrSl = root.querySelector('#pcw-thr');
  const bounceSl = root.querySelector('#pcw-bounce');
  const beadsSl = root.querySelector('#pcw-beads');
  const soundChk = root.querySelector('#pcw-sound');
  const finishBtns = [...root.querySelectorAll('#pcw-finish .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="pull-cord-switch"]');
  const codeEl = root.querySelector('#code-pull-cord');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const DEF = { threshold: 64, bounce: 0.55, beads: 10, finish: 'brass' };
  let finish = 'brass';

  const gate = (fn) => (...a) => { if (soundChk.checked) fn(...a); };
  const audio = {
    tick: gate(ctx.sfx.tick),
    tone: gate(ctx.sfx.tone),
    key: gate(ctx.sfx.key),
    stamp: gate(ctx.sfx.stamp),
  };

  const num = (el, d) => {
    const v = parseFloat(el.value);
    return Number.isFinite(v) ? v : d;
  };
  const read = () => ({
    threshold: Math.round(num(thrSl, DEF.threshold)),
    bounce: num(bounceSl, DEF.bounce),
    beads: Math.round(num(beadsSl, DEF.beads)),
    finish,
  });

  const engine = createPullCord(unit, audio, {
    ...read(),
    reduced: () => ctx.reducedMotion(),
    onChange(on) {
      badge.textContent = on ? 'ON' : 'OFF';
      renderCode();
    },
  });

  function renderCode() {
    const o = read();
    const on = engine.isOn();
    const raw = `<!-- Pull-Cord Switch: drag the fob down, or press Space / Enter while it is focused. -->
${unitHtml(o.finish, on)}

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

${createPullCord.toString()}

createPullCord(document.querySelector('.pcw-unit'), createMiniAudio(), {
  threshold: ${o.threshold},
  bounce: ${o.bounce},
  beads: ${o.beads},
  finish: '${o.finish}',
  on: ${on},
});
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  function dirty() {
    const o = read();
    ctx.setReset(
      o.threshold !== DEF.threshold || o.bounce !== DEF.bounce || o.beads !== DEF.beads ||
      o.finish !== DEF.finish || !soundChk.checked
    );
  }

  function update() {
    engine.set(read());
    dirty();
    renderCode();
  }

  [thrSl, bounceSl, beadsSl].forEach((el) => el.addEventListener('input', update));
  soundChk.addEventListener('change', () => { dirty(); });
  finishBtns.forEach((b) => b.addEventListener('click', () => {
    finishBtns.forEach((x) => x.classList.toggle('active', x === b));
    finish = b.dataset.finish;
    update();
  }));
  resetBtn.addEventListener('click', () => {
    thrSl.value = DEF.threshold;
    bounceSl.value = DEF.bounce;
    beadsSl.value = DEF.beads;
    soundChk.checked = true;
    finish = DEF.finish;
    finishBtns.forEach((x) => x.classList.toggle('active', x.dataset.finish === DEF.finish));
    engine.set({ ...DEF });
    engine.reset();
    badge.textContent = 'OFF';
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
