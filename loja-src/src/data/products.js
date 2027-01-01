// The store catalog, in one place. Read by: scripts/pages.mjs (builds one static page per product in
// product/<slug>/index.html) and the product pages' JS (colors and photos).
// Photos in public/img (WebP): look = the main photo; detail- = the print up close; back- = from behind; card = the photo of
// the card (the main one is a cutout); mini = the round thumbnail of the design. The ones missing from
// public/img are left off the page (the generator checks).

export const COLLECTION = 'Coleção 01';

export const PERKS = {
  clothing: ['Ainda não está à venda', 'Deixa o teu email para saberes quando sair'],
  accessory: ['Ainda não está à venda', 'Vêm mais peças', 'Deixa o teu email no fim da página'],
};

const LETTERS = ['XS', 'S', 'M', 'L', 'XL'];

export const PRODUCTS = [
  {
    slug: 'anti-university-social-club', name: "Anti University", short: "Anti Uni", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-pitch-branco', mini: 'mini-pitch-branco',
    desc: "Um burro de arreios dentro de um proibido. É o símbolo do clube, estampado nas costas.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#1f2530', photos: [['look', 'hero-pitch-branco', 'Vestida'], ['detail', 'detail-pitch-branco', 'Estampa'], ['back', 'back-pitch-branco', 'Costas']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#dcdfe3', photos: [['look', 'hero-pitch', 'Vestida'], ['detail', 'detail-pitch', 'Estampa'], ['back', 'back-pitch', 'Costas']] },
    ],
  },
  {
    slug: 'o-mundo-real', name: "O Mundo Real", short: "Mundo Real", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-ice-branco', mini: 'mini-ice-branco',
    desc: "Um burro de capelo com o canudo na boca. O mundo real não quer saber do teu diploma.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#2b3547', photos: [['look', 'hero-ice-branco', 'Vestida'], ['detail', 'detail-ice-branco', 'Estampa'], ['back', 'back-ice-branco', 'Costas']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#c9d2e0', photos: [['look', 'hero-ice', 'Vestida'], ['detail', 'detail-ice', 'Estampa'], ['back', 'back-ice', 'Costas']] },
    ],
  },
  {
    slug: 'gente-qualificada', name: "Gente Qualificada", short: "Gente", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-chrome-branco', mini: 'mini-chrome-branco',
    desc: "Uma mão mexe a peça de xadrez, que é um burro com uma bola de ferro. Continuem a estudar… vou precisar de gente qualificada a trabalhar para mim.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#3b4454', photos: [['look', 'hero-chrome-branco', 'Vestida'], ['detail', 'detail-chrome-branco', 'Estampa'], ['back', 'back-chrome-branco', 'Costas']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#e4e2de', photos: [['look', 'hero-chrome', 'Vestida'], ['detail', 'detail-chrome', 'Estampa'], ['back', 'back-chrome', 'Costas']] },
    ],
  },
  {
    slug: 'no-degree-required', name: "No Degree Required", short: "No Degree", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS, card: 'prod-signal-branco', mini: 'mini-signal-branco',
    desc: "Três homens de fato, três burros e nenhum diploma. A porta está aberta na mesma.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Estampa", "Nas costas"]],
    colors: [
      { id: 'branco', name: 'Branco', hex: '#f7f8fa', bg: '#191c23', photos: [['look', 'hero-signal-branco', 'Vestida'], ['detail', 'detail-signal-branco', 'Estampa'], ['back', 'back-signal-branco', 'Costas']] },
      { id: 'preto', name: 'Preto', hex: '#17181b', bg: '#d3d8df', photos: [['look', 'hero-signal', 'Vestida'], ['detail', 'detail-signal', 'Estampa'], ['back', 'back-signal', 'Costas']] },
    ],
  },
  {
    slug: 'albedo', name: "Óculos Albedo", kind: "Óculos", group: 'accessory', badge: 'Em breve', options: 'Lente', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'white', name: 'Branco', hex: '#f7f8fa', bg: '#1d2127', photos: [['look', 'acc-albedo', 'Frente'], ['detail', 'detail-acc-albedo', 'Perfil']] }],
  },
  {
    slug: 'zenith', name: "Máscara Zenith", kind: "Máscara de neve", group: 'accessory', options: 'Lente', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'black', name: 'Preto', hex: '#121418', bg: '#1d2127', photos: [['look', 'acc-zenith', 'Frente'], ['detail', 'detail-acc-zenith', 'Interior']] }],
  },
  {
    slug: 'halo', name: "Óculos Halo", kind: "Óculos", group: 'accessory', options: 'Lente', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'black', name: 'Preto', hex: '#121418', bg: '#1d2127', photos: [['look', 'acc-halo', 'Frente'], ['detail', 'detail-acc-halo', 'Dobrado']] }],
  },
  {
    slug: 'shadow', name: "Balaclava Shadow", kind: "Balaclava", group: 'accessory', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'black', name: 'Preto', hex: '#121418', bg: '#1d2127', photos: [['look', 'acc-shadow', 'Frente'], ['detail', 'detail-acc-shadow', 'Costas']] }],
  },
  {
    slug: 'peak', name: "Luva Peak", kind: "Luvas", group: 'accessory', badge: 'Em breve', options: 'Tamanho', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'ice', name: 'Azul', hex: '#b9cbe0', bg: '#1d2127', photos: [['look', 'acc-peak', 'Par'], ['detail', 'detail-acc-peak', 'Palma']] }],
  },
  {
    slug: 'hail', name: "Gorro Hail", kind: "Gorro", group: 'accessory', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'bone', name: 'Branco', hex: '#ece8df', bg: '#1d2127', photos: [['look', 'acc-hail', 'Frente'], ['detail', 'detail-acc-hail', 'De cima']] }],
  },
  {
    slug: 'mist', name: "Gola Mist", kind: "Gola", group: 'accessory', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'gray', name: 'Cinzento', hex: '#c9cfd6', bg: '#1d2127', photos: [['look', 'acc-mist', 'Vestida'], ['detail', 'detail-acc-mist', 'Dobrado']] }],
  },
  {
    slug: 'visor', name: "Boné Visor", kind: "Boné", group: 'accessory', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'black', name: 'Preto', hex: '#121418', bg: '#1d2127', photos: [['look', 'acc-visor', 'Frente'], ['detail', 'detail-acc-visor', 'Costas']] }],
  },
];

