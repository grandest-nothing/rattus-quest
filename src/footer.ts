import './footer.css';

/*
  The last screen. The golden wheel from the dream is cut into ten slices named for the Tree of Life.
  Pick one and it flies to the bottom right, where it can be dragged around.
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
const PROMPT = 'Choose a slice.';
const SCALE = 0.46; // size of a slice once it has flown away
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mid = (i: number) => ((-90 + i * 36 + 18) * Math.PI) / 180;

const sector = (i: number) => {
  const a0 = -90 + i * 36;
  const pts = ['50% 50%'];
  for (let a = 0; a <= 36; a += 3) {
    const r = ((a0 + a) * Math.PI) / 180;
    pts.push(`${(50 + 49.4 * Math.cos(r)).toFixed(2)}% ${(50 + 49.4 * Math.sin(r)).toFixed(2)}%`);
  }
  return `polygon(${pts.join(',')})`;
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

const drift = (host: HTMLElement) => {
  let seed = 11;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) | 0;
    return ((seed >>> 8) & 0xffff) / 0xffff;
  };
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
    const s = el.style;
    s.width = `${size.toFixed(0)}px`;
    s.height = ring ? `${size.toFixed(0)}px` : 'auto';
    s.left = `${(rnd() * 96).toFixed(1)}%`;
    s.top = `${(rnd() * 94).toFixed(1)}%`;
    s.opacity = (0.13 + rnd() * 0.12).toFixed(2);
    s.setProperty('--dx', `${((rnd() - 0.5) * 90).toFixed(0)}px`);
    s.setProperty('--dy', `${((rnd() - 0.5) * 70).toFixed(0)}px`);
    s.setProperty('--r0', `${((rnd() - 0.5) * 50).toFixed(0)}deg`);
    s.setProperty('--r1', `${((rnd() - 0.5) * 50).toFixed(0)}deg`);
    s.animationDuration = `${(38 + rnd() * 40).toFixed(0)}s`;
    s.animationDelay = `${(-rnd() * 60).toFixed(0)}s`;
    host.appendChild(el);
  }
};

type Piece = { i: number; el: HTMLElement; tx: number; ty: number; ox: number; oy: number };

const build = (host: HTMLElement) => {
  const cutHtml = SEPHIROT.map(([name, meaning], i) => {
    const c = Math.cos(mid(i));
    const s = Math.sin(mid(i));
    return `<div class="fx-cut" style="--cx:${c.toFixed(3)};--cy:${s.toFixed(3)}">
<button class="fx-slice" type="button" aria-label="${meaning} (${name})" style="clip-path:${sector(i)}"><img src="art/wheel.webp" alt="" draggable="false"></button>
<span class="fx-label" style="left:${(50 + c * 33).toFixed(2)}%;top:${(50 + s * 33).toFixed(2)}%"><b>${name}</b><i>${meaning}</i></span>
</div>`;
  }).join('');

  let spokes = '';
  for (let i = 0; i < 10; i++) {
    const a = ((-90 + i * 36) * Math.PI) / 180;
    spokes += `<line x1="50" y1="50" x2="${(50 + 49.4 * Math.cos(a)).toFixed(2)}" y2="${(50 + 49.4 * Math.sin(a)).toFixed(2)}"/>`;
  }

  host.innerHTML = `<div class="fx">
<div class="fx-drift" aria-hidden="true"></div>
<header class="fx-head"><h2 class="fx-title">What is your cheese today?</h2><p class="fx-sub" aria-live="polite">${PROMPT}</p></header>
<div class="fx-wheel">${cutHtml}<svg class="fx-rim" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#1e130b" stroke-width=".55" stroke-linecap="round"><circle cx="50" cy="50" r="49.4"/>${spokes}</g></svg></div>
<nav class="fx-creator" aria-label="Meet the Creator"><span>Meet the Creator</span>
<a href="${LINKEDIN}" target="_blank" rel="noopener noreferrer" aria-label="Rodolfo on LinkedIn">${disc('in', IN_GLYPH)}</a>
<a href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer" aria-label="Rodolfo on Instagram, @grandest__nothing">${disc('ig', IG_GLYPH)}</a></nav>
</div>`;

  const fx = host.querySelector<HTMLElement>('.fx')!;
  const wheel = host.querySelector<HTMLElement>('.fx-wheel')!;
  const sub = host.querySelector<HTMLElement>('.fx-sub')!;
  const cuts = Array.from(host.querySelectorAll<HTMLElement>('.fx-cut'));
  drift(host.querySelector<HTMLElement>('.fx-drift')!);

  let piece: Piece | null = null;

  const release = () => {
    const p = piece;
    if (!p) return;
    piece = null;
    p.el.style.transition = 'transform .7s cubic-bezier(.4,0,.2,1)';
    p.el.style.transform = 'translate(0px,0px) scale(1)';
    window.setTimeout(() => {
      p.el.remove();
      cuts[p.i].classList.remove('gone');
    }, 720);
    sub.textContent = PROMPT;
  };

  const grab = (p: Piece, btn: HTMLElement) => {
    btn.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      const fr = fx.getBoundingClientRect();
      const sx = e.clientX;
      const sy = e.clientY;
      const bx = p.tx;
      const by = p.ty;
      p.el.style.transition = 'none';
      p.el.classList.add('held');
      const move = (ev: PointerEvent) => {
        p.tx = clamp(bx + ev.clientX - sx, 30 - p.ox, fr.width - 30 - p.ox);
        p.ty = clamp(by + ev.clientY - sy, 30 - p.oy, fr.height - 30 - p.oy);
        p.el.style.transform = `translate(${p.tx.toFixed(1)}px,${p.ty.toFixed(1)}px) scale(${SCALE})`;
      };
      const up = () => {
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('pointerup', up);
        btn.removeEventListener('pointercancel', up);
        p.el.classList.remove('held');
      };
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
    });
    btn.addEventListener('dblclick', release);
    btn.addEventListener('click', (e) => {
      if (e.detail === 0) release(); // keyboard
    });
  };

  const pick = (i: number) => {
    if (piece) release();
    const fr = fx.getBoundingClientRect();
    const wr = wheel.getBoundingClientRect();
    const size = wr.width;
    const c = Math.cos(mid(i));
    const s = Math.sin(mid(i));
    const ox = wr.left - fr.left + (size * (50 + c * 36)) / 100;
    const oy = wr.top - fr.top + (size * (50 + s * 36)) / 100;
    const tgtX = Math.max(110, fr.width - 130);
    const tgtY = Math.max(110, fr.height - 215);

    const el = cuts[i].cloneNode(true) as HTMLElement;
    el.classList.remove('fx-cut', 'gone');
    el.classList.add('fx-piece');
    el.style.left = `${wr.left - fr.left}px`;
    el.style.top = `${wr.top - fr.top}px`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.transformOrigin = `${50 + c * 36}% ${50 + s * 36}%`;
    fx.appendChild(el);

    const p: Piece = { i, el, tx: tgtX - ox, ty: tgtY - oy, ox, oy };
    piece = p;
    cuts[i].classList.add('gone');
    void el.offsetWidth;
    el.style.transition = 'transform .95s cubic-bezier(.5,-.15,.25,1.08)';
    el.style.transform = `translate(${p.tx.toFixed(1)}px,${p.ty.toFixed(1)}px) scale(${SCALE})`;
    grab(p, el.querySelector<HTMLElement>('button')!);
    sub.textContent = `Your cheese today: ${SEPHIROT[i][1]} (${SEPHIROT[i][0]}).`;
  };

  cuts.forEach((cut, i) => cut.querySelector('button')!.addEventListener('click', () => pick(i)));
  window.addEventListener('resize', () => {
    if (!piece) return;
    piece.el.remove();
    cuts[piece.i].classList.remove('gone');
    piece = null;
    sub.textContent = PROMPT;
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
