export const meta = {
  id: 'linen-postcard',
  label: 'Linen Postcard',
  category: 'cards-tactile',
  keywords: 'buttoned linen postcard ruled cotton stationery form stamp postmark',
  filename: 'linen-postcard.html',
};

const CANCEL_SVG = `<svg class="bt-pc-cancel" id="pc-cancel" viewBox="0 0 156 76" aria-hidden="true">
                <circle cx="38" cy="38" r="29" fill="none" stroke="currentColor" stroke-width="2.1"/>
                <circle cx="38" cy="38" r="22" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 1.5"/>
                <text x="38" y="27" text-anchor="middle" fill="currentColor" font-size="6.2" font-weight="700" letter-spacing="1">DISPATCHED</text>
                <text x="38" y="40.5" text-anchor="middle" fill="currentColor" font-size="7.2" font-weight="700">31 DEC 26</text>
                <text x="38" y="53" text-anchor="middle" fill="currentColor" font-size="5.8" font-weight="700" letter-spacing="1.2">★ SENT ★</text>
                <path d="M72 22 Q86 15 100 22 T128 22 T152 22 M72 38 Q86 31 100 38 T128 38 T152 38 M72 54 Q86 47 100 54 T128 54 T152 54" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              </svg>`;

export const template = `
      <div class="doc-header">
        <h1>Linen Postcard</h1>
        <p>Two-column warm cotton stationery card with 36px baseline-aligned ruled message lines, perforated corner stamp, validation shake, and a rubber-stamp cancellation animation on dispatch.</p>
      </div>
      <div class="docs-toolbar" data-toolbar></div>

      <div class="panel" data-panel="preview">
        <div class="stage-shell">
          <div class="stage" data-stage-theme="light">
            <form class="bt-postcard" id="demo-postcard" data-stock="linen" data-stamp="vermilion" novalidate>
              <div class="bt-pc-left">
                <span class="bt-pc-kicker">AIR MAIL POSTCARD</span>
                <textarea class="bt-pc-msg" id="pc-msg" rows="4" placeholder="Write a quick note on the ruled linen..." required>Built with zero dependencies and crisp tactile craft.</textarea>
              </div>
              <div class="bt-pc-right">
                <div class="bt-pc-stamp-row">
                  <div class="bt-pc-mini-stamp" aria-hidden="true"><span>42¢</span></div>
                </div>
                <label class="bt-pc-field"><span>TO</span><input type="text" id="pc-to" value="VanillaBits Studio" required></label>
                <label class="bt-pc-field"><span>FROM</span><input type="text" id="pc-from" value="Kochi, IN"></label>
                <button type="submit" class="bt-key bt-key-hot bt-pc-send">Postmark &amp; Send</button>
              </div>
              ${CANCEL_SVG}
            </form>
            <div class="stage-foot">
              <span id="pc-status" aria-live="polite">Edit the note and hit Postmark &amp; Send to stamp the corner.</span>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head">
            <h2>Customize</h2>
            <button type="button" class="reset-btn" data-reset="linen-postcard" disabled>Reset</button>
          </div>
          <div class="customize-card">
            <div class="ctrl-row">
              <div class="seg-ctrl">
                <span class="ctrl-label">Paper Stock</span>
                <div class="pill-set" id="pc-stock">
                  <button type="button" class="pill-opt active" data-stock="linen">Linen Cream</button>
                  <button type="button" class="pill-opt" data-stock="ivory">Warm Ivory</button>
                  <button type="button" class="pill-opt" data-stock="white">Crisp White</button>
                </div>
              </div>
              <div class="seg-ctrl">
                <span class="ctrl-label">Stamp Ink</span>
                <div class="pill-set" id="pc-stamp">
                  <button type="button" class="pill-opt active" data-stamp="vermilion">Vermilion</button>
                  <button type="button" class="pill-opt" data-stamp="cobalt">Cobalt</button>
                  <button type="button" class="pill-opt" data-stamp="emerald">Emerald</button>
                </div>
              </div>
              <button type="button" class="docs-btn" id="pc-clear">Clear Postmark</button>
            </div>
          </div>
        </div>

        <div class="section-block" style="margin-top:22px">
          <div class="section-head"><h2>Props</h2></div>
          <div class="props-wrap">
            <table class="props-table">
              <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
              <tbody>
                <tr><td class="prop-name">line-height</td><td class="prop-type">CSS length</td><td class="prop-def">36px</td><td>Locks textarea baseline to the repeating horizontal rule gradient.</td></tr>
                <tr><td class="prop-name">data-stock</td><td class="prop-type">'linen' | 'ivory' | 'white'</td><td class="prop-def">'linen'</td><td>Cross-woven cotton stationery surface tone.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="panel" data-panel="code" hidden>
        <div class="code-box">
          <div class="code-head"><span>linen-postcard.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-postcard">Copy code</button></div>
          <pre><code id="code-postcard"></code></pre>
        </div>
      </div>`;

