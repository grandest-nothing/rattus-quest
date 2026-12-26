import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { Header } from './components/Header';
import { LanternCanvas } from './components/LanternCanvas';
import { RatPathCanvas } from './components/RatPathCanvas';
import { SirRattusWalker } from './components/SirRattusWalker';
import { RadialHatchMarks } from './components/RadialHatchMarks';
import { CrucibleMonolithScene } from './components/CrucibleMonolithScene';
import { useQuestStore } from './store';

gsap.registerPlugin(ScrollTrigger);

const ACTS_DATA = [
  {
    num: 'I',
    title: 'The Pantry Cellar',
    subtitle: 'Florence Vault',
    text: '“Under the forgotten stones of Florence, Sir Rattus dreamed not of simple grain, but of the Prima Materia—the Great Wheel that never spoils.”',
    vignetteTitle: 'Prima Materia',
    vignetteText: 'Whiskers twitch in slumber; a golden sphere pulses beneath ancient floorboards.',
    rotate: -1.5,
  },
  {
    num: 'II',
    title: 'The Cat King’s Threshold',
    subtitle: 'Scriptorium Rafters',
    text: '“‘When you want something with all your soul, Sir Rattus, the very stones of the pantry conspire in your favor.’ King Barnaby lowered his scarred paw, pointing toward the Mediterranean.”',
    vignetteTitle: 'Barnaby Rex',
    vignetteText: 'One slit golden eye watching the pilgrim rat cross the open ledger.',
    rotate: 1.5,
  },
  {
    num: 'III',
    title: 'Port of Barter & Broken Glass',
    subtitle: 'Harbor of Genoa',
    text: '“Robbed of his coin, he learned to polish retort flasks for an old glassblower. Every stain wiped clean brought him closer to the language of forms.”',
    vignetteTitle: 'The Crucible',
    vignetteText: 'Light refracting through amber alembics and sea salt crystals.',
    rotate: -1,
  },
  {
    num: 'IV',
    title: 'The Waste of Salt',
    subtitle: 'The White Expanse',
    text: '“In an immense land of nothingness, a solitary rodent wanders through the salt. The wind does not speak of cheese; it speaks of endurance.”',
    vignetteTitle: 'Solfatara',
    vignetteText: 'Cracked earth, dry wind, and the relentless compass of instinct.',
    rotate: 2,
  },
  {
    num: 'V',
    title: 'The Oasis of Scented Water',
    subtitle: 'The Cistern',
    text: '“‘Go,’ whispered Fatima across the lotus pool. ‘If what you seek is forged of true gold, you will return. An oasis is a resting place for pilgrims, not their grave.’”',
    vignetteTitle: 'Fatima',
    vignetteText: 'Two paws meeting where underground springs kiss the dark stone.',
    rotate: -1.5,
  },
  {
    num: 'VI',
    title: 'The Master Alchemist',
    subtitle: 'The Crucible Staircase',
    text: '“‘Listen to your heartbeat,’ spoke the Master before the monolithic arch. ‘It knows where your treasure lies, because wherever your heart is, there your cheese shall be.’”',
    vignetteTitle: 'The Arch & Sphere',
    vignetteText: 'A massive sphere of raw mineral rotating over the ascent.',
    rotate: 1,
    hasMonolith3D: true,
  },
  {
    num: 'VII',
    title: 'The Voice of the Wind',
    subtitle: 'The High Precipice',
    text: '“At the sight of the storm, he stood taller, whiskers still, determination burning within. He spoke to the gale and discovered he was woven of the same divine ink.”',
    vignetteTitle: 'Transmutatio',
    vignetteText: 'Radial ink rays bursting across the sky as the rat dissolves fear.',
    rotate: -2,
  },
  {
    num: 'VIII',
    title: 'The Magnum Opus',
    subtitle: 'The Roots at Home',
    text: '“The treasure was never across the sea. It was buried where he took his first breath—yet he had to cross the world to earn the eyes to see it.”',
    vignetteTitle: 'Aureus Orbis',
    vignetteText: 'The golden wheel unearthed beneath the Florence pantry roots.',
    rotate: 1.5,
  },
];

