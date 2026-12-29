// A loja em dados. Preços, designs e regras vêm de /assets/shop-catalog.js (a mesma fonte do carrinho,
// da mensagem de WhatsApp e do /api/mockup); aqui fica só o que é desta montra.
const C = window.ShopCatalog;

export const BASE = '/loja/';
export const BRAND = { name: 'Anti University Social Club', summit: 18 };
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const hero = (slug, title, bg, ink, snow, line) => ({
  id: slug, title, bg, ink, snow, line, price: C.FORMATS.tshirt.price,
  img: `img/hero-${slug}.webp`, name: C.findDesign(slug).name,
});
export const COLORS = [
  hero('anti-university-social-club', 'Anti Uni', '#dcd9d2', '#121418', 0.2, ['O símbolo da coleção.', 'Um burro de arreios dentro de um proibido']),
  hero('o-mundo-real', 'Mundo Real', '#7f8ea6', '#f7f8fa', 0.3, ['O mundo real não quer saber', 'do teu 1.º diploma']),
  hero('gente-qualificada', 'Gente', '#3b4454', '#f7f8fa', 0.35, ['Vou precisar de gente qualificada', 'a trabalhar para mim']),
  hero('no-degree-required', 'No Degree', '#23272e', '#f7f8fa', 0.35, ['Nenhum diploma', 'é necessário']),
];

export const money = (v) => C.money(v);
