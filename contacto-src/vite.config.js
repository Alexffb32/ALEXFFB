import { defineConfig } from 'vite';

// The contacts page is built straight into /contacto/ and committed, like the rest of the site.
// three.js + GSAP in a single bundle: the default 500 kB warning is no help here.
export default defineConfig({
  base: '/contacto/',
  build: { outDir: '../contacto', emptyOutDir: true, chunkSizeWarningLimit: 900 },
});
