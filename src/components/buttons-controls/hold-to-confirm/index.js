export const meta = {
  id: 'hold-to-confirm',
  label: 'Hold to Confirm',
  category: 'buttons-controls',
  keywords: 'hold confirm long press button wipe destructive',
  filename: 'hold-to-confirm.html',
};

export const template = `
  <div class="doc-header">
    <h1>Hold to Confirm</h1>
    <p>Press-and-hold confirmation button with a clip-path monochrome polarity wipe that inverts text color precisely as the fill bar crosses each glyph.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>
  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <div class="vb-hold-wrap">
          <button type="button" class="vb-hold-btn" id="demo-hold" data-dir="right">
            <span class="vb-hold-fill" aria-hidden="true"></span>
            <span class="vb-hold-label" id="hold-lbl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg><span>Hold to Delete</span></span>
            <span class="vb-hold-label-inv" id="hold-lbl-inv" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg><span>Hold to Delete</span></span>
          </button>
          <div class="vb-hold-meter">
            <div class="vb-hold-bar"><span id="hold-bar-fill"></span></div>
            <div class="vb-hold-status"><span id="hold-status" aria-live="polite">Hold 1.2s · Pointer or Space</span><span id="hold-pct">0%</span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="hold-to-confirm" disabled>Reset</button></div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="hold-dur" label="Hold Duration" min="500" max="2400" step="100" value="1200" unit="ms"></elastic-slider>
          <elastic-slider id="hold-scale" label="Press Scale" min="0.9" max="1" step="0.01" value="0.96"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Fill Direction</span>
            <div class="pill-set" id="hold-dir">
              <button type="button" class="pill-opt active" data-val="right">Left → Right</button>
              <button type="button" class="pill-opt" data-val="up">Bottom → Up</button>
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
            <tr><td class="prop-name">holdDuration</td><td class="prop-type">number</td><td class="prop-def">1200</td><td>Milliseconds required to complete confirmation.</td></tr>
            <tr><td class="prop-name">direction</td><td class="prop-type">'right' | 'up'</td><td class="prop-def">'right'</td><td>Wipe axis for both the fill bar and inverted text clip-path.</td></tr>
            <tr><td class="prop-name">pressScale</td><td class="prop-type">number</td><td class="prop-def">0.96</td><td>Tactile squash scale while holding.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>hold-to-confirm.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-hold">Copy code</button></div>
      <pre><code id="code-hold"></code></pre>
    </div>
  </div>
`;

const TRASH_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';

