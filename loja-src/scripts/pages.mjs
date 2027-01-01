// Generates, from src/data/products.js, one static page per product at product/<slug>/index.html (its own
// address that opens directly on any host: /product/o-mundo-real/ is a folder with index.html, no rewrite).
// Runs on its own before dev and build (package.json: predev/prebuild). Manual use: node scripts/pages.mjs
// Photos that don't exist yet in public/img are left off the page.
import { writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { PRODUCTS, COLLECTION, PERKS, GARMENTS } from '../src/data/products.js';

const R = '../../'; // from the product page to the site root
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const exists = (n) => existsSync(`public/img/${n}.webp`);
const ARROW = '<span class="btn__arrow" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M6 14 14 6M7.5 6H14v6.5"/></svg></span>';
const FAV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.6s-7.2-4.3-7.2-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7.2 2.2c0 5.1-7.2 9.4-7.2 9.4Z"/></svg>';
const total = String(PRODUCTS.length).padStart(2, '0');
// the card photo: the t-shirts have their own (the main one is a cutout); the others, the first photo
const cardPhoto = (p) => p.card || p.colors[0].photos[0][1];

// the shared bar of the site (assets/nav.css and nav.js), same markup as src/sections/header.html
const header = () => `<header class="sitenav sitenav--store" data-header>
  <a class="sitenav__logo" href="/" aria-label="Alexandre Bento, início"><img src="/assets/brand/alexffb-escuro.webp" alt="" width="66" height="40"></a>
  <nav class="sitenav__sections" aria-label="Secções">
    <a href="${R}index.html#collection" data-swap data-label="Coleção">Coleção</a>
    <a href="${R}index.html#lookbook" data-swap data-label="Lookbook">Lookbook</a>
    <a href="${R}index.html#help" data-swap data-label="Ajuda">Ajuda</a>
  </nav>
  <div class="sitenav__pages">
    <button type="button" class="lang" data-lang-toggle>EN</button>
    <a href="/loja/" aria-current="page">Merch</a>
    <a href="/portfolio/">Portfólio</a>
    <a href="/">Home</a>
    <a class="sitenav__cta" href="/contacto/">Entrar em contacto</a>
    <button type="button" class="sitenav__menu" aria-expanded="false" aria-controls="sitenav-panel">Menu</button>
  </div>
</header>
<div class="sitenav-panel" id="sitenav-panel" hidden>
  <nav aria-label="Secções" data-sections>
    <a href="${R}index.html#collection" data-swap data-label="Coleção">Coleção</a>
    <a href="${R}index.html#lookbook" data-swap data-label="Lookbook">Lookbook</a>
    <a href="${R}index.html#help" data-swap data-label="Ajuda">Ajuda</a>
  </nav>
  <nav aria-label="Páginas">
    <a href="/loja/" aria-current="page">Merch</a>
    <a href="/portfolio/">Portfólio</a>
    <a href="/">Home</a>
    <a class="sitenav__cta" href="/contacto/">Entrar em contacto</a>
  </nav>
</div>`;

// product card (the same as on the home page: hover with the options; the photo leads to the page)
export const card = (p, root) => {
  const c = p.colors[0];
  const dark = p.group === 'accessory';
  const points = p.colors.map((k) => `<span class="dot" style="--c:${k.hex}"></span>`).join('');
  const nColors = p.colors.length === 1 ? p.colors[0].name : `${p.colors.length} cores`;
  return `<li class="related__item">
        <article class="card${dark ? ' card--dark' : ''}" data-product="${p.slug}" data-name="${esc(p.name)}" data-kind="${esc(p.kind)}" data-img="img/${cardPhoto(p)}.webp" data-bg="${c.bg}">
          <div class="card__photo">
            <a class="card__link" href="${root}product/${p.slug}/" data-swap data-label="${esc(p.name)}" aria-label="${esc(p.name)}"></a>
            <img class="card__img" src="${root}img/${cardPhoto(p)}.webp" alt="" width="720" height="900" loading="lazy" decoding="async" draggable="false">
            ${p.badge ? `<span class="badge${dark ? ' badge--light' : ''}">${p.badge}</span>` : ''}
            <button class="fav" type="button" aria-pressed="false" aria-label="Guardar ${esc(p.name)} nos favoritos">${FAV}</button>
          </div>
          <div class="card__info">
            <h3 class="card__name">${esc(p.name)}</h3>
            <p class="card__type">${esc(p.kind)}</p>
            <p class="card__colors">${points}<span>${nColors}</span></p>
          </div>
        </article>
      </li>`;
};

const page = (p, i) => {
  const c = p.colors[0];
  const photos = (color) => color.photos.filter(([, n]) => exists(n));
  const fs = photos(c);
  const others = PRODUCTS.filter((q) => q !== p);
  const same = others.filter((q) => q.group === p.group), other = others.filter((q) => q.group !== p.group);
  // a t-shirt goes with the other designs; an accessory, with the t-shirts
  const together = (p.group === 'clothing' ? [...same, ...other.slice(-1)] : other).slice(0, 4);
  const designs = PRODUCTS.filter((q) => q.mini);
  const data = { slug: p.slug, name: p.name, kind: p.kind, group: p.group, garments: GARMENTS, colors: p.colors.map((k) => ({ ...k, photos: photos(k) })) };
  return `<!doctype html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(p.name)} · ${esc(p.kind)} — alexffb</title>
  ${p.group === 'accessory' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="https://alexffb.com/loja/product/${p.slug}/">`}
  <meta name="description" content="${esc(p.desc)}">
  <meta name="theme-color" content="#e6e8eb">
  <meta name="root" content="${R}">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <!-- generated by scripts/pages.mjs from src/data/products.js; do not edit by hand -->
  <script>
    (function () {
      var d = document.documentElement;
      if (!/(\\/|\\.html)$/.test(location.pathname)) history.replaceState(null, '', location.pathname + '/' + location.search + location.hash);
      d.classList.add('js');
      try { if (sessionStorage.getItem('nix-transition')) { d.classList.add('arriving'); sessionStorage.removeItem('nix-transition'); } } catch (e) {}
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('reduced');
      if (matchMedia('(hover: none)').matches) d.classList.add('touch');
      setTimeout(function () { if (!window.__nixAlive) d.classList.remove('js', 'arriving'); }, 4000);
    })();
  </script>
  <style>
    html { background: #e6e8eb; color: #121418; }
    html.arriving { background: #3b4454; }
    body { margin: 0; }
    html:not(.settled) *, html:not(.settled) *::before, html:not(.settled) *::after { transition: none !important; }
  </style>
  <link rel="preload" href="/node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/src/styles/product-site.css">
<link rel="stylesheet" href="/assets/i18n.css">
<link rel="stylesheet" href="/assets/nav.css">
</head>
<body class="page-product">
  <div class="transition" data-transition aria-hidden="true">
    <img class="transition__logo" src="${R}img/logo-alexffb.webp" alt="" width="678" height="397">
    <p class="transition__txt" data-transition-txt>${esc(p.name)}</p>
  </div>

  ${header()}

  <main class="product" id="content" style="--photo-bg:${c.bg}">
    <div class="wrap product__grid">
      <aside class="product__specs" data-enter-pdp>
        <nav class="crumbs" aria-label="Estás aqui"><a href="${R}index.html" data-swap data-label="Merch">Merch</a><span aria-hidden="true">/</span><a href="${R}index.html#${p.group === 'accessory' ? 'accessories' : 'collection'}" data-swap data-label="${p.group === 'accessory' ? 'Em breve' : 'Coleção'}">${p.group === 'accessory' ? 'Em breve' : 'Coleção'}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
        <p class="label product__label">${COLLECTION} · ${String(i + 1).padStart(2, '0')}/${total}</p>
        <h1 class="product__name">${esc(p.name)}</h1>
        <p class="product__type" data-kind-name>${esc(p.kind)}</p>
        <p class="product__desc">${esc(p.desc)}</p>
        <dl class="product__specs-list" data-specs>
${GARMENTS.tshirt.chip.map(([k, v]) => `          <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
        </dl>
      </aside>

      <div class="product__photos" data-photos>
${fs.map(([kind, n, caption], k) => `        <figure class="photo photo--${kind}" id="photo-${k + 1}" data-photo="${k}">
          <img src="${R}img/${n}.webp" alt="${esc(p.name)} ${esc(c.name)}: ${esc(caption.toLowerCase())}" ${k === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
          <figcaption><span>${String(k + 1).padStart(2, '0')}</span>${esc(caption)}</figcaption>
        </figure>`).join('\n')}
      </div>

      <aside class="product__buy" data-enter-pdp>
        <div class="product__group">
          <p class="product__lbl">Peça <span data-garment-name>${GARMENTS.tshirt.label}</span></p>
          <div class="garment" role="radiogroup" aria-label="Peça" data-garment>
${Object.entries(GARMENTS).map(([id, g], k) => `            <button class="garment__opt${k ? '' : ' is-active'}" type="button" role="radio" aria-checked="${!k}" data-value="${id}">${g.label}</button>`).join('\n')}
          </div>
        </div>
        <div class="product__group">
          <p class="product__lbl">Cor <span data-color-name>${esc(c.name)}</span></p>
          <button class="toggle" type="button" role="switch" aria-checked="false" aria-label="Cor preta" data-tone-toggle><span class="toggle__sun"></span><svg class="toggle__moon" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 0A15 15 0 0 1 15 30A23 23 0 0 0 15 0Z"/></svg></button>
        </div>
        <div class="product__group">
          <p class="product__lbl">Gramagem</p>
          <div class="weight-ruler" data-weight></div>
        </div>
${p.mini ? `        <div class="product__group">
          <p class="product__lbl">Design <span>${esc(p.short)}</span></p>
          <ul class="designs" aria-label="Designs">
${designs.map((q) => `            <li><a class="design${q === p ? ' is-active' : ''}" href="${R}product/${q.slug}/"${q === p ? ' aria-current="page"' : ` data-swap data-label="${esc(q.name)}"`} aria-label="${esc(q.name)}"><img src="${R}img/${q.mini}.webp" alt="" width="176" height="176"></a></li>`).join('\n')}
          </ul>
        </div>
` : ''}        <a class="btn btn--dark product__add" href="${R}index.html#drop" data-swap data-label="Merch"><span class="btn__txt">Quero ser avisado</span>${ARROW}</a>
        <p class="product__stock">Ainda não está à venda</p>
        <ul class="product__perks">
${PERKS[p.group].map((g) => `          <li>${esc(g)}</li>`).join('\n')}
        </ul>
        <ol class="product__index" data-index>
${fs.map(([, , caption], k) => `          <li><a href="#photo-${k + 1}" data-go="${k}"${k === 0 ? ' class="is-active"' : ''}><span>${String(k + 1).padStart(2, '0')}</span>${esc(caption)}</a></li>`).join('\n')}
        </ol>
      </aside>
    </div>

    <section class="section related" aria-labelledby="rel-title">
      <div class="wrap">
        <h2 class="title" id="rel-title" data-reveal>Combina com</h2>
        <ul class="related__list">
      ${together.map((q) => card(q, R)).join('\n      ')}
        </ul>
      </div>
    </section>
  </main>

  <!-- @section footer -->

  <script type="application/json" id="product-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <script type="module" src="/src/product.js"></script>
<script src="/assets/i18n.js"></script>
<script src="/assets/nav.js"></script>
<script src="/assets/consent.js" defer></script>
</body>
</html>
`;
};

rmSync('product', { recursive: true, force: true });
let remaining = 0;
for (const [i, p] of PRODUCTS.entries()) {
  mkdirSync(`product/${p.slug}`, { recursive: true });
  writeFileSync(`product/${p.slug}/index.html`, page(p, i));
  for (const c of p.colors) remaining += c.photos.filter(([, n]) => !exists(n)).length;
}
console.log(`${PRODUCTS.length} pages in product/${remaining ? ` (${remaining} photos don't exist yet and were left out)` : ''}`);
