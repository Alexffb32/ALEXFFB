// Checkout: reads the bag (localStorage, the same as the shop), builds the summary and the totals (free shipping over $150,
// 5% off paying by bank, demo coupon NIX10), ZIP code, card, expiry and CVV masks, payment tabs with the sliding
// marker, installments, per-field validation and the order confirmation.
import { gsap } from './motion/ease.js';
import { createScroll, goTo } from './motion/scroll.js';
import { scrollbar } from './motion/scrollbar.js';
import { BRAND, money, moneyCents } from './config.js';
import { transition } from './motion/transition.js';
import { path } from './motion/pages.js';
import './motion/scrolling.js';

const html = document.documentElement;
window.__nixAlive = true;
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('settled')));
const lenis = createScroll();
scrollbar({ lenis });

const KEY = 'nix-bag';
let items = [];
try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch { items = []; }
const $ = (s) => document.querySelector(s);
const subtotal = () => items.reduce((s, i) => s + i.price * i.qty, 0);
const SHIPPING = { express: 0, standard: 0 };
let payment = 'card';
let coupon = 0; // discount fraction
let installments = 1;

transition();
if (document.documentElement.classList.contains('arriving')) gsap.from('.checkout .wrap > *', { y: 40, opacity: 0, duration: 1, ease: 'n-out', stagger: 0.08, delay: 0.6, clearProps: 'transform,opacity' });

// count in the header
const count = $('[data-count]');
const q = items.reduce((s, i) => s + i.qty, 0);
count.textContent = q;
count.classList.toggle('is-on', q > 0);

function totals() {
  const sub = subtotal();
  const shippingChoice = document.querySelector('input[name="shipping"]:checked')?.value || 'express';
  const free = sub >= BRAND.freeShipping;
  for (const [k, v] of Object.entries(SHIPPING)) $(`[data-shipping-price="${k}"]`).textContent = free ? 'Grátis' : moneyCents(v);
  const shipping = free || !sub ? 0 : SHIPPING[shippingChoice];
  const descBank = payment === 'bank' ? 0.05 : 0;
  const desc = sub * Math.min(1, coupon + descBank);
  const total = Math.max(0, sub - desc + shipping);
  $('[data-sum-sub]').textContent = moneyCents(sub);
  $('[data-sum-shipping]').textContent = shipping ? moneyCents(shipping) : 'Grátis';
  $('[data-line-discount]').hidden = !desc;
  $('[data-sum-discount]').textContent = `− ${moneyCents(desc)}`;
  $('[data-sum-total]').textContent = moneyCents(total);
  $('[data-total-btn]').textContent = moneyCents(total);
  $('[data-sum-installments]').textContent = '';
  drawInstallments(total);
  return total;
}

function drawSummary() {
  const list = $('[data-summary-items]');
  list.innerHTML = items.map((i) => `<li class="line-item"><span class="line-item__img"><img src="${path(i.img)}" alt="" style="background:${i.bg}"><span class="line-item__q">${i.qty}</span></span><span><span class="line-item__name">${i.name}</span><br><span class="line-item__detail">${i.detail}</span></span><span class="line-item__price">${moneyCents(i.price * i.qty)}</span></li>`).join('');
  $('[data-summary-empty]').hidden = items.length > 0;
}

function drawInstallments(total) {
  const box = $('[data-installment-options]');
  const ops = [1, BRAND.installments];
  if (!ops.includes(installments)) installments = 1;
  box.innerHTML = ops.map((n) => `<button class="installment" type="button" role="radio" aria-checked="${n === installments}" data-n="${n}">${n === 1 ? 'Tudo de uma vez' : `${n} × ${total ? moneyCents(total / n) : ''}`}</button>`).join('');
}
$('[data-installment-options]').addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (!b) return; installments = Number(b.dataset.n); totals(); });

