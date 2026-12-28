/**
 * The map of all eight acts. Everything lives in one big drawing measured in "u"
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

/* Act II */
export const DESK = 4900;
export const SEWER = 5700;
export const DARK: [number, number] = [7018, 9560];
export const QUILL: [number, number] = [10020, 11240];
export const CHUTE: [number, number] = [13200, 14660];

/* Act III */
export const PORT = 5500;
export const SHOP = 5650;
export const RISE: [number, number] = [17260, 18260];
export const FALL: [number, number] = [20500, 21600];

/* Act IV */
export const NIGHT = { x: 27340, y: SHOP - 1796, w: 5860, h: 1750 };
/** where the donkey waits, and where it stops */
export const MOUNT = 28200;
export const DISMOUNT = 31800;
export const BACK = 440; // height of the donkey's back
const LEAP_ON: [number, number] = [MOUNT - 330, MOUNT];
const LEAP_OFF: [number, number] = [DISMOUNT, DISMOUNT + 420];
export const DESCENT: [number, number] = [32500, 34100];

/* Act V */
export const OASIS = SHOP + 1000;
export const CLIMB: [number, number] = [37250, 38350];
export const HILL = OASIS - 400;

/* Act VI */
export const FORGE = { x: 40150, y: HILL - 697, w: 3000, h: 1125 };

/* Act VII */
export const CLIFF = HILL - 1000;
export const ASCENT: [number, number] = [43250, 44950];
export const STORM = { x: 45600, y: 3300, w: 4000, h: 3400 };
/** where the rock ends, and where he touches down again */
export const EDGE = 48320;
export const FLIGHT: [number, number] = [EDGE, 53000];

/* Act VIII */
export const HOME = CLIFF + 650;
/** where he digs, and the scroll distance at which he gets there */
export const ROOT = { x: 55750, at: 76050 };
export const HOLLOW = { x: ROOT.x + 180, y: HOME + 343 };

export const WELL = { x: 34100, y: OASIS - 697, w: 3000, h: 1125 };
export const MENTA_X = 35590;

/** Straight slope with softened ends, so he never hits a corner. */
const ramp = (t: number) => {
  const c = clamp(t, 0, 1);
  const e = 0.18; // softened share at each end
  const m = 1 / (1 - e);
  if (c < e) return (m * c * c) / (2 * e);
  if (c > 1 - e) return 1 - (m * (1 - c) * (1 - c)) / (2 * e);
  return m * (c - e / 2);
};

/** The line he flies: up on the wind first, then a long way down to the meadow. */
const glide = (t: number) => (HOME - CLIFF) * smooth(t) - 420 * Math.sin(Math.PI * clamp(t, 0, 1)) ** 2;

export const ground = (x: number) =>
  SHELF +
  (CASKS - SHELF) * smooth((x - GAP[0]) / (GAP[1] - GAP[0])) +
  (FLOOR - CASKS) * ramp((x - RAMP[0]) / (RAMP[1] - RAMP[0])) +
  (DESK - FLOOR) * ramp((x - QUILL[0]) / (QUILL[1] - QUILL[0])) +
  (SEWER - DESK) * ramp((x - CHUTE[0]) / (CHUTE[1] - CHUTE[0])) +
  (PORT - SEWER) * smooth((x - RISE[0]) / (RISE[1] - RISE[0])) +
  (SHOP - PORT) * smooth((x - FALL[0]) / (FALL[1] - FALL[0])) +
  (OASIS - SHOP) * ramp((x - DESCENT[0]) / (DESCENT[1] - DESCENT[0])) +
  (HILL - OASIS) * smooth((x - CLIMB[0]) / (CLIMB[1] - CLIMB[0])) +
  (CLIFF - HILL) * ramp((x - ASCENT[0]) / (ASCENT[1] - ASCENT[0])) +
  glide((x - FLIGHT[0]) / (FLIGHT[1] - FLIGHT[0]));

export const flying = (x: number) => x > FLIGHT[0] && x < FLIGHT[1] - 90;

/** Which leap he is in, if any: its two ends. */
export const leapAt = (x: number) => [LEAP_ON, LEAP_OFF].find(([a, b]) => x > a && x < b);
export const riding = (x: number) => x >= MOUNT && x <= DISMOUNT;

