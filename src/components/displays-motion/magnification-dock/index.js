export const meta = {
  id: 'magnification-dock',
  label: 'Magnification Dock',
  category: 'displays-motion',
  keywords: 'dock macos magnification spring physics icons',
  filename: 'magnification-dock.html',
};

const DOCK_ITEMS = [
  ['Finder', true, '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 9v2M15 9v2M9 15c1.5 1 4.5 1 6 0"/>'],
  ['Terminal', true, '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>'],
  ['Search', false, '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'],
  ['Layers', false, '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>'],
  ['Mail', false, '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'],
  ['Settings', false, '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'],
];

export const template = `
<div class="doc-header">
  <h1>Magnification Dock</h1>
  <p>Pointer-proximity icon dock driven by a damped harmonic spring (mass 0.1, stiffness 150, damping 12) with floating tooltips and click-hop feedback.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>
<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage">
      <div class="vb-dock-wrap">
        <div class="vb-dock" id="demo-dock" role="toolbar" aria-label="Application dock"></div>
      </div>
      <div class="stage-foot">
        <span>Move cursor across icons to magnify. Click any tile to hop.</span>
        <span class="stage-badge">Active: <strong id="dock-out">None</strong></span>
      </div>
    </div>
  </div>
  <div class="section-block" style="margin-top:22px">
    <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="magnification-dock" disabled>Reset</button></div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="dock-size" label="Base Size" min="36" max="56" step="2" value="50" unit="px"></elastic-slider>
        <elastic-slider id="dock-mag" label="Magnification" min="52" max="88" step="2" value="74" unit="px"></elastic-slider>
        <elastic-slider id="dock-dist" label="Influence Distance" min="80" max="240" step="10" value="160" unit="px"></elastic-slider>
      </div>
    </div>
  </div>
  <div class="section-block" style="margin-top:22px">
    <div class="section-head"><h2>Props</h2></div>
    <div class="props-wrap">
      <table class="props-table">
        <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td class="prop-name">size</td><td class="prop-type">number</td><td class="prop-def">50</td><td>Resting square tile size in px.</td></tr>
          <tr><td class="prop-name">magnification</td><td class="prop-type">number</td><td class="prop-def">74</td><td>Peak expanded tile size directly under the pointer.</td></tr>
          <tr><td class="prop-name">distance</td><td class="prop-type">number</td><td class="prop-def">160</td><td>Horizontal falloff radius in px for neighboring icon scaling.</td></tr>
          <tr><td class="prop-name">spring</td><td class="prop-type">object</td><td class="prop-def">m:0.1 k:150 d:12</td><td>Damped harmonic spring constants driving smooth tile expansion.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-dock">Copy code</button></div>
    <pre><code id="code-dock"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const dockEl = root.querySelector('#demo-dock');
  const dockOut = root.querySelector('#dock-out');
  const dockCode = root.querySelector('#code-dock');
  const dockSize = root.querySelector('#dock-size');
  const dockMag = root.querySelector('#dock-mag');
  const dockDist = root.querySelector('#dock-dist');
  const resetBtn = root.querySelector('[data-reset="magnification-dock"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const dockTiles = [];
  DOCK_ITEMS.forEach(([name, isActive, svg], idx) => {
    if (idx === DOCK_ITEMS.length - 1) {
      const sep = document.createElement('span');
      sep.className = 'vb-dock-sep';
      sep.setAttribute('aria-hidden', 'true');
      dockEl.append(sep);
    }
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vb-dock-item';
    b.setAttribute('aria-label', name);
    if (isActive) b.dataset.active = 'true';
    b.innerHTML = `<span class="vb-dock-tip">${name}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>`;
    b.addEventListener('click', () => {
      dockOut.textContent = name;
      b.dataset.active = 'true';
      b.classList.remove('hop');
      void b.offsetWidth;
      b.classList.add('hop');
    });
    dockEl.append(b);
    dockTiles.push({ el: b, size: 50, vel: 0, target: 50 });
  });

  let dockMouseX = Infinity;
  let dockRaf = 0;
  let dockLast = 0;

  function tickDock(now) {
    if (!ctx.isActive()) {
      dockRaf = 0;
      return;
    }
    const dt = Math.min(0.032, Math.max(0.004, (now - dockLast) / 1000));
    dockLast = now;
    const room = dockEl.parentElement.clientWidth - 24;
    const gap = room < 360 ? 5 : 10;
    dockEl.style.gap = `${gap}px`;
    const sizeVal = Number(dockSize.value) || 50;
    const magVal = Number(dockMag.value) || 74;
    const dist = Number(dockDist.value) || 160;
    const want = 6 * sizeVal + 1.6 * Math.max(0, magVal - sizeVal);
    const fit = room > 0 ? Math.min(1, (room - 7 * gap - 30) / want) : 1;
    const base = sizeVal * fit;
    const mag = Math.max(base, magVal * fit);
    dockEl.style.height = `${base + 20}px`;
    const reduced = ctx.reducedMotion();
    let moving = false;

    dockTiles.forEach((t) => {
      if (Number.isFinite(dockMouseX) && !reduced) {
        const r = t.el.getBoundingClientRect();
        const d = Math.abs(dockMouseX - (r.left + r.width / 2));
        t.target = d < dist
          ? base + (mag - base) * Math.pow(Math.cos((d / dist) * (Math.PI / 2)), 1.6)
          : base;
      } else {
        t.target = base;
      }
      if (reduced) {
        t.size = t.target;
        t.vel = 0;
      } else {
        for (let left = dt; left > 0; left -= 0.008) {
          const h = Math.min(left, 0.008);
          t.vel += (((t.target - t.size) * 150 - t.vel * 12) / 0.1) * h;
          t.size += t.vel * h;
        }
        if (Math.abs(t.target - t.size) > 0.12 || Math.abs(t.vel) > 0.4) moving = true;
        else {
          t.size = t.target;
          t.vel = 0;
        }
      }
      const px = `${Math.max(24, t.size).toFixed(1)}px`;
      t.el.style.width = px;
      t.el.style.height = px;
    });

    dockRaf = ctx.isActive() && (moving || Number.isFinite(dockMouseX))
      ? requestAnimationFrame(tickDock)
      : 0;
  }

  function wakeDock() {
    if (!dockRaf && ctx.isActive()) {
      dockLast = performance.now();
      dockRaf = requestAnimationFrame(tickDock);
    }
  }

  dockEl.addEventListener('pointermove', (e) => {
    dockMouseX = e.clientX;
    wakeDock();
  });
  dockEl.addEventListener('pointerleave', () => {
    dockMouseX = Infinity;
    wakeDock();
  });
  dockEl.addEventListener('pointerup', () => {
    dockMouseX = Infinity;
    wakeDock();
  });
  dockEl.addEventListener('pointercancel', () => {
    dockMouseX = Infinity;
    wakeDock();
  });

  const ro = new ResizeObserver(() => {
    if (ctx.isActive()) wakeDock();
  });
  ro.observe(dockEl.parentElement);

  function buildSnippet(sizeVal, magVal, distVal) {
    const itemsHtml = DOCK_ITEMS.map(([name, isActive, svg], idx) => {
      const sep = idx === DOCK_ITEMS.length - 1 ? '  <span class="vb-dock-sep" aria-hidden="true"></span>\n' : '';
      const activeAttr = isActive ? ' data-active="true"' : '';
      return `${sep}  <button type="button" class="vb-dock-item"${activeAttr} aria-label="${name}"><span class="vb-dock-tip">${name}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${svg}</svg></button>`;
    }).join('\n');

    return `<div class="vb-dock-wrap">
  <div class="vb-dock" id="demo-dock" role="toolbar" aria-label="Application dock" data-size="${sizeVal}" data-mag="${magVal}" data-distance="${distVal}">
