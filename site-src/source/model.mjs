// The man in 3D: from a big GLB (what comes out of an image-to-3D generator, with millions of triangles and 4096 px
// textures) to the two models the site loads:
//   public/3d/man.glb        desktop: ~140k triangles, 2048 px WebP texture
//   public/3d/man-lite.glb   phone: ~50k triangles, 1024 px WebP texture
//
// 1. Centers the body: the spin axis goes through the torso (the average of the band from waist to chest), not through the middle of
//    the box, which the open arms throw off. Height 2, feet down, the middle of the height at y = 0.
// 2. Simplifies the mesh (meshoptimizer; the atlas seams stay locked, no cracks).
// 3. A single texture: the ORM occlusion (the folds, the armpits, the gap between arm and body) is multiplied into the
//    color, and the ORM and the normal map go (they would double the download for a detail that doesn't show at page size).
// 4. Dilates the atlas islands: the background between them is dark and, downscaled or in the mipmap, it would leak as a dark seam on the
//    skin and the clothes. The coverage comes from the mesh itself (the triangles drawn in texture space).
// 5. Shrinks the texture to WebP, quantizes the vertices and compresses with meshopt (the GLTFLoader reads it with the MeshoptDecoder).
//
//   node source/model.mjs source/3d/man-original.glb --ry=-90
//
// --rx, --ry: extra rotation in X and Y (degrees) to stand the body up and face the camera (+z). Each generator
// delivers the body facing a different way (the demo's came facing +x, hence the --ry=-90).
// Needs dependencies the demo doesn't install: npm install -E -D @gltf-transform/core@4.5.1
// @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 meshoptimizer@1.3.0 (sharp already comes with the project).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { simplify, weld, quantize, reorder, textureCompress, prune, dedup, transformMesh } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, '../public/3d');
mkdirSync(OUT_DIR, { recursive: true });

const input = process.argv[2];
if (!input) throw new Error('usage: node source/model.mjs <file.glb> [--rx=degrees]');
const deg = (name) => Number((process.argv.find((a) => a.startsWith(`--${name}=`)) ?? `--${name}=0`).split('=')[1]) * Math.PI / 180;
const RX = deg('rx'), RY = deg('ry');
// how much of the occlusion goes into the color (0 = none, 1 = all)
const OCCLUSION = 0.55;

const VERSIONS = [
  { name: 'man', triangles: 140_000, texture: 2048, webpQuality: 86 },
  { name: 'man-lite', triangles: 50_000, texture: 1024, webpQuality: 84 },
];

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;

