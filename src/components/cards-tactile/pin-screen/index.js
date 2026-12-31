export const meta = {
  id: 'pin-screen',
  label: 'Pin Screen',
  category: 'cards-tactile',
  keywords: 'buttoned pin screen 3d metallic relief canvas sculpture nails tactile',
  filename: 'pin-screen.html',
};

function pinMarkup(demo, finish) {
  const ids = demo ? ' id="pin-box"' : '';
  const cid = demo ? ' id="pin-cvs"' : '';
  return `<div class="bt-pin-box"${ids} data-finish="${finish}">
  <div class="bt-pin-frame">
    <canvas class="bt-pin-cvs"${cid} aria-label="Pin screen. Move or drag across it to push the pins out into relief."></canvas>
    <div class="bt-pin-plaque" aria-hidden="true"><span>BUTTONED</span><i></i><span>PIN SCREEN · MODEL VB</span></div>
  </div>
  <div class="bt-pin-keys" role="group" aria-label="Relief patterns">
    <button type="button" class="bt-pin-key" data-pin-pat="vb">VB</button>
    <button type="button" class="bt-pin-key" data-pin-pat="wave">WAVE</button>
    <button type="button" class="bt-pin-key" data-pin-pat="ring">RING</button>
    <button type="button" class="bt-pin-key bt-pin-key-hot" data-pin-pat="clear">CLEAR</button>
  </div>
</div>`;
}

export const template = `
      <div class="doc-header">
        <h1>Pin Screen</h1>
        <p>A brushed-aluminum executive pin-art box: a DPR-scaled canvas grid of 3D-shaded steel pins with directional shaft shadows, specular heads and spring-damped relief. Sweep to sculpt, or stamp crisp relief patterns from the hardware keys.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage" data-stage-theme="light">
            ${pinMarkup(true, 'steel')}
            <div class="stage-foot">
              <span>Move or drag across the pins. Stamp VB / WAVE / RING from the keys below.</span>
              <span class="stage-badge">Raised: <strong id="pin-count">0</strong> pins</span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="pin-screen" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="pin-density" label="Pin Density" min="14" max="28" step="1" value="20"></elastic-slider>
              <elastic-slider id="pin-radius" label="Brush Radius" min="28" max="80" step="2" value="52" unit="px"></elastic-slider>
              <elastic-slider id="pin-decay" label="Spring Decay" min="0.02" max="0.18" step="0.01" value="0.08"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Finish</span>
                <div class="pill-set" id="pin-finish">
                  <button type="button" class="pill-opt active" data-finish="steel">Steel</button>
                  <button type="button" class="pill-opt" data-finish="brass">Brass</button>
                  <button type="button" class="pill-opt" data-finish="vermilion">Vermilion</button>
                </div>
              </div>
              <label class="switch-ctrl"><input type="checkbox" id="pin-hold"><span class="switch-track"></span><span>Hold Relief</span></label>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">density</td><td class="prop-type">number</td><td class="prop-def">20</td><td>Pins per row (14-28). Rows follow the canvas aspect ratio.</td></tr>
                <tr><td class="prop-name">radius</td><td class="prop-type">number</td><td class="prop-def">52</td><td>Brush radius in CSS pixels that the pointer pushes out.</td></tr>
                <tr><td class="prop-name">decay</td><td class="prop-type">number</td><td class="prop-def">0.08</td><td>How quickly released pins sink back (0.02 lingers, 0.18 snaps).</td></tr>
                <tr><td class="prop-name">finish</td><td class="prop-type">'steel' | 'brass' | 'vermilion'</td><td class="prop-def">'steel'</td><td>Pin head and shaft metal finish.</td></tr>
                <tr><td class="prop-name">hold</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Keep pins embossed until a CLEAR key press.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>pin-screen.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-pin-screen">Copy code</button></div>
          <pre><code id="code-pin-screen"></code></pre>
        </div>
      </div>`;

const STANDALONE_TOKENS = `:root {
  --hot: #f0522f;
  --muted: #5d6068;
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f6f6f6; font-family: var(--font-sans); }`;

