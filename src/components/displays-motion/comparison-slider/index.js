export const meta = {
  id: 'comparison-slider',
  label: 'Comparison Slider',
  category: 'displays-motion',
  keywords: 'buttoned comparison slider before after split divider handle grip',
  filename: 'comparison-slider.html',
};

const SCENES = {
  ui: {
    beforeTag: 'DARK UI',
    afterTag: 'LIGHT UI',
    beforeHtml: `<div class="cmp-card">
  <div class="cmp-card-top">
    <span class="cmp-card-title">Signal Bus · Ch 01</span>
    <span class="cmp-pill">0 DEPS</span>
  </div>
  <div class="cmp-kpis">
    <div class="cmp-kpi"><span>Latency</span><strong>0.8ms</strong></div>
    <div class="cmp-kpi"><span>Bundle</span><strong>3.4kB</strong></div>
    <div class="cmp-kpi"><span>Frame</span><strong>120Hz</strong></div>
  </div>
  <svg class="cmp-spark" viewBox="0 0 320 44" aria-hidden="true">
    <path d="M2 32 C 32 30, 46 10, 74 14 C 104 18, 122 36, 156 20 C 188 5, 212 30, 246 14 C 272 2, 294 22, 318 12" fill="none" stroke="#f0522f" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="246" cy="14" r="4" fill="#f0522f"/>
  </svg>
</div>`,
    afterHtml: `<div class="cmp-card">
  <div class="cmp-card-top">
    <span class="cmp-card-title">Signal Bus · Ch 01</span>
    <span class="cmp-pill">0 DEPS</span>
  </div>
  <div class="cmp-kpis">
    <div class="cmp-kpi"><span>Latency</span><strong>0.8ms</strong></div>
    <div class="cmp-kpi"><span>Bundle</span><strong>3.4kB</strong></div>
    <div class="cmp-kpi"><span>Frame</span><strong>120Hz</strong></div>
  </div>
  <svg class="cmp-spark" viewBox="0 0 320 44" aria-hidden="true">
    <path d="M2 32 C 32 30, 46 10, 74 14 C 104 18, 122 36, 156 20 C 188 5, 212 30, 246 14 C 272 2, 294 22, 318 12" fill="none" stroke="#f0522f" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="246" cy="14" r="4" fill="#f0522f"/>
  </svg>
</div>`,
    beforeClass: 'cmp-scene-ui-dark',
    afterClass: 'cmp-scene-ui-light',
  },
  wireframe: {
    beforeTag: 'WIREFRAME',
    afterTag: 'RENDERED',
    beforeHtml: `<div class="cmp-wire-card">
  <div class="cmp-avatar-box">
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="4"/></svg>
  </div>
  <div class="cmp-meta-col">
    <div class="cmp-meta-head">CARD_SURFACE · 350×108</div>
    <div class="cmp-meta-sub">grid: 76px 1fr · gap: 14px</div>
    <div class="cmp-bars">
      <span class="cmp-bar-chip">BTN_01</span>
      <span class="cmp-bar-chip">TOKEN_A</span>
    </div>
  </div>
</div>`,
    afterHtml: `<div class="cmp-wire-card">
  <div class="cmp-avatar-box">
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.9" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
  </div>
  <div class="cmp-meta-col">
    <div class="cmp-meta-head">VanillaBits Engine</div>
    <div class="cmp-meta-sub">Hardware-crafted native modules</div>
    <div class="cmp-bars">
      <span class="cmp-bar-chip hot">Deploy</span>
      <span class="cmp-bar-chip">v2.4</span>
    </div>
  </div>
</div>`,
    beforeClass: 'cmp-scene-wire',
    afterClass: 'cmp-scene-rendered',
  },
  schematic: {
    beforeTag: 'SCHEMATIC',
    afterTag: 'GRADED HW',
    beforeHtml: `<svg class="cmp-svg-scene" viewBox="0 0 360 180" aria-hidden="true">
  <rect x="24" y="20" width="312" height="140" rx="18" fill="none" stroke="#5eead4" stroke-width="1.5" stroke-dasharray="5 3"/>
  <circle cx="110" cy="90" r="44" fill="none" stroke="#5eead4" stroke-width="1.4"/>
  <circle cx="110" cy="90" r="24" fill="none" stroke="#5eead4" stroke-width="1" stroke-dasharray="3 3"/>
  <line x1="110" y1="90" x2="136" y2="64" stroke="#5eead4" stroke-width="2"/>
  <rect x="184" y="46" width="124" height="40" rx="6" fill="none" stroke="#5eead4" stroke-width="1.4"/>
  <path d="M196 66 L216 54 L234 74 L256 52 L276 70 L296 60" fill="none" stroke="#5eead4" stroke-width="1.4"/>
  <rect x="184" y="102" width="56" height="28" rx="6" fill="none" stroke="#5eead4" stroke-width="1.4"/>
  <rect x="252" y="102" width="56" height="28" rx="6" fill="none" stroke="#5eead4" stroke-width="1.4"/>
  <text x="38" y="38" fill="#5eead4" font-family="IBM Plex Mono, monospace" font-size="8.5" opacity="0.8">REV 04 · TOL ±0.05mm</text>
</svg>`,
    afterHtml: `<svg class="cmp-svg-scene" viewBox="0 0 360 180" aria-hidden="true">
  <defs>
    <linearGradient id="cmp-body-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#353841"/><stop offset="100%" stop-color="#1b1d22"/></linearGradient>
    <radialGradient id="cmp-dial-g" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#f3f4f6"/><stop offset="65%" stop-color="#b4bac4"/><stop offset="100%" stop-color="#6e737d"/></radialGradient>
  </defs>
  <rect x="24" y="20" width="312" height="140" rx="18" fill="url(#cmp-body-g)" stroke="#ffffff22" stroke-width="1.5"/>
  <circle cx="110" cy="90" r="44" fill="#121418" stroke="#ffffff18" stroke-width="1.5"/>
  <circle cx="110" cy="90" r="34" fill="url(#cmp-dial-g)"/>
  <line x1="110" y1="90" x2="132" y2="68" stroke="#f0522f" stroke-width="3.2" stroke-linecap="round"/>
  <rect x="184" y="46" width="124" height="40" rx="6" fill="#0b1510" stroke="#17c96444" stroke-width="1.4"/>
  <path d="M196 66 L216 54 L234 74 L256 52 L276 70 L296 60" fill="none" stroke="#39ff88" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="184" y="102" width="56" height="28" rx="6" fill="#f0522f"/>
  <rect x="252" y="102" width="56" height="28" rx="6" fill="#e5e7eb"/>
  <text x="38" y="38" fill="#ffb86b" font-family="IBM Plex Mono, monospace" font-size="8.5" font-weight="600">VB-MK4 · STUDIO UNIT</text>
</svg>`,
    beforeClass: 'cmp-scene-pcb',
    afterClass: 'cmp-scene-hw',
  },
};

