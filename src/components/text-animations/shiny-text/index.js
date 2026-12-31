export const meta = {
  id: 'shiny-text',
  label: 'Shiny Text',
  category: 'text-animations',
  keywords: 'shiny text shimmer metallic sweep gradient',
  filename: 'shiny-text.html',
};

export const template = `
  <div class="doc-header">
    <h1>Shiny Text</h1>
    <p>Monochrome specular highlight sweeping cleanly across background-clipped typography with customizable angle, band width, speed, and trigger mode.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>
  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="vb-shiny" id="demo-shiny" data-trigger="loop">Monochrome Precision</div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="shiny-text" disabled>Reset</button></div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="sh-dur" label="Sweep Speed" min="0.8" max="5" step="0.2" value="2.4" unit="s"></elastic-slider>
          <elastic-slider id="sh-angle" label="Angle" min="60" max="160" step="5" value="115" unit="°"></elastic-slider>
          <elastic-slider id="sh-w" label="Shine Width" min="6" max="32" step="2" value="16" unit="%"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Trigger</span>
            <div class="pill-set" id="sh-trig">
              <button type="button" class="pill-opt active" data-val="loop">Loop</button>
              <button type="button" class="pill-opt" data-val="hover">Hover</button>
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
            <tr><td class="prop-name">--sh-dur</td><td class="prop-type">CSS time</td><td class="prop-def">2.4s</td><td>Duration of each shimmer sweep across the glyph box.</td></tr>
            <tr><td class="prop-name">--sh-angle</td><td class="prop-type">CSS angle</td><td class="prop-def">115deg</td><td>Angle of the specular band.</td></tr>
            <tr><td class="prop-name">data-trigger</td><td class="prop-type">'loop' | 'hover'</td><td class="prop-def">'loop'</td><td>Continuous ambient shimmer or single sweep on hover.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>shiny-text.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-shiny">Copy code</button></div>
      <pre><code id="code-shiny"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const shEl = root.querySelector('#demo-shiny');
  const shCode = root.querySelector('#code-shiny');
  const shDur = root.querySelector('#sh-dur');
  const shAngle = root.querySelector('#sh-angle');
  const shW = root.querySelector('#sh-w');
  const trigBtns = [...root.querySelectorAll('#sh-trig .pill-opt')];
  let shTrigVal = 'loop';

  function buildSnippet(dur, angle, width, trigger) {
    const hoverScript = trigger === 'hover'
      ? `
<script>
const el = document.querySelector('.vb-shiny');
const sweep = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = 'vb-shiny-sweep var(--sh-dur, 1.4s) ease-out 1 forwards';
};
el.addEventListener('click', sweep);
el.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    sweep();
  }
});
<\/script>`
      : '';
    const extraAttrs = trigger === 'hover' ? ' tabindex="0" role="button"' : '';
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Shiny Text</title>
<style>
:root {
  color-scheme: dark;
  --ink: #fafafa;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #040404; color: var(--ink); font-family: "Schibsted Grotesk", system-ui, sans-serif; }
${standaloneCss.trim()}
</style>
</head>
<body>
<div class="vb-shiny" data-trigger="${trigger}" style="--sh-dur:${dur}s;--sh-angle:${angle}deg;--sh-w:${width}%"${extraAttrs}>Monochrome Precision</div>${hoverScript}
</body>
</html>`;
  }

  function updateShiny() {
    const dur = Number(shDur.value);
    const angle = Number(shAngle.value);
    const width = Number(shW.value);
    shEl.style.setProperty('--sh-dur', `${dur}s`);
    shEl.style.setProperty('--sh-angle', `${angle}deg`);
    shEl.style.setProperty('--sh-w', `${width}%`);
    shEl.dataset.trigger = shTrigVal;
    ctx.setReset(dur !== 2.4 || angle !== 115 || width !== 16 || shTrigVal !== 'loop');
    ctx.setCode(shCode, buildSnippet(dur, angle, width, shTrigVal));
  }

  [shDur, shAngle, shW].forEach((el) => el.addEventListener('input', updateShiny));
  trigBtns.forEach((b) => {
    b.addEventListener('click', () => {
      trigBtns.forEach((x) => x.classList.toggle('active', x === b));
      shTrigVal = b.dataset.val;
      updateShiny();
    });
  });
  root.querySelector('[data-reset]').addEventListener('click', () => {
    shDur.value = 2.4;
    shAngle.value = 115;
    shW.value = 16;
    shTrigVal = 'loop';
    trigBtns.forEach((x) => x.classList.toggle('active', x.dataset.val === 'loop'));
    updateShiny();
  });

  updateShiny();

  return {
    onActivate() {},
    onDeactivate() {},
  };
}
