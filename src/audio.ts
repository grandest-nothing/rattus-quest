/*
  Sound for Rattus Quest.
  - A quiet lute loop under the story, started by the visitor (browsers do not allow sound before a click).
  - Small sounds for the things you can touch: slices, pills, cards, dragging, links, scrolling, captions.
  Files live in public/audio. The Sound button at the top right turns it all on and off, and remembers the choice.
*/
const KEY = 'rq-sound';
const MUSIC_LEVEL = 0.55;
const SFX_LEVEL = 0.9;
const XFADE = 3; // seconds of overlap when the music loops round

const EFFECTS = [
  'hover-tick', 'pick-slice', 'slice-fly', 'slice-land', 'slice-return', 'chip-pop', 'chip-remove',
  'card-open', 'card-close', 'grab', 'drop', 'wheel-shimmer', 'footer-chime', 'sound-on', 'sound-off',
  'quill-scratch', 'icon-click', 'squeak', 'back-to-surface', 'thunder',
];
const LONG = ['music-lute-loop', 'scroll-rustle-loop'];

const Ctor: typeof AudioContext | undefined =
  window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

let ctx: AudioContext | null = null;
let master: GainNode;
let musicBus: GainNode;
let sfxBus: GainNode;
let rustleGain: GainNode | null = null;
let wanted = false; // the visitor wants sound
let starting = false;
let musicTimer = 0;
let musicSources: AudioBufferSourceNode[] = [];
const buffers = new Map<string, AudioBuffer>();
const loading = new Map<string, Promise<void>>();

const store = {
  get: () => {
    try {
      return window.localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set: (v: string) => {
    try {
      window.localStorage.setItem(KEY, v);
    } catch {
      /* private mode */
    }
  },
};

const load = (name: string) => {
  const have = loading.get(name);
  if (have) return have;
  const p = (async () => {
    if (!ctx) return;
    try {
      const res = await fetch(`audio/${name}.mp3`);
      if (!res.ok) return;
      buffers.set(name, await ctx.decodeAudioData(await res.arrayBuffer()));
    } catch {
      /* a missing file just stays silent */
    }
  })();
  loading.set(name, p);
  return p;
};

const play = (name: string, gain = 1, delay = 0, vary = 0.03, force = false) => {
  if (!ctx || (!wanted && !force)) return;
  const b = buffers.get(name);
  if (!b) return;
  const src = ctx.createBufferSource();
  src.buffer = b;
  src.playbackRate.value = 1 + (Math.random() * 2 - 1) * vary;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(g);
  g.connect(sfxBus);
  src.start(ctx.currentTime + delay);
};

const curve = (up: boolean) => {
  const n = 64;
  const a = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1);
    a[i] = up ? Math.sin((x * Math.PI) / 2) : Math.cos((x * Math.PI) / 2);
  }
  return a;
};
const FADE_IN = curve(true);
const FADE_OUT = curve(false);

/* The loop plays one copy after another, each fading out as the next fades in, so there is never a gap. */
const runMusic = (when: number) => {
  if (!ctx || !wanted) return;
  const buf = buffers.get('music-lute-loop');
  if (!buf) return;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const g = ctx.createGain();
  src.connect(g);
  g.connect(musicBus);
  const end = when + buf.duration;
  g.gain.setValueAtTime(0, when);
  g.gain.setValueCurveAtTime(FADE_IN, when, XFADE);
  g.gain.setValueCurveAtTime(FADE_OUT, end - XFADE, XFADE);
  src.start(when);
  src.stop(end + 0.1);
  musicSources.push(src);
  src.onended = () => {
    musicSources = musicSources.filter((s) => s !== src);
  };
  const wait = Math.max(0, end - XFADE - ctx.currentTime - 1.5) * 1000;
  musicTimer = window.setTimeout(() => runMusic(end - XFADE), wait);
};

const startRustle = () => {
  if (!ctx || rustleGain) return;
  const buf = buffers.get('scroll-rustle-loop');
  if (!buf) return;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  rustleGain = ctx.createGain();
  rustleGain.gain.value = 0;
  src.connect(rustleGain);
  rustleGain.connect(sfxBus);
  src.start();
};

const button = document.createElement('button');

const paint = () => {
  button.setAttribute('aria-pressed', String(wanted));
  button.setAttribute('aria-label', wanted ? 'Turn sound off' : 'Turn sound on');
  button.title = wanted ? 'Sound on' : 'Turn sound on';
};