/** How far above the ground his feet are: leaping on, riding, leaping off. */
export const airborne = (x: number) => {
  if (riding(x)) return BACK;
  const leap = leapAt(x);
  if (!leap) return 0;
  const t = (x - leap[0]) / (leap[1] - leap[0]);
  return BACK * (leap === LEAP_ON ? t : 1 - t) + 4 * 150 * t * (1 - t);
};

/** The camera steps back while he crosses the salt, and again while he flies. */
export const zoomAt = (x: number) =>
  1 -
  0.34 * smooth((x - 27650) / 950) * (1 - smooth((x - 31750) / 850)) -
  0.34 * smooth((x - 48050) / 1100) * (1 - smooth((x - 51900) / 1100));

export const slope = (x: number) => Math.atan2(ground(x + 30) - ground(x - 30), 60);

export const groundPath = (from: number, to: number, step = 40) => {
  let d = '';
  for (let x = from; x <= to; x += step) d += `${d ? 'L' : 'M'}${x} ${ground(x).toFixed(1)}`;
  return d;
};

/* ---------- the journey: scroll distance -> camera and rat ---------- */

export const RAT_START = 240;
export const RAT_END = ROOT.x;
const WALK_FROM = 4650;

/** Places where he stops: [x, scroll at arrival, scroll at leaving]. */
export const STOPS = {
  eye: [7700, 12110, 12950],
  king: [11780, 16880, 18200],
  thieves: [19380, 24900, 25560],
  glass: [23150, 28700, 30100],
  menta: [35250, 44000, 47200],
  master: [41480, 54350, 57750],
  guards: [46900, 63950, 65950],
} as const;

const WALK: [number, number][] = [
  [WALK_FROM, RAT_START],
  [WALK_FROM + 260, RAT_START + 190],
];
for (const [x, arrive, leave] of Object.values(STOPS)) {
  WALK.push([arrive - 260, x - 190], [arrive, x], [leave, x], [leave + 260, x + 190]);
}
const WALK_TO = ROOT.at;
WALK.push([WALK_TO - 260, RAT_END - 190], [WALK_TO, RAT_END]);
export const LENGTH = WALK_TO + 3400;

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

const ratTrack = track(WALK.map((k) => k[0]), WALK.map((k) => k[1]));
export const ratAt = (s: number) => clamp(ratTrack(s), RAT_START, RAT_END);

export const CAT: [number, number] = [7960, 4650];

/** Moments when the camera leaves him to look at something: [from, in, out, to, x, y]. */
type Look = [number, number, number, number, number | null, number | null];
const LOOKS: { wide: Look[]; narrow: Look[] } = {
  wide: [
    [11500, 12150, 12900, 13500, 7960, 4900],
    [27900, 28700, 30000, 30700, 23420, 5290],
    [41300, 42900, 48900, 50100, null, 6420],
    [42900, 43900, 47200, 48000, 35500, 6420],
    [52700, 54100, 57750, 58700, 41750, null],
    [62700, 63800, 65950, 66800, 47150, null],
    [74900, 76100, 77700, 78600, 55960, HOME + 60],
    [77700, 78700, 1e9, 1e9, 55990, HOME - 285],
  ],
  narrow: [
    [11500, 12150, 12900, 13500, 7900, 4900],
    [16200, 16900, 18200, 18800, 11990, 4560],
    [27900, 28700, 30000, 30700, 23330, 5330],
    [42900, 43900, 47200, 48000, 35440, 6350],
    [52700, 54100, 57750, 58700, 41685, null],
    [62700, 63800, 65950, 66800, 47080, null],
    [74900, 76100, 77700, 78600, 55880, HOME + 20],
    [77700, 78700, 1e9, 1e9, 55880, HOME - 240],
  ],
};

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
  for (let s = WALK_FROM + 250; s <= LENGTH; s += 110) {
    const rx = ratAt(s);
    let x = rx + ahead;
    let y = -lift;
    for (let k = -4; k <= 4; k++) y += ground(rx + 60 + k * 70) / 9;
    for (const [a, b, c, d, lx, ly] of narrow ? LOOKS.narrow : LOOKS.wide) {
      const w = smooth((s - a) / (b - a)) * (d > 1e8 ? 1 : 1 - smooth((s - c) / (d - c)));
      if (lx !== null) x = lerp(x, lx, w);
      if (ly !== null) y = lerp(y, ly, w);
    }
    keys.push([s, x, y]);
  }
  const s = keys.map((k) => k[0]);
  return { x: track(s, keys.map((k) => k[1])), y: track(s, keys.map((k) => k[2])) };
};

