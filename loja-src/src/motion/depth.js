// Hero depth: each scene layer (.layer with data-depth, in px) moves against the mouse, the
// back ones less and the front ones more, always lagging (the target is chased at ~7% per frame). Stops when the hero leaves
// the screen; without a mouse (touch) or with reduced motion, it stays still.
import { gsap } from './ease.js';

export function depthLayers(root) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layers = [...root.querySelectorAll('[data-depth]')].map((el) => ({ el, k: Number(el.dataset.depth) || 0 }));
  let mx = 0, my = 0, x = 0, y = 0, visible = true, idle = true, paused = false;
  addEventListener('pointermove', (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
    if (idle) root.classList.add('is-moving');
    idle = false;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mx = 0; my = 0; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(root);
  gsap.ticker.add(() => {
    if (!visible || idle || paused) return;
    x += (mx - x) * 0.07;
    y += (my - y) * 0.07;
    if (Math.abs(mx - x) < 0.0005 && Math.abs(my - y) < 0.0005) { idle = true; root.classList.remove('is-moving'); }
    for (const c of layers) c.el.style.transform = `translate3d(${(-x * c.k).toFixed(2)}px, ${(-y * c.k * 0.55).toFixed(2)}px, 0)`;
  });
  return { pause(yes) { paused = yes; } };
}
