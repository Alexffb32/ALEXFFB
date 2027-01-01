// The store catalog, in one place. Read by: scripts/pages.mjs (builds one static page per product in
// product/<slug>/index.html) and the product pages' JS (colors and photos).
// Photos in public/img (WebP): look = the t-shirt alone; detail- = the print up close; card = the photo of
// the card ; mini = the round thumbnail of the design. The ones missing from
// public/img are left off the page (the generator checks).

export const COLLECTION = 'Coleção 01';

export const PERKS = {
  clothing: ['Ainda não está à venda', 'Deixa o teu email para saberes quando sair'],
};

const LETTERS = ['XS', 'S', 'M', 'L', 'XL'];

export const PRODUCTS = [
  {
    slug: 'anti-university-social-club', name: "Anti University", short: "Anti Uni", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-pitch-branco', mini: 'mini-pitch-branco',
    desc: "Um burro de arreios dentro de um proibido. É o símbolo do clube, estampado nas costas.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#1f2530', photos: [['detail', 'detail-pitch-branco', 'Estampa'], ['look', 'front-pitch-branco', 'Frente'], ['look', 'worn-pitch-branco', 'Vestida']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#dcdfe3', photos: [['detail', 'detail-pitch', 'Estampa'], ['look', 'front-pitch', 'Frente'], ['look', 'worn-pitch', 'Vestida']] },
    ],
  },
  {
    slug: 'o-mundo-real', name: "O Mundo Real", short: "Mundo Real", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-ice-branco', mini: 'mini-ice-branco',
    desc: "Um burro de capelo com o canudo na boca. O mundo real não quer saber do teu diploma.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#2b3547', photos: [['detail', 'detail-ice-branco', 'Estampa'], ['look', 'front-ice-branco', 'Frente'], ['look', 'worn-ice-branco', 'Vestida']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#c9d2e0', photos: [['detail', 'detail-ice', 'Estampa'], ['look', 'front-ice', 'Frente'], ['look', 'worn-ice', 'Vestida']] },
    ],
  },
  {
    slug: 'gente-qualificada', name: "Gente Qualificada", short: "Gente", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-chrome-branco', mini: 'mini-chrome-branco',
    desc: "Uma mão mexe a peça de xadrez, que é um burro com uma bola de ferro. Continuem a estudar… vou precisar de gente qualificada a trabalhar para mim.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#3b4454', photos: [['detail', 'detail-chrome-branco', 'Estampa'], ['look', 'front-chrome-branco', 'Frente'], ['look', 'worn-chrome-branco', 'Vestida']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#e4e2de', photos: [['detail', 'detail-chrome', 'Estampa'], ['look', 'front-chrome', 'Frente'], ['look', 'worn-chrome', 'Vestida']] },
    ],
  },
  {
    slug: 'no-degree-required', name: "No Degree Required", short: "No Degree", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-signal-branco', mini: 'mini-signal-branco',
    desc: "Três homens de fato, três burros e nenhum diploma. A porta está aberta na mesma.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#191c23', photos: [['detail', 'detail-signal-branco', 'Estampa'], ['look', 'front-signal-branco', 'Frente'], ['look', 'worn-signal-branco', 'Vestida']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#d3d8df', photos: [['detail', 'detail-signal', 'Estampa'], ['look', 'front-signal', 'Frente'], ['look', 'worn-signal', 'Vestida']] },
    ],
  },
];

