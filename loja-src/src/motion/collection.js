// Buying from the cards (collection, accessories and "Goes with"): hover/focus opens the options panel; picking an
// option adds to the bag with the card flying from the photo to the icon, and the panel confirms for a moment. The photo is a
// link to the product page. Saving marks the heart with a hop. The grid cards come in staggered.
import { gsap, ScrollTrigger } from './ease.js';

export function collection({ bag }) {
  for (const card of document.querySelectorAll('.card')) {
    const photo = card.querySelector('.card__photo');
    const panel = card.querySelector('.card__size');
    const hint = card.querySelector('.card__hint');
    const hintText = hint.textContent;
    const fav = card.querySelector('.fav');
    fav?.addEventListener('click', (e) => {
      e.stopPropagation();
      const on = fav.getAttribute('aria-pressed') !== 'true';
      fav.setAttribute('aria-pressed', String(on));
      fav.classList.remove('is-bump'); void fav.offsetWidth; fav.classList.add('is-bump');
    });
    let time = 0;
    panel.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-size]');
      if (!b) return;
      e.stopPropagation();
      const d = card.dataset;
      const option = b.dataset.size;
      const r = photo.getBoundingClientRect();
      bag.addItem(
        { key: `${d.product}-${option}`, name: d.name, detail: option === 'Em breve' ? d.kind : `${d.kind} · ${option}`, price: Number(d.price.replace('.', '')), img: d.img, bg: d.bg, kind: 'clothing' },
        { source: { x: r.left + r.width / 2, y: r.top + r.height * 0.45 }, openUp: false },
      );
      panel.classList.add('is-done');
      hint.textContent = 'No carrinho ✓';
      clearTimeout(time);
      time = setTimeout(() => { panel.classList.remove('is-done'); hint.textContent = hintText; }, 1800);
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
