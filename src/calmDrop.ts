/* Marks the header as 'moving' while the page scrolls, so the drop only shows once everything is still. */
const IDLE_MS = 450;
let timer = 0;

const header = () => document.querySelector<HTMLElement>('.header');

const moving = () => {
  header()?.classList.add('moving');
  window.clearTimeout(timer);
  timer = window.setTimeout(() => header()?.classList.remove('moving'), IDLE_MS);
};

for (const ev of ['scroll', 'wheel', 'touchmove']) {
  window.addEventListener(ev, moving, { passive: true });
}
