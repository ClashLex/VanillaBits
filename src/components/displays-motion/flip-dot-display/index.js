export const meta = {
  id: 'flip-dot-display',
  label: 'Flip-Dot Display',
  category: 'displays-motion',
  keywords: 'buttoned flip dot display matrix canvas draw wave',
  filename: 'flip-dot-display.html',
};

export const template = `
<div class="doc-header">
  <h1>Flip-Dot Display</h1>
  <p>Electromechanical dot-matrix canvas with cosine-scaled 3D ellipse flips, pointer hover ruffling, interactive drawing mode, and synthesized flip-cascade audio.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>

<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage" data-stage-theme="light">
      <div class="bt-machine" id="demo-flipdot-wrap">
        <div class="bt-bezel">
          <canvas id="demo-flipdot" class="bt-board" role="img" aria-label="Interactive flip-dot display"></canvas>
        </div>
        <div class="bt-keys bt-keys-3">
          <button type="button" class="bt-key" data-fd="hello">Say hi</button>
          <button type="button" class="bt-key bt-key-hot" data-fd="wave">Wave</button>
          <button type="button" class="bt-key" data-fd="draw">Draw</button>
        </div>
      </div>
      <div class="stage-foot">
        <span id="fd-tip">Hover to ruffle dots, or press Draw and drag across the matrix.</span>
        <span class="stage-badge">Mode: <strong id="fd-mode">Hello</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <button type="button" class="reset-btn" data-reset="flip-dot-display" disabled>Reset</button>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="fd-speed" label="Flip Duration" min="90" max="360" step="10" value="190" unit="ms"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Accent Ink</span>
          <div class="pill-set" id="fd-accent">
            <button type="button" class="pill-opt active" data-color="#f0522f">Vermilion</button>
            <button type="button" class="pill-opt" data-color="#2a6ac4">Cobalt</button>
            <button type="button" class="pill-opt" data-color="#277f51">Emerald</button>
            <button type="button" class="pill-opt" data-color="#f7bd3b">Amber</button>
          </div>
        </div>
        <label class="switch-ctrl">
          <input type="checkbox" id="fd-ruffle" checked>
          <span class="switch-track"></span>
          <span>Hover Ruffle</span>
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
          <tr><td class="prop-name">cols / rows</td><td class="prop-type">number</td><td class="prop-def">64 / 18</td><td>Dot-matrix resolution rendered onto the DPR-scaled canvas.</td></tr>
          <tr><td class="prop-name">flipMs</td><td class="prop-type">number</td><td class="prop-def">190</td><td>Duration in ms of each dot's cosine horizontal flip.</td></tr>
          <tr><td class="prop-name">accentColor</td><td class="prop-type">string</td><td class="prop-def">'#f0522f'</td><td>Active highlight disc color for secondary pixels and drawing.</td></tr>
          <tr><td class="prop-name">hoverRuffle</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Ripples nearby discs as the pointer glides across the board.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-flipdot">Copy code</button></div>
    <pre><code id="code-flipdot"></code></pre>
  </div>
</div>
`;

const FONT_SPEC = 'a 2054545478|b 7f48444438|c 3844444420|d 384444487f|e 3854545418|f 087e090102|g 0c5252523e|h 7f08040478|i 447d40|l 417f40|n 7c08040478|o 3844444438|r 7c08040408|t 043f444020|u 3c4040207c|v 1c2040201c|w 3c4030403c|! 5f';

