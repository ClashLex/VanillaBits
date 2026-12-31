export const meta = {
  id: 'scratch-ticket',
  label: 'Scratch-Off Ticket',
  category: 'cards-tactile',
  keywords: 'buttoned scratch off foil ticket canvas reveal voucher metallic',
  filename: 'scratch-ticket.html',
};

export const template = `
      <div class="doc-header">
        <h1>Scratch-Off Ticket</h1>
        <p>DPR-scaled brushed metallic foil canvas over a letterpress voucher card with interpolated pointer scratching, live reveal percentage meter, gated friction audio, and auto-reveal chime.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage" data-stage-theme="light">
            <div class="bt-ticket-wrap">
              <div class="bt-ticket" id="demo-ticket">
                <div class="bt-ticket-under">
                  <span class="bt-ticket-tag">GOLDEN EDITION · NO. 032</span>
                  <strong class="bt-ticket-code">BUTTONED-2026</strong>
                  <span class="bt-ticket-sub">100% Zero-Dependency Vanilla Craft</span>
                </div>
                <canvas id="demo-scratch" class="bt-scratch-cvs" aria-label="Scratch-off foil surface"></canvas>
              </div>
              <div class="bt-ticket-bar">
                <div class="bt-ticket-track"><div class="bt-ticket-fill" id="sc-fill"></div></div>
                <span class="bt-ticket-pct" id="sc-pct">0%</span>
              </div>
            </div>
            <div class="stage-foot">
              <span>Scratch the brushed foil with mouse or touch. Auto-clears cleanly at 62%.</span>
              <span class="stage-badge">Status: <strong id="sc-status">Sealed</strong></span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="scratch-ticket" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="sc-brush" label="Brush Radius" min="14" max="36" step="2" value="22" unit="px"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Foil Finish</span>
                <div class="pill-set" id="sc-foil">
                  <button type="button" class="pill-opt active" data-foil="silver">Silver</button>
                  <button type="button" class="pill-opt" data-foil="graphite">Graphite</button>
                  <button type="button" class="pill-opt" data-foil="gold">Gold</button>
                </div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="docs-btn" id="sc-reveal">Reveal All</button>
                <button type="button" class="docs-btn" id="sc-reset">Reset Foil</button>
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
                <tr><td class="prop-name">brushR</td><td class="prop-type">number</td><td class="prop-def">22</td><td>Destination-out stroke radius in CSS pixels for foil erasing.</td></tr>
                <tr><td class="prop-name">threshold</td><td class="prop-type">number</td><td class="prop-def">62</td><td>Percentage cleared before auto-fading foil and playing major-triad chime.</td></tr>
                <tr><td class="prop-name">foilFinish</td><td class="prop-type">'silver' | 'graphite' | 'gold'</td><td class="prop-def">'silver'</td><td>Procedural brushed-metal canvas gradient and micro-streak tone.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>scratch-ticket.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-scratch">Copy code</button></div>
          <pre><code id="code-scratch"></code></pre>
        </div>
      </div>`;

const FOILS = {
  silver: ['#cfd3da', '#f2f4f7', '#b7bcc6', '#e5e8ed', '#c3c8d1'],
  graphite: ['#484c56', '#676c78', '#343740', '#585d68', '#3d404a'],
  gold: ['#d8b25c', '#f5dfa0', '#b88f38', '#ebd083', '#c89e47'],
};

const STANDALONE_TOKENS = `:root {
  --hot: #f0522f;
  --muted: #5d6068;
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f6f6f6; font-family: var(--font-sans); }`;

