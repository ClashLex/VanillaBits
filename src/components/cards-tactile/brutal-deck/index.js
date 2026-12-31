export const meta = {
  id: 'brutal-deck',
  label: 'Brutal Deck',
  category: 'cards-tactile',
  keywords: 'brutal deck cards stack',
  filename: 'brutal-deck.html',
};

export const template = `
      <div class="doc-header">
        <h1>Brutal Deck</h1>
        <p>A neo-brutalist card stack. Swipe or drag the top card away, or press Enter, to send it to the back.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>
      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage">
            <div class="nx-deck" id="demo-brutal-deck" data-palette="monochrome" tabindex="0" role="button" aria-label="Next card">
              <div>Ship it<small>Swipe me away</small></div>
              <div>Zero deps<small>Just the platform</small></div>
              <div>Own it<small>Copy and change it</small></div>
            </div>
            <div class="stage-foot">
              <span>Drag past the swipe threshold or press Enter / Space to cycle cards.</span>
              <span class="stage-badge">Swiped: <strong id="bd-count">0</strong></span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="brutal-deck" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="controls-grid">
              <elastic-slider id="bd-threshold" label="Swipe Threshold" min="40" max="130" step="5" value="70" unit="px"></elastic-slider>
              <elastic-slider id="bd-offset" label="Stack Offset" min="4" max="18" step="1" value="10" unit="px"></elastic-slider>
              <elastic-slider id="bd-tilt" label="Card Tilt" min="0" max="8" step="0.5" value="3" unit="°"></elastic-slider>
            </div>
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Palette</span>
                <div class="pill-set" id="bd-palette">
                  <button type="button" class="pill-opt active" data-palette="monochrome">Monochrome</button>
                  <button type="button" class="pill-opt" data-palette="acid">Acid</button>
                  <button type="button" class="pill-opt" data-palette="paper">Paper</button>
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
                <tr><td class="prop-name">threshold</td><td class="prop-type">number</td><td class="prop-def">70</td><td>Horizontal drag distance in px required to throw the top card to the back.</td></tr>
                <tr><td class="prop-name">--bd-offset</td><td class="prop-type">CSS length</td><td class="prop-def">10px</td><td>Diagonal X/Y peek offset between stacked cards in the deck.</td></tr>
                <tr><td class="prop-name">--bd-tilt</td><td class="prop-type">CSS angle</td><td class="prop-def">3deg</td><td>Rotation step in degrees fanned across lower cards in the stack.</td></tr>
                <tr><td class="prop-name">data-palette</td><td class="prop-type">'monochrome' | 'acid' | 'paper'</td><td class="prop-def">'monochrome'</td><td>Neo-brutalist card stock, border, and hard offset shadow theme.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>brutal-deck.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-brutal-deck">Copy code</button></div>
          <pre><code id="code-brutal-deck"></code></pre>
        </div>
      </div>`;

function initBrutalDeck(el, opts = {}) {
  const cfg = { threshold: 70, onSwipe: null, ...opts };
  let x0 = null;
  let busy = false;
  let timer = 0;

  const top = () => el.firstElementChild;
  const send = (dir) => {
    if (busy || !top()) return;
    busy = true;
    const card = top();
    card.style.transform = `translateX(${dir * 130}%) rotate(${dir * 14}deg)`;
    timer = window.setTimeout(() => {
      card.style.transform = '';
      el.append(card);
      busy = false;
      timer = 0;
    }, 250);
    if (typeof cfg.onSwipe === 'function') cfg.onSwipe();
  };

  const onDown = (e) => {
    if (busy) return;
    x0 = e.clientX;
    try { el.setPointerCapture(e.pointerId); } catch {}
  };
  const onMove = (e) => {
    if (x0 !== null && !busy && top()) {
      const dx = e.clientX - x0;
      top().style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
    }
  };
  const onEnd = (e) => {
    if (x0 === null) return;
    const d = e.clientX - x0;
    x0 = null;
    if (Math.abs(d) > cfg.threshold) {
      send(Math.sign(d));
    } else if (!busy && top()) {
      top().style.transform = '';
    }
  };
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      send(1);
    }
  };

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onEnd);
  el.addEventListener('pointercancel', onEnd);
  el.addEventListener('keydown', onKey);

  return {
    setThreshold(v) { cfg.threshold = v; },
    cancelPending() {
      if (timer) {
        clearTimeout(timer);
        timer = 0;
        const card = top();
        if (card) { card.style.transform = ''; el.append(card); }
        busy = false;
      }
      x0 = null;
    },
    destroy() {
      if (timer) clearTimeout(timer);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onEnd);
      el.removeEventListener('pointercancel', onEnd);
      el.removeEventListener('keydown', onKey);
    },
  };
}

