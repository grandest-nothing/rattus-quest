import Lenis from 'lenis';
import { CAPTIONS, DARK, LENGTH, RAT_END, RAT_START, STOPS, cameraNarrow, cameraWide, clamp, ground, hurries, lerp, ratAt, slope, smooth } from './world';

/* Sir Rattus's drawings share one canvas size and one ground line. */
const ART = { w: 1640, h: 1240, foot: 1180, body: 900 };
const RAT_W = 650; // width of that canvas in the world, in u
const K = RAT_W / ART.w;
const CALM_STRIDE = 543 * K; // ground covered by one full calm cycle (two steps)
const RUSH_STRIDE = 900 * K;
const LEAD = 130; // how far he ambles on by himself when you stop

const calmSrc = Array.from({ length: 16 }, (_, i) => `art/calm-${String(i).padStart(2, '0')}.webp`);
const rushSrc = Array.from({ length: 8 }, (_, i) => `art/rush-${i}.webp`);

const polishSrc = ['art/polish-0.webp', 'art/polish-1.webp'];

type Placed = { el: HTMLElement; x: number; y: number; w: number; h: number; d: number; k: number; nx: number; ny: number; on: boolean; late: Element[] };
type Drift = { el: HTMLElement; x: number; y: number; d: number; sp: number; ph: number; r: number; w: number };
type Cap = { el: HTMLElement; x: number; y: number; nx: number; ny: number; reach: number; span: [number, number]; w: number; h: number; on: boolean };

