// Intro: the logo in the middle and the altitude on an odometer counter, rising with the real loading, over two
// doors in the hero background color. Never ends before MIN seconds (the minimum curve) nor before everything has arrived; it
// doesn't react to gestures (it's a preload). The hero is already painted underneath: at the end, logo and number rise and fade, and the doors
// open from a diagonal hairline across the middle of the screen (transform only, nothing repainted); the hero scene arrives with them.
import { gsap } from './ease.js';
import { BRAND } from '../config.js';
import { preload } from './preload.js';
import { lock, release } from './scroll.js';

const MIN = 1.3; // s
const ANG = 7; // band angle in degrees (the doors rotate -ANG: the band rises to the right)
const DIGITS = 5;

export function intro({ entry }) {
  const html = document.documentElement;
  const el = document.querySelector('[data-intro]');
  const imgs = [...document.querySelectorAll('.hero__model[src], .chip__img, .hero__swatches img, .hero__brand img')];
  const load = preload(imgs);
  if (!html.classList.contains('js')) html.classList.remove('opening');
  if (!html.classList.contains('opening')) {
    el?.remove();
    entry(true);
    return;
  }

  lock();
  scrollTo(0, 0);
  const brand = el.querySelector('.intro__brand');
  const alt = el.querySelector('.intro__alt');
  const [top, bottom] = el.querySelectorAll('.door');
  const odo = wheels(el.querySelector('[data-odo]'));
  gsap.set([brand, alt, top, bottom], { x: 0, y: 0 });
  gsap.fromTo(brand, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'n-out' });
  gsap.fromTo(alt, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, ease: 'n-out', delay: 0.08 });

  const t0 = performance.now();
  let shown = 0;
  let arrived = false;
  load.ready.then(() => { arrived = true; });
  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    const floor = 1 - Math.pow(1 - Math.min(1, t / MIN), 3);
    const target = Math.min(arrived ? 1 : load.progress() * 0.97, floor);
    shown += (target - shown) * 0.16;
    if (target === 1 && 1 - shown < 0.0008) shown = 1;
    odo(shown * BRAND.summit);
    if (shown === 1) { gsap.ticker.remove(tick); leave(); }
  };
  gsap.ticker.add(tick);

  function leave() {
    // how far each door travels (on its own axis, perpendicular to the band) for the screen to be fully uncovered
    const rad = (ANG * Math.PI) / 180;
    const half = (innerHeight / 2) * Math.cos(rad) + (innerWidth / 2) * Math.sin(rad) + 24;
    const tl = gsap.timeline({ delay: 0.12 });
    tl.to(brand, { opacity: 0, y: -18, scale: 0.98, duration: 0.34, ease: 'n-in' });
    tl.to(alt, { opacity: 0, y: -12, duration: 0.3, ease: 'n-in' }, '<0.04');
    tl.addLabel('open', '-=0.06');
    tl.to(top, { y: -half, duration: 1, ease: 'n-io' }, 'open');
    tl.to(bottom, { y: half, duration: 1, ease: 'n-io' }, 'open');
    tl.add(() => performance.mark('nix-open'), 'open');
    tl.add(() => entry(false), 'abre+=0.08');
    tl.add(() => { html.classList.remove('opening'); el.remove(); release(); }, 'abre+=1.05');
  }
}

// the odometer counter: each digit is a 0–9 (+0) strip that slides; the lowest digit spins continuously and each higher digit only
// moves when all the lower ones are at 9 (like an odometer). Leading digits that are still zero stay dimmed.
function wheels(root) {
  const strip = '<span class="odo__fita">' + '01234567890'.split('').map((d) => `<span>${d}</span>`).join('') + '</span>';
  root.innerHTML = '';
  const digits = [];
  for (let k = DIGITS - 1; k >= 0; k--) {
    const c = document.createElement('span');
    c.className = 'odo__digit';
    c.innerHTML = strip;
    root.append(c);
    digits[k] = { el: c, strip: c.firstChild };
    if (k === 3) {
      const p = document.createElement('span');
      p.className = 'odo__dot';
      p.textContent = '.';
      root.append(p);
      digits.dot = p;
    }
  }
  let last = -1;
  return (v) => {
    if (Math.abs(v - last) < 0.002) return;
    last = v;
    for (let k = 0; k < DIGITS; k++) {
      const base = 10 ** k;
      let pos;
      if (k === 0) pos = v % 10;
      else {
        const digit = Math.floor(v / base) % 10;
        const rest = v % base; // what the lower digits read
        const back = rest > base - 1 ? rest - (base - 1) : 0; // only on the last turn of the lower digit
        pos = digit + back;
      }
      digits[k].strip.style.transform = `translate3d(0, ${(-pos).toFixed(4)}em, 0)`;
      digits[k].el.classList.toggle('is-dim', v < base && k > 0);
    }
    digits.dot.classList.toggle('is-dim', v < 1000);
  };
}
