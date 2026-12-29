// Internal links move on the house curve (Lenis); "Shop Chrome" and the like scroll up to the hero and switch the color there.
import { goTo } from './scroll.js';

export function anchors({ hero }) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    const y = target.getBoundingClientRect().top + scrollY - (id === 'hero' ? 0 : 20);
    const far = Math.abs(y - scrollY) / innerHeight;
    goTo(y, { dur: Math.min(2.2, 0.9 + far * 0.12) });
    const color = a.dataset.colorLink;
    if (color) setTimeout(() => hero.pick(color), Math.min(2200, 900 + far * 120) + 120);
  });
}
