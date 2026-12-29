/*
  Two additions to the last screen:
  - Sir Rattus, in a round frame behind the cheese, so he appears as slices are taken away.
  - A quote on the left side of the screen.
  The picture is art/sir-rattus-bust.png.
*/
const QUOTE =
  "These creatures you call mice are not as they appear. They are merely the protrusion into our dimension of vast hyper intelligent, pan-dimensional beings. This business with the cheese and squeaking is just a front. They've been experimenting on you.";
const SOURCE = 'https://movie-sounds.org/slartibartfast';

const CSS = `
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
  font-family: 'Almendra', serif;
  color: #f2ebd9;
}
.fx-quote p {
  margin: 0 0 12px;
  font-size: clamp(14px, 1.3vw, 19px);
  line-height: 1.5;
  font-style: italic;
  opacity: 0.88;
}
.fx-quote footer {
  font-size: clamp(13px, 1.1vw, 16px);
  color: #f4c430;
}
.fx-quote a {
  color: #f4c430;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.fx-quote a:hover,
.fx-quote a:focus-visible {
  color: #fff0b0;
}
@media (max-width: 900px) {
  .fx-quote {
    display: none;
  }
}
`;

const mount = () => {
  const fx = document.querySelector<HTMLElement>('#after-story .fx');
  const wheel = fx?.querySelector<HTMLElement>('.fx-wheel');
  const cheese = wheel?.querySelector('.fx-cheese');
  if (!fx || !wheel || !cheese) return false;
  if (fx.dataset.extra) return true;
  fx.dataset.extra = '1';

  const style = document.createElement('style');
  style.textContent = CSS;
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
  by.append('\u2014 ');
  const link = document.createElement('a');
  link.href = SOURCE;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.title = 'More quotes for Slartibartfast';
  link.textContent = 'Slartibartfast';
  by.appendChild(link);
  quote.append(text, by);
  fx.appendChild(quote);
  return true;
};

if (!mount()) {
  const timer = window.setInterval(() => {
    if (mount()) window.clearInterval(timer);
  }, 100);
}
