export const meta = {
  id: 'slide-to-commit',
  label: 'Slide to Commit',
  category: 'buttons-controls',
  keywords: 'buttoned slide to commit drag confirm knurled track swipe unlock',
  filename: 'slide-to-commit.html',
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

function createSlideToCommit(unit, audio, opts) {
  const thumb = unit.querySelector('.stc-thumb');
  const track = unit.querySelector('.stc-track');
  const label = unit.querySelector('.stc-label');
  const done = unit.querySelector('.stc-done');
  const pctEl = unit.querySelector('.stc-pct');
  const statEl = unit.querySelector('.stc-state');
  const rearm = unit.querySelector('.stc-rearm');
  const ticks = Array.prototype.slice.call(unit.querySelectorAll('.stc-tick'));
  const TEXT = {
    deploy: { idle: 'SLIDE TO DEPLOY', done: 'DEPLOYED' },
    arm: { idle: 'SLIDE TO ARM', done: 'ARMED' },
    destruct: { idle: 'SLIDE TO DESTRUCT', done: 'DESTRUCT ENGAGED' },
  };
  const cfg = Object.assign({
    threshold: 90, spring: 0.45, variant: 'deploy', ticks: true, autoReset: false, onChange: null,
    reduced: function () { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); },
  }, opts);
  const clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  let p = 0, v = 0, target = 0, mode = 'idle'; // 'idle' | 'return' | 'finish' | 'hold'
  let drag = null, raf = 0, last = 0, running = true, committed = false, timer = 0;
  let lastIdx = 0, lastTickT = 0;

  function paint() {
    const pct = Math.round(p * 100);
    unit.style.setProperty('--p', p.toFixed(4));
    unit.dataset.state = committed ? 'armed' : p > 0.004 ? 'sliding' : 'idle';
    unit.dataset.variant = cfg.variant;
    unit.dataset.ticks = String(!!cfg.ticks);
    label.textContent = TEXT[cfg.variant].idle;
    done.textContent = TEXT[cfg.variant].done;
    pctEl.textContent = pct + '%';
    statEl.textContent = committed ? TEXT[cfg.variant].done : p > 0.004 ? 'SLIDING' : 'STANDBY';
    thumb.setAttribute('aria-valuenow', String(pct));
    thumb.setAttribute('aria-valuetext', committed ? TEXT[cfg.variant].done : pct + ' percent');
    thumb.setAttribute('aria-disabled', String(committed));
    rearm.disabled = !committed;
    for (let i = 0; i < ticks.length; i++) {
      const t = Math.floor(i / 2 + 1) / 10;
      ticks[i].classList.toggle('on', !committed && p >= t - 1e-6 || committed);
    }
  }

  function detent(speed) {
    const idx = Math.floor(p * 10 + 1e-6);
    if (idx === lastIdx) return;
    const now = performance.now();
    lastIdx = idx;
    if (!cfg.ticks || now - lastTickT < 18) return;
    lastTickT = now;
    audio.tick(0, clamp(0.06 + speed * 0.05, 0.06, 0.16), 2300 + p * 2000, 0.013);
  }

  function commit() {
    if (committed) return;
    committed = true;
    mode = 'idle';
    p = 1; v = 0; target = 1;
    paint();
    audio.stamp();
    audio.tone(cfg.variant === 'deploy' ? 784 : cfg.variant === 'arm' ? 660 : 196, { vol: 0.1, len: 0.14, type: 'triangle', at: 0.02 });
    audio.tone(cfg.variant === 'deploy' ? 1175 : cfg.variant === 'arm' ? 990 : 147, { vol: 0.08, len: 0.2, type: 'triangle', at: 0.1 });
    if (cfg.onChange) cfg.onChange(true);
    if (cfg.autoReset) timer = setTimeout(release, 1600);
  }

  function release() {
    clearTimeout(timer);
    timer = 0;
    const was = committed;
    committed = false;
    mode = 'return';
    target = 0;
    if (was) {
      audio.tone(220, { vol: 0.06, len: 0.07, to: 120 });
      audio.tick(0, 0.12, 1800, 0.02);
      if (cfg.onChange) cfg.onChange(false);
    }
    paint();
    start();
  }

  function frame(now) {
    raf = 0;
    if (!running || drag || mode === 'idle' || mode === 'hold') return;
    const dt = clamp((now - last) / 1000, 0.001, 0.033);
    last = now;
    const fin = mode === 'finish';
    const k = fin ? 900 : 120 + cfg.spring * 700;
    const zeta = cfg.reduced() ? 1.2 : fin ? 0.82 : 1.02 - cfg.spring * 0.75;
    const c = 2 * zeta * Math.sqrt(k);
    const steps = Math.max(1, Math.ceil(dt * 240));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      v += (-k * (p - target) - c * v) * h;
      p += v * h;
      if (p < 0) { p = 0; if (v < 0) v = -v * 0.28; }
      if (p > 1) { p = 1; v = 0; }
    }
    detent(Math.abs(v));
    if (fin && p >= 0.995) { commit(); return; }
    if (Math.abs(v) < 0.02 && Math.abs(p - target) < 0.0006) {
      p = target; v = 0; lastIdx = Math.floor(p * 10 + 1e-6);
      mode = 'idle';
      paint();
      return;
    }
    paint();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || drag || !running) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function finish() {
    if (committed) return;
    if (cfg.reduced()) { p = 1; commit(); return; }
    mode = 'finish';
    target = 1;
    v = Math.max(v, 0.6);
    start();
  }

  function setP(next, sound) {
    const before = p;
    p = clamp(next, 0, 1);
    if (sound) detent(Math.abs(p - before) * 6);
    else lastIdx = Math.floor(p * 10 + 1e-6);
    paint();
  }

  function onDown(e) {
    if (committed || (e.button !== undefined && e.button !== 0)) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    const travel = Math.max(1, track.clientWidth - thumb.offsetWidth - 14);
    drag = { id: e.pointerId, sx: e.clientX, sp: p, travel: travel, t: performance.now(), pp: p, ev: 0 };
    mode = 'hold';
    v = 0;
    try { thumb.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - drag.t) / 1000);
    p = clamp(drag.sp + (e.clientX - drag.sx) / drag.travel, 0, 1);
    drag.ev = 0.6 * drag.ev + 0.4 * ((p - drag.pp) / dt);
    drag.pp = p;
    drag.t = now;
    detent(Math.abs(drag.ev));
    paint();
    if (p >= 0.995) {
      try { thumb.releasePointerCapture(drag.id); } catch (err) {}
      drag = null;
      commit();
    }
  }
  function onUp(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    try { thumb.releasePointerCapture(drag.id); } catch (err) {}
    drag = null;
    if (p >= cfg.threshold / 100) finish();
    else { mode = 'return'; target = 0; v = 0; start(); }
  }
  function onKey(e) {
    if (committed) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      mode = 'hold';
      setP((Math.floor(p * 10 + 1e-6) + 1) / 10, true);
      if (p * 100 >= cfg.threshold) finish();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      mode = 'hold';
      setP((Math.ceil(p * 10 - 1e-6) - 1) / 10, true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      finish();
    } else if (e.key === 'Escape' || e.key === 'Home') {
      e.preventDefault();
      mode = 'return'; target = 0; v = 0;
      start();
    }
  }

  thumb.addEventListener('pointerdown', onDown);
  thumb.addEventListener('pointermove', onMove);
  thumb.addEventListener('pointerup', onUp);
  thumb.addEventListener('pointercancel', onUp);
  thumb.addEventListener('keydown', onKey);
  rearm.addEventListener('click', release);

  paint();

  return {
    set: function (o) {
      Object.assign(cfg, o);
      if (!cfg.autoReset) { clearTimeout(timer); timer = 0; }
      else if (committed && !timer) timer = setTimeout(release, 1600);
      paint();
    },
    reset: function () {
      clearTimeout(timer);
      timer = 0;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      drag = null; committed = false; mode = 'idle';
      p = 0; v = 0; target = 0; lastIdx = 0;
      paint();
    },
    pause: function () {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      clearTimeout(timer);
      timer = 0;
      if (drag) { drag = null; }
      if (!committed && mode !== 'hold') { p = 0; v = 0; target = 0; mode = 'idle'; lastIdx = 0; paint(); }
    },
    resume: function () {
      running = true;
      if (committed && cfg.autoReset && !timer) timer = setTimeout(release, 1600);
      if (mode === 'return' || mode === 'finish') start();
    },
    destroy: function () {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      clearTimeout(timer);
      thumb.removeEventListener('pointerdown', onDown);
      thumb.removeEventListener('pointermove', onMove);
      thumb.removeEventListener('pointerup', onUp);
      thumb.removeEventListener('pointercancel', onUp);
      thumb.removeEventListener('keydown', onKey);
      rearm.removeEventListener('click', release);
    },
    isCommitted: function () { return committed; },
  };
}

