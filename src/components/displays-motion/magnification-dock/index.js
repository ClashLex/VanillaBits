export const meta = {
  id: 'magnification-dock',
  label: 'Magnification Dock',
  category: 'displays-motion',
  keywords: 'dock macos magnification spring physics icons hardware glass touch keyboard',
  filename: 'magnification-dock.html',
};

const DOCK_ITEMS = [
  ['Finder', true, 'cobalt', '<rect x="3" y="4" width="18" height="16" rx="3.5"/><path d="M9 9.5v1.5M15 9.5v1.5M8.5 14.5c1.8 1.3 5.2 1.3 7 0"/>'],
  ['Terminal', true, 'emerald', '<rect x="3" y="4" width="18" height="16" rx="3"/><polyline points="7.5 15 11 11.5 7.5 8"/><line x1="12.5" y1="15" x2="16.5" y2="15"/>'],
  ['Components', false, 'vermilion', '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><circle cx="17" cy="17" r="3.5"/>'],
  ['Mail', false, 'indigo', '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 7.6 5.2a1.6 1.6 0 0 0 1.8 0L20.5 7"/>'],
  ['Music', false, 'rose', '<path d="M9 17.5V6.8l10-2.3v10.7"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.2" r="2.5"/>'],
  ['Settings', false, 'slate', '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'],
];

const SEP_BEFORE_IDX = DOCK_ITEMS.length - 1;

const DEFAULTS = {
  size: 48,
  mag: 76,
  dist: 160,
  bounce: 0.35,
  surface: 'hardware',
  tooltips: true,
  dots: true,
};

