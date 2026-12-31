export const meta = {
  id: 'tilted-card',
  label: 'Tilted Card',
  category: 'cards-tactile',
  keywords: 'tilted card 3d glare flip tooltip shadow',
  filename: 'tilted-card.html',
};

export const template = `
      <div class="doc-header">
        <h1>Tilted Card</h1>
        <p>A spring-damped 3D card that tilts toward the cursor with specular glare, shifting shadow, floating overlay layer, swinging cursor caption, and a click-to-flip back side.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage">
            <div class="tc-wrap" id="demo-tc-wrap">
              <div class="tc-card" id="demo-tc-card" tabindex="0" role="button" aria-label="Flip tilted card">
                <div class="tc-shadow" id="demo-tc-shadow"></div>
                <div class="tc-face tc-front">
                  <div class="tc-art" id="demo-tc-art"></div>
                  <div class="tc-glare" id="demo-tc-glare"></div>
                  <div class="tc-overlay" id="demo-tc-overlay">Blue Hour · LP</div>
                  <div class="tc-meta">
                    <strong>Open Sky</strong>
                    <span>Click to flip tracklist</span>
                  </div>
                </div>
                <div class="tc-face tc-back">
                  <div class="tc-meta">
                    <strong>Open Sky</strong>
                    <span>Blue Hour · 5 tracks</span>
                  </div>
                  <ul class="tc-tracks">
                    <li><span>01 Open Sky</span><span>3:41</span></li>
                    <li><span>02 Pier Lights</span><span>4:05</span></li>
                    <li><span>03 Canola</span><span>2:58</span></li>
                    <li><span>04 Low Tide</span><span>3:22</span></li>
                    <li><span>05 Last Light</span><span>4:47</span></li>
                  </ul>
                </div>
              </div>
              <div class="tc-tooltip" id="demo-tc-tooltip">Open Sky — Blue Hour</div>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="tilted-card" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="tc-amp" label="Rotate Amplitude" min="4" max="24" step="1" value="12" unit="°"></elastic-slider>
              <elastic-slider id="tc-scale" label="Scale on Hover" min="1" max="1.15" step="0.01" value="1.05"></elastic-slider>
              <elastic-slider id="tc-glare" label="Glare" min="0" max="0.8" step="0.05" value="0.4"></elastic-slider>
              <elastic-slider id="tc-smooth" label="Smoothness" min="0.1" max="0.9" step="0.05" value="0.6"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Axis</span>
                <div class="pill-set" id="tc-axis">
                  <button type="button" class="pill-opt active" data-axis="both">Both</button>
                  <button type="button" class="pill-opt" data-axis="horizontal">Horizontal</button>
                  <button type="button" class="pill-opt" data-axis="vertical">Vertical</button>
                </div>
              </div>
              <label class="switch-ctrl"><input type="checkbox" id="tc-tooltip" checked><span class="switch-track"></span><span>Tooltip</span></label>
              <label class="switch-ctrl"><input type="checkbox" id="tc-overlay" checked><span class="switch-track"></span><span>Overlay</span></label>
              <label class="switch-ctrl"><input type="checkbox" id="tc-flip" checked><span class="switch-track"></span><span>Flip on Click</span></label>
              <label class="switch-ctrl"><input type="checkbox" id="tc-reverse"><span class="switch-track"></span><span>Reverse</span></label>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">rotateAmplitude</td><td class="prop-type">number</td><td class="prop-def">12</td><td>Maximum 3D tilt angle in degrees.</td></tr>
                <tr><td class="prop-name">scaleOnHover</td><td class="prop-type">number</td><td class="prop-def">1.05</td><td>Hover scale multiplier for the card plane.</td></tr>
                <tr><td class="prop-name">glare / smoothness</td><td class="prop-type">number</td><td class="prop-def">0.4 / 0.6</td><td>Specular glare opacity and spring damping smoothness.</td></tr>
                <tr><td class="prop-name">axis / reverse</td><td class="prop-type">string / boolean</td><td class="prop-def">'both' / false</td><td>Constrain tilt axis or invert tilt direction away from cursor.</td></tr>
                <tr><td class="prop-name">flipOnClick / showTooltip</td><td class="prop-type">boolean</td><td class="prop-def">true / true</td><td>Click/Enter to flip 180° to back face; swinging cursor caption tag.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>tilted-card.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-tilt">Copy code</button></div>
          <pre><code id="code-tilt"></code></pre>
        </div>
      </div>`;

