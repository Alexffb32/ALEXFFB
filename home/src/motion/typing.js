// Typing: the layer's text becomes one character per element (<x-l>) (the layout stays the final one, just invisible), and the agent
// reveals them one by one in bursts, with the text cursor blinking at the end. When done, the original HTML comes back.
import { gsap } from 'gsap';

export function split(el) {
  const html = el.innerHTML;
  const units = [];
  const advance = (no) => {
    for (const f of [...no.childNodes]) {
      if (f.nodeType === Node.TEXT_NODE) {
        const txt = f.textContent.replace(/\s+/g, ' ');
        if (!txt) { f.remove(); continue; }
        const frag = document.createDocumentFragment();
        for (const ch of txt) {
          // its own element (not <span>), so no span rule on the page grabs the loose letters
          const s = document.createElement('x-l');
          s.className = 'ch';
          s.textContent = ch;
          frag.append(s);
          units.push(s);
        }
        f.replaceWith(frag);
      } else if (f.nodeType === Node.ELEMENT_NODE) {
        // an element without text (the red dot) comes in whole, like one letter
        if (!f.textContent.trim()) { f.classList.add('ch'); units.push(f); }
        else advance(f);
      }
    }
  };
  advance(el);
  return { el, html, units };
}

// undoes the split without recreating the HTML: the letters go back to being text and the inner elements (the marked word)
// stay the same ones
export function join(div) {
  for (const u of div.units) {
    if (u.localName === 'x-l') u.replaceWith(u.textContent);
    else u.classList.remove('ch', 'on');
  }
  div.el.normalize();
}

// time of each character: a short label types slowly enough to be seen; a paragraph goes in fast bursts
function times(units) {
  const n = units.length;
  const cps = Math.min(100, Math.max(22, 18 + n * 0.9));
  const base = 1 / cps;
  let t = 0;
  return units.map((u) => {
    const space = u.textContent === ' ';
    t += space ? base * 0.5 + (Math.random() < 0.22 ? base * 3.5 : 0) : base * (0.55 + Math.random() * 0.9);
    return t;
  });
}

export function typeOut(div, a, stage, source) {
  const { units } = div;
  const ts = times(units);
  const total = ts.at(-1) || 0.01;
  const height = source * 1.12;
  const caret = document.createElement('i');
  caret.className = 'caret';
  caret.style.height = `${height}px`;
  stage.append(caret);

  let k = 0;
  const place = (follow) => {
    const u = units[Math.max(0, k - 1)];
    if (!u) return;
    const r = u.getBoundingClientRect();
    const x = (k ? r.right : r.left) + scrollX;
    const y = r.top + r.height / 2 - height / 2 + scrollY;
    caret.style.transform = `translate(${x}px, ${y}px)`;
    if (follow) {
      a.x += (x + 9 - a.x) * 0.35;
      a.y += (y + height * 0.8 - a.y) * 0.35;
    }
  };
  place(false);

  const p = { t: 0 };
  return new Promise((res) => {
    const end = (ok) => { caret.remove(); res(ok); };
    gsap.to(p, {
      t: total,
      duration: total,
      ease: 'none',
      onUpdate() {
        while (k < units.length && ts[k] <= p.t) units[k++].classList.add('on');
        place(true);
      },
      onComplete: () => { while (k < units.length) units[k++].classList.add('on'); end(true); },
      onInterrupt: () => end(false),
    });
  });
}
