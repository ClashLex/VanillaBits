import { vbSfx, vbTick, vbTone } from './audio.js';
import { copyText, showToast } from './clipboard.js';
import {
  ensureHighlighted,
  loadAssetText,
  loadStandaloneCss,
  setCodeSnippet,
} from './code-panel.js';
import { mountStageRail, syncHud } from './hud.js';
import { CATEGORIES, ORDER, REGISTRY, REGISTRY_MAP } from './registry.js';

const FAV_KEY = 'vanillabits_favorites_v1';
const BG_MODES = ['dots', 'grid', 'solid'];

const ICON_EYE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`;
const ICON_CODE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`;
const ICON_DESK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`;
const ICON_TAB = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18h.01"/></svg>`;
const ICON_MOB = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/></svg>`;
const ICON_HEART = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8 3.8 5 7 5c1.9 0 3.6 1 5 2.7C13.4 6 15.1 5 17 5c3.2 0 5.4 3 4.2 6.3-1.7 4.5-9.2 9.2-9.2 9.2z"/></svg>`;
const ICON_SHARE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>`;
const ICON_AI = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>`;
const ICON_GRID = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="6" r="1"/><circle cx="12" cy="6" r="1"/><circle cx="18" cy="6" r="1"/><circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/><circle cx="6" cy="18" r="1"/><circle cx="12" cy="18" r="1"/><circle cx="18" cy="18" r="1"/></svg>`;
const ICON_CONTRAST = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/></svg>`;
const ICON_FS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`;
const ICON_COPY = `<svg class="ico-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const ICON_CHECK = `<svg class="ico-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

const stylePromises = new Map();

function ensureStylesheet(url) {
  if (stylePromises.has(url)) return stylePromises.get(url);

  const existing = [...document.querySelectorAll('link[rel="stylesheet"]')].find(
    (link) => link.href === url
  );
  if (existing && existing.sheet) {
    const resolved = Promise.resolve();
    stylePromises.set(url, resolved);
    return resolved;
  }

  const promise = new Promise((resolve) => {
    const link = existing || document.createElement('link');
    const done = () => resolve();
    link.addEventListener('load', done, { once: true });
    link.addEventListener('error', done, { once: true });
    if (!existing) {
      link.rel = 'stylesheet';
      link.href = url;
      document.head.append(link);
    }
  });

  stylePromises.set(url, promise);
  return promise;
}

function movePill(track) {
  if (!track) return;
  const pill = track.querySelector('.docs-pill');
  const active = track.querySelector('[aria-selected="true"], [aria-pressed="true"]');
  if (!pill || !active) return;
  if (!active.offsetWidth) {
    pill.style.opacity = '0';
    return;
  }
  pill.style.width = `${active.offsetWidth}px`;
  pill.style.transform = `translateX(${active.offsetLeft}px)`;
  pill.style.opacity = '1';
}

