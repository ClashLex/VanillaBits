export const meta = {
  id: 'evervault-card',
  label: 'Evervault Card',
  category: 'cards-tactile',
  keywords: 'evervault matrix card cipher hover mask aceternity',
  filename: 'evervault-card.html',
};

export const template = `
      <div class="doc-header">
        <h1>Evervault Card</h1>
        <p>Pointer-tracked radial mask unveiling a live-scrambling monochrome monospace cipher matrix behind a frosted center badge.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>
      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage">
            <div class="vb-ev-frame">
              <svg class="vb-ev-cross tl" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg>
              <svg class="vb-ev-cross tr" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg>
              <svg class="vb-ev-cross bl" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg>
              <svg class="vb-ev-cross br" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg>
              <div class="vb-ev-card" id="demo-evervault">
                <div class="vb-ev-ambient" id="demo-ev-ambient" aria-hidden="true"></div>
                <div class="vb-ev-pattern" aria-hidden="true">
                  <div class="vb-ev-bg"></div>
                  <div class="vb-ev-chars" id="demo-ev-chars"></div>
                </div>
                <div class="vb-ev-badge">encrypt</div>
              </div>
            </div>
            <div class="stage-foot">
              <span>Move pointer across the card to reveal and scramble the cipher field.</span>
            </div>
          </div>
        </div>
        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="evervault-card" disabled>Reset</button></div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="ev-rad" label="Mask Radius" min="110" max="320" step="10" value="220" unit="px"></elastic-slider>
              <elastic-slider id="ev-rate" label="Scramble Throttle" min="20" max="140" step="10" value="45" unit="ms"></elastic-slider>
            </div>
          </div>
        </div>
        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">maskRadius</td><td class="prop-type">number</td><td class="prop-def">220</td><td>Radial gradient reveal aperture in px around the pointer.</td></tr>
                <tr><td class="prop-name">throttleMs</td><td class="prop-type">number</td><td class="prop-def">45</td><td>Minimum interval between cipher matrix regenerations for smooth 60fps painting.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>evervault-card.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-evervault">Copy code</button></div>
          <pre><code id="code-evervault"></code></pre>
        </div>
      </div>`;

const EV_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=_#*';

function genCipher(len = 1500) {
  let out = '';
  for (let i = 0; i < len; i++) out += EV_POOL[Math.floor(Math.random() * EV_POOL.length)];
  return out;
}

const STANDALONE_TOKENS = `:root {
  --ink: #fafafa;
  --border-hi: rgba(255, 255, 255, 0.22);
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #0d0e11; color: var(--ink); font-family: var(--font-sans); }`;

export async function init(root, ctx) {
  const evCard = root.querySelector('#demo-evervault');
  const evChars = root.querySelector('#demo-ev-chars');
  const evAmbient = root.querySelector('#demo-ev-ambient');
  const evCode = root.querySelector('#code-evervault');
  const evRad = root.querySelector('#ev-rad');
  const evRate = root.querySelector('#ev-rate');
  const resetBtn = root.querySelector('[data-reset="evervault-card"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let evLastScramble = 0;
  const initialCipher = genCipher();
  evChars.textContent = initialCipher;
  if (evAmbient) evAmbient.textContent = initialCipher;

  evCard.addEventListener('pointermove', (e) => {
    const r = evCard.getBoundingClientRect();
    evCard.style.setProperty('--ev-x', `${(e.clientX - r.left).toFixed(1)}px`);
    evCard.style.setProperty('--ev-y', `${(e.clientY - r.top).toFixed(1)}px`);
    evCard.classList.add('active');
    const now = performance.now();
    if (!ctx.reducedMotion() && now - evLastScramble >= Number(evRate.value)) {
      evLastScramble = now;
      const next = genCipher();
      evChars.textContent = next;
      if (evAmbient) evAmbient.textContent = next;
    }
  });

  evCard.addEventListener('pointerleave', () => {
    evCard.classList.remove('active');
    evCard.style.setProperty('--ev-x', '50%');
    evCard.style.setProperty('--ev-y', '50%');
  });

  function updateEvervault() {
    const rad = Number(evRad.value);
    const rate = Number(evRate.value);
    evCard.style.setProperty('--ev-r', `${rad}px`);
    ctx.setReset(rad !== 220 || rate !== 45);

    const raw = `<div class="vb-ev-frame">
  <svg class="vb-ev-cross tl" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg>
  <svg class="vb-ev-cross tr" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg>
  <svg class="vb-ev-cross bl" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg>
  <svg class="vb-ev-cross br" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg>
  <div class="vb-ev-card" style="--ev-r:${rad}px">
    <div class="vb-ev-ambient" aria-hidden="true"></div>
    <div class="vb-ev-pattern" aria-hidden="true">
      <div class="vb-ev-bg"></div>
      <div class="vb-ev-chars"></div>
    </div>
    <div class="vb-ev-badge">encrypt</div>
  </div>
</div>

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
const EV_POOL = '${EV_POOL}';
const throttleMs = ${rate};
function genCipher(len = 1500) {
  let out = '';
  for (let i = 0; i < len; i++) out += EV_POOL[Math.floor(Math.random() * EV_POOL.length)];
  return out;
}
const card = document.querySelector('.vb-ev-card');
const chars = card.querySelector('.vb-ev-chars');
const ambient = card.querySelector('.vb-ev-ambient');
const initial = genCipher();
chars.textContent = initial;
ambient.textContent = initial;
let lastScramble = 0;
card.addEventListener('pointermove', (e) => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--ev-x', \`\${(e.clientX - r.left).toFixed(1)}px\`);
  card.style.setProperty('--ev-y', \`\${(e.clientY - r.top).toFixed(1)}px\`);
  card.classList.add('active');
  const now = performance.now();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && now - lastScramble >= throttleMs) {
    lastScramble = now;
    const next = genCipher();
    chars.textContent = next;
    ambient.textContent = next;
  }
});
card.addEventListener('pointerleave', () => {
  card.classList.remove('active');
  card.style.setProperty('--ev-x', '50%');
  card.style.setProperty('--ev-y', '50%');
});
<\/script>`;
    ctx.setCode(evCode, raw);
  }

  [evRad, evRate].forEach((el) => el.addEventListener('input', updateEvervault));
  resetBtn.addEventListener('click', () => {
    evRad.value = 220;
    evRate.value = 45;
    updateEvervault();
  });

  updateEvervault();
  return { onActivate() {}, onDeactivate() {} };
}
