import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { startJourney } from './engine';
import { Boil, Panel, Place, Prop, hatch, ring, seeded } from './Ink';
import { CAPTIONS, CASKS, CAT, FLOOR, GAP, RAMP, SHELF, ground, groundPath } from './world';

const u = (n: number) => `calc(var(--u) * ${n})`;

/* Cheese in the night sky: which piece, x, y (share of half screen), size, depth, speed, turn */
const CHEESE: number[][] = [
  [0, -0.78, -0.56, 250, 0.62, 9, -8],
  [2, 0.8, -0.62, 215, 0.5, 7, 10],
  [1, 0.62, 0.56, 235, 0.75, 11, 6],
  [4, -0.62, 0.62, 215, 0.7, 8, -12],
  [3, -1.02, 0.08, 150, 0.4, 6, 14],
  [5, 0.1, -0.76, 110, 0.32, 5, 0],
  [5, 1.02, 0.06, 105, 0.36, 6, 24],
  [1, -0.46, 0.84, 90, 0.3, 5, 30],
];
/* Circles: x, y, radius, depth, speed, style (0 line, 1 gold, 2 dotted) */
const CIRCLES: number[][] = [
  [-0.42, -0.72, 58, 0.36, 6, 0],
  [0.36, -0.44, 26, 0.45, 8, 1],
  [0.98, -0.28, 88, 0.3, 5, 2],
  [-0.9, -0.2, 30, 0.5, 9, 1],
  [-0.98, 0.72, 74, 0.34, 6, 0],
  [0.3, 0.74, 46, 0.4, 7, 2],
  [0.9, 0.82, 34, 0.55, 9, 0],
  [-0.4, 0.44, 15, 0.5, 8, 1],
  [0.66, 0.16, 14, 0.42, 7, 0],
  [-0.12, -0.5, 12, 0.6, 10, 1],
];

const Hero: React.FC = () => (
  <>
    <div className="lantern" aria-hidden="true">
      <img src="/art/map.webp" alt="" />
    </div>
    <div className="sky" aria-hidden="true">
      {CIRCLES.map(([x, y, r, d, sp, kind], i) => (
        <svg
          key={i}
          className={`cloud ring k${kind}`}
          data-drift={`${x},${y},${d},${sp},${i * 1.7},0,${r}`}
          viewBox={`${-r * 1.15} ${-r * 1.15} ${r * 2.3} ${r * 2.3}`}
          style={{ width: u(r * 2.3), height: u(r * 2.3) }}
        >
          <Boil paths={ring(r, i + 3)} />
          {kind === 0 && r > 40 && <Boil paths={ring(r * 0.72, i + 40)} />}
        </svg>
      ))}
      {CHEESE.map(([n, x, y, w, d, sp, r], i) => (
        <img
          key={i}
          className="cloud"
          src={`/art/cheese-${n}.webp`}
          alt=""
          data-drift={`${x},${y},${d},${sp},${i * 2.1 + 1},${r},${w}`}
          style={{ width: u(w), opacity: 0.55 + d * 0.6 }}
        />
      ))}
    </div>
    <div className="hero">
      <h1>Rattus Quest</h1>
      <div className="hint" aria-hidden="true">
        <svg viewBox="0 0 48 58" width="30" height="36">
          <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <g className="hint-eye">
              <path d="M4 17C12 6 35 5 44 17C35 28 13 28 4 17Z" />
              <circle cx="24" cy="17" r="6.4" />
              <circle cx="24" cy="17" r="2" fill="currentColor" />
            </g>
            <path d="M24 34V53M16 45.500L24 54L32 45.500" />
          </g>
        </svg>
      </div>
    </div>
  </>
);

