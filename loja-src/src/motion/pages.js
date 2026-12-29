// Paths between pages: the home and the checkout live at the site root; the product pages, two folders down
// (product/<slug>/), with <meta name="root" content="../../">. path() resolves the photos stored in the bag
// (always relative to the root) and fixLinks() points to the home the section links (#collection…) that don't exist on the
// page (the file paths of the included sections are already fixed by vite.config.js in the build).
export const root = () => document.querySelector('meta[name="root"]')?.content || '';
export const path = (rel) => (/^(https?:|\/|data:|blob:)/.test(rel) ? rel : root() + rel);

export function fixLinks() {
  const r = root();
  for (const a of document.querySelectorAll('a[href]')) {
    const h = a.getAttribute('href');
    if (h.startsWith('#') && h.length > 1 && !document.getElementById(h.slice(1))) {
      a.setAttribute('href', `${r}index.html${h}`);
      a.dataset.swap = '';
      a.dataset.label ||= 'Merch';
    }
  }
}
