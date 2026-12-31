export const meta = {
  id: 'spotlight-card',
  label: 'Spotlight Card',
  category: 'cards-tactile',
  keywords: 'spotlight card glow beam border proximity',
  filename: 'spotlight-card.html',
};

export const template = `
      <div class="doc-header">
        <h1>Spotlight Card</h1>
        <p>Card lit by a soft pointer-tracked spotlight that catches its border edge, reaches across nearby cards via proximity, and flares on press.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage">
            <div class="spot-grid" id="demo-spot-grid">
              <div class="spot-card">
                <span class="spot-role">Product Design</span>
                <h3>Ethan Harrison</h3>
                <p>Interactive systems, motion physics, and responsive design tokens.</p>
              </div>
              <div class="spot-card">
                <span class="spot-role">Engineering</span>
                <h3>Maya Lin</h3>
                <p>Zero-dependency browser primitives with shared proximity lighting.</p>
              </div>
            </div>
            <div class="stage-foot">
              <span>Move near either card to see shared proximity edge light. Press and hold for flare.</span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="spotlight-card" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="spot-size" label="Spotlight Size" min="140" max="420" step="20" value="240" unit="px"></elastic-slider>
              <elastic-slider id="spot-intensity" label="Intensity" min="0.06" max="0.45" step="0.02" value="0.18"></elastic-slider>
              <elastic-slider id="spot-border" label="Border Glow" min="0" max="1" step="0.05" value="0.65"></elastic-slider>
              <elastic-slider id="spot-prox" label="Proximity" min="0" max="180" step="10" value="80" unit="px"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Shape</span>
                <div class="pill-set" id="spot-shape">
                  <button type="button" class="pill-opt active" data-shape="circle">Circle</button>
                  <button type="button" class="pill-opt" data-shape="beam">Beam</button>
                </div>
              </div>
              <label class="switch-ctrl"><input type="checkbox" id="spot-ambient"><span class="switch-track"></span><span>Ambient Drift</span></label>
              <label class="switch-ctrl"><input type="checkbox" id="spot-flare" checked><span class="switch-track"></span><span>Press Flare</span></label>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">spotlightSize</td><td class="prop-type">number</td><td class="prop-def">240</td><td>Radius of the light in px.</td></tr>
                <tr><td class="prop-name">intensity</td><td class="prop-type">number</td><td class="prop-def">0.18</td><td>Brightness of the surface glow (0 to 1).</td></tr>
                <tr><td class="prop-name">borderGlow</td><td class="prop-type">number</td><td class="prop-def">0.65</td><td>Strength of the masked 1px edge highlight near the pointer.</td></tr>
                <tr><td class="prop-name">proximity</td><td class="prop-type">number</td><td class="prop-def">80</td><td>Distance outside card bounds where the light begins catching neighboring cards.</td></tr>
                <tr><td class="prop-name">shape</td><td class="prop-type">'circle' | 'beam'</td><td class="prop-def">'circle'</td><td>Round pointer spotlight or top-edge stage beam.</td></tr>
                <tr><td class="prop-name">ambient / flare</td><td class="prop-type">boolean</td><td class="prop-def">false / true</td><td>Idle drift animation and press-to-swell flare response.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>spotlight-card.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-spotlight">Copy code</button></div>
          <pre><code id="code-spotlight"></code></pre>
        </div>
      </div>`;