const enable = async () => {
  if (!Ctor || starting) return;
  starting = true;
  wanted = true;
  store.set('on');
  paint();
  if (!ctx) {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 1;
    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    sfxBus = ctx.createGain();
    sfxBus.gain.value = SFX_LEVEL;
    musicBus.connect(master);
    sfxBus.connect(master);
    master.connect(ctx.destination);
  }
  try {
    await ctx.resume();
  } catch {
    /* ignored */
  }
  await Promise.all([load('sound-on'), load('music-lute-loop'), load('scroll-rustle-loop')]);
  starting = false;
  if (!wanted) return;
  play('sound-on', 1, 0, 0, true);
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setTargetAtTime(MUSIC_LEVEL, ctx.currentTime, 0.4);
  window.clearTimeout(musicTimer);
  runMusic(ctx.currentTime + 0.4);
  startRustle();
  for (const n of EFFECTS) void load(n);
};

const disable = () => {
  wanted = false;
  store.set('off');
  paint();
  if (!ctx) return;
  play('sound-off', 1, 0, 0, true);
  window.clearTimeout(musicTimer);
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  const stale = musicSources;
  musicSources = [];
  window.setTimeout(() => {
    for (const s of stale) {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    }
  }, 1500);
  if (rustleGain) rustleGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
};

/* the button */
const style = document.createElement('style');
style.textContent = `
.rq-sound {
  position: fixed;
  top: 14px;
  right: 16px;
  z-index: 1000;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 12px;
  border: 1px solid rgba(244, 196, 48, 0.55);
  border-radius: 999px;
  background: rgba(18, 15, 11, 0.8);
  color: #f4c430;
  font-family: 'Almendra', serif;
  font-size: 15px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.25s, transform 0.25s;
}
.rq-sound:hover,
.rq-sound:focus-visible {
  background: rgba(40, 32, 20, 0.92);
  outline: none;
  transform: scale(1.05);
}
.rq-sound svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.rq-sound .waves { display: none; }
.rq-sound[aria-pressed='true'] .waves { display: inline; }
.rq-sound[aria-pressed='true'] .slash { display: none; }
.rq-sound[aria-pressed='true'] span { display: none; }
.rq-sound[aria-pressed='true'] { padding: 0 10px; }
.rq-sound.fresh { animation: rq-pulse 2.4s ease-in-out infinite; }
@keyframes rq-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(244, 196, 48, 0.45); }
  50% { box-shadow: 0 0 0 9px rgba(244, 196, 48, 0); }
}
@media (prefers-reduced-motion: reduce) { .rq-sound.fresh { animation: none; } }
`;
document.head.appendChild(style);

button.type = 'button';
button.className = 'rq-sound' + (store.get() === null ? ' fresh' : '');
button.innerHTML =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="waves" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="slash" d="M16 9.5l5 5M21 9.5l-5 5"/></svg><span>Sound</span>';
document.body.appendChild(button);
wanted = store.get() === 'on';
paint();
wanted = false; // nothing plays until the first click

button.addEventListener('click', () => {
  button.classList.remove('fresh');
  if (!ctx || (!wanted && !starting)) void enable();
  else if (wanted) disable();
});

if (store.get() === 'on') {
  // sound was on last time: wake it with the first click or key press anywhere
  const wake = (e: Event) => {
    if ((e.target as Element | null)?.closest?.('.rq-sound')) return;
    window.removeEventListener('pointerdown', wake, true);
    window.removeEventListener('keydown', wake, true);
    button.classList.remove('fresh');
    void enable();
  };
  window.addEventListener('pointerdown', wake, true);
  window.addEventListener('keydown', wake, true);
}

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) void ctx.suspend();
  else if (wanted) void ctx.resume();
});

/* scrolling: a faint paper rustle that follows how fast the page moves */
let lastY = window.scrollY;
let lastT = performance.now();
let speed = 0;
let lastScroll = 0;
window.addEventListener(
  'scroll',
  () => {
    const now = performance.now();
    const dy = Math.abs(window.scrollY - lastY);
    const v = dy / Math.max(8, now - lastT);
    speed = speed * 0.6 + v * 0.4;
    lastY = window.scrollY;
    lastT = now;
    lastScroll = now;
  },
  { passive: true },
);
window.setInterval(() => {
  if (!ctx || !wanted || !rustleGain) return;
  const idle = performance.now() - lastScroll > 180;
  if (idle) speed = 0;
  const target = idle ? 0 : Math.min(1, speed / 3) * 0.8;
  rustleGain.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
}, 90);

