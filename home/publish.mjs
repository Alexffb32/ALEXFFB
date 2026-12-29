// Copies the built home page into the repository root, where Vercel serves it as a static file.
// Run with `npm run publish-home`, then commit the result.
import { cpSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(import.meta.dirname, 'dist');
for (const dir of ['assets/home', 'img/home']) {
  rmSync(resolve(root, dir), { recursive: true, force: true });
  cpSync(resolve(dist, dir), resolve(root, dir), { recursive: true });
}
cpSync(resolve(dist, 'index.html'), resolve(root, 'index.html'));
