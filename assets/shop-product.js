(function () {
  "use strict";

  var catalog = window.ShopCatalog;
  if (!catalog) return;

  var slug =
    document.documentElement.getAttribute("data-design") ||
    new URLSearchParams(window.location.search).get("d") ||
    catalog.DESIGNS[0].slug;
  var design = catalog.findDesign(slug);
  var root = document.getElementById("shop-product-root");
  if (!design) {
    root.innerHTML = '<p>Peça não encontrada. <a href="/loja/">Voltar à coleção</a>.</p>';
    return;
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  var alt = design.bundle ? "As quatro t-shirts da coleção, uma de cada design" : design.name + " — vista de costas";
  document.getElementById("shop-main-media").innerHTML =
    '<img src="' + design.image + '" alt="' + esc(alt) + '">' +
    '<span class="shop-media-label">' + (design.bundle ? "Os 4 designs" : "Vista de costas") + "</span>";
  document.getElementById("shop-product-title").textContent = design.name;
  document.getElementById("shop-product-desc").innerHTML = "<p>" + esc(design.description) + "</p>";

  var others = catalog.DESIGNS.filter(function (d) {
    return d.slug !== slug;
  });
  document.getElementById("shop-more-grid").innerHTML = others
    .map(function (d) {
      return (
        '<a class="shop-more-card" href="' + catalog.productPath(d.slug) + '">' +
        '<span class="shop-more-media"><img src="' + d.image + '" alt="' + esc(d.name) + ' — vista de costas" loading="lazy"></span>' +
        '<span class="shop-more-name">' + esc(d.name) + "</span></a>"
      );
    })
    .join("");
  document.getElementById("shop-more").hidden = false;
})();
