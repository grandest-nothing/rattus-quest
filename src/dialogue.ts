import { CAPTIONS, cameraWide, LENGTH } from './world';

/*
  The well, the forge and the Voice of the Wind: their words play as a list. Each line opens in turn,
  stays long enough to be read, rolls up, and only then does the next one open. Nothing is skipped,
  even on a fast scroll, and scrolling back plays the lines in reverse.
*/
type Scene = { ids: string[]; starts: number[]; end: number };

/** First scroll distance at which the camera has come within `lead` of a caption's place. */
const reached = (x: number, lead: number, from: number) => {
  for (let s = from; s < LENGTH; s += 10) if (cameraWide.x(s) >= x - lead) return s;
  return LENGTH;
};

const LOUD = Math.min(reached(45900, 560, 58000), 63400);
const THIN = Math.min(reached(44880, 1300, 58000), LOUD - 300);

const SCENES: Scene[] = [
  { ids: ['menta', 'water', 'season', 'well', 'thirsty'], starts: [43600, 44700, 45500, 46250, 46950], end: 48300 },
  { ids: ['ask', 'tell', 'put', 'kept', 'up'], starts: [54250, 55050, 55750, 56350, 57100], end: 58300 },
  { ids: ['thin', 'loud', 'halt', 'told'], starts: [THIN, LOUD, 63700, 64750], end: 66400 },
];

const OPEN_MS = 1500; // the box unrolls and the lines slide in
const CHAR_MS = 30; // reading time for each character
const MAX_MS = 5200;
const GAP_MS = 650; // let the old box roll up before the next one opens

// the engine must never open these by itself
for (const sc of SCENES) {
  for (const id of sc.ids) {
    const c = CAPTIONS.find((k) => k.id === id);
    if (c) c.span = [-2, -1];
  }
}

type State = { cur: number; last: number; openedAt: number; readyAt: number; started: boolean };
const state: State[] = SCENES.map(() => ({ cur: -1, last: -1, openedAt: 0, readyAt: 0, started: false }));

const hold = SCENES.map((sc) =>
  sc.ids.map((id) => {
    const c = CAPTIONS.find((k) => k.id === id);
    const n = c ? c.lines.join(' ').length : 40;
    return Math.min(MAX_MS, OPEN_MS + n * CHAR_MS);
  }),
);

const el = (id: string) => document.getElementById(`cap-${id}`);
const show = (sc: Scene, i: number, on: boolean) => el(sc.ids[i])?.classList.toggle('on', on);

const target = (sc: Scene, s: number) => {
  let t = -1;
  for (let i = 0; i < sc.starts.length; i++) if (s >= sc.starts[i]) t = i;
  return t;
};

const frame = (now: number) => {
  requestAnimationFrame(frame);
  if (!el(SCENES[0].ids[0])) return; // the page is not drawn yet
  const w = document.documentElement.clientWidth || window.innerWidth;
  const U = Math.min(window.innerHeight / 1000, w / 700);
  const s = window.scrollY / U;

  SCENES.forEach((sc, k) => {
    const st = state[k];
    const t = target(sc, s);

    if (!st.started) {
      st.started = true;
      st.last = t - 1; // a reader who arrives mid-scene starts from the line they are at
    }

    // far outside the scene: close at once
    const above = s < sc.starts[0] - 700;
    const below = s > sc.end + 300;
    if (above || below) {
      if (st.cur >= 0) {
        show(sc, st.cur, false);
        st.cur = -1;
      }
      st.last = above ? -1 : sc.ids.length - 1;
      st.readyAt = 0;
      return;
    }

    if (st.cur >= 0) {
      if (t === st.cur) return; // still the line for this place
      if (now - st.openedAt < hold[k][st.cur]) return; // still being read
      show(sc, st.cur, false);
      st.cur = -1;
      st.readyAt = now + GAP_MS;
      return;
    }

    if (now < st.readyAt) return;
    if (t < 0) {
      st.last = -1;
      return;
    }
    const next = st.last < 0 ? 0 : st.last === t ? t : st.last + Math.sign(t - st.last);
    st.last = next;
    st.cur = next;
    st.openedAt = now;
    show(sc, next, true);
  });
};

requestAnimationFrame(frame);