function unitHtml(variant, ticksOn) {
  let tickHtml = '';
  for (let i = 1; i <= 9; i++) {
    tickHtml += `<i class="stc-tick stc-tick-t" style="--t:${i / 10}" aria-hidden="true"></i><i class="stc-tick stc-tick-b" style="--t:${i / 10}" aria-hidden="true"></i>`;
  }
  return `<div class="stc-unit" data-variant="${variant}" data-state="idle" data-ticks="${ticksOn}">
  <div class="stc-head">
    <span class="stc-title">COMMIT CHANNEL 03</span>
    <span class="stc-stat"><span class="stc-led" aria-hidden="true"></span><span class="stc-state" aria-live="polite">STANDBY</span></span>
  </div>
  <div class="stc-track">
    <div class="stc-fill" aria-hidden="true"></div>
    ${tickHtml}
    <span class="stc-chevs" aria-hidden="true">›››</span>
    <span class="stc-label" aria-hidden="true">SLIDE TO DEPLOY</span>
    <span class="stc-done" aria-hidden="true">DEPLOYED</span>
    <button type="button" class="stc-thumb" role="slider" aria-label="Slide to commit" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0 percent" aria-disabled="false">
      <span class="stc-cap" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path class="stc-chev" d="M9 5.5l6.5 6.5L9 18.5"/><path class="stc-check" d="M5.5 12.5l4.2 4.2L18.5 7.5"/></svg>
      </span>
    </button>
  </div>
  <div class="stc-foot">
    <span class="stc-pct">0%</span>
    <button type="button" class="stc-rearm" disabled>ARM AGAIN</button>
  </div>
</div>`;
}