${itemsHtml}
  </div>
</div>

<style>
:root { --bg:#09090b; --ink:#f4f4f5; --border-hi:rgba(255,255,255,.28); --font-mono:"IBM Plex Mono",ui-monospace,monospace; }
${standaloneCss.trim()}
</style>

<script>
(() => {
  const dockEl = document.getElementById('demo-dock');
  const sizeVal = ${sizeVal}, magVal = ${magVal}, dist = ${distVal};
  const tiles = Array.from(dockEl.querySelectorAll('.vb-dock-item')).map((el) => {
    el.addEventListener('click', () => {
      el.dataset.active = 'true';
      el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
    });
    return { el, size: sizeVal, vel: 0, target: sizeVal };
  });
  let mouseX = Infinity, raf = 0, last = 0;

  function tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - last) / 1000));
    last = now;
    const room = dockEl.parentElement.clientWidth - 24, gap = room < 360 ? 5 : 10;
    dockEl.style.gap = gap + 'px';
    const want = tiles.length * sizeVal + 1.6 * Math.max(0, magVal - sizeVal);
    const fit = room > 0 ? Math.min(1, (room - (tiles.length + 1) * gap - 30) / want) : 1;
    const base = sizeVal * fit, mag = Math.max(base, magVal * fit);
    dockEl.style.height = (base + 20) + 'px';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let moving = false;

    tiles.forEach((t) => {
      if (Number.isFinite(mouseX) && !reduced) {
        const r = t.el.getBoundingClientRect();
        const d = Math.abs(mouseX - (r.left + r.width / 2));
        t.target = d < dist ? base + (mag - base) * Math.pow(Math.cos((d / dist) * (Math.PI / 2)), 1.6) : base;
      } else t.target = base;
      if (reduced) { t.size = t.target; t.vel = 0; }
      else {
        for (let left = dt; left > 0; left -= 0.008) {
          const h = Math.min(left, 0.008);
          t.vel += (((t.target - t.size) * 150 - t.vel * 12) / 0.1) * h;
          t.size += t.vel * h;
        }
        if (Math.abs(t.target - t.size) > 0.12 || Math.abs(t.vel) > 0.4) moving = true;
        else { t.size = t.target; t.vel = 0; }
      }
      const px = Math.max(24, t.size).toFixed(1) + 'px';
      t.el.style.width = px; t.el.style.height = px;
    });
    raf = (moving || Number.isFinite(mouseX)) ? requestAnimationFrame(tick) : 0;
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  dockEl.addEventListener('pointermove', (e) => { mouseX = e.clientX; wake(); });
  dockEl.addEventListener('pointerleave', () => { mouseX = Infinity; wake(); });
  dockEl.addEventListener('pointerup', () => { mouseX = Infinity; wake(); });
  dockEl.addEventListener('pointercancel', () => { mouseX = Infinity; wake(); });
  new ResizeObserver(wake).observe(dockEl.parentElement);
  wake();
})();
<\/script>`;
  }

  function updateDock() {
    const sizeVal = Number(dockSize.value) || 50;
    const magVal = Number(dockMag.value) || 74;
    const distVal = Number(dockDist.value) || 160;
    wakeDock();
    ctx.setReset(sizeVal !== 50 || magVal !== 74 || distVal !== 160);
    ctx.setCode(dockCode, buildSnippet(sizeVal, magVal, distVal));
  }

  [dockSize, dockMag, dockDist].forEach((el) => el.addEventListener('input', updateDock));
  resetBtn.addEventListener('click', () => {
    dockSize.value = 50;
    dockMag.value = 74;
    dockDist.value = 160;
    updateDock();
  });

  updateDock();

  return {
    onActivate() {
      wakeDock();
    },
    onDeactivate() {
      dockMouseX = Infinity;
      if (dockRaf) {
        cancelAnimationFrame(dockRaf);
        dockRaf = 0;
      }
    },
  };
}