const STANDALONE_SCRIPT = `function initBrutalDeck(el, { threshold = 70 } = {}) {
  let x0 = null, busy = false;
  const top = () => el.firstElementChild;
  const send = dir => {
    if (busy || !top()) return;
    busy = true;
    const card = top();
    card.style.transform = \`translateX(\${dir * 130}%) rotate(\${dir * 14}deg)\`;
    setTimeout(() => { card.style.transform = ''; el.append(card); busy = false; }, 250);
  };
  el.addEventListener('pointerdown', e => {
    if (busy) return;
    x0 = e.clientX;
    try { el.setPointerCapture(e.pointerId); } catch {}
  });
  el.addEventListener('pointermove', e => {
    if (x0 !== null && !busy && top()) {
      const dx = e.clientX - x0;
      top().style.transform = \`translateX(\${dx}px) rotate(\${dx / 14}deg)\`;
    }
  });
  const end = e => {
    if (x0 === null) return;
    const d = e.clientX - x0;
    x0 = null;
    if (Math.abs(d) > threshold) send(Math.sign(d));
    else if (!busy && top()) top().style.transform = '';
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); send(1); }
  });
}`;

export async function init(root, ctx) {
  const deckEl = root.querySelector('#demo-brutal-deck');
  const countEl = root.querySelector('#bd-count');
  const codeEl = root.querySelector('#code-brutal-deck');
  const thresholdSlider = root.querySelector('#bd-threshold');
  const offsetSlider = root.querySelector('#bd-offset');
  const tiltSlider = root.querySelector('#bd-tilt');
  const paletteBtns = [...root.querySelectorAll('#bd-palette .pill-opt')];
  const resetBtn = root.querySelector('[data-reset="brutal-deck"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let palette = 'monochrome';
  let swiped = 0;

  const ctrl = initBrutalDeck(deckEl, {
    threshold: 70,
    onSwipe() {
      swiped += 1;
      countEl.textContent = String(swiped);
      ctx.sfx?.paper?.();
    },
  });

  function updateDeck() {
    const threshold = Number(thresholdSlider.value);
    const offset = Number(offsetSlider.value);
    const tilt = Number(tiltSlider.value);

    ctrl.setThreshold(threshold);
    deckEl.dataset.palette = palette;
    deckEl.style.setProperty('--bd-offset', `${offset}px`);
    deckEl.style.setProperty('--bd-tilt', `${tilt}deg`);

    const dirty = threshold !== 70 || offset !== 10 || tilt !== 3 || palette !== 'monochrome';
    ctx.setReset(dirty);

    const raw = `<div class="nx-deck" data-palette="${palette}" style="--bd-offset:${offset}px;--bd-tilt:${tilt}deg" tabindex="0" role="button" aria-label="Next card">
  <div>Ship it<small>Swipe me away</small></div>
  <div>Zero deps<small>Just the platform</small></div>
  <div>Own it<small>Copy and change it</small></div>
</div>

<style>
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 32px; background: #0d0e11; }

${standaloneCss}
</style>

<script>
${STANDALONE_SCRIPT}
initBrutalDeck(document.querySelector('.nx-deck'), { threshold: ${threshold} });
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  [thresholdSlider, offsetSlider, tiltSlider].forEach((s) => s.addEventListener('input', updateDeck));
  paletteBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      paletteBtns.forEach((b) => b.classList.toggle('active', b === btn));
      palette = btn.dataset.palette;
      updateDeck();
    });
  });
  resetBtn.addEventListener('click', () => {
    thresholdSlider.value = 70;
    offsetSlider.value = 10;
    tiltSlider.value = 3;
    palette = 'monochrome';
    paletteBtns.forEach((b) => b.classList.toggle('active', b.dataset.palette === 'monochrome'));
    updateDeck();
  });

  updateDeck();
  return {
    onActivate() {},
    onDeactivate() { ctrl.cancelPending(); },
  };
}
