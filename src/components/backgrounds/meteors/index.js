export const meta = {
  id: 'meteors',
  label: 'Meteors',
  category: 'backgrounds',
  keywords: 'meteors shooting stars streaks background magic',
  filename: 'meteors.html',
};

export const template = `
  <div class="doc-header">
    <h1>Meteors</h1>
    <p>Lightweight CSS-composited monochrome meteor shower with container-relative spawning, angled vector trails, and automatic reduced-motion suppression.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>
  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="vb-meteor-stage">
          <div class="vb-meteor-layer" id="demo-meteors" aria-hidden="true"></div>
          <div class="vb-bg-copy">
            <strong>Zero-Dependency Atmosphere</strong>
            <span>Container-bounded CSS meteor trails</span>
          </div>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="meteors" disabled>Reset</button></div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="met-count" label="Meteor Count" min="6" max="36" step="2" value="18"></elastic-slider>
          <elastic-slider id="met-angle" label="Angle" min="185" max="245" step="5" value="215" unit="°"></elastic-slider>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">count</td><td class="prop-type">number</td><td class="prop-def">18</td><td>Number of concurrent meteor streaks inside the host container.</td></tr>
            <tr><td class="prop-name">angle</td><td class="prop-type">number</td><td class="prop-def">215</td><td>Diagonal travel angle in degrees.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>meteors.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-meteors">Copy code</button></div>
      <pre><code id="code-meteors"></code></pre>
    </div>
  </div>
`;

function spawnMeteors(layer, count = 18, angle = 215) {
  layer.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const m = document.createElement('span');
    m.className = 'vb-meteor';
    const bucket = ((i + 0.2 + Math.random() * 0.6) / count) * 115 - 12;
    const dur = 2.4 + Math.random() * 3.4;
    m.style.left = `${bucket.toFixed(1)}%`;
    m.style.setProperty('--m-ang', `${angle}deg`);
    m.style.setProperty('--m-dur', `${dur.toFixed(2)}s`);
    m.style.setProperty('--m-del', `${(-Math.random() * dur).toFixed(2)}s`);
    m.style.setProperty('--m-tail', `${Math.round(62 + Math.random() * 68)}px`);
    layer.append(m);
  }
}

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const metLayer = root.querySelector('#demo-meteors');
  const metCode = root.querySelector('#code-meteors');
  const metCount = root.querySelector('#met-count');
  const metAngle = root.querySelector('#met-angle');

  function buildSnippet(count, angle) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Meteors</title>
<style>
:root {
  color-scheme: dark;
  --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --border: rgba(255, 255, 255, 0.09);
  --ink: #fafafa;
  --muted: #a1a1aa;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #040404; color: var(--ink); font-family: "Schibsted Grotesk", system-ui, sans-serif; }
${standaloneCss.trim()}
</style>
</head>
<body>
<div class="vb-meteor-stage">
  <div class="vb-meteor-layer" id="demo-meteors" aria-hidden="true"></div>
  <div class="vb-bg-copy">
    <strong>Zero-Dependency Atmosphere</strong>
    <span>Container-bounded CSS meteor trails</span>
  </div>
</div>
<script>
${spawnMeteors.toString()}

spawnMeteors(document.getElementById('demo-meteors'), ${count}, ${angle});
<\/script>
</body>
</html>`;
  }

  function updateMeteors() {
    const n = Number(metCount.value);
    const ang = Number(metAngle.value);
    spawnMeteors(metLayer, n, ang);
    ctx.setReset(n !== 18 || ang !== 215);
    ctx.setCode(metCode, buildSnippet(n, ang));
  }

  [metCount, metAngle].forEach((el) => el.addEventListener('input', updateMeteors));
  root.querySelector('[data-reset]').addEventListener('click', () => {
    metCount.value = 18;
    metAngle.value = 215;
    updateMeteors();
  });

  updateMeteors();

  return {
    onActivate() {},
    onDeactivate() {},
  };
}