function createTiltedController(wrap, card, { glareEl, shadowEl, artEl, tooltipEl, overlayEl }, opts, { isActive, reducedMotion }) {
  const cfg = {
    rotateAmplitude: 12,
    scaleOnHover: 1.05,
    glare: 0.4,
    smoothness: 0.6,
    axis: 'both',
    showTooltip: true,
    showOverlay: true,
    flipOnClick: true,
    reverse: false,
    ...opts,
  };
  let rx = 0;
  let ry = 0;
  let sc = 1;
  let flipY = 0;
  let trx = 0;
  let try_ = 0;
  let tsc = 1;
  let tflipY = 0;
  let tx = 0;
  let ty = 0;
  let lastY = 0;
  let tipRot = 0;
  let flipped = false;
  let raf = 0;
  let active = false;
  let attached = false;

  if (overlayEl) overlayEl.hidden = !cfg.showOverlay;

  const tick = () => {
    if (!active || !isActive()) {
      raf = 0;
      return;
    }
    const still = reducedMotion();
    const k = still ? 1 : (1 - cfg.smoothness) * 0.35 + 0.08;
    rx += (trx - rx) * k;
    ry += (try_ - ry) * k;
    sc += (tsc - sc) * k;
    flipY += (tflipY - flipY) * (still ? 1 : 0.14);
    tipRot *= 0.85;

    card.style.transform = `scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${(ry + flipY).toFixed(2)}deg)`;
    if (shadowEl) {
      shadowEl.style.transform = `translate3d(${(-ry * 1.1).toFixed(1)}px, ${(rx * 1.1 + 10).toFixed(1)}px, -20px)`;
    }
    if (artEl) {
      artEl.style.transform = `translate3d(${(ry * 0.6).toFixed(1)}px, ${(-rx * 0.6).toFixed(1)}px, 0)`;
    }
    if (tooltipEl) {
      tooltipEl.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${tipRot.toFixed(1)}deg)`;
    }

    const done = Math.abs(trx - rx) < 0.04 && Math.abs(try_ - ry) < 0.04 &&
      Math.abs(tsc - sc) < 0.002 && Math.abs(tflipY - flipY) < 0.1 && Math.abs(tipRot) < 0.1;
    raf = done ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (active && !raf) raf = requestAnimationFrame(tick); };

  const onMove = (e) => {
    const wr = wrap.getBoundingClientRect();
    if (!wr.width || !wr.height) return;
    const px = Math.max(0, Math.min(1, (e.clientX - wr.left) / wr.width));
    const py = Math.max(0, Math.min(1, (e.clientY - wr.top) / wr.height));
    const dir = cfg.reverse ? -1 : 1;
    const rawRx = (0.5 - py) * cfg.rotateAmplitude * 2 * dir;
    const rawRy = (px - 0.5) * cfg.rotateAmplitude * 2 * dir;
    trx = cfg.axis === 'horizontal' ? 0 : rawRx;
    try_ = cfg.axis === 'vertical' ? 0 : rawRy;
    tsc = cfg.scaleOnHover;

    if (glareEl) {
      glareEl.style.opacity = cfg.glare > 0 ? '1' : '0';
      glareEl.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,${cfg.glare}), transparent 60%)`;
    }
    if (tooltipEl && cfg.showTooltip) {
      const tw = tooltipEl.offsetWidth || 120;
      const th = tooltipEl.offsetHeight || 24;
      tx = Math.max(6, Math.min(wr.width - tw - 6, e.clientX - wr.left + 12));
      ty = Math.max(6, Math.min(wr.height - th - 6, e.clientY - wr.top - th - 6));
      tipRot = Math.max(-10, Math.min(10, (e.clientY - lastY) * -0.5));
      lastY = e.clientY;
      tooltipEl.style.opacity = '1';
    }
    wake();
  };

  const onLeave = () => {
    trx = 0;
    try_ = 0;
    tsc = 1;
    if (glareEl) glareEl.style.opacity = '0';
    if (tooltipEl) tooltipEl.style.opacity = '0';
    wake();
  };

  const toggleFlip = () => {
    if (!cfg.flipOnClick) return;
    flipped = !flipped;
    tflipY = flipped ? 180 : 0;
    wake();
  };
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip();
    }
  };

  const activate = () => {
    if (!isActive()) return;
    active = true;
    if (!attached) {
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerleave', onLeave);
      card.addEventListener('click', toggleFlip);
      card.addEventListener('keydown', onKey);
      attached = true;
    }
  };

  const deactivate = () => {
    active = false;
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (attached) {
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      card.removeEventListener('click', toggleFlip);
      card.removeEventListener('keydown', onKey);
      attached = false;
    }
    if (glareEl) glareEl.style.opacity = '0';
    if (tooltipEl) tooltipEl.style.opacity = '0';
  };

  const destroy = () => {
    deactivate();
    card.style.transform = '';
    if (shadowEl) shadowEl.style.transform = '';
    if (artEl) artEl.style.transform = '';
  };

  return { activate, deactivate, destroy };
}