// payment tabs (arrow keys switch; the marker slides)
const tabs = [...document.querySelectorAll('[data-tab]')];
const brand = $('.tabs__brand');
const pickTab = (b, withFocus = false) => {
  payment = b.dataset.tab;
  tabs.forEach((a, i) => {
    const on = a === b;
    a.classList.toggle('is-active', on);
    a.setAttribute('aria-selected', String(on));
    a.tabIndex = on ? 0 : -1;
    $(`#${a.getAttribute('aria-controls')}`).hidden = !on;
    if (on) brand.style.translate = `${i * 100}% 0`;
  });
  for (const c of document.querySelectorAll('[data-payment="card"]')) c.required = payment === 'card';
  if (withFocus) b.focus();
  totals();
};
tabs.forEach((a, i) => {
  a.addEventListener('click', () => pickTab(a));
  a.addEventListener('keydown', (e) => {
    const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!p) return;
    e.preventDefault();
    pickTab(tabs[(i + p + tabs.length) % tabs.length], true);
  });
});
for (const b of document.querySelectorAll('[data-express]')) b.addEventListener('click', () => { if (b.dataset.express === 'bank') pickTab(tabs[1]); finish(true); });
for (const r of document.querySelectorAll('input[name="shipping"]')) r.addEventListener('change', totals);

// masks
const digits = (v) => v.replace(/\D/g, '');
const MASKS = {
  zip: (v) => digits(v).slice(0, 5),
  card: (v) => digits(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '),
  expiry: (v) => digits(v).slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2'),
  cvv: (v) => digits(v).slice(0, 4),
  state: (v) => v.replace(/[^a-z]/gi, '').slice(0, 2).toUpperCase(),
};
for (const i of document.querySelectorAll('[data-mask]')) i.addEventListener('input', () => { i.value = MASKS[i.dataset.mask](i.value); });

// per-field validation (on leaving it and on placing the order)
const RULES = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
  zip: (v) => digits(v).length === 5,
  state: (v) => /^[A-Z]{2}$/.test(v),
  card: (v) => digits(v).length >= 13,
  expiry: (v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v),
  cvv: (v) => digits(v).length >= 3,
};
const validate = (input) => {
  const fieldBox = input.closest('.field');
  if (!fieldBox) return true;
  const v = input.value.trim();
  const rule = RULES[input.name];
  const ok = !input.required || (v && (!rule || rule(v)));
  fieldBox.classList.toggle('is-error', !ok);
  fieldBox.classList.toggle('is-ok', ok && !!v);
  return ok;
};
for (const i of document.querySelectorAll('.field input')) {
  i.addEventListener('blur', () => { if (i.value) validate(i); });
  i.addEventListener('input', () => { if (i.closest('.field').classList.contains('is-error')) validate(i); });
}

// demo coupon
$('[data-coupon]').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  const v = f.querySelector('input').value.trim().toUpperCase();
  const msg = $('[data-coupon-msg]');
  if (false) { coupon = 0.1; f.classList.remove('is-error'); msg.textContent = 'Demonstração: os códigos não estão ativos.'; }
  else { coupon = 0; f.classList.add('is-error'); msg.textContent = v ? 'Esse código não existe.' : 'Escreve o código.'; }
  totals();
});

// place order
const form = $('[data-order]');
function finish(isExpress = false) {
  if (!items.length) { goTo(0); return; }
  if (!isExpress) {
    const fields = [...form.querySelectorAll('.field input')].filter((i) => !i.closest('[hidden]'));
    const bad = fields.filter((i) => !validate(i));
    if (bad.length) {
      const first = bad[0];
      goTo(first.getBoundingClientRect().top + scrollY - 140, { dur: 0.8 });
      setTimeout(() => first.focus({ preventScroll: true }), 500);
      return;
    }
  }
  const btn = $('[data-place-order]');
  btn.classList.add('is-sending');
  btn.querySelector('.btn__txt').textContent = 'A processar';
  setTimeout(() => {
    const email = $('#c-email').value.trim() || '';
    $('[data-done-n]').textContent = `NX-${String(Math.floor(1000 + Math.random() * 9000))}`;
    $('[data-done-email]').textContent = email;
    try { localStorage.removeItem(KEY); } catch { /* no storage */ }
    count.textContent = '0';
    count.classList.remove('is-on');
    const gridEl = $('[data-grid-checkout]');
    gsap.to([gridEl, '.checkout__top'], { opacity: 0, y: -20, duration: 0.4, ease: 'n-in', onComplete: () => {
      gridEl.hidden = true;
      $('.checkout__top').hidden = true;
      const done = $('[data-done]');
      done.hidden = false;
      goTo(0, { instant: true });
      gsap.from(done.children, { y: 30, opacity: 0, duration: 0.9, ease: 'n-out', stagger: 0.08 });
      done.focus({ preventScroll: true });
    } });
  }, 1200);
}
form.addEventListener('submit', (e) => { e.preventDefault(); finish(); });

drawSummary();
pickTab(tabs[0]);
