export const meta = {
  id: 'mechanical-keys',
  label: 'Mechanical Keys',
  category: 'buttons-controls',
  keywords: 'buttoned mechanical keys 3d hardware keyboard press sound',
  filename: 'mechanical-keys.html',
};

export const template = `
  <div class="doc-header">
    <h1>Mechanical Keys</h1>
    <p>Extruded 3D hardware keys with multi-layered bevel shadows, physical press travel, keyboard bindings (1-4), and synthesized key-down thock and release tick.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage" data-stage-theme="light">
        <div class="bt-deck" id="demo-mkeys">
          <button type="button" class="bt-key" data-k="1"><span>Play</span><kbd>1</kbd></button>
          <button type="button" class="bt-key" data-k="2"><span>Loop</span><kbd>2</kbd></button>
          <button type="button" class="bt-key" data-k="3"><span>Sync</span><kbd>3</kbd></button>
          <button type="button" class="bt-key bt-key-hot" data-k="4"><span>Launch</span><kbd>4</kbd></button>
        </div>
        <div class="stage-foot">
          <span>Click any key or press 1-4 on your keyboard to feel the travel.</span>
          <span class="stage-badge">Last key: <strong id="mk-out">None</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="mechanical-keys" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="mk-travel" label="Key Travel" min="3" max="8" step="1" value="5" unit="px"></elastic-slider>
        </div>
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Hot Key Finish</span>
            <div class="pill-set" id="mk-finish">
              <button type="button" class="pill-opt active" data-finish="vermilion">Vermilion</button>
              <button type="button" class="pill-opt" data-finish="charcoal">Charcoal</button>
              <button type="button" class="pill-opt" data-finish="cobalt">Cobalt</button>
              <button type="button" class="pill-opt" data-finish="emerald">Emerald</button>
            </div>
          </div>
          <label class="switch-ctrl">
            <input type="checkbox" id="mk-kbd" checked>
            <span class="switch-track"></span>
            <span>Show Keycaps</span>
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
            <tr><td class="prop-name">--bt-travel</td><td class="prop-type">CSS length</td><td class="prop-def">5px</td><td>Height of the 3D extruded key skirt and active depression distance.</td></tr>
            <tr><td class="prop-name">.bt-key-hot</td><td class="prop-type">class</td><td class="prop-def">vermilion</td><td>High-emphasis hardware accent finish for primary actions.</td></tr>
            <tr><td class="prop-name">sfx.key / sfx.up</td><td class="prop-type">Web Audio</td><td class="prop-def">enabled</td><td>Synthesized bandpass noise burst + pitch-drop thump on press.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>mechanical-keys.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-mkeys">Copy code</button></div>
      <pre><code id="code-mkeys"></code></pre>
    </div>
  </div>
`;

const FINISHES = {
  vermilion: ['#f0603f', '#d8431f', '#a62f12', '#a8341a', '#7e2410'],
  charcoal: ['#3b3d44', '#1b1c1f', '#111216', '#0d0e11', '#000000'],
  cobalt: ['#3d7ed6', '#245aa8', '#19417d', '#1b4787', '#122f5c'],
  emerald: ['#349c64', '#217548', '#175434', '#195c38', '#103d25'],
};

