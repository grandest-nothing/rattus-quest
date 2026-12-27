import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { startJourney } from './engine';
import { Boil, Panel, Place, Prop, hatch, ring, seeded } from './Ink';
import { CAPTIONS, CASKS, CAT, CHUTE, DARK, DESK, FALL, FLOOR, GAP, PORT, QUILL, RAMP, RAT_END, SEWER, SHELF, SHOP, STOPS, ground, groundPath } from './world';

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
      <img src="art/map.webp" alt="" />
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
          src={`art/cheese-${n}.webp`}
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
        <img className="fit" src="art/villa.webp" alt="" />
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
        <h2>The Pantry Cellar</h2>
      </Place>
      <Place x={-340} y={785} w={680} h={260} z={3} className="act narrow-only">
        <h2>The Pantry Cellar</h2>
      </Place>
    </>
  );
};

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
            <image className="shut" href="art/shut.webp" x="-5" y="-60" width="830" height="426" />
            <image className="wide" href="art/eye.webp" x="-5" y="-60" width="830" height="426" />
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
    <div className="dream-disc"><img src="art/wheel.webp" alt="" /></div>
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
            <image href="art/map.webp" x="0" y="0" width={RAMP_W} height="520" preserveAspectRatio="xMidYMid slice" />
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
      <Place x={6380} y={3300} w={640} h={3600} z={4}>
        <svg className="over" viewBox="0 0 640 3600" aria-hidden="true"><path d={dark} fill="var(--ink)" /></svg>
      </Place>
    </>
  );
};

/* ------------------------------------------------ Act II */

const between = (from: number, to: number) => (Math.atan2(ground(to) - ground(from), to - from) * 180) / Math.PI;

