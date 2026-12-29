import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// One section per file: <!-- @section header --> in index.html becomes the content of src/sections/header.html
const MARKER = /<!--\s*@section\s+([\w-]+)\s*-->/g;
const include = (html) =>
  html.replace(MARKER, (_, section) => include(readFileSync(resolve(import.meta.dirname, `src/sections/${section}.html`), 'utf8')));
const sections = () => ({
  name: 'sections',
  transformIndexHtml: { order: 'pre', handler: include },
  handleHotUpdate({ file, server }) {
    if (file.includes('/src/sections/') && file.endsWith('.html')) server.ws.send({ type: 'full-reload' });
  },
});

export default defineConfig({
  plugins: [sections()],
  // relative base: the dist/ opens in any folder on the host, not just the domain root
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 800, assetsDir: 'assets/site' },
});