export async function init(root, ctx) {
  const cvs = root.querySelector('#demo-scratch');
  const cvsCtx = cvs.getContext('2d', { willReadFrequently: true });
  const fillEl = root.querySelector('#sc-fill');
  const pctEl = root.querySelector('#sc-pct');
  const statusEl = root.querySelector('#sc-status');
  const brushSlider = root.querySelector('#sc-brush');
  const foilBtns = [...root.querySelectorAll('#sc-foil .pill-opt')];
  const revealBtn = root.querySelector('#sc-reveal');
  const resetFoilBtn = root.querySelector('#sc-reset');
  const resetBtn = root.querySelector('[data-reset="scratch-ticket"]');
  const codeEl = root.querySelector('#code-scratch');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let foil = 'silver';
  let down = false;
  let lastPt = null;
  let cleared = false;
  let lastSample = 0;
  let lastSfx = 0;
  let lastW = 0;

  function paintFoil() {
    const w = cvs.clientWidth || 360;
    const h = cvs.clientHeight || 202;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cvs.width = Math.round(w * dpr);
    cvs.height = Math.round(h * dpr);
    cvsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cvsCtx.globalCompositeOperation = 'source-over';
    const stops = FOILS[foil];
    const g = cvsCtx.createLinearGradient(0, 0, w, h);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    cvsCtx.fillStyle = g;
    cvsCtx.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      cvsCtx.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(27,28,31,0.08)';
      cvsCtx.fillRect(Math.random() * w, Math.random() * h, 24 + Math.random() * 70, 1);
    }
    cvsCtx.fillStyle = foil === 'graphite' ? 'rgba(255,255,255,0.72)' : 'rgba(27,28,31,0.55)';
    cvsCtx.font = '600 12px "IBM Plex Mono", monospace';
    cvsCtx.textAlign = 'center';
    cvsCtx.textBaseline = 'middle';
    cvsCtx.fillText('SCRATCH TO REVEAL', w / 2, h / 2);
    cleared = false;
    cvs.classList.remove('cleared');
    fillEl.style.width = '0%';
    pctEl.textContent = '0%';
    statusEl.textContent = 'Sealed';
  }

  function revealAll() {
    if (cleared) return;
    cleared = true;
    cvs.classList.add('cleared');
    fillEl.style.width = '100%';
    pctEl.textContent = '100%';
    statusEl.textContent = 'Revealed';
    ctx.sfx?.tone?.(523.25, { vol: 0.11, len: 0.22, type: 'triangle', at: 0 });
    ctx.sfx?.tone?.(659.25, { vol: 0.11, len: 0.24, type: 'triangle', at: 0.06 });
    ctx.sfx?.tone?.(783.99, { vol: 0.12, len: 0.34, type: 'triangle', at: 0.12 });
  }

  function samplePct(force = false) {
    const now = performance.now();
    if (!force && now - lastSample < 95) return;
    lastSample = now;
    if (!cvs.width || !cvs.height) return;
    const d = cvsCtx.getImageData(0, 0, cvs.width, cvs.height).data;
    let hit = 0;
    let tot = 0;
    for (let i = 3; i < d.length; i += 4 * 24) {
      tot++;
      if (d[i] < 128) hit++;
    }
    const pct = tot ? Math.min(100, Math.round((hit / tot) * 100)) : 0;
    fillEl.style.width = `${pct}%`;
    pctEl.textContent = `${pct}%`;
    if (pct >= 62 && !cleared) revealAll();
  }

  function pt(e) {
    const r = cvs.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  function scratch(p0, p1) {
    cvsCtx.globalCompositeOperation = 'destination-out';
    cvsCtx.lineCap = 'round';
    cvsCtx.lineJoin = 'round';
    cvsCtx.lineWidth = (parseInt(brushSlider.value, 10) || 22) * 2;
    cvsCtx.beginPath();
    cvsCtx.moveTo(p0[0], p0[1]);
    cvsCtx.lineTo(p1[0], p1[1]);
    cvsCtx.stroke();
    const now = performance.now();
    if (now - lastSfx > 50) {
      lastSfx = now;
      ctx.sfx?.tick?.(0, 0.08, 4200 + Math.random() * 1200, 0.04);
    }
    samplePct(false);
  }

  cvs.addEventListener('pointerdown', (e) => {
    if (cleared) return;
    down = true;
    lastPt = pt(e);
    try { cvs.setPointerCapture(e.pointerId); } catch {}
    scratch(lastPt, lastPt);
  });
  cvs.addEventListener('pointermove', (e) => {
    if (!down || cleared) return;
    const p = pt(e);
    scratch(lastPt, p);
    lastPt = p;
  });
  ['pointerup', 'pointercancel'].forEach((ev) => cvs.addEventListener(ev, () => {
    if (down) {
      down = false;
      samplePct(true);
    }
  }));

  const ro = new ResizeObserver(() => {
    if (!ctx.isActive()) return;
    const w = Math.round(cvs.clientWidth);
    if (w && w !== lastW) {
      lastW = w;
      paintFoil();
    }
  });

  function updateScratch() {
    const brushR = parseInt(brushSlider.value, 10) || 22;
    ctx.setReset(brushR !== 22 || foil !== 'silver');

    const raw = `<div class="bt-ticket-wrap">
  <div class="bt-ticket">
    <div class="bt-ticket-under">
      <span class="bt-ticket-tag">GOLDEN EDITION · NO. 032</span>
      <strong class="bt-ticket-code">BUTTONED-2026</strong>
      <span class="bt-ticket-sub">100% Zero-Dependency Vanilla Craft</span>
    </div>
    <canvas class="bt-scratch-cvs" aria-label="Scratch-off foil surface"></canvas>
  </div>
  <div class="bt-ticket-bar">
    <div class="bt-ticket-track"><div class="bt-ticket-fill"></div></div>
    <span class="bt-ticket-pct">0%</span>
  </div>
</div>

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
const FOILS = ${JSON.stringify(FOILS, null, 2)};
const foil = '${foil}';
const brushR = ${brushR};
const threshold = 62;
const cvs = document.querySelector('.bt-scratch-cvs');
const gctx = cvs.getContext('2d', { willReadFrequently: true });
const fillEl = document.querySelector('.bt-ticket-fill');
const pctEl = document.querySelector('.bt-ticket-pct');
let down = false, lastPt = null, cleared = false, lastSample = 0, lastW = 0;

function chime() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ac = new AC(), out = ac.createGain();
  out.gain.value = 0.25; out.connect(ac.destination);
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const t = ac.currentTime + i * 0.06, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.3);
  });
}

function paintFoil() {
  const w = cvs.clientWidth || 360, h = cvs.clientHeight || 202;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
  gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  gctx.globalCompositeOperation = 'source-over';
  const stops = FOILS[foil];
  const g = gctx.createLinearGradient(0, 0, w, h);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  gctx.fillStyle = g;
  gctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 200; i++) {
    gctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(27,28,31,0.08)';
    gctx.fillRect(Math.random() * w, Math.random() * h, 24 + Math.random() * 70, 1);
  }
  gctx.fillStyle = foil === 'graphite' ? 'rgba(255,255,255,0.72)' : 'rgba(27,28,31,0.55)';
  gctx.font = '600 12px monospace';
  gctx.textAlign = 'center'; gctx.textBaseline = 'middle';
  gctx.fillText('SCRATCH TO REVEAL', w / 2, h / 2);
  cleared = false; cvs.classList.remove('cleared');
  fillEl.style.width = '0%'; pctEl.textContent = '0%';
}

function revealAll() {
  if (cleared) return;
  cleared = true; cvs.classList.add('cleared');
  fillEl.style.width = '100%'; pctEl.textContent = '100%';
  chime();
}

function samplePct(force = false) {
  const now = performance.now();
  if (!force && now - lastSample < 95) return;
  lastSample = now;
  const d = gctx.getImageData(0, 0, cvs.width, cvs.height).data;
  let hit = 0, tot = 0;
  for (let i = 3; i < d.length; i += 4 * 24) { tot++; if (d[i] < 128) hit++; }
  const pct = tot ? Math.min(100, Math.round((hit / tot) * 100)) : 0;
  fillEl.style.width = pct + '%'; pctEl.textContent = pct + '%';
  if (pct >= threshold && !cleared) revealAll();
}

const pt = (e) => { const r = cvs.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function scratch(p0, p1) {
  gctx.globalCompositeOperation = 'destination-out';
  gctx.lineCap = 'round'; gctx.lineJoin = 'round';
  gctx.lineWidth = brushR * 2;
  gctx.beginPath(); gctx.moveTo(p0[0], p0[1]); gctx.lineTo(p1[0], p1[1]); gctx.stroke();
  samplePct(false);
}

cvs.addEventListener('pointerdown', (e) => {
  if (cleared) return;
  down = true; lastPt = pt(e);
  try { cvs.setPointerCapture(e.pointerId); } catch {}
  scratch(lastPt, lastPt);
});
cvs.addEventListener('pointermove', (e) => {
  if (!down || cleared) return;
  const p = pt(e); scratch(lastPt, p); lastPt = p;
});
['pointerup', 'pointercancel'].forEach((ev) => cvs.addEventListener(ev, () => {
  if (down) { down = false; samplePct(true); }
}));

new ResizeObserver(() => {
  const w = Math.round(cvs.clientWidth);
  if (w && w !== lastW) { lastW = w; paintFoil(); }
}).observe(cvs);

paintFoil();
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  brushSlider.addEventListener('input', updateScratch);
  foilBtns.forEach((b) => b.addEventListener('click', () => {
    foilBtns.forEach((x) => x.classList.toggle('active', x === b));
    foil = b.dataset.foil;
    paintFoil();
    updateScratch();
  }));
  revealBtn.addEventListener('click', revealAll);
  resetFoilBtn.addEventListener('click', () => {
    paintFoil();
    ctx.sfx?.clink?.();
  });
  resetBtn.addEventListener('click', () => {
    brushSlider.value = 22;
    foil = 'silver';
    foilBtns.forEach((x) => x.classList.toggle('active', x.dataset.foil === 'silver'));
    paintFoil();
    updateScratch();
  });

  paintFoil();
  updateScratch();
  return {
    onActivate() {
      const w = Math.round(cvs.clientWidth);
      if (w && w !== lastW) {
        lastW = w;
        paintFoil();
      }
      ro.observe(cvs);
    },
    onDeactivate() {
      down = false;
      ro.disconnect();
    },
  };
}