export async function init(root, ctx) {
  const holdBtn = root.querySelector('#demo-hold');
  const holdLbl = root.querySelector('#hold-lbl span');
  const holdLblInv = root.querySelector('#hold-lbl-inv span');
  const holdStatus = root.querySelector('#hold-status');
  const holdPct = root.querySelector('#hold-pct');
  const holdBar = root.querySelector('#hold-bar-fill');
  const holdCode = root.querySelector('#code-hold');
  const holdDur = root.querySelector('#hold-dur');
  const holdScale = root.querySelector('#hold-scale');
  const dirBtns = [...root.querySelectorAll('#hold-dir .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="hold-to-confirm"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let holdDirVal = 'right', holdRaf = 0, holdStart = 0, holdP = 0, holdActive = false, holdDoneTimer = 0;

  function setHoldProgress(p) {
    holdP = Math.max(0, Math.min(1, p));
    holdBtn.style.setProperty('--hold-p', holdP.toFixed(4));
    if (holdBar) holdBar.style.transform = `scaleX(${holdP.toFixed(4)})`;
    if (holdPct) holdPct.textContent = `${Math.round(holdP * 100)}%`;
  }

  function tickHold(now) {
    if (holdActive) {
      const p = (now - holdStart) / holdDur.value;
      if (p >= 1) {
        holdActive = false;
        holdBtn.classList.remove('holding');
        setHoldProgress(1);
        holdLbl.textContent = 'Confirmed ✓';
        holdLblInv.textContent = 'Confirmed ✓';
        holdStatus.textContent = 'Action confirmed · resetting';
        clearTimeout(holdDoneTimer);
        holdDoneTimer = setTimeout(() => {
          holdDoneTimer = 0;
          setHoldProgress(0);
          holdLbl.textContent = 'Hold to Delete';
          holdLblInv.textContent = 'Hold to Delete';
          holdStatus.textContent = `Hold ${(holdDur.value / 1000).toFixed(1)}s · Pointer or Space`;
        }, 1400);
        holdRaf = 0;
        return;
      }
      setHoldProgress(p);
      holdRaf = requestAnimationFrame(tickHold);
    } else if (holdP > 0) {
      const next = holdP - 0.09;
      setHoldProgress(next);
      holdRaf = next > 0 ? requestAnimationFrame(tickHold) : 0;
    } else {
      holdRaf = 0;
    }
  }

  function startHold() {
    clearTimeout(holdDoneTimer);
    holdDoneTimer = 0;
    holdLbl.textContent = 'Hold to Delete';
    holdLblInv.textContent = 'Hold to Delete';
    holdActive = true;
    holdBtn.classList.add('holding');
    holdStart = performance.now() - holdP * holdDur.value;
    holdStatus.textContent = 'Keep holding...';
    if (!holdRaf) holdRaf = requestAnimationFrame(tickHold);
  }

  function cancelHold() {
    if (!holdActive) return;
    holdActive = false;
    holdBtn.classList.remove('holding');
    holdStatus.textContent = 'Released early · hold to confirm';
    if (!holdRaf) holdRaf = requestAnimationFrame(tickHold);
  }

  holdBtn.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; startHold(); });
  holdBtn.addEventListener('pointerup', cancelHold);
  holdBtn.addEventListener('pointerleave', cancelHold);
  holdBtn.addEventListener('pointercancel', cancelHold);
  holdBtn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHold(); } });
  holdBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') cancelHold(); });
  holdBtn.addEventListener('blur', cancelHold);

  function updateHold() {
    holdBtn.dataset.dir = holdDirVal;
    holdBtn.style.setProperty('--hold-scale', String(holdScale.value));
    if (!holdActive && holdP === 0) holdStatus.textContent = `Hold ${(holdDur.value / 1000).toFixed(1)}s · Pointer or Space`;
    ctx.setReset(holdDur.value !== 1200 || holdScale.value !== 0.96 || holdDirVal !== 'right');

    const raw = `<div class="vb-hold-wrap">
  <button type="button" class="vb-hold-btn" data-dir="${holdDirVal}" style="--hold-scale:${holdScale.value}">
    <span class="vb-hold-fill" aria-hidden="true"></span>
    <span class="vb-hold-label">${TRASH_SVG}<span>Hold to Delete</span></span>
    <span class="vb-hold-label-inv" aria-hidden="true">${TRASH_SVG}<span>Hold to Delete</span></span>
  </button>
  <div class="vb-hold-meter">
    <div class="vb-hold-bar"><span class="vb-hold-bar-fill"></span></div>
    <div class="vb-hold-status">
      <span class="vb-hold-status-text" aria-live="polite">Hold ${(holdDur.value / 1000).toFixed(1)}s · Pointer or Space</span>
      <span class="vb-hold-pct">0%</span>
    </div>
  </div>
</div>

<style>
:root {
  --ink: #fafafa;
  --bg: #0b0c0f;
  --border: rgba(255, 255, 255, 0.14);
  --dim: #71717a;
  --font-sans: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
${standaloneCss}
</style>

<script>
(() => {
  const DURATION = ${holdDur.value};
  const btn = document.querySelector('.vb-hold-btn');
  const lbl = btn.querySelector('.vb-hold-label span');
  const lblInv = btn.querySelector('.vb-hold-label-inv span');
  const status = document.querySelector('.vb-hold-status-text');
  const pct = document.querySelector('.vb-hold-pct');
  const bar = document.querySelector('.vb-hold-bar-fill');
  let raf = 0, start = 0, progress = 0, holding = false, doneTimer = 0;

  function setProgress(p) {
    progress = Math.max(0, Math.min(1, p));
    btn.style.setProperty('--hold-p', progress.toFixed(4));
    bar.style.transform = \`scaleX(\${progress.toFixed(4)})\`;
    pct.textContent = \`\${Math.round(progress * 100)}%\`;
  }
  function tick(now) {
    if (holding) {
      const p = (now - start) / DURATION;
      if (p >= 1) {
        holding = false;
        btn.classList.remove('holding');
        setProgress(1);
        lbl.textContent = 'Confirmed ✓';
        lblInv.textContent = 'Confirmed ✓';
        status.textContent = 'Action confirmed · resetting';
        clearTimeout(doneTimer);
        doneTimer = setTimeout(() => {
          setProgress(0);
          lbl.textContent = 'Hold to Delete';
          lblInv.textContent = 'Hold to Delete';
          status.textContent = \`Hold \${(DURATION / 1000).toFixed(1)}s · Pointer or Space\`;
        }, 1400);
        raf = 0;
        return;
      }
      setProgress(p);
      raf = requestAnimationFrame(tick);
    } else if (progress > 0) {
      const next = progress - 0.09;
      setProgress(next);
      raf = next > 0 ? requestAnimationFrame(tick) : 0;
    } else {
      raf = 0;
    }
  }
  function startHold() {
    clearTimeout(doneTimer);
    lbl.textContent = 'Hold to Delete';
    lblInv.textContent = 'Hold to Delete';
    holding = true;
    btn.classList.add('holding');
    start = performance.now() - progress * DURATION;
    status.textContent = 'Keep holding...';
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function cancelHold() {
    if (!holding) return;
    holding = false;
    btn.classList.remove('holding');
    status.textContent = 'Released early · hold to confirm';
    if (!raf) raf = requestAnimationFrame(tick);
  }
  btn.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; startHold(); });
  btn.addEventListener('pointerup', cancelHold);
  btn.addEventListener('pointerleave', cancelHold);
  btn.addEventListener('pointercancel', cancelHold);
  btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHold(); } });
  btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') cancelHold(); });
  btn.addEventListener('blur', cancelHold);
})();
<\/script>`;
    ctx.setCode(holdCode, raw);
  }

  [holdDur, holdScale].forEach(el => el.addEventListener('input', updateHold));
  dirBtns.forEach(b => b.addEventListener('click', () => {
    dirBtns.forEach(x => x.classList.toggle('active', x === b));
    holdDirVal = b.dataset.val;
    updateHold();
  }));
  resetBtn.addEventListener('click', () => {
    holdDur.value = 1200;
    holdScale.value = 0.96;
    holdDirVal = 'right';
    dirBtns.forEach(x => x.classList.toggle('active', x.dataset.val === 'right'));
    updateHold();
  });
  updateHold();

  return {
    onActivate() {},
    onDeactivate() {
      holdActive = false;
      cancelAnimationFrame(holdRaf);
      holdRaf = 0;
      clearTimeout(holdDoneTimer);
      holdDoneTimer = 0;
      holdBtn.classList.remove('holding');
      setHoldProgress(0);
      holdLbl.textContent = 'Hold to Delete';
      holdLblInv.textContent = 'Hold to Delete';
      holdStatus.textContent = `Hold ${(holdDur.value / 1000).toFixed(1)}s · Pointer or Space`;
    },
  };
}