export const template = `
  <div class="doc-header">
    <h1>Slide to Commit</h1>
    <p>Machined aluminum slide channel with a knurled thumb, engraved detent ticks, and a progress glow. Springs back if released early, latches with a stamp when committed.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage" data-stage-theme="light">
        ${unitHtml('deploy', true)}
        <div class="stage-foot">
          <span>Drag the thumb across, or focus it and use ArrowRight / Enter.</span>
          <span class="stage-badge">Latch: <strong id="stc-badge">OPEN</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="slide-to-commit" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="stc-thr" label="Commit Threshold" min="75" max="98" step="1" value="90" unit="%"></elastic-slider>
          <elastic-slider id="stc-spring" label="Return Spring" min="0.15" max="0.8" step="0.05" value="0.45"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Variant</span>
            <div class="pill-set" id="stc-variant">
              <button type="button" class="pill-opt active" data-variant="deploy">Deploy</button>
              <button type="button" class="pill-opt" data-variant="arm">Arm</button>
              <button type="button" class="pill-opt" data-variant="destruct">Destruct</button>
            </div>
          </div>
          <label class="switch-ctrl">
            <input type="checkbox" id="stc-ticks" checked>
            <span class="switch-track"></span>
            <span>Detent Ticks</span>
          </label>
          <label class="switch-ctrl">
            <input type="checkbox" id="stc-auto">
            <span class="switch-track"></span>
            <span>Auto Reset</span>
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
            <tr><td class="prop-name">threshold</td><td class="prop-type">number</td><td class="prop-def">90</td><td>Percent of travel the thumb must pass before release to commit (75–98).</td></tr>
            <tr><td class="prop-name">spring</td><td class="prop-type">number</td><td class="prop-def">0.45</td><td>Return-spring strength; higher values snap back faster and bounce at the stop (0.15–0.8).</td></tr>
            <tr><td class="prop-name">data-variant</td><td class="prop-type">'deploy' | 'arm' | 'destruct'</td><td class="prop-def">'deploy'</td><td>Label set and armed colour: emerald, vermilion, or hazard crimson.</td></tr>
            <tr><td class="prop-name">ticks</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Engraved detent ticks along the channel, with a soft click on every crossing.</td></tr>
            <tr><td class="prop-name">autoReset</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Re-opens the latch automatically 1.6s after committing.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>slide-to-commit.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-slide-commit">Copy code</button></div>
      <pre><code id="code-slide-commit"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const unit = root.querySelector('.stc-unit');
  const badge = root.querySelector('#stc-badge');
  const thrSl = root.querySelector('#stc-thr');
  const springSl = root.querySelector('#stc-spring');
  const ticksChk = root.querySelector('#stc-ticks');
  const autoChk = root.querySelector('#stc-auto');
  const variantBtns = [...root.querySelectorAll('#stc-variant .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="slide-to-commit"]');
  const codeEl = root.querySelector('#code-slide-commit');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const DEF = { threshold: 90, spring: 0.45, variant: 'deploy', ticks: true, autoReset: false };
  let variant = 'deploy';

  const num = (el, d) => {
    const n = parseFloat(el.value);
    return Number.isFinite(n) ? n : d;
  };
  const read = () => ({
    threshold: Math.round(num(thrSl, DEF.threshold)),
    spring: num(springSl, DEF.spring),
    variant,
    ticks: ticksChk.checked,
    autoReset: autoChk.checked,
  });

  const engine = createSlideToCommit(unit, ctx.sfx, {
    ...read(),
    reduced: () => ctx.reducedMotion(),
    onChange(committed) {
      badge.textContent = committed ? 'LATCHED' : 'OPEN';
      renderCode();
    },
  });

  function renderCode() {
    const o = read();
    const raw = `<!-- Slide to Commit: drag the thumb across, or focus it and press ArrowRight / Enter. -->
