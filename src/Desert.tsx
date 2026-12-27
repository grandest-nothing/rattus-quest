import React, { useMemo } from 'react';
import { Boil, Panel, Place, Prop, hatch, seeded } from './Ink';
import { DESCENT, HILL, MENTA_X, NIGHT, OASIS, RAT_END, SHOP, WELL } from './world';
import paths from './paths.json';

const u = (n: number) => `calc(var(--u) * ${n})`;

/** The ground between the drawings, bent to follow his exact path. */
export const Paths: React.FC = () => (
  <>
    {Object.entries(paths).map(([name, [x, y, w, h]]) => (
      // path-3 crosses the dark, so it lies on top of the ink; path-8 is inside the shaft
      <Place key={name} x={x} y={y} w={w} h={h} z={name === 'path-3' || name === 'path-8' ? 5 : 2}>
        <img className="fit" data-src={`art/${name}.webp`} alt="" decoding="async" />
      </Place>
    ))}
  </>
);

/** Something so far away that it hardly moves: x is where it sits when the camera faces it. */
const Far: React.FC<{ x: number; y: number; w: number; h: number; depth: number; className?: string; children: React.ReactNode }> = ({ x, y, w, h, depth, className = '', children }) => (
  <div className={`far ${className}`} data-far={`${x},${w},${depth}`} style={{ width: u(w), height: u(h), top: u(y) }}>
    {children}
  </div>
);

/** A comic inset that springs open. */
const Inset: React.FC<{ img: string; className: string }> = ({ img, className }) => (
  <div className={`snatch ${className}`}>
    <div className="panel-clip" style={{ clipPath: 'polygon(1% 4%, 98% 0, 100% 96%, 3% 99%)' }}>
      <img data-src={`art/${img}.webp`} alt="" style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
    </div>
    <svg className="over" viewBox="0 0 440 330" aria-hidden="true">
      <g fill="none" stroke="var(--line)" strokeWidth="6" strokeLinejoin="round">
        <Boil paths={['M4 13L220 8L431 0L440 317L230 322L13 327Z', 'M6 11L215 4L433 2L438 319L225 326L11 325Z', 'M3 15L225 9L430 1L441 315L235 320L15 328Z']} />
      </g>
    </svg>
  </div>
);

const SLICES = 16;
const PLAIN = Array.from({ length: 6 }, (_, i) => 23500 + i * 1540);

