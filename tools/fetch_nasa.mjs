#!/usr/bin/env node
// NASA 3D Resources (github.com/nasa/NASA-3D-Resources, ~257 GLBs).
//   node tools/fetch_nasa.mjs --search <keyword> [...]        list matching GLB paths
//   node tools/fetch_nasa.mjs "<path or github/raw URL>" [--id slug] [--ratio 0.5] [--no-simplify]
// Downloads the GLB (raw copy kept out of git in assets/vendor/.raw/), optimises it with
// tools/optimize_glb.sh into assets/vendor/nasa/<slug>.glb and records it in CREDITS.json.
// NASA media guidelines: no implied NASA endorsement, no NASA insignia on non-NASA subjects.
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { homedir } from 'node:os';
import { download, mb } from './lib/net.mjs';
import { upsert, VENDOR, ROOT } from './lib/credits-store.mjs';

const REPO = 'https://github.com/nasa/nasa-3d-resources';
const RAW = 'https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };

function index() {
  const dir = join(homedir(), '.cache', 'nasa-index');
  if (!existsSync(join(dir, '.git'))) {
    console.error('Building the file index (a clone without file contents, once)...');
    execFileSync('git', ['clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', REPO, dir], { stdio: 'inherit', env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1' } });
  }
  return execFileSync('git', ['-C', dir, 'ls-tree', '-r', '--name-only', 'HEAD'], { encoding: 'utf8', maxBuffer: 64e6 }).split('\n').filter(p => /\.glb$/i.test(p));
}

if (args[0] === '--search') {
  const words = args.slice(1).map(w => w.toLowerCase());
  const hits = index().filter(p => words.every(w => p.toLowerCase().includes(w)));
  hits.forEach(p => console.log(p));
  console.log(`\n${hits.length} GLB${hits.length === 1 ? '' : 's'}. Fetch one with: node tools/fetch_nasa.mjs "<path>"`);
  process.exit(0);
}

let path = args.find(a => !a.startsWith('--') && a !== opt('--id') && a !== opt('--ratio'));
if (!path) { console.error('Usage: node tools/fetch_nasa.mjs --search <kw> | "<path or URL>" [--id slug] [--ratio 0.5] [--no-simplify]'); process.exit(1); }
path = decodeURIComponent(path.replace(/^https:\/\/(github\.com\/nasa\/NASA-3D-Resources\/(blob|raw)\/master\/|raw\.githubusercontent\.com\/nasa\/NASA-3D-Resources\/master\/)/i, ''));
if (!/\.glb$/i.test(path)) { console.error('Only .glb files are fetched.'); process.exit(1); }
const name = basename(path, '.glb');
const slug = opt('--id', name.toLowerCase().replace(/\(([^)]*)\)/g, '$1').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));

const raw = join(VENDOR, '.raw', 'nasa', slug + '.glb');
const out = join(VENDOR, 'nasa', slug + '.glb');
const n = await download(RAW + path.split('/').map(encodeURIComponent).join('/'), raw);
console.log(`downloaded ${mb(n)}: ${path}`);
const optArgs = ['--ratio', opt('--ratio', '0.5'), ...(args.includes('--no-simplify') ? ['--no-simplify'] : [])];
execFileSync(join(ROOT, 'tools', 'optimize_glb.sh'), [raw, out, ...optArgs], { stdio: 'inherit' });

await upsert({
  id: `nasa/${slug}`,
  name,
  source: 'NASA 3D Resources',
  author: 'NASA',
  licence: 'NASA media guidelines',
  url: `${REPO}/blob/master/${path.split('/').map(encodeURIComponent).join('/')}`,
  files: [out],
  credit: 'Model: NASA',
  notes: `Raw ${mb(n)}, optimised ${mb(statSync(out).size)} (${optArgs.join(' ')}). NASA does not endorse this site; do not put NASA insignia on non-NASA subjects. https://www.nasa.gov/nasa-brand-center/images-and-media/`
});
console.log(`Added nasa/${slug} to CREDITS.json.`);