const Night: React.FC = () => {
  const edge = useMemo(() => hatch(6000, 380, 'down', 11), []);
  const soil = useMemo(() => {
    const r = seeded(5);
    let d = '';
    for (let i = 0; i < 210; i++) {
      const x = 300 + r() * 2400;
      const y = 20 + r() * 540;
      const l = 14 + r() * 46;
      d += `M${x.toFixed(0)} ${y.toFixed(0)}l${l.toFixed(0)} ${(r() * 8 - 4).toFixed(0)}`;
    }
    return d;
  }, []);
  return (
    <>
      <Place x={-3000} y={-1600} w={6000} h={3860} z={0} className="ink" />
      <Place x={-3000} y={2258} w={6000} h={400} z={0}>
        <svg className="over" viewBox="0 0 6000 400" aria-hidden="true">
          <path d={edge} fill="var(--ink)" />
        </svg>
      </Place>
      <Place x={-1500} y={1780} w={3000} h={600} z={1}>
        <svg className="over" viewBox="0 0 3000 600" aria-hidden="true">
          <path d={soil} stroke="#5c4226" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.55" />
        </svg>
      </Place>
      <Place x={-850} y={820} w={1700} h={957} z={2} small={0.74} className="villa">
        <img className="fit" src="/art/villa.webp" alt="" />
      </Place>
      {/* lamplight falls from the grate and leads down into the cellar */}
      <Place x={-360} y={1690} w={760} h={960} z={1} className="beam">
        <svg className="over" viewBox="0 0 760 960" aria-hidden="true">
          <defs>
            <linearGradient id="bm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eaa63a" stopOpacity="0.7" />
              <stop offset="1" stopColor="#f4c430" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M330 0H420L700 960H60Z" fill="url(#bm)" />
          <path d="M345 60L170 800M362 90L300 860M388 70L420 900M404 60L560 820" stroke="#0e0d0b" strokeWidth="4" fill="none" strokeDasharray="90 60 30 44" opacity="0.5" />
        </svg>
      </Place>
      <Place x={-450} y={800} w={900} h={200} z={3} className="act wide-only">
        <ActTitle />
      </Place>
      <Place x={-340} y={785} w={680} h={260} z={3} className="act narrow-only">
        <ActTitle />
      </Place>
    </>
  );
};

const ActTitle: React.FC = () => (
  <>
    <span>Act I</span>
    <strong>The Pantry Cellar</strong>
  </>
);

const Sleeper: React.FC = () => {
  const bubbles = useMemo(() => [ring(19, 21), ring(12, 22), ring(7, 23)], []);
  return (
    <>
      <Panel x={-640} y={2660} w={1280} h={720} small={0.56} z={3} img="sleep" crop={[0, 0.13, 1, 0.88]} seed={3} />
      <Place x={-790} y={2520} w={390} h={390} z={5} small={0.74} className="dream wide-only">
        <Dream />
      </Place>
      <Place x={-345} y={2575} w={300} h={300} z={5} small={0.8} className="dream narrow-only">
        <Dream />
      </Place>
      <Place x={-420} y={2830} w={420} h={130} z={5} className="wide-only">
        <svg className="over ringy" viewBox="0 0 420 130" aria-hidden="true">
          {[[46, 24], [120, 60], [180, 84]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <Boil paths={bubbles[i]} />
            </g>
          ))}
        </svg>
      </Place>
      <Panel x={370} y={3080} w={440} h={350} z={5} small={0.6} img="nose" crop={[0.3, 0.16, 1, 0.9]} seed={9} lean={[-8, 10, 4, -12, 10, 6, 2, -6]} className="nose-inset" />
      {/* the moment he wakes: one long strip, a closed eye and an open one */}
      <Place x={-330} y={3520} w={820} h={300} z={6} small={0.8} id="eye">
        <svg className="over" viewBox="0 0 820 300" aria-hidden="true">
          <defs>
            <clipPath id="strip"><path d="M8 34L806 6L792 274L26 292Z" /></clipPath>
          </defs>
          <g clipPath="url(#strip)">
            <image className="shut" href="/art/shut.webp" x="-5" y="-60" width="830" height="426" />
            <image className="wide" href="/art/eye.webp" x="-5" y="-60" width="830" height="426" />
          </g>
          <g fill="none" stroke="var(--line)" strokeWidth="6" strokeLinejoin="round">
            <Boil paths={['M8 34L400 22L806 6L798 140L792 274L420 285L26 292L15 160Z', 'M10 32L390 18L804 8L801 144L791 276L410 282L24 290L19 150Z', 'M7 35L410 20L807 5L796 136L794 273L430 287L27 293L14 166Z']} />
          </g>
        </svg>
      </Place>
    </>
  );
};

