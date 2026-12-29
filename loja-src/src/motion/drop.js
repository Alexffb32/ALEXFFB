// Next drop: live countdown (the target is relative to the visit, so the demo never reaches zero). The waitlist
// form is the same as the footer's (motion/waitlist.js).
import { gsap } from './ease.js';

const two = (n) => String(n).padStart(2, '0');

export function drop() {
  const r = document.querySelector('[data-clock]');
  if (r) {
    const target = Date.now() + (((39 * 24 + 6) * 60 + 41) * 60 + 27) * 1000;
    const fields = { d: r.querySelector('[data-days]'), h: r.querySelector('[data-hours]'), m: r.querySelector('[data-min]'), s: r.querySelector('[data-sec]') };
    let before = {};
    const tick = () => {
      let t = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v = { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
      for (const k of Object.keys(v)) {
        if (v[k] === before[k]) continue;
        fields[k].textContent = two(v[k]);
        if (before[k] !== undefined) gsap.fromTo(fields[k], { yPercent: -35, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'n-out' });
      }
      before = v;
      r.setAttribute('aria-label', `${v.d} days, ${v.h} hours and ${v.m} minutes until launch`);
    };
    tick();
    setInterval(tick, 1000);
  }
}
