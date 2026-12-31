export const meta = {
  id: 'mechanical-odometer',
  label: 'Mechanical Odometer',
  category: 'displays-motion',
  keywords: 'buttoned mechanical odometer nixie rolling drum counter digits display',
  filename: 'mechanical-odometer.html',
};

export const template = `
<div class="doc-header">
  <h1>Mechanical Odometer</h1>
  <p>Machined instrument drum counter with spring-eased carry rolls, cylindrical shading, specular glass reflection, optional tenths accent drum, and switchable glowing Nixie tube mode.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>

<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage" data-stage-theme="light">
      <div class="odo-chassis" id="odo-chassis" data-style="drum">
        <div class="odo-head">
          <span class="odo-model"><i class="odo-screw" aria-hidden="true"></i>VB-06 ODOMETER</span>
          <span class="odo-mode-pill" id="odo-mode-label">DRUM MATTE</span>
        </div>
        <div class="odo-bezel">
          <div class="odo-window">
            <div class="odo-drums" id="odo-drums" role="status" aria-live="polite" aria-label="Mechanical odometer counter"></div>
            <div class="odo-glass" aria-hidden="true"></div>
          </div>
        </div>
        <div class="odo-keys">
          <button type="button" class="odo-key" data-odo-add="1">+1</button>
          <button type="button" class="odo-key" data-odo-add="10">+10</button>
          <button type="button" class="odo-key odo-key-hot" data-odo-add="137">+137</button>
          <button type="button" class="odo-key" data-odo-act="random">Random</button>
          <button type="button" class="odo-key" data-odo-act="zero">Reset 0</button>
        </div>
      </div>
      <div class="stage-foot">
        <span>Tap increment keys or Random to cascade the mechanical drums.</span>
        <span class="stage-badge">Reading: <strong id="odo-readout">00428.5</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <button type="button" class="reset-btn" data-reset="mechanical-odometer" disabled>Reset</button>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="odo-digits" label="Digits" min="4" max="7" step="1" value="6"></elastic-slider>
        <elastic-slider id="odo-duration" label="Roll Duration" min="200" max="900" step="20" value="460" unit="ms"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Style</span>
          <div class="pill-set" id="odo-style">
            <button type="button" class="pill-opt active" data-style="drum">Drum Matte</button>
            <button type="button" class="pill-opt" data-style="nixie">Nixie Tube</button>
            <button type="button" class="pill-opt" data-style="ivory">Ivory</button>
          </div>
        </div>
        <label class="switch-ctrl">
          <input type="checkbox" id="odo-tenths" checked>
          <span class="switch-track"></span>
          <span>Tenths Accent</span>
        </label>
        <label class="switch-ctrl">
          <input type="checkbox" id="odo-auto">
          <span class="switch-track"></span>
          <span>Auto-Tick</span>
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
          <tr><td class="prop-name">style</td><td class="prop-type">'drum' | 'nixie' | 'ivory'</td><td class="prop-def">'drum'</td><td>Drum finish: matte anodized drum, glowing Nixie cathode tube, or Braun ivory.</td></tr>
          <tr><td class="prop-name">digits</td><td class="prop-type">number</td><td class="prop-def">6</td><td>Total counter wheels rendered inside the recessed bezel (4 to 7).</td></tr>
          <tr><td class="prop-name">rollDuration</td><td class="prop-type">number</td><td class="prop-def">460</td><td>Spring-eased drum rolling transition duration in milliseconds.</td></tr>
          <tr><td class="prop-name">tenthsAccent</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Highlights the rightmost drum in vermilion with a decimal separator.</td></tr>
          <tr><td class="prop-name">autoTick</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Advances the counter by +1 every 850ms automatically while active.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-odometer">Copy code</button></div>
    <pre><code id="code-odometer"></code></pre>
  </div>
</div>
`;

const STYLE_LABELS = {
  drum: 'DRUM MATTE',
  nixie: 'NIXIE TUBE',
  ivory: 'IVORY DRUM',
};

