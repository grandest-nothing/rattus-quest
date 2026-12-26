import React from 'react';

interface FloatingFrameVignetteProps {
  title: string;
  text: string;
  align?: 'left' | 'right';
  rotate?: number;
}

export const FloatingFrameVignette: React.FC<FloatingFrameVignetteProps> = ({
  title,
  text,
  align = 'right',
  rotate = 0,
}) => {
  return (
    <div
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`relative w-full max-w-[280px] p-3 rounded-sm shadow-2xl transition-all duration-500 hover:scale-105 border-2 border-ink-950 bg-parchment-100 text-ink-950 ${
        align === 'right' ? 'ml-auto' : 'mr-auto'
      }`}
    >
      {/* Hand-drawn ink frame border styling */}
      <div className="border border-ink-950/40 p-4 bg-parchment-200/50 flex flex-col justify-between aspect-[4/3] relative overflow-hidden">
        {/* Subtle cross-hatching background accent */}
        <div className="absolute inset-0 opacity-[0.08] pointer-events-none bg-[radial-gradient(#3c3c3c_1px,transparent_1px)] [background-size:8px_8px]" />

        <div className="relative z-10 flex items-center justify-between border-b border-ink-950/20 pb-2 mb-2">
          <span className="font-blackletter text-sm text-ink-950 tracking-wider font-semibold">
            {title}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-ochre-500" />
        </div>

        <p className="relative z-10 font-renaissance text-xs italic text-ink-950/85 leading-relaxed">
          {text}
        </p>

        <div className="relative z-10 pt-2 flex justify-between items-center text-[10px] tracking-widest text-ink-950/50 uppercase">
          <span>Obs. Specimen</span>
          <span>Fig. 16/32</span>
        </div>
      </div>
    </div>
  );
};
