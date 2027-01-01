// The merch as data: brand, the four hero colors and the stories on the mountain.

export const BRAND = {
  name: 'Anti University Social Club',
  summit: 1993, // the altitude the intro counts up to, in metres
};

export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

// The shirt colour picked in the hero: white shirts on a night background (the default), black shirts on a day one.
export const TONES = {
  branco: { ink: '#f7f8fa', bg: { pitch: '#1f2530', ice: '#2b3547', chrome: '#3b4454', signal: '#191c23' } },
  preto: { ink: '#121418', bg: { pitch: '#dcdfe3', ice: '#c9d2e0', chrome: '#e4e2de', signal: '#d3d8df' } },
};
export const DEFAULT_TONE = 'branco';

// The hero t-shirt in four designs (product = its page in product/<slug>/).
export const COLORS = [
  {
    id: 'pitch',
    title: 'Anti Uni',
    product: 'anti-university-social-club',
    snow: 0.55,
    line: ['O símbolo da coleção', 'Um burro de arreios dentro de um proibido'],
  },
  {
    id: 'ice',
    title: 'Mundo Real',
    product: 'o-mundo-real',
    snow: 0.8,
    line: ['O mundo real não quer saber', 'do teu diploma'],
  },
  {
    id: 'chrome',
    title: 'Gente',
    product: 'gente-qualificada',
    snow: 1,
    line: ['Continuem a estudar…', 'Vou precisar de gente qualificada a trabalhar para mim'],
  },
  {
    id: 'signal',
    title: 'No Degree',
    product: 'no-degree-required',
    snow: 1,
    line: ['Três homens de fato, três burros', 'e nenhum diploma'],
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
