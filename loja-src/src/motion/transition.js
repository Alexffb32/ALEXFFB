// Transition between pages (product, checkout, back home): a slate circle grows from where the person clicked and
// covers the screen, the logo and the destination name appear, and the page changes. The new page is born with the same screen
// (html.arriving, set in the <head> by the flag in sessionStorage) and lifts it away.
import { gsap } from './ease.js';

export function transition() {
  const screen = document.querySelector('[data-transition]');
  if (!screen) return;
  const txt = screen.querySelector('.transition__txt');
  let going = false;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-swap], a[data-checkout]');
    if (!a || going || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (a.matches('[data-checkout]') && a.classList.contains('is-off')) return;
    const url = new URL(a.href, location.href);
    if (url.pathname === location.pathname) return; // on the same page, the anchor handles it
    e.preventDefault();
    going = true;
    txt.textContent = a.dataset.label || (a.matches('[data-checkout]') ? 'Carrinho' : 'Loja');
    const r = a.getBoundingClientRect();
    const cx = e.clientX || r.left + r.width / 2, cy = e.clientY || r.top + r.height / 2;
    const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 20;
    screen.classList.add('is-on');
    gsap.set(screen, { yPercent: 0 });
    gsap.set(screen.children, { opacity: 0, y: 10 });
    const st = { r: 0 };
    gsap.timeline({ onComplete: () => { try { sessionStorage.setItem('loja-transition', '1'); } catch { /* no storage */ } location.href = url.href; } })
      .to(st, { r: R, duration: 0.6, ease: 'n-io', onUpdate: () => { screen.style.clipPath = `circle(${st.r}px at ${cx}px ${cy}px)`; } })
      .to(screen.children, { opacity: 1, y: 0, duration: 0.35, ease: 'n-out', stagger: 0.05 }, '-=0.2')
      .to({}, { duration: 0.12 });
  });
  // coming back with the browser button, the screen can't stay on top
  addEventListener('pageshow', (e) => { if (e.persisted) { going = false; screen.classList.remove('is-on'); screen.style.clipPath = ''; } });
  arrival(screen);
}

function arrival(screen) {
  const html = document.documentElement;
  if (!html.classList.contains('arriving')) return;
  gsap.set(screen, { yPercent: 0 });
  gsap.timeline({ delay: 0.15, onComplete: () => { html.classList.remove('arriving'); gsap.set(screen, { clearProps: 'all' }); } })
    .to(screen.children, { opacity: 0, y: -10, duration: 0.28, ease: 'n-in', stagger: 0.04 })
    .to(screen, { yPercent: -100, duration: 0.7, ease: 'n-io' }, '-=0.05');
}
