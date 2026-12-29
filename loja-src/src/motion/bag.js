// Bag (Nix, sobre o ShopCart): the state (items, quantities) lives in localStorage, which the checkout also reads. The drawer comes in from the right
// with the veil; Esc, the veil and the X close it; focus stays trapped in it while open and returns to whoever opened it. "Goes with"
// suggests the first two accessories not yet in the bag and adds them with one click, without closing anything.
import { gsap } from './ease.js';
import { money } from '../config.js';
import { lock, release } from './scroll.js';
import { path } from './pages.js';

const cart = () => window.ShopCart;
const C = () => window.ShopCatalog;
export const photoOf = (slug) => `img/${C().findDesign(slug)?.bundle ? 'prod' : 'mini'}-${slug}.webp`;

// uma linha do carrinho (gaveta e página do carrinho desenham com esta)
export function itemHTML(i, isNew) {
  const d = C().findDesign(i.designSlug), f = C().FORMATS[i.format];
  const sig = C().normalizeSignature(i.signature);
  const name = d?.name || i.designSlug;
  return `<li class="item${i.id === isNew ? ' is-new' : ''}" data-key="${i.id}">
        <img class="item__img" src="${path(photoOf(i.designSlug))}" alt="" style="--item-bg:#e6e8eb">
        <div>
          <p class="item__name">${name}</p>
          <p class="item__detail">${f?.label || i.format} · ${i.color === 'branco' ? 'Branco' : 'Preto'} · ${i.size}</p>
          ${sig ? `<p class="item__detail">Assinada: <a href="${C().mockupUrl(i.designSlug, sig)}" target="_blank" rel="noopener">${C().signaturePlace(sig)}</a></p>` : ''}
          <div class="item__qty">
            <button type="button" data-minus aria-label="Menos um ${name}">−</button>
            <output aria-live="polite">${i.qty}</output>
            <button type="button" data-plus aria-label="Mais um ${name}">+</button>
          </div>
        </div>
        <div class="item__right">
          <span class="item__price">${money((f?.price || 0) * i.qty)}</span>
          <button class="item__remove" type="button" data-remove>Remover</button>
        </div>
      </li>`;
}

