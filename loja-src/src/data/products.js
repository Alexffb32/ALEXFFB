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
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#1f2530', photos: [['look', 'shirt-pitch-branco', 'Camisola'], ['detail', 'detail-pitch-branco', 'Estampa']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#dcdfe3', photos: [['look', 'shirt-pitch', 'Camisola'], ['detail', 'detail-pitch', 'Estampa']] },
    ],
  },
  {
    slug: 'o-mundo-real', name: "O Mundo Real", short: "Mundo Real", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-ice-branco', mini: 'mini-ice-branco',
    desc: "Um burro de capelo com o canudo na boca. O mundo real não quer saber do teu diploma.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#2b3547', photos: [['look', 'shirt-ice-branco', 'Camisola'], ['detail', 'detail-ice-branco', 'Estampa']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#c9d2e0', photos: [['look', 'shirt-ice', 'Camisola'], ['detail', 'detail-ice', 'Estampa']] },
    ],
  },
  {
    slug: 'gente-qualificada', name: "Gente Qualificada", short: "Gente", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-chrome-branco', mini: 'mini-chrome-branco',
    desc: "Uma mão mexe a peça de xadrez, que é um burro com uma bola de ferro. Continuem a estudar… vou precisar de gente qualificada a trabalhar para mim.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#3b4454', photos: [['look', 'shirt-chrome-branco', 'Camisola'], ['detail', 'detail-chrome-branco', 'Estampa']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#e4e2de', photos: [['look', 'shirt-chrome', 'Camisola'], ['detail', 'detail-chrome', 'Estampa']] },
    ],
  },
  {
    slug: 'no-degree-required', name: "No Degree Required", short: "No Degree", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-signal-branco', mini: 'mini-signal-branco',
    desc: "Três homens de fato, três burros e nenhum diploma. A porta está aberta na mesma.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#191c23', photos: [['look', 'shirt-signal-branco', 'Camisola'], ['detail', 'detail-signal-branco', 'Estampa']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#d3d8df', photos: [['look', 'shirt-signal', 'Camisola'], ['detail', 'detail-signal', 'Estampa']] },
    ],
  },
];

