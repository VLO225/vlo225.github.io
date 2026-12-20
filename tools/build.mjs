#!/usr/bin/env node
// Build a single-file 3D page: bundle with esbuild, inline vendor assets as base64,
// put the asset credits in the footer, and warn when the page is over 4 MB.
//
//   node tools/build.mjs <page-dir> [--out interactives/<name>/index.html]
//   node tools/build.mjs --check interactives/*/index.html      (size check only)
//
// <page-dir> holds main.js and shell.html (same layout as the 3D skill's examples).
// shell.html placeholders:  /*BUNDLE*/  the script;  <!--CREDITS-->  the footer credit line.
// In main.js, import assets by their CREDITS.json id:
//   import concrete from 'vendor:polyhaven/concrete_floor_worn_001';  // { id, credit, diffuse, normal, arm }
//   import guam from 'vendor:terrain/andersen-afb';                    // { id, credit, glb }
// Every id imported this way is credited automatically.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { join, dirname, basename, extname, resolve } from 'node:path';
import { load, footer, VENDOR } from './lib/credits-store.mjs';

const LIMIT = 4 * 1024 * 1024;
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.json': 'application/json', '.ktx2': 'image/ktx2' };
const mb = n => (n / 1048576).toFixed(2) + ' MB';
const args = process.argv.slice(2);

function sizeWarn(file, bytes) {
  const over = bytes > LIMIT;
  console[over ? 'warn' : 'log'](`${over ? 'WARNING ' : ''}${file}: ${mb(bytes)}${over ? ` (over the 4 MB target; slow in X's in-app browser on phones)` : ''}`);
  return over;
}

if (args[0] === '--check') {
  let n = 0;
  for (const f of args.slice(1)) n += sizeWarn(f, (await stat(f)).size) ? 1 : 0;
  process.exit(0);
}

const dir = args.find(a => !a.startsWith('--'));
if (!dir) { console.error('Usage: node tools/build.mjs <page-dir> [--out file] | --check <files...>'); process.exit(1); }
const outIdx = args.indexOf('--out');
const out = resolve(outIdx >= 0 ? args[outIdx + 1] : join(dir, 'index.html'));

// Key for each file of an entry: Poly Haven maps by role (id_diffuse_1k.jpg -> diffuse),
// anything else by extension (andersen-afb.glb -> glb).
function keyFor(entry, file) {
  const m = basename(file).match(/_(diffuse|normal|arm|rough)_\dk\.\w+$/);
  return m ? m[1] : extname(file).slice(1);
}

const db = await load();
const byId = new Map(db.assets.map(a => [a.id, a]));
const used = [];
const assetBytes = {};
const vendorPlugin = {
  name: 'vendor',
  setup(b) {
    b.onResolve({ filter: /^vendor:/ }, a => ({ path: a.path.slice(7), namespace: 'vendor' }));
    b.onLoad({ filter: /.*/, namespace: 'vendor' }, async a => {
      const entry = byId.get(a.path);
      if (!entry) return { errors: [{ text: `No CREDITS.json entry "${a.path}". Fetch it with tools/fetch_* first.` }] };
      if (!used.includes(entry.id)) used.push(entry.id);
      const obj = { id: entry.id, credit: entry.credit };
      let bytes = 0;
      for (const f of entry.files) {
        const buf = await readFile(join(VENDOR, f));
        bytes += buf.length;
        obj[keyFor(entry, f)] = `data:${MIME[extname(f).toLowerCase()] || 'application/octet-stream'};base64,${buf.toString('base64')}`;
      }
      assetBytes[entry.id] = bytes;
      return { contents: `export default ${JSON.stringify(obj)};`, loader: 'js' };
    });
  }
};

const res = await build({
  entryPoints: [join(dir, 'main.js')], bundle: true, minify: true, format: 'iife', write: false,
  logLevel: 'warning', plugins: [vendorPlugin], legalComments: 'none',
  nodePaths: [join(VENDOR, '..', '..', 'node_modules')] // page dirs outside the repo still find three
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
let html = await readFile(join(dir, 'shell.html'), 'utf8');
if (!html.includes('/*BUNDLE*/')) { console.error('shell.html has no /*BUNDLE*/ placeholder'); process.exit(1); }
const credit = used.length ? await footer(used) : '';
if (html.includes('<!--CREDITS-->')) html = html.replace('<!--CREDITS-->', credit.replace(/&/g, '&amp;').replace(/</g, '&lt;'));
else if (credit) console.warn(`shell.html has no <!--CREDITS--> placeholder; add this to the footer yourself:\n  ${credit}`);
html = html.replace('/*BUNDLE*/', () => js);

await mkdir(dirname(out), { recursive: true });
await writeFile(out, html);
console.log(`built ${out.replace(process.cwd() + '/', '')}`);
for (const id of used) console.log(`  ${id.padEnd(40)} ${mb(assetBytes[id] * 4 / 3)} as base64`);
console.log(`  script total ${mb(js.length)}`);
if (credit) console.log(`  credits: ${credit}`);
sizeWarn(out.replace(process.cwd() + '/', ''), Buffer.byteLength(html));
