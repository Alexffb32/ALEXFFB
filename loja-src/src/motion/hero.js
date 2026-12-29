// Hero: the jacket in four colors, in a layered scene (light, mountain range, snow logo, back snow, fog, model,
// front fog, big flakes) that moves with the mouse (depth.js).
// Entrance (when the intro doors open): the camera pulls back from close up, the range and the logo come out of the blur, the
// model steps forward, the snow starts, the title flips upright letter by letter and the rest arrives in steps.
// Color swap: the title tips backward, a circle in the new background color grows from the chip (each text changes color
// when the circle passes it), the camera gives a short jolt, a snow gust crosses the screen and the model swaps
// behind its core, coming out of the blur; the price rolls and the new title flips upright.
import { gsap, ScrollTrigger } from './ease.js';
import { COLORS, money } from '../config.js';
import { snow as makeSnow } from './snow.js';
import { gust as makeGust } from './gust.js';
import { depthLayers } from './depth.js';

// what changes along with the background in each color
const VARS = {
  pitch: { glass: 'rgb(18 20 24 / 0.06)', isActive: 'rgb(255 255 255 / 0.7)', header: 'rgb(18 20 24 / 0.07)', light: 'rgb(255 255 255 / 0.62)', range: 'rgb(112 124 142 / 0.38)', fog: 'rgb(246 247 249 / 0.92)', front: 'rgb(246 247 249 / 0.55)', brand: 0.96 },
  ice: { glass: 'rgb(247 248 250 / 0.14)', isActive: 'rgb(247 248 250 / 0.32)', header: 'rgb(247 248 250 / 0.16)', light: 'rgb(255 255 255 / 0.3)', range: 'rgb(58 70 90 / 0.34)', fog: 'rgb(230 235 242 / 0.6)', front: 'rgb(230 235 242 / 0.34)', brand: 0.62 },
  chrome: { glass: 'rgb(247 248 250 / 0.08)', isActive: 'rgb(247 248 250 / 0.2)', header: 'rgb(247 248 250 / 0.1)', light: 'rgb(178 192 212 / 0.24)', range: 'rgb(160 175 196 / 0.18)', fog: 'rgb(160 175 196 / 0.26)', front: 'rgb(160 175 196 / 0.14)', brand: 0.32 },
  signal: { glass: 'rgb(247 248 250 / 0.07)', isActive: 'rgb(247 248 250 / 0.18)', header: 'rgb(247 248 250 / 0.09)', light: 'rgb(178 192 212 / 0.17)', range: 'rgb(160 175 196 / 0.13)', fog: 'rgb(160 175 196 / 0.2)', front: 'rgb(160 175 196 / 0.11)', brand: 0.25 },
};
const PERSP = 700; // perspective of the flipping letters

