export const meta = {
  id: 'tear-off-ticket',
  label: 'Tear-Off Ticket',
  category: 'cards-tactile',
  keywords: 'buttoned tear off ticket perforated stub rip paper noise voucher',
  filename: 'tear-off-ticket.html',
};

const STYLES = {
  studio: {
    kicker: 'STUDIO PASS',
    serial: 'NO. 047',
    title: 'VANILLABITS LAB',
    sub: 'All-Access Tactile Craft Session · Main Floor',
    cells: [
      ['DATE', '31 DEC 26'],
      ['STUDIO', 'HALL 04'],
      ['TIER', 'FOUNDER'],
    ],
    bcode: 'VB-0047-STUDIO',
    stubCode: 'NO. 047',
    stubHint: 'Pull down to rip',
    sealTop: 'ADMITTED',
    sealSub: 'VALIDATED',
  },
  boarding: {
    kicker: 'BOARDING PASS',
    serial: 'FLT VB-402',
    title: 'KOC → TYO',
    sub: 'Direct Express · Cabin Class Buttoned',
    cells: [
      ['GATE', 'B04'],
      ['SEAT', '12A'],
      ['ZONE', 'GRP 01'],
    ],
    bcode: 'KOC-TYO-402-12A',
    stubCode: '12A · B04',
    stubHint: 'Tear stub at gate',
    sealTop: 'BOARDED',
    sealSub: 'VALIDATED',
  },
  raffle: {
    kicker: 'RAFFLE VOUCHER',
    serial: 'LOT #0819',
    title: 'GOLDEN EDITION',
    sub: 'Keep Main Stub · Present For Prize Claim',
    cells: [
      ['DRAW', '20:00 UTC'],
      ['SERIES', 'A-2026'],
      ['ENTRY', 'VERIFIED'],
    ],
    bcode: 'LOT-0819-SERIES-A',
    stubCode: '#0819',
    stubHint: 'Rip to enter draw',
    sealTop: 'VALIDATED',
    sealSub: 'ENTRY LOGGED',
  },
};

function ticketMarkup(demo, stock, styleKey) {
  const d = STYLES[styleKey] || STYLES.studio;
  const tid = demo ? ' id="tot-ticket"' : '';
  const sid = demo ? ' id="tot-stub"' : '';
  const fid = demo ? ' id="tot-fill"' : '';
  const pid = demo ? ' id="tot-pct"' : '';
  const rid = demo ? ' id="tot-reissue"' : '';
  return `<div class="bt-tot-wrap">
  <div class="bt-tot-stage">
    <div class="bt-tot-ticket"${tid} data-stock="${stock}" data-style="${styleKey}">
      <div class="bt-tot-body">
        <div class="bt-tot-head">
          <span class="bt-tot-kicker" data-tot="kicker">${d.kicker}</span>
          <span class="bt-tot-serial" data-tot="serial">${d.serial}</span>
        </div>
        <div class="bt-tot-title" data-tot="title">${d.title}</div>
        <div class="bt-tot-sub" data-tot="sub">${d.sub}</div>
        <div class="bt-tot-meta">
          <div class="bt-tot-cell"><span data-tot="l0">${d.cells[0][0]}</span><strong data-tot="v0">${d.cells[0][1]}</strong></div>
          <div class="bt-tot-cell"><span data-tot="l1">${d.cells[1][0]}</span><strong data-tot="v1">${d.cells[1][1]}</strong></div>
          <div class="bt-tot-cell"><span data-tot="l2">${d.cells[2][0]}</span><strong data-tot="v2">${d.cells[2][1]}</strong></div>
        </div>
        <div class="bt-tot-barcode">
          <div class="bt-tot-bars" aria-hidden="true"></div>
          <span class="bt-tot-bcode" data-tot="bcode">${d.bcode}</span>
        </div>
        <div class="bt-tot-seal" aria-hidden="true">
          <strong data-tot="sealTop">${d.sealTop}</strong>
          <span data-tot="sealSub">${d.sealSub}</span>
        </div>
      </div>

      <div class="bt-tot-stub"${sid} role="button" tabindex="0" aria-label="Drag down or press Enter to tear off stub">
        <svg class="bt-tot-perf" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true">
          <line class="bt-tot-perf-dots" x1="3" y1="0" x2="3" y2="100" />
          <line class="bt-tot-perf-cut" x1="3" y1="0" x2="3" y2="100" pathLength="100" />
        </svg>
        <div class="bt-tot-grip" aria-hidden="true">
          <span class="bt-tot-grip-dots"><i></i><i></i><i></i><i></i><i></i><i></i></span>
          <span>TEAR</span>
        </div>
        <div class="bt-tot-stub-code" data-tot="stubCode">${d.stubCode}</div>
        <div class="bt-tot-stub-hint" data-tot="stubHint">${d.stubHint}</div>
        <div class="bt-tot-stub-meter" aria-hidden="true"><i></i></div>
      </div>
    </div>
  </div>
  <div class="bt-tot-bar">
    <div class="bt-tot-track"><div class="bt-tot-fill"${fid}></div></div>
    <span class="bt-tot-pct"${pid}>0%</span>
    <button type="button" class="bt-tot-reissue"${rid}>Re-issue Ticket</button>
  </div>
</div>`;
}

