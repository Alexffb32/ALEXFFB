import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// One section per file: <!-- @section hero --> in index.html becomes the content of src/sections/hero.html
// (works inside the sections themselves: the hero includes the panel).
const MARK = /<!--\s*@section\s+([\w-]+)\s*-->/g;
const include = (html) =>
  html.replace(MARK, (_, name) => include(readFileSync(resolve(import.meta.dirname, `src/sections/${name}.html`), 'utf8')));
const sections = () => ({
  name: 'sections',
  transformIndexHtml: { order: 'pre', handler: include },
  handleHotUpdate({ file, server }) {
    if (file.includes('/src/sections/') && file.endsWith('.html')) server.ws.send({ type: 'full-reload' });
  },
});

export default defineConfig({
  plugins: [sections()],
  build: { target: 'es2022', assetsInlineLimit: 0, assetsDir: 'assets/home' },
});
