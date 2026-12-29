// Copies the built portfolio into the repository: the page goes to portfolio/, its files to assets/home and img/home.
// Run with `npm run publish-home`, then commit the result.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(import.meta.dirname, 'dist');
for (const dir of ['assets/home', 'img/home']) {
  rmSync(resolve(root, dir), { recursive: true, force: true });
  cpSync(resolve(dist, dir), resolve(root, dir), { recursive: true });
}
mkdirSync(resolve(root, 'portfolio'), { recursive: true });
cpSync(resolve(dist, 'index.html'), resolve(root, 'portfolio/index.html'));
