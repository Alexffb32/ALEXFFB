// The phone (and tablet) menu: opens over everything, with the six sections in big type
export function initMenu() {
  const button = document.querySelector('.header__menu');
  const menu = document.getElementById('menu');
  const text = button.querySelector('.header__menu-text');
  const html = document.documentElement;
  let isOpen = false;
  function put(on) {
    isOpen = on;
    button.setAttribute('aria-expanded', String(on));
    text.textContent = on ? 'Fechar' : 'Menu';
    html.classList.toggle('menu-open', on);
    if (on) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open')));
      menu.querySelector('a')?.focus({ preventScroll: true });
    } else {
      menu.classList.remove('open');
      setTimeout(() => { if (!isOpen) menu.hidden = true; }, 260);
    }
  }
  button.addEventListener('click', () => put(!isOpen));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) put(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen) { put(false); button.focus(); } });
  return { close: () => put(false) };
}
