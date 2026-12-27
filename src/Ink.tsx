import React, { useMemo } from 'react';

/** Small seeded random, so the hand-drawn wobble is the same on every load. */
export const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) | 0;
  return ((seed >>> 8) & 0xffff) / 0xffff;
};

const u = (n: number) => `calc(var(--u) * ${n})`;

/** Three redraws of the same line; the engine shows one at a time, 8 times a second. */
export const Boil: React.FC<{ paths: string[]; className?: string }> = ({ paths, className }) => (
  <>
    {paths.map((d, i) => (
      <path key={i} d={d} className={`boil b${i} ${className ?? ''}`} />
    ))}
  </>
);

type PlaceProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 1 = fixed to the page, above 1 = nearer the reader, below 1 = farther */
  depth?: number;
  /** centre on narrow screens, when it differs */
  narrow?: [number, number];
  /** scale on narrow screens */
  small?: number;
  z?: number;
  className?: string;
  children?: React.ReactNode;
  id?: string;
};

/** Anything pinned to a spot in the world. x,y is the top-left corner. */
export const Place: React.FC<PlaceProps> = ({ x, y, w, h, depth = 1, small = 1, z = 1, className = '', children, id, narrow }) => (
  <div
    className={`place ${className}`}
    id={id}
    data-place={`${x},${y},${w},${h},${depth},${small}${narrow ? `,${narrow}` : ''}`}
    style={{ width: u(w), height: u(h), zIndex: z }}
  >
    {children}
  </div>
);

const wobble = (pts: number[][], r: () => number, amp: number) => {
  let d = '';
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 90));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const j = k ? amp : amp * 0.3;
      d += `${d ? 'L' : 'M'}${(p[0] + (q[0] - p[0]) * t + (r() - 0.5) * j).toFixed(1)} ${(p[1] + (q[1] - p[1]) * t + (r() - 0.5) * j).toFixed(1)}`;
    }
  });
  return d + 'Z';
};

type PanelProps = Omit<PlaceProps, 'children'> & {
  img: string;
  /** part of the picture to show, as fractions: left, top, right, bottom */
  crop: [number, number, number, number];
  /** picture height divided by width */
  ratio?: number;
  /** how far each corner leans, in u: TL, TR, BR, BL (x,y pairs) */
  lean?: number[];
  seed?: number;
  line?: number;
  children?: React.ReactNode;
};

/** A crooked ink-framed comic panel. */
export const Panel: React.FC<PanelProps> = ({ img, crop, ratio = 0.75, lean, seed = 7, line = 6, w, h, children, ...place }) => {
  const { corners, clip, frames } = useMemo(() => {
    const L = lean ?? [6, 14, -4, 2, -10, -4, 8, -12];
    const c = [
      [L[0], L[1]],
      [w + L[2], L[3]],
      [w + L[4], h + L[5]],
      [L[6], h + L[7]],
    ];
    const r = seeded(seed);
    return {
      corners: c,
      clip: `polygon(${c.map((p) => `${((p[0] / w) * 100).toFixed(2)}% ${((p[1] / h) * 100).toFixed(2)}%`).join(',')})`,
      frames: [0, 1, 2].map(() => wobble(c, r, 5)),
    };
  }, [w, h, lean, seed]);
  void corners;
  const [l, t, rgt, b] = crop;
  const iw = w / (rgt - l);
  // cover the panel: use whichever scale fills both directions
  const ih = Math.max(iw * ratio, h / (b - t));
  const fw = ih / ratio;
  return (
    <Place w={w} h={h} {...place}>
      <div className="panel-clip" style={{ clipPath: clip }}>
        <img data-src={`art/${img}.webp`} alt="" decoding="async" style={{ width: u(fw), height: u(ih), left: u(-l * fw), top: u(-t * ih) }} />
        {children}
      </div>
      <svg className="over" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <g fill="none" stroke="var(--line)" strokeWidth={line} strokeLinejoin="round">
          <Boil paths={frames} />
        </g>
      </svg>
    </Place>
  );
};

/** A cut-out drawing with no frame. */
export const Prop: React.FC<Omit<PlaceProps, 'children'> & { img: string; turn?: number }> = ({ img, turn = 0, ...p }) => (
  <Place {...p}>
    <img className="fit" data-src={`art/${img}.webp`} alt="" decoding="async" style={turn ? { transform: `rotate(${turn}deg)` } : undefined} />
  </Place>
);

export const ring = (r: number, seed: number, amp = 0.05) => {
  const rnd = seeded(seed);
  return [0, 1, 2].map(() => {
    const a0 = rnd() * 6.28;
    const k = Array.from({ length: 10 }, () => 1 + (rnd() - 0.5) * amp);
    const pt = (i: number) => {
      const a = a0 + (i / 10) * Math.PI * 2;
      const q = r * k[i % 10];
      return [Math.cos(a) * q, Math.sin(a) * q];
    };
    let d = '';
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = pt(i);
      const [x1, y1] = pt(i + 1);
      const mx = (x0 + x1) / 2;
      const my = (y0 + y1) / 2;
      d += i === 0 ? `M${mx.toFixed(1)} ${my.toFixed(1)}` : '';
      const [x2, y2] = pt(i + 2);
      d += `Q${x1.toFixed(1)} ${y1.toFixed(1)} ${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)}`;
    }
    return d + 'Z';
  });
};

/**
 * Ragged pen strokes that carry solid ink into bare paper.
 * `dir` is the way the strokes point: down (night to page) or left (page to dark).
 */
export const hatch = (length: number, depth: number, dir: 'down' | 'left', seed: number) => {
  const r = seeded(seed);
  let d = '';
  for (let p = -20; p < length; p += 7 + r() * 5) {
    const wave = 0.55 + 0.45 * Math.sin(p / 170 + Math.sin(p / 71));
    const reach = depth * (0.18 + 0.5 * wave * r() + 0.32 * r());
    const half = 3 + r() * 5;
    const bend = (r() - 0.5) * 22;
    d +=
      dir === 'down'
        ? `M${(p - half).toFixed(1)} -4L${(p + bend).toFixed(1)} ${reach.toFixed(1)}L${(p + half).toFixed(1)} -4Z`
        : `M${depth + 4} ${(p - half).toFixed(1)}L${(depth - reach).toFixed(1)} ${(p + bend).toFixed(1)}L${depth + 4} ${(p + half).toFixed(1)}Z`;
  }
  return d;
};
