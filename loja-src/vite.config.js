import { defineConfig } from 'vite';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';

// One section per file: <!-- @section hero --> in the HTML becomes the content of src/sections/hero.html (works inside the
// sections themselves). <!-- @svg logo --> puts public/logo.svg inline (the intro and header mark arrives in the HTML,
// painted by the CSS color, without waiting for the JS).
const SECTION = /<!--\s*@section\s+([\w-]+)\s*-->/g;
const SVG = /<!--\s*@svg\s+([\w-]+)(?:\s+([\w-]+))?\s*-->/g;
const read = (p) => readFileSync(resolve(import.meta.dirname, p), 'utf8');
// Pages in subfolders (product/<slug>/index.html): the relative paths of the included sections (img/…, checkout.html)
// get the path up to the root and point to the same file as on the home. The anchor links (#collection) are fixed by
// motion/pages.js, which knows which sections exist on the page.
const RELATIVE = /(\s(?:src|href|poster|data-img)=")(?![a-z][\w+.-]*:|\/|#|\.\.?\/)([^"]+")/g;
const rootOf = (htmlFile) => {
  const r = htmlFile ? relative(dirname(htmlFile), import.meta.dirname).split('\\').join('/') : '';
  return r ? `${r}/` : '';
};
const include = (html, root = '') =>
  html
    .replace(SECTION, (_, sectionName) => {
      const section = include(read(`src/sections/${sectionName}.html`), root);
      return root ? section.replace(RELATIVE, `$1${root}$2`) : section;
    })
    .replace(SVG, (_, sectionName, cls) => {
      const svg = read(`public/${sectionName}.svg`).trim();
      return cls ? svg.replace('<svg ', `<svg class="${cls}" aria-hidden="true" focusable="false" `).replace(/ role="img" aria-label="[^"]*"/, '') : svg;
    });
const sections = () => ({
  name: 'sections',
  transformIndexHtml: { order: 'pre', handler: (html, ctx) => include(html, rootOf(ctx.filename)) },
  handleHotUpdate({ file, server }) {
    if ((file.includes('/src/sections/') && file.endsWith('.html')) || file.endsWith('.svg')) server.ws.send({ type: 'full-reload' });
  },
});

export default defineConfig({
  plugins: [sections()],
  // relative base: the dist/ opens in any folder of the hosting, not just the domain root
  base: '/loja/',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        checkout: resolve(import.meta.dirname, 'checkout.html'),
        // one page per product, built by scripts/pages.mjs
        ...Object.fromEntries((existsSync(resolve(import.meta.dirname, 'product')) ? readdirSync(resolve(import.meta.dirname, 'product')) : [])
          .map((s) => [`product-${s}`, resolve(import.meta.dirname, `product/${s}/index.html`)])),
      },
    },
  },
});