export function bag() {
  const root = document.querySelector('[data-bag]');
  const panel = root.querySelector('[data-panel]');
  const veil = root.querySelector('.bag__veil');
  const list = root.querySelector('[data-items]');
  const empty = root.querySelector('[data-empty]');
  const pairs = root.querySelector('[data-pairs]');
  const suggestions = root.querySelector('[data-suggestions]');
  const n = root.querySelector('[data-bag-n]');
  const subtotal = root.querySelector('[data-subtotal]');
  const checkoutBtn = root.querySelector('[data-checkout]');
  const btnBag = document.querySelector('[data-open-bag]');
  const count = document.querySelector('.header__count');

  let isOpen = false;
  let opener = null;
  const pieces = () => cart().count();

  function draw(isNew) {
    const items = cart().read();
    list.innerHTML = items.map((i) => itemHTML(i, isNew)).join('');
    empty.hidden = items.length > 0;
    const pack = C().findDesign('colecao-completa');
    const show = items.length > 0 && !items.some((i) => i.designSlug === pack.slug);
    pairs.hidden = !show;
    suggestions.innerHTML = show ? `
      <li class="suggestion">
        <img class="suggestion__img" src="${path(photoOf(pack.slug))}" alt="">
        <div><p class="suggestion__name">${pack.name}</p><p class="suggestion__price">4 t-shirts · ${money(C().FORMATS.pack4.price)}</p></div>
        <a class="suggestion__add" href="${path('colecao-completa/')}" data-swap data-label="${pack.name}">Ver</a>
      </li>` : '';
    const q = pieces();
    n.textContent = `(${q})`;
    subtotal.textContent = money(cart().totals().total);
    checkoutBtn.classList.toggle('is-off', !q);
    checkoutBtn.setAttribute('aria-disabled', String(!q));
    count.textContent = q;
    count.classList.toggle('is-on', q > 0);
    btnBag.setAttribute('aria-label', q ? `Carrinho, ${q} ${q === 1 ? 'peça' : 'peças'}` : 'Carrinho, vazio');
  }

  function addItem({ slug, format, color, size, signature = null }, { source = null, openUp = true } = {}) {
    cart().add(slug, format, color, size, 1, signature);
    const id = cart().itemId(slug, format, color, size, C().normalizeSignature(signature));
    const end = () => { draw(id); bump(); if (openUp && !isOpen) open(); };
    if (source && !matchMedia('(prefers-reduced-motion: reduce)').matches) fly(source, { img: photoOf(slug), bg: '#e6e8eb' }).then(end);
    else end();
  }

  // the flying card: born at "from" with a hop and follows a curve (quadratic Bézier) to the bag icon,
  // shrinking and turning a little
  function fly(source, item) {
    const target = btnBag.getBoundingClientRect();
    const card = document.createElement('div');
    card.className = 'flight';
    card.innerHTML = `<img src="${path(item.img)}" alt="" style="background:${item.bg}">`;
    document.body.append(card);
    const p0 = { x: source.x - 32, y: source.y - 40 };
    const p1 = { x: target.left + target.width / 2 - 32, y: target.top + target.height / 2 - 40 };
    const c = { x: p0.x + (p1.x - p0.x) * 0.62, y: Math.min(p0.y, p1.y) - 150 };
    const st = { p: 0 };
    gsap.set(card, { x: p0.x, y: p0.y, scale: 0.35, opacity: 0, rotation: 0 });
    return new Promise((ok) => {
      gsap.timeline({ onComplete: () => { card.remove(); ok(); } })
        .to(card, { scale: 1.08, opacity: 1, duration: 0.26, ease: 'back.out(2.2)' })
        .to(st, {
          p: 1, duration: 0.74, ease: 'n-io',
          onUpdate: () => {
            const t = st.p, u = 1 - t;
            gsap.set(card, {
              x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x,
              y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y,
              scale: 1.08 - 0.84 * t, rotation: 16 * t,
            });
          },
        }, '+=0.06')
        .to(card, { opacity: 0, duration: 0.12, ease: 'n-in' }, '-=0.1');
    });
  }
  const bump = () => gsap.fromTo(btnBag, { scale: 1.3 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.42)', clearProps: 'scale' });

  function open() {
    if (isOpen) return;
    isOpen = true;
    opener = document.activeElement;
    root.hidden = false;
    lock();
    gsap.killTweensOf([panel, veil]);
    gsap.set(panel, { x: 0 });
    gsap.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'n-out' });
    gsap.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.66, ease: 'n-out' });
    gsap.fromTo(panel.querySelectorAll('.bag__top, .bag__shipping, .item, .bag__pairs, .bag__foot'), { opacity: 0, x: 24 },
      { opacity: 1, x: 0, duration: 0.6, ease: 'n-out', stagger: 0.045, delay: 0.12, clearProps: 'opacity,transform' });
    panel.focus({ preventScroll: true });
    document.addEventListener('keydown', keyboard);
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    document.removeEventListener('keydown', keyboard);
    gsap.killTweensOf([panel, veil]);
    gsap.to(panel, { xPercent: 100, duration: 0.46, ease: 'n-in' });
    gsap.to(veil, {
      opacity: 0, duration: 0.42, ease: 'n-in',
      onComplete: () => { root.hidden = true; release(); opener?.focus?.({ preventScroll: true }); },
    });
  }
  function keyboard(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const withFocus = [...panel.querySelectorAll('button, a[href], [tabindex="0"]')].filter((x) => !x.closest('[hidden]') && x.offsetParent !== null);
    if (!withFocus.length) return;
    const first = withFocus[0], last = withFocus[withFocus.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  root.addEventListener('click', (e) => {
    const target = e.target.closest('button, [data-close-bag]');
    if (!target) return;
    if (target.hasAttribute('data-close-bag')) { close(); return; }
    const li = target.closest('.item');
    if (!li) return;
    const item = cart().read().find((i) => i.id === li.dataset.key);
    if (!item) return;
    if (target.hasAttribute('data-remove') || (target.hasAttribute('data-minus') && item.qty <= 1)) {
      gsap.to(li, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, duration: 0.38, ease: 'n-in', onComplete: () => cart().remove(item.id) });
      return;
    }
    cart().setQty(item.id, item.qty + (target.hasAttribute('data-plus') ? 1 : -1));
  });
  document.addEventListener('abwl:cart-changed', () => draw());
  addEventListener('storage', () => draw());
  btnBag.addEventListener('click', open);
  checkoutBtn.addEventListener('click', (e) => { if (!pieces()) e.preventDefault(); });

  draw();
  return { addItem, open, close };
}
