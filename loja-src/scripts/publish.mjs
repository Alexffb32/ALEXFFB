// Copia o build para /loja/ (o site é estático, sem passo de build no alojamento).
// Não mexe em loja/avaliar nem em loja/produto.
import { cpSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const dist = resolve(import.meta.dirname, '../dist');
for (const d of ['assets', 'img', 'product']) rmSync(resolve(root, 'loja', d), { recursive: true, force: true });
cpSync(dist, resolve(root, 'loja'), { recursive: true });
console.log('loja/ atualizada');