const Threshold: React.FC = () => {
  const out = useMemo(() => hatch(3600, 640, 'left', 29), []);
  const floor = useMemo(() => {
    const r = seeded(77);
    let d = '';
    for (let x = 60; x < 2900; x += 60 + r() * 90) d += `M${x.toFixed(0)} ${(18 + r() * 26).toFixed(0)}h${(40 + r() * 120).toFixed(0)}`;
    return d;
  }, []);
  const rays = useMemo(
    () =>
      [0, 1, 2].map((k) => {
        const r = seeded(90 + k);
        let d = '';
        for (let i = 0; i < 74; i++) {
          const a = (i / 74) * Math.PI * 2 + (r() - 0.5) * 0.05;
          if (Math.sin(a) > 0.72) continue; // none under his plinth
          const from = 290 + r() * 60;
          const to = 400 + r() * 210;
          const w = 0.012 + r() * 0.012;
          d += `M${(Math.cos(a - w) * to).toFixed(0)} ${(Math.sin(a - w) * to).toFixed(0)}L${(Math.cos(a) * from).toFixed(0)} ${(Math.sin(a) * from).toFixed(0)}L${(Math.cos(a + w) * to).toFixed(0)} ${(Math.sin(a + w) * to).toFixed(0)}Z`;
        }
        return d;
      }),
    [],
  );
  const drain = useMemo(() => {
    const line = (dy: number) => `${groundPath(CHUTE[0] - 40, CHUTE[1] + 20, 30).replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${(+y + dy).toFixed(1)}`)}`;
    const flow = [0, 1, 2].map((k) => {
      const r = seeded(120 + k);
      let d = '';
      for (let x = CHUTE[0]; x < CHUTE[1] - 90; x += 34 + r() * 40) {
        const dy = 34 + r() * 70;
        const l = 34 + r() * 60;
        d += `M${x.toFixed(0)} ${(ground(x) + dy).toFixed(0)}L${(x + l).toFixed(0)} ${(ground(x + l) + dy + r() * 6 - 3).toFixed(0)}`;
      }
      return d;
    });
    const body = `${line(14)}${line(120).replace('M', 'L').split('L').filter(Boolean).reverse().map((p) => `L${p}`).join('')}Z`;
    return { top: line(14), low: line(120), body, flow };
  }, []);
  const ripples = useMemo(
    () =>
      [0, 1, 2].map((k) => {
        const r = seeded(140 + k);
        let d = '';
        for (let i = 0; i < 46; i++) {
          const x = r() * 2480;
          const y = 14 + r() * 190;
          const l = 30 + r() * 90;
          d += `M${x.toFixed(0)} ${y.toFixed(0)}q${(l / 2).toFixed(0)} ${(-8 - r() * 5).toFixed(0)} ${l.toFixed(0)} 0`;
        }
        return d;
      }),
    [],
  );
  const mid = (QUILL[0] + QUILL[1]) / 2;
  const qy = (ground(QUILL[0]) + ground(QUILL[1])) / 2;
  const cy0 = ground(CHUTE[0]) - 60;
  const ch = SEWER - DESK + 260;
  return (
    <>
      {/* the dark on the far side of the wall */}
      <Place x={DARK[0]} y={3300} w={DARK[1] - DARK[0]} h={3600} z={4} className="ink" />
      <Place x={DARK[1] - 2} y={3300} w={640} h={3600} z={4}>
        <svg className="over" viewBox="0 0 640 3600" aria-hidden="true"><path d={out} transform="translate(640 0) scale(-1 1)" fill="var(--ink)" /></svg>
      </Place>
      <Place x={6900} y={FLOOR - 4} w={3000} h={70} z={5}>
        <svg className="over" viewBox="0 0 3000 70" aria-hidden="true"><path d={floor} stroke="#6d4d2a" strokeWidth="4" strokeLinecap="round" /></svg>
      </Place>
      <Place x={CAT[0] - 400} y={CAT[1] - 300} w={800} h={600} z={5} small={0.86} narrow={[CAT[0] - 60, CAT[1] + 20]} className="cat">
        <img className="fit" data-src="art/cat.webp" alt="" />
        <div className="cat-glint" />
        <svg className="over cat-lids" viewBox="0 0 1120 840" aria-hidden="true">
          <path className="lid up" d="M-20 -20H1140V430C900 250 260 250 -20 430Z" />
          <path className="lid lo" d="M-20 860H1140V415C900 610 260 610 -20 415Z" />
        </svg>
      </Place>
      <Place x={8560} y={4660} w={1000} h={200} z={6} narrow={[8900, 4640]} className="act">
        <h2>The Cat King&rsquo;s Threshold</h2>
      </Place>

      {/* up a fallen quill to the scribe's desk */}
      <Place x={mid - 720} y={qy - 79 + 12} w={1440} h={158} z={5}>
        <img className="fit" data-src="art/quill.webp" alt="" style={{ transform: `rotate(${between(QUILL[0], QUILL[1])}deg)`, transformOrigin: '50% 50%' }} />
      </Place>
      <Prop img="inkwell" x={10060} y={FLOOR + 40} w={190} h={256} z={12} depth={1.08} />

      {/* the scriptorium and its king */}
      <Panel x={11200} y={DESK - 826} w={1900} h={912} z={3} img="hall" crop={[0, 0.14, 1, 0.78]} seed={31} lean={[4, -8, -6, 10, 8, -6, -10, 4]} />
      <Place x={12330} y={4230} w={10} h={10} z={4} narrow={[12150, 4370]}>
        <svg className="over" viewBox="-5 -5 10 10" aria-hidden="true"><g fill="var(--line)"><Boil paths={rays} /></g></svg>
      </Place>
      <Place x={12040} y={DESK - 852} w={560} h={877} z={6} narrow={[12150, DESK - 326]} small={0.8} className="king">
        <img className="fit p0" data-src="art/king.webp" alt="" />
        <img className="fit p1" data-src="art/king-nod.webp" alt="" />
        <img className="fit p2" data-src="art/king-point.webp" alt="" />
      </Place>
      <Prop img="book" x={11150} y={DESK - 330} w={170} h={393} z={12} depth={1.04} />

      {/* down the drain, with the water */}
      <Place x={CHUTE[0] - 60} y={cy0} w={CHUTE[1] - CHUTE[0] + 100} h={ch} z={2}>
        <svg className="over water" viewBox={`${CHUTE[0] - 60} ${cy0} ${CHUTE[1] - CHUTE[0] + 100} ${ch}`} aria-hidden="true">
          <path d={drain.body} style={{ fill: '#c98a35', stroke: 'none' }} />
          <Boil paths={drain.flow} />
          <path d={drain.top} style={{ stroke: 'var(--line)', strokeWidth: 12 }} />
          <path d={drain.low} style={{ stroke: 'var(--line)', strokeWidth: 9 }} />
        </svg>
      </Place>
      <Panel x={14600} y={SEWER - 612} w={2600} h={966} z={3} img="sewer" ratio={0.375} crop={[0, 0, 1, 0.99]} seed={37} lean={[6, 10, -4, -6, 6, 4, -4, -8]} />
      <Place x={14660} y={SEWER + 165} w={2480} h={200} z={4}>
        <svg className="over water" viewBox="0 0 2480 200" aria-hidden="true"><Boil paths={ripples} /></svg>
      </Place>
    </>
  );
};

/* ------------------------------------------------ Act III */

const HARBOUR = { x: 18350, y: PORT - 834, w: 1900, h: 876 };

/** The harbour panel, already cut into the pieces it will break into. */
const Harbour: React.FC = () => {
  const { x, y, w, h } = HARBOUR;
  const pieces = useMemo(() => {
    const r = seeded(43);
    const c = [w * 0.56, h * 0.46];
    const edge = [[4, 8], [w * 0.27, 2], [w * 0.52, 6], [w * 0.8, -4], [w - 6, 4], [w + 4, h * 0.5], [w - 4, h - 6], [w * 0.7, h], [w * 0.44, h - 4], [w * 0.18, h + 2], [8, h - 8], [-4, h * 0.42]];
    const ring = edge.map(([ex, ey]) => {
      const t = 0.34 + r() * 0.24;
      return [c[0] + (ex - c[0]) * t, c[1] + (ey - c[1]) * t];
    });
    const polys: number[][][] = [];
    edge.forEach((_, i) => {
      const j = (i + 1) % edge.length;
      polys.push([ring[i], edge[i], edge[j], ring[j]]);
      if (i % 2 === 0) polys.push([c, ring[i], ring[j], ring[(i + 2) % edge.length]]);
    });
    return polys.map((p) => {
      const mx = p.reduce((a, q) => a + q[0], 0) / p.length;
      const my = p.reduce((a, q) => a + q[1], 0) / p.length;
      const dx = mx - c[0];
      const dy = my - c[1];
      const low = my > h * 0.62;
      return {
        clip: `polygon(${p.map((q) => `${((q[0] / w) * 100).toFixed(2)}% ${((q[1] / h) * 100).toFixed(2)}%`).join(',')})`,
        line: `M${p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')}Z`,
        move: [dx * 0.13 + (r() - 0.5) * 26, dy * (low ? 0.08 : 0.2) + (r() - 0.5) * 20, (r() - 0.5) * (low ? 3 : 11)],
        origin: `${((mx / w) * 100).toFixed(1)}% ${((my / h) * 100).toFixed(1)}%`,
      };
    });
  }, [w, h]);
  const ih = w * 0.75;
  return (
    <Place x={x} y={y} w={w} h={h} z={3}>
      {pieces.map((p, i) => (
        <div className="shard" key={i} data-shard={p.move.map((n) => n.toFixed(2)).join(',')} style={{ transformOrigin: p.origin }}>
          <div className="panel-clip" style={{ clipPath: p.clip }}>
            <img data-src="art/harbour.webp" alt="" style={{ width: u(w), height: u(ih), left: 0, top: u(-0.2 * ih) }} />
          </div>
          <svg className="over" viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><path className="crack" d={p.line} /></svg>
        </div>
      ))}
      <svg className="over whole" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={`M4 8L${w * 0.52} 6L${w - 6} 4L${w + 4} ${h * 0.5}L${w - 4} ${h - 6}L${w * 0.44} ${h - 4}L8 ${h - 8}L-4 ${h * 0.42}Z`} />
      </svg>
    </Place>
  );
};

