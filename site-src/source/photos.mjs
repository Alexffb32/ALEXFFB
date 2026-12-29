// The photos of the cards spinning around the man: each PNG in source/photos/<name>.png becomes
// public/img/cards/<name>.webp, with the long side at 1100 px (the panel shows the photo at up to ~460 × 620 px on screen,
// sharp on a 2× screen). The <name> is the card's `img` in src/data.js.
//
//   npm run photos                converts the ones that don't exist yet in public/img/cards/
//   npm run photos -- --all       redoes all of them
//   npm run photos -- afro battle only these
import sharp from 'sharp';
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ORIGIN = join(HERE, 'photos');
const OUT_DIR = join(HERE, '../public/img/cards');
mkdirSync(OUT_DIR, { recursive: true });
const args = process.argv.slice(2);
const all = args.includes('--all');
const names = args.filter((a) => !a.startsWith('--'));
if (!existsSync(ORIGIN)) throw new Error('Put the photos in source/photos/<name>.png (the name is the img of the card in src/data.js).');
for (const f of readdirSync(ORIGIN).filter((f) => /\.(png|jpe?g)$/i.test(f))) {
  const name = f.replace(/\.(png|jpe?g)$/i, '');
  if (names.length && !names.includes(name)) continue;
  const dest = join(OUT_DIR, `${name}.webp`);
  if (!all && !names.length && existsSync(dest)) continue;
  await sharp(join(ORIGIN, f))
    .resize({ width: 1100, height: 1100, fit: 'inside' })
    .webp({ quality: 80, effort: 6, smartSubsample: true })
    .toFile(dest);
  console.log('ok', `public/img/cards/${name}.webp`);
}
