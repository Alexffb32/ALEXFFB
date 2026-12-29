// Product page: color swap (the photos and the price of the color, with the background of the cut-out photos), size or lens,
// "Add to bag" with the card flying from the photo to the bag, the photo index following the scroll, the
// "Goes with" cards (the same buy hover as the home), the transition between pages and the footer.
import { gsap } from './motion/ease.js';
import { createScroll, goTo } from './motion/scroll.js';
import { scrollbar } from './motion/scrollbar.js';
import { bag as makeBag } from './motion/bag.js';
import { reveals } from './motion/reveal.js';
import { collection } from './motion/collection.js';
import { footer } from './motion/footer.js';
import { lists } from './motion/waitlist.js';
import { transition } from './motion/transition.js';
import { fixLinks } from './motion/pages.js';
import { BRAND, money, moneyCents } from './config.js';
import './motion/scrolling.js';

const html = document.documentElement;
window.__nixAlive = true;
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('settled')));
history.scrollRestoration = 'manual';

fixLinks();
const lenis = createScroll();
scrollbar({ lenis });
const bag = makeBag();
reveals();
collection({ bag });
footer();
lists();
transition();

const $ = (s) => document.querySelector(s);
const data = JSON.parse($('#product-data').textContent);
const main = $('.product');
const photos = () => [...document.querySelectorAll('[data-photo]')];
const btnAdd = $('[data-add]');
const price = $('[data-price]');
const btnPrice = $('[data-price-btn]');
const inst = $('[data-inst]');
const colorName = $('[data-color-name]');
const sizeHint = $('[data-size-hint]');
const sizeBtns = [...document.querySelectorAll('[data-size]')].filter((b) => b.closest('[data-size-btns]'));
const colorBtns = [...document.querySelectorAll('[data-color]')];
const root = $('meta[name="root"]').content;

// entrance (after the transition, if it came through it)
setTimeout(() => html.classList.add('pdp-ready'), html.classList.contains('arriving') ? 650 : 60);

// COLOR
let color = data.colors[0];
const pickColor = (id, { animate = true } = {}) => {
  const c = data.colors.find((k) => k.id === id);
  if (!c) return;
  color = c;
  colorBtns.forEach((b) => { const on = b.dataset.color === id; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  colorName.textContent = c.name;
  price.textContent = money(c.price);
  btnPrice.textContent = money(c.price);
  inst.textContent = `or ${BRAND.installments} interest-free payments of ${moneyCents(c.price / BRAND.installments)}`;
  main.style.setProperty('--photo-bg', c.bg);
  // the new color's photos swap with a quick fade, in the same order
  photos().forEach((f, k) => {
    const newOne = c.photos[k];
    if (!newOne) return;
    const img = f.querySelector('img');
    const src = `${root}img/${newOne[1]}.webp`;
    if (img.getAttribute('src') === src) return;
    if (!animate) { img.src = src; return; }
    f.classList.add('is-swapping');
    const pre = new Image();
    pre.src = src;
    (pre.decode ? pre.decode().catch(() => {}) : Promise.resolve()).then(() => setTimeout(() => { img.src = src; img.alt = `${data.name} ${c.name}`; f.classList.remove('is-swapping'); }, 160));
  });
  if (animate) history.replaceState(null, '', `#${id}`);
};
colorBtns.forEach((b, i) => {
  b.addEventListener('click', () => pickColor(b.dataset.color));
  b.addEventListener('keydown', (e) => {
    const p = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!p) return;
    e.preventDefault();
    const k = colorBtns[(i + p + colorBtns.length) % colorBtns.length];
    k.focus();
    pickColor(k.dataset.color);
  });
});
const fromUrl = location.hash.slice(1);
if (fromUrl && data.colors.some((k) => k.id === fromUrl)) pickColor(fromUrl, { animate: false });

// SIZE (or lens)
let sizeLabel = data.sizes.length === 1 ? data.sizes[0] : null;
const brand = (b) => {
  sizeLabel = b.dataset.size;
  sizeBtns.forEach((t) => { t.setAttribute('aria-checked', String(t === b)); t.tabIndex = t === b ? 0 : -1; });
  sizeHint.classList.remove('is-hint');
  sizeHint.textContent = data.options === 'Lens' ? `Lens ${sizeLabel}` : `Size ${sizeLabel}`;
};
sizeBtns.forEach((b, i) => {
  b.addEventListener('click', () => brand(b));
  b.addEventListener('keydown', (e) => {
    const p = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!p) return;
    e.preventDefault();
    const k = sizeBtns[(i + p + sizeBtns.length) % sizeBtns.length];
    k.focus();
    brand(k);
  });
});

// ADD
btnAdd.addEventListener('click', () => {
  if (!sizeLabel) {
    sizeHint.textContent = data.options === 'Lens' ? 'Escolhe a lente' : 'Escolhe o tamanho';
    sizeHint.classList.add('is-hint');
    gsap.fromTo(sizeBtns, { x: -5 }, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.32)', stagger: 0.035, clearProps: 'transform' });
    sizeBtns[0]?.focus({ preventScroll: true });
    return;
  }
  const firstOne = photos()[0];
  const r = firstOne.getBoundingClientRect();
  const visible = r.bottom > 80 && r.top < innerHeight;
  const source = visible ? { x: r.left + r.width / 2, y: Math.max(120, Math.min(innerHeight - 80, r.top + r.height * 0.45)) } : (() => { const b = btnAdd.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })();
  const colorLabel = data.colors.length > 1 ? `${data.name} ${color.name}` : data.name;
  bag.addItem(
    { key: `${data.slug}-${color.id}-${sizeLabel}`, name: colorLabel, detail: sizeLabel === 'Em breve' ? data.kind : `${data.kind} · ${sizeLabel}`, price: color.price, img: `img/${color.photos[0][1]}.webp`, bg: color.bg, kind: data.group },
    { source },
  );
});

// PHOTO INDEX: the most visible photo lights up in the index; clicking scrolls to it
const index = [...document.querySelectorAll('[data-go]')];
const vis = new Map();
const io = new IntersectionObserver((es) => {
  for (const e of es) vis.set(e.target, e.intersectionRatio);
  let best = null, mr = 0;
  for (const [f, r] of vis) if (r > mr) { mr = r; best = f; }
  if (best) index.forEach((a) => a.classList.toggle('is-active', Number(a.dataset.go) === Number(best.dataset.photo)));
}, { threshold: [0, 0.25, 0.5, 0.75, 1] });
photos().forEach((f) => io.observe(f));
index.forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const f = photos()[Number(a.dataset.go)];
  if (f) goTo(f.getBoundingClientRect().top + scrollY - 96, { dur: 1 });
}));
