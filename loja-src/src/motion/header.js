// Header: over the hero, loose and in the active color's text color; past the top of the page, it becomes the dark
// floating bar (and the text turns white).
export function header({ lenis }) {
  const t = document.querySelector('[data-header]');
  const brand = (y) => t.classList.toggle('is-bar', y > 24);
  if (lenis) lenis.on('scroll', ({ scroll }) => brand(scroll));
  else addEventListener('scroll', () => brand(scrollY), { passive: true });
  brand(scrollY);
}
