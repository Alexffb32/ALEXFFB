// "Those who climb / know": pinned to the scroll, the photo window grows from the center until it covers the screen edge to edge (the corners
// go from 28 px to zero) and the photo inside it pulls back (zoom out). At a step, the letters of the two phrases scatter and
// fade, by time, each to its own side; scrolling back above the step, they come back.
import { gsap, ScrollTrigger } from './ease.js';

export function climb() {
  const s = document.querySelector('.climb');
  if (!s) return;
  const win = s.querySelector('.climb__window');
  const img = s.querySelector('.climb__img');
  const letters = [...s.querySelectorAll('.climb__quote .l')];
  const shrink = document.documentElement.classList.contains('reduced');
  if (shrink) return;
  const S0 = 0.3; // the window starts at 30% of the screen
  const corner = (sc, p) => { win.style.borderRadius = `${((28 * (1 - p)) / sc).toFixed(2)}px`; };
  const st = { p: 0 };
  corner(S0, 0);
  gsap.set(win, { scale: S0 });
  gsap.set(img, { scale: 1.3 });
  gsap.to(st, {
    p: 1, ease: 'none',
    scrollTrigger: { trigger: s, start: 'top top', end: () => `bottom-=${Math.round(innerHeight * 0.6)} bottom`, scrub: 0.6, invalidateOnRefresh: true },
    onUpdate: () => {
      const e = st.p < 0.5 ? 4 * st.p ** 3 : 1 - (-2 * st.p + 2) ** 3 / 2; // easeInOutCubic
      const sc = S0 + (1 - S0) * e;
      gsap.set(win, { scale: sc });
      gsap.set(img, { scale: 1.3 - 0.3 * e });
      corner(sc, e);
    },
  });
  // where each letter goes: outward (the left ones to the left), a little up or down
  const destinations = letters.map((l, i) => {
    const b = l.closest('.climb__quote--b');
    const side = b ? 1 : -1;
    return { x: side * (60 + Math.random() * 220), y: -30 + Math.random() * 70, r: (Math.random() - 0.5) * 30, d: Math.random() * 0.25 };
  });
  let scattered = false;
  const scatter = (yes) => {
    if (yes === scattered) return;
    scattered = yes;
    letters.forEach((l, i) => {
      const d = destinations[i];
      gsap.to(l, yes
        ? { x: d.x, y: d.y, rotation: d.r, opacity: 0, filter: 'blur(8px)', duration: 1.1, ease: 'n-out', delay: d.d, overwrite: true }
        : { x: 0, y: 0, rotation: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'n-out', delay: d.d * 0.5, overwrite: true });
    });
  };
  ScrollTrigger.create({ trigger: s, start: () => `top+=${Math.round(innerHeight * 0.12)} top`, invalidateOnRefresh: true, onEnter: () => scatter(true), onLeaveBack: () => scatter(false) });
}
