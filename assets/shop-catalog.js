/* Catálogo da montra "Anti University Social Club". O site não vende:
   não há preços, carrinho nem encomendas. Para voltar a vender, a loja
   anterior está no histórico do Git. */
(function (global) {
  "use strict";

  var DESIGNS = [
    {
      slug: "anti-university-social-club",
      name: "Anti University Social Club",
      seoTitle: "T-shirt Anti University Social Club",
      seoDescription:
        "O logo da coleção: um burro de arreios dentro de um símbolo de proibido. T-shirt ou hoodie oversized, em preto ou branco.",
      short: "O símbolo da coleção.",
      description:
        "O logo principal da drop: um burro de arreios dentro de um símbolo de proibido. Para quem decidiu não esperar por autorização de ninguém.",
      image: "/assets/products/anti-university-social-club-back.webp",
    },
    {
      slug: "o-mundo-real",
      name: "O Mundo Real",
      seoTitle: "T-shirt O Mundo Real",
      seoDescription:
        "\u201cO mundo real não quer saber do teu 1.º diploma.\u201d Um burro formado, de touca e diploma na boca. T-shirt ou hoodie oversized, em preto ou branco.",
      short: "O mundo real não quer saber do teu 1º diploma.",
      description:
        "Um burro formado, touca e diploma na boca. O mundo real não vem com boletim de notas — vem com resultados.",
      image: "/assets/products/o-mundo-real-back.webp",
    },
    {
      slug: "gente-qualificada",
      name: "Gente Qualificada",
      seoTitle: "T-shirt Gente Qualificada",
      seoDescription:
        "\u201cContinuem a estudar... vou precisar de gente qualificada a trabalhar para mim.\u201d T-shirt ou hoodie oversized, em preto ou branco.",
      short: "Vou precisar de gente qualificada.",
      description:
        "Uma mão com anel de coroa segura um peão de xadrez em forma de burro acorrentado. “Continuem a estudar... vou precisar de gente qualificada a trabalhar para mim.”",
      image: "/assets/products/gente-qualificada-back.webp",
    },
    {
      slug: "no-degree-required",
      name: "No Degree Required",
      seoTitle: "T-shirt No Degree Required",
      seoDescription:
        "Três homens de fato montados em burros, e um a apontar à câmara. No degree required. T-shirt ou hoodie oversized, em preto ou branco.",
      short: "Nenhum diploma é necessário.",
      description:
        "Três homens de fato, montados em burros. Um deles aponta à câmara. No degree required.",
      image: "/assets/products/no-degree-required-back.webp",
    },
  ];

  /* Conjuntos: produtos feitos de peças que já existem sozinhas. Têm
     página própria (/loja/<slug>/), mas não têm assinatura posicionável —
     o editor desenha sobre o mockup de UM design, e aqui há quatro. */
  var BUNDLES = [
    {
      slug: "colecao-completa",
      name: "Coleção Completa",
      bundle: true,
      includes: ["anti-university-social-club", "o-mundo-real", "gente-qualificada", "no-degree-required"],
      seoTitle: "Coleção completa: os 4 designs",
      seoDescription:
        "Os quatro designs da coleção Anti University Social Club em t-shirt oversized, .",
      short: "Os 4 designs juntos.",
      description:
        "A coleção inteira: Anti University Social Club, O Mundo Real, Gente Qualificada e No Degree Required, em t-shirt oversized, juntos.",
      image: "/assets/products/colecao-completa.webp",
    },
  ];

  var COLORS = [
    { id: "preto", label: "Preto", swatch: "#0a0a0a" },
    { id: "branco", label: "Branco", swatch: "#f5f4ef" },
  ];

  function allProducts() {
    return DESIGNS.concat(BUNDLES);
  }

  function findDesign(slug) {
    return allProducts().filter(function (d) {
      return d.slug === slug;
    })[0] || null;
  }

  function productPath(slug) {
    return "/loja/" + slug + "/";
  }

  global.ShopCatalog = {
    DESIGNS: DESIGNS,
    BUNDLES: BUNDLES,
    COLORS: COLORS,
    allProducts: allProducts,
    findDesign: findDesign,
    productPath: productPath,
  };
})(window);
