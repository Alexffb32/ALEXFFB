// Section titles by step: each line (split by <br>) enters its own mask and rises by time when the
// title reaches 85% of the screen, only once (scrolling back doesn't erase it). Also triggers the
// [data-enter-sec] blocks (they rise out of the blur).
import { ScrollTrigger } from './ease.js';

export function reveals(root = document) {
  for (const t of root.querySelectorAll('[data-reveal]')) {
    const lines = t.innerHTML.split(/<br\s*\/?>/i);
    t.innerHTML = lines.map((l) => `<span class="reveal__line"><span class="reveal__txt">${l.trim()}</span></span>`).join('');
    t.classList.add('reveal');
    ScrollTrigger.create({ trigger: t, start: 'top 85%', once: true, onEnter: () => t.classList.add('is-in') });
  }
  for (const b of root.querySelectorAll('[data-enter-sec]')) {
    ScrollTrigger.create({ trigger: b, start: 'top 88%', once: true, onEnter: () => b.classList.add('is-in') });
  }
  // Tab landing on a block that hasn't come in yet: it comes in right away
  document.addEventListener('focusin', (e) => {
    const r = e.target.closest?.('.reveal, [data-enter-sec]');
    if (r) r.classList.add('is-in');
  });
}