/* Standalone helper: tiny filtered-noise "pin rattle" so the snippet needs no audio dependency. */
function vbPinAudio() {
  let ac = null;
  function ready() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
    }
    if (ac.state !== 'running') {
      ac.resume();
      return null;
    }
    return ac;
  }
  return {
    unlock: ready,
    tick(freq, vol, len) {
      const a = ready();
      if (!a) return;
      const size = Math.max(1, Math.floor(a.sampleRate * len));
      const buf = a.createBuffer(1, size, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 3);
      const src = a.createBufferSource();
      const filter = a.createBiquadFilter();
      const gain = a.createGain();
      src.buffer = buf;
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 1.2;
      gain.gain.value = vol;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(a.destination);
      src.start();
    },
  };
}

/*
 * vbPinEngine(root, opts, host)
 * Self-contained: renders into root's .bt-pin-cvs, binds [data-pin-pat] keys inside root.
 * host = { active(), reduced(), sound(kind, amount), stat(count) }  (all optional but active()).
 * rAF only runs while live + visible AND at least one pin is still moving.
 */
function vbPinEngine(root, opts, host) {
  const cvs = root.querySelector('.bt-pin-cvs');
  const g = cvs.getContext('2d');
  const TAU = Math.PI * 2;
  const FINISH = {
    steel: { stops: ['#ffffff', '#cdd2d9', '#6b737f'], rim: '#434a54', shaft: '#8a929e' },
    brass: { stops: ['#fff6d6', '#e0b45c', '#85601e'], rim: '#5a3f12', shaft: '#a98239' },
    vermilion: { stops: ['#ffc7b6', '#f0522f', '#8a2209'], rim: '#5b1604', shaft: '#c23e1f' },
  };
  const o = Object.assign({ density: 20, radius: 52, decay: 0.08, finish: 'steel', hold: false }, opts);
  const snd = (kind, amount) => { if (host.sound) host.sound(kind, amount); };
  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, cell = 0, oy = 0, n = 0;
  let z = null, v = null, press = null, dw = null;
  let plate = null, sprite = null, spriteKey = '';
  let raf = 0, last = 0, lastPat = '', shown = -1, lastSnd = 0;
  let down = false, lastPt = null, live = false, ro = null;

  function buildPlate() {
    plate = document.createElement('canvas');
    plate.width = cvs.width;
    plate.height = cvs.height;
    const p = plate.getContext('2d');
    p.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = p.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2b2f36');
    bg.addColorStop(1, '#14161a');
    p.fillStyle = bg;
    p.fillRect(0, 0, W, H);
    const r = cell * 0.34;
    for (let i = 0; i < n; i++) {
      const x = ((i % cols) + 0.5) * cell;
      const y = oy + (Math.floor(i / cols) + 0.5) * cell;
      p.beginPath();
      p.arc(x, y + 0.7, r * 1.14, 0, TAU);
      p.fillStyle = 'rgba(255,255,255,0.08)';
      p.fill();
      p.beginPath();
      p.arc(x, y, r * 1.14, 0, TAU);
      p.fillStyle = '#07080a';
      p.fill();
    }
  }

  function buildSprite() {
    const r = cell * 0.34;
    const key = o.finish + '|' + r.toFixed(2) + '|' + dpr;
    if (key === spriteKey && sprite) return;
    spriteKey = key;
    const f = FINISH[o.finish] || FINISH.steel;
    const S = Math.ceil(r * 2 * 1.25 * dpr);
    sprite = document.createElement('canvas');
    sprite.width = S;
    sprite.height = S;
    const s = sprite.getContext('2d');
    const m = S / 2;
    const R = r * dpr;
    s.beginPath();
    s.arc(m, m, R, 0, TAU);
    s.fillStyle = f.rim;
    s.fill();
    const grad = s.createRadialGradient(m - R * 0.3, m - R * 0.34, R * 0.05, m, m, R * 0.96);
    grad.addColorStop(0, f.stops[0]);
    grad.addColorStop(0.5, f.stops[1]);
    grad.addColorStop(1, f.stops[2]);
    s.beginPath();
    s.arc(m, m, R * 0.9, 0, TAU);
    s.fillStyle = grad;
    s.fill();
    s.beginPath();
    s.ellipse(m - R * 0.3, m - R * 0.36, R * 0.22, R * 0.13, -0.6, 0, TAU);
    s.fillStyle = 'rgba(255,255,255,0.85)';
    s.fill();
  }

  function layout() {
    const w = cvs.clientWidth;
    const h = cvs.clientHeight;
    if (!w || !h) return false;
    if (z && w === W && h === H && o.density === cols) return false;
    W = w;
    H = h;
    cols = o.density;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cell = W / cols;
    rows = Math.max(4, Math.floor(H / cell));
    oy = (H - rows * cell) / 2;
    n = cols * rows;
    z = new Float32Array(n);
    v = new Float32Array(n);
    press = new Float32Array(n);
    dw = new Float32Array(n);
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    buildPlate();
    buildSprite();
    if (lastPat && o.hold) applyField(lastPat);
    return true;
  }

  function smooth(a, b, x) {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function field(name) {
    const f = new Float32Array(n);
    const cx = cols / 2;
    const cy = rows / 2;
    if (name === 'vb') {
      const t = document.createElement('canvas');
      t.width = cols;
      t.height = rows;
      const x = t.getContext('2d');
      let fs = rows * 0.86;
      const face = (px) => '900 ' + px + 'px "Arial Black", Impact, system-ui, sans-serif';
      x.font = face(fs);
      const tw = x.measureText('VB').width;
      if (tw > cols * 0.9) {
        fs *= (cols * 0.9) / tw;
        x.font = face(fs);
      }
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('VB', cols / 2, rows / 2 + fs * 0.04);
      const d = x.getImageData(0, 0, cols, rows).data;
      for (let i = 0; i < n; i++) f[i] = Math.min(1, d[i * 4 + 3] / 190);
    } else if (name === 'wave') {
      const period = rows / 2.6;
      const amp = rows * 0.2;
      for (let i = 0; i < n; i++) {
        const c = (i % cols) + 0.5;
        const r = Math.floor(i / cols) + 0.5;
        const val = Math.cos(((r - cy - amp * Math.sin((c * TAU) / (cols * 0.62))) * TAU) / period);
        f[i] = smooth(0.35, 0.95, val);
      }
    } else {
      const R = Math.min(cols, rows) * 0.42;
      for (let i = 0; i < n; i++) {
        const d = Math.hypot((i % cols) + 0.5 - cx, Math.floor(i / cols) + 0.5 - cy);
        const outer = Math.exp(-Math.pow((d - R) / 1.15, 2));
        const inner = Math.exp(-Math.pow((d - R * 0.56) / 1.0, 2));
        const core = d < R * 0.2 ? 1 : Math.max(0, 1 - (d - R * 0.2) / 1.2);
        f[i] = Math.min(1, Math.max(outer, inner, core));
      }
    }
    return f;
  }

  function applyField(name) {
    const f = field(name);
    for (let i = 0; i < n; i++) {
      press[i] = f[i];
      dw[i] = 140;
    }
  }

  function stamp(name) {
    layout();
    if (!z) return;
    if (name === 'clear') {
      press.fill(0);
      dw.fill(0);
      lastPat = '';
      snd('clear', 1);
    } else {
      applyField(name);
      lastPat = name;
      snd('pattern', 1);
    }
    draw();
    kick();
  }

  function step(dt) {
    const reduced = host.reduced ? host.reduced() : false;
    const k = 0.2 * dt;
    const damp = Math.pow(0.78, dt);
    let moving = false;
    for (let i = 0; i < n; i++) {
      let p = press[i];
      if (p > 0 && !o.hold) {
        if (dw[i] > 0) {
          dw[i] -= dt;
        } else {
          p -= p * o.decay * dt;
          if (p < 0.004) p = 0;
          press[i] = p;
        }
        moving = true;
      }
      if (reduced) {
        z[i] = p;
        v[i] = 0;
      } else {
        let zi = z[i];
        let vi = (v[i] + (p - zi) * k) * damp;
        zi += vi * dt;
        if (zi < 0) {
          zi = 0;
          vi = 0;
        }
        if (Math.abs(p - zi) < 0.002 && Math.abs(vi) < 0.002) {
          zi = p;
          vi = 0;
        } else {
          moving = true;
        }
        z[i] = zi;
        v[i] = vi;
      }
    }
    return moving;
  }

  function draw() {
    if (!z) return;
    const r = cell * 0.34;
    const f = FINISH[o.finish] || FINISH.steel;
    const sd = sprite.width / dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(plate, 0, 0, W, H);

    const shadow = new Path2D();
    const body = new Path2D();
    const shine = new Path2D();
    let raised = 0;
    for (let i = 0; i < n; i++) {
      const zi = z[i];
      if (zi < 0.03) continue;
      if (zi > 0.12) raised++;
      const bx = ((i % cols) + 0.5) * cell;
      const by = oy + (Math.floor(i / cols) + 0.5) * cell;
      const hx = bx + (bx - W / 2) * zi * 0.045;
      const hy = by - zi * cell * 0.62 + (by - H / 2) * zi * 0.045;
      const sx = bx + zi * cell * 0.42;
      const sy = by + zi * cell * 0.34;
      const sr = r * (1 + zi * 0.1);
      shadow.moveTo(sx + sr, sy);
      shadow.arc(sx, sy, sr, 0, TAU);
      body.moveTo(bx, by);
      body.lineTo(hx, hy);
      shine.moveTo(bx - r * 0.16, by);
      shine.lineTo(hx - r * 0.16, hy);
    }
    g.fillStyle = 'rgba(0,0,0,0.34)';
    g.fill(shadow);
    g.lineCap = 'butt';
    g.lineWidth = r * 0.64;
    g.strokeStyle = f.shaft;
    g.stroke(body);
    g.lineWidth = r * 0.14;
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.stroke(shine);

    for (let i = 0; i < n; i++) {
      const zi = z[i];
      const bx = ((i % cols) + 0.5) * cell;
      const by = oy + (Math.floor(i / cols) + 0.5) * cell;
      const hx = bx + (bx - W / 2) * zi * 0.045;
      const hy = by - zi * cell * 0.62 + (by - H / 2) * zi * 0.045;
      const d = sd * (1 + zi * 0.22);
      g.globalAlpha = 0.72 + 0.28 * Math.min(1, zi * 2);
      g.drawImage(sprite, hx - d / 2, hy - d / 2, d, d);
    }
    g.globalAlpha = 1;
    if (raised !== shown) {
      shown = raised;
      if (host.stat) host.stat(raised);
    }
  }

  function frame(now) {
    raf = 0;
    if (!live || !host.active()) return;
    const dt = Math.min(2.5, Math.max(0.2, (now - last) / 16.667));
    last = now;
    const moving = step(dt);
    draw();
    if (moving) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (raf || !live || !z || !host.active()) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function push(x, y, amp) {
    const R = Math.min(o.radius, W * 0.34);
    const c0 = Math.max(0, Math.floor((x - R) / cell));
    const c1 = Math.min(cols - 1, Math.ceil((x + R) / cell));
    const r0 = Math.max(0, Math.floor((y - oy - R) / cell));
    const r1 = Math.min(rows - 1, Math.ceil((y - oy + R) / cell));
    let hit = 0;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const d = Math.hypot((c + 0.5) * cell - x, oy + (r + 0.5) * cell - y);
        if (d >= R) continue;
        const e = 0.5 + 0.5 * Math.cos((Math.PI * d) / R);
        const val = e * e * (3 - 2 * e) * amp;
        const i = r * cols + c;
        if (val > press[i]) {
          press[i] = val;
          hit++;
        }
        if (val > 0.04 && dw[i] < 6) dw[i] = 6;
      }
    }
    return hit;
  }

  function sweep(a, b, amp) {
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.ceil(dist / (cell * 0.5)));
    let hit = 0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      hit += push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, amp);
    }
    const now = performance.now();
    if (hit && now - lastSnd > 55) {
      lastSnd = now;
      snd('push', Math.min(1, dist / 60));
    }
  }

  const pt = (e) => {
    const rc = cvs.getBoundingClientRect();
    return [e.clientX - rc.left, e.clientY - rc.top];
  };

  cvs.addEventListener('pointerdown', (e) => {
    layout();
    if (!z) return;
    down = true;
    try { cvs.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ }
    lastPt = pt(e);
    push(lastPt[0], lastPt[1], 1.15);
    kick();
  });
  cvs.addEventListener('pointermove', (e) => {
    if (!z) return;
    const p = pt(e);
    sweep(lastPt || p, p, down ? 1.15 : 0.9);
    lastPt = p;
    kick();
  });
  ['pointerup', 'pointercancel'].forEach((ev) => cvs.addEventListener(ev, () => { down = false; }));
  cvs.addEventListener('pointerleave', () => { if (!down) lastPt = null; });
  root.addEventListener('click', (e) => {
    const key = e.target.closest('[data-pin-pat]');
    if (key && root.contains(key)) stamp(key.dataset.pinPat);
  });

  function onVisible() {
    if (document.hidden) return;
    draw();
    kick();
  }

  return {
    activate() {
      live = true;
      layout();
      draw();
      if (!ro) {
        ro = new ResizeObserver(() => {
          if (layout()) draw();
        });
        ro.observe(cvs);
      }
      document.addEventListener('visibilitychange', onVisible);
      kick();
    },
    deactivate() {
      live = false;
      down = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (ro) ro.disconnect();
      ro = null;
      document.removeEventListener('visibilitychange', onVisible);
    },
    setOptions(patch) {
      const wasHold = o.hold;
      Object.assign(o, patch);
      root.dataset.finish = o.finish;
      layout();
      if (z) {
        buildSprite();
        if (wasHold && !o.hold) {
          for (let i = 0; i < n; i++) dw[i] = Math.min(dw[i], 18);
        }
        draw();
        kick();
      }
    },
    stamp,
    clear() { stamp('clear'); },
  };
}

