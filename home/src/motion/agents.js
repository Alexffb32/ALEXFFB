// The agents: colored cursors from a multiplayer editor. Each one has a position in the document (x, y), a mode
// (arrow, crosshair or text) and moves along a curve to where it will work. A single ticker draws them all.
import { gsap } from 'gsap';

export const COLORS = [
  '#8be3c9', '#ffd36e', '#c2a8ff', '#ff9fb8', '#72d4ff', '#ffb07c',
  '#a6ee8c', '#f5a6ff', '#9fb4ff', '#ffe28f', '#7ff0dd', '#ff9a6b',
  '#c6ec8a', '#ffc6a8', '#9ee6ff', '#dcb4ff', '#ffd0e4', '#b7f5c4',
  // the ones that arrive as reinforcement in the lower sections
  '#ffe0a3', '#a8c8ff', '#f0b8ff', '#8ff0b0', '#ffb3c8', '#b9e8ff',
  '#ffcf8a', '#c8b8ff', '#d8f09a', '#ffbfa0',
];

const SVG = `
<svg class="ag__arrow" viewBox="0 0 20 20"><path d="M3.6 2.4 17.4 8.7c.8.36.75 1.05-.08 1.3l-5.9 1.75-1.9 6.1c-.25.82-.95.85-1.3.06z"/></svg>
<svg class="ag__aim" viewBox="0 0 20 20"><path class="f" d="M10 3v14M3 10h14"/><path d="M10 3v14M3 10h14"/></svg>
<svg class="ag__ibeam" viewBox="0 0 20 20"><path class="f" d="M7.2 2.8h5.6M10 2.8v14.4M7.2 17.2h5.6"/><path d="M7.2 2.8h5.6M10 2.8v14.4M7.2 17.2h5.6"/></svg>`;

export function freshAgent(i, stage) {
  const el = document.createElement('div');
  el.className = 'ag';
  el.style.setProperty('--c', COLORS[i % COLORS.length]);
  el.innerHTML = SVG;
  stage.append(el);
  return { i, el, color: COLORS[i % COLORS.length], x: -200, y: -200, rx: NaN, ry: NaN, mode: 'arrow', mov: null };
}

export function createAgents(n, stage) {
  const list = [];
  for (let i = 0; i < n; i++) list.push(freshAgent(i, stage));
  const draw = () => {
    for (const a of list) {
      if (a.x === a.rx && a.y === a.ry) continue;
      a.el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
      a.rx = a.x;
      a.ry = a.y;
    }
  };
  gsap.ticker.add(draw);
  return { list, remove: () => { gsap.ticker.remove(draw); list.forEach((a) => a.el.remove()); } };
}

export function mode(a, m) {
  if (a.mode === m) return;
  a.el.classList.remove('is-' + a.mode);
  a.mode = m;
  if (m !== 'arrow') a.el.classList.add('is-' + m);
}

// moves along a curve (quadratic bezier with the control point to one side) and resolves true on arrival, false if another
// movement interrupts it
export function go(a, x, y, o = {}) {
  const x0 = a.x, y0 = a.y;
  const dx = x - x0, dy = y - y0;
  const d = Math.hypot(dx, dy) || 1;
  const k = (Math.random() * 2 - 1) * (o.curve ?? 0.22) * d;
  const cx = x0 + dx / 2 - (dy / d) * k;
  const cy = y0 + dy / 2 + (dx / d) * k;
  const dur = o.dur ?? Math.min(0.85, Math.max(0.26, 0.2 + d / 2100));
  const p = { t: 0 };
  a.mov?.kill();
  return new Promise((res) => {
    a.mov = gsap.to(p, {
      t: 1,
      duration: dur,
      ease: o.ease ?? 'power2.inOut',
      onUpdate() {
        const t = p.t, u = 1 - t;
        a.x = u * u * x0 + 2 * u * t * cx + t * t * x;
        a.y = u * u * y0 + 2 * u * t * cy + t * t * y;
      },
      onComplete: () => res(true),
      onInterrupt: () => res(false),
    });
  });
}

export function stop(a) {
  a.mov?.kill();
  a.mov = null;
}

// ring that opens at the click point, in the agent's color
export function click(a, stage) {
  const el = document.createElement('i');
  el.className = 'click';
  el.style.setProperty('--c', a.color);
  el.style.transform = `translate(${a.x}px, ${a.y}px)`;
  stage.append(el);
  gsap.fromTo(el, { scale: 0.2, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.42, ease: 'power2.out', onComplete: () => el.remove(), onInterrupt: () => el.remove() });
}
