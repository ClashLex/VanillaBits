export const meta = {
  id: 'terminal-replay',
  label: 'Terminal Replay',
  category: 'displays-motion',
  keywords: 'buttoned terminal replay cli typewriter console shell keycap audio',
  filename: 'terminal-replay.html',
};

const SCRIPTS = {
  init: {
    label: 'VanillaBits Init',
    title: 'vanillabits — zsh — init',
    steps: [
      { kind: 'cmd', dir: '~/app', text: 'npx vanillabits add mechanical-odometer --zero-dep' },
      { kind: 'out', tone: 'dim', text: 'Resolving standalone module graph...', delay: 220 },
      { kind: 'out', tone: 'ok', text: 'Copied index.js + style.css (3.8 kB gzip)', badge: '0 deps', delay: 260 },
      { kind: 'out', tone: 'ok', text: 'Verified container queries @320px & @375px', badge: '14ms', delay: 220 },
      { kind: 'cmd', dir: '~/app', text: 'node --check src/components/mechanical-odometer/index.js', delay: 320 },
      { kind: 'out', tone: 'ok', text: 'Syntax OK · Zero runtime dependencies · Ready', badge: 'PASS', hot: true, delay: 240 },
    ],
  },
  verify: {
    label: 'Verify Suite',
    title: 'vanillabits — zsh — cdp-verify',
    steps: [
      { kind: 'cmd', dir: '~/VanillaBits', text: 'node scripts/verify-suite.mjs --all' },
      { kind: 'out', tone: 'info', text: 'Auditing 46 component modules + standalone snippets...', delay: 240 },
      { kind: 'out', tone: 'ok', text: 'AST check: 46/46 standalone <script> blocks valid', badge: '41ms', delay: 250 },
      { kind: 'out', tone: 'ok', text: 'Layout check: 0 horizontal overflow @320px–412px', badge: '0px', delay: 240 },
      { kind: 'out', tone: 'ok', text: 'Lifecycle check: 0 idle rAF ticks when inactive', badge: '0 rAF', delay: 230 },
      { kind: 'out', tone: 'ok', text: 'All 46 VanillaBits components passed', badge: '46/46', hot: true, delay: 220 },
    ],
  },
  loqit: {
    label: 'LOQIT Deploy',
    title: 'vanillabits — zsh — loqit',
    steps: [
      { kind: 'cmd', dir: '~/VanillaBits', text: 'git checkout -b feat/displays-motion-hardware' },
      { kind: 'out', tone: 'dim', text: "Switched to a new branch 'feat/displays-motion-hardware'", delay: 220 },
      { kind: 'cmd', dir: '~/VanillaBits', text: 'gh pr create --base main --fill && gh pr merge --squash', delay: 300 },
      { kind: 'out', tone: 'info', text: 'Running CI checks on PR #128...', delay: 280 },
      { kind: 'out', tone: 'ok', text: 'Squash-merged PR #128 into main & pruned branch', badge: '4.2s', delay: 260 },
      { kind: 'out', tone: 'ok', text: 'Local main synced · Production live', badge: 'SHIPPED', hot: true, delay: 220 },
    ],
  },
};

