import './element.js';

export const meta = {
  id: 'elastic-slider',
  label: 'Elastic Slider',
  category: 'buttons-controls',
  keywords: 'elastic slider spring rubber stretch range fader tooltip stepped',
  filename: 'elastic-slider.html',
};

export const template = `
  <div class="doc-header">
    <h1>Elastic Slider</h1>
    <p>A tactile hardware-inspired slider that expands under your cursor, stretches like rubber past either end with damped spring bounce, and supports tooltip readouts, relative drag, bidirectional fills, and sculpted thumb knobs. Powers every numeric control on this site.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="es-player">
          <div class="es-player-top">
            <div class="es-track-head">
              <span class="es-led" aria-hidden="true"></span>
              <div class="es-track-meta">
                <strong>Open Skies</strong>
                <span>Cirrus · Ambient Mix</span>
              </div>
            </div>
            <span class="es-time" id="es-time">1:31 / 3:36</span>
          </div>
          <elastic-slider
            id="demo-elastic"
            label="Output Level"
            unit="%"
            min="0"
            max="100"
            value="42"
            step="1"
            stepped="false"
            thickness="6"
            active-thickness="12"
            max-stretch="50"
            bounce="0.5"
            icons="volume"
            value-position="top"
            grow-on-hover
            jump-to-click
          ></elastic-slider>
        </div>
        <div class="stage-foot">
          <span>Drag past 0 or 100 to stretch &amp; spring back · Double-click to reset.</span>
          <span class="stage-badge">Mode: <strong id="es-mode-badge">Continuous</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="elastic-slider" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="es-stretch" label="Max Stretch" min="0" max="80" step="5" value="50" unit="px"></elastic-slider>
          <elastic-slider id="es-bounce" label="Bounce" min="0" max="0.9" step="0.05" value="0.5"></elastic-slider>
          <elastic-slider id="es-thick" label="Thickness" min="4" max="14" step="1" value="6" unit="px"></elastic-slider>
          <elastic-slider id="es-athick" label="Active Thickness" min="8" max="24" step="1" value="12" unit="px"></elastic-slider>
          <elastic-slider id="es-fillfrom" label="Fill From" min="0" max="100" step="10" value="0"></elastic-slider>
          <elastic-slider id="es-step" label="Step Size" min="1" max="20" step="1" value="10"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Value Position</span>
            <div class="pill-set" id="es-valpos">
              <button type="button" class="pill-opt active" data-pos="top">Top</button>
              <button type="button" class="pill-opt" data-pos="tooltip">Tooltip</button>
              <button type="button" class="pill-opt" data-pos="bottom">Bottom</button>
              <button type="button" class="pill-opt" data-pos="none">None</button>
            </div>
          </div>
        </div>
        <div class="ctrl-row">
          <label class="switch-ctrl"><input type="checkbox" id="es-jump" checked><span class="switch-track"></span><span>Jump to Click</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="es-stepped"><span class="switch-track"></span><span>Stepped</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="es-ticks"><span class="switch-track"></span><span>Ticks</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="es-thumb"><span class="switch-track"></span><span>Thumb</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="es-grow" checked><span class="switch-track"></span><span>Grow on Hover</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="es-wheel"><span class="switch-track"></span><span>Wheel</span></label>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">min / max / value</td><td class="prop-type">number</td><td class="prop-def">0 / 100 / 50</td><td>Numeric range bounds and current value (also exposed via the <code>.value</code> property).</td></tr>
            <tr><td class="prop-name">value-position</td><td class="prop-type">'top' | 'tooltip' | 'bottom' | 'none'</td><td class="prop-def">'top'</td><td>Places the tabular readout above, below, in a floating drag tooltip, or hides it.</td></tr>
            <tr><td class="prop-name">jump-to-click</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Set to <code>"false"</code> to scrub relatively from the current value instead of jumping on pointer down.</td></tr>
            <tr><td class="prop-name">stepped / step</td><td class="prop-type">boolean / number</td><td class="prop-def">auto / 1</td><td>Use <code>stepped="false"</code> for continuous 0.1 scrubbing, or <code>stepped</code> + <code>step</code> for coarse snapping.</td></tr>
            <tr><td class="prop-name">thickness / active-thickness</td><td class="prop-type">number</td><td class="prop-def">6 / 12</td><td>Idle and active track height in px inside a fixed-height hit target (zero layout shift).</td></tr>
            <tr><td class="prop-name">max-stretch / bounce</td><td class="prop-type">number</td><td class="prop-def">24 / 0.5</td><td>Elastic rubber-band overhang in px and spring bounciness (0 to 0.92) on release.</td></tr>
            <tr><td class="prop-name">fill-from</td><td class="prop-type">number</td><td class="prop-def">min</td><td>Origin value for the fill bar. Midpoint values add a subtle zero-detent hairline mark.</td></tr>
            <tr><td class="prop-name">ticks / thumb / wheel</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Optional adaptive tick marks, sculpted hardware thumb knob, and mouse-wheel scrubbing.</td></tr>
            <tr><td class="prop-name">grow-on-hover / icons / rest-opacity</td><td class="prop-type">boolean / 'volume' / number</td><td class="prop-def">true / '' / 1</td><td>Hover track growth, elastic-displaced volume icons, and optional idle dimming.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>elastic-slider.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-elastic">Copy code</button></div>
      <pre><code id="code-elastic"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const demoEs = root.querySelector('#demo-elastic');
  const esTime = root.querySelector('#es-time');
  const esModeBadge = root.querySelector('#es-mode-badge');
  const esCode = root.querySelector('#code-elastic');
  const esStretch = root.querySelector('#es-stretch');
  const esBounce = root.querySelector('#es-bounce');
  const esThick = root.querySelector('#es-thick');
  const esAThick = root.querySelector('#es-athick');
  const esFillFrom = root.querySelector('#es-fillfrom');
  const esStep = root.querySelector('#es-step');
  const esJump = root.querySelector('#es-jump');
  const esStepped = root.querySelector('#es-stepped');
  const esTicks = root.querySelector('#es-ticks');
  const esThumb = root.querySelector('#es-thumb');
  const esGrow = root.querySelector('#es-grow');
  const esWheel = root.querySelector('#es-wheel');
  const valPosBtns = [...root.querySelectorAll('#es-valpos .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="elastic-slider"]');

  let valuePos = 'top';

  const [standaloneCss, esSource] = await Promise.all([
    ctx.loadStandaloneCss(import.meta.url),
    ctx.loadAsset('./element.js', import.meta.url),
  ]);

  function formatTime(val) {
    const total = 216;
    const cur = Math.round((val / 100) * total);
    const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    return `${fmt(cur)} / ${fmt(total)}`;
  }

  function updateTimeLabel() {
    esTime.textContent = formatTime(demoEs.value);
  }

  function updateElastic() {
    demoEs.setAttribute('max-stretch', String(esStretch.value));
    demoEs.setAttribute('bounce', String(esBounce.value));
    demoEs.setAttribute('thickness', String(esThick.value));
    demoEs.setAttribute('active-thickness', String(esAThick.value));
    demoEs.setAttribute('fill-from', String(esFillFrom.value));
    demoEs.setAttribute('value-position', valuePos);
    demoEs.setAttribute('jump-to-click', String(esJump.checked));

    if (esStepped.checked) {
      demoEs.setAttribute('step', String(esStep.value));
      demoEs.setAttribute('stepped', 'true');
      esModeBadge.textContent = `Stepped (${esStep.value})`;
    } else {
      demoEs.setAttribute('step', '1');
      demoEs.setAttribute('stepped', 'false');
      esModeBadge.textContent = esJump.checked ? 'Continuous' : 'Relative Drag';
    }

    demoEs.setAttribute('ticks', String(esTicks.checked));
    demoEs.setAttribute('thumb', String(esThumb.checked));
    demoEs.setAttribute('grow-on-hover', String(esGrow.checked));
    demoEs.setAttribute('wheel', String(esWheel.checked));

    updateTimeLabel();

    const dirty =
      esStretch.value !== 50 ||
      esBounce.value !== 0.5 ||
      esThick.value !== 6 ||
      esAThick.value !== 12 ||
      esFillFrom.value !== 0 ||
      esStep.value !== 10 ||
      valuePos !== 'top' ||
      !esJump.checked ||
      esStepped.checked ||
      esTicks.checked ||
      esThumb.checked ||
      !esGrow.checked ||
      esWheel.checked;
    ctx.setReset(dirty);

    const stepLines = esStepped.checked
      ? `\n    stepped="true"\n    step="${esStep.value}"`
      : `\n    stepped="false"`;
    const optLines = [
      !esJump.checked ? `\n    jump-to-click="false"` : '',
      esTicks.checked ? `\n    ticks="true"` : '',
      esThumb.checked ? `\n    thumb="true"` : '',
      !esGrow.checked ? `\n    grow-on-hover="false"` : '',
      esWheel.checked ? `\n    wheel="true"` : '',
    ].join('');

    const raw = `<div class="es-player">
  <div class="es-player-top">
    <div class="es-track-head">
      <span class="es-led" aria-hidden="true"></span>
      <div class="es-track-meta">
        <strong>Open Skies</strong>
        <span>Cirrus · Ambient Mix</span>
      </div>
    </div>
    <span class="es-time">${formatTime(demoEs.value)}</span>
  </div>
  <elastic-slider
    label="Output Level"
    unit="%"
    min="0"
    max="100"
    value="${demoEs.value}"
    thickness="${esThick.value}"
    active-thickness="${esAThick.value}"
    max-stretch="${esStretch.value}"
    bounce="${esBounce.value}"
    fill-from="${esFillFrom.value}"
    value-position="${valuePos}"${stepLines}${optLines}
    icons="volume"
  ></elastic-slider>