export const template = `
      <div class="doc-header">
        <h1>Tear-Off Ticket</h1>
        <p>Cotton-cardstock pass with a scalloped vertical perforation seam, progressive drag-to-rip paper physics, filtered paper-tear noise bursts, gravity stub detachment, and an embossed vermilion validation seal.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage" data-stage-theme="light">
            ${ticketMarkup(true, 'cream', 'studio')}
            <div class="stage-foot">
              <span>Grab the perforated stub and drag downward (or press Enter / Space) to rip cleanly.</span>
              <span class="stage-badge">Ticket: <strong id="tot-status">Intact</strong></span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="tear-off-ticket" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="tot-resist" label="Tear Resistance" min="60" max="160" step="5" value="110" unit="px"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Paper Stock</span>
                <div class="pill-set" id="tot-stock">
                  <button type="button" class="pill-opt active" data-stock="cream">Cream</button>
                  <button type="button" class="pill-opt" data-stock="kraft">Kraft</button>
                  <button type="button" class="pill-opt" data-stock="graphite">Graphite</button>
                </div>
              </div>
              <div class="seg-ctrl">
                <span class="ctrl-label">Stub Style</span>
                <div class="pill-set" id="tot-style">
                  <button type="button" class="pill-opt active" data-style="studio">Studio Pass</button>
                  <button type="button" class="pill-opt" data-style="boarding">Boarding</button>
                  <button type="button" class="pill-opt" data-style="raffle">Raffle</button>
                </div>
              </div>
              <label class="switch-ctrl"><input type="checkbox" id="tot-audio" checked><span class="switch-track"></span><span>Paper Audio</span></label>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">stock</td><td class="prop-type">'cream' | 'kraft' | 'graphite'</td><td class="prop-def">'cream'</td><td>Cotton cardstock paper color and ink contrast palette.</td></tr>
                <tr><td class="prop-name">resistance</td><td class="prop-type">number</td><td class="prop-def">110</td><td>Pointer drag distance in CSS pixels required to reach a full 100% rip.</td></tr>
                <tr><td class="prop-name">stubStyle</td><td class="prop-type">'studio' | 'boarding' | 'raffle'</td><td class="prop-def">'studio'</td><td>Ticket copy, metadata grid, and validation seal preset.</td></tr>
                <tr><td class="prop-name">paperAudio</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Synthesizes filtered paper-fiber rip bursts and rubber stamp thump.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>tear-off-ticket.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-tear-ticket">Copy code</button></div>
          <pre><code id="code-tear-ticket"></code></pre>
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

function vbTearAudio() {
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
    rip(pitch) {
      const a = ready();
      if (!a) return;
      const len = 0.038;
      const size = Math.max(1, Math.floor(a.sampleRate * len));
      const buf = a.createBuffer(1, size, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 2.2);
      const src = a.createBufferSource();
      const flt = a.createBiquadFilter();
      const g = a.createGain();
      src.buffer = buf;
      flt.type = 'bandpass';
      flt.frequency.value = pitch;
      flt.Q.value = 1.6;
      g.gain.value = 0.14;
      src.connect(flt);
      flt.connect(g);
      g.connect(a.destination);
      src.start();
    },
    stamp() {
      const a = ready();
      if (!a) return;
      const t = a.currentTime;
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(120, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.28, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + 0.15);
    },
  };
}

function vbTearEngine(wrap, opts, host) {
  const ticket = wrap.querySelector('.bt-tot-ticket');
  const stub = wrap.querySelector('.bt-tot-stub');
  const fillEl = wrap.querySelector('.bt-tot-fill');
  const pctEl = wrap.querySelector('.bt-tot-pct');
  const reissueBtn = wrap.querySelector('.bt-tot-reissue');
  const o = Object.assign({ resistance: 110, audio: true }, opts);

  let rip = 0;
  let baseRip = 0;
  let torn = false;
  let pulling = false;
  let startX = 0;
  let startY = 0;
  let lastNotch = 0;
  let raf = 0;
  let reissueTimer = 0;
  let stampTimer = 0;

  function setRip(val) {
    rip = Math.max(0, Math.min(1, val));
    ticket.style.setProperty('--rip', rip.toFixed(4));
    const pct = Math.round(rip * 100);
    if (fillEl) fillEl.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
    const notch = Math.floor(rip * 12);
    if (notch > lastNotch && o.audio && host.sound) {
      host.sound('rip', rip);
    }
    lastNotch = notch;
    if (host.onState) {
      host.onState(torn ? 'Validated' : rip > 0.02 ? 'Tearing (' + pct + '%)' : 'Intact');
    }
  }

  function finishTear() {
    if (torn) return;
    torn = true;
    pulling = false;
    setRip(1);
    ticket.classList.remove('is-pulling', 'is-reissued');
    ticket.classList.add('is-torn');
    if (host.onState) host.onState('Validated');
    if (o.audio && host.sound) {
      host.sound('detach', 1);
      if (stampTimer) clearTimeout(stampTimer);
      stampTimer = window.setTimeout(() => {
        stampTimer = 0;
        if (!host.active || host.active()) host.sound('stamp', 1);
      }, host.reduced && host.reduced() ? 0 : 120);
    }
  }

  function cancelAnim() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function animateFullRip() {
    if (torn || raf) return;
    if (host.reduced && host.reduced()) {
      finishTear();
      return;
    }
    const from = rip;
    const t0 = performance.now();
    const dur = Math.max(220, (1 - from) * 440);
    function tick(now) {
      raf = 0;
      if (host.active && !host.active()) return;
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 2);
      setRip(from + (1 - from) * ease);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        finishTear();
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function reissue() {
    cancelAnim();
    if (reissueTimer) { clearTimeout(reissueTimer); reissueTimer = 0; }
    if (stampTimer) { clearTimeout(stampTimer); stampTimer = 0; }
    torn = false;
    pulling = false;
    baseRip = 0;
    lastNotch = 0;
    ticket.classList.remove('is-torn', 'is-pulling', 'is-reissued');
    void ticket.offsetWidth;
    ticket.classList.add('is-reissued');
    setRip(0);
    if (o.audio && host.sound) host.sound('reissue', 0);
    reissueTimer = window.setTimeout(() => {
      reissueTimer = 0;
      ticket.classList.remove('is-reissued');
    }, 340);
  }

  stub.addEventListener('pointerdown', (e) => {
    if (torn) return;
    cancelAnim();
    pulling = true;
    startX = e.clientX;
    startY = e.clientY;
    baseRip = rip;
    ticket.classList.add('is-pulling');
    try { stub.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
  });

  stub.addEventListener('pointermove', (e) => {
    if (!pulling || torn) return;
    const dx = Math.max(0, e.clientX - startX);
    const dy = Math.max(0, e.clientY - startY);
    const dist = dy * 0.88 + dx * 0.52;
    const next = Math.max(baseRip, baseRip + dist / Math.max(40, o.resistance));
    setRip(next);
    if (next >= 0.96) finishTear();
  });

  function endPull() {
    if (!pulling) return;
    pulling = false;
    ticket.classList.remove('is-pulling');
    baseRip = rip;
    if (rip >= 0.86) animateFullRip();
  }

  stub.addEventListener('pointerup', endPull);
  stub.addEventListener('pointercancel', endPull);

  stub.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (torn) reissue();
      else animateFullRip();
    }
  });

  if (reissueBtn) reissueBtn.addEventListener('click', reissue);

  setRip(0);

  return {
    setOptions(patch) {
      Object.assign(o, patch);
    },
    reissue,
    cleanup() {
      cancelAnim();
      pulling = false;
      ticket.classList.remove('is-pulling');
      if (reissueTimer) { clearTimeout(reissueTimer); reissueTimer = 0; }
      if (stampTimer) { clearTimeout(stampTimer); stampTimer = 0; }
    },
  };
}

export async function init(root, ctx) {
  const wrap = root.querySelector('.bt-tot-wrap');
  const ticket = root.querySelector('#tot-ticket');
  const statusEl = root.querySelector('#tot-status');
  const resistSl = root.querySelector('#tot-resist');
  const stockBtns = [...root.querySelectorAll('#tot-stock .pill-opt')];
  const styleBtns = [...root.querySelectorAll('#tot-style .pill-opt')];
  const audioSw = root.querySelector('#tot-audio');
  const resetBtn = root.querySelector('[data-reset="tear-off-ticket"]');
  const codeEl = root.querySelector('#code-tear-ticket');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const DEF = { stock: 'cream', style: 'studio', resistance: 110, audio: true };
  let stock = DEF.stock;
  let styleKey = DEF.style;

  const engine = vbTearEngine(wrap, { resistance: DEF.resistance, audio: DEF.audio }, {
    active: () => ctx.isActive(),
    reduced: () => ctx.reducedMotion(),
    onState: (label) => { statusEl.textContent = label; },
    sound(kind, progress) {
      if (kind === 'rip') {
        ctx.sfx?.paper?.();
        ctx.sfx?.tick?.(0, 0.08, 3000 + progress * 1800 + Math.random() * 500, 0.022);
      } else if (kind === 'detach') {
        ctx.sfx?.paper?.();
        ctx.sfx?.tick?.(0, 0.16, 4600, 0.045);
      } else if (kind === 'stamp') {
        ctx.sfx?.stamp?.();
      } else if (kind === 'reissue') {
        ctx.sfx?.clink?.();
      }
    },
  });

  function applyStyleCopy(key) {
    const d = STYLES[key] || STYLES.studio;
    const set = (k, val) => {
      const el = ticket.querySelector(`[data-tot="${k}"]`);
      if (el) el.textContent = val;
    };
    set('kicker', d.kicker);
    set('serial', d.serial);
    set('title', d.title);
    set('sub', d.sub);
    set('l0', d.cells[0][0]); set('v0', d.cells[0][1]);
    set('l1', d.cells[1][0]); set('v1', d.cells[1][1]);
    set('l2', d.cells[2][0]); set('v2', d.cells[2][1]);
    set('bcode', d.bcode);
    set('stubCode', d.stubCode);
    set('stubHint', d.stubHint);
    set('sealTop', d.sealTop);
    set('sealSub', d.sealSub);
  }

  function update() {
    const resistance = Math.round(parseFloat(resistSl.value)) || DEF.resistance;
    const audio = audioSw.checked;
    ticket.dataset.stock = stock;
    ticket.dataset.style = styleKey;
    applyStyleCopy(styleKey);
    engine.setOptions({ resistance, audio });
    ctx.setReset(stock !== DEF.stock || styleKey !== DEF.style || resistance !== DEF.resistance || !audio);

    const raw = `${ticketMarkup(false, stock, styleKey)}

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
${vbTearAudio.toString()}