const Port: React.FC = () => {
  /* the route comes apart once the map is gone */
  const lost = useMemo(() => {
    const r = seeded(61);
    let d = '';
    for (let x = 20320; x < 21640; x += 46 + ((x - 20320) / 1320) * 80) {
      const t = (x - 20320) / 1320;
      const a = (r() - 0.5) * 3 * t;
      const y = ground(x) + 10 + (r() - 0.35) * 130 * t;
      const l = 15 * (1 - t * 0.5);
      d += `M${(x - Math.cos(a) * l).toFixed(0)} ${(y - Math.sin(a) * l).toFixed(0)}L${(x + Math.cos(a) * l).toFixed(0)} ${(y + Math.sin(a) * l).toFixed(0)}`;
    }
    return d;
  }, []);
  const gx = STOPS.glass[0];
  const salt = useMemo(() => {
    const r = seeded(83);
    let d = '';
    for (let x = 0; x < 2400; x += 70 + r() * 90) {
      const y = 16 + r() * 60;
      d += `M${x.toFixed(0)} ${y.toFixed(0)}l${(30 + r() * 60).toFixed(0)} ${(r() * 12 - 6).toFixed(0)}l${(14 + r() * 30).toFixed(0)} ${(r() * 24).toFixed(0)}`;
    }
    return d;
  }, []);
  const sun = useMemo(() => ring(230, 71, 0.02), []);
  const beams = useMemo(
    () =>
      [0, 1, 2].map((v) => {
        let d = '';
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2 + Math.sin(i * 7 + v * 2) * 0.012;
          const b = (i % 2 ? 318 : 352) + Math.sin(i * 5 + v) * 9;
          d += `M${(Math.cos(a) * 268).toFixed(1)} ${(Math.sin(a) * 268).toFixed(1)}L${(Math.cos(a) * b).toFixed(1)} ${(Math.sin(a) * b).toFixed(1)}`;
        }
        // shade strokes along the lower right edge
        for (let i = 0; i < 17; i++) {
          const a = -0.35 + i * 0.13;
          const q = 212 + Math.sin(i * 3 + v) * 4;
          const n = q - 26 - 44 * Math.sin((i / 16) * Math.PI);
          d += `M${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}L${(Math.cos(a - 0.1) * n).toFixed(1)} ${(Math.sin(a - 0.1) * n).toFixed(1)}`;
        }
        return d;
      }),
    [],
  );
  return (
    <>
      <Route from={17180} to={HARBOUR.x + 30} />
      <Place x={17270} y={4870} w={1000} h={260} z={6} narrow={[17760, 4800]} className="act on-paper">
        <h2>The Port of Barter and Broken Glass</h2>
      </Place>
      <Harbour />
      <Prop img="crate" x={18290} y={PORT - 40} w={250} h={236} z={12} depth={1.08} />
      <Prop img="rope" x={19680} y={PORT + 30} w={200} h={159} z={12} depth={1.06} />
      <Place x={STOPS.thieves[0] - 640} y={PORT - 420} w={1280} h={440} z={11} className="thieves">
        <div className="gang">
          <img className="fit p0" data-src="art/thieves.webp" alt="" />
          <img className="fit p1" data-src="art/thieves-b.webp" alt="" />
        </div>
      </Place>
      <Place x={19900} y={4735} w={440} h={330} z={7} narrow={[20250, 4640]} small={0.9}>
        <div className="snatch">
          <Snatch />
        </div>
      </Place>

      <Place x={20300} y={PORT - 60} w={1360} h={330} z={2}>
        <svg className="over" viewBox={`20300 ${PORT - 60} 1360 330`} aria-hidden="true"><path d={lost} stroke="var(--line)" strokeWidth="7" strokeLinecap="round" /></svg>
      </Place>
      <Prop img="vial" x={20560} y={PORT + 60} w={170} h={176} z={12} depth={1.05} />
      <Prop img="saffron" x={21120} y={SHOP + 40} w={230} h={189} z={12} depth={1.07} />
      <Prop img="flagon" x={20900} y={SHOP - 170} w={150} h={99} z={2} turn={-9} />

      <Panel x={FALL[1] + 80} y={SHOP - 729} w={1240} h={765} z={3} img="shop" crop={[0, 0, 1, 0.822]} seed={47} lean={[-6, 10, 8, -8, -4, 6, 8, -4]} />

      {/* the glass he is given to clean */}
      <Place x={gx + 128} y={SHOP - 742} w={456} h={763} z={9} className="flask">
        <svg className="over" viewBox="0 0 620 1038" aria-hidden="true">
          <defs>
            <mask id="dust" maskUnits="userSpaceOnUse" x="-40" y="-40" width="700" height="1120">
              <rect x="-40" y="-40" width="700" height="1120" fill="#fff" />
              <path className="wipe" d="M40 800L560 740L20 670L600 590L10 520L600 440L60 370L540 310L170 250L430 190L190 130L430 80L190 20" pathLength={1} fill="none" stroke="#000" strokeWidth="130" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1.2" strokeDashoffset="1" />
            </mask>
          </defs>
          <image data-src="art/flask.webp" width="620" height="1038" />
          <image data-src="art/flask-dusty.webp" width="620" height="1038" mask="url(#dust)" />
          <g className="spark" stroke="var(--line)" strokeWidth="7" strokeLinecap="round">
            <Boil paths={['M660 250l60 -34M676 330h70M640 170l44 -56M-40 250l-60 -34M-56 330h-70', 'M664 244l66 -30M680 334l64 6M644 164l36 -60M-44 244l-62 -28M-60 336l-62 6', 'M656 254l58 -40M672 326l72 -6M636 174l50 -50M-36 256l-60 -38M-52 326l-72 -4']} />
          </g>
        </svg>
      </Place>
      <Prop img="cork" x={gx - 420} y={SHOP + 30} w={84} h={64} z={12} depth={1.05} />

      {/* out onto the salt */}
      <Place x={23900} y={SHOP} w={2400} h={120} z={2}>
        <svg className="over" viewBox="0 0 2400 120" aria-hidden="true"><path d={salt} stroke="var(--line)" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.6" /></svg>
      </Place>
      <Place x={25030} y={SHOP - 695} w={480} h={480} z={2} narrow={[24930, SHOP - 520]} small={0.75}>
        <svg className="over sun" viewBox="-240 -240 480 480" aria-hidden="true"><Boil paths={sun} /><g className="beams"><Boil paths={beams} /></g></svg>
      </Place>
      <Place x={RAT_END + 250} y={SHOP - 60} w={760} h={220} z={16} narrow={[RAT_END + 70, SHOP + 185]} className="end">
        <p>Act IV, The Waste of Salt, is being drawn.</p>
        <button className="again" type="button">Walk it again</button>
      </Place>
    </>
  );
};

const Snatch: React.FC = () => (
  <>
    <div className="panel-clip" style={{ clipPath: 'polygon(1% 4%, 98% 0, 100% 96%, 3% 99%)' }}>
      <img data-src="art/snatch.webp" alt="" style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
    </div>
    <svg className="over" viewBox="0 0 440 330" aria-hidden="true">
      <g fill="none" stroke="var(--line)" strokeWidth="6" strokeLinejoin="round">
        <Boil paths={['M4 13L220 8L431 0L440 317L230 322L13 327Z', 'M6 11L215 4L433 2L438 319L225 326L11 325Z', 'M3 15L225 9L430 1L441 315L235 320L15 328Z']} />
      </g>
    </svg>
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
      <header className="header"><button className="home" type="button" aria-label="Rattus Quest, back to the top">Rattus Quest</button></header>
      <main className="track">
        <div className="view">
          <div className="stage">
            <Night />
            <Hero />
            <Sleeper />
            <Cellar />
            <Rat />
            <Threshold />
            <Port />
            <Words />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
