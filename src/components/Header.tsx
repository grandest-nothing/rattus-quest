import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useQuestStore } from '../store';

export const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { isAudioMuted, toggleAudio, currentAct } = useQuestStore();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-6 sm:px-10 py-4 flex items-center justify-between ${
        isScrolled
          ? 'bg-ink-950/70 backdrop-blur-md border-b border-parchment-200/10 py-3'
          : 'bg-transparent'
      }`}
    >
      <div className="flex items-baseline space-x-3">
        <h1 className="font-blackletter text-2xl sm:text-3xl tracking-wider text-parchment-200 hover:text-cheese-400 transition-colors cursor-pointer select-none">
          Rattus Quest
        </h1>
        <span className="hidden md:inline-block font-renaissance text-xs tracking-widest uppercase text-parchment-400/60">
          Act {currentAct} of VIII
        </span>
      </div>

      <div className="flex items-center space-x-6">
        <nav className="hidden sm:flex items-center space-x-6 text-sm font-renaissance tracking-wider uppercase text-parchment-300">
          <span className="hover:text-cheese-400 cursor-pointer transition-colors">Chronicle</span>
          <span className="hover:text-cheese-400 cursor-pointer transition-colors">Alchemical Map</span>
          <span className="hover:text-cheese-400 cursor-pointer transition-colors">Lore</span>
        </nav>

        <button
          onClick={toggleAudio}
          className="p-2 rounded-full border border-parchment-200/20 text-parchment-300 hover:text-cheese-400 hover:border-cheese-400/40 transition-colors"
          aria-label="Toggle Audio"
        >
          {isAudioMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>
    </header>
  );
};