export const template = `
<div class="doc-header">
  <h1>Comparison Slider</h1>
  <p>Zero-dependency Before / After comparator with a machined aluminum knurled divider grip, razor hairline beam, magnetic 50% center snap, keyboard scrubbing, and three built-in vector scenes.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>

<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage" data-stage-theme="light">
      <div class="cmp-chassis" id="cmp-chassis" data-scene="ui" data-orient="horizontal" data-labels="true">
        <div class="cmp-viewport" id="cmp-viewport">
          <div class="cmp-layer cmp-layer-after cmp-scene-ui-light" id="cmp-after">${SCENES.ui.afterHtml}</div>
          <div class="cmp-layer cmp-layer-before cmp-scene-ui-dark" id="cmp-before">${SCENES.ui.beforeHtml}</div>
          <span class="cmp-tag cmp-tag-before" id="cmp-tag-before"><i aria-hidden="true"></i><span>${SCENES.ui.beforeTag}</span></span>
          <span class="cmp-tag cmp-tag-after" id="cmp-tag-after"><i aria-hidden="true"></i><span>${SCENES.ui.afterTag}</span></span>
          <div class="cmp-divider" aria-hidden="false">
            <div class="cmp-beam" aria-hidden="true"></div>
            <button
              type="button"
              class="cmp-handle"
              id="cmp-handle"
              role="slider"
              aria-label="Comparison split position"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="50"
              aria-orientation="horizontal"
            >
              <span class="cmp-arrow cmp-arrow-a" aria-hidden="true"></span>
              <span class="cmp-grip-bars" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="cmp-arrow cmp-arrow-b" aria-hidden="true"></span>
            </button>
          </div>
        </div>
      </div>
      <div class="stage-foot">
        <span>Drag the knurled grip, click anywhere to jump, or focus handle and use Arrow keys.</span>
        <span class="stage-badge">Split: <strong id="cmp-readout">50%</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <button type="button" class="reset-btn" data-reset="comparison-slider" disabled>Reset</button>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="cmp-pos" label="Split Position" min="10" max="90" step="1" value="50" unit="%"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Scene</span>
          <div class="pill-set" id="cmp-scene">
            <button type="button" class="pill-opt active" data-scene="ui">UI Theme</button>
            <button type="button" class="pill-opt" data-scene="wireframe">Wireframe</button>
            <button type="button" class="pill-opt" data-scene="schematic">Schematic</button>
          </div>
        </div>
        <div class="seg-ctrl">
          <span class="ctrl-label">Orientation</span>
          <div class="pill-set" id="cmp-orient">
            <button type="button" class="pill-opt active" data-orient="horizontal">Horizontal</button>
            <button type="button" class="pill-opt" data-orient="vertical">Vertical</button>
          </div>
        </div>
        <label class="switch-ctrl">
          <input type="checkbox" id="cmp-snap" checked>
          <span class="switch-track"></span>
          <span>Center Snap</span>
        </label>
        <label class="switch-ctrl">
          <input type="checkbox" id="cmp-labels" checked>
          <span class="switch-track"></span>
          <span>Labels</span>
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
          <tr><td class="prop-name">scene</td><td class="prop-type">'ui' | 'wireframe' | 'schematic'</td><td class="prop-def">'ui'</td><td>Built-in zero-image Before / After comparison scene preset.</td></tr>
          <tr><td class="prop-name">orientation</td><td class="prop-type">'horizontal' | 'vertical'</td><td class="prop-def">'horizontal'</td><td>Split axis controlling clip-path direction and handle chevrons.</td></tr>
          <tr><td class="prop-name">position</td><td class="prop-type">number</td><td class="prop-def">50</td><td>Initial split percentage along the active axis (0 to 100%).</td></tr>
          <tr><td class="prop-name">centerSnap</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Magnetically locks to 50% within ±2.5% with visual pulse and clink.</td></tr>
          <tr><td class="prop-name">labels</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Displays floating BEFORE / AFTER hardware indicator tags.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-comparison">Copy code</button></div>
    <pre><code id="code-comparison"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const chassis = root.querySelector('#cmp-chassis');
  const viewport = root.querySelector('#cmp-viewport');
  const beforeEl = root.querySelector('#cmp-before');
  const afterEl = root.querySelector('#cmp-after');
  const tagBefore = root.querySelector('#cmp-tag-before span');
  const tagAfter = root.querySelector('#cmp-tag-after span');
  const handle = root.querySelector('#cmp-handle');
  const readoutEl = root.querySelector('#cmp-readout');
  const sceneBtns = Array.from(root.querySelectorAll('#cmp-scene .pill-opt'));
  const orientBtns = Array.from(root.querySelectorAll('#cmp-orient .pill-opt'));
  const posSlider = root.querySelector('#cmp-pos');
  const snapChk = root.querySelector('#cmp-snap');
  const labelsChk = root.querySelector('#cmp-labels');
  const resetBtn = root.querySelector('[data-reset="comparison-slider"]');
  const codeEl = root.querySelector('#code-comparison');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let scene = 'ui';
  let orient = 'horizontal';
  let pos = 50;
  let centerSnap = true;
  let showLabels = true;
  let dragging = false;
  let lastBucket = 5;
  let snappedAtCenter = true;
  let jumpTimer = 0;
  let snapTimer = 0;

  function triggerSnapPulse() {
    handle.classList.remove('snap-pulse');
    handle.getBoundingClientRect();
    handle.classList.add('snap-pulse');
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      handle.classList.remove('snap-pulse');
      snapTimer = 0;
    }, 400);
  }

  function applyPosition(rawPct, { playSfx = false, jump = false, syncSlider = true } = {}) {
    let pct = Math.max(0, Math.min(100, rawPct));
    let justSnapped = false;

    if (centerSnap && Math.abs(pct - 50) <= 2.5) {
      pct = 50;
      if (!snappedAtCenter) justSnapped = true;
      snappedAtCenter = true;
    } else {
      snappedAtCenter = false;
    }

    pos = pct;
    if (jump && !ctx.reducedMotion()) {
      viewport.classList.add('is-jumping');
      clearTimeout(jumpTimer);
      jumpTimer = setTimeout(() => {
        viewport.classList.remove('is-jumping');
        jumpTimer = 0;
      }, 240);
    } else {
      viewport.classList.remove('is-jumping');
    }

    chassis.style.setProperty('--cmp-pos', `${pos.toFixed(2)}%`);
    const rounded = Math.round(pos);
    handle.setAttribute('aria-valuenow', String(rounded));
    readoutEl.textContent = `${rounded}%`;

    if (syncSlider) {
      const clampedSlider = Math.max(10, Math.min(90, rounded));
      if (Number(posSlider.value) !== clampedSlider) posSlider.value = clampedSlider;
    }

    const bucket = Math.floor(pos / 10);
    if (playSfx && ctx.isActive()) {
      if (justSnapped) {
        ctx.sfx.clink();
        triggerSnapPulse();
      } else if (bucket !== lastBucket) {
        ctx.sfx.tick(0, 0.14, 2900, 0.012);
      }
    } else if (justSnapped) {
      triggerSnapPulse();
    }
    lastBucket = bucket;
  }

  function applyScene() {
    const sc = SCENES[scene];
    chassis.dataset.scene = scene;
    beforeEl.className = `cmp-layer cmp-layer-before ${sc.beforeClass}`;
    afterEl.className = `cmp-layer cmp-layer-after ${sc.afterClass}`;
    beforeEl.innerHTML = sc.beforeHtml;
    afterEl.innerHTML = sc.afterHtml;
    tagBefore.textContent = sc.beforeTag;
    tagAfter.textContent = sc.afterTag;
  }

  function percentFromPointer(ev) {
    const rect = viewport.getBoundingClientRect();
    if (orient === 'vertical') {
      return ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    }
    return ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100;
  }

  function buildSnippet() {
    const sc = SCENES[scene];
    const startPos = Math.round(pos);
    return `<div class="cmp-chassis" id="cmp-chassis" data-scene="${scene}" data-orient="${orient}" data-labels="${showLabels}" style="--cmp-pos:${startPos}%">
  <div class="cmp-viewport" id="cmp-viewport">
    <div class="cmp-layer cmp-layer-after ${sc.afterClass}">${sc.afterHtml}</div>
    <div class="cmp-layer cmp-layer-before ${sc.beforeClass}">${sc.beforeHtml}</div>
    <span class="cmp-tag cmp-tag-before"><i aria-hidden="true"></i><span>${sc.beforeTag}</span></span>
    <span class="cmp-tag cmp-tag-after"><i aria-hidden="true"></i><span>${sc.afterTag}</span></span>
    <div class="cmp-divider">
      <div class="cmp-beam" aria-hidden="true"></div>
      <button type="button" class="cmp-handle" id="cmp-handle" role="slider" aria-label="Comparison split position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${startPos}" aria-orientation="${orient}">
        <span class="cmp-arrow cmp-arrow-a" aria-hidden="true"></span>
        <span class="cmp-grip-bars" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="cmp-arrow cmp-arrow-b" aria-hidden="true"></span>
      </button>
    </div>
  </div>