const STANDALONE_INIT = `function initTiltedCard(wrap, card, { glareEl, shadowEl, artEl, tooltipEl, overlayEl }, opts = {}) {
  const cfg = { rotateAmplitude: 12, scaleOnHover: 1.05, glare: 0.4, smoothness: 0.6, axis: 'both', showTooltip: true, showOverlay: true, flipOnClick: true, reverse: false, ...opts };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rx = 0, ry = 0, sc = 1, flipY = 0;
  let trx = 0, try_ = 0, tsc = 1, tflipY = 0;
  let tx = 0, ty = 0, lastY = 0, tipRot = 0;
  let flipped = false, raf = 0;

  if (overlayEl) overlayEl.hidden = !cfg.showOverlay;

  const tick = () => {
    const k = still ? 1 : (1 - cfg.smoothness) * 0.35 + 0.08;
    rx += (trx - rx) * k;
    ry += (try_ - ry) * k;
    sc += (tsc - sc) * k;
    flipY += (tflipY - flipY) * (still ? 1 : 0.14);
    tipRot *= 0.85;

    card.style.transform = \`scale(\${sc.toFixed(4)}) rotateX(\${rx.toFixed(2)}deg) rotateY(\${(ry + flipY).toFixed(2)}deg)\`;
    if (shadowEl) shadowEl.style.transform = \`translate3d(\${(-ry * 1.1).toFixed(1)}px, \${(rx * 1.1 + 10).toFixed(1)}px, -20px)\`;
    if (artEl) artEl.style.transform = \`translate3d(\${(ry * 0.6).toFixed(1)}px, \${(-rx * 0.6).toFixed(1)}px, 0)\`;
    if (tooltipEl) tooltipEl.style.transform = \`translate(\${tx.toFixed(1)}px, \${ty.toFixed(1)}px) rotate(\${tipRot.toFixed(1)}deg)\`;

    const done = Math.abs(trx - rx) < 0.04 && Math.abs(try_ - ry) < 0.04 &&
      Math.abs(tsc - sc) < 0.002 && Math.abs(tflipY - flipY) < 0.1 && Math.abs(tipRot) < 0.1;
    raf = done ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { raf ||= requestAnimationFrame(tick); };

  const onMove = (e) => {
    const wr = wrap.getBoundingClientRect();
    if (!wr.width || !wr.height) return;
    const px = Math.max(0, Math.min(1, (e.clientX - wr.left) / wr.width));
    const py = Math.max(0, Math.min(1, (e.clientY - wr.top) / wr.height));
    const dir = cfg.reverse ? -1 : 1;
    trx = cfg.axis === 'horizontal' ? 0 : (0.5 - py) * cfg.rotateAmplitude * 2 * dir;
    try_ = cfg.axis === 'vertical' ? 0 : (px - 0.5) * cfg.rotateAmplitude * 2 * dir;
    tsc = cfg.scaleOnHover;
    if (glareEl) {
      glareEl.style.opacity = cfg.glare > 0 ? '1' : '0';
      glareEl.style.background = \`radial-gradient(circle at \${(px * 100).toFixed(1)}% \${(py * 100).toFixed(1)}%, rgba(255,255,255,\${cfg.glare}), transparent 60%)\`;
    }
    if (tooltipEl && cfg.showTooltip) {
      const tw = tooltipEl.offsetWidth || 120, th = tooltipEl.offsetHeight || 24;
      tx = Math.max(6, Math.min(wr.width - tw - 6, e.clientX - wr.left + 12));
      ty = Math.max(6, Math.min(wr.height - th - 6, e.clientY - wr.top - th - 6));
      tipRot = Math.max(-10, Math.min(10, (e.clientY - lastY) * -0.5));
      lastY = e.clientY;
      tooltipEl.style.opacity = '1';
    }
    wake();
  };
  const onLeave = () => {
    trx = 0; try_ = 0; tsc = 1;
    if (glareEl) glareEl.style.opacity = '0';
    if (tooltipEl) tooltipEl.style.opacity = '0';
    wake();
  };
  const toggleFlip = () => { if (!cfg.flipOnClick) return; flipped = !flipped; tflipY = flipped ? 180 : 0; wake(); };
  const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFlip(); } };

  wrap.addEventListener('pointermove', onMove);
  wrap.addEventListener('pointerleave', onLeave);
  card.addEventListener('click', toggleFlip);
  card.addEventListener('keydown', onKey);
  return {
    destroy() {
      cancelAnimationFrame(raf);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      card.removeEventListener('click', toggleFlip);
      card.removeEventListener('keydown', onKey);
      card.style.transform = '';
      if (tooltipEl) tooltipEl.style.opacity = '0';
    }
  };
}`;

