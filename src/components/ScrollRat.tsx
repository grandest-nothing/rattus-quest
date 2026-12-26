import React, { useEffect, useRef, useState } from 'react';

const VIDEO_SRC = '/rat-walk.mp4';
const MAX_FRAMES = 96;
const CYCLES = 3;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const waitFor = (target: EventTarget, ev: string, timeoutMs = 3000) =>
  new Promise<void>((resolve, reject) => {
    const done = () => { cleanup(); resolve(); };
    const fail = () => { cleanup(); reject(new Error('video error')); };
    const timer = window.setTimeout(done, timeoutMs);
    const cleanup = () => {
      window.clearTimeout(timer);
      target.removeEventListener(ev, done);
      target.removeEventListener('error', fail);
    };
    target.addEventListener(ev, done);
    target.addEventListener('error', fail);
  });

export const ScrollRat: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<ImageBitmap[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [progress, setProgress] = useState(0);
  const [blend, setBlend] = useState(true);
  const [pingpong, setPingpong] = useState(false);
  const opts = useRef({ pingpong: false });
  opts.current = { pingpong };

  useEffect(() => {
    let cancelled = false;
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = VIDEO_SRC;

    (async () => {
      try {
        if (video.readyState < 1) await waitFor(video, 'loadedmetadata', 15000);
        const dur = video.duration;
        if (!isFinite(dur) || dur <= 0 || !video.videoWidth) throw new Error('bad video');
        const n = Math.max(2, Math.min(MAX_FRAMES, Math.floor(dur * 24)));
        const w = Math.min(720, video.videoWidth);
        const h = Math.round((w * video.videoHeight) / video.videoWidth);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d')!;
        const out: ImageBitmap[] = [];
        for (let i = 0; i < n; i++) {
          if (cancelled) return;
          video.currentTime = Math.max(0.01, Math.min(dur - 0.01, (i / n) * dur));
          await waitFor(video, 'seeked');
          ctx.drawImage(video, 0, 0, w, h);
          out.push(await createImageBitmap(c));
          setProgress((i + 1) / n);
        }
        if (cancelled) return;
        framesRef.current = out;
        setStatus('ready');
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
      video.removeAttribute('src');
      video.load();
    };
  }, []);

  useEffect(() => {
    if (status !== 'ready') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const frames = framesRef.current;
    const n = frames.length;
    canvas.width = frames[0].width;
    canvas.height = frames[0].height;
    let raf = 0;
    let pos = 0;
    let last = performance.now();

    const target = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
      return p * CYCLES;
    };
    const frameFor = (cyc: number) => {
      if (opts.current.pingpong) {
        const m = ((cyc % 2) + 2) % 2;
        const tri = m < 1 ? m : 2 - m;
        return Math.min(n - 1, Math.floor(tri * n));
      }
      const f = ((cyc % 1) + 1) % 1;
      return Math.floor(f * n) % n;
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      pos += (target() - pos) * (1 - Math.exp(-10 * dt));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frames[frameFor(pos)], 0, 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  return (
    <div style={{ height: `${(CYCLES + 1) * 100}vh`, background: '#e9ddc0', color: '#3b2819', fontFamily: 'serif' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {status === 'ready' && (
          <canvas
            ref={canvasRef}
            style={{ maxHeight: '88vh', maxWidth: '96vw', mixBlendMode: blend ? 'multiply' : 'normal' }}
          />
        )}
        {status === 'loading' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20 }}>Preparing frames... {Math.round(progress * 100)}%</div>
            <div style={{ width: 260, height: 4, background: 'rgba(59,40,25,0.2)', marginTop: 12 }}>
              <div style={{ width: `${progress * 100}%`, height: '100%', background: '#3b2819' }} />
            </div>
          </div>
        )}
        {status === 'error' && (
          <div style={{ maxWidth: 420, textAlign: 'center', fontSize: 18, lineHeight: 1.5 }}>
            Could not load {VIDEO_SRC}. Save the generated walk clip into the project as public/rat-walk.mp4 and reload.
          </div>
        )}
        <div style={{ position: 'absolute', left: 16, right: 16, bottom: 16, display: 'flex', gap: 20, alignItems: 'center', fontSize: 14 }}>
          <a href="#" style={{ color: '#7a4b12' }}>Back to the quest</a>
          <label>
            <input type="checkbox" checked={blend} onChange={(e) => setBlend(e.target.checked)} /> Blend paper away
          </label>
          <label>
            <input type="checkbox" checked={pingpong} onChange={(e) => setPingpong(e.target.checked)} /> Back and forth mode
          </label>
          <span style={{ opacity: 0.7 }}>Scroll down to walk forward, scroll up to walk back.</span>
        </div>
      </div>
    </div>
  );
};

export default ScrollRat;
