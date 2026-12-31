export const meta = {
  id: 'postage-stamps',
  label: 'Postage Stamps',
  category: 'cards-tactile',
  keywords: 'buttoned postage stamp cards perforated scalloped postmark philatelic ink',
  filename: 'postage-stamps.html',
};

const STAMPS_MARKUP = `
              <!-- Stamp 1: First Class 42¢ Cobalt -->
              <button type="button" class="bt-stamp-card" style="--c:#1f529e;--c-deep:#133870;--c-hi:#f4c552;--rot:-1.2deg" aria-label="First Class 42 cent postage stamp">
                <span class="bt-stamp-paper">
                  <span class="bt-stamp-inner">
                    <span class="bt-stamp-top">
                      <span class="bt-stamp-country">VANILLABITS POST</span>
                      <span class="bt-stamp-denom">42<small>¢</small></span>
                    </span>
                    <span class="bt-stamp-plate">
                      <svg viewBox="0 0 140 94" aria-hidden="true">
                        <defs>
                          <pattern id="st-hatch-1" width="4" height="4" patternUnits="userSpaceOnUse">
                            <line x1="0" y1="2" x2="4" y2="2" stroke="#ffffff" stroke-width="0.55" opacity="0.22"/>
                          </pattern>
                        </defs>
                        <rect x="2" y="2" width="136" height="90" fill="url(#st-hatch-1)"/>
                        <circle cx="70" cy="47" r="34" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-dasharray="2 2.5" opacity="0.65"/>
                        <circle cx="70" cy="47" r="24" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>
                        <!-- Engraved Compass Rose -->
                        <path d="M70 9 L76 39 L106 47 L76 55 L70 85 L64 55 L34 47 L64 39 Z" fill="#ffffff" opacity="0.96"/>
                        <path d="M70 9 L76 39 L70 47 Z M106 47 L76 55 L70 47 Z M70 85 L64 55 L70 47 Z M34 47 L64 39 L70 47 Z" fill="#133870" opacity="0.34"/>
                        <path d="M47 24 L65 41 L70 47 L64 43 Z M93 24 L75 41 L70 47 L76 43 Z M93 70 L75 53 L70 47 L76 51 Z M47 70 L65 53 L70 47 L64 51 Z" fill="#f4c552"/>
                        <circle cx="70" cy="47" r="4.2" fill="#f4c552" stroke="#133870" stroke-width="1.2"/>
                        <circle cx="24" cy="20" r="2.2" fill="#f4c552"/>
                        <circle cx="116" cy="22" r="1.6" fill="#ffffff" opacity="0.8"/>
                        <circle cx="112" cy="74" r="2" fill="#f4c552" opacity="0.9"/>
                      </svg>
                    </span>
                    <span class="bt-stamp-bot">
                      <strong>FIRST CLASS</strong>
                      <span class="bt-stamp-serial">NO. 01 · 2026</span>
                    </span>
                  </span>
                  <span class="bt-stamp-sheen" aria-hidden="true"></span>
                  <span class="bt-stamp-margin" aria-hidden="true">ENGRAVED · PLATE 01A</span>
                </span>
                <svg class="bt-postmark" viewBox="0 0 156 76" aria-hidden="true">
                  <g class="pm-ink">
                    <circle cx="38" cy="38" r="30" fill="none" stroke="currentColor" stroke-width="2.1"/>
                    <circle cx="38" cy="38" r="23.5" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 1.5"/>
                    <text x="38" y="25" text-anchor="middle" fill="currentColor" font-size="6.2" font-weight="700" letter-spacing="1.1">KOCHI POST</text>
                    <line x1="17" y1="31" x2="59" y2="31" stroke="currentColor" stroke-width="0.9"/>
                    <text x="38" y="40.5" text-anchor="middle" fill="currentColor" font-size="7.4" font-weight="700" letter-spacing="0.4">31 DEC 26</text>
                    <line x1="17" y1="45" x2="59" y2="45" stroke="currentColor" stroke-width="0.9"/>
                    <text x="38" y="55" text-anchor="middle" fill="currentColor" font-size="6" font-weight="700" letter-spacing="1.3">★ PAID ★</text>
                    <path d="M73 19 Q87 12 101 19 T129 19 T153 19 M73 31 Q87 24 101 31 T129 31 T153 31 M73 43 Q87 36 101 43 T129 43 T153 43 M73 55 Q87 48 101 55 T129 55 T153 55" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
                  </g>
                </svg>
              </button>

              <!-- Stamp 2: Air Mail 85¢ Ochre Gold -->
              <button type="button" class="bt-stamp-card bt-stamp-dark" style="--c:#ebb338;--c-deep:#b88016;--c-hi:#1b1c1f;--rot:1deg" aria-label="Air Mail 85 cent postage stamp">
                <span class="bt-stamp-paper">
                  <span class="bt-stamp-inner">
                    <span class="bt-stamp-top">
                      <span class="bt-stamp-country">PAR AVION</span>
                      <span class="bt-stamp-denom">85<small>¢</small></span>
                    </span>
                    <span class="bt-stamp-plate">
                      <svg viewBox="0 0 140 94" aria-hidden="true">
                        <defs>
                          <pattern id="st-hatch-2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
                            <line x1="0" y1="2.5" x2="5" y2="2.5" stroke="#1b1c1f" stroke-width="0.55" opacity="0.14"/>
                          </pattern>
                        </defs>
                        <rect x="2" y="2" width="136" height="90" fill="url(#st-hatch-2)"/>
                        <!-- Engraved Cloud & Altitude Lines -->
                        <path d="M12 72 Q36 62 60 70 T110 68 T132 72" fill="none" stroke="#1b1c1f" stroke-width="1" opacity="0.45"/>
                        <path d="M12 79 Q42 70 72 78 T132 77" fill="none" stroke="#1b1c1f" stroke-width="0.9" opacity="0.32"/>
                        <circle cx="106" cy="24" r="11" fill="#fff7dc" opacity="0.72"/>
                        <!-- Engraved Postal Biplane -->
                        <g transform="translate(70,45) rotate(-12)">
                          <path d="M-42 -8 L40 -8 L35 -2 L-38 -2 Z" fill="#1b1c1f"/>
                          <path d="M-34 8 L32 8 L28 13 L-30 13 Z" fill="#1b1c1f" opacity="0.82"/>
                          <rect x="-18" y="-4" width="36" height="14" rx="5" fill="#1b1c1f"/>
                          <line x1="-22" y1="-2" x2="-22" y2="9" stroke="#1b1c1f" stroke-width="2"/>
                          <line x1="22" y1="-2" x2="22" y2="9" stroke="#1b1c1f" stroke-width="2"/>
                          <circle cx="0" cy="3" r="4" fill="#ebb338"/>
                          <line x1="0" y1="-15" x2="0" y2="21" stroke="#fff7dc" stroke-width="1.6" opacity="0.85"/>
                        </g>
                      </svg>
                    </span>
                    <span class="bt-stamp-bot">
                      <strong>AIR MAIL</strong>
                      <span class="bt-stamp-serial">NO. 02 · 2026</span>
                    </span>
                  </span>
                  <span class="bt-stamp-sheen" aria-hidden="true"></span>
                  <span class="bt-stamp-margin" aria-hidden="true">ENGRAVED · PLATE 02B</span>
                </span>
                <svg class="bt-postmark" viewBox="0 0 156 76" aria-hidden="true">
                  <g class="pm-ink">
                    <circle cx="38" cy="38" r="30" fill="none" stroke="currentColor" stroke-width="2.1"/>
                    <circle cx="38" cy="38" r="23.5" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 1.5"/>
                    <text x="38" y="25" text-anchor="middle" fill="currentColor" font-size="6.2" font-weight="700" letter-spacing="1.1">AIR DISPATCH</text>
                    <line x1="17" y1="31" x2="59" y2="31" stroke="currentColor" stroke-width="0.9"/>
                    <text x="38" y="40.5" text-anchor="middle" fill="currentColor" font-size="7.4" font-weight="700" letter-spacing="0.4">31 DEC 26</text>
                    <line x1="17" y1="45" x2="59" y2="45" stroke="currentColor" stroke-width="0.9"/>
                    <text x="38" y="55" text-anchor="middle" fill="currentColor" font-size="6" font-weight="700" letter-spacing="1.3">★ PAID ★</text>
                    <path d="M73 19 Q87 12 101 19 T129 19 T153 19 M73 31 Q87 24 101 31 T129 31 T153 31 M73 43 Q87 36 101 43 T129 43 T153 43 M73 55 Q87 48 101 55 T129 55 T153 55" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
                  </g>
                </svg>
              </button>

              <!-- Stamp 3: Special Express 120¢ Vermilion -->
              <button type="button" class="bt-stamp-card" style="--c:#df4724;--c-deep:#a62d12;--c-hi:#fff5e0;--rot:-0.8deg" aria-label="Special Express 120 cent postage stamp">
                <span class="bt-stamp-paper">
                  <span class="bt-stamp-inner">
                    <span class="bt-stamp-top">
                      <span class="bt-stamp-country">SPECIAL ISSUE</span>
                      <span class="bt-stamp-denom">120<small>¢</small></span>
                    </span>
                    <span class="bt-stamp-plate">
                      <svg viewBox="0 0 140 94" aria-hidden="true">
                        <defs>
                          <pattern id="st-hatch-3" width="4" height="4" patternUnits="userSpaceOnUse">
                            <line x1="0" y1="2" x2="4" y2="2" stroke="#fff5e0" stroke-width="0.55" opacity="0.22"/>
                          </pattern>
                        </defs>
                        <rect x="2" y="2" width="136" height="90" fill="url(#st-hatch-3)"/>
                        <!-- Light Beam Rays -->
                        <polygon points="70,25 136,8 136,42" fill="#fff5e0" opacity="0.28"/>
                        <polygon points="70,25 4,10 4,40" fill="#fff5e0" opacity="0.22"/>
                        <!-- Engraved Lighthouse -->
                        <path d="M58 72 L63 32 L77 32 L82 72 Z" fill="#fff5e0"/>
                        <path d="M61 46 L79 46 L80 54 L60 54 Z" fill="#df4724"/>
                        <rect x="61" y="26" width="18" height="6" rx="1" fill="#fff5e0"/>
                        <path d="M64 26 L70 16 L76 26 Z" fill="#fff5e0"/>
                        <circle cx="70" cy="24" r="3" fill="#ffd966"/>
                        <!-- Engraved Ocean Waves -->
                        <path d="M8 74 Q24 68 40 74 T72 74 T104 74 T134 74" fill="none" stroke="#fff5e0" stroke-width="1.6" stroke-linecap="round"/>
                        <path d="M12 82 Q28 77 44 82 T76 82 T108 82 T130 82" fill="none" stroke="#fff5e0" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
                      </svg>
                    </span>
                    <span class="bt-stamp-bot">
                      <strong>EXPRESS</strong>
                      <span class="bt-stamp-serial">NO. 03 · 2026</span>
                    </span>
                  </span>
                  <span class="bt-stamp-sheen" aria-hidden="true"></span>
                  <span class="bt-stamp-margin" aria-hidden="true">ENGRAVED · PLATE 03C</span>
                </span>
                <svg class="bt-postmark" viewBox="0 0 156 76" aria-hidden="true">
                  <g class="pm-ink">
                    <circle cx="38" cy="38" r="30" fill="none" stroke="currentColor" stroke-width="2.1"/>
                    <circle cx="38" cy="38" r="23.5" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 1.5"/>
                    <text x="38" y="25" text-anchor="middle" fill="currentColor" font-size="6.2" font-weight="700" letter-spacing="1.1">EXPRESS MAIL</text>
                    <line x1="17" y1="31" x2="59" y2="31" stroke="currentColor" stroke-width="0.9"/>
                    <text x="38" y="40.5" text-anchor="middle" fill="currentColor" font-size="7.4" font-weight="700" letter-spacing="0.4">31 DEC 26</text>
                    <line x1="17" y1="45" x2="59" y2="45" stroke="currentColor" stroke-width="0.9"/>
                    <text x="38" y="55" text-anchor="middle" fill="currentColor" font-size="6" font-weight="700" letter-spacing="1.3">★ PAID ★</text>
                    <path d="M73 19 Q87 12 101 19 T129 19 T153 19 M73 31 Q87 24 101 31 T129 31 T153 31 M73 43 Q87 36 101 43 T129 43 T153 43 M73 55 Q87 48 101 55 T129 55 T153 55" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
                  </g>
                </svg>
              </button>`;

