// Numbers: each value counts from zero to its own when the card comes in (by time, once per pass), and the card's
// photo drifts a little inside it with the scroll.
import { gsap, ScrollTrigger } from './ease.js';

const fmt = (v, digits = 0) => v.toLocaleString('pt-PT', { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace('-', '−');

export function numbers() {
  // only the card numbers: the bag count in the header is also [data-count]
  for (const el of document.querySelectorAll('.number [data-count]')) {
    const target = Number(el.dataset.count), digits = (el.dataset.count.split('.')[1] || '').length;
    const st = { v: 0 };
    el.textContent = fmt(0, digits);
    ScrollTrigger.create({
      trigger: el.closest('.number'), start: 'top 85%', once: true,
      onEnter: () => gsap.to(st, { v: target, duration: 1.7, ease: 'n-out', overwrite: true, onUpdate: () => { el.textContent = fmt(st.v, digits); } }),
    });
  }
  for (const img of document.querySelectorAll('.number__img')) {
    gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  const list = document.querySelector('.numbers__list');
  if (list && !document.documentElement.classList.contains('reduced')) {
    gsap.set(list.children, { y: 70, opacity: 0 });
    ScrollTrigger.create({ trigger: list, start: 'top 85%', once: true, onEnter: () => gsap.to(list.children, { y: 0, opacity: 1, duration: 1.1, ease: 'n-out', stagger: 0.08, clearProps: 'transform,opacity' }) });
  }
}