const Dream: React.FC = () => (
  <>
    <div className="dream-disc"><img src="/art/wheel.webp" alt="" /></div>
    <svg className="over ringy" viewBox="-200 -200 400 400" aria-hidden="true"><Boil paths={ring(192, 31, 0.03)} /></svg>
  </>
);

const Route: React.FC<{ from: number; to: number; gold?: boolean; z?: number }> = ({ from, to, gold, z = 4 }) => {
  const y0 = ground(from) - 100;
  const h = ground(to) - y0 + 100;
  const d = groundPath(from, to, 20);
  const id = `r${from}`;
  return (
    <Place x={from} y={y0} w={to - from} h={h} z={z}>
      <svg className="over" viewBox={`${from} ${y0} ${to - from} ${h}`} aria-hidden="true">
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x={from - 50} y={y0 - 50} width={to - from + 100} height={h + 100}>
            <path data-route={`${from},${to}`} d={d} stroke="#fff" strokeWidth="60" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset="1" />
          </mask>
        </defs>
        <path d={d} mask={`url(#${id})`} transform="translate(0 8)" stroke={gold ? '#d99a1c' : 'var(--line)'} strokeWidth={gold ? 11 : 7} strokeDasharray="30 20" strokeLinecap="round" fill="none" />
      </svg>
    </Place>
  );
};

const RAMP_W = RAMP[1] - RAMP[0];
const RAMP_H = FLOOR - CASKS;

const Cellar: React.FC = () => {
  const dark = useMemo(() => hatch(3600, 640, 'left', 17), []);
  return (
    <>
      {/* the shelf */}
      <Panel x={90} y={SHELF - 735} w={1500} h={788} z={3} img="shelf" crop={[0, 0.18, 1, 0.88]} seed={13} />
      <Prop img="book" x={70} y={SHELF - 470} w={225} h={520} z={12} />
      <Prop img="cork" x={330} y={SHELF + 18} w={84} h={64} z={12} depth={1.05} />
      <Prop img="stack" x={1330} y={SHELF - 20} w={330} h={204} z={12} depth={1.12} />

      {/* bare paper: he follows an inked route to the next drawing */}
      <Route from={GAP[0] - 40} to={GAP[1] + 40} />
      <Prop img="cheese-5" x={1960} y={4860} w={130} h={115} z={2} turn={-10} />

      {/* the casks */}
      <Panel x={2570} y={CASKS - 785} w={1330} h={870} z={3} img="casks" crop={[0, 0, 1, 0.872]} seed={19} lean={[-6, -8, 6, 12, -8, 2, 10, -6]} />
      <Prop img="candle" x={2610} y={CASKS - 60} w={190} h={245} z={12} depth={1.1} />
      <Prop img="bottle" x={3740} y={CASKS - 240} w={120} h={310} z={2} />

      {/* the map, unrolled from the shelf to the floor */}
      <Place x={RAMP[0] - 60} y={CASKS - 190} w={RAMP_W + 120} h={RAMP_H + 560} z={4} className="map">
        <svg className="over" viewBox={`0 0 ${RAMP_W + 120} ${RAMP_H + 560}`} aria-hidden="true">
          <defs>
            <linearGradient id="roll" x1="0" x2="1">
              <stop offset="0" stopColor="#a97a3c" />
              <stop offset="0.35" stopColor="#f7e3b4" />
              <stop offset="1" stopColor="#8a5c28" />
            </linearGradient>
          </defs>
          <g transform={`translate(60 0) skewY(${(Math.atan2(RAMP_H, RAMP_W) * 180) / Math.PI})`}>
            <image href="/art/map.webp" x="0" y="0" width={RAMP_W} height="520" preserveAspectRatio="xMidYMid slice" />
            <g fill="none" stroke="var(--line)" strokeWidth="6" strokeLinejoin="round">
              <Boil paths={[0, 1, 2].map((k) => { const r = seeded(50 + k); let t = 'M0 0'; let b = ''; for (let i = 1; i <= 14; i++) { t += `L${(i * RAMP_W) / 14} ${(r() * 9 - 4).toFixed(1)}`; b += `L${RAMP_W - ((i - 1) * RAMP_W) / 14} ${(520 + r() * 9 - 4).toFixed(1)}`; } return `${t}${b}L0 520Z`; })} />
            </g>
            <g stroke="var(--line)" strokeWidth="6">
              <rect x="-26" y="-16" width="46" height="552" rx="20" fill="url(#roll)" />
              <rect x={RAMP_W - 20} y="-16" width="46" height="552" rx="20" fill="url(#roll)" />
            </g>
          </g>
        </svg>
      </Place>
      <Route from={RAMP[0] - 20} to={RAMP[1] + 20} gold z={5} />

      {/* the floor, and the edge of the light */}
      <Panel x={5560} y={FLOOR - 745} w={1560} h={850} z={3} img="floor" crop={[0, 0.17, 1, 0.9]} seed={23} lean={[4, 10, 0, 0, 0, 0, 10, -8]} />
      <Prop img="crumb" x={6010} y={FLOOR + 16} w={130} h={102} z={12} depth={1.06} />
      <Prop img="jar" x={5420} y={FLOOR - 170} w={240} h={270} z={12} depth={1.1} />
      <Place x={6380} y={3300} w={640} h={3600} z={14}>
        <svg className="over" viewBox="0 0 640 3600" aria-hidden="true"><path d={dark} fill="var(--ink)" /></svg>
      </Place>
      <Place x={7018} y={3300} w={5000} h={3600} z={14} className="ink" />
    </>
  );
};