export async function init(root, ctx) {
  const box = root.querySelector('#pin-box');
  const countEl = root.querySelector('#pin-count');
  const densitySl = root.querySelector('#pin-density');
  const radiusSl = root.querySelector('#pin-radius');
  const decaySl = root.querySelector('#pin-decay');
  const finishBtns = [...root.querySelectorAll('#pin-finish .pill-opt')];
  const holdSw = root.querySelector('#pin-hold');
  const resetBtn = root.querySelector('[data-reset="pin-screen"]');
  const codeEl = root.querySelector('#code-pin-screen');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const DEF = { density: 20, radius: 52, decay: 0.08, finish: 'steel', hold: false };
  let finish = 'steel';

  const engine = vbPinEngine(box, { ...DEF }, {
    active: () => ctx.isActive(),
    reduced: () => ctx.reducedMotion(),
    stat: (count) => { countEl.textContent = String(count); },
    sound(kind) {
      if (kind === 'push') ctx.sfx?.tick?.(0, 0.09, 2600 + Math.random() * 2200, 0.014);
      else if (kind === 'pattern') ctx.sfx?.flips?.(300);
      else {
        ctx.sfx?.flips?.(170);
        ctx.sfx?.clink?.();
      }
    },
  });

  const num = (el, fallback) => {
    const val = parseFloat(el.value);
    return Number.isFinite(val) ? val : fallback;
  };
  const cur = () => ({
    density: Math.round(num(densitySl, DEF.density)),
    radius: Math.round(num(radiusSl, DEF.radius)),
    decay: num(decaySl, DEF.decay),
    finish,
    hold: holdSw.checked,
  });

  function update() {
    const s = cur();
    engine.setOptions(s);
    ctx.setReset(s.density !== DEF.density || s.radius !== DEF.radius || Math.abs(s.decay - DEF.decay) > 0.001 || s.finish !== DEF.finish || s.hold);

    const raw = `${pinMarkup(false, s.finish)}

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
${vbPinEngine.toString()}

${vbPinAudio.toString()}

const root = document.querySelector('.bt-pin-box');
const audio = vbPinAudio();
root.addEventListener('pointerdown', audio.unlock);

const pins = vbPinEngine(root, {
  density: ${s.density},
  radius: ${s.radius},
  decay: ${s.decay.toFixed(2)},
  finish: '${s.finish}',
  hold: ${s.hold},
}, {
  active: () => !document.hidden,
  reduced: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  sound(kind) {
    if (kind === 'push') {
      audio.tick(2600 + Math.random() * 2200, 0.09, 0.014);
      return;
    }
    const count = kind === 'clear' ? 6 : 12;
    for (let i = 0; i < count; i++) {
      setTimeout(() => audio.tick(2200 + Math.random() * 1800, 0.08, 0.012), i * 26);
    }
  },
});

pins.activate();
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  [densitySl, radiusSl, decaySl].forEach((s) => s.addEventListener('input', update));
  holdSw.addEventListener('change', update);
  finishBtns.forEach((b) => b.addEventListener('click', () => {
    finishBtns.forEach((x) => x.classList.toggle('active', x === b));
    finish = b.dataset.finish;
    ctx.sfx?.up?.();
    update();
  }));
  resetBtn.addEventListener('click', () => {
    densitySl.value = DEF.density;
    radiusSl.value = DEF.radius;
    decaySl.value = DEF.decay;
    holdSw.checked = false;
    finish = DEF.finish;
    finishBtns.forEach((x) => x.classList.toggle('active', x.dataset.finish === DEF.finish));
    engine.clear();
    update();
  });

  update();
  return {
    onActivate() { engine.activate(); },
    onDeactivate() { engine.deactivate(); },
  };
}
