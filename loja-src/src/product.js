// Product page: day and night toggle for the color (the photos of the color, with their background), the photo index following the scroll,
// the "Goes with" cards, the transition between pages and the footer.
import { garmentSwitch } from './ui/garment.js';
import { photoFor } from './data/products.js';
import { rulerPicker } from './ui/ruler-picker.js';
import { createScroll, goTo } from './motion/scroll.js';
import { scrollbar } from './motion/scrollbar.js';
import { reveals } from './motion/reveal.js';
import { collection } from './motion/collection.js';
import { footer } from './motion/footer.js';
import { lists } from './motion/waitlist.js';
import { transition } from './motion/transition.js';
import { fixLinks } from './motion/pages.js';
import './motion/scrolling.js';

const html = document.documentElement;
window.__nixAlive = true;
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('settled')));
history.scrollRestoration = 'manual';

fixLinks();
const lenis = createScroll();
scrollbar({ lenis });
reveals();
collection();
footer();
lists();
transition();

const $ = (s) => document.querySelector(s);
const data = JSON.parse($('#product-data').textContent);
const main = $('.product');
const photos = () => [...document.querySelectorAll('[data-photo]')];
const colorName = $('[data-color-name]');
const toggle = $('[data-tone-toggle]');
const root = $('meta[name="root"]').content;

// entrance (after the transition, if it came through it)
setTimeout(() => html.classList.add('pdp-ready'), html.classList.contains('arriving') ? 650 : 60);

// COLOR
let color = data.colors[0];
let garment = 'tshirt';
// the photos of the chosen piece and colour swap with a quick fade, in the same order
const showPhotos = (animate) => {
  photos().forEach((f, k) => {
    const newOne = color.photos[k];
    if (!newOne) return;
    const img = f.querySelector('img');
    const src = `${root}img/${photoFor(newOne[1], garment)}.webp`;
    img.alt = `${data.name} ${data.garments[garment].label} ${color.name}: ${newOne[2].toLowerCase()}`;
    if (img.getAttribute('src') === src) return;
    if (!animate) { img.src = src; return; }
    f.classList.add('is-swapping');
    const pre = new Image();
    pre.src = src;
    (pre.decode ? pre.decode().catch(() => {}) : Promise.resolve()).then(() => setTimeout(() => { img.src = src; f.classList.remove('is-swapping'); }, 160));
  });
};
const pickColor = (id, { animate = true } = {}) => {
  const c = data.colors.find((k) => k.id === id);
  if (!c) return;
  color = c;
  const night = id === 'preto';
  toggle.classList.toggle('is-night', night);
  toggle.setAttribute('aria-checked', String(night));
  colorName.textContent = c.name;
  // the other designs beside the photo, and their links, follow the colour
  for (const a of document.querySelectorAll('.designs .design')) {
    const img = a.querySelector('img');
    img.src = img.getAttribute('src').replace(/(-branco)?\.webp$/, `${c.id === 'branco' ? '-branco' : ''}.webp`);
    a.setAttribute('href', `${a.getAttribute('href').split('#')[0]}${c.id === 'preto' ? '#preto' : ''}`);
  }
  main.style.setProperty('--photo-bg', c.bg);
  showPhotos(animate);
  if (animate) history.replaceState(null, '', `#${id}`);
};
toggle.addEventListener('click', () => pickColor(color.id === 'branco' ? 'preto' : 'branco'));
// PIECE: t-shirt or hoodie, with its own photos and facts
const wear = (id, animate) => {
  garment = id;
  const g = data.garments[id];
  $('[data-garment-name]').textContent = g.label;
  $('[data-kind-name]').textContent = g.kind;
  $('[data-specs]').replaceChildren(...g.chip.map(([k, v]) => {
    const row = document.createElement('div');
    row.append(Object.assign(document.createElement('dt'), { textContent: k }), Object.assign(document.createElement('dd'), { textContent: v }));
    return row;
  }));
  showPhotos(animate);
};
const startWith = garmentSwitch($('[data-garment]'), (id) => wear(id, true));

// WEIGHT (gramagem): light, medium or heavy on a ruler; the choice stays while moving between designs
const WEIGHTS = ['Leve', 'Médio', 'Pesado'];
const EVERY = 20; // ticks between two weights
let level = 1;
try { const saved = sessionStorage.getItem('alexffb-weight'); if (saved !== null && WEIGHTS[saved]) level = Number(saved); } catch { /* no storage */ }
rulerPicker($('[data-weight]'), {
  max: EVERY * (WEIGHTS.length - 1),
  every: EVERY,
  value: EVERY * level,
  format: (v) => (window.alexT || String)(WEIGHTS[Math.round(v / EVERY)]),
  label: 'Gramagem',
  onChange: (v) => { try { sessionStorage.setItem('alexffb-weight', String(v / EVERY)); } catch { /* no storage */ } },
});

const fromUrl = location.hash.slice(1);
if (fromUrl && data.colors.some((k) => k.id === fromUrl)) pickColor(fromUrl, { animate: false });
if (startWith !== 'tshirt') wear(startWith, false);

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