/* hovering things that can be touched */
let lastHover: Element | null = null;
let lastHoverAt = 0;
document.addEventListener(
  'pointerover',
  (e) => {
    if ((e as PointerEvent).pointerType === 'touch') return;
    const t = (e.target as Element | null)?.closest?.('.fx-hit:not(.sel), .fx-chip, .fx-creator a, .rq-sound');
    if (!t || t === lastHover) return;
    lastHover = t;
    const now = performance.now();
    if (now - lastHoverAt < 70) return;
    lastHoverAt = now;
    play('hover-tick', 0.9, 0, 0.06);
  },
  true,
);
document.addEventListener('pointerout', (e) => {
  const t = (e.target as Element | null)?.closest?.('.fx-hit, .fx-chip, .fx-creator a, .rq-sound');
  if (t && t === lastHover) lastHover = null;
});

/* clicks on links and the pill */
document.addEventListener('click', (e) => {
  const el = e.target as Element | null;
  if (el?.closest?.('.fx-creator a')) play('icon-click');
  const b = el?.closest?.('button, a, [role="button"]');
  if (b && !b.classList.contains('rq-sound') && /back to surface/i.test(b.textContent || '')) play('back-to-surface');
});

/* dragging a slice */
let holding = false;
window.addEventListener(
  'pointerdown',
  (e) => {
    if ((e.target as Element | null)?.closest?.('.fx-piece')) {
      holding = true;
      play('grab', 1, 0, 0.05);
    }
  },
  true,
);
window.addEventListener(
  'pointerup',
  () => {
    if (!holding) return;
    holding = false;
    play('drop', 1, 0, 0.05);
  },
  true,
);

/* captions opening, and the hover card */
let lastQuill = 0;
let lastThunder = -1e9;
new MutationObserver((list) => {
  for (const m of list) {
    const t = m.target as HTMLElement;
    if (!t.classList) continue;
    const was = (m.oldValue || '').split(/\s+/).includes('on');
    const is = t.classList.contains('on');
    if (is === was) continue;
    if (t.id && t.id.startsWith('cap-') && is) {
      const now = performance.now();
      if (now - lastQuill > 350) {
        lastQuill = now;
        play('quill-scratch', 0.6, 0.2, 0.05);
      }
      // the sky thinking out loud: thunder
      if (t.id === 'cap-loud' && now - lastThunder > 6000) {
        lastThunder = now;
        play('thunder', 0.8, 0.15, 0.02);
      }
    } else if (t.classList.contains('fx-card')) {
      play(is ? 'card-open' : 'card-close', 1, 0, 0.04);
    }
  }
}).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true, attributeOldValue: true });

/* slices taken out of the wheel, and put back */
let chips = 0;
let shimmered = false;
const watchPicks = () => {
  const picks = document.querySelector('.fx-picks');
  if (!picks) return false;
  new MutationObserver(() => {
    const n = picks.querySelectorAll('.fx-chip').length;
    if (n > chips) {
      play('pick-slice');
      play('slice-fly', 0.9, 0.12);
      play('chip-pop', 0.9, 0.35);
      play('slice-land', 1, 1.0);
      if (!shimmered) {
        shimmered = true;
        play('wheel-shimmer', 0.9, 0.9, 0);
      }
      if (n === 10) play('squeak', 1, 1.5, 0.02);
    } else if (n < chips) {
      play('slice-return', 1, 0, 0.03);
      play('chip-remove', 0.9, 0.05);
    }
    chips = n;
  }).observe(picks, { childList: true });
  return true;
};

/* the footer coming into view */
let chimed = false;
const watchFooter = () => {
  const host = document.getElementById('after-story');
  if (!host) return false;
  new IntersectionObserver(
    (entries) => {
      if (!chimed && entries[0].isIntersecting) {
        chimed = true;
        play('footer-chime', 1, 0.3, 0);
      }
    },
    { threshold: 0.4 },
  ).observe(host);
  return true;
};

const waitFor = (fn: () => boolean) => {
  if (fn()) return;
  const timer = window.setInterval(() => {
    if (fn()) window.clearInterval(timer);
  }, 150);
};
waitFor(watchPicks);
waitFor(watchFooter);

void LONG;
