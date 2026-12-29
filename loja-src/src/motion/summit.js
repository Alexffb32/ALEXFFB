// Reviews on the mountain: the photo's ridge becomes an SVG trail (points measured on the image, src/data/ridge.js).
// Pinned to the scroll, the lit line climbs the trail with a point of light at its tip; when it passes each review's altitude,
// the flag plants (by time) and the card beside it switches to that review; the rating counts up to 4.9 at the first flag.
// Scrolling back, everything goes back.
import { gsap, ScrollTrigger } from './ease.js';
import { REVIEWS, BRAND } from '../config.js';
import { RIDGE, WIDTH, HEIGHT } from '../data/ridge.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, at = {}) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) n.setAttribute(k, v); return n; };
const feet = (m) => `${m.toLocaleString('pt-PT')} m`;
const flakes = (n) => '✱'.repeat(n) + '<span style="opacity:.3">' + '✱'.repeat(5 - n) + '</span>';

export function summit() {
  const s = document.querySelector('.summit');
  if (!s) return;
  const svg = s.querySelector('[data-trail]');
  const cardEls = s.querySelector('[data-cards]');
  const ratingEl = s.querySelector('[data-rating]');
  svg.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
  const tags = document.createElement('div');
  tags.className = 'summit__tags';
  tags.setAttribute('aria-hidden', 'true');
  svg.after(tags);
  svg.setAttribute('preserveAspectRatio', 'none');

  // the trail: a smooth curve through the points (Catmull-Rom as Bézier)
  const p = RIDGE;
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`;
  }
  const bg = el('path', { d, class: 'trail__bg' });
  const lit = el('path', { d, class: 'trail__lit' });
  const light = el('circle', { r: 7, class: 'trail__light' });
  svg.append(bg, lit);
  const L = lit.getTotalLength();
  lit.style.strokeDasharray = `${L} ${L}`;
  lit.style.strokeDashoffset = `${L}`;

  // where each altitude lands on the trail: by height (y), from base to summit
  const y0 = p[0][1], y1 = Math.min(...p.map((q) => q[1]));
  const samples = Array.from({ length: 400 }, (_, i) => { const l = (i / 399) * L; const q = lit.getPointAtLength(l); return { l, y: q.y }; });
  const atHeight = (frac) => { const yTarget = y0 + (y1 - y0) * frac; const a = samples.find((q) => q.y <= yTarget) || samples[samples.length - 1]; return a.l; };
  const flags = REVIEWS.map((rev, i) => {
    const l = atHeight(Math.min(1, rev.alt / BRAND.summit));
    const q = lit.getPointAtLength(l);
    const summitFinal = i === REVIEWS.length - 1;
    const g = el('g', { class: `flag${summitFinal ? ' flag--summit' : ''}`, transform: `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})` });
    const h = 64;
    g.append(el('line', { x1: 0, y1: 0, x2: 0, y2: -h, class: 'flag__pole' }));
    g.append(el('path', { d: `M0,${-h} L34,${-h + 9} L0,${-h + 20} Z`, class: 'flag__cloth' }));
    // the altitude tag is HTML over the photo (the SVG shrinks with it; the type can't shrink along)
    const tagEl = document.createElement('span');
    tagEl.className = `tag${summitFinal ? ' tag--summit' : ''}`;
    tagEl.textContent = summitFinal ? `${feet(rev.alt)} · cume` : feet(rev.alt);
    tagEl.style.left = `${(q.x / WIDTH) * 100}%`;
    tagEl.style.top = `${((q.y - h) / HEIGHT) * 100}%`;
    tags.append(tagEl);
    svg.append(g);
    return { g, l, i, tagEl };
  });
  svg.append(light);

  // the cards, one per review, behind the base card
  const base = cardEls.querySelector('[data-base]');
  const cards = REVIEWS.map((rev) => {
    const a = document.createElement('article');
    a.className = 'quote';
    a.innerHTML = `<div class="quote__top"><span>${rev.used}</span><span>${feet(rev.alt)}</span></div>
      <p class="quote__quote">${rev.quote}</p>
      <p class="quote__who"><span class="quote__start" aria-hidden="true">${rev.name.split(' ').map((x) => x[0]).join('')}</span><span>${rev.name}</span></p>`;
    cardEls.append(a);
    return a;
  });
  let isActive = base;
  const show = (c) => {
    if (c === isActive) return;
    isActive.classList.remove('is-active');
    isActive.classList.add('is-leaving');
    const old = isActive;
    setTimeout(() => old.classList.remove('is-leaving'), 320);
    c.classList.add('is-active');
    isActive = c;
  };

  const rating = { v: 0 };
  let counted = false;
  const count = (yes) => {
    if (yes === counted) return;
    counted = yes;
    gsap.to(rating, { v: yes ? 7 : 0, duration: yes ? 1.6 : 0.4, ease: 'n-out', overwrite: true, onUpdate: () => { ratingEl.textContent = rating.v.toFixed(0); } });
  };

  let done = -1;
  const update = (prog) => {
    const l = prog * L;
    lit.style.strokeDashoffset = `${(L - l).toFixed(1)}`;
    const q = lit.getPointAtLength(Math.max(0.01, l));
    light.setAttribute('cx', q.x.toFixed(1)); light.setAttribute('cy', q.y.toFixed(1));
    light.style.opacity = prog > 0.002 ? 1 : 0;
    let k = -1;
    for (const b of flags) if (l >= b.l - 0.5) k = b.i;
    if (k !== done) {
      flags.forEach((b) => { b.g.classList.toggle('is-on', b.i <= k); b.tagEl.classList.toggle('is-on', b.i <= k); b.tagEl.classList.toggle('is-current', b.i === k); });
      show(k >= 0 ? cards[k] : base);
      count(k >= 0);
      done = k;
    }
  };
  update(0);
  if (document.documentElement.classList.contains('reduced')) { update(1); return; }
  const st = { p: 0 };
  // the line climbs during 85% of the pinned scene; the end holds still at the summit with the last review
  ScrollTrigger.create({
    trigger: s, start: 'top top', end: 'bottom bottom',
    onUpdate: (t) => gsap.to(st, { p: Math.min(1, t.progress / 0.85), duration: 0.5, ease: 'n-out', overwrite: true, onUpdate: () => update(st.p) }),
  });
}
