export const meta = {
  id: 'glass-lens',
  label: 'Glass Lens',
  category: 'displays-motion',
  keywords: 'glass lens refraction magnifier',
  filename: 'glass-lens.html',
};

export const template = `
<div class="doc-header">
  <h1>Glass Lens</h1>
  <p>A frosted pane with a clear lens that follows your pointer and brings the word behind it into focus.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>
<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage">
      <div class="nx-lens-wrap">
        <div class="nx-lens" id="demo-glass-lens"><b>FOCUS</b><i aria-hidden="true"></i></div>
      </div>
      <div class="stage-foot">
        <span>Move pointer or drag across the frosted pane to bring the word into focus.</span>
        <span class="stage-badge">Aperture: <strong id="lens-readout">76px · 7px blur</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <button type="button" class="reset-btn" data-reset="glass-lens" disabled>Reset</button>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="lens-radius" label="Lens Radius" min="40" max="130" step="2" value="76" unit="px"></elastic-slider>
        <elastic-slider id="lens-blur" label="Blur Strength" min="2" max="18" step="1" value="7" unit="px"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Word</span>
          <div class="pill-set" id="lens-word">
            <button type="button" class="pill-opt active" data-word="FOCUS">FOCUS</button>
            <button type="button" class="pill-opt" data-word="CLARITY">CLARITY</button>
            <button type="button" class="pill-opt" data-word="OPTICS">OPTICS</button>
            <button type="button" class="pill-opt" data-word="VANILLA">VANILLA</button>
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
          <tr><td class="prop-name">--lens-r</td><td class="prop-type">CSS length</td><td class="prop-def">76px</td><td>Clear aperture radius for the radial mask cutout.</td></tr>
          <tr><td class="prop-name">--lens-blur</td><td class="prop-type">CSS length</td><td class="prop-def">7px</td><td>Backdrop blur radius applied to the frosted glass overlay.</td></tr>
          <tr><td class="prop-name">--x / --y</td><td class="prop-type">CSS length</td><td class="prop-def">50% / 50%</td><td>Pointer coordinates centering the transparent lens aperture.</td></tr>
          <tr><td class="prop-name">word</td><td class="prop-type">string</td><td class="prop-def">'FOCUS'</td><td>Display word rendered behind the frosted refraction pane.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-glass-lens">Copy code</button></div>
    <pre><code id="code-glass-lens"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const lensEl = root.querySelector('#demo-glass-lens');
  const wordEl = lensEl.querySelector('b');
  const readout = root.querySelector('#lens-readout');
  const radiusSlider = root.querySelector('#lens-radius');
  const blurSlider = root.querySelector('#lens-blur');
  const wordBtns = Array.from(root.querySelectorAll('#lens-word .pill-opt'));
  const resetBtn = root.querySelector('[data-reset="glass-lens"]');
  const codeEl = root.querySelector('#code-glass-lens');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let word = 'FOCUS';

  function initGlassLens(el) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  }

  function updateLens() {
    const radius = Number(radiusSlider.value) || 76;
    const blur = Number(blurSlider.value) || 7;
    lensEl.style.setProperty('--lens-r', `${radius}px`);
    lensEl.style.setProperty('--lens-blur', `${blur}px`);
    wordEl.textContent = word;
    readout.textContent = `${radius}px · ${blur}px blur`;
    ctx.setReset(radius !== 76 || blur !== 7 || word !== 'FOCUS');

    const raw = `<div class="nx-lens-wrap">
  <div class="nx-lens" style="--lens-r:${radius}px;--lens-blur:${blur}px"><b>${word}</b><i aria-hidden="true"></i></div>
</div>

<style>
${standaloneCss.trim()}
</style>

<script>
${initGlassLens.toString()}
initGlassLens(document.querySelector('.nx-lens'));
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  initGlassLens(lensEl);
  radiusSlider.addEventListener('input', updateLens);
  blurSlider.addEventListener('input', updateLens);
  wordBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      wordBtns.forEach((b) => b.classList.toggle('active', b === btn));
      word = btn.dataset.word;
      updateLens();
    });
  });
  resetBtn.addEventListener('click', () => {
    radiusSlider.value = 76;
    blurSlider.value = 7;
    word = 'FOCUS';
    lensEl.style.setProperty('--x', '50%');
    lensEl.style.setProperty('--y', '50%');
    wordBtns.forEach((b) => b.classList.toggle('active', b.dataset.word === 'FOCUS'));
    updateLens();
  });

  updateLens();

  return {
    onActivate() {},
    onDeactivate() {},
  };
}
