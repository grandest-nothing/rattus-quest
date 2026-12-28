import React, { useMemo } from 'react';
import { Boil, Panel, Place, Prop, hatch, ring, seeded } from './Ink';
import { Far, Inset } from './Desert';
import { CLIFF, EDGE, FORGE, HILL, HOME, HOLLOW, ROOT, STOPS, STORM } from './world';

/** Ink rays all the way round a point. */
const burst = (seed: number, count: number, near: number, far: number, low = 2) =>
  [0, 1, 2].map((k) => {
    const r = seeded(seed + k);
    let d = '';
    for (let i = 0; i < count; i++) {
      const a = ((i + (r() - 0.5) * 0.7) / count) * Math.PI * 2;
      if (Math.sin(a) > low) continue;
      const from = near + r() * near * 0.25;
      const to = far * (0.62 + r() * 0.38);
      const w = 0.007 + r() * 0.008;
      const p = (b: number, q: number) => `${(Math.cos(b) * q).toFixed(0)} ${(Math.sin(b) * q).toFixed(0)}`;
      d += `M${p(a - w, to)}L${p(a, from)}L${p(a + w, to)}Z`;
    }
    return d;
  });

const Edge: React.FC<{ d: string; w: number; h: number; flip?: boolean }> = ({ d, w, h, flip }) => (
  <svg className="over" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
    <path d={d} transform={flip ? `translate(${w} 0) scale(-1 1)` : undefined} fill="var(--ink)" />
  </svg>
);

/* ------------------------------------------------ Act VI */

const DIM = { x: 39085, y: HILL - 1500, w: 1120, h: 2300 };

export const Forge: React.FC = () => {
  const left = useMemo(() => hatch(DIM.h, 380, 'left', 301), []);
  const right = useMemo(() => hatch(DIM.h, 420, 'left', 302), []);
  const melt = useMemo(
    () =>
      [0, 1, 2].map((k) => {
        const r = seeded(310 + k);
        let d = '';
        for (let i = 0; i < 44; i++) {
          const l = 40 + r() * 120;
          d += `M${(30 + r() * 2780).toFixed(0)} ${(12 + r() * 200).toFixed(0)}q${(l / 2).toFixed(0)} ${(-7 - r() * 6).toFixed(0)} ${l.toFixed(0)} 0`;
        }
        return d;
      }),
    [],
  );
  const [mx] = STOPS.master;
  return (
    <>
      {/* behind the door: the dark, then the heat */}
      <Place x={DIM.x} y={DIM.y} w={DIM.w} h={DIM.h} z={1} className="ink" />
      <Place x={DIM.x - 378} y={DIM.y} w={380} h={DIM.h} z={1}><Edge d={left} w={380} h={DIM.h} /></Place>
      <Place x={DIM.x + DIM.w - 2} y={DIM.y} w={420} h={DIM.h} z={1}><Edge d={right} w={420} h={DIM.h} flip /></Place>
      <Place x={39360} y={HILL - 560} w={720} h={230} z={6} className="act">
        <h2>The Master Alchemist</h2>
      </Place>

      <Panel x={FORGE.x} y={FORGE.y} w={FORGE.w} h={FORGE.h} z={3} img="forge" ratio={0.375} crop={[0, 0, 1, 1]} seed={303} lean={[6, 10, -4, -6, 6, 4, -4, -8]}>
        <div className="firelight" />
      </Panel>
      <Place x={FORGE.x + 60} y={FORGE.y + 890} w={2880} h={220} z={4}>
        <svg className="over water melt" viewBox="0 0 2880 220" aria-hidden="true"><Boil paths={melt} /></svg>
      </Place>

      {/* what the fire makes of him */}
      <Place x={mx - 490} y={HILL - 655} w={400} h={627} z={4} narrow={[mx + 10, HILL - 330]} className="fear">
        <img className="fear-cat" data-src="art/shade-cat.webp" alt="" />
        <img className="fear-rat" data-src="art/shade-rat.webp" alt="" />
      </Place>
      <Place x={mx + 640} y={HILL - 805} w={430} h={430} z={6} narrow={[mx + 385, HILL - 875]} small={0.66} className="stone">
        <img className="fit" data-src="art/stone.webp" alt="" />
        <img className="fit gilt" data-src="art/stone.webp" alt="" />
      </Place>
      <Place x={mx + 265} y={HILL - 640} w={414} h={644} z={9} narrow={[mx + 390, HILL - 275]} small={0.86} className="master">
        {[0, 1, 2].map((k) => <img key={k} className={`fit p${k}`} data-src={`art/master-${k}.webp`} alt="" />)}
      </Place>
      <Place x={mx + 660} y={HILL - 380} w={400} h={300} z={12} narrow={[mx + 45, HILL - 880]} small={0.8}>
        <Inset img="drop" className="fall" />
      </Place>
    </>
  );
};

/* ------------------------------------------------ Act VII */

