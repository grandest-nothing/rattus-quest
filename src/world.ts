/**
 * The map of Act I. Everything lives in one big drawing measured in "u"
 * (1000u = one desktop screen height). The camera glides over it; nothing cuts.
 */

export const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- the ground Sir Rattus walks on ---------- */

export const SHELF = 4500;
export const CASKS = 4840;
export const FLOOR = 5320;

export const GAP: [number, number] = [1600, 2560];
export const RAMP: [number, number] = [4080, 5460];

/** Straight slope with softened ends, so he never hits a corner. */
const ramp = (t: number) => {
  const c = clamp(t, 0, 1);
  const e = 0.18; // softened share at each end
  const m = 1 / (1 - e);
  if (c < e) return (m * c * c) / (2 * e);
  if (c > 1 - e) return 1 - (m * (1 - c) * (1 - c)) / (2 * e);
  return m * (c - e / 2);
};

export const ground = (x: number) =>
  SHELF +
  (CASKS - SHELF) * smooth((x - GAP[0]) / (GAP[1] - GAP[0])) +
  (FLOOR - CASKS) * ramp((x - RAMP[0]) / (RAMP[1] - RAMP[0]));

export const slope = (x: number) => Math.atan2(ground(x + 30) - ground(x - 30), 60);

export const groundPath = (from: number, to: number, step = 40) => {
  let d = '';
  for (let x = from; x <= to; x += step) d += `${d ? 'L' : 'M'}${x} ${ground(x).toFixed(1)}`;
  return d;
};

/* ---------- the journey: scroll distance -> camera and rat ---------- */

export const RAT_START = 240;
export const RAT_END = 7120;
const WALK_FROM = 4650;
const WALK_TO = WALK_FROM + (RAT_END - RAT_START);
export const LENGTH = WALK_TO + 1000;

type Key = [s: number, x: number, y: number];

/** Smooth interpolation that never overshoots (monotone cubic). */
const track = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d = ys.slice(1).map((y, i) => (y - ys[i]) / (xs[i + 1] - xs[i]));
  const m = ys.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const a = d[i - 1];
    const b = d[i];
    if (a * b <= 0) return 0;
    const h0 = xs[i] - xs[i - 1];
    const h1 = xs[i + 1] - xs[i];
    return (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
  });
  return (s: number) => {
    if (s <= xs[0]) return ys[0];
    if (s >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (s > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (s - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      ys[i] * (2 * t3 - 3 * t2 + 1) +
      m[i] * h * (t3 - 2 * t2 + t) +
      ys[i + 1] * (3 * t2 - 2 * t3) +
      m[i + 1] * h * (t3 - t2)
    );
  };
};

export const CAT: [number, number] = [8060, 4960];

const buildCamera = (narrow: boolean) => {
  const ahead = narrow ? 30 : 210;
  const lift = narrow ? 320 : 325;
  const keys: Key[] = [
    [0, 0, 0],
    [1350, 0, narrow ? 1240 : 1235],
    [1800, 0, narrow ? 1330 : 1360],
    [3000, 0, 2990],
    [3500, 0, 3060],
    [4050, narrow ? 60 : 130, 3560],
    [4300, narrow ? 90 : 190, 3640],
  ];
  for (let s = WALK_FROM + 250; s <= WALK_TO - 500; s += 160) {
    const x = RAT_START + (s - WALK_FROM);
    let g = 0;
    for (let k = -4; k <= 4; k++) g += ground(x + 60 + k * 70) / 9;
    keys.push([s, x + ahead, g - lift]);
  }
  keys.push([LENGTH - 150, CAT[0], CAT[1] + 20]);
  keys.push([LENGTH, CAT[0], CAT[1] + 20]);
  const s = keys.map((k) => k[0]);
  return { x: track(s, keys.map((k) => k[1])), y: track(s, keys.map((k) => k[2])) };
};

export const cameraWide = buildCamera(false);
export const cameraNarrow = buildCamera(true);

export const ratAt = (s: number) => RAT_START + clamp(s - WALK_FROM, 0, RAT_END - RAT_START);

/** He hurries down the unrolled map; everywhere else he keeps his own pace. */
export const hurries = (x: number) => x > RAMP[0] - 40 && x < RAMP[1] + 60;

/* ---------- the words ---------- */

export type Caption = {
  id: string;
  lines: string[];
  at: [number, number];
  /** position on narrow screens, when it differs */
  narrow?: [number, number];
  /** how far from the camera it stays open */
  reach?: number;
  /** only open between these scroll distances */
  span?: [number, number];
};

export const CAPTIONS: Caption[] = [
  { id: 'lamp', lines: ['Florence slept. In one cellar,', 'someone had left a lamp burning.'], at: [470, 1690], narrow: [0, 1840], reach: 600 },
  { id: 'wheel', lines: ['A golden wheel, turning,', 'always one step ahead.'], at: [400, 2650], narrow: [90, 2560], reach: 600 },
  { id: 'book', lines: ['He slept in a book of remedies', 'and dreamed of the one cure', 'it did not list.'], at: [-400, 3350], narrow: [-40, 3370], reach: 440 },
  { id: 'eye', lines: ['Then something shone.'], at: [610, 3560], narrow: [120, 3770], reach: 520, span: [4020, 4720] },
  { id: 'shelf', lines: ['Sir Rattus was small.', 'His question was not.'], at: [1010, 3800] },
  { id: 'gap', lines: ['What if a dream', 'had an address?'], at: [2130, 4130], narrow: [2130, 4040] },
  { id: 'casks', lines: ['The light touched an old map,', 'and the map touched the floor.'], at: [3560, 4080] },
  { id: 'ramp', lines: ['He had meant to read it.', 'He ran it instead.'], at: [4870, 4440] },
  { id: 'floor', lines: ['The drawing ended', 'where the dark began.'], at: [6240, 4600] },
  { id: 'cat', lines: ['On the other side,', 'something was already awake.'], at: [8060, 4570], narrow: [8060, 4600], reach: 460 },
];
