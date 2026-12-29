// Cards (collection, accessories and "Goes with"): the photo is a link to the product page and saving marks the heart
// with a hop. The grid cards come in staggered.
import { gsap, ScrollTrigger } from './ease.js';

export function collection() {
  for (const card of document.querySelectorAll('.card')) {
    const fav = card.querySelector('.fav');
    fav?.addEventListener('click', (e) => {
      e.stopPropagation();
      const on = fav.getAttribute('aria-pressed') !== 'true';
      fav.setAttribute('aria-pressed', String(on));
      fav.classList.remove('is-bump'); void fav.offsetWidth; fav.classList.add('is-bump');
    });
  }

  // grid entrance: the columns rise in steps when the grid arrives
  const gridEl = document.querySelector('[data-grid]');
  if (gridEl && !document.documentElement.classList.contains('reduced')) {
    const items = [...gridEl.children];
    gsap.set(items, { y: 60, opacity: 0 });
    ScrollTrigger.create({
      trigger: gridEl, start: 'top 82%', once: true,
      onEnter: () => gsap.to(items, { y: 0, opacity: 1, duration: 1.05, ease: 'n-out', stagger: { each: 0.06, grid: 'auto', from: 'start' }, clearProps: 'transform,opacity' }),
    });
  }
}
