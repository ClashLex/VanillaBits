export const meta = {
  id: 'ink-signature-pad',
  label: 'Ink Signature Pad',
  category: 'cards-tactile',
  keywords: 'buttoned ink signature pad canvas velocity fountain pen calligraphy draw',
  filename: 'ink-signature-pad.html',
};

function padMarkup(demo, ink, guide) {
  const cid = demo ? ' id="ink-card"' : '';
  const vid = demo ? ' id="ink-cvs"' : '';
  return `<div class="bt-ink-wrap">
  <div class="bt-ink-card"${cid} data-ink="${ink}" data-guide="${guide ? 'on' : 'off'}">
    <div class="bt-ink-head">
      <span class="bt-ink-kicker">Authorized Signature</span>
      <span class="bt-ink-nib"><i></i><span data-ink-readout>FOUNTAIN NIB · 3.0PX</span></span>
    </div>
    <div class="bt-ink-pad">
      <div class="bt-ink-guide" aria-hidden="true">
        <span class="bt-ink-mark">X</span>
        <span class="bt-ink-baseline"></span>
        <div class="bt-ink-caption">
          <span>SIGN ABOVE THE LINE</span>
          <span>COTTON 320GSM</span>
        </div>
      </div>
      <canvas class="bt-ink-cvs"${vid} aria-label="Ink signature canvas. Draw with mouse, touch, or stylus."></canvas>
    </div>
  </div>
  <div class="bt-ink-bar">
    <div class="bt-ink-group" role="group" aria-label="Auto-sign presets">
      <span class="bt-ink-label">Auto-Sign</span>
      <button type="button" class="bt-ink-btn bt-ink-btn-hot" data-ink-auto="vanillabits">VanillaBits</button>
      <button type="button" class="bt-ink-btn" data-ink-auto="studio">Studio Approved</button>
      <button type="button" class="bt-ink-btn" data-ink-auto="flourish">Flourish</button>
    </div>
    <div class="bt-ink-group" role="group" aria-label="Signature actions">
      <button type="button" class="bt-ink-btn" data-ink-act="undo" disabled>Undo</button>
      <button type="button" class="bt-ink-btn" data-ink-act="clear" disabled>Clear</button>
      <button type="button" class="bt-ink-btn" data-ink-act="copy" disabled>Copy SVG</button>
      <button type="button" class="bt-ink-btn" data-ink-act="download" disabled>Download SVG</button>
    </div>
  </div>
</div>`;
}

export const template = `
      <div class="doc-header">
        <h1>Ink Signature Pad</h1>
        <p>Cotton stationery signature card with an engraved baseline, DPR-scaled velocity-sensitive fountain-pen physics (fast strokes taper thin, slow strokes pool thicker with subtle capillary bleed), live stroke-by-stroke auto-signing, and clean SVG path export.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage" data-stage-theme="light">
            ${padMarkup(true, 'obsidian', true)}
            <div class="stage-foot">
              <span>Draw freely with mouse, touch, or stylus, or trigger Auto-Sign to watch the nib write in real time.</span>
              <span class="stage-badge">Strokes: <strong id="ink-strokes">0</strong></span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="ink-signature-pad" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="ink-nib" label="Nib Width" min="1.5" max="5.5" step="0.25" value="3.0" unit="px"></elastic-slider>
              <elastic-slider id="ink-taper" label="Velocity Taper" min="0.2" max="0.9" step="0.05" value="0.65"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Ink Color</span>
                <div class="pill-set" id="ink-color">
                  <button type="button" class="pill-opt active" data-ink="obsidian">Obsidian</button>
                  <button type="button" class="pill-opt" data-ink="cobalt">Cobalt</button>
                  <button type="button" class="pill-opt" data-ink="vermilion">Vermilion</button>
                </div>
              </div>
              <label class="switch-ctrl"><input type="checkbox" id="ink-guide" checked><span class="switch-track"></span><span>Ruled Guide</span></label>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">ink</td><td class="prop-type">'obsidian' | 'cobalt' | 'vermilion'</td><td class="prop-def">'obsidian'</td><td>Fountain-pen ink pigment and capillary bleed tint.</td></tr>
                <tr><td class="prop-name">nibWidth</td><td class="prop-type">number</td><td class="prop-def">3.0</td><td>Base fountain-pen nib width in CSS pixels (1.5-5.5).</td></tr>
                <tr><td class="prop-name">taper</td><td class="prop-type">number</td><td class="prop-def">0.65</td><td>Velocity sensitivity controlling thin/thick calligraphic contrast (0.2-0.9).</td></tr>
                <tr><td class="prop-name">ruledGuide</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Shows stationery ruling lines, X mark, and engraved signature baseline.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>ink-signature-pad.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-ink-pad">Copy code</button></div>
          <pre><code id="code-ink-pad"></code></pre>
        </div>
      </div>`;

