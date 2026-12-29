// Selection box an agent draws around a layer: blue line, handles at the corners, label with the measurement
// and the gray placeholder (with the image icon on large blocks). The hero background's box puts the placeholder behind the
// content, inside the background itself.
import { gsap } from 'gsap';

const ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="m4.5 16.5 4.8-4.8 3.7 3.7 2.4-2.4 4.1 4.1"/><circle cx="15.6" cy="9.4" r="1.5"/></svg>';

// on-screen measurement labels: a box whose label would fall on top of another one goes without its own
const tags = new Set();

export const clearTags = () => tags.clear();

export function box(stage, r, { icon = false, bg = null, large = false } = {}) {
  const el = document.createElement('div');
  el.className = 'cx';
  el.innerHTML = '<i class="cx__h"></i><i class="cx__h"></i><i class="cx__h"></i><i class="cx__h"></i><b class="cx__dims"></b>';
  el.style.transform = `translate(${r.x}px, ${r.y}px)`;
  const dims = el.querySelector('.cx__dims');

  const fill = document.createElement('i');
  fill.className = 'cx__fill';
  if (icon) fill.innerHTML = ICON;
  if (large) fill.classList.add('cx__fill--large');
  if (bg) {
    fill.classList.add('cx__fill--bg');
    bg.append(fill);
  } else {
    el.prepend(fill);
  }
  stage.append(el);

  let alive = true;
  const point = { x: r.x + r.w / 2, y: r.y + r.h };
  const collide = [...tags].some((e) => Math.abs(e.x - point.x) < 70 && Math.abs(e.y - point.y) < 22);
  if (collide) el.classList.add('without-measure');
  else tags.add(point);
  const api = {
    el,
    size(w, h) {
      if (!alive) return;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      dims.textContent = `${Math.round(w)} × ${Math.round(h)}`;
    },
    // box placed: handles and placeholder
    fixed() {
      if (!alive) return;
      el.classList.add('fixed');
      gsap.to(fill, { opacity: 1, duration: 0.22, ease: 'power1.out' });
    },
    // about to type: the placeholder leaves, the line stays
    typing() {
      if (!alive) return;
      el.classList.add('typing');
      gsap.to(fill, { opacity: 0, duration: 0.18, ease: 'power1.out' });
    },
    // content in place: the box disappears (immediately, if the section was completed off screen)
    some(fast = false, dur = 0.3) {
      if (!alive) return;
      alive = false;
      tags.delete(point);
      const strip = () => { el.remove(); fill.remove(); };
      if (fast) return strip();
      gsap.to([el, fill], { opacity: 0, duration: dur, ease: 'power1.out', onComplete: strip, onInterrupt: strip });
    },
  };
  api.size(0, 0);
  return api;
}
