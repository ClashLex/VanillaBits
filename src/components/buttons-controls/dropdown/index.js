export const meta = {
  id: 'dropdown',
  label: 'Dropdown Menu',
  category: 'buttons-controls',
  keywords: 'buttoned dropdown select menu popover combobox options keyboard',
  filename: 'dropdown.html',
};

const ICONS = {
  coreaudio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 10v4"/><path d="M6 6v12"/><path d="M10 3v18"/><path d="M14 8v8"/><path d="M18 5v14"/><path d="M22 10v4"/></svg>`,
  asio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  worklet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
  wav24: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>`,
  flac: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  stems: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  chev: `<svg class="bt-dd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
  search: `<svg class="bt-dd-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
};

const GROUPS = [
  {
    label: 'AUDIO ENGINE',
    items: [
      { value: 'coreaudio', label: 'CoreAudio 48kHz', sub: '2.4ms · Low Jitter', kbd: '⌘1' },
      { value: 'asio', label: 'ASIO Low-Latency', sub: '1.1ms · Direct DMA', kbd: '⌘2' },
      { value: 'worklet', label: 'WebAudio Worklet', sub: '128 smp · Sandbox', kbd: '⌘3' },
    ],
  },
  {
    label: 'EXPORT TARGET',
    items: [
      { value: 'wav24', label: 'WAV 24-bit Master', sub: 'PCM · Uncompressed', kbd: '⌘4' },
      { value: 'flac', label: 'FLAC Lossless', sub: 'Level 8 · Tagged', kbd: '⌘5' },
      { value: 'stems', label: 'Stems Bundle', sub: '6 Bus · ZIP Archive', kbd: '⌘6' },
    ],
  },
];

function renderOptionsMarkup(selectedValue, idPrefix = 'dd-opt') {
  return GROUPS.map(
    (group) => `
      <div class="bt-dd-group" role="group" aria-label="${group.label}">
        <div class="bt-dd-group-label">${group.label}</div>
        ${group.items
          .map(
            (item) => `
          <button
            type="button"
            class="bt-dd-opt"
            id="${idPrefix}-${item.value}"
            role="option"
            data-value="${item.value}"
            data-label="${item.label}"
            data-search="${(item.label + ' ' + item.sub + ' ' + group.label).toLowerCase()}"
            aria-selected="${item.value === selectedValue ? 'true' : 'false'}"
          >
            <span class="bt-dd-opt-icon">${ICONS[item.value]}</span>
            <span class="bt-dd-opt-body">
              <span class="bt-dd-opt-label">${item.label}</span>
              <span class="bt-dd-opt-sub">${item.sub}</span>
            </span>
            <kbd class="bt-dd-kbd">${item.kbd}</kbd>
            <span class="bt-dd-check" aria-hidden="true">
              <span class="bt-dd-check-led"></span>
              ${ICONS.check}
            </span>
          </button>`
          )
          .join('')}
      </div>`
  ).join('');
}

export const template = `
  <div class="doc-header">
    <h1>Dropdown Menu</h1>
    <p>Machined tactile keycap select with spring-animated floating popover, recessed live-search well, grouped monospace headers, keyboard typeahead, ARIA listbox navigation, and mechanical Web Audio foley.</p>
  </div>
  <div class="docs-toolbar" data-toolbar></div>

  <div class="panel" data-panel="preview">
    <div class="stage-shell">
      <div class="stage stage-open">
        <div
          class="bt-dd"
          id="demo-dd"
          data-variant="keycap"
          data-placement="bottom"
          data-searchable="true"
          data-icons="true"
          data-shortcuts="true"
        >
          <button
            type="button"
            class="bt-dd-trigger"
            id="dd-trigger"
            aria-haspopup="listbox"
            aria-expanded="false"
            aria-controls="dd-listbox"
          >
            <span class="bt-dd-led" aria-hidden="true"></span>
            <span class="bt-dd-icon" id="dd-trig-icon">${ICONS.coreaudio}</span>
            <span class="bt-dd-label-group">
              <span class="bt-dd-eyebrow">OUTPUT ROUTING</span>
              <span class="bt-dd-val" id="dd-trig-val">CoreAudio 48kHz</span>
            </span>
            ${ICONS.chev}
          </button>

          <div class="bt-dd-menu" id="dd-menu">
            <div class="bt-dd-search-wrap">
              ${ICONS.search}
              <input
                type="text"
                class="bt-dd-search"
                id="dd-search"
                placeholder="Filter routes..."
                aria-label="Filter dropdown options"
                autocomplete="off"
                spellcheck="false"
              >
              <span class="bt-dd-search-hint" aria-hidden="true">ESC</span>
            </div>
            <div class="bt-dd-list" id="dd-listbox" role="listbox" aria-label="Output Routing" tabindex="-1">
              ${renderOptionsMarkup('coreaudio')}
            </div>
            <div class="bt-dd-empty" id="dd-empty" hidden>No matching routes</div>
          </div>
        </div>

        <div class="stage-foot">
          <span>Click or Enter / Arrows to open · Type to filter · Esc to dismiss.</span>
          <span class="stage-badge">Selected: <strong id="dd-stage-val">CoreAudio 48kHz</strong></span>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head">
        <h2>Customize</h2>
        <button type="button" class="reset-btn" data-reset="dropdown" disabled>Reset</button>
      </div>
      <div class="customize-card">
        <div class="ctrl-row">
          <div class="seg-ctrl">
            <span class="ctrl-label">Variant</span>
            <div class="pill-set" id="dd-variant">
              <button type="button" class="pill-opt active" data-variant="keycap">Keycap</button>
              <button type="button" class="pill-opt" data-variant="recessed">Recessed</button>
              <button type="button" class="pill-opt" data-variant="compact">Compact</button>
            </div>
          </div>
          <div class="seg-ctrl">
            <span class="ctrl-label">Placement</span>
            <div class="pill-set" id="dd-placement">
              <button type="button" class="pill-opt active" data-placement="bottom">Bottom</button>
              <button type="button" class="pill-opt" data-placement="top">Top</button>
            </div>
          </div>
        </div>
        <div class="ctrl-row">
          <label class="switch-ctrl"><input type="checkbox" id="dd-opt-search" checked><span class="switch-track"></span><span>Searchable</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="dd-opt-icons" checked><span class="switch-track"></span><span>Show Icons</span></label>
          <label class="switch-ctrl"><input type="checkbox" id="dd-opt-keys" checked><span class="switch-track"></span><span>Show Shortcuts</span></label>
        </div>
      </div>
    </div>

    <div class="section-block" style="margin-top:22px">
      <div class="section-head"><h2>Props</h2></div>
      <div class="props-wrap">
        <table class="props-table">
          <thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td class="prop-name">data-variant</td><td class="prop-type">'keycap' | 'recessed' | 'compact'</td><td class="prop-def">'keycap'</td><td>Hardware trigger profile: raised bevel keycap, recessed well, or compact toolbar pill.</td></tr>
            <tr><td class="prop-name">data-placement</td><td class="prop-type">'bottom' | 'top'</td><td class="prop-def">'bottom'</td><td>Controls whether the spring-animated popover opens below or above the trigger.</td></tr>
            <tr><td class="prop-name">data-searchable</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Shows the recessed live-search filter input. When false, typing performs instant typeahead.</td></tr>
            <tr><td class="prop-name">data-icons</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Toggles leading hardware badge icons on both the trigger and option rows.</td></tr>
            <tr><td class="prop-name">data-shortcuts</td><td class="prop-type">boolean</td><td class="prop-def">true</td><td>Toggles machined mini keycap shortcut badges (<code>⌘1</code>–<code>⌘6</code>) on each option.</td></tr>
            <tr><td class="prop-name">aria-haspopup / role="listbox"</td><td class="prop-type">ARIA</td><td class="prop-def">enabled</td><td>Full keyboard navigation (<code>Arrow</code>, <code>Home</code>, <code>End</code>, <code>Enter</code>, <code>Escape</code>) with focus return.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="panel" data-panel="code" hidden>
    <div class="code-box">
      <div class="code-head"><span>dropdown.html</span><button type="button" class="docs-btn copy-code-btn" data-copy="code-dropdown">Copy code</button></div>
      <pre><code id="code-dropdown"></code></pre>
    </div>
  </div>
`;

export async function init(root, ctx) {
  const dd = root.querySelector('#demo-dd');
  const trigger = root.querySelector('#dd-trigger');
  const trigIcon = root.querySelector('#dd-trig-icon');
  const trigVal = root.querySelector('#dd-trig-val');
  const searchInput = root.querySelector('#dd-search');
  const listbox = root.querySelector('#dd-listbox');
  const emptyEl = root.querySelector('#dd-empty');
  const stageVal = root.querySelector('#dd-stage-val');
  const codeEl = root.querySelector('#code-dropdown');
  const variantBtns = [...root.querySelectorAll('#dd-variant .pill-opt')];
  const placementBtns = [...root.querySelectorAll('#dd-placement .pill-opt')];
  const chkSearch = root.querySelector('#dd-opt-search');
  const chkIcons = root.querySelector('#dd-opt-icons');
  const chkKeys = root.querySelector('#dd-opt-keys');
  const resetBtn = root.querySelector('[data-reset="dropdown"]');

  const allGroups = [...listbox.querySelectorAll('.bt-dd-group')];
  const allOptions = [...listbox.querySelectorAll('.bt-dd-opt')];
  const standaloneCss = await ctx.loadStandaloneCss(import.meta.url);

  let isOpen = false;
  let selectedValue = 'coreaudio';
  let activeOpt = allOptions[0];
  let variant = 'keycap';
  let placement = 'bottom';
  let typeBuffer = '';
  let typeTimer = 0;

  function visibleOptions() {
    return allOptions.filter((opt) => !opt.hidden);
  }

  function setActiveOption(opt, { sound = false, scroll = true } = {}) {
    if (!opt || opt.hidden) {
      allOptions.forEach((o) => o.classList.remove('is-active'));
      listbox.removeAttribute('aria-activedescendant');
      activeOpt = null;
      return;
    }
    const changed = activeOpt !== opt;
    activeOpt = opt;
    allOptions.forEach((o) => o.classList.toggle('is-active', o === opt));
    listbox.setAttribute('aria-activedescendant', opt.id);
    if (scroll) opt.scrollIntoView({ block: 'nearest' });
    if (sound && changed) ctx.sfx.clink();
  }

  function filterOptions(query) {
    const q = query.trim().toLowerCase();
    let visibleCount = 0;

    allGroups.forEach((group) => {
      const opts = [...group.querySelectorAll('.bt-dd-opt')];
      let groupVisible = 0;
      opts.forEach((opt) => {
        const match = !q || (opt.dataset.search || '').includes(q);
        opt.hidden = !match;
        if (match) {
          groupVisible++;
          visibleCount++;
        }
      });
      group.hidden = groupVisible === 0;
    });

    emptyEl.hidden = visibleCount > 0;
    const vis = visibleOptions();
    if (!vis.length) {
      setActiveOption(null);
    } else if (!activeOpt || activeOpt.hidden) {
      setActiveOption(vis[0], { sound: false, scroll: false });
    }
  }

  function selectOption(opt, { sound = true, closeMenu = true } = {}) {
    if (!opt) return;
    selectedValue = opt.dataset.value;
    const label = opt.dataset.label || opt.textContent.trim();

    allOptions.forEach((o) => {
      o.setAttribute('aria-selected', o === opt ? 'true' : 'false');
    });

    trigVal.textContent = label;
    stageVal.textContent = label;
    if (ICONS[selectedValue]) {
      trigIcon.innerHTML = ICONS[selectedValue];
    }

    if (sound) ctx.sfx.key();
    if (closeMenu) close({ restoreFocus: true });
    renderCode();
  }

  function onDocPointerDown(e) {
    if (!dd.contains(e.target)) {
      close({ restoreFocus: false });
    }
  }

  function onDocKeyDown(e) {
    if (!isOpen) return;
    const vis = visibleOptions();
    const inSearch = document.activeElement === searchInput;

    if (e.key === 'Escape') {
      e.preventDefault();
      close({ restoreFocus: true });
      return;
    }
    if (e.key === 'Tab') {
      close({ restoreFocus: false });
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!vis.length) return;
      const idx = vis.indexOf(activeOpt);
      setActiveOption(vis[(idx + 1 + vis.length) % vis.length], { sound: true });
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!vis.length) return;
      const idx = vis.indexOf(activeOpt);
      setActiveOption(vis[(idx - 1 + vis.length) % vis.length], { sound: true });
      return;
    }
    if (e.key === 'Home' && (!inSearch || !searchInput.value)) {
      e.preventDefault();
      if (vis.length) setActiveOption(vis[0], { sound: true });
      return;
    }
    if (e.key === 'End' && (!inSearch || !searchInput.value)) {
      e.preventDefault();
      if (vis.length) setActiveOption(vis[vis.length - 1], { sound: true });
      return;
    }
    if (e.key === 'Enter') {
      if (activeOpt && !activeOpt.hidden) {
        e.preventDefault();
        selectOption(activeOpt, { sound: true, closeMenu: true });
      }
      return;
    }
    if (e.key === ' ' && !inSearch) {
      if (activeOpt && !activeOpt.hidden) {
        e.preventDefault();
        selectOption(activeOpt, { sound: true, closeMenu: true });
      }
      return;
    }

    // Typeahead navigation when search input is disabled
    if (
      !chkSearch.checked &&
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      e.preventDefault();
      clearTimeout(typeTimer);
      typeBuffer += e.key.toLowerCase();
      typeTimer = setTimeout(() => {
        typeBuffer = '';
      }, 650);

      const match =
        vis.find((o) => (o.dataset.label || '').toLowerCase().startsWith(typeBuffer)) ||
        vis.find((o) => (o.dataset.label || '').toLowerCase().includes(typeBuffer));
      if (match) {
        setActiveOption(match, { sound: true });
      }
    }
  }

  function open({ focusLast = false, sound = true } = {}) {
    if (isOpen) return;
    isOpen = true;
    dd.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');

    searchInput.value = '';
    filterOptions('');

    const vis = visibleOptions();
    const current = vis.find((o) => o.dataset.value === selectedValue);
    const target = focusLast ? vis[vis.length - 1] : current || vis[0];
    setActiveOption(target, { sound: false, scroll: true });

    if (sound) ctx.sfx.key();

    document.addEventListener('pointerdown', onDocPointerDown);
    document.addEventListener('keydown', onDocKeyDown);

    if (chkSearch.checked) {
      requestAnimationFrame(() => searchInput.focus({ preventScroll: true }));
    } else {
      listbox.focus({ preventScroll: true });
    }
  }

  function close({ restoreFocus = false } = {}) {
    if (!isOpen) return;
    isOpen = false;
    dd.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onDocPointerDown);
    document.removeEventListener('keydown', onDocKeyDown);
    clearTimeout(typeTimer);
    typeBuffer = '';
    if (restoreFocus) {
      trigger.focus({ preventScroll: true });
    }
  }

  trigger.addEventListener('click', () => {
    if (isOpen) close({ restoreFocus: true });
    else open();
  });

  trigger.addEventListener('keydown', (e) => {
    if (isOpen) return;
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open({ focusLast: false });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      open({ focusLast: true });
    }
  });

  searchInput.addEventListener('input', () => {
    filterOptions(searchInput.value);
  });

  allOptions.forEach((opt) => {
    opt.addEventListener('pointerenter', () => {
      if (isOpen) setActiveOption(opt, { sound: true, scroll: false });
    });
    opt.addEventListener('click', () => {
      selectOption(opt, { sound: true, closeMenu: true });
    });
  });

  function renderCode() {
    const selectedItem = GROUPS.flatMap((g) => g.items).find((i) => i.value === selectedValue) || GROUPS[0].items[0];
    const optionsHtml = renderOptionsMarkup(selectedValue, 'dd-opt')
      .trim()
      .split('\n')
      .map((line) => '      ' + line.trim())
      .join('\n');

    const raw = `<div
  class="bt-dd"
  data-variant="${variant}"
  data-placement="${placement}"
  data-searchable="${chkSearch.checked}"
  data-icons="${chkIcons.checked}"
  data-shortcuts="${chkKeys.checked}"
>
  <button
    type="button"
    class="bt-dd-trigger"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="dd-listbox"
  >
    <span class="bt-dd-led" aria-hidden="true"></span>
    <span class="bt-dd-icon">${ICONS[selectedItem.value]}</span>
    <span class="bt-dd-label-group">
      <span class="bt-dd-eyebrow">OUTPUT ROUTING</span>
      <span class="bt-dd-val">${selectedItem.label}</span>
    </span>
    ${ICONS.chev}
  </button>

  <div class="bt-dd-menu">
    <div class="bt-dd-search-wrap">
      ${ICONS.search}
      <input
        type="text"
        class="bt-dd-search"
        placeholder="Filter routes..."
        aria-label="Filter dropdown options"
        autocomplete="off"
        spellcheck="false"
      >
      <span class="bt-dd-search-hint" aria-hidden="true">ESC</span>
    </div>
    <div class="bt-dd-list" id="dd-listbox" role="listbox" aria-label="Output Routing" tabindex="-1">
${optionsHtml}
    </div>
    <div class="bt-dd-empty" hidden>No matching routes</div>
  </div>
</div>

<style>
:root {
  --hot: #f0522f;
  --font-sans: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}
${standaloneCss}
</style>

<script>
(() => {
  const dd = document.querySelector('.bt-dd');
  const trigger = dd.querySelector('.bt-dd-trigger');
  const trigIcon = dd.querySelector('.bt-dd-icon');
  const trigVal = dd.querySelector('.bt-dd-val');
  const searchInput = dd.querySelector('.bt-dd-search');
  const listbox = dd.querySelector('.bt-dd-list');
  const emptyEl = dd.querySelector('.bt-dd-empty');
  const groups = [...listbox.querySelectorAll('.bt-dd-group')];
  const options = [...listbox.querySelectorAll('.bt-dd-opt')];

  let isOpen = false;
  let selectedValue = '${selectedItem.value}';
  let activeOpt = options.find((o) => o.dataset.value === selectedValue) || options[0];
  let typeBuffer = '';
  let typeTimer = 0;
  let ac, out, hiss;

  function getAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) {
        ac = new AC();
        out = ac.createGain();
        out.gain.value = 0.4;
        out.connect(ac.destination);
        hiss = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * 0.1)), ac.sampleRate);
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
    o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  const sfxKey = () => { tick(0.42, 1500, 0.03); tone(170, 0.18, 0.05, 90); };
  const sfxClink = () => { tick(0.32, 3400, 0.02); tone(1250, 0.05, 0.06); };

  const visibleOptions = () => options.filter((o) => !o.hidden);

  function setActive(opt, sound = false) {
    if (!opt || opt.hidden) {
      options.forEach((o) => o.classList.remove('is-active'));
      listbox.removeAttribute('aria-activedescendant');
      activeOpt = null;
      return;
    }
    const changed = activeOpt !== opt;
    activeOpt = opt;
    options.forEach((o) => o.classList.toggle('is-active', o === opt));
    listbox.setAttribute('aria-activedescendant', opt.id);
    opt.scrollIntoView({ block: 'nearest' });
    if (sound && changed) sfxClink();
  }

  function filter(query) {
    const q = query.trim().toLowerCase();
    let count = 0;
    groups.forEach((g) => {
      const opts = [...g.querySelectorAll('.bt-dd-opt')];
      let gCount = 0;
      opts.forEach((o) => {
        const match = !q || (o.dataset.search || '').includes(q);
        o.hidden = !match;
        if (match) { gCount++; count++; }
      });
      g.hidden = gCount === 0;
    });
    emptyEl.hidden = count > 0;
    const vis = visibleOptions();
    if (!vis.length) setActive(null);
    else if (!activeOpt || activeOpt.hidden) setActive(vis[0], false);
  }

  function select(opt) {
    if (!opt) return;
    selectedValue = opt.dataset.value;
    options.forEach((o) => o.setAttribute('aria-selected', o === opt ? 'true' : 'false'));
    trigVal.textContent = opt.dataset.label;
    const optIcon = opt.querySelector('.bt-dd-opt-icon');
    if (optIcon) trigIcon.innerHTML = optIcon.innerHTML;
    sfxKey();
    close(true);
    dd.dispatchEvent(new CustomEvent('change', { detail: { value: selectedValue, label: opt.dataset.label }, bubbles: true }));
  }

  function onDocDown(e) { if (!dd.contains(e.target)) close(false); }
  function onDocKey(e) {
    if (!isOpen) return;
    const vis = visibleOptions();
    const inSearch = document.activeElement === searchInput;
    if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
    if (e.key === 'Tab') { close(false); return; }
    if (e.key === 'ArrowDown' && vis.length) { e.preventDefault(); setActive(vis[(vis.indexOf(activeOpt) + 1 + vis.length) % vis.length], true); return; }
    if (e.key === 'ArrowUp' && vis.length) { e.preventDefault(); setActive(vis[(vis.indexOf(activeOpt) - 1 + vis.length) % vis.length], true); return; }
    if (e.key === 'Home' && (!inSearch || !searchInput.value) && vis.length) { e.preventDefault(); setActive(vis[0], true); return; }
    if (e.key === 'End' && (!inSearch || !searchInput.value) && vis.length) { e.preventDefault(); setActive(vis[vis.length - 1], true); return; }
    if ((e.key === 'Enter' || (e.key === ' ' && !inSearch)) && activeOpt && !activeOpt.hidden) { e.preventDefault(); select(activeOpt); return; }
    if (dd.dataset.searchable === 'false' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      clearTimeout(typeTimer);
      typeBuffer += e.key.toLowerCase();
      typeTimer = setTimeout(() => { typeBuffer = ''; }, 650);
      const match = vis.find((o) => (o.dataset.label || '').toLowerCase().startsWith(typeBuffer)) ||
        vis.find((o) => (o.dataset.label || '').toLowerCase().includes(typeBuffer));
      if (match) setActive(match, true);
    }
  }

  function open(focusLast = false) {
    if (isOpen) return;
    isOpen = true;
    dd.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    searchInput.value = '';
    filter('');
    const vis = visibleOptions();
    setActive(focusLast ? vis[vis.length - 1] : vis.find((o) => o.dataset.value === selectedValue) || vis[0], false);
    sfxKey();
    document.addEventListener('pointerdown', onDocDown);
    document.addEventListener('keydown', onDocKey);
    if (dd.dataset.searchable !== 'false') requestAnimationFrame(() => searchInput.focus({ preventScroll: true }));
    else listbox.focus({ preventScroll: true });
  }

  function close(restoreFocus = false) {
    if (!isOpen) return;
    isOpen = false;
    dd.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onDocDown);
    document.removeEventListener('keydown', onDocKey);
    clearTimeout(typeTimer);
    typeBuffer = '';
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  trigger.addEventListener('click', () => (isOpen ? close(true) : open(false)));
  trigger.addEventListener('keydown', (e) => {
    if (isOpen) return;
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(false); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); open(true); }
  });
  searchInput.addEventListener('input', () => filter(searchInput.value));
  options.forEach((o) => {
    o.addEventListener('pointerenter', () => { if (isOpen) setActive(o, true); });
    o.addEventListener('click', () => select(o));
  });
})();
<\/script>`;
    ctx.setCode(codeEl, raw);
  }

  function updateConfig() {
    dd.dataset.variant = variant;
    dd.dataset.placement = placement;
    dd.dataset.searchable = String(chkSearch.checked);
    dd.dataset.icons = String(chkIcons.checked);
    dd.dataset.shortcuts = String(chkKeys.checked);

    const dirty =
      variant !== 'keycap' ||
      placement !== 'bottom' ||
      !chkSearch.checked ||
      !chkIcons.checked ||
      !chkKeys.checked;
    ctx.setReset(dirty);
    renderCode();
  }

  variantBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      variantBtns.forEach((b) => b.classList.toggle('active', b === btn));
      variant = btn.dataset.variant;
      updateConfig();
    })
  );

  placementBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      placementBtns.forEach((b) => b.classList.toggle('active', b === btn));
      placement = btn.dataset.placement;
      updateConfig();
    })
  );

  [chkSearch, chkIcons, chkKeys].forEach((chk) =>
    chk.addEventListener('change', updateConfig)
  );

  resetBtn.addEventListener('click', () => {
    close({ restoreFocus: false });
    variant = 'keycap';
    placement = 'bottom';
    variantBtns.forEach((b) => b.classList.toggle('active', b.dataset.variant === 'keycap'));
    placementBtns.forEach((b) => b.classList.toggle('active', b.dataset.placement === 'bottom'));
    chkSearch.checked = true;
    chkIcons.checked = true;
    chkKeys.checked = true;
    selectOption(allOptions[0], { sound: false, closeMenu: false });
    updateConfig();
  });

  updateConfig();

  return {
    onActivate() {},
    onDeactivate() {
      close({ restoreFocus: false });
    },
  };
}
