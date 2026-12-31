export const meta = {
  id: 'decrypted-text',
  label: 'Decrypted Text',
  category: 'text-animations',
  keywords: 'decrypted text cipher scramble sequential',
  filename: 'decrypted-text.html',
};

export const template = `
  <div class="doc-header">
    <h1>Decrypted Text</h1>
    <p>Cipher-style glyph scramble that resolves into readable text sequentially from start, end, or center, or simultaneously across all characters.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <button type="button" class="stage-replay" id="replay-decrypt" aria-label="Replay decryption">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
        <div class="decrypt-stage-text" id="demo-decrypt" tabindex="0" role="button" aria-label="Trigger decryption">Hover or click to decrypt</div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="decrypted-text" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="dec-speed" label="Speed" min="15" max="100" step="5" value="40" unit="ms"></elastic-slider>
          <elastic-slider id="dec-iter" label="Max Iterations" min="4" max="20" step="1" value="10"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Reveal Direction</span>
            <div class="pill-set" id="dec-dir">
              <button type="button" class="pill-opt active" data-val="start">Start</button>
              <button type="button" class="pill-opt" data-val="center">Center</button>
              <button type="button" class="pill-opt" data-val="end">End</button>
            </div>
          </div>
          <label class="switch-ctrl"><input type="checkbox" id="dec-seq" checked><span class="switch-track"></span><span>Sequential</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="dec-orig"><span class="switch-track"></span><span>Original Chars Only</span></label>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">speed</td><td class="prop-type">number</td><td class="prop-def">40</td><td>Interval in ms between scramble frames.</td></tr>
            <tr><td class="prop-name">maxIterations</td><td class="prop-type">number</td><td class="prop-def">10</td><td>Scramble frames before locking when <code>sequential</code> is off.</td></tr>
            <tr><td class="prop-name">sequential</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Reveals characters one-by-one rather than all at once.</td></tr>
            <tr><td class="prop-name">revealDirection</td><td class="prop-type">'start' | 'center' | 'end'</td><td class="prop-def">'start'</td><td>Order in which characters lock in during sequential reveal.</td></tr>
            <tr><td class="prop-name">useOriginalCharsOnly</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Shuffles only characters already present in the target string.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>decrypted-text.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-decrypt">Copy code</button></div>
      <pre><code id="code-decrypt"></code></pre>
    </div>
  </div>
`;

function runDecryptedText(el, { speed = 40, maxIterations = 10, sequential = true, revealDirection = 'start', useOriginalCharsOnly = false, characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+' } = {}) {
  const text = el.dataset.text || el.textContent;
  el.dataset.text = text;
  if (el._decTimer) {
    clearInterval(el._decTimer);
    el._decTimer = 0;
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = text;
    return;
  }

  const pool = useOriginalCharsOnly ? [...new Set(text.replace(/\s+/g, '').split(''))] : [...characters];
  const nonSpace = [];
  for (let i = 0; i < text.length; i++) if (text[i] !== ' ') nonSpace.push(i);
  const revealed = new Set();
  let iter = 0;

  const pickNextIndex = () => {
    const rem = nonSpace.filter((i) => !revealed.has(i));
    if (!rem.length) return -1;
    if (revealDirection === 'end') return rem[rem.length - 1];
    if (revealDirection === 'center') {
      const mid = (text.length - 1) / 2;
      return rem.reduce((best, i) => (Math.abs(i - mid) < Math.abs(best - mid) ? i : best), rem[0]);
    }
    return rem[0];
  };

  const esc = (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c);

  el._decTimer = setInterval(() => {
    if (sequential) {
      const next = pickNextIndex();
      if (next >= 0) revealed.add(next);
    } else {
      iter++;
      if (iter >= maxIterations) nonSpace.forEach((i) => revealed.add(i));
    }

    let html = '';
    for (let i = 0; i < text.length; i++) {
      if (text[i] === ' ') {
        html += ' ';
        continue;
      }
      if (revealed.has(i)) html += esc(text[i]);
      else html += `<span class="enc">${esc(pool[Math.floor(Math.random() * pool.length)] || '*')}</span>`;
    }
    el.innerHTML = html;

    if (revealed.size >= nonSpace.length) {
      clearInterval(el._decTimer);
      el._decTimer = 0;
      el.textContent = text;
    }
  }, speed);
}

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const decEl = root.querySelector('#demo-decrypt');
  const decCode = root.querySelector('#code-decrypt');
  const decSpeed = root.querySelector('#dec-speed');
  const decIter = root.querySelector('#dec-iter');
  const decSeq = root.querySelector('#dec-seq');
  const decOrig = root.querySelector('#dec-orig');
  const dirBtns = [...root.querySelectorAll('#dec-dir .pill-opt')];
  let decDir = 'start';

  function buildSnippet(opts) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Decrypted Text</title>
<style>
:root {
  color-scheme: dark;
  --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --border: rgba(255, 255, 255, 0.09);
  --surface: #080808;
  --accent: #ffffff;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #040404; color: #fafafa; }
${standaloneCss.trim()}
</style>
</head>
<body>
<div class="decrypt-stage-text" id="demo-decrypt" tabindex="0" role="button" aria-label="Trigger decryption">Hover or click to decrypt</div>
<script>
${runDecryptedText.toString()}

const el = document.getElementById('demo-decrypt');
const opts = ${JSON.stringify(opts, null, 2)};
const trigger = () => runDecryptedText(el, opts);
el.addEventListener('pointerenter', trigger);
el.addEventListener('click', trigger);
el.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    trigger();
  }
});
<\/script>
</body>
</html>`;
  }

  function updateDecrypt(run = false) {
    const o = {
      speed: Number(decSpeed.value),
      maxIterations: Number(decIter.value),
      sequential: decSeq.checked,
      revealDirection: decDir,
      useOriginalCharsOnly: decOrig.checked,
    };
    if (run) runDecryptedText(decEl, o);
    const dirty = o.speed !== 40 || o.maxIterations !== 10 || !o.sequential || o.revealDirection !== 'start' || o.useOriginalCharsOnly;
    ctx.setReset(dirty);
    ctx.setCode(decCode, buildSnippet(o));
  }

  decEl.addEventListener('pointerenter', () => updateDecrypt(true));
  decEl.addEventListener('click', () => updateDecrypt(true));
  decEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      updateDecrypt(true);
    }
  });
  root.querySelector('#replay-decrypt').addEventListener('click', () => updateDecrypt(true));
  [decSpeed, decIter].forEach((s) => {
    s.addEventListener('input', () => updateDecrypt(false));
    s.addEventListener('change', () => updateDecrypt(true));
  });
  [decSeq, decOrig].forEach((c) => c.addEventListener('change', () => updateDecrypt(true)));
  dirBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      dirBtns.forEach((b) => b.classList.toggle('active', b === btn));
      decDir = btn.dataset.val;
      updateDecrypt(true);
    });
  });
  root.querySelector('[data-reset]').addEventListener('click', () => {
    decSpeed.value = 40;
    decIter.value = 10;
    decSeq.checked = true;
    decOrig.checked = false;
    decDir = 'start';
    dirBtns.forEach((b) => b.classList.toggle('active', b.dataset.val === 'start'));
    updateDecrypt(true);
  });

  updateDecrypt(false);

  return {
    onActivate() {},
    onDeactivate() {
      if (decEl._decTimer) {
        clearInterval(decEl._decTimer);
        decEl._decTimer = 0;
        if (decEl.dataset.text) decEl.textContent = decEl.dataset.text;
      }
    },
  };
}
