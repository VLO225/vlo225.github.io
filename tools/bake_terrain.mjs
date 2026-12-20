#!/usr/bin/env node
// Bake a real-terrain close-up (an airbase, a port) to an embeddable GLB.
// Usage: node tools/bake_terrain.mjs --name andersen-afb --lat 13.58 --lon 144.93 [--radius 6] [--zoom 14]
//        [--segments 48] [--imagery-offset 1] [--no-buildings] [--no-roads] [--water] [--trees]
//        [--imagery none] [--ratio 0.5] [--tex 1024]
// Data (keyless): elevation AWS Terrain Tiles; imagery EOX Sentinel-2 cloudless 2016 (CC BY 4.0);
// buildings, roads, water: OpenStreetMap via OpenFreeMap. Built in headless Chromium, exported
// in meters (Y up, origin at --lat/--lon, sea level at y = 0), optimised with tools/optimize_glb.sh,
// written to assets/vendor/terrain/<name>.glb and recorded in CREDITS.json.
// Pages embed the GLB; they must never stream tiles live.
// --water adds OSM water polygons; off by default because they sit exactly on sea-level terrain and
// z-fight once exported (the imagery already shows the water). Trees are off by default (size).
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { upsert, VENDOR, ROOT } from './lib/credits-store.mjs';
import { mb } from './lib/net.mjs';

// Playwright: the project's own copy if installed, else a global one (require() honours NODE_PATH).
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { console.error('Playwright is needed for the bake: npm i -D playwright && npx playwright install chromium'); process.exit(1); }

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const P = {
  name: opt('--name'), lat: +opt('--lat', NaN), lon: +opt('--lon', NaN),
  radius: +opt('--radius', 6), zoom: +opt('--zoom', 14), segments: +opt('--segments', 48),
  imageryOffset: +opt('--imagery-offset', 1), imagery: opt('--imagery', 'eox'),
  buildings: !args.includes('--no-buildings'), roads: !args.includes('--no-roads'),
  water: args.includes('--water'), trees: args.includes('--trees')
};
if (!P.name || !isFinite(P.lat) || !isFinite(P.lon)) {
  console.error('Usage: node tools/bake_terrain.mjs --name <slug> --lat <deg> --lon <deg> [--radius km] [--zoom 14] ...');
  process.exit(1);
}

// 1. Bundle the in-browser baker.
const bundle = (await build({ entryPoints: [join(ROOT, 'tools/bake/page.js')], bundle: true, format: 'iife', write: false, minify: true, logLevel: 'warning' })).outputFiles[0].text;
const html = `<!doctype html><meta charset="utf-8"><title>bake</title><script>window.BAKE=${JSON.stringify(P)}</script><script>${bundle.replace(/<\/script/g, '<\\/script')}</script>`;

// 2. Serve it on localhost (tile servers need a real origin for CORS).
const server = createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html' }); res.end(html); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

// 3. Run it in Chromium, through the session's HTTPS proxy when there is one.
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch({ ...(proxy ? { proxy: { server: proxy, bypass: '127.0.0.1,localhost' } } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const raw = join(VENDOR, '.raw', 'terrain', P.name + '.glb');
const out = join(VENDOR, 'terrain', P.name + '.glb');
let meta;
const done = new Promise((resolve, reject) => {
  page.exposeFunction('saveGLB', async (b64, m) => { await mkdir(join(VENDOR, '.raw', 'terrain'), { recursive: true }); await writeFile(raw, Buffer.from(b64, 'base64')); meta = JSON.parse(m); resolve(); });
  page.exposeFunction('bakeFailed', msg => reject(new Error(msg)));
});
let failed = 0;
page.on('console', m => { if (m.text().startsWith('[bake]')) console.log(m.text()); });
page.on('requestfailed', r => { if (++failed <= 5) console.warn('  request failed:', r.url().slice(0, 100), r.failure()?.errorText); });
const t0 = Date.now();
await page.goto(`http://127.0.0.1:${port}/`);
const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('bake timed out after 10 minutes')), 600000));
try { await Promise.race([done, timeout]); } finally { await browser.close(); server.closeAllConnections(); server.close(); }
console.log(`baked in ${((Date.now() - t0) / 1000).toFixed(0)} s: ${mb(statSync(raw).size)} raw${failed ? `, ${failed} failed requests` : ''}`);

// 4. Optimise and register.
await mkdir(join(VENDOR, 'terrain'), { recursive: true });
execFileSync(join(ROOT, 'tools/optimize_glb.sh'), [raw, out, '--ratio', opt('--ratio', '0.5'), '--tex', opt('--tex', '1024')], { stdio: 'inherit' });

const credits = ['Terrain: AWS Terrain Tiles (Mapzen and others)'];
if (P.imagery !== 'none') credits.push('Imagery: Sentinel-2 cloudless 2016 by EOX (contains modified Copernicus Sentinel data 2016), CC BY 4.0');
if (P.buildings || P.roads || P.water || P.trees) credits.push('OpenFreeMap © OpenMapTiles © OpenStreetMap contributors');
await upsert({
  id: `terrain/${P.name}`,
  name: `Terrain close-up: ${P.name} (${P.lat}, ${P.lon})`,
  source: 'three-map-terrain bake',
  author: 'Mapzen/AWS (elevation); EOX (imagery); OpenStreetMap contributors (features)',
  licence: P.imagery === 'none' ? 'ODbL (features)' : 'CC BY 4.0 (imagery); ODbL (features)',
  url: 'https://github.com/whidrubeld/three-map-terrain',
  files: [out],
  credit: credits.join(' · '),
  bake: { lat: P.lat, lon: P.lon, radius_km: P.radius, zoom: P.zoom, grid: meta.grid, units: 'meters, Y up, origin at lat/lon, sea level y=0', layers: { buildings: P.buildings, roads: P.roads, water: P.water, trees: P.trees } },
  notes: `EOX licence checked 2026-12-20 in tiles.maps.eox.at WMTSCapabilities: s2cloudless_3857 (2016) is CC BY 4.0; 2018–2025 layers are CC BY-NC-SA 4.0, so only 2016 is used. Library attributions: ${meta.attributions.join(' | ')}. Raw ${mb(statSync(raw).size)}, optimised ${mb(statSync(out).size)}.`
});
console.log(`Added terrain/${P.name} to CREDITS.json.`);
process.exit(0); // done: don't wait on idle keep-alive sockets
