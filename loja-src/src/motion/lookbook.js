// Lookbook: pinned to the scroll, the two columns rise at different speeds. Each column starts with its top inside the
// scene and ends with its bottom inside it: the section edge never cuts a photo.
import { gsap } from './ease.js';

export function lookbook() {
  const s = document.querySelector('.lookbook');
  if (!s || document.documentElement.classList.contains('reduced')) return;
  const columns = [...s.querySelectorAll('.column')];
  const slack = [[84, 40], [150, 110]]; // [top at the start, bottom at the end] of each column, in px
  const pace = [1, 0.55];
  columns.forEach((c, i) => {
    const [top, p1] = slack[i];
    const t0 = () => top - (c.parentElement.offsetTop ? 60 : 0); // below the header; on a phone the columns already sit under the text
    gsap.fromTo(c, { y: t0 }, {
      y: () => Math.min(t0(), innerHeight - c.parentElement.offsetTop - c.offsetHeight - p1), ease: 'none',
      // the second column (the four designs) runs its whole way in a little over half of the scroll: it passes faster
      scrollTrigger: { trigger: s, start: 'top top', end: () => `+=${Math.round((s.offsetHeight - innerHeight * 1.6) * pace[i])}`, scrub: 0.7, invalidateOnRefresh: true },
    });
  });
}
