import './element.js';

export const meta = {
  id: 'elastic-slider',
  label: 'Elastic Slider',
  category: 'buttons-controls',
  keywords: 'elastic slider spring rubber stretch range',
  filename: 'elastic-slider.html',
};

export const template = `
  <div class="doc-header">
    <h1>Elastic Slider</h1>
    <p>A slider that grows in thickness under your cursor and stretches like rubber when pulled past either end, then springs back with configurable bounce. Powers every numeric control on this site.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="es-player">
          <div class="es-player-top">
            <div class="es-track-meta">
              <strong>Open Skies</strong>
              <span>Cirrus · Ambient Mix</span>
            </div>
            <span class="es-time" id="es-time">1:29 / 3:36</span>
          </div>
          <elastic-slider
            id="demo-elastic"
            min="0"
            max="100"
            value="42"
            step="1"
            thickness="6"
            active-thickness="12"
            max-stretch="50"
            bounce="0.5"
            rest-opacity="0.7"
            icons="volume"
            value-position="top"
            grow-on-hover
            jump-to-click
          ></elastic-slider>
        </div>
        <div class="stage-foot">
          <span>Hover to expand track, drag past 0 or 100 to stretch, release to spring back.</span>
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
            <tr><td class="prop-name">thickness</td><td class="prop-type">number</td><td class="prop-def">6</td><td>Track height in px while idle.</td></tr>
            <tr><td class="prop-name">active-thickness</td><td class="prop-type">number</td><td class="prop-def">12</td><td>Track height in px while hovered, focused, or dragged.</td></tr>
            <tr><td class="prop-name">max-stretch</td><td class="prop-type">number</td><td class="prop-def">50</td><td>Maximum elastic rubber-band overhang in px when pulled past either end.</td></tr>
            <tr><td class="prop-name">bounce</td><td class="prop-type">number</td><td class="prop-def">0.5</td><td>Spring bounciness (0 to 0.9) when the stretched track snaps back.</td></tr>
            <tr><td class="prop-name">fill-from</td><td class="prop-type">number</td><td class="prop-def">min</td><td>Origin value for the fill bar. Set to midpoint for a centered two-way fill.</td></tr>
            <tr><td class="prop-name">ticks / thumb / wheel</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Optional step tick marks, round handle, and mouse-wheel scrubbing.</td></tr>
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
  const esCode = root.querySelector('#code-elastic');
  const esStretch = root.querySelector('#es-stretch');
  const esBounce = root.querySelector('#es-bounce');
  const esThick = root.querySelector('#es-thick');
  const esAThick = root.querySelector('#es-athick');
  const esFillFrom = root.querySelector('#es-fillfrom');
  const esStep = root.querySelector('#es-step');
  const esStepped = root.querySelector('#es-stepped');
  const esTicks = root.querySelector('#es-ticks');
  const esThumb = root.querySelector('#es-thumb');
  const esGrow = root.querySelector('#es-grow');
  const esWheel = root.querySelector('#es-wheel');
  const resetBtn = root.querySelector('[data-reset="elastic-slider"]');

  const [standaloneCss, esSource] = await Promise.all([
    ctx.loadStandaloneCss(import.meta.url),
    ctx.loadAsset('./element.js', import.meta.url),
  ]);

  function formatTime(val) {
    const total = 216;
    const cur = Math.round((val / 100) * total);
    const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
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
    demoEs.setAttribute('step', String(esStepped.checked ? esStep.value : 1));
    demoEs.toggleAttribute('stepped', esStepped.checked);
    demoEs.setAttribute('ticks', String(esTicks.checked));
    demoEs.setAttribute('thumb', String(esThumb.checked));
    demoEs.setAttribute('grow-on-hover', String(esGrow.checked));
    demoEs.setAttribute('wheel', String(esWheel.checked));

    const dirty = esStretch.value !== 50 || esBounce.value !== 0.5 || esThick.value !== 6 || esAThick.value !== 12 ||
      esFillFrom.value !== 0 || esStepped.checked || esTicks.checked || esThumb.checked || !esGrow.checked || esWheel.checked;
    ctx.setReset(dirty);

    const raw = `<div class="es-player">
  <div class="es-player-top">
    <div class="es-track-meta">
      <strong>Open Skies</strong>
      <span>Cirrus · Ambient Mix</span>
    </div>
    <span class="es-time">${formatTime(demoEs.value)}</span>
  </div>
  <elastic-slider
    min="0"
    max="100"
    value="${demoEs.value}"
    thickness="${esThick.value}"
    active-thickness="${esAThick.value}"
    max-stretch="${esStretch.value}"
    bounce="${esBounce.value}"
    rest-opacity="0.7"
    fill-from="${esFillFrom.value}"${esStepped.checked ? `\n    stepped\n    step="${esStep.value}"` : ''}${esTicks.checked ? '\n    ticks="true"' : ''}${esThumb.checked ? '\n    thumb="true"' : ''}${!esGrow.checked ? '\n    grow-on-hover="false"' : ''}${esWheel.checked ? '\n    wheel="true"' : ''}
    icons="volume"
    value-position="top"
  ></elastic-slider>
</div>

<style>
:root {
  --border: rgba(255, 255, 255, 0.14);
  --surface: #141518;
  --muted: #a1a1aa;
  --dim: #71717a;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
.es-player { color: #fafafa; font-family: "Schibsted Grotesk", system-ui, -apple-system, sans-serif; }
${standaloneCss}
</style>

<script>
${esSource.trim()}

const slider = document.querySelector('.es-player elastic-slider');
const timeEl = document.querySelector('.es-player .es-time');
slider.addEventListener('input', () => {
  const total = 216;
  const cur = Math.round((slider.value / 100) * total);
  const fmt = s => \`\${Math.floor(s / 60)}:\${String(s % 60).padStart(2, '0')}\`;
  timeEl.textContent = \`\${fmt(cur)} / \${fmt(total)}\`;
});
<\/script>`;
    ctx.setCode(esCode, raw);
  }

  demoEs.addEventListener('input', updateTimeLabel);
  demoEs.addEventListener('change', updateElastic);
  [esStretch, esBounce, esThick, esAThick, esFillFrom, esStep].forEach(s => s.addEventListener('input', updateElastic));
  [esStepped, esTicks, esThumb, esGrow, esWheel].forEach(c => c.addEventListener('change', updateElastic));
  resetBtn.addEventListener('click', () => {
    esStretch.value = 50;
    esBounce.value = 0.5;
    esThick.value = 6;
    esAThick.value = 12;
    esFillFrom.value = 0;
    esStep.value = 10;
    esStepped.checked = false;
    esTicks.checked = false;
    esThumb.checked = false;
    esGrow.checked = true;
    esWheel.checked = false;
    updateElastic();
  });
  updateTimeLabel();
  updateElastic();

  return {
    onActivate() {},
    onDeactivate() {},
  };
}
