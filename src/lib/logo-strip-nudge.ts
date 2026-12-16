import { observeReducedMotion, prefersReducedMotion } from './motion';

// On narrow screens the logo row scrolls sideways. The first time it comes into
// view, the row glides left and settles back once, to show it can be swiped.
// No loop, no autoplay: skipped for reduced motion, after the visitor has
// touched the row, when the row already fits, and after it ran this session.
const seenKey = 'amjed-logo-nudge';
const list = document.querySelector<HTMLElement>('.logo-strip-list');

function alreadySeen(): boolean {
  try { return sessionStorage.getItem(seenKey) === '1'; } catch { return false; }
}
function markSeen() {
  try { sessionStorage.setItem(seenKey, '1'); } catch { /* Storage is optional. */ }
}

if (list && typeof list.animate === 'function' && typeof IntersectionObserver === 'function' && !alreadySeen()) {
  const lifecycle = new AbortController();
  const running: Animation[] = [];
  const stop = () => {
    running.forEach((animation) => animation.cancel());
    observer.disconnect();
    lifecycle.abort();
  };
  // Any interaction means the visitor has found the row: no hint needed.
  for (const type of ['pointerdown', 'wheel', 'keydown', 'focusin'] as const) {
    list.addEventListener(type, () => { markSeen(); stop(); }, { signal: lifecycle.signal, passive: true });
  }
  observeReducedMotion(() => { if (prefersReducedMotion()) stop(); }, lifecycle.signal);
  window.addEventListener('pagehide', stop, { signal: lifecycle.signal });

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return;
    observer.disconnect();
    const scrollable = list.scrollWidth - list.clientWidth > 8;
    if (!scrollable || list.scrollLeft > 0 || prefersReducedMotion() || document.visibilityState !== 'visible') {
      lifecycle.abort();
      return;
    }
    markSeen();
    for (const item of list.children) {
      running.push((item as HTMLElement).animate([
        { transform: 'none', easing: 'cubic-bezier(.3, 0, .2, 1)' },
        { transform: 'translateX(-3rem)', offset: 0.4, easing: 'cubic-bezier(.45, 0, .15, 1)' },
        { transform: 'none' },
      ], { duration: 1400, delay: 350 }));
    }
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => lifecycle.abort());
  }, { threshold: 0.75 });
  observer.observe(list);
}