export const Salt: React.FC = () => {
  const left = useMemo(() => hatch(NIGHT.h, 640, 'left', 53), []);
  const right = useMemo(() => hatch(NIGHT.h, 640, 'left', 59), []);
  const shaftL = useMemo(() => hatch(1900, 460, 'left', 67), []);
  const shaftR = useMemo(() => hatch(1900, 420, 'left', 68), []);
  const stars = useMemo(() => {
    const r = seeded(97);
    let d = '';
    for (let i = 0; i < 190; i++) {
      const x = r() * 3400;
      const y = r() * 1450;
      const q = r();
      d += q > 0.86 ? `M${(x - 9).toFixed(0)} ${y.toFixed(0)}h18M${x.toFixed(0)} ${(y - 9).toFixed(0)}v18` : `M${x.toFixed(0)} ${y.toFixed(0)}h.1`;
    }
    return d;
  }, []);
  const floor = SHOP - 46;
  return (
    <>
      <Place x={25900} y={4850} w={900} h={260} z={6} narrow={[26330, 4790]} className="act on-paper">
        <h2>The Waste of Salt</h2>
      </Place>
      <Prop img="olive-0" x={26180} y={SHOP - 455} w={290} h={460} z={2} />

      {/* cracked salt all the way to the well */}
      {PLAIN.map((x, i) => (
        <Place key={x} x={x} y={floor} w={1542} h={760} z={1} className={`plain ${i === 0 ? 'first' : ''}`}>
          <img data-src="art/salt.webp" alt="" decoding="async" style={i % 2 ? { transform: 'scaleX(-1)' } : undefined} />
        </Place>
      ))}

      {/* night comes over the page */}
      <Place x={NIGHT.x} y={NIGHT.y} w={NIGHT.w} h={NIGHT.h} z={1} className="ink night">
        <Far x={30200} y={0} w={3400} h={1500} depth={0.05}>
          <svg className="over" viewBox="0 0 3400 1500" aria-hidden="true">
            <path d={stars} stroke="#e9cf95" strokeWidth="5" strokeLinecap="round" fill="none" />
          </svg>
        </Far>
        <Far x={31500} y={NIGHT.h - 940} w={430} h={430} depth={0.12} className="moon">
          <img className="fit" data-src="art/moon.webp" alt="" />
        </Far>
        <Far x={31000} y={NIGHT.h - 520} w={900} h={489} depth={0.3} className="mirage">
          {Array.from({ length: SLICES }, (_, i) => (
            <div key={i} className="slice" style={{ top: `${(i / SLICES) * 100}%`, height: `${100 / SLICES + 0.4}%` }}>
              <img data-src="art/mirage.webp" alt="" style={{ height: `${SLICES * 100}%`, top: `${-i * 100}%` }} />
            </div>
          ))}
        </Far>
        {[0, 1].map((i) => (
          <Far key={i} x={29000 + i * 7420} y={NIGHT.h - 176} w={2600} h={178} depth={0.35}>
            <img className="fit" data-src="art/ridge.webp" alt="" style={i ? { transform: 'scaleX(-1)' } : undefined} />
          </Far>
        ))}
      </Place>
      <Place x={NIGHT.x - 638} y={NIGHT.y} w={640} h={NIGHT.h} z={1}>
        <svg className="over" viewBox={`0 0 640 ${NIGHT.h}`} aria-hidden="true"><path d={left} fill="var(--ink)" /></svg>
      </Place>
      <Place x={NIGHT.x + NIGHT.w - 2} y={NIGHT.y} w={640} h={NIGHT.h} z={1}>
        <svg className="over" viewBox={`0 0 640 ${NIGHT.h}`} aria-hidden="true"><path d={right} transform="translate(640 0) scale(-1 1)" fill="var(--ink)" /></svg>
      </Place>

      <Place x={27000} y={4930} w={420} h={315} z={7} narrow={[27230, 4760]} small={0.85}>
        <Inset img="hot" className="hot" />
      </Place>
      <Prop img="olive-1" x={28900} y={SHOP - 330} w={350} h={350} z={2} />
      <Prop img="olive-2" x={30640} y={SHOP - 400} w={330} h={420} z={2} />

      <canvas className="blown" aria-hidden="true" />

      <div className="donkey" data-step="0" aria-hidden="true">
        <svg className="over" viewBox="-430 -20 860 40"><path d="M-330 6H-60M-250 16H210M-20 2H300M-120 25H120" stroke="var(--line)" strokeWidth="5" strokeLinecap="round" opacity="0.55" /></svg>
        <div className="donkey-body">
          {[0, 1, 2, 3].map((i) => <img key={i} className={`fit d${i}`} data-ride={`art/donkey-${i}.webp`} alt="" />)}
        </div>
      </div>

      {/* the only green thing for miles, and the shaft under it */}
      <Place x={DESCENT[0] - 40} y={SHOP - 20} w={2040} h={1900} z={3} className="ink" />
      <Place x={DESCENT[0] - 498} y={SHOP + 8} w={460} h={1900} z={3}>
        <svg className="over" viewBox="0 0 460 1900" aria-hidden="true"><path d={shaftL} fill="var(--ink)" /></svg>
      </Place>
      <Place x={DESCENT[0] + 1998} y={SHOP - 20} w={420} h={1900} z={2}>
        <svg className="over" viewBox="0 0 420 1900" aria-hidden="true"><path d={shaftR} transform="translate(420 0) scale(-1 1)" fill="var(--ink)" /></svg>
      </Place>
      <Place x={33080} y={SHOP - 50} w={1500} h={80} z={4}>
        <svg className="over" viewBox="0 0 1500 80" aria-hidden="true">
          <path d="M0 14L60 2L420 6L900 0L1500 5V46L1330 60L1180 44L990 66L800 48L640 70L450 50L300 68L170 46L60 40Z" fill="var(--paper)" stroke="var(--line)" strokeWidth="6" strokeLinejoin="round" />
          <path d="M90 22l70 8 40 -10M300 26l90 6M520 18l60 14 70 -8M760 26l80 -6 50 12M1000 24l100 8M1210 18l70 10" fill="none" stroke="var(--line)" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </Place>
      <Prop img="fig" x={32000} y={SHOP - 588} w={880} h={598} z={5} />
    </>
  );
};

