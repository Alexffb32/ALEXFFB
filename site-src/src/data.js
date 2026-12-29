// Os textos que se repetem: áreas (a onda vermelha), percurso, cartões, sítios e as três portas.
// Os textos fixos (frase principal, sobre mim, contactos) estão em src/sections/.

export const SCHOOL = {
  name: 'alexffb',
  phone: { text: '+351 968 398 460', link: 'https://wa.me/351968398460' },
  email: 'contacto@alexffb.com',
  hours: 'Portugal · Europa',
};

export const STYLES = [
  { id: 'negocios', name: 'Negócios' },
  { id: 'projetos', name: 'Projetos' },
  { id: 'marca', name: 'Marca' },
  { id: 'agencia', name: 'Agência' },
  { id: 'streetwear', name: 'Streetwear' },
  { id: 'conteudo', name: 'Conteúdo' },
  { id: 'eventos', name: 'Eventos' },
  { id: 'comunidade', name: 'Comunidade' },
  { id: 'viagens', name: 'Viagens' },
  { id: 'desporto', name: 'Desporto' },
  { id: 'ginasio', name: 'Ginásio' },
  { id: 'sites', name: 'Sites' },
  { id: 'associacao', name: 'Associação' },
  { id: 'parcerias', name: 'Parcerias' },
  { id: 'disciplina', name: 'Disciplina' },
  { id: 'trabalho', name: 'Trabalho' },
];

// as etapas do percurso (as palavras gigantes)
export const DAYS = [
  { id: 'd16', name: 'Aos 16', short: '16' },
  { id: 'd18', name: 'Secundário', short: '18' },
  { id: 'zero', name: 'Zero candidaturas', short: '0' },
  { id: 'dez', name: 'Antes dos 18', short: '10K+' },
  { id: 'hoje', name: 'Hoje', short: 'HOJE' },
];

// [etapa, área, título, descrição, onde]
const G = [
  ["d16", "agencia", "Layout Agency", "Co-fundei a agência", "Portugal"],
  ["d16", "negocios", "Primeiro negócio", "A minha escola prática", "Layout Agency"],
  ["d18", "disciplina", "Média de 18", "Terminei o secundário", "Portugal"],
  ["d18", "desporto", "Desporto", "Disciplina todos os dias", "No campo"],
  ["d18", "ginasio", "Ginásio", "Treino e consistência", "Todos os dias"],
  ["zero", "disciplina", "Sem candidaturas", "Média para quase qualquer curso", "Não me candidatei"],
  ["zero", "trabalho", "Construir", "Em vez de esperar pela minha vez", "O meu caminho"],
  ["dez", "negocios", "+10k€", "De receita antes de fazer 18", "Layout Agency"],
  ["hoje", "associacao", "Vice-Presidente", "Jovens empreendedores por Portugal e Europa", "Associação Selfmade"],
  ["hoje", "projetos", "Project Manager", "Grandes projetos para o futuro da Europa", "Aeternus Progressus"],
  ["hoje", "marca", "Anti University", "Streetwear · Coleção 01", "Loja online"],
  ["hoje", "conteudo", "Conteúdo", "Instagram e YouTube", "@alexffb"],
  ["hoje", "sites", "alexffb.com", "Portfólio, loja e newsletter", "Online"],
  ["hoje", "parcerias", "Parcerias", "Aberto a novas ideias", "Fala comigo"],
];
const count = {};
export const SCHEDULE = G.map(([day, style, title, level, where]) => {
  count[day] = (count[day] ?? 0) + 1;
  return { day, style, title, level, where, time: String(count[day]).padStart(2, '0') };
});

export const styleName = (id) => STYLES.find((m) => m.id === id)?.name ?? id;

// a coluna da esquerda do percurso é o número do marco
export const hour12 = (n) => n;

// a fotografia que aparece dentro do rasto ao passar em cada linha do percurso (nome em public/img/cards/)
export const PHOTOS = {
  'Layout Agency': 'trabalho',
  'Primeiro negócio': 'sunset',
  'Média de 18': 'campo',
  Desporto: 'praia',
  'Ginásio': 'praia',
  'Sem candidaturas': 'barco',
  Construir: 'paris',
  '+10k€': 'trabalho',
  'Vice-Presidente': 'fato',
  'Project Manager': 'reuniao',
  'Anti University': 'ausc',
  'Conteúdo': 'mundo-real',
  'alexffb.com': 'colecao',
  Parcerias: 'sunset',
};

export const CATEGORIES = [
  { id: 'all', name: 'Tudo' },
  { id: 'classes', name: 'Negócios' },
  { id: 'shows', name: 'Marca' },
  { id: 'battles', name: 'Desporto' },
  { id: 'events', name: 'Projetos' },
  { id: 'backstage', name: 'Vida' },
];