${vbTearEngine.toString()}

const wrap = document.querySelector('.bt-tot-wrap');
const audio = vbTearAudio();
wrap.addEventListener('pointerdown', audio.unlock);

vbTearEngine(wrap, {
  resistance: ${resistance},
  audio: ${audio},
}, {
  active: () => !document.hidden,
  reduced: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  sound(kind, progress) {
    if (kind === 'rip' || kind === 'detach') {
      audio.rip(3000 + progress * 1800 + Math.random() * 500);
    } else if (kind === 'stamp') {
      audio.stamp();
    }
  },
});
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  resistSl.addEventListener('input', update);
  audioSw.addEventListener('change', update);
  stockBtns.forEach((b) => b.addEventListener('click', () => {
    stockBtns.forEach((x) => x.classList.toggle('active', x === b));
    stock = b.dataset.stock;
    ctx.sfx?.up?.();
    update();
  }));
  styleBtns.forEach((b) => b.addEventListener('click', () => {
    styleBtns.forEach((x) => x.classList.toggle('active', x === b));
    styleKey = b.dataset.style;
    ctx.sfx?.up?.();
    update();
  }));
  resetBtn.addEventListener('click', () => {
    resistSl.value = DEF.resistance;
    audioSw.checked = DEF.audio;
    stock = DEF.stock;
    styleKey = DEF.style;
    stockBtns.forEach((x) => x.classList.toggle('active', x.dataset.stock === DEF.stock));
    styleBtns.forEach((x) => x.classList.toggle('active', x.dataset.style === DEF.style));
    engine.reissue();
    update();
  });

  update();
  return {
    onActivate() {},
    onDeactivate() {
      engine.cleanup();
    },
  };
}