export const template = `
<div class="doc-header">
  <h1>Terminal Replay</h1>
  <p>Tactile hardware CLI playback console with status LED bezel, character-by-character typing synced to mechanical keycap audio, color-coded telemetry output, and selectable scripted presets.</p>
</div>
<div class="docs-toolbar" data-toolbar></div>

<div class="panel" data-panel="preview">
  <div class="stage-shell">
    <div class="stage" data-stage-theme="light">
      <div class="term-chassis" id="term-chassis" data-state="playing">
        <div class="term-bezel">
          <div class="term-bar">
            <div class="term-ident">
              <i class="term-led" id="term-led" aria-hidden="true"></i>
              <span class="term-title" id="term-title">${SCRIPTS.init.title}</span>
            </div>
            <div class="term-controls">
              <button type="button" class="term-btn" id="term-play" aria-pressed="false">Pause</button>
              <button type="button" class="term-btn term-btn-hot" id="term-replay">Replay</button>
            </div>
          </div>
          <div class="term-screen" id="term-screen" role="log" aria-live="polite" aria-label="Interactive terminal replay output">
            <div class="term-lines" id="term-lines"></div>
          </div>
        </div>
      </div>
      <div class="stage-foot">
        <span>Use Pause or Replay in the bezel, or switch scripts below.</span>
        <span class="stage-badge">Status: <strong id="term-readout">Playing</strong></span>
      </div>
    </div>
  </div>

  <div class="section-block" style="margin-top:22px">
    <div class="section-head">
      <h2>Customize</h2>
      <button type="button" class="reset-btn" data-reset="terminal-replay" disabled>Reset</button>
    </div>
    <div class="customize-card">
      <div class="controls-grid">
        <elastic-slider id="term-speed" label="Typing Speed" min="15" max="90" step="5" value="38" unit="ms"></elastic-slider>
      </div>
      <div class="ctrl-row">
        <div class="seg-ctrl">
          <span class="ctrl-label">Script</span>
          <div class="pill-set" id="term-script">
            <button type="button" class="pill-opt active" data-script="init">VanillaBits Init</button>
            <button type="button" class="pill-opt" data-script="verify">Verify Suite</button>
            <button type="button" class="pill-opt" data-script="loqit">LOQIT Deploy</button>
          </div>
        </div>
        <label class="switch-ctrl">
          <input type="checkbox" id="term-audio" checked>
          <span class="switch-track"></span>
          <span>Keycap Audio</span>
        </label>
        <label class="switch-ctrl">
          <input type="checkbox" id="term-loop">
          <span class="switch-track"></span>
          <span>Loop Replay</span>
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
          <tr><td class="prop-name">script</td><td class="prop-type">'init' | 'verify' | 'loqit'</td><td class="prop-def">'init'</td><td>Active CLI session script preset to type and stream.</td></tr>
          <tr><td class="prop-name">typingSpeed</td><td class="prop-type">number</td><td class="prop-def">38</td><td>Average interval in milliseconds between typed command characters.</td></tr>
          <tr><td class="prop-name">keycapAudio</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Plays mechanical keycap clicks on keystrokes and Enter submit.</td></tr>
          <tr><td class="prop-name">loopReplay</td><td class="prop-type">boolean</td><td class="prop-def">false</td><td>Automatically replays the active script after completion.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<div class="panel" data-panel="code" hidden>
  <div class="code-box">
    <div class="code-head"><span>${meta.filename}</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-terminal">Copy code</button></div>
    <pre><code id="code-terminal"></code></pre>
  </div>
</div>
`;