function createSpotlightController(cards, opts, { isActive, reducedMotion }) {
  const cfg = {
    size: 240,
    intensity: 0.18,
    borderGlow: 0.65,
    proximity: 80,
    shape: 'circle',
    ambient: false,
    flare: true,
    ...opts,
  };
  let ambientRaf = 0;
  let pointerInside = false;
  let active = false;
  let attached = false;

  const applyProps = () => {
    for (const c of cards) {
      c.dataset.shape = cfg.shape;
      c.style.setProperty('--spot-size', `${cfg.size}px`);
      c.style.setProperty('--spot-intensity', String(cfg.intensity));
      c.style.setProperty('--spot-border', String(cfg.borderGlow));
    }
  };
  applyProps();

  const onMove = (e) => {
    if (!active || !cards.length || !cards[0].offsetParent) return;
    pointerInside = false;
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      const near = e.clientX >= r.left - cfg.proximity && e.clientX <= r.right + cfg.proximity &&
        e.clientY >= r.top - cfg.proximity && e.clientY <= r.bottom + cfg.proximity;
      if (near) {
        pointerInside = true;
        c.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
        c.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
        c.style.setProperty('--spot-on', '1');
      } else if (!cfg.ambient) {
        c.style.setProperty('--spot-on', '0');
      }
    }
  };

  const onDown = (e) => {
    if (!cfg.flare) return;
    e.currentTarget.style.setProperty('--spot-flare', '1.35');
  };
  const onUp = (e) => {
    e.currentTarget.style.setProperty('--spot-flare', '1');
  };

  const tickAmbient = (now) => {
    if (!active || !cfg.ambient || !isActive()) {
      ambientRaf = 0;
      return;
    }
    if (!pointerInside) {
      cards.forEach((c, idx) => {
        const r = c.getBoundingClientRect();
        const t = now * 0.001 + idx * 1.9;
        c.style.setProperty('--mx', `${((0.5 + 0.35 * Math.cos(t)) * r.width).toFixed(1)}px`);
        c.style.setProperty('--my', `${((0.5 + 0.35 * Math.sin(t * 0.8)) * r.height).toFixed(1)}px`);
        c.style.setProperty('--spot-on', '0.85');
      });
    }
    ambientRaf = requestAnimationFrame(tickAmbient);
  };

  const activate = () => {
    if (!isActive()) return;
    active = true;
    if (!attached) {
      window.addEventListener('pointermove', onMove);
      cards.forEach((c) => {
        c.addEventListener('pointerdown', onDown);
        c.addEventListener('pointerup', onUp);
        c.addEventListener('pointerleave', onUp);
      });
      attached = true;
    }
    if (cfg.ambient && !ambientRaf) {
      if (reducedMotion()) {
        cards.forEach((c) => {
          c.style.setProperty('--mx', '50%');
          c.style.setProperty('--my', '50%');
          c.style.setProperty('--spot-on', '0.85');
        });
      } else {
        ambientRaf = requestAnimationFrame(tickAmbient);
      }
    }
  };

  const deactivate = () => {
    active = false;
    pointerInside = false;
    if (ambientRaf) {
      cancelAnimationFrame(ambientRaf);
      ambientRaf = 0;
    }
    if (attached) {
      window.removeEventListener('pointermove', onMove);
      cards.forEach((c) => {
        c.removeEventListener('pointerdown', onDown);
        c.removeEventListener('pointerup', onUp);
        c.removeEventListener('pointerleave', onUp);
      });
      attached = false;
    }
    cards.forEach((c) => {
      c.style.setProperty('--spot-on', '0');
      c.style.setProperty('--spot-flare', '1');
    });
  };

  return { activate, deactivate, destroy: deactivate };
}

const STANDALONE_INIT = `function initSpotlightCards(cards, opts = {}) {
  const cfg = { size: 240, intensity: 0.18, borderGlow: 0.65, proximity: 80, shape: 'circle', ambient: false, flare: true, ...opts };
  let ambientRaf = 0, pointerInside = false;

  for (const c of cards) {
    c.dataset.shape = cfg.shape;
    c.style.setProperty('--spot-size', cfg.size + 'px');
    c.style.setProperty('--spot-intensity', String(cfg.intensity));
    c.style.setProperty('--spot-border', String(cfg.borderGlow));
  }

  const onMove = (e) => {
    if (!cards.length || !cards[0].offsetParent) return;
    pointerInside = false;
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      const near = e.clientX >= r.left - cfg.proximity && e.clientX <= r.right + cfg.proximity &&
        e.clientY >= r.top - cfg.proximity && e.clientY <= r.bottom + cfg.proximity;
      if (near) {
        pointerInside = true;
        c.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
        c.style.setProperty('--spot-on', '1');
      } else if (!cfg.ambient) {
        c.style.setProperty('--spot-on', '0');
      }
    }
  };
  const onDown = (e) => { if (cfg.flare) e.currentTarget.style.setProperty('--spot-flare', '1.35'); };
  const onUp = (e) => e.currentTarget.style.setProperty('--spot-flare', '1');

  const tickAmbient = (now) => {
    if (!cfg.ambient) { ambientRaf = 0; return; }
    if (!pointerInside) {
      cards.forEach((c, idx) => {
        const r = c.getBoundingClientRect();
        const t = now * 0.001 + idx * 1.9;
        c.style.setProperty('--mx', ((0.5 + 0.35 * Math.cos(t)) * r.width).toFixed(1) + 'px');
        c.style.setProperty('--my', ((0.5 + 0.35 * Math.sin(t * 0.8)) * r.height).toFixed(1) + 'px');
        c.style.setProperty('--spot-on', '0.85');
      });
    }
    ambientRaf = requestAnimationFrame(tickAmbient);
  };

  addEventListener('pointermove', onMove);
  cards.forEach((c) => {
    c.addEventListener('pointerdown', onDown);
    c.addEventListener('pointerup', onUp);
    c.addEventListener('pointerleave', onUp);
  });
  if (cfg.ambient && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ambientRaf = requestAnimationFrame(tickAmbient);
  }

  return {
    destroy() {
      cancelAnimationFrame(ambientRaf);
      removeEventListener('pointermove', onMove);
      cards.forEach((c) => {
        c.removeEventListener('pointerdown', onDown);
        c.removeEventListener('pointerup', onUp);
        c.removeEventListener('pointerleave', onUp);
        c.style.setProperty('--spot-on', '0');
        c.style.setProperty('--spot-flare', '1');
      });
    }
  };
}`;

