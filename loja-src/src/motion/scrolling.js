// Hover doesn't light up on its own with the page scrolling under a still cursor (that's how the preview is recorded).
// The lock (.scrolling on <html>) turns on only with a scroll gesture (wheel, scroll keys) and turns off on the first real
// mouse movement (more than 3 px). It doesn't turn on from the "scroll" event: Lenis keeps scrolling ~1 s after the gesture and,
// turning on every frame, the hover flickered with the mouse moving.
const html = document.documentElement;
let x0 = -1, y0 = -1, x = -1, y = -1;
const turnOn = () => { if (!html.classList.contains('scrolling')) { html.classList.add('scrolling'); x0 = x; y0 = y; } };
addEventListener('wheel', turnOn, { passive: true });
addEventListener('keydown', (e) => { if (['PageDown', 'PageUp', 'Space', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) && !e.target.closest?.('input, textarea')) turnOn(); });
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  x = e.clientX; y = e.clientY;
  if (html.classList.contains('scrolling') && Math.hypot(x - x0, y - y0) > 3) html.classList.remove('scrolling');
}, { passive: true });
