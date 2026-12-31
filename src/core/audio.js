const SOUND_KEY = 'vb_buttoned_sound';

const sfxStore = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
};

let vbSoundOn = sfxStore.get(SOUND_KEY) !== 'off';
let vbAc;
let vbOut;
let vbHiss;
let audioInitialized = false;

function vbAudio() {
  if (!vbSoundOn) return null;
  if (!vbAc) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    vbAc = new AC();
    vbOut = vbAc.createGain();
    vbOut.gain.value = 0.45;
    vbOut.connect(vbAc.destination);
    vbHiss = vbAc.createBuffer(1, Math.max(1, Math.floor(vbAc.sampleRate * 0.1)), vbAc.sampleRate);
    const data = vbHiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (vbAc.state === 'suspended') {
    vbAc.resume().catch(() => {});
  }
  return vbAc;
}

export function vbTick(at = 0, vol = 0.2, freq = 2600, len = 0.018) {
  if (!vbAudio()) return;
  const t = vbAc.currentTime + at;
  const src = vbAc.createBufferSource();
  const filter = vbAc.createBiquadFilter();
  const gain = vbAc.createGain();
  src.buffer = vbHiss;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 1.6;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(filter).connect(gain).connect(vbOut);
  src.start(t, Math.random() * 0.05, len + 0.01);
}

export function vbTone(freq, { at = 0, vol = 0.15, len = 0.2, type = 'sine', to } = {}) {
  if (!vbAudio()) return;
  const t = vbAc.currentTime + at;
  const osc = vbAc.createOscillator();
  const gain = vbAc.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(vbOut);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

export const vbSfx = {
  key: () => {
    vbTick(0, 0.45, 1500, 0.03);
    vbTone(170, { vol: 0.2, len: 0.05, to: 90 });
  },
  up: () => vbTick(0, 0.15, 3200, 0.015),
  clink: () => {
    vbTick(0, 0.36, 3400, 0.02);
    vbTone(1250, { vol: 0.06, len: 0.07 });
  },
  flips: (ms) => {
    for (let t = 0; t < ms; t += 26 + Math.random() * 22) {
      vbTick(t / 1000, 0.05 + Math.random() * 0.06, 2200 + Math.random() * 1800, 0.012);
    }
  },
  paper: () => vbTick(0, 0.07, 4200, 0.028),
  stamp: () => {
    vbTone(115, { vol: 0.48, len: 0.13, to: 52 });
    vbTick(0, 0.58, 680, 0.055);
    vbTick(0.14, 0.14, 2600, 0.03);
  },
};

export function initAudio(onToggle) {
  if (audioInitialized) return;
  audioInitialized = true;

  const vbSw = document.getElementById('vb-sound');
  if (vbSw) {
    vbSw.setAttribute('aria-checked', String(vbSoundOn));
    vbSw.addEventListener('click', () => {
      if (vbSoundOn) vbSfx.key();
      vbSoundOn = !vbSoundOn;
      vbSw.setAttribute('aria-checked', String(vbSoundOn));
      sfxStore.set(SOUND_KEY, vbSoundOn ? 'on' : 'off');
      if (vbSoundOn) vbSfx.key();
      onToggle?.(vbSoundOn);
    });
  }

  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (target.closest('.nav-item, .docs-seg, .pill-opt, .pager-btn, .strip-pill')) {
      vbSfx.clink();
    } else if (target.closest('.docs-btn, .reset-btn, .hud-key-btn')) {
      vbSfx.key();
    }
  });
}