const STANDALONE_TOKENS = `:root {
  --ink: #fafafa;
  --muted: #a1a1aa;
  --accent: #f0522f;
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #0d0e11; color: var(--ink); font-family: var(--font-sans); }`;

export async function init(root, ctx) {
  const spotCards = [...root.querySelectorAll('#demo-spot-grid .spot-card')];
  const spotCode = root.querySelector('#code-spotlight');
  const spotSize = root.querySelector('#spot-size');
  const spotInt = root.querySelector('#spot-intensity');
  const spotBorder = root.querySelector('#spot-border');
  const spotProx = root.querySelector('#spot-prox');
  const spotAmb = root.querySelector('#spot-ambient');
  const spotFlare = root.querySelector('#spot-flare');
  const shapeBtns = [...root.querySelectorAll('#spot-shape .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="spotlight-card"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let spotShape = 'circle';
  let spotCtrl = null;

  function updateSpotlight() {
    const o = {
      size: Number(spotSize.value),
      intensity: Number(spotInt.value),
      borderGlow: Number(spotBorder.value),
      proximity: Number(spotProx.value),
      shape: spotShape,
      ambient: spotAmb.checked,
      flare: spotFlare.checked,
    };
    spotCtrl?.destroy();
    spotCtrl = createSpotlightController(spotCards, o, {
      isActive: () => ctx.isActive(),
      reducedMotion: () => ctx.reducedMotion(),
    });
    if (ctx.isActive()) spotCtrl.activate();

    const dirty = o.size !== 240 || o.intensity !== 0.18 || o.borderGlow !== 0.65 ||
      o.proximity !== 80 || o.shape !== 'circle' || o.ambient || !o.flare;
    ctx.setReset(dirty);

    const raw = `<div class="spot-grid">
  <div class="spot-card">
    <span class="spot-role">Product Design</span>
    <h3>Ethan Harrison</h3>
    <p>Interactive systems, motion physics, and responsive design tokens.</p>
  </div>
  <div class="spot-card">
    <span class="spot-role">Engineering</span>
    <h3>Maya Lin</h3>
    <p>Zero-dependency browser primitives with shared proximity lighting.</p>
  </div>
</div>

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
${STANDALONE_INIT}

initSpotlightCards([...document.querySelectorAll('.spot-card')], ${JSON.stringify(o, null, 2)});
<\/script>`;
    ctx.setCode(spotCode, raw);
  }

  [spotSize, spotInt, spotBorder, spotProx].forEach((s) => s.addEventListener('input', updateSpotlight));
  [spotAmb, spotFlare].forEach((c) => c.addEventListener('change', updateSpotlight));
  shapeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      shapeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      spotShape = btn.dataset.shape;
      updateSpotlight();
    });
  });
  resetBtn.addEventListener('click', () => {
    spotSize.value = 240;
    spotInt.value = 0.18;
    spotBorder.value = 0.65;
    spotProx.value = 80;
    spotShape = 'circle';
    spotAmb.checked = false;
    spotFlare.checked = true;
    shapeBtns.forEach((b) => b.classList.toggle('active', b.dataset.shape === 'circle'));
    updateSpotlight();
  });

  updateSpotlight();
  return {
    onActivate() { spotCtrl?.activate(); },
    onDeactivate() { spotCtrl?.deactivate(); },
  };
}
