import Lenis from 'lenis';
import { CAPTIONS, DARK, DESCENT, DISMOUNT, LENGTH, HOLLOW, HOME, MOUNT, NIGHT, OASIS, SHOP, WELL, RAT_END, RAT_START, ROOT, STOPS, STORM, flying, cameraNarrow, cameraWide, airborne, clamp, ground, hurries, leapAt, lerp, ratAt, riding, slope, smooth, zoomAt } from './world';

/* Sir Rattus's drawings share one canvas size and one ground line. */
const ART = { w: 1640, h: 1240, foot: 1180, body: 900 };
const RAT_W = 650; // width of that canvas in the world, in u
const K = RAT_W / ART.w;
const CALM_STRIDE = 543 * K; // ground covered by one full calm cycle (two steps)
const RUSH_STRIDE = 900 * K;
const LEAD = 130; // how far he ambles on by himself when you stop

const calmSrc = Array.from({ length: 16 }, (_, i) => `art/calm-${String(i).padStart(2, '0')}.webp`);
const rushSrc = Array.from({ length: 8 }, (_, i) => `art/rush-${i}.webp`);

const TROD = 125; // ground the donkey covers per drawing
const SEAT = 185 * K; // his feet hang this far below his seat in the riding drawing
const flySrc = ['art/fly-0.webp', 'art/fly-1.webp'];
const digSrc = ['art/dig-0.webp', 'art/dig-1.webp'];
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
  const donkey = $('.donkey');
  const donkeyBody = $('.donkey-body');
  const mounts = Array.from(donkey.querySelectorAll<HTMLImageElement>('[data-ride]'));
  const mirage = $('.mirage');
  const slices = Array.from(mirage.querySelectorAll<HTMLElement>('.slice'));
  const hot = $('.hot');
  const touch = $('.touch');
  const menta = $('.menta');
  const colour = $('.well-colour');
  const blown = $<HTMLCanvasElement>('.blown');
  const salt = blown.getContext('2d')!;
  const grains = Array.from({ length: 70 }, () => [Math.random(), Math.random(), 0.5 + Math.random(), Math.random()]);
  const master = $('.master');
  const fear = $('.fear');
  const fearCat = $('.fear-cat');
  const fearRat = $('.fear-rat');
  const stone = $('.stone');
  const fall = $('.fall');
  const vortex = $('.vortex img');
  const bolt = $('.bolt');
  const guards = $('.guards');
  const tumble = $('.tumble');
  const rays = $('.rays svg');
  const face = $('.face');
  const atlas = $('.atlas img');
  const soil = $('.soil');
  const bloomEl = $('.bloom i');
  const gold = $('.gold');
  const lastEl = $('.last');
  const lotus = Array.from(root.querySelectorAll<HTMLElement>('[data-lotus]'));
  const fars = Array.from(root.querySelectorAll<HTMLElement>('[data-far]')).map((el) => {
    const [x, w, d, base] = el.dataset.far!.split(',').map(Number);
    return { el, x, w, d, base };
  });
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
    blown.width = Math.round(vw * 0.8);
    blown.height = Math.round(vh * 0.8);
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
    if (!dead) [...rushSrc, ...polishSrc, 'art/startle.webp', 'art/ride.webp', 'art/offer.webp'].forEach(load);
  });

  let finale = false; // his last drawings are fetched once he is on his way there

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

  /* the drop swells into a pill when you ask for it; a second press goes to the top */
  let openTimer = 0;
  let openedAt = 0;
  let hovering = false;
  let greeted = false;
  let openS = 0;
  const shut = () => {
    clearTimeout(openTimer);
    header.classList.remove('open');
  };
  const openPill = (stay: number) => {
    clearTimeout(openTimer);
    if (!header.classList.contains('open')) openedAt = performance.now();
    openS = window.scrollY / U;
    header.classList.add('open');
    if (stay) openTimer = window.setTimeout(shut, stay);
  };
  const onEnter = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    hovering = true;
    openPill(0);
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    hovering = false;
    openPill(450);
  };
  const onFocus = () => home.matches(':focus-visible') && openPill(0);
  const onHome = (e: MouseEvent) => {
    const byKey = e.detail === 0;
    if (byKey || (header.classList.contains('open') && performance.now() - openedAt > 260)) onAgain();
    else openPill(4000);
  };
  home.addEventListener('pointerenter', onEnter);
  home.addEventListener('pointerleave', onLeave);
  home.addEventListener('focus', onFocus);
  home.addEventListener('blur', shut);
  home.addEventListener('click', onHome);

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
    // seen from farther away, more of the world fits on screen
    const zoom = still ? 1 : zoomAt(ratX);
    const halfW = vw / U / 2 / zoom;
    const halfH = vh / U / 2 / zoom + (1 - zoom) * 180;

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
    stage.style.transform = `perspective(${Math.round(1300 * Math.max(U, 0.6))}px) rotateX(${tilt.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg)${zoom < 0.9995 ? ` scale(${zoom.toFixed(4)})` : ''}`;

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
    if (!past) {
      greeted = false;
      if (header.classList.contains('open')) shut();
    } else if (!greeted) {
      greeted = true;
      openPill(2200);
      openS = 1e9; // the first hello is not cut short by scrolling
    } else if (openS < 1e8 && !hovering && !home.matches(':focus-visible') && Math.abs(s - openS) > 140) shut();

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
    // once he has left the ground he always finishes the jump
    const jump = leapAt(path);
    if (jump && still) lead = (path > (jump[0] + jump[1]) / 2 ? jump[1] : jump[0]) - path;
    else if (jump && idle > 0.12) lead = Math.min(jump[1] - path, lead + 620 * dt);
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

    if (!finale && path > 37500) {
      finale = true;
      ['art/offer.webp', 'art/brave.webp', 'art/eat.webp', ...flySrc, ...digSrc].forEach(load);
    }

    /* the donkey waits, carries him across, and stops where it smells mint */
    const dkx = clamp(ratX, MOUNT, DISMOUNT);
    const donkeyOn = Math.abs(dkx - cx) < halfW + 520 && Math.abs(SHOP - cy) < halfH + 700;
    if (mounts.length && Math.abs(dkx - cx) < 4200) for (const m of mounts.splice(0)) m.src = m.dataset.ride!;
    donkey.style.visibility = donkeyOn ? 'visible' : 'hidden';
    const aboard = riding(ratX);
    let bob = 0;
    if (donkeyOn) {
      const step = (dkx - MOUNT) / TROD;
      const moving = aboard && ratSpeed > 12;
      const pose = moving ? [1, 2, 3, 0][Math.floor(step) % 4] : 0;
      bob = moving && !still ? Math.sin(step * Math.PI) * 5 : 0;
      donkey.dataset.step = String(pose);
      donkey.style.transform = `translate3d(${(vw / 2 + (dkx - cx) * U).toFixed(2)}px,${(vh / 2 + (SHOP - cy) * U).toFixed(2)}px,0)`;
      donkeyBody.style.transform = `translateY(${(-bob * U).toFixed(2)}px)`;
    }

    const air = airborne(ratX);
    const ratOn = Math.abs(ratX - cx) < halfW + 500 && Math.abs(ground(ratX) - cy) < halfH + 600;
    rat.style.visibility = ratOn && path > RAT_START ? 'visible' : 'hidden';
    if (ratOn) {
      let src = 'art/stand.webp';
      let hold = 0;
      const aloft = flying(ratX);
      if (aloft) {
        src = flySrc[still ? 0 : Math.floor(now / 340) % 2];
        bob = still ? 0 : Math.sin(now / 520) * 12;
      } else if (aboard) src = 'art/ride.webp';
      else if (air) {
        const [a, b] = leapAt(ratX)!;
        src = rushSrc[(ratX - a) / (b - a) < 0.55 ? 3 : 4];
      } else if (gait === 'calm') {
        const f = phase * 2;
        src = calmSrc[Math.floor(f) % 16];
        // hold his body with the planted foot between drawings, so feet don't skate
        hold = (f % 1) * (CALM_STRIDE / 16) * 0.55;
      } else if (gait === 'rush') src = rushSrc[Math.floor(phase) % 8];
      else if (s > STOPS.thieves[1] - 40 && s < STOPS.thieves[2] + 80) src = 'art/startle.webp';
      else if (s > STOPS.glass[1] - 20 && s < STOPS.glass[2] + 20) src = polishSrc[Math.floor((s - STOPS.glass[1]) / 95) % 2 === 0 ? 0 : 1];
      else if (s > STOPS.menta[1] + 900 && s < STOPS.menta[1] + 2150) src = 'art/offer.webp';
      else if (s > STOPS.master[1] + 1350 && s < STOPS.master[1] + 2150) src = 'art/offer.webp';
      else if (s > STOPS.guards[1] + 720 && s < STOPS.guards[2] + 20) src = 'art/brave.webp';
      else if (s > ROOT.at - 20 && s < ROOT.at + 1350) src = digSrc[Math.floor((s - ROOT.at) / 105) % 2 === 0 ? 0 : 1];
      else if (s > ROOT.at + 2250) src = 'art/eat.webp';
      draw(src);
      const gy = ground(ratX) - air - bob + (aboard ? SEAT : 0);
      const rx = ratX - hold;
      rat.style.transform = `translate3d(${(vw / 2 + (rx - cx) * U).toFixed(2)}px,${(vh / 2 + (gy - cy) * U).toFixed(2)}px,0)`;
      const a = air ? 0 : slope(ratX);
      const breath = gait === 'stand' && !still ? 1 + Math.sin(now / 620) * 0.0065 : 1;
      ratTurn.style.transform = `rotate(${(a * 0.62).toFixed(4)}rad) scaleY(${breath.toFixed(4)})`;
      shade.style.transform = `rotate(${a.toFixed(4)}rad)`;
      // he steps out from behind the tall book: hide whatever is still behind it
      const behind = (215 - (rx - ART.body * K)) / RAT_W;
      ratTurn.style.clipPath = behind > 0 ? `inset(-20% -20% -20% ${(clamp(behind, 0, 1.2) * 100).toFixed(2)}%)` : 'none';
      shade.style.opacity = behind > 0.35 || air || aloft ? '0' : '1';
      glow.style.opacity = (smooth((ratX - 6500) / 600) * (1 - smooth((ratX - DARK[1] + 100) / 600)) + smooth((ratX - DESCENT[0]) / 500) * (1 - smooth((ratX - DESCENT[1]) / 400)) + smooth((ratX - 38950) / 300) * (1 - smooth((ratX - 40100) / 300)) + 0.7 * smooth((ratX - STORM.x + 100) / 500) * (1 - smooth((ratX - STORM.x - STORM.w + 300) / 500))).toFixed(3);
      wind.style.opacity = gait === 'rush' && !still && !aloft ? smooth((ratSpeed - 250) / 400).toFixed(3) : '0';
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

    /* ---------- Act IV: things too far away to move much ---------- */
    const outNight = cx > 25000 && cx < 35500;
    if (outNight || (cx > STORM.x - 2600 && cx < STORM.x + STORM.w + 2600)) {
      for (const f of fars) {
        if ((f.base === NIGHT.x) !== outNight) continue;
        const d = still ? 0.12 : f.d;
        f.el.style.transform = `translate3d(${(((f.x - cx) * d + cx - f.base - f.w / 2) * U).toFixed(2)}px,0,0)`;
      }
    }
    if (outNight) {
      const seen = smooth((ratX - 29350) / 450) * (1 - smooth((ratX - 30550) / 450));
      mirage.style.opacity = (seen * 0.92).toFixed(3);
      const loose = 5 + (1 - seen) * 90;
      if (seen > 0.001)
        slices.forEach((el, i) => {
          el.style.transform = `translateX(${(still ? 0 : (Math.sin(now / 620 + i * 0.9) * 0.7 + Math.sin(now / 410 + i * 2.1) * 0.3) * loose * U).toFixed(2)}px)`;
        });
    }
    hot.classList.toggle('pop', ratX > 26520 && ratX < 28100);
    const howl = smooth((ratX - 45000) / 900) * (1 - smooth((ratX - 52200) / 700));
    const gale = still ? 0 : smooth((ratX - 26700) / 900) * (1 - smooth((ratX - 32100) / 700)) + howl;
    const rush = howl > 0 ? 2.6 : 1; // the storm blows harder, all over the page
    const pale = howl > 0 && ratX < STORM.x + STORM.w;
    blown.style.visibility = gale > 0.01 ? 'visible' : 'hidden';
    if (gale > 0.01) {
      const { width: bw, height: bh } = blown;
      salt.clearRect(0, 0, bw, bh);
      salt.lineWidth = Math.max(1, U * 1.8);
      salt.lineCap = 'round';
      const gust = 0.65 + 0.35 * Math.sin(now / 2300);
      for (const g of grains) {
        g[0] -= (dt * (0.16 + g[2] * 0.2) * gust * rush + ((dx * U) / vw) * 0.3) * 1;
        if (g[0] < -0.1) g[0] += 1.2;
        if (g[0] > 1.15) g[0] -= 1.2;
        const x = g[0] * bw;
        const y = ((howl > 0 ? 0.1 + g[1] * 0.8 : 0.42 + g[1] * 0.4) + Math.sin(now / 900 + g[3] * 6) * 0.006) * bh;
        const l = (26 + g[2] * 60) * U * 0.5 * rush;
        salt.strokeStyle = `rgba(${pale ? '236,214,164' : howl > 0 ? '150,104,48' : '214,172,104'},${(gale * gust * (0.25 + g[3] * 0.55)).toFixed(3)})`;
        salt.beginPath();
        salt.moveTo(x, y);
        salt.quadraticCurveTo(x + l * 0.5, y - 3 * U, x + l, y + 1.5 * U);
        salt.stroke();
      }
    }

    /* ---------- Act V: his lamp finds the colour, then Menta brings all of it ---------- */
    const m0 = STOPS.menta[1];
    if (cx > WELL.x - 1600 && cx < WELL.x + WELL.w + 1600 && cy > OASIS - 1300) {
      const bloom = smooth((s - m0 - 600) / 1500);
      const lx = lerp(cx + ((px - 0.5) * vw) / U, STOPS.menta[0] + 170, bloom) - WELL.x;
      const ly = lerp(cy + ((py - 0.5) * vh) / U, OASIS - 150, bloom) - WELL.y;
      colour.style.setProperty('--cx', `${(lx * U).toFixed(1)}px`);
      colour.style.setProperty('--cy', `${(ly * U).toFixed(1)}px`);
      colour.style.setProperty('--r', ((narrow ? 270 : 360) + bloom * 4300).toFixed(0));
      const mp = s < m0 - 420 ? '0' : s > m0 + 900 && s < m0 + 2150 ? '2' : '1';
      if (menta.dataset.pose !== mp) menta.dataset.pose = mp;
      lotus.forEach((el, i) => {
        const k = String(Math.floor(clamp((s - m0 - 1150 - i * 130) / 260, 0, 2)));
        if (el.dataset.k !== k) el.dataset.k = k;
      });
    }
    touch.classList.toggle('pop', s > m0 + 980 && s < m0 + 3000);

    /* ---------- Act VI: the fire shows him his fear, then keeps it ---------- */
    const f = s - STOPS.master[1];
    if (Math.abs(cx - STOPS.master[0]) < 2600) {
      const mp = f < -150 || (f > 700 && f < 1350) || (f > 2000 && f < 2650) ? '0' : f < 2000 ? '1' : '2';
      if (master.dataset.pose !== mp) master.dataset.pose = mp;
      const brave = smooth((f - 1500) / 750);
      const flick = still ? 0 : Math.sin(now / 90) * 0.006 + Math.sin(now / 310) * 0.012;
      const lit = smooth((ratX - 40750) / 450) * (1 - smooth((ratX - 41600) / 260));
      fear.style.opacity = lit.toFixed(3);
      const size = lerp(0.72 + 0.36 * smooth((f + 700) / 1300), 0.55, brave) + flick;
      fearCat.style.transform = `scale(${(size + flick).toFixed(4)},${size.toFixed(4)})`;
      fearCat.style.opacity = (0.8 * (1 - smooth((brave - 0.45) / 0.4))).toFixed(3);
      fearRat.style.transform = `scale(${(1.25 - 0.25 * brave + flick).toFixed(4)})`;
      fearRat.style.opacity = (0.75 * smooth((brave - 0.4) / 0.45)).toFixed(3);
      stone.style.setProperty('--turn', `${(f * 0.045).toFixed(2)}deg`);
      stone.style.setProperty('--gilt', smooth((f - 1900) / 700).toFixed(3));
    }
    fall.classList.toggle('pop', f > 1420 && f < 2650);

    /* ---------- Act VII: he asks, and the wind answers ---------- */
    const g = s - STOPS.guards[1];
    if (cx > STORM.x - 2600) {
      vortex.style.transform = `rotate(${(-s * 0.035 - (still ? 0 : now / 260)).toFixed(2)}deg)`;
      const beat = (now % 5300) / 5300;
      bolt.style.opacity = still ? '0' : (Math.max(0, 1 - beat * 9) * 0.85).toFixed(3);
      bolt.dataset.side = String(Math.floor(now / 5300) % 2);
      const power = smooth((g - 700) / 500) * (1 - smooth((g - 2000) / 500));
      rays.style.opacity = (power * 0.8).toFixed(3);
      rays.style.transform = `scale(${(0.7 + power * 0.3).toFixed(4)}) rotate(${(g * 0.012).toFixed(2)}deg)`;
      const gone = clamp((g - 1250) / 900, 0, 1);
      guards.classList.toggle('blown-off', gone > 0);
      tumble.style.transform = `translate(calc(var(--u) * ${(gone * gone * 1900 + gone * 200).toFixed(1)}),calc(var(--u) * ${(-gone * 620).toFixed(1)})) rotate(${(gone * 46).toFixed(2)}deg)`;
      atlas.style.opacity = (0.9 * (1 - smooth((ratX - 51500) / 1100))).toFixed(3);
    }
    face.classList.toggle('pop', g > 780 && g < 2150);

    /* ---------- Act VIII: under the roots ---------- */
    if (cx > ROOT.x - 2600) {
      const r = s - ROOT.at;
      const dug = smooth((r - 60) / 1150) * (1 - smooth((r - 1950) / 650));
      soil.style.setProperty('--r', (dug * 1500).toFixed(0));
      soil.style.visibility = dug > 0.002 ? '' : 'hidden';
      const rise = smooth((r - 1350) / 950);
      const swell = 1 + (narrow ? 0 : 0.2) * rise + (still ? 0 : Math.sin(now / 700) * 0.008);
      const gxTo = narrow ? 158 : 200;
      gold.style.setProperty('--lift', `translate(calc(var(--u) * ${(rise * gxTo).toFixed(1)}),calc(var(--u) * ${(rise * (HOME - (narrow ? 142 : 172) - HOLLOW.y) - Math.sin(rise * Math.PI) * 120).toFixed(1)})) scale(${swell.toFixed(4)})`);
      gold.style.setProperty('--roll', `${(rise * 360 - (1 - rise) * 20).toFixed(2)}deg`);
      gold.style.setProperty('--seen', smooth((r - 420) / 500).toFixed(3));
      gold.style.setProperty('--ray', (smooth((r - 800) / 600) * (1 - 0.65 * smooth((r - 2300) / 700))).toFixed(3));
      bloomEl.style.opacity = (smooth((r - 1000) / 900) * (1 - 0.3 * smooth((r - 2150) / 900))).toFixed(3);
      // the light draws back around the wheel, so the page below ends on clean paper
      bloomEl.style.setProperty('--wide', (1 - 0.77 * smooth((r - 2150) / 900)).toFixed(4));
      lastEl.classList.toggle('on', r > 2700);
    }

    /* ---------- words ---------- */
    for (const c of caps) {
      const wx = narrow ? c.nx : c.x;
      const wy = narrow ? c.ny : c.y;
      const ddx = wx - cx;
      const ddy = wy - cy;
      const on = Math.abs(ddx) < c.reach && Math.abs(ddy) < halfH - 20 / zoom && s >= c.span[0] && s <= c.span[1];
      const near = Math.abs(ddx) < c.reach + 700 && Math.abs(ddy) < halfH + 400;
      if (on !== c.on) {
        c.on = on;
        c.el.classList.toggle('on', on);
      }
      c.el.style.visibility = near ? 'visible' : 'hidden';
      if (near) {
        // while it is open, keep the whole box on screen
        const room = vw / 2 - c.w / 2 - 14;
        // the box keeps its size on screen however far back the camera stands
        const X = clamp(ddx * U * zoom, -room, room) / zoom;
        const drop = 0.12 * vh * (1 - zoom);
        const top = (clamp(ddy * U * zoom + drop, -vh / 2 + 74 + c.h / 2, Math.max(vh / 2 - 16 - c.h / 2, ddy * U * zoom)) - drop) / zoom;
        c.el.style.transform = `translate3d(${(vw / 2 + X - c.w / 2).toFixed(2)}px,${(vh / 2 + top - c.h / 2).toFixed(2)}px,0)${zoom < 0.9995 ? ` scale(${(1 / zoom).toFixed(4)})` : ''}`;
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
    shut();
    home.removeEventListener('pointerenter', onEnter);
    home.removeEventListener('pointerleave', onLeave);
    home.removeEventListener('focus', onFocus);
    home.removeEventListener('blur', shut);
    home.removeEventListener('click', onHome);
  };
}
