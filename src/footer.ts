import './footer.css';
import './footer-extra';

/*
  The last screen. A round cheese is cut into ten equal slices named for the Tree of Life.
  The name sits inside each slice; a meaning shows once the slice is chosen. Any number of slices can be chosen:
  each flies beside the wheel and settles into a grid, turned so its name reads straight, where it can still be dragged.
*/
const SEPHIROT: [string, string][] = [
  ['Keter', 'Crown'],
  ['Chokmah', 'Wisdom'],
  ['Binah', 'Understanding'],
  ['Chesed', 'Mercy, loving-kindness'],
  ['Gevurah', 'Strength, severity'],
  ['Tiferet', 'Beauty, harmony'],
  ['Netzach', 'Victory, endurance'],
  ['Hod', 'Splendor, majesty'],
  ['Yesod', 'Foundation'],
  ['Malkuth', 'Kingdom'],
];

const LINKEDIN = 'https://www.linkedin.com/in/rodolfo-ramosgn/';
const INSTAGRAM = 'https://www.instagram.com/grandest__nothing/';
const GITHUB = 'https://github.com/grandest-nothing';
const HINT = 'Choose a slice. You can choose more than one.';
const R = 40; // radius of the cheese, in a picture 100 wide
const RIND = 36.6; // where the rind begins
const LABEL_AT = 24; // distance of each name from the centre
const CENTRE = 24; // the middle of a slice, used for flying and dragging
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ang = (i: number, f: number) => ((-90 + (i + f) * 36) * Math.PI) / 180;
const pt = (a: number, r: number) => `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 8) & 0xffff) / 0xffff;
  };
};

/** The angle a slice's name is turned to, so it never reads upside down. */
const labelRot = (i: number) => {
  const am = ang(i, 0.5);
  const deg = (am * 180) / Math.PI;
  return Math.cos(am) < 0 ? deg + 180 : deg;
};

const sectorClip = (i: number, r: number) => {
  const pts = ['50% 50%'];
  for (let k = 0; k <= 12; k++) {
    const a = ang(i, k / 12);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`);
  }
  return `polygon(${pts.join(',')})`;
};

const wedgePath = (i: number) => `M50 50L${pt(ang(i, 0), R)}A${R} ${R} 0 0 1 ${pt(ang(i, 1), R)}Z`;

/** One slice of the cheese, drawn with ink: face, rind, holes, hatching, outline and its name. */
const sliceSvg = (i: number) => {
  const a0 = ang(i, 0);
  const a1 = ang(i, 1);
  const am = ang(i, 0.5);
  const rind = `M${pt(a0, R)}A${R} ${R} 0 0 1 ${pt(a1, R)}L${pt(a1, RIND)}A${RIND} ${RIND} 0 0 0 ${pt(a0, RIND)}Z`;
  const rnd = seeded(i * 97 + 13);

  let marks = '';
  for (let k = 0; k < 16; k++) {
    const a = a0 + (a1 - a0) * (0.06 + rnd() * 0.88);
    const r = 7 + rnd() * 28;
    const len = 2 + rnd() * 2.4;
    marks += `M${pt(a, r)}l${(-Math.sin(a) * len).toFixed(2)} ${(Math.cos(a) * len).toFixed(2)}`;
  }

  const hole = (f: number, r: number) => {
    const a = a0 + (a1 - a0) * f;
    const x = 50 + r * Math.cos(a);
    const y = 50 + r * Math.sin(a);
    const s = clamp(0.06 * r, 0.8, 1.7);
    return `<g><circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${s.toFixed(2)}" fill="#c98a35" stroke="#5c3a0e" stroke-width=".3"/><circle cx="${(x - s * 0.2).toFixed(2)}" cy="${(y - s * 0.2).toFixed(2)}" r="${(s * 0.62).toFixed(2)}" fill="#8f5c14" opacity=".55"/><circle cx="${(x + s * 0.35).toFixed(2)}" cy="${(y + s * 0.4).toFixed(2)}" r="${(s * 0.18).toFixed(2)}" fill="#fff1b8" opacity=".8"/></g>`;
  };
  const holes = hole(0.12 + rnd() * 0.03, 18 + rnd() * 14) + hole(0.85 + rnd() * 0.03, 18 + rnd() * 14) + hole(0.5, 8.5);

  const lx = 50 + LABEL_AT * Math.cos(am);
  const ly = 50 + LABEL_AT * Math.sin(am);

  return `<g class="fx-slice" data-i="${i}"><path d="${wedgePath(i)}" fill="url(#fx-face)"/><path d="${rind}" fill="url(#fx-rind)"/><path d="${marks}" fill="none" stroke="#7a4f12" stroke-width=".25" stroke-linecap="round" opacity=".3"/>${holes}<path d="${wedgePath(i)}" fill="none" stroke="#1e130b" stroke-width=".7" stroke-linejoin="round"/><text class="fx-label" transform="translate(${lx.toFixed(2)} ${ly.toFixed(2)}) rotate(${labelRot(i).toFixed(1)})" text-anchor="middle" dy=".34em">${SEPHIROT[i][0]}</text></g>`;
};