</div>

<style>
${standaloneCss.trim()}
</style>

<script>
(() => {
  const chassis = document.getElementById('cmp-chassis');
  const viewport = document.getElementById('cmp-viewport');
  const handle = document.getElementById('cmp-handle');
  const orient = '${orient}';
  const centerSnap = ${centerSnap};
  let pos = ${startPos};
  let dragging = false;
  let wasSnapped = pos === 50;

  function setPos(raw, jump = false) {
    let pct = Math.max(0, Math.min(100, raw));
    let justSnapped = false;
    if (centerSnap && Math.abs(pct - 50) <= 2.5) {
      pct = 50;
      if (!wasSnapped) justSnapped = true;
      wasSnapped = true;
    } else {
      wasSnapped = false;
    }
    pos = pct;
    viewport.classList.toggle('is-jumping', jump);
    chassis.style.setProperty('--cmp-pos', pos.toFixed(2) + '%');
    handle.setAttribute('aria-valuenow', String(Math.round(pos)));
    if (justSnapped) {
      handle.classList.remove('snap-pulse');
      handle.getBoundingClientRect();
      handle.classList.add('snap-pulse');
    }
  }

  function pctFrom(e) {
    const r = viewport.getBoundingClientRect();
    return orient === 'vertical'
      ? ((e.clientY - r.top) / Math.max(1, r.height)) * 100
      : ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
  }

  viewport.addEventListener('pointerdown', (e) => {
    dragging = true;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(e.pointerId);
    setPos(pctFrom(e), !e.target.closest('#cmp-handle'));
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    setPos(pctFrom(e), false);
  });
  const endDrag = () => {
    dragging = false;
    viewport.classList.remove('is-dragging');
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setPos(pos - step); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setPos(pos + step); }
    else if (e.key === 'Home') { e.preventDefault(); setPos(0); }
    else if (e.key === 'End') { e.preventDefault(); setPos(100); }
  });
})();
<\/script>`;
  }

  function syncUi() {
    chassis.dataset.orient = orient;
    chassis.dataset.labels = String(showLabels);
    handle.setAttribute('aria-orientation', orient);
    sceneBtns.forEach((b) => b.classList.toggle('active', b.dataset.scene === scene));
    orientBtns.forEach((b) => b.classList.toggle('active', b.dataset.orient === orient));
    const dirty =
      scene !== 'ui' ||
      orient !== 'horizontal' ||
      Math.round(pos) !== 50 ||
      !centerSnap ||
      !showLabels;
    ctx.setReset(dirty);
    ctx.setCode(codeEl, buildSnippet());
  }

  viewport.addEventListener('pointerdown', (e) => {
    dragging = true;
    viewport.classList.add('is-dragging');
    try {
      viewport.setPointerCapture(e.pointerId);
    } catch {}
    const clickedHandle = Boolean(e.target.closest('#cmp-handle'));
    applyPosition(percentFromPointer(e), { playSfx: true, jump: !clickedHandle });
    syncUi();
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    applyPosition(percentFromPointer(e), { playSfx: true, jump: false });
  });

  function stopDragging() {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove('is-dragging');
    syncUi();
  }

  viewport.addEventListener('pointerup', stopDragging);
  viewport.addEventListener('pointercancel', stopDragging);

  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      applyPosition(pos - step, { playSfx: true });
      syncUi();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      applyPosition(pos + step, { playSfx: true });
      syncUi();
    } else if (e.key === 'Home') {
      e.preventDefault();
      applyPosition(0, { playSfx: true, jump: true });
      syncUi();
    } else if (e.key === 'End') {
      e.preventDefault();
      applyPosition(100, { playSfx: true, jump: true });
      syncUi();
    }
  });

  sceneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      scene = btn.dataset.scene;
      applyScene();
      syncUi();
    });
  });

  orientBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      orient = btn.dataset.orient;
      syncUi();
    });
  });

  posSlider.addEventListener('input', () => {
    applyPosition(Number(posSlider.value) || 50, { playSfx: false, syncSlider: false });
    syncUi();
  });

  snapChk.addEventListener('change', () => {
    centerSnap = snapChk.checked;
    ctx.sfx.clink();
    syncUi();
  });

  labelsChk.addEventListener('change', () => {
    showLabels = labelsChk.checked;
    ctx.sfx.clink();
    syncUi();
  });

  resetBtn.addEventListener('click', () => {
    scene = 'ui';
    orient = 'horizontal';
    centerSnap = true;
    showLabels = true;
    posSlider.value = 50;
    snapChk.checked = true;
    labelsChk.checked = true;
    applyScene();
    applyPosition(50, { playSfx: false, jump: true });
    syncUi();
  });

  applyScene();
  applyPosition(50, { playSfx: false });
  syncUi();

  return {
    onActivate() {},
    onDeactivate() {
      dragging = false;
      viewport.classList.remove('is-dragging', 'is-jumping');
      handle.classList.remove('snap-pulse');
      clearTimeout(jumpTimer);
      jumpTimer = 0;
      clearTimeout(snapTimer);
      snapTimer = 0;
    },
  };
}
