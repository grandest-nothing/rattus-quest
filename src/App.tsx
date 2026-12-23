import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { Header } from './components/Header';
import { LanternCanvas } from './components/LanternCanvas';
import { useQuestStore } from './store';

gsap.registerPlugin(ScrollTrigger);

export const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const setCurrentAct = useQuestStore((s) => s.setCurrentAct);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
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
  }, [setCurrentAct]);

  return (
    <div ref={containerRef} className="relative bg-ink-950 text-parchment-200 min-h-screen">
      <Header />
      <LanternCanvas />

      {/* Act I */}
      <section className="quest-act min-h-screen flex flex-col justify-center items-center px-6 sm:px-16 relative py-24 border-b border-parchment-200/10">
        <div className="max-w-4xl w-full z-10 space-y-8">
          <div className="flex items-center space-x-4">
            <span className="font-blackletter text-cheese-400 text-lg sm:text-xl">Actus I</span>
            <div className="h-px bg-parchment-300/20 flex-1" />
          </div>

          <h2 className="font-blackletter text-4xl sm:text-6xl text-parchment-100 leading-tight">
            The Pantry Cellar
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            <div className="ink-panel p-4 rounded-sm rotate-[-1.5deg] md:col-span-1 shadow-2xl">
              <div className="aspect-square bg-parchment-300/40 border border-ink-950 flex flex-col items-center justify-center p-4 text-center">
                <span className="font-blackletter text-sm text-ink-950 mb-2">Prima Materia</span>
                <p className="font-renaissance text-xs italic text-ink-950/80">
                  Whiskers twitch in slumber; a golden wheel pulses beneath ancient floorboards.
                </p>
              </div>
            </div>

            <div className="bg-ink-900/80 ink-border-dark p-6 sm:p-8 md:col-span-2 rounded-sm backdrop-blur-sm shadow-xl">
              <p className="font-renaissance text-lg sm:text-xl text-parchment-200 leading-relaxed italic">
                “Under the forgotten stones of Florence, Sir Rattus dreamed not of simple grain, but of the Prima Materia—the Great Wheel of Cheese that never spoils.”
              </p>
              <div className="mt-4 flex justify-between items-center text-xs tracking-widest text-parchment-400 uppercase">
                <span>Location: Florence Vault</span>
                <span className="text-cheese-400 font-semibold">Scroll to Descend ↓</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Act II */}
      <section className="quest-act min-h-screen flex flex-col justify-center items-center px-6 sm:px-16 relative py-24 border-b border-parchment-200/10 bg-ink-900/30">
        <div className="max-w-4xl w-full z-10 space-y-8">
          <div className="flex items-center space-x-4">
            <span className="font-blackletter text-cheese-400 text-lg sm:text-xl">Actus II</span>
            <div className="h-px bg-parchment-300/20 flex-1" />
          </div>

          <h2 className="font-blackletter text-4xl sm:text-6xl text-parchment-100 leading-tight">
            The Cat King’s Threshold
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            <div className="bg-ink-900/80 ink-border-dark p-6 sm:p-8 md:col-span-2 rounded-sm backdrop-blur-sm shadow-xl">
              <p className="font-renaissance text-lg sm:text-xl text-parchment-200 leading-relaxed italic">
                “‘When you want something with all your soul, Sir Rattus, the very stones of the pantry conspire in your favor.’ King Barnaby lowered his scarred paw, pointing toward the Mediterranean.”
              </p>
              <div className="mt-4 flex justify-between items-center text-xs tracking-widest text-parchment-400 uppercase">
                <span>The Scriptorium Rafters</span>
                <span className="text-cheese-400 font-semibold">The Omen Granted</span>
              </div>
            </div>

            <div className="ink-panel p-4 rounded-sm rotate-[1.5deg] md:col-span-1 shadow-2xl">
              <div className="aspect-square bg-parchment-300/40 border border-ink-950 flex flex-col items-center justify-center p-4 text-center">
                <span className="font-blackletter text-sm text-ink-950 mb-2">Barnaby Rex</span>
                <p className="font-renaissance text-xs italic text-ink-950/80">
                  One slit golden eye watching the pilgrim rat cross the open ledger.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Act VI */}
      <section className="quest-act min-h-screen flex flex-col justify-center items-center px-6 sm:px-16 relative py-24 border-b border-parchment-200/10">
        <div className="max-w-4xl w-full z-10 space-y-8 text-center">
          <span className="font-blackletter text-cheese-400 text-lg sm:text-xl">Actus VI</span>
          <h2 className="font-blackletter text-4xl sm:text-6xl text-parchment-100 leading-tight">
            The Master Alchemist
          </h2>

          <div className="relative mx-auto max-w-2xl bg-ink-900/90 ink-border-dark p-8 sm:p-10 rounded-sm shadow-2xl">
            <p className="font-renaissance text-xl sm:text-2xl text-parchment-100 italic leading-relaxed">
              “‘Listen to your heartbeat,’ spoke the Master before the monolithic arch. ‘It knows where your treasure lies, because wherever your heart is, there your cheese shall be.’”
            </p>
            <div className="mt-6 flex justify-center items-center space-x-2 text-xs tracking-widest uppercase text-cheese-400">
              <span>●</span>
              <span>The Crucible Staircase</span>
              <span>●</span>
            </div>
          </div>
        </div>
      </section>

      {/* Act VIII */}
      <section className="quest-act min-h-screen flex flex-col justify-center items-center px-6 sm:px-16 relative py-24 text-center">
        <div className="max-w-3xl w-full z-10 space-y-6">
          <span className="font-blackletter text-cheese-400 text-xl">Actus VIII</span>
          <h2 className="font-blackletter text-5xl sm:text-7xl text-parchment-100">
            The Magnum Opus
          </h2>
          <p className="font-renaissance text-lg sm:text-xl text-parchment-300 italic max-w-xl mx-auto">
            “The treasure was never across the sea. It was buried where he took his first breath—yet he had to cross the world to earn the eyes to see it.”
          </p>
          <div className="pt-8">
            <button className="px-8 py-3 rounded-sm border border-cheese-400/60 font-renaissance uppercase text-sm tracking-widest text-cheese-300 hover:bg-cheese-400 hover:text-ink-950 transition-all duration-300 shadow-lg">
              Begin Pilgrimage Anew
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default App;