const raysSvg = () => {
  let d = '';
  for (let k = 0; k < 72; k++) {
    const a = (k * 5 * Math.PI) / 180;
    const long = k % 2 === 0;
    const r1 = k % 6 === 0 ? 50 : long ? 49.4 : 45.4;
    const w = ((long ? 1.1 : 0.8) * Math.PI) / 180;
    d += `<path d="M${pt(a - w, 41.8)}L${pt(a, r1)}L${pt(a + w, 41.8)}Z" fill="${long ? '#f4c430' : '#e9a92a'}" opacity="${long ? 0.95 : 0.65}"/>`;
  }
  return `<svg class="fx-rays" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="41" fill="none" stroke="#f4c430" stroke-opacity=".28" stroke-width=".3"/>${d}</svg>`;
};

const disc = (id: string, glyph: string) => `<svg viewBox="0 0 64 64" aria-hidden="true">
<defs><radialGradient id="cg-${id}" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#fbe08a"/><stop offset=".6" stop-color="#f1bd45"/><stop offset="1" stop-color="#d9962a"/></radialGradient></defs>
<circle cx="32" cy="32" r="29.5" fill="url(#cg-${id})" stroke="#1e130b" stroke-width="2.6"/>
<g fill="#c98a35" stroke="#1e130b" stroke-width="1.2" opacity=".9"><circle cx="13" cy="26" r="3.2"/><circle cx="50" cy="15" r="2.6"/><circle cx="54" cy="40" r="3"/><circle cx="24" cy="53" r="2.8"/><circle cx="41" cy="55" r="2"/><circle cx="13" cy="43" r="2"/></g>
${glyph}
<path d="M14 15c5-6 12-9 19-9" stroke="#fff6cf" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>
</svg>`;

const IN_GLYPH = `<g fill="#1e130b"><circle cx="22" cy="21.5" r="3.3"/><rect x="19" y="27.5" width="6" height="16.5" rx="1"/><path d="M30.5 27.5h5.6v2.8c1.2-2 3.4-3.3 6.4-3.3 5.2 0 6.8 3.2 6.8 8.4V44h-6v-8.3c0-2.4-.8-3.8-3.1-3.8s-3.6 1.6-3.6 4V44h-6.1z"/></g>`;
const IG_GLYPH = `<g fill="none" stroke="#1e130b" stroke-width="3.2" stroke-linecap="round"><rect x="18" y="18" width="28" height="28" rx="8.5"/><circle cx="32" cy="32" r="6.6"/></g><circle cx="40.5" cy="23.5" r="2" fill="#1e130b"/>`;
const GH_GLYPH = `<g transform="translate(18 18) scale(1.75)" fill="#1e130b"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></g>`;