export const Storm: React.FC = () => {
  const left = useMemo(() => hatch(STORM.h, 640, 'left', 321), []);
  const right = useMemo(() => hatch(STORM.h, 640, 'left', 322), []);
  const rays = useMemo(() => burst(330, 96, 330, 1050), []);
  const [gx] = STOPS.guards;
  const sun = useMemo(() => ring(130, 341, 0.03), []);
  const beams = useMemo(() => burst(345, 44, 165, 330), []);
  return (
    <>
      <Place x={43620} y={4990} w={860} h={230} z={6} narrow={[43950, 4990]} className="act on-paper">
        <h2>The Voice of the Wind</h2>
      </Place>

      <Place x={STORM.x} y={STORM.y} w={STORM.w} h={STORM.h} z={1} className="ink night">
        <Far x={47350} y={CLIFF - 420 - STORM.y - 1000} w={2000} h={2000} depth={0.16} base={STORM.x} className="vortex">
          <img className="fit" data-src="art/storm.webp" alt="" />
        </Far>
        <Far x={47500} y={CLIFF - 1000 - STORM.y} w={1500} h={700} depth={0.22} base={STORM.x} className="bolt">
          <svg className="over" viewBox="0 0 1500 700" aria-hidden="true">
            <path d="M330 0L290 150L350 140L270 330L322 322L210 610L262 372L214 384L282 190L232 200L286 0Z" />
            <path d="M1210 0L1250 120L1196 124L1290 300L1236 300L1370 560L1204 330L1254 326L1160 146L1212 140L1168 0Z" />
          </svg>
        </Far>
      </Place>
      <Place x={STORM.x - 638} y={STORM.y} w={640} h={STORM.h} z={1}><Edge d={left} w={640} h={STORM.h} /></Place>
      <Place x={STORM.x + STORM.w - 2} y={STORM.y} w={640} h={STORM.h} z={1}><Edge d={right} w={640} h={STORM.h} flip /></Place>

      <Prop img="crag" x={EDGE - 1370} y={CLIFF - 17} w={1400} h={933} z={3} className="crag" />
      <Place x={gx} y={CLIFF - 215} w={10} h={10} z={4} className="rays">
        <svg className="over" viewBox="-5 -5 10 10" aria-hidden="true"><g><Boil paths={rays} /></g></svg>
      </Place>
      <Place x={gx + 215} y={CLIFF - 530} w={830} h={537} z={9} narrow={[gx + 500, CLIFF - 205]} small={0.8} className="guards">
        <img className="fit stand" data-src="art/guards.webp" alt="" />
        <img className="tumble" data-src="art/guards-b.webp" alt="" />
      </Place>
      <Place x={gx - 640} y={CLIFF - 760} w={420} h={315} z={12} narrow={[gx - 20, CLIFF - 860]} small={0.95}>
        <Inset img="face" className="face" />
      </Place>

      {/* the country he crossed, from above */}
      <Place x={48800} y={4740} w={4200} h={1575} z={0} depth={0.5} className="atlas">
        <img className="fit" data-src="art/atlas.webp" alt="" />
      </Place>
      <Place x={51150} y={4060} w={700} h={700} z={0} depth={0.42}>
        <svg className="over sun" viewBox="-350 -350 700 700" aria-hidden="true"><Boil paths={sun} /><g className="rayed"><Boil paths={beams} /></g></svg>
      </Place>
      <Prop img="cloud-0" x={49900} y={4330} w={620} h={315} z={1} depth={0.8} />
      <Prop img="cloud-1" x={50500} y={5480} w={720} h={316} z={12} depth={1.3} />
      <Prop img="cloud-2" x={51500} y={4690} w={560} h={251} z={1} depth={0.9} />
      <Prop img="cloud-0" x={52150} y={5790} w={640} h={325} z={12} depth={1.25} />
    </>
  );
};

/* ------------------------------------------------ Act VIII */

export const Roots: React.FC = () => {
  const rays = useMemo(() => burst(360, 60, 250, 640, 0.3), []);
  return (
    <>
      <Prop img="villa-day" x={53420} y={HOME - 612} w={1300} h={606} z={1} />
      <Place x={53560} y={HOME - 755} w={1100} h={130} z={6} narrow={[54070, HOME - 780]} className="act on-paper">
        <h2>The Return to the Roots</h2>
      </Place>
      <Prop img="tree" x={ROOT.x - 150} y={HOME - 990} w={1525} h={1007} z={1} />

      {/* what was under the floor the whole time */}
      <Place x={HOLLOW.x - 1219} y={HOME + 4} w={2400} h={900} z={1} className="soil">
        <img className="fit" data-src="art/soil.webp" alt="" />
      </Place>
      <Place x={HOLLOW.x - 1500} y={HOME - 1650} w={3000} h={3000} z={7} className="bloom"><i /></Place>
      <Place x={HOLLOW.x - 150} y={HOLLOW.y - 153} w={300} h={306} z={8} className="gold">
        <svg className="over" viewBox="-150 -153 300 306" aria-hidden="true"><g className="gold-rays"><Boil paths={rays} /></g></svg>
        <img className="fit" data-src="art/gold.webp" alt="" />
      </Place>

      <Place x={HOLLOW.x - 230} y={HOME + 118} w={460} h={60} z={16} narrow={[ROOT.x + 130, HOME + 210]} className="end last">
        <button className="again" type="button">Walk it again</button>
      </Place>
    </>
  );
};
