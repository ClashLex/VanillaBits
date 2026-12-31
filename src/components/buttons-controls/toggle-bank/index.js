export const meta = {
  id: 'toggle-bank',
  label: 'Toggle Bank',
  category: 'buttons-controls',
  keywords: 'buttoned toggle bank rocker dip switches binary hex hardware led',
  filename: 'toggle-bank.html',
};

export const template = `
  <div class="doc-header">
    <h1>Toggle Bank</h1>
    <p>Physical 3D pivoting hardware rocker switches paired with recessed vermilion LED indicators, a 4-pin DIP switch block, live binary/hex telemetry, and distinct latch/snap Web Audio.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage" data-stage-theme="light">
        <div class="bt-bank-chassis" id="demo-tbank" data-dip="vermilion">
          <div class="bt-bank-top">
            <div class="bt-rocker-row" role="group" aria-label="Hardware rocker switches">
              <div class="bt-rocker-cell"><i class="bt-bank-led" data-led="3"></i><button type="button" class="bt-rocker" role="switch" aria-checked="true" data-bit="3" aria-label="Bit 3 PWR"><span class="bt-rocker-cap"><span>I</span><span>O</span></span></button><span class="bt-rocker-lbl">PWR</span></div>
              <div class="bt-rocker-cell"><i class="bt-bank-led" data-led="2"></i><button type="button" class="bt-rocker" role="switch" aria-checked="false" data-bit="2" aria-label="Bit 2 SYNC"><span class="bt-rocker-cap"><span>I</span><span>O</span></span></button><span class="bt-rocker-lbl">SYNC</span></div>
              <div class="bt-rocker-cell"><i class="bt-bank-led" data-led="1"></i><button type="button" class="bt-rocker" role="switch" aria-checked="true" data-bit="1" aria-label="Bit 1 AUX"><span class="bt-rocker-cap"><span>I</span><span>O</span></span></button><span class="bt-rocker-lbl">AUX</span></div>
              <div class="bt-rocker-cell"><i class="bt-bank-led" data-led="0"></i><button type="button" class="bt-rocker" role="switch" aria-checked="false" data-bit="0" aria-label="Bit 0 REC"><span class="bt-rocker-cap"><span>I</span><span>O</span></span></button><span class="bt-rocker-lbl">REC</span></div>
            </div>
            <div class="bt-dip-block" role="group" aria-label="4-pin DIP switch bank">
              <div class="bt-dip-head"><span>ON</span><span>DIP-4</span></div>
              <div class="bt-dip-pins">
                <button type="button" class="bt-dip-pin" role="switch" aria-checked="true" data-dip-bit="3" aria-label="DIP 1"><span class="bt-dip-slot"><span class="bt-dip-nub"></span></span><small>1</small></button>
                <button type="button" class="bt-dip-pin" role="switch" aria-checked="false" data-dip-bit="2" aria-label="DIP 2"><span class="bt-dip-slot"><span class="bt-dip-nub"></span></span><small>2</small></button>
                <button type="button" class="bt-dip-pin" role="switch" aria-checked="true" data-dip-bit="1" aria-label="DIP 3"><span class="bt-dip-slot"><span class="bt-dip-nub"></span></span><small>3</small></button>
                <button type="button" class="bt-dip-pin" role="switch" aria-checked="false" data-dip-bit="0" aria-label="DIP 4"><span class="bt-dip-slot"><span class="bt-dip-nub"></span></span><small>4</small></button>
              </div>
            </div>
          </div>
          <div class="bt-bank-readout" id="tb-readout">BIN 0b1010 · HEX 0xA · DEC 10</div>
        </div>
        <div class="stage-foot">
          <span>Flip any rocker or DIP pin — both banks stay synced to the 4-bit hardware register.</span>
          <span class="stage-badge">Active: <strong id="tb-active">2 / 4</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="toggle-bank" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">DIP Housing</span>
            <div class="pill-set" id="tb-dip-color">
              <button type="button" class="pill-opt active" data-dip="vermilion">Vermilion</button>
              <button type="button" class="pill-opt" data-dip="cobalt">Cobalt</button>
              <button type="button" class="pill-opt" data-dip="charcoal">Charcoal</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="docs-btn" id="tb-all-on">All On</button>
            <button type="button" class="docs-btn" id="tb-all-off">All Off</button>
            <button type="button" class="docs-btn" id="tb-rand">Randomize</button>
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
            <tr><td class="prop-name">mask</td><td class="prop-type">uint4</td><td class="prop-def">0b1010</td><td>4-bit register synchronized across rocker switches, LEDs, and DIP pins.</td></tr>
            <tr><td class="prop-name">data-dip</td><td class="prop-type">'vermilion' | 'cobalt' | 'charcoal'</td><td class="prop-def">'vermilion'</td><td>Molded polymer housing color for the silk-screened DIP module.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>toggle-bank.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-tbank">Copy code</button></div>
      <pre><code id="code-tbank"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const chassis = root.querySelector('#demo-tbank');
  const readout = root.querySelector('#tb-readout');
  const activeEl = root.querySelector('#tb-active');
  const codeEl = root.querySelector('#code-tbank');
  const dipBtns = [...root.querySelectorAll('#tb-dip-color .pill-opt')];
  const allOnBtn = root.querySelector('#tb-all-on');
  const allOffBtn = root.querySelector('#tb-all-off');
  const randBtn = root.querySelector('#tb-rand');
  const resetBtn = root.querySelector('[data-reset="toggle-bank"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let mask = 0b1010, dipColor = 'vermilion';

  function renderBank() {
    let count = 0;
    for (let b = 0; b < 4; b++) {
      const on = Boolean(mask & (1 << b));
      if (on) count++;
      chassis.querySelector(`[data-bit="${b}"]`)?.setAttribute('aria-checked', String(on));
      chassis.querySelector(`[data-dip-bit="${b}"]`)?.setAttribute('aria-checked', String(on));
      chassis.querySelector(`[data-led="${b}"]`)?.classList.toggle('on', on);
    }
    readout.textContent = `BIN 0b${mask.toString(2).padStart(4, '0')} · HEX 0x${mask.toString(16).toUpperCase()} · DEC ${mask}`;
    activeEl.textContent = `${count} / 4`;
  }

  function updateBank() {
    chassis.dataset.dip = dipColor;
    ctx.setReset(dipColor !== 'vermilion' || mask !== 0b1010);
    const bitOn = b => Boolean(mask & (1 << b));
    const ledCls = b => bitOn(b) ? 'bt-bank-led on' : 'bt-bank-led';
    const raw = `<div class="bt-bank-chassis" data-dip="${dipColor}">
  <div class="bt-bank-top">
    <div class="bt-rocker-row" role="group" aria-label="Hardware rocker switches">
      <div class="bt-rocker-cell"><i class="${ledCls(3)}" data-led="3"></i><button type="button" class="bt-rocker" role="switch" aria-checked="${bitOn(3)}" data-bit="3" aria-label="Bit 3 PWR"><span class="bt-rocker-cap"><span>I</span><span>O</span></span></button><span class="bt-rocker-lbl">PWR</span></div>
      <div class="bt-rocker-cell"><i class="${ledCls(2)}" data-led="2"></i><button type="button" class="bt-rocker" role="switch" aria-checked="${bitOn(2)}" data-bit="2" aria-label="Bit 2 SYNC"><span class="bt-rocker-cap"><span>I</span><span>O</span></span></button><span class="bt-rocker-lbl">SYNC</span></div>
      <div class="bt-rocker-cell"><i class="${ledCls(1)}" data-led="1"></i><button type="button" class="bt-rocker" role="switch" aria-checked="${bitOn(1)}" data-bit="1" aria-label="Bit 1 AUX"><span class="bt-rocker-cap"><span>I</span><span>O</span></span></button><span class="bt-rocker-lbl">AUX</span></div>
      <div class="bt-rocker-cell"><i class="${ledCls(0)}" data-led="0"></i><button type="button" class="bt-rocker" role="switch" aria-checked="${bitOn(0)}" data-bit="0" aria-label="Bit 0 REC"><span class="bt-rocker-cap"><span>I</span><span>O</span></span></button><span class="bt-rocker-lbl">REC</span></div>
    </div>
    <div class="bt-dip-block" role="group" aria-label="4-pin DIP switch bank">
      <div class="bt-dip-head"><span>ON</span><span>DIP-4</span></div>
      <div class="bt-dip-pins">
        <button type="button" class="bt-dip-pin" role="switch" aria-checked="${bitOn(3)}" data-dip-bit="3" aria-label="DIP 1"><span class="bt-dip-slot"><span class="bt-dip-nub"></span></span><small>1</small></button>
        <button type="button" class="bt-dip-pin" role="switch" aria-checked="${bitOn(2)}" data-dip-bit="2" aria-label="DIP 2"><span class="bt-dip-slot"><span class="bt-dip-nub"></span></span><small>2</small></button>
        <button type="button" class="bt-dip-pin" role="switch" aria-checked="${bitOn(1)}" data-dip-bit="1" aria-label="DIP 3"><span class="bt-dip-slot"><span class="bt-dip-nub"></span></span><small>3</small></button>
        <button type="button" class="bt-dip-pin" role="switch" aria-checked="${bitOn(0)}" data-dip-bit="0" aria-label="DIP 4"><span class="bt-dip-slot"><span class="bt-dip-nub"></span></span><small>4</small></button>
      </div>
    </div>
  </div>
  <div class="bt-bank-readout">BIN 0b${mask.toString(2).padStart(4, '0')} · HEX 0x${mask.toString(16).toUpperCase()} · DEC ${mask}</div>