export function hero({ bag }) {
  const el = document.querySelector('[data-hero]');
  const header = document.querySelector('[data-header]');
  const scene = el.querySelector('[data-scene]');
  const ink = el.querySelector('[data-ink]');
  const footNew = el.querySelector('[data-foot-new]'); // mobile: the bottom gradient in the new color, clipped along with the background
  const name = el.querySelector('[data-name]');
  const price = el.querySelector('[data-price]');
  const line = el.querySelector('[data-line]');
  const chips = [...el.querySelectorAll('[data-color]')];
  const sizeBtns = [...el.querySelectorAll('[data-size]')];
  const hintEl = el.querySelector('[data-hint]');
  const add = el.querySelector('[data-add]');
  const details = el.querySelector('[data-details]');
  const modelsBox = el.querySelector('.hero__models');
  const models = Object.fromEntries([...el.querySelectorAll('[data-model]')].map((i) => [i.dataset.model, i]));
  const tinted = [...el.querySelectorAll('[data-tint]'), header];
  const snowBack = makeSnow(el.querySelector('[data-snow="bg"]'), 'bg');
  const snowFront = makeSnow(el.querySelector('[data-snow="front"]'), 'front');
  const wind = makeGust(el.querySelector('[data-gust]'));
  const depth = depthLayers(el);
  gsap.set(modelsBox, { xPercent: -50, x: 0 }); // GSAP takes ownership of the model box's transform

  let current = 0;
  let sizeLabel = null;
  let tl = null;
  let pending = null;

  const letters = (txt) => {
    name.textContent = '';
    return [...txt].map((c) => {
      const s = document.createElement('span');
      s.className = 'l';
      s.textContent = c === ' ' ? ' ' : c;
      name.append(s);
      return s;
    });
  };
  const paint = (c, { bg = true } = {}) => {
    const v = VARS[c.id];
    if (bg) el.style.setProperty('--hero-bg', c.bg);
    const props = { '--hero-ink': c.ink, '--glass': v.glass, '--glass-active': v.isActive, '--light': v.light, '--range': v.range, '--fog': v.fog, '--fog-front': v.front, '--brand-a': String(v.brand) };
    for (const [k, val] of Object.entries(props)) el.style.setProperty(k, val);
    header.style.setProperty('--glass-top', v.header);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.bg);
  };
  const snowAt = (d, dur) => { snowBack.density(d, dur); snowFront.density(d, dur); };

  letters(COLORS[0].title);
  paint(COLORS[0]);
  header.style.setProperty('--t', COLORS[0].ink);

  // ENTRANCE
  function entry(instant) {
    const ls = [...name.children];
    const rest = [...el.querySelectorAll('[data-enter]')];
    if (instant) {
      gsap.set([...ls, ...rest, ...chips], { clearProps: 'opacity,transform,filter' });
      snowAt(COLORS[0].snow, 0.01);
      return;
    }
    const brandImg = el.querySelector('.hero__brand img');
    const range = el.querySelector('.hero__range');
    const fogs = el.querySelectorAll('.hero__fog');
    gsap.fromTo(scene, { scale: 1.13 }, { scale: 1, duration: 2, ease: 'n-out', clearProps: 'transform' });
    gsap.fromTo(range, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.8, ease: 'n-out', delay: 0.1, clearProps: 'transform,opacity' });
    gsap.fromTo(brandImg, { opacity: 0, scale: 1.1, filter: 'blur(16px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.6, ease: 'n-out', delay: 0.12, clearProps: 'all' });
    gsap.fromTo(fogs, { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'n-out', delay: 0.2, clearProps: 'opacity' });
    gsap.fromTo(modelsBox, { y: 54, scale: 1.05 }, { y: 0, scale: 1, duration: 1.8, ease: 'n-out', delay: 0.04 });
    snowAt(COLORS[0].snow, 2.4);
    gsap.fromTo(ls, { yPercent: 104, rotationX: -88, opacity: 0, filter: 'blur(10px)' },
      { yPercent: 0, rotationX: 0, opacity: 1, filter: 'blur(0px)', transformPerspective: PERSP, duration: 1.2, ease: 'n-out', stagger: 0.06, delay: 0.42, clearProps: 'filter' });
    gsap.fromTo(rest, { opacity: 0, y: 24, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.05, ease: 'n-out', stagger: 0.08, delay: 0.66, clearProps: 'transform,filter' });
    gsap.fromTo(chips, { opacity: 0, x: 42, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 1.1, ease: 'n-out', stagger: 0.075, delay: 0.56, clearProps: 'transform,filter,opacity' });
    gsap.fromTo(header.children, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1, ease: 'n-out', stagger: 0.07, delay: 0.5, clearProps: 'transform,opacity' });
  }

  // the button price rolls: the old one rises and fades, the new one comes from below
  const rollPrice = (txt) => {
    const s = price.firstElementChild;
    gsap.to(s, {
      yPercent: -100, opacity: 0, duration: 0.2, ease: 'n-in', overwrite: true,
      onComplete: () => { s.textContent = txt; gsap.fromTo(s, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'n-out' }); },
    });
  };

  // COLOR SWAP
  // Everything moves with the circle's edge: the snow cloud rides on it (covering the border between the old and the new color) and
  // each piece swaps when the edge passes it, under the snow: the text changes color, the model swaps, the scene
  // (fog, light, range, logo) changes tone, the new title flips upright and the bottom line comes back. No point on the
  // screen shows the old color after the edge has passed.
  function swap(i, origin) {
    if (i === current) return;
    if (tl?.isActive()) { pending = [i, origin]; return; }
    const fromColor = COLORS[current];
    const toColor = COLORS[i];
    current = i;
    chips.forEach((f, k) => { f.classList.toggle('is-active', k === i); f.setAttribute('aria-checked', String(k === i)); f.tabIndex = k === i ? 0 : -1; });

    const r = el.querySelector('[data-hero-fixed]').getBoundingClientRect();
    const o = (origin.querySelector('.chip__img') || origin).getBoundingClientRect();
    const cx = o.left + o.width / 2 - r.left;
    const cy = o.top + o.height / 2 - r.top;
    const R = Math.hypot(Math.max(cx, r.width - cx), Math.max(cy, r.height - cy)) + 24;
    // the color covers the screen at R, but the edge keeps going straight until the snow riding on it has fully left on the left
    const end = Math.max(R, cx + wind.trail());
    const upTo = (b, fy = 0.5) => Math.hypot(b.left + b.width / 2 - r.left - cx, b.top + b.height * fy - r.top - cy);
    // text: each one holds the old color until the edge reaches it
    const targets = tinted.map((t) => ({ t, d: upTo(t.getBoundingClientRect()), done: false }));
    for (const a of targets) a.t.style.setProperty('--t', fromColor.ink);
    const dModel = upTo(modelsBox.getBoundingClientRect(), 0.45);
    const dTitle = upTo(name.getBoundingClientRect()) + 40;
    const dLine = upTo(line.getBoundingClientRect()) + 30;
    let modelDone = false, sceneDone = false, titleDone = false, lineDone = false;

    const old = models[fromColor.id];
    const isNew = models[toColor.id];
    const swapModel = () => {
      gsap.killTweensOf([old, isNew]);
      gsap.set(old, { zIndex: 1, opacity: 1 });
      isNew.classList.add('is-active');
      gsap.fromTo(isNew, { zIndex: 2, opacity: 0, scale: 1.04, filter: 'blur(12px)' }, {
        opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.38, ease: 'n-out',
        onComplete: () => { old.classList.remove('is-active'); gsap.set([old, isNew], { clearProps: 'all' }); },
      });
    };
    const t0 = performance.now();
    const enterTitle = () => {
      // the old title must be gone (0.45 s) before the new one rises
      const wait = Math.max(0, 0.3 - (performance.now() - t0) / 1000);
      gsap.delayedCall(wait, () => {
        gsap.killTweensOf(name.children);
        const newOnes = letters(toColor.title);
        gsap.fromTo(newOnes, { yPercent: 100, rotationX: -82, opacity: 0, filter: 'blur(10px)' },
          { yPercent: 0, rotationX: 0, opacity: 1, filter: 'blur(0px)', transformPerspective: PERSP, duration: 0.6, ease: 'n-out', stagger: 0.035, clearProps: 'filter' });
      });
    };

    ink.style.background = toColor.bg;
    footNew.style.setProperty('--foot-color', toColor.bg);
    details.setAttribute('href', `product/serac/#${toColor.id}`);
    details.dataset.label = toColor.title;
    const st = { r: 0 };
    gsap.killTweensOf(name.children);
    gsap.to([...name.children], { yPercent: -100, rotationX: 78, opacity: 0, filter: 'blur(8px)', transformPerspective: PERSP, duration: 0.28, ease: 'n-in', stagger: 0.02 });
    gsap.to(line, { opacity: 0, y: -6, filter: 'blur(4px)', duration: 0.18, ease: 'n-in', overwrite: true });
    rollPrice(money(toColor.price));
    snowBack.puff(-1300, 1);
    snowFront.puff(-1800, 1);
    wind.blow({ center: () => cx - st.r, isActive: () => st.r < end - 1, midY: 0.55 });
    // the camera gives a short forward jolt with the gust and comes back
    gsap.timeline().to(scene, { scale: 1.03, duration: 0.3, ease: 'n-out' }).to(scene, { scale: 1, duration: 0.6, ease: 'n-io', clearProps: 'transform' });

    tl = gsap.timeline({
      onComplete: () => {
        el.style.setProperty('--hero-bg', toColor.bg);
        ink.style.clipPath = '';
        footNew.style.clipPath = '';
        if (!modelDone) swapModel();
        if (!sceneDone) { paint(toColor, { bg: false }); snowAt(toColor.snow, 1.1); }
        if (!titleDone) enterTitle();
        if (!lineDone) { line.innerHTML = toColor.line.join('<br>'); gsap.to(line, { opacity: 0.86, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'n-out', clearProps: 'filter,transform' }); }
        for (const a of targets) if (a.t !== header) a.t.style.removeProperty('--t');
        if (pending) { const [k, f] = pending; pending = null; swap(k, f); }
      },
    });
    tl.to(st, {
      r: end, duration: 0.78, ease: 'n-wind', delay: 0.02,
      onUpdate() {
        ink.style.clipPath = footNew.style.clipPath = `circle(${Math.min(st.r, R).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
        for (const a of targets) if (!a.done && st.r >= a.d) { a.done = true; a.t.style.setProperty('--t', toColor.ink); }
        if (!sceneDone && st.r >= dModel * 0.85) { sceneDone = true; paint(toColor, { bg: false }); snowAt(toColor.snow, 0.7); }
        if (!modelDone && st.r >= dModel) { modelDone = true; swapModel(); }
        if (!titleDone && st.r >= dTitle) { titleDone = true; enterTitle(); }
        if (!lineDone && st.r >= dLine) {
          lineDone = true;
          line.innerHTML = toColor.line.join('<br>');
          gsap.to(line, { opacity: 0.86, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'n-out', overwrite: true, clearProps: 'filter,transform' });
        }
      },
    });
  }
  chips.forEach((f, i) => {
    f.tabIndex = i === 0 ? 0 : -1;
    f.addEventListener('click', () => swap(i, f));
    f.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const k = (i + step + chips.length) % chips.length;
      chips[k].focus();
      swap(k, chips[k]);
    });
  });

  // SIZE
  const markSize = (b) => {
    sizeLabel = b.dataset.size;
    sizeBtns.forEach((t) => { t.setAttribute('aria-checked', String(t === b)); t.tabIndex = t === b ? 0 : -1; });
    hintEl.textContent = 'Tamanho';
    hintEl.classList.remove('is-hint');
  };
  sizeBtns.forEach((b, i) => {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', () => markSize(b));
    b.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const k = (i + step + sizeBtns.length) % sizeBtns.length;
      sizeBtns[k].focus();
      markSize(sizeBtns[k]);
    });
  });
  let hintTimer = 0;
  const hint = () => {
    hintEl.textContent = 'Escolhe o tamanho';
    hintEl.classList.add('is-hint');
    gsap.fromTo(sizeBtns, { x: -5 }, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.32)', stagger: 0.035, clearProps: 'transform' });
    sizeBtns[0].focus({ preventScroll: true });
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { if (!sizeLabel) { hintEl.textContent = 'Tamanho'; hintEl.classList.remove('is-hint'); } }, 2600);
  };

  // ADD: the card is born on the model's chest and flies to the bag
  add.addEventListener('click', () => {
    if (!sizeLabel) { hint(); return; }
    const c = COLORS[current];
    const m = models[c.id].getBoundingClientRect();
    bag.addItem(
      { key: `serac-${c.id}-${sizeLabel}`, name: `${c.product} ${c.title}`, detail: `${c.kind} · ${sizeLabel}`, price: c.price, img: c.img, bg: c.bg, kind: 'clothing' },
      { fromColor: { x: m.left + m.width * 0.5, y: m.top + m.height * 0.5 } },
    );
  });

  // covered by the collection, the hero stops drawing (snow and depth); it resumes when the collection scrolls down
  const pause = (yes) => { snowBack.pause(yes); snowFront.pause(yes); depth?.pause(yes); };
  ScrollTrigger.create({ trigger: '.collection', start: 'top top', onEnter: () => pause(true), onLeaveBack: () => pause(false) });

  // picking a color from outside (the collection's "Shop Chrome", the anatomy jacket's "Shop Sérac")
  const pick = (id) => { const i = COLORS.findIndex((c) => c.id === id); if (i >= 0) swap(i, chips[i]); };

  return { entry, pick };
}
