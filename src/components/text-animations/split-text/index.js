export const meta = {
  id: 'split-text',
  label: 'Split Text',
  category: 'text-animations',
  keywords: 'split text stagger chars words blur',
  filename: 'split-text.html',
};

export const template = `
  <div class="doc-header">
    <h1>Split Text</h1>
    <p>Splits headlines into characters or words for staggered entrance animations with directional offset, stagger origin, and optional focus blur.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <button type="button" class="stage-replay" id="replay-split" aria-label="Replay animation">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
        <div class="split-stage-text" id="demo-split">Hello, you! Build with VanillaBits.</div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="split-text" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="split-delay" label="Stagger Delay" min="10" max="90" step="5" value="35" unit="ms"></elastic-slider>
          <elastic-slider id="split-dur" label="Duration" min="250" max="1100" step="50" value="600" unit="ms"></elastic-slider>
          <elastic-slider id="split-dist" label="Distance" min="8" max="60" step="4" value="28" unit="px"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Split Type</span>
            <div class="pill-set" id="split-type">
              <button type="button" class="pill-opt active" data-val="chars">Chars</button>
              <button type="button" class="pill-opt" data-val="words">Words</button>
            </div>
          </div>
          <div class="seg-ctrl">
            <span class="ctrl-label">Stagger From</span>
            <div class="pill-set" id="split-from">
              <button type="button" class="pill-opt active" data-val="start">Start</button>
              <button type="button" class="pill-opt" data-val="center">Center</button>
              <button type="button" class="pill-opt" data-val="end">End</button>
            </div>
          </div>
          <label class="switch-ctrl"><input type="checkbox" id="split-blur" checked><span class="switch-track"></span><span>Blur</span></label>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">splitType</td><td class="prop-type">'chars' | 'words'</td><td class="prop-def">'chars'</td><td>Granularity for splitting text nodes into animated spans.</td></tr>
            <tr><td class="prop-name">delay / duration</td><td class="prop-type">number</td><td class="prop-def">35 / 600</td><td>Per-unit stagger delay and individual animation duration in ms.</td></tr>
            <tr><td class="prop-name">staggerFrom</td><td class="prop-type">'start' | 'center' | 'end'</td><td class="prop-def">'start'</td><td>Origin point of the stagger wave across the units.</td></tr>
            <tr><td class="prop-name">distance / blur</td><td class="prop-type">number / boolean</td><td class="prop-def">28 / true</td><td>Initial vertical offset in px and optional focus-blur entrance.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>split-text.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-split">Copy code</button></div>
      <pre><code id="code-split"></code></pre>
    </div>
  </div>
`;

function playSplitText(el, { splitType = 'chars', delay = 35, duration = 600, distance = 28, staggerFrom = 'start', blur = true } = {}) {
  const raw = el.dataset.text || el.textContent;
  el.dataset.text = raw;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.innerHTML = '';
  const spans = [];
  const words = raw.split(/(\s+)/);
  for (const word of words) {
    if (/^\s+$/.test(word)) {
      el.append(document.createTextNode(word));
      continue;
    }
    if (splitType === 'words') {
      const s = document.createElement('span');
      s.className = 'split-unit';
      s.textContent = word;
      el.append(s);
      spans.push(s);
    } else {
      const wWrap = document.createElement('span');
      wWrap.className = 'split-word';
      for (const ch of [...word]) {
        const s = document.createElement('span');
        s.className = 'split-unit';
        s.textContent = ch;
        wWrap.append(s);
        spans.push(s);
      }
      el.append(wWrap);
    }
  }
  if (reduced) return;

  const n = spans.length;
  const mid = (n - 1) / 2;
  spans.forEach((s, i) => {
    const order = staggerFrom === 'end' ? n - 1 - i : staggerFrom === 'center' ? Math.abs(i - mid) : i;
    s.animate(
      [
        { opacity: 0, transform: `translateY(${distance}px)`, filter: blur ? 'blur(6px)' : 'none' },
        { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
      ],
      { duration, delay: order * delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
    );
  });
}

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const splitEl = root.querySelector('#demo-split');
  const splitCode = root.querySelector('#code-split');
  const splitDelay = root.querySelector('#split-delay');
  const splitDur = root.querySelector('#split-dur');
  const splitDist = root.querySelector('#split-dist');
  const splitBlur = root.querySelector('#split-blur');
  const typeBtns = [...root.querySelectorAll('#split-type .pill-opt')];
  const fromBtns = [...root.querySelectorAll('#split-from .pill-opt')];
  let splitType = 'chars';
  let splitFrom = 'start';

  function buildSnippet(opts) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Split Text</title>
<style>
:root { color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #040404; color: #fafafa; font-family: "Schibsted Grotesk", system-ui, sans-serif; }
${standaloneCss.trim()}
</style>
</head>
<body>
<h2 class="split-stage-text">Hello, you! Build with VanillaBits.</h2>
<script>
${playSplitText.toString()}

playSplitText(document.querySelector('.split-stage-text'), ${JSON.stringify(opts, null, 2)});
<\/script>
</body>
</html>`;
  }

  function updateSplit(play = true) {
    const o = {
      splitType,
      delay: Number(splitDelay.value),
      duration: Number(splitDur.value),
      distance: Number(splitDist.value),
      staggerFrom: splitFrom,
      blur: splitBlur.checked,
    };
    if (play) playSplitText(splitEl, o);
    const dirty = o.splitType !== 'chars' || o.delay !== 35 || o.duration !== 600 || o.distance !== 28 || o.staggerFrom !== 'start' || !o.blur;
    ctx.setReset(dirty);
    ctx.setCode(splitCode, buildSnippet(o));
  }

  [splitDelay, splitDur, splitDist].forEach((s) => {
    s.addEventListener('input', () => updateSplit(false));
    s.addEventListener('change', () => updateSplit(true));
  });
  splitBlur.addEventListener('change', () => updateSplit(true));
  root.querySelector('#replay-split').addEventListener('click', () => updateSplit(true));
  typeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      typeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      splitType = btn.dataset.val;
      updateSplit(true);
    });
  });
  fromBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      fromBtns.forEach((b) => b.classList.toggle('active', b === btn));
      splitFrom = btn.dataset.val;
      updateSplit(true);
    });
  });
  root.querySelector('[data-reset]').addEventListener('click', () => {
    splitDelay.value = 35;
    splitDur.value = 600;
    splitDist.value = 28;
    splitBlur.checked = true;
    splitType = 'chars';
    splitFrom = 'start';
    typeBtns.forEach((b) => b.classList.toggle('active', b.dataset.val === 'chars'));
    fromBtns.forEach((b) => b.classList.toggle('active', b.dataset.val === 'start'));
    updateSplit(true);
  });

  updateSplit(false);

  return {
    onActivate() {
      updateSplit(true);
    },
    onDeactivate() {
      splitEl.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    },
  };
}
