// Page scrolling. On the mouse wheel Lenis smooths it, with a brake: the target is never more than SLACK screens
// ahead of where the page is, which gives a cap of ~2 screens per second (a strong flick doesn't run through a pinned
// scene without it showing). On touch the scrolling is the device's own (no scrollTo during the gesture), and with reduced
// motion there's no Lenis at all. Anchor links scroll to the section instead of jumping.
import Lenis from 'lenis';

const SLACK = 0.48;
const slowDown = (t) => 1 - Math.pow(1 - t, 4);

export function createScroll({ reduced }) {
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lenis = !reduced && mouse
    ? new Lenis({ lerp: 0.068, smoothWheel: true, syncTouch: false, autoRaf: false })
    : null;

  if (lenis) {
    lenis.options.virtualScroll = (data) => {
      // on touch, nothing changes (cancelling touchend would kill the click on every button)
      if (data.event.type.includes('touch')) return true;
      const { deltaY, event } = data;
      if (event.ctrlKey || !deltaY) return true;
      const goal = lenis.targetScroll;
      const dir = Math.sign(deltaY);
      const lim = lenis.animatedScroll + dir * SLACK * innerHeight;
      const fresh = dir > 0 ? Math.max(goal, Math.min(goal + deltaY, lim)) : Math.min(goal, Math.max(goal + deltaY, lim));
      data.deltaY = fresh - goal;
      if (Math.abs(data.deltaY) < 0.5) {
        if (event.cancelable) event.preventDefault();
        return false;
      }
      return true;
    };
  }

  const pos = () => (lenis ? lenis.scroll : scrollY);
  const limit = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);

  // an element's destination: its top (the start of the pinned scene); the last one goes to the end of the page
  function dest(el) {
    if (el.id === 'classes') return 0;
    const y = el.getBoundingClientRect().top + pos();
    return Math.min(y, limit());
  }

  function go(goal, { instant = false } = {}) {
    const y = typeof goal === 'number' ? goal : dest(goal);
    if (lenis) {
      lenis.scrollTo(y, instant ? { immediate: true, force: true } : { duration: 1.5, easing: slowDown, force: true });
    } else if (reduced || instant) {
      scrollTo(0, y);
    } else {
      scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = link.getAttribute('href').slice(1);
    const goal = id && document.getElementById(id);
    if (!goal) return;
    e.preventDefault();
    go(goal);
    history.replaceState(null, '', `#${id}`);
    // keyboard focus follows, without scrolling again
    if (goal.id !== 'content') {
      if (!goal.hasAttribute('tabindex')) goal.setAttribute('tabindex', '-1');
      goal.focus({ preventScroll: true });
    }
  });

  return {
    lenis,
    pos,
    go,
    to(on) { if (lenis) (on ? lenis.stop() : lenis.start()); },
    raf(t) { lenis?.raf(t); },
  };
}
