import { HOME, LENGTH, cameraNarrow, cameraWide, smooth } from './world';

/*
  In the last screen, the paper under the ground turns black so the story meets the footer without a gap.
  The black sits behind all the artwork, so the grass, the soil and everything else stay in front of it.
*/
const FADE_FROM = 78300;
const FADE_LEN = 700;
const BELOW = 40; // starts this far under the ground line, hidden behind the ground strip

let layer: HTMLDivElement | null = null;
let last = -1;

const frame = () => {
  requestAnimationFrame(frame);
  const view = document.querySelector<HTMLElement>('.view');
  if (!view) return;
  if (!layer) {
    layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;left:0;right:0;bottom:0;background:#0e0d0b;opacity:0;pointer-events:none;z-index:0';
    view.insertBefore(layer, view.firstChild);
  }
  const w = document.documentElement.clientWidth || window.innerWidth;
  const h = window.innerHeight;
  const U = Math.min(h / 1000, w / 700);
  const s = window.scrollY / U;
  const k = smooth((s - FADE_FROM) / FADE_LEN);
  if (Math.abs(k - last) < 0.002) return;
  last = k;
  if (k < 0.002) {
    layer.style.opacity = '0';
    return;
  }
  const cam = w / U < 1100 ? cameraNarrow : cameraWide;
  const top = h / 2 + (HOME + BELOW - cam.y(LENGTH)) * U;
  layer.style.top = `${top.toFixed(1)}px`;
  layer.style.opacity = k.toFixed(3);
};

requestAnimationFrame(frame);
