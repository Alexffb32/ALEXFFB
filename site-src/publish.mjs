// Copia a home construída para a raiz do repositório, que a Vercel serve como ficheiros estáticos.
import { cpSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(import.meta.dirname, 'dist');
for (const dir of ['assets/site', '3d', 'img/cards']) {
  rmSync(resolve(root, dir), { recursive: true, force: true });
  cpSync(resolve(dist, dir), resolve(root, dir), { recursive: true });
}
for (const f of ['index.html', 'logo.svg']) cpSync(resolve(dist, f), resolve(root, f));