export const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const setCurrentAct = useQuestStore((s) => s.setCurrentAct);
  const setScrollProgress = useQuestStore((s) => s.setScrollProgress);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', (e: { progress: number }) => {
      ScrollTrigger.update();
      setScrollProgress(e.progress);
    });

    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    const panels = gsap.utils.toArray<HTMLElement>('.quest-act');
    panels.forEach((panel, i) => {
      ScrollTrigger.create({
        trigger: panel,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setCurrentAct(i + 1),
        onEnterBack: () => setCurrentAct(i + 1),
      });
    });

    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [setCurrentAct, setScrollProgress]);

  return (
    <div ref={containerRef} className="relative bg-ink-950 text-parchment-200 min-h-screen selection:bg-cheese-500 selection:text-ink-950">
      <Header />
      <LanternCanvas />
      <RatPathCanvas />
      <SirRattusWalker />
      <RadialHatchMarks />

      {/* Hero Welcome Chapter */}
      <section className="min-h-screen flex flex-col justify-center items-center px-6 sm:px-16 text-center relative z-10 pt-20">
        <span className="font-blackletter text-cheese-400 text-lg tracking-widest uppercase mb-4">
          A Comic Chronicle in Eight Acts
        </span>
        <h1 className="font-blackletter text-6xl sm:text-8xl md:text-9xl text-parchment-100 leading-none drop-shadow-2xl mb-6">
          Rattus Quest
        </h1>
        <p className="font-renaissance text-xl sm:text-2xl italic text-parchment-300 max-w-2xl mx-auto leading-relaxed">
          Follow Sir Rattus as he scampers down the parchment trail. Move your cursor to shed lantern light across the woodcut shadows.
        </p>
        <div className="mt-12 inline-flex items-center space-x-3 text-xs tracking-widest uppercase text-cheese-400 border border-cheese-400/30 px-6 py-3 rounded-full bg-ink-900/40 backdrop-blur-sm animate-pulse">
          <span>Scroll to Guide the Pilgrim</span>
          <span>↓</span>
        </div>
      </section>

      {/* All 8 Narrative Acts */}
      {ACTS_DATA.map((act, index) => (
        <section
          key={act.num}
          className={`quest-act min-h-screen flex flex-col justify-center items-center px-6 sm:px-16 relative py-28 border-b border-parchment-200/10 ${
            index % 2 === 1 ? 'bg-ink-900/20' : ''
          }`}
        >
          {act.hasMonolith3D && <CrucibleMonolithScene />}

          <div className="max-w-4xl w-full z-10 space-y-8">
            <div className="flex items-center space-x-4">
              <span className="font-blackletter text-cheese-400 text-lg sm:text-xl">Actus {act.num}</span>
              <div className="h-px bg-parchment-300/20 flex-1" />
              <span className="font-renaissance text-xs tracking-widest uppercase text-parchment-400/60">
                {act.subtitle}
              </span>
            </div>

            <h2 className="font-blackletter text-4xl sm:text-6xl text-parchment-100 leading-tight">
              {act.title}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
              {/* Inset Vignette Box */}
              <div
                style={{ transform: `rotate(${act.rotate}deg)` }}
                className={`ink-panel p-4 rounded-sm shadow-2xl transition-transform hover:scale-105 duration-300 ${
                  index % 2 === 1 ? 'md:order-last' : ''
                }`}
              >
                <div className="aspect-square bg-parchment-300/40 border border-ink-950 flex flex-col items-center justify-center p-5 text-center">
                  <span className="font-blackletter text-base text-ink-950 mb-2">{act.vignetteTitle}</span>
                  <p className="font-renaissance text-xs italic text-ink-950/80 leading-relaxed">
                    {act.vignetteText}
                  </p>
                </div>
              </div>

              {/* Main Narrative Dialogue Box */}
              <div className="bg-ink-900/80 ink-border-dark p-6 sm:p-8 md:col-span-2 rounded-sm backdrop-blur-sm shadow-xl space-y-4">
                <p className="font-renaissance text-lg sm:text-2xl text-parchment-200 leading-relaxed italic">
                  {act.text}
                </p>
                <div className="pt-4 flex justify-between items-center text-xs tracking-widest text-parchment-400 uppercase border-t border-parchment-200/10">
                  <span>Scroll Step {index + 1}/8</span>
                  <span className="text-cheese-400 font-semibold tracking-wider">Pilgrimage in Progress →</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* Finale Action */}
      <footer className="py-24 text-center relative z-10 px-6">
        <h3 className="font-blackletter text-4xl sm:text-5xl text-parchment-100 mb-4">
          The Journey is the Gold
        </h3>
        <p className="font-renaissance text-base text-parchment-400 max-w-md mx-auto mb-8">
          Crafted in the Italian Renaissance woodcut tradition.
        </p>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="px-8 py-3.5 rounded-sm border border-cheese-400 font-renaissance uppercase text-xs tracking-widest text-cheese-300 hover:bg-cheese-400 hover:text-ink-950 transition-all duration-300 shadow-xl"
        >
          Return to Florence Cellar
        </button>
      </footer>
    </div>
  );
};

export default App;
