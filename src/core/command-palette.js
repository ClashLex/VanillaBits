import { vbSfx } from './audio.js';
import { ORDER, REGISTRY_MAP } from './registry.js';

export function initCommandPalette(shell) {
  const cmdDialog = document.getElementById('cmd-dialog');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  if (!cmdDialog || !cmdInput || !cmdList) return;

  let cmdIndex = 0;
  let cmdEntries = [];

  function closeCmd() {
    if (cmdDialog.open) cmdDialog.close();
  }

  function highlightCmd() {
    cmdEntries.forEach((item, i) => {
      item.row.classList.toggle('selected', i === cmdIndex);
      if (i === cmdIndex) item.row.scrollIntoView({ block: 'nearest' });
    });
  }

  function appendRow(label, hint, run) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'cmd-row';

    const titleSpan = document.createElement('span');
    titleSpan.textContent = label;
    const hintEl = document.createElement('small');
    hintEl.textContent = hint;
    row.append(titleSpan, hintEl);

    row.addEventListener('click', run);
    cmdList.append(row);
    cmdEntries.push({ row, run });
  }

  function buildCmdList(query = '') {
    const q = query.trim().toLowerCase();
    cmdList.innerHTML = '';
    cmdEntries = [];

    const compMatches = ORDER.filter((id) => {
      const entry = REGISTRY_MAP.get(id);
      if (!entry) return false;
      return (
        !q ||
        entry.label.toLowerCase().includes(q) ||
        entry.keywords.toLowerCase().includes(q)
      );
    });

    if (compMatches.length) {
      const sec = document.createElement('div');
      sec.className = 'cmd-sec';
      sec.textContent = 'Components';
      cmdList.append(sec);

      compMatches.forEach((id) => {
        const entry = REGISTRY_MAP.get(id);
        appendRow(entry.label, shell.isSaved(id) ? 'Saved' : 'Jump', () => {
          shell.selectView(id);
          closeCmd();
        });
      });
    }

    const actions = [
      {
        label: 'Toggle Stage Dark / Light Surface',
        hint: 'Stage',
        run: () => {
          document.querySelector('.view.active .theme-invert-btn')?.click();
          closeCmd();
        },
      },
      {
        label: 'Cycle Stage Pattern (Dots / Grid / Solid)',
        hint: 'Stage',
        run: () => {
          document.querySelector('.view.active .bg-cycle-btn')?.click();
          closeCmd();
        },
      },
      {
        label: 'Open Fullscreen Preview',
        hint: 'Stage',
        run: () => {
          closeCmd();
          document.querySelector('.view.active .fs-btn')?.click();
        },
      },
      {
        label: 'Copy Current Component for AI',
        hint: 'Clipboard',
        run: () => {
          document.querySelector('.view.active .ai-copy-btn')?.click();
          closeCmd();
        },
      },
      {
        label: shell.isOnlySaved() ? 'Show All Components' : 'Filter Saved Favorites Only',
        hint: 'Sidebar',
        run: () => {
          shell.toggleSavedFilter();
          closeCmd();
        },
      },
      {
        label: 'Toggle Synthesized Sound Effects',
        hint: 'Audio',
        run: () => {
          document.getElementById('vb-sound')?.click();
          closeCmd();
        },
      },
      {
        label: 'Switch Preview / Code Tab',
        hint: 'View',
        run: () => {
          const active = document.querySelector('.view.active');
          const cur = active?.querySelector('.docs-seg[data-tab][aria-selected="true"]')?.dataset.tab;
          active
            ?.querySelector(`.docs-seg[data-tab="${cur === 'code' ? 'preview' : 'code'}"]`)
            ?.click();
          closeCmd();
        },
      },
      {
        label: 'Copy Raw Component Code',
        hint: 'Clipboard',
        run: () => {
          document.querySelector('.view.active .copy-code-btn')?.click();
          closeCmd();
        },
      },
      {
        label: 'Reset Customize Controls',
        hint: 'Controls',
        run: () => {
          document.querySelector('.view.active .reset-btn')?.click();
          closeCmd();
        },
      },
      {
        label: 'Show Keyboard Shortcuts (?)',
        hint: 'Help',
        run: () => {
          closeCmd();
          const kbdDialog = document.getElementById('kbd-dialog');
          if (typeof kbdDialog?.showModal === 'function') kbdDialog.showModal();
          else kbdDialog?.setAttribute('open', '');
        },
      },
    ].filter((a) => !q || a.label.toLowerCase().includes(q));

    if (actions.length) {
      const sec = document.createElement('div');
      sec.className = 'cmd-sec';
      sec.textContent = 'Actions';
      cmdList.append(sec);
      actions.forEach((a) => appendRow(a.label, a.hint, a.run));
    }

    if (!cmdEntries.length) {
      const empty = document.createElement('div');
      empty.className = 'nav-empty';
      empty.textContent = 'No matching components or actions.';
      cmdList.append(empty);
    }

    cmdIndex = 0;
    highlightCmd();
  }

  function openCmd() {
    cmdInput.value = '';
    buildCmdList('');
    if (typeof cmdDialog.showModal === 'function') cmdDialog.showModal();
    else cmdDialog.setAttribute('open', '');
    requestAnimationFrame(() => cmdInput.focus());
  }

  document.getElementById('cmd-open-btn')?.addEventListener('click', () => {
    vbSfx.key();
    openCmd();
  });
  document.getElementById('cmd-close')?.addEventListener('click', closeCmd);
  cmdDialog.addEventListener('click', (e) => {
    if (e.target === cmdDialog) closeCmd();
  });
  cmdInput.addEventListener('input', () => buildCmdList(cmdInput.value));
  cmdInput.addEventListener('keydown', (e) => {
    if (!cmdEntries.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      cmdIndex = (cmdIndex + 1) % cmdEntries.length;
      highlightCmd();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      cmdIndex = (cmdIndex - 1 + cmdEntries.length) % cmdEntries.length;
      highlightCmd();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      cmdEntries[cmdIndex]?.run();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdDialog.open) closeCmd();
      else openCmd();
      return;
    }
    if (
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) ||
      document.querySelector('dialog[open]')
    ) {
      return;
    }
    if (e.key === '[' && prevBtn?.dataset.goto) {
      e.preventDefault();
      shell.selectView(prevBtn.dataset.goto);
    } else if (e.key === ']' && nextBtn?.dataset.goto) {
      e.preventDefault();
      shell.selectView(nextBtn.dataset.goto);
    }
  });
}