export const template = `
      <div class="doc-header">
        <h1>Postage Stamps</h1>
        <p>Die-cut perforated cotton-rag postage stamps with engraved intaglio plates, 3D paper tilt &amp; specular sheen, micro-printed denominations, and click-positioned circular date-stamp ink cancellations.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage" data-stage-theme="light">
            <div class="bt-stamps" id="demo-stamps" data-tilt="true" data-paper="cotton" data-ink="charcoal">${STAMPS_MARKUP}
            </div>
            <div class="stage-foot">
              <span>Tilt to catch paper sheen; click anywhere on a stamp to cancel it with ink.</span>
              <span class="stage-badge">Cancelled: <strong id="ps-count">0 / 3</strong></span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="postage-stamps" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="ps-perf" label="Perforation Pitch" min="8" max="16" step="2" value="12" unit="px"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Postmark Ink</span>
                <div class="pill-set" id="ps-ink">
                  <button type="button" class="pill-opt active" data-ink="charcoal">Charcoal</button>
                  <button type="button" class="pill-opt" data-ink="vermilion">Vermilion</button>
                  <button type="button" class="pill-opt" data-ink="indigo">Indigo</button>
                </div>
              </div>
              <div class="seg-ctrl">
                <span class="ctrl-label">Paper Stock</span>
                <div class="pill-set" id="ps-paper">
                  <button type="button" class="pill-opt active" data-paper="cotton">Cotton Cream</button>
                  <button type="button" class="pill-opt" data-paper="white">Crisp White</button>
                </div>
              </div>
            </div>
            <div class="ctrl-row">
              <label class="switch-ctrl">
                <input type="checkbox" id="ps-tilt" checked>
                <span class="switch-track"></span>
                <span>3D Paper Tilt &amp; Sheen</span>
              </label>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="docs-btn" id="ps-stamp-all">Stamp All</button>
                <button type="button" class="docs-btn" id="ps-clear">Clear Postmarks</button>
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
                <tr><td class="prop-name">--perf</td><td class="prop-type">CSS length</td><td class="prop-def">12px</td><td>Pitch of the repeating radial-gradient die-cut perforation teeth.</td></tr>
                <tr><td class="prop-name">data-paper</td><td class="prop-type">'cotton' | 'white'</td><td class="prop-def">'cotton'</td><td>Archival cotton-rag cream or bright white philatelic paper stock.</td></tr>
                <tr><td class="prop-name">data-ink</td><td class="prop-type">'charcoal' | 'vermilion' | 'indigo'</td><td class="prop-def">'charcoal'</td><td>Rubber-stamp cancellation ink pigment rendered with <code>multiply</code> blend.</td></tr>
                <tr><td class="prop-name">data-tilt</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Enables pointer-tracked 3D paper tilt and specular sheen reflection.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>postage-stamps.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-stamps">Copy code</button></div>
          <pre><code id="code-stamps"></code></pre>
        </div>
      </div>`;

