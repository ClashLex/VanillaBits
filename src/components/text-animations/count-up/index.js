export const meta = {
  id: 'count-up',
  label: 'Count Up',
  category: 'text-animations',
  keywords: 'count up number counter separator',
  filename: 'count-up.html',
};

export const template = `
  <div class="doc-header">
    <h1>Count Up</h1>
    <p>Spring-eased numeric counter supporting count-up and count-down directions, custom separators, decimal precision, and prefix/suffix formatting.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <button type="button" class="stage-replay" id="replay-count" aria-label="Replay counter">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
        <div class="count-wrap">
          <div class="count-num" id="demo-count">0</div>
          <div class="count-sub">MONTHLY ACTIVE USERS</div>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="count-up" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="cnt-from" label="From" min="0" max="5000" step="100" value="0"></elastic-slider>
          <elastic-slider id="cnt-to" label="To" min="500" max="100000" step="500" value="48500"></elastic-slider>
          <elastic-slider id="cnt-dur" label="Duration" min="0.4" max="3.5" step="0.1" value="1.6" unit="s"></elastic-slider>
          <elastic-slider id="cnt-dec" label="Decimals" min="0" max="2" step="1" value="0"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Direction</span>
            <div class="pill-set" id="cnt-dir">
              <button type="button" class="pill-opt active" data-val="up">Up</button>
              <button type="button" class="pill-opt" data-val="down">Down</button>
            </div>
          </div>
          <div class="seg-ctrl">
            <span class="ctrl-label">Separator</span>
            <div class="pill-set" id="cnt-sep">
              <button type="button" class="pill-opt active" data-val=",">Comma</button>
              <button type="button" class="pill-opt" data-val=" ">Space</button>
              <button type="button" class="pill-opt" data-val="">None</button>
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
            <tr><td class="prop-name">from / to</td><td class="prop-type">number</td><td class="prop-def">0 / 48500</td><td>Start and end bounds of the animated count.</td></tr>
            <tr><td class="prop-name">direction</td><td class="prop-type">'up' | 'down'</td><td class="prop-def">'up'</td><td>Counts from <code>from</code> to <code>to</code>, or reverses when set to <code>'down'</code>.</td></tr>
            <tr><td class="prop-name">duration</td><td class="prop-type">number</td><td class="prop-def">1.6</td><td>Animation duration in seconds.</td></tr>
            <tr><td class="prop-name">separator / decimals</td><td class="prop-type">string / number</td><td class="prop-def">',' / 0</td><td>Thousands grouping separator and decimal places.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>count-up.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-count">Copy code</button></div>
      <pre><code id="code-count"></code></pre>
    </div>
  </div>
`;

function runCountUp(el, { from = 0, to = 48500, direction = 'up', duration = 1.6, separator = ',', decimals = 0 } = {}) {
  if (el._cntRaf) {
    cancelAnimationFrame(el._cntRaf);
    el._cntRaf = 0;
  }
  const startVal = direction === 'down' ? to : from;
  const endVal = direction === 'down' ? from : to;

  const formatNum = (val) => {
    const fixed = val.toFixed(decimals);
    const [intPart, decPart] = fixed.split('.');
    const grouped = separator ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator) : intPart;
    return decPart !== undefined ? `${grouped}.${decPart}` : grouped;
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = formatNum(endVal);
    return;
  }

  const startTime = performance.now();
  const ms = Math.max(1, duration * 1000);
  const step = (now) => {
    const t = Math.min(1, (now - startTime) / ms);
    const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    el.textContent = formatNum(startVal + (endVal - startVal) * eased);
    if (t < 1) {
      el._cntRaf = requestAnimationFrame(step);
    } else {
      el._cntRaf = 0;
    }
  };
  el._cntRaf = requestAnimationFrame(step);
}

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const cntEl = root.querySelector('#demo-count');
  const cntCode = root.querySelector('#code-count');
  const cntFrom = root.querySelector('#cnt-from');
  const cntTo = root.querySelector('#cnt-to');
  const cntDur = root.querySelector('#cnt-dur');
  const cntDec = root.querySelector('#cnt-dec');
  const dirBtns = [...root.querySelectorAll('#cnt-dir .pill-opt')];
  const sepBtns = [...root.querySelectorAll('#cnt-sep .pill-opt')];
  let cntDir = 'up';
  let cntSep = ',';

  function buildSnippet(opts) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Count Up</title>
<style>
:root {
  color-scheme: dark;
  --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --dim: #71717a;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #040404; color: #fafafa; }
${standaloneCss.trim()}
</style>
</head>
<body>
<div class="count-wrap">
  <div class="count-num" id="demo-count">0</div>
  <div class="count-sub">MONTHLY ACTIVE USERS</div>
</div>
<script>
${runCountUp.toString()}

runCountUp(document.getElementById('demo-count'), ${JSON.stringify(opts, null, 2)});
<\/script>
</body>
</html>`;
  }

  function updateCount(run = true) {
    const o = {
      from: Number(cntFrom.value),
      to: Number(cntTo.value),
      direction: cntDir,
      duration: Number(cntDur.value),
      separator: cntSep,
      decimals: Number(cntDec.value),
    };
    if (run) runCountUp(cntEl, o);
    const dirty = o.from !== 0 || o.to !== 48500 || o.direction !== 'up' || o.duration !== 1.6 || o.separator !== ',' || o.decimals !== 0;
    ctx.setReset(dirty);
    ctx.setCode(cntCode, buildSnippet(o));
  }

  root.querySelector('#replay-count').addEventListener('click', () => updateCount(true));
  [cntFrom, cntTo, cntDur, cntDec].forEach((s) => {
    s.addEventListener('input', () => updateCount(false));
    s.addEventListener('change', () => updateCount(true));
  });
  dirBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      dirBtns.forEach((b) => b.classList.toggle('active', b === btn));
      cntDir = btn.dataset.val;
      updateCount(true);
    });
  });
  sepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sepBtns.forEach((b) => b.classList.toggle('active', b === btn));
      cntSep = btn.dataset.val;
      updateCount(true);
    });
  });
  root.querySelector('[data-reset]').addEventListener('click', () => {
    cntFrom.value = 0;
    cntTo.value = 48500;
    cntDur.value = 1.6;
    cntDec.value = 0;
    cntDir = 'up';
    cntSep = ',';
    dirBtns.forEach((b) => b.classList.toggle('active', b.dataset.val === 'up'));
    sepBtns.forEach((b) => b.classList.toggle('active', b.dataset.val === ','));
    updateCount(true);
  });

  updateCount(false);

  return {
    onActivate() {
      updateCount(true);
    },
    onDeactivate() {
      if (cntEl._cntRaf) {
        cancelAnimationFrame(cntEl._cntRaf);
        cntEl._cntRaf = 0;
      }
    },
  };
}
