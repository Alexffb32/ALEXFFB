// A foto sobe mais depressa do que a página.
import { gsap } from './ease.js';

export function mountain() {
  const s = document.querySelector('.mountain');
  if (!s || document.documentElement.classList.contains('reduced')) return;
  gsap.fromTo(s.querySelector('.mountain__peak'), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } });
}