</div>

<style>
:root {
  --border: rgba(255, 255, 255, 0.14);
  --surface: #141518;
  --muted: #a1a1aa;
  --dim: #71717a;
  --hot: #f0522f;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
.es-player { color: #fafafa; font-family: "Schibsted Grotesk", system-ui, -apple-system, sans-serif; }
.es-player elastic-slider {
  --es-color: #ffffff;
  --es-label: #a1a1aa;
  --es-tooltip-bg: #f5f6f8;
  --es-tooltip-fg: #141518;
}
${standaloneCss}
</style>

<script>
${esSource.trim()}

const slider = document.querySelector('.es-player elastic-slider');
const timeEl = document.querySelector('.es-player .es-time');
slider.addEventListener('input', () => {
  const total = 216;
  const cur = Math.round((slider.value / 100) * total);
  const fmt = (s) => \`\${Math.floor(s / 60)}:\${String(s % 60).padStart(2, '0')}\`;
  timeEl.textContent = \`\${fmt(cur)} / \${fmt(total)}\`;
});
<\/script>`;
    ctx.setCode(esCode, raw);
  }

  demoEs.addEventListener('input', updateTimeLabel);
  demoEs.addEventListener('change', updateElastic);
  [esStretch, esBounce, esThick, esAThick, esFillFrom, esStep].forEach((s) =>
    s.addEventListener('input', updateElastic)
  );
  [esJump, esStepped, esTicks, esThumb, esGrow, esWheel].forEach((c) =>
    c.addEventListener('change', updateElastic)
  );
  valPosBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      valPosBtns.forEach((b) => b.classList.toggle('active', b === btn));
      valuePos = btn.dataset.pos;
      updateElastic();
    })
  );
  resetBtn.addEventListener('click', () => {
    esStretch.value = 50;
    esBounce.value = 0.5;
    esThick.value = 6;
    esAThick.value = 12;
    esFillFrom.value = 0;
    esStep.value = 10;
    valuePos = 'top';
    valPosBtns.forEach((b) => b.classList.toggle('active', b.dataset.pos === 'top'));
    esJump.checked = true;
    esStepped.checked = false;
    esTicks.checked = false;
    esThumb.checked = false;
    esGrow.checked = true;
    esWheel.checked = false;
    demoEs.value = 42;
    updateElastic();
  });

  updateTimeLabel();
  updateElastic();

  return {
    onActivate() {},
    onDeactivate() {},
  };
}
