(() => {
  const VOL_LOW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`;
  const VOL_HIGH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>`;

  const CSS = `
    :host {
      display: block;
      color: var(--es-color, #ffffff);
      font-family: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
      user-select: none;
      -webkit-user-select: none;
    }
    .wrap { display: grid; gap: 8px; }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12.5px;
    }
    .head[hidden] { display: none; }
    .label { color: var(--es-label, #5d6068); font-weight: 500; }
    .val {
      font: 500 12px/1 "IBM Plex Mono", "SF Mono", ui-monospace, monospace;
      color: currentColor;
      font-variant-numeric: tabular-nums;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 10px;
      opacity: var(--es-rest-opacity, 0.78);
      transition: opacity 0.18s ease;
    }
    .row.active { opacity: 1; }
    .ico {
      flex: 0 0 auto;
      width: 16px;
      height: 16px;
      color: #a1a1a1;
      display: grid;
      place-items: center;
      will-change: transform;
    }
    .ico svg { width: 16px; height: 16px; }
    .hit {
      position: relative;
      flex: 1;
      height: 28px;
      display: flex;
      align-items: center;
      cursor: grab;
      touch-action: none;
      outline: none;
    }
    .hit:active { cursor: grabbing; }
    .hit:focus-visible .track { box-shadow: 0 0 0 2px #000000, 0 0 0 4px #ffffff; }
    .track {
      position: relative;
      width: 100%;
      height: var(--es-thickness, 6px);
      border-radius: 999px;
      background: color-mix(in srgb, currentColor 18%, transparent);
      overflow: hidden;
      transform-origin: center;
      will-change: transform, height;
      transition: height 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .row.active .track { height: var(--es-active-thickness, 12px); }
    .fill {
      position: absolute;
      top: 0;
      bottom: 0;
      background: currentColor;
      border-radius: 999px;
      pointer-events: none;
    }
    .ticks {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .tick {
      position: absolute;
      top: 50%;
      width: 2px;
      height: 50%;
      border-radius: 2px;
      background: rgba(0, 0, 0, 0.45);
      transform: translate(-50%, -50%);
    }
    .thumb {
      position: absolute;
      top: 50%;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: currentColor;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
      transform: translate(-50%, -50%);
      pointer-events: none;
      display: none;
    }
    .thumb.show { display: block; }
  `;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const decay = (d, max) => max === 0 ? 0 : Math.tanh(d / (max * 1.4)) * max;

  class ElasticSlider extends HTMLElement {
    static observedAttributes = [
      'min', 'max', 'step', 'value', 'label', 'unit', 'thickness', 'active-thickness',
      'max-stretch', 'bounce', 'rest-opacity', 'fill-from', 'stepped', 'ticks',
      'thumb', 'grow-on-hover', 'wheel', 'icons'
    ];

    #val = 50;
    #defaultVal = 50;
    #hover = false;
    #focus = false;
    #drag = false;
    #over = 0;
    #targetOver = 0;
    #vel = 0;
    #raf = 0;
    #last = 0;

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
      if (!this.hit) this.#build();
      if (!this.ready) { this.ready = true; this.#defaultVal = this.#num('value', 50); this.#val = this.#snap(this.#defaultVal); }
      this.#sync();
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.#raf);
      this.#raf = 0;
    }

    attributeChangedCallback(name) {
      if (!this.hit) return;
      if (name === 'value') this.#val = this.#snap(this.#num('value', this.#val));
      this.#sync();
    }

    get min() { return this.#num('min', 0); }
    get max() { return this.#num('max', 100); }
    get step() { return Math.max(0.0001, this.#num('step', 1)); }
    get value() { return this.#val; }
    set value(v) {
      const next = this.#snap(Number(v));
      if (next !== this.#val) {
        this.#val = next;
        this.#render();
      }
    }

    #num(attr, fallback) {
      const raw = this.getAttribute(attr);
      const n = raw === null ? NaN : Number(raw);
      return Number.isFinite(n) ? n : fallback;
    }

    #decimals() {
      const s = String(this.step);
      const i = s.indexOf('.');
      return i < 0 ? 0 : s.length - i - 1;
    }

    #snap(v) {
      const min = this.min, max = this.max, step = this.step;
      const clamped = clamp(v, min, max);
      const useStep = this.hasAttribute('stepped') || this.hasAttribute('step');
      if (!useStep) return Number(clamped.toFixed(2));
      const snapped = Math.round((clamped - min) / step) * step + min;
      return Number(clamp(snapped, min, max).toFixed(this.#decimals()));
    }

    #format(v) {
      return `${v.toFixed(this.#decimals())}${this.getAttribute('unit') || ''}`;
    }

    #build() {
      const r = this.shadowRoot;
      r.innerHTML = `<style>${CSS}</style>
        <div class="wrap">
          <div class="head">
            <span class="label"></span>
            <output class="val"></output>
          </div>
          <div class="row">
            <span class="ico ico-l" hidden>${VOL_LOW}</span>
            <div class="hit" role="slider" tabindex="0">
              <div class="track">
                <div class="fill"></div>
                <div class="ticks"></div>
              </div>
              <div class="thumb"></div>
            </div>
            <span class="ico ico-r" hidden>${VOL_HIGH}</span>
          </div>
        </div>`;

      this.head = r.querySelector('.head');
      this.labelEl = r.querySelector('.label');
      this.valEl = r.querySelector('.val');
      this.row = r.querySelector('.row');
      this.icoL = r.querySelector('.ico-l');
      this.icoR = r.querySelector('.ico-r');
      this.hit = r.querySelector('.hit');
      this.track = r.querySelector('.track');
      this.fill = r.querySelector('.fill');
      this.ticksEl = r.querySelector('.ticks');
      this.thumbEl = r.querySelector('.thumb');

      this.hit.addEventListener('pointerenter', () => { this.#hover = true; this.#updateActive(); });
      this.hit.addEventListener('pointerleave', () => { this.#hover = false; this.#updateActive(); });
      this.hit.addEventListener('focus', () => { this.#focus = true; this.#updateActive(); });
      this.hit.addEventListener('blur', () => { this.#focus = false; this.#updateActive(); });
      this.hit.addEventListener('pointerdown', this.#down);
      this.hit.addEventListener('pointermove', this.#move);
      this.hit.addEventListener('pointerup', this.#up);
      this.hit.addEventListener('pointercancel', this.#up);
      this.hit.addEventListener('keydown', this.#key);
      this.hit.addEventListener('dblclick', () => this.#commit(this.#snap(this.#defaultVal), true));
      this.hit.addEventListener('wheel', this.#wheel, { passive: false });
    }

    #updateActive() {
      const growHover = !this.hasAttribute('grow-on-hover') || this.getAttribute('grow-on-hover') !== 'false';
      const active = this.#drag || this.#focus || (growHover && this.#hover);
      this.row.classList.toggle('active', active);
    }

    #sync() {
      const label = this.getAttribute('label') || '';
      const hasIcons = this.getAttribute('icons') === 'volume';
      this.labelEl.textContent = label;
      this.head.hidden = !label && this.getAttribute('value-position') === 'none';
      this.icoL.hidden = !hasIcons;
      this.icoR.hidden = !hasIcons;

      this.style.setProperty('--es-thickness', `${this.#num('thickness', 6)}px`);
      this.style.setProperty('--es-active-thickness', `${this.#num('active-thickness', 12)}px`);
      this.style.setProperty('--es-rest-opacity', String(this.#num('rest-opacity', 0.78)));

      this.thumbEl.classList.toggle('show', this.hasAttribute('thumb') && this.getAttribute('thumb') !== 'false');
      this.hit.setAttribute('aria-label', label || 'Elastic slider');
      this.hit.setAttribute('aria-valuemin', String(this.min));
      this.hit.setAttribute('aria-valuemax', String(this.max));

      this.#renderTicks();
      this.#val = this.#snap(this.#val);
      this.#updateActive();
      this.#render();
    }

    #renderTicks() {
      this.ticksEl.innerHTML = '';
      if (!this.hasAttribute('ticks') || this.getAttribute('ticks') === 'false') return;
      const min = this.min, max = this.max, span = max - min || 1;
      const step = this.hasAttribute('stepped') ? this.step : span / 10;
      const count = Math.min(25, Math.floor(span / step));
      for (let i = 1; i < count; i++) {
        const pct = ((i * step) / span) * 100;
        const t = document.createElement('span');
        t.className = 'tick';
        t.style.left = `${pct}%`;
        this.ticksEl.append(t);
      }
    }

    #render() {
      const min = this.min, max = this.max, span = max - min || 1;
      const pct = clamp(((this.#val - min) / span) * 100, 0, 100);
      const originVal = clamp(this.#num('fill-from', min), min, max);
      const originPct = ((originVal - min) / span) * 100;
      const left = Math.min(pct, originPct);
      const width = Math.abs(pct - originPct);

      this.fill.style.left = `${left}%`;
      this.fill.style.width = `${width}%`;
      this.thumbEl.style.left = `${pct}%`;

      const text = this.#format(this.#val);
      this.valEl.textContent = text;
      this.hit.setAttribute('aria-valuenow', String(this.#val));
      this.hit.setAttribute('aria-valuetext', text);
    }

    #commit(next, fireChange = false) {
      if (next !== this.#val) {
        this.#val = next;
        this.#render();
        this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      }
      if (fireChange) this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }

    #scrub(e) {
      const rect = this.hit.getBoundingClientRect();
      if (!rect.width) return;
      const dxLeft = rect.left - e.clientX;
      const dxRight = e.clientX - rect.right;
      const safeMax = Math.min(this.#num('max-stretch', 24), rect.width * 0.14);

      if (dxLeft > 0) this.#targetOver = -decay(dxLeft, safeMax);
      else if (dxRight > 0) this.#targetOver = decay(dxRight, safeMax);
      else this.#targetOver = 0;

      const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      this.#commit(this.#snap(this.min + ratio * (this.max - this.min)), false);
      this.#wake();
    }

    #down = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      this.#drag = true;
      this.#updateActive();
      this.hit.focus({ preventScroll: true });
      try { this.hit.setPointerCapture?.(e.pointerId); } catch {}
      this.#scrub(e);
    };

    #move = (e) => { if (this.#drag) this.#scrub(e); };

    #up = (e) => {
      if (!this.#drag) return;
      this.#drag = false;
      this.#updateActive();
      try { this.hit.releasePointerCapture?.(e.pointerId); } catch {}
      this.#targetOver = 0;
      this.#wake();
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    };

    #wheel = (e) => {
      if (!this.hasAttribute('wheel') || this.getAttribute('wheel') === 'false') return;
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      this.#commit(this.#snap(this.#val + dir * this.step), true);
    };

    #key = (e) => {
      let next = this.#val;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next += this.step;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next -= this.step;
      else if (e.key === 'PageUp') next += this.step * 10;
      else if (e.key === 'PageDown') next -= this.step * 10;
      else if (e.key === 'Home') next = this.min;
      else if (e.key === 'End') next = this.max;
      else return;
      e.preventDefault();
      this.#commit(this.#snap(next), true);
    };

    #wake() {
      if (!this.#raf) {
        this.#last = performance.now();
        this.#raf = requestAnimationFrame(this.#tick);
      }
    }

    #tick = (now) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - this.#last) / 1000));
      this.#last = now;

      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.#over = 0;
        this.#vel = 0;
      } else if (this.#drag) {
        this.#over += (this.#targetOver - this.#over) * 0.35;
        this.#vel = 0;
      } else {
        const bounce = clamp(this.#num('bounce', 0.5), 0, 0.92);
        const k = 320;
        const d = (1 - bounce) * 2 * Math.sqrt(k) + 4;
        this.#vel += ((this.#targetOver - this.#over) * k - this.#vel * d) * dt;
        this.#over += this.#vel * dt;
      }

      const abs = Math.abs(this.#over);
      if (abs > 0.08 || Math.abs(this.#vel) > 0.5) {
        const w = this.hit.offsetWidth || 200;
        const clampedOver = clamp(this.#over, -w * 0.14, w * 0.14);
        const ca = Math.abs(clampedOver);
        const sx = 1 + ca / w;
        const sy = 1 - Math.min(0.24, ca / (w * 2.0));
        this.track.style.transformOrigin = clampedOver < 0 ? 'right center' : 'left center';
        this.track.style.transform = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
        if (this.thumbEl.classList.contains('show')) {
          this.thumbEl.style.marginLeft = `${(clampedOver * 0.85).toFixed(1)}px`;
        }
        if (!this.icoL.hidden) {
          this.icoL.style.transform = clampedOver < 0 ? `translateX(${(clampedOver * 0.3).toFixed(1)}px) scale(${(1 + ca / 180).toFixed(3)})` : '';
          this.icoR.style.transform = clampedOver > 0 ? `translateX(${(clampedOver * 0.3).toFixed(1)}px) scale(${(1 + ca / 180).toFixed(3)})` : '';
        }
        this.#raf = requestAnimationFrame(this.#tick);
      } else {
        this.#over = 0;
        this.#vel = 0;
        this.track.style.transform = '';
        this.thumbEl.style.marginLeft = '';
        this.icoL.style.transform = '';
        this.icoR.style.transform = '';
        this.#raf = 0;
      }
    };
  }

  if (!customElements.get('elastic-slider')) {
    customElements.define('elastic-slider', ElasticSlider);
  }
})();
