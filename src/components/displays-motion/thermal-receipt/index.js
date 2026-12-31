export const meta = {
  id: 'thermal-receipt',
  label: 'Thermal Receipt',
  category: 'displays-motion',
  keywords: 'buttoned thermal receipt printer paper tear stepper barcode monospace',
  filename: 'thermal-receipt.html',
};

const ROWS = [
  ['VANILLABITS PRESS', '#3042'],
  ['KOCHI · 31 DEC 2026', '07:05'],
  '---',
  ['01 FLIP-DOT MATRIX', '0 KB'],
  ['02 POSTAGE STAMPS', '0 KB'],
  ['03 ANALOG VU METER', '0 KB'],
  ['04 ROTARY ENCODER', '0 KB'],
  '---',
  ['TOTAL DEPS', '0.00'],
];

export const template = `
<div class="doc-header">
  <h1>Thermal Receipt</h1>
  <p>Extruded desktop printer slot that feeds a serrated-edge monospace receipt line-by-line with stepper-motor audio, deterministic SVG barcode, and a tactile tear-off interaction.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>

<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage" data-stage-theme="light">
      <div class="bt-printer" id="demo-printer" data-tint="cream">
        <div class="bt-printer-head">
          <div class="bt-printer-top">
            <span class="bt-printer-model">VB-80 THERMAL</span>
            <span class="bt-printer-led" id="pr-led"></span>
          </div>
          <div class="bt-printer-slot" aria-hidden="true"></div>
        </div>
        <div class="bt-receipt-well">
          <div class="bt-receipt-paper" id="pr-paper">
            <div class="bt-rc-lines" id="pr-lines"></div>
            <svg class="bt-rc-barcode" id="pr-barcode" viewBox="0 0 180 34" aria-hidden="true"></svg>
          </div>
        </div>
        <div class="bt-printer-actions">
          <button type="button" class="bt-key bt-key-hot" id="pr-print">Print Slip</button>
          <button type="button" class="bt-key" id="pr-tear">Tear Off</button>
        </div>
      </div>
      <div class="stage-foot">
        <span>Press Print Slip to feed lines with stepper audio, then Tear Off to detach.</span>
        <span class="stage-badge">Slip: <strong id="pr-status">Ready</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <button type="button" class="reset-btn" data-reset="thermal-receipt" disabled>Reset</button>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="pr-speed" label="Line Feed Cadence" min="45" max="150" step="15" value="90" unit="ms"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Paper Tint</span>
          <div class="pill-set" id="pr-tint">
            <button type="button" class="pill-opt active" data-tint="cream">Thermal Cream</button>
            <button type="button" class="pill-opt" data-tint="white">Bright White</button>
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
          <tr><td class="prop-name">feedMs</td><td class="prop-type">number</td><td class="prop-def">90</td><td>Base delay in ms per thermal line with slight motor jitter.</td></tr>
          <tr><td class="prop-name">data-tint</td><td class="prop-type">'cream' | 'white'</td><td class="prop-def">'cream'</td><td>Thermal slip paper tone with serrated conic-gradient bottom teeth.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-receipt">Copy code</button></div>
    <pre><code id="code-receipt"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const printer = root.querySelector('#demo-printer');
  const paper = root.querySelector('#pr-paper');
  const linesEl = root.querySelector('#pr-lines');
  const barcode = root.querySelector('#pr-barcode');
  const led = root.querySelector('#pr-led');
  const statusEl = root.querySelector('#pr-status');
  const speedSlider = root.querySelector('#pr-speed');
  const printBtn = root.querySelector('#pr-print');
  const tearBtn = root.querySelector('#pr-tear');
  const tintBtns = Array.from(root.querySelectorAll('#pr-tint .pill-opt'));
  const resetBtn = root.querySelector('[data-reset="thermal-receipt"]');
  const codeEl = root.querySelector('#code-receipt');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let tint = 'cream';
  let timers = [];
  let orderNo = 3042;

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function appendLine(row, idx, total) {
    const div = document.createElement('div');
    if (row === '---') {
      div.className = 'bt-rc-line div';
    } else {
      div.className = `bt-rc-line${idx === total - 1 ? ' tot' : ''}`;
      div.innerHTML = `<span>${row[0]}</span><span>${row[1]}</span>`;
    }
    linesEl.appendChild(div);
  }

  function drawBarcode(seed) {
    barcode.innerHTML = '';
    let x = 6;
    for (let i = 0; i < 42 && x < 172; i++) {
      const w = ((seed * (i + 7) * 31) % 3) + 1;
      if (i % 2 === 0) {
        const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        r.setAttribute('x', String(x));
        r.setAttribute('y', '2');
        r.setAttribute('width', String(w));
        r.setAttribute('height', '28');
        r.setAttribute('fill', '#24262b');
        barcode.appendChild(r);
      }
      x += w + 1.4;
    }
  }

  function printSlip(sound = true, instant = false) {
    clearTimers();
    paper.classList.remove('torn');
    linesEl.innerHTML = '';
    barcode.innerHTML = '';
    orderNo++;
    const rows = ROWS.map((r, i) => (i === 0 ? ['VANILLABITS PRESS', `#${orderNo}`] : r));
    if (instant || ctx.reducedMotion()) {
      rows.forEach((row, idx) => appendLine(row, idx, rows.length));
      drawBarcode(orderNo);
      led.classList.remove('busy');
      statusEl.textContent = `Slip #${orderNo}`;
      return;
    }

    const cadence = parseInt(speedSlider.value, 10) || 90;
    led.classList.add('busy');
    statusEl.textContent = 'Printing...';

    rows.forEach((row, idx) => {
      const t = idx * cadence;
      timers.push(setTimeout(() => {
        if (!ctx.isActive()) {
          clearTimers();
          led.classList.remove('busy');
          return;
        }
        appendLine(row, idx, rows.length);
        if (sound) {
          ctx.sfx.tone(520 + (idx % 3) * 35, { vol: 0.04, len: 0.026, to: 470, type: 'sawtooth' });
          ctx.sfx.tick(0, 0.05, 2600, 0.025);
        }
        if (idx === rows.length - 1) {
          drawBarcode(orderNo);
          led.classList.remove('busy');
          statusEl.textContent = `Slip #${orderNo}`;
          timers = [];
        }
      }, t));
    });
  }

  function tearSlip() {
    clearTimers();
    led.classList.remove('busy');
    paper.classList.add('torn');
    statusEl.textContent = 'Torn Off';
    ctx.sfx.tick(0, 0.24, 3400, 0.085);
    ctx.sfx.tick(0.06, 0.16, 1800, 0.028);
  }

  printBtn.addEventListener('click', () => {
    ctx.sfx.key();
    printSlip(true);
  });
  tearBtn.addEventListener('click', tearSlip);

  function buildSnippet() {
    const feedMs = parseInt(speedSlider.value, 10) || 90;
    return `<div class="bt-printer" id="demo-printer" data-tint="${tint}">
  <div class="bt-printer-head">
    <div class="bt-printer-top">
      <span class="bt-printer-model">VB-80 THERMAL</span>
      <span class="bt-printer-led" id="pr-led"></span>
    </div>
    <div class="bt-printer-slot" aria-hidden="true"></div>
  </div>
  <div class="bt-receipt-well">
    <div class="bt-receipt-paper" id="pr-paper">
      <div class="bt-rc-lines" id="pr-lines"></div>
      <svg class="bt-rc-barcode" id="pr-barcode" viewBox="0 0 180 34" aria-hidden="true"></svg>
    </div>
  </div>
  <div class="bt-printer-actions">
    <button type="button" class="bt-key bt-key-hot" id="pr-print">Print Slip</button>
    <button type="button" class="bt-key" id="pr-tear">Tear Off</button>
  </div>
</div>
<p style="text-align:center;font:500 12px/1.4 'IBM Plex Mono',ui-monospace,monospace;color:#5d6068">Slip: <strong id="pr-status">Ready</strong></p>

<style>
${standaloneCss.trim()}
</style>

<script>
(() => {
  const paper = document.getElementById('pr-paper');
  const linesEl = document.getElementById('pr-lines');
  const barcode = document.getElementById('pr-barcode');
  const led = document.getElementById('pr-led');
  const statusEl = document.getElementById('pr-status');
  const feedMs = ${feedMs};
  let timers = [], orderNo = 3042;
  const ROWS = ${JSON.stringify(ROWS)};

  function drawBarcode(seed) {
    barcode.innerHTML = '';
    let x = 6;
    for (let i = 0; i < 42 && x < 172; i++) {
      const w = ((seed * (i + 7) * 31) % 3) + 1;
      if (i % 2 === 0) {
        const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        r.setAttribute('x', String(x)); r.setAttribute('y', '2');
        r.setAttribute('width', String(w)); r.setAttribute('height', '28');
        r.setAttribute('fill', '#24262b');
        barcode.appendChild(r);
      }
      x += w + 1.4;
    }
  }

  function printSlip() {
    timers.forEach(clearTimeout); timers = [];
    paper.classList.remove('torn');
    linesEl.innerHTML = ''; barcode.innerHTML = '';
    orderNo++;
    const rows = ROWS.map((r, i) => (i === 0 ? ['VANILLABITS PRESS', '#' + orderNo] : r));
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    led.classList.add('busy');
    statusEl.textContent = 'Printing...';
    rows.forEach((row, idx) => {
      timers.push(setTimeout(() => {
        const div = document.createElement('div');
        if (row === '---') div.className = 'bt-rc-line div';
        else {
          div.className = 'bt-rc-line' + (idx === rows.length - 1 ? ' tot' : '');
          div.innerHTML = \`<span>\${row[0]}</span><span>\${row[1]}</span>\`;
        }
        linesEl.appendChild(div);
        if (idx === rows.length - 1) {
          drawBarcode(orderNo);
          led.classList.remove('busy');
          statusEl.textContent = 'Slip #' + orderNo;
        }
      }, calm ? 0 : idx * feedMs));
    });
  }

  function tearSlip() {
    timers.forEach(clearTimeout); timers = [];
    led.classList.remove('busy');
    paper.classList.add('torn');
    statusEl.textContent = 'Torn Off';
  }

  document.getElementById('pr-print').addEventListener('click', printSlip);
  document.getElementById('pr-tear').addEventListener('click', tearSlip);
  printSlip();
})();
<\/script>`;
  }

  function updatePrinter() {
    printer.dataset.tint = tint;
    ctx.setReset((parseInt(speedSlider.value, 10) || 90) !== 90 || tint !== 'cream');
    ctx.setCode(codeEl, buildSnippet());
  }

  speedSlider.addEventListener('input', updatePrinter);
  tintBtns.forEach((b) => {
    b.addEventListener('click', () => {
      tintBtns.forEach((btn) => btn.classList.toggle('active', btn === b));
      tint = b.dataset.tint;
      updatePrinter();
    });
  });
  resetBtn.addEventListener('click', () => {
    speedSlider.value = 90;
    tint = 'cream';
    tintBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.tint === 'cream'));
    printSlip(false);
    updatePrinter();
  });

  printSlip(false, true);
  updatePrinter();

  return {
    onActivate() {},
    onDeactivate() {
      const wasPrinting = timers.length > 0;
      clearTimers();
      led.classList.remove('busy');
      if (wasPrinting) {
        const rows = ROWS.map((r, i) => (i === 0 ? ['VANILLABITS PRESS', `#${orderNo}`] : r));
        linesEl.innerHTML = '';
        rows.forEach((row, idx) => appendLine(row, idx, rows.length));
        drawBarcode(orderNo);
        statusEl.textContent = `Slip #${orderNo}`;
      }
    },
  };
}