type Bit = { el: HTMLElement; x: number; y: number; d: number; sp: number; ph: number; r: number };

/* Small cheese and rings drift across the screen the way they do in the hero: slowly, wrapping round, with a bob and a turn. */
const drift = (fx: HTMLElement, host: HTMLElement) => {
  const rnd = seeded(11);
  const bits: Bit[] = [];
  for (let i = 0; i < 16; i++) {
    const size = 16 + rnd() * 20;
    const ring = i % 3 === 0;
    const el = ring ? document.createElement('span') : document.createElement('img');
    el.className = ring ? 'fx-bit ring' : 'fx-bit';
    if (!ring) {
      (el as HTMLImageElement).src = `art/cheese-${i % 6}.webp`;
      (el as HTMLImageElement).alt = '';
      (el as HTMLImageElement).decoding = 'async';
    }
    el.style.width = `${size.toFixed(0)}px`;
    el.style.height = ring ? `${size.toFixed(0)}px` : 'auto';
    el.style.opacity = (0.13 + rnd() * 0.12).toFixed(2);
    host.appendChild(el);
    bits.push({ el, x: rnd(), y: rnd(), d: 0.3 + rnd() * 0.4, sp: 6 + rnd() * 8, ph: rnd() * 12, r: (rnd() - 0.5) * 40 });
  }

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let px = 0.5;
  let py = 0.45;
  let seen = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      const r = fx.getBoundingClientRect();
      px = clamp((e.clientX - r.left) / r.width, 0, 1);
      py = clamp((e.clientY - r.top) / r.height, 0, 1);
    },
    { passive: true },
  );
  new IntersectionObserver((entries) => {
    seen = entries[0].isIntersecting;
  }).observe(fx);

  const tick = (now: number) => {
    requestAnimationFrame(tick);
    if (!seen) return;
    const W = fx.clientWidth;
    const H = fx.clientHeight;
    const t = calm ? 0 : now / 1000;
    const span = W / 2 + 40;
    for (const b of bits) {
      const raw = (b.x - 0.5) * W + t * b.sp;
      const wrap = ((((raw + span) % (2 * span)) + 2 * span) % (2 * span)) - span;
      const X = wrap + (px - 0.5) * -50 * b.d + Math.sin(t * 0.21 + b.ph) * 16;
      const Y = (b.y - 0.5) * H + Math.sin(t * 0.33 + b.ph) * 20 + (py - 0.45) * -34 * b.d;
      b.el.style.transform = `translate3d(${(W / 2 + X).toFixed(1)}px,${(H / 2 + Y).toFixed(1)}px,0) translate(-50%,-50%) rotate(${(b.r + Math.sin(t * 0.17 + b.ph) * 7).toFixed(1)}deg)`;
    }
  };
  requestAnimationFrame(tick);
};

type Piece = { i: number; el: HTMLElement; tx: number; ty: number; ox: number; oy: number; slot: number; rot: number; sc: number };

