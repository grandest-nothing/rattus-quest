import React from 'react';
import { useQuestStore } from '../store';

export const RadialHatchMarks: React.FC = () => {
  const currentAct = useQuestStore((s) => s.currentAct);
  const scrollProgress = useQuestStore((s) => s.scrollProgress);

  // Prominently active during Act VII (The Epiphany & Transmutation)
  const isVisible = currentAct === 7;
  const rotation = scrollProgress * 360 * 2;

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-10 flex items-center justify-center overflow-hidden transition-opacity duration-700">
      <svg
        className="w-[800px] h-[800px] sm:w-[1100px] sm:h-[1100px] text-parchment-200/20"
        viewBox="0 0 400 400"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        {Array.from({ length: 48 }).map((_, i) => {
          const angle = (i * 360) / 48;
          return (
            <line
              key={i}
              x1="200"
              y1="40"
              x2="200"
              y2={i % 2 === 0 ? "110" : "135"}
              stroke="currentColor"
              strokeWidth={i % 3 === 0 ? "2" : "1"}
              strokeDasharray={i % 2 === 0 ? "4 3" : "none"}
              transform={`rotate(${angle} 200 200)`}
            />
          );
        })}
      </svg>
    </div>
  );
};
