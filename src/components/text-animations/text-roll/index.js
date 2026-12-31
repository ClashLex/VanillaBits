export const meta = {
  id: 'text-roll',
  label: 'Text Roll',
  category: 'text-animations',
  keywords: 'text roll 3d flip rotatex motion primitives',
  filename: 'text-roll.html',
};

export const template = `
  <div class="doc-header">
    <h1>Text Roll</h1>
    <p>Per-character 3D preserve-3d rotateX rolling wave with word-wrap-safe grouping, accessible screen-reader text, and instant click/replay triggering.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>
  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage">
        <button type="button" class="stage-replay" id="replay-roll" aria-label="Replay roll">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
        <div class="vb-roll" id="demo-roll" tabindex="0" role="button" aria-label="Replay 3D text roll">Vanilla Motion Primitives</div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Customize</h2><button type="button" class="reset-btn" data-reset="text-roll" disabled>Reset</button></div>
      <div class="customize-card">
        <div class="controls-grid">
          <elastic-slider id="roll-dur" label="Duration" min="200" max="900" step="50" value="480" unit="ms"></elastic-slider>
          <elastic-slider id="roll-stag" label="Stagger" min="15" max="90" step="5" value="35" unit="ms"></elastic-slider>
        </div>
      </div>
    </div>
    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">duration</td><td class="prop-type">number</td><td class="prop-def">480</td><td>Individual character 90° flip duration in ms.</td></tr>
            <tr><td class="prop-name">stagger</td><td class="prop-type">number</td><td class="prop-def">35</td><td>Delay in ms between consecutive characters.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>text-roll.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-roll">Copy code</button></div>
      <pre><code id="code-roll"></code></pre>
    </div>
  </div>
`;

function playRollText(el, { duration = 480, stagger = 35, animate = true } = {}) {
  const rawText = el.dataset.text || el.textContent;
  el.dataset.text = rawText;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.textContent = '';
  const fronts = [];
  const backs = [];
  rawText.split(/(\s+)/).forEach((tok) => {
    if (/^\s+$/.test(tok)) {
      el.append(document.createTextNode('\u00A0'));
      return;
    }
    const w = document.createElement('span');
    w.className = 'vb-roll-word';
    for (const ch of [...tok]) {
      const c = document.createElement('span');
      c.className = 'vb-roll-ch';
      const front = document.createElement('span');
      front.className = 'vb-roll-front';
      front.setAttribute('aria-hidden', 'true');
      front.textContent = ch;
      const back = document.createElement('span');
      back.className = 'vb-roll-back';
      back.setAttribute('aria-hidden', 'true');
      back.textContent = ch;
      const spacer = document.createElement('span');
      spacer.className = 'vb-roll-spacer';
      spacer.textContent = ch;
      c.append(front, back, spacer);
      fronts.push(front);
      backs.push(back);
      w.append(c);
    }
    el.append(w);
  });
  if (animate && !reduced) {
    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    fronts.forEach((f, i) => f.animate(
      [
        { transform: 'translateY(0%) rotateX(0deg)', opacity: 1 },
        { transform: 'translateY(-105%) rotateX(75deg)', opacity: 0 },
      ],
      { duration, delay: Math.min(i * stagger, 480), easing: ease, fill: 'forwards' }
    ));
    backs.forEach((b, i) => b.animate(
      [
        { transform: 'translateY(105%) rotateX(-75deg)', opacity: 0 },
        { transform: 'translateY(0%) rotateX(0deg)', opacity: 1 },
      ],
      { duration, delay: Math.min(i * stagger, 480), easing: ease, fill: 'forwards' }
    ));
  }
}

export async function init(root, ctx) {
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);
  const rollEl = root.querySelector('#demo-roll');
  const rollCode = root.querySelector('#code-roll');
  const rollDur = root.querySelector('#roll-dur');
  const rollStag = root.querySelector('#roll-stag');

  function buildSnippet(opts) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Text Roll</title>
<style>
:root {
  color-scheme: dark;
  --ink: #fafafa;
}
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #040404; color: var(--ink); font-family: "Schibsted Grotesk", system-ui, sans-serif; }
${standaloneCss.trim()}
</style>
</head>
<body>
<div class="vb-roll" id="demo-roll" tabindex="0" role="button" aria-label="Replay 3D text roll">Vanilla Motion Primitives</div>
<script>
${playRollText.toString()}

const el = document.getElementById('demo-roll');
const opts = ${JSON.stringify(opts, null, 2)};
const replay = () => playRollText(el, { ...opts, animate: true });
el.addEventListener('click', replay);
el.addEventListener('mouseenter', replay);
el.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    replay();
  }
});
replay();
<\/script>
</body>
</html>`;
  }

  function playTextRoll(animate = true) {
    const dur = Number(rollDur.value);
    const stag = Number(rollStag.value);
    playRollText(rollEl, { duration: dur, stagger: stag, animate });
    ctx.setReset(dur !== 480 || stag !== 35);
    ctx.setCode(rollCode, buildSnippet({ duration: dur, stagger: stag }));
  }

  rollEl.addEventListener('click', () => playTextRoll(true));
  rollEl.addEventListener('mouseenter', () => playTextRoll(true));
  rollEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      playTextRoll(true);
    }
  });
  root.querySelector('#replay-roll').addEventListener('click', () => playTextRoll(true));
  [rollDur, rollStag].forEach((el) => {
    el.addEventListener('input', () => playTextRoll(false));
    el.addEventListener('change', () => playTextRoll(true));
  });
  root.querySelector('[data-reset]').addEventListener('click', () => {
    rollDur.value = 480;
    rollStag.value = 35;
    playTextRoll(true);
  });

  playTextRoll(false);

  return {
    onActivate() {
      playTextRoll(true);
    },
    onDeactivate() {
      rollEl.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    },
  };
}
