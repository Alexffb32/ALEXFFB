// Página do carrinho: as mesmas linhas da gaveta, o total e o fecho pelo WhatsApp (ShopCart).
import { createScroll } from './motion/scroll.js';
import { scrollbar } from './motion/scrollbar.js';
import { bag as makeBag, itemHTML } from './motion/bag.js';
import { footer } from './motion/footer.js';
import { lists } from './motion/waitlist.js';
import { transition } from './motion/transition.js';
import './motion/scrolling.js';
import { money } from './config.js';

const Cart = window.ShopCart;
const html = document.documentElement;
window.__lojaAlive = true;
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('settled')));
const lenis = createScroll();
scrollbar({ lenis });
makeBag();
footer();
lists();
transition();

const $ = (s) => document.querySelector(s);
const list = $('[data-cart-items]');
function draw() {
  const items = Cart.read();
  const t = Cart.totals(items);
  $('[data-cart-empty]').hidden = items.length > 0;
  $('[data-cart]').hidden = !items.length;
  list.innerHTML = items.map((i) => itemHTML(i)).join('');
  $('[data-total]').textContent = money(t.total);
  $('[data-saving-row]').hidden = !t.comboSavings;
  $('[data-saving]').textContent = money(t.comboSavings);
}
list.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  const item = b && Cart.read().find((i) => i.id === b.closest('.item').dataset.key);
  if (!item) return;
  if (b.hasAttribute('data-remove')) Cart.remove(item.id);
  else Cart.setQty(item.id, item.qty + (b.hasAttribute('data-plus') ? 1 : -1));
});
$('[data-clear]').addEventListener('click', () => Cart.clear());
$('[data-checkout-wa]').addEventListener('click', () => Cart.checkoutViaWhatsApp(Cart.read()));
document.addEventListener('abwl:cart-changed', draw);
addEventListener('storage', draw);
draw();
