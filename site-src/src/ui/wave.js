// The Styles wave: the 16 names drift down slowly in two columns against the margins (one, on the left, on
// phones), behind the man, swaying on a mirrored sine: on the middle line, lit in white, the names touch the
// margin; away from it, they move in toward the man. Timed; page scrolling only gives a passing push.
// Clicking a name leads to the weekly schedule filtered by it. For the loop to cover the screen, each column repeats the names:
// the copies are only drawing (aria-hidden, out of the Tab order); the 16 originals are the real buttons.
import { STYLES } from '../data.js';

export function initWave({ reduced, onPick }) {
  const root = document.querySelector('.wave');
  // portrait screen (phone and tablet): a single column, on the left margin
  const portrait = matchMedia('(max-width: 760px), (max-width: 1100px) and (orientation: portrait)');
  let columns = [];
  let L = 62;
  let screenHeight = innerHeight;
  let o = 0; // offset (px): grows, and the names move down
  let momentum = 0;
  let goal = null;

  function button(m, copy) {
    const item = document.createElement('div');
    item.setAttribute('role', copy ? 'presentation' : 'listitem');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wave__name';
    b.textContent = m.name;
    b.dataset.style = m.id;
    if (copy) {
      item.setAttribute('aria-hidden', 'true');
      b.tabIndex = -1;
    }
    item.append(b);
    return item;
  }

  function mount() {
    root.replaceChildren();
    screenHeight = innerHeight;
    const single = portrait.matches;
    const groups = single ? [STYLES] : [STYLES.filter((_, i) => i % 2 === 0), STYLES.filter((_, i) => i % 2 === 1)];
    // the line height comes from the CSS (measures a probe item)
    const probe = button(STYLES[0], true);
    probe.className = 'wave__item';
    root.append(probe);
    L = probe.offsetHeight || 62;
    probe.remove();
    columns = groups.map((names, c) => {
      const side = single ? 'mid' : c === 0 ? 'left' : 'right';
      const copies = Math.max(1, Math.ceil((screenHeight + 2 * L) / (names.length * L)));
      const items = [];
      for (let k = 0; k < copies; k++) {
        for (const m of names) {
          const el = button(m, k > 0);
          el.className = `wave__item wave__item--${side}`;
          root.append(el);
          items.push({ el, name: el.firstChild, n: items.length, lit: false });
        }
      }
      return { items, total: items.length * L, side: side === 'right' ? -1 : 1 };
    });
  }
  mount();
  let width = innerWidth;
  addEventListener('resize', () => {
    // on touch, the browser bar doesn't rebuild the wave
    if (innerWidth === width && Math.abs(innerHeight - screenHeight) < 120) return;
    width = innerWidth;
    mount();
  });

  root.addEventListener('click', (e) => {
    const b = e.target.closest('.wave__name');
    if (b) onPick(b.dataset.style);
  });
  // keyboard focus on a name: the wave runs until it's on the middle line
  root.addEventListener('focusin', (e) => {
    const b = e.target.closest('.wave__name');
    if (!b) return;
    for (const col of columns) {
      const it = col.items.find((x) => x.name === b);
      if (!it) continue;
      const mid = screenHeight / 2 - L / 2 + L; // y + L (the loop starts one line above the screen)
      const current = it.n * L + o;
      const desired = mid + Math.round((current - mid) / col.total) * col.total;
      goal = o + (desired - current);
    }
  });
  root.addEventListener('focusout', () => { goal = null; });

  return {
    push(dy) {
      if (reduced || !dy) return;
      momentum = Math.max(-700, Math.min(700, momentum + dy * 1.4));
    },
    update(dt, visible) {
      if (!visible) return;
      if (goal !== null) {
        o += (goal - o) * (1 - Math.exp(-dt * 6));
      } else if (!reduced) {
        o += (22 + momentum) * dt;
      }
      momentum *= Math.exp(-dt * 2.5);
      // x goes from 0 (at the margin, on the middle line) to 2A (inward), half a wave above and below it
      const A = portrait.matches ? 16 : 44;
      const lambda = screenHeight * 0.7;
      const center = screenHeight / 2;
      for (const col of columns) {
        for (const it of col.items) {
          const y = (((it.n * L + o) % col.total) + col.total) % col.total - L;
          const x = col.side * A * (1 - Math.cos((2 * Math.PI * (y + L / 2 - center)) / lambda));
          it.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          const lit = Math.abs(y + L / 2 - center) < L / 2;
          if (lit !== it.lit) {
            it.lit = lit;
            it.el.classList.toggle('lit', lit);
          }
        }
      }
    },
  };
}