const build = (host: HTMLElement) => {
  const slices = SEPHIROT.map((_, i) => sliceSvg(i)).join('');
  const holes = SEPHIROT.map((_, i) => `<path class="fx-hole" d="${wedgePath(i)}"/>`).join('');
  const hits = SEPHIROT.map(([name], i) => `<button class="fx-hit" type="button" aria-pressed="false" aria-label="${name}" style="clip-path:${sectorClip(i, R)}"></button>`).join('');

  host.innerHTML = `<div class="fx">
<div class="fx-drift" aria-hidden="true"></div>
<header class="fx-head"><h2 class="fx-title">What is your cheese today?</h2><p class="fx-sub" aria-live="polite">${HINT}</p><div class="fx-picks"></div></header>
<div class="fx-wheel">
<div class="fx-aura" aria-hidden="true">${raysSvg()}</div>
<svg class="fx-cheese" viewBox="0 0 100 100" aria-hidden="true">
<defs>
<radialGradient id="fx-face" gradientUnits="userSpaceOnUse" cx="40" cy="36" r="64"><stop offset="0" stop-color="#fff0b0"/><stop offset=".4" stop-color="#f8d36a"/><stop offset=".78" stop-color="#e7ac3f"/><stop offset="1" stop-color="#c98a2a"/></radialGradient>
<linearGradient id="fx-rind" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="80" y2="90"><stop offset="0" stop-color="#d79a35"/><stop offset="1" stop-color="#8d5a16"/></linearGradient>
</defs>
${slices}${holes}<circle cx="50" cy="50" r="1.3" fill="#1e130b"/>
</svg>
${hits}
</div>
<nav class="fx-creator" aria-label="Meet the Creator"><span>Meet the Creator</span>
<a href="${LINKEDIN}" target="_blank" rel="noopener noreferrer" aria-label="Rodolfo on LinkedIn">${disc('in', IN_GLYPH)}</a>
<a href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer" aria-label="Rodolfo on Instagram, @grandest__nothing">${disc('ig', IG_GLYPH)}</a>
<a href="${GITHUB}" target="_blank" rel="noopener noreferrer" aria-label="Rodolfo on GitHub">${disc('gh', GH_GLYPH)}</a></nav>
</div>`;

  const fx = host.querySelector<HTMLElement>('.fx')!;
  const wheel = host.querySelector<HTMLElement>('.fx-wheel')!;
  const head = host.querySelector<HTMLElement>('.fx-head')!;
  const sub = host.querySelector<HTMLElement>('.fx-sub')!;
  const picks = host.querySelector<HTMLElement>('.fx-picks')!;
  const buttons = Array.from(host.querySelectorAll<HTMLElement>('.fx-hit'));
  const faces = Array.from(host.querySelectorAll<SVGElement>('.fx-cheese .fx-slice'));
  const gaps = Array.from(host.querySelectorAll<SVGElement>('.fx-hole'));
  drift(fx, host.querySelector<HTMLElement>('.fx-drift')!);

  const pieces = new Map<number, Piece>();
  let front = 3;

  const place = (p: Piece) => `translate(${p.tx.toFixed(1)}px,${p.ty.toFixed(1)}px) rotate(${p.rot.toFixed(1)}deg) scale(${p.sc.toFixed(3)})`;

  const summary = () => {
    const picked = Array.from(pieces.keys());
    sub.textContent = picked.length ? 'Your cheese today:' : HINT;
    picks.innerHTML = picked.map((i) => `<button class="fx-chip" type="button" data-i="${i}" aria-label="${SEPHIROT[i][0]}, ${SEPHIROT[i][1]}. Press to put it back."><b>${SEPHIROT[i][0]}</b><i>${SEPHIROT[i][1]}</i></button>`).join('');
  };
  const mark = (i: number, on: boolean) => {
    buttons[i].classList.toggle('sel', on);
    buttons[i].setAttribute('aria-pressed', String(on));
    faces[i].classList.toggle('gone', on);
    gaps[i].classList.toggle('on', on);
  };

  const release = (i: number) => {
    const p = pieces.get(i);
    if (!p) return;
    pieces.delete(i);
    p.el.style.transition = 'transform .7s cubic-bezier(.4,0,.2,1)';
    p.el.style.transform = 'translate(0px,0px) rotate(0deg) scale(1)';
    window.setTimeout(() => {
      p.el.remove();
      mark(i, false);
    }, 720);
    summary();
  };

  const grab = (p: Piece, target: Element) => {
    target.addEventListener('pointerdown', (ev) => {
      const e = ev as PointerEvent;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      target.setPointerCapture(e.pointerId);
      const fr = fx.getBoundingClientRect();
      const sx = e.clientX;
      const sy = e.clientY;
      const bx = p.tx;
      const by = p.ty;
      p.el.style.transition = 'none';
      p.el.style.zIndex = String(++front);
      p.el.classList.add('held');
      const move = (m: Event) => {
        const mv = m as PointerEvent;
        p.tx = clamp(bx + mv.clientX - sx, 30 - p.ox, fr.width - 30 - p.ox);
        p.ty = clamp(by + mv.clientY - sy, 30 - p.oy, fr.height - 30 - p.oy);
        p.el.style.transform = place(p);
      };
      const up = () => {
        target.removeEventListener('pointermove', move);
        target.removeEventListener('pointerup', up);
        target.removeEventListener('pointercancel', up);
        p.el.classList.remove('held');
      };
      target.addEventListener('pointermove', move);
      target.addEventListener('pointerup', up);
      target.addEventListener('pointercancel', up);
    });
    target.addEventListener('dblclick', () => release(p.i));
  };

  const pick = (i: number) => {
    if (pieces.has(i)) {
      release(i);
      return;
    }
    const fr = fx.getBoundingClientRect();
    const wr = wheel.getBoundingClientRect();
    const size = wr.width;
    const a = ang(i, 0.5);
    const c = Math.cos(a);
    const s = Math.sin(a);
    const ox = wr.left - fr.left + (size * (50 + c * CENTRE)) / 100;
    const oy = wr.top - fr.top + (size * (50 + s * CENTRE)) / 100;

    // the collection: a grid beside the wheel, or below it on narrow screens
    const rightEdge = wr.right - fr.left;
    const beside = fr.width - rightEdge >= 300;
    const headBottom = head.getBoundingClientRect().bottom - fr.top + 12;
    const rx0 = beside ? rightEdge + 24 : 14;
    const rw = fr.width - 14 - rx0;
    const ry0 = beside ? headBottom : wr.bottom - fr.top + 12;
    const rh = Math.max(120, fr.height - 80 - ry0);
    const cell = clamp(Math.min(rw / 3, rh / 4), 70, 200);
    const cols = Math.max(1, Math.floor(rw / cell));
    const taken = new Set(Array.from(pieces.values()).map((q) => q.slot));
    let slot = 0;
    while (taken.has(slot)) slot++;
    const sx = rx0 + (rw - cols * cell) / 2 + cell * ((slot % cols) + 0.5);
    const sy = ry0 + cell * (Math.floor(slot / cols) + 0.5);
    const sc = Math.min(1, (cell * 0.9) / (0.4 * size));

    const el = document.createElement('div');
    el.className = 'fx-piece';
    el.style.left = `${wr.left - fr.left}px`;
    el.style.top = `${wr.top - fr.top}px`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.zIndex = String(++front);
    el.style.transformOrigin = `${50 + c * CENTRE}% ${50 + s * CENTRE}%`;
    el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${sliceSvg(i)}</svg>`;
    fx.appendChild(el);

    const p: Piece = { i, el, tx: sx - ox, ty: sy - oy, ox, oy, slot, rot: -labelRot(i), sc };
    pieces.set(i, p);
    mark(i, true);
    void el.offsetWidth;
    el.style.transition = 'transform .95s cubic-bezier(.5,-.15,.25,1.08)';
    el.style.transform = place(p);
    grab(p, el.querySelector('.fx-slice')!);
    summary();
  };

  buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  picks.addEventListener('click', (e) => {
    const chip = (e.target as Element).closest<HTMLElement>('.fx-chip');
    if (chip) release(Number(chip.dataset.i));
  });
  window.addEventListener('resize', () => {
    if (!pieces.size) return;
    pieces.forEach((p, i) => {
      p.el.remove();
      mark(i, false);
    });
    pieces.clear();
    summary();
  });
};

const mount = () => {
  const host = document.getElementById('after-story');
  if (!host) return false;
  if (!host.dataset.fx) {
    host.dataset.fx = '1';
    build(host);
  }
  return true;
};

if (!mount()) {
  const timer = window.setInterval(() => {
    if (mount()) window.clearInterval(timer);
  }, 100);
}
