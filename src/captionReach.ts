import { CAPTIONS } from './world';

/* Text boxes stay open until their anchor is almost out of view: about 94% of half the screen width, in u. */
const w = document.documentElement.clientWidth || window.innerWidth;
const h = window.innerHeight;
const U = Math.min(h / 1000, w / 700);
const edge = Math.round(((w / U) / 2) * 0.94);

for (const c of CAPTIONS) c.reach = Math.max(c.reach ?? 470, edge);