export function initShell() {
  const docsMain = document.getElementById('docs-main');
  const pagerEl = docsMain.querySelector('.pager');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('backdrop');
  const sideNavEl = document.getElementById('side-nav');
  const navEmpty = document.getElementById('nav-empty');
  const mobileStrip = document.getElementById('mobile-strip');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const prevName = document.getElementById('prev-name');
  const nextName = document.getElementById('next-name');
  const searchInput = document.getElementById('search-input');
  const sideTabAll = document.getElementById('side-tab-all');
  const sideTabSaved = document.getElementById('side-tab-saved');
  const sideAllCountEl = document.getElementById('side-all-count');
  const sideSavedCountEl = document.getElementById('side-saved-count');
  const fsDialog = document.getElementById('fs-dialog');
  const fsBody = document.getElementById('fs-body');
  const fsTitle = document.getElementById('fs-title');
  const reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');

  let favs = new Set();
  try {
    favs = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));
  } catch {}

  let onlySaved = false;
  let visibleCount = ORDER.length;
  let activeId = null;
  let navToken = 0;
  let fsOriginParent = null;
  let fsStage = null;

  const mountedViews = new Map();
  const mountPromises = new Map();

  const getLabel = (id) => REGISTRY_MAP.get(id)?.label || id;

  function callSyncHud() {
    syncHud({
      activeId,
      order: ORDER,
      getLabel,
      visibleCount,
    });
  }

  /* Render sidebar groups and items from CATEGORIES + REGISTRY */
  const navGroups = [];
  const navItems = [];
  const itemsByCategory = new Map(CATEGORIES.map((c) => [c.id, []]));
  REGISTRY.forEach((entry) => {
    itemsByCategory.get(entry.category)?.push(entry);
  });

  if (sideAllCountEl) sideAllCountEl.textContent = String(REGISTRY.length);

  CATEGORIES.forEach((cat) => {
    const entries = itemsByCategory.get(cat.id) || [];
    const group = document.createElement('div');
    group.className = 'nav-group';
    group.dataset.category = cat.id;

    const head = document.createElement('div');
    head.className = 'nav-cat';
    const titleSpan = document.createElement('span');
    titleSpan.textContent = cat.title;
    const countSpan = document.createElement('span');
    countSpan.className = 'nav-cat-count';
    countSpan.textContent = String(entries.length);
    head.append(titleSpan, countSpan);
    group.append(head);

    entries.forEach((entry) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-item';
      btn.dataset.view = entry.id;
      btn.dataset.keywords = entry.keywords;
      btn.toggleAttribute('data-saved', favs.has(entry.id));

      const nameSpan = document.createElement('span');
      nameSpan.className = 'nav-name';
      nameSpan.textContent = entry.label;

      const rightSpan = document.createElement('span');
      rightSpan.className = 'nav-right';
      const star = document.createElement('span');
      star.className = 'nav-star';
      star.title = 'Saved';
      rightSpan.append(star);

      btn.append(nameSpan, rightSpan);
      btn.addEventListener('click', () => selectView(entry.id));
      group.append(btn);
      navItems.push(btn);
    });

    sideNavEl.insertBefore(group, navEmpty);
    navGroups.push(group);
  });

  /* Render mobile quick strip in exact ORDER */
  const stripPills = ORDER.map((id) => {
    const entry = REGISTRY_MAP.get(id);
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'strip-pill';
    pill.dataset.view = id;
    pill.textContent = entry.label;
    pill.addEventListener('click', () => selectView(id));
    mobileStrip.append(pill);
    return pill;
  });

  function saveFavs() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));
    } catch {}
    navItems.forEach((n) => n.toggleAttribute('data-saved', favs.has(n.dataset.view)));
    document.querySelectorAll('.fav-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(favs.has(b.dataset.id)));
    });
    if (sideSavedCountEl) sideSavedCountEl.textContent = String(favs.size);
  }
  if (sideSavedCountEl) sideSavedCountEl.textContent = String(favs.size);

  function closeDrawer() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  }

  document.getElementById('menu-open')?.addEventListener('click', () => {
    sidebar.classList.add('open');
    backdrop.classList.add('open');
  });
  document.getElementById('menu-close')?.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);

  function openFullscreen(stage, title) {
    if (!stage || !fsDialog || fsStage) return;
    fsOriginParent = stage.parentElement;
    fsStage = stage;
    fsTitle.textContent = title;
    fsBody.append(stage);
    if (typeof fsDialog.showModal === 'function') fsDialog.showModal();
    else fsDialog.setAttribute('open', '');
  }

  function restoreFullscreenStage() {
    if (fsStage && fsOriginParent) {
      fsOriginParent.append(fsStage);
      fsStage = null;
      fsOriginParent = null;
    }
  }

  function closeFullscreen() {
    restoreFullscreenStage();
    if (fsDialog?.open) fsDialog.close();
  }

  document.getElementById('fs-close')?.addEventListener('click', closeFullscreen);
  fsDialog?.addEventListener('close', restoreFullscreenStage);
  fsDialog?.addEventListener('click', (e) => {
    if (e.target === fsDialog) closeFullscreen();
  });

  function wireToolbar(section, entry) {
    const bar = section.querySelector('[data-toolbar]');
    const codeEl = section.querySelector('pre code');
    const panels = section.querySelectorAll('.panel');
    const stage = section.querySelector('.stage');
    if (!bar) return;

    const initialLight = stage?.dataset.stageTheme === 'light';
    bar.innerHTML = `
      <div class="docs-track tab-track" role="tablist">
        <span class="docs-pill" aria-hidden="true"></span>
        <button type="button" class="docs-seg" role="tab" data-tab="preview" aria-selected="true">${ICON_EYE}<span>Preview</span></button>
        <button type="button" class="docs-seg" role="tab" data-tab="code" aria-selected="false">${ICON_CODE}<span>Code</span></button>
      </div>
      <div class="docs-toolbar-actions">
        <div class="docs-track width-track" role="group" aria-label="Preview width">
          <span class="docs-pill" aria-hidden="true"></span>
          <button type="button" class="docs-seg docs-seg--icon" data-mode="desktop" data-width="" aria-pressed="true" title="Desktop width">${ICON_DESK}</button>
          <button type="button" class="docs-seg docs-seg--icon" data-mode="tablet" data-width="768px" aria-pressed="false" title="Tablet · 768px">${ICON_TAB}</button>
          <button type="button" class="docs-seg docs-seg--icon" data-mode="mobile" data-width="375px" aria-pressed="false" title="Mobile · 375px">${ICON_MOB}</button>
        </div>
        <div class="docs-track stage-tools" role="group" aria-label="Stage canvas controls">
          <button type="button" class="docs-seg docs-seg--icon bg-cycle-btn" title="Cycle stage pattern (Dots / Grid / Solid)">${ICON_GRID}</button>
          <button type="button" class="docs-seg docs-seg--icon theme-invert-btn" aria-pressed="${String(initialLight)}" title="Toggle stage Dark / Light polarity">${ICON_CONTRAST}</button>
          <button type="button" class="docs-seg docs-seg--icon fs-btn" title="Fullscreen preview">${ICON_FS}</button>
        </div>
        <div class="docs-track" role="group" aria-label="Page actions">
          <button type="button" class="docs-seg docs-seg--icon fav-btn" data-id="${entry.id}" aria-pressed="${String(favs.has(entry.id))}" title="Save to favorites">${ICON_HEART}</button>
          <button type="button" class="docs-seg docs-seg--icon share-btn" data-id="${entry.id}" title="Copy share link">${ICON_SHARE}</button>
        </div>
        <button type="button" class="docs-btn ai-copy-btn" data-id="${entry.id}" aria-label="Copy component prompt for AI" title="Copy prompt for AI">${ICON_AI}<span class="ai-lbl-full">Copy for AI</span><span class="ai-lbl-short" aria-hidden="true">AI</span></button>
      </div>`;

    const tabTrack = bar.querySelector('.tab-track');
    const widthTrack = bar.querySelector('.width-track');
    const stageTools = bar.querySelector('.stage-tools');

    if (typeof ResizeObserver !== 'undefined') {
      const pillObserver = new ResizeObserver(() => {
        movePill(tabTrack);
        movePill(widthTrack);
      });
      if (tabTrack) pillObserver.observe(tabTrack);
      if (widthTrack) pillObserver.observe(widthTrack);
    }

    tabTrack.querySelectorAll('.docs-seg').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabTrack
          .querySelectorAll('.docs-seg')
          .forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        panels.forEach((p) => {
          p.hidden = p.dataset.panel !== target;
        });
        widthTrack.style.display = target === 'preview' ? '' : 'none';
        stageTools.style.display = target === 'preview' ? '' : 'none';
        if (target === 'code' && codeEl) {
          ensureHighlighted(codeEl);
        } else {
          requestAnimationFrame(() => movePill(widthTrack));
        }
        movePill(tabTrack);
      });
    });

    if (stage) {
      if (!stage.dataset.previewMode) {
        stage.dataset.previewMode = 'desktop';
      }

      let bgIdx = Math.max(0, BG_MODES.indexOf(stage.dataset.bg || 'dots'));
      bar.querySelector('.bg-cycle-btn')?.addEventListener('click', () => {
        bgIdx = (bgIdx + 1) % BG_MODES.length;
        stage.dataset.bg = BG_MODES[bgIdx];
        callSyncHud();
        showToast(`Stage pattern: ${BG_MODES[bgIdx]}`);
      });

      const invBtn = bar.querySelector('.theme-invert-btn');
      invBtn?.addEventListener('click', () => {
        const next = stage.dataset.stageTheme === 'light' ? 'dark' : 'light';
        stage.dataset.stageTheme = next;
        invBtn.setAttribute('aria-pressed', String(next === 'light'));
        callSyncHud();
        showToast(`Stage surface: ${next}`);
      });

      bar.querySelector('.fs-btn')?.addEventListener('click', () => {
        openFullscreen(stage, entry.label);
      });

      widthTrack.querySelectorAll('.docs-seg').forEach((btn) => {
        btn.addEventListener('click', () => {
          widthTrack
            .querySelectorAll('.docs-seg')
            .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          stage.dataset.previewMode = btn.dataset.mode || 'desktop';
          if (btn.dataset.width) stage.style.setProperty('--preview-width', btn.dataset.width);
          else stage.style.removeProperty('--preview-width');
          movePill(widthTrack);
          callSyncHud();
        });
      });
    }

    bar.querySelector('.fav-btn')?.addEventListener('click', () => {
      if (favs.has(entry.id)) {
        favs.delete(entry.id);
        showToast(`Removed ${entry.label} from favorites`);
      } else {
        favs.add(entry.id);
        showToast(`Added ${entry.label} to favorites`);
      }
      saveFavs();
      filterNav();
    });

    bar.querySelector('.share-btn')?.addEventListener('click', async () => {
      const url = `${location.href.split('#')[0]}#${entry.id}`;
      await copyText(url);
      showToast('Share link copied');
    });

    bar.querySelector('.ai-copy-btn')?.addEventListener('click', async () => {
      const desc = section.querySelector('.doc-header p')?.textContent || '';
      const raw = codeEl ? (codeEl.dataset.raw ?? codeEl.textContent ?? '') : '';
      const prompt = `# ${entry.label} (Vanilla HTML/CSS/JS)\n\n${desc}\n\n\`\`\`html\n${raw}\n\`\`\``;
      await copyText(prompt);
      showToast(`Copied ${entry.label} prompt for AI`);
    });
  }

  function wireCopyButtons(section) {
    section.querySelectorAll('.copy-code-btn').forEach((btn) => {
      btn.innerHTML = `<span class="copy-ico-wrap">${ICON_COPY}${ICON_CHECK}</span><span class="copy-lbl">Copy code</span>`;
      let timer = 0;
      btn.addEventListener('click', async () => {
        const targetId = btn.dataset.copy;
        const el =
          (targetId && document.getElementById(targetId)) || section.querySelector('pre code');
        if (!el) return;
        await copyText(el.dataset.raw ?? el.textContent ?? '');
        btn.dataset.copied = 'true';
        const lbl = btn.querySelector('.copy-lbl');
        if (lbl) lbl.textContent = 'Copied';
        clearTimeout(timer);
        timer = setTimeout(() => {
          btn.dataset.copied = 'false';
          if (lbl) lbl.textContent = 'Copy code';
        }, 1800);
        showToast('Code copied to clipboard');
      });
    });
  }

  function mountView(entry) {
    if (mountPromises.has(entry.id)) return mountPromises.get(entry.id);

    const promise = (async () => {
      const [, mod] = await Promise.all([
        ensureStylesheet(entry.stylePath),
        import(entry.modulePath),
      ]);

      const section = document.createElement('section');
      section.className = 'view';
      section.id = `view-${entry.id}`;
      section.dataset.label = entry.label;
      section.innerHTML = mod.template;
      docsMain.insertBefore(section, pagerEl);

      wireToolbar(section, entry);
      mountStageRail(section);
      wireCopyButtons(section);

      const ctx = {
        sfx: {
          key: vbSfx.key,
          up: vbSfx.up,
          clink: vbSfx.clink,
          flips: vbSfx.flips,
          paper: vbSfx.paper,
          stamp: vbSfx.stamp,
          tick: vbTick,
          tone: vbTone,
        },
        setCode: setCodeSnippet,
        loadAsset: loadAssetText,
        loadStandaloneCss,
        setReset(dirty) {
          const btn =
            section.querySelector(`[data-reset="${entry.id}"]`) ||
            section.querySelector('[data-reset]');
          if (btn) btn.disabled = !dirty;
        },
        showToast,
        isActive: () => activeId === entry.id && !document.hidden,
        reducedMotion: () => reducedMotionMql.matches,
      };

      const handle = (await mod.init?.(section, ctx)) || null;
      const record = { section, handle };
      mountedViews.set(entry.id, record);
      return record;
    })().catch((err) => {
      mountPromises.delete(entry.id);
      throw err;
    });

    mountPromises.set(entry.id, promise);
    return promise;
  }

  async function selectView(id, pushHash = true) {
    const entry = REGISTRY_MAP.get(id);
    if (!entry) return;

    const token = ++navToken;
    let mounted;
    try {
      mounted = await mountView(entry);
    } catch (err) {
      console.error(`Failed to mount component "${id}":`, err);
      if (token === navToken) showToast(`Could not load ${entry.label}`);
      return;
    }

    if (token !== navToken) return;

    const prevId = activeId;
    const switching = prevId !== id;
    if (switching && prevId) {
      mountedViews.get(prevId)?.handle?.onDeactivate?.();
    }

    for (const [vid, rec] of mountedViews) {
      rec.section.classList.toggle('active', vid === id);
    }
    navItems.forEach((n) => n.classList.toggle('active', n.dataset.view === id));
    stripPills.forEach((p) => {
      const on = p.dataset.view === id;
      p.classList.toggle('active', on);
      if (on) p.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });

    const idx = ORDER.indexOf(id);
    const prevOrderId = ORDER[(idx - 1 + ORDER.length) % ORDER.length];
    const nextOrderId = ORDER[(idx + 1) % ORDER.length];
    prevBtn.dataset.goto = prevOrderId;
    nextBtn.dataset.goto = nextOrderId;
    prevName.textContent = getLabel(prevOrderId);
    nextName.textContent = getLabel(nextOrderId);

    // Set activeId before onActivate so ctx.isActive() returns true inside onActivate
    activeId = id;

    if (pushHash) {
      try {
        history.replaceState(null, '', `#${id}`);
      } catch {}
    }

    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (fsStage && !mounted.section.contains(fsStage)) {
      closeFullscreen();
    }

    callSyncHud();

    requestAnimationFrame(() => {
      mounted.section.querySelectorAll('.tab-track, .width-track').forEach(movePill);
    });

    if (switching && !document.hidden) {
      mounted.handle?.onActivate?.();
    }
  }

  prevBtn.addEventListener('click', () => {
    if (prevBtn.dataset.goto) selectView(prevBtn.dataset.goto);
  });
  nextBtn.addEventListener('click', () => {
    if (nextBtn.dataset.goto) selectView(nextBtn.dataset.goto);
  });

  function filterNav() {
    const q = searchInput.value.trim().toLowerCase();
    const visibleIds = new Set();
    let total = 0;

    navGroups.forEach((group) => {
      let hits = 0;
      group.querySelectorAll('.nav-item').forEach((item) => {
        const matchText =
          !q ||
          item.textContent.toLowerCase().includes(q) ||
          (item.dataset.keywords || '').toLowerCase().includes(q);
        const matchFav = !onlySaved || favs.has(item.dataset.view);
        const show = matchText && matchFav;
        item.hidden = !show;
        if (show) {
          hits++;
          visibleIds.add(item.dataset.view);
        }
      });
      group.hidden = hits === 0;
      total += hits;
    });

    stripPills.forEach((p) => {
      p.hidden = !visibleIds.has(p.dataset.view);
    });
    navEmpty.hidden = total > 0;
    visibleCount = total;
    callSyncHud();
  }

  function setSavedFilter(next) {
    onlySaved = Boolean(next);
    if (sideTabAll) sideTabAll.setAttribute('aria-pressed', String(!onlySaved));
    if (sideTabSaved) sideTabSaved.setAttribute('aria-pressed', String(onlySaved));
    filterNav();
  }

  searchInput.addEventListener('input', filterNav);
  sideTabAll?.addEventListener('click', () => setSavedFilter(false));
  sideTabSaved?.addEventListener('click', () => setSavedFilter(true));

  sideNavEl.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const visible = navItems.filter((n) => !n.hidden);
    if (!visible.length) return;
    const cur = visible.findIndex((n) => n === document.activeElement || n.classList.contains('active'));
    const next = visible[(cur + (e.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length];
    e.preventDefault();
    next.focus();
    selectView(next.dataset.view);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) {
      closeDrawer();
      return;
    }
    if (
      e.key === '/' &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) &&
      !document.querySelector('dialog[open]')
    ) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (REGISTRY_MAP.has(id)) selectView(id, false);
  });

  const desktopMql = window.matchMedia('(min-width: 901px)');

  function syncActivePills() {
    document
      .querySelectorAll('.view.active .tab-track, .view.active .width-track')
      .forEach(movePill);
  }

  let viewportRaf = 0;
  function scheduleViewportSync() {
    if (desktopMql.matches && sidebar.classList.contains('open')) {
      closeDrawer();
    }
    callSyncHud();
    if (viewportRaf) cancelAnimationFrame(viewportRaf);
    viewportRaf = requestAnimationFrame(() => {
      viewportRaf = 0;
      syncActivePills();
    });
  }

  const handleDesktopChange = (e) => {
    if (e.matches) closeDrawer();
    callSyncHud();
    syncActivePills();
    requestAnimationFrame(syncActivePills);
  };
  if (typeof desktopMql.addEventListener === 'function') {
    desktopMql.addEventListener('change', handleDesktopChange);
  } else if (typeof desktopMql.addListener === 'function') {
    desktopMql.addListener(handleDesktopChange);
  }

  window.addEventListener('resize', scheduleViewportSync);
  window.visualViewport?.addEventListener('resize', scheduleViewportSync);

  document.fonts?.ready.then(() => {
    syncActivePills();
  });

  document.addEventListener('visibilitychange', () => {
    if (!activeId) return;
    const handle = mountedViews.get(activeId)?.handle;
    if (document.hidden) handle?.onDeactivate?.();
    else handle?.onActivate?.();
  });

  return {
    selectView,
    isSaved: (id) => favs.has(id),
    isOnlySaved: () => onlySaved,
    toggleSavedFilter: () => setSavedFilter(!onlySaved),
    syncHud: callSyncHud,
    getActiveId: () => activeId,
  };
}