</div>

<style>
:root {
  --hot: #f0522f;
  --muted: #5d6068;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
${standaloneCss}
</style>

<script>
(() => {
  const chassis = document.querySelector('.bt-bank-chassis');
  const readout = chassis.querySelector('.bt-bank-readout');
  let mask = ${mask}, ac, out, hiss;

  function getAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) {
        ac = new AC(); out = ac.createGain(); out.gain.value = 0.45; out.connect(ac.destination);
        hiss = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
        const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }

  function render() {
    for (let b = 0; b < 4; b++) {
      const on = Boolean(mask & (1 << b));
      chassis.querySelector(\`[data-bit="\${b}"]\`)?.setAttribute('aria-checked', String(on));
      chassis.querySelector(\`[data-dip-bit="\${b}"]\`)?.setAttribute('aria-checked', String(on));
      chassis.querySelector(\`[data-led="\${b}"]\`)?.classList.toggle('on', on);
    }
    readout.textContent = \`BIN 0b\${mask.toString(2).padStart(4, '0')} · HEX 0x\${mask.toString(16).toUpperCase()} · DEC \${mask}\`;
  }

  chassis.querySelectorAll('[data-bit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const b = parseInt(btn.dataset.bit, 10);
      mask ^= (1 << b);
      const on = Boolean(mask & (1 << b));
      tick(0.22, on ? 1900 : 1300, 0.022);
      tone(on ? 240 : 175, 0.16, 0.036, on ? 120 : 88);
      render();
    });
  });
  chassis.querySelectorAll('[data-dip-bit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const b = parseInt(btn.dataset.dipBit, 10);
      mask ^= (1 << b);
      tick(0.16, 3200, 0.012);
      render();
    });
  });
  render();
})();
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  chassis.querySelectorAll('[data-bit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const b = parseInt(btn.dataset.bit, 10);
      mask ^= (1 << b);
      const on = Boolean(mask & (1 << b));
      ctx.sfx.tick(0, 0.22, on ? 1900 : 1300, 0.022);
      ctx.sfx.tone(on ? 240 : 175, { vol: 0.16, len: 0.036, to: on ? 120 : 88 });
      renderBank();
      updateBank();
    });
  });
  chassis.querySelectorAll('[data-dip-bit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const b = parseInt(btn.dataset.dipBit, 10);
      mask ^= (1 << b);
      ctx.sfx.tick(0, 0.16, 3200, 0.012);
      renderBank();
      updateBank();
    });
  });

  dipBtns.forEach(b => b.addEventListener('click', () => {
    dipBtns.forEach(x => x.classList.toggle('active', x === b));
    dipColor = b.dataset.dip;
    updateBank();
  }));
  allOnBtn.addEventListener('click', () => { mask = 0b1111; renderBank(); updateBank(); });
  allOffBtn.addEventListener('click', () => { mask = 0; renderBank(); updateBank(); });
  randBtn.addEventListener('click', () => { mask = Math.floor(Math.random() * 16); renderBank(); updateBank(); });
  resetBtn.addEventListener('click', () => {
    mask = 0b1010;
    dipColor = 'vermilion';
    dipBtns.forEach(x => x.classList.toggle('active', x.dataset.dip === 'vermilion'));
    renderBank();
    updateBank();
  });
  renderBank();
  updateBank();

  return {
    onActivate() {},
    onDeactivate() {},
  };
}
