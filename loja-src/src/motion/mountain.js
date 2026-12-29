// Mountain: three depths with the scroll (pinned to the scroll, image only): the sky almost still, the snow logo behind
// the peak sinking slowly, the peak rising faster than the page.
import { gsap } from './ease.js';

export function mountain() {
  const s = document.querySelector('.mountain');
  if (!s) return;
  const st = { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true };
  const brand = s.querySelector('.mountain__brand');
  gsap.set(brand, { rotation: -4 });
  gsap.fromTo(brand, { y: -20, scale: 1.03 }, { y: 50, scale: 1, ease: 'none', scrollTrigger: st });
  gsap.fromTo(s.querySelector('.mountain__peak'), { y: 90 }, { y: -50, ease: 'none', scrollTrigger: { ...st } });
}
