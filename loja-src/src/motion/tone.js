// Shirt colour across the page: every photo marked data-shirt="name" has name.webp (black) and name-branco.webp
// (white); product links carry #preto when black is picked (the product pages open in white).
export const shirtSrc = (name, tone) => `img/${name}${tone === 'branco' ? '-branco' : ''}.webp`;

export const setShirt = (img, tone) => {
  const src = shirtSrc(img.dataset.shirt, tone);
  if (img.getAttribute('src') !== src) img.setAttribute('src', src);
};

export function applyTone(tone) {
  for (const img of document.querySelectorAll('img[data-shirt]')) setShirt(img, tone);
  for (const card of document.querySelectorAll('[data-img^="img/prod-"]')) card.dataset.img = shirtSrc(card.dataset.img.slice(4).replace(/(-branco)?\.webp$/, ''), tone);
  for (const a of document.querySelectorAll('a[href^="product/"]')) {
    const base = a.getAttribute('href').split('#')[0];
    const clothing = /(anti-university-social-club|o-mundo-real|gente-qualificada|no-degree-required)/.test(base);
    if (clothing) a.setAttribute('href', tone === 'preto' ? `${base}#preto` : base);
  }
}