export function startJourney(root: HTMLElement): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const calmMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = calmMedia.matches;

  const stage = $('.stage');
  const track = $('.track');
  const header = $('.header');
  const rat = $('.rat');
  const ratTurn = $('.rat-turn');
  const shade = $('.rat-shade');
  const glow = $('.rat-glow');
  const wind = $('.wind');
  const canvas = $<HTMLCanvasElement>('.rat canvas');
  const ctx = canvas.getContext('2d')!;
  const lantern = $('.lantern');
  const hero = $('.hero');
  const sky = $('.sky');
  const eye = $('#eye');
  const lids = $('.cat-lids');
  const pupil = $('.cat-glint');
  const king = $('.king');
  const thieves = $('.thieves');
  const gang = $('.gang');
  const shards = Array.from(root.querySelectorAll<HTMLElement>('[data-shard]')).map((el) => {
    const [x, y, r] = el.dataset.shard!.split(',').map(Number);
    return { el, x, y, r };
  });
  const snatch = $('.snatch');
  const wipe = $<HTMLElement>('.wipe');
  const flask = $('.flask');
  const home = $('.home');
  const routes = Array.from(root.querySelectorAll<SVGPathElement>('[data-route]')).map((el) => {
    const [a, b] = el.dataset.route!.split(',').map(Number);
    return { el, a, b };
  });

  const placed: Placed[] = Array.from(root.querySelectorAll<HTMLElement>('[data-place]')).map((el) => {
    const [x, y, w, h, d, k, nx, ny] = el.dataset.place!.split(',').map(Number);
    const late = Array.from(el.querySelectorAll('[data-src]'));
    return { el, x, y, w, h, d, k, nx: nx ?? x + w / 2, ny: ny ?? y + h / 2, on: true, late };
  });
  const drifts: Drift[] = Array.from(root.querySelectorAll<HTMLElement>('[data-drift]')).map((el) => {
    const [x, y, d, sp, ph, r, w] = el.dataset.drift!.split(',').map(Number);
    return { el, x, y, d, sp, ph, r, w };
  });
  const caps: Cap[] = CAPTIONS.map((c) => ({
    el: $(`#cap-${c.id}`),
    x: c.at[0],
    y: c.at[1],
    nx: (c.narrow ?? c.at)[0],
    ny: (c.narrow ?? c.at)[1],
    reach: c.reach ?? 470,
    span: c.span ?? [0, LENGTH],
    w: 0,
    h: 0,
    on: false,
  }));

  /* ---------- size ---------- */
  let vw = 0;
  let vh = 0;
  let U = 1;
  let narrow = false;
  const measure = () => {
    const pos = U && vh ? window.scrollY / U : 0;
    const first = vh === 0;
    vw = document.documentElement.clientWidth;
    vh = window.innerHeight;
    U = Math.min(vh / 1000, vw / 700);
    narrow = vw / U < 1100;
    root.style.setProperty('--u', `${U}px`);
    root.classList.toggle('narrow', narrow);
    track.style.height = `${LENGTH * U + vh}px`;
    caps.forEach((c) => {
      c.w = c.el.offsetWidth;
      c.h = c.el.offsetHeight;
    });
    if (!first && Math.abs(window.scrollY - pos * U) > 2) window.scrollTo(0, pos * U);
  };
  measure();
  // Phone address bars change the height while scrolling: only re-measure when the width changes.
  let lastW = vw;
  let lastH = vh;
  const onResize = () => {
    const w = document.documentElement.clientWidth;
    if (w === lastW && Math.abs(window.innerHeight - lastH) < 130) return;
    lastW = w;
    lastH = window.innerHeight;
    measure();
  };
  window.addEventListener('resize', onResize);
  // keep the title hidden until its lettering has loaded, but never longer than 2.5 s
  const ready = () => {
    if (root.classList.contains('ready')) return;
    root.classList.add('ready');
    measure();
  };
  const late = window.setTimeout(ready, 2500);
  Promise.all([document.fonts.load('40px UnifrakturMaguntia'), document.fonts.load('600 20px "EB Garamond"')]).then(ready, ready);

  /* ---------- drawings ---------- */
  const bank = new Map<string, HTMLImageElement>();
  let dead = false;
  const load = (src: string) =>
    new Promise<void>((done) => {
      const im = new Image();
      im.src = src;
      im.decode().then(() => bank.set(src, im)).catch(() => undefined).finally(done);
    });
  Promise.all(['art/stand.webp', ...calmSrc].map(load)).then(() => {
    if (!dead) [...rushSrc, ...polishSrc, 'art/startle.webp'].forEach(load);
  });

  let shown = '';
  const draw = (src: string) => {
    if (src === shown) return;
    const im = bank.get(src);
    if (!im) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
    shown = src;
  };

  /* ---------- scroll ---------- */
  let lenis: Lenis | null = null;
  const setLenis = () => {
    lenis?.destroy();
    lenis = still ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
  };
  setLenis();
  const onMotion = () => {
    still = calmMedia.matches;
    root.classList.toggle('still', still);
    setLenis();
  };
  root.classList.toggle('still', still);
  calmMedia.addEventListener('change', onMotion);

  const again = $('.again');
  const onAgain = () => (lenis ? lenis.scrollTo(0, { duration: 2.6 }) : window.scrollTo(0, 0));
  again.addEventListener('click', onAgain);
  home.addEventListener('click', onAgain);

  /* ---------- lantern ---------- */
  let px = 0.5;
  let py = 0.42;
  let tx = px;
  let ty = py;
  let lastPointer = -1e9;
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    tx = e.clientX / vw;
    ty = e.clientY / vh;
    lastPointer = performance.now();
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  /* ---------- state ---------- */
  let s = window.scrollY / U;
  let v = 0; // scroll speed, u per second
  let lead = 0;
  let idle = 0;
  let ratX = ratAt(s);
  let phase = 0; // 0..8, one full cycle of two steps
  let gait: 'calm' | 'rush' | 'stand' = 'stand';
  let quick = false;
  let ratSpeed = 0;
  let tilt = 0;
  let boil = 0;
  let boilAt = 0;
  let last = performance.now();
  let lastBurst = -1;
  const stops = Object.values(STOPS);
  let raf = 0;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    lenis?.raf(now);
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;

    const s1 = clamp(window.scrollY / U, 0, LENGTH);
    v = lerp(v, (s1 - s) / dt, 1 - Math.exp(-dt * 10));
    s = s1;

    const cam = narrow ? cameraNarrow : cameraWide;
    const cx = cam.x(s);
    const cy = cam.y(s);
    const halfW = vw / U / 2;
    const halfH = vh / U / 2;

    /* tilt of the page: the faster you go, the more it leans back */
    const wantTilt = still ? 0 : clamp(Math.abs(v) / 1500, 0, 1) * 9;
    tilt = lerp(tilt, wantTilt, 1 - Math.exp(-dt * 3.2));
    if (now - lastPointer > 3500) {
      tx = 0.5 + Math.sin(now / 5200) * 0.27;
      ty = 0.45 + Math.sin(now / 3700 + 1) * 0.2;
    }
    const pk = 1 - Math.exp(-dt * 5);
    px = lerp(px, still ? 0.5 : tx, pk);
    py = lerp(py, still ? 0.45 : ty, pk);
    const yaw = still ? 0 : (px - 0.5) * 1.6;
    stage.style.transform = `perspective(${Math.round(1300 * Math.max(U, 0.6))}px) rotateX(${tilt.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg)`;

    /* everything pinned to the world */
    for (const p of placed) {
      const mx = narrow ? p.nx : p.x + p.w / 2;
      const my = narrow ? p.ny : p.y + p.h / 2;
      const d = still ? 1 : p.d;
      const k = narrow ? p.k : 1;
      const X = (mx - cx) * d;
      const Y = (my - cy) * d;
      const on = Math.abs(X) < halfW + (p.w * k) / 2 + 260 && Math.abs(Y) < halfH + (p.h * k) / 2 + 260;
      // fetch a picture a few screens before it is needed
      if (p.late.length && Math.abs(X) < p.w / 2 + 3800 && Math.abs(Y) < p.h / 2 + 3000) {
        for (const el of p.late) el.setAttribute(el.tagName === 'image' ? 'href' : 'src', el.getAttribute('data-src')!);
        p.late = [];
      }
      if (on !== p.on) {
        p.on = on;
        p.el.style.visibility = on ? '' : 'hidden';
      }
      if (on)
        p.el.style.transform = `translate3d(${(vw / 2 + (X - p.w / 2) * U).toFixed(2)}px,${(vh / 2 + (Y - p.h / 2) * U).toFixed(2)}px,0)${k !== 1 ? ` scale(${k})` : ''}`;
    }

    /* hero sky: cheese and circles drifting like clouds */
    const inSky = cy < 1150;
    sky.style.visibility = lantern.style.visibility = hero.style.visibility = inSky ? '' : 'hidden';
    if (inSky) {
      sky.style.opacity = String(1 - smooth((cy - 500) / 600));
      const t = still ? 0 : now / 1000;
      const span = halfW + 220;
      for (const f of drifts) {
        const raw = f.x * halfW + t * f.sp;
        const wrap = ((((raw + span) % (2 * span)) + 2 * span) % (2 * span)) - span;
        const X = wrap + (px - 0.5) * -50 * f.d + Math.sin(t * 0.21 + f.ph) * 16;
        const Y = f.y * halfH - cy * f.d + Math.sin(t * 0.33 + f.ph) * 20 + (py - 0.45) * -34 * f.d;
        f.el.style.transform = `translate3d(${(vw / 2 + X * U).toFixed(2)}px,${(vh / 2 + Y * U).toFixed(2)}px,0) translate(-50%,-50%) rotate(${(f.r + Math.sin(t * 0.17 + f.ph) * 7).toFixed(2)}deg)`;
      }
      lantern.style.setProperty('--lx', `${(px * 100).toFixed(2)}%`);
      lantern.style.setProperty('--ly', `${(py * 100).toFixed(2)}%`);
      lantern.style.opacity = String(1 - smooth(cy / 620));
      hero.style.opacity = String(1 - smooth((cy - 160) / 420));
    }
    const past = cy > 520;
    header.classList.toggle('show', past);
    header.toggleAttribute('inert', !past);

    /* ---------- Sir Rattus ---------- */
    const path = ratAt(s);
    const walking = path > RAT_START && path < RAT_END;
    idle = Math.abs(v) > 25 ? 0 : idle + dt;
    if (!walking || still) {
      lead = path >= RAT_END ? 0 : Math.max(0, lead - Math.abs(v) * dt);
    } else if (idle > 0.35 && path < RAT_END - 160) {
      lead += clamp((LEAD - lead) * 1.6, 0, 105) * dt;
    } else if (idle === 0) {
      lead = Math.max(0, lead - Math.abs(v) * 0.4 * dt);
    }
    // never stroll past a place where he has something to do
    let held = false;
    for (const [x, from, to] of stops) {
      if (path <= x) lead = Math.min(lead, x - path);
      if (s >= from && s <= to) held = true;
    }
    if (held) lead = 0;
    const nx = path + lead;
    const dx = nx - ratX;
    ratX = nx;
    const speed = Math.min(Math.abs(dx) / dt, 2600);
    ratSpeed = lerp(ratSpeed, speed, 1 - Math.exp(-dt * 9));

    if (quick ? ratSpeed < 380 : ratSpeed > 700) quick = !quick;
    const wantsRush = (quick || hurries(ratX)) && ratSpeed > 60 && rushSrc.every((r) => bank.has(r));
    const jumped = Math.abs(dx) > 900;
    if (ratSpeed < 9 || still) {
      if (gait !== 'stand' && ratSpeed < 9) gait = 'stand';
      if (still) gait = ratSpeed > 40 ? 'calm' : 'stand';
    } else if (gait === 'stand') gait = wantsRush ? 'rush' : 'calm';
    else {
      // change pace only as a foot lands, where the two walks share a pose
      const landing = phase % 4 < 0.9;
      if (landing) gait = wantsRush ? 'rush' : 'calm';
    }
    if (!jumped) {
      const stride = gait === 'rush' ? RUSH_STRIDE : CALM_STRIDE;
      const cap = (gait === 'rush' ? 15 : 12) * dt;
      phase = (((phase + clamp((dx / stride) * 8, -cap, cap)) % 8) + 8) % 8;
    }

    const ratOn = Math.abs(ratX - cx) < halfW + 500 && Math.abs(ground(ratX) - cy) < halfH + 600;
    rat.style.visibility = ratOn && path > RAT_START ? 'visible' : 'hidden';
    if (ratOn) {
      let src = 'art/stand.webp';
      let hold = 0;
      if (gait === 'calm') {
        const f = phase * 2;
        src = calmSrc[Math.floor(f) % 16];
        // hold his body with the planted foot between drawings, so feet don't skate
        hold = (f % 1) * (CALM_STRIDE / 16) * 0.55;
      } else if (gait === 'rush') src = rushSrc[Math.floor(phase) % 8];
      else if (s > STOPS.thieves[1] - 40 && s < STOPS.thieves[2] + 80) src = 'art/startle.webp';
      else if (s > STOPS.glass[1] - 20 && s < STOPS.glass[2] + 20) src = polishSrc[Math.floor((s - STOPS.glass[1]) / 95) % 2 === 0 ? 0 : 1];
      draw(src);
      const gy = ground(ratX);
      const rx = ratX - hold;
      rat.style.transform = `translate3d(${(vw / 2 + (rx - cx) * U).toFixed(2)}px,${(vh / 2 + (gy - cy) * U).toFixed(2)}px,0)`;
      const a = slope(ratX);
      const breath = gait === 'stand' && !still ? 1 + Math.sin(now / 620) * 0.0065 : 1;
      ratTurn.style.transform = `rotate(${(a * 0.62).toFixed(4)}rad) scaleY(${breath.toFixed(4)})`;
      shade.style.transform = `rotate(${a.toFixed(4)}rad)`;
      // he steps out from behind the tall book: hide whatever is still behind it
      const behind = (215 - (rx - ART.body * K)) / RAT_W;
      ratTurn.style.clipPath = behind > 0 ? `inset(-20% -20% -20% ${(clamp(behind, 0, 1.2) * 100).toFixed(2)}%)` : 'none';
      shade.style.opacity = behind > 0.35 ? '0' : '1';
      glow.style.opacity = (smooth((ratX - 6500) / 600) * (1 - smooth((ratX - DARK[1] + 100) / 600))).toFixed(3);
      wind.style.opacity = gait === 'rush' && !still ? smooth((ratSpeed - 250) / 400).toFixed(3) : '0';
    }

    for (const r of routes) {
      const t = clamp((ratX + (narrow ? 260 : 430) - r.a) / (r.b - r.a), 0, 1);
      r.el.style.strokeDashoffset = String(1 - t);
    }

    /* the sleeper's eye: closed, a blink, then open */
    const e = (s - 3820) / 330;
    eye.classList.toggle('open', (e > 0.25 && e < 0.42) || e > 0.62);

    /* the cat's eye opens with the scroll */
    const open = smooth((s - 11350) / 800);
    lids.style.setProperty('--open', open.toFixed(4));
    if (!still) pupil.style.transform = `translate(${((px - 0.5) * 3).toFixed(2)}%,${((py - 0.5) * 2).toFixed(2)}%)`;

    /* King Barnaby listens, nods, then points the way */
    const [, k0, k1] = STOPS.king;
    const kt = (s - k0) / (k1 - k0);
    const pose = kt < 0.14 ? '0' : kt < 0.36 ? '1' : kt < 0.44 ? '0' : '2';
    if (king.dataset.pose !== pose) king.dataset.pose = pose;

    /* the wharf rats run through, and the drawing breaks behind them */
    const [tx0, t0, t1] = STOPS.thieves;
    const run = (s - (t0 - 420)) / (t1 - t0 + 900);
    const thiefOn = run > 0 && run < 1;
    thieves.style.visibility = thiefOn ? 'visible' : 'hidden';
    if (thiefOn) {
      const x = tx0 - 2300 + run * 4900;
      const step = Math.floor(run * 4900 / 95);
      gang.dataset.step = String(step % 2);
      gang.style.transform = `translate(calc(var(--u) * ${(x - tx0).toFixed(1)}),calc(var(--u) * ${step % 2 ? -14 : 0}))`;
    }
    const burst = smooth((s - t0 - 60) / 420);
    if (burst !== lastBurst) {
      lastBurst = burst;
      for (const h of shards) h.el.style.transform = `translate(calc(var(--u) * ${(h.x * burst).toFixed(2)}),calc(var(--u) * ${(h.y * burst).toFixed(2)})) rotate(${(h.r * burst).toFixed(3)}deg)`;
    }
    root.classList.toggle('broken', burst > 0.001);
    snatch.classList.toggle('pop', s > t0 + 160);

    /* each stroke of the cloth takes some dust with it */
    const [, g0, g1] = STOPS.glass;
    const clean = clamp((s - g0 - 60) / (g1 - g0 - 260), 0, 1);
    wipe.style.strokeDashoffset = String(1 - clean);
    flask.classList.toggle('shine', clean > 0.96);

    /* ---------- words ---------- */
    for (const c of caps) {
      const wx = narrow ? c.nx : c.x;
      const wy = narrow ? c.ny : c.y;
      const ddx = wx - cx;
      const ddy = wy - cy;
      const on = Math.abs(ddx) < c.reach && Math.abs(ddy) < halfH - 20 && s >= c.span[0] && s <= c.span[1];
      const near = Math.abs(ddx) < c.reach + 700 && Math.abs(ddy) < halfH + 400;
      if (on !== c.on) {
        c.on = on;
        c.el.classList.toggle('on', on);
      }
      c.el.style.visibility = near ? 'visible' : 'hidden';
      if (near) {
        // while it is open, keep the whole box on screen
        const room = vw / 2 - c.w / 2 - 14;
        const X = clamp(ddx * U, -room, room);
        const top = Math.max(ddy * U, -vh / 2 + 74 + c.h / 2);
        c.el.style.transform = `translate3d(${(vw / 2 + X - c.w / 2).toFixed(2)}px,${(vh / 2 + top - c.h / 2).toFixed(2)}px,0)`;
      }
    }

    /* the ink line redraws itself 8 times a second */
    if (!still && now - boilAt > 125) {
      boilAt = now;
      boil = (boil + 1) % 3;
      root.dataset.boil = String(boil);
    }
  };
  root.dataset.boil = '0';
  raf = requestAnimationFrame(frame);

  return () => {
    dead = true;
    clearTimeout(late);
    cancelAnimationFrame(raf);
    lenis?.destroy();
    calmMedia.removeEventListener('change', onMotion);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointer);
    again.removeEventListener('click', onAgain);
    home.removeEventListener('click', onAgain);
  };
}
