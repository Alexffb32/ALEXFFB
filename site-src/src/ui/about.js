// About: the manifesto rises with regular scrolling and passes over the man, pinned to the middle of the screen. Every letter near his
// silhouette is blown off his body (more sideways than up), spins, shrinks and fades; once he passes, it springs back into
// place on a loose spring that bounces a little: the letters part and close behind him. The silhouette is points of the model itself
// projected onto the screen every frame (main.js). Reduced motion: the letters stay still.
const K = 150; // return spring
const C = 11; // damping (underdamped: overshoots a little)

export function initAbout({ reduced }) {
  const section = document.querySelector('.about');
  const text = section.querySelector('.about__manifesto');
  const letters = [];

  // swaps each text node for words (that don't break) made of letters, keeping the <em> and the punctuation around it
  const split = (no) => {
    for (const child of [...no.childNodes]) {
      if (child.nodeType !== 3) { split(child); continue; }
      const frag = document.createDocumentFragment();
      for (const part of child.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(' '); continue; }
        const p = document.createElement('span');
        p.className = 'w';
        for (const ch of part) {
          const l = document.createElement('span');
          l.className = 'l';
          l.textContent = ch;
          p.append(l);
          letters.push({ el: l, x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, o: 1, moving: false });
        }
        frag.append(p);
      }
      child.replaceWith(frag);
    }
  };
  // screen readers get the whole text; the screen gets the loose letters
  for (const el of [section.querySelector('.about__label'), text]) {
    const reader = document.createElement('span');
    reader.className = 'sr-only';
    reader.textContent = el.textContent.trim();
    const visible = document.createElement('span');
    visible.setAttribute('aria-hidden', 'true');
    visible.className = 'about__letters';
    visible.innerHTML = el.innerHTML;
    el.replaceChildren(reader, visible);
    split(visible);
  }

  let letterHeight = 80;
  // the center of each letter, relative to the section top (without the spring offset)
  function measure() {
    const s = section.getBoundingClientRect();
    for (const l of letters) l.el.style.transform = l.el.style.opacity = '';
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      l.x = r.left + r.width / 2;
      l.y = r.top + r.height / 2 - s.top;
      l.dx = l.dy = l.vx = l.vy = 0;
      l.o = 1;
      l.moving = false;
    }
    letterHeight = parseFloat(getComputedStyle(text).fontSize) || 80;
  }

  // screenTop: the section top on screen (px); points: the man's silhouette in px ({ x, y }), with its box
  function update(dt, { screenTop, points, box }) {
    if (reduced) return;
    const radius = letterHeight * 0.95;
    const radius2 = radius * radius;
    const n = Math.max(1, Math.ceil(dt * 240));
    const h = dt / n;
    const kOp = 1 - Math.exp(-dt * 16); // goes away fast
    const kBack = 1 - Math.exp(-dt * 5); // and comes back slowly, after he passes
    for (const l of letters) {
      const ly = screenTop + l.y;
      // the target: outside the body. Only letters within the height and width of the silhouette look for the nearest point
      let ax = 0, ay = 0, ao = 1;
      if (points && ly > box.y0 - radius && ly < box.y1 + radius && l.x > box.x0 - radius && l.x < box.x1 + radius) {
        let best = radius2, px = 0, py = 0;
        for (const p of points) {
          const ex = l.x - p.x, ey = ly - p.y;
          const d2 = ex * ex + ey * ey;
          if (d2 < best) { best = d2; px = ex; py = ey; }
        }
        if (best < radius2) {
          // q: how close to the body (0 at the edge of the radius, 1 right on it). The letter is blown away from the body's
          // axis and fades; right on the body, it disappears
          const d = Math.sqrt(best) || 1;
          const q = 1 - d / radius;
          const side = Math.sign(l.x - box.mid) || 1;
          ax = side * q * letterHeight * 1.1 + (px / d) * q * letterHeight * 0.3;
          ay = (py / d) * q * letterHeight * 0.5;
          ao = Math.max(0, 1 - q * 2.2);
        }
      }
      if (!l.moving && !ax && !ay) continue;
      for (let i = 0; i < n; i++) {
        l.vx += (-K * (l.dx - ax) - C * l.vx) * h;
        l.vy += (-K * (l.dy - ay) - C * l.vy) * h;
        l.dx += l.vx * h;
        l.dy += l.vy * h;
      }
      l.o += (ao - l.o) * (ao < l.o ? kOp : kBack);
      const still = !ax && !ay && l.o > 0.995 && Math.abs(l.dx) < 0.05 && Math.abs(l.dy) < 0.05 && Math.abs(l.vx) < 0.5 && Math.abs(l.vy) < 0.5;
      if (still) {
        l.dx = l.dy = l.vx = l.vy = 0;
        l.o = 1;
        l.moving = false;
        l.el.style.transform = '';
        l.el.style.opacity = '';
        continue;
      }
      l.moving = true;
      // spins a little toward the side it was thrown and shrinks as it fades
      const rot = Math.max(-18, Math.min(18, l.dx * (16 / letterHeight) + l.vx * 0.004));
      const sc = 0.6 + 0.4 * l.o;
      l.el.style.transform = `translate3d(${l.dx.toFixed(1)}px, ${l.dy.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      l.el.style.opacity = l.o.toFixed(3);
    }
  }

  return { measure, update, section };
}
