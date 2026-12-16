import { observeReducedMotion, prefersReducedMotion } from './motion';

// The homepage owns this single entrance. The rendered composition is complete
// without JavaScript; no opacity gate delays text, images or contact controls.
const hero = document.querySelector<HTMLElement>('.hero');

if (hero && !prefersReducedMotion() && document.visibilityState === 'visible'
  && hero.getBoundingClientRect().bottom > 0 && typeof hero.animate === 'function') {
  const lifecycle = new AbortController();
  const entrance: Animation[] = [];
  const cancelEntrance = () => entrance.forEach((animation) => animation.cancel());

  const sequence = [
    { selector: '.hero-frame-inner', from: 'translateX(-10px)', duration: 600, delay: 0 },
    { selector: '.hero-artwork', from: 'translateX(10px) scale(.985)', duration: 660, delay: 0 },
    { selector: '.hero-copy', from: 'translateY(8px)', duration: 560, delay: 80 },
  ];
  for (const part of sequence) {
    const target = hero.querySelector<HTMLElement>(part.selector);
    if (!target) continue;
    const animation = target.animate([
      { transform: part.from }, { transform: 'none' },
    ], {
      duration: part.duration, delay: part.delay,
      easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards',
    });
    animation.id = 'hero-entrance';
    entrance.push(animation);
  }
  // Cancellation is an expected outcome when preferences or visibility change.
  void Promise.allSettled(entrance.map((animation) => animation.finished)).then(() => lifecycle.abort());

  observeReducedMotion(() => { if (prefersReducedMotion()) cancelEntrance(); }, lifecycle.signal);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') cancelEntrance();
  }, { signal: lifecycle.signal });
  window.addEventListener('pagehide', cancelEntrance, { signal: lifecycle.signal });
}
