// Accessories rail (desktop): moves sideways with the scroll while the section passes (the preview recorded by scrolling shows
// the whole rail) and can be dragged and flung with momentum on top of that. On mobile it's a native drag row. On desktop the cursor becomes a "Drag" circle
// over the rail. A drag of more than 6 px doesn't become a click; keyboard focus brings the card onto the screen.
import { gsap, ScrollTrigger, clamp, desktop } from './ease.js';

export function rail() {
  const root = document.querySelector('[data-rail]');
  if (!root) return;
  const row = root.querySelector('[data-row]');
  // on mobile the row scrolls sideways under the finger (overflow and snap in the CSS): no rail pinned to the scroll
  if (!desktop()) return;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let D = 0; // how far the row runs past the screen
  let base = 0; // scroll part (0 to -D)
  let extra = 0; // drag part
  let x = 0, v = 0, holding = false, x0 = 0, e0 = 0, last = 0, tLast = 0, moved = 0;
  // the section stays pinned while the rail runs: its height is the screen + the rail's path + the stretch in which the
  // next section rises over it (the rail has already stopped there)
  const section = root.closest('.accessories');
  const path = () => Math.max(innerHeight * 0.6, D * 1.15);
  const measure = () => {
    D = Math.max(0, row.scrollWidth - root.clientWidth);
    section.style.height = `${Math.round(innerHeight + path() + innerHeight * 0.6)}px`;
  };
  measure();
  addEventListener('resize', measure);
  ScrollTrigger.create({ trigger: section, start: 'top top', end: () => `+=${path()}`, onUpdate: (st) => { base = -st.progress * D; }, invalidateOnRefresh: true });
  const target = () => clamp(base + extra, -D, 0);
  gsap.ticker.add(() => {
    if (!holding && Math.abs(v) > 0.05) { extra += v; v *= 0.93; }
    // dragging doesn't let the sum go past the ends
    const a = target();
    if (a === 0 || a === -D) extra = a - base;
    if (Math.abs(a - x) < 0.05) return;
    x += (a - x) * 0.14;
    row.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
  });

  root.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.card__size, .fav')) return;
    holding = true; moved = 0; v = 0;
    x0 = e.clientX; e0 = extra; last = e.clientX; tLast = performance.now();
    root.setPointerCapture(e.pointerId);
    root.classList.add('is-dragging');
    cursor?.classList.add('is-held');
  });
  root.addEventListener('pointermove', (e) => {
    if (cursor) gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.25, ease: 'n-out', overwrite: 'auto' });
    if (!holding) return;
    const dx = e.clientX - x0;
    moved = Math.max(moved, Math.abs(dx));
    extra = e0 + dx;
    const now = performance.now();
    v = ((e.clientX - last) / Math.max(8, now - tLast)) * 16;
    last = e.clientX; tLast = now;
  });
  const release = () => {
    if (!holding) return;
    holding = false;
    root.classList.remove('is-dragging');
    cursor?.classList.remove('is-held');
  };
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);
  root.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  root.addEventListener('focusin', (e) => {
    const item = e.target.closest('.rail__item');
    if (!item) return;
    const r = item.getBoundingClientRect();
    const c = root.getBoundingClientRect();
    if (r.left < c.left) extra += c.left - r.left + 20;
    else if (r.right > c.right) extra -= r.right - c.right + 20;
  });

  let cursor = null;
  if (mouse) {
    cursor = document.createElement('div');
    cursor.className = 'cursor-drag';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.textContent = 'Arrasta';
    document.body.append(cursor);
    root.addEventListener('pointerenter', (e) => { gsap.set(cursor, { x: e.clientX, y: e.clientY }); cursor.classList.add('is-on'); });
    root.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    // over the buy panel the cursor goes back to normal
    root.addEventListener('pointerover', (e) => cursor.classList.toggle('is-on', !e.target.closest('.card__size, .fav')));
    addEventListener('scroll', () => { if (cursor.classList.contains('is-on') && !root.matches(':hover')) cursor.classList.remove('is-on'); }, { passive: true });
  }
}
