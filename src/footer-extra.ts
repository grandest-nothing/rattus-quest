/*
  Additions to the last screen:
  - Sir Rattus, in a round frame behind the cheese, so he appears as slices are taken away.
  - A quote on the left side of the screen, set in Jim Nightshade; the name under it stays in Almendra.
  - A card under each meaning pill when the pointer rests on it: a small Tree of Life with that sphere lit, and a line on what it stands for.
  - A linked credit to The Alchemist at the bottom right.
  The picture is art/sir-rattus-bust.png.
*/
const QUOTE =
  "These creatures you call mice are not as they appear. They are merely the protrusion into our dimension of vast hyper intelligent, pan-dimensional beings. This business with the cheese and squeaking is just a front. They've been experimenting on you.";
const FONT = 'https://fonts.googleapis.com/css2?family=Jim+Nightshade&display=swap';
const ALCHEMIST = 'https://en.wikipedia.org/wiki/The_Alchemist_(novel)';

// name, Hebrew, English meaning, and what the sphere stands for on the Tree of Life
const DETAILS: [string, string, string, string][] = [
  ['Keter', '\u05DB\u05EA\u05E8', 'Crown', 'The highest sphere: pure divine will, and the source from which everything below emanates.'],
  ['Chokmah', '\u05D7\u05DB\u05DE\u05D4', 'Wisdom', 'The first flash of creative insight, a raw force of ideas before they take any form.'],
  ['Binah', '\u05D1\u05D9\u05E0\u05D4', 'Understanding', 'The womb of the tree: it gives wisdom its shape and turns a spark into structure.'],
  ['Chesed', '\u05D7\u05E1\u05D3', 'Mercy', 'Boundless, giving love: generosity that flows outward without measure.'],
  ['Gevurah', '\u05D2\u05D1\u05D5\u05E8\u05D4', 'Strength', 'Discipline, judgment and restraint, the limits that keep mercy from overflowing.'],
  ['Tiferet', '\u05EA\u05E4\u05D0\u05E8\u05EA', 'Beauty', 'The heart of the tree: harmony that balances mercy and severity into one whole.'],
  ['Netzach', '\u05E0\u05E6\u05D7', 'Victory', 'Endurance and persistence: the drive of desire and emotion that keeps going.'],
  ['Hod', '\u05D4\u05D5\u05D3', 'Splendor', 'Intellect and humility: the language and reason that give thought its form.'],
  ['Yesod', '\u05D9\u05E1\u05D5\u05D3', 'Foundation', 'The channel that gathers everything above and carries it toward the world.'],
  ['Malkuth', '\u05DE\u05DC\u05DB\u05D5\u05EA', 'Kingdom', 'The physical world, where all the energies above finally take form.'],
];

// where each sphere sits in the small diagram, and which spheres are joined by a path
const NODES: [number, number][] = [[35, 8], [56, 24], [14, 24], [56, 50], [14, 50], [35, 58], [56, 78], [14, 78], [35, 90], [35, 106]];
const LINKS: [number, number][] = [[0, 1], [0, 2], [0, 5], [1, 2], [1, 5], [1, 3], [2, 5], [2, 4], [3, 4], [3, 5], [4, 5], [3, 6], [4, 7], [5, 6], [5, 7], [5, 8], [6, 7], [6, 8], [7, 8], [6, 9], [7, 9], [8, 9]];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const treeSvg = (lit: number) => {
  const lines = LINKS.map(([a, b]) => `<line x1="${NODES[a][0]}" y1="${NODES[a][1]}" x2="${NODES[b][0]}" y2="${NODES[b][1]}"/>`).join('');
  const dots = NODES.map(([x, y], k) => (k === lit ? `<circle class="on" cx="${x}" cy="${y}" r="6.4"/>` : `<circle cx="${x}" cy="${y}" r="3.6"/>`)).join('');
  return `<svg class="fx-tree" viewBox="0 0 70 114" aria-hidden="true">${lines}${dots}</svg>`;
};