${unitHtml(o.variant, o.ticks)}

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

${createSlideToCommit.toString()}

createSlideToCommit(document.querySelector('.stc-unit'), createMiniAudio(), {
  threshold: ${o.threshold},
  spring: ${o.spring},
  variant: '${o.variant}',
  ticks: ${o.ticks},
  autoReset: ${o.autoReset},
  onChange: function (committed) { console.log(committed ? 'committed' : 'reopened'); },
});
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  function dirty() {
    const o = read();
    ctx.setReset(
      o.threshold !== DEF.threshold || o.spring !== DEF.spring || o.variant !== DEF.variant ||
      o.ticks !== DEF.ticks || o.autoReset !== DEF.autoReset
    );
  }

  function update() {
    engine.set(read());
    dirty();
    renderCode();
  }

  [thrSl, springSl].forEach((el) => el.addEventListener('input', update));
  [ticksChk, autoChk].forEach((el) => el.addEventListener('change', update));
  variantBtns.forEach((b) => b.addEventListener('click', () => {
    variantBtns.forEach((x) => x.classList.toggle('active', x === b));
    variant = b.dataset.variant;
    update();
  }));
  resetBtn.addEventListener('click', () => {
    thrSl.value = DEF.threshold;
    springSl.value = DEF.spring;
    ticksChk.checked = DEF.ticks;
    autoChk.checked = DEF.autoReset;
    variant = DEF.variant;
    variantBtns.forEach((x) => x.classList.toggle('active', x.dataset.variant === DEF.variant));
    engine.set(read());
    engine.reset();
    badge.textContent = 'OPEN';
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