/* lilies on the pool: x, y (from the well's walkway), size */
const LILIES = [
  [34560, 190, 170], [34990, 300, 230], [35330, 205, 180], [35710, 330, 250], [36050, 200, 170], [36460, 290, 220],
];

export const Oasis: React.FC = () => {
  const rings = useMemo(
    () =>
      [0, 1, 2].map((k) => {
        const r = seeded(210 + k);
        let d = '';
        for (let i = 0; i < 40; i++) {
          const x = 40 + r() * 2860;
          const y = 20 + r() * 300;
          const l = 30 + r() * 110;
          d += `M${x.toFixed(0)} ${y.toFixed(0)}q${(l / 2).toFixed(0)} ${(-6 - r() * 5).toFixed(0)} ${l.toFixed(0)} 0`;
        }
        return d;
      }),
    [],
  );
  return (
    <>
      <Panel x={WELL.x} y={WELL.y} w={WELL.w} h={WELL.h} z={3} img="well-ink" ratio={0.375} crop={[0, 0, 1, 1]} seed={101} lean={[6, 10, -4, -6, 6, 4, -4, -8]}>
        <img className="well-colour" data-src="art/well.webp" alt="" style={{ width: '100%', height: '100%', left: 0, top: 0 }} />
      </Panel>
      <Place x={WELL.x + 30} y={OASIS + 90} w={2940} h={330} z={4}>
        <svg className="over water pool" viewBox="0 0 2940 330" aria-hidden="true"><Boil paths={rings} /></svg>
      </Place>
      {[34790, 35880].map((x, i) => (
        <Place key={x} x={x - 90} y={OASIS + 130} w={180} h={60} z={4} className="drip">
          <i style={{ animationDelay: `${i * 1.3}s` }} /><i style={{ animationDelay: `${i * 1.3 + 0.35}s` }} />
        </Place>
      ))}
      <Place x={33460} y={SHOP + 78} w={760} h={230} z={6} narrow={[33610, SHOP + 1050]} className="act">
        <h2>The Oasis of the Scented Well</h2>
      </Place>
      {LILIES.map(([x, y, w], i) => (
        <Place key={x} x={x - w / 2} y={OASIS + y - w * 0.75} w={w} h={w * 0.76} z={y > 280 ? 12 : 6} depth={y > 280 ? 1.04 : 1} className="lotus">
          <div data-lotus={i} data-k="0">{[0, 1, 2].map((k) => <img key={k} className={`fit k${k}`} data-src={`art/lotus-${k}.webp`} alt="" />)}</div>
        </Place>
      ))}
      <Prop img="pads" x={36660} y={OASIS + 170} w={270} h={162} z={6} />
      <Prop img="mint" x={35860} y={OASIS - 215} w={210} h={222} z={8} />
      <Prop img="mint" x={36080} y={OASIS - 150} w={150} h={158} z={8} />
      <Prop img="bucket" x={36420} y={OASIS - 170} w={150} h={183} z={8} />
      <Place x={MENTA_X - 100} y={OASIS - 342} w={385} h={347} z={9} className="menta">
        {[0, 1, 2].map((k) => <img key={k} className={`fit p${k}`} data-src={`art/menta-${k}.webp`} alt="" />)}
      </Place>
      <Place x={34735} y={OASIS - 575} w={420} h={315} z={7} narrow={[35290, OASIS - 760]} small={0.9}>
        <Inset img="touch" className="touch" />
      </Place>

      {/* up the green bank to a door with a fire behind it */}
      <Place x={38860} y={HILL - 745} w={450} h={755} z={4}>
        <div className="ember" />
        <img className="fit" data-src="art/door.webp" alt="" />
      </Place>
      <Prop img="cheese-5" x={39480} y={HILL - 78} w={105} h={93} z={12} turn={8} />
      <Place x={RAT_END - 90} y={HILL + 140} w={760} h={130} z={16} narrow={[RAT_END + 150, HILL + 215]} className="end">
        <p>Act VI, The Master Alchemist, is being drawn.</p>
        <button className="again" type="button">Walk it again</button>
      </Place>
    </>
  );
};
