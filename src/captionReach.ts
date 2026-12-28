import { CAPTIONS } from './world';

/* Text boxes stay open until their anchor is almost out of view: about 94% of half the screen width, in u. */
const w = document.documentElement.clientWidth || window.innerWidth;
const h = window.innerHeight;
const U = Math.min(h / 1000, w / 700);
const edge = Math.round(((w / U) / 2) * 0.94);

/* Boxes whose anchor sits on the left of the scene: the box is still on screen after its anchor leaves, so give extra distance, in u. */
const EXTRA: Record<string, number> = { smelled: 650 };

for (const c of CAPTIONS) c.reach = Math.max(c.reach ?? 470, edge) + (EXTRA[c.id] ?? 0);

/* Scroll windows that differ from world.ts: the king's answer stays until the scriptorium is left, then the next line follows. */
const SPAN: Record<string, [number, number]> = {
  go: [17480, 19500],
  afraid: [19560, 1e9],
  smelled: [39650, 41600],
};

for (const c of CAPTIONS) if (SPAN[c.id]) c.span = SPAN[c.id];
