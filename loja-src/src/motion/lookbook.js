// Lookbook: pinned to the scroll, the two columns rise at different speeds. Each column starts with its top inside the
// scene and ends with its bottom inside it: the section edge never cuts a photo.
import { gsap } from './ease.js';

export function lookbook() {
  const s = document.querySelector('.lookbook');
  if (!s) return;
  const reduced = document.documentElement.classList.contains('reduced');
  // the clip only downloads and plays while it is on screen; with reduced motion the visitor starts it
  for (const v of s.querySelectorAll('[data-clip]')) {
    v.muted = true;
    if (reduced) { v.controls = true; continue; }
    new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause(); }, { threshold: 0.25 }).observe(v);
  }
  if (reduced) return;
  const columns = [...s.querySelectorAll('.column')];
  const slack = [[40, 40], [170, 110]]; // [top at the start, bottom at the end] of each column, in px
  columns.forEach((c, i) => {
    const [t0, p1] = slack[i];
    gsap.fromTo(c, { y: () => t0 }, {
      y: () => Math.min(t0, innerHeight - c.parentElement.offsetTop - c.offsetHeight - p1), ease: 'none',
      scrollTrigger: { trigger: s, start: 'top top', end: () => `bottom-=${Math.round(innerHeight * 0.6)} bottom`, scrub: 0.7, invalidateOnRefresh: true },
    });
  });
}