export async function init(root, ctx) {
  const chassis = root.querySelector('#term-chassis');
  const titleEl = root.querySelector('#term-title');
  const screenEl = root.querySelector('#term-screen');
  const linesEl = root.querySelector('#term-lines');
  const playBtn = root.querySelector('#term-play');
  const replayBtn = root.querySelector('#term-replay');
  const readoutEl = root.querySelector('#term-readout');
  const scriptBtns = Array.from(root.querySelectorAll('#term-script .pill-opt'));
  const speedSlider = root.querySelector('#term-speed');
  const audioChk = root.querySelector('#term-audio');
  const loopChk = root.querySelector('#term-loop');
  const resetBtn = root.querySelector('[data-reset="terminal-replay"]');
  const codeEl = root.querySelector('#code-terminal');
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let scriptKey = 'init';
  let speedMs = 38;
  let audioOn = true;
  let loopOn = false;
  let paused = false;
  let finished = false;
  let stepIdx = 0;
  let charIdx = 0;
  let activeCmdSpan = null;
  let cursorEl = null;
  const timers = new Set();

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
  }

  function schedule(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!ctx.isActive() || paused) return;
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function setState(state, label) {
    chassis.dataset.state = state;
    readoutEl.textContent = label;
    playBtn.textContent = state === 'paused' ? 'Play' : state === 'done' ? 'Play' : 'Pause';
    playBtn.setAttribute('aria-pressed', String(state === 'paused'));
  }

  function removeCursor() {
    if (cursorEl && cursorEl.parentNode) cursorEl.remove();
    cursorEl = null;
  }

  function appendCursor(parent) {
    removeCursor();
    cursorEl = document.createElement('span');
    cursorEl.className = 'term-cursor';
    cursorEl.setAttribute('aria-hidden', 'true');
    parent.appendChild(cursorEl);
  }

  function scrollBottom() {
    screenEl.scrollTop = screenEl.scrollHeight;
  }

  function renderOutputLine(step) {
    const row = document.createElement('div');
    row.className = 'term-line';
    if (step.tone === 'ok') {
      const ck = document.createElement('span');
      ck.className = 'term-check';
      ck.textContent = '✓';
      row.appendChild(ck);
    }
    const txt = document.createElement('span');
    txt.className = step.tone === 'ok' ? 'term-out-ok' : step.tone === 'info' ? 'term-out-info' : 'term-out-dim';
    txt.textContent = step.text;
    row.appendChild(txt);
    if (step.badge) {
      const b = document.createElement('span');
      b.className = `term-badge${step.hot ? ' hot' : ''}`;
      b.textContent = step.badge;
      row.appendChild(b);
    }
    linesEl.appendChild(row);
    scrollBottom();
  }

  function startCmdLine(step) {
    const row = document.createElement('div');
    row.className = 'term-line';
    const dir = document.createElement('span');
    dir.className = 'term-dir';
    dir.textContent = step.dir || '~';
    const pr = document.createElement('span');
    pr.className = 'term-prompt';
    pr.textContent = '❯';
    const cmd = document.createElement('span');
    cmd.className = 'term-cmd';
    row.append(dir, pr, cmd);
    linesEl.appendChild(row);
    appendCursor(row);
    activeCmdSpan = cmd;
    scrollBottom();
  }

  function renderInstantAll() {
    clearTimers();
    linesEl.innerHTML = '';
    const steps = SCRIPTS[scriptKey].steps;
    steps.forEach((step) => {
      if (step.kind === 'cmd') {
        startCmdLine(step);
        activeCmdSpan.textContent = step.text;
      } else {
        renderOutputLine(step);
      }
    });
    removeCursor();
    finished = true;
    stepIdx = steps.length;
    setState('done', 'Done');
  }

  function runNext() {
    if (!ctx.isActive() || paused) return;
    const steps = SCRIPTS[scriptKey].steps;
    if (stepIdx >= steps.length) {
      finished = true;
      setState('done', 'Done');
      if (audioOn && ctx.isActive()) ctx.sfx.clink();
      if (loopOn) {
        schedule(() => {
          if (loopOn && !paused && ctx.isActive()) startReplay();
        }, 1800);
      }
      return;
    }

    const step = steps[stepIdx];
    if (step.kind === 'cmd') {
      if (charIdx === 0) {
        startCmdLine(step);
      }
      if (charIdx < step.text.length) {
        activeCmdSpan.textContent += step.text[charIdx];
        charIdx += 1;
        scrollBottom();
        if (audioOn && ctx.isActive()) {
          ctx.sfx.tick(0, 0.1 + Math.random() * 0.08, 2200 + Math.random() * 1100, 0.011);
        }
        const jitter = 0.72 + Math.random() * 0.56;
        schedule(runNext, Math.max(10, Math.round(speedMs * jitter)));
      } else {
        if (audioOn && ctx.isActive()) ctx.sfx.key();
        removeCursor();
        activeCmdSpan = null;
        stepIdx += 1;
        charIdx = 0;
        const nextDelay = steps[stepIdx]?.delay ?? 220;
        schedule(runNext, nextDelay);
      }
    } else {
      renderOutputLine(step);
      stepIdx += 1;
      charIdx = 0;
      const nextDelay = steps[stepIdx]?.delay ?? 220;
      schedule(runNext, nextDelay);
    }
  }

  function startReplay() {
    clearTimers();
    linesEl.innerHTML = '';
    activeCmdSpan = null;
    removeCursor();
    stepIdx = 0;
    charIdx = 0;
    paused = false;
    finished = false;
    titleEl.textContent = SCRIPTS[scriptKey].title;

    if (ctx.reducedMotion()) {
      renderInstantAll();
      return;
    }

    setState('playing', 'Playing');
    if (ctx.isActive()) {
      schedule(runNext, 180);
    }
  }

  function buildSnippet() {
    const active = SCRIPTS[scriptKey];
    return `<div class="term-chassis" id="term-chassis" data-state="playing">
  <div class="term-bezel">
    <div class="term-bar">
      <div class="term-ident">
        <i class="term-led" aria-hidden="true"></i>
        <span class="term-title">${active.title}</span>
      </div>
      <div class="term-controls">
        <button type="button" class="term-btn" id="term-play" aria-pressed="false">Pause</button>
        <button type="button" class="term-btn term-btn-hot" id="term-replay">Replay</button>
      </div>
    </div>
    <div class="term-screen" id="term-screen" role="log" aria-live="polite" aria-label="Interactive terminal replay output">
      <div class="term-lines" id="term-lines"></div>
    </div>
  </div>
</div>

<style>
${standaloneCss.trim()}
</style>

<script>
(() => {
  const chassis = document.getElementById('term-chassis');
  const screenEl = document.getElementById('term-screen');
  const linesEl = document.getElementById('term-lines');
  const playBtn = document.getElementById('term-play');
  const replayBtn = document.getElementById('term-replay');
  const steps = ${JSON.stringify(active.steps)};
  const speedMs = ${speedMs};
  const loopOn = ${loopOn};
  let paused = false, finished = false, stepIdx = 0, charIdx = 0, activeCmd = null, cursor = null, timer = 0;

  function setState(st) {
    chassis.dataset.state = st;
    playBtn.textContent = st === 'playing' ? 'Pause' : 'Play';
    playBtn.setAttribute('aria-pressed', String(st === 'paused'));
  }

  function removeCursor() { if (cursor) { cursor.remove(); cursor = null; } }

  function renderOut(s) {
    const row = document.createElement('div');
    row.className = 'term-line';
    if (s.tone === 'ok') { const c = document.createElement('span'); c.className = 'term-check'; c.textContent = '✓'; row.appendChild(c); }
    const t = document.createElement('span');
    t.className = s.tone === 'ok' ? 'term-out-ok' : s.tone === 'info' ? 'term-out-info' : 'term-out-dim';
    t.textContent = s.text;
    row.appendChild(t);
    if (s.badge) { const b = document.createElement('span'); b.className = 'term-badge' + (s.hot ? ' hot' : ''); b.textContent = s.badge; row.appendChild(b); }
    linesEl.appendChild(row);
    screenEl.scrollTop = screenEl.scrollHeight;
  }

  function next() {
    if (paused) return;
    if (stepIdx >= steps.length) {
      finished = true;
      setState('done');
      if (loopOn) timer = setTimeout(() => { if (!paused) replay(); }, 1800);
      return;
    }
    const s = steps[stepIdx];
    if (s.kind === 'cmd') {
      if (charIdx === 0) {
        const row = document.createElement('div');
        row.className = 'term-line';
        row.innerHTML = \`<span class="term-dir">\${s.dir || '~'}</span><span class="term-prompt">❯</span><span class="term-cmd"></span>\`;
        activeCmd = row.querySelector('.term-cmd');
        removeCursor();
        cursor = document.createElement('span');
        cursor.className = 'term-cursor';
        row.appendChild(cursor);
        linesEl.appendChild(row);
      }
      if (charIdx < s.text.length) {
        activeCmd.textContent += s.text[charIdx++];
        screenEl.scrollTop = screenEl.scrollHeight;
        timer = setTimeout(next, Math.max(10, Math.round(speedMs * (0.75 + Math.random() * 0.5))));
      } else {
        removeCursor();
        activeCmd = null;
        stepIdx++;
        charIdx = 0;
        timer = setTimeout(next, steps[stepIdx]?.delay ?? 220);
      }
    } else {
      renderOut(s);
      stepIdx++;
      charIdx = 0;
      timer = setTimeout(next, steps[stepIdx]?.delay ?? 220);
    }
  }

  function replay() {
    clearTimeout(timer);
    linesEl.innerHTML = '';
    removeCursor();
    activeCmd = null;
    stepIdx = 0; charIdx = 0; paused = false; finished = false;
    setState('playing');
    timer = setTimeout(next, 160);
  }

  playBtn.addEventListener('click', () => {
    if (finished) { replay(); return; }
    paused = !paused;
    clearTimeout(timer);
    setState(paused ? 'paused' : 'playing');
    if (!paused) timer = setTimeout(next, 80);
  });
  replayBtn.addEventListener('click', replay);
  replay();
})();
<\/script>`;
  }

  function syncUi() {
    scriptBtns.forEach((b) => b.classList.toggle('active', b.dataset.script === scriptKey));
    const dirty =
      scriptKey !== 'init' ||
      speedMs !== 38 ||
      !audioOn ||
      loopOn;
    ctx.setReset(dirty);
    ctx.setCode(codeEl, buildSnippet());
  }

  playBtn.addEventListener('click', () => {
    ctx.sfx.key();
    if (finished) {
      startReplay();
      return;
    }
    paused = !paused;
    clearTimers();
    if (paused) {
      setState('paused', 'Paused');
    } else {
      setState('playing', 'Playing');
      schedule(runNext, 90);
    }
  });

  replayBtn.addEventListener('click', () => {
    ctx.sfx.key();
    startReplay();
  });

  scriptBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      scriptKey = btn.dataset.script;
      syncUi();
      startReplay();
    });
  });

  speedSlider.addEventListener('input', () => {
    speedMs = Math.max(15, Math.min(90, Math.round(Number(speedSlider.value) || 38)));
    syncUi();
  });

  audioChk.addEventListener('change', () => {
    audioOn = audioChk.checked;
    ctx.sfx.clink();
    syncUi();
  });

  loopChk.addEventListener('change', () => {
    loopOn = loopChk.checked;
    ctx.sfx.clink();
    syncUi();
    if (loopOn && finished && !paused && ctx.isActive()) {
      schedule(() => {
        if (loopOn && !paused && ctx.isActive()) startReplay();
      }, 900);
    }
  });

  resetBtn.addEventListener('click', () => {
    scriptKey = 'init';
    speedMs = 38;
    audioOn = true;
    loopOn = false;
    speedSlider.value = 38;
    audioChk.checked = true;
    loopChk.checked = false;
    syncUi();
    startReplay();
  });

  syncUi();

  return {
    onActivate() {
      if (paused) return;
      if (stepIdx === 0 && !finished) {
        startReplay();
      } else if (!finished) {
        setState('playing', 'Playing');
        schedule(runNext, 120);
      } else if (loopOn) {
        startReplay();
      }
    },
    onDeactivate() {
      clearTimers();
    },
  };
}