const STYLES = `
.fx-bust {
  position: absolute;
  left: 10%;
  top: 10%;
  width: 80%;
  height: 80%;
  border-radius: 50%;
  object-fit: cover;
  pointer-events: none;
  box-shadow: 0 0 0 2px #1e130b, 0 0 24px rgba(244, 196, 48, 0.25);
}
.fx-quote {
  position: absolute;
  left: clamp(16px, 3vw, 44px);
  top: 50%;
  transform: translateY(-50%);
  z-index: 1;
  width: min(24vw, 340px);
  margin: 0;
  padding: 4px 0 4px 18px;
  border-left: 2px solid rgba(244, 196, 48, 0.7);
  text-align: left;
  color: #f2ebd9;
}
.fx-quote p {
  margin: 0 0 12px;
  font-family: 'Jim Nightshade', cursive;
  font-style: normal;
  font-size: clamp(16px, 1.55vw, 23px);
  line-height: 1.45;
  opacity: 0.92;
}
.fx-quote footer {
  font-family: 'Almendra', serif;
  font-size: clamp(13px, 1.1vw, 16px);
  color: #f4c430;
}
@media (max-width: 900px) {
  .fx-quote {
    display: none;
  }
}
.fx-source {
  position: absolute;
  right: clamp(16px, 3vw, 32px);
  bottom: clamp(14px, 3vh, 28px);
  z-index: 2;
  margin: 0;
  font-family: 'Almendra', serif;
  font-size: 17px;
  color: #f2ebd9;
}
.fx-source a {
  color: inherit;
  text-decoration: none;
  border-bottom: 1px solid rgba(244, 196, 48, 0.5);
  transition: color 0.25s, border-color 0.25s;
}
.fx-source a:hover,
.fx-source a:focus-visible {
  color: #f4c430;
  border-color: #f4c430;
  outline: none;
}
@media (max-width: 600px) {
  .fx-source {
    font-size: 14px;
    right: 12px;
  }
}
.fx-card {
  position: absolute;
  z-index: 100000;
  display: flex;
  gap: 14px;
  align-items: center;
  width: min(310px, 86vw);
  padding: 14px 16px;
  border: 1px solid rgba(244, 196, 48, 0.6);
  border-radius: 14px;
  background: rgba(18, 15, 11, 0.97);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6);
  color: #f2ebd9;
  text-align: left;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-6px);
  transition: opacity 0.2s, transform 0.2s, visibility 0.2s;
  pointer-events: none;
}
.fx-card.on {
  opacity: 1;
  visibility: visible;
  transform: none;
}
.fx-card-art {
  flex: none;
  width: 66px;
}
.fx-tree {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
.fx-tree line {
  stroke: rgba(242, 235, 217, 0.35);
  stroke-width: 0.8;
}
.fx-tree circle {
  fill: #1e130b;
  stroke: rgba(242, 235, 217, 0.6);
  stroke-width: 1;
}
.fx-tree circle.on {
  fill: #f4c430;
  stroke: #fff0b0;
  stroke-width: 1.4;
  filter: drop-shadow(0 0 4px rgba(244, 196, 48, 0.9));
}
.fx-card-text {
  min-width: 0;
}
.fx-card-he {
  display: block;
  font-family: serif;
  font-size: 26px;
  line-height: 1.1;
  color: #f4c430;
}
.fx-card-name {
  display: block;
  margin-top: 2px;
  font-family: 'Almendra', serif;
  font-size: 18px;
  font-weight: 700;
}
.fx-card-mean {
  display: block;
  font-family: 'Almendra', serif;
  font-size: 14px;
  opacity: 0.75;
}
.fx-card-text p {
  margin: 6px 0 0;
  font-family: 'EB Garamond', serif;
  font-size: 15px;
  line-height: 1.35;
}
`;

const mount = () => {
  const fx = document.querySelector<HTMLElement>('#after-story .fx');
  const wheel = fx?.querySelector<HTMLElement>('.fx-wheel');
  const cheese = wheel?.querySelector('.fx-cheese');
  const picks = fx?.querySelector<HTMLElement>('.fx-picks');
  if (!fx || !wheel || !cheese || !picks) return false;
  if (fx.dataset.extra) return true;
  fx.dataset.extra = '1';

  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = FONT;
  document.head.appendChild(font);

  const style = document.createElement('style');
  style.textContent = STYLES;
  document.head.appendChild(style);

  const bust = document.createElement('img');
  bust.className = 'fx-bust';
  bust.src = 'art/sir-rattus-bust.png';
  bust.alt = 'Sir Rattus';
  bust.decoding = 'async';
  wheel.insertBefore(bust, cheese);

  const quote = document.createElement('blockquote');
  quote.className = 'fx-quote';
  const text = document.createElement('p');
  text.textContent = `\u201C${QUOTE}\u201D`;
  const by = document.createElement('footer');
  by.textContent = '\u2014 Slartibartfast';
  quote.append(text, by);
  fx.appendChild(quote);

  const source = document.createElement('p');
  source.className = 'fx-source';
  const book = document.createElement('a');
  book.href = ALCHEMIST;
  book.target = '_blank';
  book.rel = 'noopener noreferrer';
  book.textContent = 'The Alchemist - Paulo Coelho';
  source.appendChild(book);
  fx.appendChild(source);

  const card = document.createElement('div');
  card.className = 'fx-card';
  card.setAttribute('role', 'tooltip');
  fx.appendChild(card);

  const hide = () => card.classList.remove('on');
  const show = (chip: HTMLElement) => {
    const i = Number(chip.dataset.i);
    const d = DETAILS[i];
    if (!d) return;
    card.innerHTML = `<div class="fx-card-art">${treeSvg(i)}</div><div class="fx-card-text"><span class="fx-card-he" lang="he">${d[1]}</span><span class="fx-card-name">${d[0]}</span><span class="fx-card-mean">${d[2]}</span><p>${d[3]}</p></div>`;
    const fr = fx.getBoundingClientRect();
    const cr = chip.getBoundingClientRect();
    const w = card.offsetWidth;
    card.style.left = `${clamp(cr.left - fr.left + cr.width / 2 - w / 2, 12, Math.max(12, fr.width - w - 12))}px`;
    card.style.top = `${cr.bottom - fr.top + 10}px`;
    card.classList.add('on');
  };
  const chipOf = (e: Event) => (e.target as Element).closest<HTMLElement>('.fx-chip');

  picks.addEventListener('pointerover', (e) => {
    const chip = chipOf(e);
    if (chip) show(chip);
  });
  picks.addEventListener('pointerout', (e) => {
    const chip = chipOf(e);
    if (chip && !chip.contains((e as PointerEvent).relatedTarget as Node | null)) hide();
  });
  picks.addEventListener('focusin', (e) => {
    const chip = chipOf(e);
    if (chip) show(chip);
  });
  picks.addEventListener('focusout', hide);
  new MutationObserver(hide).observe(picks, { childList: true });
  return true;
};

if (!mount()) {
  const timer = window.setInterval(() => {
    if (mount()) window.clearInterval(timer);
  }, 100);
}