const STANDALONE_TOKENS = `:root {
  --ink: #fafafa;
  --muted: #a1a1aa;
  --border: rgba(255, 255, 255, 0.10);
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #0d0e11; color: var(--ink); font-family: var(--font-sans); }`;

export async function init(root, ctx) {
  const tcWrap = root.querySelector('#demo-tc-wrap');
  const tcCard = root.querySelector('#demo-tc-card');
  const tcNodes = {
    glareEl: root.querySelector('#demo-tc-glare'),
    shadowEl: root.querySelector('#demo-tc-shadow'),
    artEl: root.querySelector('#demo-tc-art'),
    tooltipEl: root.querySelector('#demo-tc-tooltip'),
    overlayEl: root.querySelector('#demo-tc-overlay'),
  };
  const tcCode = root.querySelector('#code-tilt');
  const tcAmp = root.querySelector('#tc-amp');
  const tcScale = root.querySelector('#tc-scale');
  const tcGlare = root.querySelector('#tc-glare');
  const tcSmooth = root.querySelector('#tc-smooth');
  const tcTooltip = root.querySelector('#tc-tooltip');
  const tcOverlay = root.querySelector('#tc-overlay');
  const tcFlip = root.querySelector('#tc-flip');
  const tcReverse = root.querySelector('#tc-reverse');
  const axisBtns = [...root.querySelectorAll('#tc-axis .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="tilted-card"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let tcAxis = 'both';
  let tcCtrl = null;

  function updateTilt() {
    const o = {
      rotateAmplitude: Number(tcAmp.value),
      scaleOnHover: Number(tcScale.value),
      glare: Number(tcGlare.value),
      smoothness: Number(tcSmooth.value),
      axis: tcAxis,
      showTooltip: tcTooltip.checked,
      showOverlay: tcOverlay.checked,
      flipOnClick: tcFlip.checked,
      reverse: tcReverse.checked,
    };
    tcCtrl?.destroy();
    tcCtrl = createTiltedController(tcWrap, tcCard, tcNodes, o, {
      isActive: () => ctx.isActive(),
      reducedMotion: () => ctx.reducedMotion(),
    });
    if (ctx.isActive()) tcCtrl.activate();

    const dirty = o.rotateAmplitude !== 12 || o.scaleOnHover !== 1.05 || o.glare !== 0.4 || o.smoothness !== 0.6 ||
      o.axis !== 'both' || !o.showTooltip || !o.showOverlay || !o.flipOnClick || o.reverse;
    ctx.setReset(dirty);

    const raw = `<div class="tc-wrap">
  <div class="tc-card" tabindex="0" role="button" aria-label="Flip tilted card">
    <div class="tc-shadow"></div>
    <div class="tc-face tc-front">
      <div class="tc-art"></div>
      <div class="tc-glare"></div>
      <div class="tc-overlay">Blue Hour · LP</div>
      <div class="tc-meta">
        <strong>Open Sky</strong>
        <span>Click to flip tracklist</span>
      </div>
    </div>
    <div class="tc-face tc-back">
      <div class="tc-meta">
        <strong>Open Sky</strong>
        <span>Blue Hour · 5 tracks</span>
      </div>
      <ul class="tc-tracks">
        <li><span>01 Open Sky</span><span>3:41</span></li>
        <li><span>02 Pier Lights</span><span>4:05</span></li>
        <li><span>03 Canola</span><span>2:58</span></li>
        <li><span>04 Low Tide</span><span>3:22</span></li>
        <li><span>05 Last Light</span><span>4:47</span></li>
      </ul>
    </div>
  </div>
  <div class="tc-tooltip">Open Sky — Blue Hour</div>
</div>

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
${STANDALONE_INIT}

const wrap = document.querySelector('.tc-wrap');
initTiltedCard(wrap, wrap.querySelector('.tc-card'), {
  glareEl: wrap.querySelector('.tc-glare'),
  shadowEl: wrap.querySelector('.tc-shadow'),
  artEl: wrap.querySelector('.tc-art'),
  tooltipEl: wrap.querySelector('.tc-tooltip'),
  overlayEl: wrap.querySelector('.tc-overlay'),
}, ${JSON.stringify(o, null, 2)});
<\/script>`;
    ctx.setCode(tcCode, raw);
  }

  [tcAmp, tcScale, tcGlare, tcSmooth].forEach((s) => s.addEventListener('input', updateTilt));
  [tcTooltip, tcOverlay, tcFlip, tcReverse].forEach((c) => c.addEventListener('change', updateTilt));
  axisBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      axisBtns.forEach((b) => b.classList.toggle('active', b === btn));
      tcAxis = btn.dataset.axis;
      updateTilt();
    });
  });
  resetBtn.addEventListener('click', () => {
    tcAmp.value = 12;
    tcScale.value = 1.05;
    tcGlare.value = 0.4;
    tcSmooth.value = 0.6;
    tcAxis = 'both';
    tcTooltip.checked = true;
    tcOverlay.checked = true;
    tcFlip.checked = true;
    tcReverse.checked = false;
    axisBtns.forEach((b) => b.classList.toggle('active', b.dataset.axis === 'both'));
    updateTilt();
  });

  updateTilt();
  return {
    onActivate() { tcCtrl?.activate(); },
    onDeactivate() { tcCtrl?.deactivate(); },
  };
}