const STANDALONE_TOKENS = `:root {
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f6f6f6; font-family: var(--font-sans); }`;

export async function init(root, ctx) {
  const form = root.querySelector('#demo-postcard');
  const msgEl = root.querySelector('#pc-msg');
  const toEl = root.querySelector('#pc-to');
  const statusEl = root.querySelector('#pc-status');
  const codeEl = root.querySelector('#code-postcard');
  const stockBtns = [...root.querySelectorAll('#pc-stock .pill-opt')];
  const stampBtns = [...root.querySelectorAll('#pc-stamp .pill-opt')];
  const clearBtn = root.querySelector('#pc-clear');
  const resetBtn = root.querySelector('[data-reset="linen-postcard"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let stock = 'linen';
  let stamp = 'vermilion';
  let stampTimer = 0;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!msgEl.value.trim() || !toEl.value.trim()) {
      form.classList.remove('shake');
      void form.offsetWidth;
      form.classList.add('shake');
      statusEl.textContent = 'Add a message and recipient before postmarking.';
      ctx.sfx?.tone?.(140, { vol: 0.14, len: 0.08, to: 90 });
      return;
    }
    form.classList.remove('sent');
    void form.offsetWidth;
    form.classList.add('sent');
    statusEl.textContent = `Postmarked and queued for ${toEl.value.trim()}.`;
    if (stampTimer) clearTimeout(stampTimer);
    stampTimer = window.setTimeout(() => {
      stampTimer = 0;
      if (ctx.isActive()) ctx.sfx?.stamp?.();
    }, ctx.reducedMotion() ? 0 : 80);
  });

  function updatePostcard() {
    form.dataset.stock = stock;
    form.dataset.stamp = stamp;
    ctx.setReset(stock !== 'linen' || stamp !== 'vermilion');

    const raw = `<form class="bt-postcard" data-stock="${stock}" data-stamp="${stamp}" novalidate>
  <div class="bt-pc-left">
    <span class="bt-pc-kicker">AIR MAIL POSTCARD</span>
    <textarea class="bt-pc-msg" rows="4" placeholder="Write a quick note on the ruled linen..." required>Built with zero dependencies and crisp tactile craft.</textarea>
  </div>
  <div class="bt-pc-right">
    <div class="bt-pc-stamp-row">
      <div class="bt-pc-mini-stamp" aria-hidden="true"><span>42¢</span></div>
    </div>
    <label class="bt-pc-field"><span>TO</span><input type="text" value="VanillaBits Studio" required></label>
    <label class="bt-pc-field"><span>FROM</span><input type="text" value="Kochi, IN"></label>
    <button type="submit" class="bt-key bt-key-hot bt-pc-send">Postmark &amp; Send</button>
  </div>
  ${CANCEL_SVG.replace(' id="pc-cancel"', '')}
</form>

<style>
${STANDALONE_TOKENS}

${standaloneCss}
</style>

<script>
const form = document.querySelector('.bt-postcard');
const msgEl = form.querySelector('.bt-pc-msg');
const toEl = form.querySelector('.bt-pc-field input');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!msgEl.value.trim() || !toEl.value.trim()) {
    form.classList.remove('shake');
    void form.offsetWidth;
    form.classList.add('shake');
    return;
  }
  form.classList.remove('sent');
  void form.offsetWidth;
  form.classList.add('sent');
});
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  stockBtns.forEach((b) => b.addEventListener('click', () => {
    stockBtns.forEach((x) => x.classList.toggle('active', x === b));
    stock = b.dataset.stock;
    updatePostcard();
  }));
  stampBtns.forEach((b) => b.addEventListener('click', () => {
    stampBtns.forEach((x) => x.classList.toggle('active', x === b));
    stamp = b.dataset.stamp;
    updatePostcard();
  }));
  clearBtn.addEventListener('click', () => {
    form.classList.remove('sent');
    statusEl.textContent = 'Postmark cleared — ready to stamp again.';
  });
  resetBtn.addEventListener('click', () => {
    stock = 'linen';
    stamp = 'vermilion';
    form.classList.remove('sent');
    stockBtns.forEach((x) => x.classList.toggle('active', x.dataset.stock === 'linen'));
    stampBtns.forEach((x) => x.classList.toggle('active', x.dataset.stamp === 'vermilion'));
    updatePostcard();
  });

  updatePostcard();
  return {
    onActivate() {},
    onDeactivate() {
      if (stampTimer) { clearTimeout(stampTimer); stampTimer = 0; }
    },
  };
}