const CatKing: React.FC = () => (
  <>
    <Place x={CAT[0] - 520} y={CAT[1] - 390} w={1040} h={780} z={15} small={0.64} className="cat">
      <img className="fit" src="/art/cat.webp" alt="" />
      <div className="cat-glint" />
      <svg className="over cat-lids" viewBox="0 0 1120 840" aria-hidden="true">
        <path className="lid up" d="M-20 -20H1140V430C900 250 260 250 -20 430Z" />
        <path className="lid lo" d="M-20 860H1140V415C900 610 260 610 -20 415Z" />
      </svg>
    </Place>
    <Place x={CAT[0] - 350} y={CAT[1] + 335} w={700} h={190} z={16} className="end">
      <p>Act II, The Cat King&rsquo;s Threshold, is being drawn.</p>
      <button className="again" type="button">Walk it again</button>
    </Place>
  </>
);

const boxes = (seed: number) => {
  const r = seeded(seed);
  return [0, 1, 2].map(() => {
    const j = () => (r() * 3.4).toFixed(1);
    const k = () => (100 - r() * 3.4).toFixed(1);
    return `M${j()} ${j()}L33 ${j()}L66 ${j()}L${k()} ${j()}L${k()} 50L${k()} ${k()}L62 ${k()}L30 ${k()}L${j()} ${k()}L${j()} 50Z`;
  });
};

const Words: React.FC = () => (
  <>
    {CAPTIONS.map((c, i) => (
      <p className="cap" id={`cap-${c.id}`} key={c.id}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <Boil paths={boxes(i + 60)} />
        </svg>
        {c.lines.map((l, k) => (
          <span className="row" key={k}>
            <span style={{ '--i': k } as React.CSSProperties}>{l} </span>
          </span>
        ))}
      </p>
    ))}
  </>
);

const Rat: React.FC = () => (
  <div className="rat" role="img" aria-label="Sir Rattus, a white rat in an ochre cape, walking">
    <div className="rat-glow" />
    <svg className="rat-shade" viewBox="-170 -20 340 40" aria-hidden="true">
      <path d="M-150 2H-20M-120 9H60M-80 -5H120M-30 14H100M40 5H150" stroke="var(--line)" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
    </svg>
    <div className="rat-turn">
      <svg className="wind" viewBox="0 0 400 300" aria-hidden="true">
        <Boil paths={['M10 60H150M60 120H190M0 190H120M40 250H170', 'M40 66H190M10 128H130M50 184H160M0 244H110', 'M0 54H110M40 116H170M20 196H150M70 256H190']} />
      </svg>
      <canvas width={940} height={711} />
    </div>
  </div>
);

export const App: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => startJourney(root.current!), []);
  return (
    <div className="quest" ref={root}>
      <header className="header"><span>Rattus Quest</span></header>
      <main className="track">
        <div className="view">
          <div className="stage">
            <Night />
            <Hero />
            <Sleeper />
            <Cellar />
            <Rat />
            <CatKing />
            <Words />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
