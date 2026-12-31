export const meta = {
  id: 'infinite-marquee',
  label: 'Infinite Marquee',
  category: 'displays-motion',
  keywords: 'infinite marquee ticker moving cards loop scroll',
  filename: 'infinite-marquee.html',
};

const MQ_ROW1 = [
  ['ARCHITECTURE', 'Zero Dependencies', 'Pure HTML, CSS & JS'],
  ['PERFORMANCE', '60 FPS Composited', 'GPU transform loops'],
  ['A11Y', 'Reduced Motion', 'Honors system prefs'],
  ['OWNERSHIP', 'Copy & Own', 'No npm lock-in'],
  ['CRAFT', 'Monochrome', 'Swiss hairline grid'],
];

const MQ_ROW2 = [
  ['SPRING', 'Damped Physics', 'Mass 0.1 · Stiffness 150'],
  ['GEOMETRY', 'Exact Seam Math', 'calc(-100% - var(--gap))'],
  ['POLARITY', 'Dual Stage Theme', 'Dark & Light inversion'],
  ['INPUT', 'Pointer & Touch', 'Keyboard navigable'],
  ['BUNDLE', '0 KB Runtime', 'Single-file ready'],
];

const mkCards = (arr) => arr
  .map(([tag, t, d]) => `<div class="vb-mq-card"><div class="vb-mq-tag">${tag}</div><strong>${t}</strong><span>${d}</span></div>`)
  .join('');

