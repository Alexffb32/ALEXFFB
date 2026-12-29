// Smooth scroll: Lenis in duration mode (each gesture becomes a ~1 s run with an exponential ease-out), on the
// GSAP clock, with ScrollTrigger reading the same position. No Lenis with reduced motion.
// Cap: the wheel target never gets more than CAP screens ahead of the page (~2 screens/s), so a violent gesture doesn't
// cross several sections at once. On touch the scroll is native (the filter returns true: canceling touchend
// would kill button taps on mobile).
import Lenis from 'lenis';
import { gsap, ScrollTrigger, REDUCED } from './ease.js';

const CAP = 1.7;
let lenis = null;

export function createScroll() {
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (REDUCED) return null;
  lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 2,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  lenis.options.virtualScroll = (data) => {
    const { deltaY, event } = data;
    if (event.type.includes('touch') || event.ctrlKey || !deltaY) return true;
    const target = lenis.targetScroll;
    const dir = Math.sign(deltaY);
    const lim = lenis.animatedScroll + dir * CAP * innerHeight;
    const isNew = dir > 0 ? Math.max(target, Math.min(target + deltaY, lim)) : Math.min(target, Math.max(target + deltaY, lim));
    data.deltaY = isNew - target;
    if (Math.abs(data.deltaY) < 0.5) {
      if (event.cancelable) event.preventDefault();
      return false;
    }
    return true;
  };
  return lenis;
}

export const scroller = () => lenis;

/** takes the page to a position (px) with the house curve; without Lenis, it jumps */
export function goTo(y, { instant = false, dur = 1.3 } = {}) {
  const target = Math.max(0, Math.round(y));
  if (matchMedia('(hover: none)').matches) { scrollTo({ top: target, behavior: REDUCED || instant ? 'instant' : 'smooth' }); return; }
  if (lenis && !instant) lenis.scrollTo(target, { duration: dur, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  else if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
  else scrollTo({ top: target, behavior: REDUCED || instant ? 'instant' : 'smooth' });
}

let locks = 0;
export function lock() { if (locks++ === 0) { document.documentElement.classList.add('locked'); lenis?.stop(); } }
export function release() { if (locks > 0 && --locks === 0) { document.documentElement.classList.remove('locked'); lenis?.start(); } }
