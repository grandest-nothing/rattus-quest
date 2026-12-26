import React from 'react';
import { useQuestStore } from '../store';

export const SirRattusWalker: React.FC = () => {
  const scrollProgress = useQuestStore((s) => s.scrollProgress);

  // Compute walk cycle phase based on scroll distance
  const cycle = Math.sin(scrollProgress * Math.PI * 40);
  const legLeftAngle = cycle * 24;
  const legRightAngle = -cycle * 24;
  const capeSway = Math.cos(scrollProgress * Math.PI * 25) * 12;
  const whiskerTwitch = Math.sin(scrollProgress * Math.PI * 50) * 4;

  // Calculate vertical progression down the page (from top 12% to bottom 85%)
  const topPercent = 12 + scrollProgress * 73;
  // S-curve horizontal wobble simulating walking down a winding dungeon path
  const leftOffset = Math.sin(scrollProgress * Math.PI * 6) * 45;

  return (
    <div
      className="fixed z-30 pointer-events-none transition-all duration-100 ease-out"
      style={{
        top: `${topPercent}%`,
        left: `calc(50% + ${leftOffset}px)`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      <div className="relative w-24 h-28 filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.8)]">
        <svg
          viewBox="0 0 100 120"
          className="w-full h-full text-ink-950"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Flowing Alchemist Cape (Yellow/Ochre) */}
          <path
            d={`M 50 45 Q ${35 + capeSway} 80 ${25 + capeSway} 105 L ${75 + capeSway} 105 Q ${65 + capeSway} 80 50 45 Z`}
            fill="#e5a93c"
            stroke="#0e0d0b"
            strokeWidth="3"
          />

          {/* Rat Left Leg / Paw */}
          <g transform={`rotate(${legLeftAngle} 42 95)`}>
            <line x1="42" y1="92" x2="38" y2="112" stroke="#0e0d0b" strokeWidth="3" />
            <line x1="38" y1="112" x2="32" y2="114" stroke="#0e0d0b" strokeWidth="3.5" />
          </g>

          {/* Rat Right Leg / Paw */}
          <g transform={`rotate(${legRightAngle} 58 95)`}>
            <line x1="58" y1="92" x2="62" y2="112" stroke="#0e0d0b" strokeWidth="3" />
            <line x1="62" y1="112" x2="68" y2="114" stroke="#0e0d0b" strokeWidth="3.5" />
          </g>

          {/* Hooded Head & Snout */}
          <path
            d="M 38 48 C 35 30, 42 20, 50 16 C 58 20, 65 30, 62 48 Z"
            fill="#cbbba0"
            stroke="#0e0d0b"
            strokeWidth="2.5"
          />
          {/* Rodent Snout Tip */}
          <ellipse cx="50" cy="22" rx="3.5" ry="2.5" fill="#0e0d0b" />

          {/* Whiskers with animation */}
          <line x1="46" y1="23" x2="30" y2={21 + whiskerTwitch} stroke="#0e0d0b" strokeWidth="1.2" />
          <line x1="46" y1="25" x2="28" y2={27 - whiskerTwitch} stroke="#0e0d0b" strokeWidth="1.2" />
          <line x1="54" y1="23" x2="70" y2={21 - whiskerTwitch} stroke="#0e0d0b" strokeWidth="1.2" />
          <line x1="54" y1="25" x2="72" y2={27 + whiskerTwitch} stroke="#0e0d0b" strokeWidth="1.2" />

          {/* Tiny Alchemical Sword & Belt */}
          <line x1="32" y1="65" x2="24" y2="88" stroke="#f4c430" strokeWidth="2.5" />
          <circle cx="33" cy="64" r="2.5" fill="#e5a93c" stroke="#0e0d0b" />
        </svg>

        {/* Small Footstep Dust Dash Particle */}
        <div
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-parchment-200/40 rounded-full blur-[1px] transition-transform duration-75"
          style={{ transform: `scaleX(${Math.abs(cycle)})` }}
        />
      </div>
    </div>
  );
};