export const template = `
<div class="doc-header">
  <h1>Infinite Marquee</h1>
  <p>Zero-JS seamless horizontal or vertical marquee using calc(-100% - var(--gap)) track alignment, alpha edge fade masks, and pause-on-hover.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>
<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage">
      <div class="vb-mq-stack" id="demo-marquee-stack" data-vertical="false">
        <div class="vb-mq-viewport" id="demo-marquee" data-pause="true" data-vertical="false">
          <div class="vb-mq-track" id="demo-mq-a"></div>
          <div class="vb-mq-track" id="demo-mq-b" aria-hidden="true"></div>
        </div>
        <div class="vb-mq-viewport vb-mq-row-2" id="demo-marquee-2" data-pause="true" data-vertical="false">
          <div class="vb-mq-track" id="demo-mq-c"></div>
          <div class="vb-mq-track" id="demo-mq-d" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  </div>
  <div class="section-block" style="margin-top:22px">
    <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="infinite-marquee" disabled>Reset</button></div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="mq-dur" label="Loop Duration" min="6" max="36" step="2" value="18" unit="s"></elastic-slider>
        <elastic-slider id="mq-gap" label="Gap" min="8" max="32" step="2" value="14" unit="px"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <label class="switch-ctrl"><input type="checkbox" id="mq-rev"><span class="switch-track"></span><span>Reverse</span></label>
        <label class="switch-ctrl"><input type="checkbox" id="mq-pause" checked><span class="switch-track"></span><span>Pause on Hover</span></label>
        <label class="switch-ctrl"><input type="checkbox" id="mq-vert"><span class="switch-track"></span><span>Vertical</span></label>
      </div>
    </div>
  </div>
  <div class="section-block" style="margin-top:22px">
    <div class="section-head"><h2>Props</h2></div>
    <div class="props-wrap">
      <table class="props-table">
        <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td class="prop-name">--mq-dur</td><td class="prop-type">CSS time</td><td class="prop-def">18s</td><td>Duration of one complete track loop.</td></tr>
          <tr><td class="prop-name">--mq-gap</td><td class="prop-type">CSS length</td><td class="prop-def">14px</td><td>Spacing between cards, synced into the -100% seam offset.</td></tr>
          <tr><td class="prop-name">reverse / vertical</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Reverses direction or switches to a vertical ticker column.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-marquee">Copy code</button></div>
    <pre><code id="code-marquee"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const mqStack = root.querySelector('#demo-marquee-stack');
  const mqEl = root.querySelector('#demo-marquee');
  const mqEl2 = root.querySelector('#demo-marquee-2');
  const mqA = root.querySelector('#demo-mq-a');
  const mqB = root.querySelector('#demo-mq-b');
  const mqC = root.querySelector('#demo-mq-c');
  const mqD = root.querySelector('#demo-mq-d');
  const mqCode = root.querySelector('#code-marquee');
  const mqDur = root.querySelector('#mq-dur');
  const mqGap = root.querySelector('#mq-gap');
  const mqRev = root.querySelector('#mq-rev');
  const mqPause = root.querySelector('#mq-pause');
  const mqVert = root.querySelector('#mq-vert');
  const resetBtn = root.querySelector('[data-reset="infinite-marquee"]');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  const row1Html = mkCards(MQ_ROW1);
  const row2Html = mkCards(MQ_ROW2);
  mqA.innerHTML = row1Html;
  mqB.innerHTML = row1Html;
  if (mqC && mqD) {
    mqC.innerHTML = row2Html;
    mqD.innerHTML = row2Html;
  }

  function updateMarquee() {
    const dur = Number(mqDur.value) || 18;
    const gap = Number(mqGap.value) || 14;
    const rev = mqRev.checked;
    const pause = mqPause.checked;
    const vert = mqVert.checked;
    const dir1 = rev ? 'reverse' : 'normal';
    const dir2 = rev ? 'normal' : 'reverse';

    [mqEl, mqEl2].filter(Boolean).forEach((el) => {
      el.style.setProperty('--mq-dur', `${dur}s`);
      el.style.setProperty('--mq-gap', `${gap}px`);
      el.style.setProperty('--mq-dir', dir1);
      el.style.setProperty('--mq-dir-2', dir2);
      el.dataset.pause = String(pause);
      el.dataset.vertical = String(vert);
    });
    mqStack.style.setProperty('--mq-gap', `${gap}px`);
    mqStack.dataset.vertical = String(vert);

    ctx.setReset(dur !== 18 || gap !== 14 || rev || !pause || vert);

    const snippet = `<div class="vb-mq-stack" data-vertical="${vert}" style="--mq-gap:${gap}px">
  <div class="vb-mq-viewport" data-pause="${pause}" data-vertical="${vert}" style="--mq-dur:${dur}s;--mq-gap:${gap}px;--mq-dir:${dir1};--mq-dir-2:${dir2}">
    <div class="vb-mq-track">
      ${MQ_ROW1.map(([tag, t, d]) => `<div class="vb-mq-card"><div class="vb-mq-tag">${tag}</div><strong>${t}</strong><span>${d}</span></div>`).join('\n      ')}
    </div>
    <div class="vb-mq-track" aria-hidden="true">
      ${MQ_ROW1.map(([tag, t, d]) => `<div class="vb-mq-card"><div class="vb-mq-tag">${tag}</div><strong>${t}</strong><span>${d}</span></div>`).join('\n      ')}
    </div>
  </div>
  <div class="vb-mq-viewport vb-mq-row-2" data-pause="${pause}" data-vertical="${vert}" style="--mq-dur:${dur}s;--mq-gap:${gap}px;--mq-dir:${dir1};--mq-dir-2:${dir2}">
    <div class="vb-mq-track">
      ${MQ_ROW2.map(([tag, t, d]) => `<div class="vb-mq-card"><div class="vb-mq-tag">${tag}</div><strong>${t}</strong><span>${d}</span></div>`).join('\n      ')}
    </div>
    <div class="vb-mq-track" aria-hidden="true">
      ${MQ_ROW2.map(([tag, t, d]) => `<div class="vb-mq-card"><div class="vb-mq-tag">${tag}</div><strong>${t}</strong><span>${d}</span></div>`).join('\n      ')}
    </div>
  </div>
</div>

<style>
:root { --bg:#09090b; --ink:#f4f4f5; --muted:#a1a1aa; --dim:#71717a; --border:rgba(255,255,255,.12); --border-hi:rgba(255,255,255,.28); --font-mono:"IBM Plex Mono",ui-monospace,monospace; }
${standaloneCss.trim()}
</style>`;
    ctx.setCode(mqCode, snippet);
  }

  [mqDur, mqGap].forEach((el) => el.addEventListener('input', updateMarquee));
  [mqRev, mqPause, mqVert].forEach((el) => el.addEventListener('change', updateMarquee));
  resetBtn.addEventListener('click', () => {
    mqDur.value = 18;
    mqGap.value = 14;
    mqRev.checked = false;
    mqPause.checked = true;
    mqVert.checked = false;
    updateMarquee();
  });

  updateMarquee();

  return {
    onActivate() {},
    onDeactivate() {},
  };
}
