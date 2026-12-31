export function mountStageRail(viewEl) {
  const shell = viewEl?.querySelector('.stage-shell');
  const stage = shell?.querySelector('.stage');
  if (!shell || !stage || shell.querySelector('.stage-hud-top')) return null;

  const rail = document.createElement('div');
  rail.className = 'stage-hud-top';
  rail.innerHTML = `<span class="stage-hud-left"><i class="stage-hud-dot"></i><span class="stage-hud-name"></span></span><span class="stage-hud-right"><span class="stage-hud-pill" data-hud-w>FULL</span><span class="stage-hud-pill" data-hud-bg>DOTS</span><span class="stage-hud-pill" data-hud-pol>DARK</span></span>`;
  shell.insertBefore(rail, stage);
  return rail;
}

export function syncHud({ activeId, order, getLabel, visibleCount }) {
  const topHud = document.getElementById('vb-top-hud');
  const soundLed = document.getElementById('vb-sound-led');
  const sideFoot = document.getElementById('side-foot-status');
  const swOn = document.getElementById('vb-sound')?.getAttribute('aria-checked') === 'true';

  if (soundLed) soundLed.dataset.state = swOn ? 'on' : 'off';

  const total = order.length;
  if (activeId) {
    const idx = Math.max(0, order.indexOf(activeId)) + 1;
    const label = getLabel(activeId) || activeId;

    if (topHud) {
      topHud.textContent = `IDX ${String(idx).padStart(2, '0')}/${total} · 0 DEPS · AUDIO ${swOn ? 'ON' : 'OFF'}`;
    }

    const activeView = document.getElementById(`view-${activeId}`);
    const stage = activeView?.querySelector('.stage');
    const rail = activeView?.querySelector('.stage-hud-top');
    if (rail && stage) {
      const nameEl = rail.querySelector('.stage-hud-name');
      const wEl = rail.querySelector('[data-hud-w]');
      const bgEl = rail.querySelector('[data-hud-bg]');
      const polEl = rail.querySelector('[data-hud-pol]');
      const isCompactViewport = window.matchMedia('(max-width: 900px)').matches;
      const pw = isCompactViewport ? '' : stage.style.getPropertyValue('--preview-width').trim();
      const bg = stage.dataset.bg || 'dots';
      const pol = stage.dataset.stageTheme === 'light' ? 'LIGHT' : 'DARK';

      if (nameEl) nameEl.textContent = `#${String(idx).padStart(2, '0')} ${label}`;
      if (wEl) wEl.textContent = pw ? pw.toUpperCase() : 'FULL';
      if (bgEl) bgEl.textContent = bg.toUpperCase();
      if (polEl) polEl.textContent = pol;
    }
  }

  document.querySelectorAll('.nav-item').forEach((node) => {
    if (node.dataset.view === activeId) node.setAttribute('aria-current', 'page');
    else node.removeAttribute('aria-current');
  });

  if (sideFoot) {
    const count = typeof visibleCount === 'number' ? visibleCount : total;
    sideFoot.textContent =
      count < total ? `Showing ${count} / ${total}` : `0 deps · ${total} components`;
  }
}

export function initKbdDialog(sfx) {
  const kbdDialog = document.getElementById('kbd-dialog');
  if (!kbdDialog) return;

  const openKbd = () => {
    if (typeof kbdDialog.showModal === 'function') kbdDialog.showModal();
    else kbdDialog.setAttribute('open', '');
  };

  document.getElementById('kbd-help-btn')?.addEventListener('click', () => {
    sfx?.key?.();
    openKbd();
  });
  document.getElementById('kbd-close')?.addEventListener('click', () => {
    if (kbdDialog.open) kbdDialog.close();
  });
  kbdDialog.addEventListener('click', (e) => {
    if (e.target === kbdDialog && kbdDialog.open) kbdDialog.close();
  });

  window.addEventListener('keydown', (e) => {
    if (
      e.key === '?' &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) &&
      !document.querySelector('dialog[open]')
    ) {
      e.preventDefault();
      openKbd();
    }
  });
}
