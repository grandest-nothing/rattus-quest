import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { Header } from './components/Header';
import { LanternCanvas } from './components/LanternCanvas';
import { SirRattus3DScene } from './components/SirRattus3DScene';
import { FloatingFrameVignette } from './components/FloatingFrameVignette';
import { RatCompare } from './components/RatCompare';
import { ScrollRat } from './components/ScrollRat';
import { useQuestStore } from './store';

gsap.registerPlugin(ScrollTrigger);

const QuestApp: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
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

    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [setScrollProgress]);

  return (
    <div ref={containerRef} className="relative bg-ink-950 text-parchment-100 min-h-[300vh] selection:bg-cheese-500 selection:text-ink-950">
      <Header />
      <LanternCanvas />

      {/* Pinned Act I 3D Stage (Santioni Scrollytelling Setup) */}
      <section className="sticky top-0 h-screen w-full flex items-center justify-between px-6 sm:px-16 overflow-hidden">
        {/* Real-time 3D Sir Rattus Character Scene */}
        <SirRattus3DScene />

        {/* Left Floating Narrative Dialogue Box */}
        <div className="relative z-20 max-w-md bg-ink-900/85 ink-border-dark p-6 sm:p-8 rounded-sm backdrop-blur-md shadow-2xl space-y-4">
          <div className="flex items-center space-x-3 text-xs tracking-widest uppercase text-cheese-400">
            <span className="font-blackletter text-base">Actus I</span>
            <span>•</span>
            <span className="font-renaissance">Florence Scriptoria</span>
          </div>

          <h2 className="font-blackletter text-4xl sm:text-5xl text-parchment-100 leading-tight">
            The Awakening of Sir Rattus
          </h2>

          <p className="font-renaissance text-base sm:text-lg text-parchment-200/90 leading-relaxed italic">
            “In an immense cellar of forgotten manuscripts, an apprentice white rodent stirs. Bound by his weathered ochre cloak and a single golden ring in his ear, he sniffs the air for signs of the Great Wheel.”
          </p>

          <div className="pt-2 flex items-center justify-between text-xs tracking-widest text-parchment-400/70 uppercase border-t border-parchment-200/10">
            <span>Mouse: Cast Lantern Light</span>
            <span className="text-cheese-400 font-semibold animate-pulse">Scroll to Walk ↓</span>
          </div>
        </div>

        {/* Right Floating Inset Vignette (Matching Active Theory FloatingFrame) */}
        <div className="relative z-20 hidden md:block">
          <FloatingFrameVignette
            title="Aureus Annulus"
            text="The golden ring in his left ear catches the lantern's flicker—an heirloom from the master alchemist."
            align="right"
            rotate={2}
          />
        </div>
      </section>

      {/* Bottom Scroll Prompt & Spacer to provide 300vh scrub distance */}
      <div className="h-[200vh] pointer-events-none" />
    </div>
  );
};

export const App: React.FC = () => {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  if (hash === '#compare') return <RatCompare />;
  if (hash === '#scrollrat') return <ScrollRat />;
  return <QuestApp />;
};

export default App;
