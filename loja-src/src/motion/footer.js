// Footer: when the giant name arrives, the letters rise one by one (by time) and the four people appear on top
// of them, each with a hop (only once).
import { gsap, ScrollTrigger } from './ease.js';

export function footer() {
  const n = document.querySelector('[data-giant-name]');
  if (!n) return;
  const letters = [...n.querySelectorAll('.footer__word span')];
  const people = [...n.querySelectorAll('.person')];
  if (document.documentElement.classList.contains('reduced')) { people.forEach((p) => p.classList.add('is-on')); return; }
  gsap.set(letters, { yPercent: 70, opacity: 0 });
  gsap.set(people, { y: 40, scale: 0.7, opacity: 0 });
  ScrollTrigger.create({
    trigger: n, start: 'top 82%', once: true,
    onEnter: () => gsap.timeline()
      .to(letters, { yPercent: 0, opacity: 1, duration: 1.15, ease: 'n-out', stagger: 0.12 })
      .to(people, { y: 0, scale: 1, opacity: 1, duration: 0.75, ease: 'back.out(1.8)', stagger: 0.11 }, 0.55),
  });
}
