// Escreve uma página por peça (<slug>/index.html) e o carrinho. Os dados vêm de assets/shop-catalog.js
// (a mesma fonte do carrinho e do WhatsApp); o <head> de SEO vem de seo/. Não editar as páginas à mão.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const here = import.meta.dirname;
const win = {};
new Function('window', readFileSync(resolve(here, '../../assets/shop-catalog.js'), 'utf8'))(win);
const C = win.ShopCatalog;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ARROW = '<span class="btn__arrow" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M6 14 14 6M7.5 6H14v6.5"/></svg></span>';
const designs = C.DESIGNS.map((d) => d.slug);

const page = (seo, cls, main, script, extra = '') => `<!doctype html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <!-- @seo ${seo} -->
  <meta name="theme-color" content="#e6e8eb">
  <script>
    (function () {
      var d = document.documentElement;
      d.classList.add('js');
      try { if (sessionStorage.getItem('loja-transition')) { d.classList.add('arriving'); sessionStorage.removeItem('loja-transition'); } } catch (e) {}
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('reduced');
      if (matchMedia('(hover: none)').matches) d.classList.add('touch');
      setTimeout(function () { if (!window.__lojaAlive) d.classList.remove('js', 'arriving'); }, 4000);
    })();
  </script>
  <style>
    html { background: #e6e8eb; color: #121418; }
    html.arriving { background: #3b4454; }
    body { margin: 0; }
    html:not(.settled) *, html:not(.settled) *::before, html:not(.settled) *::after { transition: none !important; }
  </style>
  <link rel="stylesheet" href="/src/styles/product-site.css">
  <script vite-ignore src="/assets/shop-catalog.js"></script>
  <script vite-ignore src="/assets/shop-cart-core.js"></script>
</head>
<body class="${cls}">
  <div class="transition" data-transition aria-hidden="true">
    <!-- @svg logo transition__logo -->
    <p class="transition__txt" data-transition-txt>Loja</p>
  </div>
  <header class="header is-bar header--fixed" data-header>
    <nav class="header__nav" aria-label="Loja">
      <a class="header__link" href="/loja/#collection" data-swap data-label="Coleção">Coleção</a>
      <a class="header__link" href="/loja/#historia" data-swap data-label="A história">A história</a>
      <a class="header__link" href="/loja/#drop" data-swap data-label="Próxima">Próxima</a>
    </nav>
    <a class="header__brand" href="/loja/" data-swap data-label="Loja" aria-label="Voltar à loja"><!-- @svg logo header__logo --></a>
    <div class="header__actions">
      <a class="header__link header__help" href="/">← alexffb.com</a>
      <button class="header__icon header__bag" type="button" aria-label="Carrinho, vazio" data-open-bag><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.6 8.4h12.8l-.9 11.2H6.5L5.6 8.4Z"/><path d="M9 8.4V7a3 3 0 0 1 6 0v1.4"/></svg><span class="header__count" data-count>0</span></button>
    </div>
  </header>

${main}

  <!-- @section footer -->

  <!-- @section bag -->
${extra}
  <script type="module" src="${script}"></script>
</body>
</html>
`;

const signature = () => `
        <div class="shop-sig" id="shop-signature">
          <label class="shop-sig-toggle">
            <input type="checkbox" data-sig-toggle>
            <span class="shop-sig-toggle-box" aria-hidden="true"></span>
            <span class="shop-sig-toggle-text"><strong>Quero a peça assinada à mão</strong><small>Escolhes a face e o sítio exato. Sem custo adicional.</small></span>
          </label>
          <div class="shop-sig-panel" data-sig-panel hidden>
            <div class="shop-sig-sides" data-sig-sides role="group" aria-label="Face da peça a assinar">
              <button type="button" class="shop-sig-side" data-sig-side="front" aria-pressed="false">Frente</button>
              <button type="button" class="shop-sig-side" data-sig-side="back" aria-pressed="true">Costas</button>
            </div>
            <div class="shop-sig-stage" data-sig-stage>
              <img class="shop-sig-base" data-sig-base alt="" draggable="false">
              <div class="shop-sig-layer" data-sig-layer tabindex="0" role="application" aria-label="Assinatura. Arrasta para mover; setas para acertar; mais e menos para o tamanho; parênteses retos para rodar.">
                <img class="shop-sig-ink" data-sig-ink alt="Assinatura de Alexandre Bento" draggable="false">
                <span class="shop-sig-handle" data-sig-handle aria-hidden="true"></span>
              </div>
            </div>
            <p class="shop-sig-hint">Arrasta a assinatura para a mover. Puxa o canto para rodar e mudar o tamanho. No telemóvel, dois dedos fazem pinça e torção.</p>
            <div class="shop-sig-controls">
              <label class="shop-sig-control"><span>Tamanho</span><input type="range" data-sig-size min="120" max="520" step="1" aria-label="Tamanho da assinatura"></label>
              <label class="shop-sig-control"><span>Rotação</span><input type="range" data-sig-rotation min="-180" max="180" step="1" aria-label="Rotação da assinatura"></label>
            </div>
            <button type="button" class="shop-sig-reset" data-sig-reset>Repor posição</button>
            <p class="shop-sig-note">Pré-visualização sobre a peça branca. A assinatura é feita à mão, por isso o resultado tem as variações naturais de uma assinatura real.</p>
          </div>
        </div>`;

