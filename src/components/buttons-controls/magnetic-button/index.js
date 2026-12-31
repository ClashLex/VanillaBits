export const meta = {
  id: 'magnetic-button',
  label: 'Magnetic Button',
  category: 'buttons-controls',
  keywords: 'magnetic button hover pull',
  filename: 'magnetic-button.html',
};

export const template = `
  <div class="doc-header">
    <h1>Magnetic Button</h1>
    <p>Pointer-attracted button that glides toward the cursor within a configurable radius and sleeps its animation frame when settled.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <button type="button" class="magnetic" id="demo-magnetic">Hover near me</button>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="magnetic-button" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="mag-strength" label="Strength" min="0.1" max="0.8" step="0.05" value="0.35"></elastic-slider>
          <elastic-slider id="mag-ease" label="Ease" min="0.05" max="0.4" step="0.01" value="0.15"></elastic-slider>
          <elastic-slider id="mag-radius" label="Radius" min="0" max="160" step="10" value="80" unit="px"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Style</span>
            <div class="pill-set" id="mag-style">
              <button type="button" class="pill-opt active" data-style="solid">Solid</button>
              <button type="button" class="pill-opt" data-style="outline">Outline</button>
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
            <tr><td class="prop-name">strength</td><td class="prop-type">number</td><td class="prop-def">0.35</td><td>Fraction of pointer offset applied to the button translation.</td></tr>
            <tr><td class="prop-name">ease</td><td class="prop-type">number</td><td class="prop-def">0.15</td><td>Per-frame lerp factor controlling how quickly the button catches up.</td></tr>
            <tr><td class="prop-name">radius</td><td class="prop-type">number</td><td class="prop-def">80</td><td>Activation margin in px around the button bounds.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>magnetic-button.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-magnetic">Copy code</button></div>
      <pre><code id="code-magnetic"></code></pre>
    </div>
  </div>
`;

function initMagneticButton(el, { strength = 0.35, ease = 0.15, radius = 80 } = {}) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches;
  if (still) return { destroy() {} };
  let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0;
  const tick = () => {
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    const done = Math.abs(targetX - x) < 0.1 && Math.abs(targetY - y) < 0.1;
    if (done) { x = targetX; y = targetY; }
    el.style.translate = `${x}px ${y}px`;
    frame = done ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { frame ||= requestAnimationFrame(tick); };
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left - x + r.width / 2);
    const dy = e.clientY - (r.top - y + r.height / 2);
    const near = Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius;
    targetX = near ? dx * strength : 0;
    targetY = near ? dy * strength : 0;
    wake();
  };
  const reset = () => { targetX = targetY = 0; wake(); };
  addEventListener('pointermove', onMove);
  document.documentElement.addEventListener('pointerleave', reset);
  return {
    destroy() {
      cancelAnimationFrame(frame);
      frame = 0;
      removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', reset);
      el.style.translate = '';
    }
  };
}

export async function init(root, ctx) {
  const magBtn = root.querySelector('#demo-magnetic');
  const magCode = root.querySelector('#code-magnetic');
  const magStrength = root.querySelector('#mag-strength');
  const magEase = root.querySelector('#mag-ease');
  const magRadius = root.querySelector('#mag-radius');
  const styleBtns = [...root.querySelectorAll('#mag-style .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="magnetic-button"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  let magnet = null;

  if (matchMedia('(pointer: coarse)').matches) {
    magBtn.textContent = 'Tap me';
    magBtn.addEventListener('click', () => magBtn.animate([{ scale: 1 }, { scale: 0.9 }, { scale: 1.06 }, { scale: 1 }], 420));
  }

  function currentOpts() {
    return {
      strength: magStrength.value,
      ease: magEase.value,
      radius: magRadius.value,
    };
  }

  function mountMagnet() {
    magnet?.destroy();
    magnet = initMagneticButton(magBtn, currentOpts());
  }

  function updateMagnetic() {
    const o = currentOpts();
    const isOutline = magBtn.classList.contains('outline');
    if (ctx.isActive()) {
      mountMagnet();
    } else {
      magnet?.destroy();
      magnet = null;
    }
    ctx.setReset(o.strength !== 0.35 || o.ease !== 0.15 || o.radius !== 80 || isOutline);

    const raw = `<button type="button" class="magnetic${isOutline ? ' outline' : ''}">Hover near me</button>

<style>
:root {
  --ink: #fafafa;
  --border-hi: rgba(255, 255, 255, 0.28);
  --font-sans: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
}
${standaloneCss}
</style>

<script>
${initMagneticButton.toString()}

initMagneticButton(document.querySelector('.magnetic'), { strength: ${o.strength}, ease: ${o.ease}, radius: ${o.radius} });
<\/script>`;
    ctx.setCode(magCode, raw);
  }

  [magStrength, magEase, magRadius].forEach(s => s.addEventListener('input', updateMagnetic));
  styleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      styleBtns.forEach(b => b.classList.toggle('active', b === btn));
      magBtn.classList.toggle('outline', btn.dataset.style === 'outline');
      updateMagnetic();
    });
  });
  resetBtn.addEventListener('click', () => {
    magStrength.value = 0.35;
    magEase.value = 0.15;
    magRadius.value = 80;
    magBtn.classList.remove('outline');
    styleBtns.forEach(b => b.classList.toggle('active', b.dataset.style === 'solid'));
    updateMagnetic();
  });
  updateMagnetic();

  return {
    onActivate() {
      mountMagnet();
    },
    onDeactivate() {
      magnet?.destroy();
      magnet = null;
    },
  };
}
