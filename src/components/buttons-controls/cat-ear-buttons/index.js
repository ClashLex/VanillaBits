export const meta = {
  id: 'cat-ear-buttons',
  label: 'Cat-Ear Buttons',
  category: 'buttons-controls',
  keywords: 'cat ear buttons metallic rim glint',
  filename: 'cat-ear-buttons.html',
};

export const template = `
  <div class="doc-header">
    <h1>Cat-Ear Buttons</h1>
    <p>Machined squircle icon buttons with a conic-gradient metallic rim, popping cat ears, and a top-edge specular glint sweep. Built with semantic buttons and no hyperlinks.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage stage-slate">
        <div class="ce-bar" id="demo-catear" role="group" aria-label="Cat-ear buttons">
          <span class="ce-label" id="ce-label">Made by @ClashLex</span>
        </div>
        <div class="stage-foot">
          <span>Hover, focus, or tap any button to pop the ears and trigger the rim glint.</span>
          <span class="stage-badge">Clicked: <strong id="ce-out">None</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="cat-ear-buttons" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="ce-size" label="Button Size" min="44" max="88" step="2" value="64" unit="px"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <label class="switch-ctrl">
            <input type="checkbox" id="ce-show-label" checked>
            <span class="switch-track"></span>
            <span>Show Prefix Label</span>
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
            <tr><td class="prop-name">--s</td><td class="prop-type">CSS length</td><td class="prop-def">min(64px, 17cqi)</td><td>Square dimension of each machined squircle button.</td></tr>
            <tr><td class="prop-name">BUTTONS</td><td class="prop-type">Array</td><td class="prop-def">3 icons</td><td>List of <code>[label, iconScale, svgMarkup]</code> rendered as <code>&lt;button&gt;</code> elements.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>cat-ear-buttons.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-catear">Copy code</button></div>
      <pre><code id="code-catear"></code></pre>
    </div>
  </div>
`;

const CE_BUTTONS = [
  ['X', 0.40, '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>'],
  ['Instagram', 0.41, '<g fill="none" stroke="currentColor" stroke-width="2.3"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/></g><circle cx="17.4" cy="6.6" r="1.4"/>'],
  ['LinkedIn', 0.45, '<circle cx="5.2" cy="5" r="2.3"/><path d="M3.3 9h3.9v12H3.3zM9.5 9h3.7v1.7c.6-1.1 2-2 3.9-2 3.3 0 4.2 2 4.2 5.1V21h-3.8v-6.4c0-1.6-.3-2.8-1.9-2.8-1.9 0-2.3 1.4-2.3 3V21H9.5z"/>']
];

const makeEar = side => `<svg class="ce-ear ${side}" viewBox="0 0 30 25" aria-hidden="true"><path fill="#3a3f49" d="M0 17C4 15 7 8 10 3.500Q13 0 16.500 3C21 8 23 14 30 17L27 25H3Z"/><path fill="none" stroke="#868b94" stroke-width="2.6" stroke-linecap="round" d="M1 16.500C4 14.500 7 8 10 3.500Q13 0 16.500 3C21 8 23 14 29 16.500"/></svg>`;

