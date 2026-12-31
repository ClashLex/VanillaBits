export const meta = {
  id: 'split-flap',
  label: 'Split-Flap Board',
  category: 'displays-motion',
  keywords: 'split flap board departure airport mechanical',
  filename: 'split-flap.html',
};

const MESSAGES = ['VANILLA', 'NO DEPS', 'CLASHLEX', 'SHIP IT'];

export const template = `
<div class="doc-header">
  <h1>Split-Flap Board</h1>
  <p>A departure board whose letters clack through the alphabet to the next message. Click to advance.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>
<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage">
      <div class="nx-flap-wrap">
        <button type="button" class="nx-flap" id="demo-split-flap" aria-label="Next message"></button>
      </div>
      <div class="stage-foot">
        <span>Click the departure board or pick a message below to cascade the flaps.</span>
        <span class="stage-badge">Showing: <strong id="flap-readout">VANILLA</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <div style="display:flex;align-items:center;gap:8px">
        <button type="button" class="docs-btn" id="flap-replay">Replay</button>
        <button type="button" class="reset-btn" data-reset="split-flap" disabled>Reset</button>
      </div>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="flap-speed" label="Clack Speed" min="30" max="140" step="5" value="60" unit="ms"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Message</span>
          <div class="pill-set" id="flap-msg">
            <button type="button" class="pill-opt active" data-msg="0">VANILLA</button>
            <button type="button" class="pill-opt" data-msg="1">NO DEPS</button>
            <button type="button" class="pill-opt" data-msg="2">CLASHLEX</button>
            <button type="button" class="pill-opt" data-msg="3">SHIP IT</button>
          </div>
        </div>
        <label class="switch-ctrl">
          <input type="checkbox" id="flap-auto">
          <span class="switch-track"></span>
          <span>Auto-Cycle</span>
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
          <tr><td class="prop-name">speedMs</td><td class="prop-type">number</td><td class="prop-def">60</td><td>Step interval in ms per character drum tick during flip transitions.</td></tr>
          <tr><td class="prop-name">messages</td><td class="prop-type">string[]</td><td class="prop-def">['VANILLA', ...]</td><td>Departure board messages cycled on click or auto-cycle.</td></tr>
          <tr><td class="prop-name">autoCycle</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Automatically advances to the next message every 2.8 seconds.</td></tr>
          <tr><td class="prop-name">cells</td><td class="prop-type">number</td><td class="prop-def">9</td><td>Number of split-flap character columns displayed on the board.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-split-flap">Copy code</button></div>
    <pre><code id="code-split-flap"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const flapEl = root.querySelector('#demo-split-flap');
  const readout = root.querySelector('#flap-readout');
  const speedSlider = root.querySelector('#flap-speed');
  const msgBtns = Array.from(root.querySelectorAll('#flap-msg .pill-opt'));
  const autoChk = root.querySelector('#flap-auto');
  const replayBtn = root.querySelector('#flap-replay');
  const resetBtn = root.querySelector('[data-reset="split-flap"]');
  const codeEl = root.querySelector('#code-split-flap');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const ABC = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const cells = Array.from({ length: 9 }, () => flapEl.appendChild(document.createElement('span')));
  let msgIdx = 0;
  let timer = 0;
  let autoTimer = 0;

  function syncPills() {
    msgBtns.forEach((btn, idx) => btn.classList.toggle('active', idx === msgIdx));
    readout.textContent = MESSAGES[msgIdx];
  }

  function clearStepTimer() {
    clearInterval(timer);
    timer = 0;
  }

  function stopAutoCycle() {
    clearInterval(autoTimer);
    autoTimer = 0;
  }

  function showMessage(text, { fromStart = false, playSfx = false, instant = false } = {}) {
    clearStepTimer();
    const speedMs = Number(speedSlider.value) || 60;
    flapEl.style.setProperty('--flap-ms', `${speedMs}ms`);
    const goal = text.padEnd(9).split('');
    flapEl.setAttribute('aria-label', `${text}. Next message`);
    syncPills();

    if (fromStart) {
      cells.forEach((c) => {
        c.textContent = ' ';
        c.classList.remove('go');
      });
    }
    if (instant || ctx.reducedMotion()) {
      cells.forEach((c, k) => {
        c.textContent = goal[k];
        c.classList.remove('go');
      });
      return;
    }
    if (playSfx && ctx.isActive()) ctx.sfx.flips(260);

    timer = setInterval(() => {
      if (!ctx.isActive()) {
        clearStepTimer();
        return;
      }
      let busy = false;
      cells.forEach((c, k) => {
        if (c.textContent === goal[k]) {
          c.classList.remove('go');
          return;
        }
        busy = true;
        c.textContent = ABC[(ABC.indexOf(c.textContent || ' ') + 1) % ABC.length];
        c.classList.remove('go');
        void c.offsetWidth;
        c.classList.add('go');
      });
      if (!busy) clearStepTimer();
    }, speedMs);
  }

  function startAutoCycle() {
    stopAutoCycle();
    if (!autoChk.checked || !ctx.isActive()) return;
    autoTimer = setInterval(() => {
      if (!ctx.isActive()) {
        stopAutoCycle();
        return;
      }
      msgIdx = (msgIdx + 1) % MESSAGES.length;
      showMessage(MESSAGES[msgIdx], { playSfx: false });
      updateCode();
    }, 2800);
  }

  function buildSnippet() {
    const speedMs = Number(speedSlider.value) || 60;
    const autoCycle = autoChk.checked;
    const rotated = MESSAGES.slice(msgIdx).concat(MESSAGES.slice(0, msgIdx));
    return `<div class="nx-flap-wrap">
  <button type="button" class="nx-flap" style="--flap-ms:${speedMs}ms" aria-label="${rotated[0]}. Next message"></button>