export async function init(root, ctx) {
  const deck = root.querySelector('#demo-mkeys');
  const out = root.querySelector('#mk-out');
  const travelSlider = root.querySelector('#mk-travel');
  const kbdChk = root.querySelector('#mk-kbd');
  const codeEl = root.querySelector('#code-mkeys');
  const finishBtns = [...root.querySelectorAll('#mk-finish .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="mechanical-keys"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let finish = 'vermilion';
  let bound = false;

  deck.querySelectorAll('.bt-key').forEach(btn => {
    btn.addEventListener('pointerdown', () => {
      ctx.sfx.key();
      out.textContent = btn.querySelector('span').textContent;
    });
    btn.addEventListener('pointerup', () => ctx.sfx.up());
  });

  const onKeyDown = (e) => {
    if (!ctx.isActive() || e.metaKey || e.ctrlKey || e.altKey) return;
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable || active.closest?.('dialog[open]'))) return;
    const btn = deck.querySelector(`[data-k="${CSS.escape(e.key)}"]`);
    if (btn && !e.repeat) {
      btn.classList.add('down');
      ctx.sfx.key();
      out.textContent = btn.querySelector('span').textContent;
    }
  };

  const onKeyUp = (e) => {
    const btn = deck.querySelector(`[data-k="${CSS.escape(e.key)}"]`);
    if (btn && btn.classList.contains('down')) {
      btn.classList.remove('down');
      ctx.sfx.up();
    }
  };

  function bindKeys() {
    if (bound) return;
    bound = true;
    addEventListener('keydown', onKeyDown);
    addEventListener('keyup', onKeyUp);
  }

  function unbindKeys() {
    if (!bound) return;
    bound = false;
    removeEventListener('keydown', onKeyDown);
    removeEventListener('keyup', onKeyUp);
    deck.querySelectorAll('.bt-key.down').forEach(btn => btn.classList.remove('down'));
  }

  function updateMKeys() {
    const f = FINISHES[finish];
    deck.style.setProperty('--bt-travel', `${travelSlider.value}px`);
    deck.style.setProperty('--bt-hot-top', f[0]);
    deck.style.setProperty('--bt-hot-bot', f[1]);
    deck.style.setProperty('--bt-hot-rim', f[2]);
    deck.style.setProperty('--bt-hot-skirt', f[3]);
    deck.style.setProperty('--bt-hot-edge', f[4]);
    deck.dataset.kbd = String(kbdChk.checked);
    ctx.setReset(travelSlider.value !== 5 || finish !== 'vermilion' || !kbdChk.checked);

    const inlineVars = [
      `--bt-travel:${travelSlider.value}px`,
      `--bt-hot-top:${f[0]}`,
      `--bt-hot-bot:${f[1]}`,
      `--bt-hot-rim:${f[2]}`,
      `--bt-hot-skirt:${f[3]}`,
      `--bt-hot-edge:${f[4]}`,
    ].join(';');

    const raw = `<div class="bt-deck" data-kbd="${kbdChk.checked}" style="${inlineVars}">
  <button type="button" class="bt-key" data-k="1"><span>Play</span><kbd>1</kbd></button>
  <button type="button" class="bt-key" data-k="2"><span>Loop</span><kbd>2</kbd></button>
  <button type="button" class="bt-key" data-k="3"><span>Sync</span><kbd>3</kbd></button>
  <button type="button" class="bt-key bt-key-hot" data-k="4"><span>Launch</span><kbd>4</kbd></button>
</div>

<style>
:root {
  --font-sans: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
${standaloneCss}
</style>

<script>
(() => {
  const deck = document.querySelector('.bt-deck');
  let ac, out, hiss;
  function getAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) {
        ac = new AC();
        out = ac.createGain();
        out.gain.value = 0.45;
        out.connect(ac.destination);
        hiss = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
        const d = hiss.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch { return null; }
  }
  function tick(vol, freq, len) {
    if (!getAudio()) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = hiss; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.6;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.05, len + 0.01);
  }
  function tone(freq, vol, len, to) {
    if (!getAudio()) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  const sfxKey = () => { tick(0.45, 1500, 0.03); tone(170, 0.2, 0.05, 90); };
  const sfxUp = () => tick(0.15, 3200, 0.015);

  deck.querySelectorAll('.bt-key').forEach(btn => {
    btn.addEventListener('pointerdown', sfxKey);
    btn.addEventListener('pointerup', sfxUp);
  });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) return;
    const btn = deck.querySelector(\`[data-k="\${CSS.escape(e.key)}"]\`);
    if (btn && !e.repeat) { btn.classList.add('down'); sfxKey(); }
  });
  addEventListener('keyup', e => {
    const btn = deck.querySelector(\`[data-k="\${CSS.escape(e.key)}"]\`);
    if (btn && btn.classList.contains('down')) { btn.classList.remove('down'); sfxUp(); }
  });
})();
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  travelSlider.addEventListener('input', updateMKeys);
  kbdChk.addEventListener('change', updateMKeys);
  finishBtns.forEach(b => b.addEventListener('click', () => {
    finishBtns.forEach(x => x.classList.toggle('active', x === b));
    finish = b.dataset.finish;
    updateMKeys();
  }));
  resetBtn.addEventListener('click', () => {
    travelSlider.value = 5;
    finish = 'vermilion';
    kbdChk.checked = true;
    finishBtns.forEach(x => x.classList.toggle('active', x.dataset.finish === 'vermilion'));
    updateMKeys();
  });
  updateMKeys();

  return {
    onActivate: bindKeys,
    onDeactivate: unbindKeys,
  };
}