export async function init(root, ctx) {
  const ceBar = root.querySelector('#demo-catear');
  const ceLabel = root.querySelector('#ce-label');
  const ceOut = root.querySelector('#ce-out');
  const ceCode = root.querySelector('#code-catear');
  const ceSize = root.querySelector('#ce-size');
  const ceShowLabel = root.querySelector('#ce-show-label');
  const resetBtn = root.querySelector('[data-reset="cat-ear-buttons"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const timers = new Set();

  for (const [name, size, icon] of CE_BUTTONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ce-btn';
    btn.setAttribute('aria-label', name);
    btn.innerHTML = `${makeEar('l')}${makeEar('r')}<i class="ce-glint"></i><svg class="ce-icon" viewBox="0 0 24 24" style="width:${size * 100}%;height:${size * 100}%">${icon}</svg>`;
    let timer = 0;
    const clear = () => {
      if (timer) {
        clearTimeout(timer);
        timers.delete(timer);
        timer = 0;
      }
    };
    const show = () => {
      clear();
      btn.classList.add('on');
    };
    const hide = ms => {
      clear();
      if (ms > 0) {
        timer = setTimeout(() => {
          timers.delete(timer);
          timer = 0;
          btn.classList.remove('on');
        }, ms);
        timers.add(timer);
      } else {
        btn.classList.remove('on');
      }
    };
    btn.addEventListener('pointerenter', show);
    btn.addEventListener('pointerdown', show);
    btn.addEventListener('focus', show);
    btn.addEventListener('pointerleave', e => hide(e.pointerType === 'touch' ? 1200 : 0));
    btn.addEventListener('pointercancel', () => hide(0));
    btn.addEventListener('blur', () => hide(0));
    btn.addEventListener('click', () => { ceOut.textContent = name; });
    ceBar.append(btn);
  }

  function updateCatEar() {
    ceBar.style.setProperty('--ce-size', `${ceSize.value}px`);
    ceLabel.hidden = !ceShowLabel.checked;
    ctx.setReset(ceSize.value !== 64 || !ceShowLabel.checked);

    const raw = `<div style="container-type:inline-size;background:#1b1e24;padding:32px;display:grid;place-items:center">
  <div class="ce-bar" style="--ce-size:${ceSize.value}px" role="group" aria-label="Cat-ear buttons">${ceShowLabel.checked ? '\n    <span class="ce-label">Made by @ClashLex</span>' : ''}
  </div>
</div>

<!-- No hyperlinks: rendered with semantic <button type="button"> elements -->
<style>
:root { --font-sans: "Schibsted Grotesk", system-ui, -apple-system, sans-serif; }
${standaloneCss}
</style>

<script>
const BUTTONS = ${JSON.stringify(CE_BUTTONS)};
const ear = side => \`<svg class="ce-ear \${side}" viewBox="0 0 30 25" aria-hidden="true"><path fill="#3a3f49" d="M0 17C4 15 7 8 10 3.500Q13 0 16.500 3C21 8 23 14 30 17L27 25H3Z"/><path fill="none" stroke="#868b94" stroke-width="2.6" stroke-linecap="round" d="M1 16.500C4 14.500 7 8 10 3.500Q13 0 16.500 3C21 8 23 14 29 16.500"/></svg>\`;
const bar = document.querySelector('.ce-bar');
for (const [name, size, icon] of BUTTONS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ce-btn';
  btn.setAttribute('aria-label', name);
  btn.innerHTML = \`\${ear('l')}\${ear('r')}<i class="ce-glint"></i><svg class="ce-icon" viewBox="0 0 24 24" style="width:\${size * 100}%;height:\${size * 100}%">\${icon}</svg>\`;
  let timer;
  const show = () => { clearTimeout(timer); btn.classList.add('on'); };
  const hide = ms => { clearTimeout(timer); timer = setTimeout(() => btn.classList.remove('on'), ms); };
  btn.addEventListener('pointerenter', show);
  btn.addEventListener('pointerdown', show);
  btn.addEventListener('focus', show);
  btn.addEventListener('pointerleave', e => hide(e.pointerType === 'touch' ? 1200 : 0));
  btn.addEventListener('pointercancel', () => hide(0));
  btn.addEventListener('blur', () => hide(0));
  bar.append(btn);
}
<\/script>`;
    ctx.setCode(ceCode, raw);
  }

  ceSize.addEventListener('input', updateCatEar);
  ceShowLabel.addEventListener('change', updateCatEar);
  resetBtn.addEventListener('click', () => {
    ceSize.value = 64;
    ceShowLabel.checked = true;
    updateCatEar();
  });
  updateCatEar();

  return {
    onActivate() {},
    onDeactivate() {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      ceBar.querySelectorAll('.ce-btn.on').forEach(btn => btn.classList.remove('on'));
    },
  };
}