</div>

<style>
${standaloneCss.trim()}
</style>

<script>
function initSplitFlap(el) {
  const msgs = ${JSON.stringify(rotated)};
  const abc = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const speedMs = ${speedMs};
  const autoCycle = ${autoCycle};
  const cells = Array.from({ length: 9 }, () => el.appendChild(document.createElement('span')));
  let i = 0, timer = 0, autoTimer = 0;

  const show = (text) => {
    clearInterval(timer);
    const goal = text.padEnd(9).split('');
    el.setAttribute('aria-label', \`\${text}. Next message\`);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cells.forEach((c, k) => { c.textContent = goal[k]; });
      return;
    }
    timer = setInterval(() => {
      let busy = false;
      cells.forEach((c, k) => {
        if (c.textContent === goal[k]) { c.classList.remove('go'); return; }
        busy = true;
        c.textContent = abc[(abc.indexOf(c.textContent || ' ') + 1) % abc.length];
        c.classList.remove('go'); void c.offsetWidth; c.classList.add('go');
      });
      if (!busy) clearInterval(timer);
    }, speedMs);
  };

  el.addEventListener('click', () => show(msgs[++i % msgs.length]));
  if (autoCycle) {
    autoTimer = setInterval(() => show(msgs[++i % msgs.length]), 2800);
  }
  show(msgs[0]);
}
initSplitFlap(document.querySelector('.nx-flap'));
<\/script>`;
  }

  function updateCode() {
    const speedMs = Number(speedSlider.value) || 60;
    flapEl.style.setProperty('--flap-ms', `${speedMs}ms`);
    ctx.setReset(speedMs !== 60 || msgIdx !== 0 || autoChk.checked);
    ctx.setCode(codeEl, buildSnippet());
  }

  flapEl.addEventListener('click', () => {
    msgIdx = (msgIdx + 1) % MESSAGES.length;
    showMessage(MESSAGES[msgIdx], { playSfx: true });
    updateCode();
  });

  msgBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      msgIdx = Number(btn.dataset.msg) || 0;
      showMessage(MESSAGES[msgIdx], { playSfx: true });
      updateCode();
    });
  });

  speedSlider.addEventListener('input', () => {
    updateCode();
    if (timer) showMessage(MESSAGES[msgIdx], { playSfx: false });
  });

  autoChk.addEventListener('change', () => {
    if (autoChk.checked) startAutoCycle();
    else stopAutoCycle();
    updateCode();
  });

  replayBtn.addEventListener('click', () => {
    showMessage(MESSAGES[msgIdx], { fromStart: true, playSfx: true });
  });

  resetBtn.addEventListener('click', () => {
    speedSlider.value = 60;
    msgIdx = 0;
    autoChk.checked = false;
    stopAutoCycle();
    showMessage(MESSAGES[0], { fromStart: true, playSfx: false });
    updateCode();
  });

  showMessage(MESSAGES[0], { instant: true });
  updateCode();

  return {
    onActivate() {
      if (autoChk.checked) startAutoCycle();
    },
    onDeactivate() {
      clearStepTimer();
      stopAutoCycle();
    },
  };
}
