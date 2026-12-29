// Caminhos: a loja vive em /loja/; path() resolve as imagens e páginas relativas, fixLinks() aponta para a
// montra as âncoras que não existem na página.
import { BASE } from '../config.js';

export const path = (rel) => (/^(https?:|\/|data:|blob:)/.test(rel) ? rel : BASE + rel);

export function fixLinks() {
  for (const a of document.querySelectorAll('a[href^="#"]')) {
    const h = a.getAttribute('href');
    if (h.length > 1 && !document.getElementById(h.slice(1))) { a.setAttribute('href', BASE + h); a.dataset.swap = ''; a.dataset.label ||= 'Loja'; }
  }
}
