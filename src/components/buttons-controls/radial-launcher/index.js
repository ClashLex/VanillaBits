import './element.js';

export const meta = {
  id: 'radial-launcher',
  label: 'Radial Launcher',
  category: 'buttons-controls',
  keywords: 'radial launcher wheel menu pie',
  filename: 'radial-launcher.html',
};

export const template = `
  <div class="doc-header">
    <h1>Radial Launcher</h1>
    <p>Spring-physics radial wheel with morphing SVG icons, nested action ring, keyboard navigation, and touch support.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage stage-open">
        <radial-launcher id="demo-radial" value="mail"></radial-launcher>
        <div class="stage-foot">
          <span id="radial-hint">Hover the pill to open (tap/drag on touch). Move outward for actions, click to select.</span>
          <span class="stage-badge">Selected: <strong id="radial-out">Mail</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="radial-launcher" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Surface</span>
            <div class="pill-set" id="radial-themes">
              <button type="button" class="pill-opt active" data-theme="paper">Paper</button>
              <button type="button" class="pill-opt" data-theme="obsidian">Obsidian</button>
              <button type="button" class="pill-opt" data-theme="slate">Slate</button>
            </div>
          </div>
          <label class="switch-ctrl">
            <input type="checkbox" id="radial-hotkey" checked>
            <span class="switch-track"></span>
            <span>Global Spacebar</span>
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
            <tr><td class="prop-name">value</td><td class="prop-type">string</td><td class="prop-def">'mail'</td><td>Active tool ID displayed inside the hub pill.</td></tr>
            <tr><td class="prop-name">global-hotkey</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Allows pressing Spacebar from anywhere on the page to open the wheel.</td></tr>
            <tr><td class="prop-name">items</td><td class="prop-type">ToolItem[]</td><td class="prop-def">8 tools</td><td>Array of tools with optional nested <code>actions</code> for the outer ring.</td></tr>
            <tr><td class="prop-name">select</td><td class="prop-type">CustomEvent</td><td class="prop-def">-</td><td>Fired on commit with <code>detail: &#123; tool, action &#125;</code>.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>radial-launcher.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-radial">Copy code</button></div>
      <pre><code id="code-radial"></code></pre>
    </div>
  </div>
`;

const RADIAL_THEMES = {
  paper: { '--rl-segment': '#e5e5e8', '--rl-ink': '#101012', '--rl-active': '#17171a', '--rl-active-ink': '#ffffff', '--rl-muted': '#5c5c64' },
  obsidian: { '--rl-segment': '#141414', '--rl-ink': '#ffffff', '--rl-active': '#ffffff', '--rl-active-ink': '#000000', '--rl-muted': '#a1a1a1' },
  slate: { '--rl-segment': '#2b303a', '--rl-ink': '#f3f5f8', '--rl-active': '#dce2ee', '--rl-active-ink': '#111318', '--rl-muted': '#9ba3b4' },
};

export async function init(root, ctx) {
  const radialEl = root.querySelector('#demo-radial');
  const radialOut = root.querySelector('#radial-out');
  const radialCode = root.querySelector('#code-radial');
  const radialHotkey = root.querySelector('#radial-hotkey');
  const themeBtns = [...root.querySelectorAll('#radial-themes .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="radial-launcher"]');
  const radialSource = await ctx.loadAsset('./element.js', import.meta.url);
  let radialTheme = 'paper';

  function updateRadial() {
    Object.entries(RADIAL_THEMES[radialTheme]).forEach(([k, v]) => radialEl.style.setProperty(k, v));
    radialEl.toggleAttribute('global-hotkey', ctx.isActive() && radialHotkey.checked);
    ctx.setReset(radialTheme !== 'paper' || !radialHotkey.checked);
    const vars = Object.entries(RADIAL_THEMES[radialTheme]).map(([k, v]) => `  ${k}: ${v};`).join('\n');
    const raw = `<radial-launcher value="mail"${radialHotkey.checked ? ' global-hotkey' : ''}></radial-launcher>

<style>
radial-launcher {
${vars}
}
</style>

<script>
${radialSource.trim()}
<\/script>`;
    ctx.setCode(radialCode, raw);
  }

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeBtns.forEach(b => b.classList.toggle('active', b === btn));
      radialTheme = btn.dataset.theme;
      updateRadial();
    });
  });
  radialHotkey.addEventListener('change', updateRadial);
  radialEl.addEventListener('select', ({ detail: { tool, action } }) => {
    radialOut.textContent = action ? `${tool.label} · ${action.label}` : tool.label;
  });
  resetBtn.addEventListener('click', () => {
    radialTheme = 'paper';
    radialHotkey.checked = true;
    themeBtns.forEach(b => b.classList.toggle('active', b.dataset.theme === 'paper'));
    updateRadial();
  });
  updateRadial();

  return {
    onActivate() {
      radialEl.toggleAttribute('global-hotkey', radialHotkey.checked);
    },
    onDeactivate() {
      radialEl.removeAttribute('global-hotkey');
      radialEl.close?.();
    },
  };
}
