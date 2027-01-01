/* PT / EN. The pages are written in Portuguese; when the visitor picks English (the button in the navigation bar),
   this swaps the texts and reloads nothing else. It runs before the page modules, so text they split or animate is
   already translated; what they add later is caught by the observer. The choice stays in localStorage. */
(function () {
  'use strict';
  var KEY = 'alexffb_lang';
  var lang = 'pt';
  try { if (localStorage.getItem(KEY) === 'en') lang = 'en'; } catch (e) { /* no storage */ }

  var buttons = document.querySelectorAll('[data-lang-toggle]');
  Array.prototype.forEach.call(buttons, function (b) {
    b.textContent = lang === 'en' ? 'PT' : 'EN';
    b.setAttribute('aria-label', lang === 'en' ? 'Mudar para português' : 'Switch to English');
    b.setAttribute('lang', lang === 'en' ? 'pt' : 'en');
  });
  document.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('[data-lang-toggle]'))) return;
    e.preventDefault();
    try { localStorage.setItem(KEY, lang === 'en' ? 'pt' : 'en'); } catch (err) { return; }
    location.reload();
  });

  window.alexT = function (s) { return s; };
  if (lang !== 'en') return;

  var EN = {
    'Página inicial do site da Layout Agency': 'Home page of the Layout Agency website', 'Página inicial do site da Associação Selfmade': 'Home page of the Selfmade Association website', 'Página inicial do site da Aeternus Progressus': 'Home page of the Aeternus Progressus website', 
    /* shared */
    'Saltar para o conteúdo': 'Skip to content', 'Início': 'Home', 'Sobre': 'About', 'O que faço': 'What I do', 'Percurso': 'Journey',
    'Explorar': 'Explore', 'Contacto': 'Contact', 'Portfólio': 'Portfolio', 'Falar comigo': 'Talk to me', 'Entrar em contacto': 'Get in touch', 'Ver portfólio': 'View portfolio', 'Ver toda a coleção': 'See the whole collection', 'Menu': 'Menu', 'Fechar': 'Close',
    'Privacidade': 'Privacy', 'Termos': 'Terms', 'Voltar ao topo': 'Back to top', 'Principal': 'Main', 'Secções': 'Sections', 'Páginas': 'Pages',
    'Este site usa apenas cookies essenciais. Não há publicidade nem análise de visitas.': 'This site only uses essential cookies. There is no advertising and no visitor analytics.',
    'Política de Cookies': 'Cookie Policy', 'Só o essencial': 'Essential only', 'Aceitar': 'Accept', 'A enviar…': 'Sending…',
    'Email': 'Email', 'Nome': 'Name', 'Mensagem': 'Message', 'Enviar': 'Send', 'Enviar mensagem': 'Send a message',
    'Ainda não está à venda': 'Not on sale yet', 'A coleção ainda não está à venda.': 'The collection is not on sale yet.',
    'O teu email': 'Your email', 'Avisem-me': 'Notify me', 'Algo correu mal. Tenta novamente daqui a instantes.': 'Something went wrong. Please try again in a moment.',
    'Demasiadas tentativas, tenta novamente daqui a um minuto.': 'Too many attempts, please try again in a minute.',

    /* contactos */
    'Contacto — alexffb': 'Contact — alexffb', 'Saltar para o formulário': 'Skip to the form', 'Canais': 'Channels', 'falar': 'talk', 'Conta-me a tua ideia,': 'Tell me your idea,', 'numa só mensagem.': 'in a single message.', 'Alexandre a dar uma entrevista': 'Alexandre giving an interview', 'Alexandre em frente ao Parlamento Europeu': 'Alexandre outside the European Parliament', 'Entrevistas': 'Interviews', 'Projeto': 'Project', 'Parceria': 'Partnership', 'Convite': 'Invitation', 'Resposta em': 'Reply within', 'agora': 'now', 'amanhã': 'tomorrow', 'Escreve a tua e carrega em enviar.': 'Write yours and press send.', 'A tua mensagem': 'Your message', 'Escreve aqui…': 'Write here…', 'Continuar para o envio': 'Continue to send', 'Tens uma ideia em mãos?': 'Got an idea in hand?', 'Fala comigo diretamente.': 'Talk to me directly.', 'à tua escolha': 'your choice', 'Escolhe como falar.': 'Choose how to talk.', 'Eu respondo.': 'I\'ll reply.', 'Email, WhatsApp ou o formulário no fim desta página. Leio tudo pessoalmente.': 'Email, WhatsApp or the form at the end of this page. I read everything myself.', 'Convites': 'Invitations', 'Só um olá': 'Just saying hi', 'Escrever email': 'Write an email', 'Copiar': 'Copy', 'Copiado': 'Copied', 'Bom para propostas com detalhe.': 'Good for detailed proposals.', 'Direto': 'Direct', 'Abrir WhatsApp': 'Open WhatsApp', 'O WhatsApp é um serviço da Meta, com a sua própria política de privacidade.': 'WhatsApp is a Meta service, with its own privacy policy.', 'a construir agora': 'building right now', 'Vamos construir juntos.': 'Let\'s build together.', 'Diz-me por onde.': 'Tell me where to start.', 'Um negócio que queiras construir, uma parceria ou só dizer olá.': 'A business you want to build, a partnership or just to say hi.', 'Propor uma parceria': 'Propose a partnership', 'Ver site': 'Visit site', 'Segue o que faço': 'Follow what I do', 'Seguir': 'Follow', 'Ver canal': 'See channel', 'Novidades por email': 'News by email', 'Subscrever': 'Subscribe', 'Enviar uma mensagem': 'Send a message', 'Envia a tua mensagem.': 'Send your message.', 'Respondo em 24 horas.': 'I reply within 24 hours.', 'Olá Alex, tenho um projeto para ti': 'Hi Alex, I have a project for you', 'Falta o teu nome e email para enviar.': 'Add your name and email to send.', 'Preenche o nome, um email válido e a mensagem.': 'Fill in your name, a valid email and the message.', 'Marca que leste a Política de Privacidade.': 'Tick that you have read the Privacy Policy.', 'Fala com Alexandre Bento: formulário, email ou WhatsApp. Respondo em 24 horas.': 'Talk to Alexandre Bento: form, email or WhatsApp. I reply within 24 hours.',
    /* home */
    'Alexandre Bento (alexffb) — Portfólio, merch e projetos': 'Alexandre Bento (alexffb) — Portfolio, merch and projects',
    'Sou o Alex, empreendedor aos 18, sem universidade. Vê o meu portfólio, a merch Anti University Social Club e fala comigo.': "I'm Alex, an entrepreneur at 18, with no university. See my portfolio, the Anti University Social Club merch and talk to me.",
    'Agora': 'Now', 'Vice-Presidente · Selfmade': 'Vice-President · Selfmade', 'Onde estou': 'Where I am', 'Tudo': 'All', 'Negócios': 'Business',
    'Marca': 'Brand', 'Desporto': 'Sport', 'Projetos': 'Projects', 'Vida': 'Life', 'Sem diploma. Com trabalho.': 'No degree. Plenty of work.',
    'Sou o Alex, tenho 18 anos. Construo negócios, projetos e uma marca. Vê o portfólio ou passa na Merch.': "I'm Alex, I'm 18. I build businesses, projects and a brand. See the portfolio or drop by the Merch.",
    'Negócios: Layout Agency · Co-fundador': 'Business: Layout Agency · Co-founder', 'Anti University: Social Club': 'Anti University: Social Club',
    'Aeternus Progressus: Project Manager': 'Aeternus Progressus: Project Manager', 'Desporto: Disciplina todos os dias': 'Sport: Discipline every day',
    'O Mundo Real: Coleção 01': 'O Mundo Real: Collection 01', 'Viagens: Paris': 'Travel: Paris', 'Parcerias: Aberto a novas ideias': 'Partnerships: Open to new ideas',
    'Gente Qualificada: Coleção 01': 'Gente Qualificada: Collection 01', 'Fora do escritório: Portugal · Europa': 'Out of the office: Portugal · Europe',
    'Associação Selfmade: Vice-Presidente': 'Selfmade Association: Vice-President', 'No Degree Required: Coleção 01': 'No Degree Required: Collection 01',
    'Desligar: Campo': 'Switching off: Countryside', 'A coleção: Quatro designs': 'The collection: Four designs',
    'Merch: Coleção 01 · quatro designs': 'Merch: Collection 01 · four designs', 'Portfólio: O que estou a construir': "Portfolio: What I'm building",
    'Média de 18: Zero candidaturas': 'Grade 18 out of 20: Zero applications', '+10k€: Antes dos 18': '+€10k: Before 18',
    'Quem sou': 'Who I am',
    'Para quem nunca quis esperar pela sua vez. Aos 16 co-fundei uma agência. Terminei o secundário com média de 18 e não me candidatei a nenhum curso. Hoje construo negócios, projetos e uma marca. Não precisas de um diploma para começar: precisas de disciplina, trabalho e vontade. Constrói o teu caminho.': "For those who never wanted to wait for their turn. At 16 I co-founded an agency. I finished high school with 18 out of 20 and didn't apply to any degree. Today I build businesses, projects and a brand. You don't need a diploma to start: you need discipline, work and the will. Build your own path.",
    'Streetwear': 'Streetwear', 'Eventos': 'Events', 'Viagens': 'Travel', 'Ginásio': 'Gym', 'Associação': 'Association', 'Disciplina': 'Discipline',
    'Agência': 'Agency', 'Conteúdo': 'Content', 'Comunidade': 'Community', 'Sites': 'Websites', 'Parcerias': 'Partnerships', 'Trabalho': 'Work',
    'Dezasseis coisas que fazem parte do meu dia. Escolhe uma para ver o percurso.': 'Sixteen things that are part of my day. Pick one to see the journey.',
    'Ver o percurso': 'See the journey', 'Como cheguei aqui': 'How I got here', 'O meu percurso': 'My journey',
    'Do primeiro negócio aos 16 até ao que estou a construir hoje.': "From my first business at 16 to what I'm building today.",
    'HOJE': 'TODAY', 'Hoje': 'Today', 'Hoje · 6 marcos': 'Today · 6 milestones', 'Hoje: 6 marcos.': 'Today: 6 milestones.', 'Todas as áreas': 'All areas',
    'Vice-Presidente': 'Vice-President', 'Jovens empreendedores por Portugal e Europa': 'Young entrepreneurs across Portugal and Europe',
    'Associação Selfmade': 'Selfmade Association', 'Grandes projetos para o futuro da Europa': "Major projects for Europe's future",
    'Streetwear · Coleção 01': 'Streetwear · Collection 01', 'Montra online': 'Online showcase', 'Instagram e YouTube': 'Instagram and YouTube',
    'Portfólio, merch e newsletter': 'Portfolio, merch and newsletter', 'Online': 'Online', 'Aberto a novas ideias': 'Open to new ideas', 'Fala comigo': 'Talk to me',
    'Aos 16': 'At 16', 'aos 16': 'at 16', 'Secundário': 'High school', 'Zero candidaturas': 'Zero applications', 'Antes dos 18': 'Before 18',
    'Por onde começar': 'Where to start', 'Escolhe a porta.': 'Pick a door.', 'O meu trabalho, a minha marca ou uma conversa. Começa por onde quiseres.': 'My work, my brand or a conversation. Start wherever you like.',
    'projetos': 'projects', 'designs': 'designs', 'O que estou a construir.': "What I'm building.", 'O que estou a construir': "What I'm building",
    'Ver o portfólio': 'See the portfolio', 'Coleção 01': 'Collection 01', 'T-shirts e hoodies oversized': 'Oversized T-shirts and hoodies',
    'Preto ou branco': 'Black or white', 'Ver a coleção': 'See the collection', 'O tempo em que respondo.': 'How fast I reply.',
    'Negócios e projetos': 'Business and projects', 'Ou só dizer olá': 'Or just saying hi', 'Também há newsletter:': "There's a newsletter too:",
    'subscreve aqui': 'subscribe here', 'Vamos construir algo.': "Let's build something.", 'Conta-me a tua ideia': 'Tell me your idea',
    'Respondo em 24 horas': 'I reply within 24 hours', 'Gravidade': 'Gravity', 'No percurso': 'In the journey', 'Ver no percurso': 'See it in the journey',
    'Ver a Merch': 'See the Merch', 'alexffb, início': 'alexffb, home', 'O que faço: escolhe uma área para ver o percurso': 'What I do: pick an area to see the journey',
    'Etapa': 'Stage', 'Área': 'Area', 'marco': 'milestone', 'marcos': 'milestones', 'Europa': 'Europe', 'Portugal · Europa': 'Portugal · Europe',
    'Layout Agency · Co-fundador': 'Layout Agency · Co-founder', 'Subtítulo': 'Subtitle',
    'Co-fundei a agência': 'I co-founded the agency', 'Primeiro negócio': 'First business', 'A minha escola prática': 'My hands-on school',
    'Média de 18': 'Grade 18 out of 20', 'Terminei o secundário': 'I finished high school', 'Disciplina todos os dias': 'Discipline every day',
    'No campo': 'On the pitch', 'Treino e consistência': 'Training and consistency', 'Todos os dias': 'Every day', 'Sem candidaturas': 'No applications',
    'Média para quase qualquer curso': 'Grades for almost any degree', 'Não me candidatei': "I didn't apply", 'Construir': 'Building',
    'Em vez de esperar pela minha vez': 'Instead of waiting for my turn', 'O meu caminho': 'My path', 'De receita antes de fazer 18': 'In revenue before turning 18', '+10k€': '+€10k',
    'Co-fundei a agência aos 16 e levei-a a mais de 10 mil euros de receita antes de fazer 18.': 'I co-founded the agency at 16 and took it past €10,000 in revenue before turning 18.',
    'O símbolo da coleção: um burro de arreios dentro de um proibido.': 'The symbol of the collection: a donkey in harness inside a "forbidden" sign.',
    'Conduzo grandes projetos que vão ajudar a moldar o futuro da Europa.': "I lead major projects that will help shape Europe's future.",
    'No ginásio, no desporto e no trabalho.': 'At the gym, in sport and at work.', 'O mundo real não quer saber do teu 1.º diploma.': "The real world doesn't care about your 1st diploma.",
    'Ver o mundo também é aprender.': 'Seeing the world is learning too.', 'Parlamento Europeu': 'European Parliament', 'Web Summit': 'Web Summit', 'Lisboa · 2026': 'Lisbon · 2026', 'Ver o que vem a seguir.': 'Seeing what comes next.', 'Erasmus+ Juventude': 'Erasmus+ Youth', 'À conversa sobre participação e democracia.': 'Talking about participation and democracy.', 'Pausa': 'Break', 'Portugal': 'Portugal', 'Um negócio que queiras construir ou uma parceria: leio tudo pessoalmente.': 'A business you want to build or a partnership: I read everything myself.',
    'Vou precisar de gente qualificada a trabalhar para mim.': "I'm going to need qualified people working for me.", 'Fora do escritório': 'Out of the office',
    'O caminho também se faz fora da secretária.': 'The path is also made away from the desk.', 'Trabalho com jovens empreendedores por Portugal e pela Europa.': 'I work with young entrepreneurs across Portugal and Europe.',
    'Nenhum diploma é necessário.': 'No diploma needed.', 'Desligar': 'Switching off', 'Campo': 'Countryside', 'Parar um bocado também faz parte.': 'Stopping for a while is part of it too.',
    'A coleção': 'The collection', 'Quatro designs': 'Four designs', 'T-shirt ou hoodie oversized, em preto ou branco.': 'Oversized T-shirt or hoodie, in black or white.',
    'Coleção 01 · quatro designs': 'Collection 01 · four designs', 'A montra da coleção. Ainda não está à venda.': "The collection's showcase. Not on sale yet.",
    'Os projetos, o percurso e a forma de falar comigo.': 'The projects, the journey and how to reach me.',
    'Com média para quase qualquer curso, escolhi construir em vez de esperar.': 'With grades for almost any degree, I chose to build instead of waiting.',
    'Mais de 10 mil euros de receita na agência antes de fazer 18.': 'More than €10,000 in agency revenue before turning 18.',

    /* portfolio */
    'Portfólio — alexffb': 'Portfolio — alexffb', 'Empreendedor': 'Entrepreneur', 'Negócios · Projetos': 'Business · Projects', 'Aberto a parcerias': 'Open to partnerships',
    'Tenho 18 anos, co-fundei a Layout Agency aos 16 e levei-a a mais de 10 mil euros de receita sem passar pela universidade. Projetos, merch e contacto.': "I'm 18, I co-founded Layout Agency at 16 and took it past €10,000 in revenue without going to university. Projects, merch and contact.",
    'PORTEFÓLIO': 'PORTFOLIO', 'Olá, sou o': "Hi, I'm", 'aos 18': 'at 18',
    'Disciplina todos os dias, no ginásio, no desporto e no trabalho. Co-fundei a Layout Agency aos 16 e escolhi não ir para a universidade.': 'Discipline every day, at the gym, in sport and at work. I co-founded Layout Agency at 16 and chose not to go to university.',
    'Ver projetos': 'See projects', 'Sem diploma.': 'No degree.', 'Com trabalho.': 'Plenty of work.', 'Anos na primeira': 'Age at my first', 'empresa': 'company',
    'Euros de receita': 'Euros in revenue', 'antes dos 18': 'before 18', 'De média no': 'Grade average in', 'secundário': 'high school', 'Ver a minha Merch': 'See my Merch',
    'Projetos selecionados': 'Selected projects', '01 / Projetos': '01 / Projects', 'Ver percurso': 'See journey', 'Pesquisar': 'Search', 'Co-fundador': 'Co-founder',
    'Nenhum projeto com esse nome.': 'No project with that name.', 'Limpar pesquisa': 'Clear search', 'Feito com': 'Made with', 'As ferramentas deste site.': 'The tools behind this site.',
    'Ver todas (12)': 'See all (12)', 'Ver menos': 'See less', 'Por dentro': 'Behind the scenes', 'Do esboço': 'From sketch', 'Ao ar.': 'to live.',
    'Um ecrã, cada decisão. Arrasta para veres o esboço em blocos cinzentos transformar-se neste site.': 'One screen, every decision. Drag to watch the grey-block sketch turn into this site.',
    'alexffb.com · o meu site / 2026': 'alexffb.com · my site / 2026', 'Site · animação · merch': 'Website · animation · merch', 'Esboço': 'Sketch', 'No ar': 'Live',
    'Arrasta para ver o processo': 'Drag to see the process', 'Arrastar / setas': 'Drag / arrows', '02 / Quem sou': '02 / Who I am', 'Mais do que um diploma': 'More than a diploma', 'feito.': 'done.',
    'Algures pelo caminho, ter sucesso tornou-se uma checklist: tira o curso, arranja o emprego, espera pela tua vez. Nunca comprei essa ideia. Este site é onde vive o que vou construindo: conteúdo, comunidade, produtos e negócios. Se queres construir algo teu, podes contar comigo.': "Somewhere along the way, success became a checklist: get the degree, get the job, wait your turn. I never bought that idea. This site is where what I'm building lives: content, community, products and businesses. If you want to build something of your own, you can count on me.",
    'Formação e áreas': 'Education and areas', 'Formação': 'Education', 'Ensino secundário': 'High school', 'média 18': 'average 18/20',
    'Com média para quase qualquer curso, não me candidatei a nenhum.': "With grades for almost any degree, I didn't apply to any.",
    'A escola prática: co-fundar e fazer crescer um negócio.': 'The hands-on school: co-founding and growing a business.', 'Onde ando': "Where I've been", 'Criação de conteúdo': 'Content creation',
    'Co-fundei a Layout Agency.': 'I co-founded Layout Agency.', 'Terminei com média de 18.': 'I finished with 18 out of 20.', 'Escolhi construir em vez de esperar.': 'I chose to build instead of waiting.',
    'De receita na agência antes dos 18.': 'In agency revenue before 18.', 'Associação Selfmade e Aeternus Progressus.': 'Selfmade Association and Aeternus Progressus.',
    'Nunca comprei a ideia': 'I never bought the idea', 'de esperar pela minha vez.': 'of waiting for my turn.', 'Constrói o': 'Build your', 'teu caminho.': 'own path.',
    '03 / Percurso': '03 / Journey', 'Sempre a construir': 'Always building', 'Percurso e marcos': 'Journey and milestones',
    'Trabalho com jovens empreendedores por Portugal e pela Europa': 'I work with young entrepreneurs across Portugal and Europe',
    'Co-Fundador': 'Co-Founder', 'Marcos': 'Milestones', 'Para lá': 'Beyond', 'do ecrã.': 'the screen.', 'Marca · 2026': 'Brand · 2026', '04 / Contacto': '04 / Contact',
    'Vamos': "Let's", 'conectar': 'connect', 'Um negócio que queiras construir, uma parceria ou só dizer olá. Leio tudo pessoalmente e respondo em 24 horas.': 'A business you want to build, a partnership or just saying hi. I read everything myself and reply within 24 hours.',
    'Começar uma conversa': 'Start a conversation', 'Onde': 'Where', 'Repetir': 'Replay', 'Ao vivo': 'Live', 'Feito': 'Made', 'ao vivo.': 'live.', 'Feito à': 'Made to', 'medida.': 'measure.',
    'Esta página · montada por agentes': 'This page · assembled by agents', 'Esta página · feita à medida': 'This page · made to measure', 'Envia a tua mensagem': 'Send your message',
    'Li a': "I've read the", 'Política de Privacidade': 'Privacy Policy', '© 2026 Alexandre Bento · A construir algo novo, sempre.': '© 2026 Alexandre Bento · Always building something new.',
    'A analisar a página…': 'Analysing the page…', 'agentes': 'agents', 'camadas': 'layers', 'Feito por': 'Made by', 'agentes em': 'agents in', 'Tour': 'Tour', 'A passear': 'Touring',
    'Alexandre Bento, voltar ao topo': 'Alexandre Bento, back to top', 'Alexandre Bento de camisola de gola alta preta e óculos de lente laranja': 'Alexandre Bento in a black turtleneck and orange-lens glasses',
    'Filtrar projetos': 'Filter projects', 'Nome ou categoria': 'Name or category', 'Merch Anti University Social Club': 'Anti University Social Club merch',
    'Parar a faixa': 'Pause the strip', 'Retomar a faixa': 'Resume the strip', 'Anterior': 'Previous', 'Seguinte': 'Next', 'Versão final do alexffb.com': 'Final version of alexffb.com',
    'Esboço do mesmo ecrã em blocos cinzentos': 'Grey-block sketch of the same screen', 'Comparar o esboço com a versão no ar': 'Compare the sketch with the live version',
    'Reconstruir a página': 'Rebuild the page', 'Ver os projetos': 'See the projects', 'Mais páginas': 'More pages', 'Agentes a montar a página': 'Agents assembling the page',
    'Mensagem enviada. Respondo em 24 horas.': 'Message sent. I reply within 24 hours.', 'Não foi possível enviar. Escreve para contacto@alexffb.com.': "Couldn't send it. Write to contacto@alexffb.com.",

    /* the posters drawn in the home scene */
    'NOVA': 'NEW', 'A LOJA': 'THE SHOP', 'ONLINE': 'ONLINE', 'COLEÇÃO 01 · EM MONTRA': 'COLLECTION 01 · ON DISPLAY', 'T-SHIRTS E HOODIES': 'T-SHIRTS AND HOODIES',
    'O MEU': 'MY OWN', 'PORTFÓLIO': 'PORTFOLIO', 'O QUE ESTOU A CONSTRUIR': "WHAT I'M BUILDING", 'MÉDIA 18': 'GRADE 18', 'ZERO CURSOS': 'ZERO DEGREES',
    'NÃO ME CANDIDATEI': "I DIDN'T APPLY", 'ESCOLHI CONSTRUIR': 'I CHOSE TO BUILD', 'NEGÓCIOS': 'BUSINESS', 'ANTES': 'BEFORE', 'DE RECEITA': 'IN REVENUE',
    'LAYOUT AGENCY · CO-FUNDADOR': 'LAYOUT AGENCY · CO-FOUNDER', 'Quem faz sabe': 'Those who do, know',

    /* store */
    'Merch — alexffb': 'Merch — alexffb', 'Coleção': 'Collection', 'Ajuda': 'Help',
    'Coleção 01 · t-shirts e hoodies': 'Collection 01 · T-shirts and hoodies', 'Quero ser avisado': 'Notify me', 'valores · 0 candidaturas': 'average · 0 applications',
    'Ver a t-shirt': 'See the T-shirt', 'Ver o hoodie': 'See the hoodie', 'O símbolo da coleção': 'The symbol of the collection', 'Um burro de arreios dentro de um proibido': 'A donkey in harness inside a "forbidden" sign',
    'O mundo real não quer saber': "The real world doesn't care", 'do teu diploma': 'about your diploma', 'Continuem a estudar…': 'Keep studying…',
    'Vou precisar de gente qualificada a trabalhar para mim': "I'm going to need qualified people working for me", 'Três homens de fato, três burros': 'Three men in suits, three donkeys', 'e nenhum diploma': 'and not one diploma',
    'Ver tudo': 'See all', 'T-shirt oversized': 'Oversized T-shirt', '2 cores': '2 colours', 'Números,': 'Numbers,', 'não diplomas': 'not diplomas', 'valores': 'out of 20',
    'A média do secundário. E zero candidaturas.': 'My high-school average. And zero applications.', 'Algodão em todas as t-shirts': 'Cotton in every T-shirt',
    'Quatro t-shirts, em preto e branco, com a mensagem nas costas': 'Four T-shirts, in black and white, with the message on the back', 'anos': 'years',
    'A idade com que co-fundei a primeira agência': 'The age I co-founded my first agency', 'Serra da Estrela. Não é contra estudar.': "Serra da Estrela. It's not against studying.",
    'É contra a ideia de que só existe um caminho.': "It's against the idea that there is only one path.", 'Constrói o teu': 'Build your', 'próprio caminho.': 'own path.',
    'Capelo não incluído': 'Mortarboard not included', 'A mensagem vai nas costas': 'The message goes on the back', 'Braços livres para fazer': 'Arms free to make things', 'Dispensa canudo': 'No scroll required',
    '100% algodão': '100% cotton', 'XS a XL': 'XS to XL', 'Assinatura · Coleção 01': 'Signature · Collection 01', 'Assinada': 'Signed', 'por mim': 'by me',
    'Podes ter a tua camisola assinada por mim, onde quiseres. Assim cada uma é única e exclusiva.': 'You can have your shirt signed by me, wherever you want. That way each one is unique and exclusive.',
    '1993 m · cume': '1993 m · summit', 'Serra da Estrela · Saíram. Construíram o mundo.': 'Serra da Estrela · They left. They built the world.', 'Quem saiu': 'They left',
    'e subiu': 'and climbed', 'histórias de quem largou o curso': 'stories of people who dropped out', 'Base': 'Base',
    'Cada bandeira é alguém que saiu da universidade. Desce a página para subir a Serra da Estrela até à Torre, a 1993 m.': 'Each flag is someone who left university. Scroll down to climb Serra da Estrela up to Torre, at 1993 m.',
    'Saiu de Reed College ao fim de um semestre, em 1972.': 'Left Reed College after one semester, in 1972.', 'Deixou Harvard em 1975, sem voltar a acabar o curso.': 'Left Harvard in 1975 and never went back to finish.',
    'Saiu de Harvard em 2004, no segundo ano.': 'Left Harvard in 2004, in his second year.', 'Desistiu de Illinois e, a seguir, de Chicago.': 'Dropped out of Illinois and then of Chicago.',
    'Largou o Texas em Austin aos 19 anos, em 1984.': 'Left the University of Texas at Austin at 19, in 1984.', 'Deixou a escola aos 16 — nunca chegou à universidade.': 'Left school at 16 — never made it to university.',
    'Aguentou oito semanas em engenharia no KTH.': 'Lasted eight weeks studying engineering at KTH.', 'Próxima coleção · ainda sem data': 'Next collection · no date yet',
    'Vêm mais': 'More pieces', 'peças': 'coming', 'Quero receber novidades por email. Posso cancelar quando quiser.': 'I want to get news by email. I can unsubscribe whenever I like.',
    'Quem está na lista sabe primeiro.': 'People on the list hear first.', 'Sabe antes': 'Hear it', 'de toda a gente.': 'before anyone else.',
    'Um email quando a próxima coleção sair. Sem spam.': 'One email when the next collection is out. No spam.', 'O diploma é só uma das portas.': 'The diploma is just one of the doors.',
    'A primeira coleção de merch do Alexandre Bento: quatro t-shirts, em preto e branco, com a mensagem nas costas, para quem constrói o próprio caminho. Ainda não está à venda.': "Alexandre Bento's first merch collection: four T-shirts, in black and white, with the message on the back, for people who build their own path. Not on sale yet.",
    'Anti University Social Club, merch': 'Anti University Social Club, merch', 'Favoritos': 'Favourites', 'Coleção Anti University Social Club': 'Anti University Social Club collection',
    'Peça': 'Garment', 'Cor preta': 'Black colour', 'T-shirt Anti University, de costas': 'Anti University T-shirt, from behind', 'T-shirt Anti University, vista de costas': 'Anti University T-shirt, seen from behind',
    'T-shirt O Mundo Real, vista de costas': 'O Mundo Real T-shirt, seen from behind', 'T-shirt Gente Qualificada, vista de costas': 'Gente Qualificada T-shirt, seen from behind',
    'T-shirt No Degree Required, vista de costas': 'No Degree Required T-shirt, seen from behind', 'Pico nevado': 'Snowy peak',
    'De costas e de braços abertos, com a t-shirt Anti University, frente a uma serra nevada': 'From behind with open arms, in the Anti University T-shirt, facing a snowy mountain range',
    'T-shirt Anti University vista de costas, a flutuar': 'Anti University T-shirt seen from behind, floating', 'Detalhes': 'Details', 'Vídeo sem som: a t-shirt No Degree Required vestida': 'Silent video: the No Degree Required T-shirt being worn',
    'Três pessoas de costas com as t-shirts da coleção, à noite': "Three people from behind in the collection's T-shirts, at night", 'T-shirt Anti University vestida, de costas, ao sol': 'Anti University T-shirt worn, from behind, in the sun',
    'T-shirt O Mundo Real vestida, de costas, junto a um palco': 'O Mundo Real T-shirt worn, from behind, next to a stage', 'T-shirt Gente Qualificada vestida, de costas': 'Gente Qualificada T-shirt worn, from behind',
    'T-shirt No Degree Required vestida, de costas, à noite': 'No Degree Required T-shirt worn, from behind, at night', 'Montanha ao anoitecer': 'Mountain at dusk',
    'Estás dentro. Avisamos assim que a próxima coleção sair.': "You're in. We'll let you know as soon as the next collection is out.", 'Na lista ✓': 'On the list ✓',
    'Confirma o email: falta qualquer coisa.': 'Check your email: something is missing.', 'Marca a caixa para receberes as novidades.': 'Tick the box to get the news.',

    /* product pages */
    'Um burro de arreios dentro de um proibido. É o símbolo do clube, estampado nas costas.': 'A donkey in harness inside a "forbidden" sign. It is the club\'s symbol, printed on the back.',
    'Um burro de capelo com o canudo na boca. O mundo real não quer saber do teu diploma.': "A donkey in a mortarboard with the diploma scroll in its mouth. The real world doesn't care about your diploma.",
    'Uma mão mexe a peça de xadrez, que é um burro com uma bola de ferro. Continuem a estudar… vou precisar de gente qualificada a trabalhar para mim.': "A hand moves the chess piece, a donkey with an iron ball. Keep studying… I'm going to need qualified people working for me.",
    'Três homens de fato, três burros e nenhum diploma. A porta está aberta na mesma.': 'Three men in suits, three donkeys and not one diploma. The door is open all the same.',
    'Material': 'Material', '100% algodão pré-encolhido': '100% pre-shrunk cotton', 'Gramagem base': 'Base weight', 'Aprox. 190 g/m²': 'Approx. 190 g/m²', 'Construção': 'Construction',
    'Tecido tubular, reforço de ombro a ombro': 'Tubular fabric, shoulder-to-shoulder taping', 'Gola': 'Collar', 'Com elastano': 'With elastane', 'Costuras': 'Stitching',
    'Duplas nas mangas e na bainha': 'Double on sleeves and hem', 'Tamanhos': 'Sizes', 'XS a 3XL': 'XS to 3XL', 'Estampa': 'Print', 'Nas costas': 'On the back',
    '80% algodão, 20% poliéster': '80% cotton, 20% polyester', 'Punhos e bainha': 'Cuffs and hem', 'Canelado 2x1 tubular': 'Tubular 2x1 rib', 'Bolsos': 'Pockets', 'Ocultos': 'Concealed',
    'Capuz': 'Hood', 'Com pinça, forrado a algodão': 'Darted, cotton-lined', 'Frente': 'Front', 'Vestida': 'Worn', 'Cor': 'Colour', 'Branco': 'White', 'Preto': 'Black',
    'Gramagem': 'Weight', 'Leve': 'Light', 'Médio': 'Medium', 'Pesado': 'Heavy', 'Deixa o teu email para saberes quando sair': 'Leave your email to know when it is out',
    'Combina com': 'Goes with', 'Voltar à merch': 'Back to merch', 'Estás aqui': 'You are here',

    /* newsletter */
    'Newsletter — alexffb': 'Newsletter — alexffb',
    'Sem spam, sem enchimento. Só aviso quando houver uma novidade real — Merch, Comunidade, Produtos Digitais, Apps & Software, ou o que vier a seguir.': "No spam, no filler. I only write when there's real news — Merch, Community, Digital Products, Apps & Software, or whatever comes next.",
    'Entra na newsletter': 'Join the newsletter', 'Termos e Condições': 'Terms and Conditions', 'Alexandre Bento © 2026. Todos os direitos reservados.': 'Alexandre Bento © 2026. All rights reserved.',
    'Aviso quando houver novidade a sério: merch, comunidade, produtos digitais ou apps. Sem spam, sem enchimento.': "I'll write when there's real news: merch, community, digital products or apps. No spam, no filler.",
    'Alexandre Bento, início': 'Alexandre Bento, home', 'O teu nome': 'Your name', 'O teu melhor email': 'Your best email', 'Li e aceito a': 'I have read and accept the', 'e os': 'and the',
    'A juntar…': 'Joining…', 'Por favor insere o teu nome.': 'Please enter your name.', 'Por favor insere um email válido.': 'Please enter a valid email.',
    'Marca a caixa para continuares.': 'Tick the box to continue.', 'Feito! Já estás na lista, avisamos-te assim que houver novidades.': "Done! You're on the list, we'll let you know when there's news.",

    /* cookies */
    'Política de Cookies — alexffb': 'Cookie Policy — alexffb', 'Última atualização: 29 de dezembro de 2026': 'Last updated: 29 December 2026',
    'Última atualização: 1 de janeiro de 2027': 'Last updated: 1 January 2027',
    'O alexffb.com só usa o essencial.': 'alexffb.com only uses what is essential.', 'Não há cookies nem ferramentas': 'There are no cookies or tools', 'de análise, publicidade ou de terceiros.': 'for analytics, advertising or from third parties.',
    '1. O que fica no teu dispositivo': '1. What is stored on your device',
    "(cookie do próprio site, 6 meses): guarda a tua resposta ao aviso de cookies, para não te voltar a perguntar. Só é criado quando respondes.": "(the site's own cookie, 6 months): stores your answer to the cookie notice, so it doesn't ask again. Only created when you answer.",
    '(armazenamento de sessão, nas páginas da merch): marca que vens de outra página da merch, para mostrar a animação de passagem. É apagado logo a seguir.': '(session storage, on the merch pages): notes that you come from another merch page, to show the transition animation. Deleted right after.',
    '(armazenamento local): guarda o idioma que escolheste no botão PT/EN. Só é criado quando carregas no botão.': '(local storage): keeps the language you chose with the PT/EN button. Only created when you press the button.',
    '(armazenamento de sessão, nas páginas da merch): guardam a peça e a gramagem que escolheste enquanto navegas.': '(session storage, on the merch pages): keep the garment and weight you picked while you browse.',
    'Podes mudar a tua resposta aqui, ou apagar os dados nas definições de privacidade do teu browser.': "You can change your answer here, or delete the data in your browser's privacy settings.",
    'Mudar a minha escolha': 'Change my choice', '2. Se isto mudar': '2. If this changes', 'Antes de ativar qualquer análise ou publicidade, atualizo esta página e peço o teu consentimento.': 'Before turning on any analytics or advertising, I will update this page and ask for your consent.',
    '3. Contacto': '3. Contact', 'O alexffb.com não usa cookies de análise, publicidade nem de terceiros. O que é guardado, é guardado no teu próprio browser.': 'alexffb.com uses no analytics, advertising or third-party cookies. Whatever is stored, is stored in your own browser.',

    /* privacy */
    'Política de Privacidade — alexffb': 'Privacy Policy — alexffb',
    'Que dados pessoais o alexffb.com trata, para quê, com quem, durante quanto tempo e que direitos tens. O site não vende nada: não recolhe moradas nem pagamentos, e não usa cookies de análise ou publicidade.': 'What personal data alexffb.com processes, what for, with whom, for how long and what rights you have. The site sells nothing: it collects no addresses or payments, and uses no analytics or advertising cookies.',
    '1. Quem é o responsável': '1. Who is responsible', 'Alexandre Bento, a título individual, em Portugal. Contacto para qualquer assunto de privacidade:': 'Alexandre Bento, as an individual, in Portugal. Contact for any privacy matter:',
    '2. Que dados, para quê e com que base legal': '2. Which data, what for and on what legal basis', 'Formulário de contacto:': 'Contact form:',
    'nome, email e mensagem, para te responder. Base: o meu interesse legítimo em responder a quem me escreve, ou diligências antes de um contrato quando me propões trabalho (RGPD, art. 6.º, n.º 1, al. f) e b)).': 'name, email and message, to reply to you. Basis: my legitimate interest in replying to people who write to me, or steps prior to a contract when you propose work to me (GDPR, art. 6(1)(f) and (b)).',
    'Newsletter:': 'Newsletter:', 'email (e nome, se o escreveres), para te enviar novidades. Base: o teu consentimento (art. 6.º, n.º 1, al. a)). Podes retirá-lo a qualquer momento, respondendo a um email com "Cancelar" ou escrevendo para': 'email (and name, if you give it), to send you news. Basis: your consent (art. 6(1)(a)). You can withdraw it at any time by replying to an email with "Cancelar" or by writing to',
    'Contacto por email ou WhatsApp:': 'Contact by email or WhatsApp:', 'o que me enviares, para te responder. Base: interesse legítimo. O WhatsApp é um serviço da Meta, com a sua própria política de privacidade.': 'whatever you send me, to reply to you. Basis: legitimate interest. WhatsApp is a Meta service, with its own privacy policy.',
    'Segurança e funcionamento:': 'Security and operation:', 'o alojamento regista dados técnicos de cada pedido (como o endereço IP) e os formulários limitam envios repetidos a partir do mesmo IP. Base: interesse legítimo em manter o site seguro.': 'the host logs technical data for each request (such as the IP address) and the forms limit repeated submissions from the same IP. Basis: legitimate interest in keeping the site secure.',
    'Os campos obrigatórios dos formulários são necessários para te responder ou inscrever; sem eles o envio não é feito. Não há decisões automatizadas nem definição de perfis. A newsletter não se destina a menores de 13 anos.': 'The required form fields are needed to reply to you or sign you up; without them nothing is sent. There are no automated decisions and no profiling. The newsletter is not intended for children under 13.',
    '3. Quem recebe os dados': '3. Who receives the data', 'Não vendo dados. Recebem-nos apenas os fornecedores que fazem o site funcionar:': "I don't sell data. Only the providers that keep the site running receive it:",
    '(EUA): alojamento do site e dos formulários.': '(USA): hosting of the site and forms.', '(EUA): envio dos emails e lista da newsletter.': '(USA): sending emails and the newsletter list.',
    '(servidores na Irlanda): registo dos envios dos formulários.': '(servers in Ireland): records of form submissions.', 'O fornecedor da caixa de correio onde recebo as mensagens.': 'The provider of the mailbox where I receive messages.',
    '4. Transferências para fora do Espaço Económico Europeu': '4. Transfers outside the European Economic Area',
    'Alguns destes fornecedores são empresas dos EUA. As transferências assentam nas garantias previstas no RGPD (capítulo V), como o Quadro de Privacidade de Dados UE-EUA ou cláusulas contratuais-tipo. Podes pedir-me mais informação.': 'Some of these providers are US companies. Transfers rely on the safeguards in the GDPR (chapter V), such as the EU-US Data Privacy Framework or standard contractual clauses. You can ask me for more information.',
    '5. Durante quanto tempo': '5. For how long', 'Mensagens de contacto: até 12 meses depois da última resposta.': 'Contact messages: up to 12 months after the last reply.', 'Newsletter: até cancelares; depois apago o registo em até 30 dias.': 'Newsletter: until you unsubscribe; then I delete the record within 30 days.',
    'Dados técnicos de segurança: o prazo curto definido pelo fornecedor de alojamento.': 'Technical security data: the short period set by the hosting provider.', 'Podem ficar mais tempo se a lei o exigir ou para defender um direito num litígio.': 'Data may be kept longer if the law requires it or to defend a right in a dispute.',
    '6. Os teus direitos': '6. Your rights', 'Podes pedir acesso, retificação, apagamento, limitação e portabilidade, opor-te ao tratamento baseado em interesse legítimo e retirar o consentimento. Escreve para': 'You can ask for access, rectification, erasure, restriction and portability, object to processing based on legitimate interest and withdraw consent. Write to',
    ': respondo no prazo de um mês, que a lei permite prolongar por mais dois em casos complexos. Posso pedir-te que confirmes que o email é teu.': ': I reply within one month, which the law allows to be extended by two more in complex cases. I may ask you to confirm the email is yours.',
    'Podes ainda apresentar reclamação à': 'You can also lodge a complaint with the', ', a Comissão Nacional de Proteção de Dados.': ', the Portuguese data protection authority.',
    '7. Segurança e alterações': '7. Security and changes', 'O site usa HTTPS e restringe o acesso à base de dados, mas nenhum sistema é infalível. Se houver um incidente que te ponha em risco, aviso-te. Quando esta política mudar, a data acima muda.': 'The site uses HTTPS and restricts access to the database, but no system is infallible. If an incident puts you at risk, I will tell you. When this policy changes, the date above changes.',
    'Que dados o alexffb.com recolhe, para que servem, quanto tempo ficam guardados e quais são os teus direitos.': 'What data alexffb.com collects, what it is for, how long it is kept and what your rights are.',

    /* terms */
    'Termos e Condições — alexffb': 'Terms and Conditions — alexffb', '1. Identificação': '1. Identification', 'O alexffb.com é mantido por Alexandre Bento, a título individual, em Portugal. Contacto:': 'alexffb.com is run by Alexandre Bento, as an individual, in Portugal. Contact:',
    '2. O que é o site': '2. What the site is', 'Um portfólio pessoal, uma montra da coleção Anti University Social Club e uma newsletter.': 'A personal portfolio, a showcase of the Anti University Social Club collection and a newsletter.',
    'O site não vende produtos nem serviços': 'The site sells no products or services', 'e não aceita encomendas nem pagamentos. A coleção é apresentada para conhecer o projeto; não é uma proposta de venda. Se um dia passar a vender, publico antes os preços e as condições de venda.': 'and takes no orders or payments. The collection is shown so you can get to know the project; it is not an offer for sale. If I ever start selling, I will publish the prices and terms of sale first.',
    '3. Newsletter e contacto': '3. Newsletter and contact', 'Inscreveres-te não implica comprar nada nem garante que um produto ou serviço venha a ser lançado. Nos formulários, envia informação verdadeira e que tenhas o direito de partilhar. Posso não responder a mensagens abusivas ou spam. O tratamento de dados está explicado na': 'Signing up does not mean buying anything, nor does it guarantee that a product or service will be launched. In the forms, send information that is true and that you have the right to share. I may not reply to abusive messages or spam. How data is handled is explained in the',
    '4. Propriedade intelectual': '4. Intellectual property', 'Os textos, o design, os logótipos, as imagens e os vídeos são de Alexandre Bento ou usados com autorização ou licença dos respetivos titulares. As marcas de terceiros referidas pertencem aos seus donos. Não copies nem reutilizes sem autorização escrita.': 'The texts, design, logos, images and videos belong to Alexandre Bento or are used with permission or licence from their holders. Third-party trademarks mentioned belong to their owners. Do not copy or reuse without written permission.',
    '5. Responsabilidade': '5. Liability', 'Procuro manter a informação correta e o site disponível, mas podem existir erros ou falhas. Nada nestes termos exclui responsabilidade que a lei não permita excluir.': 'I try to keep the information correct and the site available, but there may be errors or outages. Nothing in these terms excludes liability that the law does not allow to be excluded.',
    '6. Lei aplicável': '6. Applicable law', 'Aplica-se a lei portuguesa e são competentes os tribunais nos termos legais, sem prejuízo dos direitos que te protejam como consumidor no país onde vives.': 'Portuguese law applies and the courts have jurisdiction as the law provides, without prejudice to the rights that protect you as a consumer in the country where you live.',
    'Termos e condições de utilização do alexffb.com e da merch Anti University Social Club.': 'Terms of use of alexffb.com and of the Anti University Social Club merch.'
  };

  var has = function (k) { return Object.prototype.hasOwnProperty.call(EN, k); };
  var word = function (k) { return has(k) ? EN[k] : k; };
  var count = function (n) { return n + (n === '1' ? ' milestone' : ' milestones'); };
  var PATTERNS = [
    [/^(.+), ([^,:]+): (.+), ([^,]+)\. Entrar em contacto$/, function (m) { return word(m[1]) + ', ' + word(m[2]) + ': ' + word(m[3]) + ', ' + word(m[4]) + '. Get in touch'; }],
    [/^(.+?)(,| ·|:) (\d+) marcos?(?: · (.+?))?(\.?)$/, function (m) { return word(m[1]) + m[2] + ' ' + count(m[3]) + (m[4] ? ' · ' + word(m[4]) : '') + m[5]; }],
    [/^Velocidade dos agentes: (.+)$/, function (m) { return 'Agent speed: ' + m[1]; }],
    [/^Guardar (.+) nos favoritos$/, function (m) { return 'Save ' + m[1] + ' to favourites'; }],
    [/^(.+?) (?:(T-shirt|Hoodie) )?(Branco|Preto): (estampa|frente|vestida)$/, function (m) { return m[1] + ' ' + (m[2] ? m[2] + ' ' : '') + word(m[3]) + ': ' + { estampa: 'print', frente: 'front', vestida: 'worn' }[m[4]]; }],
    [/^(.+) · (T-shirt oversized|Hoodie) — alexffb$/, function (m) { return m[1] + ' · ' + word(m[2]) + ' — alexffb'; }],
    [/^Coleção 01 · (\d+\/\d+)$/, function (m) { return 'Collection 01 · ' + m[1]; }],
    [/^(\d[\d\s.]* ?m) · cume$/, function (m) { return m[1] + ' · summit'; }]
  ];

  /* an exact text, or one of the patterns; undefined when there is nothing to change */
  function find(raw) {
    var key = raw.replace(/\s+/g, ' ').trim();
    if (!key) return undefined;
    var out;
    if (has(key)) out = EN[key];
    else {
      for (var i = 0; i < PATTERNS.length; i++) {
        var m = key.match(PATTERNS[i][0]);
        if (m) { out = PATTERNS[i][1](m); break; }
      }
    }
    if (out === undefined || out === key) return undefined;
    return raw.match(/^\s*/)[0] + out + raw.match(/\s*$/)[0];
  }
  window.alexT = function (s) { var out = find(String(s)); return out === undefined ? s : out; };

  var ATTRS = ['aria-label', 'aria-valuetext', 'alt', 'placeholder', 'title', 'data-label'];
  var SKIP = /^(SCRIPT|STYLE|NOSCRIPT)$/;
  function text(node) {
    // single letters are pieces of an animated word, never a text of their own
    if (!node.parentNode || SKIP.test(node.parentNode.nodeName) || node.data.trim().length < 2) return;
    var out = find(node.data);
    if (out !== undefined) node.data = out;
  }
  function attrs(el) {
    if (el.hasAttribute('data-lang-toggle')) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v) { var out = find(v); if (out !== undefined) el.setAttribute(ATTRS[i], out); }
    }
    if (el.nodeName === 'META' && el.getAttribute('name') === 'description') {
      var c = find(el.getAttribute('content') || '');
      if (c !== undefined) el.setAttribute('content', c);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { text(root); return; }
    if (root.nodeType !== 1 || SKIP.test(root.nodeName)) return;
    attrs(root);
    for (var n = root.firstChild; n; n = n.nextSibling) walk(n);
  }

  document.documentElement.lang = 'en';
  /* the quote that is built word by word needs its words in English order */
  var quote = document.querySelector('.anatomy__quote');
  if (quote) {
    var words = quote.querySelectorAll('.w');
    ['The', 'diploma', 'stays', 'outside', 'the', '', 'door.'].forEach(function (w, i) { if (words[i]) words[i].textContent = w; });
  }
  /* the giant words written letter by letter (the climb section of the store) */
  [['.climb__quote--a', 'DOERS'], ['.climb__quote--b', 'KNOW']].forEach(function (pair) {
    var p = document.querySelector(pair[0]);
    if (!p) return;
    p.textContent = '';
    pair[1].split('').forEach(function (letter) {
      var span = document.createElement('span');
      span.className = 'l';
      span.textContent = letter;
      p.appendChild(span);
    });
  });
  walk(document.documentElement);
  var legal = document.querySelector('.wl-legal');
  if (legal) {
    var note = document.createElement('p');
    note.className = 'wl-legal-updated';
    note.textContent = 'English translation for convenience. If the two differ, the Portuguese version prevails.';
    legal.insertBefore(note, legal.children[1] || null);
  }

  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'characterData') text(m.target);
      else if (m.type === 'attributes') attrs(m.target);
      else Array.prototype.forEach.call(m.addedNodes, walk);
    });
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
})();
