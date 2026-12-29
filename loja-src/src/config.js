// The merch as data: brand, the four hero colors and the stories on the mountain.

export const BRAND = {
  name: 'Anti University Social Club',
  summit: 1993, // the altitude the intro counts up to, in metres
};

export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

// The hero jacket in four colors. bg and ink: the screen color and the text color when the color is active.
export const COLORS = [
  {
    id: 'pitch',
    title: 'Anti Uni',
    product: 'Coleção 01',
    kind: 'Anti University',
    bg: '#dcdfe3',
    ink: '#121418',
    snow: 0.55,
    img: 'img/hero-pitch.webp',
    mini: 'img/mini-pitch.webp',
    line: ['O símbolo da coleção', 'Um burro de arreios dentro de um proibido'],
  },
  {
    id: 'ice',
    title: 'Mundo Real',
    product: 'Coleção 01',
    kind: 'Anti University',
    bg: '#8e9bb0',
    ink: '#f7f8fa',
    snow: 0.8,
    img: 'img/hero-ice.webp',
    mini: 'img/mini-ice.webp',
    line: ['O mundo real não quer saber', 'do teu 1.º diploma'],
  },
  {
    id: 'chrome',
    title: 'Gente',
    product: 'Coleção 01',
    kind: 'Anti University',
    bg: '#3b4454',
    ink: '#f7f8fa',
    snow: 1,
    img: 'img/hero-chrome.webp',
    mini: 'img/mini-chrome.webp',
    line: ['Vou precisar de gente qualificada', 'a trabalhar para mim'],
  },
  {
    id: 'signal',
    title: 'No Degree',
    product: 'Coleção 01',
    kind: 'Anti University',
    bg: '#23272e',
    ink: '#f7f8fa',
    snow: 1,
    img: 'img/hero-signal.webp',
    mini: 'img/mini-signal.webp',
    line: ['Nenhum diploma', 'é necessário'],
  },
];

// Reviews on the mountain: each one plants a flag at its altitude (the last one is the summit, MARCA.cume).
export const REVIEWS = [
  { alt: 300, quote: "Saiu de Reed College ao fim de um semestre, em 1972.", name: "Steve Jobs", used: "Apple" },
  { alt: 660, quote: "Deixou Harvard em 1975, sem voltar a acabar o curso.", name: "Bill Gates", used: "Microsoft" },
  { alt: 1100, quote: "Saiu de Harvard em 2004, no segundo ano.", name: "Mark Zuckerberg", used: "Facebook" },
  { alt: 1380, quote: "Desistiu de Illinois e, a seguir, de Chicago.", name: "Larry Ellison", used: "Oracle" },
  { alt: 1600, quote: "Largou o Texas em Austin aos 19 anos, em 1984.", name: "Michael Dell", used: "Dell" },
  { alt: 1770, quote: "Deixou a escola aos 16 — nunca chegou à universidade.", name: "Richard Branson", used: "Virgin" },
  { alt: 1993, quote: "Aguentou oito semanas em engenharia no KTH.", name: "Daniel Ek", used: "Spotify" },
];
