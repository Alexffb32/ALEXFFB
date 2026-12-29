// The anatomy jacket: pinned to the scroll, the Sérac flies in from below spinning and lands (only the piece is tied to the scroll, with
// smoothing); by steps (time), the words light up one by one, the four labels pin on and the sticker slaps on. Scrolling
// back above each step, the state goes back with it.
import { gsap, ScrollTrigger } from './ease.js';

export function anatomy() {
  const s = document.querySelector('.anatomy');
  if (!s) return;
  const piece = s.querySelector('.anatomy__piece');
  const words = [...s.querySelectorAll('.anatomy__quote .w')];
  const pins = [...s.querySelectorAll('.pin')];
  const badge = s.querySelector('.anatomy__badge');
  if (document.documentElement.classList.contains('reduced')) {
    words.forEach((p) => p.classList.add('is-lit')); pins.forEach((p) => p.classList.add('is-on')); badge.classList.add('is-on');
    return;
  }
  gsap.timeline({ scrollTrigger: { trigger: s, start: 'top bottom', end: () => `top+=${(s.offsetHeight - innerHeight * 1.6) * 0.42} top`, scrub: 0.8, invalidateOnRefresh: true } })
    .fromTo(piece, { y: '75svh', rotation: -18, scale: 0.78 }, { y: 0, rotation: 0, scale: 1, ease: 'n-out', duration: 1 });
  // after landing, the piece floats gently until the scene ends
  gsap.fromTo(piece, { yPercent: 0 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: s, start: () => `top+=${(s.offsetHeight - innerHeight * 1.6) * 0.42} top`, end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true } });
  // the steps only count the pinned stretch before the next section starts rising over it (--cover, 60% of the screen)
  const mark = (frac, turnOn, turnOff) => ScrollTrigger.create({ trigger: s, start: () => `top+=${frac * (s.offsetHeight - innerHeight * 1.6)} top`, onEnter: turnOn, onLeaveBack: turnOff, invalidateOnRefresh: true });
  words.forEach((p, i) => mark(0.1 + i * 0.05, () => p.classList.add('is-lit'), () => p.classList.remove('is-lit')));
  pins.forEach((p, i) => mark(0.5 + i * 0.09, () => p.classList.add('is-on'), () => p.classList.remove('is-on')));
  mark(0.9, () => badge.classList.add('is-on'), () => badge.classList.remove('is-on'));
}
