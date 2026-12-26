import React from 'react';
import { useQuestStore } from '../store';

export const SirRattusWalker: React.FC = () => {
  const scrollProgress = useQuestStore((s) => s.scrollProgress);

  // Map to 16/32 step audio keyframes cadence extracted from reference code:
  // FOOTSTEP_AUDIO_KEYFRAMES = [16, 32]
  const stepPhase = (scrollProgress * 128) % 32;
  const isFootstep16 = stepPhase > 14 && stepPhase < 18;
  const isFootstep32 = stepPhase > 30 || stepPhase < 2;

  // Walk cycle trigonometric curves
  const cycle = Math.sin(scrollProgress * Math.PI * 32);
  const legLeftAngle = cycle * 26;
  const legRightAngle = -cycle * 26;
  const capeSway = Math.cos(scrollProgress * Math.PI * 20) * 14;
  const whiskerTwitch = Math.sin(scrollProgress * Math.PI * 40) * 4;

  // Progression down screen from 12% to 85%
  const topPercent = 12 + scrollProgress * 73;
  // S-curve horizontal wobble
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
      <div className="relative w-24 h-28 filter drop-shadow-[0_12px_18px_rgba(0,0,0,0.85)]">
        <svg
          viewBox="0 0 100 120"
          className="w-full h-full text-ink-950"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Flowing Alchemist Cloak: uColor2 (#b0976a) with Santioni trim */}
          <path
            d={`M 50 45 Q ${34 + capeSway} 80 ${24 + capeSway} 105 L ${76 + capeSway} 105 Q ${66 + capeSway} 80 50 45 Z`}
            fill="#b0976a"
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

          {/* Hooded Head & Snout: uColor1 paper tint (#f3f1e9) */}
          <path
            d="M 38 48 C 35 30, 42 20, 50 16 C 58 20, 65 30, 62 48 Z"
            fill="#f3f1e9"
            stroke="#0e0d0b"
            strokeWidth="2.5"
          />
          <ellipse cx="50" cy="22" rx="3.5" ry="2.5" fill="#0e0d0b" />

          {/* Twitching Whiskers */}
          <line x1="46" y1="23" x2="30" y2={21 + whiskerTwitch} stroke="#0e0d0b" strokeWidth="1.2" />
          <line x1="46" y1="25" x2="28" y2={27 - whiskerTwitch} stroke="#0e0d0b" strokeWidth="1.2" />
          <line x1="54" y1="23" x2="70" y2={21 - whiskerTwitch} stroke="#0e0d0b" strokeWidth="1.2" />
          <line x1="54" y1="25" x2="72" y2={27 + whiskerTwitch} stroke="#0e0d0b" strokeWidth="1.2" />

          {/* Golden Sword Relic */}
          <line x1="32" y1="65" x2="24" y2="88" stroke="#f4c430" strokeWidth="2.5" />
          <circle cx="33" cy="64" r="2.5" fill="#e5a93c" stroke="#0e0d0b" />
        </svg>

        {/* Footstep Pulse matching keyframes 16/32 */}
        {(isFootstep16 || isFootstep32) && (
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-ochre-400/60 rounded-full blur-[1px] animate-ping" />
        )}
      </div>
    </div>
  );
};
