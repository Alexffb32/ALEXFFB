// The hero text: the festivals that rotate on the left ("We've danced at", each in its own style), the filters on the
// right and the hidden list of cards (the keyboard goes through it; the ring spins to the focused card).
import { FESTIVALS, CATEGORIES } from '../data.js';

export function initClassesUI({ cards, orbit, open, reduced }) {
  // festivals: three at a time, swapping one at a time
  const ul = document.querySelector('.festivals__list');
  const slots = [0, 1, 2].map(() => {
    const li = document.createElement('li');
    const s = document.createElement('span');
    li.append(s);
    ul.append(li);
    return s;
  });
  const put = (s, f) => {
    s.className = `festival festival--${f.kind}`;
    s.textContent = f.name;
  };
  slots.forEach((s, i) => put(s, FESTIVALS[i]));
  if (!reduced) {
    let next = 3;
    let k = 0;
    setInterval(() => {
      if (document.hidden || ul.getBoundingClientRect().bottom < 0) return;
      const s = slots[k % 3];
      const f = FESTIVALS[next % FESTIVALS.length];
      s.classList.add('exit');
      setTimeout(() => {
        put(s, f);
        s.classList.add('enter');
        requestAnimationFrame(() => requestAnimationFrame(() => s.classList.remove('enter')));
      }, 480);
      next++;
      k++;
    }, 2200);
  }

  // filters by category, with the count
  const filters = document.querySelector('.filters__list');
  const count = (id) => (id === 'all' ? cards.length : cards.filter((c) => c.item.category === id).length);
  const buttons = CATEGORIES.filter((c) => count(c.id) > 0).map((c) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter';
    b.dataset.filter = c.id;
    b.setAttribute('aria-pressed', c.id === 'all' ? 'true' : 'false');
    b.innerHTML = `${c.name}<sup>${count(c.id)}</sup>`;
    li.append(b);
    filters.append(li);
    return b;
  });
  const hiddenList = document.querySelector('.cards-list');
  function filter(id) {
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.filter === id ? 'true' : 'false');
    orbit.filter(id);
    for (const li of hiddenList.children) li.hidden = !(id === 'all' || li.dataset.category === id);
  }
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('.filter');
    if (b) filter(b.dataset.filter);
  });

  // hidden list: one button per card (screen reader and keyboard)
  cards.forEach((c, i) => {
    const li = document.createElement('li');
    li.dataset.category = c.item.category;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sr-only';
    b.textContent = `${c.item.title}: ${c.item.subtitle}`;
    b.addEventListener('focus', () => orbit.focusOn(i));
    b.addEventListener('blur', () => orbit.focusOn(null));
    b.addEventListener('click', () => open(c.item, b));
    li.append(b);
    hiddenList.append(li);
  });
  return { filter };
}
