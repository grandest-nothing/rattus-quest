import { STOPS, clamp, smooth } from './world';

/* The two guards the wind blows away fade out as their flight ends, so they never hang around between scenes. */
let last = -1;

const frame = () => {
  requestAnimationFrame(frame);
  const guards = document.querySelector<HTMLElement>('.guards');
  if (!guards) return;
  const w = document.documentElement.clientWidth || window.innerWidth;
  const U = Math.min(window.innerHeight / 1000, w / 700);
  const flight = clamp((window.scrollY / U - STOPS.guards[1] - 1250) / 900, 0, 1);
  const opacity = 1 - smooth((flight - 0.7) / 0.3);
  if (Math.abs(opacity - last) < 0.002) return;
  last = opacity;
  guards.style.opacity = opacity.toFixed(3);
};

requestAnimationFrame(frame);