const STANDALONE_TOKENS = `:root {
  --hot: #f0522f;
  --muted: #5d6068;
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f6f6f6; font-family: var(--font-sans); }`;

function vbInkAudio() {
  let ac = null;
  function ready() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
    }
    if (ac.state !== 'running') {
      ac.resume();
      return null;
    }
    return ac;
  }
  return {
    unlock: ready,
    scratch() {
      const a = ready();
      if (!a) return;
      const len = 0.026;
      const size = Math.max(1, Math.floor(a.sampleRate * len));
      const buf = a.createBuffer(1, size, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 2);
      const src = a.createBufferSource();
      const flt = a.createBiquadFilter();
      const g = a.createGain();
      src.buffer = buf;
      flt.type = 'bandpass';
      flt.frequency.value = 3900 + Math.random() * 700;
      flt.Q.value = 1.4;
      g.gain.value = 0.045;
      src.connect(flt);
      flt.connect(g);
      g.connect(a.destination);
      src.start();
    },
  };
}

function vbInkEngine(wrap, opts, host) {
  const card = wrap.querySelector('.bt-ink-card');
  const cvs = wrap.querySelector('.bt-ink-cvs');
  const g = cvs.getContext('2d');
  const readout = wrap.querySelector('[data-ink-readout]');
  const undoBtn = wrap.querySelector('[data-ink-act="undo"]');
  const clearBtn = wrap.querySelector('[data-ink-act="clear"]');
  const copyBtn = wrap.querySelector('[data-ink-act="copy"]');
  const dlBtn = wrap.querySelector('[data-ink-act="download"]');

  const INKS = {
    obsidian: { hex: '#16181e', bleed: 'rgba(22,24,30,0.14)' },
    cobalt: { hex: '#1c4da8', bleed: 'rgba(28,77,168,0.15)' },
    vermilion: { hex: '#d93b18', bleed: 'rgba(217,59,24,0.15)' },
  };

  const SIGS = {
    vanillabits: [
      [[0,24],[5,42],[10,64],[13,66],[17,52],[25,28],[27,24],[28,32],[36,56],[42,48],[38,46],[33,51],[32,59],[36,65],[42,63],[45,54],[46,48],[46,58],[47,65],[50,66],[53,47],[54,56],[55,62],[57,52],[61,46],[65,52],[66,63],[68,65],[72,66],[75,50],[77,47],[78,56],[79,64],[81,65],[84,66],[89,50],[93,32],[95,24],[92,22],[89,30],[90,46],[92,60],[94,65],[98,66],[103,50],[107,32],[109,24],[106,22],[103,30],[104,46],[106,60],[108,65],[112,66],[118,56],[124,48],[120,46],[115,51],[114,59],[118,65],[124,63],[127,54],[128,48],[128,58],[129,65],[132,66]],
      [[77,38],[77.4,37.4],[77.8,38]],
      [[134,64],[136,44],[138,24],[142,22],[149,26],[146,35],[139,37],[147,38],[152,46],[148,58],[140,62],[134,60],[142,63],[156,66],[159,50],[161,47],[162,56],[163,64],[165,65],[168,66],[171,50],[173,32],[174,30],[174,42],[175,58],[177,64],[179,65],[182,66],[185,56],[189,47],[190,53],[189,59],[191,63],[194,65],[196,66]],
      [[161,38],[161.4,37.4],[161.8,38]],
      [[168,43],[174,42],[182,41]],
      [[26,77],[96,73],[174,75],[212,68]],
    ],
    studio: [
      [[18,32],[12,25],[4,28],[4,36],[12,42],[18,50],[14,61],[6,64],[0,58],[2,62],[10,65],[20,66],[23,50],[25,32],[26,30],[26,42],[27,58],[29,64],[31,65],[34,66],[37,50],[38,47],[38,58],[40,64],[44,65],[48,60],[51,48],[52,47],[52,58],[53,64],[56,66],[62,56],[68,48],[64,46],[59,51],[58,59],[62,65],[68,63],[71,54],[73,38],[75,24],[72,23],[71,34],[71,50],[72,62],[74,65],[76,66],[79,50],[81,47],[82,56],[83,64],[85,65],[88,66],[92,54],[98,47],[92,48],[89,57],[93,65],[99,65],[102,57],[98,47],[95,46],[102,46],[106,48]],
      [[20,43],[26,42],[34,41]],
      [[81,38],[81.4,37.4],[81.8,38]],
      [[116,66],[124,44],[130,24],[134,42],[138,64],[142,66],[145,50],[146,46],[146,62],[145,79],[146,60],[149,50],[153,47],[157,51],[155,61],[150,64],[146,61],[152,63],[161,66],[164,50],[165,46],[165,62],[164,79],[165,60],[168,50],[172,47],[176,51],[174,61],[169,64],[165,61],[171,63],[180,66],[183,52],[184,47],[184,58],[185,63],[186,53],[190,48],[194,47],[196,50],[196,66],[200,54],[206,47],[200,48],[197,57],[201,65],[207,65],[210,57],[206,47],[203,46],[210,46],[214,48],[218,47],[220,56],[223,65],[226,58],[230,48],[232,47],[233,56],[233,66],[237,60],[243,54],[244,49],[240,46],[235,50],[235,56],[240,58],[242,63],[246,65],[249,66],[255,56],[261,48],[257,46],[252,51],[251,59],[255,65],[261,63],[264,54],[266,38],[268,24],[265,23],[264,34],[264,50],[265,62],[267,65],[269,66]],
      [[122,52],[130,50],[140,48]],
      [[6,76],[90,72],[190,76],[262,66]],
    ],
    flourish: [
      [[14,56],[26,30],[48,12],[74,14],[84,32],[66,54],[40,62],[28,50],[40,36],[70,34],[110,48],[160,60],[212,56],[250,38],[270,16],[282,12],[280,26],[258,52],[214,68],[150,74],[96,70],[60,64]],
      [[20,20],[34,52],[48,70],[58,50],[70,20]],
      [[100,22],[98,60],[100,22],[116,16],[126,26],[112,38],[102,40],[118,42],[128,54],[116,68],[100,64]],
      [[30,82],[120,78],[210,82],[280,74]],
    ],
  };

  const o = Object.assign({ ink: 'obsidian', nib: 3.0, taper: 0.65, guide: true }, opts);
  let W = 0, H = 0, dpr = 1;
  let strokes = [];
  let activeStroke = null;
  let down = false;
  let smoothVel = 0;
  let lastSfx = 0;
  let raf = 0;
  let ro = null;
  let live = false;

  function syncUi() {
    const has = strokes.length > 0;
    if (undoBtn) undoBtn.disabled = !has;
    if (clearBtn) clearBtn.disabled = !has;
    if (copyBtn) copyBtn.disabled = !has;
    if (dlBtn) dlBtn.disabled = !has;
    if (readout) readout.textContent = 'FOUNTAIN NIB · ' + o.nib.toFixed(1) + 'PX';
    if (host.stat) host.stat(strokes.length);
  }

  function widthForVelocity(v) {
    const minW = Math.max(0.65, o.nib * (1 - o.taper * 0.78));
    const maxW = o.nib * (1 + o.taper * 0.42);
    const norm = Math.min(1, v / 2.2);
    return maxW - (maxW - minW) * norm;
  }

  function paintSegment(a, b, c, color) {
    const ink = INKS[color] || INKS.obsidian;
    const steps = Math.max(2, Math.ceil(Math.hypot(c.x - a.x, c.y - a.y) / 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * a.x + 2 * mt * t * b.x + t * t * c.x;
      const y = mt * mt * a.y + 2 * mt * t * b.y + t * t * c.y;
      const w = a.w + (c.w - a.w) * t;
      g.fillStyle = ink.bleed;
      g.beginPath();
      g.arc(x, y, w * 0.5 + 0.65, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ink.hex;
      g.beginPath();
      g.arc(x, y, w * 0.5, 0, Math.PI * 2);
      g.fill();
    }
  }

  function paintDot(p, color) {
    const ink = INKS[color] || INKS.obsidian;
    g.fillStyle = ink.bleed;
    g.beginPath();
    g.arc(p.x, p.y, p.w * 0.55 + 0.7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = ink.hex;
    g.beginPath();
    g.arc(p.x, p.y, p.w * 0.55, 0, Math.PI * 2);
    g.fill();
  }

  function redrawAll() {
    if (!W || !H) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    for (const s of strokes) {
      const pts = s.pts;
      if (!pts.length) continue;
      if (pts.length === 1) {
        paintDot(pts[0], s.ink);
        continue;
      }
      paintDot(pts[0], s.ink);
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const cur = pts[i];
        const next = pts[i + 1] || cur;
        const m0 = i === 1 ? prev : { x: (pts[i - 2].x + prev.x) / 2, y: (pts[i - 2].y + prev.y) / 2, w: (pts[i - 2].w + prev.w) / 2 };
        const m1 = i === pts.length - 1 ? cur : { x: (prev.x + cur.x) / 2, y: (prev.y + cur.y) / 2, w: (prev.w + cur.w) / 2 };
        paintSegment(m0, prev, m1, s.ink);
        if (i === pts.length - 1 && next === cur) {
          paintSegment(m1, cur, cur, s.ink);
        }
      }
    }
  }

  function layout() {
    const w = cvs.clientWidth;
    const h = cvs.clientHeight;
    if (!w || !h) return false;
    if (w === W && h === H && cvs.width) return false;
    const prevW = W || w;
    const prevH = H || h;
    if (W && H && strokes.length) {
      const sx = w / prevW;
      const sy = h / prevH;
      for (const s of strokes) {
        for (const p of s.pts) {
          p.x *= sx;
          p.y *= sy;
        }
      }
    }
    W = w;
    H = h;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    redrawAll();
    return true;
  }

  function stopAuto() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function playScratch() {
    const now = performance.now();
    if (now - lastSfx > 65) {
      lastSfx = now;
      if (host.sound) host.sound('paper');
    }
  }

  function appendPoint(stroke, x, y, w) {
    const pts = stroke.pts;
    const pt = { x, y, w };
    pts.push(pt);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (pts.length === 1) {
      paintDot(pt, stroke.ink);
    } else if (pts.length === 2) {
      paintSegment(pts[0], pts[0], pts[1], stroke.ink);
    } else {
      const p0 = pts[pts.length - 3];
      const p1 = pts[pts.length - 2];
      const p2 = pts[pts.length - 1];
      const m0 = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2, w: (p0.w + p1.w) / 2 };
      const m1 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2, w: (p1.w + p2.w) / 2 };
      paintSegment(m0, p1, m1, stroke.ink);
    }
  }

  function catmullRom(P, step) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)];
      const p1 = P[i];
      const p2 = P[i + 1];
      const p3 = P[Math.min(P.length - 1, i + 2)];
      const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const n = Math.max(2, Math.ceil(L / step));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, y]);
      }
    }
    out.push(P[P.length - 1]);
    return out;
  }

  function buildPresetStrokes(key) {
    const raw = SIGS[key] || SIGS.vanillabits;
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const s of raw) {
      for (const p of s) {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      }
    }
    const padX = Math.max(24, W * 0.11);
    const topY = H * 0.13;
    const botY = H * 0.77;
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const sc = Math.min((W - padX * 2) / spanX, (botY - topY) / spanY);
    const ox = (W - spanX * sc) / 2 - minX * sc;
    const oy = topY + ((botY - topY) - spanY * sc) / 2 - minY * sc;

    return raw.map((s) => {
      const scaled = s.map((p) => [p[0] * sc + ox, p[1] * sc + oy]);
      const dense = scaled.length > 2 ? catmullRom(scaled, 2.8) : scaled;
      const pts = [];
      let sv = 0.6;
      for (let i = 0; i < dense.length; i++) {
        const cur = dense[i];
        const prev = dense[Math.max(0, i - 1)];
        const next = dense[Math.min(dense.length - 1, i + 1)];
        const d1 = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
        const d2 = Math.hypot(next[0] - cur[0], next[1] - cur[1]);
        let bend = 0;
        if (d1 > 0.01 && d2 > 0.01) {
          const dot = ((cur[0] - prev[0]) * (next[0] - cur[0]) + (cur[1] - prev[1]) * (next[1] - cur[1])) / (d1 * d2);
          bend = Math.max(0, 1 - dot);
        }
        const edge = i < 3 || i > dense.length - 4 ? 0.35 : 1;
        const v = Math.max(0.15, (1.55 - bend * 1.6) * edge);
        sv = sv * 0.65 + v * 0.35;
        pts.push({ x: cur[0], y: cur[1], w: widthForVelocity(sv) });
      }
      return { ink: o.ink, pts };
    });
  }

  function autoSign(key) {
    stopAuto();
    layout();
    if (!W || !H) return;
    strokes = [];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const plan = buildPresetStrokes(key);

    if (host.reduced && host.reduced()) {
      strokes = plan;
      redrawAll();
      syncUi();
      return;
    }

    let si = 0;
    let pi = 0;
    let curStroke = null;
    let lastT = performance.now();
    let carry = 0;

    function tick(now) {
      raf = 0;
      if (!live || (host.active && !host.active())) return;
      const dt = Math.min(50, Math.max(4, now - lastT));
      lastT = now;
      carry += dt * 0.14;
      const count = Math.max(1, Math.floor(carry));
      carry -= count;

      for (let k = 0; k < count; k++) {
        if (si >= plan.length) {
          syncUi();
          return;
        }
        const src = plan[si];
        if (!curStroke) {
          curStroke = { ink: src.ink, pts: [] };
          strokes.push(curStroke);
          syncUi();
        }
        const p = src.pts[pi];
        appendPoint(curStroke, p.x, p.y, p.w);
        playScratch();
        pi++;
        if (pi >= src.pts.length) {
          si++;
          pi = 0;
          curStroke = null;
          break;
        }
      }
      if (si < plan.length) {
        raf = requestAnimationFrame(tick);
      } else {
        syncUi();
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function buildSvg() {
    const f = (n) => n.toFixed(1);
    const parts = [];
    for (const s of strokes) {
      const pts = s.pts;
      const fill = (INKS[s.ink] || INKS.obsidian).hex;
      if (!pts.length) continue;
      if (pts.length === 1) {
        parts.push('<circle cx="' + f(pts[0].x) + '" cy="' + f(pts[0].y) + '" r="' + f(pts[0].w * 0.5) + '" fill="' + fill + '"/>');
        continue;
      }
      const left = [];
      const right = [];
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[Math.min(pts.length - 1, i + 1)];
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const r = pts[i].w * 0.5;
        left.push([pts[i].x + nx * r, pts[i].y + ny * r]);
        right.push([pts[i].x - nx * r, pts[i].y - ny * r]);
      }
      let d = 'M' + f(left[0][0]) + ' ' + f(left[0][1]);
      for (let i = 1; i < left.length; i++) {
        d += ' L' + f(left[i][0]) + ' ' + f(left[i][1]);
      }
      for (let i = right.length - 1; i >= 0; i--) {
        d += ' L' + f(right[i][0]) + ' ' + f(right[i][1]);
      }
      d += ' Z';
      parts.push('<path d="' + d + '" fill="' + fill + '"/>');
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + Math.round(W) + ' ' + Math.round(H) + '" width="' + Math.round(W) + '" height="' + Math.round(H) + '">\n  ' + parts.join('\n  ') + '\n</svg>';
  }

  function pointerCoords(e) {
    const r = cvs.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
  }

  cvs.addEventListener('pointerdown', (e) => {
    stopAuto();
    layout();
    down = true;
    smoothVel = 0.25;
    try { cvs.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
    const p = pointerCoords(e);
    activeStroke = { ink: o.ink, pts: [], lastT: p.t };
    strokes.push(activeStroke);
    appendPoint(activeStroke, p.x, p.y, widthForVelocity(0.25));
    playScratch();
    syncUi();
  });

  cvs.addEventListener('pointermove', (e) => {
    if (!down || !activeStroke) return;
    const p = pointerCoords(e);
    const prev = activeStroke.pts[activeStroke.pts.length - 1];
    const dist = Math.hypot(p.x - prev.x, p.y - prev.y);
    if (dist < 1.5) return;
    const dt = Math.max(4, p.t - activeStroke.lastT);
    activeStroke.lastT = p.t;
    const vel = dist / dt;
    smoothVel = smoothVel * 0.7 + vel * 0.3;
    appendPoint(activeStroke, p.x, p.y, widthForVelocity(smoothVel));
    playScratch();
  });

  function endStroke() {
    down = false;
    activeStroke = null;
  }
  cvs.addEventListener('pointerup', endStroke);
  cvs.addEventListener('pointercancel', endStroke);

  wrap.addEventListener('click', (e) => {
    const autoBtn = e.target.closest('[data-ink-auto]');
    if (autoBtn && wrap.contains(autoBtn)) {
      if (host.sound) host.sound('click');
      autoSign(autoBtn.dataset.inkAuto);
      return;
    }
    const actBtn = e.target.closest('[data-ink-act]');
    if (!actBtn || !wrap.contains(actBtn)) return;
    const act = actBtn.dataset.inkAct;
    if (act === 'undo') {
      stopAuto();
      strokes.pop();
      redrawAll();
      syncUi();
      if (host.sound) host.sound('click');
    } else if (act === 'clear') {
      stopAuto();
      strokes = [];
      redrawAll();
      syncUi();
      if (host.sound) host.sound('clear');
    } else if (act === 'copy' && strokes.length) {
      const svg = buildSvg();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(svg).catch(() => {});
      }
      if (host.toast) host.toast('SVG signature copied to clipboard');
      else {
        const orig = actBtn.textContent;
        actBtn.textContent = 'Copied!';
        setTimeout(() => { actBtn.textContent = orig; }, 1400);
      }
      if (host.sound) host.sound('click');
    } else if (act === 'download' && strokes.length) {
      const svg = buildSvg();
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'signature.svg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (host.toast) host.toast('Downloaded signature.svg');
      if (host.sound) host.sound('click');
    }
  });

  return {
    activate() {
      live = true;
      layout();
      syncUi();
      if (!ro) {
        ro = new ResizeObserver(() => {
          if (!live || (host.active && !host.active())) return;
          layout();
        });
        ro.observe(cvs);
      }
    },
    deactivate() {
      live = false;
      down = false;
      activeStroke = null;
      stopAuto();
      if (ro) {
        ro.disconnect();
        ro = null;
      }
    },
    setOptions(patch) {
      Object.assign(o, patch);
      card.dataset.ink = o.ink;
      card.dataset.guide = o.guide ? 'on' : 'off';
      syncUi();
    },
    clear() {
      stopAuto();
      strokes = [];
      redrawAll();
      syncUi();
    },
  };
}

export async function init(root, ctx) {
  const wrap = root.querySelector('.bt-ink-wrap');
  const strokesEl = root.querySelector('#ink-strokes');
  const nibSl = root.querySelector('#ink-nib');
  const taperSl = root.querySelector('#ink-taper');
  const colorBtns = [...root.querySelectorAll('#ink-color .pill-opt')];
  const guideSw = root.querySelector('#ink-guide');
  const resetBtn = root.querySelector('[data-reset="ink-signature-pad"]');
  const codeEl = root.querySelector('#code-ink-pad');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const DEF = { ink: 'obsidian', nib: 3.0, taper: 0.65, guide: true };
  let ink = DEF.ink;

  const engine = vbInkEngine(wrap, { ...DEF }, {
    active: () => ctx.isActive(),
    reduced: () => ctx.reducedMotion(),
    stat: (n) => { strokesEl.textContent = String(n); },
    toast: (msg) => ctx.showToast?.(msg),
    sound(kind) {
      if (kind === 'paper') ctx.sfx?.paper?.();
      else if (kind === 'clear') ctx.sfx?.clink?.();
      else ctx.sfx?.up?.();
    },
  });

  const num = (el, fallback) => {
    const val = parseFloat(el.value);
    return Number.isFinite(val) ? val : fallback;
  };

  function update() {
    const nib = num(nibSl, DEF.nib);
    const taper = num(taperSl, DEF.taper);
    const guide = guideSw.checked;
    engine.setOptions({ ink, nib, taper, guide });
    ctx.setReset(ink !== DEF.ink || Math.abs(nib - DEF.nib) > 0.01 || Math.abs(taper - DEF.taper) > 0.01 || !guide);

    const raw = `${padMarkup(false, ink, guide)}

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
${vbInkAudio.toString()}

${vbInkEngine.toString()}

const wrap = document.querySelector('.bt-ink-wrap');
const audio = vbInkAudio();
wrap.addEventListener('pointerdown', audio.unlock);

const pad = vbInkEngine(wrap, {
  ink: '${ink}',
  nib: ${nib.toFixed(2)},
  taper: ${taper.toFixed(2)},
  guide: ${guide},
}, {
  active: () => !document.hidden,
  reduced: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  sound(kind) {
    if (kind === 'paper') audio.scratch();
  },
});

pad.activate();
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  nibSl.addEventListener('input', update);
  taperSl.addEventListener('input', update);
  guideSw.addEventListener('change', update);
  colorBtns.forEach((b) => b.addEventListener('click', () => {
    colorBtns.forEach((x) => x.classList.toggle('active', x === b));
    ink = b.dataset.ink;
    ctx.sfx?.up?.();
    update();
  }));
  resetBtn.addEventListener('click', () => {
    nibSl.value = DEF.nib;
    taperSl.value = DEF.taper;
    guideSw.checked = DEF.guide;
    ink = DEF.ink;
    colorBtns.forEach((x) => x.classList.toggle('active', x.dataset.ink === DEF.ink));
    engine.clear();
    update();
  });

  update();
  return {
    onActivate() { engine.activate(); },
    onDeactivate() { engine.deactivate(); },
  };
}
