(() => {
  const act = (label, value, hint) => ({ id: label.toLowerCase(), label, value, hint });
  const DEFAULT_ITEMS = [
    { id: 'mail', label: 'Mail', icon: 'mail', value: '3', hint: 'unread messages',
      actions: [act('Write', 'New', 'blank message'), act('Inbox', '3', 'waiting for you'), act('Sent', '8', 'sent today')] },
    { id: 'calendar', label: 'Calendar', icon: 'calendar', value: '12m', hint: 'until standup',
      actions: [act('Today', '4', 'events today'), act('Week', '17', 'events this week'), act('Book', '30m', 'next free slot')] },
    { id: 'tasks', label: 'Tasks', icon: 'tasks', value: '2', hint: 'due today',
      actions: [act('Add', 'New', 'blank task'), act('Today', '2', 'still to do'), act('Later', '9', 'can wait')] },
    { id: 'notes', label: 'Notes', icon: 'notes', value: '5', hint: 'pinned notes',
      actions: [act('Write', 'New', 'empty page'), act('Recent', '7', 'edited this week'), act('Pinned', '5', 'kept on top')] },
    { id: 'files', label: 'Files', icon: 'files', value: '6', hint: 'shared with you',
      actions: [act('Upload', 'Add', 'from this device'), act('Recent', '12', 'opened lately'), act('Shared', '6', 'shared with you')] },
    { id: 'people', label: 'People', icon: 'people', value: '4', hint: 'online now',
      actions: [act('Call', '4', 'can pick up'), act('Message', '2', 'unread chats'), act('Invite', '+1', 'to the team')] },
    { id: 'focus', label: 'Focus', icon: 'focus', value: '25m', hint: 'ready to start',
      actions: [act('Short', '15m', 'quick sprint'), act('Long', '50m', 'then a walk'), act('Silent', '90m', 'nobody gets in')] },
    { id: 'search', label: 'Search', icon: 'search', value: 'Find', hint: 'anything, anywhere',
      actions: [act('Files', 'Files', 'in your drive'), act('People', 'Who', 'in your team'), act('Web', 'Out', 'to the internet')] },
  ];

  const cut = 'fill="none" stroke="var(--cut)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const line = 'fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"';
  const ENVELOPE = 'M5.5 4.5h13A3.5 3.5 0 0 1 22 8v8.5a3.500 3.500 0 0 1-3.500 3.500h-13A3.5 3.5 0 0 1 2 16.500V8a3.5 3.5 0 0 1 3.500-3.500z';
  const FOLDER = 'M2.500 7a3 3 0 0 1 3-3h3.800l2.500 2.300h6.700a3 3 0 0 1 3 3V17a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3z';
  const ICONS = {
    mail: `<path d="${ENVELOPE}" data-to="M2.500 9.500Q2.500 8 4 7L10.300 2.800Q12 1.800 13.700 2.800L20 7Q21.500 8 21.500 9.500V18a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3z" fill="currentColor"/>
           <path d="M5 8.500L12 13.700L19 8.500" data-to="M8 12.500L12 12.500L16 12.500" data-open ${cut}/>`,
    calendar: `<path d="M8 2.5v4M16 2.5v4" ${line}/><rect x="3" y="4.5" width="18" height="17" rx="4" fill="currentColor"/><path d="M3.5 10h17" ${cut}/>
           <circle cx="8" cy="15.5" r="1.4" fill="var(--cut)"/><circle class="d2" cx="12" cy="15.5" r="1.4" fill="var(--cut)"/><circle class="d3" cx="16" cy="15.5" r="1.4" fill="var(--cut)"/>`,
    tasks: `<rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor"/><path class="check" pathLength="1" d="M7.5 12.3l3.1 3.1 6-6.4" ${cut}/>`,
    notes: `<rect x="4" y="2.5" width="16" height="19" rx="3.5" fill="currentColor"/><path class="l1" pathLength="1" d="M8 8h8" ${cut}/><path class="l2" pathLength="1" d="M8 12h8" ${cut}/><path class="l3" pathLength="1" d="M8 16h4" ${cut}/>`,
    files: `<path d="${FOLDER}" data-to="M3 18V7a3 3 0 0 1 3-3h3.500l2.300 2.200h5.700a2.500 2.500 0 0 1 2.500 2.500V10H7z" fill="currentColor"/>
           <path d="M2.700 10.500H21.300V17a3 3 0 0 1-3 3h-12.600a3 3 0 0 1-3-3z" data-to="M7 11h14.500a1.500 1.500 0 0 1 1.450 1.900l-1.700 6a1.600 1.600 0 0 1-1.500 1.100H4z" fill="currentColor" stroke="var(--cut)" stroke-width="1.100"/>`,
    people: `<g fill="currentColor"><circle cx="8.5" cy="7.5" r="4"/><path d="M1.5 19.500c0-4 3-6.5 7-6.5s7 2.500 7 6.500q0 1-1 1h-12q-1 0-1-1z"/>
           <g class="pal"><circle cx="17" cy="9" r="3.1"/><path d="M16.5 13.800c3.600-.3 6 2 6 5.200q0 1-1 1h-4.300c.3-2.5-.1-4.500-.7-6.200z"/></g></g>`,
    focus: `<circle cx="12" cy="13.5" r="8.3" ${line}/><path d="M9.5 2h5" ${line}/><path class="pie" d="M12 13.5V8a5.500 5.500 0 0 1 5.500 5.500z" fill="currentColor"/>`,
    search: `<circle cx="10.5" cy="10.500" r="7.200" ${line}/><path d="M16 16l5 5" ${line}/><circle class="dot" cx="10.500" cy="10.500" r="2.100" fill="currentColor"/>`,
  };
  const circle = (x, y, r) => `M${x} ${y - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}z`;
  const box = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}` +
    `h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  const OUTLINES = {
    mail: ENVELOPE, files: FOLDER,
    calendar: box(3, 4.5, 18, 17, 4), tasks: box(3, 3, 18, 18, 5), notes: box(4, 2.5, 16, 19, 3.5),
    people: 'M8.500 3.500a4 4 0 0 1 2.300 7.300C14 11.500 22 13 22 18q0 2-2 2H3.500q-2 0-2-2c0-3.500 2-6.200 5-7.200a4 4 0 0 1 2-7.300z',
    focus: circle(12, 13.5, 9.4), search: circle(10.5, 10.5, 8.3),
  };

  const G = {
    hub: 87, inner: 95, outer: 153, activeInner: 98, activeOuter: 170,
    subInner: 175, subOuter: 221, gap: 7, corner: 14, tick: 163, iconR: 124, activeR: 134,
    weights: [80, 57, 39, 28, 24], pill: 52, drum: 300, swing: 36, reach: 240,
  };

  const CSS = `
    :host { display:inline-block; position:relative; height:52px; vertical-align:middle;
      --rl-segment:#e1e1e1; --rl-ink:#101010; --rl-active:#171717; --rl-active-ink:#fff; --rl-muted:#5c5c5c;
      --rl-font:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      font-family:var(--rl-font); color:var(--rl-ink); -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent; }
    :host([open]), :host([guard]) { z-index:1000; }
    .shade { position:fixed; inset:0; touch-action:none; cursor:default; }
    .shade[hidden] { display:none; }
    svg.wheel { position:absolute; left:50%; top:50%; width:560px; height:560px; margin:-280px 0 0 -280px;
      pointer-events:none; overflow:visible; visibility:hidden; }
    .hub { position:absolute; left:50%; top:50%; padding:0; border:0; margin:0; overflow:hidden; cursor:pointer;
      background:var(--rl-segment); color:inherit; font:inherit; touch-action:none; outline:none; -webkit-touch-callout:none; contain:layout;
      scale:1; transition:scale .26s cubic-bezier(.22,1.35,.36,1), box-shadow .24s ease, filter .2s ease; }
    .hub::before { content:""; position:absolute; inset:0; pointer-events:none; border-radius:inherit;
      background:linear-gradient(112deg, transparent 22%, rgba(255,255,255,.55) 50%, transparent 78%);
      transform:translateX(-130%); opacity:0; transition:transform .58s cubic-bezier(.22,1,.36,1), opacity .2s ease; }
    @media (hover:hover) {
      :host(:not([open])) .hub:hover { scale:1.045; filter:brightness(1.06);
        box-shadow:0 12px 30px rgba(0,0,0,.42), 0 0 0 1px rgba(255,255,255,.28), 0 0 0 6px rgba(255,255,255,.09); }
      :host(:not([open])) .hub:hover::before { opacity:1; transform:translateX(130%); }
      :host(:not([open])) .hub:hover .btn svg { transform:scale(1.1) rotate(-6deg); }
      :host(:not([open])) .hub:hover .btn kbd { opacity:1; color:var(--rl-ink); transform:translateY(-1px); }
    }
    :host(:not([open])) .hub:active { scale:.97; transition-duration:.12s; }
    svg.wheel text { text-rendering:geometricPrecision; }
    .hub:focus-visible, .hub.ring { box-shadow:0 0 0 2px var(--rl-ink), 0 0 0 4px #060010, 0 0 0 6px var(--rl-active); }
    .page { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center;
      white-space:nowrap; transform-origin:50% calc(50% + ${G.drum}px); pointer-events:none; will-change:transform, opacity; }
    .btn { flex-direction:row; justify-content:center; }
    .btn > span { display:flex; align-items:center; gap:14px; padding:0 11px 0 17px; }
    .btn svg { width:25px; height:25px; --cut:var(--rl-segment); transition:transform .28s cubic-bezier(.22,1.4,.36,1); }
    .btn b { font-size:18px; font-weight:600; letter-spacing:-.01em; }
    .btn kbd { font:500 13px var(--rl-font); color:var(--rl-muted); border:1.500px solid currentColor; opacity:.65; border-radius:99px; padding:6px 10px;
      transition:opacity .2s ease, color .2s ease, transform .22s cubic-bezier(.22,1.4,.36,1); }
    .big { font-size:48px; font-weight:700; letter-spacing:-.025em; line-height:1.05; }
    .big.small { font-size:22px; font-weight:600; letter-spacing:-.01em; }
    .sub { font-size:15px; color:var(--rl-muted); margin-top:6px; }
    .label { font:600 15px var(--rl-font); text-anchor:middle; dominant-baseline:central; }
    .name { font-size:13px; font-weight:600; margin-bottom:2px; }
    .tip { font-size:12px; color:var(--rl-muted); margin-top:8px; }
    @media (pointer:coarse) { .btn kbd { display:none; } .btn > span { padding-right:21px; } }
    .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    .d2, .d3 { opacity:0; transform:scale(.2); transform-origin:center; transform-box:fill-box; transition:opacity .25s, transform .4s cubic-bezier(.3,1.6,.5,1); }
    .d3 { transition-delay:.05s; }
    .dot { transition:r .25s cubic-bezier(.3,1.8,.5,1); r:2.100px; }
    .pie { transform-origin:12px 13.500px; transform-box:view-box; }
    .on .d2, .on .d3 { opacity:1; transform:none; }
    .on .dot { r:3.800px; }
    .on .pie { animation:spin .9s cubic-bezier(.4,0,.2,1); }
    .on .check, .on .l1, .on .l2, .on .l3 { stroke-dasharray:1 2; animation:draw .35s .1s both ease-out; }
    .on .l2 { animation-delay:.18s; } .on .l3 { animation-delay:.26s; }
    .on .pal { animation:pal .45s cubic-bezier(.3,1.8,.5,1); }
    @keyframes spin { to { transform:rotate(360deg); } }
    @keyframes draw { from { stroke-dashoffset:1; opacity:0; } 1% { opacity:1; } to { stroke-dashoffset:0; } }
    @keyframes pal { from { transform:translateX(-4px); } }
    @media (prefers-reduced-motion:reduce) { * { animation:none !important; transition:none !important; } }
  `;

  const RAD = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = a => ((a % 360) + 360) % 360;
  const near = (angle, ref) => angle + 360 * Math.round((ref - angle) / 360);
  const pt = (r, a) => `${(r * Math.sin(a * RAD)).toFixed(2)} ${(-r * Math.cos(a * RAD)).toFixed(2)}`;
  const flipped = a => mod(a) > 90 && mod(a) < 270;

  const POINTS = 72;
  const sample = (d, closed) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    return Array.from({ length: POINTS }, (_, i) => {
      const q = path.getPointAtLength(length * i / (closed ? POINTS : POINTS - 1));
      return [q.x, q.y];
    });
  };
  const area = r => r.reduce((sum, [x, y], i) => sum + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y, 0);
  const travel = (a, b) => a.reduce((sum, [x, y], i) => sum + (x - b[i][0]) ** 2 + (y - b[i][1]) ** 2, 0);
  const cache = new Map();

  function morpher(from, to, closed = true) {
    const key = from + '|' + to + closed;
    if (cache.has(key)) return cache.get(key);
    const a = sample(from, closed);
    let b = sample(to, closed);
    if (closed) {
      if (area(a) * area(b) < 0) b.reverse();
      const turns = b.map((_, k) => [...b.slice(k), ...b.slice(0, k)]);
      b = turns.reduce((best, r) => travel(a, r) < travel(a, best) ? r : best);
    } else if (travel(a, [...b].reverse()) < travel(a, b)) b.reverse();
    const fn = t => {
      if (Math.abs(t) < 0.001) return from;
      if (Math.abs(t - 1) < 0.001) return to;
      return 'M' + a.map(([x, y], i) => `${(x + (b[i][0] - x) * t).toFixed(2)} ${(y + (b[i][1] - y) * t).toFixed(2)}`).join('L') + (closed ? 'Z' : '');
    };
    cache.set(key, fn);
    return fn;
  }

  const morphs = (...roots) => roots.flatMap(root => [...root.querySelectorAll('[data-to]')].map(node =>
    ({ node, at: morpher(node.getAttribute('d'), node.dataset.to, !('open' in node.dataset)) })));
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const put = (node, name, value) => {
    const cacheKey = '_' + name;
    if (node[cacheKey] !== value) node.setAttribute(name, node[cacheKey] = value);
  };

  function sector(r0, r1, a0, a1) {
    const span = Math.min(a1 - a0, 359.9);
    if (span < 0.3) return '';
    const big = span > 180 ? 1 : 0, end = a0 + span;
    return `M${pt(r1, a0)}A${r1} ${r1} 0 ${big} 1 ${pt(r1, end)}L${pt(r0, end)}A${r0} ${r0} 0 ${big} 0 ${pt(r0, a0)}Z`;
  }

  function segment(r0, r1, a0, a1) {
    const g = G.gap / 2, span = a1 - a0;
    if (span <= 0 || r1 - r0 < 1) return '';
    const h = Math.sin(Math.min(span, 180) * RAD / 2);
    const fitInner = h < 0.999 ? (h * r0 - g) / (1 - h) : Infinity;
    const c = Math.min(G.corner, (r1 - r0) / 2, fitInner, (h * r1 - g) / (1 + h));
    if (c < 0.05) return '';
    let o = Math.asin(Math.min(1, (g + c) / (r1 - c)));
    let i = Math.asin(Math.min(1, (g + c) / (r0 + c)));
    const od = (r1 - c) * Math.cos(o), id = (r0 + c) * Math.cos(i);
    const side = (d, a, s) => {
      const t = a * RAD;
      return `${(d * Math.sin(t) + s * g * Math.cos(t)).toFixed(2)} ${(-d * Math.cos(t) + s * g * Math.sin(t)).toFixed(2)}`;
    };
    o /= RAD; i /= RAD;
    return `M${side(od, a0, 1)}A${c} ${c} 0 0 1 ${pt(r1, a0 + o)}` +
      `A${r1} ${r1} 0 ${span - 2 * o > 180 ? 1 : 0} 1 ${pt(r1, a1 - o)}A${c} ${c} 0 0 1 ${side(od, a1, -1)}` +
      `L${side(id, a1, -1)}A${c} ${c} 0 0 1 ${pt(r0, a1 - i)}` +
      `A${r0} ${r0} 0 ${span - 2 * i > 180 ? 1 : 0} 0 ${pt(r0, a0 + i)}A${c} ${c} 0 0 1 ${side(id, a0, 1)}Z`;
  }

  class Spring {
    constructor(x = 0, k = 300, d = 30) { Object.assign(this, { x, t: x, v: 0, k, d }); }
    set(x) { this.x = this.t = x; this.v = 0; }
    step(dt) {
      this.v += ((this.t - this.x) * this.k - this.v * this.d) * dt;
      this.x += this.v * dt;
      if (Math.abs(this.t - this.x) < 0.001 && Math.abs(this.v) < 0.01) { this.set(this.t); return false; }
      return true;
    }
  }

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent?.appendChild(n);
    return n;
  };
  const html = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text ?? '' });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  class RadialLauncher extends HTMLElement {
    #items = DEFAULT_ITEMS; #open = false; #active = -1; #sub = -1; #value = null; #drag = null;
    #pages = []; #raf = 0; #last = 0; #scale = 1; #pillW = 178; #touch = false; #armed = -1;
    #offset = { x: 0, y: 0 }; #width = 0; #hoverOpened = false; #suppressHover = false;

    constructor() { super(); this.attachShadow({ mode: 'open' }); }

    connectedCallback() {
      if (!this.hub) this.#build();
      addEventListener('pointermove', this.#move);
      addEventListener('pointerup', this.#up);
      addEventListener('pointercancel', this.#cancel);
      addEventListener('pointerdown', this.#outside);
      addEventListener('keydown', this.#key);
      addEventListener('resize', this.#resize);
      document.fonts?.ready.then(() => this.#measurePill());
      this.#measurePill();
    }

    disconnectedCallback() {
      removeEventListener('pointermove', this.#move);
      removeEventListener('pointerup', this.#up);
      removeEventListener('pointercancel', this.#cancel);
      removeEventListener('pointerdown', this.#outside);
      removeEventListener('keydown', this.#key);
      removeEventListener('resize', this.#resize);
      removeEventListener('touchmove', this.#noScroll);
      clearTimeout(this.guardTimer);
      cancelAnimationFrame(this.#raf);
      this.#raf = 0;
    }

    get items() { return this.#items; }
    set items(list) { this.#items = list; this.#value = null; this.#open = false; if (this.hub) { this.#build(); this.#measurePill(); } }
    get value() { return this.#value ?? this.getAttribute('value') ?? this.#items[0].id; }
    set value(id) { this.#value = id; if (this.hub && !this.#open) { this.#showButton(0); this.#measurePill(); } }
    get #current() { return this.#items.find(i => i.id === this.value) ?? this.#items[0]; }
    #icon(item) { return ICONS[item.icon] ?? item.icon ?? ''; }

    #build() {
      const root = this.shadowRoot;
      root.innerHTML = `<style>${CSS}</style>`;
      this.#pages = []; this.#active = this.#sub = -1; this.removeAttribute('open');
      const svg = this.svg = el('svg', { class: 'wheel', viewBox: '-280 -280 560 560', 'aria-hidden': 'true' }, root);
      const defs = el('defs', {}, svg);
      const clip = id => el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs);
      const segClip = clip('segs'), indClip = clip('ind'), subClip = clip('subs'), subInd = clip('subind');
      this.indMask = el('path', {}, indClip);
      this.subMask = el('path', {}, subInd);
      this.ticks = el('path', { stroke: '#9a9a9a', 'stroke-width': 1.3, 'stroke-linecap': 'round', fill: 'none' }, svg);
      const base = el('g', {}, svg);
      const top = el('g', { 'clip-path': 'url(#ind)' }, svg);
      const fillG = el('g', { 'clip-path': 'url(#segs)' }, top);
      el('circle', { r: 280, style: 'fill:var(--rl-active)' }, fillG);

      this.parts = this.#items.map((item) => {
        const icon = (parent, style) => {
          const g = el('g', { style }, parent);
          g.innerHTML = `<g transform="translate(-12 -12)">${this.#icon(item)}</g>`;
          return g;
        };
        const part = {
          bg: el('path', { style: 'fill:var(--rl-segment)' }, base),
          clip: el('path', {}, segClip),
          icon: icon(base, 'color:var(--rl-ink);--cut:var(--rl-segment)'),
          white: icon(top, 'color:var(--rl-active-ink);--cut:var(--rl-active)'),
          label: el('text', { class: 'label', style: 'fill:var(--rl-active-ink)' }, top),
          a0: new Spring(0, 320, 31), a1: new Spring(0, 320, 31), lift: new Spring(0, 340, 30), morph: new Spring(0, 260, 23), width: 0,
        };
        part.shapes = morphs(part.icon, part.white);
        part.label.textContent = item.label;
        return part;
      });

      const subBase = this.subBase = el('g', {}, svg);
      const subTop = el('g', { 'clip-path': 'url(#subind)' }, svg);
      const subFill = el('g', { 'clip-path': 'url(#subs)' }, subTop);
      el('circle', { r: 280, style: 'fill:var(--rl-active)' }, subFill);
      const count = Math.max(0, ...this.#items.map(i => i.actions?.length ?? 0));
      this.subs = Array.from({ length: count }, () => ({
        bg: el('path', { style: 'fill:var(--rl-segment)' }, subBase),
        clip: el('path', {}, subClip),
        text: el('text', { class: 'label', style: 'fill:var(--rl-ink)' }, subBase),
        white: el('text', { class: 'label', style: 'fill:var(--rl-active-ink)' }, subTop),
      }));

      this.p = new Spring(0, 210, 25);
      this.ind = [new Spring(0, 380, 36), new Spring(0, 380, 36)];
      this.subInd = [new Spring(0, 420, 38), new Spring(0, 420, 38)];
      this.subP = new Spring(0, 300, 28);
      this.subArc = [new Spring(0, 320, 31), new Spring(0, 320, 31)];
      this.subFade = new Spring(1, 180, 27);
      this.subOwner = -1; this.iconMorph = null;

      this.hub = html('button', 'hub'); this.hub.type = 'button';
      this.hub.setAttribute('aria-haspopup', 'menu'); this.hub.setAttribute('aria-expanded', 'false');
      this.hub.addEventListener('pointerdown', this.#down);
      this.hub.addEventListener('click', e => { if (e.detail === 0 && !this.#open) this.open(); });
      this.hub.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || this.#open || this.#suppressHover) return; this.#touch = false; this.#hoverOpened = true; this.open(); });
      this.hub.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; this.hub.classList.remove('ring'); this.#suppressHover = false; });
      this.hub.addEventListener('contextmenu', e => e.preventDefault());
      this.shade = html('div', 'shade'); this.shade.hidden = true;
      this.shade.addEventListener('contextmenu', e => e.preventDefault());
      root.prepend(this.shade);
      this.live = html('span', 'sr'); this.live.setAttribute('aria-live', 'polite');
      root.append(this.hub, this.live);

      this.#showButton(0); this.#paint();
    }

    #buttonContent(from) {
      const item = this.#current, row = html('span', '');
      const before = OUTLINES[from?.icon], after = OUTLINES[item.icon];
      if (from && from !== item && before && after) {
        row.innerHTML = `<svg viewBox="0 0 24 24"><path fill="currentColor" d="${before}"/><g style="opacity:0">${this.#icon(item)}</g></svg>`;
        this.iconMorph = { s: new Spring(0, 90, 18), shape: row.querySelector('path'), detail: row.querySelector('g'), at: morpher(before, after) };
      } else row.innerHTML = `<svg viewBox="0 0 24 24">${this.#icon(item)}</svg>`;
      row.append(html('b', '', item.label), html('kbd', '', 'Space'));
      return row;
    }

    #measurePill() {
      const probe = html('div', 'page btn');
      probe.style.cssText = 'visibility:hidden;right:auto;width:max-content';
      probe.append(this.#buttonContent());
      this.shadowRoot.append(probe);
      if (probe.offsetWidth) this.#pillW = probe.offsetWidth;
      probe.remove();
      this.style.width = this.#pillW + 'px';
      this.hub.setAttribute('aria-label', `${this.#current.label}. Open tool launcher`);
      this.#paint();
    }

    #turn(node, dir) {
      for (const p of this.#pages) p.s.t = -dir * G.swing, p.leaving = true;
      const page = { node, s: new Spring(dir * G.swing, 250, 29), leaving: false };
      if (!dir) page.s.set(0);
      page.s.t = 0; this.hub.append(node); this.#pages.push(page);
      while (this.#pages.length > 3) this.#pages.shift().node.remove();
      if (!dir) this.#pages = this.#pages.filter(p => p === page || (p.node.remove(), false));
      this.#wake();
    }
    #showButton(dir, from) {
      const page = html('div', 'page btn'); page.append(this.#buttonContent(from)); this.#turn(page, dir);
      if (from && this.iconMorph) this.iconMorph.page = this.#pages.at(-1);
    }
    #showCentre(dir) {
      const tool = this.#items[this.#active], action = tool?.actions?.[this.#sub], info = action ?? tool, page = html('div', 'page');
      if (info) {
        if (this.#touch) page.append(html('div', 'name', action ? `${tool.label} \u00b7 ${action.label}` : tool.label));
        page.append(html('div', 'big', info.value), html('div', 'sub', info.hint));
        if (this.#armed === this.#active && !action) page.append(html('div', 'tip', 'Tap again to open'));
      } else {
        page.append(html('div', 'big small', 'Where to?'));
        if (this.#touch) page.append(html('div', 'tip', 'Drag or tap a tool'));
      }
      this.#turn(page, dir);
    }
    #buzz(ms) { if (!this.#touch || this.hasAttribute('no-haptics')) return; if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate?.(ms); }

    #layout(active) {
      const n = this.parts.length, even = 360 / n;
      let widths = this.parts.map(() => even), start = 0, first = 0;
      if (active >= 0) {
        widths = this.parts.map((_, k) => {
          const d = Math.min(Math.abs(k - active), n - Math.abs(k - active));
          return G.weights[Math.min(d, G.weights.length - 1)];
        });
        const sum = widths.reduce((a, b) => a + b, 0);
        widths = widths.map(w => w * 360 / sum);
        first = active; start = (active + 0.5) * even - widths[active] / 2;
      }
      const out = [];
      for (let j = 0; j < n; j++) { const k = (first + j) % n; out[k] = [start, start + widths[k]]; start += widths[k]; }
      return out;
    }

    #highlight(active, sub = -1) {
      if (active === this.#active && sub === this.#sub) return;
      const before = this.#angleOf(this.#active, this.#sub), toolChanged = active !== this.#active, prevActive = this.#active;
      this.#active = active; this.#sub = sub;
      if (active !== this.#armed) this.#armed = -1;
      if (active >= 0) this.#buzz(sub >= 0 ? 6 : 10);

      if (toolChanged) {
        const target = this.#layout(active);
        this.parts.forEach((part, k) => {
          const a0 = near(target[k][0], part.a0.x);
          part.a0.t = a0; part.a1.t = a0 + target[k][1] - target[k][0];
          part.lift.t = part.morph.t = k === active ? 1 : 0;
          part.white.classList.toggle('on', k === active); part.icon.classList.toggle('on', k === active);
        });
        const [i0, i1] = this.ind;
        if (active < 0) i0.t = i1.t = (i0.x + i1.x) / 2;
        else {
          let [a0, a1] = target[active]; const mid = (a0 + a1) / 2;
          if (prevActive < 0) { i0.set(mid); i1.set(mid); }
          const shift = near(mid, (i0.x + i1.x) / 2) - mid;
          this.#lead(i0, i1, mid + shift); i0.t = a0 + shift; i1.t = a1 + shift;
        }
      }
      if (toolChanged && active >= 0) {
        const [a0, a1] = this.#layout(active)[active], [r0, r1] = this.subArc;
        const shift = near((a0 + a1) / 2, (r0.x + r1.x) / 2) - (a0 + a1) / 2;
        if (this.subP.x < 0.02) { r0.set(a0); r1.set(a1); this.subFade.set(1); }
        else { r0.t = a0 + shift; r1.t = a1 + shift; if (active !== this.subOwner) this.subFade.set(0), this.subFade.t = 1; }
        this.subOwner = active;
      }
      const [s0, s1] = this.subInd;
      if (sub >= 0) {
        const [a0, a1] = this.#subRange(active, sub), mid = (a0 + a1) / 2;
        if (s1.t - s0.t < 1) { s0.set(mid); s1.set(mid); }
        const shift = near(mid, (s0.x + s1.x) / 2) - mid;
        this.#lead(s0, s1, mid + shift); s0.t = a0 + shift; s1.t = a1 + shift;
      } else s0.t = s1.t = (s0.x + s1.x) / 2;

      const tool = this.#items[active], info = sub >= 0 ? tool.actions[sub] : tool;
      let dir = 1; const after = this.#angleOf(active, sub);
      if (before != null && after != null) dir = near(after, before) >= before ? 1 : -1;
      else if (after == null) dir = -1;
      this.#showCentre(dir);
      this.live.textContent = info ? `${tool.label}${sub >= 0 ? ', ' + info.label : ''}. ${info.value} ${info.hint}` : '';
      this.#wake();
    }

    #lead(a, b, to) {
      const forward = to >= (a.x + b.x) / 2, [front, back] = forward ? [b, a] : [a, b];
      front.k = 520; front.d = 42; back.k = 270; back.d = 31;
    }
    #subRange(active, j) {
      const [a0, a1] = this.#layout(active)[active], n = this.#items[active].actions.length, w = (a1 - a0) / n;
      const slot = flipped((a0 + a1) / 2) ? n - 1 - j : j;
      return [a0 + slot * w, a0 + (slot + 1) * w];
    }
    #angleOf(active, sub) {
      if (active < 0) return null;
      if (sub >= 0) { const [a, b] = this.#subRange(active, sub); return (a + b) / 2; }
      return (active + 0.5) * 360 / this.#items.length;
    }

    open() {
      if (this.#open) return;
      this.#open = true; this.#active = this.#sub = this.#armed = -1; this.#fit();
      const even = this.#layout(-1);
      this.parts.forEach((part, k) => { part.a0.set(even[k][0]); part.a1.set(even[k][1]); part.lift.set(0); part.morph.set(0); part.white.classList.remove('on'); part.icon.classList.remove('on'); });
      [...this.ind, ...this.subInd].forEach(s => s.set(0));
      this.subP.set(0); this.subOwner = -1; this.p.k = 210; this.p.d = 25; this.p.t = 1;
      this.toggleAttribute('open', true); this.hub.classList.remove('ring'); this.hub.setAttribute('aria-expanded', 'true');
      clearTimeout(this.guardTimer); this.removeAttribute('guard'); this.shade.hidden = false;
      addEventListener('touchmove', this.#noScroll, { passive: false });
      this.#showCentre(1);
    }

    #fit() {
      const vw = document.documentElement.clientWidth || innerWidth, vh = innerHeight;
      this.#width = innerWidth; this.#scale = Math.min(1, vw / (G.reach * 2), vh / (G.reach * 2));
      const b = this.getBoundingClientRect(), r = G.reach * this.#scale;
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      this.#offset = { x: clamp(x, r, Math.max(r, vw - r)) - x, y: clamp(y, r, Math.max(r, vh - r)) - y };
    }
    #noScroll = e => { if (e.cancelable) e.preventDefault(); };
    #resize = () => { if (this.#open && innerWidth !== this.#width) this.close(); };

    close({ ring = false, from } = {}) {
      if (!this.#open) return;
      this.#open = false; this.#drag = null; this.#hoverOpened = false; this.#suppressHover = true; clearTimeout(this.hoverGuard); this.hoverGuard = setTimeout(() => { this.#suppressHover = false; }, 420);
      for (const part of this.parts) { const shift = near(part.a0.x, 165) - part.a0.x; for (const s of [part.a0, part.a1]) s.x += shift, s.t += shift; }
      for (const pair of [this.subArc, this.ind, this.subInd]) { const mid = (pair[0].x + pair[1].x) / 2, turn = near(mid, 165) - mid; for (const s of pair) s.x += turn, s.t += turn; }
      this.#active = this.#sub = this.#armed = -1; this.p.k = 300; this.p.d = 33; this.p.t = 0;
      for (const part of this.parts) part.morph.t = 0;
      removeEventListener('touchmove', this.#noScroll);
      this.toggleAttribute('guard', true); clearTimeout(this.guardTimer);
      this.guardTimer = setTimeout(() => { this.shade.hidden = true; this.removeAttribute('guard'); }, 350);
      this.subP.t = 0;
      for (const [a, b] of [this.ind, this.subInd]) a.t = b.t = (a.x + b.x) / 2;
      this.removeAttribute('open'); this.hub.setAttribute('aria-expanded', 'false'); this.#showButton(-1, from);
      if (ring) { this.hub.classList.add('ring'); clearTimeout(this.ringTimer); this.ringTimer = setTimeout(() => this.hub.classList.remove('ring'), 2200); }
    }

    #commit() {
      const tool = this.#items[this.#active]; if (!tool) return this.close();
      const action = tool.actions?.[this.#sub] ?? null, from = this.#current;
      this.#value = tool.id; this.#buzz(20); this.close({ ring: true, from }); this.#measurePill();
      this.dispatchEvent(new CustomEvent('select', { detail: { tool, action }, bubbles: true, composed: true }));
    }

    #polar(e) {
      const b = this.getBoundingClientRect();
      const x = (e.clientX - b.left - b.width / 2 - this.#offset.x) / this.#scale;
      const y = (e.clientY - b.top - b.height / 2 - this.#offset.y) / this.#scale;
      return { r: Math.hypot(x, y), a: mod(Math.atan2(x, -y) / RAD) };
    }

    #track(e) {
      const { r, a } = this.#polar(e);
      if (r < G.hub || r > 300) { this.subP.t = 0; return this.#highlight(-1); }
      const inside = (range, pad = 0) => { const x = near(a, (range[0] + range[1]) / 2); return x >= range[0] - pad && x < range[1] + pad; };
      let active = this.#active; const layout = this.#layout(active);
      if (!(active >= 0 && r > G.outer && inside(layout[active], 8))) active = layout.findIndex(x => inside(x));
      if (active < 0) return;
      const actions = this.#items[active].actions; let sub = -1;
      if (actions?.length && r > G.subInner - 6) {
        const [a0, a1] = this.#layout(active)[active], x = clamp(near(a, (a0 + a1) / 2), a0, a1 - 0.01);
        const slot = Math.floor((x - a0) / (a1 - a0) * actions.length);
        sub = flipped((a0 + a1) / 2) ? actions.length - 1 - slot : slot;
      }
      this.subP.t = !actions?.length ? 0 : active === this.#armed || r > G.activeOuter - 8 ? 1 : r > G.outer - 20 ? 0.22 : 0;
      this.#highlight(active, sub); this.#wake();
    }

    #down = e => { if (e.button !== 0 || !e.isPrimary || this.#drag) return; e.preventDefault(); this.#touch = e.pointerType !== 'mouse'; const fresh = !this.#open; if (fresh) this.open(); this.#press(e, fresh); };
    #outside = e => { if (!this.#open || e.button !== 0 || !e.isPrimary || this.#drag) return; if (e.composedPath().includes(this.hub)) return; e.preventDefault(); this.#touch = e.pointerType !== 'mouse'; this.#press(e, false); };
    #press(e, fresh) { this.#drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, fresh, had: this.#active >= 0 }; if (!fresh) this.#track(e); }
    #move = e => {
      if (!this.#open) return;
      const drag = this.#drag;
      if (drag ? e.pointerId !== drag.id : e.pointerType !== 'mouse') return;
      if (drag && !drag.moved) { const slop = e.pointerType === 'mouse' ? 8 : 14; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > slop) drag.moved = true; else if (drag.fresh) return; }
      if (!drag && this.#hoverOpened && e.pointerType === 'mouse') { const { r } = this.#polar(e); if (r > G.reach + 36) return this.close(); }
      this.#track(e);
    };
    #up = e => {
      const drag = this.#drag; if (!drag || e.pointerId !== drag.id) return;
      this.#drag = null; if (!this.#open) return; if (drag.fresh && !drag.moved) return;
      this.#track(e); const tap = this.#touch && !drag.moved;
      if (this.#active < 0) { if (!(tap && drag.had)) this.close(); }
      else if (tap && this.#sub < 0 && this.#armed !== this.#active && this.#items[this.#active].actions?.length) { this.#armed = this.#active; this.subP.t = 1; this.#showCentre(1); this.#wake(); }
      else this.#commit();
    };
    #cancel = e => { if (!this.#drag || e.pointerId !== this.#drag.id) return; this.#drag = null; this.close(); };

    #key = e => {
      if (/^(Space|Enter|Escape|Arrow)/.test(e.code)) this.#touch = false;
      const target = e.composedPath()[0];
      if (!this.#open) {
        if (!this.getClientRects().length) return;
        const free = target === document.body || target === this.hub;
        if (e.code === 'Space' && !e.repeat && (target === this.hub || (free && this.hasAttribute('global-hotkey')))) { e.preventDefault(); this.open(); }
        return;
      }
      const n = this.#items.length, a = this.#active, s = this.#sub, acts = this.#items[a]?.actions;
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) {
        if (s >= 0) { const dir = flipped((a + 0.5) * 360 / n) ? -step : step; this.#highlight(a, (s + dir + acts.length) % acts.length); }
        else this.#highlight(a < 0 ? (step > 0 ? 0 : n - 1) : (a + step + n) % n);
      } else if (e.key === 'ArrowUp' && acts?.length) { this.subP.t = 1; this.#highlight(a, Math.max(s, 0)); }
      else if (e.key === 'ArrowDown') { this.subP.t = 0; this.#highlight(a, -1); }
      else if (e.key === 'Enter' || e.code === 'Space') { if (!e.repeat) this.#commit(); }
      else if (e.key === 'Escape' || e.key === 'Tab') { this.close(); if (e.key === 'Tab') return; }
      else return;
      e.preventDefault(); this.#wake();
    };

    #wake() { if (this.#raf || !this.isConnected) return; this.#last = null; this.#raf = requestAnimationFrame(this.#frame); }
    #frame = now => {
      const still = reducedMotion.matches;
      let time = this.#last == null ? 1 / 60 : Math.min(0.05, Math.max(0, (now - this.#last) / 1000));
      this.#last = now;
      const springs = [this.p, this.subP, ...this.ind, ...this.subInd, ...this.subArc, this.subFade, ...this.parts.flatMap(p => [p.a0, p.a1, p.lift, p.morph]), ...this.#pages.map(p => p.s)];
      if (this.iconMorph) springs.push(this.iconMorph.s);
      let busy = false;
      if (still) springs.forEach(s => s.set(s.t));
      else for (; time > 0; time -= 0.008) { busy = false; for (const s of springs) busy = s.step(Math.min(time, 0.008)) || busy; }
      this.#pages = this.#pages.filter(p => !(p.leaving && Math.abs(p.s.x - p.s.t) < 1.500) || (p.node.remove(), false));
      this.#paint();
      this.#raf = busy || springs.some(s => s.x !== s.t) ? requestAnimationFrame(this.#frame) : 0;
    };

    #paint() {
      if (!this.hub) return;
      const p = clamp(this.p.x, 0, 1.06), q = Math.min(p, 1), scale = lerp(1, this.#scale, q);
      const w = lerp(this.#pillW, G.hub * 2, p), h = lerp(G.pill, G.hub * 2, p);
      Object.assign(this.hub.style, {
        width: w + 'px', height: h + 'px', borderRadius: Math.min(w, h) / 2 + 'px',
        transform: `translate(-50%,-50%) translate(${this.#offset.x * q}px,${this.#offset.y * q}px) scale(${scale})`,
        cursor: this.#open ? 'default' : 'pointer',
      });
      for (const page of this.#pages) {
        const away = clamp(Math.abs(page.s.x) / G.swing, 0, 1);
        page.node.style.transform = `rotate(${page.s.x}deg)`;
        page.node.style.opacity = 1 - away * away;
        page.node.style.filter = away > 0.05 ? `blur(${(away * 2).toFixed(1)}px)` : '';
      }
      const im = this.iconMorph;
      if (im) {
        if (Math.abs(im.page?.s.x ?? 0) < 9) im.s.t = 1;
        const reveal = smooth((im.s.x - 0.65) / 0.35);
        put(im.shape, 'd', im.at(Math.min(im.s.x, 1)));
        im.shape.style.opacity = 1 - reveal; im.detail.style.opacity = reveal;
      }
      this.svg.style.visibility = p > 0.01 ? 'visible' : 'hidden';
      if (p <= 0.01) return;
      this.svg.style.transform = `translate(${this.#offset.x * q}px,${this.#offset.y * q}px) scale(${this.#scale})`;
      this.svg.style.opacity = clamp(q * 1.8, 0, 1);

      const grow = lerp(0.55, 1, p); let ticks = '';
      const indMid = (this.ind[0].x + this.ind[1].x) / 2, indHalf = Math.abs(this.ind[1].x - this.ind[0].x) / 2;
      const lift = Math.max(0, ...this.parts.map(x => x.lift.x)), subP = clamp(this.subP.x, 0, 1.08);
      this.parts.forEach((part, k) => {
        const a0 = part.a0.x * q, a1 = part.a1.x * q, l = clamp(part.lift.x, 0, 1.08);
        const lag = k * 0.035, wave = clamp(p * (1 + lag) - lag, 0, 1.06), rise = this.#open ? lerp(0.55, 1, wave) : grow;
        const r0 = lerp(G.inner, G.activeInner, l) * rise, r1 = lerp(G.outer, G.activeOuter, l) * rise;
        const d = segment(r0, r1, a0, a1); put(part.bg, 'd', d); put(part.clip, 'd', d);
        for (const shape of part.shapes) put(shape.node, 'd', shape.at(part.morph.x));
        const mid = (a0 + a1) / 2, dir = flipped((k + 0.5) * 360 / this.parts.length) ? -1 : 1, r = lerp(G.iconR, G.activeR, l) * rise;
        if (!part.width) part.width = part.label.getComputedTextLength?.() || 0;
        const total = 24 + 9 + part.width, iconA = mid - dir * l * (total / 2 - 12) / r / RAD, textA = mid + dir * l * (total / 2 - part.width / 2) / r / RAD;
        const size = clamp((a1 - a0) / 24, 0, 1) * rise, place = `translate(${pt(r, iconA)}) scale(${size})`;
        part.icon.setAttribute('transform', place); part.white.setAttribute('transform', place);
        part.label.setAttribute('transform', `translate(${pt(r, textA)}) rotate(${dir < 0 ? textA - 180 : textA})`);
        part.label.setAttribute('opacity', clamp(l * 1.4 - 0.3, 0, 1));
        for (let t = 0; t < 8; t++) {
          const a = lerp(a0, a1, t / 8), dist = Math.abs(near(a, indMid) - indMid);
          const fall = clamp(1 - (dist - indHalf) / 24, 0, 1), push = fall * fall * (3 - 2 * fall) * (lift * 16 + subP * 50);
          const rt = (G.tick + push) * grow, len = t ? 3.500 : 8;
          ticks += `M${pt(rt, a)}L${pt(rt + len, a)}`;
        }
      });
      this.ticks.setAttribute('d', ticks);
      this.indMask.setAttribute('d', sector(60, 270, this.ind[0].x * q, this.ind[1].x * q));

      const owner = this.parts[this.subOwner], actions = owner ? this.#items[this.subOwner].actions ?? [] : [];
      const show = subP > 0.02 && actions.length, thick = (G.subOuter - G.subInner) * subP;
      this.subs.forEach((sub, j) => {
        const action = show ? actions[j] : null; let d = '';
        if (action) {
          const a0 = this.subArc[0].x * q, a1 = this.subArc[1].x * q, step = (a1 - a0) / actions.length;
          const dir = flipped((this.subOwner + 0.5) * 360 / this.parts.length) ? -1 : 1, slot = dir < 0 ? actions.length - 1 - j : j;
          const from = a0 + slot * step, mid = from + step / 2, r0 = G.subInner * grow;
          d = segment(r0, r0 + thick * grow, from, from + step);
          const place = `translate(${pt(r0 + thick / 2, mid)}) rotate(${dir < 0 ? mid - 180 : mid})`;
          for (const t of [sub.text, sub.white]) {
            t.textContent = action.label; t.setAttribute('transform', place);
            t.setAttribute('opacity', clamp((subP - 0.6) / 0.35, 0, 1) * clamp(this.subFade.x, 0, 1));
          }
        } else sub.text.textContent = sub.white.textContent = '';
        sub.bg.setAttribute('d', d); sub.clip.setAttribute('d', d);
      });
      this.subMask.setAttribute('d', sector(150, 270, this.subInd[0].x * q, this.subInd[1].x * q));
    }
  }

  if (!customElements.get('radial-launcher')) {
    customElements.define('radial-launcher', RadialLauncher);
  }
})();