export const cameraWide = buildCamera(false);
export const cameraNarrow = buildCamera(true);

/** Where he hurries: down the map, down the drain, and after the thieves. */
const HURRY = [
  [RAMP[0] - 40, RAMP[1] + 60],
  [CHUTE[0] + 60, CHUTE[1] + 80],
  [STOPS.thieves[0] + 60, 20750],
  [LEAP_ON[0] - 260, LEAP_ON[1]],
  [STOPS.guards[0] + 200, EDGE],
];
export const hurries = (x: number) => HURRY.some(([a, b]) => x > a && x < b);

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
  { id: 'cat', lines: ['On the other side,', 'something was already awake.'], at: [8500, 4560], narrow: [7900, 4310], reach: 640, span: [11900, 13500] },
  { id: 'king', lines: ['King Barnaby no longer hunted.', 'He listened.'], at: [11640, 4200], narrow: [11990, 3960], reach: 620, span: [15900, 18500] },
  { id: 'go', lines: ['“Go down to the sea,” he said.', '“Water always knows the way.”'], at: [12960, 4330], narrow: [11990, 5090], reach: 1100, span: [17480, 18900] },
  { id: 'afraid', lines: ['“And if I am afraid?”', '“Then go afraid.”'], at: [14060, 4640], narrow: [13900, 4500], reach: 560, span: [18960, 1e9] },
  { id: 'sewer', lines: ['Under the city, the water', 'talked the whole way.'], at: [15860, 5110], reach: 560 },
  { id: 'port', lines: ['The sea smelled of saffron', 'and of other people’s plans.'], at: [18900, 4700], reach: 520, span: [0, 24990] },
  { id: 'thieves', lines: ['They took his coin,', 'his crumbs and the map.'], at: [20640, 4960], narrow: [20400, 4400], reach: 1000, span: [25420, 27000] },
  { id: 'page', lines: ['Without the map, the page', 'was only a page.'], at: [21420, 4960], reach: 420, span: [27020, 1e9] },
  { id: 'shop', lines: ['An old glassblower gave him', 'a cloth, and no explanations.'], at: [22330, 4900], reach: 440 },
  { id: 'stain', lines: ['Every stain he lifted', 'let a little more light in.'], at: [23990, 4960], narrow: [23330, 5790], reach: 700, span: [29300, 30800] },
  { id: 'see', lines: ['He had lost the map.', 'He was learning to see.'], at: [24330, 4830], narrow: [24620, 4860], reach: 640, span: [31050, 1e9] },
  { id: 'heat', lines: ['The sun went down.', 'The heat did not.'], at: [25560, 4900], narrow: [25560, 4760], reach: 440 },
  { id: 'nobody', lines: ['Out here, nobody', 'had drawn a thing.'], at: [26860, 5930], narrow: [26860, 5930], reach: 420 },
  { id: 'donkey', lines: ['A donkey was going that way.', 'It never said which way.'], at: [28020, 4790], narrow: [28020, 4520], reach: 560 },
  { id: 'question', lines: ['The salt asked the same question', 'at every step.'], at: [29080, 5900], reach: 420 },
  { id: 'dinner', lines: ['On the third night', 'the horizon offered dinner.'], at: [29740, 4760], narrow: [29740, 4520], reach: 640 },
  { id: 'windy', lines: ['The wind had no advice.', 'It had only more wind.'], at: [30980, 5900], reach: 430 },
  { id: 'smelled', lines: ['Then the donkey stopped', 'and smelled mint.'], at: [31540, 4800], narrow: [31540, 4520], reach: 700, span: [39650, 41300] },
  { id: 'drip', lines: ['Down there, something', 'was dripping on purpose.'], at: [32930, 6150], narrow: [32760, 6120], reach: 460 },
  { id: 'green', lines: ['Under the salt,', 'the world was still green.'], at: [34800, 6060], narrow: [34740, 6080], reach: 480, span: [0, 43500] },
  { id: 'menta', lines: ['Her name was Guinneli.', 'She was counting leaves.'], at: [35870, 6120], narrow: [35440, 5990], reach: 640, span: [43600, 44600] },
  { id: 'water', lines: ['He told her about the wheel.', 'She told him about the water.'], at: [35870, 6120], narrow: [35440, 6860], reach: 640, span: [44700, 45400] },
  { id: 'season', lines: ['He stayed for a drink.', 'Then for a season.'], at: [35870, 6120], narrow: [35440, 6860], reach: 640, span: [45500, 46150] },
  { id: 'well', lines: ['“Go,” she said.', '“A well is not a house.”'], at: [35870, 6120], narrow: [35440, 6860], reach: 640, span: [46250, 46850] },
  { id: 'thirsty', lines: ['“And if I come back with nothing?”', '“Then come back thirsty.”'], at: [35870, 6120], narrow: [35440, 6860], reach: 760, span: [46950, 48300] },
  { id: 'lighter', lines: ['He left lighter,', 'and smelling of mint.'], at: [37900, 5880], narrow: [37800, 5760], reach: 520 },
  { id: 'door', lines: ['The door was not locked.', 'Doors like that never are.'], at: [38500, 5600], narrow: [38640, 5340], reach: 480 },
  { id: 'ask', lines: ['“What are you afraid of?”'], at: [41600, 5660], narrow: [41685, 6540], reach: 640, span: [54250, 54950] },
  { id: 'tell', lines: ['“That there is no cheese.”'], at: [41600, 5660], narrow: [41685, 6540], reach: 640, span: [55050, 55650] },
  { id: 'put', lines: ['“Good. Put that in.”'], at: [41600, 5660], narrow: [41685, 6540], reach: 640, span: [55750, 56250] },
  { id: 'kept', lines: ['The fire kept the fear', 'and gave him back the rest.'], at: [41600, 5660], narrow: [41685, 6540], reach: 640, span: [56350, 57000] },
  { id: 'up', lines: ['“Now go up,” said the Master.', '“Ask something bigger than me.”'], at: [41600, 5660], narrow: [41685, 6540], reach: 700, span: [57100, 58300] },
  { id: 'thin', lines: ['The higher he went,', 'the less the path explained.'], at: [44880, 5720], narrow: [44700, 5900], reach: 480 },
  { id: 'loud', lines: ['Up there, the sky', 'was thinking out loud.'], at: [45900, 4640], narrow: [45900, 4420], reach: 460, span: [0, 63300] },
  { id: 'halt', lines: ['“No map, no coin, no name.', 'What are you?”'], at: [47120, 4600], narrow: [47080, 5600], reach: 640, span: [63700, 64550] },
  { id: 'told', lines: ['He told the wind what he wanted.', 'The wind had wanted it too.'], at: [47120, 4560], narrow: [47080, 5600], reach: 700, span: [64750, 66350] },
  { id: 'above', lines: ['From up here, the salt', 'was only a page,'], at: [49950, 4420], narrow: [49950, 4300], reach: 560 },
  { id: 'line', lines: ['and the road was one line,', 'drawn by somebody small.'], at: [51380, 4740], narrow: [51330, 4500], reach: 560 },
  { id: 'house', lines: ['Nobody had moved the house.', 'It only looked smaller.'], at: [54980, HOME - 560], narrow: [54950, HOME - 640], reach: 430, span: [0, 75700] },
  { id: 'under', lines: ['It had been under him all along.', 'He had been too small to see it.'], at: [55400, HOME + 330], narrow: [55880, HOME + 640], reach: 700, span: [76500, 77650] },
  { id: 'taste', lines: ['It tasted like the road.'], at: [55560, HOME - 560], narrow: [55880, HOME - 690], reach: 700, span: [78550, 1e9] },
];
