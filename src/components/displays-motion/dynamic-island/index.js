export const meta = {
  id: 'dynamic-island',
  label: 'Dynamic Island',
  category: 'displays-motion',
  keywords: 'dynamic island morph pill expandable surface cult',
  filename: 'dynamic-island.html',
};

function renderIslandMarkup(size) {
  const act = (pane) => (pane === size ? ' active' : '');
  return `<div class="vb-island" id="demo-island" data-size="${size}" role="region" aria-live="polite" title="Click to cycle state">
  <div class="vb-isl-pane${act('compact')}" data-pane="compact">
    <span style="display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600"><span class="vb-isl-dot"></span>Live</span>
    <span class="vb-isl-bars"><i></i><i></i><i></i><i></i></span>
  </div>
  <div class="vb-isl-pane${act('medium')}" data-pane="medium">
    <div class="vb-isl-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>
    <div class="vb-isl-col"><strong>Build #409 Deployed</strong><span>production · 14.2s</span></div>
    <span class="vb-isl-bars"><i></i><i></i><i></i><i></i></span>
  </div>
  <div class="vb-isl-pane vb-isl-tall${act('tall')}" data-pane="tall">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
      <div class="vb-isl-col"><strong>Syncing Workspace</strong><span>3 of 5 packages verified</span></div>
      <span style="font:600 12px/1 var(--font-mono, 'IBM Plex Mono', ui-monospace, monospace);font-variant-numeric:tabular-nums">64%</span>
    </div>
    <div class="vb-isl-prog"><span></span></div>
    <div class="vb-isl-actions">
      <button type="button" data-isl-set="compact">Collapse</button>
      <button type="button" class="primary" data-isl-set="medium">Minimize</button>
    </div>
  </div>
</div>`;
}

export const template = `
<div class="doc-header">
  <h1>Dynamic Island</h1>
  <p>Monochrome expandable morph pill transitioning smoothly between compact, medium, and tall states with delayed content crossfades and layout containment.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>
<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage">
      <div class="vb-island-wrap">
        ${renderIslandMarkup('medium')}
        <div class="pill-set" id="isl-presets">
          <button type="button" class="pill-opt" data-size="compact">Compact</button>
          <button type="button" class="pill-opt active" data-size="medium">Medium</button>
          <button type="button" class="pill-opt" data-size="tall">Tall</button>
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
          <tr><td class="prop-name">data-size</td><td class="prop-type">'compact' | 'medium' | 'tall'</td><td class="prop-def">'medium'</td><td>Active morph preset controlling width, height, and corner radius.</td></tr>
          <tr><td class="prop-name">contain</td><td class="prop-type">CSS</td><td class="prop-def">layout style paint</td><td>Isolates shell dimension transitions from causing page-wide reflows.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-island">Copy code</button></div>
    <pre><code id="code-island"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const islandEl = root.querySelector('#demo-island');
  const islandCode = root.querySelector('#code-island');
  const presetBtns = Array.from(root.querySelectorAll('#isl-presets .pill-opt'));
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const ISL_ORDER = ['compact', 'medium', 'tall'];

  function setIslandSize(size) {
    islandEl.dataset.size = size;
    islandEl.querySelectorAll('.vb-isl-pane').forEach((p) => {
      p.classList.toggle('active', p.dataset.pane === size);
    });
    presetBtns.forEach((b) => b.classList.toggle('active', b.dataset.size === size));

    const raw = `<div class="vb-island-wrap">
  ${renderIslandMarkup(size).replace(/\n/g, '\n  ')}
</div>

<style>
${standaloneCss.trim()}
</style>

<script>
(() => {
  const island = document.getElementById('demo-island');
  const order = ['compact', 'medium', 'tall'];
  function setSize(next) {
    island.dataset.size = next;
    island.querySelectorAll('.vb-isl-pane').forEach((pane) => {
      pane.classList.toggle('active', pane.dataset.pane === next);
    });
  }
  island.querySelectorAll('[data-isl-set]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setSize(btn.dataset.islSet);
    });
  });
  island.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    const next = order[(order.indexOf(island.dataset.size) + 1) % order.length];
    setSize(next);
  });
})();
<\/script>`;
    ctx.setCode(islandCode, raw);
  }

  presetBtns.forEach((b) => b.addEventListener('click', () => setIslandSize(b.dataset.size)));
  islandEl.querySelectorAll('[data-isl-set]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      setIslandSize(b.dataset.islSet);
    });
  });
  islandEl.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    const next = ISL_ORDER[(ISL_ORDER.indexOf(islandEl.dataset.size) + 1) % ISL_ORDER.length];
    setIslandSize(next);
  });

  setIslandSize('medium');

  return {
    onActivate() {},
    onDeactivate() {},
  };
}
