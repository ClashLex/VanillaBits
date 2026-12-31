export const meta = {
  id: 'border-beam',
  label: 'Border Beam',
  category: 'cards-tactile',
  keywords: 'border beam light trace offset path perimeter',
  filename: 'border-beam.html',
};

export const template = `
      <div class="doc-header">
        <h1>Border Beam</h1>
        <p>Precision monochrome light beam tracing a card's 1px perimeter via CSS offset-path and mask-composite intersection, with automatic conic fallback.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>
      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage">
            <div class="vb-beam-card" id="demo-beam">
              <div class="vb-beam-ring" aria-hidden="true"><div class="vb-beam-dot"></div><div class="vb-beam-dot vb-beam-dot-2"></div></div>
              <div class="vb-beam-top">
                <span class="vb-beam-kicker">Perimeter Trace</span>
                <span class="vb-beam-pill">ACTIVE · 60FPS</span>
              </div>
              <h3>Border Beam</h3>
              <p>Pure CSS offset-path beam masked strictly to the border box with automatic conic fallback.</p>
              <div class="vb-beam-meta"><span>0 DEPS · PURE CSS</span><span>MASK-COMPOSITE</span></div>
            </div>
          </div>
        </div>
        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="border-beam" disabled>Reset</button></div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="beam-size" label="Beam Size" min="80" max="240" step="8" value="160" unit="px"></elastic-slider>
              <elastic-slider id="beam-dur" label="Duration" min="2" max="14" step="0.5" value="6" unit="s"></elastic-slider>
              <elastic-slider id="beam-w" label="Border Width" min="1" max="3" step="0.5" value="1.5" unit="px"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <label class="switch-ctrl"><input type="checkbox" id="beam-rev"><span class="switch-track"></span><span>Reverse Direction</span></label>
            </div>
          </div>
        </div>
        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">--beam-size</td><td class="prop-type">CSS length</td><td class="prop-def">160px</td><td>Length of the traveling light trail along the perimeter.</td></tr>
                <tr><td class="prop-name">--beam-dur</td><td class="prop-type">CSS time</td><td class="prop-def">6s</td><td>Full perimeter revolution duration.</td></tr>
                <tr><td class="prop-name">--beam-w</td><td class="prop-type">CSS length</td><td class="prop-def">1.5px</td><td>Stroke thickness of the masked border ring.</td></tr>
                <tr><td class="prop-name">--beam-dir</td><td class="prop-type">normal | reverse</td><td class="prop-def">normal</td><td>Clockwise or counter-clockwise travel direction.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>border-beam.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-beam">Copy code</button></div>
          <pre><code id="code-beam"></code></pre>
        </div>
      </div>`;

const STANDALONE_TOKENS = `:root {
  --ink: #fafafa;
  --muted: #a1a1aa;
  --dim: #71717a;
  --border: rgba(255, 255, 255, 0.10);
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #0d0e11; color: var(--ink); font-family: var(--font-sans); }`;

export async function init(root, ctx) {
  const beamEl = root.querySelector('#demo-beam');
  const beamCode = root.querySelector('#code-beam');
  const beamSize = root.querySelector('#beam-size');
  const beamDur = root.querySelector('#beam-dur');
  const beamW = root.querySelector('#beam-w');
  const beamRev = root.querySelector('#beam-rev');
  const resetBtn = root.querySelector('[data-reset="border-beam"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  function updateBeam() {
    const size = Number(beamSize.value);
    const dur = Number(beamDur.value);
    const width = Number(beamW.value);
    const dir = beamRev.checked ? 'reverse' : 'normal';

    beamEl.style.setProperty('--beam-size', `${size}px`);
    beamEl.style.setProperty('--beam-dur', `${dur}s`);
    beamEl.style.setProperty('--beam-w', `${width}px`);
    beamEl.style.setProperty('--beam-dir', dir);

    const dirty = size !== 160 || dur !== 6 || width !== 1.5 || beamRev.checked;
    ctx.setReset(dirty);

    const raw = `<div class="vb-beam-card" style="--beam-size:${size}px;--beam-dur:${dur}s;--beam-w:${width}px;--beam-dir:${dir}">
  <div class="vb-beam-ring" aria-hidden="true">
    <div class="vb-beam-dot"></div>
    <div class="vb-beam-dot vb-beam-dot-2"></div>
  </div>
  <div class="vb-beam-top">
    <span class="vb-beam-kicker">Perimeter Trace</span>
    <span class="vb-beam-pill">ACTIVE · 60FPS</span>
  </div>
  <h3>Border Beam</h3>
  <p>Pure CSS offset-path beam masked strictly to the border box with automatic conic fallback.</p>
  <div class="vb-beam-meta"><span>0 DEPS · PURE CSS</span><span>MASK-COMPOSITE</span></div>
</div>

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>`;
    ctx.setCode(beamCode, raw);
  }

  [beamSize, beamDur, beamW].forEach((el) => el.addEventListener('input', updateBeam));
  beamRev.addEventListener('change', updateBeam);
  resetBtn.addEventListener('click', () => {
    beamSize.value = 160;
    beamDur.value = 6;
    beamW.value = 1.5;
    beamRev.checked = false;
    updateBeam();
  });

  updateBeam();
  return { onActivate() {}, onDeactivate() {} };
}
