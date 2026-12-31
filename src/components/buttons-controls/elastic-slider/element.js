(() => {
  const VOL_LOW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`;
  const VOL_HIGH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>`;

  const CSS = `
    :host {
      display: block;
      color: var(--es-color, #ffffff);
      font-family: "Schibsted Grotesk", system-ui, -apple-system, sans-serif;
      user-select: none;
      -webkit-user-select: none;
    }
    .wrap {
      display: grid;
      gap: 6px;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12.5px;
      line-height: 1.25;
      order: 1;
    }
    .wrap.pos-bottom .head {
      order: 3;
    }
    .head[hidden] {
      display: none;
    }
    .label {
      color: var(--es-label, #5d6068);
      font-weight: 500;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .val {
      font: 500 12px/1 "IBM Plex Mono", "SF Mono", ui-monospace, monospace;
      color: currentColor;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.01em;
      white-space: nowrap;
      margin-left: auto;
    }
    .val[hidden] {
      display: none;
    }
    .row {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      order: 2;
      opacity: var(--es-rest-opacity, 1);
      transition: opacity 0.18s ease;
    }
    .row.active {
      opacity: 1;
    }
    .ico {
      flex: 0 0 auto;
      width: 16px;
      height: 16px;
      color: var(--es-label, currentColor);
      opacity: 0.72;
      display: grid;
      place-items: center;
      will-change: transform;
      transition: opacity 0.16s ease, color 0.16s ease;
    }
    .row.active .ico {
      opacity: 0.96;
    }
    .ico[hidden] {
      display: none;
    }
    .ico svg {
      width: 16px;
      height: 16px;
      display: block;
    }
    .hit {
      position: relative;
      flex: 1;
      height: 36px;
      display: flex;
      align-items: center;
      cursor: grab;
      touch-action: none;
      outline: none;
    }
    @media (pointer: coarse) {
      .hit {
        height: 40px;
      }
    }
    .hit:active {
      cursor: grabbing;
    }
    .hit:focus-visible .track {
      outline: 2px solid var(--es-accent, currentColor);
      outline-offset: 3px;
    }
    .track {
      position: relative;
      width: 100%;
      height: var(--es-thickness, 6px);
      border-radius: 999px;
      background: var(--es-track, color-mix(in srgb, currentColor 16%, transparent));
      box-shadow:
        inset 0 1px 2px rgba(0, 0, 0, 0.2),
        0 0 0 0.5px color-mix(in srgb, currentColor 10%, transparent);
      overflow: hidden;
      transform-origin: center;
      will-change: transform, height;
      transition:
        height 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        background 0.18s ease,
        box-shadow 0.18s ease;
    }
    .row.active .track {
      height: var(--es-active-thickness, 12px);
      background: var(--es-track-active, color-mix(in srgb, currentColor 20%, transparent));
      box-shadow:
        inset 0 1.5px 3px rgba(0, 0, 0, 0.24),
        0 0 0 0.5px color-mix(in srgb, currentColor 16%, transparent);
    }
    .fill {
      position: absolute;
      top: 0;
      bottom: 0;
      background: var(--es-accent, currentColor);
      border-radius: 999px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24);
      pointer-events: none;
      transition: filter 0.16s ease;
    }
    .fill.from-left {
      border-radius: 0 999px 999px 0;
    }
    .fill.from-right {
      border-radius: 999px 0 0 999px;
    }
    .fill.from-center-pos {
      border-radius: 2px 999px 999px 2px;
    }
    .fill.from-center-neg {
      border-radius: 999px 2px 2px 999px;
    }
    .fill.cap-end::after {
      content: "";
      position: absolute;
      top: 2px;
      bottom: 2px;
      right: 2px;
      width: 2.5px;
      border-radius: 999px;
      background: var(--hot, #f0522f);
      opacity: 0;
      transition: opacity 0.16s ease;
    }
    .fill.cap-start::after {
      content: "";
      position: absolute;
      top: 2px;
      bottom: 2px;
      left: 2px;
      width: 2.5px;
      border-radius: 999px;
      background: var(--hot, #f0522f);
      opacity: 0;
      transition: opacity 0.16s ease;
    }
    .row.active .fill.cap-end::after,
    .row.active .fill.cap-start::after {
      opacity: 0.92;
    }
    .row.has-thumb .fill::after {
      display: none;
    }
    .origin-mark {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      transform: translateX(-50%);
      background: color-mix(in srgb, currentColor 52%, transparent);
      pointer-events: none;
      display: none;
    }
    .origin-mark.show {
      display: block;
    }
    .ticks {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .tick {
      position: absolute;
      top: 50%;
      width: 1.5px;
      height: 56%;
      border-radius: 2px;
      background: color-mix(in srgb, currentColor 35%, transparent);
      transform: translate(-50%, -50%);
    }
    .thumb {
      position: absolute;
      top: 50%;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: radial-gradient(circle at 34% 26%, #ffffff 0%, #f1f2f5 58%, #cfd3da 100%);
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.96),
        0 0 0 1px rgba(27, 28, 31, 0.24),
        0 2px 6px rgba(0, 0, 0, 0.34);
      transform: translate3d(calc(-50% + var(--es-dx, 0px)), -50%, 0) scale(1);
      pointer-events: none;
      display: none;
      will-change: transform, left;
      transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.16s ease;
    }
    .thumb::after {
      content: "";
      position: absolute;
      inset: 5px;
      border-radius: 50%;
      background: var(--es-thumb-dot, var(--hot, #f0522f));
      box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.2);
      transition: transform 0.16s ease;
    }
    .thumb.show {
      display: block;
    }
    .row.active .thumb.show {
      transform: translate3d(calc(-50% + var(--es-dx, 0px)), -50%, 0) scale(1.12);
      box-shadow:
        inset 0 1px 1px rgba(255, 255, 255, 0.98),
        0 0 0 1.5px var(--es-thumb-dot, var(--hot, #f0522f)),
        0 4px 12px rgba(0, 0, 0, 0.42);
    }
    .row.dragging .thumb.show {
      transition: box-shadow 0.16s ease;
      transform: translate3d(calc(-50% + var(--es-dx, 0px)), -50%, 0) scale(1.16);
    }
    .tooltip {
      position: absolute;
      bottom: calc(50% + var(--es-active-thickness, 12px) / 2 + 10px);
      padding: 4px 8px;
      border-radius: 7px;
      background: var(--es-tooltip-bg, #18191d);
      color: var(--es-tooltip-fg, #fafafa);
      font: 600 11px/1 "IBM Plex Mono", "SF Mono", ui-monospace, monospace;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      pointer-events: none;
      box-shadow:
        0 6px 16px rgba(0, 0, 0, 0.34),
        0 0 0 1px color-mix(in srgb, var(--es-tooltip-fg, #fafafa) 14%, transparent);
      opacity: 0;
      visibility: hidden;
      transform: translate3d(calc(-50% + var(--es-dx, 0px)), 4px, 0) scale(0.92);
      transition:
        opacity 0.14s ease,
        transform 0.16s cubic-bezier(0.22, 1, 0.36, 1),
        visibility 0.14s;
      z-index: 6;
    }
    .tooltip::after {
      content: "";
      position: absolute;
      left: 50%;
      top: 100%;
      width: 6px;
      height: 6px;
      background: var(--es-tooltip-bg, #18191d);
      border-right: 1px solid color-mix(in srgb, var(--es-tooltip-fg, #fafafa) 14%, transparent);
      border-bottom: 1px solid color-mix(in srgb, var(--es-tooltip-fg, #fafafa) 14%, transparent);
      transform: translate(-50%, -50%) rotate(45deg);
    }
    .row.active .tooltip.enabled,
    .row.dragging .tooltip.enabled {
      opacity: 1;
      visibility: visible;
      transform: translate3d(calc(-50% + var(--es-dx, 0px)), 0, 0) scale(1);
    }
    .row.dragging .tooltip.enabled {
      transition: opacity 0.14s ease, visibility 0.14s;
    }
    @media (prefers-reduced-motion: reduce) {
      .track, .thumb, .tooltip, .row, .ico {
        transition: none !important;
      }
    }
  `;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const decay = (d, max) => (max <= 0 ? 0 : Math.tanh(d / (max * 1.4)) * max);

  class ElasticSlider extends HTMLElement {
    static observedAttributes = [
      'min', 'max', 'step', 'value', 'label', 'unit', 'thickness', 'active-thickness',
      'max-stretch', 'bounce', 'rest-opacity', 'fill-from', 'stepped', 'ticks',
      'thumb', 'grow-on-hover', 'wheel', 'icons', 'value-position', 'jump-to-click',
    ];

    #val = 50;
    #defaultVal = 50;
    #hover = false;
    #focus = false;
    #drag = false;
    #dragStartX = 0;
    #dragStartVal = 50;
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
      if (!this.ready) {
        this.ready = true;
        this.#defaultVal = this.#num('value', 50);
        this.#val = this.#snap(this.#defaultVal);
      }
      this.#sync();
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.#raf);
      this.#raf = 0;
    }

    attributeChangedCallback(name) {
      if (!this.hit) return;
      if (name === 'value') {
        this.#val = this.#snap(this.#num('value', this.#val));
      }
      this.#sync();
    }

    get min() { return this.#num('min', 0); }
    get max() { return this.#num('max', 100); }
    get step() { return Math.max(0.0001, this.#num('step', 1)); }
    get value() { return this.#val; }
    set value(v) {
      const n = Number(v);
      if (!Number.isFinite(n)) return;
      const next = this.#snap(n);
      if (next !== this.#val) {
        this.#val = next;
        this.#render();
      }
    }

    #num(attr, fallback) {
      const raw = this.getAttribute(attr);
      if (raw === null || raw === '') return fallback;
      const n = Number(raw);
      return Number.isFinite(n) ? n : fallback;
    }

    #bool(attr, fallback = false) {
      if (!this.hasAttribute(attr)) return fallback;
      return this.getAttribute(attr) !== 'false';
    }

    #isStepped() {
      const steppedAttr = this.getAttribute('stepped');
      if (steppedAttr === 'false') return false;
      if (steppedAttr !== null) return true;
      return this.hasAttribute('step');
    }

    #decimals() {
      if (!this.#isStepped()) return 1;
      const s = String(this.step);
      const i = s.indexOf('.');
      return i < 0 ? 0 : Math.min(4, s.length - i - 1);
    }

    #snap(v) {
      const min = this.min;
      const max = this.max;
      const clamped = clamp(v, min, max);
      if (!this.#isStepped()) {
        return Number(clamped.toFixed(1));
      }
      const step = this.step;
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
                <div class="origin-mark"></div>
                <div class="ticks"></div>
              </div>
              <div class="thumb"></div>
              <div class="tooltip" aria-hidden="true"></div>
            </div>
            <span class="ico ico-r" hidden>${VOL_HIGH}</span>
          </div>
        </div>`;

      this.wrap = r.querySelector('.wrap');
      this.head = r.querySelector('.head');
      this.labelEl = r.querySelector('.label');
      this.valEl = r.querySelector('.val');
      this.row = r.querySelector('.row');
      this.icoL = r.querySelector('.ico-l');
      this.icoR = r.querySelector('.ico-r');
      this.hit = r.querySelector('.hit');
      this.track = r.querySelector('.track');
      this.fill = r.querySelector('.fill');
      this.originMark = r.querySelector('.origin-mark');
      this.ticksEl = r.querySelector('.ticks');
      this.thumbEl = r.querySelector('.thumb');
      this.tooltipEl = r.querySelector('.tooltip');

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
      const growHover = this.#bool('grow-on-hover', true);
      const active = this.#drag || this.#focus || (growHover && this.#hover);
      this.row.classList.toggle('active', active);
      this.row.classList.toggle('dragging', this.#drag);
    }

    #valuePosition() {
      const raw = (this.getAttribute('value-position') || 'top').toLowerCase();
      return raw === 'tooltip' || raw === 'bottom' || raw === 'none' ? raw : 'top';
    }

    #sync() {
      const label = this.getAttribute('label') || '';
      const hasIcons = this.getAttribute('icons') === 'volume';
      const pos = this.#valuePosition();
      const showThumb = this.#bool('thumb', false);

      this.labelEl.textContent = label;
      this.wrap.classList.toggle('pos-bottom', pos === 'bottom');

      const hideStaticVal = pos === 'none' || pos === 'tooltip';
      this.valEl.hidden = hideStaticVal;
      this.head.hidden = hideStaticVal && !label;
      this.tooltipEl.classList.toggle('enabled', pos === 'tooltip');

      this.icoL.hidden = !hasIcons;
      this.icoR.hidden = !hasIcons;

      this.style.setProperty('--es-thickness', `${this.#num('thickness', 6)}px`);
      this.style.setProperty('--es-active-thickness', `${this.#num('active-thickness', 12)}px`);
      this.style.setProperty('--es-rest-opacity', String(this.#num('rest-opacity', 1)));

      this.thumbEl.classList.toggle('show', showThumb);
      this.row.classList.toggle('has-thumb', showThumb);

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
      if (!this.#bool('ticks', false)) return;
      const min = this.min;
      const max = this.max;
      const span = max - min || 1;
      const step = this.#isStepped() ? this.step : span / 10;
      const rawCount = Math.floor(span / step);
      const count = Math.min(25, rawCount);
      if (count < 2) return;
      const stride = rawCount > 25 ? span / count : step;
      for (let i = 1; i < count; i++) {
        const pct = ((i * stride) / span) * 100;
        if (pct <= 1 || pct >= 99) continue;
        const t = document.createElement('span');
        t.className = 'tick';
        t.style.left = `${pct.toFixed(3)}%`;
        this.ticksEl.append(t);
      }
    }

    #render() {
      const min = this.min;
      const max = this.max;
      const span = max - min || 1;
      const ratio = clamp((this.#val - min) / span, 0, 1);
      const pct = ratio * 100;
      const originVal = clamp(this.#num('fill-from', min), min, max);
      const originPct = ((originVal - min) / span) * 100;
      const left = Math.min(pct, originPct);
      const width = Math.abs(pct - originPct);

      this.fill.style.left = `${left.toFixed(3)}%`;
      this.fill.style.width = `${width.toFixed(3)}%`;

      const isCentered = originPct > 0.5 && originPct < 99.5;
      const isLeftAnchored = originPct <= 0.5;
      const isRightAnchored = originPct >= 99.5;

      this.fill.classList.toggle('from-left', isLeftAnchored);
      this.fill.classList.toggle('from-right', isRightAnchored);
      this.fill.classList.toggle('from-center-pos', isCentered && pct >= originPct);
      this.fill.classList.toggle('from-center-neg', isCentered && pct < originPct);
      this.fill.classList.toggle('cap-end', width > 3 && pct >= originPct);
      this.fill.classList.toggle('cap-start', width > 3 && pct < originPct);

      this.originMark.classList.toggle('show', isCentered);
      if (isCentered) {
        this.originMark.style.left = `${originPct.toFixed(3)}%`;
      }

      // Clamp thumb center inside [9px, 100% - 9px] so it never clips outside .hit
      this.thumbEl.style.left = `calc(9px + (100% - 18px) * ${ratio.toFixed(5)})`;
      this.tooltipEl.style.left = `${pct.toFixed(3)}%`;

      const text = this.#format(this.#val);
      this.valEl.textContent = text;
      this.tooltipEl.textContent = text;
      this.hit.setAttribute('aria-valuenow', String(this.#val));
      this.hit.setAttribute('aria-valuetext', text);
    }

    #commit(next, fireChange = false) {
      if (next !== this.#val) {
        this.#val = next;
        this.#render();
        this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      }
      if (fireChange) {
        this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      }
    }

    #scrub(e) {
      const rect = this.hit.getBoundingClientRect();
      if (!rect.width) return;

      const min = this.min;
      const max = this.max;
      const span = max - min || 1;
      const safeMax = Math.min(this.#num('max-stretch', 24), rect.width * 0.16);
      const jump = this.#bool('jump-to-click', true);

      let targetVal;
      if (jump) {
        const dxLeft = rect.left - e.clientX;
        const dxRight = e.clientX - rect.right;
        if (dxLeft > 0) this.#targetOver = -decay(dxLeft, safeMax);
        else if (dxRight > 0) this.#targetOver = decay(dxRight, safeMax);
        else this.#targetOver = 0;

        const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        targetVal = min + ratio * span;
      } else {
        const dx = e.clientX - this.#dragStartX;
        const rawVal = this.#dragStartVal + (dx / rect.width) * span;
        if (rawVal < min) {
          const overPx = ((min - rawVal) / span) * rect.width;
          this.#targetOver = -decay(overPx, safeMax);
        } else if (rawVal > max) {
          const overPx = ((rawVal - max) / span) * rect.width;
          this.#targetOver = decay(overPx, safeMax);
        } else {
          this.#targetOver = 0;
        }
        targetVal = clamp(rawVal, min, max);
      }

      this.#commit(this.#snap(targetVal), false);
      if (Math.abs(this.#targetOver) > 0.05 || Math.abs(this.#over) > 0.05) {
        this.#wake();
      }
    }

    #down = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      this.#drag = true;
      this.#dragStartX = e.clientX;
      this.#dragStartVal = this.#val;
      this.#updateActive();
      this.hit.focus({ preventScroll: true });
      try { this.hit.setPointerCapture?.(e.pointerId); } catch {}
      if (this.#bool('jump-to-click', true)) {
        this.#scrub(e);
      }
    };

    #move = (e) => {
      if (this.#drag) this.#scrub(e);
    };

    #up = (e) => {
      if (!this.#drag) return;
      this.#drag = false;
      this.#updateActive();
      try { this.hit.releasePointerCapture?.(e.pointerId); } catch {}
      this.#targetOver = 0;
      if (Math.abs(this.#over) > 0.05 || Math.abs(this.#vel) > 0.2) {
        this.#wake();
      }
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    };

    #wheel = (e) => {
      if (!this.#bool('wheel', false)) return;
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      const delta = this.#isStepped() ? this.step : (this.max - this.min) / 100;
      this.#commit(this.#snap(this.#val + dir * delta), true);
    };

    #key = (e) => {
      const delta = this.#isStepped() ? this.step : Math.max(0.5, (this.max - this.min) / 100);
      let next = this.#val;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next += delta;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next -= delta;
      else if (e.key === 'PageUp') next += delta * 10;
      else if (e.key === 'PageDown') next -= delta * 10;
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

    #applyStretch(clampedOver, w) {
      const ca = Math.abs(clampedOver);
      const sx = 1 + ca / w;
      const sy = 1 - Math.min(0.24, ca / (w * 2.1));
      this.track.style.transformOrigin = clampedOver < 0 ? 'right center' : 'left center';
      this.track.style.transform = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

      const span = this.max - this.min || 1;
      const u = clamp((this.#val - this.min) / span, 0, 1);
      const stretchDx = clampedOver > 0 ? u * clampedOver : (1 - u) * clampedOver;
      this.hit.style.setProperty('--es-dx', `${stretchDx.toFixed(2)}px`);

      if (!this.icoL.hidden) {
        const icoScale = (1 + Math.min(0.18, ca / 150)).toFixed(3);
        this.icoL.style.transform = clampedOver < 0
          ? `translateX(${clampedOver.toFixed(1)}px) scale(${icoScale})`
          : '';
        this.icoR.style.transform = clampedOver > 0
          ? `translateX(${clampedOver.toFixed(1)}px) scale(${icoScale})`
          : '';
      }
    }

    #clearStretch() {
      this.track.style.transform = '';
      this.hit.style.removeProperty('--es-dx');
      this.icoL.style.transform = '';
      this.icoR.style.transform = '';
    }

    #tick = (now) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - this.#last) / 1000));
      this.#last = now;

      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.#over = 0;
        this.#vel = 0;
      } else if (this.#drag) {
        const alpha = 1 - Math.exp(-22 * dt);
        this.#over += (this.#targetOver - this.#over) * alpha;
        this.#vel = 0;
      } else {
        const bounce = clamp(this.#num('bounce', 0.5), 0, 0.92);
        const stiffness = 340;
        const damping = Math.max(4.5, (1 - bounce) * 2 * Math.sqrt(stiffness) + 3.5);
        this.#vel += ((this.#targetOver - this.#over) * stiffness - this.#vel * damping) * dt;
        this.#over += this.#vel * dt;
      }

      const activeMotion = Math.abs(this.#over) > 0.06 || Math.abs(this.#vel) > 0.4;
      const draggingWithTarget = this.#drag && Math.abs(this.#targetOver - this.#over) > 0.05;

      if (activeMotion || draggingWithTarget) {
        const w = this.hit.offsetWidth || 200;
        const clampedOver = clamp(this.#over, -w * 0.16, w * 0.16);
        this.#applyStretch(clampedOver, w);
        this.#raf = requestAnimationFrame(this.#tick);
      } else {
        this.#over = 0;
        this.#vel = 0;
        this.#clearStretch();
        this.#raf = 0;
      }
    };
  }

  if (!customElements.get('elastic-slider')) {
    customElements.define('elastic-slider', ElasticSlider);
  }
})();
