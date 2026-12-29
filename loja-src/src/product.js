// Página de uma peça (Nix): formato, cor, tamanho, assinatura, carrinho com o cartão a voar e compra pelo
// WhatsApp. No fundo, o cabide (React) para escolher outra peça.
import { gsap } from './motion/ease.js';
import { createScroll } from './motion/scroll.js';
import { scrollbar } from './motion/scrollbar.js';
import { bag as makeBag } from './motion/bag.js';
import { reveals } from './motion/reveal.js';
import { footer } from './motion/footer.js';
import { lists } from './motion/waitlist.js';
import { transition } from './motion/transition.js';
import './motion/scrolling.js';
import { money } from './config.js';
import { mountRail } from './rail.tsx';

const C = window.ShopCatalog;
const html = document.documentElement;
window.__lojaAlive = true;
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('settled')));
history.scrollRestoration = 'manual';

const lenis = createScroll();
scrollbar({ lenis });
const bag = makeBag();
reveals();
footer();
lists();
transition();

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const slug = $('.product').dataset.slug;
const state = { slug, format: C.formatsFor(slug)[0], color: 'branco', size: null, signature: null };

setTimeout(() => html.classList.add('pdp-ready'), html.classList.contains('arriving') ? 650 : 60);

// um grupo de opções (radiogroup): clique e setas
function group(btns, apply) {
  const pick = (b) => { btns.forEach((t) => { const on = t === b; t.setAttribute('aria-checked', String(on)); t.classList.toggle('is-active', on); t.tabIndex = on ? 0 : -1; }); apply(b); };
  btns.forEach((b, i) => {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => {
      const p = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!p) return;
      e.preventDefault();
      const k = btns[(i + p + btns.length) % btns.length];
      k.focus();
      pick(k);
    });
  });
}

const price = () => {
  const f = C.FORMATS[state.format];
  $('[data-price]').textContent = money(f.price);
  $('[data-was]').textContent = money(f.fullPrice);
  $('[data-price-btn]').textContent = money(f.price);
  const save = C.bundleSavings(state.format);
  $('[data-inst]').textContent = state.format === 'pack4' ? `4 t-shirts em separado custam ${money(f.fullPrice)}` : save > 0 ? `Preço de lançamento · poupas ${money(save)} face às peças em separado` : 'Preço de lançamento';
};
group($$('[data-format]'), (b) => { state.format = b.dataset.format; price(); });
group($$('[data-color]'), (b) => {
  state.color = b.dataset.color;
  $('[data-color-name]').textContent = state.color === 'preto' ? 'Preto' : 'Branco';
  $('[data-color-note]').hidden = state.color !== 'preto';
});
const sizeBtns = $$('[data-size]');
const hint = $('[data-size-hint]');
group(sizeBtns, (b) => { state.size = b.dataset.size; hint.textContent = `Tamanho ${state.size}`; hint.classList.remove('is-hint'); });
price();

const sigRoot = $('#shop-signature');
if (sigRoot && window.ShopSignature) window.ShopSignature.create(sigRoot, { designSlug: slug }).onChange((v) => { state.signature = v; });

const needSize = () => {
  if (state.size) return false;
  hint.textContent = 'Escolhe o tamanho';
  hint.classList.add('is-hint');
  gsap.fromTo(sizeBtns, { x: -5 }, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.32)', stagger: 0.035, clearProps: 'transform' });
  sizeBtns[0].focus();
  return true;
};
$('[data-add]').addEventListener('click', (e) => {
  if (needSize()) return;
  const r = e.currentTarget.getBoundingClientRect();
  bag.addItem(state, { source: { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
});
$('[data-buy]').addEventListener('click', () => {
  if (needSize()) return;
  const signature = C.normalizeSignature(state.signature);
  window.ShopCart.checkoutViaWhatsApp([{ id: window.ShopCart.itemId(slug, state.format, state.color, state.size, signature), designSlug: slug, format: state.format, color: state.color, size: state.size, qty: 1, signature }]);
});

mountRail($('#rail-root'));