const STANDALONE_TOKENS = `:root {
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 32px; background: #f6f6f6; font-family: var(--font-sans); }`;

export async function init(root, ctx) {
  const wrap = root.querySelector('#demo-stamps');
  const cards = [...wrap.querySelectorAll('.bt-stamp-card')];
  const perfSlider = root.querySelector('#ps-perf');
  const tiltChk = root.querySelector('#ps-tilt');
  const countEl = root.querySelector('#ps-count');
  const codeEl = root.querySelector('#code-stamps');
  const inkBtns = [...root.querySelectorAll('#ps-ink .pill-opt')];
  const paperBtns = [...root.querySelectorAll('#ps-paper .pill-opt')];
  const stampAllBtn = root.querySelector('#ps-stamp-all');
  const clearBtn = root.querySelector('#ps-clear');
  const resetBtn = root.querySelector('[data-reset="postage-stamps"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let inkMode = 'charcoal';
  let paperMode = 'cotton';
  const timers = new Set();

  function schedule(fn, ms) {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearTimers() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
  }

  function syncCount() {
    const n = cards.filter((c) => c.classList.contains('stamped')).length;
    countEl.textContent = `${n} / ${cards.length}`;
  }

  function cancelStamp(card, clientX, clientY, delaySound = 0) {
    const r = card.getBoundingClientRect();
    let px = 52;
    let py = 30;
    if (typeof clientX === 'number' && r.width > 0 && r.height > 0) {
      px = Math.min(72, Math.max(28, ((clientX - r.left) / r.width) * 100));
      py = Math.min(68, Math.max(22, ((clientY - r.top) / r.height) * 100));
    }
    const rot = `${(-16 + Math.random() * 10).toFixed(1)}deg`;
    card.style.setProperty('--pm-x', `${px.toFixed(1)}%`);
    card.style.setProperty('--pm-y', `${py.toFixed(1)}%`);
    card.style.setProperty('--pm-r', rot);
    card.classList.remove('stamped');
    void card.offsetWidth;
    card.classList.add('stamped', 'recoiling');
    schedule(() => card.classList.remove('recoiling'), 110);
    schedule(() => {
      if (ctx.isActive()) ctx.sfx?.stamp?.();
    }, ctx.reducedMotion() ? 0 : (75 + delaySound));
    syncCount();
  }

  cards.forEach((card) => {
    card.addEventListener('pointerenter', () => {
      if (tiltChk.checked) ctx.sfx?.paper?.();
    });
    card.addEventListener('pointermove', (e) => {
      if (!tiltChk.checked || ctx.reducedMotion()) return;
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      const rx = `${((0.5 - ny) * 13).toFixed(2)}deg`;
      const ry = `${((nx - 0.5) * 13).toFixed(2)}deg`;
      card.style.setProperty('--rx', rx);
      card.style.setProperty('--ry', ry);
      card.style.setProperty('--lift', '-6px');
      card.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
      card.style.setProperty('--sheen', '1');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--lift', '0px');
      card.style.setProperty('--sheen', '0');
    });
    card.addEventListener('click', (e) => {
      cancelStamp(card, e.clientX, e.clientY, 0);
    });
  });

  function clearStamps() {
    cards.forEach((c) => c.classList.remove('stamped'));
    syncCount();
    ctx.sfx?.clink?.();
  }

  function updateStamps() {
    const perf = Number(perfSlider.value);
    const tilt = tiltChk.checked;
    wrap.style.setProperty('--perf', `${perf}px`);
    wrap.dataset.tilt = String(tilt);
    wrap.dataset.ink = inkMode;
    wrap.dataset.paper = paperMode;
    const dirty = perf !== 12 || !tilt || inkMode !== 'charcoal' || paperMode !== 'cotton';
    ctx.setReset(dirty);

    const raw = `<div class="bt-stamps" data-tilt="${tilt}" data-paper="${paperMode}" data-ink="${inkMode}" style="--perf:${perf}px">${STAMPS_MARKUP}
</div>

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
const wrap = document.querySelector('.bt-stamps');
const cards = [...wrap.querySelectorAll('.bt-stamp-card')];
const tiltEnabled = wrap.dataset.tilt !== 'false';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function cancelStamp(card, clientX, clientY) {
  const r = card.getBoundingClientRect();
  let px = 52, py = 30;
  if (typeof clientX === 'number' && r.width > 0 && r.height > 0) {
    px = Math.min(72, Math.max(28, ((clientX - r.left) / r.width) * 100));
    py = Math.min(68, Math.max(22, ((clientY - r.top) / r.height) * 100));
  }
  card.style.setProperty('--pm-x', px.toFixed(1) + '%');
  card.style.setProperty('--pm-y', py.toFixed(1) + '%');
  card.style.setProperty('--pm-r', (-16 + Math.random() * 10).toFixed(1) + 'deg');
  card.classList.remove('stamped');
  void card.offsetWidth;
  card.classList.add('stamped', 'recoiling');
  setTimeout(() => card.classList.remove('recoiling'), 110);
}

cards.forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (!tiltEnabled || reduced()) return;
    const r = card.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    card.style.setProperty('--rx', ((0.5 - ny) * 13).toFixed(2) + 'deg');
    card.style.setProperty('--ry', ((nx - 0.5) * 13).toFixed(2) + 'deg');
    card.style.setProperty('--lift', '-6px');
    card.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
    card.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
    card.style.setProperty('--sheen', '1');
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--lift', '0px');
    card.style.setProperty('--sheen', '0');
  });
  card.addEventListener('click', (e) => cancelStamp(card, e.clientX, e.clientY));
});
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  perfSlider.addEventListener('input', updateStamps);
  tiltChk.addEventListener('change', updateStamps);
  inkBtns.forEach((b) => b.addEventListener('click', () => {
    inkBtns.forEach((x) => x.classList.toggle('active', x === b));
    inkMode = b.dataset.ink;
    updateStamps();
  }));
  paperBtns.forEach((b) => b.addEventListener('click', () => {
    paperBtns.forEach((x) => x.classList.toggle('active', x === b));
    paperMode = b.dataset.paper;
    updateStamps();
  }));
  stampAllBtn.addEventListener('click', () => {
    cards.forEach((c, idx) => schedule(() => cancelStamp(c, null, null, 0), idx * 140));
  });
  clearBtn.addEventListener('click', clearStamps);
  resetBtn.addEventListener('click', () => {
    perfSlider.value = 12;
    tiltChk.checked = true;
    inkMode = 'charcoal';
    paperMode = 'cotton';
    inkBtns.forEach((x) => x.classList.toggle('active', x.dataset.ink === 'charcoal'));
    paperBtns.forEach((x) => x.classList.toggle('active', x.dataset.paper === 'cotton'));
    clearStamps();
    updateStamps();
  });

  syncCount();
  updateStamps();
  return {
    onActivate() {},
    onDeactivate() { clearTimers(); },
  };
}