export const template = `
<div class="doc-header">
  <h1>Magnification Dock</h1>
  <p>Zero-thrash pointer-proximity dock powered by sub-stepped damped harmonic springs with deterministic rest-slot geometry, touch scrubbing, full keyboard roving navigation, and multi-bounce launch feedback.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>
<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage">
      <div class="vb-dock-wrap" id="demo-dock-wrap">
        <div class="vb-dock" id="demo-dock" role="toolbar" aria-label="Application dock" data-surface="hardware" data-tooltips="true" data-dots="true"></div>
      </div>
      <div class="stage-foot">
        <span>Glide, touch-scrub, or use arrow keys. Click or press Enter to launch.</span>
        <span class="stage-badge">Launched: <strong id="dock-out">None</strong></span>
      </div>
    </div>
  </div>
  <div class="section-block" style="margin-top:22px">
    <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="magnification-dock" disabled>Reset</button></div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="dock-size" label="Base Size" min="36" max="56" step="2" value="48" unit="px"></elastic-slider>
        <elastic-slider id="dock-mag" label="Peak Scale" min="56" max="92" step="2" value="76" unit="px"></elastic-slider>
        <elastic-slider id="dock-dist" label="Influence Radius" min="90" max="240" step="10" value="160" unit="px"></elastic-slider>
        <elastic-slider id="dock-bounce" label="Spring Bounce" min="0.1" max="0.8" step="0.05" value="0.35"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Surface</span>
          <div class="pill-set" id="dock-surface">
            <button type="button" class="pill-opt active" data-surface="hardware">Hardware</button>
            <button type="button" class="pill-opt" data-surface="glass">Glass</button>
            <button type="button" class="pill-opt" data-surface="obsidian">Obsidian</button>
          </div>
        </div>
        <label class="switch-ctrl">
          <input type="checkbox" id="dock-tips" checked>
          <span class="switch-track"></span>
          <span>Tooltips</span>
        </label>
        <label class="switch-ctrl">
          <input type="checkbox" id="dock-dots" checked>
          <span class="switch-track"></span>
          <span>Running Dots</span>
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
          <tr><td class="prop-name">baseSize</td><td class="prop-type">number</td><td class="prop-def">48</td><td>Resting square tile size in px (auto-clamps inside narrow viewports).</td></tr>
          <tr><td class="prop-name">peakScale</td><td class="prop-type">number</td><td class="prop-def">76</td><td>Peak magnified tile dimension in px directly beneath the pointer or focus.</td></tr>
          <tr><td class="prop-name">influenceRadius</td><td class="prop-type">number</td><td class="prop-def">160</td><td>Horizontal cosine falloff radius in px for neighboring tile magnification.</td></tr>
          <tr><td class="prop-name">springBounce</td><td class="prop-type">number</td><td class="prop-def">0.35</td><td>Normalized bounciness (0.1–0.8) tuning the harmonic spring damping ratio.</td></tr>
          <tr><td class="prop-name">surface</td><td class="prop-type">'hardware' | 'glass' | 'obsidian'</td><td class="prop-def">'hardware'</td><td>Visual material theme for the dock tray, tiles, tooltips, and LEDs.</td></tr>
          <tr><td class="prop-name">tooltips</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Shows floating label pills above hovered, scrubbed, or focused tiles.</td></tr>
          <tr><td class="prop-name">runningDots</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Displays active application indicator LEDs beneath launched tiles.</td></tr>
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

function falloff(distPx, radius) {
  if (distPx >= radius) return 0;
  return Math.pow(Math.cos((distPx / radius) * (Math.PI / 2)), 1.6);
}

export async function init(root, ctx) {
  const wrapEl = root.querySelector('#demo-dock-wrap');
  const dockEl = root.querySelector('#demo-dock');
  const dockOut = root.querySelector('#dock-out');
  const dockCode = root.querySelector('#code-dock');
  const dockSize = root.querySelector('#dock-size');
  const dockMag = root.querySelector('#dock-mag');
  const dockDist = root.querySelector('#dock-dist');
  const dockBounce = root.querySelector('#dock-bounce');
  const surfaceBtns = Array.from(root.querySelectorAll('#dock-surface .pill-opt'));
  const tipsChk = root.querySelector('#dock-tips');
  const dotsChk = root.querySelector('#dock-dots');
  const resetBtn = root.querySelector('[data-reset="magnification-dock"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let surface = DEFAULTS.surface;
  let pointerX = Infinity;
  let focusedIdx = -1;
  let rovingIdx = 0;
  let isScrubbing = false;
  let activePointerId = null;
  let scrubTile = null;
  let suppressClickUntil = 0;
  let dockRaf = 0;
  let dockLast = 0;
  let lastWrapCenterX = 0;
  let lastLayout = null;
  let lastDockStyleKey = '';
  let hasInitialized = false;

  const dockTiles = [];
  DOCK_ITEMS.forEach(([name, isActive, accent, svg], idx) => {
    if (idx === SEP_BEFORE_IDX) {
      const sep = document.createElement('span');
      sep.className = 'vb-dock-sep';
      sep.setAttribute('aria-hidden', 'true');
      dockEl.append(sep);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vb-dock-item';
    btn.setAttribute('aria-label', name);
    btn.tabIndex = idx === 0 ? 0 : -1;
    btn.dataset.accent = accent;
    if (isActive) btn.dataset.active = 'true';
    btn.innerHTML =
      `<span class="vb-dock-tip" aria-hidden="true">${name}</span>` +
      `<span class="vb-dock-tile-inner"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${svg}</svg></span>` +
      `<span class="vb-dock-dot" aria-hidden="true"></span>`;

    const inner = btn.querySelector('.vb-dock-tile-inner');
    inner.addEventListener('animationend', () => {
      btn.classList.remove('is-hopping');
    });

    const tile = {
      idx,
      name,
      el: btn,
      inner,
      size: DEFAULTS.size,
      vel: 0,
      target: DEFAULTS.size,
      lastPx: '',
      lastLift: '',
      lastRatio: '',
    };

    btn.addEventListener('click', () => {
      if (performance.now() < suppressClickUntil) return;
      launchTile(tile);
    });

    btn.addEventListener('focus', () => {
      setRovingIndex(idx);
      if (btn.matches(':focus-visible')) {
        focusedIdx = idx;
        btn.dataset.kbdFocus = 'true';
        wakeDock();
      }
    });

    btn.addEventListener('blur', () => {
      delete btn.dataset.kbdFocus;
    });

    dockEl.append(btn);
    dockTiles.push(tile);
  });

  function setRovingIndex(idx) {
    rovingIdx = idx;
    for (let i = 0; i < dockTiles.length; i++) {
      dockTiles[i].el.tabIndex = i === idx ? 0 : -1;
    }
  }

  function launchTile(tile) {
    dockOut.textContent = tile.name;
    tile.el.dataset.active = 'true';
    tile.el.classList.remove('is-hopping');
    void tile.inner.offsetWidth;
    tile.el.classList.add('is-hopping');
    if (ctx.isActive()) ctx.sfx.key();
  }

  function clearScrubState() {
    if (scrubTile) {
      delete scrubTile.el.dataset.scrub;
      scrubTile = null;
    }
  }

  function readConfig() {
    const size = Number(dockSize.value) || DEFAULTS.size;
    const mag = Math.max(size, Number(dockMag.value) || DEFAULTS.mag);
    const dist = Number(dockDist.value) || DEFAULTS.dist;
    const bounce = Math.min(0.8, Math.max(0.1, Number(dockBounce.value) || DEFAULTS.bounce));
    return {
      size,
      mag,
      dist,
      bounce,
      surface,
      tooltips: Boolean(tipsChk.checked),
      dots: Boolean(dotsChk.checked),
    };
  }

  function computeLayout(room, cfg) {
    const count = dockTiles.length;
    const padX = room < 340 ? 16 : room < 440 ? 20 : 28;
    const padB = room < 340 ? 9 : room < 440 ? 10 : 12;
    const gap = room < 340 ? 5 : room < 440 ? 6 : 10;
    const sepOuterW = room < 440 ? 3 : 5;
    const approxStep = cfg.size + gap;
    const peakWeight =
      1 +
      2 * falloff(approxStep, cfg.dist) +
      2 * falloff(approxStep * 2, cfg.dist);
    const fixedW = padX + count * gap + sepOuterW;
    const avail = Math.max(148, room - fixedW);
    const want = count * cfg.size + peakWeight * Math.max(0, cfg.mag - cfg.size);
    const fit = Math.min(1, avail / Math.max(1, want));
    const base = Math.max(24, cfg.size * fit);
    const mag = Math.max(base, cfg.mag * fit);
    const dist = Math.max(60, cfg.dist * Math.max(0.65, fit));

    const restContentW = count * base + count * gap + sepOuterW;
    const restOffsets = new Array(count);
    let x = -restContentW / 2;
    for (let i = 0; i < count; i++) {
      if (i === SEP_BEFORE_IDX) x += sepOuterW + gap;
      restOffsets[i] = x + base / 2;
      x += base + gap;
    }

    return { base, mag, dist, gap, padX, padB, sepOuterW, restOffsets };
  }

  function findTileAtX(clientX) {
    if (!lastLayout) {
      const rect = wrapEl.getBoundingClientRect();
      const room = Math.max(180, rect.width - (rect.width < 440 ? 8 : 24));
      lastWrapCenterX = rect.left + rect.width / 2;
      lastLayout = computeLayout(room, readConfig());
    }
    const lay = lastLayout;
    let totalW = lay.sepOuterW + dockTiles.length * lay.gap;
    for (let i = 0; i < dockTiles.length; i++) totalW += dockTiles[i].size;
    let x = lastWrapCenterX - totalW / 2;
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < dockTiles.length; i++) {
      if (i === SEP_BEFORE_IDX) x += lay.sepOuterW + lay.gap;
      const w = dockTiles[i].size;
      const cx = x + w / 2;
      const d = Math.abs(clientX - cx);
      if (clientX >= x - lay.gap * 0.65 && clientX <= x + w + lay.gap * 0.65) {
        return dockTiles[i];
      }
      if (d < bestDist) {
        bestDist = d;
        best = dockTiles[i];
      }
      x += w + lay.gap;
    }
    return bestDist <= lay.base * 1.15 ? best : null;
  }

  function tickDock(now) {
    if (!ctx.isActive()) {
      dockRaf = 0;
      return;
    }

    const dt = Math.min(0.032, Math.max(0.004, (now - dockLast) / 1000));
    dockLast = now;

    // Phase 1: Single DOM geometry read (zero per-tile getBoundingClientRect calls)
    const wrapRect = wrapEl.getBoundingClientRect();
    const room = Math.max(180, wrapRect.width - (wrapRect.width < 440 ? 8 : 24));
    const wrapCenterX = wrapRect.left + wrapRect.width / 2;
    const cfg = readConfig();
    const layout = computeLayout(room, cfg);
    lastWrapCenterX = wrapCenterX;
    lastLayout = layout;

    // Phase 2: Pure spring & proximity physics math
    const reduced = ctx.reducedMotion();
    const mass = 0.1;
    const stiffness = 195;
    const zeta = Math.max(0.28, 1.0 - cfg.bounce * 0.82);
    const damping = zeta * 2 * Math.sqrt(stiffness * mass);

    const virtualX = Number.isFinite(pointerX)
      ? pointerX
      : focusedIdx >= 0
        ? wrapCenterX + layout.restOffsets[focusedIdx]
        : Infinity;

    const span = Math.max(0.5, layout.mag - layout.base);
    const maxLift = Math.min(9, span * 0.3);
    let moving = false;

    for (let i = 0; i < dockTiles.length; i++) {
      const t = dockTiles[i];
      if (Number.isFinite(virtualX) && !reduced) {
        const restCenterX = wrapCenterX + layout.restOffsets[i];
        const d = Math.abs(virtualX - restCenterX);
        t.target = layout.base + (layout.mag - layout.base) * falloff(d, layout.dist);
      } else {
        t.target = layout.base;
      }

      if (reduced || !hasInitialized) {
        t.size = t.target;
        t.vel = 0;
      } else {
        let left = dt;
        while (left > 1e-6) {
          const h = left > 0.005 ? 0.005 : left;
          const acc = ((t.target - t.size) * stiffness - t.vel * damping) / mass;
          t.vel += acc * h;
          t.size += t.vel * h;
          left -= h;
        }
        if (Math.abs(t.target - t.size) >= 0.08 || Math.abs(t.vel) >= 0.35) {
          moving = true;
        } else {
          t.size = t.target;
          t.vel = 0;
        }
      }
    }
    hasInitialized = true;

    // Phase 3: Batched DOM writes (no interleaved reads)
    const dockH = (layout.base + layout.padB + 11).toFixed(1);
    const styleKey = `${dockH}|${layout.gap}|${layout.padX}|${layout.padB}`;
    if (styleKey !== lastDockStyleKey) {
      lastDockStyleKey = styleKey;
      dockEl.style.height = `${dockH}px`;
      dockEl.style.setProperty('--dock-gap', `${layout.gap}px`);
      dockEl.style.setProperty('--dock-pad-x', `${layout.padX / 2}px`);
      dockEl.style.setProperty('--dock-pad-b', `${layout.padB}px`);
    }

    for (let i = 0; i < dockTiles.length; i++) {
      const t = dockTiles[i];
      const clamped = Math.max(22, t.size);
      const px = `${clamped.toFixed(1)}px`;
      const ratioNum = layout.mag > layout.base + 0.5
        ? Math.max(0, Math.min(1.25, (clamped - layout.base) / span))
        : 0;
      const liftStr = reduced ? '0px' : `${(ratioNum * maxLift).toFixed(2)}px`;
      const ratioStr = ratioNum.toFixed(3);

      if (px !== t.lastPx) {
        t.lastPx = px;
        t.el.style.width = px;
        t.el.style.height = px;
      }
      if (liftStr !== t.lastLift) {
        t.lastLift = liftStr;
        t.el.style.setProperty('--dock-lift', liftStr);
      }
      if (ratioStr !== t.lastRatio) {
        t.lastRatio = ratioStr;
        t.el.style.setProperty('--mag-ratio', ratioStr);
      }
    }

    // Phase 4: Idle shutdown (0 CPU when settled)
    if (ctx.isActive() && moving) {
      dockRaf = requestAnimationFrame(tickDock);
    } else {
      dockRaf = 0;
    }
  }

  function wakeDock() {
    if (!dockRaf && ctx.isActive()) {
      dockLast = performance.now();
      dockRaf = requestAnimationFrame(tickDock);
    }
  }

  dockEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    isScrubbing = true;
    activePointerId = e.pointerId;
    focusedIdx = -1;
    pointerX = e.clientX;
    try {
      dockEl.setPointerCapture(e.pointerId);
    } catch {}
    const hit = findTileAtX(e.clientX);
    if (hit !== scrubTile) {
      clearScrubState();
      if (hit) {
        scrubTile = hit;
        scrubTile.el.dataset.scrub = 'true';
        if (ctx.isActive()) ctx.sfx.clink();
      }
    }
    wakeDock();
  });

  dockEl.addEventListener('pointermove', (e) => {
    if (isScrubbing) {
      if (e.pointerId !== activePointerId) return;
      pointerX = e.clientX;
      const hit = findTileAtX(e.clientX);
      if (hit !== scrubTile) {
        clearScrubState();
        if (hit) {
          scrubTile = hit;
          scrubTile.el.dataset.scrub = 'true';
          if (ctx.isActive()) ctx.sfx.clink();
        }
      }
      wakeDock();
      return;
    }
    if (e.pointerType === 'mouse') {
      focusedIdx = -1;
      pointerX = e.clientX;
      wakeDock();
    }
  });

  dockEl.addEventListener('pointerup', (e) => {
    if (!isScrubbing || e.pointerId !== activePointerId) return;
    const dockRect = dockEl.getBoundingClientRect();
    const inBand = e.clientY >= dockRect.top - 72 && e.clientY <= dockRect.bottom + 72;
    const target = inBand ? (scrubTile || findTileAtX(e.clientX)) : null;
    isScrubbing = false;
    activePointerId = null;
    clearScrubState();
    pointerX = Infinity;
    try {
      dockEl.releasePointerCapture(e.pointerId);
    } catch {}
    if (target) {
      suppressClickUntil = performance.now() + 400;
      launchTile(target);
    }
    wakeDock();
  });

  dockEl.addEventListener('pointercancel', (e) => {
    if (isScrubbing && e.pointerId === activePointerId) {
      isScrubbing = false;
      activePointerId = null;
      clearScrubState();
      try {
        dockEl.releasePointerCapture(e.pointerId);
      } catch {}
    }
    pointerX = Infinity;
    wakeDock();
  });

  dockEl.addEventListener('pointerleave', (e) => {
    if (isScrubbing || e.pointerType !== 'mouse') return;
    pointerX = Infinity;
    wakeDock();
  });

  dockEl.addEventListener('keydown', (e) => {
    const count = dockTiles.length;
    let next = -1;
    if (e.key === 'ArrowRight') next = (rovingIdx + 1) % count;
    else if (e.key === 'ArrowLeft') next = (rovingIdx - 1 + count) % count;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = count - 1;
    else if (e.key === 'Escape') {
      focusedIdx = -1;
      if (document.activeElement instanceof HTMLElement && dockEl.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      wakeDock();
      return;
    } else {
      return;
    }

    e.preventDefault();
    pointerX = Infinity;
    setRovingIndex(next);
    focusedIdx = next;
    dockTiles[next].el.focus();
    dockTiles[next].el.dataset.kbdFocus = 'true';
    if (ctx.isActive()) ctx.sfx.clink();
    wakeDock();
  });

  dockEl.addEventListener('focusout', (e) => {
    if (!dockEl.contains(e.relatedTarget)) {
      focusedIdx = -1;
      for (let i = 0; i < dockTiles.length; i++) {
        delete dockTiles[i].el.dataset.kbdFocus;
      }
      wakeDock();
    }
  });

  const ro = new ResizeObserver(() => {
    if (ctx.isActive()) wakeDock();
  });

  function buildSnippet(cfg) {
    const itemsHtml = DOCK_ITEMS.map(([name, isActive, accent, svg], idx) => {
      const sep = idx === SEP_BEFORE_IDX ? '  <span class="vb-dock-sep" aria-hidden="true"></span>\n' : '';
      const activeAttr = isActive ? ' data-active="true"' : '';
      const tabAttr = idx === 0 ? ' tabindex="0"' : ' tabindex="-1"';
      return `${sep}  <button type="button" class="vb-dock-item"${activeAttr}${tabAttr} data-accent="${accent}" aria-label="${name}"><span class="vb-dock-tip" aria-hidden="true">${name}</span><span class="vb-dock-tile-inner"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${svg}</svg></span><span class="vb-dock-dot" aria-hidden="true"></span></button>`;
    }).join('\n');

    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Magnification Dock</title>
<style>
:root {
  color-scheme: dark;
  --font-sans: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: radial-gradient(ellipse 68% 58% at 50% 48%, rgba(255,255,255,.045), transparent 72%), #0b0c0f;
  color: #fafafa;
  font-family: var(--font-sans);
}
${standaloneCss.trim()}
</style>
</head>
<body>
<div class="vb-dock-wrap" id="demo-dock-wrap">
  <div class="vb-dock" id="demo-dock" role="toolbar" aria-label="Application dock" data-surface="${cfg.surface}" data-tooltips="${cfg.tooltips}" data-dots="${cfg.dots}">
${itemsHtml}
  </div>
</div>

<script>
(() => {
  const wrapEl = document.getElementById('demo-dock-wrap');
  const dockEl = document.getElementById('demo-dock');
  const cfg = {
    size: ${cfg.size},
    mag: ${cfg.mag},
    dist: ${cfg.dist},
    bounce: ${cfg.bounce},
  };
  const sepBeforeIdx = ${SEP_BEFORE_IDX};
  const reducedMql = matchMedia('(prefers-reduced-motion: reduce)');
  const tiles = Array.from(dockEl.querySelectorAll('.vb-dock-item')).map((el, idx) => {
    const inner = el.querySelector('.vb-dock-tile-inner');
    inner.addEventListener('animationend', () => el.classList.remove('is-hopping'));
    return {
      idx,
      el,
      inner,
      size: cfg.size,
      vel: 0,
      target: cfg.size,
      lastPx: '',
      lastLift: '',
      lastRatio: '',
    };
  });

  let pointerX = Infinity;
  let focusedIdx = -1;
  let rovingIdx = 0;
  let isScrubbing = false;
  let activePointerId = null;
  let scrubTile = null;
  let suppressClickUntil = 0;
  let raf = 0;
  let last = 0;
  let lastWrapCenterX = 0;
  let lastLayout = null;
  let lastDockStyleKey = '';
  let initialized = false;

  const falloff = (d, r) => (d >= r ? 0 : Math.pow(Math.cos((d / r) * (Math.PI / 2)), 1.6));

  function setRoving(idx) {
    rovingIdx = idx;
    tiles.forEach((t, i) => { t.el.tabIndex = i === idx ? 0 : -1; });
  }

  function launch(tile) {
    tile.el.dataset.active = 'true';
    tile.el.classList.remove('is-hopping');
    void tile.inner.offsetWidth;
    tile.el.classList.add('is-hopping');
  }

  function clearScrub() {
    if (scrubTile) {
      delete scrubTile.el.dataset.scrub;
      scrubTile = null;
    }
  }

  function computeLayout(room) {
    const count = tiles.length;
    const padX = room < 340 ? 16 : room < 440 ? 20 : 28;
    const padB = room < 340 ? 9 : room < 440 ? 10 : 12;
    const gap = room < 340 ? 5 : room < 440 ? 6 : 10;
    const sepOuterW = room < 440 ? 3 : 5;
    const approxStep = cfg.size + gap;
    const peakWeight = 1 + 2 * falloff(approxStep, cfg.dist) + 2 * falloff(approxStep * 2, cfg.dist);
    const avail = Math.max(148, room - (padX + count * gap + sepOuterW));
    const want = count * cfg.size + peakWeight * Math.max(0, cfg.mag - cfg.size);
    const fit = Math.min(1, avail / Math.max(1, want));
    const base = Math.max(24, cfg.size * fit);
    const mag = Math.max(base, cfg.mag * fit);
    const dist = Math.max(60, cfg.dist * Math.max(0.65, fit));
    const restContentW = count * base + count * gap + sepOuterW;
    const restOffsets = new Array(count);
    let x = -restContentW / 2;
    for (let i = 0; i < count; i++) {
      if (i === sepBeforeIdx) x += sepOuterW + gap;
      restOffsets[i] = x + base / 2;
      x += base + gap;
    }
    return { base, mag, dist, gap, padX, padB, sepOuterW, restOffsets };
  }

  function findTileAtX(clientX) {
    if (!lastLayout) {
      const rect = wrapEl.getBoundingClientRect();
      const room = Math.max(180, rect.width - (rect.width < 440 ? 8 : 24));
      lastWrapCenterX = rect.left + rect.width / 2;
      lastLayout = computeLayout(room);
    }
    const lay = lastLayout;
    let totalW = lay.sepOuterW + tiles.length * lay.gap;
    for (let i = 0; i < tiles.length; i++) totalW += tiles[i].size;
    let x = lastWrapCenterX - totalW / 2;
    let best = null, bestDist = Infinity;
    for (let i = 0; i < tiles.length; i++) {
      if (i === sepBeforeIdx) x += lay.sepOuterW + lay.gap;
      const w = tiles[i].size;
      const d = Math.abs(clientX - (x + w / 2));
      if (clientX >= x - lay.gap * 0.65 && clientX <= x + w + lay.gap * 0.65) return tiles[i];
      if (d < bestDist) { bestDist = d; best = tiles[i]; }
      x += w + lay.gap;
    }
    return bestDist <= lay.base * 1.15 ? best : null;
  }

  function tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - last) / 1000));
    last = now;

    // Single read phase
    const wrapRect = wrapEl.getBoundingClientRect();
    const room = Math.max(180, wrapRect.width - (wrapRect.width < 440 ? 8 : 24));
    const wrapCenterX = wrapRect.left + wrapRect.width / 2;
    const layout = computeLayout(room);
    lastWrapCenterX = wrapCenterX;
    lastLayout = layout;

    // Physics phase
    const reduced = reducedMql.matches;
    const mass = 0.1, stiffness = 195;
    const zeta = Math.max(0.28, 1.0 - cfg.bounce * 0.82);
    const damping = zeta * 2 * Math.sqrt(stiffness * mass);
    const virtualX = Number.isFinite(pointerX)
      ? pointerX
      : focusedIdx >= 0 ? wrapCenterX + layout.restOffsets[focusedIdx] : Infinity;
    const span = Math.max(0.5, layout.mag - layout.base);
    const maxLift = Math.min(9, span * 0.3);
    let moving = false;

    for (let i = 0; i < tiles.length; i++) {
      const t = tiles[i];
      if (Number.isFinite(virtualX) && !reduced) {
        const d = Math.abs(virtualX - (wrapCenterX + layout.restOffsets[i]));
        t.target = layout.base + (layout.mag - layout.base) * falloff(d, layout.dist);
      } else {
        t.target = layout.base;
      }
      if (reduced || !initialized) {
        t.size = t.target;
        t.vel = 0;
      } else {
        let left = dt;
        while (left > 1e-6) {
          const h = left > 0.005 ? 0.005 : left;
          t.vel += (((t.target - t.size) * stiffness - t.vel * damping) / mass) * h;
          t.size += t.vel * h;
          left -= h;
        }
        if (Math.abs(t.target - t.size) >= 0.08 || Math.abs(t.vel) >= 0.35) moving = true;
        else { t.size = t.target; t.vel = 0; }
      }
    }
    initialized = true;

    // Batched write phase
    const dockH = (layout.base + layout.padB + 11).toFixed(1);
    const styleKey = dockH + '|' + layout.gap + '|' + layout.padX + '|' + layout.padB;
    if (styleKey !== lastDockStyleKey) {
      lastDockStyleKey = styleKey;
      dockEl.style.height = dockH + 'px';
      dockEl.style.setProperty('--dock-gap', layout.gap + 'px');
      dockEl.style.setProperty('--dock-pad-x', (layout.padX / 2) + 'px');
      dockEl.style.setProperty('--dock-pad-b', layout.padB + 'px');
    }

    for (let i = 0; i < tiles.length; i++) {
      const t = tiles[i];
      const clamped = Math.max(22, t.size);
      const px = clamped.toFixed(1) + 'px';
      const ratioNum = layout.mag > layout.base + 0.5 ? Math.max(0, Math.min(1.25, (clamped - layout.base) / span)) : 0;
      const liftStr = reduced ? '0px' : (ratioNum * maxLift).toFixed(2) + 'px';
      const ratioStr = ratioNum.toFixed(3);
      if (px !== t.lastPx) { t.lastPx = px; t.el.style.width = px; t.el.style.height = px; }
      if (liftStr !== t.lastLift) { t.lastLift = liftStr; t.el.style.setProperty('--dock-lift', liftStr); }
      if (ratioStr !== t.lastRatio) { t.lastRatio = ratioStr; t.el.style.setProperty('--mag-ratio', ratioStr); }
    }

    raf = moving ? requestAnimationFrame(tick) : 0;
  }

  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  tiles.forEach((tile) => {
    tile.el.addEventListener('click', () => { if (performance.now() >= suppressClickUntil) launch(tile); });
    tile.el.addEventListener('focus', () => {
      setRoving(tile.idx);
      if (tile.el.matches(':focus-visible')) {
        focusedIdx = tile.idx;
        tile.el.dataset.kbdFocus = 'true';
        wake();
      }
    });
    tile.el.addEventListener('blur', () => { delete tile.el.dataset.kbdFocus; });
  });

  dockEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    isScrubbing = true;
    activePointerId = e.pointerId;
    focusedIdx = -1;
    pointerX = e.clientX;
    try { dockEl.setPointerCapture(e.pointerId); } catch {}
    const hit = findTileAtX(e.clientX);
    if (hit !== scrubTile) { clearScrub(); if (hit) { scrubTile = hit; scrubTile.el.dataset.scrub = 'true'; } }
    wake();
  });

  dockEl.addEventListener('pointermove', (e) => {
    if (isScrubbing) {
      if (e.pointerId !== activePointerId) return;
      pointerX = e.clientX;
      const hit = findTileAtX(e.clientX);
      if (hit !== scrubTile) { clearScrub(); if (hit) { scrubTile = hit; scrubTile.el.dataset.scrub = 'true'; } }
      wake();
      return;
    }
    if (e.pointerType === 'mouse') { focusedIdx = -1; pointerX = e.clientX; wake(); }
  });

  dockEl.addEventListener('pointerup', (e) => {
    if (!isScrubbing || e.pointerId !== activePointerId) return;
    const r = dockEl.getBoundingClientRect();
    const target = (e.clientY >= r.top - 72 && e.clientY <= r.bottom + 72) ? (scrubTile || findTileAtX(e.clientX)) : null;
    isScrubbing = false; activePointerId = null; clearScrub(); pointerX = Infinity;
    try { dockEl.releasePointerCapture(e.pointerId); } catch {}
    if (target) { suppressClickUntil = performance.now() + 400; launch(target); }
    wake();
  });

  dockEl.addEventListener('pointercancel', (e) => {
    if (isScrubbing && e.pointerId === activePointerId) {
      isScrubbing = false; activePointerId = null; clearScrub();
      try { dockEl.releasePointerCapture(e.pointerId); } catch {}
    }
    pointerX = Infinity;
    wake();
  });

  dockEl.addEventListener('pointerleave', (e) => {
    if (!isScrubbing && e.pointerType === 'mouse') { pointerX = Infinity; wake(); }
  });

  dockEl.addEventListener('keydown', (e) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (rovingIdx + 1) % tiles.length;
    else if (e.key === 'ArrowLeft') next = (rovingIdx - 1 + tiles.length) % tiles.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tiles.length - 1;
    else if (e.key === 'Escape') {
      focusedIdx = -1;
      if (document.activeElement instanceof HTMLElement && dockEl.contains(document.activeElement)) document.activeElement.blur();
      wake();
      return;
    } else return;
    e.preventDefault();
    pointerX = Infinity;
    setRoving(next);
    focusedIdx = next;
    tiles[next].el.focus();
    tiles[next].el.dataset.kbdFocus = 'true';
    wake();
  });

  dockEl.addEventListener('focusout', (e) => {
    if (!dockEl.contains(e.relatedTarget)) {
      focusedIdx = -1;
      tiles.forEach((t) => delete t.el.dataset.kbdFocus);
      wake();
    }
  });

  new ResizeObserver(wake).observe(wrapEl);
  wake();
})();
<\/script>
</body>
</html>`;
  }

  function updateDock() {
    const cfg = readConfig();
    dockEl.dataset.surface = cfg.surface;
    dockEl.dataset.tooltips = String(cfg.tooltips);
    dockEl.dataset.dots = String(cfg.dots);

    surfaceBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.surface === cfg.surface);
    });

    const dirty =
      cfg.size !== DEFAULTS.size ||
      cfg.mag !== DEFAULTS.mag ||
      cfg.dist !== DEFAULTS.dist ||
      Math.abs(cfg.bounce - DEFAULTS.bounce) > 0.001 ||
      cfg.surface !== DEFAULTS.surface ||
      cfg.tooltips !== DEFAULTS.tooltips ||
      cfg.dots !== DEFAULTS.dots;

    ctx.setReset(dirty);
    ctx.setCode(dockCode, buildSnippet(cfg));
    wakeDock();
  }

  [dockSize, dockMag, dockDist, dockBounce].forEach((el) => {
    el.addEventListener('input', updateDock);
  });

  surfaceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      surface = btn.dataset.surface || DEFAULTS.surface;
      updateDock();
    });
  });

  [tipsChk, dotsChk].forEach((el) => {
    el.addEventListener('change', () => {
      if (ctx.isActive()) ctx.sfx.clink();
      updateDock();
    });
  });

  resetBtn.addEventListener('click', () => {
    dockSize.value = DEFAULTS.size;
    dockMag.value = DEFAULTS.mag;
    dockDist.value = DEFAULTS.dist;
    dockBounce.value = DEFAULTS.bounce;
    surface = DEFAULTS.surface;
    tipsChk.checked = DEFAULTS.tooltips;
    dotsChk.checked = DEFAULTS.dots;
    updateDock();
  });

  ro.observe(wrapEl);
  updateDock();

  return {
    onActivate() {
      ro.observe(wrapEl);
      wakeDock();
    },
    onDeactivate() {
      pointerX = Infinity;
      focusedIdx = -1;
      isScrubbing = false;
      activePointerId = null;
      clearScrubState();
      for (let i = 0; i < dockTiles.length; i++) {
        delete dockTiles[i].el.dataset.kbdFocus;
      }
      ro.disconnect();
      if (dockRaf) {
        cancelAnimationFrame(dockRaf);
        dockRaf = 0;
      }
    },
  };
}