export async function init(root, ctx) {
  const wrap = root.querySelector('#demo-flipdot-wrap');
  const cvs = root.querySelector('#demo-flipdot');
  const canvasCtx = cvs.getContext('2d');
  const tipEl = root.querySelector('#fd-tip');
  const modeEl = root.querySelector('#fd-mode');
  const speedSlider = root.querySelector('#fd-speed');
  const ruffleChk = root.querySelector('#fd-ruffle');
  const codeEl = root.querySelector('#code-flipdot');
  const resetBtn = root.querySelector('[data-reset="flip-dot-display"]');
  const accentBtns = Array.from(root.querySelectorAll('#fd-accent .pill-opt'));
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const COLS = 64;
  const ROWS = 18;
  const INK = ['#f6f6f4', '#1f2024', '#f0522f'];
  const dots = Array.from({ length: COLS * ROWS }, () => ({ now: 0, from: 0, to: 0, t: 0, ms: 190, busy: false }));
  const FONT = Object.fromEntries(
    FONT_SPEC.split('|').map((s) => [s[0], s.slice(2).match(/../g).map((h) => parseInt(h, 16))]),
  );
  FONT[' '] = [0, 0];

  let pitch = 10;
  let raf = 0;
  let mode = 'hello';
  let pen = null;
  let firstDraw = true;
  let lastRuf = -1;

  const blank = () => new Uint8Array(COLS * ROWS);
  const put = (f, x, y, c) => {
    if (x >= 0 && y >= 0 && x < COLS && y < ROWS) f[y * COLS + x] = c;
  };
  const textW = (s) => [...s].reduce((w, c) => w + (FONT[c] || FONT[' ']).length + 1, 0) - 1;
  const write = (f, s, y, c) => {
    let x = Math.round((COLS - textW(s)) / 2);
    for (const ch of s) {
      for (const col of FONT[ch] || FONT[' ']) {
        for (let r = 0; r < 7; r++) if ((col >> r) & 1) put(f, x, y + r, c);
        x++;
      }
      x++;
    }
  };
  const wake = () => {
    if (!raf && ctx.isActive()) raf = requestAnimationFrame(paint);
  };
  const flip = (i, to, t, ms = Number(speedSlider.value) || 190) => {
    const d = dots[i];
    d.ms = ms;
    d.from = d.now;
    d.to = to;
    d.t = t;
    d.busy = true;
    wake();
  };

  function showFrame(frame, ox = 0, quiet = false) {
    const calm = ctx.reducedMotion();
    const t = performance.now();
    let last = 0;
    frame.forEach((c, i) => {
      const d = dots[i];
      if ((d.busy ? d.to : d.now) === c) return;
      const wait = calm ? 0 : Math.abs((i % COLS) - ox) * 5.5 + ((i / COLS) | 0) * 3.5 + Math.random() * 35;
      last = Math.max(last, wait);
      flip(i, c, t + wait);
    });
    if (!quiet && last && ctx.isActive()) ctx.sfx.flips(last);
  }

  function fit() {
    const w = cvs.clientWidth || 520;
    const r = Math.min(devicePixelRatio || 1, 2);
    cvs.width = Math.round(w * r);
    cvs.height = Math.round((w * r * ROWS) / COLS);
    pitch = cvs.width / COLS;
    if (ctx.isActive()) wake();
  }

  function paint(t) {
    raf = 0;
    if (!ctx.isActive()) return;
    let busy = false;
    const calm = ctx.reducedMotion();
    canvasCtx.clearRect(0, 0, cvs.width, cvs.height);
    const R = pitch * 0.42;
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const x = ((i % COLS) + 0.5) * pitch;
      const y = (((i / COLS) | 0) + 0.5) * pitch;
      let sx = 1;
      let c = d.now;
      if (d.busy) {
        const p = calm ? 1 : Math.min(1, Math.max(0, (t - d.t) / d.ms));
        if (p >= 1) {
          c = d.now = d.to;
          d.busy = false;
        } else {
          busy = true;
          sx = Math.max(0.08, Math.abs(Math.cos(p * Math.PI)));
          c = d.now = p < 0.5 ? d.from : d.to;
        }
      }
      canvasCtx.fillStyle = c ? '#1b1c1f38' : '#1b1c1f1c';
      canvasCtx.beginPath();
      canvasCtx.ellipse(x, y + R * 0.16, R * sx, R, 0, 0, Math.PI * 2);
      canvasCtx.fill();
      canvasCtx.fillStyle = INK[c];
      canvasCtx.beginPath();
      canvasCtx.ellipse(x, y, R * sx, R, 0, 0, Math.PI * 2);
      canvasCtx.fill();
    }
    if (busy && ctx.isActive()) wake();
  }

  const ro = new ResizeObserver(() => {
    if (!ctx.isActive()) return;
    fit();
  });
  ro.observe(cvs);

  const MODES = {
    hello: (ox, quiet) => {
      const f = blank();
      write(f, 'buttoned', 2, 1);
      write(f, 'hello!', 10, 2);
      showFrame(f, ox, quiet);
    },
    wave: (ox, quiet) => {
      const f = blank();
      for (let x = 0; x < COLS; x++) {
        const y = Math.round(8.5 + Math.sin(x * 0.24) * 5.2);
        put(f, x, y, 2);
        put(f, x, y - 1, 1);
        put(f, x, y + 1, 1);
      }
      showFrame(f, ox, quiet);
    },
    draw: (ox, quiet) => {
      const f = blank();
      write(f, 'draw here!', 5, 2);
      showFrame(f, ox, quiet);
    },
  };

  const cell = (e) => {
    const b = cvs.getBoundingClientRect();
    return [
      Math.floor(((e.clientX - b.left) / b.width) * COLS),
      Math.floor(((e.clientY - b.top) / b.height) * ROWS),
    ];
  };

  const stroke = ([x0, y0], [x1, y1]) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const t = performance.now();
    let hit = 0;
    for (let s = 0; s <= n; s++) {
      for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) {
        const x = Math.round(x0 + ((x1 - x0) * s) / n) + a;
        const y = Math.round(y0 + ((y1 - y0) * s) / n) + b;
        if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;
        const i = y * COLS + x;
        const d = dots[i];
        if ((d.busy ? d.to : d.now) !== pen.c) {
          flip(i, pen.c, t);
          hit++;
        }
      }
    }
    if (hit) ctx.sfx.tick(0, 0.14, 2400 + Math.random() * 1000, 0.014);
  };

  cvs.addEventListener('pointerdown', (e) => {
    if (mode === 'draw' && firstDraw) {
      firstDraw = false;
      showFrame(blank(), 0, true);
    }
    pen = { c: mode === 'draw' ? 2 : 1, at: cell(e) };
    try { cvs.setPointerCapture(e.pointerId); } catch {}
    stroke(pen.at, pen.at);
  });

  cvs.addEventListener('pointermove', (e) => {
    const at = cell(e);
    if (pen) {
      stroke(pen.at, at);
      pen.at = at;
      return;
    }
    if (!ruffleChk.checked || ctx.reducedMotion()) return;
    const id = at[1] * COLS + at[0];
    if (id === lastRuf) return;
    lastRuf = id;
    const t = performance.now();
    for (let y = -2; y <= 2; y++) {
      for (let x = -2; x <= 2; x++) {
        const X = at[0] + x;
        const Y = at[1] + y;
        const r = Math.hypot(x, y);
        if (r > 2.2 || X < 0 || Y < 0 || X >= COLS || Y >= ROWS) continue;
        const i = Y * COLS + X;
        if (!dots[i].busy) flip(i, dots[i].now, t + r * 35);
      }
    }
  });

  ['pointerup', 'pointercancel'].forEach((ev) => {
    cvs.addEventListener(ev, () => {
      pen = null;
    });
  });

  wrap.querySelectorAll('[data-fd]').forEach((btn, idx) => {
    btn.addEventListener('pointerdown', () => ctx.sfx.key());
    btn.addEventListener('pointerup', () => ctx.sfx.up());
    btn.addEventListener('click', () => {
      mode = btn.dataset.fd;
      firstDraw = true;
      cvs.style.touchAction = mode === 'draw' ? 'none' : 'pan-y';
      modeEl.textContent = btn.textContent;
      tipEl.textContent = mode === 'draw'
        ? 'Drag across the dots to paint.'
        : 'Hover to ruffle dots, or press Draw to paint.';
      MODES[mode](Math.round(((idx + 0.5) * COLS) / 3), false);
    });
  });

  function buildSnippet() {
    const flipMs = Number(speedSlider.value) || 190;
    const accent = INK[2];
    const hoverRuffle = ruffleChk.checked;
    return `<div class="bt-machine" id="demo-flipdot-wrap">
  <div class="bt-bezel"><canvas id="demo-flipdot" class="bt-board" role="img" aria-label="Interactive flip-dot display"></canvas></div>
  <div class="bt-keys bt-keys-3">
    <button type="button" class="bt-key" data-fd="hello">Say hi</button>
    <button type="button" class="bt-key bt-key-hot" data-fd="wave">Wave</button>
    <button type="button" class="bt-key" data-fd="draw">Draw</button>
  </div>
</div>

<style>
${standaloneCss.trim()}
</style>

<script>
(() => {
  const wrap = document.getElementById('demo-flipdot-wrap');
  const cvs = document.getElementById('demo-flipdot');
  const ctx = cvs.getContext('2d');
  const COLS = ${COLS}, ROWS = ${ROWS}, FLIP_MS = ${flipMs}, HOVER_RUFFLE = ${hoverRuffle};
  const INK = ['#f6f6f4', '#1f2024', '${accent}'];
  const dots = Array.from({ length: COLS * ROWS }, () => ({ now: 0, from: 0, to: 0, t: 0, ms: FLIP_MS, busy: false }));
  const FONT = Object.fromEntries('${FONT_SPEC}'
    .split('|').map((s) => [s[0], s.slice(2).match(/../g).map((h) => parseInt(h, 16))]));
  FONT[' '] = [0, 0];

  let pitch = 10, raf = 0, mode = 'hello', pen = null, firstDraw = true, lastRuf = -1;
  const blank = () => new Uint8Array(COLS * ROWS);
  const put = (f, x, y, c) => { if (x >= 0 && y >= 0 && x < COLS && y < ROWS) f[y * COLS + x] = c; };
  const textW = (s) => [...s].reduce((w, c) => w + (FONT[c] || FONT[' ']).length + 1, 0) - 1;
  const write = (f, s, y, c) => {
    let x = Math.round((COLS - textW(s)) / 2);
    for (const ch of s) {
      for (const col of (FONT[ch] || FONT[' '])) {
        for (let r = 0; r < 7; r++) if (col >> r & 1) put(f, x, y + r, c);
        x++;
      }
      x++;
    }
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(paint); };
  const flip = (i, to, t) => { const d = dots[i]; d.ms = FLIP_MS; d.from = d.now; d.to = to; d.t = t; d.busy = true; wake(); };
  const showFrame = (frame, ox = 0) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = performance.now();
    frame.forEach((c, i) => {
      const d = dots[i]; if ((d.busy ? d.to : d.now) === c) return;
      const wait = calm ? 0 : Math.abs(i % COLS - ox) * 5.5 + (i / COLS | 0) * 3.5 + Math.random() * 35;
      flip(i, c, t + wait);
    });
  };
  function fit() {
    const w = cvs.clientWidth || 520, r = Math.min(devicePixelRatio || 1, 2);
    cvs.width = Math.round(w * r); cvs.height = Math.round(w * r * ROWS / COLS);
    pitch = cvs.width / COLS; wake();
  }
  function paint(t) {
    raf = 0; let busy = false;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    const R = pitch * 0.42;
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i], x = (i % COLS + 0.5) * pitch, y = ((i / COLS | 0) + 0.5) * pitch;
      let sx = 1, c = d.now;
      if (d.busy) {
        const p = calm ? 1 : Math.min(1, Math.max(0, (t - d.t) / d.ms));
        if (p >= 1) { c = d.now = d.to; d.busy = false; }
        else { busy = true; sx = Math.max(0.08, Math.abs(Math.cos(p * Math.PI))); c = d.now = p < 0.5 ? d.from : d.to; }
      }
      ctx.fillStyle = c ? '#1b1c1f38' : '#1b1c1f1c';
      ctx.beginPath(); ctx.ellipse(x, y + R * 0.16, R * sx, R, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK[c];
      ctx.beginPath(); ctx.ellipse(x, y, R * sx, R, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (busy) wake();
  }
  const MODES = {
    hello: (ox) => { const f = blank(); write(f, 'buttoned', 2, 1); write(f, 'hello!', 10, 2); showFrame(f, ox); },
    wave: (ox) => {
      const f = blank();
      for (let x = 0; x < COLS; x++) {
        const y = Math.round(8.5 + Math.sin(x * 0.24) * 5.2);
        put(f, x, y, 2); put(f, x, y - 1, 1); put(f, x, y + 1, 1);
      }
      showFrame(f, ox);
    },
    draw: (ox) => { const f = blank(); write(f, 'draw here!', 5, 2); showFrame(f, ox); },
  };
  const cell = (e) => {
    const b = cvs.getBoundingClientRect();
    return [Math.floor((e.clientX - b.left) / b.width * COLS), Math.floor((e.clientY - b.top) / b.height * ROWS)];
  };
  const stroke = ([x0, y0], [x1, y1]) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), t = performance.now();
    for (let s = 0; s <= n; s++) for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) {
      const x = Math.round(x0 + (x1 - x0) * s / n) + a, y = Math.round(y0 + (y1 - y0) * s / n) + b;
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;
      const i = y * COLS + x; if ((dots[i].busy ? dots[i].to : dots[i].now) !== pen.c) flip(i, pen.c, t);
    }
  };
  cvs.addEventListener('pointerdown', (e) => {
    if (mode === 'draw' && firstDraw) { firstDraw = false; showFrame(blank(), 0); }
    pen = { c: mode === 'draw' ? 2 : 1, at: cell(e) };
    try { cvs.setPointerCapture(e.pointerId); } catch {}
    stroke(pen.at, pen.at);
  });
  cvs.addEventListener('pointermove', (e) => {
    const at = cell(e);
    if (pen) { stroke(pen.at, at); pen.at = at; return; }
    if (!HOVER_RUFFLE || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = at[1] * COLS + at[0]; if (id === lastRuf) return; lastRuf = id;
    const t = performance.now();
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
      const X = at[0] + x, Y = at[1] + y, r = Math.hypot(x, y);
      if (r > 2.2 || X < 0 || Y < 0 || X >= COLS || Y >= ROWS) continue;
      const i = Y * COLS + X; if (!dots[i].busy) flip(i, dots[i].now, t + r * 35);
    }
  });
  ['pointerup', 'pointercancel'].forEach((ev) => cvs.addEventListener(ev, () => { pen = null; }));
  wrap.querySelectorAll('[data-fd]').forEach((btn, idx) => btn.addEventListener('click', () => {
    mode = btn.dataset.fd; firstDraw = true;
    cvs.style.touchAction = mode === 'draw' ? 'none' : 'pan-y';
    MODES[mode](Math.round((idx + 0.5) * COLS / 3));
  }));
  new ResizeObserver(fit).observe(cvs);
  fit(); MODES.hello(0);
})();
<\/script>`;
  }

  function updateFlipDot() {
    const dirty = (Number(speedSlider.value) || 190) !== 190 || INK[2] !== '#f0522f' || !ruffleChk.checked;
    ctx.setReset(dirty);
    ctx.setCode(codeEl, buildSnippet());
    wake();
  }

  speedSlider.addEventListener('input', updateFlipDot);
  ruffleChk.addEventListener('change', updateFlipDot);
  accentBtns.forEach((b) => {
    b.addEventListener('click', () => {
      accentBtns.forEach((btn) => btn.classList.toggle('active', btn === b));
      INK[2] = b.dataset.color;
      updateFlipDot();
    });
  });
  resetBtn.addEventListener('click', () => {
    speedSlider.value = 190;
    INK[2] = '#f0522f';
    ruffleChk.checked = true;
    accentBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.color === '#f0522f'));
    updateFlipDot();
  });

  fit();
  MODES.hello(0, true);
  updateFlipDot();

  return {
    onActivate() {
      fit();
      wake();
    },
    onDeactivate() {
      pen = null;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
  };
}
