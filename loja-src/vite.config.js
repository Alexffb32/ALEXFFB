import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// One section per file: <!-- @section hero --> in the HTML becomes the content of src/sections/hero.html (works inside the
// sections themselves). <!-- @svg logo --> puts public/logo.svg inline (the intro and header mark arrives in the HTML,
// painted by the CSS color, without waiting for the JS).
const SECTION = /<!--\s*@section\s+([\w-]+)\s*-->/g;
const SVG = /<!--\s*@svg\s+([\w-]+)(?:\s+([\w-]+))?\s*-->/g;
const read = (p) => readFileSync(resolve(import.meta.dirname, p), 'utf8');
// (os caminhos das secções são absolutos: /img/…, /loja/…)
const include = (html) =>
  html
    .replace(/<!--\s*@seo\s+([\w-]+)\s*-->/g, (_, k) => read(`seo/${k}.html`))
    .replace(SECTION, (_, sectionName) => {
      const section = include(read(`src/sections/${sectionName}.html`));
      return section;
    })
    .replace(SVG, (_, sectionName, cls) => {
      const svg = read(`public/${sectionName}.svg`).trim();
      return cls ? svg.replace('<svg ', `<svg class="${cls}" aria-hidden="true" focusable="false" `).replace(/ role="img" aria-label="[^"]*"/, '') : svg;
    });
const sections = () => ({
  name: 'sections',
  transformIndexHtml: { order: 'pre', handler: (html) => include(html) },
  handleHotUpdate({ file, server }) {
    if ((file.includes('/src/sections/') && file.endsWith('.html')) || file.endsWith('.svg')) server.ws.send({ type: 'full-reload' });
  },
});

const SLUGS = ['anti-university-social-club', 'o-mundo-real', 'gente-qualificada', 'no-degree-required', 'colecao-completa'];

export default defineConfig({
  plugins: [sections()],
  // a loja vive em alexffb.com/loja/
  base: '/loja/',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        // peças e carrinho, escritos por scripts/pages.mjs
        ...Object.fromEntries([...SLUGS, 'carrinho'].map((s) => [s, resolve(import.meta.dirname, `${s}/index.html`)])),
      },
    },
  },
});
