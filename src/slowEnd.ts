/*
  The last scenes (the return, the digging, the golden wheel) pass a notch more slowly:
  from FROM to the end, wheel and trackpad scrolling travels SLOW times its normal distance.
  Each wheel event is caught and a scaled copy is handed on to the smooth scroller.
*/
const FROM = 74600;
const RAMP = 600; // eased in, so there is no sudden stiffness
const SLOW = 0.7;

const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
let passing = false;

const factor = () => {
  const w = document.documentElement.clientWidth || window.innerWidth;
  const U = Math.min(window.innerHeight / 1000, w / 700);
  const t = Math.min(1, Math.max(0, (window.scrollY / U - FROM) / RAMP));
  return 1 - (1 - SLOW) * t * t * (3 - 2 * t);
};

window.addEventListener(
  'wheel',
  (e: WheelEvent) => {
    if (passing || e.ctrlKey || calm.matches) return;
    const k = factor();
    if (k > 0.985) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    passing = true;
    try {
      (e.target ?? window).dispatchEvent(
        new WheelEvent('wheel', {
          deltaX: e.deltaX * k,
          deltaY: e.deltaY * k,
          deltaZ: e.deltaZ,
          deltaMode: e.deltaMode,
          clientX: e.clientX,
          clientY: e.clientY,
          screenX: e.screenX,
          screenY: e.screenY,
          shiftKey: e.shiftKey,
          altKey: e.altKey,
          metaKey: e.metaKey,
          bubbles: true,
          cancelable: true,
        }),
      );
    } finally {
      passing = false;
    }
  },
  { capture: true, passive: false },
);
