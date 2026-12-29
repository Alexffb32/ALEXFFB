// The store catalog, in one place. Read by: scripts/pages.mjs (builds one static page per product in
// product/<slug>/index.html) and the product pages' JS (colors, sizes, photos, bag).
// Photos in public/img (WebP): look = the main photo; detail- = detail; back- = from behind. The ones missing from
// public/img are left off the page (the generator checks).

export const COLLECTION = 'Coleção 01';

export const PERKS = {
  clothing: ['Portes grátis para Portugal Continental', 'Troca de tamanho grátis até 14 dias', 'Assinatura à mão de oferta, a pedido'],
  accessory: ['Ainda não está à venda', 'Vêm mais peças', 'Deixa o teu email no fim da página'],
};

const LETTERS = ['XS', 'S', 'M', 'L', 'XL'];

export const PRODUCTS = [
  {
    slug: 'serac', name: "Anti University", kind: "T-shirt oversized", group: 'clothing', sizes: LETTERS,
    desc: "Quatro designs, a mesma ideia: o diploma é só uma das portas. Escolhe o teu.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Portes", "Grátis"], ["Troca", "De tamanho, até 14 dias"]],
    colors: [
      { id: 'anti-university-social-club', name: 'Anti Uni', hex: '#121418', price: 17.99, bg: '#dcdfe3', photos: [['look', 'hero-pitch', 'Vestida'], ['detail', 'detail-serac-pitch', 'Detalhe'], ['back', 'back-serac-pitch', 'Costas']] },
      { id: 'o-mundo-real', name: 'Mundo Real', hex: '#eef1f4', price: 17.99, bg: '#8e9bb0', photos: [['look', 'hero-ice', 'Vestida'], ['detail', 'detail-serac-ice', 'Detalhe'], ['back', 'back-serac-ice', 'Costas']] },
      { id: 'gente-qualificada', name: 'Gente', hex: '#a9b0bb', price: 17.99, bg: '#3b4454', photos: [['look', 'hero-chrome', 'Vestida'], ['detail', 'detail-serac-chrome', 'Detalhe'], ['back', 'back-serac-chrome', 'Costas']] },
      { id: 'no-degree-required', name: 'No Degree', hex: '#ff5a1f', price: 17.99, bg: '#23272e', photos: [['look', 'hero-signal', 'Vestida'], ['detail', 'detail-serac-signal', 'Detalhe'], ['back', 'back-serac-signal', 'Costas']] },
    ],
  },
  {
    slug: 'firn', name: "Hoodie O Mundo Real", kind: "Hoodie oversized", group: 'clothing', sizes: LETTERS, badge: 'Novo',
    desc: "O mundo real não quer saber do teu 1.º diploma.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Portes", "Grátis"], ["Troca", "De tamanho, até 14 dias"]],
    colors: [
      { id: 'steel', name: 'Branco', hex: '#8e9bb0', price: 27.99, bg: '#d9dde3', photos: [['look', 'prod-firn', 'Vestida'], ['detail', 'detail-firn', 'Detalhe'], ['back', 'back-firn', 'Costas']] },
    ],
  },
  {
    slug: 'blizzard', name: "Hoodie No Degree", kind: "Hoodie oversized", group: 'clothing', sizes: LETTERS,
    desc: "Nenhum diploma é necessário. A porta está aberta na mesma.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Portes", "Grátis"], ["Troca", "De tamanho, até 14 dias"]],
    colors: [
      { id: 'graphite', name: 'Preto', hex: '#3b4454', price: 27.99, bg: '#d9dde3', photos: [['look', 'prod-blizzard', 'Vestida'], ['detail', 'detail-blizzard', 'Detalhe'], ['back', 'back-blizzard', 'Costas']] },
    ],
  },
  {
    slug: 'cornice', name: "Hoodie Gente Qualificada", kind: "Hoodie oversized", group: 'clothing', sizes: LETTERS, badge: 'Novo',
    desc: "Vou precisar de gente qualificada a trabalhar para mim.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Portes", "Grátis"], ["Troca", "De tamanho, até 14 dias"]],
    colors: [
      { id: 'bone', name: 'Branco', hex: '#ece8df', price: 27.99, bg: '#d9dde3', photos: [['look', 'prod-cornice', 'Vestida'], ['detail', 'detail-cornice', 'Detalhe'], ['back', 'back-cornice', 'Costas']] },
    ],
  },
  {
    slug: 'ridge', name: "Hoodie Anti University", kind: "Hoodie oversized", group: 'clothing', sizes: LETTERS,
    desc: "O símbolo da coleção: um burro de arreios dentro de um proibido.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Portes", "Grátis"], ["Troca", "De tamanho, até 14 dias"]],
    colors: [
      { id: 'pitch', name: 'Preto', hex: '#121418', price: 27.99, bg: '#d9dde3', photos: [['look', 'prod-ridge', 'Vestida'], ['detail', 'detail-ridge', 'Detalhe'], ['back', 'back-ridge', 'Costas']] },
    ],
  },
  {
    slug: 'couloir', name: "Combo Anti University", kind: "Hoodie + T-shirt", group: 'clothing', sizes: LETTERS,
    desc: "O hoodie e a t-shirt do mesmo design, num só conjunto.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Portes", "Grátis"], ["Troca", "De tamanho, até 14 dias"]],
    colors: [
      { id: 'ice', name: 'Branco', hex: '#eef1f4', price: 36.99, bg: '#d9dde3', photos: [['look', 'prod-couloir', 'Vestida'], ['detail', 'detail-couloir', 'Detalhe'], ['back', 'back-couloir', 'Costas']] },
    ],
  },
  {
    slug: 'plateau', name: "Combo O Mundo Real", kind: "Hoodie + T-shirt", group: 'clothing', sizes: LETTERS, badge: 'Novo',
    desc: "O hoodie e a t-shirt do mesmo design, num só conjunto.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Portes", "Grátis"], ["Troca", "De tamanho, até 14 dias"]],
    colors: [
      { id: 'ice', name: 'Branco', hex: '#eef1f4', price: 36.99, bg: '#d9dde3', photos: [['look', 'prod-plateau', 'Vestida'], ['detail', 'detail-plateau', 'Detalhe'], ['back', 'back-plateau', 'Costas']] },
    ],
  },
  {
    slug: 'zero', name: "Coleção Completa", kind: "4 t-shirts", group: 'clothing', sizes: LETTERS,
    desc: "Os quatro designs num só pacote.",
    chip: [["Material", "100% algodão"], ["Corte", "Oversized"], ["Tamanhos", "XS a XL"], ["Portes", "Grátis"], ["Troca", "De tamanho, até 14 dias"]],
    colors: [
      { id: 'graphite', name: 'Preto', hex: '#3d4148', price: 54.99, bg: '#d9dde3', photos: [['look', 'prod-zero', 'Vestida'], ['detail', 'detail-zero', 'Detalhe'], ['back', 'back-zero', 'Costas']] },
    ],
  },
  {
    slug: 'albedo', name: "Óculos Albedo", kind: "Óculos", group: 'accessory', badge: 'Em breve', options: 'Lente', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'white', name: 'Branco', hex: '#f7f8fa', price: 0, bg: '#1d2127', photos: [['look', 'acc-albedo', 'Frente'], ['detail', 'detail-acc-albedo', 'Perfil']] }],
  },
  {
    slug: 'zenith', name: "Máscara Zenith", kind: "Máscara de neve", group: 'accessory', options: 'Lente', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'black', name: 'Preto', hex: '#121418', price: 0, bg: '#1d2127', photos: [['look', 'acc-zenith', 'Frente'], ['detail', 'detail-acc-zenith', 'Interior']] }],
  },
  {
    slug: 'halo', name: "Óculos Halo", kind: "Óculos", group: 'accessory', options: 'Lente', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'black', name: 'Preto', hex: '#121418', price: 0, bg: '#1d2127', photos: [['look', 'acc-halo', 'Frente'], ['detail', 'detail-acc-halo', 'Dobrado']] }],
  },
  {
    slug: 'shadow', name: "Balaclava Shadow", kind: "Balaclava", group: 'accessory', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'black', name: 'Preto', hex: '#121418', price: 0, bg: '#1d2127', photos: [['look', 'acc-shadow', 'Frente'], ['detail', 'detail-acc-shadow', 'Costas']] }],
  },
  {
    slug: 'peak', name: "Luva Peak", kind: "Luvas", group: 'accessory', badge: 'Em breve', options: 'Tamanho', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'ice', name: 'Azul', hex: '#b9cbe0', price: 0, bg: '#1d2127', photos: [['look', 'acc-peak', 'Par'], ['detail', 'detail-acc-peak', 'Palma']] }],
  },
  {
    slug: 'hail', name: "Gorro Hail", kind: "Gorro", group: 'accessory', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'bone', name: 'Branco', hex: '#ece8df', price: 0, bg: '#1d2127', photos: [['look', 'acc-hail', 'Frente'], ['detail', 'detail-acc-hail', 'De cima']] }],
  },
  {
    slug: 'mist', name: "Gola Mist", kind: "Gola", group: 'accessory', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'gray', name: 'Cinzento', hex: '#c9cfd6', price: 0, bg: '#1d2127', photos: [['look', 'acc-mist', 'Vestida'], ['detail', 'detail-acc-mist', 'Dobrado']] }],
  },
  {
    slug: 'visor', name: "Boné Visor", kind: "Boné", group: 'accessory', sizes: ['Em breve'],
    desc: "Ainda não está à venda. Vêm mais peças, mais cores e mais artigos.",
    chip: [["Estado", "Em breve"]],
    colors: [{ id: 'black', name: 'Preto', hex: '#121418', price: 0, bg: '#1d2127', photos: [['look', 'acc-visor', 'Frente'], ['detail', 'detail-acc-visor', 'Costas']] }],
  },
];

export const priceOf = (p) => Math.min(...p.colors.map((c) => c.price));
