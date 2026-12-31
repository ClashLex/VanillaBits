import './components/buttons-controls/elastic-slider/element.js';
import { initAudio, vbSfx } from './core/audio.js';
import { initCommandPalette } from './core/command-palette.js';
import { initKbdDialog } from './core/hud.js';
import { DEFAULT_VIEW, REGISTRY_MAP } from './core/registry.js';
import { initShell } from './core/shell.js';

const shell = initShell();
initAudio(() => shell.syncHud());
initCommandPalette(shell);
initKbdDialog(vbSfx);

const initialHash = location.hash.slice(1);
const startView = REGISTRY_MAP.has(initialHash) ? initialHash : DEFAULT_VIEW;
shell.selectView(startView, false);