// Só avaliações reais (catalog.REVIEWS). Sem avaliações não aparece nada.
const reviews = (slug) => {
  const list = C.reviewsFor(slug);
  if (!list.length) return '';
  const sum = C.ratingSummary(list);
  return `    <section class="wrap reviews-list" aria-labelledby="reviews-title">
      <h2 class="label" id="reviews-title">Avaliações · ${sum.count} · média ${String(sum.average).replace('.', ',')}/5</h2>
      <ul>${list.map((r) => `<li><p class="reviews-list__stars" aria-label="${r.rating} de 5">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</p><p>${esc(r.text)}</p><p class="product__note">${esc(r.name)}${r.city ? `, ${esc(r.city)}` : ''}</p></li>`).join('')}</ul>
    </section>`;
};

const product = (p, i, total) => {
  const bundle = !!p.bundle;
  const formats = C.formatsFor(p.slug);
  const f = C.FORMATS[formats[0]];
  const photos = bundle
    ? [['detail-colecao-completa', 'As quatro, vestidas'], ...designs.map((d) => [`back-${d}`, C.findDesign(d).name])]
    : [[`detail-${p.slug}`, 'Vestida'], [`back-${p.slug}`, 'Costas'], [`piece-front`, 'Frente']];
  const main = `  <main class="product" id="content" style="--photo-bg:#e8e7e4" data-slug="${p.slug}">
    <div class="wrap product__grid">
      <aside class="product__specs" data-enter-pdp>
        <nav class="crumbs" aria-label="Estás aqui"><a href="/loja/" data-swap data-label="Loja">Loja</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
        <p class="label product__label">Coleção 01 · ${String(i + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}</p>
        <h1 class="product__name">${esc(p.name)}</h1>
        <p class="product__type">${bundle ? 'Pack de 4 t-shirts oversized' : 'T-shirt ou hoodie oversized'}</p>
        <p class="product__desc">${esc(p.description)}</p>
        <dl class="product__specs-list">
          <div><dt>Material</dt><dd>100% algodão</dd></div>
          <div><dt>Corte</dt><dd>Oversized</dd></div>
          <div><dt>Cores</dt><dd>Preto ou branco</dd></div>
          <div><dt>Tamanhos</dt><dd>XS a XXL</dd></div>
        </dl>
      </aside>

      <div class="product__photos" data-photos>
${photos.map(([n, c], k) => `        <figure class="photo${n.startsWith('piece-') ? ' photo--cutout' : ''}" id="photo-${k + 1}" data-photo="${k}">
          <img src="/img/${n}.webp" alt="${esc(p.name)}: ${esc(c.toLowerCase())}" ${k === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
          <figcaption><span>${String(k + 1).padStart(2, '0')}</span>${esc(c)}</figcaption>
        </figure>`).join('\n')}
      </div>

      <aside class="product__buy" data-enter-pdp>
        <p class="product__price"><span data-price>${C.money(f.price)}</span> <s data-was>${C.money(f.fullPrice)}</s></p>
        <p class="product__inst" data-inst></p>
        <div class="product__group"${formats.length > 1 ? '' : ' hidden'}>
          <p class="product__lbl">Peça</p>
          <div class="formats" role="radiogroup" aria-label="Peça">
${formats.map((k, j) => `            <button class="op" type="button" role="radio" aria-checked="${j === 0}" data-format="${k}">${esc(C.FORMATS[k].label)}</button>`).join('\n')}
          </div>
        </div>
        <div class="product__group">
          <p class="product__lbl">Cor <span data-color-name>Branco</span></p>
          <div class="swatches" role="radiogroup" aria-label="Cor">
            <button class="swatch is-active" type="button" role="radio" aria-checked="true" aria-label="Branco" data-color="branco" style="--c:#f5f4ef"></button>
            <button class="swatch" type="button" role="radio" aria-checked="false" aria-label="Preto" data-color="preto" style="--c:#0a0a0a"></button>
          </div>
          <p class="product__note" data-color-note hidden>As fotos mostram a peça branca.</p>
        </div>
        <div class="product__group">
          <p class="product__lbl" data-size-hint>Tamanho</p>
          <div class="size-options" role="radiogroup" aria-label="Tamanho" data-size-btns>
${C.SIZES.map((t) => `            <button class="op" type="button" role="radio" aria-checked="false" data-size="${t}">${t}</button>`).join('\n')}
          </div>
        </div>
${bundle ? '        <p class="product__note">Queres as 4 assinadas? Diz-nos onde na conversa de WhatsApp: continua a ser oferta.</p>' : signature()}
        <button class="btn btn--dark product__add" type="button" data-add><span class="btn__txt">Adicionar ao carrinho</span><span class="btn__price" data-price-btn>${C.money(f.price)}</span>${ARROW}</button>
        <button class="btn product__wa" type="button" data-buy><span class="btn__txt">Comprar pelo WhatsApp</span>${ARROW}</button>
        <ul class="product__perks">
          <li>Portes grátis para Portugal Continental</li>
          <li>Troca de tamanho grátis até 14 dias (<a href="/termos/">condições</a>)</li>
          <li>Morada e pagamento combinam-se pelo WhatsApp</li>
        </ul>
      </aside>
    </div>

${reviews(p.slug)}
    <section class="rail-pick" aria-label="Escolher outra peça"><div id="rail-root" data-current="${p.slug}"></div></section>
  </main>`;
  return page(p.slug, 'page-product', main, '/src/product.js', bundle ? '' : '\n  <script vite-ignore src="/assets/shop-signature.js"></script>');
};

const all = [...C.DESIGNS, C.findDesign('colecao-completa')];
all.forEach((p, i) => {
  mkdirSync(resolve(here, '..', p.slug), { recursive: true });
  writeFileSync(resolve(here, '..', p.slug, 'index.html'), product(p, i, all.length));
});

mkdirSync(resolve(here, '../carrinho'), { recursive: true });
writeFileSync(resolve(here, '../carrinho/index.html'), page('carrinho', 'page-product page-cart', `  <main class="cart" id="content">
    <div class="wrap">
      <nav class="crumbs" aria-label="Estás aqui"><a href="/loja/" data-swap data-label="Loja">Loja</a><span aria-hidden="true">/</span><span aria-current="page">Carrinho</span></nav>
      <h1 class="product__name">O teu carrinho</h1>
      <div class="cart__empty" data-cart-empty hidden><p>O teu carrinho está vazio.</p><a class="btn btn--dark" href="/loja/#collection" data-swap data-label="Coleção"><span class="btn__txt">Ver a coleção</span>${ARROW}</a></div>
      <div class="cart__grid" data-cart>
        <ul class="bag__items" data-cart-items></ul>
        <aside class="cart__summary">
          <div class="cart__row"><span>Portes (Portugal Continental)</span><strong>Grátis</strong></div>
          <div class="cart__row" data-saving-row hidden><span>Poupança em packs e combos</span><strong data-saving></strong></div>
          <div class="cart__row cart__row--total"><span>Total</span><strong data-total></strong></div>
          <button class="btn btn--dark" type="button" data-checkout-wa><span class="btn__txt">Comprar pelo WhatsApp</span>${ARROW}</button>
          <p class="product__note">Morada e pagamento combinam-se pelo WhatsApp. O carrinho não é limpo quando a conversa abre.</p>
          <button class="item__remove" type="button" data-clear>Limpar carrinho</button>
        </aside>
      </div>
    </div>
  </main>`, '/src/cart.js'));
console.log(`${all.length} peças + carrinho`);
