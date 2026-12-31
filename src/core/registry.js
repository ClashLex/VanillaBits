export const CATEGORIES = [
  { id: 'buttons-controls', title: 'Buttons & Controls' },
  { id: 'cards-tactile', title: 'Cards & Tactile' },
  { id: 'displays-motion', title: 'Displays & Motion' },
  { id: 'text-animations', title: 'Text Animations' },
  { id: 'backgrounds', title: 'Backgrounds' },
];

function entry(id, label, category, keywords) {
  return {
    id,
    label,
    category,
    keywords,
    modulePath: new URL(`../components/${category}/${id}/index.js`, import.meta.url).href,
    stylePath: new URL(`../components/${category}/${id}/style.css`, import.meta.url).href,
  };
}

export const REGISTRY = [
  // Buttons & Controls (12)
  entry('cat-ear-buttons', 'Cat-Ear Buttons', 'buttons-controls', 'cat ear buttons metallic rim glint'),
  entry('dropdown', 'Dropdown Menu', 'buttons-controls', 'buttoned dropdown select menu popover combobox options keyboard'),
  entry('elastic-slider', 'Elastic Slider', 'buttons-controls', 'elastic slider spring rubber stretch range'),
  entry('hold-to-confirm', 'Hold to Confirm', 'buttons-controls', 'hold confirm long press button wipe destructive'),
  entry('magnetic-button', 'Magnetic Button', 'buttons-controls', 'magnetic button hover pull'),
  entry('mechanical-keys', 'Mechanical Keys', 'buttons-controls', 'buttoned mechanical keys 3d hardware keyboard press sound'),
  entry('option-wheel', 'Option Wheel', 'buttons-controls', 'buttoned option wheel scrub dial knurled thumbwheel camera exposure detent'),
  entry('pull-cord-switch', 'Pull-Cord Switch', 'buttons-controls', 'buttoned pull cord switch chain lamp spring pendulum toggle rattle'),
  entry('radial-launcher', 'Radial Launcher', 'buttons-controls', 'radial launcher wheel menu pie'),
  entry('rotary-knob', 'Rotary Knob', 'buttons-controls', 'buttoned rotary detent knob dial encoder aluminum led arc audio'),
  entry('slide-to-commit', 'Slide to Commit', 'buttons-controls', 'buttoned slide to commit drag confirm knurled track swipe unlock'),
  entry('toggle-bank', 'Toggle Bank', 'buttons-controls', 'buttoned toggle bank rocker dip switches binary hex hardware led'),

  // Cards & Tactile (12)
  entry('border-beam', 'Border Beam', 'cards-tactile', 'border beam light trace offset path perimeter'),
  entry('brutal-deck', 'Brutal Deck', 'cards-tactile', 'brutal deck cards stack'),
  entry('evervault-card', 'Evervault Card', 'cards-tactile', 'evervault matrix card cipher hover mask aceternity'),
  entry('fridge-magnets', 'Fridge Magnets', 'cards-tactile', 'buttoned fridge magnets draggable glossy pills steel'),
  entry('ink-signature-pad', 'Ink Signature Pad', 'cards-tactile', 'buttoned ink signature pad canvas velocity fountain pen calligraphy draw'),
  entry('linen-postcard', 'Linen Postcard', 'cards-tactile', 'buttoned linen postcard ruled cotton stationery form stamp postmark'),
  entry('pin-screen', 'Pin Screen', 'cards-tactile', 'buttoned pin screen 3d metallic relief canvas sculpture nails tactile'),
  entry('postage-stamps', 'Postage Stamps', 'cards-tactile', 'buttoned postage stamp cards perforated scalloped postmark philatelic ink'),
  entry('scratch-ticket', 'Scratch-Off Ticket', 'cards-tactile', 'buttoned scratch off foil ticket canvas reveal voucher metallic'),
  entry('spotlight-card', 'Spotlight Card', 'cards-tactile', 'spotlight card glow beam border proximity'),
  entry('tear-off-ticket', 'Tear-Off Ticket', 'cards-tactile', 'buttoned tear off ticket perforated stub rip paper noise voucher'),
  entry('tilted-card', 'Tilted Card', 'cards-tactile', 'tilted card 3d glare flip tooltip shadow'),

  // Displays & Motion (12)
  entry('vu-meter', 'Analog VU Meter', 'displays-motion', 'buttoned analog vu meter needle gauge spring damped peak led audio'),
  entry('comparison-slider', 'Comparison Slider', 'displays-motion', 'buttoned comparison slider before after split divider handle grip'),
  entry('dynamic-island', 'Dynamic Island', 'displays-motion', 'dynamic island morph pill expandable surface cult'),
  entry('flip-dot-display', 'Flip-Dot Display', 'displays-motion', 'buttoned flip dot display matrix canvas draw wave'),
  entry('glass-lens', 'Glass Lens', 'displays-motion', 'glass lens refraction magnifier'),
  entry('infinite-marquee', 'Infinite Marquee', 'displays-motion', 'infinite marquee ticker moving cards loop scroll'),
  entry('magnification-dock', 'Magnification Dock', 'displays-motion', 'dock macos magnification spring physics icons'),
  entry('mechanical-odometer', 'Mechanical Odometer', 'displays-motion', 'buttoned mechanical odometer nixie rolling drum counter digits display'),
  entry('phosphor-oscilloscope', 'Phosphor Oscilloscope', 'displays-motion', 'buttoned phosphor oscilloscope crt waveform audio canvas synth monitor'),
  entry('split-flap', 'Split-Flap Board', 'displays-motion', 'split flap board departure airport mechanical'),
  entry('terminal-replay', 'Terminal Replay', 'displays-motion', 'buttoned terminal replay cli typewriter console shell keycap audio'),
  entry('thermal-receipt', 'Thermal Receipt', 'displays-motion', 'buttoned thermal receipt printer paper tear stepper barcode monospace'),

  // Text Animations (5)
  entry('count-up', 'Count Up', 'text-animations', 'count up number counter separator'),
  entry('decrypted-text', 'Decrypted Text', 'text-animations', 'decrypted text cipher scramble sequential'),
  entry('shiny-text', 'Shiny Text', 'text-animations', 'shiny text shimmer metallic sweep gradient'),
  entry('split-text', 'Split Text', 'text-animations', 'split text stagger chars words blur'),
  entry('text-roll', 'Text Roll', 'text-animations', 'text roll 3d flip rotatex motion primitives'),

  // Backgrounds (5)
  entry('dither-matrix', 'Dither Matrix', 'backgrounds', 'dither matrix bayer ordered retro hardware halftone canvas background'),
  entry('flickering-grid', 'Flickering Grid', 'backgrounds', 'flickering grid canvas hover matrix background'),
  entry('magnet-lines', 'Magnet Lines', 'backgrounds', 'magnet lines compass needles iron filings vector field canvas background'),
  entry('meteors', 'Meteors', 'backgrounds', 'meteors shooting stars streaks background magic'),
  entry('radar-sweep', 'Radar Sweep', 'backgrounds', 'radar sweep phosphor sonar polar grid blips canvas background'),
];

export const DEFAULT_VIEW = 'vu-meter';
export const REGISTRY_MAP = new Map(REGISTRY.map((item) => [item.id, item]));
export const ORDER = REGISTRY.map((item) => item.id);