// Os cartões que giram à volta do personagem. Foto (public/img/cards/<img>.webp) ou cartaz (src/gl/posters.js).
// lite: true = também aparece no telemóvel.
export const CARDS = [
  { id: "trabalho", category: "classes", title: "Negócios", subtitle: "Layout Agency · Co-fundador", text: "Co-fundei a agência aos 16 e levei-a a mais de 10 mil euros de receita antes de fazer 18.", img: "trabalho", lite: true, style: "agencia" },
  { id: "ausc", category: "shows", title: "Anti University", subtitle: "Social Club", text: "O símbolo da coleção: um burro de arreios dentro de um proibido.", img: "ausc", lite: true, style: "marca", href: "loja/" },
  { id: "reuniao", category: "events", title: "Aeternus Progressus", subtitle: "Project Manager", text: "Conduzo grandes projetos que vão ajudar a moldar o futuro da Europa.", img: "reuniao", lite: true, style: "projetos" },
  { id: "praia", category: "battles", title: "Desporto", subtitle: "Disciplina todos os dias", text: "No ginásio, no desporto e no trabalho.", img: "praia", lite: true, style: "desporto" },
  { id: "mundo-real", category: "shows", title: "O Mundo Real", subtitle: "Coleção 01", text: "O mundo real não quer saber do teu 1.º diploma.", img: "mundo-real", lite: true, style: "marca", href: "loja/" },
  { id: "paris", category: "backstage", title: "Viagens", subtitle: "Paris", text: "Ver o mundo também é aprender.", img: "paris", style: "viagens" },
  { id: "sunset", category: "classes", title: "Parcerias", subtitle: "Aberto a novas ideias", text: "Um negócio que queiras construir ou uma parceria: leio tudo pessoalmente.", img: "sunset", lite: true, style: "parcerias" },
  { id: "gente", category: "shows", title: "Gente Qualificada", subtitle: "Coleção 01", text: "Vou precisar de gente qualificada a trabalhar para mim.", img: "gente", style: "streetwear", href: "loja/" },
  { id: "barco", category: "backstage", title: "Fora do escritório", subtitle: "Portugal · Europa", text: "O caminho também se faz fora da secretária.", img: "barco", style: "viagens" },
  { id: "fato", category: "events", title: "Associação Selfmade", subtitle: "Vice-Presidente", text: "Trabalho com jovens empreendedores por Portugal e pela Europa.", img: "fato", lite: true, style: "associacao" },
  { id: "no-degree", category: "shows", title: "No Degree Required", subtitle: "Coleção 01", text: "Nenhum diploma é necessário.", img: "no-degree", style: "streetwear", href: "loja/" },
  { id: "campo", category: "backstage", title: "Desligar", subtitle: "Campo", text: "Parar um bocado também faz parte.", img: "campo" },
  { id: "colecao", category: "shows", title: "A coleção", subtitle: "Quatro designs", text: "T-shirt ou hoodie oversized, em preto ou branco.", img: "colecao", lite: true, style: "streetwear", href: "loja/" },
  { id: "openClass", category: "events", title: "Loja", subtitle: "Coleção 01 · desde 17,99 €", text: "Portes grátis para Portugal Continental e troca de tamanho grátis.", poster: "openClass", lite: true, style: "marca", href: "loja/" },
  { id: "showcase-poster", category: "events", title: "Portfólio", subtitle: "O que estou a construir", text: "Os projetos, o percurso e a forma de falar comigo.", poster: "showcase", lite: true, style: "sites", href: "portfolio/" },
  { id: "intensive", category: "backstage", title: "Média de 18", subtitle: "Zero candidaturas", text: "Com média para quase qualquer curso, escolhi construir em vez de esperar.", poster: "intensive", style: "disciplina" },
  { id: "battle-poster", category: "classes", title: "+10k€", subtitle: "Antes dos 18", text: "Mais de 10 mil euros de receita na agência antes de fazer 18.", poster: "battle", style: "negocios" },
];

// "Onde estou"
export const FESTIVALS = [
  { name: 'Layout Agency', kind: 'wide' },
  { name: 'Selfmade', kind: 'narrow' },
  { name: 'Anti University', kind: 'box' },
  { name: 'Aeternus Progressus', kind: 'narrow' },
  { name: 'Portugal', kind: 'wide' },
  { name: 'Europa', kind: 'box' },
];

// As três portas do site
export const PLANS = [
  {
    id: 'portfolio', name: 'Portfólio', prefix: '', price: '3', suffix: ' projetos',
    note: 'O que estou a construir.', items: ['Layout Agency', 'Aeternus Progressus', 'Anti University'],
    cta: 'Ver o portfólio', href: 'portfolio/',
  },
  {
    id: 'loja', name: 'Loja', prefix: 'desde', price: '17,99', suffix: ' €',
    note: 'Anti University Social Club.', featured: 'Coleção 01',
    items: ['T-shirts e hoodies oversized', 'Portes grátis em Portugal Continental', 'Troca de tamanho grátis'],
    cta: 'Ir à loja', href: 'loja/',
  },
  {
    id: 'contacto', name: 'Falar comigo', prefix: '', price: '24', suffix: ' h',
    note: 'O tempo em que respondo.', items: ['Negócios e projetos', 'Parcerias', 'Ou só dizer olá'],
    cta: 'Enviar mensagem', href: 'https://wa.me/351968398460',
  },
];