export async function init(root, ctx) {
  const chassis = root.querySelector('#odo-chassis');
  const modeLabel = root.querySelector('#odo-mode-label');
  const drumsEl = root.querySelector('#odo-drums');
  const readoutEl = root.querySelector('#odo-readout');
  const styleBtns = Array.from(root.querySelectorAll('#odo-style .pill-opt'));
  const digitsSlider = root.querySelector('#odo-digits');
  const durationSlider = root.querySelector('#odo-duration');
  const tenthsChk = root.querySelector('#odo-tenths');
  const autoChk = root.querySelector('#odo-auto');
  const resetBtn = root.querySelector('[data-reset="mechanical-odometer"]');
  const codeEl = root.querySelector('#code-odometer');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let styleMode = 'drum';
  let digitCount = 6;
  let rollMs = 460;
  let tenthsAccent = true;
  let autoTick = false;
  let value = 4285;
  let wheels = [];
  let autoTimer = 0;
  const sfxTimers = new Set();

  function clearSfxTimers() {
    sfxTimers.forEach((id) => clearTimeout(id));
    sfxTimers.clear();
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = 0;
    }
  }

  function maxForDigits(n) {
    return Math.pow(10, n);
  }

  function formatReading(val, n, tenths) {
    const mod = maxForDigits(n);
    const padded = String(((val % mod) + mod) % mod).padStart(n, '0');
    if (tenths && n > 1) return `${padded.slice(0, -1)}.${padded.slice(-1)}`;
    return padded;
  }

  function buildWheels() {
    drumsEl.innerHTML = '';
    wheels = [];
    const mod = maxForDigits(digitCount);
    const padded = String(((value % mod) + mod) % mod).padStart(digitCount, '0');

    for (let i = 0; i < digitCount; i++) {
      if (tenthsAccent && i === digitCount - 1 && digitCount > 1) {
        const dot = document.createElement('span');
        dot.className = 'odo-dot';
        dot.setAttribute('aria-hidden', 'true');
        drumsEl.appendChild(dot);
      }
      const wheel = document.createElement('div');
      wheel.className = 'odo-wheel';
      if (tenthsAccent && i === digitCount - 1) wheel.classList.add('odo-wheel-tenths');

      const strip = document.createElement('div');
      strip.className = 'odo-strip';
      for (let d = 0; d < 20; d++) {
        const cell = document.createElement('span');
        cell.className = 'odo-digit';
        cell.textContent = String(d % 10);
        strip.appendChild(cell);
      }
      const dVal = Number(padded[i]);
      strip.style.transition = 'none';
      strip.style.transform = `translate3d(0, calc(${-dVal} * var(--odo-h)), 0)`;

      wheel.appendChild(strip);
      drumsEl.appendChild(wheel);
      wheels.push({ strip, pos: dVal, digit: dVal });
    }
    readoutEl.textContent = formatReading(value, digitCount, tenthsAccent);
  }

  function setValue(nextVal, { dir = 1, instant = false, playSfx = true } = {}) {
    const mod = maxForDigits(digitCount);
    value = ((Math.round(nextVal) % mod) + mod) % mod;
    const padded = String(value).padStart(digitCount, '0');
    const calm = instant || ctx.reducedMotion();
    const changed = [];

    for (let i = 0; i < wheels.length; i++) {
      const w = wheels[i];
      const targetDigit = Number(padded[i]);
      if (targetDigit === w.digit && !instant) continue;

      if (calm) {
        w.pos = targetDigit;
        w.digit = targetDigit;
        w.strip.style.transition = 'none';
        w.strip.style.transform = `translate3d(0, calc(${-w.pos} * var(--odo-h)), 0)`;
        continue;
      }

      if (w.pos >= 10) {
        w.pos -= 10;
        w.strip.style.transition = 'none';
        w.strip.style.transform = `translate3d(0, calc(${-w.pos} * var(--odo-h)), 0)`;
        w.strip.getBoundingClientRect();
      }

      let nextPos;
      if (dir >= 0) {
        nextPos = targetDigit > w.pos ? targetDigit : targetDigit + 10;
      } else {
        if (targetDigit < w.pos) {
          nextPos = targetDigit;
        } else {
          w.pos += 10;
          w.strip.style.transition = 'none';
          w.strip.style.transform = `translate3d(0, calc(${-w.pos} * var(--odo-h)), 0)`;
          w.strip.getBoundingClientRect();
          nextPos = targetDigit;
        }
      }

      const distanceFromRight = wheels.length - 1 - i;
      const delay = distanceFromRight * 26;
      const dur = Math.max(140, rollMs + distanceFromRight * 24);
      w.pos = nextPos;
      w.digit = targetDigit;
      w.strip.style.transition = `transform ${dur}ms cubic-bezier(0.22, 1.12, 0.36, 1) ${delay}ms`;
      w.strip.style.transform = `translate3d(0, calc(${-w.pos} * var(--odo-h)), 0)`;
      changed.push({ i, delay });
    }

    readoutEl.textContent = formatReading(value, digitCount, tenthsAccent);

    if (playSfx && changed.length && ctx.isActive()) {
      clearSfxTimers();
      changed.forEach((entry, idx) => {
        const tId = setTimeout(() => {
          sfxTimers.delete(tId);
          if (!ctx.isActive()) return;
          if (idx === changed.length - 1 && changed.length > 1) {
            ctx.sfx.clink();
          } else {
            ctx.sfx.tick(0, 0.17 + Math.min(0.12, idx * 0.025), 2100 + idx * 240, 0.016);
          }
        }, entry.delay);
        sfxTimers.add(tId);
      });
    }
  }

  function startAutoIfNeeded() {
    stopAuto();
    if (!autoTick || !ctx.isActive()) return;
    autoTimer = setInterval(() => {
      if (!ctx.isActive()) {
        stopAuto();
        return;
      }
      setValue(value + 1, { dir: 1, playSfx: true });
    }, 850);
  }

  function buildSnippet() {
    return `<div class="odo-chassis" id="odo-chassis" data-style="${styleMode}">
  <div class="odo-head">
    <span class="odo-model"><i class="odo-screw" aria-hidden="true"></i>VB-06 ODOMETER</span>
    <span class="odo-mode-pill" id="odo-mode-label">${STYLE_LABELS[styleMode]}</span>
  </div>
  <div class="odo-bezel">
    <div class="odo-window">
      <div class="odo-drums" id="odo-drums" role="status" aria-live="polite" aria-label="Mechanical odometer counter"></div>
      <div class="odo-glass" aria-hidden="true"></div>
    </div>
  </div>
  <div class="odo-keys">
    <button type="button" class="odo-key" data-odo-add="1">+1</button>
    <button type="button" class="odo-key" data-odo-add="10">+10</button>
    <button type="button" class="odo-key odo-key-hot" data-odo-add="137">+137</button>
    <button type="button" class="odo-key" data-odo-act="random">Random</button>
    <button type="button" class="odo-key" data-odo-act="zero">Reset 0</button>
  </div>
</div>
<p style="text-align:center;font:500 12px/1.4 'IBM Plex Mono',ui-monospace,monospace;color:#5d6068">Reading: <strong id="odo-readout">${formatReading(value, digitCount, tenthsAccent)}</strong></p>

<style>
${standaloneCss.trim()}
</style>

<script>
(() => {
  const chassis = document.getElementById('odo-chassis');
  const drumsEl = document.getElementById('odo-drums');
  const readoutEl = document.getElementById('odo-readout');
  const digitCount = ${digitCount};
  const rollMs = ${rollMs};
  const tenthsAccent = ${tenthsAccent};
  const autoTick = ${autoTick};
  const mod = Math.pow(10, digitCount);
  let value = ${value % maxForDigits(digitCount)};
  const wheels = [];

  function formatReading(v) {
    const padded = String(((v % mod) + mod) % mod).padStart(digitCount, '0');
    return tenthsAccent && digitCount > 1 ? padded.slice(0, -1) + '.' + padded.slice(-1) : padded;
  }

  function buildWheels() {
    drumsEl.innerHTML = '';
    const padded = String(((value % mod) + mod) % mod).padStart(digitCount, '0');
    for (let i = 0; i < digitCount; i++) {
      if (tenthsAccent && i === digitCount - 1 && digitCount > 1) {
        const dot = document.createElement('span');
        dot.className = 'odo-dot';
        drumsEl.appendChild(dot);
      }
      const wheel = document.createElement('div');
      wheel.className = 'odo-wheel' + (tenthsAccent && i === digitCount - 1 ? ' odo-wheel-tenths' : '');
      const strip = document.createElement('div');
      strip.className = 'odo-strip';
      for (let d = 0; d < 20; d++) {
        const cell = document.createElement('span');
        cell.className = 'odo-digit';
        cell.textContent = String(d % 10);
        strip.appendChild(cell);
      }
      const dVal = Number(padded[i]);
      strip.style.transform = \`translate3d(0, calc(\${-dVal} * var(--odo-h)), 0)\`;
      wheel.appendChild(strip);
      drumsEl.appendChild(wheel);
      wheels.push({ strip, pos: dVal, digit: dVal });
    }
    readoutEl.textContent = formatReading(value);
  }

  function setValue(nextVal, dir = 1) {
    value = ((Math.round(nextVal) % mod) + mod) % mod;
    const padded = String(value).padStart(digitCount, '0');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    wheels.forEach((w, i) => {
      const target = Number(padded[i]);
      if (target === w.digit) return;
      if (calm) {
        w.pos = target;
        w.digit = target;
        w.strip.style.transition = 'none';
        w.strip.style.transform = \`translate3d(0, calc(\${-w.pos} * var(--odo-h)), 0)\`;
        return;
      }
      if (w.pos >= 10) {
        w.pos -= 10;
        w.strip.style.transition = 'none';
        w.strip.style.transform = \`translate3d(0, calc(\${-w.pos} * var(--odo-h)), 0)\`;
        w.strip.getBoundingClientRect();
      }
      let nextPos;
      if (dir >= 0) {
        nextPos = target > w.pos ? target : target + 10;
      } else if (target < w.pos) {
        nextPos = target;
      } else {
        w.pos += 10;
        w.strip.style.transition = 'none';
        w.strip.style.transform = \`translate3d(0, calc(\${-w.pos} * var(--odo-h)), 0)\`;
        w.strip.getBoundingClientRect();
        nextPos = target;
      }
      const dist = wheels.length - 1 - i;
      w.pos = nextPos;
      w.digit = target;
      w.strip.style.transition = \`transform \${rollMs + dist * 24}ms cubic-bezier(0.22, 1.12, 0.36, 1) \${dist * 26}ms\`;
      w.strip.style.transform = \`translate3d(0, calc(\${-w.pos} * var(--odo-h)), 0)\`;
    });
    readoutEl.textContent = formatReading(value);
  }

  chassis.querySelectorAll('[data-odo-add]').forEach((btn) => {
    btn.addEventListener('click', () => setValue(value + Number(btn.dataset.odoAdd), 1));
  });
  chassis.querySelector('[data-odo-act="random"]').addEventListener('click', () => {
    setValue(Math.floor(Math.random() * mod), 1);
  });
  chassis.querySelector('[data-odo-act="zero"]').addEventListener('click', () => {
    setValue(0, -1);
  });

  buildWheels();
  if (autoTick) setInterval(() => setValue(value + 1, 1), 850);
})();
<\/script>`;
  }

  function syncUi(rebuild = false) {
    chassis.dataset.style = styleMode;
    chassis.style.setProperty('--odo-dur', `${rollMs}ms`);
    modeLabel.textContent = STYLE_LABELS[styleMode];
    styleBtns.forEach((b) => b.classList.toggle('active', b.dataset.style === styleMode));
    if (rebuild) buildWheels();
    startAutoIfNeeded();
    const dirty =
      styleMode !== 'drum' ||
      digitCount !== 6 ||
      rollMs !== 460 ||
      !tenthsAccent ||
      autoTick;
    ctx.setReset(dirty);
    ctx.setCode(codeEl, buildSnippet());
  }

  chassis.querySelectorAll('[data-odo-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const add = Number(btn.dataset.odoAdd);
      setValue(value + add, { dir: 1, playSfx: true });
    });
  });

  chassis.querySelector('[data-odo-act="random"]').addEventListener('click', () => {
    const mod = maxForDigits(digitCount);
    let next = Math.floor(Math.random() * mod);
    if (next === value) next = (next + 137) % mod;
    setValue(next, { dir: 1, playSfx: true });
  });

  chassis.querySelector('[data-odo-act="zero"]').addEventListener('click', () => {
    if (value === 0) {
      ctx.sfx.tick(0, 0.14, 2400, 0.012);
      return;
    }
    setValue(0, { dir: -1, playSfx: true });
  });

  styleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      styleMode = btn.dataset.style;
      syncUi(false);
    });
  });

  digitsSlider.addEventListener('input', () => {
    digitCount = Math.max(4, Math.min(7, Math.round(Number(digitsSlider.value) || 6)));
    syncUi(true);
  });

  durationSlider.addEventListener('input', () => {
    rollMs = Math.max(200, Math.min(900, Math.round(Number(durationSlider.value) || 460)));
    syncUi(false);
  });

  tenthsChk.addEventListener('change', () => {
    tenthsAccent = tenthsChk.checked;
    ctx.sfx.clink();
    syncUi(true);
  });

  autoChk.addEventListener('change', () => {
    autoTick = autoChk.checked;
    ctx.sfx.clink();
    syncUi(false);
  });

  resetBtn.addEventListener('click', () => {
    styleMode = 'drum';
    digitCount = 6;
    rollMs = 460;
    tenthsAccent = true;
    autoTick = false;
    value = 4285;
    digitsSlider.value = 6;
    durationSlider.value = 460;
    tenthsChk.checked = true;
    autoChk.checked = false;
    syncUi(true);
  });

  buildWheels();
  syncUi(false);

  return {
    onActivate() {
      startAutoIfNeeded();
    },
    onDeactivate() {
      stopAuto();
      clearSfxTimers();
    },
  };
}
