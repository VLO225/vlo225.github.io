#!/usr/bin/env node
// Download a Poly Haven PBR texture set (CC0) into assets/vendor/polyhaven/<id>/.
// Usage: node tools/fetch_polyhaven.mjs <asset_id> [--res 1k|2k] [--rough] [--grey] [--quality 80]
//   Maps: diffuse (sRGB), normal (OpenGL), and ARM (R=AO, G=roughness, B=metalness).
//   --rough fetches a plain roughness map instead of ARM.
//   --grey stores the diffuse desaturated, so loadPBR's tint can repaint it (e.g. blue plate -> olive drab).
//   Each JPG is re-encoded (mozjpeg) to keep pages small; normal maps get a higher quality.
//   Never fetches above 2k, and never HDRIs.
import sharp from 'sharp';
import { join } from 'node:path';
import { getJSON, get, kb } from './lib/net.mjs';
import { upsert, VENDOR } from './lib/credits-store.mjs';
import { mkdir, writeFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const id = args.find(a => !a.startsWith('--') && !/^\d+$/.test(a) && !/^\dk$/.test(a));
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const res = opt('--res', '1k');
const quality = +opt('--quality', 80);
if (!id) { console.error('Usage: node tools/fetch_polyhaven.mjs <asset_id> [--res 1k|2k] [--rough] [--grey] [--quality 80]'); process.exit(1); }
if (!['1k', '2k'].includes(res)) { console.error('Resolution must be 1k or 2k (never 4k/8k).'); process.exit(1); }

const info = await getJSON(`https://api.polyhaven.com/info/${id}`);
if (info.type !== 1) { console.error(`${id} is not a texture (type ${info.type}). HDRIs and models are not fetched.`); process.exit(1); }
const files = await getJSON(`https://api.polyhaven.com/files/${id}`);

const want = [['diffuse', 'Diffuse', 'srgb'], ['normal', 'nor_gl', 'linear'], args.includes('--rough') ? ['rough', 'Rough', 'linear'] : ['arm', 'arm', 'linear']];
const dir = join(VENDOR, 'polyhaven', id);
await mkdir(dir, { recursive: true });
const saved = [];
let before = 0, after = 0;
for (const [key, apiKey, space] of want) {
  const f = files[apiKey]?.[res]?.jpg;
  if (!f) { console.warn(`  no ${apiKey} map at ${res}; skipped`); continue; }
  const src = Buffer.from(await (await get(f.url)).arrayBuffer());
  let img = sharp(src);
  if (key === 'diffuse' && args.includes('--grey')) img = img.grayscale().toColourspace('srgb');
  const out = await img.jpeg({ quality: key === 'normal' ? Math.max(quality, 90) : quality, mozjpeg: true }).toBuffer();
  const file = join(dir, `${id}_${key}_${res}.jpg`);
  await writeFile(file, out);
  before += src.length; after += out.length;
  saved.push(file);
  console.log(`  ${key.padEnd(8)} ${space.padEnd(7)} ${kb(src.length).padStart(8)} -> ${kb(out.length).padStart(8)}  ${file.replace(VENDOR + '/', '')}`);
}

await upsert({
  id: `polyhaven/${id}`,
  name: info.name,
  source: 'Poly Haven',
  author: Object.keys(info.authors || {}).join(', ') || 'Poly Haven',
  licence: 'CC0',
  url: `https://polyhaven.com/a/${id}`,
  files: saved,
  credit: 'Textures: Poly Haven (CC0)',
  notes: `${res} JPG${args.includes('--grey') ? ', diffuse desaturated for tinting' : ''}, re-encoded at quality ${quality} (normals ${Math.max(quality, 90)}). Real-world size ${info.dimensions ? info.dimensions.map(d => d / 1000).join('×') + ' m' : 'n/a'}.`
});
console.log(`${id}: ${kb(before)} -> ${kb(after)} for ${saved.length} maps. Added to CREDITS.json.`);
