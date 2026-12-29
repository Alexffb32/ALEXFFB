// Bag: the state (items, quantities) lives in localStorage, which the checkout also reads. The drawer comes in from the right
// with the veil; Esc, the veil and the X close it; focus stays trapped in it while open and returns to whoever opened it. "Goes with"
// suggests the first two accessories not yet in the bag and adds them with one click, without closing anything.
import { gsap } from './ease.js';
import { ACCESSORIES, BRAND, money, moneyCents } from '../config.js';
import { lock, release } from './scroll.js';
import { path } from './pages.js';

const KEY = 'nix-bag';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export function bag() {
  const root = document.querySelector('[data-bag]');
  const panel = root.querySelector('[data-panel]');
  const veil = root.querySelector('.bag__veil');
  const list = root.querySelector('[data-items]');
  const empty = root.querySelector('[data-empty]');
  const pairs = root.querySelector('[data-pairs]');
  const suggestions = root.querySelector('[data-suggestions]');
  const n = root.querySelector('[data-bag-n]');
  const shippingTxt = root.querySelector('[data-shipping-txt]');
  const shippingBar = root.querySelector('[data-shipping-bar]');
  const subtotal = root.querySelector('[data-subtotal]');
  const installments = root.querySelector('[data-installments]');
  const checkoutBtn = root.querySelector('[data-checkout]');
  const btnBag = document.querySelector('[data-open-bag]');
  const count = document.querySelector('[data-count]');

  let items = read();
  let isOpen = false;
  let opener = null;
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode */ } };
  const total = () => items.reduce((s, i) => s + i.price * i.qty, 0);
  const pieces = () => items.reduce((s, i) => s + i.qty, 0);

  function draw(isNew) {
    list.innerHTML = items.map((i) => `
      <li class="item${i.key === isNew ? ' is-new' : ''}" data-key="${i.key}">
        <img class="item__img" src="${path(i.img)}" alt="" style="--item-bg:${i.bg}">
        <div>
          <p class="item__name">${i.name}</p>
          <p class="item__detail">${i.detail}</p>
          <div class="item__qty">
            <button type="button" data-minus aria-label="Menos um ${i.name}">−</button>
            <output aria-live="polite">${i.qty}</output>
            <button type="button" data-plus aria-label="Mais um ${i.name}">+</button>
          </div>
        </div>
        <div class="item__right">
          <span class="item__price">${moneyCents(i.price * i.qty)}</span>
          <button class="item__remove" type="button" data-remove>Remover</button>
        </div>
      </li>`).join('');
    empty.hidden = items.length > 0;
    const sugg = ACCESSORIES.filter((a) => !items.some((i) => i.key === `acc-${a.id}`)).slice(0, 2);
    pairs.hidden = !items.length || !sugg.length;
    suggestions.innerHTML = sugg.map((a) => `
      <li class="suggestion">
        <img class="suggestion__img" src="${path(a.img)}" alt="">
        <div><p class="suggestion__name">${a.name}</p><p class="suggestion__price">${money(a.price)}</p></div>
        <button class="suggestion__add" type="button" data-suggests="${a.id}" aria-label="${a.name}">Em breve</button>
      </li>`).join('');

    const t = total(), q = pieces();
    n.textContent = `(${q})`;
    const missing = BRAND.freeShipping - t;
    shippingTxt.innerHTML = '<strong>Portes grátis</strong> para Portugal Continental';
    shippingBar.style.setProperty('--p', Math.min(1, t / BRAND.freeShipping).toFixed(3));
    subtotal.textContent = moneyCents(t);
    installments.textContent = '';
    checkoutBtn.classList.toggle('is-off', !q);
    checkoutBtn.setAttribute('aria-disabled', String(!q));
    count.textContent = q;
    count.classList.toggle('is-on', q > 0);
    btnBag.setAttribute('aria-label', q ? `Carrinho, ${q} ${q === 1 ? 'peça' : 'peças'}` : 'Carrinho, vazio');
  }

  function addItem(item, { source = null, openUp = true } = {}) {
    if (!item.price) return; // "em breve": ainda não está à venda
    const already = items.find((i) => i.key === item.key);
    if (already) already.qty++;
    else items.push({ ...item, qty: 1 });
    write();
    const end = () => { draw(item.key); bump(); if (openUp && !isOpen) open(); };
    if (source && !matchMedia('(prefers-reduced-motion: reduce)').matches) fly(source, item).then(end);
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
    if (target.dataset.suggests) {
      const a = ACCESSORIES.find((x) => x.id === target.dataset.suggests);
      addItem({ key: `acc-${a.id}`, name: a.name, detail: a.detail, price: a.price, img: a.img, bg: '#1d2127', kind: 'accessory' }, { openUp: false });
      return;
    }
    if (!li) return;
    const item = items.find((i) => i.key === li.dataset.key);
    if (!item) return;
    if (target.hasAttribute('data-plus')) item.qty++;
    else if (target.hasAttribute('data-minus')) item.qty--;
    if (target.hasAttribute('data-remove') || item.qty <= 0) {
      gsap.to(li, {
        height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, duration: 0.38, ease: 'n-in',
        onComplete: () => { items = items.filter((i) => i !== item); write(); draw(); },
      });
      return;
    }
    write();
    draw();
  });
  btnBag.addEventListener('click', open);
  checkoutBtn.addEventListener('click', (e) => { if (!pieces()) e.preventDefault(); });
  checkoutBtn.dataset.label = 'Checkout';

  draw();
  return { addItem, open, close };
}