// Blender exports with Z up and rotates the node to Y up: bakes the node's transform into the vertices
function bake(doc) {
  const nodes = doc.getRoot().listNodes();
  for (const node of nodes) if (node.getMesh()) transformMesh(node.getMesh(), node.getWorldMatrix());
  for (const node of nodes) node.setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]).setScale([1, 1, 1]);
  if (RX) {
    const c = Math.cos(RX), s = Math.sin(RX);
    for (const mesh of doc.getRoot().listMeshes()) transformMesh(mesh, [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  }
  if (RY) {
    const c = Math.cos(RY), s = Math.sin(RY);
    for (const mesh of doc.getRoot().listMeshes()) transformMesh(mesh, [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  }
  return doc;
}

// --- 1. the centered body (works for both versions: computed once on the original) ---
function fitView(doc) {
  const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
  const pos = prim.getAttribute('POSITION').getArray();
  const idx = prim.getIndices().getArray();
  let y0 = Infinity, y1 = -Infinity;
  for (let i = 1; i < pos.length; i += 3) { y0 = Math.min(y0, pos[i]); y1 = Math.max(y1, pos[i]); }
  const height = y1 - y0;
  // torso: triangles with their center between 40% and 72% of the height, weighted by area
  let sx = 0, sz = 0, sa = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const cy = (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3;
    const k = (cy - y0) / height;
    if (k < 0.4 || k > 0.72) continue;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const area = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    sx += ((pos[a] + pos[b] + pos[c]) / 3) * area;
    sz += ((pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3) * area;
    sa += area;
  }
  return { cx: sx / sa, cz: sz / sa, cy: (y0 + y1) / 2, scale: 2 / height };
}

function apply(doc, { cx, cy, cz, scale }) {
  for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
    const acc = prim.getAttribute('POSITION');
    const p = acc.getArray().slice();
    for (let i = 0; i < p.length; i += 3) {
      p[i] = (p[i] - cx) * scale;
      p[i + 1] = (p[i + 1] - cy) * scale;
      p[i + 2] = (p[i + 2] - cz) * scale;
    }
    acc.setArray(p);
  }
}

// --- 3. the ORM occlusion multiplied into the color; ORM and normal go ---
async function bakeOcclusion(doc) {
  for (const m of doc.getRoot().listMaterials()) {
    const color = m.getBaseColorTexture();
    const orm = m.getOcclusionTexture() ?? m.getMetallicRoughnessTexture();
    if (color && orm) {
      const a = await sharp(Buffer.from(color.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const o = await sharp(Buffer.from(orm.getImage())).resize(a.info.width, a.info.height).removeAlpha().raw().toBuffer();
      const px = a.data;
      for (let i = 0, j = 0; i < px.length; i += 3, j += 3) {
        const k = 1 - OCCLUSION * (1 - o[j] / 255); // R of the ORM = occlusion
        px[i] = px[i] * k; px[i + 1] = px[i + 1] * k; px[i + 2] = px[i + 2] * k;
      }
      const png = await sharp(px, { raw: a.info }).png({ compressionLevel: 3 }).toBuffer();
      color.setImage(new Uint8Array(png)).setMimeType('image/png');
    }
    m.setOcclusionTexture(null).setMetallicRoughnessTexture(null).setNormalTexture(null).setEmissiveTexture(null);
  }
}

// --- 4. dilation of the atlas islands ---
async function dilate(doc) {
  const tex = doc.getRoot().listMaterials()[0].getBaseColorTexture();
  const img = sharp(Buffer.from(tex.getImage()));
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const covered = new Uint8Array(W * H);
  for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
    const uv = prim.getAttribute('TEXCOORD_0').getArray();
    const idx = prim.getIndices().getArray();
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 2, b = idx[t + 1] * 2, c = idx[t + 2] * 2;
      const x0 = uv[a] * W, y0 = uv[a + 1] * H, x1 = uv[b] * W, y1 = uv[b + 1] * H, x2 = uv[c] * W, y2 = uv[c + 1] * H;
      const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2) - 1)), maxX = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2) + 1));
      const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2) - 1)), maxY = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2) + 1));
      const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
      if (Math.abs(den) < 1e-12) continue;
      for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const l0 = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / den;
        const l1 = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / den;
        const l2 = 1 - l0 - l1;
        if (l0 >= -1e-4 && l1 >= -1e-4 && l2 >= -1e-4) covered[y * W + x] = 1;
      }
    }
  }
  // BFS from the island borders: every empty texel takes the color of the nearest covered neighbor (up to REACH px)
  const REACH = Math.round(W / 256); // 16 px at 4096
  const dist = new Uint8Array(W * H);
  let queue = new Int32Array(W * H);
  let n = 0;
  for (let i = 0; i < W * H; i++) if (covered[i]) { dist[i] = 1; queue[n++] = i; }
  let coveredTexels = n;
  for (let step = 1; step <= REACH; step++) {
    const next = new Int32Array(n * 4);
    let m = 0;
    for (let k = 0; k < n; k++) {
      const i = queue[k], x = i % W, y = (i / W) | 0;
      const nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1];
      for (const j of nb) {
        if (j < 0 || dist[j]) continue;
        dist[j] = step + 1;
        data[j * 3] = data[i * 3]; data[j * 3 + 1] = data[i * 3 + 1]; data[j * 3 + 2] = data[i * 3 + 2];
        next[m++] = j;
      }
    }
    queue = next;
    n = m;
  }
  const png = await sharp(data, { raw: info }).png({ compressionLevel: 3 }).toBuffer();
  tex.setImage(new Uint8Array(png)).setMimeType('image/png');
  return { W, H, coverage: coveredTexels / (W * H) };
}

const frame = fitView(bake(await io.read(input)));
console.log('pivot', frame);

for (const v of VERSIONS) {
  const doc = bake(await io.read(input));
  apply(doc, frame);
  for (const m of doc.getRoot().listMaterials()) {
    m.setRoughnessFactor(0.82).setMetallicFactor(0);
    for (const e of m.listExtensions()) m.setExtension(e.extensionName, null);
  }
  await bakeOcclusion(doc);
  await doc.transform(prune());
  const prim0 = doc.getRoot().listMeshes()[0].listPrimitives()[0];
  const before = prim0.getIndices().getCount() / 3;
  await doc.transform(
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: v.triangles / before, error: 0.002 }),
  );
  const after = doc.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount() / 3;
  const d = await dilate(doc);
  await doc.transform(
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [v.texture, v.texture], quality: v.webpQuality, effort: 6 }),
    quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }),
    reorder({ encoder: MeshoptEncoder }),
    dedup(),
    prune(),
  );
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  const dest = join(OUT_DIR, `${v.name}.glb`);
  await io.write(dest, doc);
  const { size } = await import('node:fs').then((fs) => fs.statSync(dest));
  console.log(v.name, `${Math.round(before)} → ${Math.round(after)} triangles`, `atlas covered ${(d.coverage * 100).toFixed(0)}%`, `${(size / 1024).toFixed(0)} KB`);
}
